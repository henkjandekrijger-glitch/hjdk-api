// Radar per project (Henkjan 2 dec 2026: "Elk project heeft een soort radar nodig voor dingen die ik niet meer zie of je niet snel ziet een soort
// regressie progressie test die iedere dag draait en waar uit een ONO kan komen omdat er ergens een enorme blokkade of lek zit" en "Ja voer door.
// Self healing is het inderdaad."). Elke ochtend (bestaande roosterronde 08:17 Curaçao, vangnet in vulRooster) vier lagen per project:
//   werkt   pagina's van het project en alles wat we de laatste 30 dagen leverden (regressietest), plus checks die uitvoerders toevoegen
//   stroomt kasboek (geld per dag) en de gemeten doelmaat, tegen het eigen normaal (zelfde weekdag laatste 4 weken)
//   meten   komt elke meting nog binnen (kasboek, doelmaat)
//   werk    draait ons werk (signalen van de uurcontrole, voorstellen die niet kunnen starten)
//   klopt   klopt ons werk: uitkomst van de nachtelijke opruimcheck (lib/opruim.js, 03:17 Curaçao): wat opgeruimd is en wat niet klopt maar nog loopt
// Self-healing: een kapotte pagina of achterlopende meting wordt meteen een hersteltaak (NoNo); een blokkade, lek of kans in de stroom met waarde
// vanaf 5% van het doel wordt een taak die er een actie met voorspelling van maakt. Kleiner blijft alleen zichtbaar. Checks zijn code, geen AI.
const STAND = 'mm:radar:stand:', HISTK = 'mm:radar:hist', CHECKS = 'mm:radar:checks:', NEGEER = 'mm:radar:negeer', TAAK = 'mm:radar:taak:';
import { KDP_CONTROLE_ALLEEN_SERVER } from './rondes.js';
const HOST = 'https://hjdk-api-henq.vercel.app';
export const RADAR_DREMPEL = 0.05; // Henkjan koos "vanaf 5% van het doel"
const MAX_TAKEN = 14; // per ronde; de rest staat de volgende ochtend weer klaar
const kort = (t, n = 200) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, n);
const dagC = (ms = Date.now()) => new Date(ms - 4 * 3600e3).toISOString().slice(0, 10); // Curaçaose dag
const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const med = a => { const s = a.filter(x => Number.isFinite(x)).sort((x, y) => x - y); if (!s.length) return null; const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const rond = x => Math.round(x * 100) / 100;
const dagNL = d => { const t = new Date(String(d).slice(0, 10) + 'T12:00:00Z'); return isNaN(t) ? String(d || '') : ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'][t.getUTCDay()] + ' ' + t.getUTCDate() + ' ' + ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][t.getUTCMonth()]; };
// Henkjan 3 dec 2026: "Als iets niet gezond is moet ik precies zien waarom en voorstel ONO om gezond te maken moet compleet klaar staan": elke vondst krijgt
// bewijs (de gemeten getallen per dag tegen het normaal, of wat er precies mis is) en herstel (wat er gebeurt om het gezond te maken).
function stroomBewijs(serie, vandaag, fmt) { return [3, 2, 1].map(i => { const d = plus(vandaag, -i), v = serie[d], n = normaal(serie, d); return dagNL(d) + ': ' + (Number.isFinite(v) ? fmt(v) : 'niet gemeten') + (n != null ? ' (normaal ' + fmt(n) + ')' : ''); }); }
const geldEh = e => /^\s*\$|usd|eur|winst|omzet|royalty|opbrengst/i.test(String(e || ''));
const SLA_OVER = /(^https:\/\/(hjdk-api[^/]*\.vercel\.app|claude\.ai|chatgpt\.com|kdpreports\.amazon\.com|advertising\.amazon\.com|[^/]*\.google\.com\/(ads|merchant))|\/login|\/signin)/i;

// ---------- werkt het: pagina's ----------
async function haal(url, ms = 9000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms), s = Date.now();
  try {
    const r = await fetch(url, { redirect: 'follow', signal: c.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; hnkjn-radar/1.0; +https://hnkjn.me)', accept: 'text/html,application/xhtml+xml,*/*' } });
    const tekst = (await r.text()).slice(0, 400000); return { status: r.status, ms: Date.now() - s, tekst };
  } catch (e) { const code = String(e?.cause?.code || ''), msg = String(e?.cause?.message || e?.message || ''); return { status: 0, ms: Date.now() - s, fout: e?.name === 'AbortError' ? 'geeft geen antwoord binnen ' + Math.round(ms / 1000) + ' seconden' : code === 'ENOTFOUND' ? 'is niet te vinden (domein of DNS)' : /CERT|SSL|TLS/i.test(code + msg) ? 'heeft een ongeldig certificaat' : 'is niet bereikbaar' + (code ? ' (' + code + ')' : '') }; }
  finally { clearTimeout(t); }
}
function oordeelPagina(r, bevat) {
  if ([401, 403, 429].includes(r.status)) return { ok: null, tekst: 'afgeschermd voor de radar (' + r.status + ')' };
  if (r.status >= 200 && r.status < 400) {
    if (bevat && !r.tekst.toLowerCase().includes(String(bevat).toLowerCase())) return { ok: false, tekst: 'laadt, maar "' + kort(bevat, 40) + '" staat er niet meer op' };
    if (r.tekst.replace(/<[^>]+>/g, '').trim().length < 80) return { ok: false, tekst: 'laadt, maar de pagina is leeg' };
    return { ok: true, tekst: 'laadt in ' + (r.ms / 1000).toFixed(1).replace('.', ',') + ' s' + (r.ms > 6000 ? ' (traag)' : '') };
  }
  return { ok: false, tekst: r.status ? 'geeft fout ' + r.status : r.fout || 'geen antwoord' };
}
async function poolAll(items, n, fn) { const uit = new Array(items.length); let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; uit[k] = await fn(items[k]); } })); return uit; }
function paginaChecks(p, eigen) {
  const l = [], gezien = new Set(), voeg = (url, naam, bron, bevat) => { url = String(url || '').trim().replace(/[).,]+$/, ''); if (!/^https:\/\/[^\s]+\.[^\s]+/.test(url) || SLA_OVER.test(url)) return; const k = url.replace(/\/$/, ''); if (gezien.has(k)) return; gezien.add(k); l.push({ id: 'p:' + k.replace(/^https:\/\/(www\.)?/, '').slice(0, 90), laag: 'werkt', naam, url, bron, ...(bevat ? { bevat } : {}) }); };
  if (p.site) voeg(p.site, 'Hoofdpagina', 'project');
  for (const c of eigen || []) if (c.url) voeg(c.url, c.naam || 'Eigen check', 'toegevoegd', c.bevat);
  const geleverd = (p.output?.items || []).filter(x => x.link && !x.weg && !x.auto && (x.geleverd || x.status === 'geregistreerd')).sort((a, b) => String(b.geleverd || b.t || b.dag).localeCompare(String(a.geleverd || a.t || a.dag))).slice(0, 6);
  for (const x of geleverd) voeg(x.link, 'Geleverd: ' + kort(x.titel || x.wat, 60), 'output:' + x.id);
  return l.slice(0, 10);
}

