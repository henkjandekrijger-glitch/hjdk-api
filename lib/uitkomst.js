// VAN OUTPUT NAAR UITKOMST (Henkjan 4 dec 2026: "Maak een echt onderbouwde aanpak om verschil tussen output en outcome te doorbreken ZEKER na een aantal
// gedaan te hebben", daarna "Ik vind 48 uur lang . 24 doen . Klok is wel heel slim dan hebben we aftikkende klok . Bouw nu .").
// De aanpak met bronnen: https://claude.ai/artifact/Cx7UkLhqogPepn5Kc9SrnZ
//   1. validatiepoort: een meting telt alleen als uitkomst in de eenheid van het projectdoel, met bron, volledige dekking en toerekening,
//      en niet meer dan 20 keer de voorspelling zonder bevestiging. Anders is het output: zichtbaar, maar buiten de kalibratie (lib/hefboom.js).
//   2. uitkomstcontract: een nieuw voorstel noemt de meetbron en de weg van actie naar het doelgetal (lib/output.js).
//   3. inputmaat per project: één getal dat wij zelf bewegen (project.inputmaat, lib/dashboard.js, intake).
//   4. elke 24 uur een besluit per live actie: houden, bijstellen of stoppen, in één besluitronde per project. De klok op de kaart telt af; blijft het besluit uit, dan loopt hij door en komt de vraag elke 24 uur terug.
//      Een actie met contract die 24 uur na zijn meetdatum nog geen meting heeft, telt in de kalibratie als mislukt.
//   5. kalibratie per maker en 6. de terugblik na 5 metingen staan in lib/hefboom.js; 1 van de 5 plekken blijft voor een nieuwe route (lib/output.js).
//   7. DE 24-UURSMETING (Henkjan 5 dec 2026: "24 uur . Elke nieuwe actie levert binnen 24 uur een meting op, desnoods van een klein stuk van het werk.
//      Dan zijn de 10 metingen voor het bewijs er in ongeveer een week."): een nieuw voorstel zegt wat 24 uur na de start gemeten is (binnen24),
//      in de eenheid van het doel. 24 uur na de start komt de eerste meting (meting24), ook als de actie nog niet live is; wat dan vastzit wordt
//      losgemaakt of gestopt. Daarna elke 24 uur een besluit, live of niet. De 24-uursmeting telt in de kalibratie en de rangtoets (lib/hefboom.js)
//      als het voorstel zijn 24-uursvoorspelling had; blijft hij 24 uur over tijd uit, dan telt dat als mislukt.
export const DAG = 864e5;
export const CONTRACT_VANAF = Date.parse('2026-12-05T00:00:00Z');
export const BESLUIT = 'mm:besluit:';
export const MEETBRONNEN = { clickmind: 'Clickmind', kasboek: 'Kasboek', winkel: 'De winkel zelf', mailmind: 'Mailmind', zoek: 'Search Console', platform: 'Het platform zelf', lijst: 'De lijst zelf' };
const schoon = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const num = v => (v == null || v === '' || !Number.isFinite(Number(v))) ? null : Number(v);
const iso = t => new Date(t).toISOString();
export const M24_VANAF = Date.parse('2026-12-05T20:00:00Z');

export const CONTRACT_EIS = 'voorstel: uitkomstcontract (Henkjan 4 dec 2026: "verschil tussen output en outcome doorbreken"). Geef "meetbron":"' + Object.keys(MEETBRONNEN).join('|') + '" (waar het doelgetal gemeten wordt) en "weg":"<in één zin hoe deze actie het doelgetal laat bewegen>". Voorspel in de eenheid van het projectdoel: een meting in een andere eenheid is output en telt niet als uitkomst. Elke 24 uur volgt een besluit (houden, bijstellen of stoppen); zet daarom ook een "vroegSignaal" dat na 24 uur iets zegt.';
export function contractVan(o) {
  const m = String(o?.meetbron || '').toLowerCase().trim(), weg = schoon(o?.weg, 200);
  return MEETBRONNEN[m] && weg.length >= 15 ? { meetbron: m, weg } : null;
}

