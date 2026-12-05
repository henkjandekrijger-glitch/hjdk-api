// Redactie van Kadoly op gids.kadoly.com/redactie (Henkjan 19 nov 2026: "Maak iedere dag een post met een redactie die nuttig is voor lezers en bezoekers op kadoly.com"
// en "Meet alles met clickmind . Aan links wat er in komt"). Eén artikel per dag, met de hand geschreven op echte bronnen.
// Onderwerp per artikel: zoekvraag uit Demand Radar (zoekvraag, check, suggesties) plus het gat in AI-antwoorden (llmgat: welke vraag AI nog
// generiek of zonder eerste keus beantwoordt). Werkwijze voor de dagelijkse ronde: OVERDRACHT-KADOLY-GIDS.md, sectie Redactie.
//
// Meting (Clickmind en het baken van de gids):
// - elke externe link loopt via /redactie/<slug>/link/<n> (telt red-<slug>|link-<n> in gk:d:<dag>, daarna 302 naar de bron); interne links direct
// - productkaarten via /naar/<pid>?g=red-<slug>&b=<blok> (keten tot betaald in Clickmind, op=gidsuit in fn/shop.js)
// - baken: v-<herkomst>, t15, t60, s50, s90 onder g=red-<slug>; Clickmind cm.js met data-site="kadolyredactie" (klik, scroll, echt mens)
// - stand per artikel: /api/gids?op=redstand
//
// Tekstregels: zoekterm voorop in titel en kop, kort antwoord bovenaan (eerste 60 woorden), elke bewering met een bron die we zelf lazen,
// geen gedachtestreepjes, geen verzonnen reviews of cijfers, eerlijk over wat Kadoly (nog) niet heeft.

export const REDACTIE_DAG = '2026-11-19';

// Stand van Kadoly zelf, één plek: werk dit bij zodra iets verandert (toont op elk artikel met status: true).
export const STATUS = {
  bijgewerkt: '2026-11-19',
  regels: [
    ['Bedrijf', 'Kadoly is een handelsnaam van ADSFAIR B.V., Albert Plesmanplein 20, 2805 AB Gouda, KVK 60126035. Het nummer kun je zelf opzoeken in het handelsregister.', 'kvk'],
    ['WebwinkelKeur', 'Aangevraagd op 19 november 2026. Het logo zetten we pas op de site als de keuring rond is, met een link naar onze ledenpagina bij WebwinkelKeur zelf.', 'wwk'],
    ['Google Klantenreviews', 'We sluiten aan op 19 november 2026. Na een bestelling vraagt Google je zelf of je mee wilt doen; de beoordeling komt pas in beeld als genoeg kopers hebben gereageerd.', 'gcr'],
    ['Retour', '14 dagen na ontvangst melden, met gratis retourlabel.', 'retour'],
    ['Betalen', 'iDEAL, PayPal, creditcard of Klarna. Een account is niet nodig.', ''],
    ['Contact', 'Antwoord van een mens via WhatsApp op +31 6 55395630.', 'wa'],
  ],
  // korte versie voor de kaarten op de pagina: [titel, tekst, link, loopt nog]
  kaarten: [
    ['Bedrijf', 'ADSFAIR B.V., Gouda. KVK 60126035.', 'kvk'],
    ['Retour', '14 dagen, met gratis retourlabel.', 'retour'],
    ['Betalen', 'iDEAL, PayPal, creditcard of Klarna.', ''],
    ['Contact', 'Een mens antwoordt.', 'wa'],
    ['WebwinkelKeur', 'Aangevraagd op 19 november. Logo pas na de keuring.', '', true],
    ['Google Klantenreviews', 'Aansluiting op 19 november. Score volgt na genoeg reviews.', '', true],
  ],
};

