// Outcome registry. Reading never approves goals or creates work. Existing dashboard goals remain untouched.
// Authority is supplied by the protected route in opt.henkjan, never by an input field.
import { createHash, randomBytes } from 'node:crypto';
import { bewaarLeerfeit } from './doelo-geheugen.js';
import { projectRol } from './projectrollen.js';

export const OUTCOME_DOELEN = 'mm:outcome:doelen:v1';
export const OUTCOME_PROGNOSES = 'mm:outcome:prognoses:v1';
export const OUTCOME_METINGEN = 'mm:outcome:metingen:v1';
export const OUTCOME_RAMINGEN = 'mm:outcome:ramingen:v1';
const METING_LAATST = OUTCOME_METINGEN + ':laatst';
const LOCK = 'mm:outcome:slot:';
const DAY = 86400000;
const periodes = new Set(['dag', '7dagen', 'maand', 'cumulatief', 'percentage', 'binair']);
const kort = (x, n = 500) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const nummer = x => typeof x === 'number' && Number.isFinite(x);
const tijd = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(x) && Number.isFinite(Date.parse(x)) ? Date.parse(x) : null;
const dagVan = now => new Date(now - 4 * 3600000).toISOString().slice(0, 10);
const dagErvoor = dag => new Date(Date.parse(dag + 'T12:00:00Z') - DAY).toISOString().slice(0, 10);
function dagInZone(now, zone) { const p = Object.fromEntries(new Intl.DateTimeFormat('en', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map(p => [p.type, p.value])); return `${p.year}-${p.month}-${p.day}`; }
const geldigeDag = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 20);
const rond = x => Math.round(x * 100) / 100;
const fout = bericht => ({ ok: false, bericht, fout: bericht });
const parse = x => typeof x === 'string' ? JSON.parse(x) : x;

async function leesHash(kv, key) {
  const h = await kv.raw(['HGETALL', key]);
  const entries = Array.isArray(h) ? Array.from({ length: Math.floor(h.length / 2) }, (_, i) => [h[2 * i], h[2 * i + 1]]) : Object.entries(h || {});
  const out = {};
  for (const [k, v] of entries) { try { out[k] = parse(v); } catch { /* An unreadable record cannot authorize a goal. */ } }
  return out;
}

export async function leesOutcomeRegie(kv, now = Date.now()) {
  const dag = dagVan(now);
  // History is read only on an explicitly selected day, never all past daily predictions.
  const [doelen, forecasts, ramingenDag, metingen] = await Promise.all([
    leesHash(kv, OUTCOME_DOELEN), leesHash(kv, OUTCOME_PROGNOSES + ':' + dag),
    leesHash(kv, OUTCOME_RAMINGEN + ':' + dag), leesHash(kv, METING_LAATST),
  ]);
  const prefix = records => Object.fromEntries(Object.entries(records).map(([k, v]) => [dag + '|' + k, v]));
  return { doelen, prognoses: prefix(forecasts), ramingen: prefix(ramingenDag), metingen };
}

export async function leesDagPrognoses(kv, dag, now = Date.now()) {
  const vandaag = dagVan(now);
  if (!geldigeDag(dag) || dag > vandaag || Date.parse(vandaag) - Date.parse(dag) > 179 * DAY) return fout('Kies een geldige afgelopen Curaçaose dag binnen de bewaartermijn van 180 dagen.');
  const rijen = Object.values(await leesHash(kv, OUTCOME_PROGNOSES + ':' + dag)).filter(r => r.dag === dag && tijd(r.t) != null && tijd(r.t) <= now);
  return { ok: true, dag, historisch: true, rijen, bericht: rijen.length ? 'Oorspronkelijk vastgelegde dagverwachtingen; latere gegevens wijzigen deze niet.' : 'Voor deze dag is nog geen verwachting vastgelegd.' };
}

function meetcontract(c, eenheid) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  const r = { metriek: kort(c.metriek, 80), eenheid: kort(c.eenheid, 100), periode: kort(c.periode, 20), bron: kort(c.bron, 300),
    tijdzone: kort(c.tijdzone, 80), definitie: kort(c.definitie, 700), uitsluitingen: kort(c.uitsluitingen, 500),
    richting: c.richting === 'omlaag' ? 'omlaag' : 'omhoog' };
  if (!r.metriek || r.eenheid !== eenheid || !periodes.has(r.periode) || r.bron.length < 4 || r.definitie.length < 20 || r.uitsluitingen.length < 4) return null;
  try { new Intl.DateTimeFormat('en', { timeZone: r.tijdzone }).format(0); } catch { return null; }
  if (c.munt != null) { if (typeof c.munt !== 'string' || !/^[A-Z]{3}$/.test(c.munt)) return null; r.munt = c.munt; }
  if (c.dagelijkseMeting === true) r.dagelijkseMeting = true;
  return r;
}

