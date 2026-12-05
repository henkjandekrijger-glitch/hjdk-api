// Kadoly winactie (25 nov 2026, Henkjan: "ik wil mails verzamelen met prop ads . Dus zorg dat je CTA daar top is" en bij de keuze "Winactie";
// "Laat alles via mailmind en clickmind lopen"). PropellerAds-bezoekers landen op go.kadoly.com/shop op een actiepagina met één veld:
// e-mailadres, knop "Doe gratis mee". Aanmelden en bevestigen gaan door de motor van de lijst (lib/modalmotor.js, belofte winactie,
// dubbele bevestiging); de Mailmind-blokkeerlijst (mlm:af) geldt; Clickmind meet de pagina (cm.js) en elke stap telt per plek en advertentie.
// Pas na bevestigen doe je mee (welkomstmail zet je in de pot van de week). Trekking elke zondag na 20.00 uur Nederlandse tijd: op=winloting.
// Regels volgen de Gedragscode Promotionele Kansspelen 2014: gratis, prijs onder EUR 4.500, voorwaarden openbaar, winnaar per mail.
export const WIN = { prijs: 120, tot: '2026-12-27', van: '2026-11-25', organisator: 'Kadoly, onderdeel van AdsFair B.V., KvK 60126035, Albert Plesmanplein 20, 2805 AB Gouda', contact: 'henkjan@kadoly.com' };
const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const DAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function nl(t) { const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date(t)); const g = k => (f.find(x => x.type === k) || {}).value; return { dag: g('year') + '-' + g('month') + '-' + g('day'), uur: Number(g('hour')) % 24, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')) }; }
// De zondag van de lopende ronde (JJJJ-MM-DD): zondag voor 20.00 uur is het die zondag, daarna de volgende.
export function trekking(t = Date.now()) { const n = nl(t); let plus = (7 - n.wd) % 7; if (plus === 0 && n.uur >= 20) plus = 7; const d = new Date(Date.parse(n.dag + 'T12:00:00Z') + plus * 864e5); return d.toISOString().slice(0, 10); }
export function datumKort(dag) { const d = new Date(dag + 'T12:00:00Z'); return DAG[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MAAND[d.getUTCMonth()]; }
export const loopt = (t = Date.now()) => { const d = nl(t).dag; return d >= WIN.van && d <= WIN.tot; };
const potK = dag => 'kd:win:pot:' + dag;
// Doorgeven geeft een extra kans (Henkjan 27 nov 2026: "Voer alles door", voorstel 3): na het aanmelden stuurt een deelnemer zijn lot door
// (go.kadoly.com/winactie?van=<ref>); voor elke vriend die via die link meedoet en bevestigt, krijgt hij in die week een extra kans, hoogstens 5.
// kd:win:ref:<ref> -> e-mail, kd:win:refm:<e-mail> -> ref, kd:win:door:<e-mail vriend> -> e-mail doorgever, kd:win:extra:<zondag> lijst extra kansen.
export const EXTRA_MAX = 5;
export const ZEGEL_KLEIN = 'Je 3 zegels staan meteen voor je vast. Afmelden kan altijd met één klik.'; // 1 dec 2026: zonder bevestigingsstap
// de getoonde zin bij de knop (versie zeker van deze bezoeker), als bewijs van toestemming bij de aanmelding
export async function zekerVoor(kv, code) { let k = null; try { k = code ? await kv.get('kd:win:wk:' + code) : null; } catch (e) {} const v = (k && FACTOREN.zeker[k.zeker]) ? k.zeker : 'a'; return { v, t: FACTOREN.zeker[v] }; }
export async function refVoor(kv, email) { const m = String(email || '').trim().toLowerCase(); if (!m) return ''; let r = await kv.get('kd:win:refm:' + m).catch(() => null); if (r) return String(r);
  const ABC = 'bcdfghjkmnpqrstvwxz23456789'; for (let i = 0; i < 5; i++) { let c = ''; for (let j = 0; j < 7; j++) c += ABC[Math.floor(Math.random() * ABC.length)]; if (!(await kv.get('kd:win:ref:' + c).catch(() => null))) { await kv.set('kd:win:ref:' + c, m, { ex: 120 * 86400 }); await kv.set('kd:win:refm:' + m, c, { ex: 120 * 86400 }); return c; } } return ''; }
export async function refEmail(kv, ref) { const r = String(ref || '').replace(/[^a-z0-9]/gi, '').slice(0, 10); return r ? (await kv.get('kd:win:ref:' + r).catch(() => null)) : null; }
export async function noteerDoor(kv, email, ref) { const m = String(email || '').trim().toLowerCase(), d = await refEmail(kv, ref); if (!m || !d || d === m) return false; await kv.raw(['SET', 'kd:win:door:' + m, d, 'NX', 'EX', String(30 * 86400)]).catch(() => null); return true; }
export async function doeMee(kv, email, t = Date.now()) { const m = String(email || '').trim().toLowerCase(); if (!m || !loopt(t)) return false; const dag = trekking(t), k = potK(dag); const nieuw = Number(await kv.raw(['SADD', k, m])) === 1; await kv.raw(['EXPIRE', k, String(120 * 86400)]);
  if (nieuw) { try { const d = await kv.get('kd:win:door:' + m); if (d && d !== m) { const n = Number(await kv.raw(['INCR', 'kd:win:extran:' + dag + ':' + d])) || 0; await kv.raw(['EXPIRE', 'kd:win:extran:' + dag + ':' + d, String(120 * 86400)]); if (n <= EXTRA_MAX) { await kv.raw(['RPUSH', 'kd:win:extra:' + dag, String(d)]); await kv.raw(['EXPIRE', 'kd:win:extra:' + dag, String(120 * 86400)]); } } } catch (e) {} }
  return true; }
export async function potGrootte(kv, dag = trekking()) { return Number(await kv.raw(['SCARD', potK(dag)]).catch(() => 0)) || 0; }
// Trekking: één willekeurige deelnemer uit de pot van die zondag; vast na de eerste keer (opnieuw alleen met &opnieuw=1, bijv. als de winnaar niet reageert).
export async function loting(kv, dag, { opnieuw = false } = {}) {
  const wk = 'kd:win:winnaar:' + dag; const al = await kv.get(wk).catch(() => null); if (al && !opnieuw) return { ok: true, al: true, ...al };
  const n = await potGrootte(kv, dag); if (!n) return { ok: false, fout: 'lege pot voor ' + dag };
  const leden = (await kv.raw(['SMEMBERS', potK(dag)]).catch(() => [])) || []; const inPot = new Set(leden.map(String)); const extra = ((await kv.raw(['LRANGE', 'kd:win:extra:' + dag, '0', '-1']).catch(() => [])) || []).map(String).filter(x => inPot.has(x)); // extra kansen tellen alleen als de doorgever zelf meedoet
  const kansen = [...inPot].concat(extra); const m = kansen.length ? kansen[Math.floor(Math.random() * kansen.length)] : await kv.raw(['SRANDMEMBER', potK(dag)]); const r = { dag, email: String(m), uit: n, extraKansen: extra.length, at: new Date().toISOString(), eerder: al ? [].concat(al.eerder || [], [al.email]) : [] };
  await kv.set(wk, r, { ex: 180 * 86400 }); return { ok: true, ...r };
}
export function regelsHtml() {
  return `<p><b>Organisator.</b> ${esc(WIN.organisator)}.</p>
<p><b>Looptijd.</b> Van 25 november tot en met 27 december 2026. Elke week is een aparte ronde, van maandag 00.00 uur tot zondag 20.00 uur (Nederlandse tijd).</p>
<p><b>Meedoen.</b> Gratis. Vul je e-mailadres in; je doet meteen mee (sinds 1 december 2026 zonder bevestigingsmail). Eén kans per e-mailadres per week, plus de extra kansen hieronder. Vanaf 18 jaar, wonend in Nederland of België. Medewerkers van de organisator doen niet mee.</p>
<p><b>Extra kans.</b> Na het aanmelden kun je je lot doorsturen. Voor elke vriend die via jouw link meedoet, krijg je in die week een extra kans, met een maximum van ${EXTRA_MAX} extra kansen per week. Extra kansen tellen alleen als je zelf ook meedoet in die week.</p>
<p><b>Prijs.</b> Elke week één winnaar. Die krijgt het product of de set van de actiepagina waarop hij of zij meedeed, of iets anders uit kadoly.com tot dezelfde verkoopprijs, met een maximum van € ${WIN.prijs}, verzending inbegrepen. Wie meedeed vanaf de verlanglijst, kiest een cadeau van de eigen verlanglijst tot hetzelfde maximum. Niet in te wisselen voor geld.</p>
<p><b>Trekking.</b> Elke zondag na 20.00 uur loten we de winnaar uit alle deelnemers van die week. De winnaar krijgt binnen 3 dagen een mail en reageert binnen 14 dagen; anders loten we opnieuw.</p>
<p><b>Je gegevens.</b> We gebruiken je e-mailadres voor deze actie en voor onze mail met sieraden en cadeautips. Afmelden kan altijd met één klik onderaan elke mail. We delen je adres met niemand.</p>
<p><b>Verder.</b> Deze actie volgt de Gedragscode Promotionele Kansspelen 2014. Vragen of klachten: ${esc(WIN.contact)}.</p>`;
}
export function voorwaardenPagina() {
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Actievoorwaarden winactie | Kadoly</title><style>body{font:16px/1.6 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;color:#000;max-width:34rem;margin:0 auto;padding:22px 18px}h1{font-size:24px;line-height:1.2}a{color:#000;font-weight:700}</style></head><body><h1>Actievoorwaarden winactie Kadoly</h1>${regelsHtml()}<p><a href="https://kadoly.com/shop">Naar Kadoly</a></p></body></html>`;
}
// De actiepagina. held = het product uit de advertentie (catalogus-item), set = naam van het pakket als de advertentie een set toont.
// Korte naam zonder merk na de komma en zonder "18k goud" (Waarborgwet: verguld is geen goud).
export const kortNaam = t => String(t || '').split(',')[0].replace(/\b18k\s*goud\s*vermeil\b/ig, 'verguld zilver').replace(/\b(18k|14k)\s*(goud|gold)\b/ig, 'verguld').replace(/\b(18k|14k)\b\s*/ig, '').replace(/\s{2,}/g, ' ').trim();
// ---- lerende pagina op elke variabele (Henkjan 25 nov 2026: "Maak pagina volledig lerend per 50 verbeteren ." en "Verbeter nu . Leer over alle variabelen .") ----
// De pagina bestaat uit losse knoppen (factoren): kop, knoptekst, volgorde, stappen, uitleg, label, prijs en beeld. Elke bezoeker krijgt per
// factor een stand via Thompson-trekking (Beta per stand), vast per klik. Beloning: aanmelding = 1, tik in het e-mailveld zonder aanmelding = 0,2
// (vroeg signaal, zo leert hij 5 keer sneller dan op aanmeldingen alleen). Elke 50 bezoeken een leermoment per factor: de stand met de grootste
// kans de slechtste te zijn (vanaf 80%, elke actieve stand minstens 20 bezoeken) gaat eruit, de volgende uitdager uit de rij komt erbij.
// Daarnaast leert hij wat we niet kiezen maar wel zien: advertentie, plek, campagne, toestel en uur (aanmelding per bezoek, op=winstand).
export const FACTOREN = {
  kop: { a: 'Win {ding}', b: 'Gratis kans op {ding}', c: 'Wil jij {ding} winnen?', d: '{Ding} kan zondag van jou zijn', e: 'Win {ding} t.w.v. € {prijs}', f: 'Maak kans op {ding}', g: 'Zondag geven we {ding} weg', h: '{Ding} gratis? Vul je mailadres in' }, // g, h: 26 nov (Henkjan: "maak betere CTAs voor adressen dit moet gewoon veel harder gaan")
  knop: { a: 'Doe gratis mee', b: 'Ja, ik doe mee', c: 'Ik wil winnen', d: 'Stuur mij de kans', e: 'Meedoen', f: 'Ja, ik wil {ding} winnen', g: 'Doe mee in 10 seconden', h: 'Geef mij die kans', i: 'Ja, geef mij {ding}', j: 'Stuur mij mijn lot' }, // f, g, h: 25 nov 21:20 UTC (Henkjan: "Maak winactie betere CTA"): ik-vorm met het product, en de moeite die het kost
  volgorde: { beeld: 'beeld boven', form: 'formulier boven' },
  stappen: { een: 'meteen e-mailveld', twee: 'eerst knop, dan veld' },
  uitleg: { a: 'Elke week loten we 1 winnaar. Meedoen is gratis.', b: 'Zondag hoor je of je gewonnen hebt. Meedoen is gratis.', c: 'Gratis meedoen, geen aankoop nodig. Elke zondag 1 winnaar.' },
  label: { trekking: 'Winactie · trekking {datum}', aftellen: 'Nog {dagen} · trekking {datum}' },
  prijs: { met: 'waarde erbij', zonder: 'geen waarde' },
  beeld: { groot: 'groot', klein: 'klein' },
  kans: { uit: 'geen deelnemersregel', aan: 'echt aantal deelnemers deze week (kleine pot = grote kans)' }, // 25 nov 21:00 UTC: 414 PA-bezoekers, 1% aanmelding
  zeker: { a: 'Je doet meteen mee. Daarna af en toe sieradentips, afmelden met één klik.', b: 'Gratis en zonder aankoop. Je doet meteen mee. Afmelden kan altijd met één klik.', c: 'Je doet meteen mee en krijgt direct een mail met je cadeautip van de week. Afmelden met één klik.' }, // c: 2 dec 2026 (Henkjan: Mailmind "belooft iets cools te sturen zodat ze in mail kijken"); de welkomstmail levert de tip altijd (lib/mailmind-adressen.js BELOFTE_WIN) // 1 dec 2026 (Henkjan): geen bevestigingsstap meer, teksten zeggen dat
  // Vertrekmodal (Henkjan 25 nov: "betere modal erbij als ze vertrekken die totale combi moet lerend zijn"): uit = controlegroep zonder modal;
  // terug = bij de terugknop of de muis naar boven; stil = na 15 s zonder tik in het e-mailveld; beide = wat het eerst komt. Eén keer per bezoek.
  vertrek: { uit: 'geen vertrekmodal', terug: 'bij terugknop of muis naar boven', stil: 'na 15 s zonder tik', beide: 'terugknop of 15 s' },
  mtekst: { a: 'Wacht even: je kans op {ding} staat nog open', b: 'Deze week doen pas {pot} mee: grote kans op {ding}', c: 'Liever eerst kijken? Doe mee en hoor zondag de uitslag' },
  // Doe mee met Google (Henkjan 26 nov: "moet naar 0.01 per adres"): One Tap plus knop boven het e-mailveld; Google bevestigt het adres, dus geen bevestigingsmail en meteen in de pot
  google: { uit: 'alleen e-mailveld', aan: 'Doe mee met Google (één tik) boven het e-mailveld' }
};
const FSTART = { kop: ['a', 'b', 'c', 'd'], knop: ['a', 'b', 'c'], volgorde: ['beeld', 'form'], stappen: ['een', 'twee'], uitleg: ['a', 'b'], label: ['trekking', 'aftellen'], prijs: ['met', 'zonder'], beeld: ['groot', 'klein'], kans: ['uit', 'aan'], zeker: ['a', 'b'], vertrek: ['uit', 'terug', 'stil', 'beide'], mtekst: ['a', 'b', 'c'], google: ['uit', 'aan'] };
const FRIJ = { kop: ['e', 'f'], knop: ['d', 'e', 'h'], uitleg: ['c'] };
const BIJ = { knop: ['f', 'g', 'i', 'j'], kop: ['g', 'h'], uitleg: ['b'], zeker: ['c'] }; // 28 nov 12:30 UTC: uitleg b terug. Het leermoment haalde a (1,0%, 1.389 bezoeken) en b (1,3%, 1.761) eruit omdat nieuwkomer c na 47 bezoeken 1 aanmelding had; c alleen gaf daarna 1 op 374 (0,3%) en A2 kreeg van 10 tot 12 UTC 0 adressen op 411 bezoeken
const MINB = 150, ZMINB = 60; // 28 nov: een stand gaat pas uit als elke actieve stand zoveel bezoeken heeft (was 20 en 15), zodat een nieuwkomer met geluk geen bewezen stand wegdrukt
const WEG = { kop: ['a', 'b'], knop: ['a', 'f', 'i'], vertrek: ['stil', 'beide'] }; // 26 nov 18:20 (Henkjan: "Ik wil meer adressen zien verbeter"): vertrekmodal na 15 s 0/194 en 0/200 tegen 0,9-1% zonder, kop b 1/189, knop i 0/78 eruit // 26 nov: de zwakste standen in een keer eruit (kop a 1/222, knop a 1/193, knop f 0/143), zodat het verkeer naar de sterkere en de nieuwe gaat // nieuwe standen die meteen meedoen in een lopende proef (een keer, p.bij)
// oude versies a-d (eerste ronde, 25 nov 17:37-20:00 UTC) tellen mee als start
export const VARIANTEN = { a: { kop: 'a', knop: 'a', volgorde: 'beeld', stappen: 'een' }, b: { kop: 'b', knop: 'b', volgorde: 'beeld', stappen: 'een' }, c: { kop: 'a', knop: 'a', volgorde: 'form', stappen: 'een', beeld: 'klein' }, d: { kop: 'a', knop: 'a', volgorde: 'beeld', stappen: 'twee' } };
const VEER = 0.2, PK = 'kd:win:fproef', FK = f => 'kd:win:f:' + f;
const leeg = () => ({ actief: JSON.parse(JSON.stringify(FSTART)), rij: JSON.parse(JSON.stringify(FRIJ)), uit: [], n: 0, leer: 0, log: [] });
async function hget(kv, k) { const h = await kv.raw(['HGETALL', k]).catch(() => null); const o = {}; if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) o[h[i]] = Number(h[i + 1]) || 0; else if (h && typeof h === 'object') for (const x in h) o[x] = Number(h[x]) || 0; return o; }
async function proef(kv) {
  const p = await kv.get(PK).catch(() => null); if (p && p.actief && !Array.isArray(p.actief)) {
    p.bij = p.bij || []; let nieuw = false; for (const [f, lijst] of Object.entries(BIJ)) for (const st of lijst) { const id = f + ':' + st; if (p.bij.includes(id)) continue; p.bij.push(id); nieuw = true; p.actief[f] = p.actief[f] || FSTART[f].slice(); if (!p.actief[f].includes(st)) p.actief[f].push(st); if (p.rij[f]) p.rij[f] = p.rij[f].filter(x => x !== st); }
    p.weg = p.weg || []; for (const [f, lijst] of Object.entries(WEG)) for (const st of lijst) { const id = f + ':' + st; if (p.weg.includes(id) || !FSTART[f]) continue; p.actief[f] = p.actief[f] || FSTART[f].slice(); p.weg.push(id); /* 26 nov 22:20: factoren zonder eigen actief-lijst (vertrek) werden overgeslagen */ if (p.actief[f].includes(st) && p.actief[f].length > 2) { p.actief[f] = p.actief[f].filter(x => x !== st); p.uit.push({ f, s: st, at: new Date().toISOString(), hand: 1 }); nieuw = true; } }
    if (nieuw) { p.log = [{ at: new Date().toISOString(), t: 'erbij: ' + p.bij.slice(-6).join(', ') + (p.weg.length ? '; eruit: ' + p.weg.join(', ') : '') }].concat(p.log || []).slice(0, 30); await kv.set(PK, p).catch(() => {}); }
    return p; }
  const q = leeg(); // eerste keer: de cijfers van de oude versies a-d per factor overnemen
  for (const [id, v] of Object.entries(VARIANTEN)) { const s = await hget(kv, 'kd:win:arm:' + id); if (!s.bezoek) continue;
    for (const f of Object.keys(FSTART)) { const stand = v[f] || FSTART[f][0]; await kv.raw(['HINCRBY', FK(f), stand + ':b', String(s.bezoek)]).catch(() => {}); if (s.mail) await kv.raw(['HINCRBY', FK(f), stand + ':m', String(s.mail)]).catch(() => {}); } q.n += s.bezoek; }
  q.leer = q.n; q.log = [{ at: new Date().toISOString(), t: 'start per variabele, met de cijfers van versies a-d (' + q.n + ' bezoeken)' }]; await kv.set(PK, q).catch(() => {}); return q;
}
function gamma(a) { if (a < 1) return gamma(a + 1) * Math.pow(Math.random(), 1 / a); const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { const u1 = Math.random(), u2 = Math.random(); x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = Math.random(); if (u < 1 - 0.0331 * x * x * x * x || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
const beta = (a, b) => { const x = gamma(a), y = gamma(b); return x / (x + y); };
const stand = (h, s) => { const b = h[s + ':b'] || 0, m = h[s + ':m'] || 0, v = h[s + ':v'] || 0; const r = Math.min(b, m + VEER * Math.max(0, v - m)); return { b, m, v, r }; };
const trek = st => beta(1 + st.r, 1 + Math.max(0, st.b - st.r));
const dagenTot = dag => { const n = Math.max(0, Math.round((Date.parse(dag + 'T18:00:00Z') - Date.now()) / 864e5)); return n <= 0 ? 'vandaag' : n === 1 ? '1 dag' : n + ' dagen'; };
export async function kiesKeus(kv, code, zie = {}) {
  if (code) { const al = await kv.get('kd:win:wk:' + code).catch(() => null); if (al && al.kop) return al; }
  const p = await proef(kv); const keus = {};
  for (const f of Object.keys(FSTART)) { const act = (p.actief[f] || FSTART[f]).filter(s => FACTOREN[f][s]); if (!act.length) { keus[f] = FSTART[f][0]; continue; } const h = await hget(kv, FK(f)); let best = act[0], bv = -1; for (const s of act) { const v = trek(stand(h, s)); if (v > bv) { bv = v; best = s; } } keus[f] = best; }
  if (code) { const zien = { a: zie.a || '', z: zie.z || '', k: zie.k || '', h: zie.h || '', u: String(new Date().getUTCHours()).padStart(2, '0') }; keus.zie = zien;
    await kv.set('kd:win:wk:' + code, keus, { ex: 7 * 86400 }).catch(() => {});
    for (const f of Object.keys(FSTART)) await kv.raw(['HINCRBY', FK(f), keus[f] + ':b', '1']).catch(() => {});
    await telZien(kv, zien, 'b');
    p.n = (p.n || 0) + 1; if (p.n - (p.leer || 0) >= 50) await leermoment(kv, p); else await kv.set(PK, p).catch(() => {}); }
  return keus;
}
async function telZien(kv, zien, w) { for (const [d, v] of Object.entries(zien || {})) if (v) await kv.raw(['HINCRBY', 'kd:win:zie:' + d, String(v).slice(0, 24) + ':' + w, '1']).catch(() => {}); }
async function eenmaal(kv, code, w) { return !!(await kv.raw(['SET', 'kd:win:w' + w + ':' + code, '1', 'NX', 'EX', String(7 * 86400)]).catch(() => null)); }
export async function keusMail(kv, code) { const k = code ? await kv.get('kd:win:wk:' + code).catch(() => null) : null; if (!k || !k.kop || !(await eenmaal(kv, code, 'm'))) return null;
  for (const f of Object.keys(FSTART)) if (k[f]) await kv.raw(['HINCRBY', FK(f), k[f] + ':m', '1']).catch(() => {}); await telZien(kv, k.zie, 'm'); return k; }
export async function keusVeld(kv, code) { const k = code ? await kv.get('kd:win:wk:' + code).catch(() => null) : null; if (!k || !k.kop || !(await eenmaal(kv, code, 'v'))) return null;
  for (const f of Object.keys(FSTART)) if (k[f]) await kv.raw(['HINCRBY', FK(f), k[f] + ':v', '1']).catch(() => {}); await telZien(kv, k.zie, 'v'); return k; }
export const armMail = keusMail; // oude naam
export async function keusTel(kv, code, w) { const k = code ? await kv.get('kd:win:wk:' + code).catch(() => null) : null; if (!k || !k.kop || !/^(t|mm|mx)$/.test(w) || !(await eenmaal(kv, code, w))) return null;
  for (const f of ['vertrek', 'mtekst']) if (k[f]) await kv.raw(['HINCRBY', FK(f), k[f] + ':' + w, '1']).catch(() => {}); return k; }
export async function leermoment(kv, p) {
  p = p || await proef(kv); p.leer = p.n; const delen = [];
  for (const f of Object.keys(FSTART)) { const act = p.actief[f] || FSTART[f]; if (act.length < 2) continue; const h = await hget(kv, FK(f)); const S = Object.fromEntries(act.map(s => [s, stand(h, s)]));
    let d = f + ' ' + act.map(s => s + ' ' + S[s].m + '/' + S[s].b + (S[s].v ? ' (' + S[s].v + ' tik)' : '')).join(', ');
    if (act.every(s => S[s].b >= MINB)) { const sl = Object.fromEntries(act.map(s => [s, 0])); for (let r = 0; r < 3000; r++) { let w = null, wv = 2; for (const s of act) { const v = trek(S[s]); if (v < wv) { wv = v; w = s; } } sl[w]++; }
      const [slechtst, n] = Object.entries(sl).sort((a, b) => b[1] - a[1])[0]; const kans = n / 3000;
      if (kans >= 0.8) { p.actief[f] = act.filter(x => x !== slechtst); p.uit.push({ f, s: slechtst, at: new Date().toISOString(), ...S[slechtst], kans: Math.round(kans * 100) / 100 }); const nieuw = (p.rij[f] || []).shift(); if (nieuw) p.actief[f].push(nieuw); d += ': ' + slechtst + ' eruit (' + Math.round(kans * 100) + '%)' + (nieuw ? ', ' + nieuw + ' erbij' : ''); } }
    delen.push(d); }
  const regel = 'leermoment na ' + p.n + ' bezoeken: ' + delen.join('; ');
  p.log = [{ at: new Date().toISOString(), t: regel }].concat(p.log || []).slice(0, 30); p.uit = (p.uit || []).slice(-60); await kv.set(PK, p).catch(() => {});
  try { await kv.raw(['LPUSH', 'mm:handover:log', JSON.stringify({ t: new Date().toISOString(), wie: 'kadoly-winactie', tekst: 'Winactiepagina ' + regel })]); await kv.raw(['LTRIM', 'mm:handover:log', '0', '299']); } catch (e) {}
  return p;
}
const pct = (m, b) => b ? Math.round(1000 * m / b) / 10 + '%' : '-';
export async function proefStand(kv, { alle = false } = {}) {
  const p = await proef(kv); const factoren = {};
  for (const f of Object.keys(FSTART)) { const h = await hget(kv, FK(f)); factoren[f] = {}; for (const s of Object.keys(FACTOREN[f])) { const st = stand(h, s); if (!st.b && !(p.actief[f] || FSTART[f]).includes(s)) continue; factoren[f][s] = { tekst: FACTOREN[f][s], bezoek: st.b, tik: st.v, mail: st.m, aanmelding: pct(st.m, st.b), actief: (p.actief[f] || FSTART[f]).includes(s) }; if (f === 'vertrek' || f === 'mtekst') Object.assign(factoren[f][s], { modalGetoond: h[s + ':t'] || 0, modalWeg: h[s + ':mx'] || 0, uitModal: h[s + ':mm'] || 0 }); } }
  const gezien = {}; for (const d of ['a', 'z', 'k', 'h', 'u']) { const h = await hget(kv, 'kd:win:zie:' + d); const rij = {}; for (const [k, v] of Object.entries(h)) { const [id, w] = [k.slice(0, k.lastIndexOf(':')), k.slice(k.lastIndexOf(':') + 1)]; (rij[id] = rij[id] || { b: 0, v: 0, m: 0 })[w] = v; }
    gezien[{ a: 'advertentie', z: 'plek', k: 'campagne', h: 'toestel', u: 'uur (UTC)' }[d]] = Object.entries(rij).sort((x, y) => y[1].b - x[1].b).slice(0, alle ? 2000 : 15).map(([id, o]) => ({ id, bezoek: o.b, tik: o.v, mail: o.m, aanmelding: pct(o.m, o.b) })); }
  return { n: p.n, volgendeLeer: (p.leer || 0) + 50, factoren, gezien, rij: p.rij, uit: p.uit.slice(-15), log: (p.log || []).slice(0, 10) };
}

export function winPagina({ held, set = '', bedrag = 0, code = '', uitHref = '', look = '', keus = {}, pot = 0, gid = '' }) {
  const K = Object.assign({ kop: 'a', knop: 'a', volgorde: 'form', stappen: 'een', uitleg: 'a', label: 'trekking', prijs: 'met', beeld: 'klein', kans: 'uit', zeker: 'a', vertrek: 'uit', mtekst: 'a', google: 'uit' }, keus); const G = gid && K.google === 'aan' ? gid : '';
  const z = trekking(); const naam = set || kortNaam(held.t); const prijs = set ? Math.round(Number(bedrag) || 0) : Math.round((Number(held.p) || 0) + (Number(held.vk) || 0));
  const ding = set ? 'deze set' : 'dit sieraad';
  let kop = (FACTOREN.kop[K.kop] || FACTOREN.kop.a); if (kop.includes('{prijs}') && !prijs) kop = FACTOREN.kop.a;
  kop = kop.replace('{Ding}', ding.charAt(0).toUpperCase() + ding.slice(1)).replace('{ding}', ding).replace('{prijs}', String(prijs)); kop = kop.charAt(0).toUpperCase() + kop.slice(1);
  const knop = (FACTOREN.knop[K.knop] || FACTOREN.knop.a).replace('{ding}', ding), twee = K.stappen === 'twee', boven = K.volgorde === 'form';
  const label = (FACTOREN.label[K.label] || FACTOREN.label.trekking).replace('{datum}', datumKort(z)).replace('{dagen}', dagenTot(z));
  const uitleg = FACTOREN.uitleg[K.uitleg] || FACTOREN.uitleg.a; const metPrijs = K.prijs !== 'zonder' && prijs && !kop.includes('€');
  const gHtml = G ? `<div class="gb"><div id="g"></div><p class="klein">Je doet meteen mee en krijgt de mail van Kadoly met sieraden en cadeautips. Afmelden met één klik.</p><p class="of">of met je e-mailadres</p></div>` : '';
  const formHtml = gHtml + `<form id="f" novalidate>${twee ? `<button type="button" id="k1">${esc(knop)}</button>` : ''}<input type="email" name="email" id="e" placeholder="jouw@email.nl" autocomplete="email" inputmode="email" required aria-label="Je e-mailadres"${twee ? ' hidden' : ''}><input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true"><button type="submit" id="k"${twee ? ' hidden' : ''}>${esc(twee ? 'Meld me aan' : knop)}</button><p class="fout" id="x" hidden></p></form>
<p class="klein">${esc(FACTOREN.zeker[K.zeker] || FACTOREN.zeker.a)}</p>`;
  const mStand = K.mtekst === 'b' && !(pot > 0 && pot < 50) ? 'a' : K.mtekst; const potTxt = pot === 1 ? '1 persoon' : pot + ' mensen';
  const mKop = (FACTOREN.mtekst[mStand] || FACTOREN.mtekst.a).replace('{ding}', ding).replace('{pot}', potTxt); const mKop1 = mKop.charAt(0).toUpperCase() + mKop.slice(1);
  const mSub = mStand === 'c' ? 'Je e-mailadres is genoeg. Zondag na 20.00 uur loten we de winnaar.' : esc(naam) + (prijs ? ' (€ ' + prijs + ')' : '') + '. Eén veld, gratis, geen aankoop nodig.';
  const modalHtml = K.vertrek === 'uit' ? '' : `<div id="vm" class="vm" hidden role="dialog" aria-modal="true" aria-labelledby="vmk"><div class="vk"><button type="button" class="vx" id="vx" aria-label="Sluiten">&times;</button><img src="${esc(held.img)}" alt="" width="88" height="88" class="vi"><h2 id="vmk">${esc(mKop1)}</h2><p>${mSub}</p><form id="vf" novalidate><input type="email" id="ve" placeholder="jouw@email.nl" autocomplete="email" inputmode="email" aria-label="Je e-mailadres"><button type="submit" id="vb">${esc(knop)}</button><p class="fout" id="vfx" hidden></p></form><p class="klein">Bevestig met één tik in de mail. Afmelden kan altijd.</p></div></div>`;
  const beeld = `<img class="img${K.beeld === 'klein' ? ' klein-img' : ''}" src="${esc(held.img)}" alt="${esc(naam)}" width="460" height="460">`;
  const tekst = `<span class="tag">${esc(label)}</span>
<h1>${esc(kop)}</h1>
<p class="uitleg">${esc(naam)}${metPrijs ? ' (€ ' + prijs + ')' : ''}. ${esc(uitleg)}</p>${K.kans === 'aan' && pot < 50 ? `<p class="uitleg"><b>${pot === 0 ? 'Deze week doet nog niemand mee' : pot === 1 ? 'Deze week doet pas 1 persoon mee' : 'Deze week doen pas ' + pot + ' mensen mee'}: je kans is groot.</b></p>` : ''}`;
  const versie = Object.keys(FSTART).map(f => f + ':' + K[f]).join(' ');
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(kop)} | Kadoly</title>
<style>${look}
.wrap{max-width:30rem}.topbar .wrap{height:50px}main{padding:10px 0 4px}
.img{display:block;width:100%;max-height:38vh;aspect-ratio:1/1;object-fit:cover;border-radius:14px;background:#f3f4f6}.klein-img{max-height:24vh}.boven .img{margin-top:14px}
.tag{display:inline-block;margin:12px 0 6px;background:#000;color:#fff;font-weight:700;font-size:.875rem;padding:5px 10px;border-radius:999px}
h1{font-size:1.875rem;line-height:1.1;margin:2px 0 6px;letter-spacing:-.02em}.uitleg{margin:0 0 12px;font-size:1.0625rem;color:#000;background:none;padding:0}
form{display:grid;gap:10px}input[type=email]{font:inherit;font-size:1.125rem;padding:15px 14px;border:2px solid #000;border-radius:12px;width:100%;box-sizing:border-box;color:#000;background:#fff}
button{font:inherit;font-size:1.25rem;font-weight:800;padding:17px;border:0;border-radius:12px;background:#000;color:#fff;cursor:pointer}[hidden]{display:none!important}
.klein{font-size:.875rem;color:#000;margin:8px 0 0}.fout{color:#b91c1c;font-weight:700;margin:4px 0 0;font-size:.9375rem}
.klaar{border:2px solid #000;border-radius:14px;padding:16px;margin-top:4px}.klaar h2{margin:0 0 6px;font-size:1.375rem}
.vm{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;z-index:50}.vk{position:relative;background:#fff;color:#000;width:100%;max-width:30rem;border-radius:18px 18px 0 0;padding:22px 18px 18px;box-sizing:border-box;max-height:85vh;overflow:auto}@media(min-width:700px){.vm{align-items:center}.vk{border-radius:18px}}.vk h2{font-size:1.5rem;line-height:1.15;margin:0 0 6px}.vk p{margin:0 0 12px}.vi{float:right;width:88px;height:88px;object-fit:cover;border-radius:10px;margin:0 0 8px 12px}.vx{position:absolute;top:6px;right:6px;width:44px;height:44px;padding:0;background:#fff;color:#000;font-size:1.75rem;line-height:1;border-radius:22px}.vk form{clear:both}
.gb{margin:0 0 10px}#g{min-height:44px;display:flex;justify-content:center}.gb .klein{margin:6px 0 0;text-align:center}.of{text-align:center;font-weight:700;margin:10px 0 0}
.zie{display:block;text-align:center;margin:12px 0 0;padding:14px;border:2px solid #000;border-radius:12px;color:#000;font-weight:800;text-decoration:none}
details{margin:22px 0 0;font-size:.9375rem}summary{font-weight:700;cursor:pointer}footer{margin-top:26px;font-size:.8125rem}</style>
<script src="/cm.js" data-site="kadolywin" async></script></head><body data-versie="${esc(versie)}">
<header class="topbar"><div class="wrap"><span class="mark">Kadoly</span></div></header>
<main class="wrap${boven ? ' boven' : ''}">
${boven ? tekst + formHtml + beeld : beeld + tekst + formHtml}
<div id="ok" hidden><div class="klaar"><h2>Je doet mee</h2><p style="margin:0">Je lot zit in de trekking van ${esc(datumKort(z))}. Zondag na 20.00 uur hoor je per mail of je gewonnen hebt. Er komt nu een mail van Kadoly; antwoord er gewoon op met je vraag.</p><a id="mk" class="zie" hidden target="_blank" rel="noopener" href="#">Open je mail</a></div><div id="door" hidden><p style="margin:14px 0 6px;font-weight:700">Extra kans: stuur je lot door. Voor elke vriend die via jou meedoet krijg jij een kans erbij (tot ${EXTRA_MAX}).</p><a id="dw" class="zie" href="#" style="background:#25D366;border-color:#25D366;color:#000">Stuur door via WhatsApp</a></div>${uitHref ? `<a class="zie" href="${esc(uitHref)}">Bekijk ${set ? 'de set' : 'het sieraad'} in de winkel</a>` : ''}<p style="margin:16px 0 0"><a href="/verlanglijst" style="color:#000;font-weight:700">Weet je wat je zelf graag wilt? Maak je verlanglijst en stuur hem naar je familie</a></p></div>
<details><summary>Actievoorwaarden</summary>${regelsHtml()}</details>
</main>${modalHtml}
<footer><div class="wrap"><p>Kadoly by <a href="https://adsfair.xyz">AdsFair B.V.</a> · KvK 60126035 · Gouda · <a href="https://kadoly.com/shop/privacy">Privacy</a></p></div></footer>
<script>(function(){var DZ=${JSON.stringify(datumKort(z))},C=${JSON.stringify(code)},KN=${JSON.stringify(twee ? 'Meld me aan' : knop)},KM=${JSON.stringify(knop)},VT=${JSON.stringify(K.vertrek)},t0=Date.now(),mens=false,veld=false,klaar=false,getoond=false;function b(e){try{navigator.sendBeacon('/api/shop/b',new Blob([JSON.stringify({c:C,e:e})],{type:'text/plain'}))}catch(x){}}
['scroll','touchstart','pointerdown','keydown'].forEach(function(ev){addEventListener(ev,function(){if(!mens){mens=true;b('mens')}},{passive:true})});
var f=document.getElementById('f'),e=document.getElementById('e'),x=document.getElementById('x'),k=document.getElementById('k'),k1=document.getElementById('k1');
function tik(){if(!veld){veld=true;b('veld')}}
if(k1)k1.addEventListener('click',function(){tik();k1.hidden=true;e.hidden=false;k.hidden=false;e.focus()});
e.addEventListener('focus',tik);e.addEventListener('input',function(){x.hidden=true});
function stuur(v,knop,fout,tekst,bron,ok){if(!/^[^\\s@]+@[^\\s@]+\\.[a-z]{2,}$/i.test(v)){fout.textContent='Vul een geldig e-mailadres in.';fout.hidden=false;return false}
knop.disabled=true;knop.textContent='Even geduld...';fetch('/api/shop/win',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({c:C,email:v,website:f.website.value,ms:Date.now()-t0,bron:bron})}).then(function(r){return r.json()}).then(function(j){
if(j&&j.ok){klaar=true;ok();mailKnop(v);deur(j);try{window.mmUitkomst&&window.mmUitkomst('aanmelding')}catch(z){}}else{knop.disabled=false;knop.textContent=tekst;fout.textContent=j&&j.fout==='email'?'Vul een geldig e-mailadres in.':'Dat lukte niet. Probeer het zo nog eens.';fout.hidden=false}})
.catch(function(){knop.disabled=false;knop.textContent=tekst;fout.textContent='Geen verbinding. Probeer het nog eens.';fout.hidden=false});return true}
function mailKnop(v){var d=(String(v).split('@')[1]||'').toLowerCase(),u=/gmail|googlemail/.test(d)?'https://mail.google.com/mail/u/0/#search/from%3Akadoly':/hotmail|outlook|live\.|msn/.test(d)?'https://outlook.live.com/mail/0/':/yahoo/.test(d)?'https://mail.yahoo.com/':/icloud|^me\.com|^mac\.com/.test(d)?'https://www.icloud.com/mail':/ziggo/.test(d)?'https://webmail.ziggo.nl':/kpnmail|planet|hetnet|home\.nl|kpnplanet/.test(d)?'https://mail.kpnmail.nl':'';var a=document.getElementById('mk');if(a&&u){a.href=u;a.hidden=false}}
function paginaKlaar(){f.hidden=true;document.getElementById('ok').hidden=false}
function deur(j){if(!j||!j.ref)return;var a=document.getElementById('dw'),d=document.getElementById('door');if(!a||!d)return;var u=location.origin+'/winactie?van='+j.ref;a.href='https://wa.me/?text='+encodeURIComponent('Ik doe mee met de winactie van Kadoly. Doe jij ook mee? Het is gratis: '+u);d.hidden=false;a.addEventListener('click',function(){b('wdeel')})}
f.addEventListener('submit',function(ev){ev.preventDefault();if(!stuur(e.value.trim(),k,x,KN,'pagina',paginaKlaar))e.focus()});
var vm=document.getElementById('vm');if(vm){var ve=document.getElementById('ve'),vb=document.getElementById('vb'),vfx=document.getElementById('vfx');
function toon(){if(getoond||klaar||veld)return;getoond=true;vm.hidden=false;b('mtoon');setTimeout(function(){try{ve.focus({preventScroll:true})}catch(z){}},250)}
function dicht(){vm.hidden=true;b('mweg')}
document.getElementById('vx').addEventListener('click',dicht);vm.addEventListener('click',function(ev){if(ev.target===vm)dicht()});ve.addEventListener('input',function(){vfx.hidden=true});
document.getElementById('vf').addEventListener('submit',function(ev){ev.preventDefault();stuur(ve.value.trim(),vb,vfx,KM,'modal',function(){vm.hidden=true;paginaKlaar()})});
if(VT==='terug'||VT==='beide'){try{history.pushState({kw:1},'')}catch(z){}addEventListener('popstate',function(){if(!getoond&&!klaar&&!veld){toon();try{history.pushState({kw:1},'')}catch(z){}}else{history.back()}});document.addEventListener('mouseout',function(ev){if(!ev.relatedTarget&&ev.clientY<=0)toon()})}
if(VT==='stil'||VT==='beide'){setTimeout(toon,15000)}}
var G=${JSON.stringify(G)},gd=document.getElementById('g');if(G&&gd){var gs=document.createElement('script');gs.src='https://accounts.google.com/gsi/client';gs.async=true;gs.onload=function(){try{google.accounts.id.initialize({client_id:G,callback:gc,auto_select:false,cancel_on_tap_outside:true,itp_support:true,use_fedcm_for_prompt:true,context:'signup'});google.accounts.id.renderButton(gd,{theme:'filled_black',size:'large',shape:'pill',text:'continue_with',logo_alignment:'left',locale:'nl',width:Math.min(360,gd.clientWidth||320)});b('gtoon');google.accounts.id.prompt()}catch(z){b('gfout')}};gs.onerror=function(){b('gfout');var gb=gd.parentNode;if(gb)gb.hidden=true};document.head.appendChild(gs)}
function gc(r){if(!r||!r.credential||klaar)return;b('gtik');tik();var tx=document.querySelector('.gb .of');if(tx)tx.textContent='Even geduld...';fetch('/api/shop/win',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({c:C,cred:r.credential,website:f.website.value,ms:Math.max(1500,Date.now()-t0),bron:'google'})}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){klaar=true;var gb=document.querySelector('.gb');if(gb)gb.hidden=true;f.hidden=true;var ok=document.getElementById('ok');ok.querySelector('.klaar').innerHTML='<h2>Je doet mee</h2><p style="margin:0">Je lot zit in de trekking van '+DZ+'. Zondag na 20.00 uur hoor je per mail of je gewonnen hebt.</p>';ok.hidden=false;deur(j);try{window.mmUitkomst&&window.mmUitkomst('aanmelding')}catch(z){}}else{if(tx)tx.textContent='Dat lukte niet. Vul hieronder je e-mailadres in.';b('gfout')}}).catch(function(){if(tx)tx.textContent='Geen verbinding. Vul hieronder je e-mailadres in.'})}
})();</script>
</body></html>`;
}

// ---- spaarzegel-campagne (Henkjan 26 nov 2026: "Test een campagne over de spaarzegels . En dat ze ze als eerste krijgen 5 op een kaart is vol .
// Zij krijgen er meteen 3 . Als dat goed loopt maken we de zegel kaart .") ----
// Zelfde opbouw als de winactie: één scherm, Doe mee met Google (One Tap) en één e-mailveld. De belofte is de bestaande spaarkaart van de modal
// (belofte spaarkaart in lib/modalmotor.js: welkomstmail en ssModalStart zetten 3 van de 5 zegels op de kaart). Aanmelden via op=win met soort zegel.
// ---- lerende zegelpagina (Henkjan 27 nov 2026: "Optimaliseer op die spaarkaart . Met clickmind . Spaarkaart moet naar 0.05 per adres..") ----
// Zelfde werkwijze als de winactie (Thompson per factor, aanmelding = 1, tik in het veld = 0,2), eigen sleutels kd:zegel:*, leermoment per 30 bezoeken.
// Google staat uit: 158 keer getoond op de zegelpagina en 97 op de winactie, 0 tikken (iPhone); hij staat in de rij om later terug te proberen.
export const ZFACTOREN = {
  kop: { a: 'Spaarzegels komen naar Kadoly. Wie nu meedoet krijgt er meteen 3.', b: 'Jouw 3 zegels staan klaar', c: 'Nog 2 zegels en je cadeau is gratis', d: 'Pak je 3 gratis spaarzegels' },
  knop: { a: 'Start met 3 zegels', b: 'Pak mijn 3 zegels', c: 'Zet mijn zegels vast', d: 'Ja, geef mij 3 zegels' },
  stappen: { een: 'meteen e-mailveld', twee: 'eerst knop, dan veld' },
  uitleg: { lang: '5 zegels is een volle kaart, en een volle kaart is een gratis cadeau uit onze spaarcadeaus. Sparen start binnenkort. Meld je nu aan: we zetten 3 zegels voor je vast en mailen je zodra het begint.', kort: '5 zegels = een gratis cadeau. Jij krijgt er nu 3. We mailen je zodra sparen start.', mail: '5 zegels = een gratis cadeau. Jij krijgt er nu 3, en meteen een mail met je cadeautip van de week.' }, // mail: 2 dec 2026, belofte van Mailmind (BELOFTE_ZEGEL in lib/mailmind-adressen.js)
  google: { uit: 'alleen e-mailveld', aan: 'Google-knop boven het e-mailveld' }
};
const ZSTART = { kop: ['a', 'b', 'c', 'd'], knop: ['a', 'b', 'c', 'd'], stappen: ['een', 'twee'], uitleg: ['lang', 'kort'], google: ['uit'] };
const ZRIJ = { google: ['aan'] };
const ZBIJ = { uitleg: ['mail'] }; // 2 dec 2026: nieuwe standen die ook in een lopende proef meedoen (zelfde werkwijze als BIJ bij de winactie)
const ZPK = 'kd:zegel:fproef', ZFK = f => 'kd:zegel:f:' + f;
async function zProef(kv) { const p = await kv.get(ZPK).catch(() => null); if (p && p.actief) { p.bij = p.bij || []; let nieuw = false; for (const [f, lijst] of Object.entries(ZBIJ)) for (const st of lijst) { const id = f + ':' + st; if (p.bij.includes(id)) continue; p.bij.push(id); nieuw = true; p.actief[f] = p.actief[f] || ZSTART[f].slice(); if (!p.actief[f].includes(st)) p.actief[f].push(st); if (p.rij[f]) p.rij[f] = p.rij[f].filter(x => x !== st); } if (nieuw) await kv.set(ZPK, p).catch(() => {}); return p; } const q = { actief: JSON.parse(JSON.stringify(ZSTART)), rij: JSON.parse(JSON.stringify(ZRIJ)), uit: [], n: 0, leer: 0, log: [{ at: new Date().toISOString(), t: 'start lerende zegelpagina' }] }; await kv.set(ZPK, q).catch(() => {}); return q; }
export async function kiesZegel(kv, code, zie = {}) {
  if (code) { const al = await kv.get('kd:zegel:wk:' + code).catch(() => null); if (al && al.kop) return al; }
  const p = await zProef(kv); const keus = {};
  for (const f of Object.keys(ZSTART)) { const act = (p.actief[f] || ZSTART[f]).filter(s => ZFACTOREN[f][s]); if (!act.length) { keus[f] = ZSTART[f][0]; continue; } const h = await hget(kv, ZFK(f)); let best = act[0], bv = -1; for (const s of act) { const v = trek(stand(h, s)); if (v > bv) { bv = v; best = s; } } keus[f] = best; }
  if (code) { const zien = { a: zie.a || '', z: zie.z || '', k: zie.k || '', h: zie.h || '', u: String(new Date().getUTCHours()).padStart(2, '0') }; keus.zie = zien;
    await kv.set('kd:zegel:wk:' + code, keus, { ex: 7 * 86400 }).catch(() => {});
    for (const f of Object.keys(ZSTART)) await kv.raw(['HINCRBY', ZFK(f), keus[f] + ':b', '1']).catch(() => {});
    for (const [d, v] of Object.entries(zien)) if (v) await kv.raw(['HINCRBY', 'kd:zegel:zie:' + d, String(v).slice(0, 24) + ':b', '1']).catch(() => {});
    p.n = (p.n || 0) + 1; if (p.n - (p.leer || 0) >= 30) await zLeer(kv, p); else await kv.set(ZPK, p).catch(() => {}); }
  return keus;
}
async function zTel(kv, code, w) { const k = code ? await kv.get('kd:zegel:wk:' + code).catch(() => null) : null; if (!k || !k.kop || !(await kv.raw(['SET', 'kd:zegel:w' + w + ':' + code, '1', 'NX', 'EX', String(7 * 86400)]).catch(() => null))) return null;
  for (const f of Object.keys(ZSTART)) if (k[f]) await kv.raw(['HINCRBY', ZFK(f), k[f] + ':' + w, '1']).catch(() => {});
  for (const [d, v] of Object.entries(k.zie || {})) if (v) await kv.raw(['HINCRBY', 'kd:zegel:zie:' + d, String(v).slice(0, 24) + ':' + w, '1']).catch(() => {}); return k; }
export const zegelMail = (kv, code) => zTel(kv, code, 'm');
export const zegelVeld = (kv, code) => zTel(kv, code, 'v');
async function zLeer(kv, p) {
  p.leer = p.n; const delen = [];
  for (const f of Object.keys(ZSTART)) { const act = p.actief[f] || ZSTART[f]; if (act.length < 2) continue; const h = await hget(kv, ZFK(f)); const S = Object.fromEntries(act.map(s => [s, stand(h, s)]));
    let d = f + ' ' + act.map(s => s + ' ' + S[s].m + '/' + S[s].b + (S[s].v ? ' (' + S[s].v + ' tik)' : '')).join(', ');
    if (act.every(s => S[s].b >= ZMINB)) { const sl = Object.fromEntries(act.map(s => [s, 0])); for (let r = 0; r < 3000; r++) { let w = null, wv = 2; for (const s of act) { const v = trek(S[s]); if (v < wv) { wv = v; w = s; } } sl[w]++; }
      const [slechtst, n] = Object.entries(sl).sort((a, b) => b[1] - a[1])[0]; const kans = n / 3000;
      if (kans >= 0.8) { p.actief[f] = act.filter(x => x !== slechtst); p.uit.push({ f, s: slechtst, at: new Date().toISOString(), ...S[slechtst], kans: Math.round(kans * 100) / 100 }); const nieuw = (p.rij[f] || []).shift(); if (nieuw) p.actief[f].push(nieuw); d += ': ' + slechtst + ' eruit (' + Math.round(kans * 100) + '%)' + (nieuw ? ', ' + nieuw + ' erbij' : ''); } }
    delen.push(d); }
  const regel = 'leermoment na ' + p.n + ' bezoeken: ' + delen.join('; ');
  p.log = [{ at: new Date().toISOString(), t: regel }].concat(p.log || []).slice(0, 30); p.uit = (p.uit || []).slice(-40); await kv.set(ZPK, p).catch(() => {});
  try { await kv.raw(['LPUSH', 'mm:handover:log', JSON.stringify({ t: new Date().toISOString(), wie: 'kadoly-zegel', tekst: 'Zegelpagina ' + regel })]); await kv.raw(['LTRIM', 'mm:handover:log', '0', '299']); } catch (e) {}
  return p;
}
export async function zegelStand(kv) {
  const p = await zProef(kv); const factoren = {};
  for (const f of Object.keys(ZSTART)) { const h = await hget(kv, ZFK(f)); factoren[f] = {}; for (const s of Object.keys(ZFACTOREN[f])) { const st = stand(h, s); if (!st.b && !(p.actief[f] || []).includes(s)) continue; factoren[f][s] = { tekst: ZFACTOREN[f][s], bezoek: st.b, tik: st.v, mail: st.m, aanmelding: pct(st.m, st.b), actief: (p.actief[f] || []).includes(s) }; } }
  const gezien = {}; for (const d of ['a', 'z', 'k']) { const h = await hget(kv, 'kd:zegel:zie:' + d); const rij = {}; for (const [k, v] of Object.entries(h)) { const id = k.slice(0, k.lastIndexOf(':')), w = k.slice(k.lastIndexOf(':') + 1); (rij[id] = rij[id] || { b: 0, v: 0, m: 0 })[w] = v; }
    gezien[{ a: 'advertentie', z: 'plek', k: 'campagne' }[d]] = Object.entries(rij).sort((x, y) => y[1].b - x[1].b).slice(0, 15).map(([id, o]) => ({ id, bezoek: o.b, tik: o.v, mail: o.m, aanmelding: pct(o.m, o.b) })); }
  return { doel: '$0,05 per adres (Henkjan 27 nov 2026)', n: p.n, volgendeLeer: (p.leer || 0) + 30, factoren, gezien, uit: (p.uit || []).slice(-10), log: (p.log || []).slice(0, 8) };
}

export function zegelPagina({ code = '', uitHref = '', look = '', gid = '', keus = {}, org = '' }) { // org: organische ingang zonder advertentieklik (5 dec 2026: 'gids' vanaf gids.kadoly.com)
  const K = Object.assign({ kop: 'a', knop: 'a', stappen: 'een', uitleg: 'lang', google: 'uit' }, keus); gid = K.google === 'aan' ? gid : ''; const twee = K.stappen === 'twee';
  const kop = ZFACTOREN.kop[K.kop] || ZFACTOREN.kop.a, knop = ZFACTOREN.knop[K.knop] || ZFACTOREN.knop.a, uitleg = ZFACTOREN.uitleg[K.uitleg] || ZFACTOREN.uitleg.lang;
  const kaart = [0, 1, 2, 3, 4].map(i => `<span class="z${i < 3 ? ' vol' : ''}" aria-hidden="true">${i < 3 ? 'K' : ''}</span>`).join('');
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Spaarzegels bij Kadoly: 3 cadeau | Kadoly</title>
<style>${look}
.wrap{max-width:30rem}.topbar .wrap{height:50px}main{padding:10px 0 4px}
.tag{display:inline-block;margin:12px 0 6px;background:#000;color:#fff;font-weight:700;font-size:.875rem;padding:5px 10px;border-radius:999px}
h1{font-size:1.875rem;line-height:1.1;margin:2px 0 10px;letter-spacing:-.02em}.uitleg{margin:0 0 14px;font-size:1.0625rem;color:#000}
.kaart{display:flex;justify-content:space-between;gap:8px;border:3px solid #000;border-radius:16px;padding:14px;margin:4px 0 6px;background:#fff}
.z{flex:1;aspect-ratio:1/1;max-width:56px;border-radius:50%;border:3px dashed #000;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.25rem;box-sizing:border-box}.z.vol{background:#000;color:#fff;border:0}
.kl{font-weight:800;margin:0 0 14px}
form{display:grid;gap:10px}input[type=email]{font:inherit;font-size:1.125rem;padding:15px 14px;border:2px solid #000;border-radius:12px;width:100%;box-sizing:border-box;color:#000;background:#fff}
button{font:inherit;font-size:1.25rem;font-weight:800;padding:17px;border:0;border-radius:12px;background:#000;color:#fff;cursor:pointer}[hidden]{display:none!important}#s{width:100%}
.klein{font-size:.875rem;color:#000;margin:8px 0 0}.fout{color:#b91c1c;font-weight:700;margin:4px 0 0;font-size:.9375rem}
.gb{margin:0 0 10px}#g{min-height:44px;display:flex;justify-content:center}.gb .klein{margin:6px 0 0;text-align:center}.of{text-align:center;font-weight:700;margin:10px 0 0}
.klaar{border:2px solid #000;border-radius:14px;padding:16px;margin-top:4px}.klaar h2{margin:0 0 6px;font-size:1.375rem}
.zie{display:block;text-align:center;margin:12px 0 0;padding:14px;border:2px solid #000;border-radius:12px;color:#000;font-weight:800;text-decoration:none}
details{margin:22px 0 0;font-size:.9375rem}summary{font-weight:700;cursor:pointer}footer{margin-top:26px;font-size:.8125rem}</style>
<script src="/cm.js" data-site="kadolyzegel" data-jr="kadoly" async></script></head><body>
<header class="topbar"><div class="wrap"><span class="mark">Kadoly</span></div></header>
<main class="wrap">
<span class="tag">Binnenkort bij Kadoly · spaarzegels</span>
<h1>${esc(kop)}</h1>
<div class="kaart" role="img" aria-label="Spaarkaart met 3 van de 5 zegels">${kaart}</div>
<p class="kl">3 van de 5 zegels</p>
<p class="uitleg">${esc(uitleg)}</p>
<div id="w">${gid ? `<div class="gb"><div id="g"></div><p class="klein">We zetten 3 zegels voor je vast en je krijgt de mail van Kadoly met sieraden en cadeautips. Afmelden met één klik.</p><p class="of">of met je e-mailadres</p></div>` : ''}${twee ? `<button type="button" id="s">${esc(knop)}</button>` : ''}<form id="f" novalidate${twee ? ' hidden' : ''}><input type="email" name="email" id="e" placeholder="jouw@email.nl" autocomplete="email" inputmode="email" required aria-label="Je e-mailadres"><input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true"><button type="submit" id="k">${esc(twee ? 'Zet mijn 3 zegels vast' : knop)}</button><p class="fout" id="x" hidden></p></form>
<p class="klein">${esc(ZEGEL_KLEIN)}</p></div>
<div id="ok" hidden><div class="klaar"><h2 id="okk">Je 3 zegels staan klaar</h2><p style="margin:0" id="okt">Je staat op de lijst. Zodra sparen bij Kadoly start, mailen we je en staan er meteen 3 van de 5 zegels op je kaart.</p></div>${uitHref ? `<a class="zie" href="${esc(uitHref)}">Bekijk de winkel</a>` : ''}<p style="margin:16px 0 0"><a href="/verlanglijst" style="color:#000;font-weight:700">Weet je wat je zelf graag wilt? Maak je verlanglijst en stuur hem naar je familie</a></p></div>
<details><summary>Zo werkt sparen</summary><p>Sparen bij Kadoly start binnenkort; wie zich nu aanmeldt krijgt bij de start meteen 3 zegels. Een kaart is vol bij 5 zegels. Met een volle kaart kies je een cadeau uit de spaarcadeaus van Kadoly, gratis. Vanaf de start geeft elke betaalde bestelling met hetzelfde e-mailadres 1 zegel; bij een retour vervalt die zegel weer. Zegels blijven 6 maanden geldig na je laatste zegel. Organisator: ${esc(WIN.organisator)}. Vragen: ${esc(WIN.contact)}.</p></details>
</main>
<footer><div class="wrap"><p>Kadoly by <a href="https://adsfair.xyz">AdsFair B.V.</a> · KvK 60126035 · Gouda · <a href="https://kadoly.com/shop/privacy">Privacy</a></p></div></footer>
<script>(function(){var C=${JSON.stringify(code)},O=${JSON.stringify(org)},G=${JSON.stringify(gid)},KN=${JSON.stringify(twee ? 'Zet mijn 3 zegels vast' : knop)},t0=Date.now(),mens=false,veld=false,klaar=false;function b(e){try{navigator.sendBeacon('/api/shop/b',new Blob([JSON.stringify({c:C,e:e})],{type:'text/plain'}))}catch(x){}}
['scroll','touchstart','pointerdown','keydown'].forEach(function(ev){addEventListener(ev,function(){if(!mens){mens=true;b('mens')}},{passive:true})});
var f=document.getElementById('f'),e=document.getElementById('e'),x=document.getElementById('x'),k=document.getElementById('k');
e.addEventListener('focus',function(){if(!veld){veld=true;b('zveld')}});var sk=document.getElementById('s');if(sk)sk.addEventListener('click',function(){sk.hidden=true;f.hidden=false;e.focus();if(!veld){veld=true;b('zveld')}});e.addEventListener('input',function(){x.hidden=true});
function klaarZien(google){klaar=true;document.getElementById('w').hidden=true;if(google){document.getElementById('okk').textContent='Je 3 zegels staan klaar';document.getElementById('okt').textContent='Je staat op de lijst. Zodra sparen bij Kadoly start, mailen we je en staan er meteen 3 van de 5 zegels op je kaart.'}document.getElementById('ok').hidden=false;try{window.mmUitkomst&&window.mmUitkomst('aanmelding')}catch(z){}}
function post(body,ok,mis){fetch('/api/shop/win',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok)ok(j);else mis(j)}).catch(function(){mis(null)})}
f.addEventListener('submit',function(ev){ev.preventDefault();var v=e.value.trim();if(!/^[^\\s@]+@[^\\s@]+\\.[a-z]{2,}$/i.test(v)){x.textContent='Vul een geldig e-mailadres in.';x.hidden=false;e.focus();return}
k.disabled=true;k.textContent='Even geduld...';post({c:C,o:O,soort:'zegel',email:v,website:f.website.value,ms:Date.now()-t0,bron:'pagina'},function(){klaarZien(false)},function(j){k.disabled=false;k.textContent=KN;x.textContent=j&&j.fout==='email'?'Vul een geldig e-mailadres in.':j?'Dat lukte niet. Probeer het zo nog eens.':'Geen verbinding. Probeer het nog eens.';x.hidden=false})});
var gd=document.getElementById('g');if(G&&gd){var gs=document.createElement('script');gs.src='https://accounts.google.com/gsi/client';gs.async=true;gs.onload=function(){try{google.accounts.id.initialize({client_id:G,callback:gc,auto_select:false,cancel_on_tap_outside:true,itp_support:true,use_fedcm_for_prompt:true,context:'signup'});google.accounts.id.renderButton(gd,{theme:'filled_black',size:'large',shape:'pill',text:'continue_with',logo_alignment:'left',locale:'nl',width:Math.min(360,gd.clientWidth||320)});b('zgtoon');google.accounts.id.prompt()}catch(z){b('zgfout')}};gs.onerror=function(){b('zgfout');var gb=gd.parentNode;if(gb)gb.hidden=true};document.head.appendChild(gs)}
function gc(r){if(!r||!r.credential||klaar)return;b('zgtik');var tx=document.querySelector('.gb .of');if(tx)tx.textContent='Even geduld...';post({c:C,o:O,soort:'zegel',cred:r.credential,website:f.website.value,ms:Math.max(1500,Date.now()-t0),bron:'google'},function(){klaarZien(true)},function(){if(tx)tx.textContent='Dat lukte niet. Vul hieronder je e-mailadres in.';b('zgfout')})}
})();</script>
</body></html>`;
}

// ---------- uitslagmail aan alle deelnemers (Henkjan 27 nov 2026: "Ja dat doen we en ik wil het eerst zien") ----------
// De winactiepagina belooft "Zondag hoor je of je gewonnen hebt". Na de trekking krijgt elke deelnemer van die week (behalve de winnaar, die apart
// gemaild wordt) één mail via de lijst van Kadoly (Resend, post.kadoly.com): uitslag, met één tik meedoen voor de volgende zondag (kd:win:mee:<t>),
// extra kans via de eigen link en de verlanglijst met winactie. Versturen alleen op Henkjans woord (UITSLAG_LIVE en kv kd:win:uitslag:aan).
export const UITSLAG_LIVE = false;
export function uitslagMail({ dag, volgende, meeUrl = '#', deelUrl = '#', vlUrl = '#', afUrl = '#', bedrijf = '' }) {
  const F = 'Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif', d = datumKort(dag), v = datumKort(volgende);
  const wa = 'https://wa.me/?text=' + encodeURIComponent('Elke zondag geeft Kadoly een cadeau weg, meedoen is gratis: ' + deelUrl);
  return {
    onderwerp: 'Uitslag winactie ' + d,
    titel: 'Uitslag winactie ' + d,
    voorkop: 'De winnaar is getrokken. Volgende zondag maak je weer kans, met één tik.',
    inhoud: `<h1 style="font-size:24px;line-height:1.25;margin:0 0 12px">De winnaar van ${esc(d)} is getrokken</h1>`
      + `<p style="margin:0 0 18px">Vanavond om 20.00 uur hebben we geloot uit alle deelnemers van deze week. De winnaar krijgt van ons een mail. Was jij het niet? Dan maak je ${esc(v)} weer kans.</p>`
      + `<p style="margin:0 0 8px"><a href="${esc(meeUrl)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:12px">Doe mee voor ${esc(v)}</a></p>`
      + `<p style="margin:0 0 22px">Eén tik is genoeg, je lot staat dan klaar.</p>`
      + `<p style="margin:0 0 8px;font-weight:700">Grotere kans</p><p style="margin:0 0 22px">Voor elke vriend die via jouw link meedoet, krijg je een extra kans, tot ${EXTRA_MAX} per week. <a href="${esc(wa)}" style="color:#0B0D12;font-weight:700">Stuur je link via WhatsApp</a></p>`
      + `<p style="margin:0 0 8px;font-weight:700">Nieuw: win een cadeau van je eigen verlanglijst</p><p style="margin:0 0 22px">Zet op je verlanglijst wat je wilt hebben en stuur hem naar je familie. Win je, dan krijg je een cadeau van je eigen lijst. <a href="${esc(vlUrl)}" style="color:#0B0D12;font-weight:700">Maak je verlanglijst</a></p>`
      + `<p style="margin:0">Groet, Henkjan van Kadoly</p><p style="margin:0 0 0;font-size:16px">Vragen? Antwoord op deze mail of app 06 55395630.</p>`,
    voet: `Je krijgt deze mail omdat je meedeed met de winactie van Kadoly en je adres bevestigde. <a href="${esc(afUrl)}" style="color:#0B0D12;font-weight:700">Afmelden</a> kan met één klik.${bedrijf ? '<br>' + bedrijf : ''}`,
  };
}
export function meePagina({ ok, dag, al = false }) {
  const t = ok ? 'Je doet mee voor ' + datumKort(dag) : 'Deze link werkt niet meer';
  const p = ok ? (al ? 'Je lot stond al klaar. Zondag na 20.00 uur loten we de winnaar; je hoort het per mail.' : 'Je lot staat klaar. Zondag na 20.00 uur loten we de winnaar; je hoort het per mail.') : 'Doe mee via de winactiepagina of maak je verlanglijst.';
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(t)} | Kadoly</title><style>body{margin:0;background:#fff;color:#0B0D12;font:16px/1.55 Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif}.w{max-width:480px;margin:0 auto;padding:40px 20px}h1{font-size:24px;line-height:1.25;margin:0 0 12px}a.k{display:block;text-align:center;background:#111827;color:#fff;text-decoration:none;font-weight:700;padding:14px 20px;border-radius:12px;margin:22px 0 0}</style></head><body><div class="w"><h1>${esc(t)}</h1><p>${esc(p)}</p><p><b>Nog meer kans:</b> win een cadeau van je eigen verlanglijst.</p><a class="k" href="/verlanglijst?win=1&amp;bron=mee">Maak je verlanglijst</a></div></body></html>`;
}
