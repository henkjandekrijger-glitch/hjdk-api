// Kadoly-video's: welke producten vannacht een korte video krijgen (17 nov 2026, Henkjan: "moet hele NL dag niet om 1730 de hele dag
// natuurlijk . al via clickmind en lerend wat het doet" en "Zet dit door"). Hier alleen de keuze uit de shopcatalogus (marge, voorraad,
// levertijd); het renderen gebeurt in het aparte Vercel-project kadoly-video (map kadoly-video/), zodat de shop geen videosoftware draagt.
// Soorten: kleurkeuze (zelfde product in 2 of 3 kleuren), set (3 van hetzelfde merk), finds (3 uit dezelfde categorie, minstens 2 merken).
// Teksten alleen uit de data (titel, merk, kleurwoord uit de titel, categorie): geen prijs, geen levertijd, niets verzonnen.
// 3 dec 2026 (OnO b597ld, Henkjan: van 2 naar 6 video's per dag): vier vormen naast elkaar, elk met minstens VORM_MARGE (8) euro marge:
// sieraad (een sieraad van dichtbij met prijs), onder30 (3 cadeaus onder 30 euro), zoekvraag (een zoekvraag beantwoord met 3 producten binnen het budget uit de vraag)
// en trend (3 producten die nu trending zijn, kadoly/trend.json). Prijzen komen uit de catalogus (live prijs i.p), nooit verzonnen. Elke ochtend herverdeelt vormVerdeling
// de plekken op de Videomind-cijfers: winnende vorm +2, zwakste -1, elke vorm minstens 1, hooguit MAX_DAG per dag. Een uitschieter (boven UITSCHIETER weergaven) krijgt VARIANTEN varianten.
export const VIDEO_REGEL = { MIN_MARGE: 5, VORM_MARGE: 8, VORMEN: ['sieraad', 'onder30', 'zoekvraag', 'trend'], BASIS: { sieraad: 2, onder30: 2, zoekvraag: 1, trend: 1 }, MAX_DAG: 6, UITSCHIETER: 5000, VARIANTEN: 3, MIN_N: 2, MAX_LEVERTIJD: 8, MAX_PRIJS: 300, NIET_HERHALEN_DAGEN: 21, PER_NACHT: 6, SOORTEN: ['kleurkeuze', 'set', 'finds', 'verlanglijst'] }; // verlanglijst: 27 nov 2026 (Henkjan: "eerst altijd naar wat er op dat platform extreem goed loopt"; YouTube: video's met Wishlist plus Christmas/Santa in de titel ruim 90 mln weergaven sep-dec 2025, Google Holiday Shopping Trends Report 2026)