// ---------- stroomt het: tegen het eigen normaal ----------
function normaal(serie, dag) {
  const wk = [1, 2, 3, 4].map(w => serie[plus(dag, -7 * w)]).filter(Number.isFinite);
  if (wk.length >= 2) return med(wk);
  const twee = []; for (let i = 1; i <= 14; i++) { const v = serie[plus(dag, -i)]; if (Number.isFinite(v)) twee.push(v); }
  return twee.length >= 5 ? med(twee) : null;
}
// serie: {dag: waarde}; alleen gemeten dagen tellen (een ontbrekende dag is onbekend, geen nul)
export function stroomVondst(serie, vandaag) {
  const d = [1, 2, 3].map(i => plus(vandaag, -i)), v = d.map(x => serie[x]), n = d.map(x => normaal(serie, x));
  if (!Number.isFinite(v[0]) || !Number.isFinite(v[1]) || !(n[0] > 0) || !(n[1] > 0)) return null;
  const pct = (a, b) => Math.round(100 * (a - b) / b);
  if (v[0] === 0 && v[1] === 0) return { soort: 'blokkade', tekst: 'twee dagen op rij nul, normaal ' + rond(n[0]) + ' per dag', tekort: (n[0] + n[1]) / 2, dagen: [d[1], d[0]] };
  if (v[0] < 0.6 * n[0] && v[1] < 0.6 * n[1]) return { soort: 'lek', tekst: 'twee dagen op rij ' + Math.abs(pct((v[0] + v[1]) / 2, (n[0] + n[1]) / 2)) + '% onder het eigen normaal', tekort: ((n[0] - v[0]) + (n[1] - v[1])) / 2, dagen: [d[1], d[0]] };
  if (Number.isFinite(v[2]) && n[2] > 0 && v.every((x, i) => x < 0.85 * n[i]) && (v[0] + v[1] + v[2]) <= 0.75 * (n[0] + n[1] + n[2])) return { soort: 'lek', langzaam: true, tekst: 'drie dagen op rij lager, samen ' + Math.abs(pct(v[0] + v[1] + v[2], n[0] + n[1] + n[2])) + '% onder het eigen normaal; geen dag viel los op', tekort: ((n[0] - v[0]) + (n[1] - v[1]) + (n[2] - v[2])) / 3, dagen: [d[2], d[0]] };
  if (v[0] > 1.4 * n[0] && v[1] > 1.4 * n[1]) return { soort: 'opschalen', tekst: 'twee dagen op rij ' + pct((v[0] + v[1]) / 2, (n[0] + n[1]) / 2) + '% boven het eigen normaal', tekort: -(((v[0] - n[0]) + (v[1] - n[1])) / 2), dagen: [d[1], d[0]] };
  return null;
}
// welk deel van het doel wacht erachter (per dag tekort in de eenheid van het doel)
export function aandeelVanDoel(doel, perDag, nu = Date.now()) {
  if (!doel || !(Number(doel.waarde) > 0) || !Number.isFinite(perDag)) return null;
  const eh = String(doel.eenheid || '').toLowerCase(), g = Number(doel.waarde);
  if (/per\s+dag/.test(eh)) return Math.abs(perDag) / g;
  if (/per\s+(7\s+dagen|week)/.test(eh)) return Math.abs(perDag) * 7 / g;
  const dg = doel.datum ? Math.max(1, Math.ceil((Date.parse(doel.datum + 'T23:59:59-04:00') - nu) / 864e5)) : 30;
  return Math.abs(perDag) * dg / g;
}