function nieuwDoel(o, project, wie, now) {
  const x = o.doel;
  if (!x || typeof x !== 'object' || !nummer(x.waarde) || x.waarde < 0 || x.waarde > 1e12) return null;
  const core = { waarde: x.waarde, eenheid: kort(x.eenheid, 100), datum: kort(x.datum, 10), tekst: kort(x.tekst, 600) };
  const contract = meetcontract(x.meetcontract, core.eenheid);
  if (!core.eenheid || core.tekst.length < 10 || !geldigeDag(core.datum) || core.datum < dagVan(now) || !contract) return null;
  return { ...core, meetcontract: contract, versie: hash({ project, ...core, meetcontract: contract }), status: 'voorstel',
    voorgesteldDoor: wie, t: new Date(now).toISOString(), reviews: [] };
}

function bronUrl(x) {
  if (typeof x !== 'string' || x.length > 500) return null;
  try { const u = new URL(x); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null; } catch { return null; }
}
function winstDoel(g) { return /winst|profit|netto.*(?:resultaat|opbrengst|inkomen)/i.test([g.meetcontract?.metriek, g.eenheid, g.tekst].join(' ')); }
function dekkingVan(x, g) {
  if (!x || typeof x !== 'object' || x.volledig !== true || kort(x.toelichting, 700).length < 20) return null;
  const r = { volledig: true, toelichting: kort(x.toelichting, 700) };
  if (winstDoel(g)) {
    if (x.royalty !== true || x.advertenties !== true || x.overigeKosten !== true) return null;
    Object.assign(r, { royalty: true, advertenties: true, overigeKosten: true });
  }
  return r;
}
function metingSchoon(x, g, now) {
  const c = g.meetcontract, gezien = tijd(x?.gezien);
  if (!x || !c || x.eenheid !== g.eenheid || x.periode !== c.periode || !nummer(x.waarde) || Math.abs(x.waarde) > 1e12 || !geldigeDag(x.dag) || x.dag > g.datum || x.afgesloten !== true || gezien == null || gezien > now) return null;
  // An empty future target month is not three days of measured profit. Monthly observations
  // describe the target month's cumulative result over its closed days, never another month.
  if (c.periode === 'maand' && x.dag.slice(0, 7) !== g.datum.slice(0, 7)) return null;
  if (x.dag >= dagInZone(now, c.tijdzone) || x.dag >= dagInZone(gezien, c.tijdzone)) return null;
  const bron = bronUrl(x.bron), dekking = dekkingVan(x.dekking, g);
  return bron && dekking ? { dag: x.dag, waarde: x.waarde, eenheid: x.eenheid, periode: x.periode, bron, gezien: new Date(gezien).toISOString(), afgesloten: true, dekking } : null;
}
async function registreerMeting(kv, o, g, auteur, now) {
  const m = metingSchoon(o.meting, g, now);
  if (!m) return fout('Een volledige gesloten meting met exact dezelfde eenheid en periode, bron-URL, geldig waarnemingstijdstip en datadekking is vereist. Bij winst moeten alle kosten geverifieerd zijn.');
  const key = OUTCOME_METINGEN + ':' + m.dag, field = o.project + '|' + g.versie;
  const previous = await kv.raw(['HGET', key, field]);
  if (previous) {
    let old; try { old = parse(previous); } catch { return fout('De eerdere meting is onleesbaar.'); }
    if (tijd(old.gezien) >= tijd(m.gezien)) return fout('Er staat al een meting met hetzelfde of een later waarnemingstijdstip.');
  }
  const item = { ...m, id: o.project, versie: g.versie, wie: auteur, t: new Date(now).toISOString() };
  await kv.raw(['HSET', key, field, JSON.stringify(item)]); await kv.raw(['EXPIRE', key, 400 * 86400]);
  let latest = null; try { latest = parse(await kv.raw(['HGET', METING_LAATST, o.project])); } catch { /* Replace unreadable latest metadata with a validated measurement. */ }
  if (!latest || latest.versie !== g.versie || latest.dag <= m.dag) await kv.raw(['HSET', METING_LAATST, o.project, JSON.stringify(item)]);
  await bewaarLeerfeit(kv,o.project,'meting',{type:'outcome',...item},auteur,now);
  return { ok: true, bericht: 'Gesloten meting geregistreerd bij deze doelversie. Dit verandert geen eerdere prognose.', versie: g.versie, dag: m.dag };
}
async function registreerRaming(kv, o, g, auteur, now) {
  const r = o.raming, c = g.meetcontract;
  if (!r || typeof r !== 'object' || ['kans', 'bewezen', 'onderbouwd'].some(k => Object.hasOwn(r, k)) || r.eenheid !== g.eenheid || r.periode !== c.periode || r.datum !== g.datum || ![r.waarde, r.laag, r.hoog].every(x => nummer(x) && Math.abs(x) <= 1e12) || r.laag > r.waarde || r.waarde > r.hoog || kort(r.model, 100).length < 4 || kort(r.aanname, 1200).length < 30 || g.datum < dagInZone(now, c.tijdzone)) return fout('Geef een voorwaardelijk scenario met dezelfde eenheid, periode en einddatum, een model en aanname en laag ≤ waarde ≤ hoog. Kans- en bewijsclaims zijn niet toegestaan.');
  const dekking = dekkingVan(r.dekking, g);
  if (!dekking || !Array.isArray(r.bronnen) || !r.bronnen.length || r.bronnen.length > 8) return fout('Volledige datadekking en maximaal acht bron-URLs met waarnemingsdatums zijn vereist; bij winst inclusief alle kosten.');
  const bronnen = [];
  for (const b of r.bronnen) { const url = bronUrl(b?.url), gezien = tijd(b?.gezien); if (!url || gezien == null || gezien > now) return fout('Elke bron heeft een geldige HTTPS-URL en een waarnemingstijdstip dat niet in de toekomst ligt nodig.'); bronnen.push({ url, gezien: new Date(gezien).toISOString() }); }
  if (!Array.isArray(r.basis) || r.basis.length < 3 || r.basis.length > 31 || new Set(r.basis).size !== r.basis.length || r.basis.some(d => !geldigeDag(d))) return fout('Noem minimaal drie verschillende volledige gesloten meetdagen van deze doelversie als basis.');
  const dagen = [...r.basis].sort(), lokaal = dagInZone(now, c.tijdzone);
  if (dagen.at(-1) !== dagErvoor(lokaal) || Date.parse(dagen[0]) < Date.parse(lokaal) - 31 * DAY) return fout('De vergelijkbare basis moet binnen 31 dagen liggen en de laatste gesloten dag bevatten.');
  const rows = await Promise.all(dagen.map(d => kv.raw(['HGET', OUTCOME_METINGEN + ':' + d, o.project + '|' + g.versie])));
  const basis = [];
  for (let i = 0; i < rows.length; i++) {
    let m; try { m = parse(rows[i]); } catch { return fout('Een geregistreerde basismeting is onleesbaar.'); }
    if (!m || m.id !== o.project || m.versie !== g.versie || m.dag !== dagen[i] || tijd(m.t) == null || tijd(m.t) > now || !metingSchoon(m, g, now)) return fout('Een volledige vergelijkbare gesloten basismeting ontbreekt. Onbekende dekking of kosten tellen niet als nul.');
    basis.push(m);
  }
  const dag = dagVan(now), key = OUTCOME_RAMINGEN + ':' + dag, field = o.project + '|' + g.versie;
  const item = { dag, id: o.project, versie: g.versie, waarde: r.waarde, laag: r.laag, hoog: r.hoog, eenheid: r.eenheid, periode: r.periode, datum: r.datum,
    model: kort(r.model, 100), aanname: kort(r.aanname, 1200), dekking, bronnen, basis, wie: auteur, t: new Date(now).toISOString(), label: 'Onderbouwde voorwaardelijke agentraming' };
  const added = Number(await kv.raw(['HSETNX', key, field, JSON.stringify(item)])) === 1;
  if (added) { await kv.raw(['EXPIRE', key, 180 * 86400]); await bewaarLeerfeit(kv,o.project,'voorspelling',{...item,basis:basis.map(m=>({dag:m.dag,waarde:m.waarde,bron:m.bron,gezien:m.gezien}))},auteur,now); }
  return { ok: true, bericht: added ? 'Voorwaardelijke agentraming vastgelegd. Dit is geen bewezen uitkomst of kans.' : 'De eerste raming van deze dag en doelversie blijft ongewijzigd.', versie: g.versie, dag, bewaard: added };
}

