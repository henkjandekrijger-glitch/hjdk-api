// Gidsen uit Demand Radar (1 dec 2026, Henkjan: "gidsen ook veel sneller wil ik opbrengst. Maak 30 gidsen ism demandradar . En voorspelling dus
// ook veel hoger ."). Per onderwerp een zoekterm met vraag uit Demand Radar (api/zoekvraag, thema's kadoly-cadeau, kadoly-wonen, kadoly-hobby, NL,
// opgehaald 26 nov 2026, geen extra kosten) en een filter op de Kadoly-catalogus. De keuzes worden bij elk laden van de catalogus (5 minuten)
// opnieuw gekozen: leverbaar, met foto, binnen het prijsbereik, op tijd in huis, zonder bijna gelijke producten, gerangschikt op wat
// bezoekers bekijken en bewaren, beoordelingen en marge. Elke zin op de pagina komt uit de catalogus (naam, merk, prijs met verzending,
// levertijd, beoordeling); niets verzonnen. Minder dan 4 producten = geen pagina (fn/gids.js LEVEND geeft dan 410).
// Gedeelde helpers komen uit fn/gids.js: thuis(i) = prijs met verzending, leverDatum(lt), nlDatum(d), mag(i) = aanbevelingToegestaan.

export const RADAR_DAG = '2026-12-01';