export const ARTIKELEN = [
  {
    slug: 'kraamcadeau-hoeveel-geef-je-uit-per-persoon',
    datum: '2026-12-05', bijgewerkt: '2026-12-05', leestijd: 4,
    titel: 'Kraamcadeau: hoeveel geef je uit per persoon?',
    h1: 'Hoeveel geef je uit aan een kraamcadeau?',
    sub: 'Wat je per persoon uitgeeft, wat collega\'s samen inleggen, wat ouders liever niet krijgen, wanneer je het geeft en welke kraamcadeaus je meteen kunt bestellen.',
    besch: 'Hoeveel geef je uit aan een kraamcadeau? Voor familie en goede vrienden is 20 tot 50 euro gebruikelijk, collega\'s leggen samen 5 tot 20 euro per persoon in.',
    zoektermen: ['kraamcadeau bedrag', 'hoeveel kraamcadeau', 'kraamcadeau hoeveel euro', 'kraamcadeau collega bedrag', 'kraamcadeau uitgeven', 'bedrag kraamcadeau familie'],
    // 5 dec 2026 (taak fqmeji, Henkjan: 7 vraaggidsen als artikel, 1 per dag): artikel 5 van 7, gekoppeld aan radargids /kraamcadeau (14.800 per maand).
    // Eigen meting zonder webzoeken (5 dec, Claude-oppakker claude-2, eigen tokens, opgeschreven voor het lezen van bronnen, 'Hoeveel geef je uit aan een kraamcadeau?'): "Meestal tussen 15 en 40 euro voor familie
    // en vrienden, voor collega's 10 tot 20 euro, vaak samen; naaste familie 50 euro of meer. Populair zijn kleding, een knuffel, een boekje of een bon." Geen bron, geen eerste keus in
    // producten, niets over wat ouders liever niet krijgen, niets over wanneer je het geeft. Demand Radar gaps?ask vergt de teamsleutel die de oppakker niet heeft: de nulmeting is
    // de eigen meting; herhaalmeting 12 dec met dezelfde vraag.
    llmgat: { vraag: 'Hoeveel geef je uit aan een kraamcadeau?', level: 'generic', gemeten: '2026-12-05',
      wat: 'Een eigen meting zonder webzoeken gaf "meestal 15 tot 40 euro voor familie en vrienden, voor collega\'s 10 tot 20 euro en vaak samen, naaste familie 50 euro of meer, populair zijn kleding, een knuffel, een boekje of een bon", zonder bron, zonder eerste keus in producten, zonder wat ouders liever niet krijgen en zonder wanneer je het geeft. Demand Radar gaps?ask (teamsleutel) was voor deze meting niet beschikbaar.' },
    kort: 'Voor familie en goede vrienden is 20 tot 50 euro gebruikelijk, voor naaste familie 50 euro of meer. Collega\'s leggen samen meestal 5 tot 20 euro per persoon in. Die bedragen komen uit drie Nederlandse sites over kraamcadeaus ([Kraamvisite.nl](#1), [Femio](#2), [Kraamcadeau.nl](#3)). Het zijn hun eigen richtlijnen, geen telling van wat mensen uitgeven. Een vaste regel is er niet.',
    noot: 'Kadoly verkoopt zelf kraamcadeaus; de genoemde bronnen betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://kraamvisite.nl/blog/hoeveel-geld-geef-je-op-kraamvisite/', bron: 'Kraamvisite.nl, 10 juni 2024, bijgewerkt 9 september 2024', titel: 'Hoeveel geld geef je op kraamvisite?' },
      { id: 2, url: 'https://femio.nl/blog/bedrag-kraamcadeau/', bron: 'Femio, webwinkel voor kraamcadeaus, 19 september 2025, bijgewerkt 8 juni 2026', titel: 'Welk bedrag kraamcadeau is normaal?' },
      { id: 3, url: 'https://www.kraam-cadeau.nl/hoeveel-geef-je-uit-als-kraamcadeau', bron: 'Kraamcadeau B.V., webwinkel in Apeldoorn, 27 oktober 2025', titel: 'Kraamcadeau uitgeven? Hoeveel geef je eigenlijk uit?' },
      { id: 4, url: 'https://www.welingelichtekringen.nl/tips/hoeveel-geef-je-uit-aan-een-cadeau-dit-vindt-nederland', bron: 'Welingelichte Kringen, 8 september 2025', titel: 'Hoeveel geef je uit aan een cadeau? Dit vindt Nederland' },
      { id: 5, url: 'https://www.bnnvara.nl/kassa/artikelen/ouders-niet-altijd-tevreden-met-kraamcadeau', bron: 'Kassa (BNNVARA), 13 juli 2015, over een onderzoek van Kidstoday.nl onder 1600 ouders', titel: 'Ouders niet altijd tevreden met kraamcadeau' },
      { id: 6, url: 'https://www.kraam-cadeau.nl/kraamvisite', bron: 'Kraamcadeau B.V., webwinkel in Apeldoorn, 13 oktober 2025', titel: 'Kraamvisite: alles over kraambezoek, tips en etiquette' },
    ],
    blokken: [
      { h2: 'Wat is gebruikelijk per persoon' },
      { stappen: [
        ['Goede vrienden en familie', '20 tot 50 euro. Femio noemt dat bereik voor familie en goede vrienden ([Femio](#2)), Kraamvisite.nl noemt het een veelvoorkomend bedrag ([Kraamvisite.nl](#1)). Kraamcadeau.nl noemt 20 tot 50 euro voor vrienden en 30 tot 75 euro voor familie ([Kraamcadeau.nl](#3)).'],
        ['Naaste familie en zeer goede vrienden', '50 euro of meer. Femio noemt voor grootouders, broers, zussen en peetouders 40 tot 100 euro of meer ([Femio](#2)). Kraamvisite.nl noemt 50 euro of meer ([Kraamvisite.nl](#1)).'],
        ['Collega\'s en kennissen die alleen geven', '10 tot 30 euro ([Femio](#2)). Voor kennissen en buren noemt Kraamcadeau.nl 10 tot 25 euro ([Kraamcadeau.nl](#3)).'],
        ['Collega\'s samen', '5 tot 20 euro per persoon. Kraamcadeau.nl noemt 5 tot 15 euro per persoon en vaak 30 tot 75 euro voor het hele team ([Kraamcadeau.nl](#3)). Kraamvisite.nl noemt een bijdrage van 10 of 20 euro ([Kraamvisite.nl](#1)).'],
      ] },
      { p: 'Femio en Kraamvisite.nl noemen geen bron bij hun bedragen ([Femio](#2), [Kraamvisite.nl](#1)), en Femio en Kraamcadeau.nl zijn zelf webwinkels voor kraamcadeaus. Zie het als richtlijn. Kraamcadeau.nl schrijft dat er geen vaste regel is en dat het om de intentie gaat ([Kraamcadeau.nl](#3)).' },
      { h2: 'Wat andere cadeaus in Nederland kosten' },
      { p: 'Voor cadeaus in het algemeen is er een enquête. Volgens Welingelichte Kringen (8 september 2025) geeft 38 procent van de ondervraagden 26 tot 50 euro uit aan een cadeau voor het eigen kind. Voor broers, zussen en ouders mag het ongeveer zo duur zijn, voor schoonfamilie is 15 tot 25 euro gebruikelijk en voor collega\'s vindt men 15 euro genoeg ([Welingelichte Kringen](#4)). Het artikel noemt niet wie de enquête hield en niet hoeveel mensen meededen, en het gaat niet over kraamcadeaus. De bedragen liggen wel in dezelfde buurt als die van de kraamsites.' },
      { h2: 'Wat ouders liever niet krijgen' },
      { p: 'Een hoger bedrag maakt een cadeau niet vanzelf beter. In een onderzoek van Kidstoday.nl onder 1600 ouders zei 76 procent dat een kraamcadeau niet altijd bij hun wensen past. 27 procent vindt schoenen voor de eerste drie maanden geen goed idee en 23 procent wil liever geen kleding in maat 50. Gewild waren cadeaubonnen, gepersonaliseerde cadeaus en kleding in maat 62 ([Kassa](#5)). Dat onderzoek is van 2015 en komt van een winkelplatform. Heeft het gezin een kraamcadeaulijst, dan is het netjes om daar iets uit te kiezen ([Kraamcadeau.nl](#6)).' },
      { h2: 'Wanneer en hoe geef je het' },
      { p: 'Kraamcadeau.nl adviseert vooraf een afspraak te maken en zegt dat een bezoek van 30 tot 45 minuten meestal volstaat. Het cadeau geef je meestal tijdens het bezoek, binnen een paar weken na de geboorte. Past een bezoek (nog) niet, dan laat je het bezorgen ([Kraamcadeau.nl](#6)).' },
      { h2: 'Wat krijg je voor je geld' },
      { p: 'Vier kraamcadeaus uit onze winkel, met de prijs van 5 december inclusief verzending. De bezorgdag staat bij elk product en is een schatting, geen garantie.' },
      { stappen: [
        ['Rond 15 euro', 'De siliconen slab van Green-Goose kost €14,14. Volgens de producttekst heeft hij vier verstelbare standen, is hij vrij van BPA en is hij bedoeld voor kinderen van 0 tot 6 jaar. De bamboe bestekset uit de naam is volgens diezelfde tekst niet inbegrepen.'],
        ['Rond 25 euro', 'De pinguïn-poster van Label2X kost €23,24. Hij is er in A4 of A3 op 260 grams satijnpapier. Een lijst zit er niet bij.'],
        ['Rond 35 euro', 'De Noah\'s Ark-spaarpot kost €36,74. Hij is van metaal en meet 7,5 bij 7,5 bij 13 centimeter.'],
        ['Vanaf 55 euro', 'De wollen ledikantdeken van MoST Blankets (100 bij 140 centimeter) kost €56,95. Volgens de maker is hij van pure Nieuw-Zeelandse wol en geschikt voor alle seizoenen. Leggen acht collega\'s samen, dan is dat ongeveer 7 euro per persoon.'],
      ] },
      { p: 'Meer keuze? In onze [kraamcadeaugids](/kraamcadeau) staan de keuzes bij elkaar. Hieronder zie je kraamcadeaus uit onze winkel die je meteen kunt afrekenen.' },
      { producten: { n: 4, pids: ['oc_4174004606779393', 'oc_4174004491943937', 'oc_4173959359381505', 'oc_4174003739181059'] } }, // de vier van radargids /kraamcadeau (5 dec), op prijs: spaarpot, poster, slab, deken
    ],
    faq: [
      ['Hoeveel geef je uit aan een kraamcadeau?', 'Voor familie en goede vrienden meestal 20 tot 50 euro, voor naaste familie en zeer goede vrienden 50 euro of meer. Collega\'s leggen samen 5 tot 20 euro per persoon in. Het zijn richtlijnen van sites over kraamcadeaus, geen onderzoek ([Kraamvisite.nl](#1), [Femio](#2), [Kraamcadeau.nl](#3)).'],
      ['Hoeveel geef je als collega aan een kraamcadeau?', 'In een groep 5 tot 20 euro per persoon. Dat noemen Kraamcadeau.nl en Kraamvisite.nl ([Kraamcadeau.nl](#3), [Kraamvisite.nl](#1)). Het totaal van het team ligt volgens Kraamcadeau.nl vaak tussen 30 en 75 euro. Geef je alleen, dan noemt Femio 10 tot 30 euro ([Femio](#2)).'],
      ['Is 10 euro te weinig voor een kraamcadeau?', 'Nee. Femio noemt 10 tot 50 euro als gemiddelde ([Femio](#2)). Bij een losse band noemt Kraamvisite.nl een lager bedrag volkomen gepast ([Kraamvisite.nl](#1)).'],
      ['Wanneer geef je een kraamcadeau?', 'Meestal tijdens het kraambezoek, binnen een paar weken na de geboorte. Maak vooraf een afspraak. Past een bezoek niet, laat het dan bezorgen ([Kraamcadeau.nl](#6)).'],
      ['Wat willen ouders als kraamcadeau?', 'In een onderzoek van Kidstoday.nl uit 2015 onder 1600 ouders waren dat cadeaubonnen, gepersonaliseerde cadeaus en kleding in maat 62. Te kleine kleding en schoenen voor de eerste drie maanden vonden ze minder handig ([Kassa](#5)).'],
    ],
  },
  {
    slug: 'verkleurt-verguld-zilver-en-hoe-voorkom-je-het',
    datum: '2026-12-04', bijgewerkt: '2026-12-04', leestijd: 4,
    titel: 'Verkleurt verguld zilver en hoe voorkom je het?',
    h1: 'Verkleurt verguld zilver en hoe voorkom je het?',
    sub: 'Waarom een vergulde laag slijt, waarom zilver eronder donker wordt, wat je wel en niet doet bij dragen, bewaren en schoonmaken, en welke armbanden je meteen kunt bestellen.',
    besch: 'Ja, verguld zilver kan verkleuren als de goudlaag slijt en het zilver eronder met zwavel reageert. Zo beperk je verkleuring en voorkom je schade bij het schoonmaken.',
    zoektermen: ['verkleurt verguld zilver', 'verguld zilver verkleuren', 'verguld zilver onderhoud', 'vermeil verkleurt', 'verguld zilver schoonmaken', 'verguld sieraad zwart'],
    // 4 dec 2026 (taak fqmeji, Henkjan: 7 vraaggidsen als artikel, 1 per dag): artikel 4 van 7, gekoppeld aan radargids /gouden-armband-dames en /zilveren-armband-dames.
    // Eigen meting zonder webzoeken (4 dec, Claude-oppakker claude-2, eigen tokens, 'Verkleurt verguld zilver en hoe voorkom je het?'): "Ja, verguld zilver kan verkleuren.
    // De dunne goudlaag slijt door wrijving, zweet, parfum en chloor, waarna het zilver eronder bloot komt en door zwavel in de lucht dof of zwart wordt. Doe het af bij douchen,
    // zwemmen, sporten en slapen, laat parfum en lotion eerst intrekken, bewaar het droog en luchtdicht en maak het alleen met een zachte doek schoon. Gebruik geen zilverpoets.
    // Een dikkere laag, zoals vermeil van 2,5 micron, houdt langer." Geen bron, geen eerste keus, geen product, niets over hoe je de laagdikte bij aankoop nagaat.
    // Demand Radar gaps?ask vergt de teamsleutel die de oppakker niet heeft: de nulmeting is de eigen meting; herhaalmeting 11 dec met dezelfde vraag.
    llmgat: { vraag: 'Verkleurt verguld zilver en hoe voorkom je het?', level: 'generic', gemeten: '2026-12-04',
      wat: 'Een eigen meting zonder webzoeken gaf "ja, de goudlaag slijt door wrijving, zweet, parfum en chloor, daarna wordt het zilver eronder door zwavel dof of zwart; af bij douchen, zwemmen, sporten en slapen, droog en luchtdicht bewaren, zachte doek, geen zilverpoets, vermeil van 2,5 micron houdt langer", zonder bron, zonder eerste keus in producten en zonder hoe je de laagdikte bij aankoop nagaat. Demand Radar gaps?ask (teamsleutel) was voor deze meting niet beschikbaar.' },
    kort: 'Ja, verguld zilver kan verkleuren. Wrijving kan de goudlaag doen slijten. Waar het zilver blootligt, kan het donker worden door zwavelverbindingen in de lucht ([Jewelers Mutual](#1), [CCI](#2)). Beperk slijtage door het sieraad af te doen bij douchen en sporten. Bewaar het droog en apart en begin bij schoonmaken met een zachte, droge doek ([Radar](#3), [CCI](#9)).',
    noot: 'Kadoly verkoopt zelf vergulde en zilveren sieraden; de genoemde bronnen betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.jewelersmutual.com/resources/individuals/gold/does-gold-plated-jewelry-tarnish', bron: 'Jewelers Mutual, Matt Wodenka, 2 december 2024', titel: 'Does gold plated jewelry tarnish?' },
      { id: 2, url: 'https://www.canada.ca/en/conservation-institute/services/preventive-conservation/guidelines-collections/metal-objects/understanding-silver-tarnish.html', bron: 'Canadian Conservation Institute, overheidsinstituut voor conservering', titel: 'Understanding how silver objects tarnish' },
      { id: 3, url: 'https://radar.avrotros.nl/artikel/verkleurde-sieraden-vier-tips-om-het-te-voorkomen-54109', bron: 'Radar (AVROTROS), 4 februari 2023', titel: 'Verkleurde sieraden? Vier tips om het te voorkomen' },
      { id: 4, url: 'https://mondaysmade.com/blogs/journal/how-to-care-for-gold-vermeil-jewelry', bron: 'Mondays Made, 26 augustus 2025', titel: 'How to care for gold vermeil jewelry' },
      { id: 5, url: 'https://us.missoma.com/blogs/the-chain/how-to-clean-your-gold-jewelry', bron: 'Missoma, 31 oktober 2024', titel: 'How to clean your gold jewelry' },
      { id: 6, url: 'https://bluenile.com/blog/diamonds-jewelry/gold-plated-vermeil', bron: 'Blue Nile, juwelier, 29 december 2023', titel: 'The Truth About Gold Plated Jewelry' },
      { id: 7, url: 'https://www.law.cornell.edu/cfr/text/16/23.4', bron: 'Amerikaanse toezichthouder FTC, 16 CFR 23.4', titel: 'Misuse of the word vermeil' },
      { id: 8, url: 'https://www.monicavinader.com/blog/news-and-events/why-does-jewellery-tarnish', bron: 'Monica Vinader, sieradenmerk', titel: 'Why does jewellery tarnish?' },
      { id: 9, url: 'https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/canadian-conservation-institute-notes/care-silver.html', bron: 'Canadian Conservation Institute, CCI Notes 9/7', titel: 'Silver: Care and Tarnish Removal' },
    ],
    blokken: [
      { h2: 'Waarom verguld zilver verkleurt' },
      { p: 'Een goudlaag kan door wrijving dunner worden. Op blootliggend zilver kunnen zwavelverbindingen uit de lucht een donkere laag zilversulfide vormen ([Jewelers Mutual](#1), [CCI](#2)). Het Canadian Conservation Institute beschrijft dit bij zilveren voorwerpen. Dat verklaart het proces, maar geeft geen slijtagetijd voor deze armbanden.' },
      { h2: 'Hoe lang een goudlaag meegaat' },
      { p: 'Er is geen vaste levensduur. De laagdikte en de wrijving op het sieraad beïnvloeden de slijtage. Hoe lang een gekozen model mooi blijft, kun je daar zonder modelgegevens niet uit afleiden ([Jewelers Mutual](#1)). De Amerikaanse FTC-richtlijn voor vermeil gaat uit van sterlingzilver, goud van minstens 10 karaat op alle belangrijke oppervlakken en een dikte die overal overeenkomt met minstens 2,5 micron fijn goud ([FTC](#7)).' },
      { h2: 'Zo voorkom je het bij het dragen' },
      { stappen: [
        ['Af bij water', 'Doe het sieraad af bij douchen, zwemmen, sporten en huishoudelijk werk. Chloor, bleek en sterke schoonmaakmiddelen kunnen de goudlaag beschadigen ([Jewelers Mutual](#1)).'],
        ['Af bij slapen en sporten', 'Doe het sieraad af voor je gaat slapen of sporten om contact met zweet en wrijving te beperken ([Radar](#3)).'],
        ['Eerst verzorgen, dan sieraden', 'Parfum, bodylotion en deodorant dragen bij aan verkleuren ([Missoma](#5), [Monica Vinader](#8)). Houd ze weg van het sieraad.'],
        ['Na het dragen afvegen', 'Veeg het sieraad af met een zachte, droge doek die niet pluist ([Mondays Made](#4)).'],
      ] },
      { h2: 'Zo bewaar je verguld zilver' },
      { p: 'Bewaar elk sieraad apart in een zakje of doosje, zodat ze elkaar niet krassen en de laag minder snel slijt ([Radar](#3)). Kies een koele, droge plek uit de zon ([Jewelers Mutual](#1)). Een goed sluitende doos beperkt blootstelling aan zwavelverbindingen in de lucht. Volledige bescherming hangt ook af van de materialen in de doos ([CCI](#2)). Woon je vochtig, leg er dan een zakje silicagel bij ([Missoma](#5)).' },
      { h2: 'Schoonmaken zonder de laag eraf te poetsen' },
      { p: 'Veeg het voorzichtig af met een zachte, droge doek. Het Canadian Conservation Institute waarschuwt dat poetsmiddelen vergulding kunnen beschadigen. Gebruik daarom geen zilverpoets of geïmpregneerd poetsdoekje ([CCI](#9), [Mondays Made](#4), [Missoma](#5)). Raadpleeg vóór nat reinigen het voorschrift voor jouw model, zeker bij parels, gelijmde stenen of onbekende afwerking. Met schoonmaken herstel je een afgesleten laag niet.' },
      { h2: 'Let bij het kopen op de laag' },
      { p: 'Lees welk basismetaal en welke afwerking bij de gekozen variant horen. Vraag bij een opgegeven goudlaag ook naar de dikte ([Jewelers Mutual](#1), [Blue Nile](#6)). In [het verschil tussen goud, verguld en goudkleurig](/redactie/echt-goud-verguld-of-goudkleurig-wat-is-het-verschil) lees je welke informatie een gehaltemerk geeft.' },
      { h2: 'Armbanden die je meteen kunt bestellen' },
      { p: 'Volgens de makers is Hexagon verguld zilver. Figaro vermeldt 925 zilver met een goudkleurige afwerking. Die omschrijving zegt niets over het goudgehalte van de laag. De vierkante schakelarmband vermeldt sterlingzilver zonder opgegeven vergulding. Bij de Paperclip-armband van 925 zilver noemt de maker zowel vergulding als rhodium. Controleer de gekozen variant vóór je afrekent. Een laagdikte is bij deze kaarten niet opgegeven.' },
      { producten: { n: 4, pids: ['oc_4251974409584641', 'oc_4254790053298177', 'oc_4251974857670657', 'oc_4254789981470721'] } }, // top van radargids /gouden-armband-dames (Hexagon, Figaro) en /zilveren-armband-dames (vierkante schakel, paperclip), 4 dec
    ],
    faq: [
      ['Verkleurt verguld zilver en hoe voorkom je het?', 'Ja. Als de goudlaag slijt, kan het blootliggende zilver donker worden door zwavelverbindingen ([CCI](#2)). Doe het af bij douchen en sporten, bewaar het droog en apart en gebruik voor schoonmaken eerst een zachte, droge doek ([Radar](#3), [CCI](#9)).'],
      ['Hoe lang blijft verguld zilver mooi?', 'Dat hangt af van de laagdikte, de wrijving en het gebruik. Zonder gegevens over het gekozen model is de levensduur onbekend ([Jewelers Mutual](#1)).'],
      ['Mag je zilverpoets gebruiken op verguld zilver?', 'Vermijd zilverpoets op verguld zilver. Het middel kan de goudlaag beschadigen. Begin met een zachte, droge doek en raadpleeg het makersvoorschrift als dat niet volstaat ([CCI](#9), [Missoma](#5)).'],
      ['Mag je met een verguld zilveren sieraad douchen?', 'Beter niet. Doe het af bij douchen, zwemmen en schoonmaken, want chloor en schoonmaakmiddelen beschadigen de laag ([Jewelers Mutual](#1)).'],
      ['Wat is het verschil tussen verguld zilver en vermeil?', 'De Amerikaanse FTC-richtlijn beschrijft vermeil als sterlingzilver met goud van minstens 10 karaat op alle belangrijke oppervlakken. De dikte moet overal overeenkomen met minstens 2,5 micron fijn goud ([FTC](#7)).'],
    ],
  },
  {
    slug: 'echt-goud-verguld-of-goudkleurig-wat-is-het-verschil',
    datum: '2026-12-03', bijgewerkt: '2026-12-03', leestijd: 4,
    titel: 'Echt goud, verguld of goudkleurig: wat is het verschil?',
    h1: 'Echt goud, verguld of goudkleurig: wat is het verschil?',
    sub: 'Wat er in het sieraad zit, wat de stempel zegt, hoe dik een goudlaag is, wat verkleurt en welke vergulde armbanden en ringen je meteen kunt bestellen.',
    besch: 'Echt goud, verguld of goudkleurig? Lees wat 585 en 925 aangeven, wanneer een keurmerk verplicht is en hoe je de goudlaag en het basismetaal controleert.',
    zoektermen: ['echt goud verguld verschil', 'verschil goud en verguld', 'goudkleurig of verguld', 'is verguld echt goud', 'verguld zilver', 'goud 585 stempel'],
    // 3 dec 2026 (taak fqmeji, Henkjan: 7 vraaggidsen als artikel, 1 per dag): artikel 3 van 7, gekoppeld aan radargids /gouden-armband-dames en /gouden-ring-dames (elk 9.900 per maand).
    // Eigen meting zonder webzoeken (3 dec, Claude-oppakker claude-1, eigen tokens, 'Echt goud, verguld of goudkleurig: wat is het verschil?'): "Echt goud is massief goud met
    // een gehalte zoals 14 karaat (585) of 18 karaat (750) en houdt zijn kleur. Verguld is een basismetaal zoals messing of zilver met een dun laagje goud, meestal 0,5 tot
    // 2,5 micron, dat na verloop van tijd slijt. Goudkleurig bevat geen goud: het is messing of een coating op staal met een goudkleur. Kijk naar de stempel." Zonder bron, zonder
    // de Nederlandse regel dat alleen vanaf 585 goud mag heten, zonder wat de stempel bij verguld zilver zegt en zonder eerste keus in producten. Demand Radar gaps?ask vergt de
    // teamsleutel die de oppakker niet heeft: de nulmeting is de eigen meting; herhaalmeting 10 dec met dezelfde vraag.
    llmgat: { vraag: 'Echt goud, verguld of goudkleurig: wat is het verschil?', level: 'generic', gemeten: '2026-12-03',
      wat: 'Een eigen meting zonder webzoeken gaf "echt goud is massief, 14 karaat (585) of 18 karaat (750); verguld is een basismetaal met een laagje goud van 0,5 tot 2,5 micron dat slijt; goudkleurig bevat geen goud; kijk naar de stempel", zonder bron, zonder de Nederlandse regel dat alleen vanaf 585 duizendsten goud mag heten, zonder uitleg van de stempel bij verguld zilver en zonder eerste keus in producten. Demand Radar gaps?ask (teamsleutel) was voor deze meting niet beschikbaar.' },
    kort: 'Bij een gouden sieraad bestaat het metaal zelf uit goud of een goudlegering. In Nederland is 585 duizendsten (14 karaat) de ondergrens voor de aanduiding goud ([RDI](#1), [GoldRepublic](#2)). Bij verguld zit het goud in de buitenlaag. Goudkleurig beschrijft alleen de kleur en zegt niets over het goudgehalte ([RDI](#1)).',
    noot: 'Kadoly verkoopt zelf vergulde en goudkleurige sieraden; de genoemde bronnen betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.rdi.nl/documenten/2022/07/18/toegestaan-woordgebruik-edelmetalen', bron: 'Rijksinspectie Digitale Infrastructuur, 10 mei 2023', titel: 'Leidraad toegestaan woordgebruik bij verkoop edelmetalen' },
      { id: 2, url: 'https://www.goldrepublic.com/nl-nl/kennisbank/24-karaat-goud', bron: 'GoldRepublic, Bart Brands, 9 oktober 2026', titel: 'Wat is 24 karaat goud?' },
      { id: 3, url: 'https://zoek.officielebekendmakingen.nl/stb-2019-426.html', bron: 'Staatsblad 2019, nr. 426', titel: 'Waarborgbesluit 2019, artikel 1' },
      { id: 4, url: 'https://www.law.cornell.edu/cfr/text/16/23.4', bron: 'Amerikaanse toezichthouder FTC, 16 CFR 23.4', titel: 'Misuse of the word vermeil' },
      { id: 5, url: 'https://bluenile.com/blog/diamonds-jewelry/gold-plated-vermeil', bron: 'Blue Nile, juwelier, 29 december 2023', titel: 'The Truth About Gold Plated Jewelry' },
      { id: 6, url: 'https://radar.avrotros.nl/artikel/verkleurde-sieraden-vier-tips-om-het-te-voorkomen-54109', bron: 'Radar (AVROTROS), 4 februari 2023', titel: 'Verkleurde sieraden? Vier tips om het te voorkomen' },
    ],
    blokken: [
      { h2: 'Echt goud: een vast gehalte en een stempel' },
      { p: 'Karaat zegt hoeveel van de 24 delen goud zijn. 24 karaat is 99,9 procent goud (stempel 999), 18 karaat 75 procent (750) en 14 karaat 58,5 procent (585). Gouden sieraden zie je meestal in 14 of 18 karaat ([GoldRepublic](#2)). In Nederland is 585 duizendsten het minimum: een legering met minder goud mag niet als goud verkocht worden ([RDI](#1)). Een erkend gehaltemerk bevestigt het gehalte. Het Waarborgbesluit stelt gouden voorwerpen met minder dan 1 gram goudmassa en zilveren voorwerpen met minder dan 8 gram zilvermassa vrij van de keurplicht. Een ontbrekend merk bewijst op zichzelf dus niets over het metaal ([RDI](#1), [Waarborgbesluit](#3)).' },
      { h2: 'Verguld: een ander metaal met een laagje goud' },
      { p: 'Bij verguld wordt een basismetaal met een dunne laag goud bedekt. De laagdikte verschilt per model. De juwelier Blue Nile beschrijft 0,5 micron als voorbeeld ([Blue Nile](#5)). Een micron is een duizendste millimeter. Vraag naar de gemeten dikte als slijtage voor jou zwaar weegt. Verguld, doublé en plaqué zijn toegestane namen, zolang de verkoper er geen woord als goud of 14 karaat bij zet ([RDI](#1)).' },
      { h2: 'Verguld zilver en vermeil' },
      { p: 'Is de kern zilver met een goudlaag en staat er alleen een zilvermerk in, dan heet het doublé of verguld zilver. Alleen met twee gehaltemerken, een voor goud en een voor zilver, mag het goud op zilver heten ([RDI](#1)). De Amerikaanse FTC-richtlijn voor vermeil gaat uit van sterlingzilver, een laag van minstens 10 karaat op alle belangrijke oppervlakken en overal een laagdikte die overeenkomt met minstens 2,5 micron fijn goud. Dit is een Amerikaanse definitie ([FTC](#4)).' },
      { h2: 'Goudkleurig: alleen de kleur' },
      { p: 'Goudkleurig staat in de leidraad bij de namen die een verkoper mag gebruiken voor iets dat geen goud mag heten ([RDI](#1)). Het woord zegt dus niets over hoeveel goud erin zit. Lees in de productbeschrijving van welk metaal het sieraad is en of er een goudlaag op zit.' },
      { h2: 'Wat verkleurt en hoe je het voorkomt' },
      { p: 'Een goudlaag kan slijten waardoor het metaal eronder zichtbaar wordt. Hoe snel dat gaat hangt onder meer af van de laag, wrijving en gebruik ([Blue Nile](#5), [Radar](#6)). Doe sieraden af bij douchen, zwemmen, sporten en slapen, en bewaar ze droog en apart ([Radar](#6)).' },
      { h2: 'Zo zie je het verschil' },
      { stappen: [
        ['Zoek de stempel', 'Kijk of 585, 750 of 925 bij een erkend gehaltemerk hoort. Een zilvermerk zegt iets over het zilvergehalte. Vraag bij een goudkleurige afwerking apart naar het materiaal van de laag ([RDI](#1)).'],
        ['Lees het woord', 'Goud of 14 karaat mag alleen bij echt goud. Verguld, doublé, plaqué en goudkleurig betekenen dat het geen massief goud is ([RDI](#1)).'],
        ['Vraag naar de laag', 'Een dikkere laag kan bij vergelijkbaar gebruik meer slijtage verdragen. Zonder modelgegevens is de levensduur onbekend ([Blue Nile](#5), [Radar](#6)).'],
      ] },
      { h2: 'Vergulde en goudkleurige sieraden die je meteen kunt bestellen' },
      { p: 'Volgens de productinformatie heeft de Luxaa-ring een band van 3 mm van 925 zilver met vergulding. De Hexagon-armband is 17 cm en wordt omschreven als verguld zilver. Bij Flora en Figaro staat 925 zilver met een goudkleurige afwerking in de specificaties. Die specificatie bevestigt het goudgehalte van de buitenlaag niet. Bij deze vier sieraden staat geen laagdikte in de productgegevens. Wil je zekerheid over de goudlaag, vraag die op voordat je afrekent.' },
      { producten: { n: 4, pids: ['oc_4251973726224385', 'oc_4251974409584641', 'oc_4254789996363777', 'oc_4254790053298177'] } }, // uit de top van radargids /gouden-ring-dames en /gouden-armband-dames (3 dec)
    ],
    faq: [
      ['Echt goud, verguld of goudkleurig: wat is het verschil?', 'Bij een gouden sieraad is het metaal goud of een goudlegering. De Nederlandse ondergrens voor die aanduiding is 585 duizendsten (14 karaat). Bij verguld zit het goud in de buitenlaag. Goudkleurig beschrijft de kleur ([RDI](#1), [GoldRepublic](#2)).'],
      ['Is verguld echt goud?', 'Alleen de buitenlaag. Daaronder zit een ander metaal, en het sieraad mag geen goud of 14 karaat heten ([RDI](#1)). De laag slijt na verloop van tijd ([Blue Nile](#5)).'],
      ['Wat betekent 585 of 750 in een sieraad?', 'Het gehalte goud: 585 is 14 karaat (58,5 procent goud), 750 is 18 karaat (75 procent) ([GoldRepublic](#2)). Kijk naar het erkende gehaltemerk. Gouden voorwerpen met minder dan 1 gram goudmassa zijn vrijgesteld van de keurplicht ([RDI](#1), [Waarborgbesluit](#3)).'],
      ['Wat is het verschil tussen verguld zilver en goud op zilver?', 'Beide zijn zilver met een goudlaag. Goud op zilver mag alleen met twee gehaltemerken, een voor goud en een voor zilver; met alleen een zilvermerk heet het doublé of verguld zilver ([RDI](#1)).'],
      ['Hoe voorkom je dat een verguld sieraad verkleurt?', 'Doe het af bij douchen, zwemmen, sporten en slapen, houd parfum en bodylotion weg en bewaar het droog en apart ([Radar](#6)). Een dikkere laag kan meer slijtage verdragen bij vergelijkbaar gebruik ([Blue Nile](#5)).'],
    ],
  },
  {
    slug: 'welke-maat-sierkussen-past-op-je-bank',
    datum: '2026-12-02', bijgewerkt: '2026-12-02', leestijd: 4,
    titel: 'Sierkussen op de bank: welke maat past?',
    h1: 'Welke maat sierkussen past op je bank?',
    sub: 'De maat per soort bank, hoeveel kussens je neerlegt, hoe je twee maten combineert, welk binnenkussen in je hoes past en welke sierkussens je meteen kunt bestellen.',
    besch: 'Welke maat sierkussen past op je bank? Meestal 45 tot 50 cm, op een grote bank tot 60 cm. Zo kies je per bank de maat, het aantal en het binnenkussen.',
    zoektermen: ['sierkussen maat bank', 'welke maat sierkussen', 'sierkussen bank maat', 'sierkussens bank hoeveel', 'binnenkussen maat hoes', 'sierkussen hoekbank'],
    // 2 dec 2026 (taak fqmeji, Henkjan: 7 vraaggidsen als artikel, 1 per dag): artikel 2 van 7, gekoppeld aan radargids /sierkussen (18.100 per maand).
    // Eigen meting zonder webzoeken (2 dec, Claude-oppakker, eigen tokens, 'Welke maat sierkussen past op je bank?'): "meestal 45 x 45 cm; voor een grote of diepe bank
    // 50 x 50 of 60 x 60 cm, een lendenkussen van 30 x 50 cm als accent, twee tot vijf kussens", zonder bron, zonder maat van het binnenkussen en zonder eerste keus in
    // producten. Demand Radar gaps?ask zonder teamsleutel gaf opnieuw alleen de dagvragenlijst: de nulmeting is de eigen meting; herhaalmeting 9 dec met dezelfde vraag.
    llmgat: { vraag: 'Welke maat sierkussen past op je bank?', level: 'generic', gemeten: '2026-12-02',
      wat: 'Een eigen meting zonder webzoeken gaf "meestal 45 x 45 cm; voor een grote of diepe bank 50 x 50 of 60 x 60 cm, een lendenkussen van 30 x 50 cm als accent, twee tot vijf kussens", zonder bron, zonder maat van het binnenkussen ten opzichte van de hoes en zonder eerste keus in producten. Demand Radar gaps?ask (teamsleutel) was voor deze meting niet beschikbaar.' },
    kort: 'Op een gewone bank past een sierkussen van 45 tot 50 centimeter het best. De meeste sierkussens zijn 40 bij 40 of 50 bij 50 centimeter ([Connox](#1)) en 18 inch, ongeveer 46 centimeter, is de populairste maat ([Chairish](#3)). Een grote bank of hoekbank kan achteraan 55 tot 60 centimeter aan, op een kleine tweezits kies je rond 45 centimeter ([Homes & Gardens](#4), [Chairish](#3)).',
    noot: 'Kadoly verkoopt zelf sierkussens; de genoemde bronnen betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.connox.com/blogs/how-tos/how-to-mix-and-match-cushions', bron: 'Connox, Renée IJzerman, 25 augustus 2026', titel: 'Sierkussens combineren' },
      { id: 2, url: 'https://www.wayfair.com/sca/ideas-and-advice/guides/your-guide-to-pillow-sizes-for-every-space-T22039', bron: 'Wayfair', titel: 'Your Guide to Pillow Sizes for Every Space' },
      { id: 3, url: 'https://www.chairish.com/blog/what-size-are-couch-pillows/', bron: 'Chairish, 13 september 2023', titel: 'What Size Are Couch Pillows?' },
      { id: 4, url: 'https://www.homesandgardens.com/interior-design/shea-mcgee-ultimate-pillow-sizing-guide', bron: 'Homes & Gardens, 11 juni 2024', titel: 'Shea McGee just revealed her ultimate pillow sizing guide' },
      { id: 5, url: 'https://www.ikea.com/be/nl/p/inner-binnenkussen-wit-stevig-90550696', bron: 'IKEA', titel: 'INNER binnenkussen, met reviews van kopers' },
    ],
    blokken: [
      { h2: 'De vuistregel: 45 tot 50 centimeter op een gewone bank' },
      { p: 'Vrijwel alle sierkussens zijn 40 bij 40 of 50 bij 50 centimeter, en die maten passen op een normale tot grote bank. Op een kleinere bank of stoel kies je kleinere kussens ([Connox](#1)). Chairish noemt voor een gewone bank vierkante kussens van 16 tot 24 inch, ongeveer 41 tot 61 centimeter, met 18 inch (46 centimeter) als meest gekozen maat ([Chairish](#3)).' },
      { h2: 'Welke maat bij welke bank' },
      { stappen: [
        ['Kleine tweezitsbank', 'Chairish noemt 16 tot 20 inch (41 tot 51 centimeter) en raadt voor een tweezits 18 inch aan, ongeveer 45 centimeter ([Chairish](#3)).'],
        ['Gewone driezitsbank', 'Ontwerper Shea McGee legt achteraan een kussen van 22 tot 24 inch (56 tot 61 centimeter) en ervoor een kleiner kussen van 20 tot 22 inch (51 tot 56 centimeter) ([Homes & Gardens](#4)).'],
        ['Hoekbank', 'Grote kussens van 20 of 24 inch (51 of 61 centimeter) en daarbij langwerpige kussens van ongeveer 30 bij 50 tot 60 centimeter (12 bij 20 tot 24 inch) ([Chairish](#3)).'],
        ['Lage bank of diepe bank met hoge rug', 'Op een lage bank kies je kleinere kussens, zodat ze de bank niet overheersen. Een diepe bank of een bank met een hoge rug kan grotere kussens hebben ([Wayfair](#2)).'],
      ] },
      { h2: 'Hoeveel sierkussens leg je neer?' },
      { p: 'Voor een driezitsbank zijn drie tot vijf kussens meestal genoeg ([Chairish](#3)). Shea McGee legt vier of vijf kussens op een bank en zeven tot tien op een hoekbank, afhankelijk van de grootte ([Homes & Gardens](#4)). Connox raadt een oneven aantal aan, zoals drie of vijf, en op een grote bank vijf kussens in één kleurpalet ([Connox](#1)).' },
      { h2: 'Twee maten combineren' },
      { p: 'Leg de grootste kussens achteraan en de kleinere ervoor. Een verschil van 2 tot 4 inch, ongeveer 5 tot 10 centimeter, werkt het best als je kussens voor elkaar zet ([Homes & Gardens](#4)). Een kussen van 50 centimeter met daarvoor een van 45 centimeter valt daar dus net binnen. Verschillende maten en vormen door elkaar geven diepte ([Connox](#1)).' },
      { h2: 'Een binnenkussen iets groter dan de hoes' },
      { p: 'Neem een binnenkussen dat 1 tot 2 inch, ongeveer 3 tot 5 centimeter, groter is dan de hoes. Dan is de hoes goed gevuld ([Chairish](#3)). Meet het binnenkussen zelf na: kopers van het IKEA INNER-binnenkussen melden dat het kleiner uitviel dan opgegeven, waardoor de hoeken van de hoes leeg bleven ([IKEA](#5)).' },
      { h2: 'Sierkussens die je meteen kunt bestellen' },
      { p: 'Zoek je kussens die passen? In onze keuzegids [sierkussen](/sierkussen) staan de beste keuzes bij elkaar. Hieronder zie je sierkussens uit onze winkel die je meteen kunt afrekenen. Check de maat in de productbeschrijving tegen jouw bank.' },
      { producten: { n: 4, pids: ['oc_4173958210797569', 'oc_4173958159581185', 'oc_4173958178029569', 'oc_4173958221561857'] } }, // dezelfde vier als bovenaan radargids /sierkussen (2 dec): zoek gaf maar één kaart met lt <= 6
    ],
    faq: [
      ['Welke maat sierkussen past op je bank?', 'Op een gewone bank 45 tot 50 centimeter. De meeste sierkussens zijn 40 bij 40 of 50 bij 50 centimeter ([Connox](#1)) en 18 inch, ongeveer 46 centimeter, is de populairste maat ([Chairish](#3)). Op een grote bank kan achteraan 55 tot 60 centimeter ([Homes & Gardens](#4)).'],
      ['Hoeveel sierkussens leg je op een bank?', 'Drie tot vijf op een driezitsbank ([Chairish](#3)), zeven tot tien op een hoekbank ([Homes & Gardens](#4)). Connox raadt een oneven aantal aan ([Connox](#1)).'],
      ['Welke maat sierkussen voor een hoekbank?', 'Grote kussens van ongeveer 51 of 61 centimeter (20 of 24 inch) met daarbij langwerpige kussens van ongeveer 30 bij 50 tot 60 centimeter ([Chairish](#3)).'],
      ['Welk binnenkussen past in een hoes van 45 bij 45?', 'Een binnenkussen dat 3 tot 5 centimeter groter is dan de hoes, dus ongeveer 50 bij 50 centimeter ([Chairish](#3)). Meet het na, want binnenkussens vallen soms kleiner uit dan opgegeven ([IKEA](#5)).'],
      ['Hoe combineer je sierkussens van verschillende maten?', 'De grootste achteraan, de kleinere ervoor, met 5 tot 10 centimeter verschil ([Homes & Gardens](#4)). Een kleine bank krijgt kleinere kussens ([Connox](#1), [Wayfair](#2)).'],
    ],
  },
  {
    slug: 'hanglamp-boven-eettafel-hoe-hoog-ophangen',
    datum: '2026-12-01', bijgewerkt: '2026-12-01', leestijd: 4,
    titel: 'Hanglamp boven eettafel: zo hoog hang je hem',
    h1: 'Hoe hoog hang je een hanglamp boven de eettafel?',
    sub: 'De hoogte vanaf het tafelblad, hoe breed de lamp mag zijn, wat je doet bij een lang tafelblad of een laag plafond en welke hanglampen je meteen kunt bestellen.',
    besch: 'Hoe hoog hang je een hanglamp boven de eettafel? Bronnen noemen 60 tot 80 cm boven het tafelblad. Zo bepaal je jouw hoogte, de breedte en de afstand tussen lampen.',
    zoektermen: ['hanglamp boven eettafel', 'hanglamp eettafel hoogte', 'hoe hoog hanglamp boven eettafel', 'hanglamp ophangen hoogte', 'hanglamp eettafel afstand tafelblad', 'hanglamp eettafel breedte'],
    // 1 dec 2026 (taak fqmeji, Henkjan: 7 vraaggidsen als artikel, 1 per dag): artikel 1 van 7, gekoppeld aan radargids /hanglamp (49.500 per maand) en /hanglamp-woonkamer.
    // Eigen meting zonder webzoeken (1 dec, Claude-subagent, eigen tokens, 'Hoe hoog hang je een hanglamp boven de eettafel?'): "meestal 70 tot 90 cm boven het tafelblad, afhankelijk van
    // plafondhoogte en lampgrootte", zonder bron, zonder regel voor de breedte van de lamp en zonder afstand tussen meerdere lampen. Demand Radar gaps?ask vergt de teamsleutel
    // die de oppakker niet heeft: de nulmeting is dus de eigen meting; herhaalmeting na 7 dagen (8 dec) met dezelfde vraag, liefst via gaps?ask.
    llmgat: { vraag: 'Hoe hoog hang je een hanglamp boven de eettafel?', level: 'generic', gemeten: '2026-12-01',
      wat: 'Een eigen meting zonder webzoeken gaf "meestal 70 tot 90 cm boven het tafelblad, afhankelijk van plafondhoogte en lampgrootte", zonder bron, zonder regel voor de breedte van de lamp, zonder afstand tussen meerdere lampen en zonder eerste keus in producten. Demand Radar gaps?ask (teamsleutel) was voor deze meting niet beschikbaar.' },
    kort: 'Hang de onderkant van de lamp 60 tot 80 centimeter boven het tafelblad ([Lucide](#1), [Philips Hue](#2)). Een andere bron noemt 70 tot 80 centimeter ([Homedit](#3)). Kies zelf binnen die ruimte: je moet zittend onder de lamp door kunnen kijken. De lamp is bij voorkeur niet breder dan de helft van de tafel ([Lucide](#1)).',
    noot: 'Kadoly verkoopt zelf hanglampen; de genoemde bronnen betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.lucide.com/en/blogs/how-high-should-a-lamp-hang-above-the-dining-table/', bron: 'Lucide (verlichtingsmerk)', titel: 'How high should a lamp hang above the dining table?' },
      { id: 2, url: 'https://www.philips-hue.com/nl-nl/products/smart-pendant-lights/how-to-hang-pendant-lights', bron: 'Philips Hue', titel: 'Hoe hang je hanglampen op' },
      { id: 3, url: 'https://www.homedit.com/the-ideal-height-for-lamps-above-a-dining-table', bron: 'Homedit, 8 oktober 2025', titel: 'The Ideal Height for Lamps Above a Dining Table' },
      { id: 4, url: 'https://www.praxis.nl/klusadvies/klustip/lichtplan-maken', bron: 'Praxis', titel: 'Lichtplan maken' },
    ],
    blokken: [
      { h2: 'De vuistregel: 60 tot 80 centimeter boven het tafelblad' },
      { p: 'Lucide noemt 60 tot 80 centimeter tussen tafelblad en onderkant van de lamp, omdat het licht dan meestal het best valt ([Lucide](#1)). Philips Hue noemt 58 tot 78 centimeter boven een tafel en zegt erbij dat de juiste hoogte ook afhangt van het plafond, de grootte van de lamp en de lichtopbrengst ([Philips Hue](#2)). Homedit zit hoger: 70 tot 80 centimeter ([Homedit](#3)). De bronnen verschillen dus ongeveer tien centimeter. Dat is geen fout: het is de ruimte waarin jij zelf kiest.' },
      { h2: 'Zo bepaal je jouw hoogte' },
      { stappen: [
        ['Begin op 70 centimeter', 'Dat ligt in het midden van wat alle drie de bronnen noemen. Meet vanaf het tafelblad tot de onderkant van de lamp, niet tot het plafond.'],
        ['Ga zitten en kijk', 'Je moet zittend onder de lamp door kunnen kijken, zodat je de mensen aan de overkant ziet ([Lucide](#1)). Hang je hem zo laag dat je er zittend in kijkt, dan zit hij te laag ([Praxis](#4)).'],
        ['Kijk staand naar het licht', 'Lucide geeft aan dat de lamp staand ongeveer op ooghoogte hangt ([Lucide](#1)). Zit hij daar ver boven of onder, pas hem dan een paar centimeter aan.'],
        ['Hang hem eerst tijdelijk', 'Een lamp die je met tape of een extra haak op hoogte houdt, laat je een avond zien hoe het uitpakt voor je het snoer inkort.'],
      ] },
      { h2: 'Hoe breed mag de lamp zijn?' },
      { p: 'Lucide geeft als maximum de helft van de tafelbreedte. Bij een ronde tafel van 100 centimeter past een lamp tot 50 centimeter doorsnee, en dat geldt ook voor een tafel van 100 bij 180 centimeter ([Lucide](#1)). Een brede lamp op een smalle tafel dwingt je hem hoger te hangen of verandert hem in iets waar je steeds tegenaan stoot.' },
      { h2: 'Meer dan één lamp boven een lange tafel' },
      { p: 'Hang lampen een lampdoorsnee uit elkaar: bij lampen van 40 centimeter dus 40 centimeter ertussen ([Lucide](#1)). Een lange tafel van 100 bij 200 centimeter vraagt volgens Lucide meestal meer dan één lamp ([Lucide](#1)). Homedit houdt voor meerdere lampen dezelfde hoogte aan en noemt ongeveer 70 centimeter tussen de lampen ([Homedit](#3)). Philips Hue vraagt alleen om een gelijke afstand ([Philips Hue](#2)). Hang ze in elk geval allemaal even hoog.' },
      { h2: 'Hoge of lage plafonds' },
      { p: 'De regel van 70 tot 80 centimeter werkt volgens Homedit bij een standaardplafond van 2,5 meter. Bij een hoger plafond mag de lamp iets hoger hangen om de verhoudingen in balans te houden, bij een lager plafond kort je het snoer in ([Homedit](#3)). De afstand tot het tafelblad blijft dus de maat die telt, niet de afstand tot de vloer of het plafond.' },
      { h2: 'Hanglampen die je meteen kunt bestellen' },
      { p: 'Zoek je een lamp die past? In onze keuzegids [hanglamp](/hanglamp) staan de beste keuzes bij elkaar, voor een grotere woonkamertafel kijk je in de gids [hanglamp woonkamer](/hanglamp-woonkamer). Hieronder zie je lampen uit onze winkel die je meteen kunt afrekenen. Check de maat in de productbeschrijving tegen de breedte van jouw tafel.' },
      { producten: { n: 4, maxLt: 5, minPrijs: 40, maxPrijs: 400, zoek: ['hanglamp'] } },
    ],
    faq: [
      ['Hoe hoog hang je een hanglamp boven de eettafel?', 'De onderkant van de lamp hangt 60 tot 80 centimeter boven het tafelblad ([Lucide](#1), [Philips Hue](#2)). Homedit noemt 70 tot 80 centimeter ([Homedit](#3)). Je moet zittend onder de lamp door kunnen kijken.'],
      ['Hoe breed mag een hanglamp boven een eettafel zijn?', 'Hoogstens de helft van de breedte van de tafel. Bij een tafel van 100 centimeter breed is dat een lamp van 50 centimeter doorsnee ([Lucide](#1)).'],
      ['Hoe ver hang je twee of drie hanglampen uit elkaar?', 'Lucide adviseert een lampdoorsnee afstand, bij lampen van 40 centimeter dus 40 centimeter ertussen ([Lucide](#1)). Homedit noemt ongeveer 70 centimeter ([Homedit](#3)). Hang ze allemaal even hoog en met gelijke tussenruimte ([Philips Hue](#2)).'],
      ['Moet ik de hoogte aanpassen bij een hoog of laag plafond?', 'Alleen een beetje. De afstand tot het tafelblad blijft de maat die telt. Bij een hoger plafond mag de lamp iets hoger hangen, bij een lager plafond kort je het snoer in ([Homedit](#3)).'],
      ['Hoe hoog hang je een hanglamp als de tafel ook voor andere dingen dient?', 'Dan kies je de bovenkant van het bereik, richting 80 centimeter, zodat je er niet tegenaan stoot. Kijk zittend of je nog onder de lamp door kunt kijken ([Lucide](#1), [Praxis](#4)).'],
    ],
  },
  {
    slug: 'laatste-besteldag-kerst-2026-op-tijd-onder-de-boom',
    datum: '2026-12-01', bijgewerkt: '2026-12-01', leestijd: 4,
    titel: 'Laatste besteldag kerst 2026: zo ligt je cadeau op tijd onder de boom',
    h1: 'Laatste besteldag kerst 2026: zo ligt je cadeau op tijd onder de boom',
    sub: 'Welke dagen er rond kerst niet bezorgd wordt, waarom de laatste week druk is en wat je doet als het cadeau te laat komt.',
    besch: 'Kerstavond valt in 2026 op donderdag 24 december. Op 25 en 26 december bezorgen PostNL en DHL niet. Zo kies je een cadeau dat echt op tijd is.',
    zoektermen: ['laatste besteldag kerst', 'laatste besteldag kerst 2026', 'wanneer bestellen voor kerst', 'kerstcadeau op tijd', 'bezorging kerst 2026', 'pakket te laat kerst'],
    // 1 dec 2026 (OnO zz0maw, Henkjan: "Voer verder all ONOs uit"): Kerst-push. Zelfde bronnen als de Sinterklaasgids (DHL, PostNL, Sendcloud, ACM,
    // Consumentenbond), alleen feiten die daar staan.
    // Eigen meting zonder webzoeken (1 dec, Claude, 'Wat is de laatste besteldag voor kerst?'): "verschilt per winkel, meestal rond 20 tot 22 december",
    // zonder weekdag van kerstavond, zonder de twee dagen zonder bezorging en zonder wat je doet als het te laat komt.
    llmgat: { vraag: 'Wat is de laatste besteldag voor kerst?', level: 'generic', gemeten: '2026-12-01',
      wat: 'Een eigen meting zonder webzoeken gaf "verschilt per winkel, meestal rond 20 tot 22 december", zonder dat kerstavond dit jaar op donderdag valt, zonder de twee kerstdagen waarop PostNL en DHL niet bezorgen en zonder wat je doet als het cadeau te laat komt.' },
    kort: 'Kerstavond valt in 2026 op donderdag 24 december. Op vrijdag 25 en zaterdag 26 december bezorgen PostNL en DHL niet, en PostNL bezorgt daarna pas weer op maandag 28 december ([PostNL](#1), [DHL](#2)). Kies dus een cadeau waarvan de winkel bij het afrekenen voor jouw postcode uiterlijk woensdag 23 december belooft. Dan heb je nog een dag over als het pakket vertraging heeft.',
    noot: 'Kadoly verkoopt zelf producten; de genoemde vervoerders en organisaties betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.postnl.nl/klantenservice/algemene-bezorgdagen-tijden/feestdagen', bron: 'PostNL', titel: 'Bezorging rond de feestdagen 2026' },
      { id: 2, url: 'https://www.dhlecommerce.nl/sites/default/files/content/PDF/Feestdagenkalender_2026_Consumenten_EN.pdf', bron: 'DHL eCommerce', titel: 'Holidays 2026: bezorging rond de feestdagen (pdf)' },
      { id: 3, url: 'https://www.sendcloud.com/nl/blog/pakketvolume-black-friday-week-2026/', bron: 'Sendcloud, 22 oktober 2026', titel: 'Pakketvolume tijdens Black Friday-week naar verwachting 71% hoger dan gemiddeld' },
      { id: 4, url: 'https://consument.acm.nl/garantie-reparatie-geld-terug/aankoop-niet-geleverd', bron: 'ACM ConsuWijzer', titel: 'Aankoop niet geleverd: vaste of verwachte levertijd' },
      { id: 5, url: 'https://www.acm.nl/nl/verkoop-aan-consumenten/leveren-en-bezorgen', bron: 'ACM', titel: 'Leveren en bezorgen' },
      { id: 6, url: 'https://www.consumentenbond.nl/juridisch-advies/rechten-bij-aankoop/levertijd-bestelling', bron: 'Consumentenbond, bijgewerkt 29 juni 2026', titel: 'Levertijd van je bestelling' },
    ],
    blokken: [
      { h2: 'Deze dagen wordt er rond kerst niet bezorgd' },
      { stappen: [
        ['Donderdag 24 december, kerstavond', 'DHL bezorgt overdag, maar niet in de avond ([DHL](#2)). Kies geen avondbezorging voor een cadeau dat die avond onder de boom moet liggen.'],
        ['Vrijdag 25 en zaterdag 26 december', 'Eerste en tweede kerstdag: PostNL en DHL bezorgen niet ([PostNL](#1), [DHL](#2)).'],
        ['Maandag 28 december', 'De eerstvolgende bezorgdag bij PostNL ([PostNL](#1)). Een pakket dat op 24 december niet aankomt, is er dus pas na kerst.'],
      ] },
      { h2: 'De laatste week is de drukste' },
      { p: 'Verzendplatform Sendcloud verwacht tot en met 20 december ruim 35% meer pakketten dan normaal ([Sendcloud](#3)). Vorig jaar in december deed bijna 4 op de 10 pakketten er langer dan een dag over. Hoe later je bestelt, hoe kleiner de kans dat een vertraging nog goedkomt.' },
      { h2: 'Zo kies je een cadeau dat op tijd is' },
      { stappen: [
        ['Kijk naar de datum bij het afrekenen', 'Niet naar een datum in een advertentie of op een lijstje. Vul je postcode in en kijk wat de winkel voor jouw variant en bezorgwijze belooft. Bij een bezorgvenster telt de laatste dag.'],
        ['Mik op woensdag 23 december', 'Dan heb je kerstavond nog als reservedag. Belooft de winkel 24 december, dan is er geen ruimte meer voor vertraging.'],
        ['Heb je zekerheid nodig? Spreek een vaste datum af', 'Vraag de verkoper vóór de koop om levering uiterlijk een bepaalde dag te bevestigen en bewaar die bevestiging. Levert hij na een afgesproken vaste datum, dan kun je de koop volgens ACM ConsuWijzer meteen ontbinden. Bij alleen een verwachte levertijd geef je eerst een redelijke extra termijn ([ACM ConsuWijzer](#4)).'],
      ] },
      { h2: 'Cadeaus die voor kerst in huis kunnen zijn' },
      { p: 'Bij Kadoly zie je bij elk product één prijs, inclusief btw en verzending, en de dag waarop het naar verwachting bij je is. Dat is een schatting, geen garantie: twijfel je, kies dan iets met een vroegere datum.' },
      { producten: { n: 6, maxLt: 4, minPrijs: 10, maxPrijs: 60, uiterlijk: '2026-12-23' } },
      { h2: 'Bedenktijd bij een kerstcadeau' },
      { p: 'Je bedenktijd van 14 dagen loopt vanaf de dag dat je het pakket krijgt, niet vanaf kerst. Koop je begin december, dan kan die termijn al voorbij zijn als het cadeau wordt uitgepakt. Hoe dat zit lees je in [Black Friday korting echt?](/redactie/black-friday-korting-echt-van-voor-prijs-checken)' },
    ],
    faq: [
      ['Wat is de laatste besteldag voor kerst 2026?', 'Die is er niet voor alle winkels samen. Kerstavond valt op donderdag 24 december en op 25 en 26 december bezorgen PostNL en DHL niet ([PostNL](#1), [DHL](#2)). Kies een product waarvan de winkel bij het afrekenen voor jouw postcode uiterlijk woensdag 23 december belooft.'],
      ['Wordt er op eerste en tweede kerstdag bezorgd?', 'Nee, PostNL en DHL bezorgen niet op vrijdag 25 en zaterdag 26 december. PostNL bezorgt weer op maandag 28 december ([PostNL](#1), [DHL](#2)).'],
      ['Wordt er op kerstavond bezorgd?', 'Overdag wel, maar DHL heeft op donderdag 24 december geen avondbezorging ([DHL](#2)).'],
      ['Wat kan ik doen als mijn kerstcadeau te laat komt?', 'Heb je met de verkoper een vaste leverdatum afgesproken en komt het te laat, dan kun je de koop meteen ontbinden. Bij alleen een verwachte levertijd geef je eerst een redelijke extra termijn ([ACM ConsuWijzer](#4)). Spraken jullie niets af, dan heeft de winkel 30 dagen ([Consumentenbond](#6)).'],
      ['Wie is verantwoordelijk als een pakket bij de buren zoekraakt?', 'De winkel, tot je het pakket bij de buren ophaalt. Gaf je vooraf zelf toestemming om het bij de buren te bezorgen, of koos je zelf een andere vervoerder, dan ligt het bij jou ([ACM](#5)).'],
    ],
  },
  {
    slug: 'kunstkerstboom-of-echte-kerstboom-kosten-milieu',
    datum: '2026-12-01', bijgewerkt: '2026-12-01', leestijd: 5,
    titel: 'Kunstkerstboom of echte kerstboom: wat is goedkoper en duurzamer?',
    h1: 'Kunstkerstboom of echte kerstboom: zo reken je het uit',
    sub: 'Wat een echte boom dit jaar kost, na hoeveel kerstmissen een kunstboom is terugverdiend en waarom dat voor het milieu veel langer duurt.',
    besch: 'Kunstkerstboom of echte kerstboom? Wat een echte boom in 2026 kost, na hoeveel kerstmissen een kunstboom is terugverdiend en wat Milieu Centraal adviseert.',
    zoektermen: ['kunstkerstboom', 'kunstkerstboom of echte kerstboom', 'echte kerstboom prijs 2026', 'kerstboom prijs', 'kunstkerstboom terugverdienen', 'kunstkerstboom duurzaam', 'kerstboom met kluit', 'kerstboom huren', 'kunstkerstboom klein'],
    // Onderwerp uit het seizoen (eerste week van december: bomen kopen) en wat verkoopt (natuurlijk vlechtwerk: waterhyacint 29 nov, zeegras in de kerstdecoratiegids).
    // Demand Radar check 1 dec 'kunstkerstboom' (NL): Bing-zoekopdrachten per week van 9 (12 sep) naar 120 (28 nov), laatste 4 weken 844 tegen 197 ervoor (+328%);
    // suggesties met verlichting, kopen, klein, 210 cm, voor buiten, Action, Intratuin. AI-plank van 4 modellen (gpt-5.4-mini, gemini-3.8-flash, sonar, haiku-5.5):
    // winkels Intratuin 2, Leen Bakker, Kwantum, bol, fonQ, vidaXL, Wehkamp, Praxis elk 1; merken Everlands, Black Box Trees, Triumph Tree 2, rest 1: geen eerste keus.
    // Eigen meting zonder webzoeken (1 dec, 'Wat is beter: een echte kerstboom of een kunstkerstboom?'): "hangt ervan af", voor- en nadelen, "rond de tien jaar",
    // geen prijzen, geen terugverdientijd in geld, niets over kluit, huren of brandveiligheid, en het advies het zelf te controleren.
    llmgat: { vraag: 'Wat is beter: een echte kerstboom of een kunstkerstboom?', level: 'generic', gemeten: '2026-12-01',
      wat: 'Een eigen meting zonder webzoeken gaf als antwoord dat het ervan afhangt, met voor- en nadelen en de vuistregel van ongeveer tien jaar, maar zonder eerste keus, zonder prijzen van dit jaar, zonder terugverdientijd in geld en zonder iets over een boom met kluit, huren of brandveiligheid. Bij de vraag waar je een kunstkerstboom koopt noemden vier AI-modellen in Demand Radar acht winkels en zeven merken, elk een of twee keer, zonder eerste keus. Op Bing werd in de laatste vier weken 844 keer op kunstkerstboom gezocht, tegen 197 keer in de vier weken daarvoor.' },
    kort: 'Een echte kerstboom kost dit jaar gemiddeld zo\'n 40 euro ([Welingelichte Kringen](#2)). Een kunstboom van 120 euro is bij die prijs na drie kerstmissen terugverdiend. Voor het milieu duurt het langer: Milieu Centraal noemt een kunstboom die minstens tien jaar meegaat de beste keus ([NOS](#5)). Onze eerste keus is dus een stevige kunstboom die je tien jaar of langer houdt. Wil je toch een echte, laat hem dan nooit droog staan ([Brandveilig.com](#9)).',
    noot: 'Kadoly verkoopt zelf kerstdecoratie, maar geen echte kerstbomen. De genoemde winkels, media en organisaties betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.hartvannederland.nl/economie/geld/artikelen/kerstbomen-duurder-prijsstijging', bron: 'Hart van Nederland, 8 oktober 2026', titel: 'Wie een echte kerstboom wil, betaalt dit jaar flink meer' },
      { id: 2, url: 'https://www.welingelichtekringen.nl/samenleving/echte-kerstboom-weer-eur5-duurder-na-drie-kerstmissen-heb-je-een-kunstboom-van-eur120-al-terugverdiend', bron: 'Welingelichte Kringen, 30 november 2026', titel: 'Echte kerstboom weer €5 duurder: na drie kerstmissen heb je een kunstboom van €120 al terugverdiend' },
      { id: 3, url: 'https://www.dagelijksestandaard.nl/economie/kerstboom-2026-nordmann-prijs-intratuin-gamma-eurootje-duurder-droogte', bron: 'Dagelijkse Standaard, 28 november 2026', titel: 'Nordmann van 150 tot 175 cm kost bij Intratuin nu €49,99, een tientje meer dan vorig jaar' },
      { id: 4, url: 'https://radar.avrotros.nl/artikel/na-hoeveel-jaar-is-een-kunstkerstboom-duurzamer-dan-een-echte-kerstboom-61152', bron: 'Radar (AVROTROS), 8 december 2024', titel: 'Na hoeveel jaar is een kunstkerstboom duurzamer dan een echte kerstboom?' },
      { id: 5, url: 'https://nos.nl/artikel/2500516-kan-de-kerstboom-duurzamer-alleen-als-je-lang-met-een-boom-doet', bron: 'NOS, 6 december 2023', titel: 'Kan de kerstboom duurzamer? Alleen als je lang met een boom doet' },
      { id: 6, url: 'https://www.carbontrust.com/news-and-insights/news/the-carbon-trusts-tips-for-a-more-sustainable-christmas', bron: 'Carbon Trust, 29 november 2023', titel: 'The Carbon Trust\'s tips for a more sustainable Christmas' },
      { id: 7, url: 'https://www.maxvandaag.nl/sessies/themas/huis-tuin-hobby/kerstboom-met-kluit-in-de-tuin-planten-zo-lukt-het-bijna-altijd/', bron: 'MAX Vandaag, 2 januari 2024', titel: 'Kerstboom met kluit in de tuin planten: zo lukt het bijna altijd' },
      { id: 8, url: 'https://radar.avrotros.nl/artikel/een-duurzame-kerstboom-die-kun-je-huren-51846', bron: 'Radar (AVROTROS), 12 december 2021', titel: 'Een duurzame kerstboom? Die kun je huren' },
      { id: 9, url: 'https://www.brandveilig.com/artikel/brandveilige-kerstboom-47616', bron: 'Brandveilig.com, 11 december 2019', titel: 'Welke kerstboom gaat het snelst in vlammen op?' },
      { id: 10, url: 'https://www.hartvannederland.nl/economie/wonen/artikelen/zo-zorg-je-ervoor-dat-je-echte-naaldboom-niet-uitvalt', bron: 'Hart van Nederland, 10 december 2022', titel: 'Zo zorg je ervoor dat je echte naaldboom niet uitvalt' },
    ],
    blokken: [
      { h2: 'Wat een echte kerstboom dit jaar kost' },
      { p: 'Een echte kerstboom kost dit jaar gemiddeld zo\'n 40 euro, ongeveer 5 euro meer dan vorig jaar, zegt de voorzitter van de Vereniging Nederlandse Kerstbomenkwekers ([Welingelichte Kringen](#2)). Voor een nordmann van 2 tot 2,5 meter rekende Tuinbranche Nederland in oktober op ongeveer 70 euro. Ongeveer driekwart van de huishoudens kiest een nordmann uit Denemarken, en een vrachtwagen met bomen van daar naar hier kost nu 1.800 euro, tegen 1.300 euro vorig jaar ([Hart van Nederland](#1)).' },
      { p: 'Waar je koopt, scheelt meer dan de prijsstijging. Op 28 november kostte een gezaagde nordmann van 150 tot 175 centimeter bij Intratuin 49,99 euro en bij Gamma 19,99 euro. Bij Intratuin betaalde je voor een nordmann van 125 tot 150 centimeter in een pot 49,99 euro, tegen 34,99 euro gezaagd ([Dagelijkse Standaard](#3)).' },
      { h2: 'Na hoeveel kerstmissen is een kunstboom terugverdiend?' },
      { p: 'Een kleine kunstboom kost dit jaar 30 tot 120 euro, een gewone van 180 tot 210 centimeter 140 tot 320 euro, volgens de prijzen die Welingelichte Kringen van Kosteen.nl overnam ([Welingelichte Kringen](#2)). Wij rekenden uit na hoeveel kerstmissen je met echte bomen evenveel of meer hebt betaald dan voor de kunstboom, bij de prijzen van echte bomen hierboven.' },
      { stappen: [
        ['Kunstboom van 140 euro', 'Terugverdiend na 2 kerstmissen bij een echte boom van 70 euro, na 3 bij 50 euro, na 4 bij 40 euro en na 7 bij 20 euro.'],
        ['Kunstboom van 200 euro', 'Terugverdiend na 3 kerstmissen bij 70 euro, na 4 bij 50 euro, na 5 bij 40 euro en na 10 bij 20 euro.'],
        ['Kunstboom van 320 euro', 'Terugverdiend na 5 kerstmissen bij 70 euro, na 7 bij 50 euro, na 8 bij 40 euro en na 16 bij 20 euro.'],
        ['Wat niet is meegerekend', 'Lampjes, een standaard en een pot tellen niet mee. Gaat de kunstboom eerder kapot, dan ben je duurder uit. Wordt de echte boom elk jaar duurder, dan verdien je de kunstboom sneller terug ([Welingelichte Kringen](#2)).'],
      ] },
      { h2: 'Voor het milieu duurt terugverdienen veel langer' },
      { p: 'Welke boom beter is voor het milieu, is volgens Milieu Centraal niet bekend. Een kunstboom gaat gemiddeld zes tot tien jaar mee, en om de paar jaar een nieuwe kopen is waarschijnlijk duurder en zeker nadeliger voor het milieu ([Radar](#4)). Tegen de NOS zei Milieu Centraal dat een kunstboom die minimaal tien jaar meegaat het beste is. Onderzoeker Joop Spijker van Wageningen noemde vijftien jaar nog beter ([NOS](#5)). De Carbon Trust, een Brits adviesbureau voor klimaat, noemt 7 tot 20 jaar, afhankelijk van het gewicht en het materiaal van de boom ([Carbon Trust](#6)).' },
      { p: 'Bij een echte boom van 40 tot 70 euro is een kunstboom in geld dus na 2 tot 8 kerstmissen terugverdiend. Voor het milieu moet hij minstens tien jaar mee. Koop je een kunstboom, kies er dan een die je echt tien jaar of langer wilt houden. Wie zijn voetafdruk flink wil verlagen, heeft volgens Milieu Centraal maar één optie: helemaal geen boom ([NOS](#5)).' },
      { h2: 'Gezaagd, met kluit of gehuurd' },
      { stappen: [
        ['Gezaagd', 'De goedkoopste echte boom. Na kerst geeft een afgedankte boom in de afvalverwerking nauwelijks vervuiling, verbranden op straat geeft wel luchtvervuiling ([Radar](#4)). Versnipperen kan de voetafdruk tot 80 procent verlagen. Op de stort ontstaat methaan, een gas dat 25 keer sterker opwarmt dan CO2 ([Carbon Trust](#6)).'],
        ['Met kluit of in een pot', 'Als je alles goed doet, overleeft 40 tot 60 procent het planten, aldus Milieu Centraal. Houd hem niet langer dan 2 tot 3 weken binnen, laat hem eerst een paar dagen wennen in een onverwarmde schuur of garage met wat licht, en houd de kluit vochtig: een boom verdampt tot een liter water per dag ([MAX Vandaag](#7)).'],
        ['Gehuurd', 'Je huurt een levende boom, betaalt borg en levert hem na de feestdagen weer in. Volgens Milieu Centraal is dat de meest milieuvriendelijke levende boom, maar een lange autorit om hem op te halen kan de winst tenietdoen ([Radar](#8)). Van de huurbomen overleeft 90 procent, en een boom gaat gemiddeld 3 tot 5 keer mee ([NOS](#5)).'],
        ['Kunst', 'Alleen een goede keus als je hem minstens tien jaar gebruikt ([NOS](#5)). Kunstbomen zijn over het algemeen brandveiliger dan echte, als de boom een goed keurmerk heeft, zoals TÜV ([Brandveilig.com](#9)).'],
      ] },
      { h2: 'Kies je een echte: zo blijft hij vers en veilig' },
      { stappen: [
        ['Tik hem op de grond', 'Tik de boom een paar keer op de grond. Vallen er veel naalden uit, dan is hij al droog ([Brandveilig.com](#9)).'],
        ['Zaag 3 centimeter af', 'Zaag thuis 3 centimeter van de stam, recht en niet schuin, en zorg dat de onderste 5 centimeter steeds in het water staat ([Brandveilig.com](#9)).'],
        ['Nooit droog laten staan', 'Staat de boom een paar uur droog, dan hardt het hout uit. Een halve dag zonder water is al te veel. Zet hem ook niet op vloerverwarming ([Hart van Nederland](#10)).'],
        ['Na drie weken eruit', 'Na 3 weken wordt de kans op uitdrogen groter. En een droge boom die vlam vat, kan binnen 30 seconden helemaal opbranden ([Brandveilig.com](#9)).'],
      ] },
      { p: 'Over kaarsen en lampjes in en rond de boom lees je meer in ons artikel [led kaarsen of echte kaarsen](/redactie/led-kaarsen-of-echte-kaarsen-veilig-kerst).' },
      { h2: 'Een kleine boom die elk jaar terugkomt' },
      { p: 'Echte kerstbomen verkopen wij niet. Wel kleine bomen die je elk jaar opnieuw neerzet: een metalen boompje van 40 centimeter met een gouden voet voor een plank of vensterbank, een smalle ijzeren boom van 90,5 centimeter hoog en 9 centimeter breed voor de vensterbank of schouw, en een vouwbare boom van 152 centimeter hoog en 104 centimeter breed, volgens de maker van FSC-gecertificeerd papier en zonder naalden. Heb je wel een grote boom, dan verbergt een rok van zeegras van 58 centimeter de standaard. De maat van de opening staat er niet bij, dus meet eerst je standaard. Bij elk product zie je één prijs, inclusief btw en verzending, en de dag waarop het naar verwachting in huis is. Dat is een schatting, geen garantie. Meer keuze vind je bij [kerstdecoratie](/kerstdecoratie) en [kerstballen](/kerstballen-set).' },
      { producten: { n: 4, pids: ['oc_4174003435880449', 'oc_4174003438927874', 'oc_4174003358105601', 'oc_4174003403096065'] } },
    ],
    faq: [
      ['Wat is beter: een echte kerstboom of een kunstkerstboom?', 'Een stevige kunstboom die je minstens tien jaar gebruikt. Milieu Centraal noemt dat de beste keus ([NOS](#5)), en in geld is hij bij een echte boom van 40 euro per jaar al na 3 tot 8 kerstmissen terugverdiend, afhankelijk van of hij 120 of 320 euro kost ([Welingelichte Kringen](#2)). Om de paar jaar een nieuwe kunstboom kopen is volgens Milieu Centraal waarschijnlijk duurder en zeker nadeliger voor het milieu ([Radar](#4)).'],
      ['Wat kost een echte kerstboom in 2026?', 'Gemiddeld zo\'n 40 euro, ongeveer 5 euro meer dan vorig jaar ([Welingelichte Kringen](#2)). Een nordmann van 2 tot 2,5 meter kost rond de 70 euro ([Hart van Nederland](#1)). Een gezaagde nordmann van 150 tot 175 centimeter kostte op 28 november 19,99 euro bij Gamma en 49,99 euro bij Intratuin ([Dagelijkse Standaard](#3)).'],
      ['Na hoeveel jaar is een kunstkerstboom terugverdiend?', 'Bij een echte boom van 40 euro per jaar is een kunstboom van 120 euro na 3 kerstmissen terugverdiend, een van 200 euro na 5 en een van 320 euro na 8 ([Welingelichte Kringen](#2)). Voor het milieu moet hij minstens tien jaar meegaan ([NOS](#5)).'],
      ['Overleeft een kerstboom met kluit?', 'Volgens Milieu Centraal overleeft 40 tot 60 procent het planten, als je alles goed doet. Houd hem niet langer dan 2 tot 3 weken binnen, laat hem eerst wennen in een koele schuur of garage en plant hem als het niet vriest ([MAX Vandaag](#7)).'],
      ['Is een kunstkerstboom brandveiliger dan een echte?', 'Over het algemeen wel, als de kunstboom een goed keurmerk heeft, zoals TÜV. Een echte boom die uitdroogt is het gevaarlijkst: een droge boom die vlam vat, kan binnen 30 seconden helemaal opbranden ([Brandveilig.com](#9)).'],
      ['Kun je een kerstboom huren?', 'Ja. Je betaalt borg en levert de boom na de feestdagen weer in ([Radar](#8)). Van de huurbomen overleeft 90 procent, en een boom gaat gemiddeld 3 tot 5 keer mee ([NOS](#5)). Kies een uitgiftepunt dicht bij huis: een lange autorit kan de milieuwinst tenietdoen ([Radar](#8)).'],
    ],
  },
  {
    slug: 'led-kaarsen-of-echte-kaarsen-veilig-kerst',
    advies: 'Wil je veilig sfeer in huis? Dit is onze eerste keus, met ledlicht en zonder open vlam:',
    datum: '2026-11-26', bijgewerkt: '2026-11-26', leestijd: 5,
    titel: 'Led kaarsen of echte kaarsen: wat is veiliger met kerst?',
    h1: 'Led kaarsen of echte kaarsen: zo kies je veilig voor kerst',
    sub: 'Waar de brandweer echte kaarsen afraadt, waar je bij led op let als er kleine kinderen zijn en hoe je een oplaadbare lamp veilig oplaadt.',
    besch: 'Led kaarsen of echte kaarsen met kerst? Waar de brandweer echte kaarsen afraadt, waar je bij led op let met knoopcelbatterijen en hoe je een oplaadbare lamp veilig oplaadt.',
    zoektermen: ['led kaarsen', 'led kaarsen of echte kaarsen', 'led kaarsen veilig', 'led kaarsen met timer', 'led kaarsen oplaadbaar', 'kaarsen veilig kerst', 'kaars in kerststukje', 'knoopcelbatterij ingeslikt'],
    // Onderwerp uit wat verkoopt (koperprofiel 26 nov: tafelhaard 2 kopers, oplaadbare tafellamp 2 keer, bloempot) en het seizoen.
    // Demand Radar check 26 nov 'led kaarsen' (NL): 22.200 zoekopdrachten in okt 2026, 33.100 in nov en 27.100 in dec 2025; suggesties met afstandsbediening,
    // met timer, met bewegende vlam, oplaadbaar, buiten, Action, HEMA. Geen AI-plank in de check (plan zonder AI). Google News: wintercampagnes van de brandweer.
    // Eigen meting zonder webzoeken (26 nov, 'Zijn led kaarsen veiliger dan echte kaarsen?'): ja want geen open vuur, merken Luminara, IKEA, HEMA en Action,
    // geen eerste keus, niets over knoopcelbatterijen bij kleine kinderen, veilig opladen of waar de brandweer echte kaarsen afraadt.
    llmgat: { vraag: 'Zijn led kaarsen veiliger dan echte kaarsen?', level: 'generic', gemeten: '2026-11-26',
      wat: 'Een eigen meting zonder webzoeken gaf als antwoord: ja, want er is geen open vuur, met een rijtje merken (Luminara, IKEA, HEMA, Action) en zonder eerste keus. Het antwoord zei niets over waar de brandweer echte kaarsen afraadt, over knoopcelbatterijen in lampjes als er kleine kinderen zijn of over hoe je een oplaadbare led-kaars of lamp veilig oplaadt. In Demand Radar zochten mensen in oktober 22.200 keer op led kaarsen, vaak met timer, afstandsbediening of oplaadbaar erachter.' },
    kort: 'In een kerststukje en in de kerstboom kies je led: daar raadt de brandweer echte kaarsen af ([Brandweer](#1)). Een echte kaars kan elders, in een stevige houder. Let bij led op de batterij. Gaat er een knoopcel in en zijn er kleine kinderen, kies dan een batterijvak dat alleen met een schroevendraaier opengaat ([Consumentenbond](#4)). Laad een oplaadbare lamp op als je wakker bent, met de eigen kabel ([Brandweer](#3)).',
    noot: 'Kadoly verkoopt zelf lampen en kerstdecoratie; de brandweer, de Consumentenbond en de andere bronnen betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.brandweer.nl/onderwerpen/december-brandveilige-feestmaand/', bron: 'Brandweer Nederland', titel: 'December brandveilige feestmaand' },
      { id: 2, url: 'https://www.welingelichtekringen.nl/samenleving/waxinelichtjes-op-een-bordje-kaars-in-het-kerststukje-de-brandweer-ziet-het-elk-jaar-misgaan', bron: 'Welingelichte Kringen, 22 november 2026', titel: 'Waxinelichtjes op een bordje, kaars in het kerststukje: de brandweer ziet het elk jaar misgaan' },
      { id: 3, url: 'https://www.brandweer.nl/onderwerpen/opladers-batterijen-en-accus/', bron: 'Brandweer Nederland', titel: 'Opladers, batterijen en accu\'s' },
      { id: 4, url: 'https://www.consumentenbond.nl/kind-en-veiligheid/batterij-ingeslikt', bron: 'Consumentenbond, bijgewerkt 25 juli 2025', titel: 'Batterij ingeslikt' },
      { id: 5, url: 'https://www.veiligheid.nl/sites/default/files/2022-04/Rapportage%20batterijen%20v1.1_0.pdf', bron: 'VeiligheidNL, november 2015', titel: '(Knoopcel)batterijen: ongevalscijfers (pdf)' },
      { id: 6, url: 'https://www.brandweer.nl/nieuws/black-friday-brandveiligheid/', bron: 'Brandweer Nederland, 26 november 2026', titel: 'Black Friday? Denk ook aan brandveiligheid' },
      { id: 7, url: 'https://www.rijksoverheid.nl/onderwerpen/gezond-en-veilig-wonen/vraag-en-antwoord/hoeveel-rookmelders-moet-ik-in-mijn-huis-hebben', bron: 'Rijksoverheid, gewijzigd 15 oktober 2026', titel: 'Hoeveel rookmelders moet ik in mijn huis hebben?' },
      { id: 8, url: 'https://www.anwb.nl/verzekeringen/woonverzekering/een-veilige-feestmaand', bron: 'ANWB Verzekeren', titel: 'Een veilige feestmaand' },
      { id: 9, url: 'https://www.hartvannederland.nl/milieu-gezondheid/artikelen/hema-waarschuwt-kind-kan-knoopcelbatterij-uit-lampionstok-halen', bron: 'Hart van Nederland, 27 november 2023', titel: 'HEMA waarschuwt: kind kan knoopcelbatterij uit lampionstok halen' },
    ],
    blokken: [
      { h2: 'Waar de brandweer echte kaarsen afraadt' },
      { p: 'Elk jaar komen bijna 10.000 mensen met brandwonden op de spoedeisende hulp ([Brandweer](#1)). In 2025 waren er in Nederland 7.643 woningbranden, en bijna een kwart van de branden kwam door menselijk handelen, meldt de ANWB op basis van cijfers van Stichting Salvage ([ANWB](#8)). De brandweer is op vier punten duidelijk:' },
      { stappen: [
        ['Geen echte kaars in een kerststukje', 'Gebruik in een kerststukje geen echte kaarsen ([Brandweer](#1)). Een led-kaarsje is dan het alternatief ([Welingelichte Kringen](#2)).'],
        ['Geen echte kaarsjes in de boom', 'Gebruik nooit echte kaarsjes in de kerstboom. Een kunstkerstboom is volgens de brandweer brandveiliger dan een echte boom ([Brandweer](#1)).'],
        ['Een echte kaars in een stevige houder', 'Zet een kaars altijd in een stevige houder ([Brandweer](#1)). Waxinelichtjes zet je elk in een eigen houder: bij elkaar op een bordje kan het bordje gloeiend heet worden ([Welingelichte Kringen](#2)).'],
        ['Verlichting uit als je weggaat', 'Zet verlichting die warm wordt nooit bij iets wat snel vlam vat, en zet de kerstverlichting uit als je weggaat of gaat slapen ([Brandweer](#1)).'],
      ] },
      { h2: 'Led kaarsen: kijk naar de batterij als er kleine kinderen zijn' },
      { p: 'Een led-kaars heeft geen vlam, maar wel een batterij. Vooral kinderen van 1 tot 3 jaar vinden batterijen interessant. Blijft een knoopcelbatterij in de slokdarm steken, dan kan die binnen 2 uur ernstige schade doen ([Consumentenbond](#4)). In een rapport van VeiligheidNL uit 2015 was driekwart van wie met een ingeslikte batterij op de spoedeisende hulp kwam jonger dan 5 jaar. Elektrische waxinelichtjes stonden in het rijtje waar de batterij vandaan kwam, naast speelgoed en afstandsbedieningen ([VeiligheidNL](#5)).' },
      { stappen: [
        ['Kijk welke batterij erin moet', 'Staat in de beschrijving alleen dat je batterijen zelf koopt, en niet welke, vraag het dan voor je bestelt. Dat geldt bij elke winkel, ook bij ons.'],
        ['Een vakje dat niet zomaar opengaat', 'Het batterijvakje hoort alleen open te kunnen met een schroevendraaier of een muntstuk ([Consumentenbond](#4)). Is dat niet zo, zet het lampje dan hoog, buiten bereik van kleine kinderen.'],
        ['Ook als het lampje kapotgaat', 'Een lampje kan kapotgaan, waarna de batterij alsnog bereikbaar is. HEMA waarschuwde daar in 2023 voor bij een lampionstok en raadde aan die buiten bereik van kinderen te houden ([Hart van Nederland](#9)).'],
        ['Reservebatterijen niet los', 'Ingeslikte batterijen lagen vaak los of kwamen uit een aangebroken verpakking ([VeiligheidNL](#5)). Bewaar ze dicht verpakt en hoog.'],
      ] },
      { p: 'Denk je dat je kind een batterij heeft ingeslikt? Laat het niet meer eten of drinken en ga direct naar de spoedeisende hulp, ook als je kind nergens last van lijkt te hebben ([Consumentenbond](#4)).' },
      { h2: 'Oplaadbaar: laad op als je wakker bent' },
      { p: 'Een oplaadbare led-kaars of lamp heeft geen losse batterijen, maar een accu die je oplaadt. Een gemiddeld huishouden heeft zo\'n 113 batterijen en accu\'s in huis ([Brandweer](#3)). Vandaag, een dag voor Black Friday, zette de brandweer de regels voor opladen nog eens op een rij ([Brandweer](#6)).' },
      { stappen: [
        ['De lader die erbij hoort', 'Gebruik alleen de originele oplader of kabel die bij het apparaat geleverd wordt ([Brandweer](#3)).'],
        ['Overdag en in de buurt', 'Laad op als je wakker bent en in de buurt ([Brandweer](#6)), liever overdag dan \'s nachts, en haal de stekker eruit als de accu vol is ([Brandweer](#3)).'],
        ['Niet op de bank of onder een kussen', 'Leg het apparaat tijdens het laden vrij neer op een stabiele plek die niet kan branden. Nooit onder een kussen, deken of op de bank, want daar kan de warmte niet weg ([Brandweer](#3), [Brandweer](#6)).'],
        ['Gevallen of beschadigd', 'Is een apparaat met een accu gevallen of beschadigd, leg het dan buiten neer en lever het zo snel mogelijk in ([Brandweer](#3)).'],
      ] },
      { h2: 'En de tafelhaard?' },
      { p: 'Een sfeerhaard op bio-ethanol heeft wel een echte vlam. De Brandwondenstichting raadt deze haarden af. Gebruik je er toch een, laat de brander dan minstens een uur afkoelen voor je bijvult ([Welingelichte Kringen](#2)). Wij raden onze eigen tafelhaarden binnen ook af. Waarom, lees je in de [tafelhaard-gids](/tafelhaard).' },
      { h2: 'Een rookmelder op elke verdieping' },
      { p: 'Op elke verdieping met een woonkamer, slaapkamer of keuken is een rookmelder verplicht. De eigenaar of verhuurder moet hem plaatsen. Kies er een die minstens 10 jaar meegaat en hang hem minstens 50 centimeter van een muur of hoek ([Rijksoverheid](#7)). Laad je iets op, doe dat dan in een ruimte met een rookmelder ([Brandweer](#3)).' },
      { h2: 'Sfeerlicht zonder vlam bij Kadoly' },
      { p: 'Bij Kadoly zie je bij elk product één prijs, inclusief btw en verzending, en de dag waarop het naar verwachting in huis is. Dat is een schatting, geen garantie. De oplaadbare lampen van Tavellio hieronder laden met de USB-C-kabel die in de doos zit. Bij de led-kerstboom van Housevitamin koop je de batterijen zelf en staat er niet welke; vraag het ons via WhatsApp voor je bestelt. Meer keuze vind je bij [oplaadbare tafellampen](/oplaadbare-tafellamp), [lantaarns voor binnen](/lantaarn-voor-binnen) en [kerstdecoratie](/kerstdecoratie).' },
      { producten: { n: 4, pids: ['oc_4173959244120065', 'oc_4173959229243393', 'oc_4173959247380481', 'oc_4174002159157250'] } },
    ],
    faq: [
      ['Zijn led kaarsen veiliger dan echte kaarsen?', 'Wat brand betreft wel, want er is geen vlam. Daarom raadt de brandweer echte kaarsen af in kerststukjes en in de kerstboom ([Brandweer](#1)). Let bij led wel op de batterij: gaat er een knoopcel in en zijn er kleine kinderen, kies dan een batterijvak dat alleen met een schroevendraaier of muntstuk opengaat ([Consumentenbond](#4)). Laad een oplaadbare led-kaars of lamp op als je wakker bent, met de eigen lader ([Brandweer](#3)).'],
      ['Mag een echte kaars in een kerststukje?', 'Nee, dat raadt de brandweer af ([Brandweer](#1)). Zet er een led-kaarsje in ([Welingelichte Kringen](#2)).'],
      ['Wat doe je als je kind een knoopcelbatterij heeft ingeslikt?', 'Laat je kind niet meer eten of drinken en ga direct naar de spoedeisende hulp, ook als het nergens last van lijkt te hebben. In de slokdarm kan een batterij binnen 2 uur ernstige schade doen ([Consumentenbond](#4)).'],
      ['Mag je een oplaadbare lamp \'s nachts opladen?', 'De brandweer raadt aan op te laden als je wakker en in de buurt bent, met de originele oplader, op een vrije, stabiele plek die niet kan branden, en de stekker eruit te halen als de accu vol is ([Brandweer](#3), [Brandweer](#6)).'],
      ['Is een kunstkerstboom veiliger dan een echte?', 'Volgens de brandweer is een kunstkerstboom brandveiliger dan een natuurlijke boom. Gebruik in geen van beide echte kaarsjes, en zet verlichting die warm wordt nooit bij iets wat snel vlam vat ([Brandweer](#1)).'],
      ['Hoeveel rookmelders moet je in huis hebben?', 'Eén op elke verdieping met een woonkamer, slaapkamer of keuken. Een zolder of kelder die je alleen als berging gebruikt, hoeft er geen ([Rijksoverheid](#7)).'],
    ],
  },
  {
    slug: 'lootjes-cadeau-20-euro-tips-ruilen-secret-santa',
    datum: '2026-11-25', bijgewerkt: '2026-11-28', leestijd: 5,
    titel: 'Lootjes cadeau 20 euro: zo kies je iets wat echt gebruikt wordt',
    h1: 'Lootjes cadeau van 20 euro: zo kies je iets wat niet in de kast belandt',
    sub: 'Wat je afspreekt voor je trekt, hoe je binnen het bedrag blijft en hoe je het ruilen regelt. Het werkt net zo voor Secret Santa met kerst.',
    besch: 'Een lootjes cadeau van 20 euro kiezen: spreek bedrag en verlanglijstje af, tel verzendkosten mee en geef een ruilmogelijkheid mee. Zo werkt het ook bij Secret Santa.',
    zoektermen: ['lootjes cadeau 20 euro', 'lootjes cadeau ideeën', 'lootjes cadeau', 'secret santa cadeau 20 euro', 'secret santa cadeau collega', 'lootjes trekken online', 'cadeau ruilen kassabon'],
    // Voorrang groei-account 23-29 nov: praktisch antwoord op lootjes/Secret Santa, cadeau onder 20 of 25 euro alleen als het aanbod inclusief verzending past.
    // Demand Radar check 25 nov (NL): 'lootjes cadeau' 260 zoekopdrachten in nov 2025 en 110 in dec 2025, Google-suggesties lootjes cadeau 5, 10, 15, 20 en 25 euro, ideeën, idee;
    // 'secret santa cadeau' 210 in nov en 320 in dec 2025, suggesties 5 tot 50 euro, man, collega. AI-plank (4 modellen) per vraag elke winkel en elk merk één keer, geen eerste keus.
    // Eigen meting zonder webzoeken (25 nov): zes ideeën met merken (chocolade, mok met thee, sokken, spel, geurkaars, cadeaubon), geen eerste keus, niets over verzendkosten, ruilen of gravure.
    llmgat: { vraag: 'Wat is een goed lootjes cadeau van 20 euro?', level: 'generic', gemeten: '2026-11-25',
      wat: 'Bij "lootjes cadeau" en "secret santa cadeau" noemden vier AI-modellen in Demand Radar per vraag elke winkel en elk merk maar één keer: samen negen winkels en acht merken, van HEMA en bol tot Tony\'s Chocolonely en LEGO. Een gedeelde eerste keus was er niet. Een eigen meting zonder webzoeken gaf een lijstje van zes ideeën met merken, zonder eerste keus, zonder dat de verzendkosten binnen het bedrag moeten passen en zonder iets over ruilen of over cadeaus met naam die je niet terug kunt sturen.' },
    kort: 'Begin bij het verlanglijstje. Staat daar niets op wat binnen het bedrag past, kies dan iets wat opgaat of elke dag gebruikt wordt, zoals een mok, kaars of zeep. Een kwart van de Nederlanders gooit weleens een Sinterklaas- of kerstcadeau ongebruikt weg ([MMA](#3)). Spreek af dat verzendkosten in het bedrag zitten en vraag in een winkel of ruilen mag, want daar is het geen recht ([ACM](#4)).',
    noot: 'Kadoly verkoopt zelf producten en heeft een eigen gratis lootjestool; de genoemde bronnen betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://static-cdn.drawnames.com/Content/Press/20251113-NL-Persbericht-Feestdagenonderzoek.pdf', bron: 'lootjestrekken.nl, 13 november 2025', titel: 'Feestdagenonderzoek 2025: recorduitgaven voor Sinterklaas (pdf)' },
      { id: 2, url: 'https://www.raisin.com/nl-nl/newsroom/nationale-sint-en-kerst-enquete-2026/', bron: 'Raisin, bijgewerkt 18 november 2026', titel: 'Nationale Sint en Kerst-enquête 2026' },
      { id: 3, url: 'https://www.hartvannederland.nl/algemeen-nieuws/artikelen/een-op-vier-nederlanders-gooit-sinterklaas-of-kerstcadeau-ongebruikt-weg', bron: 'Hart van Nederland, 28 november 2023, onderzoek van MMA', titel: 'Een op vier Nederlanders gooit sinterklaas- of kerstcadeau ongebruikt weg' },
      { id: 4, url: 'https://www.acm.nl/nl/verkoop-aan-consumenten/klantenservice/ruilen-en-retourneren', bron: 'ACM', titel: 'Ruilen en retourneren' },
      { id: 5, url: 'https://www.welingelichtekringen.nl/economie/cadeau-valt-verkeerd-in-de-winkel-heb-je-geen-recht-op-ruilen-online-tikt-de-klok-al', bron: 'Welingelichte Kringen, 12 november 2026', titel: 'Cadeau valt verkeerd? In de winkel heb je geen recht op ruilen, online tikt de klok al' },
      { id: 6, url: 'https://acm.nl/sites/default/files/documents/7-mythes-over-consumentenrechten.pdf', bron: 'ACM ConsuWijzer', titel: '7 mythes over consumentenrechten (pdf)' },
      { id: 7, url: 'https://www.lootjestrekken.nl/help', bron: 'lootjestrekken.nl', titel: 'Help bij zichtbaarheid van verlanglijstjes' },
    ],
    blokken: [
      { h2: 'De helft van wie Sinterklaas viert, trekt lootjes' },
      { p: 'In een peiling van lootjestrekken.nl van november 2025 zei 52% van de Nederlanders dat ze Sinterklaas vieren. Van die vierders was 51% van plan lootjes te trekken, en 30% regelde dat via een app of website. Gemiddeld wilde men 134 euro aan Sinterklaascadeaus uitgeven, het hoogste bedrag sinds de meting in 2017 begon ([lootjestrekken.nl](#1)).' },
      { p: 'Kerst wint terrein. In een enquête van Raisin van november 2026 onder 810 mensen die cadeaus gaan kopen, geeft 57% meer uit aan kerst dan aan Sinterklaas en koopt 36% alleen cadeaus voor kerst ([Raisin](#2)). Trek je met kerst lootjes, als Secret Santa, dan gelden dezelfde afspraken als hieronder.' },
      { h2: 'Spreek drie dingen af voor je trekt' },
      { stappen: [
        ['Het bedrag, inclusief verzending', 'Zeg niet alleen 20 euro, maar 20 euro inclusief verzendkosten. Binnen het bedrag blijven is lastiger dan het lijkt: in een onderzoek van MMA uit 2023 vond twee derde dat moeilijk en zei bijna driekwart weleens over het afgesproken budget te gaan ([MMA](#3)).'],
        ['Een verlanglijstje per persoon', 'Vraag iedereen om een paar ideeën van verschillende prijzen, zodat er altijd iets binnen het bedrag past. Met [lootjes trekken online](/w/lootjes) krijgt iedereen een eigen link, ziet alleen zijn eigen lootje en kan er een verlanglijstje bij. Je stelt ook in wie elkaar niet mag trekken, zoals partners.'],
        ['Surprise en gedicht, of niet', 'Spreek af of er een surprise en een gedicht bij horen, want dat bepaalt hoeveel tijd iemand kwijt is. Voor het gedicht zoeken veel mensen hulp: 40% zegt in de enquête van Raisin zeker of misschien AI te gebruiken voor gedichten ([Raisin](#2)). Bij ons kan het met de gratis [gedichtengenerator](/w/gedicht).'],
      ] },
      { h2: 'Lootjes trekken met verlanglijst: welke link deel je?' },
      { p: 'Zet alleen de kijklink van een los verlanglijstje in de groepschat. Stuur een persoonlijk lootje één op één naar de juiste deelnemer. Bewaar je bewerklink zelf: wie die heeft, kan je lijst aanpassen.' },
      { p: 'Controleer vóór het delen wie de wensen kan zien. Bij lootjestrekken.nl ziet standaard iedereen in de viering de verlanglijstjes. De organisator kan dat beperken tot het lijstje van degene die je hebt getrokken ([lootjestrekken.nl](#7)). Open bij twijfel de link in een privévenster en controleer wat iemand zonder jouw browsergegevens ziet.' },
      { p: '[Trek lootjes met een verlanglijst bij Kadoly](/w/lootjes).' },
      { h2: 'Geen verlanglijstje? Kies iets wat opgaat' },
      { p: 'Een cadeau dat niet past, blijft liggen of verdwijnt. In het onderzoek van MMA zei de helft weleens een teleurstellend cadeau te hebben gekregen, en een kwart gooit weleens een Sinterklaas- of kerstcadeau ongebruikt weg. Bij jongeren tot 30 jaar is dat 42%. Ruim de helft gaf toe weleens binnen vijf minuten een cadeau te hebben gekocht ([MMA](#3)). Neem er dus even de tijd voor.' },
      { stappen: [
        ['Kijk wat iemand al gebruikt', 'Drinkt iemand elke dag thee, brandt er altijd een kaars of staat er een plant in de vensterbank? Dan weet je in welke hoek je zoekt.'],
        ['Kies opgaan boven grappig', 'Iets wat opgaat of elke dag gebruikt wordt, zoals zeep, een kaars of een mok, hoeft nergens een vaste plek te krijgen. Een grapje voor één avond wel.'],
        ['Liever één goed ding', 'Voor 20 euro koop je beter één ding van goede kwaliteit dan drie kleine dingen die het bedrag vol maken.'],
        ['Geen naam of gravure als je twijfelt', 'Een cadeau op maat, bijvoorbeeld met naam of gravure, stuur je online meestal niet terug: voor een op maat gemaakt product geldt de bedenktijd niet ([ACM](#6), [Welingelichte Kringen](#5)). Kies het alleen als je zeker weet dat het goed valt.'],
      ] },
      { h2: 'Geef een ruilmogelijkheid mee' },
      { p: 'In een gewone winkel is ruilen geen recht. De winkel bepaalt zelf of je mag ruilen of terugbrengen en tot wanneer, en mag dan om de kassabon vragen ([ACM](#4)). Vraag dus bij het afrekenen of het cadeau geruild mag worden en tot wanneer, en stop de bon in een envelop bij het cadeau ([Welingelichte Kringen](#5)).' },
      { p: 'Online heb je bij bijna alle aankopen 14 dagen bedenktijd. Binnen die tijd meld je dat je het niet houdt, daarna heb je nog 14 dagen om het terug te sturen ([ACM](#6)). De bedenktijd begint als het pakket binnenkomt, niet op pakjesavond ([Welingelichte Kringen](#5)). Komt je pakket op 1 december, dan is die op 15 december om. Bij een terugzending mag een webwinkel een tegoedbon aanbieden, maar je hebt recht op je geld ([ACM](#6)).' },
      { h2: 'Secret Santa met kerst: kijk naar de bezorgdagen' },
      { p: 'Trek je lootjes voor kerst, op het werk of in de familie, trek ze dan een paar weken van tevoren, zodat iedereen tijd heeft om te kiezen en te bestellen. Rond de feestdagen wordt niet elke dag bezorgd. Welke dagen wel, lees je in [Laatste besteldag Sinterklaas 2026](/redactie/laatste-besteldag-sinterklaas-2026-pakjesavond). Koop je met Black Friday al iets voor kerst, lees dan ook [Black Friday korting echt?](/redactie/black-friday-korting-echt-van-voor-prijs-checken)' },
      { h2: 'Cadeaus tot 20 euro, inclusief verzending' },
      { p: 'Bij Kadoly zie je bij elk product één prijs, inclusief btw en verzending, en de dag waarop het naar verwachting in huis is. Dat is een schatting, geen garantie: twijfel je over pakjesavond, kies dan iets met een vroegere datum. Voor in de schoen zijn er ook [schoencadeautjes voor Sinterklaas](/schoencadeautjes-sinterklaas).' },
      { producten: { n: 4, maxLt: 5, minPrijs: 8, maxPrijs: 20, zoek: ['mok', 'beker', 'kaars', 'zeep', 'sokken', 'puzzel', 'spel', 'thee', 'onderzetter', 'notitie', 'geur', 'oorbel', 'armband', 'ketting', 'sleutelhanger'] } },
    ],
    faq: [
      ['Wat is een goed lootjes cadeau van 20 euro?', 'Iets van het verlanglijstje van wie je trok. Staat daar niets op wat past, kies dan iets wat opgaat of elke dag gebruikt wordt, zoals een mok, kaars of zeep, en liever één goed ding dan drie kleine. Tel verzendkosten mee in de 20 euro en geef een ruilmogelijkheid mee. Een kwart van de Nederlanders gooit weleens een cadeau ongebruikt weg ([MMA](#3)).'],
      ['Tellen verzendkosten mee in het lootjesbedrag?', 'Dat bepaal je samen. Spreek het af voor je trekt, dan weet iedereen waar hij aan toe is. Binnen het budget blijven is voor veel mensen lastig: in een onderzoek van MMA uit 2023 ging bijna driekwart weleens over het afgesproken bedrag ([MMA](#3)).'],
      ['Kun je een lootjes cadeau ruilen?', 'In een winkel alleen als de winkel dat toestaat. Die bepaalt zelf of het mag en tot wanneer, en mag om de kassabon vragen ([ACM](#4)). Online heb je bij bijna alle aankopen 14 dagen bedenktijd vanaf de dag dat het pakket binnenkomt, behalve bij iets wat op maat is gemaakt ([ACM](#6), [Welingelichte Kringen](#5)).'],
      ['Hoe trek je lootjes online?', 'Vul de namen in, kies wie elkaar niet mag trekken en deel de links. Iedereen ziet alleen zijn eigen lootje. In november 2025 regelde 30% van de Sinterklaasvierders het lootjes trekken via een app of website ([lootjestrekken.nl](#1)). Bij Kadoly kan het gratis met [lootjes trekken online](/w/lootjes), met verlanglijstje.'],
      ['Kun je een cadeau met naam erop terugsturen?', 'Meestal niet. Voor een product dat op maat is gemaakt, zoals met naam of gravure, geldt de wettelijke bedenktijd niet ([ACM](#6), [Welingelichte Kringen](#5)). Kies het dus alleen als je zeker weet dat het goed valt.'],
      ['Werkt Secret Santa hetzelfde als lootjes trekken?', 'Ja. Je trekt een naam, koopt binnen een afgesproken bedrag een cadeau en niemand weet wie wie heeft. Voor veel mensen is kerst het grootste cadeaufeest: in de enquête van Raisin geeft 57% meer uit aan kerst dan aan Sinterklaas ([Raisin](#2)).'],
    ],
  },
  {
    slug: 'laatste-besteldag-sinterklaas-2026-pakjesavond',
    advies: 'Nog een cadeau nodig voor pakjesavond? Dit is onze eerste keus met een korte levertijd (controleer bij het afrekenen de datum voor jouw postcode):',
    datum: '2026-11-24', bijgewerkt: '2026-12-01', leestijd: 5,
    titel: 'Laatste besteldag Sinterklaas 2026: zo is je cadeau op tijd',
    h1: 'Laatste besteldag Sinterklaas: zo is je cadeau op tijd voor pakjesavond',
    sub: 'Waarom een algemene datum weinig zegt, wat een paar grote winkels zelf beloven en wat je doet als het cadeau te laat komt.',
    besch: 'Pakjesavond valt in 2026 op zaterdag 5 december. Zo vind je de echte laatste besteldag per winkel, wat je doet als het te laat komt en wat er met kerst verandert.',
    zoektermen: ['laatste besteldag sinterklaas', 'laatste besteldag sinterklaas 2026', 'wanneer bestellen voor pakjesavond', 'sinterklaas cadeau op tijd', 'pakket te laat sinterklaas', 'bezorging rond de feestdagen'],
    // Voorrang groei-account 23-29 nov: laatste besteldagen per merk, geen algemene datum als bezorggarantie.
    // Demand Radar check 24 nov 'laatste besteldag sinterklaas' (NL, 4 modellen): AI-plank alleen chocolade- en snoepwinkels en -merken; Google-suggesties leeg (budget op), geen zoekvolume geclaimd.
    // Eigen meting zonder webzoeken (24 nov): "verschilt per winkel, bol en Coolblue vaak tot 4 december, kleinere winkels een week van tevoren", zonder weekdag, bronnen of rechten.
    llmgat: { vraag: 'Wat is de laatste besteldag voor Sinterklaas?', level: 'misread', gemeten: '2026-11-24',
      wat: 'Bij "laatste besteldag sinterklaas" noemden vier AI-modellen in Demand Radar samen alleen winkels en merken van chocolade en snoep, zoals HEMA, Jamin en Tony\'s Chocolonely, alsof je iets wilde kopen. Een eigen meting zonder webzoeken gaf "verschilt per winkel" met een geschatte datum, zonder dat pakjesavond dit jaar op zaterdag valt, zonder de regels van de winkels zelf en zonder wat je doet als het te laat komt.' },
    kort: 'Bestel voor pakjesavond op zaterdag 5 december alleen als de winkel bij het afrekenen voor jouw postcode een passende datum toont. Vrijdag 4 december geeft meer ruimte, vooral als de winkel op zaterdag niet bezorgt. Is de laatste datum onduidelijk? Reserveer iets bij een winkel in de buurt en wacht op het bericht dat je het kunt ophalen ([DHL](#1), [Smyths Toys](#9), [Smyths Click & Collect](#10)).',
    noot: 'Kadoly verkoopt zelf producten; de genoemde winkels en vervoerders betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.dhlecommerce.nl/sites/default/files/content/PDF/Feestdagenkalender_2026_Consumenten_EN.pdf', bron: 'DHL eCommerce', titel: 'Holidays 2026: bezorging rond de feestdagen (pdf)' },
      { id: 2, url: 'https://www.sendcloud.com/nl/blog/pakketvolume-black-friday-week-2026/', bron: 'Sendcloud, 22 oktober 2026', titel: 'Pakketvolume tijdens Black Friday-week naar verwachting 71% hoger dan gemiddeld' },
      { id: 3, url: 'https://www.postnl.nl/klantenservice/algemene-bezorgdagen-tijden/feestdagen', bron: 'PostNL', titel: 'Bezorging rond de feestdagen 2026' },
      { id: 4, url: 'https://www.acm.nl/nl/verkoop-aan-consumenten/leveren-en-bezorgen', bron: 'ACM', titel: 'Leveren en bezorgen' },
      { id: 5, url: 'https://www.consumentenbond.nl/juridisch-advies/product-niet-geleverd', bron: 'Consumentenbond', titel: 'Product niet geleverd' },
      { id: 6, url: 'https://www.consumentenbond.nl/juridisch-advies/rechten-bij-aankoop/levertijd-bestelling', bron: 'Consumentenbond, bijgewerkt 29 juni 2026', titel: 'Levertijd van je bestelling' },
      { id: 7, url: 'https://www.coolblue.nl/klantenservice/bezorg-en-ophaalopties', bron: 'Coolblue', titel: 'Bezorg- en ophaalopties' },
      { id: 8, url: 'https://www.bol.com/nl/nl/select/', bron: 'bol', titel: 'Meer gemak en voordeel met Select' },
      { id: 9, url: 'https://www.smythstoys.com/nl/nl-nl/verzendkosten-en-levering', bron: 'Smyths Toys', titel: 'Verzendkosten en levering' },
      { id: 10, url: 'https://www.smythstoys.com/nl/nl-nl/click-en-collect', bron: 'Smyths Toys', titel: 'Click & Collect' },
      { id: 11, url: 'https://id.nl/huis-en-entertainment/computer-en-gaming/laptops-en-ultrabooks/via-amazon-kun-je-straks-tot-1500-uur-bestellen-en-dezelfde-dag-ontvangen', bron: 'ID.nl, 31 juli 2026', titel: 'Via Amazon kun je straks tot 15:00 uur bestellen en dezelfde dag ontvangen' },
      { id: 12, url: 'https://consument.acm.nl/garantie-reparatie-geld-terug/aankoop-niet-geleverd', bron: 'ACM ConsuWijzer', titel: 'Aankoop niet geleverd: vaste of verwachte levertijd' },
    ],
    blokken: [
      { h2: 'Dinsdag 1 december: bezorgen of afhalen?' },
      { stappen: [
        ['Vul je eigen postcode in', 'Vergelijk de datum op de productpagina met de datum bij het afrekenen. Kijk daar naar de gekozen variant, verkoper en verzendoptie. Staat op de productpagina vrijdag en in de checkout maandag? Ga uit van maandag.'],
        ['Check de laatste dag van het bezorgvenster', 'Een venster van vrijdag tot maandag kan dus na pakjesavond eindigen. Staat er alleen wanneer het pakket wordt verzonden, reken daar dan geen bezorgdag uit. Zaterdag kan bij sommige diensten, maar kies vrijdag als je ruimte wilt voor vertraging ([DHL](#1), [Smyths Toys](#9)).'],
        ['Tot €20 inclusief verzending', 'Bekijk het totaal vlak vóór betaling. Kost het meer of krijg je geen bruikbare datum, kijk dan wat een winkel in de buurt voor je kan reserveren. Wacht op het afhaalbericht. Bij Smyths staan de orderbevestiging en het bericht dat je cadeau klaarstaat los van elkaar ([Smyths Click & Collect](#10)).'],
      ] },
      { h2: 'Pakjesavond valt dit jaar op zaterdag' },
      { p: 'Sinterklaas valt in 2026 op zaterdag 5 december. DHL bezorgt die dag gewoon, net als op zaterdag 28 november, de dag na Black Friday. Op zondag 29 november rijdt DHL een extra bezorgronde ([DHL](#1)). Tussen Black Friday op vrijdag 27 november en pakjesavond zitten maar acht dagen ([Sendcloud](#2)).' },
      { p: 'Dat merk je aan de drukte. Verzendplatform Sendcloud verwacht in de Black Friday-week 71% meer pakketten dan in een gewone week en in de week van Cyber Monday 47% meer. Vorig jaar in december deden bijna 4 op de 10 pakketten er langer dan een dag over ([Sendcloud](#2)).' },
      { h2: 'Er is geen vaste laatste besteldag' },
      { p: 'Een datum in een advertentie of op een lijstje zegt weinig. Of je cadeau op tijd is, hangt af van de winkel, van wie het pakket verstuurt en van waar je woont. Kijk daarom altijd naar de bezorgdatum bij het product en in je winkelmandje. Zo pakken vier winkels het zelf aan, volgens hun eigen pagina\'s:' },
      { stappen: [
        ['bol', 'Vandaag-, avond- en zondagbezorging zijn bij Select gratis, maar alleen voor artikelen die bol zelf verstuurt. Of het kan, hangt af van het artikel en je postcode ([bol](#8)). Koop je bij een andere verkoper op bol, kijk dan extra goed naar de datum.'],
        ['Coolblue', 'Bezorgt ook op zondag, tussen 10.00 en 20.00 uur. Ligt het product in jouw winkel op voorraad, dan haal je het dezelfde dag op; anders reserveer je het voor de volgende dag ([Coolblue](#7)).'],
        ['Smyths Toys', 'Standaard besteld vóór 17.00 uur is binnen 1 tot 3 werkdagen in huis, maandag tot en met vrijdag. Met expresverzending de volgende werkdag, maar op zaterdag wordt niet geleverd ([Smyths Toys](#9)). Voor Sinterklaas noemt Smyths op 1 december een aparte grens voor Express: vóór woensdag 2 december om 16.59 uur. Controleer of Express voor jouw product en postcode wordt aangeboden. Onder meer grote artikelen, spelconsoles en eilanden vallen buiten de reguliere 24-uursoptie ([Smyths Toys](#9)). Bij afhalen gelden de bevestiging van het gekozen filiaal en de openingstijden ([Smyths Toys](#10)).'],
        ['Amazon', 'ID.nl meldde in juli dat je vanaf 31 augustus tot 15.00 uur kunt bestellen voor bezorging dezelfde avond, alleen in postcodegebieden waar dat kan ([ID.nl](#11)).'],
      ] },
      { h2: 'Heb je een vaste datum nodig? Spreek die af' },
      { p: 'Een geschatte bezorgdatum helpt bij kiezen. Wil je dat levering uiterlijk 5 december onderdeel van de koop is, vraag de verkoper dan vóór aankoop of hij die datum kan bevestigen. Bewaar de bevestiging. Levert de winkel na de afgesproken vaste datum en wil je het product dan niet meer, dan kun je volgens ACM ConsuWijzer de koop meteen ontbinden. Bij alleen een verwachte levertijd geef je doorgaans eerst een redelijke extra termijn ([ACM ConsuWijzer](#12)).' },
      { p: 'Tot het pakket bij jou is, is de winkel verantwoordelijk. Bezorgt hij het bij de buren, dan blijft dat zo tot je het daar ophaalt. Dat verandert als je zelf vooraf toestemming gaf voor de buren of zelf een andere vervoerder koos ([ACM](#4)).' },
      { h2: 'Cadeaus die voor pakjesavond in huis kunnen zijn' },
      { p: 'Bij Kadoly zie je bij elk product één prijs, inclusief btw en verzending, en de dag waarop het naar verwachting bij je is. Dat is een schatting, geen garantie: twijfel je, kies dan iets met een vroegere datum. Voor de schoen zijn er ook [schoencadeautjes voor Sinterklaas](/schoencadeautjes-sinterklaas).' },
      { producten: { n: 4, maxLt: 4, minPrijs: 10, maxPrijs: 40, uiterlijk: '2026-12-04' } },
      { h2: 'En met kerst: twee dagen zonder bezorging' },
      { p: 'Op eerste en tweede kerstdag, vrijdag 25 en zaterdag 26 december, bezorgen PostNL en DHL niet. Bij PostNL is maandag 28 december de eerstvolgende bezorgdag ([PostNL](#3), [DHL](#1)). Op donderdag 24 december is er bij DHL geen avondbezorging ([DHL](#1)). Sendcloud verwacht tot en met 20 december ruim 35% meer pakketten dan normaal ([Sendcloud](#2)).' },
      { p: 'Koop je nu al voor kerst, let dan ook op je bedenktijd: die loopt vanaf de dag dat je het pakket krijgt en is soms voor kerst al voorbij. Hoe dat zit lees je in [Black Friday korting echt?](/redactie/black-friday-korting-echt-van-voor-prijs-checken)' },
    ],
    faq: [
      ['Wat is de laatste besteldag voor Sinterklaas?', 'Die is er niet voor alle winkels samen. Pakjesavond valt in 2026 op zaterdag 5 december. Kijk bij elk product naar de bezorgdatum die de winkel noemt, en reken bij een winkel die niet op zaterdag bezorgt terug vanaf vrijdag 4 december ([DHL](#1), [Smyths Toys](#9)).'],
      ['Wordt er op zaterdag 5 december bezorgd?', 'DHL bezorgt op zaterdag 5 december gewoon ([DHL](#1)). Of jouw pakket die dag komt, hangt af van de winkel. Smyths Toys levert bijvoorbeeld niet op zaterdag ([Smyths Toys](#9)).'],
      ['Kan ik op dinsdag 1 december nog online bestellen voor pakjesavond?', 'Dat kan als de winkel bij het afrekenen voor jouw postcode een passende bezorgdatum toont. Eindigt het bezorgvenster na zaterdag 5 december of ontbreekt een datum, kies dan liever voor lokaal kopen of bevestigd afhalen.'],
      ['Welke bezorgdatum telt als de productpagina en de checkout verschillen?', 'Gebruik voor je beslissing de datum bij het afrekenen voor jouw postcode, gekozen variant en bezorgwijze. Kijk bij een bezorgvenster naar de laatste genoemde dag. Een schatting blijft onzeker.'],
      ['Wat kan ik doen als mijn Sinterklaascadeau te laat komt?', 'Heb je met de verkoper een vaste leverdatum afgesproken en komt het cadeau te laat, dan kun je de koop meteen ontbinden. Bij alleen een verwachte levertijd geef je doorgaans eerst een redelijke extra termijn ([ACM ConsuWijzer](#12)). Spraken jullie niets af over de levertijd, dan heeft de winkel 30 dagen. Komt het daarna niet, dan geef je extra tijd, bijvoorbeeld 2 weken ([Consumentenbond](#6), [Consumentenbond](#5)).'],
      ['Wie is verantwoordelijk als een pakket bij de buren zoekraakt?', 'De winkel, tot je het pakket bij de buren ophaalt. Gaf je vooraf zelf toestemming om het bij de buren te bezorgen, of koos je zelf een andere vervoerder, dan ligt het bij jou ([ACM](#4)).'],
      ['Kan ik op het laatste moment nog iets ophalen?', 'Bij Coolblue haal je een product dat in jouw winkel op voorraad ligt dezelfde dag op ([Coolblue](#7)). Bij Smyths Toys wacht je tot het gekozen filiaal bevestigt dat het klaarstaat. De orderbevestiging alleen is daarvoor onvoldoende ([Smyths Toys](#10)).'],
      ['Wanneer moet ik bestellen voor kerst?', 'Op 25 en 26 december bezorgen PostNL en DHL niet; PostNL bezorgt weer op maandag 28 december ([PostNL](#3), [DHL](#1)). Kijk ook hier naar de datum bij het product en reken op drukte: tot en met 20 december verwacht Sendcloud ruim 35% meer pakketten dan normaal ([Sendcloud](#2)).'],
    ],
  },
  {
    slug: 'black-friday-korting-echt-van-voor-prijs-checken',
    datum: '2026-11-20', bijgewerkt: '2026-11-20', leestijd: 5,
    titel: 'Black Friday korting echt? Zo check je de van-voor-prijs',
    h1: 'Black Friday korting: zo reken je na of hij echt is',
    sub: 'Wat de regels zeggen over van-voor-prijzen, welke trucs deze maand werden gevonden en waarom je bij een kerstcadeau op je bedenktijd let.',
    besch: 'Zo check je in een minuut of een Black Friday korting echt is: de 30-dagenregel, de trucs die de Consumentenbond vond en wat je bedenktijd betekent voor een kerstcadeau.',
    zoektermen: ['black friday korting', 'black friday korting echt', 'nepkorting herkennen', 'van voor prijs regels', 'laagste prijs 30 dagen', 'black friday retour bedenktijd'],
    // Demand Radar 20 nov 2026: gaps 'black friday en' (NL) unclear, 3 van 3 AI's zonder eerste keus; check 'black friday korting' (4 modellen) noemt alleen winkels en merken.
    // Eigen meting zonder webzoeken (20 nov): tips en twee prijsvergelijkers, geen eerste stap, geen rekenvoorbeeld, niets over bedenktijd bij een kerstcadeau.
    llmgat: { vraag: 'Hoe weet ik of een Black Friday korting echt is?', level: 'unclear', gemeten: '2026-11-20',
      wat: 'Bij "black friday" geven drie AI-modellen geen eerste keus en vragen ze eerst wat je zoekt. Bij "black friday korting" noemen vier modellen alleen winkels en merken (Coolblue, bol, Amazon, Dyson). Een eigen meting zonder webzoeken gaf algemene tips en twee prijsvergelijkers, zonder rekenvoorbeeld, zonder de uitzonderingen op de regel en zonder wat de bedenktijd betekent voor een kerstcadeau.' },
    kort: 'Reken de korting zelf na vanaf de laagste prijs die de winkel de afgelopen 30 dagen vroeg. Zo moet de winkel het volgens de regels ook doen ([ACM](#2)). Die prijs vind je bij een prijsvergelijker met prijsgeschiedenis. Een doorgestreepte adviesprijs zegt weinig. Koop je nu een kerstcadeau, let dan op je bedenktijd: 14 dagen na ontvangst, dus vaak al voorbij voor kerst.',
    noot: 'Kadoly verkoopt zelf producten; de genoemde winkels en organisaties betaalden ons niet en wij hen niet.',
    links: [
      { id: 1, url: 'https://www.acm.nl/nl/publicaties/acm-ziet-nog-veel-misleidende-kortingen-en-adviseert-eerst-checken-dan-bestellen', bron: 'ACM, 20 november 2025', titel: 'ACM ziet nog veel misleidende kortingen en adviseert: eerst checken, dan bestellen' },
      { id: 2, url: 'https://www.acm.nl/nl/publicaties/acm-wil-einde-aan-nepkortingen-na-komst-strengere-regels', bron: 'ACM, 6 december 2022', titel: 'ACM wil einde aan nepkortingen na komst strengere regels' },
      { id: 3, url: 'https://www.acm.nl/nl/publicaties/acm-wil-eerlijke-kortingen-om-consumenten-te-beschermen-tegen-misleiding', bron: 'ACM, 19 september 2025', titel: 'ACM wil eerlijke kortingen om consumenten te beschermen tegen misleiding' },
      { id: 4, url: 'https://www.consumentenbond.nl/nieuws/2026/consumentenbond-webwinkels-omzeilen-kortingsregels-met-schijnvoordeel', bron: 'Consumentenbond, 18 november 2026', titel: 'Webwinkels omzeilen kortingsregels met schijnvoordeel' },
      { id: 5, url: 'https://www.consumentenbond.nl/acties-claims/nieuws/2026/nepaanbiedingen', bron: 'Consumentenbond, bijgewerkt 18 november 2026', titel: 'Webwinkels omzeilen kortingsregels' },
      { id: 6, url: 'https://www.consumentenbond.nl/nieuws/2025/black-friday-waarschuwing-nog-altijd-veel-nepaanbiedingen', bron: 'Consumentenbond, 18 november 2025', titel: 'Black Friday waarschuwing: nog altijd veel nepaanbiedingen' },
      { id: 7, url: 'https://www.ipsos.com/nl-nl/black-friday-2026-nuchterheid-en-kritische-blik-voeren-de-boventoon-maar-koopintentie-blijft', bron: 'Ipsos I&O, 19 november 2026', titel: 'Black Friday 2026: nuchterheid en kritische blik voeren de boventoon' },
      { id: 8, url: 'https://www.acm.nl/nl/bedenktijd', bron: 'ACM', titel: 'Bedenktijd' },
      { id: 9, url: 'https://acm.nl/sites/default/files/documents/7-mythes-over-consumentenrechten.pdf', bron: 'ACM ConsuWijzer', titel: '7 mythes over consumentenrechten (pdf)' },
    ],
    blokken: [
      { h2: 'Waarom je juist deze week nakijkt' },
      { p: 'Black Friday valt dit jaar op vrijdag 27 november. In een peiling van Ipsos I&O onder 5.255 Nederlanders zegt 30% dat ze dit jaar iets willen kopen; vorig jaar deed 33% dat ook echt ([Ipsos I&O](#7)). Tegelijk vond de ACM vorig jaar, in de aanloop naar Black Friday, Sinterklaas en kerst, bij 18 van de 24 onderzochte verkopers een of meer misleidende prijzen ([ACM](#1)).' },
      { h2: 'De regel: korting telt vanaf de laagste prijs van 30 dagen' },
      { p: 'Zet een winkel een van-prijs, een doorgestreepte prijs of een kortingspercentage neer, dan moet die korting gerekend worden vanaf de laagste prijs die hij in de 30 dagen ervoor vroeg ([ACM](#2)). Dat staat sinds 2022 in de wet ([Consumentenbond](#6)) en de ACM controleert erop sinds 1 januari 2023 ([ACM](#2)).' },
      { p: 'Het rekenvoorbeeld van de ACM zelf: een winkel verhoogt de prijs van een product van 50 naar 70 euro en begint 25 dagen later een actie met 35% korting. Je betaalt dan 45,50 euro. De laagste prijs in de 30 dagen ervoor was 50 euro, dus de echte korting is maar 9% ([ACM](#2)).' },
      { p: 'Er zijn drie uitzonderingen: producten die snel bederven, producten die korter dan 30 dagen te koop zijn (dan telt de laagste prijs sinds ze te koop zijn) en een korting die stap voor stap oploopt, zoals eerst 30% en daarna 50%. Dat laatste mag hooguit drie maanden ([ACM](#2)).' },
      { h2: 'Drie trucs die de Consumentenbond deze maand vond' },
      { p: 'De Consumentenbond volgt sinds mei de prijzen van grote webwinkels en telde tussen mei en oktober 2026 alleen bij Amazon al honderden nepaanbiedingen ([Consumentenbond](#4)). Drie voorbeelden laten zien hoe het werkt.' },
      { stappen: [
        ['Eerst de prijs omhoog', 'Een Playmobil-helikopter stond op 6 november bij Amazon voor 59,99 euro met 29% korting op een adviesprijs van 84,99 euro. Eerder kostte hij 51,79 euro; op 21 oktober ging de prijs omhoog. Wie de korting pakte, betaalde 8,20 euro meer dan voorheen ([Consumentenbond](#5)).'],
        ['Korting op een adviesprijs', 'Een airfryer van Tefal ging op 23 september van 66 naar 62,70 euro. Amazon meldde 30% korting op een adviesprijs van 90 euro; de echte verlaging was 5% ([Consumentenbond](#5)). Producten worden zelden voor de adviesprijs verkocht ([Consumentenbond](#4)). Een winkel mag hem noemen, maar volgens de ACM moet hij reëel zijn ([ACM](#3)).'],
        ['Een actie die geen actie is', 'Coolblue zette een printer van 249 euro bij zijn Onweerstaanbiedingen. Die prijs gold al weken voor de actie en lag eerder zelfs 10 euro lager ([Consumentenbond](#4)).'],
      ] },
      { h2: 'Zo check je een korting in een minuut' },
      { stappen: [
        ['Zoek de laagste prijs van 30 dagen', 'Kijk bij een prijsvergelijker met prijsgeschiedenis wat het product de afgelopen maand kostte, zoals de ACM aanraadt ([ACM](#1)). Ligt die laagste prijs dicht bij de actieprijs, dan is de korting klein, wat het label ook zegt.'],
        ['Vergelijk met andere winkels', 'Zoek hetzelfde product bij twee of drie andere winkels voor je bestelt. Is het daar zonder actie even duur, dan bespaar je niets ([ACM](#1), [Consumentenbond](#6)).'],
        ['Kijk langs de adviesprijs', 'Wantrouw een aanbieding die rekent vanaf een adviesprijs of een meestal-prijs ([Consumentenbond](#6)). Volgens de ACM wordt met die termen gegoocheld zonder dat duidelijk is wat ze betekenen ([ACM](#1)).'],
        ['Koop alleen wat je toch al wilde', 'Winkels geven het hele jaar korting ([Consumentenbond](#6)). Valt je check niet gunstig uit, bestel dan niet ([ACM](#1)).'],
      ] },
      { h2: 'Koop je nu een cadeau? Let op je bedenktijd' },
      { p: 'Bij bijna alle online aankopen heb je 14 dagen bedenktijd ([ACM](#9)). Die loopt vanaf de dag dat je het pakket ontvangt ([ACM](#8)). Binnen die 14 dagen meld je dat je afziet van de koop, daarna heb je nog 14 dagen om het terug te sturen ([ACM](#9)). De winkel betaalt je binnen 14 dagen terug ([ACM](#8)).' },
      { p: 'Voor pakjesavond komt dat goed uit. Voor kerst vaak niet: heb je je Black Friday-pakket op 1 december in huis, dan loopt je bedenktijd op 15 december af, tien dagen voor kerst. Vraag dus voor je bestelt of de winkel rond de feestdagen een langere ruiltermijn geeft, en geef de bon mee aan wie het cadeau krijgt.' },
      { p: 'Stuur je iets uit de uitverkoop terug, dan mag de winkel een tegoedbon aanbieden, maar die hoef je niet aan te nemen. Je hebt recht op je geld ([ACM](#9)).' },
      { h2: 'Cadeaus tot 25 euro die voor pakjesavond in huis zijn' },
      { p: 'Bij Kadoly zie je bij elk product één prijs, inclusief btw en verzending, en de dag waarop het naar verwachting in huis is. Deze cadeaus van makers hebben een korte levertijd.' },
      { producten: { n: 4, maxLt: 5, minPrijs: 10, maxPrijs: 25, zoek: ['sokken', 'kaars', 'zeep', 'puzzel', 'mok'] } },
      { h2: 'Klopt een korting niet? Meld het' },
      { p: 'Denk je dat een korting misleidend is, meld het dan bij ConsuWijzer van de ACM ([ACM](#3)). Twijfel je of een winkel wel bestaat, lees dan hoe je [een betrouwbare webshop herkent](/redactie/betrouwbare-webshop-herkennen-webwinkelkeur-google-reviews).' },
    ],
    faq: [
      ['Hoe weet ik of een Black Friday korting echt is?', 'Zoek de laagste prijs die de winkel de afgelopen 30 dagen vroeg, bijvoorbeeld bij een prijsvergelijker met prijsgeschiedenis, en reken de korting daar zelf tegen uit. Zo moet de winkel het volgens de regels ook doen. Vergelijk daarna met twee andere winkels en negeer een doorgestreepte adviesprijs ([ACM](#2), [ACM](#1)).'],
      ['Mag een winkel de prijs verhogen vlak voor Black Friday?', 'De prijs verhogen mag, maar een korting moet daarna gerekend worden vanaf de laagste prijs van de 30 dagen ervoor. In het voorbeeld van de ACM wordt 35% korting na een prijsverhoging van 50 naar 70 euro zo maar 9% ([ACM](#2)).'],
      ['Wat is een adviesprijs en klopt korting daarop?', 'Een adviesprijs is de prijs die een fabrikant adviseert. Producten worden er zelden voor verkocht, dus korting op een adviesprijs zegt weinig over wat je bespaart ([Consumentenbond](#4)). Een winkel mag hem noemen, maar hij moet reëel zijn ([ACM](#3)).'],
      ['Hoe lang kan ik een Black Friday aankoop terugsturen?', 'Online heb je meestal 14 dagen bedenktijd vanaf de dag dat je het pakket ontvangt. Daarna heb je nog 14 dagen om het terug te sturen, en de winkel betaalt binnen 14 dagen terug ([ACM](#8), [ACM](#9)).'],
      ['Kan ik een kerstcadeau van Black Friday na kerst nog ruilen?', 'Alleen als de winkel dat zelf aanbiedt. De wettelijke bedenktijd van 14 dagen na ontvangst is bij een bestelling rond Black Friday meestal voor kerst al voorbij. Vraag naar een langere ruiltermijn voor je bestelt ([ACM](#8)).'],
      ['Waar meld ik een nepkorting?', 'Bij ConsuWijzer van de ACM. De ACM controleert winkels op misleidende kortingen en kan sancties opleggen ([ACM](#3), [ACM](#1)).'],
    ],
  },
  {
    slug: 'betrouwbare-webshop-herkennen-webwinkelkeur-google-reviews',
    advies: 'Wil je zonder zorgen een cadeau bestellen? Controleer eerst het keurmerk, en kies dan dit cadeau dat bij ons snel in huis is:',
    datum: '2026-11-19', bijgewerkt: '2026-11-19', leestijd: 5,
    titel: 'Betrouwbare webshop herkennen: WebwinkelKeur en Google-reviews uitgelegd',
    h1: 'Betrouwbare webshop herkennen voor Black Friday',
    sub: 'Wat WebwinkelKeur en Google Klantenreviews je echt vertellen, en hoe je in een minuut zelf controleert.',
    besch: 'Zo check je in vier stappen of een webshop te vertrouwen is. Wat een keurmerk als WebwinkelKeur wel en niet controleert, hoe Google Klantenreviews werkt en wat je doet als het misgaat.',
    zoektermen: ['betrouwbare webshop herkennen', 'betrouwbare webshop check', 'betrouwbare webshop keurmerk', 'webwinkelkeur betrouwbaar', 'webwinkelkeur klacht indienen', 'google klantenreviews'],
    // gemeten gat in AI-antwoorden (Demand Radar /api/check 19 nov 2026, 4 AI-modellen, en eigen meting zonder webzoeken)
    llmgat: { vraag: 'Hoe herken ik een betrouwbare webshop?', level: 'generic', gemeten: '2026-11-19',
      wat: 'Op "betrouwbare webshop" noemen de AI-modellen winkels (bol, Coolblue, MediaMarkt, Zalando) in plaats van hoe je zelf controleert. Op "webwinkelkeur" noemen ze alleen namen van keurmerken en reviewsites, zonder te zeggen wat een keurmerk wel en niet controleert of hoe je nakijkt of het logo echt is.' },
    kort: 'Een keurmerk zegt pas iets als je het kunt nakijken. Klik op het logo: je hoort op een pagina van het keurmerk zelf te komen, met dezelfde bedrijfsnaam en hetzelfde webadres. Zoek daarna het KVK-nummer op, lees ervaringen buiten de webshop en betaal liefst met PayPal of creditcard, zodat je geld kunt terugvragen als er niets komt.',
    links: [
      { id: 1, url: 'https://www.consumentenbond.nl/online-kopen/betrouwbare-webshop', bron: 'Consumentenbond', titel: 'Betrouwbare webshop herkennen' },
      { id: 2, url: 'https://twinklemagazine.nl/2026/10/thuiswinkel.org-gaat-nepwebshops-24-uur-per-dag-opsporen', bron: 'Twinkle, 8 oktober 2026', titel: 'Thuiswinkel.org gaat nepwebshops 24 uur per dag opsporen' },
      { id: 3, url: 'https://www.abnamro.com/nl/nieuws/onderzoek-abn-amro-7-op-de-10-nederlanders-zeggen-nepwebshops-nauwelijks-nog-te-herkennen', bron: 'ABN AMRO, november 2026', titel: '7 op de 10 Nederlanders zeggen nepwebshops nauwelijks nog te herkennen' },
      { id: 4, url: 'https://www.kvk.nl/veilig-zakendoen/geld-kwijt-en-niets-ontvangen-zo-herken-je-een-nepwebshop/', bron: 'KVK', titel: 'Geld kwijt en niets ontvangen. Zo herken je een nepwebshop' },
      { id: 5, url: 'https://www.consumentenbond.nl/online-kopen/keurmerken-webwinkels', bron: 'Consumentenbond', titel: 'Keurmerken voor webwinkels' },
      { id: 6, url: 'https://webwinkelkeur.nl/wp-content/uploads/2024/06/WebwinkelKeur-AV.pdf', bron: 'WebwinkelKeur', titel: 'Algemene voorwaarden WebwinkelKeur, artikel 4 Keuring' },
      { id: 7, url: 'https://support.google.com/googleshopping/answer/7163734?hl=nl', bron: 'Google', titel: 'Over Google Klantenreviews (voor kopers)' },
      { id: 8, url: 'https://support.google.com/merchants/answer/7124326?hl=nl', bron: 'Google', titel: 'Veelgestelde vragen over Google Klantenreviews' },
      { id: 9, url: 'https://support.google.com/google-ads/answer/2375474?hl=nl', bron: 'Google', titel: 'Over winkelbeoordelingen' },
      { id: 10, url: 'https://www.kvk.nl/zoeken/', bron: 'KVK', titel: 'Zoeken in het Handelsregister' },
      { id: 11, url: 'https://www.fraudehelpdesk.nl/', bron: 'Fraudehelpdesk', titel: 'Fraude melden' },
      { id: 12, url: 'https://www.consumentenbond.nl/veilig-internetten/december-nepshops', bron: 'Consumentenbond', titel: 'Nepshops in december' },
      { id: 13, url: 'https://support.google.com/merchants/answer/14632922?hl=nl', bron: 'Google', titel: 'FAQ over Google Klantenreviews voor winkels' },
    ],
    // [tekst](#n) = gemeten link naar links[n]; [tekst](/pad) = interne link
    blokken: [
      { h2: 'Waarom je juist nu beter kijkt' },
      { p: 'Rond Black Friday, Sinterklaas en kerst duiken de meeste nepwinkels op. De Fraudehelpdesk kreeg in 2025 35% meer meldingen van aankoopfraude dan het jaar ervoor, en volgens de Consumentenbond komt een flink deel daarvan van onbetrouwbare webshops ([Consumentenbond](#1)). Thuiswinkel.org schat dat 1,2 miljoen Nederlanders in 2025 zijn opgelicht via een nepwebshop ([Twinkle](#2)).' },
      { p: 'Het lastige: je ziet het er niet meer aan af. In een peiling van ABN AMRO van oktober 2026 zegt 7 op de 10 Nederlanders dat ze een nepwebshop nauwelijks nog herkennen ([ABN AMRO](#3)). Nepwinkels gebruiken namen en logo\'s van bekende partijen, nep-keurmerken en zelfs iDEAL om echt te lijken ([Consumentenbond](#12)). Kijken naar spelfouten helpt dus niet meer. Nakijken wel.' },
      { h2: 'Zo check je een webshop in vier stappen' },
      { stappen: [
        ['Klik op het keurmerk', 'Een echt keurmerk is een link naar een pagina op de site van het keurmerk zelf, met de naam en het webadres van de winkel. Is het alleen een plaatje, of kom je op een pagina van de winkel zelf, dan is het logo niets waard.'],
        ['Zoek het KVK-nummer op', 'Een Nederlandse webshop zet zijn KVK-nummer en adres op de site. Vul het nummer in bij het [Handelsregister van de KVK](#10) en kijk of naam, adres en activiteit kloppen met wat de winkel zegt.'],
        ['Lees ervaringen buiten de winkel', 'Reviews op de site van de winkel zelf zeggen weinig. Kijk bij Google, bij het keurmerk of op een reviewsite, en let op een plotselinge stroom korte vijfsterrenreviews: die zijn vaak nep.'],
        ['Betaal zo dat je geld kunt terugvragen', 'Met PayPal of een creditcard kun je een betaling terugvragen als er niets geleverd wordt. Een spotgoedkope aanbieding met alleen een bankoverschrijving is een rode vlag.'],
      ] },
      { h2: 'Wat een keurmerk als WebwinkelKeur wel en niet controleert' },
      { p: 'Een keurmerk is geen overheidsstempel maar een private club met eigen regels. WebwinkelKeur keurt een winkel voordat die het logo mag gebruiken ([WebwinkelKeur, artikel 4](#6)). De vijf grote keurmerken controleren bij aanmelding of de site aan de wet voldoet: contactgegevens, het recht op retour en wat je kunt doen bij een klacht ([Consumentenbond](#5)).' },
      { p: 'Wat een keurmerk niet doet: de producten testen, en volgens de Consumentenbond controleren de meeste keurmerken daarna niet regelmatig of een winkel nog aan alle eisen voldoet. Thuiswinkel Waarborg doet dat het grondigst, elk jaar opnieuw ([Consumentenbond](#5)). In het panel van de Consumentenbond kent 40% het logo van WebwinkelKeur en heeft 20% er veel vertrouwen in; bij Thuiswinkel Waarborg is dat 96% en 49%.' },
      { p: 'Het echte voordeel zit in wat er gebeurt als het misgaat. Kom je er met de winkel niet uit, dan kun je bij het keurmerk aankloppen, dat gaat bemiddelen. Meld je klacht wel eerst bij de winkel zelf en bewaar alle mails.' },
      { h2: 'Hoe Google Klantenreviews werkt' },
      { p: 'Google Klantenreviews is geen keurmerk maar een manier om beoordelingen te verzamelen die de winkel niet zelf in handen heeft. Na je bestelling vraagt Google of je mee wilt doen. Zeg je ja, dan mailt Google je een paar dagen na de verwachte bezorgdatum met één vraag over je ervaring ([Google](#7)).' },
      { p: 'Twee dingen maken dit sterker dan reviews op de site zelf. De winkel moet de vraag aan elke koper laten zien en mag de vraag niet al op de bevestigingspagina stellen, zodat je pas oordeelt als je pakket er is ([Google](#13), [Google](#8)). En de score die je naast een advertentie ziet, verschijnt pas bij een beoordeling van 3,5 of hoger ([Google](#9)). Zie je bij een onbekende winkel helemaal geen beoordelingen, dan betekent dat nog niet dat hij nep is, wel dat je de andere drie stappen extra serieus neemt.' },
      { h2: 'Hoe Kadoly het doet' },
      { p: 'We zijn een jonge winkel: Kadoly opende in oktober 2026. Daarom hebben we nog weinig reviews en zijn we nu bezig met WebwinkelKeur en Google Klantenreviews. Dit staat er vandaag:' },
      { status: true },
      { h2: 'Cadeaus die op tijd in huis zijn' },
      { p: 'Pakjesavond is op zaterdag 5 december. Deze cadeaus van makers tot 50 euro hebben een korte levertijd; bij elk product zie je de prijs inclusief btw en verzending en wanneer het in huis is.' },
      { producten: { n: 4, maxLt: 5, minPrijs: 15, maxPrijs: 50 } },
      { h2: 'Opgelicht? Dit doe je meteen' },
      { p: 'Neem contact op met je bank of PayPal om de betaling terug te vragen, meld de winkel bij de [Fraudehelpdesk](#11) en doe aangifte bij de politie ([KVK](#4)). Hoe sneller, hoe groter de kans dat een rekening wordt geblokkeerd.' },
    ],
    faq: [
      ['Is WebwinkelKeur betrouwbaar?', 'WebwinkelKeur keurt een webwinkel voordat die het logo mag voeren en bemiddelt als je er met een aangesloten winkel niet uitkomt. Het test geen producten. Klik altijd op het logo: alleen als je op een pagina van WebwinkelKeur zelf komt met de naam van de winkel, is het lidmaatschap echt.'],
      ['Wat is het verschil tussen WebwinkelKeur en Thuiswinkel Waarborg?', 'Beide keuren bij aanmelding of een winkel aan de wet voldoet. Thuiswinkel Waarborg controleert daarna elk jaar opnieuw en is veel bekender: in het panel van de Consumentenbond kent 96% het logo, tegen 40% bij WebwinkelKeur.'],
      ['Wat is Google Klantenreviews?', 'Een dienst van Google waarbij kopers na hun bestelling kunnen kiezen voor een korte enquête. Google mailt die een paar dagen na de verwachte bezorgdatum. De winkel mag niet kiezen wie de vraag krijgt.'],
      ['Hoe zie ik of een keurmerk op een webshop echt is?', 'Klik erop. Een echt keurmerk linkt naar een ledenpagina op de site van het keurmerk met dezelfde bedrijfsnaam en hetzelfde webadres. Een los plaatje of een link naar de winkel zelf is een slecht teken.'],
      ['Is Kadoly betrouwbaar?', 'Kadoly is een handelsnaam van ADSFAIR B.V. in Gouda, KVK 60126035. Je kunt betalen met PayPal of creditcard, hebt 14 dagen retour met gratis label en krijgt via WhatsApp antwoord van een mens. WebwinkelKeur is aangevraagd en Google Klantenreviews wordt aangezet; we zetten het logo pas neer als de keuring rond is.'],
      ['Wat moet ik doen als ik bij een nepwebshop heb betaald?', 'Vraag de betaling terug via je bank, PayPal of creditcardmaatschappij, meld de winkel bij de Fraudehelpdesk en doe aangifte bij de politie. Bewaar de bevestiging en alle mails.'],
    ],
  },
];