// voorstel/review may be written by agents. Only the CSRF-validated human route passes opt.henkjan=true.
// A role is one independent review, with a named identity separate from the proposer and the other reviewers.
export async function outcomeActie(kv, o, wie, now = Date.now(), opt = {}) {
  if (!o || typeof o !== 'object' || !Number.isFinite(now)) return fout('Ongeldige outcomeactie.');
  const project = kort(o.project, 40), auteur = kort(wie, 80), actie = kort(o.actie, 30);
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(project) || !auteur) return fout('Project en een herkenbare afzender zijn vereist.');
  if (!['voorstel', 'review', 'vaststellen', 'meting', 'raming'].includes(actie)) return fout('Onbekende outcomeactie.');
  if (actie === 'vaststellen' && opt.henkjan !== true) return fout('Alleen Henkjan kan een outcome vaststellen vanaf zijn gekoppelde toestel.');
  const token = randomBytes(12).toString('hex');
  const slot = await kv.raw(['SET', LOCK + project, token, 'NX', 'EX', '20']);
  if (!slot) return fout('Dit doel wordt al bijgewerkt. Haal de actuele versie op.');
  try {
    const saved = await kv.raw(['HGET', OUTCOME_DOELEN, project]);
    let record;
    try { record = saved ? parse(saved) : { actief: null, voorstel: null, geschiedenis: [] }; } catch { return fout('Het doelgeheugen is onleesbaar; er is niets gewijzigd.'); }
    if (!record || typeof record !== 'object') return fout('Het doelgeheugen is ongeldig.');
    if (actie === 'meting' || actie === 'raming') {
      const g = record.actief;
      if (!g || g.status !== 'vastgesteld' || g.versie !== o.versie || !meetcontract(g.meetcontract, g.eenheid)) return fout('Alleen de exacte actieve vastgestelde doelversie met volledig meetcontract mag metingen of ramingen ontvangen.');
      const input = { ...o, project };
      return actie === 'meting' ? await registreerMeting(kv, input, g, auteur, now) : await registreerRaming(kv, input, g, auteur, now);
    }
    if (actie === 'voorstel') {
      if (!saved && Object.keys(await leesHash(kv, OUTCOME_DOELEN)).length >= 100) return fout('Het maximum van honderd projecten met doelregistraties is bereikt.');
      const doel = nieuwDoel(o, project, auteur, now);
      if (!doel) return fout('Geef één getal, een eenheid, een toekomstige datum en een meetcontract met metriek, periode, bron, tijdzone, definitie en uitsluitingen.');
      if (record.actief?.versie === doel.versie || record.voorstel?.versie === doel.versie) return { ok: true, bericht: 'Deze doelversie staat al geregistreerd.', versie: doel.versie };
      if (record.voorstel) record.geschiedenis = [...(record.geschiedenis || []), record.voorstel].slice(-12);
      record.voorstel = doel;
    } else {
      const p = record.voorstel;
      if (!p || !/^[a-f0-9]{20}$/.test(String(o.versie || '')) || p.versie !== o.versie) return fout('Het voorstel is veranderd of ontbreekt. Lees eerst de actuele doelversie.');
      if (actie === 'review') {
        const rol = kort(o.rol, 40).toLowerCase(), toelichting = kort(o.toelichting, 1200);
        if (!/^[a-z][a-z0-9-]{1,39}$/.test(rol) || !['akkoord', 'aanpassen', 'afwijzen'].includes(o.oordeel) || o.onafhankelijk !== true || toelichting.length < 20) return fout('Een expliciete onafhankelijke rolreview met oordeel en onderbouwing is vereist.');
        if (auteur === p.voorgesteldDoor) return fout('De maker kan zijn eigen voorstel niet onafhankelijk beoordelen.');
        const review = { rol, agent: auteur, wie: auteur, oordeel: o.oordeel, onafhankelijk: true, toelichting, versie: p.versie, t: new Date(now).toISOString() };
        // Only a reviewer can revise their own opinion. Another reviewer with the same role
        // must not silently erase an unresolved objection, nor can flooding evict it.
        const eerdere = (p.reviews || []).filter(r => r.agent !== auteur);
        if (eerdere.length >= 12) return fout('Er staan al twaalf reviewers bij dit voorstel. Bestaande reviewers kunnen hun eigen oordeel bijwerken.');
        p.reviews = [...eerdere, review];
      } else {
        const reviews = p.reviews || [];
        const expliciet = reviews.filter(r => r.versie === p.versie && r.onafhankelijk === true && ['akkoord', 'aanpassen', 'afwijzen'].includes(r.oordeel) && r.agent !== p.voorgesteldDoor);
        if (!['strategie','uitvoering','data'].every(rol => expliciet.some(r => r.rol === rol)) || new Set(expliciet.map(r => r.agent)).size < 3) return fout('Eerst onafhankelijke beoordelingen vanuit strategie, uitvoering en datacontrole door drie verschillende agents. Reviews bewijzen geen haalbaarheid.');
        const bezwaren = expliciet.filter(r => r.oordeel !== 'akkoord');
        if (bezwaren.length && o.risicoAanvaard !== true) return fout('Er staan inhoudelijke bezwaren open. Henkjan kan na het lezen daarvan expliciet het risico aanvaarden; agents kunnen dit niet doen.');
        if (!meetcontract(p.meetcontract, p.eenheid) || !geldigeDag(p.datum) || p.datum < dagVan(now)) return fout('Het meetcontract is nog niet compleet of de doeldatum is verstreken.');
        if (record.actief) record.geschiedenis = [...(record.geschiedenis || []), record.actief].slice(-12);
        record.actief = { ...p, status: 'vastgesteld', vastgesteldDoor: auteur, vastgesteldT: new Date(now).toISOString(), vastgesteldMetBezwaren: bezwaren.length > 0, risicoAanvaard: bezwaren.length > 0, bezwaren };
        record.voorstel = null;
      }
    }
    await kv.raw(['HSET', OUTCOME_DOELEN, project, JSON.stringify(record)]);
    await bewaarLeerfeit(kv,project,'keuze',{actie,versie:record.voorstel?.versie||record.actief?.versie,rol:o.rol||null,oordeel:o.oordeel||null,toelichting:o.toelichting||null,doel:actie==='voorstel'?record.voorstel:actie==='vaststellen'?{waarde:record.actief.waarde,eenheid:record.actief.eenheid,datum:record.actief.datum}:null},auteur,now);
    return { ok: true, bericht: actie === 'vaststellen' ? 'Outcome vastgesteld; dit is nu de meetlat voor nieuw werk en dagprognoses.' : actie === 'review' ? 'Rolreview bij deze doelversie opgeslagen. Dit is geen bewezen haalbaarheidskans.' : 'Doelvoorstel opgeslagen. Onafhankelijke rollen kunnen deze versie beoordelen.', versie: record.voorstel?.versie || record.actief?.versie };
  } finally {
    // Match the shared KV protocol used by the existing executive controller.
    if ((await kv.raw(['GET', LOCK + project])) === token) await kv.raw(['DEL', LOCK + project]);
  }
}