// v = zoekvolume NL per maand (laatste maand in Demand Radar), t = de zoekterm zoals mensen hem typen
export const RADAR = [
  { slug: 'rieten-hanglamp', t: 'rieten hanglamp', v: 6600, wie: 'voor een warme, natuurlijke sfeer', re: '(riet|rotan|bamboe|raffia|jute|zeegras).*(hanglamp|lampenkap)|(hanglamp|lampenkap).*(riet|rotan|bamboe|raffia|jute|zeegras)', min: 30, max: 160 },
  { slug: 'glazen-hanglamp', t: 'glazen hanglamp', v: 6600, wie: 'voor helder licht boven tafel of aanrecht', re: '(glas|glazen).*(hanglamp|lamp)|(hanglamp).*(glas|glazen)', uit: 'tafellamp|vloerlamp', min: 30, max: 250 },
  { slug: 'wandkleed', t: 'wandkleed', v: 9900, wie: 'voor een zachte muur', re: 'wandkleed|wandtapijt|macram|tapestry|wandhanger', min: 15, max: 150 },
  { slug: 'tafellamp', t: 'tafellamp', v: 33100, wie: 'naast de bank of op het dressoir', re: 'tafellamp|bureaulamp|tafel ?lampje|nachtlamp', min: 15, max: 200 },
  { slug: 'wasmand', t: 'wasmand', v: 33100, wie: 'in de badkamer of slaapkamer', re: 'wasmand|wasgoedmand|wasbox', min: 10, max: 150 },
  { slug: 'sierkussen', t: 'sierkussen', v: 18100, wie: 'op de bank of het bed', re: 'sierkussen|kussenhoes|\\bkussen\\b', uit: 'hond|kat|zitkussen|stoelkussen|vloerkussen|nanotech|hoofdkussen', min: 10, max: 90 },
  { slug: 'wanddecoratie', t: 'wanddecoratie', v: 18100, wie: 'aan een lege muur', re: 'wanddecoratie|wandbord|wandpaneel|wandspiegel|wanddeco|muurdecoratie|wandobject|wandplank', min: 15, max: 200 },
  { slug: 'geurstokjes', t: 'geurstokjes', v: 18100, wie: 'voor een vaste geur in huis', re: 'geurstok|huisparfum|reed diffuser|geurverspreider', uit: 'f[oö]hn|haar', min: 8, max: 80 },
  { slug: 'kandelaar', t: 'kandelaar', v: 18100, wie: 'op tafel of de vensterbank', re: 'kandelaar|kaarshouder|kaarsenhouder|theelichthouder|waxinelichthouder', min: 8, max: 120 },
  { slug: 'geurkaars', t: 'geurkaars', v: 14800, wie: 'voor een avond op de bank', re: 'geurkaars|geur kaars|kaars met geur|soja ?kaars|kaars.*(geur|vanille|lavendel|kaneel|berglucht|scent)|(vanille|lavendel|kaneel|berglucht).*kaars|theelicht.*geur|geurtheelicht', uit: 'houder|dip ?dye', min: 8, max: 70 },
  { slug: 'kunstplant', t: 'kunstplant', v: 14800, wie: 'voor een plek zonder licht of water', re: 'kunstplant|nepplant|kunst ?plant|kunstboom|kunstmatige plant', uit: 'kerst', min: 10, max: 200 },
  { slug: 'kunstbloemen', t: 'kunstbloemen', v: 9900, wie: 'voor een boeket dat blijft staan', re: 'kunstbloem|zijden bloem|droogbloem|gedroogde bloem|bloemen ?boeket|pampas', uit: 'vaas|vaasje', min: 8, max: 90 },
  { slug: 'plaid', t: 'plaid', v: 14800, wie: 'voor koude avonden op de bank', re: 'plaid|deken|sprei|throw', uit: 'paard|hond|elektrisch|baby', min: 15, max: 150 },
  { slug: 'plantenstandaard', t: 'plantenstandaard', v: 6600, wie: 'om planten op hoogte te zetten', re: 'plantenstandaard|plantentafel|plantenrek|bloemenstandaard|plantenstand|plantenkruk', min: 10, max: 150 },
  { slug: 'grote-vaas', t: 'grote vaas', v: 6600, wie: 'voor takken, pampas of een lege hoek', re: 'vloervaas|vaas.*\\b([4-9]\\d|1\\d\\d) ?cm|\\b([4-9]\\d|1\\d\\d) ?cm.*vaas|vaas.*\\bxl\\b', min: 15, max: 200 },
  { slug: 'kerstversiering', t: 'kerstversiering', v: 27100, wie: 'voor de boom, het raam of de tafel', re: 'kersthanger|kerstfiguur|kerstster|kerstengel|kerstboompje|kerstornament|(kerst|christmas).*(hanger|ornament|decoratie|slinger|figuur|boompje|ster|engel|rendier)', uit: 'armband|ketting|oorbel|sokken|diffuser|geurstok|bal(len)?\\b', min: 8, max: 120 },
  { slug: 'oorbellen', t: 'oorbellen', v: 40500, wie: 'voor elke dag of een feest', re: 'oorbel|oorknop|creool|hoops|ear ?cuff|oorhanger', min: 10, max: 90 },
  { slug: 'ketting-dames', t: 'ketting', v: 27100, wie: 'om te dragen of te geven', re: 'ketting|collier', uit: 'heren|hond|sleutel|mok|kerst|baby\\b(?! rope)', min: 10, max: 120 },
  { slug: 'sieraden-cadeau', t: 'sieraad', v: 49500, wie: 'als cadeau dat ze elke dag draagt', divers: 1, re: 'armband|ketting|oorbel|\\bring\\b|sieraad|broche|enkelband', uit: 'heren|hond|sleutel', min: 15, max: 60 },
  { slug: 'armband', t: 'armband', v: 14800, wie: 'voor elke dag of om te stapelen', re: 'armband|bangle|enkelband', uit: 'kaart|heren|mannen', min: 15, max: 120 },
  { slug: 'gouden-armband-dames', t: 'gouden armband dames', v: 9900, wie: 'goudkleurig of verguld, voor elke dag', re: '(armband|bangle).*(goud|verguld)|(goud|verguld).*(armband|bangle)', uit: 'kaart|heren|mannen|kraal|kralen|parel|miyuki', min: 15, max: 150 },
  { slug: 'zilveren-oorbellen', t: 'zilveren oorbellen', v: 9900, wie: 'van zilver, ook voor gevoelige oren', re: '(oorbel|creool|oorknop|hoops).*(zilver|sterling|925)|(zilver|sterling|925).*(oorbel|creool|oorknop|hoops)', uit: 'verguld', min: 15, max: 150 },
  { slug: 'kralenarmband', t: 'armbanden met kralen', v: 4400, wie: 'kleurig of met parels', re: '(armband).*(kraal|kralen|parel|miyuki|edelste)|(kraal|kralen|parel|miyuki|edelste).*(armband)', uit: 'kaart', min: 15, max: 100 },
  { slug: 'hanglamp', t: 'hanglamp', v: 49500, wie: 'voor woonkamer, eettafel of slaapkamer', re: 'hanglamp', uit: 'vloerlamp', min: 40, max: 900 },
  { slug: 'rieten-mand', t: 'rieten manden', v: 12100, wie: 'om op te bergen of planten in te zetten', re: '(riet|rotan|zeegras|waterhyacint|bananenvezel|jute|bamboe).*mand|mand.*(riet|rotan|zeegras|waterhyacint|bananenvezel|jute|bamboe)', uit: 'wasmand|lamp', min: 15, max: 150 },
  { slug: 'plantenbak-buiten', t: 'plantenbak buiten', v: 9900, wie: 'voor het terras of balkon', re: 'plantenbak|bloembak|tuinpot|plantenpot.*(buiten|tuin|terras)|cortenstaal.*(bak|pot)', min: 15, max: 250 },
  { slug: 'mokken', t: 'mokken', v: 8100, wie: 'voor koffie of thee, of als klein cadeau', re: '\\bmok(ken)?\\b|koffiebeker|theebeker', uit: 'kerst', min: 8, max: 60 },
  { slug: 'theepot', t: 'theepot', v: 9900, wie: 'voor wie losse thee zet', re: 'theepot|theeset|theeservies|theekan|theeglas', min: 10, max: 120 },
  { slug: 'spaarpot', t: 'spaarpot', v: 12100, wie: 'voor een kind of een spaardoel', re: 'spaarpot|spaarvarken|spaardoos', min: 8, max: 60 },
  { slug: 'muziekdoos', t: 'muziekdoos', v: 5400, wie: 'als blijvend cadeau', re: 'muziekdoos|muziekdoosje|speeldoos', min: 8, max: 90 },
  { slug: 'legpuzzel', t: 'legpuzzel', v: 6600, wie: 'voor lange winteravonden', re: 'legpuzzel|puzzel.*stukjes|\\d{3,4} ?stukjes|jigsaw', min: 8, max: 60 },
  { slug: 'kraamcadeau', t: 'kraamcadeau', v: 14800, wie: 'voor een pasgeboren baby', re: 'baby|kraam|rammelaar|knuffeldoek|bijtring|speendoek|slab', uit: 'babyfoon|autostoel|kinderwagen|ketting|oorbel|armband|\\bring\\b|slipper|haar', min: 10, max: 80 },
  { slug: 'cadeau-voor-vriendin', t: 'cadeau voor vriendin', v: 8100, wie: 'voor een vriendin', divers: 1, re: 'geurkaars|badbom|badzout|badset|bodylotion|giftset|cadeauset|wellness|sjaal|make-?up ?tas|toilettas|haarclip|haarspeld|sokken|armbandkaart', uit: 'heren|\\bman\\b|mannen|hond|kind', min: 10, max: 50 },
  { slug: 'cadeaubox-voor-haar', t: 'cadeaubox voor haar', v: 12100, wie: 'als compleet pakketje voor haar', re: '(giftset|cadeauset|cadeaubox|giftbox|verwenpakket|verwenset|beautyset|badset|spa ?set)', uit: 'heren|\\bman\\b|mannen|baard|scheer|kind', min: 12, max: 90 },
  { slug: 'cadeaubox-voor-hem', t: 'cadeaubox voor hem', v: 12100, wie: 'als compleet pakketje voor hem', re: '(?=.*(set|box|kit|pakket))(?=.*(heren|\\bman\\b|mannen|baard|scheer|whisky|bier|bbq|grill))', uit: 'dames|vrouw', min: 12, max: 120 },
  { slug: 'leuke-cadeautjes', t: 'leuke cadeautjes', v: 9900, wie: 'voor als je nog iets kleins zoekt', divers: 1, re: 'mok|kaars|spel|puzzel|sokken|onderzetter|kaartspel|notitieboek|sleutelhanger|badbom|theelicht|kandelaar|plantje', uit: 'kerst', min: 8, max: 20 },
  { slug: 'cadeautjes-voor-vrienden', t: 'cadeautjes voor vrienden', v: 9900, wie: 'voor vrienden, om samen iets aan te hebben', divers: 1, re: 'spel|puzzel|onderzetter|flesopener|kaartspel|borrelplank|tapasplank|whisky|wijnglas|cocktail|fondue|gourmet|snoepdoos', uit: 'kerst|vaas|hanglamp', min: 10, max: 45 },
];

