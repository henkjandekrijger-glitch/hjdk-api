// Instructieregister en weekanalyse (Henkjan 1 dec 2026: "Sla al mijn instructies op en geef per week een analyse zodat ik ook kan leren .
// Dit is een ONO voor hnkjn.me faclitair .").
// Bronnen: (1) zijn besluiten op hnkjn.me (taak, antwoord; mm:dash:besluit, 60 dagen) worden elke dag permanent gekopieerd naar mm:dash:instructies;
// (2) instructies die hij in een chat geeft meldt die chat met ?zet={"instructie":{"tekst","project","chat"}} (ook een lijst).
// De weekanalyse is rekenwerk (geen model); de maandagronde 'instructie-analyse' (lib/rondes.js) schrijft er de lessen bij.
import crypto from 'node:crypto';

export const INSTR = 'mm:dash:instructies';
const BESLUIT = 'mm:dash:besluit', TAKEN = 'mm:dash:taken';
const kort = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
const curDag = t => new Date(t - 4 * 36e5).toISOString().slice(0, 10);
async function alles(kv, key) { let h = []; try { h = (await kv.raw(['HGETALL', key])) || []; } catch (e) {} if (!Array.isArray(h)) h = Object.entries(h).flat(); const uit = {}; for (let i = 0; i + 1 < h.length; i += 2) { try { const v = JSON.parse(h[i + 1]); if (v && typeof v === 'object') uit[String(h[i])] = v; } catch (e) {} } return uit; }

// Maandag van de week (Curaçao) als JJJJ-MM-DD
export function weekVan(t) { const d = new Date(Date.parse(curDag(t) + 'T12:00:00Z')); const wd = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - wd); return d.toISOString().slice(0, 10); }
const OPDR = /^OnO-OPDRACHT VAN HENKJAN VIA HNKJN\.ME: "([\s\S]*?)"\. Werkwijze/;
const schoon = tekst => { const m = OPDR.exec(String(tekst || '')); return kort(m ? m[1] : tekst, 1500); };

// Dagelijks (vanuit vulRooster) en bij elke analyse: besluiten van Henkjan naar het permanente register, met de stand van de taak erbij.
export async function bewaarInstructies(kv, nu = Date.now()) {
  const [b, t, r] = await Promise.all([alles(kv, BESLUIT), alles(kv, TAKEN), alles(kv, INSTR)]);
  let nieuw = 0, bij = 0;
  for (const x of Object.values(b)) {
    if (!['taak', 'antwoord'].includes(x.soort) || !x.tekst) continue;
    const id = 'b' + x.id, taak = x.taak ? t[x.taak] : null, oud = r[id];
    const rec = { id, t: x.t, tekst: schoon(x.tekst), project: x.project || taak?.project || '', soort: x.soort, over: kort(x.over, 300), bron: 'hnkjn.me', via: x.via || '', taak: x.taak || '',
      status: taak?.status || oud?.status || '', klaarT: taak?.klaarT || oud?.klaarT || '', resultaat: kort(taak?.resultaat || oud?.resultaat, 400), output: taak?.output || oud?.output || '', door: taak?.door || oud?.door || '' };
    const s = JSON.stringify(rec); if (oud && JSON.stringify(oud) === s) continue;
    await kv.raw(['HSET', INSTR, id, s]); if (oud) bij++; else nieuw++;
  }
  return { ok: true, nieuw, bijgewerkt: bij };
}