function datumUitTekst(tekst) {
  const s = String(tekst || ''), iso = s.match(/\b(20\d\d-\d\d-\d\d)(?!\d)/);
  if (iso && geldigeDag(iso[1])) return iso[1];
  const dmy = s.match(/\b(\d{1,2})[-/](\d{1,2})[-/](20\d\d)\b/);
  const maanden = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const nl = s.toLowerCase().match(new RegExp('\\b(\\d{1,2}) (' + [...maanden, ...maanden.map(m => m.slice(0, 3))].join('|') + ')\\.? (20\\d\\d)\\b'));
  const d = dmy ? `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}` : nl ? `${nl[3]}-${String(maanden.findIndex(m => m === nl[2] || m.slice(0, 3) === nl[2]) + 1).padStart(2, '0')}-${nl[1].padStart(2, '0')}` : null;
  return geldigeDag(d) ? d : null;
}

function bestaandDoel(p) {
  const datum = /^\d{4}-\d{2}$/.test(p.winstdoel?.maand || '') ? new Date(Date.UTC(Number(p.winstdoel.maand.slice(0, 4)), Number(p.winstdoel.maand.slice(5, 7)), 0)).toISOString().slice(0, 10) : datumUitTekst(p.doel);
  const g = { status: p.doel ? 'bestaand' : 'geen', waarde: nummer(p.doelgetal) ? p.doelgetal : null, eenheid: kort(p.eenheid, 100), datum, tekst: kort(p.doel, 600) };
  return { ...g, versie: 'bestaand-' + hash({ id: p.id, ...g }) };
}