const RADAR_SLUGS = new Set(RADAR.map(r => r.slug));
export const isRadar = s => RADAR_SLUGS.has(s);

const euro = n => '€' + Number(n).toFixed(2).replace('.', ',');
const klein = s => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1);
const hoofd = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const N = x => Number(x) || 0;
const STOP = /^(van|met|voor|en|de|het|een|in|op|editie|edition|kleuren|kleur|set|stuks|cm|mm|xl|design|ontwerp|grote|groot|klein|kleine|mini|nieuw|stijlvol|stijlvolle|elegant|elegante|decoratie|decoratieve|interieur|interieurs|modern|moderne|natuurlijk|natuurlijke|warm|warme|zacht|zachte|handgemaakt|handgemaakte|duurzaam|maten)$/;
const woorden = t => new Set(String(t || '').toLowerCase().replace(/[^a-z0-9à-ÿ ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.test(w)));
function lijkt(a, b, onderwerp) {
  if (String(a.b || '').toLowerCase() !== String(b.b || '').toLowerCase()) return false;
  const mw = new Set([...woorden(a.b), ...woorden(onderwerp)]), uit = w => !mw.has(w) && ![...mw].some(m => m.length > 3 && (w.startsWith(m) || m.startsWith(w)));
  const A = [...woorden(a.t)].filter(uit), B = new Set([...woorden(b.t)].filter(uit));
  return A.filter(w => B.has(w)).length >= 2;
}
// label per product uit de naam, anders uit de plek in de prijs
const KENMERK = [[/riet|rotan|bamboe|jute|raffia|zeegras/i, 'Naturel, gevlochten'], [/keramiek|aardewerk|steengoed|porselein/i, 'Van keramiek'], [/glas/i, 'Van glas'], [/hout|eiken|walnoot|teak|acacia|mango/i, 'Van hout'], [/metaal|messing|goud|zilver|ijzer|staal/i, 'Van metaal'], [/wol|katoen|linnen|velvet|fluweel|teddy|boucl/i, 'Zacht textiel'], [/oplaadbaar|draadloos|usb/i, 'Zonder snoer'], [/\bset\b|\d+ ?(stuks|delig)/i, 'Als set'], [/handgemaakt|handgeverfd|handmade/i, 'Handgemaakt']];
function label(i, rang, prijzen) {
  for (const [re, l] of KENMERK) if (re.test(i.t)) return l;
  const p = i._p; if (p === Math.min(...prijzen)) return 'Voordeligst'; if (p === Math.max(...prijzen)) return 'Luxer'; return 'Ook goed';
}

// Vult GIDSEN[slug] met keuzes uit de catalogus; geeft per slug het aantal terug
export function vulRadar(G, cat, { thuis, leverDatum, nlDatum, mag }) {
  const items = Object.values(cat || {}); const uit = {};
  if (items.length < 50) return uit; // lege of kapotte catalogus: laat de vorige vulling staan
  for (const r of RADAR) {
    const re = new RegExp(r.re, 'i'), weg = r.uit ? new RegExp(r.uit, 'i') : null, ltMax = r.lt || 7;
    const kand = items.filter(i => i && i.id && i.t && i.img && i.vr !== false && (!mag || mag(i)) && re.test(i.t) && !(weg && weg.test(i.t)))
      .map(i => Object.assign({}, i, { _p: thuis(i) })).filter(i => i._p >= r.min && i._p <= r.max && N(i.lt) > 0 && N(i.lt) <= ltMax)
      .map(i => Object.assign(i, { _s: Math.log1p(N(i.v)) + 2 * Math.log1p(N(i.f)) + (N(i.rc) ? N(i.r) * Math.log1p(N(i.rc)) : 0) + 0.5 * Math.log1p(Math.max(0, N(i.mg))) + N(i.sc) / 100 }))
      .sort((a, b) => b._s - a._s);
    const kies = [], soort = {}, perSoort = r.divers ? 1 : 99;
    for (const i of kand) { if (kies.some(x => lijkt(x, i, r.t))) continue; const m = String((i.t.match(re) || [''])[0]).toLowerCase().replace(/(en|s|je|jes)$/, ''); if ((soort[m] || 0) >= perSoort) continue; soort[m] = (soort[m] || 0) + 1; kies.push(i); if (kies.length >= 6) break; }
    uit[r.slug] = kies.length;
    const g = G[r.slug]; if (!g) continue;
    if (kies.length < 4) { g.keuze = []; continue; }
    const prijzen = kies.map(i => i._p), dag = i => nlDatum(leverDatum(i.lt));
    const gebruikt = new Set(); const lab = (i, n) => { if (n === 0) return 'Onze eerste keus'; let l = label(i, n, prijzen); if (gebruikt.has(l)) l = i._p === Math.min(...prijzen) && !gebruikt.has('Voordeligst') ? 'Voordeligst' : i._p === Math.max(...prijzen) && !gebruikt.has('Luxer') ? 'Luxer' : (i.b && !gebruikt.has('Van ' + i.b) ? 'Van ' + i.b : 'Ook goed'); gebruikt.add(l); return l; };
    g.keuze = kies.map((i, n) => ({ pid: i.id, label: lab(i, n), naam: i.t,
      waarom: (i.b ? 'Van ' + i.b + '. ' : '') + euro(i._p) + ' met verzending, besteld vandaag in huis ' + dag(i) + '.' + (N(i.rc) >= 3 ? ' Beoordeeld met ' + String(N(i.r)).replace('.', ',') + ' van 5 door ' + N(i.rc) + ' kopers.' : ''),
      beperking: '' }));
    const [a, b, c] = kies, lo = Math.min(...prijzen), hi = Math.max(...prijzen);
    g.kort = 'Onze eerste keus: ' + a.t + ' voor ' + euro(a._p) + ', in huis ' + dag(a) + '. Ook goed: ' + b.t + ' (' + euro(b._p) + ')' + (c ? ' of ' + c.t + ' (' + euro(c._p) + ')' : '') + '. Alle prijzen inclusief verzending.';
    g.titel = hoofd(r.t) + ' kopen: ' + kies.length + ' keuzes van ' + euro(lo) + ' tot ' + euro(hi);
    g.beschrijving = hoofd(r.t) + ' ' + r.wie + ': ' + kies.length + ' keuzes uit de winkel, met prijs inclusief verzending en bezorgdag. Eerste keus: ' + a.t + '.';
    g.tabel = g.keuze.map((k, n) => ({ situatie: k.label, advies: euro(kies[n]._p) + ', in huis ' + dag(kies[n]), pid: k.pid }));
    g.faq = [
      { v: 'Wat is een goede ' + r.t + '?', a: 'Onze eerste keus is ' + a.t + (a.b ? ' van ' + a.b : '') + ' voor ' + euro(a._p) + ' inclusief verzending. Wil je iets anders, kijk dan naar ' + b.t + '.' },
      { v: 'Wat kost een ' + r.t + '?', a: 'Op deze pagina van ' + euro(lo) + ' tot ' + euro(hi) + ', inclusief btw en verzending. De prijs komt live uit de winkel.' },
      { v: 'Is het op tijd in huis?', a: 'Besteld vandaag is de snelste keuze in huis ' + nlDatum(leverDatum(Math.min(...kies.map(i => N(i.lt))))) + '. Bij elk product staat de eigen bezorgdag. Dat is een schatting, geen garantie.' },
      { v: 'Kan ik het terugsturen?', a: 'Meld je retour binnen 14 dagen na ontvangst; per product staat of het retourlabel gratis is.' },
    ];
    g.bijgewerkt = new Date().toISOString().slice(0, 10);
  }
  return uit;
}

// Lege pagina's met vaste tekst, zodat de slugs bekend zijn voor GIDS_IDS, sitemap en llms; vulRadar zet de keuzes zodra de catalogus er is
export function radarGidsen(G) {
  const uit = {};
  for (const r of RADAR) {
    if (G[r.slug]) continue;
    uit[r.slug] = {
      slug: r.slug, radar: true, bijgewerkt: RADAR_DAG, keuze: [], zoekterm: r.t, zoekvolume: r.v,
      titel: hoofd(r.t) + ' kopen: de beste keuzes', beschrijving: hoofd(r.t) + ' ' + r.wie + ', met prijs inclusief verzending en bezorgdag.',
      kicker: hoofd(r.t) + ' · ' + r.wie, h1: hoofd(r.t) + ': welke kies je?',
      kort: '', tabelKop: 'Welke past bij jou?', tabel: [], faq: [],
      uitleg: [{ kop: 'Hoe kozen we?', alineas: [
        'We zochten in de winkel naar ' + r.t + ' die nu leverbaar zijn en binnen een paar werkdagen in huis zijn, en zetten bovenaan wat bezoekers het meest bekijken en bewaren. Bijna gelijke producten (zelfde merk, andere kleur) staan er één keer in.',
        'De keuze ververst zich vanzelf: is een product uitverkocht of te laat, dan schuift de volgende op. Prijs en bezorgdag komen live uit de winkel. Kadoly verdient aan elke verkoop.',
      ] }],
      zoKozenWe: 'Gekozen op vraag: "' + r.t + '" wordt in Nederland ongeveer ' + r.v.toLocaleString('nl-NL') + ' keer per maand gezocht (Demand Radar, november 2026).',
    };
  }
  return uit;
}

// voor het raster "Meer bij Kadoly" (lib/gidsen-alle.js-vorm)
export const RADAR_ALLE = Object.fromEntries(RADAR.map(r => [r.slug, { re: r.re, uit: r.uit, kop: 'Alle ' + r.t.replace(/^(\w)/, x => x) + ' bij Kadoly' }]));
