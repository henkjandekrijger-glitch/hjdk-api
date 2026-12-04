// Categoriepagina's met de meeste kerstvraag op gids.kadoly.com/categorie/<slug> (taak dkbsio, OnO zfny0j, 2 dec 2026, Henkjan "Start nu":
// "De 8 categorieën met de meeste kerstvraag (Demand Radar) krijgen een eigen pagina ... korte tekst bovenaan, 3 vragen met antwoord, alleen
// producten die op tijd komen, links vanuit de gidsen. Dezelfde URL houden na kerst.").
// Les: categoriepagina's van 30 grote webwinkels rankten voor 19% meer zoekwoorden dan productpagina's (seoClarity/JumpFly).
// Keuze van de 8: Demand Radar via /api/gids?op=vraagkansen (thema's kadoly-wonen/-cadeau/-hobby, meubels, sieraden, spiritueel; NL+BE,
// opgehaald 26 tot 29 nov 2026), gesorteerd op novDecPerMaand (gemiddeld zoeken per maand in november en december, overlappende zoektermgroepen,
// geen unieke mensen) met minstens 10 Kadoly-producten. Plek 9 (oorbellen, 234.335) viel net af.
// Producten: live uit de shopcatalogus (hjdk:shop:cat): leverbaar, met foto, aanbeveling toegestaan, en tot en met 23 december: besteld vandaag
// volgens de winkel uiterlijk 23 december in huis. Na 23 december blijft de URL; dan staat er wat binnen KC_NA werkdagen in huis is.
// Meting: elke productlink gaat via /naar/<pid>?g=kc-<slug> naar shop op=gidsuit en Clickmind direct() (zone og, campagne g-kc-<slug>, keten tot
// betaald); weergaven via het baken (gk:d:<dag> kc-<slug>|v-<herkomst>), kliks per product in gk:p:kc-<slug> sturen de volgorde.
export const KC_DAG = '2026-12-02';
export const KC_KERST = '2026-12-23'; // laatste bezorgdag die nog "op tijd voor kerst" heet
export const KC_NA = 7; // na kerst: hooguit zoveel werkdagen levertijd
const N = x => Number(x) || 0;