const num = x => Number(x) || 0;
let TREND = new Set(); // per plan gezet uit kadoly/trend.json
const KLEUREN = ['zand', 'sand', 'taupe', 'zwart', 'zwarte', 'wit', 'witte', 'rood', 'rode', 'goud', 'gouden', 'zilver', 'zilveren', 'blauw', 'blauwe', 'groen', 'groene', 'grijs', 'grijze', 'beige', 'roze', 'geel', 'gele', 'oranje', 'paars', 'paarse', 'bruin', 'bruine', 'lichtbruin', 'lichtbruine', 'donkerbruin', 'donkerbruine', 'creme', 'crème', 'ecru', 'naturel', 'mint', 'mintgroen', 'oker', 'camel', 'antraciet', 'cappuccino', 'terracotta', 'lila', 'koper', 'koperen', 'brons', 'bronzen', 'alabaster', 'jadegroen', 'donkergroen', 'donkergroene', 'lichtblauw', 'lichtblauwe', 'olijf', 'flamingo'];
const NETJES = { sand: 'zand', zwarte: 'zwart', witte: 'wit', rode: 'rood', gouden: 'goud', zilveren: 'zilver', blauwe: 'blauw', groene: 'groen', grijze: 'grijs', gele: 'geel', paarse: 'paars', bruine: 'bruin', lichtbruine: 'lichtbruin', donkerbruine: 'donkerbruin', creme: 'crème', koperen: 'koper', bronzen: 'brons', donkergroene: 'donkergroen', lichtblauwe: 'lichtblauw' };
const STOP = new Set(['voor', 'met', 'van', 'door', 'de', 'het', 'een', 'en', 'in', 'op', 'by', '&', '-', '–']);
// bijvoeglijke woorden die vooraan een titel staan: het eerste woord daarna is het product (tafelhaard, lamp, vaas), zo komen kleurvarianten bij elkaar
const BIJV = new Set(['rond', 'ronde', 'grote', 'groot', 'kleine', 'klein', 'elegante', 'elegant', 'stijlvolle', 'stijlvol', 'unieke', 'uniek', 'moderne', 'modern', 'handgemaakte', 'handgemaakt', 'zachte', 'zacht', 'warme', 'warm', 'luxe', 'mooie', 'decoratieve', 'decoratief', 'keramische', 'keramisch', 'glazen', 'houten', 'metalen', 'oplaadbare', 'oplaadbaar', 'draadloze', 'draadloos', 'nieuwe', 'natuurlijke', 'rustieke', 'rustiek', 'vintage', 'leuke', 'speelse', 'gezellige', 'feestelijke', 'trendy', 'chique', 'geweven', 'gevlochten', 'extra', 'mini', 'stevige', 'duurzame', 'duurzaam']);
const WOORD = { planten: 'je planten', decoratie: 'in huis', muur: 'je muur', textiel: 'op de bank', kaarsen: 'gezellige avonden', verlichting: 'meer sfeer', opbergen: 'een opgeruimd huis', servies: 'een mooie tafel', glazen: 'de borrel', 'koffie-thee': 'koffieliefhebbers', tafel: 'een mooie tafel', koken: 'in de keuken', baby: 'de babykamer', kinderkamer: 'de kinderkamer', speelgoed: 'kleine kinderen', sieraden: 'jezelf', tassen: 'onderweg', haar: 'je haar', bad: 'een avond in bad', tuin: 'de tuin', geuren: 'een geurig huis', giftsets: 'een cadeau', opladen: 'je bureau', audio: 'muziekliefhebbers' };
const WOORD_CAT = { wonen: 'in huis', keuken: 'in de keuken', kids: 'de kinderen', mode: 'jezelf', beauty: 'jezelf', cadeaus: 'een cadeau', tech: 'je bureau', hobby: 'creatieve mensen', sport: 'buiten', dieren: 'je huisdier', overig: 'in huis' };
const TAGS_CAT = { wonen: ['#wooninspiratie', '#interieur', '#homedecor'], keuken: ['#tafelstyling', '#keuken', '#homedecor'], kids: ['#kinderkamer', '#babykamer', '#kids'], mode: ['#musthave', '#fashion', '#ootd'], beauty: ['#selfcare', '#beauty', '#cadeautip'], cadeaus: ['#cadeautip', '#cadeau', '#kerstcadeau'], tech: ['#bureau', '#interieur', '#gadgets'] };
const TAGS_SUB = { planten: '#plantenliefde', kaarsen: '#kaarsen', verlichting: '#verlichting', textiel: '#cozy', servies: '#servies', muur: '#wanddecoratie', opbergen: '#opbergen' };

