// Nachtelijke opruimcheck (Henkjan 2 dec 2026: "Bij healthcheck die nu ingebouwd is . vr hnkjn.me moet ook een opruim check voor ONOs die nergens op
// slaan snachts", "Bij regie ook : Opgeruimd en daar staan dan per project alle opgeruimde ONOs" en, na het ontwerp, "Ja doen we . Doorvoeren ." met
// direct opruimen en Terugzetten). Elke nacht om 03:17 Curaçao (vangnet in vulRooster, en vóór de radar in de ochtendronde) loopt deze ronde alle
// acties langs en ruimt op wat nergens op slaat. Opruimen is omkeerbaar (mandaat A): de actie verdwijnt uit de lijsten (sturing opruimen in de
// outputregie) en start niet meer vanzelf; Terugzetten zet hem precies terug en de nacht laat hem daarna met rust. Checks zijn code, geen AI.
//   dubbel            dezelfde actie staat al in hetzelfde project; de gestarte of oudste blijft
//   start-na-meting   een voorstel waarvan de start ná de meetdatum ligt
//   kan-niet-starten  een voorstel dat 3 dagen niet vanzelf kan starten (les met onderzoek, situatie, inzet of werkminuten ontbreekt)
//   verlopen          14 dagen over de meetdatum, zonder meting en zonder lopende taak
//   zinloos           ZINPOORT (Henkjan 4 dec 2026: "Staan nu nog veel dingen in die nergens op slaan" en "Ja, alles doen"; "een nieuwe moet altijd
//                     volledig ono worden dus compleet en wel niet repetered"): na een dag nog geen voorspelling, een voorspelling onder 1 hele eenheid,
//                     geen eerdere les, of het lijkt op wat Henkjan met de pill Onzin wegtikte (mm:onzin). Elk uur, niet alleen 's nachts.
//                     Hier telt als bescherming alleen: echt bezig bij een uitvoerder, Henkjan reageerde deze week, terugzet of campagnegeld.
// Nooit: iets met een lopende taak, iets dat bezig is of waar campagnegeld op loopt, iets waar Henkjan de laatste 7 dagen op reageerde of dat hij
// terugzette. Die komen alleen als telling in de radarlaag Klopt ons werk.
const STAND = 'mm:opruim:stand:', LAATST = 'mm:opruim:laatste';
const MAX_PROJECT = 25, MAX_TOTAAL = 80;
const kort = (t, n = 200) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, n);
const dagC = (ms = Date.now()) => new Date(ms - 4 * 3600e3).toISOString().slice(0, 10);
export const OPRUIM_SOORT = Object.freeze({ dubbel: 'Dubbel', 'start-na-meting': 'Start na de meting', 'kan-niet-starten': 'Kan niet starten', verlopen: 'Verlopen', zinloos: 'Zegt niets' });
export const ONZIN = 'mm:onzin';
const sleutel = x => String(x.titel || x.wat || '').toLowerCase().replace(/\b(ono|nono)\b/g, ' ').replace(/[^a-z0-9À-ɏ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70);
const dagMens = t => { const d = Date.parse(t); return d ? new Intl.DateTimeFormat('nl-NL', { timeZone: 'America/Curacao', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(d)) : ''; };

// een actie die nog zichtbaar en open is (geen historie: gemeten of afgerond blijft altijd staan)
function open(x) {
  if (!String(x.ref || '').startsWith('output:')) return false;
  if (x.afgedaan || ['verwijder', 'opruimen', 'niet-doen'].includes(x.sturing?.wens)) return false;
  if (x.status === 'klaar' || x.bronOordeel || (x.evaluatie && x.evaluatie.waarde != null)) return false;
  return true;
}
// de zinpoort kijkt ook naar acties uit het dagplan (ref plan:...), niet alleen naar losse output
function openZin(x) {
  if (!/^(output|plan):/.test(String(x.ref || ''))) return false;
  if (x.afgedaan || ['verwijder', 'opruimen', 'niet-doen'].includes(x.sturing?.wens)) return false;
  if (x.status === 'klaar' || x.bronOordeel || (x.evaluatie && x.evaluatie.waarde != null)) return false;
  return true;
}
function laatsteHenkjan(x) {
  const t = [];
  if (x.reactie?.t) t.push(Date.parse(x.reactie.t));
  for (const r of x.reacties || []) if (r?.t) t.push(Date.parse(r.t));
  if (x.sturing?.door === 'Henkjan' && x.sturing.t) t.push(Date.parse(x.sturing.t));
  return Math.max(0, ...t.filter(Number.isFinite));
}
// waarom deze actie nooit 's nachts weg mag (of '' als hij mag)
function beschermd(x, lopend, nu) {
  const id = String(x.ref).slice(7);
  if (x.sturing?.status === 'teruggezet') return 'Henkjan zette hem terug';
  if ((x.taakId && lopend.taak.has(x.taakId)) || lopend.output.has(id)) return 'er loopt een taak op';
  if (x.bezigSinds && nu - Date.parse(x.bezigSinds) < 7 * 864e5) return 'is bezig';
  if (nu - laatsteHenkjan(x) < 7 * 864e5) return 'Henkjan reageerde deze week';
  if ((x.facilitair || []).includes('campagnes') && x.status !== 'voorstel' && x.gestartOp) return 'er kan campagnegeld op lopen';
  return '';
}
function meetmoment(x) { return x.verwachting?.meetmoment || x.planMeetmoment || null; }
// ZINPOORT: woorden van een titel, om te zien of iets lijkt op wat Henkjan onzin noemde
const woorden = t => new Set(String(t || '').toLowerCase().replace(/[^a-z0-9à-ɏ]+/g, ' ').split(' ').filter(w => w.length >= 4));
function lijktOp(a, b) { const A = woorden(a), B = woorden(b); if (A.size < 2 || B.size < 2) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return n / (A.size + B.size - n); }
export function onzinLijkt(x, onzin = []) { const t = x.titel || x.wat || ''; for (const o of onzin) { const g = lijktOp(t, o.titel); if (g >= (o.project === x.project ? 0.6 : 0.75)) return o.titel; } return ''; }
export function heeftLes(x) { return !!(x.les && (x.les.tekst || typeof x.les === 'string')) || !!(x.bouwtOp && ((x.bouwtOp.lessen || []).some(e => e && e.les) || (x.bouwtOp.uitslagen || []).some(u => u && (u.les || u.wat)))); }
export function zinReden(x, onzin = [], nu = Date.now()) {
  if (!['voorstel', 'bezig', 'gepland', 'geblokkeerd'].includes(x.status)) return null; // geleverd werk wacht op zijn meting; de poort gaat over wat nog moet gebeuren
  const lijkt = onzinLijkt(x, onzin); if (lijkt) return { soort: 'zinloos', reden: 'Lijkt op wat jij onzin noemde: ' + kort(lijkt, 80) + '.' };
  const v = x.verwachting || {}, w = Number(v.waarde), e = kort(v.eenheid || x.doelEenheid || 'eenheid', 60);
  if (v.waarde != null && Number.isFinite(w) && Math.round(Math.abs(w)) < 1) return { soort: 'zinloos', reden: 'Voorspelt minder dan 1 hele ' + e + ': dat beweegt het doel niet.' };
  if (nu - (Date.parse(x.geregistreerd || x.t || 0) || 0) < 864e5) return null; // een dag om een voorspelling en les te krijgen
  if (v.waarde == null || !Number.isFinite(w)) return { soort: 'zinloos', reden: 'Na een dag nog geen voorspelling: niemand weet wat dit oplevert.' };
  if (!heeftLes(x)) return { soort: 'zinloos', reden: 'Bouwt op geen eerdere les.' };
  return null;
}
// smallere bescherming voor de zinpoort: een wachtende taak beschermt niet (die stopt mee), een uitvoerder die er nu aan werkt wel
function beschermdZin(x, lopend, nu) {
  const id = String(x.ref).replace(/^(output|plan):/, '');
  if (x.sturing?.status === 'teruggezet') return 'Henkjan zette hem terug';
  if ((x.taakId && lopend.bezig?.has(x.taakId)) || lopend.outputBezig?.has(id)) return 'een uitvoerder werkt er nu aan';
  if (x.beslisVoor || x.verliesBijUitstel || x.verlies || x.kritiekMoment || /^(Betalen|Indienen|Reageren|Verlengen|Vernieuwen|Beslissen|Controleren):/i.test(String(x.titel || x.wat || ''))) return 'er hangt een termijn of verplichting aan';
  if (nu - laatsteHenkjan(x) < 7 * 864e5) return 'Henkjan reageerde deze week';
  if ((x.facilitair || []).includes('campagnes') && x.status !== 'voorstel' && x.gestartOp) return 'er kan campagnegeld op lopen';
  return '';
}
function startKan(x, O) { return O.lesOnderzocht(x.les) && O.situatieInBeeld(x.situatie) && (x.facilitair || []).length && Number(x.werkMinuten) > 0; }

// reden om op te ruimen, of null
function redenVan(x, O, nu) {
  const m = meetmoment(x);
  if (x.status === 'voorstel' && !x.taakId && x.planBegin && m && Date.parse(x.planBegin) > Date.parse(m))
    return { soort: 'start-na-meting', reden: 'De start (' + dagMens(x.planBegin) + ') lag ná de meting (' + dagMens(m) + '), dus hij kon niets opleveren.' };
  if (x.status === 'voorstel' && !x.taakId && !x.jaNodig && !startKan(x, O) && Date.parse(x.geregistreerd || 0) && nu - Date.parse(x.geregistreerd) > 3 * 864e5) {
    const mist = [!O.lesOnderzocht(x.les) ? 'een onderzochte les' : '', !O.situatieInBeeld(x.situatie) ? 'de situatie binnen en buiten' : '', !(x.facilitair || []).length ? 'de inzet' : '', !(Number(x.werkMinuten) > 0) ? 'de werkminuten' : ''].filter(Boolean);
    return { soort: 'kan-niet-starten', reden: 'Voorstel kon al ' + Math.floor((nu - Date.parse(x.geregistreerd)) / 864e5) + ' dagen niet starten: ' + mist.join(', ') + (mist.length === 1 ? ' ontbreekt.' : ' ontbreken.') };
  }
  if (m && nu - Date.parse(m) > 14 * 864e5)
    return { soort: 'verlopen', reden: 'Al ' + Math.floor((nu - Date.parse(m)) / 864e5) + ' dagen over de meetdatum (' + dagMens(m) + '), zonder meting en zonder lopende taak. De les staat op onbekend.' };
  return null;
}

async function lopendeTaken(kv) {
  const T = await import('./taken.js'), st = await T.leesTaken(kv).catch(() => ({ taken: [] })), taak = new Set(), output = new Set(), bezig = new Set(), outputBezig = new Set(), perOutput = new Map(), taken = new Map();
  for (const t of st.taken || []) {
    if (!['wacht', 'bezig', 'jij'].includes(t.status)) continue;
    taak.add(t.id); taken.set(t.id, t); if (t.status === 'bezig') bezig.add(t.id);
    const tekst = String(t.tekst || '') + ' ' + String(t.ref || '');
    for (const m of tekst.matchAll(/(?:output:|Output-id\s+)([a-z0-9]{4,16})\b/g)) { output.add(m[1]); if (t.status === 'bezig') outputBezig.add(m[1]); if (!perOutput.has(m[1])) perOutput.set(m[1], []); perOutput.get(m[1]).push(t.id); }
  }
  return { taak, output, bezig, outputBezig, perOutput, taken };
}

// Kies per project wat weg mag. Geeft { opruimen:[{ref,titel,soort,reden}], loopt:[{ref,titel,soort,reden,waarom}] }
export function opruimKeuze(rij, lopend, O, nu = Date.now(), { onzin = [], max = MAX_PROJECT } = {}) {
  const items = (rij?.output?.inzet || []).filter(open), opruimen = [], loopt = [], weg = new Set();
  // 1. dubbel: dezelfde actie in hetzelfde project. De gestarte blijft, anders de oudste.
  const groepen = new Map();
  for (const x of items) { const k = sleutel(x); if (k.length < 12) continue; if (!groepen.has(k)) groepen.set(k, []); groepen.get(k).push(x); }
  for (const g of groepen.values()) {
    if (g.length < 2) continue;
    g.sort((a, b) => (!!b.taakId - !!a.taakId) || (!!b.gestartOp - !!a.gestartOp) || (Date.parse(a.geregistreerd || 0) - Date.parse(b.geregistreerd || 0)));
    const houd = g[0];
    for (const x of g.slice(1)) {
      const r = { ref: x.ref, project: x.project || rij.id, titel: kort(x.titel || x.wat, 140), soort: 'dubbel', reden: 'Dubbel: dezelfde actie staat er al (' + kort(houd.titel || houd.wat, 70) + (houd.geregistreerd ? ', ' + dagMens(houd.geregistreerd) : '') + '). Die blijft staan.' };
      const w = beschermd(x, lopend, nu); if (w) loopt.push({ ...r, waarom: w }); else { opruimen.push(r); weg.add(x.ref); }
    }
  }
  // 2 tot 4: start na de meting, kan niet starten, verlopen
  for (const x of items) {
    if (weg.has(x.ref)) continue;
    const r0 = redenVan(x, O, nu); if (!r0) continue;
    const r = { ref: x.ref, project: x.project || rij.id, titel: kort(x.titel || x.wat, 140), ...r0 }, w = beschermd(x, lopend, nu);
    if (w) loopt.push({ ...r, waarom: w }); else { opruimen.push(r); weg.add(x.ref); }
  }
  // 5. zinpoort: zegt niets voor het doel (administratie gaat over verplichtingen, niet over groei: die blijft buiten de poort)
  for (const x of rij.id === 'administratie' ? [] : (rij?.output?.inzet || []).filter(openZin)) {
    if (weg.has(x.ref)) continue;
    const r0 = zinReden(x, onzin, nu); if (!r0) continue;
    const r = { ref: x.ref, project: x.project || rij.id, titel: kort(x.titel || x.wat, 140), taakId: x.taakId || '', ...r0 }, w = beschermdZin(x, lopend, nu);
    if (w) loopt.push({ ...r, waarom: w }); else { opruimen.push(r); weg.add(x.ref); }
  }
  return { opruimen: opruimen.slice(0, max), later: Math.max(0, opruimen.length - max), loopt };
}

// een opgeruimde actie die nergens op slaat: zijn wachtende taken stoppen mee (een uitvoerder die bezig is, wordt nooit onderbroken)
async function stopTaken(kv, lijst, lopend, nu) {
  const L = await import('./taaklease.js'); let n = 0;
  for (const x of lijst) {
    const id = String(x.ref).slice(7), ids = new Set([...(lopend.perOutput?.get(id) || []), ...(x.taakId ? [x.taakId] : [])]);
    for (const tid of ids) { const t = lopend.taken?.get(tid); if (!t || !['wacht', 'jij'].includes(t.status)) continue; const vorige = structuredClone(t); Object.assign(t, { status: 'stil', stilT: new Date(nu).toISOString(), was: vorige.status, resultaat: 'Gestopt: de actie zei niets voor het doel (' + kort(x.reden, 120) + ') en staat onder Regie, Opgeruimd.' }); if (await L.wijzigTaak(kv, vorige, t, { nu, beheer: true, release: true }).catch(() => null)) n++; }
  }
  return n;
}
// zelfherstel van de zinpoort: wat hij opruimde maar nu niet meer zou opruimen (regel veranderd, of de actie werd alsnog compleet), komt vanzelf terug, met zijn gestopte taken
async function herstelZin(kv, rij, R, nu, onzin = []) {
  const terug = (rij?.output?.inzet || []).filter(x => x.sturing?.wens === 'opruimen' && x.sturing?.soort === 'zinloos' && x.sturing?.door === 'nachtronde' && !zinReden({ ...x, sturing: null }, onzin, nu));
  if (!terug.length) return 0;
  const T = await import('./taken.js'), L = await import('./taaklease.js'), st = await T.leesTaken(kv).catch(() => ({ taken: [] }));
  for (const x of terug) {
    await R.zetTerug(kv, x.project || rij.id, x.ref, 'zinpoort', nu, 'hersteld');
    const id = String(x.ref).slice(7);
    for (const t of st.taken || []) if (t.status === 'stil' && /^Gestopt: de actie zei niets/.test(String(t.resultaat || '')) && (t.id === x.taakId || String(t.tekst || '').includes(id))) { const vorige = structuredClone(t); Object.assign(t, { status: t.was || 'wacht', resultaat: '' }); delete t.stilT; await L.wijzigTaak(kv, vorige, t, { nu, beheer: true, release: true }).catch(() => null); }
  }
  return terug.length;
}
export async function opruimRonde(kv, stand, { nu = Date.now(), project = '', droog = false, max = 0 } = {}) {
  const O = await import('./output.js'), R = await import('./output-regie.js'), lopend = await lopendeTaken(kv);
  const onzin = ((await Promise.resolve(kv.raw(['LRANGE', ONZIN, 0, 199])).catch(() => [])) || []).map(t => { try { return JSON.parse(t); } catch { return null; } }).filter(Boolean);
  const maxP = Math.min(500, Number(max) || MAX_PROJECT), maxT = Math.min(1000, Number(max) ? Number(max) * 10 : MAX_TOTAAL);
  const actief = new Set((stand?.projecten || []).filter(p => !p.archief && !p.pauze).map(p => p.id));
  const rijen = (stand?.sturing?.rijen || []).filter(r => actief.has(r.id) && (!project || r.id === project));
  const uit = [], perSoort = {}; let totaal = 0, later = 0;
  for (const r of rijen) {
    const k = opruimKeuze(r, lopend, O, nu, { onzin, max: maxP });
    let lijst = k.opruimen.slice(0, Math.max(0, maxT - totaal)); later += k.later + (k.opruimen.length - lijst.length);
    // een actie hoort bij zijn eigen project (in een groep kan het een onderdeel zijn)
    const perProject = new Map(); for (const x of lijst) { if (!perProject.has(x.project)) perProject.set(x.project, []); perProject.get(x.project).push(x); }
    const gedaan = [];
    if (!droog) for (const [pid, l] of perProject) { for (let i = 0; i < l.length; i += 50) { const deel = l.slice(i, i + 50), u = await R.ruimOp(kv, pid, deel, 'nachtronde', nu).catch(e => ({ ok: false, fout: String(e?.message || e) })); if (u?.ok) gedaan.push(...deel.filter(x => (u.refs || []).includes(x.ref))); } }
    if (!droog) await stopTaken(kv, gedaan.filter(x => x.soort === 'zinloos'), lopend, nu).catch(() => 0);
    if (!droog) await herstelZin(kv, r, R, nu, onzin).catch(() => 0);
    else gedaan.push(...lijst);
    for (const x of gedaan) perSoort[x.soort] = (perSoort[x.soort] || 0) + 1;
    totaal += gedaan.length;
    const s = { project: r.id, dag: dagC(nu), t: new Date(nu).toISOString(), opgeruimd: gedaan.map(({ ref, titel, soort, reden, project: p }) => ({ ref, titel, soort, reden, project: p })), loopt: k.loopt.slice(0, 20), later: k.later };
    if (!droog) await kv.set(STAND + r.id, s).catch(() => null);
    uit.push(s);
  }
  // INTAKE-POORT (Henkjan 4 dec 2026, "Ja"): wat nog niet goed in hnkjn.me staat, krijgt één intaketaak per 24 uur
  const intake = project ? [] : await import('./intake.js').then(I => I.intakeRonde(kv, stand, { nu, droog, host: 'https://hjdk-api-henq.vercel.app' })).catch(() => []);
  // 24-UURSKLOK (Henkjan 4 dec 2026: "Ik vind 48 uur lang . 24 doen", lib/uitkomst.js): elke lopende actie een besluit per 24 uur; geen besluit = de plank
  const besluit = project ? [] : await import('./uitkomst.js').then(U => U.besluitRonde(kv, rijen, { nu, droog })).catch(() => []);
  const samen = { t: new Date(nu).toISOString(), dag: dagC(nu), ok: true, droog, projecten: uit.length, opgeruimd: totaal, perSoort, loopt: uit.reduce((a, s) => a + s.loopt.length, 0), later, intake: intake.map(i => ({ project: i.project, mis: i.mis, gebeurt: i.gebeurt })), besluit };
  if (!droog && !project) await kv.set(LAATST, samen).catch(() => null);
  return { ...samen, standen: uit };
}
// voor de aanroepers zonder eigen foutafhandeling: een mislukte ronde staat dan ook als mislukt op hnkjn.me
export async function opruimRondeVeilig(kv, stand, opt = {}) {
  try { return await opruimRonde(kv, stand, opt); }
  catch (e) { const f = { t: new Date(opt.nu || Date.now()).toISOString(), dag: dagC(opt.nu), ok: false, fout: kort(e?.message || e, 200) }; await kv.set(LAATST, f).catch(() => null); return f; }
}
export async function opruimLees(kv, ids = []) {
  const laatst = await kv.get(LAATST).catch(() => null), standen = {};
  await Promise.all(ids.map(async id => { const s = await kv.get(STAND + id).catch(() => null); if (s) standen[id] = s; }));
  return { laatst, standen };
}
export function opruimTekst(u) {
  const l = ['OPRUIMEN (elke nacht 03:17 Curaçao): acties die nergens op slaan gaan uit de lijsten, terugzetten kan altijd.'];
  const s = u?.laatst; l.push(s ? (s.ok ? 'Laatste ronde ' + s.t + ': ' + s.opgeruimd + ' opgeruimd ' + JSON.stringify(s.perSoort || {}) + ', ' + s.loopt + ' kloppen niet maar lopen nog' : 'Laatste ronde mislukt ' + s.t + ': ' + s.fout) : 'Nog niet gedraaid.');
  for (const st of Object.values(u?.standen || {})) { if (!st.opgeruimd.length && !st.loopt.length) continue; l.push('', st.project + ' · ' + st.opgeruimd.length + ' opgeruimd · ' + st.loopt.length + ' lopen nog'); for (const x of st.opgeruimd) l.push('- ' + (OPRUIM_SOORT[x.soort] || x.soort) + ': ' + x.titel + ' · ' + x.reden); for (const x of st.loopt) l.push('- (loopt, ' + x.waarom + ') ' + x.titel + ' · ' + x.reden); }
  return l.join('\n');
}