function onbekend(datum, reden) {
  return { waarde: null, laag: null, hoog: null, kans: null, datum: datum || null, model: null, onderbouwd: false, reden };
}

function kdpVers(f, dag, now) {
  return !!f && f.oud !== true && f.dag === dag && tijd(f.t) != null && tijd(f.t) <= now && now - tijd(f.t) <= 26 * 3600000;
}

function metingVan(p, g, now, dag, sources, state) {
  const label = kort(p.gemeten, 260), actual = { waarde: nummer(p.nu) ? p.nu : null, label: label || 'Geen gedateerde meting.', datum: datumUitTekst(label), bron: 'Bestaand projectdashboard', kwaliteit: 'onbevestigd' };
  // A new definition cannot inherit a count measured using the old definition.
  if (g.status === 'vastgesteld') { actual.waarde = null; actual.kwaliteit = 'onbekend'; actual.label = 'Nog geen meting volgens dit vastgestelde meetcontract.'; }
  if (p.id === 'sharedby' && /incl\.?\s*(eigen\s*)?tests|inclusief.*tests/i.test(label)) { actual.waarde = null; actual.kwaliteit = 'gemengd'; actual.label = 'De oude telling bevat eigen tests; de echte uitkomst is onbekend.'; }
  if (/bron onbekend|geen.*(?:koop|uitkomst).*bewezen|totaal onbekend|laatste volledige.*onbekend|^onbekend\s*[:·-]|geen verdiende.*provisie|geen.*provisiebron/i.test(label)) { actual.waarde = null; actual.kwaliteit = 'onbekend'; }
  if (actual.datum && actual.datum > dag) { actual.waarde = null; actual.kwaliteit = 'onbekend'; actual.label = 'De meting noemt een datum in de toekomst.'; }
  if (actual.waarde == null) actual.kwaliteit = actual.kwaliteit === 'gemengd' ? 'gemengd' : 'onbekend';
  const f = sources.kdpForecast;
  const isWinst = p.id === 'kdp' && (g.status === 'vastgesteld' ? /winst/.test(g.meetcontract?.metriek || '') : !!p.winstdoel);
  if (isWinst) {
    actual.waarde = null; actual.kwaliteit = 'onbekend'; actual.label = 'Nettowinst onbekend; alle royalty, advertenties en overige kosten moeten gedekt zijn.';
    const w = f?.winst, maand = g.datum?.slice(0, 7) || p.winstdoel?.maand;
    const sameDefinition = g.status !== 'vastgesteld' || (g.meetcontract.munt === 'USD' && g.meetcontract.periode === 'maand' && /winst/.test(g.meetcontract.metriek));
    if (sameDefinition && kdpVers(f, dag, now) && w?.munt === 'USD' && w.maand === maand && w.doel === g.waarde && nummer(w.werkelijk?.bedrag) && Number.isInteger(w.werkelijk.dagen) && w.werkelijk.dagen === w.werkelijk.verwachteDagen && !w.werkelijk.ontbreekt?.length) {
      actual.waarde = w.werkelijk.bedrag; actual.label = kort(w.werkelijk.status, 260); actual.datum = f.dag; actual.bron = 'KDP-voorspelmodule: royalty minus alle advertenties en overige kosten'; actual.kwaliteit = w.werkelijk.verwachteDagen === 0 ? 'nog-niet-begonnen' : 'voorlopig';
    }
  }
  const m = state.metingen?.[p.id];
  if (g.status === 'vastgesteld' && m?.id === p.id && m.versie === g.versie && tijd(m.t) != null && tijd(m.t) <= now && metingSchoon(m, g, now)) {
    actual.waarde = m.waarde; actual.label = `Gesloten meting ${m.dag}; waargenomen ${m.gezien}.`; actual.datum = m.dag; actual.bron = m.bron; actual.kwaliteit = 'volledig-volgens-bron';
  }
  return actual;
}