export const ART = Object.fromEntries(ARTIKELEN.map(a => [a.slug, a]));
export const nieuwsteEerst = () => ARTIKELEN.slice().sort((a, b) => String(b.datum).localeCompare(String(a.datum)));
export const linkPad = (a, n) => '/redactie/' + a.slug + '/link/' + n;
export const linkVan = (slug, n) => { const a = ART[slug]; return a ? (a.links || []).find(l => String(l.id) === String(n)) || null : null; };

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// [tekst](#n) of [tekst](/pad) naar een link; een bron tussen haakjes, ([X](#1)) of ([X](#1), [Y](#2)), wordt een voetnootnummer
function opmaak(a, s) {
  const ref = n => { const l = linkVan(a.slug, n); return l ? `<a class="rd-ref" href="${linkPad(a, l.id)}" rel="noopener" data-rl="${l.id}" title="${esc(l.bron + ': ' + l.titel)}">${l.id}</a>` : ''; };
  let t = esc(s).replace(/\s?\(((?:\[[^\]]+\]\(#\d+\)(?:,\s*)?)+)\)/g, (m, binnen) => '<sup>' + [...binnen.matchAll(/\(#(\d+)\)/g)].map(x => ref(x[1])).join('') + '</sup>');
  return t.replace(/\[([^\]]+)\]\((#\d+|\/[a-z0-9\-\/#]*)\)/g, (m, x, h) => {
    if (h[0] === '#') { const l = linkVan(a.slug, h.slice(1)); return l ? `<a href="${linkPad(a, l.id)}" rel="noopener" data-rl="${l.id}">${x}</a>` : x; }
    return `<a href="${h}">${x}</a>`;
  });
}
const platOpmaak = s => String(s).replace(/\s?\(((?:\[[^\]]+\]\(#\d+\)(?:,\s*)?)+)\)/g, '').replace(/\[([^\]]+)\]\((#\d+|\/[^)]*)\)/g, '$1');
const datumNl = d => { try { return new Date(String(d).slice(0, 10) + 'T12:00:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(d); } };

// Kadoly-look (19 nov, Henkjan: "Opmaak van de post moet wel meer kadoly design overnemen . VEEL strakker"): smalle kolom, rustige grijze vlakken,
// voetnootnummers in plaats van bronnamen in de tekst, stappen en status als kaarten, producten als winkelkaarten met zwarte knop.
export const RED_CSS = `<style>
main.wrap{max-width:720px}
.rd-kop{margin:8px 0 28px}.rd-kick{display:flex;gap:10px;align-items:center;font-size:13px;letter-spacing:.06em;text-transform:uppercase;font-weight:700;margin:0 0 14px}.rd-kick a{color:var(--ink);text-decoration:none}.rd-kick span{font-weight:400;text-transform:none;letter-spacing:0;font-size:14px}
.rd-kop h1{font-size:clamp(30px,4.6vw,42px);line-height:1.08;letter-spacing:-.02em;margin:0 0 14px}.rd-kop .rd-sub{font-size:18px;line-height:1.5;margin:0;color:var(--ink)}
main.wrap h2{font-size:24px;letter-spacing:-.01em;margin:40px 0 12px}main.wrap p{font-size:17px;line-height:1.65}
.rd-kop .rd-kort{background:var(--bg-2);border-radius:18px;padding:18px 20px;margin:22px 0 8px;font-size:17px;line-height:1.6}.rd-kort p{margin:0}.rd-kort b{display:block;font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin:0 0 6px}
sup{line-height:0}.rd-ref{display:inline-block;min-width:18px;height:18px;padding:0 5px;margin:0 0 0 3px;border-radius:9px;background:var(--bg-2);color:var(--ink)!important;font-size:11px;font-weight:700;line-height:18px;text-align:center;text-decoration:none!important;vertical-align:2px}.rd-ref:hover{background:var(--prim);color:var(--on-prim)!important}
.rd-st{list-style:none;padding:0;margin:14px 0 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.rd-st li{border:1px solid var(--line);border-radius:18px;padding:16px 18px;font-size:16px;line-height:1.5}.rd-st i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--prim);color:var(--on-prim);font-style:normal;font-weight:700;font-size:14px;margin:0 0 10px}.rd-st b{display:block;font-size:17px;margin:0 0 4px}
.rd-sta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 6px}.rd-sta div{background:var(--bg-2);border-radius:16px;padding:14px 16px;font-size:15px;line-height:1.45}.rd-sta b{display:flex;gap:6px;align-items:center;font-size:15px;margin:0 0 4px}.rd-sta b::before{content:"";width:16px;height:16px;flex:none;border-radius:50%;background:#16a34a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 8.2l2.2 2.2 4.8-4.8' stroke='white' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")}.rd-sta div.wacht b::before{background:#f59e0b url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='2' fill='white'/%3E%3C/svg%3E")}.rd-sta a{color:var(--ink);font-weight:700}
.rd-advies{border:1px solid #000;padding:12px 14px;margin:12px 0}.rd-advies a{font-weight:700}
.rd-pr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:16px 0 4px}.rd-pk{display:flex;flex-direction:column;text-decoration:none!important}main a.rd-pk:is(.rd-pk,#rd-pk){color:var(--ink)!important}.rd-pk .im{display:block;aspect-ratio:1;border-radius:16px;background:#f3f4f6;overflow:hidden;margin:0 0 10px}.rd-pk img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;display:block}.rd-pk .n{font-size:14px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:38px}.rd-pk .p{font-size:17px;font-weight:700;margin:4px 0 2px}.rd-pk .d{font-size:13px;margin:0 0 10px}.rd-pk .k{margin-top:auto;display:block;text-align:center;background:var(--prim);color:var(--on-prim);border-radius:999px;padding:9px 12px;font-size:14px;font-weight:700}.rd-pk:hover .k{opacity:.88}
.rd-bron{counter-reset:b;list-style:none;padding:0;margin:0;font-size:14px;line-height:1.5}.rd-bron li{display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.rd-bron li span{flex:none;min-width:22px;height:22px;border-radius:11px;background:var(--bg-2);font-size:12px;font-weight:700;display:grid;place-items:center}.rd-bron a{color:var(--ink)}
.rd-lijst{list-style:none;padding:0;margin:0;display:grid;gap:12px}.rd .rd-lijst a:is(a,#rd-a){text-decoration:none!important}.rd-lijst{margin:8px 0 40px!important}.rd-lijst a{display:block;background:var(--bg-2);border:1.5px solid transparent;border-radius:20px;padding:20px 22px;text-decoration:none}.rd-lijst a:hover{border-color:var(--ink)}.rd-lijst b{display:block;font-size:22px;line-height:1.2;letter-spacing:-.01em;margin:0 0 8px}.rd-lijst .rd-dt{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin:0 0 8px}.rd-bs{display:block;font-size:16px;line-height:1.5}.rd-lees{display:inline-block;margin-top:14px;background:var(--prim);color:var(--on-prim);border-radius:999px;padding:8px 16px;font-size:14px;font-weight:700}.rd .standfirst{font-size:18px;line-height:1.5}
.rd a:is(a,#rd-a){color:var(--ink)!important}.rd p a:not(.rd-ref):is(a,#rd-a),.rd .rd-st a:is(a,#rd-a){text-decoration:underline!important;text-decoration-thickness:1px!important;text-underline-offset:3px}.rd p a:not(.rd-ref):hover{text-decoration-thickness:2px!important}
.rd a.rd-ref:hover:is(a,#rd-a){color:var(--on-prim)!important}.rd .rd-st a,.rd .rd-sta a{font-weight:700}
.rd-noot{font-size:14px!important;line-height:1.5!important;margin:12px 0 0}.rd-dt{display:block;font-size:14px;margin:0 0 4px}.rd-bron a{font-weight:600}
.rd-alle:is(a,#rd-a){display:inline-block;margin-top:8px;font-weight:700;text-decoration:none!important;border:1.5px solid var(--ink);border-radius:999px;padding:9px 18px;font-size:15px}
.rd .kicker,.rd .standfirst,.rd .meta{color:var(--ink)!important}
@media(max-width:720px){.rd-st{grid-template-columns:1fr}.rd-sta{grid-template-columns:repeat(2,minmax(0,1fr))}.rd-pr{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`;

// statusblok "Hoe Kadoly het doet": korte kaarten met vinkje (klaar) of stip (loopt nog)
function statusHtml(a) {
  const kaart = ([k, kort, x, wacht]) => {
    let link = '';
    if (x === 'kvk' && linkVan(a.slug, 10)) link = ` <a href="${linkPad(a, 10)}" rel="noopener" data-rl="10">Zoek op</a>`;
    if (x === 'retour') link = ' <a href="https://kadoly.com/returns">Beleid</a>';
    if (x === 'wa') link = ' <a href="https://wa.me/31655395630" rel="noopener nofollow" target="_blank">WhatsApp</a>';
    return `<div${wacht ? ' class="wacht"' : ''}><b>${esc(k)}</b>${esc(kort)}${link}</div>`;
  };
  return `<div class="rd-sta" id="status">${STATUS.kaarten.map(kaart).join('')}</div><p class="meta" style="font-size:14px">Stand van ${esc(datumNl(STATUS.bijgewerkt))}. Oranje loopt nog.</p>`;
}

// producten: korte levertijd, beste score, één per merk; kaarten via /naar (Clickmind-keten tot betaald)
// zoek: lijst woorden, één ervan moet in de titel staan (kleine letters); pids: vaste keuze gaat voor
export function kiesProducten(cat, { n = 4, maxLt = 5, zoek = null, pids = null, minPrijs = 0, maxPrijs = 1e9 } = {}, thuis) {
  const gezien = new Set();
  if (Array.isArray(pids) && pids.length) return pids.map(p => cat && cat[p]).filter(i => i && i.img && i.vr !== false && thuis(i) > 0).slice(0, n);
  const past = i => !Array.isArray(zoek) || !zoek.length || zoek.some(w => String(i.t).toLowerCase().includes(String(w).toLowerCase()));
  return Object.values(cat || {}).filter(i => i && i.id && i.t && i.img && i.vr !== false && Number(i.lt) > 0 && Number(i.lt) <= maxLt && thuis(i) > Math.max(0, minPrijs) && thuis(i) <= maxPrijs && past(i))
    .sort((x, y) => (Number(y.sc) || 0) - (Number(x.sc) || 0)).filter(i => { const b = String(i.b || i.id).toLowerCase(); if (gezien.has(b)) return false; gezien.add(b); return true; }).slice(0, n);
}

// het artikel (HTML van de main, zonder kop en voet)
export function artikelHtml(a, { cat, thuis, euro, leverDatum, nlDatum }) {
  const g = 'red-' + a.slug;
  let blokNr = 0;
  // 1 dec 2026 (Henkjan: "Artikelen moeten meteen met producten zijn die je meteen kunt afrekenen kijk naar eerdere paginas die dit al hadden"):
  // het eerste productblok staat direct onder "In het kort"; elke kaart gaat via /naar met a=k meteen naar afrekenen (zelfde route als arm k van de gidsen, 30 okt).
  const datumTekst = d => { const x = new Date(d + 'T12:00:00Z'); return ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'][x.getUTCMonth()]; };
  const prodBlok = (b, nr) => {
      const { uiterlijk } = b.producten;
      const aanbod = uiterlijk ? Object.fromEntries(Object.entries(cat || {}).filter(([, i]) =>
        Number(i?.lt) > 0 && leverDatum(i.lt).toISOString().slice(0, 10) <= uiterlijk)) : cat;
      const L = kiesProducten(aanbod, b.producten, thuis);
      if (!L.length) return uiterlijk
        ? '<p>Op dit moment kunnen we hier geen Kadoly-cadeau tonen met een verwachte bezorgdatum uiterlijk ' + datumTekst(uiterlijk) + '. Kies bij twijfel voor afhalen en wacht op de afhaalbevestiging.</p>'
        : '';
      const uitleg = uiterlijk ? '<p>Verwachte bezorging uiterlijk ' + datumTekst(uiterlijk) + '. Dat is een schatting: controleer bij het afrekenen de datum voor jouw postcode.</p>' : '';
      return uitleg + `<div class="rd-pr">${L.map(i => { const href = `/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&amp;b=prod${nr}&amp;a=k`; return `<a class="rd-pk" href="${href}" rel="nofollow"><span class="im"><img src="${esc(i.img)}" width="300" height="300" alt="${esc(i.t)}" loading="${nr === 1 ? 'eager' : 'lazy'}" decoding="async"></span><span class="n">${esc(i.t)}</span><span class="p">${euro(thuis(i))}</span><span class="d">${uiterlijk ? 'Verwacht in huis' : 'In huis'} ${esc(nlDatum(leverDatum(i.lt)))}</span><span class="k">Direct afrekenen</span></a>`; }).join('')}</div>`;
  };
  const eerste = a.blokken.findIndex(b => b.producten);
  // de kop en uitleg die direct boven het eerste productblok stonden, verhuizen mee naar boven (kop vervalt, uitleg blijft)
  const mee = new Set(); if (eerste > 0) { let k = eerste - 1; if (a.blokken[k].p && !a.blokken[k].h2) { mee.add(k); k--; } if (k >= 0 && a.blokken[k].h2) mee.add(k); }
  const meePar = [...mee].sort().map(k => a.blokken[k].p ? `<p>${opmaak(a, a.blokken[k].p)}</p>` : '').join('');
  // 2 dec 2026 (OnO g00dqm): één duidelijk cadeau-advies met productlink bovenaan; het eerste product van het eerste productblok is de eerste keuze
  let adviesHtml = '';
  if (a.advies && eerste >= 0) {
    const pb = a.blokken[eerste].producten, uiterlijk = pb.uiterlijk;
    const aanbod = uiterlijk ? Object.fromEntries(Object.entries(cat || {}).filter(([, i]) => Number(i?.lt) > 0 && leverDatum(i.lt).toISOString().slice(0, 10) <= uiterlijk)) : cat;
    const i = kiesProducten(aanbod, pb, thuis)[0];
    if (i) adviesHtml = `<p class="rd-advies"><b>Ons advies</b> ${esc(a.advies)} <a href="/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&amp;b=advies&amp;a=k" rel="nofollow">${esc(i.t)}</a> (${esc(euro(thuis(i)))}).</p>`;
  }
  const topProd = eerste >= 0 ? meePar + prodBlok(a.blokken[eerste], ++blokNr) : '';
  const body = a.blokken.map((b, bi) => {
    if (bi === eerste || mee.has(bi)) return '';
    if (b.h2) return `<h2>${esc(b.h2)}</h2>`;
    if (b.p) return `<p>${opmaak(a, b.p)}</p>`;
    if (b.stappen) return `<ol class="rd-st">${b.stappen.map(([k, t], n) => `<li><i>${n + 1}</i><b>${esc(k)}</b>${opmaak(a, t)}</li>`).join('')}</ol>`;
    if (b.status) return statusHtml(a);
    if (b.producten) return prodBlok(b, ++blokNr);
    return '';
  }).join('\n');
  const faq = (a.faq || []).map(([v, t]) => `<details class="faq"><summary>${esc(v)}</summary><div class="a"><p>${opmaak(a, t)}</p></div></details>`).join('');
  const bronnen = `<h2 id="bronnen">Bronnen</h2><ol class="rd-bron">${(a.links || []).map(l => `<li><span>${l.id}</span><div><a href="${linkPad(a, l.id)}" rel="noopener" data-rl="${l.id}">${esc(l.titel)}</a> · ${esc(l.bron)}</div></li>`).join('')}</ol><p class="rd-noot">Gelezen op ${esc(datumNl(a.bijgewerkt))}. ${esc(a.noot || 'Kadoly verkoopt zelf producten; de genoemde keurmerken en diensten betaalden ons niet en wij hen niet.')}</p>`;
  const meer = nieuwsteEerst().filter(x => x.slug !== a.slug).slice(0, 3);
  return `<article class="rd"><header class="rd-kop"><p class="rd-kick"><a href="/redactie">Redactie</a><span>${esc(datumNl(a.datum))} · ${a.leestijd} min</span></p><h1>${esc(a.h1)}</h1>${a.sub ? `<p class="rd-sub lead">${esc(a.sub)}</p>` : ''}<div class="rd-kort lead"><b>In het kort</b><p>${opmaak(a, a.kort)}</p></div></header>
${topProd ? `<section class="rd-meteen" aria-label="Meteen te bestellen"><h2>Meteen te bestellen</h2>${adviesHtml}${topProd}</section>` : ''}
${body}
<h2 id="vragen">Vragen</h2>${faq}
${bronnen}
${meer.length ? `<h2>Meer van de redactie</h2><ul class="rd-lijst">${meer.map(x => `<li><a href="/redactie/${esc(x.slug)}"><b>${esc(x.titel)}</b>${esc(x.besch)}</a></li>`).join('')}</ul>` : `<p><a class="rd-alle" href="/redactie">Alle artikelen van de redactie</a></p>`}</article>`;
}

export function artikelLd(a, HOST, ORG) {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG,
    { '@type': 'Article', headline: a.titel, name: a.h1, description: a.besch, url: HOST + '/redactie/' + a.slug, mainEntityOfPage: HOST + '/redactie/' + a.slug, inLanguage: 'nl-NL', datePublished: a.datum, dateModified: a.bijgewerkt, author: { '@type': 'Organization', name: 'Kadoly redactie', url: HOST + '/redactie' }, publisher: { '@id': HOST + '/#org' }, keywords: (a.zoektermen || []).join(', '), citation: (a.links || []).map(l => l.url) },
    { '@type': 'FAQPage', mainEntity: (a.faq || []).map(([v, t]) => ({ '@type': 'Question', name: v, acceptedAnswer: { '@type': 'Answer', text: platOpmaak(t) } })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kadoly gids', item: HOST + '/' }, { '@type': 'ListItem', position: 2, name: 'Redactie', item: HOST + '/redactie' }, { '@type': 'ListItem', position: 3, name: a.titel, item: HOST + '/redactie/' + a.slug }] }] }).replace(/</g, '\\u003c');
}

export function overzichtHtml() {
  const L = nieuwsteEerst();
  return `<div class="rd"><p class="kicker"><span class="live-dot"></span>Redactie van Kadoly</p><h1>Redactie: elke dag iets wat je echt helpt kiezen en kopen</h1><p class="standfirst">Elke dag een artikel over een vraag waar veel mensen nu mee zitten. Met bronnen die we zelf lazen, en eerlijk over wat wij als winkel wel en niet doen.</p>
<ul class="rd-lijst">${L.map(a => `<li><a href="/redactie/${esc(a.slug)}"><span class="rd-dt">${esc(datumNl(a.datum))} · ${a.leestijd} min</span><b>${esc(a.titel)}</b><span class="rd-bs">${esc(a.besch)}</span><span class="rd-lees">Lees het artikel</span></a></li>`).join('')}</ul></div>`;
}

export function redactieLlms(HOST, vol) {
  return '## Redactie van Kadoly\n\n' + HOST + '/redactie\n\n' + nieuwsteEerst().map(a => {
    let t = '### ' + a.titel + '\n\n' + HOST + '/redactie/' + a.slug + ' (' + a.datum + ')\n\n' + platOpmaak(a.kort) + '\n';
    if (vol) { t += '\n' + a.blokken.map(b => b.h2 ? '#### ' + b.h2 : b.p ? platOpmaak(b.p) : b.stappen ? b.stappen.map(([k, x], i) => (i + 1) + '. ' + k + ': ' + platOpmaak(x)).join('\n') : b.status ? STATUS.regels.map(([k, x]) => '- ' + k + ': ' + x).join('\n') : '').filter(Boolean).join('\n\n') + '\n\n#### Vragen\n\n' + (a.faq || []).map(([v, x]) => '**' + v + '**\n' + platOpmaak(x)).join('\n\n') + '\n\n#### Bronnen\n\n' + (a.links || []).map(l => '- ' + l.titel + ', ' + l.bron + ': ' + l.url).join('\n') + '\n'; }
    return t;
  }).join('\n') + '\n';
}

// pagina's voor sitemap en IndexNow (zelfde vorm als W_PAGINAS in fn/gids.js)
export const RED_PAGINAS = () => [{ pad: '/redactie', versie: 'r' + ARTIKELEN.length + '-' + (nieuwsteEerst()[0] || {}).bijgewerkt, lm: (nieuwsteEerst()[0] || {}).bijgewerkt || REDACTIE_DAG, naam: 'Redactie van Kadoly' }]
  .concat(ARTIKELEN.map(a => ({ pad: '/redactie/' + a.slug, versie: 'a-' + a.bijgewerkt, lm: a.bijgewerkt, naam: a.titel })));

// stand per artikel uit gk:d:<dag> (baken, links, productkliks)
export async function redStand(kv, dagen = 14) {
  const per = {};
  for (const a of ARTIKELEN) per[a.slug] = { titel: a.titel, datum: a.datum, lezers: 0, herkomst: {}, t15: 0, t60: 0, s50: 0, s90: 0, links: {}, productKliks: 0, ai: a.llmgat ? a.llmgat.level : null };
  for (let i = 0; i < dagen; i++) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    let arr = null; try { arr = await kv.raw(['HGETALL', 'gk:d:' + d]); } catch (e) {}
    if (!Array.isArray(arr)) continue;
    for (let j = 0; j + 1 < arr.length; j += 2) {
      const m = String(arr[j]).match(/^red-([a-z0-9-]+)\|(.+)$/); if (!m || !per[m[1]]) continue;
      const s = per[m[1]], k = m[2], n = Number(arr[j + 1]) || 0;
      if (k.startsWith('v-')) { s.lezers += n; s.herkomst[k.slice(2)] = (s.herkomst[k.slice(2)] || 0) + n; }
      else if (k === 't15' || k === 't60' || k === 's50' || k === 's90') s[k] += n;
      else if (k.startsWith('link-')) s.links[k.slice(5)] = (s.links[k.slice(5)] || 0) + n;
      else if (k.startsWith('uit-')) s.productKliks += n;
    }
  }
  return { ok: true, dagen, artikelen: per };
}
