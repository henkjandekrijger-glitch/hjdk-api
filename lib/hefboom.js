// HEFBOOMMOTOR (Henkjan 4 dec 2026: "bedenk mechanisme dat we niet 20 dingen aan zetten maar echt leren van onoos en echt max leverage ah produceren zijn",
// "denk beter na over de ketting vaak kan een ono of twee een weg openen door blokkade naar andere enorme volgende leverage te openen",
// "alle ONOS helemaal ingevuld ... duidelijk wat het gaat opleveren en dus kunnen we ranken en hoogste leverage gaan starten", koos "Top 5 over alles").
//
// Eén rij voor alle projecten. Per actie:
//   bijdrage  = voorspelde uitkomst gedeeld door wat er nog nodig is voor het projectdoel (zelfde eenheid), hooguit 1
//   kalibratie= hoe eerdere metingen op dezelfde route uitkwamen (gemeten / voorspeld, mediaan); nog nooit gemeten telt voor 0,7
//   inspanning= werkminuten plus Henkjans minuten maal 5 (zijn aandacht is de duurste inspanning)
//   eigen     = bijdrage x kalibratie per uur inspanning
//   ketting   = eigen + 0,7 x de hefboom van alles wat deze actie vrijmaakt (directVrij), tot 3 stappen diep: een blokkade die een grote route opent, staat bovenaan
//   stopt     = de route bleef de laatste 2 metingen onder de helft van de voorspelling: geen nieuwe start zonder Henkjans ja (OnO-regel 6)
// Er lopen hooguit MAX_TEGELIJK acties tegelijk over alle projecten; de volgende start pas als er plek is, altijd de hoogste ketting eerst.
//
// MAAKT DE VOLGENDE GROTER (Henkjan 4 dec 2026: "kunt een ONO zelfs zo maken dat deze altijd het doel heeft de volgende hefboom groter te laten zijn",
// "Ja doe diep onderzoek naar alle maniere om leverage te verhogen"). Elke actie zegt hoe hij de volgende actie op zijn route groter maakt:
//   opent     een blokkade weg (ketting, hierboven; Theory of Constraints: werk op de knelpunt telt, elders niet)
//   zeker     haalt onzekerheid weg waar veel waarde op wacht (waarde van informatie: groter naarmate de route minder gemeten is)
//   sneller   kortere terugkoppeling, bv. een vroeg signaal na 24 uur in plaats van een meting na weken (meer leerrondes per maand)
//   goedkoper volgende acties kosten minder werk of minder van Henkjan (herbruikbaar onderdeel, automatisering)
//   doorloop  het effect blijft terugkomen zonder nieuw werk (lus in plaats van trechter)
// Dat telt mee in de hefboom, en wordt achteraf gemeten: was de gemeten hefboom van de volgende actie op die route groter dan wat de route
// tot dan haalde? Zo leert de motor per soort hoe vaak zo'n belofte uitkomt (start op 50%).
// Kalibratie krimpt naar het gemiddelde van alle routes zolang een route weinig metingen heeft (empirisch Bayes: één toevalstreffer telt niet als bewijs).
import { metingTelt, teLaat, meting24Telt, teLaat24, verwacht24 } from './uitkomst.js';
// DE 24-UURSMETING (Henkjan 5 dec 2026: "Elke nieuwe actie levert binnen 24 uur een meting op ... Dan zijn de 10 metingen voor het bewijs er in ongeveer een week."):
// zolang de hoofdmeting er niet is, telt de gevalideerde meting na 24 uur tegen de 24-uursvoorspelling (q24). De gemeten hefboom per uur is dan q24 maal de
// voorspelde uitkomst, gedeeld door het gat en de uren: dezelfde schaal als de voorspelde hefboom, zodat de rangtoets al na een dag kan vergelijken.
// VAN OUTPUT NAAR UITKOMST (Henkjan 4 dec 2026, "Bouw nu"; lib/uitkomst.js): alleen een gevalideerde meting in de eenheid van het doel telt;
// een actie met contract zonder meting 24 uur na de meetdatum telt als mislukt; per maker hoe vaak zijn voorspellingen uitkomen;
// na 5 gevalideerde metingen op een route krijgt een route boven de mediaan voorrang (x1,25), 3 keer onder de helft = verliest;
// een route met minder dan 3 metingen verkent (1 van de 5 plekken, startVoorstellen).
export const VOLGENDE = { opent: 'Opent', zeker: 'Maakt zeker', sneller: 'Maakt sneller', goedkoper: 'Maakt goedkoper', doorloop: 'Blijft lopen' };
export const VOLGENDE_ZIN = { opent: 'opent de volgende', zeker: 'maakt de volgende zekerder', sneller: 'maakt de volgende sneller', goedkoper: 'maakt de volgende goedkoper', doorloop: 'blijft lopen zonder nieuw werk' };
export function volgendeVan(v) {
  if (!v || typeof v !== 'object' || !VOLGENDE[v.soort]) return null;
  const zin = String(v.zin || '').replace(/\s+/g, ' ').trim().slice(0, 200); if (zin.length < 10) return null;
  const n = (x, a, b) => Number.isFinite(Number(x)) ? Math.max(a, Math.min(b, Number(x))) : undefined;
  return { soort: v.soort, zin, ...(v.soort === 'goedkoper' && n(v.besparing, 0.05, 0.9) != null ? { besparing: n(v.besparing, 0.05, 0.9) } : {}), ...(v.soort === 'doorloop' && n(v.keer, 1, 6) != null ? { keer: Math.round(n(v.keer, 1, 6)) } : {}) };
}
export const MAX_TEGELIJK = 5;
export const RIJ = 'mm:hefboom:rij';
// RANGTOETS (Henkjan 5 dec 2026: "Heb je nu een methode om de grootste hefbomen bewezen te vinden ?", "Ja bouw"):
// bij elke actie bewaren we de voorspelde hefboom per uur van vlak voor de start; na de meting zetten we die naast de echte.
// Klopt de volgorde, dan leverde wat bovenaan stond per uur werk meer op dan de rest. Na 10 metingen is er een oordeel; klopt hij niet, dan zoeken 2 van de 5 plekken naar betere wegen.
export const SNAP = 'mm:hefboom:voorspeld', RANG_NODIG = 10, RANG_VENSTER = 40;
function rangen(l) { const o = l.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = new Array(l.length); for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; }
export function spearman(a, b) { const n = a.length; if (n < 3) return null; const ra = rangen(a), rb = rangen(b), m = (n + 1) / 2; let t = 0, x = 0, y = 0; for (let i = 0; i < n; i++) { t += (ra[i] - m) * (rb[i] - m); x += (ra[i] - m) ** 2; y += (rb[i] - m) ** 2; } return x && y ? t / Math.sqrt(x * y) : 0; }
export function rangtoets(paren = []) {
  const l = paren.filter(p => Number.isFinite(p.v) && Number.isFinite(p.e)).slice(-RANG_VENSTER), n = l.length;
  if (n < RANG_NODIG) return { oordeel: 'te weinig', n, nodig: RANG_NODIG };
  const rho = spearman(l.map(p => p.v), l.map(p => p.e)), s = l.slice().sort((a, b) => b.v - a.v), h = Math.ceil(n / 2), top = mediaan(s.slice(0, h).map(p => p.e)), rest = mediaan(s.slice(h).map(p => p.e));
  const klopt = rho >= 0.2 && top > rest;
  return { oordeel: klopt ? 'klopt' : 'klopt niet', n, nodig: RANG_NODIG, rho: Math.round(rho * 100) / 100, top, rest, keer: rest > 0 ? Math.round(top / rest * 10) / 10 : null };
}
export async function leesVoorspeld(kv) { try { const h = await kv.raw(['HGETALL', SNAP]), a = Array.isArray(h) ? h : Object.entries(h || {}).flat(), o = {}; for (let i = 0; i + 1 < a.length; i += 2) { try { const v = typeof a[i + 1] === 'string' ? JSON.parse(a[i + 1]) : a[i + 1]; if (v && Number.isFinite(v.h)) o[a[i]] = v; } catch { } } return o; } catch { return {}; } }
// alleen wat nog niet loopt en een voorspelling in de eenheid van het doel heeft: zo bevriest de waarde op het moment van starten
export async function bewaarVoorspeld(kv, H, oud = {}, nu = Date.now()) {
  const veld = []; for (const i of H?.rij || []) if (!i.lopend && i.bijdrage > 0 && Number.isFinite(i.eigenZelf) && !(i.gestart && oud[i.project + '|' + i.ref])) /* na de start bevroren: de 24-uursmeting mag de voorspelling niet meer verschuiven */ veld.push(i.project + '|' + i.ref, JSON.stringify({ h: i.eigenZelf, k: i.ketting, plek: i.plek, t: new Date(nu).toISOString() }));
  const weg = Object.entries(oud).filter(([, v]) => Date.parse(v.t || 0) < nu - 120 * 864e5).map(([k]) => k).slice(0, 200);
  try { if (veld.length) await kv.raw(['HSET', SNAP, ...veld]); if (weg.length) await kv.raw(['HDEL', SNAP, ...weg]); if (veld.length) await kv.raw(['EXPIRE', SNAP, String(180 * 86400)]); } catch { }
  return veld.length / 2;
}
const sleutel = t => String(t || '').toLowerCase().replace(/^[a-z0-9-]+\s*·\s*/, '').replace(/[^a-z0-9à-ɏ]+/g, ' ').trim().slice(0, 60);
const num = v => (v == null || v === '' || !Number.isFinite(Number(v))) ? null : Number(v);
const mediaan = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const route = (pid, x) => pid + '|' + (x.les?.k || x.soort || 'actie');
const ratio = x => { const v = num(x.verwachting?.waarde), e = num(x.evaluatie?.waarde); return v && v > 0 && e != null ? e / v : null; };
const makerVan = x => { const m = String(x.eigenaar || x.wie || '').trim(); return m && !/^bestaande/i.test(m) ? m.slice(0, 40) : ''; };
// gemeten tegen voorspeld, alleen als de meting door de validatiepoort komt; null = telt niet mee
const ratio24 = (x, doel) => { const v = verwacht24(x), m = num(x.meting24?.waarde); return v && m != null && meting24Telt(x, doel)?.telt ? m / v : null; };
const qVan = (r, x, nu) => { const q = ratio(x); if (q != null) return metingTelt(x, r.doel)?.telt ? q : null; const q24 = ratio24(x, r.doel); if (q24 != null) return q24; return teLaat(x, nu) || teLaat24(x, nu) ? 0 : null; };