function ramingVan(r, p, g, now, dag) {
  if (!r || g.status !== 'vastgesteld' || r.id !== p.id || r.versie !== g.versie || r.dag !== dag || tijd(r.t) == null || tijd(r.t) > now || dagVan(tijd(r.t)) !== dag || r.eenheid !== g.eenheid || r.periode !== g.meetcontract?.periode || r.datum !== g.datum || !dekkingVan(r.dekking, g) || ![r.waarde, r.laag, r.hoog].every(nummer) || r.laag > r.waarde || r.waarde > r.hoog || !Array.isArray(r.basis) || r.basis.length < 3 || r.basis.length > 31 || kort(r.model, 100).length < 4 || kort(r.aanname, 1200).length < 30) return null;
  if (r.basis.some(m => m?.versie !== g.versie || m.id !== p.id || tijd(m.t) == null || tijd(m.t) > tijd(r.t) || !metingSchoon(m, g, tijd(r.t)))) return null;
  const dagen = r.basis.map(m => m.dag).sort(), lokaal = dagInZone(tijd(r.t), g.meetcontract.tijdzone);
  if (new Set(dagen).size !== dagen.length || dagen.at(-1) !== dagErvoor(lokaal) || Date.parse(dagen[0]) < Date.parse(lokaal) - 31 * DAY) return null;
  if (!Array.isArray(r.bronnen) || !r.bronnen.length || r.bronnen.some(b => !bronUrl(b.url) || tijd(b.gezien) == null || tijd(b.gezien) > tijd(r.t))) return null;
  return { waarde: r.waarde, laag: r.laag, hoog: r.hoog, kans: null, datum: r.datum, model: 'Voorwaardelijke agentraming: ' + kort(r.model, 100), onderbouwd: true,
    reden: `Onderbouwde voorwaardelijke agentraming van ${kort(r.wie, 80)}, vastgelegd ${r.t}. Aanname: ${kort(r.aanname, 1200)} Geen bewezen uitkomst of kans.`,
    bronnen: r.bronnen, basisDagen: r.basis.map(m => m.dag), geregistreerd: r.t };
}

function verwachting(p, g, now, dag, sources) {
  if (g.waarde == null || !g.eenheid || !g.datum) return onbekend(g.datum, 'Doelgetal, eenheid of einddatum ontbreekt in de gestructureerde doeldefinitie.');
  if (p.id === 'kdp') {
    const f = sources.kdpForecast;
    if (!kdpVers(f, dag, now)) return onbekend(g.datum, 'De KDP-prognose ontbreekt, is verouderd of heeft een ongeldig waarnemingstijdstip.');
    if (g.status === 'vastgesteld' ? /winst/.test(g.meetcontract?.metriek || '') : p.winstdoel) return onbekend(g.datum, 'Er is een royaltyscenario, maar geen volledige nettowinstprognose. Alle advertentiebronnen en overige KDP-kosten moeten eerst gedekt zijn.');
    // The existing December specialist is usable only for an explicitly matching royalty-month contract.
    const c = g.meetcontract, m = f.december;
    const maandEind = m?.maand && /^\d{4}-\d{2}$/.test(m.maand) ? new Date(Date.UTC(Number(m.maand.slice(0, 4)), Number(m.maand.slice(5, 7)), 0)).toISOString().slice(0, 10) : null;
    if (c?.metriek === 'royalty' && c.periode === 'maand' && c.munt === 'USD' && m?.maand === g.datum.slice(0, 7) && g.datum === maandEind && [m.bedrag, m.laag, m.hoog].every(nummer) && m.laag <= m.bedrag && m.bedrag <= m.hoog)
      return { waarde: m.bedrag, laag: m.laag, hoog: m.hoog, kans: null, datum: g.datum, model: 'KDP seizoensscenario', onderbouwd: true, reden: 'Voorwaardelijk royaltyscenario uit historische boekgegevens; geen nettowinst en geen gekalibreerde kans.' };
    return onbekend(g.datum, 'De bestaande KDP-raming heeft een andere uitkomst of periode dan dit doel.');
  }
  // geldReeks lacks complete coverage, source timestamps, metric definitions and non-USD rows.
  // Neither that sparse ledger nor one dashboard value is a legitimate general forecasting history.
  return onbekend(g.datum, 'Een complete vergelijkbare dagreeks volgens dit meetcontract ontbreekt. Eén stand of ongedateerde kasboekregels leveren geen eindprognose op.');
}