// Een chat meldt een instructie die Henkjan daar gaf. Ontdubbeld op tekst + dag.
export async function zetInstructie(kv, o, wie = '', nu = Date.now()) {
  const lijst = (Array.isArray(o) ? o : [o]).slice(0, 60), ok = [];
  for (const x of lijst) {
    const tekst = kort(x && x.tekst, 1500); if (tekst.length < 4) continue;
    const t = Number.isFinite(Date.parse(x.t)) && Date.parse(x.t) <= nu ? new Date(Date.parse(x.t)).toISOString() : new Date(nu).toISOString();
    const id = 'c' + crypto.createHash('sha256').update(tekst + '|' + curDag(Date.parse(t))).digest('hex').slice(0, 12);
    const rec = { id, t, tekst, project: kort(x.project, 40), soort: 'chat', bron: kort(x.bron || 'chat', 30), chat: kort(x.chat || wie, 60), via: 'gemeld door ' + kort(wie || 'chat', 40) };
    await kv.raw(['HSETNX', INSTR, id, JSON.stringify(rec)]); ok.push(id);
  }
  if (!ok.length) return { ok: false, fout: 'instructie: {"tekst":"<letterlijk wat Henkjan zei>","project":"<id>","chat":"<naam van de chat>","t":"<ISO, wanneer>"} of een lijst daarvan' };
  return { ok: true, instructies: ok.length };
}
export async function zetAnalyse(kv, o, wie = '', nu = Date.now()) {
  const week = /^\d{4}-\d{2}-\d{2}$/.test(o?.week || '') ? o.week : weekVan(nu - 7 * 864e5);
  const lessen = (Array.isArray(o?.lessen) ? o.lessen : []).map(x => kort(x, 400)).filter(Boolean).slice(0, 6);
  if (!lessen.length) return { ok: false, fout: 'instructieanalyse: {"week":"<maandag JJJJ-MM-DD>","lessen":["<les voor Henkjan>","..."],"systeem":["<wat het systeem nu anders doet>"]}' };
  const rec = { id: 'analyse|' + week, t: new Date(nu).toISOString(), week, lessen, systeem: (Array.isArray(o.systeem) ? o.systeem : []).map(x => kort(x, 400)).filter(Boolean).slice(0, 6), wie: kort(wie, 40) };
  await kv.raw(['HSET', INSTR, rec.id, JSON.stringify(rec)]); return { ok: true, week };
}

const STOP = new Set('deze die dat dit een van het voor met naar maar ook niet wel moet moeten wordt worden zijn heeft hebben alle alles iets meer zodat want omdat waar wanneer gewoon altijd nooit even graag maak make doen zorg zorgen kunnen kan mijn jouw onze over door dan als bijv echt nog weer hier daar the and for this that with'.split(' '));
const woorden = s => new Set(String(s).toLowerCase().replace(/https?:\S+/g, ' ').normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !STOP.has(w)));
const lijkt = (a, b) => { if (!a.size || !b.size) return 0; let n = 0; for (const w of a) if (b.has(w)) n++; return n / Math.min(a.size, b.size); };
const SOORT = [
  ['correctie', /\b(niet|nooit|klopt|fout|wil ik niet|dat wil ik|onoverzichtelijk|afbroken|afgebroken|blob|slaat|waarom|nog steeds|weer)\b/i],
  ['stoppen of weghalen', /\b(stop|uit|weg|verwijder|schrap|skip|haal)\b/i],
  ['bouwen of maken', /\b(maak|bouw|zet|voeg|nieuw|ono|start)\b/i],
  ['vraag', /\?/]];
const soortVan = x => x.soort === 'antwoord' ? 'besluit (antwoord)' : (SOORT.find(([, r]) => r.test(x.tekst)) || ['overig'])[0];
const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