export function lopendeActie(x) { return ['bezig'].includes(x.status) && !x.afgedaan && !['verwijder', 'opruimen', 'niet-doen', 'pauze'].includes(x.sturing?.wens); }
function kandidaat(x) { return ['voorstel', 'bezig', 'gepland', 'geblokkeerd'].includes(x.status) && !x.afgedaan && !x.pauze && !['verwijder', 'opruimen', 'niet-doen', 'pauze'].includes(x.sturing?.wens) && !(x.evaluatie && x.evaluatie.waarde != null); }

// stand: d.sturing.rijen (of executiveData.sturing.rijen). Geeft { rij:[...], perRef:{ref:{...}} }
export function hefboomRij(rijen = [], nu = Date.now(), voorspeld = {}) {
  // 1. leren: per route gemeten tegen voorspeld, in tijdsvolgorde
  const per = new Map();
  const perMaker = new Map(), geweigerd = {};
  for (const r of rijen) for (const x of r.output?.inzet || []) { const mt = metingTelt(x, r.doel); if (mt && !mt.telt) geweigerd[(x.project || r.id) + '|' + x.ref] = mt.reden; const q = qVan(r, x, nu); if (q == null) continue; const k = route(r.id, x); if (!per.has(k)) per.set(k, []); per.get(k).push({ q, t: Date.parse(x.evaluatie?.gezien || x.meting24?.t || x.geregistreerd || 0) || 0 }); const mk = makerVan(x); if (mk) { if (!perMaker.has(mk)) perMaker.set(mk, []); perMaker.get(mk).push(q); } }
  const kal = new Map(), alleQ = [...per.values()].flat().map(x => x.q), prior = alleQ.length >= 3 ? Math.max(0.1, Math.min(1.2, mediaan(alleQ))) : 0.7, K = 2;
  for (const [k, l] of per) { l.sort((a, b) => a.t - b.t); const laatste = l.slice(-2), drie = l.slice(-3), m = mediaan(l.map(x => x.q)); kal.set(k, { factor: Math.max(0.1, Math.min(1.5, (l.length * m + K * prior) / (l.length + K))), n: l.length, stopt: laatste.length === 2 && laatste.every(x => x.q < 0.5), verliest: drie.length === 3 && drie.every(x => x.q < 0.5) }); }
  // KALIBRATIE PER MAKER: hoe zijn voorspellingen uitkwamen tegen het gemiddelde, gekrompen zoals de route; telt vanaf 2 metingen
  const mkal = new Map(); for (const [m, l] of perMaker) mkal.set(m, { factor: Math.max(0.5, Math.min(1.5, ((l.length * mediaan(l) + K * prior) / (l.length + K)) / prior)), n: l.length, uit: l.filter(q => q >= 0.8).length });
  // gerealiseerde hefboom (gemeten deel van wat nodig was, per uur werk) per route, en hoe vaak 'maakt de volgende groter' uitkwam
  const gat = r => { const dw = num(r.doel?.waarde), g0 = num(r.tekort?.waarde ?? r.tekort); return g0 && g0 > 0 ? g0 : dw; };
  const urenVan = x => Math.max(0.25, ((num(x.werkMinuten) || 60) + 5 * (num(x.henkjanMinuten) ?? (x.jaNodig ? 10 : 0))) / 60);
  const echt = new Map(), gemeten = [];
  for (const r of rijen) { const g = gat(r); if (!g) continue; for (const x of r.output?.inzet || []) { const e0 = num(x.evaluatie?.waarde), mt = metingTelt(x, r.doel), q24 = e0 == null ? ratio24(x, r.doel) : null, w0 = num(x.verwachting?.waarde), e = e0 != null ? (mt?.telt ? e0 : null) : q24 != null ? (w0 > 0 ? q24 * w0 : null) : (teLaat(x, nu) || teLaat24(x, nu) ? 0 : null); if (e == null) continue; const t = Date.parse(x.evaluatie?.gezien || x.meting24?.t || x.geregistreerd || 0) || 0, h = { sleutel: (x.project || r.id) + '|' + x.ref, h: Math.max(0, e) / g / urenVan(x), t, v: x.volgende?.soort || '', titel: String(x.titel || x.wat || '').replace(/\s+/g, ' ').slice(0, 70), project: x.project || r.id }, k = route(r.id, x); if (!echt.has(k)) echt.set(k, []); echt.get(k).push(h); gemeten.push(h); } }
  // TERUGBLIK: na 5 gevalideerde metingen op een route telt de route mee; boven de mediaan van die routes = wint (voorrang), 3 keer onder de helft = verliest
  const routeH = [...echt].map(([k, l]) => ({ k, n: l.length, h: mediaan(l.map(x => x.h)), titel: l.at(-1)?.titel || '', project: l.at(-1)?.project || '' })), rijp = routeH.filter(x => x.n >= 5), mRijp = rijp.length ? mediaan(rijp.map(x => x.h)) : null;
  const wint = new Set(rijp.length >= 2 ? rijp.filter(x => x.h > mRijp).map(x => x.k) : []);
  const terugblik = { routes: routeH.length, rijp: rijp.length, winnaars: rijp.filter(x => wint.has(x.k)).sort((a, b) => b.h - a.h).slice(0, 3).map(x => ({ project: x.project, titel: x.titel, n: x.n, h: x.h })), verliezers: [...kal].filter(([, v]) => v.verliest).map(([k]) => { const r0 = routeH.find(x => x.k === k); return { project: r0?.project || k.split('|')[0], titel: r0?.titel || '' }; }).slice(0, 3), makers: Object.fromEntries([...mkal].map(([m, v]) => [m, { n: v.n, uit: v.uit }])) };
  const vk = {};
  for (const l of echt.values()) { l.sort((a, b) => a.t - b.t); l.forEach((a, n) => { if (!a.v || n + 1 >= l.length) return; const tot = mediaan(l.slice(0, n + 1).map(x => x.h)); (vk[a.v] ||= { n: 0, gehouden: 0 }).n++; if (l[n + 1].h > tot) vk[a.v].gehouden++; }); }
  const kalV = s => { const c = vk[s] || { n: 0, gehouden: 0 }; return (c.gehouden + 0.5 * K) / (c.n + K); };
  const week = 7 * 864e5, inWeek = (a, b) => gemeten.filter(x => x.t > nu - a && x.t <= nu - b).map(x => x.h);
  const dw = inWeek(week, 0), vw = inWeek(2 * week, week), groei = { deze: dw.length ? mediaan(dw) : null, vorige: vw.length ? mediaan(vw) : null, nDeze: dw.length, nVorige: vw.length };
  const rang = rangtoets(gemeten.filter(x => voorspeld[x.sleutel]).sort((a, b) => a.t - b.t).map(x => ({ v: voorspeld[x.sleutel].h, e: x.h }))), verkenPlekken = rang.oordeel === 'klopt niet' ? 2 : 1;
  // 2. eigen hefboom per actie
  const items = [];
  for (const r of rijen) {
    const doel = r.doel || {}, dw = num(doel.waarde), gat0 = num(r.tekort?.waarde ?? r.tekort), gat = gat0 && gat0 > 0 ? gat0 : dw;
    for (const x of r.output?.inzet || []) {
      if (!kandidaat(x)) continue;
      const v = x.verwachting || {}, w = num(v.waarde), zelfdeEenheid = !v.eenheid || !doel.eenheid || v.eenheid === doel.eenheid;
      const bijdrage = w != null && gat && zelfdeEenheid ? Math.max(0, Math.min(1, Math.abs(w) / gat)) : 0;
      const k = kal.get(route(r.id, x)) || { factor: prior, n: 0, stopt: false }, mk = mkal.get(makerVan(x)), mf = mk && mk.n >= 2 ? mk.factor : 1, wf = wint.has(route(r.id, x)) ? 1.25 : 1;
      const henkjanMin = num(x.henkjanMinuten) ?? (x.jaNodig ? 10 : 0), uren = Math.max(0.25, ((num(x.werkMinuten) || 60) + 5 * henkjanMin) / 60);
      const eigen = k.stopt ? 0 : bijdrage * k.factor * mf * wf / uren;
      items.push({ route: route(r.id, x), maker: makerVan(x), makerN: mk?.n || 0, makerUit: mk?.uit || 0, makerFactor: mf, verkent: (k.n || 0) < 3, wint: wf > 1, verliest: !!k.verliest, volgende: x.volgende?.soort ? x.volgende : null, ref: x.ref, project: x.project || r.id, titel: String(x.titel || x.wat || '').slice(0, 120), status: x.status, soort: x.soort || '', bijdrage, factor: k.factor, metingen: k.n, stopt: k.stopt, uren, eigen, vrij: (x.directVrij || []).map(sleutel).filter(Boolean), wachtTitels: (x.wachtOp || []).map(String), lopend: lopendeActie(x), gestart: !!(x.gestartOp || x.taakId || x.startTaak), sleutel: sleutel(x.titel || x.wat) });
    }
  }
  // 2b. maakt de volgende groter: de waarde voor de volgende acties op dezelfde route (zie boven), gekalibreerd op hoe vaak het eerder uitkwam
  const opRoute = new Map(); for (const i of items) { if (!opRoute.has(i.route)) opRoute.set(i.route, []); opRoute.get(i.route).push(i); }
  for (const i of items) {
    const v = i.volgende, anderen = (opRoute.get(i.route) || []).filter(j => j !== i && !j.stopt), S = anderen.length ? anderen.reduce((a, j) => a + j.eigen, 0) : i.eigen;
    let b = 0;
    if (v?.soort === 'zeker') b = 0.5 * S / (1 + (kal.get(i.route)?.n || 0));
    else if (v?.soort === 'goedkoper') { const sp = v.besparing ?? 0.3; b = S * (1 / (1 - sp) - 1); }
    else if (v?.soort === 'sneller') b = 0.2 * S;
    else if (v?.soort === 'doorloop') b = i.eigen * ((v.keer ?? 2) - 1);
    i.volgendeBonus = i.stopt ? 0 : b * (v?.soort ? kalV(v.soort) : 0);
    i.eigenZelf = i.eigen; i.eigen = i.eigen + i.volgendeBonus;
  }
  // 3. ketting: wat deze actie vrijmaakt telt mee (0,7 per stap, hooguit 3 stappen, geen rondjes)
  const opSleutel = new Map(items.map(i => [i.sleutel, i]));
  const ketting = (i, diep = 0, gezien = new Set()) => { if (diep > 3 || gezien.has(i.ref)) return 0; gezien.add(i.ref); let s = i.eigen; for (const v of i.vrij) { const j = opSleutel.get(v); if (j) s += 0.7 * ketting(j, diep + 1, gezien); } return s; };
  for (const i of items) { i.ketting = ketting(i); i.opent = i.vrij.map(v => opSleutel.get(v)).filter(Boolean).map(j => j.titel.slice(0, 70)).slice(0, 3); }
  // wat nog op een open blokkade wacht, kan niet eerder: het komt na zijn blokkade (die draagt zijn waarde al)
  for (const i of items) i.wachtOp = items.filter(j => j !== i && j.vrij.includes(i.sleutel)).map(j => j.titel.slice(0, 70)).concat(i.wachtTitels.map(t => opSleutel.get(sleutel(t))).filter(j => j && j !== i).map(j => j.titel.slice(0, 70))).filter((t, n, l) => l.indexOf(t) === n).slice(0, 3);
  items.sort((a, b) => (!!a.wachtOp.length - !!b.wachtOp.length) || b.ketting - a.ketting || b.bijdrage - a.bijdrage);
  items.forEach((i, n) => { i.plek = n + 1; });
  return { t: new Date(nu).toISOString(), max: MAX_TEGELIJK, groei, prior, terugblik, rangtoets: rang, verkenPlekken, geweigerd, volgendeUitkomst: Object.fromEntries(Object.keys(VOLGENDE).map(s => [s, { ...(vk[s] || { n: 0, gehouden: 0 }), kans: Math.round(kalV(s) * 100) / 100 }])), lopend: items.filter(i => i.lopend).length, rij: items, perRef: Object.fromEntries(items.map(i => [i.project + '|' + i.ref, i])) };
}