// Henkjan 2 dec 2026: "Ik moet makkelijk doel kunnen wijzigen." Alleen via zijn eigen sessie (opt.henkjan). Het oude doel blijft in de geschiedenis,
// eerdere voorspellingen en metingen worden niet overschreven; een eerder vastgestelde doelversie gaat naar de geschiedenis zodat dit doel geldt.
export async function wijzigDoel(kv, o, now = Date.now(), opt = {}) {
  if (opt.henkjan !== true) return fout('Alleen Henkjan wijzigt een doel, vanuit zijn eigen sessie.');
  const project = kort(o?.project, 40), waarde = Number(String(o?.waarde ?? '').replace(/\./g, '').replace(',', '.')), eenheid = kort(o?.eenheid, 100), datum = kort(o?.datum, 10);
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(project)) return fout('Kies een project.');
  if (!Number.isFinite(waarde) || waarde <= 0) return fout('Geef het doel als een getal groter dan nul.');
  if (!eenheid) return fout('Geef de eenheid, bijvoorbeeld aankopen per week of $ winst.');
  if (!geldigeDag(datum) || datum < dagVan(now)) return fout('Kies een datum vandaag of later.');
  const maanden = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const lang = Number(datum.slice(8)) + ' ' + maanden[Number(datum.slice(5, 7)) - 1] + ' ' + datum.slice(0, 4);
  let tekst = kort(o?.tekst, 380).replace(/\s*\(op [^)]*\)\s*$/, '');
  if (!tekst) tekst = String(waarde).replace('.', ',') + ' ' + eenheid;
  tekst = tekst + ' (op ' + lang + ')';
  const D = await import('./dashboard.js');
  const huidig = (await kv.get('mm:dash:' + project).catch(() => null)) || {};
  const b = { project, doel: tekst, doelgetal: waarde, eenheid };
  if (huidig.winstdoel && /\$|usd|winst/i.test(eenheid)) b.winstdoel = { ...huidig.winstdoel, maand: datum.slice(0, 7), bedrag: waarde, munt: 'USD' };
  const u = await D.zetDash(kv, b, 'Henkjan');
  if (!u || u.ok === false) return fout(u?.fout || 'Het doel kon niet worden opgeslagen.');
  const saved = await kv.raw(['HGET', OUTCOME_DOELEN, project]);
  if (saved) { try { const record = parse(saved); if (record?.actief) { record.geschiedenis = [...(record.geschiedenis || []), { ...record.actief, vervangen: new Date(now).toISOString(), vervangenDoor: 'Henkjan' }].slice(-12); record.actief = null; await kv.raw(['HSET', OUTCOME_DOELEN, project, JSON.stringify(record)]); } } catch {} }
  await bewaarLeerfeit(kv, project, 'keuze', { actie: 'doel-gewijzigd', doel: { waarde, eenheid, datum, tekst }, vorig: { doel: huidig.doel || null, doelgetal: huidig.doelgetal ?? null, eenheid: huidig.eenheid || null } }, 'Henkjan', now);
  return { ok: true, bericht: 'Nieuw doel: ' + tekst + '. Stand en voorstellen rekenen vanaf nu hiermee.', doel: { waarde, eenheid, datum, tekst } };
}
export function maakSturing(d, state = {}, sources = {}) {
  const now = tijd(d.gemaakt) ?? (geldigeDag(d.vandaag) ? Date.parse(d.vandaag + 'T16:00:00Z') : 0);
  const dag = geldigeDag(d.vandaag) ? d.vandaag : dagVan(now), gemaakt = new Date(now).toISOString();
  sources = { reeks: d.vol?.reeks, kdpForecast: d.vol?.kdpForecast, ...sources };
  const rijen = (d.projecten || []).slice(0, 100).map(p => {
    const record = state.doelen?.[p.id] || {}, g = record.actief || bestaandDoel(p);
    const doel = { status: g.status, waarde: g.waarde, eenheid: g.eenheid, datum: g.datum, tekst: g.tekst, versie: g.versie, richting:g.meetcontract?.richting||'omhoog',
      ...(g.status === 'vastgesteld' ? { vastgesteldMetBezwaren: !!g.vastgesteldMetBezwaren, risicoAanvaard: !!g.risicoAanvaard, bezwaren: g.bezwaren || [] } : {}) };
    const nu = metingVan(p, g, now, dag, sources, state);
    if(state.onbereikbaar){doel.status='onbereikbaar';doel.waarde=null;nu.waarde=null;nu.kwaliteit='onbekend';nu.label='Het doelregister is tijdelijk niet bereikbaar. Herstel dit eerst; bestaande doelen worden niet vervangen.';}
    let verwacht = state.onbereikbaar?onbekend(g.datum,'Het doelregister is niet bereikbaar; eerst de bron herstellen.'):verwachting(p, g, now, dag, sources);
    const snapshot = state.prognoses?.[`${dag}|${p.id}|${g.versie}`];
    // Frozen unknowns remain unknown; a saved review never becomes a numeric probability.
    if (snapshot && snapshot.versie === g.versie && snapshot.dag === dag && tijd(snapshot.t) != null && tijd(snapshot.t) <= now && snapshot.verwacht?.datum === g.datum) verwacht = { ...snapshot.verwacht, kans: null };
    const expliciet = ramingVan(state.ramingen?.[`${dag}|${p.id}|${g.versie}`], p, g, now, dag);
    if (expliciet) verwacht = expliciet;
    const tekort = verwacht.onderbouwd === true && nummer(verwacht.waarde) && nummer(g.waarde) ? rond(Math.max(0, g.meetcontract?.richting === 'omlaag' ? verwacht.waarde - g.waarde : g.waarde - verwacht.waarde)) : null;
    const register = p.output || d.output?.projecten?.find(x => x.id === p.id) || {}, tel = register.tel || {};
    const leveringen=(register.items||[]).filter(x=>!x.auto&&tijd(x.t)!=null&&tijd(x.t)<=now&&dagVan(tijd(x.t))===dag).sort((a,b)=>b.t.localeCompare(a.t));
    const output = { gemaakt: tel.gemaakt || 0, beoordeeld: (tel.raak || 0) + (tel.mis || 0), vandaag:leveringen.length, leveringen:leveringen.slice(0,3).map(x=>({id:x.id,wat:kort(x.wat,300),link:bronUrl(x.link)||'',geregistreerd:x.t})) };
    const lijn = p.keten?.lijnen?.find(x => x.lijn === p.keten.grootste);
    const lek = lijn ? { tekst: kort(lijn.stap, 300), bewezen: !lijn.meetgat && !/meetgat|bots|niet.*gemeten/i.test(lijn.stap || '') && nummer(lijn.kliks) && lijn.kliks >= 50 } : { tekst: nu.waarde == null ? 'De outcome is nog niet betrouwbaar gemeten.' : 'Geen vergelijkbare volledige funnel beschikbaar om het grootste lek te bewijzen.', bewezen: false };
    let soort = 'measure', label = 'Herstel dit cijfer';
    if (g.status === 'geen' || g.waarde == null || !g.eenheid || !g.datum) { soort = 'review'; label = 'Maak het doel concreet'; }
    else if (record.voorstel) { soort = 'review'; label = 'Bekijk het doelvoorstel'; }
    else if (nu.waarde != null && !verwacht.onderbouwd) { soort = 'forecast'; label = 'Laat de verwachting berekenen'; }
    else if (verwacht.onderbouwd) { soort = tekort > 0 ? 'fix' : 'forecast'; label = tekort > 0 ? 'Toets de actie met de meeste bijdrage' : 'Volg resultaat en bronkwaliteit'; }
    const prompt = record.voorstel ? `Beoordeel ${record.voorstel.versie} voor ${p.naam} vanuit één onafhankelijke rol. Noem bron, definitie, haalbaarheid en datagaten; stel het doel niet zelf vast.` : g.status === 'geen' ? `Werk voor ${p.naam} één doelgetal met eenheid, einddatum en compleet meetcontract uit. Laat drie onafhankelijke rollen het voorstel toetsen; Henkjan stelt vast.` : `Meet voor ${p.naam} de uitkomst volgens dezelfde definitie, periode en uitsluitingen. ${verwacht.reden} Beoordeel gemaakte output apart; toets één concrete verbetering en laat de bron zien.`;
    const periodes = p.id === 'kdp' && !state.onbereikbaar && kdpVers(sources.kdpForecast,dag,now) && sources.kdpForecast.periodes;
    return { id: p.id, naam: p.naam, ...projectRol(p.id), doel, nu, verwacht, tekort, ...(periodes?{periodeRamingen:periodes}:{}), status: g.status === 'geen' ? 'geen-doel' : !verwacht.onderbouwd ? 'meting-nodig' : tekort > 0 ? 'tekort' : 'op-koers',
      actie: { soort, label, prompt }, output, lek, ...(record.voorstel ? { voorstel: record.voorstel } : {}) };
  });
  return { gemaakt, dag, rijen, samenvatting: { projecten: rijen.length, vastgesteld: rijen.filter(r => r.doel.status === 'vastgesteld').length,
    bestaand: rijen.filter(r => r.doel.status === 'bestaand').length, voorstellen: rijen.filter(r => r.voorstel).length,
    metingOnbekend: rijen.filter(r => r.nu.waarde == null).length, prognoseOnderbouwd: rijen.filter(r => r.verwacht.onderbouwd).length,
    tekort: rijen.filter(r => r.tekort > 0).length, outputGemaakt: rijen.reduce((n, r) => n + r.output.gemaakt, 0), outputBeoordeeld: rijen.reduce((n, r) => n + r.output.beoordeeld, 0),
    uitleg: 'Outcome-eenheden en valuta worden niet opgeteld. Onbekend is geen nul. Rolreviews zijn geen gemeten haalbaarheidskans.' } };
}