// v = Demand Radar novDecPerMaand (NL+BE); gidsen = bestaande gidsen die naar deze pagina linken (en terug)
export const KERSTCAT = [
  { slug: 'salontafels', naam: 'Salontafels en consoletafels', een: 'salontafel', v: 668700,
    re: 'salontafel|consoletafel|side ?table|wandtafel|haltafel', uit: 'kleed|onderzetter|lamp',
    kort: 'Een salontafel of consoletafel is een groot cadeau aan je eigen huis voor de feestdagen: voor de borrel bij de bank of als plek voor kerstdecoratie in de gang.',
    gidsen: ['bijzettafel', 'bijzettafel-bank', 'ronde-bijzettafel', 'houten-bijzettafel', 'zwarte-bijzettafel', 'eettafel'] },
  { slug: 'armbanden', naam: 'Armbanden', een: 'armband', v: 408020,
    re: 'armband|bangle', uit: 'horloge|heren|mannen',
    kort: 'Een armband is een van de meest gezochte kerstcadeaus: klein, makkelijk in te pakken en er is altijd een maat die past.',
    gidsen: ['armband', 'gouden-armband-dames', 'zilveren-armband-dames', 'kralenarmband', 'bangle-armband', 'bedelarmband', 'armband-cadeau-onder-25', 'sieraden-cadeau'] },
  { slug: 'kerstballen', naam: 'Kerstballen', een: 'kerstbal', v: 391015,
    re: 'kerstbal', uit: 'opberg|bewaar|box|doos',
    kort: 'Kerstballen zoekt bijna iedereen in dezelfde paar weken. Hier staan alleen de kerstballen die nog vóór kerst in huis zijn, zodat de boom op tijd af is.',
    gidsen: ['kerstballen-set', 'opbergbox-kerstballen', 'kerstdecoratie', 'kerstversiering'] },
  { slug: 'hanglampen', naam: 'Hanglampen', een: 'hanglamp', v: 334285,
    re: 'hanglamp', uit: 'vloerlamp|tafellamp',
    kort: 'In de donkerste weken van het jaar valt een hanglamp het meest op: boven de eettafel waar het kerstdiner staat of in de woonkamer.',
    gidsen: ['hanglamp', 'hanglamp-woonkamer', 'hanglamp-slaapkamer', 'grote-hanglamp', 'rieten-hanglamp', 'glazen-hanglamp', 'japandi-hanglamp', 'houten-hanglamp', 'zwarte-hanglamp', 'beige-hanglamp'] },
  { slug: 'kerstdecoratie', naam: 'Kerstdecoratie', een: 'stuk kerstdecoratie', massa: 'die', v: 307180,
    re: 'kerstdecoratie|kerstversiering|kersthanger|kerstfiguur|kerstster|kerstengel|kerstboompje|kerstornament|kerststal|kerstkrans|kerstdorp|kerstbeeld|kerstslinger|(kerst|christmas).*(decoratie|hanger|ornament|figuur|boom|ster|engel|rendier|slinger|krans|dorp|stal|verlichting|lampje|beeld|gnoom|kabouter)',
    uit: 'kerstbal|opberg|armband|ketting|oorbel|sok|trui|kaart|\\bmok\\b|cadeaubon',
    kort: 'Kerstdecoratie voor de boom, het raam, de tafel en de voordeur. Kerstballen hebben een eigen pagina; hier staat de rest.',
    gidsen: ['kerstdecoratie', 'kerstversiering', 'kerstversiering-buiten', 'kerststal', 'kerstkrans', 'kerstballen-set'] },
  { slug: 'kettingen', naam: 'Kettingen', een: 'ketting', v: 290490,
    re: 'ketting|collier', uit: 'zaag|zagen|botsing|sneeuw|fiets|sleutel|speen|heren|hond|\\bmok\\b',
    kort: 'Een ketting geef je om te dragen bij het kerstdiner en daarna elke dag. Van verguld en goudkleurig tot sterling zilver en kralen.',
    gidsen: ['ketting-dames', 'gouden-ketting-dames-verguld', 'zilveren-ketting-dames', 'ketting-met-kralen', 'ketting-cadeau-onder-45', 'sieraden-cadeau'] },
  { slug: 'servies', naam: 'Servies', een: 'serviesstuk', massa: 'dat', v: 265575,
    re: 'servies|ontbijtbord|dinerbord|dessertbord|soepkom|diepe? bord|kop en schotel|serveerschaal',
    uit: 'plateau|vaas|kaart|wandbord|kerstbal',
    kort: 'Voor het kerstdiner heb je vaak net te weinig borden of kommen. Hier staat servies dat nog vóór de feestdagen in huis is.',
    gidsen: ['serviesset', 'porseleinen-servies', 'houten-dienblad', 'mokken', 'theepot'] },
  { slug: 'edelstenen', naam: 'Edelstenen en kristallen', een: 'edelsteen', v: 257155,
    re: 'edelsteen|edelstenen|bergkristal|rozenkwarts|amethist|kristal|kwarts|chakra|citrien|obsidiaan|tijgeroog|labradoriet|aventurijn|seleniet',
    uit: 'glas|vaas|lamp|kroonluchter|karaf|kaars|kandelaar|servies|beker|schaal',
    kort: 'Een edelsteen of kristal is een persoonlijk kerstcadeau: als steen voor op de vensterbank, als hanger of als armband.',
    gidsen: [] },
];
export const KC = Object.fromEntries(KERSTCAT.map(c => [c.slug, c]));
export const KC_SLUGS = KERSTCAT.map(c => c.slug);
// zinsdelen: meervoud (armbanden die ... zijn) of stofnaam (servies dat ... is)
export const kcZijn = (c, wat) => c.massa ? c.naam + ' ' + c.massa + ' ' + wat.replace(/\bzijn\b/, 'is') : c.naam + ' die ' + wat;
export const kcVoorGids = slug => KERSTCAT.filter(c => c.gidsen.includes(slug));