// leesbaar voor Henkjan: "+12% van het doel per uur · opent: X · gecorrigeerd ×0,7 na 3 metingen"
export function hefboomTekst(i) {
  if (!i) return '';
  if (i.stopt) return i.verliest ? 'Route bleef 3 keer onder de helft van de voorspelling: verliest, start alleen met jouw ja' : 'Route bleef 2 keer ruim onder de voorspelling: start alleen met jouw ja';
  const pct = i.ketting * 100, p = pct >= 10 ? Math.round(pct) + '%' : pct >= 1 ? (Math.round(pct * 10) / 10).toString().replace('.', ',') + '%' : 'minder dan 1%';
  if (i.wachtOp?.length) return 'Wacht op: ' + i.wachtOp.join(', ') + ' · daarna ' + p + ' van wat nog nodig is per uur werk';
  return 'Plek ' + i.plek + ' in de rij · ' + p + ' van wat nog nodig is per uur werk' + (i.opent?.length ? ' · opent: ' + i.opent.join(', ') : '') + (i.volgendeBonus > 0 ? ' · ' + VOLGENDE_ZIN[i.volgende.soort] : '') + (i.wint ? ' · route wint in de terugblik' : '') + (i.makerN >= 2 ? ' · maker kwam ' + i.makerUit + ' van ' + i.makerN + ' keer uit' : '') + (i.metingen ? ' · gecorrigeerd ×' + String(Math.round(i.factor * 10) / 10).replace('.', ',') + ' na ' + i.metingen + (i.metingen === 1 ? ' meting' : ' metingen') : ' · route nog niet gemeten, telt voor ' + Math.round((i.factor || 0.7) * 100) + '%');
}