export async function bewaarDagPrognose(kv, d, now = Date.now()) {
  if (!Number.isFinite(now)) return fout('Ongeldig prognosetijdstip.');
  const state = await leesOutcomeRegie(kv, now), dag = dagVan(now);
  const bronTijd = tijd(d.gemaakt);
  if (bronTijd == null || bronTijd > now || now - bronTijd > 26 * 3600000 || (d.vandaag && d.vandaag !== dag)) return fout('Een actuele, gedateerde bronstand is vereist voor de dagprognose.');
  const sturing = maakSturing({ ...d, vandaag: dag }, state);
  let bewaard = 0;
  for (const r of sturing.rijen.filter(r => r.doel.status !== 'geen')) {
    const item = { dag, id: r.id, versie: r.doel.versie, t: new Date(now).toISOString(), bronTijd: d.gemaakt, doel: r.doel, nu: r.nu, verwacht: r.verwacht, tekort: r.tekort };
    const key = OUTCOME_PROGNOSES + ':' + dag;
    const added = Number(await kv.raw(['HSETNX', key, `${r.id}|${r.doel.versie}`, JSON.stringify(item)])) === 1;
    if (added) { bewaard++; await kv.raw(['EXPIRE', key, 180 * 86400]); }
  }
  return { ok: true, bericht: 'Dagprognoses vastgelegd; eerdere snapshots blijven staan. Onbekende uitkomsten blijven onbekend.', dag, bewaard };
}