export function weekAnalyse(alle, week, nu = Date.now()) {
  const items = alle.filter(x => !String(x.id).startsWith('analyse|') && x.tekst);
  const inWeek = w => items.filter(x => weekVan(Date.parse(x.t)) === w);
  const vorige = (() => { const d = new Date(week + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 7); return d.toISOString().slice(0, 10); })();
  const deze = inWeek(week), vorig = inWeek(vorige);
  const tel = (a, f) => { const m = {}; for (const x of a) { const k = f(x) || 'zonder project'; m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((x, y) => y[1] - x[1]); };
  // herhaling: dezelfde instructie (zelfde woorden) die hij in de afgelopen 30 dagen al eens gaf
  const ouder = items.filter(x => Date.parse(x.t) < Date.parse(week + 'T04:00:00Z') && Date.parse(x.t) > Date.parse(week + 'T04:00:00Z') - 30 * 864e5);
  const herhaald = [];
  for (const x of deze.filter(y => y.soort !== 'antwoord')) { const w = woorden(x.tekst); if (w.size < 3) continue;
    const eerder = [...ouder, ...deze.filter(y => Date.parse(y.t) < Date.parse(x.t))].find(y => y.soort !== 'antwoord' && lijkt(w, woorden(y.tekst)) >= 0.6);
    if (eerder) herhaald.push({ tekst: kort(x.tekst, 140), eerder: kort(eerder.tekst, 140), eerderT: eerder.t, t: x.t }); }
  const opdr = deze.filter(x => x.soort !== 'antwoord');
  const klaar = opdr.filter(x => x.status === 'klaar' && x.klaarT), uren = klaar.map(x => (Date.parse(x.klaarT) - Date.parse(x.t)) / 36e5).filter(n => n >= 0);
  const open = opdr.filter(x => ['wacht', 'bezig', 'jij'].includes(x.status));
  const oudOpen = open.filter(x => nu - Date.parse(x.t) > 3 * 864e5);
  const soorten = tel(deze, soortVan), corr = deze.filter(x => soortVan(x) === 'correctie');
  const projecten = tel(deze, x => x.project);
  const corrProj = tel(corr, x => x.project)[0];
  const metOno = klaar.filter(x => x.output).length;
  const lessen = [];
  if (herhaald.length) lessen.push(herhaald.length + ' van je ' + opdr.length + ' opdrachten herhaalden iets wat je eerder al vroeg (bv. "' + herhaald[0].tekst + '"). Dat is een lek in het systeem: zo\'n instructie hoort een vaste regel te worden, niet nog een keer gevraagd.');
  if (corr.length && corr.length / Math.max(1, deze.length) >= 0.25) lessen.push(Math.round(100 * corr.length / deze.length) + '% van je instructies corrigeerde eerder werk' + (corrProj ? ', het meest in ' + corrProj[0] + ' (' + corrProj[1] + ')' : '') + '. Daar lag de opdracht niet scherp genoeg vast of werd hij niet gecontroleerd vóór live.');
  if (opdr.length && !open.length && klaar.length) lessen.push('Alles wat je deze week vroeg is afgerond' + (med(uren) != null ? ', in de helft van de gevallen binnen ' + Math.round(med(uren) * 10) / 10 + ' uur' : '') + '.');
  if (oudOpen.length) lessen.push(oudOpen.length + ' opdracht(en) staan langer dan 3 dagen open, bv. "' + kort(oudOpen[0].tekst, 100) + '". Kies: afmaken of verwijderen.');
  if (klaar.length && metOno < klaar.length) lessen.push((klaar.length - metOno) + ' van ' + klaar.length + ' afgeronde opdrachten hebben geen OnO-uitkomst gekoppeld: daarvan weet je straks niet of ze iets opleverden.');
  if (projecten[0] && projecten[0][1] / Math.max(1, deze.length) >= 0.4) lessen.push('Je aandacht ging voor ' + Math.round(100 * projecten[0][1] / deze.length) + '% naar ' + projecten[0][0] + '. Past dat bij waar de grootste hefboom zit?');
  return { week, vorige, aantal: deze.length, vorigAantal: vorig.length, opdrachten: opdr.length, besluiten: deze.length - opdr.length, projecten, soorten,
    herhaald, klaar: klaar.length, open: open.length, oudOpen: oudOpen.map(x => ({ t: x.t, tekst: kort(x.tekst, 140), project: x.project })), medianUren: med(uren), metOno,
    lessen: lessen.slice(0, 4), lijst: deze.sort((a, b) => String(a.t).localeCompare(String(b.t))).map(x => ({ t: x.t, project: x.project, soort: soortVan(x), tekst: kort(x.tekst, 400), status: x.status || '', resultaat: kort(x.resultaat, 200) })) };
}

export async function instructiesStand(kv, nu = Date.now(), week = '') {
  await bewaarInstructies(kv, nu).catch(() => 0);
  const r = Object.values(await alles(kv, INSTR));
  const w = /^\d{4}-\d{2}-\d{2}$/.test(week) ? weekVan(Date.parse(week + 'T12:00:00Z')) : week === 'vorige' ? weekVan(nu - 7 * 864e5) : weekVan(nu);
  const a = weekAnalyse(r, w, nu), ronde = r.find(x => x.id === 'analyse|' + w);
  return { ...a, totaal: r.filter(x => !String(x.id).startsWith('analyse|')).length, sinds: r.filter(x => x.t).map(x => x.t).sort()[0] || '', ronde: ronde || null };
}

export function instructiesTekst(s) {
  const r = n => n == null ? 'onbekend' : n;
  return ['INSTRUCTIES VAN HENKJAN · week van maandag ' + s.week, 'Register: ' + s.totaal + ' instructies sinds ' + (s.sinds || '-').slice(0, 10) + '. Andere week: &week=JJJJ-MM-DD of &week=vorige.', '',
    'Deze week: ' + s.aantal + ' (vorige week ' + s.vorigAantal + '): ' + s.opdrachten + ' opdrachten, ' + s.besluiten + ' besluiten.',
    'Afgerond ' + s.klaar + ', open ' + s.open + (s.medianUren != null ? ', mediane doorlooptijd ' + Math.round(s.medianUren * 10) / 10 + ' uur' : '') + ', met OnO-uitkomst ' + s.metOno + '.',
    'Per project: ' + (s.projecten.map(([k, v]) => k + ' ' + v).join(', ') || '-'), 'Soort: ' + (s.soorten.map(([k, v]) => k + ' ' + v).join(', ') || '-'), '',
    'WAT JE KUNT LEREN', ...(s.lessen.length ? s.lessen.map(x => '- ' + x) : ['- Nog te weinig instructies deze week voor een patroon.']),
    ...(s.ronde ? ['', 'LESSEN UIT DE WEEKRONDE (' + s.ronde.t.slice(0, 10) + ')', ...s.ronde.lessen.map(x => '- ' + x), ...(s.ronde.systeem.length ? ['Het systeem doet nu anders:', ...s.ronde.systeem.map(x => '- ' + x)] : [])] : []),
    ...(s.herhaald.length ? ['', 'HERHAALD (je vroeg dit al eerder)', ...s.herhaald.map(x => '- ' + x.t.slice(0, 10) + ': "' + x.tekst + '" · eerder ' + x.eerderT.slice(0, 10) + ': "' + x.eerder + '"')] : []),
    ...(s.oudOpen.length ? ['', 'LANGER DAN 3 DAGEN OPEN', ...s.oudOpen.map(x => '- ' + x.t.slice(0, 10) + ' ' + (x.project || '') + ': ' + x.tekst)] : []),
    '', 'ALLE INSTRUCTIES DEZE WEEK', ...s.lijst.map(x => '- ' + x.t.slice(0, 16).replace('T', ' ') + ' UTC · ' + (x.project || '-') + ' · ' + x.soort + (x.status ? ' · ' + x.status : '') + ': ' + x.tekst + (x.resultaat ? ' → ' + x.resultaat : '')),
    '', 'Een chat meldt een instructie die Henkjan daar gaf: /api/mm/dashboard?zet={"instructie":{"tekst":"<letterlijk>","project":"<id>","chat":"<naam>"}}',
    'Weekronde schrijft lessen: ?zet={"instructieanalyse":{"week":"' + s.week + '","lessen":["..."],"systeem":["..."]}}'].join('\n') + '\n';
}