// producten van een categorie, op volgorde; h = { thuis, leverDatum, mag }; L = kliks per product (gk:p:kc-<slug>, met _v)
export function kcProducten(c, cat, h, L, vandaag) {
  const re = new RegExp(c.re, 'i'), weg = c.uit ? new RegExp(c.uit, 'i') : null; const voorKerst = vandaag <= KC_KERST;
  const dag = i => h.leverDatum(i.lt).toISOString().slice(0, 10);
  const alle = Object.values(cat || {}).filter(i => i && i.id && i.t && i.img && i.vr !== false && (!h.mag || h.mag(i)) && re.test(i.t) && !(weg && weg.test(i.t)) && h.thuis(i) > 0 && N(i.lt) > 0);
  const opTijd = alle.filter(i => voorKerst ? dag(i) <= KC_KERST : N(i.lt) <= KC_NA);
  const vw = N(L && L._v);
  const s = i => Math.log1p(N(i.v)) + 2 * Math.log1p(N(i.f)) + (N(i.rc) ? N(i.r) * Math.log1p(N(i.rc)) : 0) + 1.5 * Math.log1p(Math.max(0, N(i.mg))) + N(i.sc) / 100 + (vw >= 60 ? 40 * N(L[i.id]) / (vw + 30) : 0) + (i.ml ? 3 : 0) - (i.gp ? 12 : 0) - (i.mg != null && N(i.mg) < 8 ? 6 : 0); // 4 dec 2026 (OnO b51nye stap 3): de eerste keus verdient minstens EUR 8 en krijgt bezoek (ml), nooit een product onder EUR 5 met betaalde kliks zonder koop (gp)
  opTijd.sort((a, b) => s(b) - s(a));
  return { lijst: opTijd, buiten: alle.length - opTijd.length, voorKerst };
}

// precies 3 vragen met antwoord, alleen uit de getoonde producten
export function kcFaq(c, P, h) {
  const L = P.lijst; if (!L.length) return [];
  const euro = n => '€' + Number(n).toFixed(2).replace('.', ',');
  const pr = L.map(h.thuis).sort((a, b) => a - b), lo = pr[0], hi = pr[pr.length - 1], med = pr[Math.floor(pr.length / 2)];
  const snel = L.slice().sort((a, b) => N(a.lt) - N(b.lt))[0], traag = L.slice().sort((a, b) => N(b.lt) - N(a.lt))[0];
  const naam = c.naam.toLowerCase();
  return P.voorKerst ? [
    { v: c.massa ? 'Welk ' + naam + ' is op tijd voor kerst?' : 'Welke ' + naam + ' zijn op tijd voor kerst?', a: (c.massa ? 'Alle ' + L.length + ' producten' : 'Alle ' + L.length + ' ' + naam) + ' op deze pagina zijn volgens de winkel uiterlijk woensdag 23 december in huis als je vandaag bestelt. Het snelst in huis is ' + snel.t + ': ' + h.nlDatum(h.leverDatum(snel.lt)) + '. Komt een product te laat, dan verdwijnt het vanzelf van deze pagina.' },
    { v: 'Wat kost een ' + c.een + ' bij Kadoly?', a: 'Op deze pagina van ' + euro(lo) + ' tot ' + euro(hi) + ', inclusief btw en verzending. De middelste prijs is ' + euro(med) + '. Prijzen komen elke paar minuten live uit de winkel.' },
    { v: 'Tot wanneer kan ik bestellen voor kerst?', a: 'Dat hangt af van het product: bij elk product staat de bezorgdag als je vandaag bestelt. De langzaamste op deze pagina is ' + h.nlDatum(h.leverDatum(traag.lt)) + ' in huis. Hoe later je bestelt, hoe minder er overblijft. De bezorgdag is een schatting van de winkel, geen garantie.' },
  ] : [
    { v: c.massa ? 'Hoe snel is dit ' + naam + ' in huis?' : 'Hoe snel zijn deze ' + naam + ' in huis?', a: 'Op deze pagina staan alleen ' + (c.massa ? 'producten' : naam) + ' die volgens de winkel binnen ' + KC_NA + ' werkdagen in huis zijn. Het snelst: ' + snel.t + ', ' + h.nlDatum(h.leverDatum(snel.lt)) + '.' },
    { v: 'Wat kost een ' + c.een + ' bij Kadoly?', a: 'Op deze pagina van ' + euro(lo) + ' tot ' + euro(hi) + ', inclusief btw en verzending. De middelste prijs is ' + euro(med) + '.' },
    { v: 'Kan ik het terugsturen?', a: 'Meld je retour binnen 14 dagen na ontvangst; per product staat of het retourlabel gratis is. Lees kadoly.com/returns.' },
  ];
}