// 1. VALIDATIEPOORT. null = nog geen meting; { telt, reden }
export function metingTelt(x, doel) {
  const e = x?.evaluatie || {}, w = num(e.waarde);
  if (w == null) return null;
  const ee = schoon(e.eenheid || x?.verwachting?.eenheid, 120), de = schoon(doel?.eenheid, 120);
  if (de && ee && ee.toLowerCase() !== de.toLowerCase()) return { telt: false, reden: 'Gemeten in ' + schoon(ee, 70) + ', niet in de eenheid van het doel (' + schoon(de, 60) + '): output, geen uitkomst' };
  if (!e.bron) return { telt: false, reden: 'Geen meetbron bij de meting' };
  if ((e.dekking && e.dekking !== 'volledig') || e.toerekening === 'onbekend') return { telt: false, reden: 'Niet volledig gemeten of niet toe te rekenen aan deze actie' };
  const v = num(x?.verwachting?.waarde);
  if (v && v > 0 && w / v > 20 && !e.bevestigd) return { telt: false, reden: 'Meer dan 20 keer de voorspelling: eerst bevestigen bij de bron' };
  return { telt: true, reden: '' };
}

export function meetMoment(x) {
  const m = Date.parse(x?.verwachting?.meetmoment || x?.planMeetmoment || '');
  if (Number.isFinite(m)) return m;
  return /^\d{4}-\d{2}-\d{2}$/.test(String(x?.oordeel || '')) ? Date.parse(x.oordeel + 'T23:59:59-04:00') : null;
}
// 7. DE 24-UURSMETING
export const BINNEN24_EIS = 'voorstel: meting binnen 24 uur (Henkjan 5 dec 2026: "Elke nieuwe actie levert binnen 24 uur een meting op, desnoods van een klein stuk van het werk"). Geef "binnen24":{"waarde":<wat 24 uur na de start gemeten is, in de eenheid van het projectdoel, groter dan 0>,"wat":"<welk klein stuk binnen 24 uur af en live is, en waar je het telt>"}. Duurt het hele werk langer: lever eerst een klein stuk dat binnen 24 uur iets oplevert.';
export function binnen24Van(o) { const b = o?.binnen24, w = num(b?.waarde), wat = schoon(b?.wat, 200); return w != null && w > 0 && wat.length >= 15 ? { waarde: w, wat } : null; }
export const verwacht24 = x => { const v = num(x?.binnen24?.waarde); return v != null && v > 0 ? v : null; };
export const METING24_EIS = 'meting24: {"waarde":<getal, 0 mag>,"eenheid":"<exact de eenheid van het projectdoel>","bron":"https://<waar het getal te zien is>","dekking":"volledig|onvolledig","toerekening":"direct|experiment|onbekend","reden":"<hoe je het telde>"}';
export function meting24Van(o) {
  const m = o && typeof o === 'object' ? o : {}, w = num(m.waarde), bron = schoon(m.bron, 300), reden = schoon(m.reden, 300), eenheid = schoon(m.eenheid, 120);
  if (w == null || w < 0 || !/^https:\/\//.test(bron) || reden.length < 10 || !eenheid || !['volledig', 'onvolledig'].includes(m.dekking) || !['direct', 'experiment', 'onbekend'].includes(m.toerekening)) return null;
  return { waarde: w, eenheid, bron, dekking: m.dekking, toerekening: m.toerekening, reden };
}
// wanneer de eerste meting moet: 24 uur na de start (live of niet). null = niet (meer) nodig: geen echte actie, niet gestart, al gemeten, gestopt, of de hoofdmeting valt er al binnen
export function m24Moment(x) {
  if (!(x?.taakId || x?.startTaak || x?.contract)) return null;
  const s = startVan(x) || liveVan(x);
  if (!s || weg(x) || x.afgedaan || x.pauze || x.status === 'klaar' || num(x.evaluatie?.waarde) != null || x.meting24) return null;
  const due = Math.max(s + DAG, M24_VANAF), meet = meetMoment(x);
  return meet && meet <= due ? null : due;
}
// telt de 24-uursmeting als uitkomst? Zelfde poort als de hoofdmeting, tegen de 24-uursvoorspelling
export function meting24Telt(x, doel) {
  const m = x?.meting24; if (!m || num(m.waarde) == null) return null;
  const de = schoon(doel?.eenheid, 120);
  if (de && m.eenheid && m.eenheid.toLowerCase() !== de.toLowerCase()) return { telt: false, reden: 'Gemeten in ' + schoon(m.eenheid, 70) + ', niet in de eenheid van het doel (' + schoon(de, 60) + '): output, geen uitkomst' };
  if (m.dekking !== 'volledig' || m.toerekening === 'onbekend') return { telt: false, reden: 'Niet volledig gemeten of niet toe te rekenen aan deze actie' };
  const v = verwacht24(x);
  if (!v) return { telt: false, reden: 'Deze actie had geen voorspelling voor de eerste 24 uur' };
  if (m.waarde / v > 20 && !m.bevestigd) return { telt: false, reden: 'Meer dan 20 keer de voorspelling: eerst bevestigen bij de bron' };
  return { telt: true, reden: '' };
}
// alleen acties met een 24-uursvoorspelling: blijft de eerste meting 24 uur over tijd uit, dan telt dat als mislukt
export function teLaat24(x, nu = Date.now()) { if (!verwacht24(x)) return false; const d = m24Moment(x); return !!d && nu - d > DAG; }

const weg = x => !!(x?.weg || x?.opgeruimd || ['verwijder', 'opruimen', 'niet-doen'].includes(x?.sturing?.wens));
const startVan = x => Date.parse(x?.gestartOp || x?.gestart || '') || null;
// live = geleverd (status geregistreerd, lib/bezig.js zet dat bij oplevering): pas dan is er na 24 uur een signaal; daarvoor toont de kaart Werkt nu of Wacht
const liveVan = x => x?.status === 'geregistreerd' ? (Date.parse(x.geregistreerd || '') || startVan(x)) : null;

// Een actie met uitkomstcontract waarvan de meetdatum 24 uur voorbij is zonder meting: telt als mislukt (alleen nieuwe acties, vanaf 5 dec 2026)
export function teLaat(x, nu = Date.now()) {
  if (!x?.contract || weg(x) || num(x.evaluatie?.waarde) != null) return false;
  if (!(Date.parse(x.geregistreerdOut || x.geregistreerd || x.t || '') >= CONTRACT_VANAF) || !(startVan(x) || liveVan(x))) return false;
  const m = meetMoment(x); return !!m && nu - m > DAG;
}

// 4. DE KLOK: hoe lang een live actie nog loopt tot zijn volgende besluit of zijn meting. null = geen klok (niet live, gemeten, gestopt, weg)
export function besluitKlok(x, nu = Date.now()) {
  if (!(x?.taakId || x?.startTaak || x?.contract)) return null; // alleen echte acties (gestart vanuit een voorstel), geen routine-opleveringen van de rondes
  const d24 = m24Moment(x); if (d24) return { wat: 'Eerste meting', tot: iso(d24), ...(d24 <= nu ? { laat: true } : {}) }; // 7. de 24-uursmeting gaat voor
  const m24t = Date.parse(x?.meting24?.t || '') || 0, start = liveVan(x) || (m24t ? startVan(x) : null); // na de eerste meting blijft de klok lopen, ook als de actie nog niet live is
  if (!start || weg(x) || x.afgedaan || x.pauze || x.status === 'klaar' || num(x.evaluatie?.waarde) != null || x.sturing?.wens === 'pauze') return null;
  const laatste = Math.max(start, m24t, ...(x.besluiten || []).map(b => Date.parse(b.t) || 0)), besluit = laatste + DAG, meet = meetMoment(x);
  if (meet && meet <= besluit) return { wat: 'Meting', tot: iso(meet), ...(meet <= nu ? { laat: true } : {}) };
  return { wat: 'Besluit', tot: iso(besluit), ...(besluit <= nu ? { laat: true } : {}), ...(x.besluiten?.length ? { vorig: x.besluiten.at(-1).keuze } : {}) };
}

export function besluitRegel(x, nu = Date.now()) {
  const eerste = !!m24Moment(x), staat = liveVan(x) ? 'live sinds ' + schoon(x.geregistreerd, 16) : 'gestart ' + schoon(x.gestartOp || x.gestart, 16) + ', nog niet live';
  return '- id ' + String(x.ref || '').replace(/^output:/, '') + ': ' + schoon(x.titel || x.wat, 100) + ' (' + staat + '). ' +
    (eerste ? 'EERSTE METING (24 uur na de start): tel wat deze actie opleverde in ' + (x.doelEenheid ? '"' + schoon(x.doelEenheid, 80) + '"' : 'de eenheid van het doel') + (verwacht24(x) ? ', voorspeld ' + verwacht24(x) + ' (' + schoon(x.binnen24?.wat, 160) + ')' : '') + '. '
      : 'Vroeg signaal: ' + (x.vroegSignaal ? schoon(x.vroegSignaal, 160) : 'niet vastgelegd, kijk naar de inputmaat van het project') + '. ') +
    (x.stopAls ? 'Stopt als: ' + schoon(x.stopAls, 160) + '. ' : '') + (x.contract ? 'Meetbron: ' + (MEETBRONNEN[x.contract.meetbron] || x.contract.meetbron) + '.' : '');
}
export function besluitOpdracht(pid, acties, host = 'https://hjdk-api-henq.vercel.app') {
  const eerste = acties.some(x => m24Moment(x));
  return 'Meet- en besluitronde (NoNo, 24-uursklok; Henkjan 5 dec 2026: "Elke nieuwe actie levert binnen 24 uur een meting op") voor project ' + pid + ': ' + acties.length + (acties.length === 1 ? ' actie' : ' acties') + '. Per actie:\n' +
    (eerste ? '1. EERSTE METING: tel bij de bron zelf wat de actie in de eerste 24 uur opleverde, in de eenheid van het projectdoel, ook als dat 0 is. Onbekend is onbekend: kun je het niet tellen, zeg dat in de reden met dekking onvolledig.\n' : '') +
    (eerste ? '2' : '1') + '. BESLUIT: houden, bijstellen of stoppen. Zit de actie vast of is hij nog niet live: zeg in de reden wat hem tegenhoudt, maak het binnen het mandaat meteen los (bijstellen) of stop hem zodat de plek vrijkomt.\n' +
    'Zet het in één keer per actie: ' + host + '/api/mm/dashboard?zet={"project":"' + pid + '","output":{"id":"<id>",' + (eerste ? '"meting24":{"waarde":<getal>,"eenheid":"<eenheid van het doel>","bron":"https://<waar het getal staat>","dekking":"volledig|onvolledig","toerekening":"direct|experiment|onbekend","reden":"<hoe geteld>"},' : '') + '"besluit":{"keuze":"houden|bijstellen|stoppen","reden":"<het getal, met bron, en wat je doet>"}}}\n' +
    acties.map(x => besluitRegel(x)).join('\n') +
    '\nBijstellen: zeg in de reden wat je verandert en doe dat meteen, binnen het mandaat. Stoppen: zet stil wat eraan hangt (campagne pauzeren, nooit in bulk). Nooit geld boven de grenzen, mail naar mensen of nieuw publiek zonder Henkjans ja. Een uitvoerder die nu aan een actie werkt, onderbreek je niet. Elk besluit zet de klok van die actie weer op 24 uur.';
}

// Elk uur (lib/opruim.js): per project één meet- en besluittaak voor alle gestarte acties waarvan de klok op Eerste meting of Besluit afliep (hooguit één open per project).
// Blijft een besluit 24 uur uit, dan loopt de klok zichtbaar door ("over tijd") en vervangt een nieuwe besluitronde de oude: de vraag komt elke 24 uur terug.
export async function besluitRonde(kv, rijen, { nu = Date.now(), droog = false, host = 'https://hjdk-api-henq.vercel.app', max = 8 } = {}) {
  const T = await import('./taken.js'), uit = [], perP = new Map();
  for (const r of rijen || []) for (const x of r.output?.inzet || []) {
    if (!/^output:[a-z0-9]{4,16}$/.test(String(x.ref || ''))) continue;
    const k = besluitKlok(x, nu); if (!k || !['Besluit', 'Eerste meting'].includes(k.wat) || !k.laat) continue;
    const pid = x.project || r.id; if (!perP.has(pid)) perP.set(pid, []); perP.get(pid).push({ x, k });
  }
  for (const [pid, l] of perP) {
    l.sort((a, b) => Date.parse(a.k.tot) - Date.parse(b.k.tot));
    const key = BESLUIT + pid, v = (await Promise.resolve(kv.get(key)).catch(() => null)) || { refs: {} };
    const open = v.taak ? JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', v.taak]).catch(() => 'null') || 'null') : null, staatOpen = open && ['wacht', 'bezig', 'later', 'jij'].includes(open.status);
    if (staatOpen && nu - Date.parse(v.t || 0) < DAG) { uit.push({ project: pid, acties: l.length, taak: v.taak, gebeurt: 'loopt al' }); continue; }
    const acties = l.slice(0, max).map(a => a.x);
    if (droog) { uit.push({ project: pid, acties: acties.length, gebeurt: 'droog' }); continue; }
    if (staatOpen && open.status !== 'bezig') { Object.assign(open, { status: 'klaar', klaarT: iso(nu), klaarVia: 'besluit', resultaat: 'Vervangen door een nieuwe besluitronde: het besluit bleef 24 uur uit' }); await kv.raw(['HSET', 'mm:dash:taken', open.id, JSON.stringify(open)]).catch(() => null); }
    const z = await T.zetTaken(kv, { taak: { tekst: besluitOpdracht(pid, acties, host), project: pid, zwaarte: 'licht' } }, 'besluitklok', nu, { snel: true, regie: 'besluit' }).catch(e => ({ ok: false, fout: String(e?.message || e) }));
    if (z?.ok && z.taak) await kv.set(key, { taak: z.taak, t: iso(nu), refs: Object.fromEntries(l.slice(0, max).map(a => [a.x.ref, a.k.tot])) }, { ex: 30 * 86400 }).catch(() => null);
    uit.push({ project: pid, acties: acties.length, taak: z?.taak || '', gebeurt: z?.ok ? 'besluittaak' : 'lukte niet' });
  }
  return uit;
}

// Na een besluit: de actie gaat uit de open besluitronde van zijn project; is de ronde leeg, dan sluit de taak
export async function besluitGenomen(kv, project, id, keuze, nu = Date.now()) {
  const key = BESLUIT + project, v = await Promise.resolve(kv.get(key)).catch(() => null); if (!v?.refs) return null;
  delete v.refs['output:' + id];
  const rest = Object.keys(v.refs).length;
  if (!rest && v.taak) { const t = JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', v.taak]).catch(() => 'null') || 'null'); if (t && ['wacht', 'later', 'jij'].includes(t.status)) { Object.assign(t, { status: 'klaar', klaarT: iso(nu), klaarVia: 'besluit', resultaat: 'Alle besluiten van deze ronde zijn genomen' }); await kv.raw(['HSET', 'mm:dash:taken', v.taak, JSON.stringify(t)]).catch(() => null); } }
  await kv.set(key, v, { ex: 30 * 86400 }).catch(() => null);
  return true;
}

// Voor de kaarten: klok en of de meting telt
export function metUitkomst(st, nu = Date.now()) {
  if (!st?.rijen) return st;
  return { ...st, rijen: st.rijen.map(r => !r.output?.inzet ? r : { ...r, output: { ...r.output, inzet: r.output.inzet.map(x => { const k = besluitKlok(x, nu), m = metingTelt(x, r.doel), m24 = meting24Telt(x, r.doel), l24 = teLaat24(x, nu); return (k || m || m24 || l24) ? { ...x, ...(k ? { klok: k } : {}), ...(m ? { meetTelt: m } : {}), ...(m24 ? { meetTelt24: m24 } : {}), ...(teLaat(x, nu) ? { teLaat: true } : {}), ...(l24 ? { teLaat24: true } : {}) } : x; }) } }) };
}
