// Clickmind Journey Meet (OnO t5qmi7, 4 dec 2026): dagcohort van unieke bezoekers met de vijf stappen
// aankomst, interesse, start, resultaat, terug binnen 7 dagen. Bouwt voort op journey-learning.js (saveJourney, validateCohort,
// analyseCohort) en de mensmeter (lib/mensmeter.js score). Eerst voor keuzehulpen (chat), kadoly (zegelpagina) en tk (adreslijn).
//
// Wat is een cohort: de unieke bezoekers van dag D (UTC), door hun eerste-partij id (localStorage, per domein, 16 willekeurige hex,
// nooit cross-site, geen PII, geen IP bewaard). Het venster is kalenderdag D tot en met D+6; op D+7 00:00 UTC is het gesloten en meldt
// de journey-ronde het cohort (sluit). Eén persoon telt in één cohort (de dag van zijn eerste bezoek) en in elke stap hooguit één keer.
// Streng genest: een persoon telt in interesse alleen als hij ook aankomst heeft, in start alleen met interesse, in resultaat alleen met
// start, in terug alleen met resultaat. Eventtellingen en kliks per dag leveren zo geen schijnconversie.
// Uitgesloten: bots, datacenter, tests, eigen verkeer en elke bezoeker wiens beste mensmeter-score onder 60 blijft (60 vraagt minstens
// 3 s zichtbaar met echte aanraking, scroll of toets; een bezoeker die na een seconde wegging telt dus niet als aankomst).
// terug = het toestel kwam op een latere kalenderdag binnen het venster nog eens op een pagina met de meting.
import { score, serverSignalen, dcVan, laadDc } from './mensmeter.js';
import { saveJourney, JOURNEY_KEYS, ROUTES } from './journey-learning.js';

export const JR_DAG = 86400000, JR_MENS = 60, JR_VENSTER = 7, JR_TTL = 45 * 86400;
const P = 'mm:jr:';
// route per project: welke hosts meten, welke stappen betekenen wat, wat de meting NIET is
export const JR_ROUTES = {
  keuzehulpen: { hosts: ['keuzehulp.best', 'whichtobuy.best', 'kaufberater.best'], route: 'Keuzehulp-chat (stekkerbatterij en alle keuzehulpen)',
    stappen: ROUTES.keuzehulpen,
    let: 'Resultaat is een doorklik naar de winkel, geen aankoop: aankopen bij Amazon of bol zijn niet per persoon zichtbaar.' },
  kadoly: { hosts: ['kadoly.com', 'go.kadoly.com', 'gids.kadoly.com'], route: 'Spaarzegelpagina',
    stappen: ROUTES.kadoly,
    let: 'Resultaat is de aanmelding voor de zegels (lead), geen aankoop in de winkel; terug telt elke Kadoly-pagina met de meting.' },
  tk: { hosts: ['taniakross.media'], route: 'Adreslijn',
    stappen: ROUTES.tk,
    let: 'Pas actief zodra de meetregel op taniakross.media staat (Tania beheert die site zelf).' },
};
const KANALEN = { b: 'betaald', m: 'mail', o: 'organisch', s: 'social', d: 'direct', x: 'overig' };
const APP = { m: 'mobiel', t: 'tablet', d: 'desktop', o: 'onbekend' };
const KL = Object.fromEntries(Object.entries(KANALEN).map(([a, b]) => [b, a])), AL = Object.fromEntries(Object.entries(APP).map(([a, b]) => [b, a]));
const dagStr = n => new Date(n).toISOString().slice(0, 10);
const dagStart = n => Date.parse(dagStr(n) + 'T00:00:00Z');
const low = x => String(x == null ? '' : x).toLowerCase().slice(0, 80);
const num = (x, max = 1e7) => { const n = Number(x); return Number.isFinite(n) && n >= 0 ? Math.min(max, Math.round(n)) : 0; };