// ---------- de ronde ----------
async function leesHist(kv) { let h = []; try { h = (await kv.raw(['HGETALL', 'mm:dash:nuhist'])) || []; } catch {} if (h && !Array.isArray(h)) h = Object.entries(h).flat(); const r = {}; for (let i = 0; i + 1 < h.length; i += 2) { const [p, d] = String(h[i]).split('|'); (r[p] || (r[p] = {}))[d] = Number(h[i + 1]); } return r; }
async function hgetall(kv, k) { let h = []; try { h = (await kv.raw(['HGETALL', k])) || []; } catch {} if (h && !Array.isArray(h)) return h; const r = {}; for (let i = 0; i + 1 < h.length; i += 2) r[h[i]] = h[i + 1]; return r; }

export async function radarRonde(kv, stand, { nu = Date.now(), project = '', taken = true } = {}) {
  const vandaag = dagC(nu), [{ geldReeks }, C, T] = await Promise.all([import('./dashgeld.js'), import('./continuiteit.js'), import('./taken.js')]);
  const reeks = await geldReeks(kv).catch(() => ({})), hist = await leesHist(kv), negeer = await hgetall(kv, NEGEER);
  const rijen = stand?.sturing?.rijen || [], signalen = (() => { try { return C.continuiteitData(stand, nu).signalen || []; } catch { return []; } })();
  const lopend = new Map(((await T.leesTaken(kv).catch(() => ({ taken: [] }))).taken || []).map(x => [x.id, x]));
  const projecten = (stand?.projecten || []).filter(p => !p.archief && !p.pauze && (!project || p.id === project)); // pauze (4 dec 2026): geen vondsten en geen taken tot Hervat
  // pagina's van alle projecten in één pool
  const per = {}; for (const p of projecten) { const eigen = (await kv.get(CHECKS + p.id).catch(() => null)) || []; per[p.id] = { p, eigen, paginas: paginaChecks(p, eigen) }; }
  const alle = Object.values(per).flatMap(x => x.paginas.map(c => ({ c, id: x.p.id })));
  const res = await poolAll(alle, 8, async ({ c }) => { let r = await haal(c.url), o = oordeelPagina(r, c.bevat); if (o.ok === false) { await new Promise(z => setTimeout(z, 2000)); r = await haal(c.url); o = oordeelPagina(r, c.bevat); } return o; });
  alle.forEach((x, i) => Object.assign(x.c, res[i]));
  let nieuweTaken = 0; const uit = [];
  for (const p of projecten) {
    const { paginas } = per[p.id], r = rijen.find(x => x.id === p.id), doel = r?.doel?.waarde != null ? r.doel : null, checks = [], vondsten = [];
    checks.push(...paginas.map(c => ({ id: c.id, laag: 'werkt', naam: c.naam, url: c.url, ok: c.ok, tekst: c.tekst })));
    for (const c of paginas) if (c.ok === false) vondsten.push({ id: c.id, laag: 'werkt', soort: 'blokkade', nono: true, titel: c.naam + ' ' + c.tekst, tekst: c.url + ' ' + c.tekst + ' (twee keer gemeten, ' + new Date(nu).toISOString().slice(11, 16) + ' UTC)', url: c.url, bewijs: [c.url.replace(/^https:\/\//, '') + ' ' + c.tekst, 'twee keer gemeten op ' + dagNL(vandaag) + ', 2 seconden ertussen'], herstel: 'De pagina weer laten laden met de juiste inhoud, opnieuw testen en de live link melden. Ligt het buiten ons, dan staat de reden hier.' });
    // stroomt: kasboek (geld per dag) en de doelmaat
    const g = reeks[p.id] || {}, opb = {}, kost = {}; for (const [d, x] of Object.entries(g)) { if (x.opbrengst || x.kosten) { opb[d] = x.opbrengst || 0; kost[d] = x.kosten || 0; } }
    const actief = Object.keys(opb).filter(d => d >= plus(vandaag, -28) && opb[d] > 0).length >= 8;
    if (actief) {
      const s = stroomVondst(opb, vandaag), geldDoel = doel && geldEh(doel.eenheid);
      checks.push({ id: 's:opbrengst', laag: 'stroomt', naam: 'Opbrengst per dag', ok: !s || s.soort === 'opschalen', tekst: s ? s.tekst : 'binnen het eigen normaal' });
      if (s) { const a = geldDoel ? aandeelVanDoel(doel, s.tekort, nu) : null; vondsten.push({ id: 's:opbrengst', laag: 'stroomt', soort: s.soort, bewijs: stroomBewijs(opb, vandaag, x => '$' + rond(x)), herstel: s.soort === 'opschalen' ? 'Een actie die dit binnen de geldgrenzen opschaalt, met voorspelling; hij staat hieronder zodra hij klaar is.' : 'Een actie die de oorzaak wegneemt, met voorspelling, les en onderzoek; hij staat hieronder zodra hij klaar is en start vanzelf binnen je mandaat.', titel: s.soort === 'opschalen' ? 'Opbrengst loopt boven normaal' : s.langzaam ? 'Opbrengst zakt langzaam' : 'Opbrengst ligt ver onder normaal', tekst: s.tekst, erachter: '$' + Math.round(Math.abs(s.tekort) * 7) + ' per week' + (a != null ? ' (' + Math.round(a * 100) + '% van het doel)' : ''), aandeel: a, perDag: rond(s.tekort) }); }
    }
    const hs = hist[p.id] || {};
    if (doel && !geldEh(doel.eenheid) && Object.keys(hs).length >= 6) {
      const s = stroomVondst(hs, vandaag);
      checks.push({ id: 's:doelmaat', laag: 'stroomt', naam: 'Doelmaat (' + kort(doel.eenheid, 40) + ')', ok: !s || s.soort === 'opschalen', tekst: s ? s.tekst : 'binnen het eigen normaal' });
      if (s) { const a = Math.abs(s.tekort) / Number(doel.waarde); vondsten.push({ id: 's:doelmaat', laag: 'stroomt', soort: s.soort, bewijs: stroomBewijs(hs, vandaag, x => rond(x) + ' ' + kort(doel.eenheid, 30)), herstel: 'Een actie die dit terugbrengt, met voorspelling, les en onderzoek; hij staat hieronder zodra hij klaar is.', titel: (s.soort === 'opschalen' ? 'Loopt boven normaal: ' : 'Zakt: ') + kort(doel.eenheid, 50), tekst: s.tekst, erachter: rond(Math.abs(s.tekort)) + ' ' + kort(doel.eenheid, 40) + ' (' + Math.round(a * 100) + '% van het doel)', aandeel: a }); }
    }
    // meten: kasboek en doelmaat bij
    const geboekt = Object.keys(g).filter(d => g[d].opbrengst || g[d].kosten).sort(), laatst = geboekt.at(-1) || '';
    if (geboekt.filter(d => d >= plus(vandaag, -30) && d <= plus(vandaag, -3)).length >= 8) {
      const bij = laatst >= plus(vandaag, -2);
      checks.push({ id: 'm:kasboek', laag: 'meten', naam: 'Kasboek', ok: bij, tekst: bij ? 'bij tot ' + laatst : 'loopt achter, laatst geboekt ' + laatst });
      if (!bij) vondsten.push({ id: 'm:kasboek', laag: 'meten', soort: 'lek', nono: true, bewijs: ['laatst geboekt: ' + dagNL(laatst), 'geboekt op ' + geboekt.filter(d => d >= plus(vandaag, -28)).length + ' van de laatste 28 dagen'], herstel: 'Kasboek aanvullen tot en met gisteren (omzet en kosten uit de bron) en de dagelijkse boeking weer laten lopen.', titel: 'Kasboek loopt achter sinds ' + laatst, tekst: 'Normaal wordt hier bijna elke dag geld geboekt; sinds ' + laatst + ' niet meer. Zonder dat zien we omzet, kosten en het doel niet.' });
    }
    // meten (Nexy installaties, OnO 30ay0i, 5 dec 2026): staat de laatste afgesloten dag uit AppsFlyer in het dashboard? (lib/installs.js)
    if (p.id === 'nexy') {
      try {
        const I = await import('./installs.js'), st = await I.leesInstalls(kv, 'nexy', { dagen: 30, nu }), c = I.controle(st.dagen, nu);
        if (st.dagen.length >= 1) {
          checks.push({ id: 'm:installs', laag: 'meten', naam: 'Installaties per afgesloten dag', ok: c.ok, tekst: c.tekst });
          if (!c.ok) vondsten.push({ id: 'm:installs', laag: 'meten', soort: 'lek', nono: true, bewijs: ['laatste afgesloten dag in het dashboard: ' + dagNL(c.laatst), 'gisteren (' + dagNL(c.gisteren) + ') ontbreekt'], herstel: 'Controleer APPSFLYER_TOKEN en de ronde van clickmind-distribution (lib/appsflyer.js doorzet); haal de ontbrekende afgesloten dagen op en zet ze door met dashboard zet installs.', titel: 'Installaties per dag lopen achter sinds ' + c.laatst, tekst: 'De AppsFlyer-telling komt elke ochtend als afgesloten dagcijfer in het dashboard; sinds ' + c.laatst + ' niet meer. Zonder dat loopt de 24-uursklok van de Nexy-acties niet op een echt installatiegetal.' });
        }
      } catch (e) {}
    }
    // meten (Clickmind): campagnes met acties maar nul uitkomsten, ontbreekt de terugmelding? (taak t175cb, 3 dec 2026; lib/doelketen.js terugmeldGaten)
    if (p.id === 'clickmind') {
      try {
        const utc = i => new Date(nu - i * 864e5).toISOString().slice(0, 10), dg = [];
        for (let i = 1; i <= 9; i++) { const camps = await kv.get('cm:camp:' + utc(i)).catch(() => null); if (Array.isArray(camps)) dg.push({ dag: utc(i), camps }); }
        if (dg.length >= 4) {
          const { terugmeldGaten } = await import('./doelketen.js'), gaten = terugmeldGaten(dg);
          checks.push({ id: 'm:terugmelding', laag: 'meten', naam: 'Uitkomsten terug naar Clickmind', ok: !gaten.length, tekst: gaten.length ? gaten.length + (gaten.length === 1 ? ' lijn heeft' : ' lijnen hebben') + ' acties maar nul uitkomsten: ' + gaten.map(g => g.lijn).slice(0, 3).join(', ') : 'elke lijn met acties meldt ook uitkomsten' });
          if (gaten.length) vondsten.push({ id: 'm:terugmelding', laag: 'meten', soort: 'lek', nono: true, titel: gaten.length === 1 ? '1 campagnelijn heeft acties maar geen uitkomst terug' : gaten.length + ' campagnelijnen hebben acties maar geen uitkomst terug',
            tekst: gaten.slice(0, 4).map(g => g.tekst + ' (campagnes ' + g.campagnes.slice(0, 3).join(', ') + ')').join(' | ') + '. Ga na of de bestemming een uitkomst meldt (mmUitkomst of /api/mm/uitkomst, of de eigen telling zoals lib/extern.js) en dicht het gat in deze repo; een gat in een andere repo zet je als taak in de lijst.' });
        }
      } catch (e) { checks.push({ id: 'm:terugmelding', laag: 'meten', naam: 'Uitkomsten terug naar Clickmind', ok: null, tekst: 'niet te lezen: ' + kort(e?.message, 80) }); }
    }
    if (doel) {
      const nd = r?.nu?.datum || '', bij = nd && nd >= plus(vandaag, -3);
      if (!geldEh(doel.eenheid) || !actief) {
        checks.push({ id: 'm:doelmaat', laag: 'meten', naam: 'Meting van het doel', ok: !!bij, tekst: nd ? (bij ? 'gemeten ' + nd : 'laatst gemeten ' + nd) : 'nog nooit gemeten' });
        if (!bij) vondsten.push({ id: 'm:doelmaat', laag: 'meten', soort: 'lek', nono: true, titel: nd ? 'Doel niet meer gemeten sinds ' + dagNL(nd) : r?.nu?.waarde != null ? 'Doel heeft geen meetdatum' : 'Doel is nog nooit gemeten', tekst: 'Het doel (' + kort(doel.waarde, 20) + ' ' + kort(doel.eenheid, 60) + (doel.datum ? ' op ' + dagNL(doel.datum) : '') + ') is ' + (nd ? 'sinds ' + dagNL(nd) : 'nog') + ' niet gemeten; zonder meting zien we niet of we het halen.', bewijs: ['doel: ' + kort(doel.waarde, 20) + ' ' + kort(doel.eenheid, 60) + (doel.datum ? ' op ' + dagNL(doel.datum) : ''), nd ? 'laatste meting ' + dagNL(nd) + (r?.nu?.waarde != null ? ': ' + kort(r.nu.waarde, 20) : '') : 'nog nooit een meting binnengekomen', 'bij is: gemeten in de laatste 3 dagen'], herstel: 'Het doel meten met de echte bron (' + kort(doel.eenheid, 50) + '), boeken met de datum, en de meting elke dag laten lopen in de vaste ronde van dit project. Past het doel niet bij dit project, dan staat dat hier met de reden.' });
      }
    }
    // werk: signalen van de uurcontrole en voorstellen die niet kunnen starten
    // 5 dec 2026 (taak kiuoi7, het herstel van hx7ou2 bleef niet): wat wacht op Henkjans check of op toegang die geen uitvoerder heeft, kan geen uitvoerder oppakken. Dat is geen stille taak
    // voor de radar (Henkjan ziet het onder Jij en Toegang nodig); anders maakt de radar elke dag een hersteltaak die niets kan oplossen.
    const sig = signalen.filter(s => s.project === p.id), buiten = sig.filter(s => s.wachtOpCheck || s.geenUitvoerder), oud = sig.filter(s => Date.parse(s.sinds || '') && nu - Date.parse(s.sinds) > 24 * 3600e3 && !s.wachtOpCheck && !s.geenUitvoerder);
    // 3 dec 2026: lees de echte actielijst; de outputregie neemt maar 50 acties mee en toont oudere voorstellen uit een verouderde kopie (afgerond of al onderzocht bleef dan meetellen)
    const wachtLijst = ((await kv.get('mm:dash:out:' + p.id).catch(() => null)) || []).filter(x => x && x.status === 'voorstel' && !x.taak && !x.weg && !x.afgedaan && !x.opgeruimd && !(x.les && String(x.les.onderzoek || '').length >= 60 && (x.les.bronnen || []).length >= 2));
    const wachtOnderzoek = wachtLijst.filter(x => Date.parse(x.t || '') && nu - Date.parse(x.t) > 6 * 3600e3).length;
    // klopt ons werk: de opruimcheck van vannacht (Henkjan 2 dec 2026: "opruim check voor ONOs die nergens op slaan snachts")
    { const op = await kv.get('mm:opruim:stand:' + p.id).catch(() => null);
      if (op && op.dag >= plus(vandaag, -1)) { const n = (op.opgeruimd || []).length, lp = (op.loopt || []).length; checks.push({ id: 'k:opruim', laag: 'klopt', naam: 'Acties die nergens op slaan', ok: !lp, tekst: (n ? 'vannacht ' + n + ' opgeruimd' : 'vannacht niets op te ruimen') + (lp ? ' · ' + lp + (lp === 1 ? ' klopt niet maar loopt nog' : ' kloppen niet maar lopen nog') : ''), opgeruimd: n, loopt: lp }); } }
    checks.push({ id: 'w:uitvoering', laag: 'werk', naam: 'Uitvoering', ok: !oud.length && !wachtOnderzoek, tekst: [sig.length ? sig.length + ' signalen van de uurcontrole' + (oud.length ? ', ' + oud.length + ' ouder dan een dag' : '') + (buiten.length ? ', ' + buiten.length + ' wachten op Henkjans check of op toegang (niet op een uitvoerder)' : '') : 'loopt', wachtOnderzoek ? wachtOnderzoek + ' voorstellen wachten langer dan 6 uur op onderzoek' : ''].filter(Boolean).join(' · ') });
    // Henkjan 2 dec 2026: "Gebeurt . Maar wacht op jou ? Snap ik niet .": titels in gewone taal, meervoud klopt
    const SOORT = { 'uitvoering-stil': 'taak staat stil', 'taak-wacht': 'taak wacht op een uitvoerder', nameting: 'actie wacht op zijn meting', 'doel-zonder-ono': 'doel zonder actie' };
    const SOORT_N = { 'uitvoering-stil': n => n === 1 ? '1 taak ligt stil' : n + ' taken liggen stil', 'taak-wacht': n => n === 1 ? '1 taak wacht op een uitvoerder' : n + ' taken wachten op een uitvoerder', nameting: n => n === 1 ? '1 actie is over zijn meetdatum en nog niet nagemeten' : n + ' acties zijn over hun meetdatum en nog niet nagemeten', 'doel-zonder-ono': n => n === 1 ? '1 doel heeft geen actie' : n + ' doelen hebben geen actie' };
    if (wachtOnderzoek) { const wo = wachtLijst.slice(0, 6);
      vondsten.push({ id: 'w:onderzoek', laag: 'werk', soort: 'lek', nono: true, titel: wachtOnderzoek === 1 ? '1 voorstel wacht langer dan 6 uur op onderzoek' : wachtOnderzoek + ' voorstellen wachten langer dan 6 uur op onderzoek', tekst: 'Zonder les met onderzoek en bronnen start een voorstel niet vanzelf.', bewijs: wo.map(x => kort(x.titel || x.wat, 90)), herstel: 'Elk voorstel onderzoeken (les met onderzoek en 2 bronnen, situatie binnen en buiten) zodat het vanzelf start, of met reden opruimen.' }); }
    if (oud.length) {
      const per = {}; for (const s0 of oud) per[s0.soort] = (per[s0.soort] || 0) + 1;
      const lang = oud.filter(s0 => nu - Date.parse(s0.sinds) > 48 * 3600e3);
      vondsten.push({ id: 'w:uitvoering', laag: 'werk', soort: 'blokkade', nono: lang.length > 0, alleenZien: !lang.length,
        titel: Object.entries(per).map(([k, n]) => SOORT_N[k] ? SOORT_N[k](n) : n + ' × ' + k).join(', ') + ', al langer dan een dag',
        tekst: 'Bijvoorbeeld: ' + oud.slice(0, 3).map(s0 => kort(s0.wat, 80)).join(' · ') + (lang.length ? '. Herstel: elke actie nameten en een oordeel met les geven, stille taken oppakken of met reden sluiten.' : ''),
        bewijs: oud.slice(0, 6).map(s0 => kort(s0.wat, 90) + ' (sinds ' + dagNL(String(s0.sinds).slice(0, 10)) + ')'), herstel: 'Elke te late actie nameten met oordeel en les, stille taken oppakken of met reden sluiten.',
        ...(lang.length ? {} : { gebeurt: 'de uurcontrole pakt het op' }) });
    }
    // self-healing: taken voor vondsten
    for (const v of vondsten) {
      // een kernvondst (werk, meten, stroom) kan niet voor altijd uit: hooguit 90 dagen stil, anders telt hij weer (2 dec 2026: Boeken stond 10 jaar uit terwijl 10 acties niet nagemeten waren)
      const ng = negeer[p.id + '|' + v.id]; if (ng && Date.parse(ng) > nu && (String(v.id).startsWith('p:') || Date.parse(ng) - nu <= 90 * 864e5)) { v.genegeerd = ng; v.gebeurt = 'genegeerd tot ' + ng.slice(0, 10); continue; }
      // Blijf het meetgat tonen, zonder de gestopte account-ophaalroute opnieuw te maken.
      if (KDP_CONTROLE_ALLEEN_SERVER && p.id === 'kdp' && ['m:kasboek', 'm:doelmaat'].includes(v.id)) {
        v.gebeurt = 'Wacht op de serverkoppeling met Amazon; er wordt geen chataccount ingeschakeld.';
        v.herstel = 'De bestaande Amazon-koppeling herstellen en daarna de ontbrekende dagen via hnkjn.me ophalen en controleren.';
        continue;
      }
      if (v.alleenZien) continue;
      const groot = v.nono || v.soort === 'blokkade' && v.laag === 'stroomt' || (v.aandeel != null && v.aandeel >= RADAR_DREMPEL);
      if (!groot) { v.gebeurt = 'klein (onder 5% van het doel): alleen zichtbaar'; continue; }
      const vorige = await kv.get(TAAK + p.id + ':' + v.id).catch(() => null), vt = vorige && lopend.get(vorige.taak);
      if (vt && ['wacht', 'bezig', 'jij'].includes(vt.status)) { v.taak = vt.id; v.gebeurt = 'loopt al'; continue; }
      if (v.id === 'm:kasboek' && p.id === 'kdp' && await kv.raw(['GET', 'mm:dash:kdpophaal:' + new Date(nu).toISOString().slice(0, 10)]).catch(() => null)) { v.gebeurt = 'wordt al opgehaald'; continue; }
      if (!taken) { v.gebeurt = 'wordt bij de volgende controle een taak'; continue; }
      if (nieuweTaken >= MAX_TAKEN) { v.gebeurt = 'morgen een taak (vandaag al ' + MAX_TAKEN + ' gemaakt)'; continue; }
      if (vorige && vorige.dag === vandaag) { v.taak = vorige.taak; v.gebeurt = 'vandaag al opgepakt'; continue; } // de pagina toont dan de echte stand van die taak (Health: geen 'Zie de details' meer)
      const terug = vorige && vt && vt.status === 'klaar' ? ' Dit kwam eerder terug (taak ' + vt.id + ' was klaar op ' + String(vt.klaarT || '').slice(0, 10) + '): zoek waarom het herstel niet bleef en maak het blijvend.' : '';
      const tekst = v.nono
        ? 'Radar (NoNo, meteen herstellen, geen OnO): ' + v.titel + '. ' + v.tekst + terug + ' Los op, test opnieuw, meld klaar met de live link. Ligt het buiten ons (site van derden, inlog nodig, bewust weg): meld de reden en zet de check uit met ' + HOST + '/api/mm/dashboard?zet={"radar":{"project":"' + p.id + '","uit":"' + v.id + '"}} .'
        : 'Radar-vondst (' + v.soort + '): ' + v.titel + ' — ' + v.tekst + '. Bewijs: ' + (v.bewijs || []).join('; ') + '. Erachter: ' + (v.erachter || 'onbekend') + '.' + terug + ' Henkjan 3 dec 2026: "voorstel ONO om gezond te maken moet compleet klaar staan": zoek de oorzaak (lees eerst hooguit 3 lessen via vorm=onolessen) en zet een COMPLEET voorstel met zet output: status voorstel, "radar":"' + v.id + '" (koppelt het aan deze vondst in Health), titel, wat, intentie, voorspelling in de eenheid van het doel met onderbouwing, soort ' + v.soort + ', les met onderzoek en 2 bronnen, situatie binnen en buiten, facilitair, werkMinuten en een link naar de plek. Het start dan vanzelf binnen mandaat; voer het uit (opschalen alleen binnen de geldgrenzen). Is het geen echt probleem (meting, seizoen, eenmalig): zeg waarom en zet ' + HOST + '/api/mm/dashboard?zet={"radar":{"project":"' + p.id + '","negeer":"' + v.id + '","dagen":7}} .';
      const t = await T.zetTaken(kv, { taak: { tekst: kort(tekst, 2400), project: p.id } }, 'radar', nu, { snel: true }).catch(e => ({ ok: false, fout: String(e?.message || e) }));
      if (t?.ok && t.taak) { nieuweTaken++; v.taak = t.taak; v.gebeurt = v.nono ? 'hersteltaak gestart' : 'wordt een actie met voorspelling'; await kv.set(TAAK + p.id + ':' + v.id, { taak: t.taak, dag: vandaag, t: new Date(nu).toISOString() }).catch(() => null); }
      else v.gebeurt = 'taak maken lukte niet: ' + kort(t?.fout, 80);
    }
    const tel = { tot: checks.length, ok: checks.filter(c => c.ok === true).length, afgeschermd: checks.filter(c => c.ok === null).length, vondsten: vondsten.length };
    const s = { project: p.id, dag: vandaag, t: new Date(nu).toISOString(), tel, checks, vondsten };
    await kv.set(STAND + p.id, s).catch(() => null);
    await kv.raw(['HSET', HISTK, p.id + '|' + vandaag, JSON.stringify(tel)]).catch(() => null);
    uit.push(s);
  }
  const samen = { ok: true, dag: vandaag, t: new Date(nu).toISOString(), projecten: uit.length, checks: uit.reduce((a, s) => a + s.tel.tot, 0), inOrde: uit.reduce((a, s) => a + s.tel.ok, 0), vondsten: uit.reduce((a, s) => a + s.tel.vondsten, 0), taken: nieuweTaken };
  if (!project) await kv.set('mm:radar:laatste', samen).catch(() => null); // Henkjan 2 dec 2026: "Waar kan ik zien dat healthcheck ok is gegaan ?" (Regie → Health)
  return { ...samen, standen: uit };
}
// voor de rondes: een mislukte controle staat dan als mislukt (met reden) op hnkjn.me, niet stil
export async function radarRondeVeilig(kv, stand, opt = {}) {
  try { return await radarRonde(kv, stand, opt); }
  catch (e) { const f = { ok: false, dag: dagC(opt.nu), t: new Date(opt.nu || Date.now()).toISOString(), fout: kort(e?.message || e, 200) }; if (!opt.project) await kv.set('mm:radar:laatste', f).catch(() => null); return f; }
}

export async function radarLees(kv, ids) { const r = {}; await Promise.all((ids || []).map(async id => { const s = await kv.get(STAND + id).catch(() => null); if (s) r[id] = s; })); return r; }

export function radarTekst(standen) {
  const r = ['RADAR per project (dagelijkse gezondheidscheck, self-healing). Lagen: werkt · stroomt · meten · werk. Vondst vanaf 5% van het doel wordt een actie; kapot of niet gemeten wordt meteen hersteld.'];
  for (const s of Object.values(standen || {})) {
    r.push('', s.project + ' · ' + s.dag + ' · ' + s.tel.ok + ' van ' + s.tel.tot + ' in orde · ' + s.tel.vondsten + ' vondsten');
    for (const v of s.vondsten) r.push('- [' + v.laag + '/' + v.soort + '] ' + v.titel + ' · ' + kort(v.tekst, 160) + (v.erachter ? ' · erachter ' + v.erachter : '') + (v.gebeurt ? ' · ' + v.gebeurt : '') + (v.taak ? ' (taak ' + v.taak + ')' : ''));
  }
  r.push('', 'Lek gevonden dat de radar niet zag? Voeg een check toe: ' + HOST + '/api/mm/dashboard?zet={"radar":{"project":"<id>","check":{"naam":"<wat>","url":"https://...","bevat":"<tekst die er moet staan>"}}}');
  return r.join('\n');
}

// zet {radar:{project, check:{naam,url,bevat}} | {project, uit:<check-id>} | {project, negeer:<check-id>, dagen} | {project, aan:<check-id>}}
// uit geldt alleen voor een paginacheck (p:); een kernvondst (werk, meten, stroom) gaat hooguit 90 dagen stil
export async function zetRadar(kv, o, wie = '', nu = Date.now()) {
  const p = kort(o?.project, 40); if (!/^[a-z0-9-]{2,40}$/.test(p)) return { ok: false, fout: 'radar: {"project":"<id>","check":{"naam","url":"https://...","bevat"}} of {"project","uit":"<check-id>"} of {"project","negeer":"<check-id>","dagen":7}' };
  if (o.zse) { const Z = await import('./zse.js'); return Z.zetZse(kv, p, o.zse, wie, nu); } // regressiebibliotheek: klacht, bevinding, hersteld, hertest
  if (o.sensecheck) { const S = await import('./sensecheck.js'); return S.zetSensecheck(kv, p, o.sensecheck, wie, nu); }
  if (o.check) {
    const c = o.check; if (!/^https:\/\/[^\s]+\.[^\s]+/.test(String(c.url || ''))) return { ok: false, fout: 'radar check: geef een https-url' };
    const l = (await kv.get(CHECKS + p).catch(() => null)) || []; if (!l.some(x => x.url === c.url && (x.bevat || '') === (c.bevat || ''))) l.push({ naam: kort(c.naam || 'Eigen check', 80), url: kort(c.url, 300), ...(c.bevat ? { bevat: kort(c.bevat, 80) } : {}), wie: kort(wie, 60), t: new Date(nu).toISOString() });
    await kv.set(CHECKS + p, l.slice(-30)); return { ok: true, project: p, checks: l.length };
  }
  if (o.aan) { const id = kort(o.aan, 120); await kv.raw(['HDEL', NEGEER, p + '|' + id]); return { ok: true, project: p, check: id, aan: true }; }
  if (o.uit || o.negeer) {
    const id = kort(o.uit || o.negeer, 120), pagina = id.startsWith('p:'), dagen = o.uit && pagina ? 3650 : Math.min(90, Math.max(1, Number(o.dagen) || 14));
    if (o.uit && id.startsWith('p:')) { const l = ((await kv.get(CHECKS + p).catch(() => null)) || []).filter(x => !('p:' + String(x.url).replace(/\/$/, '').replace(/^https:\/\/(www\.)?/, '').slice(0, 90) === id)); await kv.set(CHECKS + p, l); }
    await kv.raw(['HSET', NEGEER, p + '|' + id, new Date(nu + dagen * 864e5).toISOString()]); return { ok: true, project: p, check: id, tot: new Date(nu + dagen * 864e5).toISOString().slice(0, 10) };
  }
  return { ok: false, fout: 'radar: geef check, uit of negeer' };
}