const woorden = t => String(t || '').toLowerCase().replace(/[^a-z0-9à-ÿ&\- ]/gi, ' ').split(/\s+/).filter(Boolean);
const kleurVan = t => { for (const w of woorden(t)) if (KLEUREN.includes(w)) return NETJES[w] || w; return null; };
const merkNet = b => { const s = String(b || '').trim(); return s && s === s.toLowerCase() ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
const isKerst = items => items.every(i => /kerst/i.test(i.t));
function tags(items) {
  const c = items[0].c || 'overig', s = items[0].s || '';
  const t = ['#kadoly']; if (isKerst(items)) t.push('#kerstdecoratie'); if (TAGS_SUB[s]) t.push(TAGS_SUB[s]);
  for (const x of (TAGS_CAT[c] || ['#wooninspiratie', '#homedecor', '#cadeautip'])) if (!t.includes(x)) t.push(x);
  return [...new Set(t)].slice(0, 5);
}
function lijstTekst(items, extra) { return items.map((i, k) => (k + 1) + '. ' + String(i.t).trim() + (extra && extra[k] ? ' (' + extra[k] + ')' : '')).join('\n'); }
const foto = id => 'https://keuzehulp.best/api/shop?op=img&t=ig&p=' + id;

// kandidaten: op voorraad, met foto, marge, levertijd en prijs binnen de regel, niet recent al in een video
function pool(items, gebruikt, dag, trend, minMarge = VIDEO_REGEL.MIN_MARGE) {
  const grens = new Date(Date.parse(dag + 'T00:00:00Z') - VIDEO_REGEL.NIET_HERHALEN_DAGEN * 864e5).toISOString().slice(0, 10);
  return items.filter(i => i && i.id && i.img && i.vr !== false && !i.gp && num(i.mg) >= minMarge && (i.lt == null || num(i.lt) <= VIDEO_REGEL.MAX_LEVERTIJD)
    && (num(i.p) + (i.fs ? 0 : num(i.vk))) <= VIDEO_REGEL.MAX_PRIJS && !(gebruikt[i.id] && gebruikt[i.id] >= grens)).sort((a, b) => (trend.has(b.id) ? 100 : 0) + (b.ml ? 15 : 0) + num(b.mg) - (trend.has(a.id) ? 100 : 0) - (a.ml ? 15 : 0) - num(a.mg)); // trend (kadoly/trend.json) gaat voor
}

function groepKleur(p) {
  const g = new Map();
  for (const i of p) { const k = kleurVan(i.t); if (!k) continue; const merk = woorden(i.b); const sleutel = (i.b || '') + '|' + (i.c || '') + '|' + (woorden(i.t).find(w => w.length >= 4 && !KLEUREN.includes(w) && !STOP.has(w) && !BIJV.has(w) && !merk.includes(w) && !/\d/.test(w)) || '');
    if (!g.has(sleutel)) g.set(sleutel, new Map()); const m = g.get(sleutel); if (!m.has(k)) m.set(k, i); }
  return [...g.values()].filter(m => m.size >= 2).map(m => [...m.entries()].slice(0, 3)).map(e => ({ items: e.map(x => x[1]), kleuren: e.map(x => x[0]), score: e.reduce((s, x) => s + num(x[1].mg) + (TREND.has(x[1].id) ? 100 : 0), 0) })).sort((a, b) => b.score - a.score);
}
function groepSet(p) {
  const g = new Map(); for (const i of p) { if (!i.b) continue; const k = i.b + '|' + (i.c || ''); (g.get(k) || g.set(k, []).get(k)).push(i); }
  return [...g.values()].filter(a => a.length >= 3).map(a => ({ items: a.slice(0, 3), score: a.slice(0, 3).reduce((s, x) => s + num(x.mg) + (TREND.has(x.id) ? 100 : 0), 0) })).sort((a, b) => b.score - a.score);
}
function groepFinds(p) {
  const g = new Map(); for (const i of p) { const k = (i.c || 'overig') + '>' + (i.s || ''); (g.get(k) || g.set(k, []).get(k)).push(i); }
  const uit = []; for (const a of g.values()) { const gekozen = []; const merken = new Set(); for (const i of a) { if (gekozen.length >= 3) break; if (gekozen.length === 2 && merken.size < 2 && merken.has(i.b || '')) continue; gekozen.push(i); merken.add(i.b || ''); } if (gekozen.length === 3 && merken.size >= 2) uit.push({ items: gekozen, score: gekozen.reduce((s, x) => s + num(x.mg) + (TREND.has(x.id) ? 100 : 0), 0) }); }
  return uit.sort((a, b) => b.score - a.score);
}

function spec(soort, grp, id) {
  const it = grp.items, n = it.length, pids = it.map(i => i.id), tg = tags(it).join(' ');
  if (soort === 'kleurkeuze') {
    const k = grp.kleuren, regels = k.map((x, j) => j === 0 ? 'Welke kleur kies jij? 1. ' + x : j === n - 1 ? (j + 1) + '. ' + x + '. Zet je nummer in de reacties' : (j + 1) + '. ' + x);
    const zoek = merkNet(it[0].b) || 'Kadoly';
    return { id, soort, pids, regels, fotos: pids.map(foto),
      tekst: 'Welke kleur kies jij?\n' + lijstTekst(it, k) + '\nZet je nummer in de reacties.\n\nLink in bio, zoek op ' + zoek + '.\n\n' + tg,
      tiktok_tekst: 'Welke kleur kies jij: ' + k.join(', ').replace(/, ([^,]*)$/, ' of $1') + '? Link in bio. ' + tg };
  }
  if (soort === 'set') {
    const merk = merkNet(it[0].b);
    return { id, soort, pids, regels: ['3 favorieten van ' + merk + '. Nummer 1', 'Nummer 2', 'Nummer 3. Welke kies jij?'], fotos: pids.map(foto),
      tekst: '3 favorieten van ' + merk + ':\n' + lijstTekst(it) + '\nWelke kies jij?\n\nLink in bio, zoek op ' + merk + '.\n\n' + tg,
      tiktok_tekst: '3 favorieten van ' + merk + '. Welke kies jij? Link in bio. ' + tg };
  }
  if (soort === 'verlanglijst') { const nu = new Date(), feest = nu.getUTCMonth() === 10 || (nu.getUTCMonth() === 11 && nu.getUTCDate() < 6) ? 'Sinterklaas' : 'Kerst';
    return { id, soort, pids, regels: ['Op mijn verlanglijst voor ' + feest + '. Nummer 1', 'Nummer 2', 'Nummer 3. Wat staat op die van jou?'], fotos: pids.map(foto),
      tekst: 'Mijn verlanglijst voor ' + feest + ':\n' + lijstTekst(it) + '\nWat staat op die van jou?\n\nLink in bio, zoek op ' + (merkNet(it[0].b) || 'Kadoly') + '.\n\n' + tg + ' #verlanglijst',
      tiktok_tekst: 'Mijn verlanglijst voor ' + feest + '. Wat staat op die van jou? Link in bio. ' + tg + ' #verlanglijst' }; }
  const w = isKerst(it) ? 'de kerst' : (WOORD[it[0].s] || WOORD_CAT[it[0].c] || 'in huis');
  return { id, soort: 'finds', pids, regels: ['3 finds voor ' + w + '. Nummer 1', 'Nummer 2', 'Nummer 3. Welke kies jij?'], fotos: pids.map(foto),
    tekst: '3 finds voor ' + w + ':\n' + lijstTekst(it) + '\nWelke kies jij?\n\nLink in bio, zoek op ' + (merkNet(it[0].b) || 'Kadoly') + '.\n\n' + tg,
    tiktok_tekst: '3 finds voor ' + w + '. Welke kies jij? Link in bio. ' + tg };
}

// volgorde van de soorten: zolang er per soort minder dan 3 gemeten video's zijn om de beurt (per dag doorgeschoven),
// daarna twee van de beste en één van de tweede (lerend: maat per soort uit kadoly/reels.json > lerend > soorten, gezet door de dagtaak social)
export function soortVolgorde(lerend, n, dag) {
  const S = VIDEO_REGEL.SOORTEN, m = (lerend && lerend.soorten) || {};
  const gemeten = S.filter(s => m[s] && num(m[s].n) >= 3);
  if (gemeten.length >= 2) { const r = gemeten.sort((a, b) => num(m[b].maat) - num(m[a].maat)); const uit = []; while (uit.length < n) uit.push(uit.length % 3 === 2 ? (r[1] || r[0]) : r[0]); return uit; }
  const d = Math.floor(Date.parse(dag + 'T00:00:00Z') / 864e5); return Array.from({ length: n }, (_, k) => S[(d + k) % S.length]);
}

export function videoPlan(items, gebruikt, lerend, n, dag, trendPids) {
  const trend = new Set(trendPids || []); TREND = trend; const p = pool(items || [], gebruikt || {}, dag, trend), bezet = new Set(), plan = [];
  const groepen = { kleurkeuze: groepKleur(p), set: groepSet(p), finds: groepFinds(p) }; groepen.verlanglijst = groepen.finds;
  const vrij = g => g.items.every(i => !bezet.has(i.id)) && g.items.every(i => !bezet.has('m:' + (i.b || '')) || !i.b);
  for (const soort of soortVolgorde(lerend, n, dag)) {
    let g = groepen[soort].find(vrij), s = soort;
    if (!g) for (const alt of VIDEO_REGEL.SOORTEN) { g = groepen[alt].find(vrij); if (g) { s = alt; break; } }
    if (!g) break;
    for (const i of g.items) { bezet.add(i.id); if (i.b) bezet.add('m:' + i.b); }
    plan.push(spec(s, g, 'n' + dag.replace(/-/g, '').slice(2) + String.fromCharCode(97 + plan.length)));
  }
  return plan;
}

// ---------- 3 dec 2026: vier vormen, herverdeling op Videomind, varianten van een uitschieter ----------
const eur = x => '€ ' + (Math.round(num(x) * 100) / 100).toFixed(2).replace('.', ',').replace(',00', '');
const kortTitel = (t, n = 40) => { const s = String(t || '').trim(); if (s.length <= n) return s; const k = s.slice(0, n); return k.slice(0, Math.max(k.lastIndexOf(' '), 12)).trim(); };
const isSieraad = i => i.s === 'sieraden' || (i.c === 'mode' && /ketting|armband|oorbel|oorring|oorknop|sieraad|hanger|\bring\b/i.test(i.t));
const vormPool = (items, gebruikt, dag, trend) => pool(items, gebruikt, dag, trend, VIDEO_REGEL.VORM_MARGE).filter(i => num(i.p) > 0);
function drie(p, bezet, max) { // 3 producten binnen budget, verschillende merken waar het kan (pool is al op marge gesorteerd)
  const ok = i => !bezet.has(i.id) && (max == null || num(i.p) <= max), g = [], m = new Set();
  for (const i of p.filter(ok)) { if (g.length >= 3) break; if (i.b && m.has(i.b) && p.some(x => ok(x) && !g.includes(x) && x.b && !m.has(x.b))) continue; g.push(i); if (i.b) m.add(i.b); }
  return g.length === 3 ? g : null;
}
const prijzenTekst = it => it.map((i, k) => (k + 1) + '. ' + String(i.t).trim() + ' (' + eur(i.p) + ')').join('\n');
function vormSpec(vorm, it, id, extra) {
  const pids = it.map(i => i.id), tg = tags(it).join(' '), zoek = merkNet(it[0].b) || 'Kadoly', basis = { id, soort: vorm, haak: vorm, pids, fotos: pids.map(foto), prijzen: it.map(i => num(i.p)) };
  if (vorm === 'sieraad') { const i = it[0]; return Object.assign(basis, { fotos: [foto(i.id), foto(i.id)], regels: [kortTitel(i.t), eur(i.p), 'Link in bio'],
    tekst: kortTitel(i.t, 80) + ' van dichtbij: ' + eur(i.p) + '.\n\nLink in bio, zoek op ' + zoek + '. Prijs op het moment van plaatsen.\n\n' + tg + ' #sieraden',
    tiktok_tekst: kortTitel(i.t, 60) + ' van dichtbij, ' + eur(i.p) + '. Link in bio. ' + tg + ' #sieraden' }, extra); }
  if (vorm === 'onder30') return Object.assign(basis, { regels: ['3 cadeaus onder € 30. Nr 1: ' + eur(it[0].p), 'Nr 2: ' + eur(it[1].p), 'Nr 3: ' + eur(it[2].p) + '. Welke kies jij?'],
    tekst: '3 cadeaus onder € 30:\n' + prijzenTekst(it) + '\nWelke kies jij?\n\nLink in bio, zoek op ' + zoek + '. Prijzen op het moment van plaatsen.\n\n' + tg + ' #cadeautip',
    tiktok_tekst: '3 cadeaus onder 30 euro. Welke kies jij? Link in bio. ' + tg + ' #cadeautip' }, extra);
  if (vorm === 'zoekvraag') { const v = extra.vraag, V = v.charAt(0).toUpperCase() + v.slice(1) + '?'; return Object.assign(basis, { onderwerp: v, regels: [V, '1. ' + kortTitel(it[0].t, 30) + ' ' + eur(it[0].p), '2. ' + kortTitel(it[1].t, 30) + ' ' + eur(it[1].p), '3. ' + kortTitel(it[2].t, 30) + ' ' + eur(it[2].p)],
    tekst: V + '\n' + prijzenTekst(it) + '\n\nLink in bio, zoek op ' + zoek + '. Prijzen op het moment van plaatsen.\n\n' + tg + ' #cadeautip',
    tiktok_tekst: V + ' 3 ideeën. Link in bio. ' + tg + ' #cadeautip' }, extra); }
  return Object.assign(basis, { trend: true, regels: ['Dit loopt nu bij Kadoly. Nr 1: ' + eur(it[0].p), 'Nr 2: ' + eur(it[1].p), 'Nr 3: ' + eur(it[2].p) + '. Welke kies jij?'],
    tekst: 'Dit loopt nu:\n' + prijzenTekst(it) + '\nWelke kies jij?\n\nLink in bio, zoek op ' + zoek + '. Prijzen op het moment van plaatsen.\n\n' + tg,
    tiktok_tekst: 'Dit loopt nu. Welke kies jij? Link in bio. ' + tg }, extra);
}
const budget = v => { const m = /onder\s+(\d+)/i.exec(v || ''); return m ? Number(m[1]) : 30; };

// Herverdeling per vorm uit Videomind-rijen (stand().videos, haak = vorm): maat = mediaan weergaven van geplaatste video's van minstens 24 uur.
// Winnaar +2, zwakste -1, elke vorm minstens 1, totaal hooguit MAX_DAG (het overschot gaat van de andere vormen, dan van de winnaar af). Minder dan MIN_N per vorm bij minder dan 2 vormen: niets verschuiven.
export function vormVerdeling(rijen, vorige, nu = Date.now()) {
  const R = VIDEO_REGEL, basis = Object.assign({}, R.BASIS, vorige || {}), per = {};
  for (const r of rijen || []) { if (!R.VORMEN.includes(r.haak) || !r.geplaatst || !r.at || nu - Date.parse(r.at) < 864e5) continue; (per[r.haak] = per[r.haak] || []).push(r); }
  const med = l => { const s = l.map(x => num(x.weergaven)).sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  const maat = {}; for (const [v, l] of Object.entries(per)) if (l.length >= R.MIN_N) maat[v] = { n: l.length, mediaan: med(l), bezoekenPer1000: Math.round(10000 * l.reduce((t, x) => t + num(x.bezoeken), 0) / Math.max(1, l.reduce((t, x) => t + num(x.weergaven), 0))) / 10 };
  const v = Object.keys(maat).sort((a, b) => maat[b].mediaan - maat[a].mediaan || maat[b].bezoekenPer1000 - maat[a].bezoekenPer1000);
  if (v.length < 2 || maat[v[0]].mediaan === maat[v[v.length - 1]].mediaan) return { verdeling: basis, winnaar: null, zwakste: null, maat, reden: 'te weinig vergelijkbare video’s (minstens ' + R.MIN_N + ' per vorm, 24 uur oud, 2 vormen of meer): niets verschoven' };
  const w = v[0], z = v[v.length - 1], d = Object.assign({}, basis); d[w] += 2; d[z] = Math.max(1, d[z] - 1);
  const som = () => R.VORMEN.reduce((t, k) => t + d[k], 0);
  while (som() > R.MAX_DAG) { const k = R.VORMEN.filter(x => x !== w && d[x] > 1).sort((a, b) => d[b] - d[a])[0] || w; if (d[k] <= 1) break; d[k]--; }
  return { verdeling: d, winnaar: w, zwakste: z, maat, reden: w + ' wint (mediaan ' + maat[w].mediaan + ' weergaven), ' + z + ' is het zwakst (' + maat[z].mediaan + ')' };
}
// Uitschieters: geplaatste video's van de laatste 3 dagen boven UITSCHIETER weergaven, nog zonder varianten (gedaan = lijst video-id's).
export function uitschieters(rijen, gedaan, nu = Date.now()) {
  const g = new Set(gedaan || []); return (rijen || []).filter(r => r.geplaatst && r.at && nu - Date.parse(r.at) < 3 * 864e5 && num(r.weergaven) > VIDEO_REGEL.UITSCHIETER && !g.has(r.id) && VIDEO_REGEL.VORMEN.includes(r.haak)).sort((a, b) => num(b.weergaven) - num(a.weergaven));
}

// Plan van de dag: o = { dag, verdeling, winnaar, vragen (kadoly/zoektermen.json), trendPids, uitschieters }. Varianten van een uitschieter komen erbovenop (los van MAX_DAG).
export function vormPlan(items, gebruikt, o) {
  o = o || {}; const dag = o.dag, trend = new Set(o.trendPids || []); TREND = trend; const R = VIDEO_REGEL;
  const p = vormPool(items || [], gebruikt || {}, dag, trend), bezet = new Set(), plan = [], vragen = o.vragen && o.vragen.length ? o.vragen : ['cadeau onder 30 euro'];
  const d0 = Math.floor(Date.parse(dag + 'T00:00:00Z') / 864e5); let nr = 0, vi = 0;
  const maak = (vorm, extra) => {
    let it = null; const vrij = x => !bezet.has(x.id);
    if (vorm === 'sieraad') { const i = p.filter(isSieraad).find(vrij); if (i) it = [i]; }
    else if (vorm === 'onder30') it = drie(p, bezet, 30);
    else if (vorm === 'zoekvraag') { extra = extra || { vraag: vragen[(d0 + vi++) % vragen.length] }; it = drie(p, bezet, budget(extra.vraag)); }
    else if (vorm === 'trend') it = drie(p.filter(x => trend.has(x.id)), bezet, null);
    if (!it) return null; for (const i of it) bezet.add(i.id);
    return vormSpec(vorm, it, 'n' + dag.replace(/-/g, '').slice(2) + String.fromCharCode(97 + nr++), extra || {});
  };
  const verd = Object.assign({}, R.BASIS, o.verdeling || {}); let rest = 0;
  for (const vorm of ['trend', 'sieraad', 'zoekvraag', 'onder30']) for (let k = 0; k < verd[vorm]; k++) { const s = maak(vorm); if (s) plan.push(s); else rest++; }
  // een vorm die niet kan (geen trend, te weinig sieraden) geeft zijn plek aan de winnende vorm, daarna aan de andere
  for (const vorm of [o.winnaar, ...R.VORMEN].filter(Boolean)) while (rest > 0 && plan.length < R.MAX_DAG) { const s = maak(vorm); if (!s) break; plan.push(s); rest--; }
  for (const u of (o.uitschieters || []).slice(0, 1)) for (let k = 0; k < R.VARIANTEN; k++) { const s = maak(u.haak, u.haak === 'zoekvraag' ? { vraag: u.onderwerp || vragen[0] } : null); if (s) { s.variantVan = u.id; plan.push(s); } }
  return plan;
}