export function kanaalVan(x) {
  x = x || {}; const um = low(x.um), us = low(x.us), r = low(x.r).replace(/^www\./, '');
  if (x.pd || x.mc || /^(cpc|ppc|paid|display|cpm|cpv|banner|popunder|push|paidsocial)$/.test(um) || /propeller|mgid|mondiad|richads|zeropark|adsterra/.test(us)) return 'betaald';
  if (/^(e-?mail|mail|newsletter|nieuwsbrief)$/.test(um) || /^(e-?mail|mail|newsletter|mailmind)/.test(us)) return 'mail';
  if (/(^|\.)(google|bing|duckduckgo|ecosia|yahoo|startpage|qwant|brave|baidu|yandex)\./.test(r) || /perplexity|chatgpt|openai|copilot\.|gemini\.|claude\.ai|you\.com|wikipedia/.test(r)) return 'organisch';
  if (/facebook|instagram|(^|\.)fb\.|(^|\.)t\.co$|twitter|(^|\.)x\.com$|linkedin|lnkd\.in|pinterest|tiktok|youtube|youtu\.be|whatsapp|wa\.me|reddit|threads\.net/.test(r) || /social|facebook|instagram|tiktok|pinterest|linkedin/.test(us) || /^social/.test(um)) return 'social';
  if (!r && !um && !us) return 'direct';
  return 'overig';
}
export function apparaatVan(ua, mtp) {
  ua = String(ua || ''); if (!ua) return 'onbekend';
  if (/iPad|Tablet|PlayBook|Silk\//.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) || (/Macintosh/.test(ua) && Number(mtp) > 1)) return 'tablet';
  if (/Mobi|iPhone|iPod|Android/.test(ua)) return 'mobiel';
  return 'desktop';
}
// record per persoon: "m|k|a|i|s|r|z" (beste score, kanaal, apparaat, dagnummer eerste interesse/start/resultaat of -, bitmasker gezien-dagen)
export function leesRec(s) {
  const x = String(s || '').split('|'); if (x.length < 7) return null;
  const d = v => (v === '-' || v === '' ? null : Number(v));
  return { m: Number(x[0]), k: KANALEN[x[1]] || 'overig', a: APP[x[2]] || 'onbekend', i: d(x[3]), s: d(x[4]), r: d(x[5]), z: Number(x[6]) || 0 };
}
export function schrijfRec(r) { return [Number.isFinite(r.m) ? r.m : -1, KL[r.k] || 'x', AL[r.a] || 'o', r.i == null ? '-' : r.i, r.s == null ? '-' : r.s, r.r == null ? '-' : r.r, r.z | 0].join('|'); }
// tel een set records streng genest; alleen mensen (score >= 60)
export function telRecords(recs, filter) {
  const t = { aankomst: 0, interesse: 0, start: 0, resultaat: 0, terug: 0 }, uit = { onbewezen: 0 };
  for (const r of recs) {
    if (filter && !filter(r)) continue;
    if (!(r.m >= JR_MENS)) { uit.onbewezen++; continue; }
    t.aankomst++; if (r.i == null) continue; t.interesse++; if (r.s == null) continue; t.start++; if (r.r == null) continue; t.resultaat++;
    if ((r.z & ~1) !== 0) t.terug++;
  }
  return { telling: t, uit };
}
// browsersignalen veilig inkorten voor de mensmeter (alleen tellers en vlaggen)
function signalen(c) {
  if (!c || typeof c !== 'object') return null;
  return { ua: String(c.ua || '').slice(0, 300), wd: c.wd ? 1 : 0, nt: num(c.nt, 1e5), nk: num(c.nk, 1e5), nw: num(c.nw, 1e5), mm: num(c.mm, 1e5), vis: num(c.vis, 36e5), nu: num(c.nu, 1e5), mtp: num(c.mtp, 50), lg0: c.lg0 ? 1 : 0 };
}
async function telUit(kv, project, dag, reden) { try { await kv.raw(['HINCRBY', P + 'uit', project + '|' + dag + '|' + reden, '1']); await kv.raw(['EXPIRE', P + 'uit', String(JR_TTL)]); } catch (e) {} }

// Eén beacon van de meting. b = { p: project, h: host, v: id (16 hex), d: dag van eerste bezoek, s: a|i|s|r|p|m, c: signalen, r: verwijzer-host, u: {um, us, pd, mc}, t: test }
export async function jrMeld(kv, b, req, now = Date.now()) {
  b = b && typeof b === 'object' ? b : {};
  const p = String(b.p || ''), route = JR_ROUTES[p], v = String(b.v || '').toLowerCase(), d = String(b.d || ''), s = String(b.s || '');
  if (!route || !/^[0-9a-f]{16}$/.test(v) || !/^\d{4}-\d{2}-\d{2}$/.test(d) || !['a', 'i', 's', 'r', 'p', 'm'].includes(s)) return { ok: false, fout: 'p, v (16 hex), d en s' };
  const host = low(b.h).replace(/^www\./, ''); if (!route.hosts.includes(host)) return { ok: false, fout: 'host hoort niet bij dit project' };
  const begin = Date.parse(d + 'T00:00:00Z'), off = Math.floor((dagStart(now) - begin) / JR_DAG);
  if (!Number.isFinite(begin) || dagStr(begin) !== d || off < 0 || off > JR_VENSTER - 1) return { ok: true, genegeerd: 'buiten venster' };
  if (b.t) { await telUit(kv, p, d, 'test'); return { ok: true, genegeerd: 'test' }; }
  const srv = req && req.headers ? serverSignalen(req) : { ua: '' };
  await Promise.race([laadDc(kv).catch(() => {}), new Promise(r => setTimeout(r, 1500))]); // datacenterlijsten, zoals verwerkBeacon (één keer per instantie)
  const dc = dcVan(srv);
  if (!srv.ua || /bot|crawl|spider|slurp|preview|lighthouse|headless|monitor|curl\/|wget\/|python|axios|node-fetch/i.test(srv.ua)) { await telUit(kv, p, d, 'bot'); return { ok: true, genegeerd: 'bot' }; }
  if (dc.dc === true) { await telUit(kv, p, d, 'datacenter'); return { ok: true, genegeerd: 'datacenter' }; }
  const c = signalen(b.c), sc = score({ c, s: Object.assign({}, srv, dc) }).score;
  const key = P + p + ':' + d; let rec = leesRec(await kv.raw(['HGET', key, v]).catch(() => null)); const nieuw = !rec;
  if (!rec) {
    if (s !== 'a') return { ok: true, genegeerd: 'geen aankomst bekend' };
    const u = b.u && typeof b.u === 'object' ? b.u : {};
    rec = { m: -1, k: kanaalVan({ r: b.r, um: u.um, us: u.us, pd: u.pd, mc: u.mc }), a: apparaatVan(srv.ua, c && c.mtp), i: null, s: null, r: null, z: 0 };
  }
  rec.m = Math.max(rec.m, sc); rec.z |= (1 << off);
  if (s === 'i' || s === 's' || s === 'r') { const k = { i: 'i', s: 's', r: 'r' }[s]; if (rec[k] == null) rec[k] = off; }
  await kv.raw(['HSET', key, v, schrijfRec(rec)]);
  if (nieuw) await kv.raw(['EXPIRE', key, String(JR_TTL)]).catch(() => {});
  return { ok: true, nieuw, score: rec.m >= 0 ? rec.m : null };
}

async function leesDag(kv, project, dag) {
  const h = await kv.raw(['HGETALL', P + project + ':' + dag]).catch(() => null);
  const vals = Array.isArray(h) ? h.filter((_, i) => i % 2 === 1) : Object.values(h || {});
  return vals.map(leesRec).filter(Boolean);
}
async function uitDag(kv, project, dag) {
  const h = await kv.raw(['HGETALL', P + 'uit']).catch(() => null), o = {}; const a = Array.isArray(h) ? h : Object.entries(h || {}).flat();
  for (let i = 0; i + 1 < a.length; i += 2) { const [pp, dd, rd] = String(a[i]).split('|'); if (pp === project && dd === dag) o[rd] = Number(a[i + 1]) || 0; }
  return o;
}
// Bouw het cohort (alle kanalen en apparaten) en de segmenten voor één projectdag, in de vorm van journey-meld
export async function jrCohorten(kv, project, dag, now = Date.now()) {
  const route = JR_ROUTES[project], recs = await leesDag(kv, project, dag), uit = await uitDag(kv, project, dag);
  const alle = telRecords(recs), bron = 'https://hjdk-api-henq.vercel.app/api/mm/dashboard?minds=journey-stand&project=' + project;
  const bewijs = rd => 'Eerste-partij toestel-id, unieke bezoekers van ' + dag + ', venster 7 dagen (dag 0 t/m 6), streng genest, mensmeter-score vanaf ' + JR_MENS + '; ' +
    rd.onbewezen + ' bezoekers onder 60 of zonder gedragsbewijs, ' + (uit.bot || 0) + ' bots, ' + (uit.datacenter || 0) + ' datacenter en ' + (uit.test || 0) + ' tests uitgesloten. ' + route.let;
  const mk = (kanaal, apparaat, filter) => { const x = telRecords(recs, filter); return { telling: x.telling, cohort: { dag, kanaal, apparaat, venster: JR_VENSTER, uniek: true, zelfdeCohort: true, telling: x.telling, bron, bewijs: bewijs(x.uit) } }; };
  const lijst = [mk('alle', 'alle', null)];
  for (const k of Object.values(KANALEN)) { const x = mk(k, 'alle', r => r.k === k); if (x.telling.aankomst >= 30) lijst.push(x); }
  for (const a of Object.values(APP)) { const x = mk('alle', a, r => r.a === a); if (x.telling.aankomst >= 30) lijst.push(x); }
  const verdeling = { 'onder 40': 0, '40 tot 50': 0, '50 tot 60': 0, '60 en hoger': 0 }; for (const r of recs) verdeling[r.m >= 60 ? '60 en hoger' : r.m >= 50 ? '50 tot 60' : r.m >= 40 ? '40 tot 50' : 'onder 40']++;
  return { project, dag, bezoekers: recs.length, mensen: alle.telling.aankomst, onbewezen: alle.uit.onbewezen, verdeling, uit, cohorten: lijst };
}
// Sluit alle cohorten die 7 dagen oud zijn (venster voorbij) en meld ze via saveJourney. Idempotent per project en dag.
export async function jrSluit(kv, now = Date.now(), opts = {}) {
  const uit = [], projecten = opts.projecten || null;
  for (const project of Object.keys(JR_ROUTES)) {
    for (let i = JR_VENSTER; i <= 40; i++) {
      const dag = dagStr(dagStart(now) - i * JR_DAG); if (dagStart(now) - Date.parse(dag + 'T00:00:00Z') < JR_VENSTER * JR_DAG) continue;
      const gedaan = await kv.raw(['HGET', P + 'gesloten', project + '|' + dag]).catch(() => null); if (gedaan) continue;
      const x = await jrCohorten(kv, project, dag, now); if (!x.bezoekers) continue;
      const gemeld = [];
      for (const c of x.cohorten) { if (c.telling.aankomst < 1) continue; const r = await saveJourney(kv, project, c.cohort, now, projecten); gemeld.push({ kanaal: c.cohort.kanaal, apparaat: c.cohort.apparaat, ok: !!r.ok, telling: c.telling, fout: r.ok ? undefined : r.fout }); }
      if (gemeld.some(g => g.ok)) { await kv.raw(['HSET', P + 'gesloten', project + '|' + dag, String(now)]); await kv.raw(['EXPIRE', P + 'gesloten', String(120 * 86400)]).catch(() => {}); }
      uit.push({ project, dag, bezoekers: x.bezoekers, mensen: x.mensen, gemeld });
    }
  }
  return { ok: true, t: new Date(now).toISOString(), gesloten: uit };
}
// Stand van de lopende en gesloten cohorten per project (alleen lezen)
export async function jrStand(kv, now = Date.now(), project = '') {
  const out = [];
  for (const p of Object.keys(JR_ROUTES)) {
    if (project && p !== project) continue;
    const dagen = [];
    for (let i = 0; i < JR_VENSTER + 3; i++) {
      const dag = dagStr(dagStart(now) - i * JR_DAG), x = await jrCohorten(kv, p, dag, now); if (!x.bezoekers) continue;
      const gesloten = await kv.raw(['HGET', P + 'gesloten', p + '|' + dag]).catch(() => null), sluit = dagStr(Date.parse(dag + 'T00:00:00Z') + JR_VENSTER * JR_DAG);
      dagen.push({ dag, bezoekers: x.bezoekers, mensen: x.mensen, onbewezen: x.onbewezen, scores: x.verdeling, uit: x.uit, telling: x.cohorten[0].telling, status: gesloten ? 'gemeld' : Date.parse(sluit + 'T00:00:00Z') <= now ? 'sluit bij de volgende ronde' : 'loopt', sluitOp: sluit });
    }
    out.push({ project: p, route: JR_ROUTES[p].route, stappen: JR_ROUTES[p].stappen, let: JR_ROUTES[p].let, hosts: JR_ROUTES[p].hosts, dagen });
  }
  return { ok: true, t: new Date(now).toISOString(), uitleg: 'Dagcohort van unieke bezoekers (eerste-partij id), venster 7 dagen, streng genest, mensmeter vanaf ' + JR_MENS + '. Gesloten cohorten gaan via de journey-ronde naar journey-meld.', projecten: out, stappen: JOURNEY_KEYS };
}
