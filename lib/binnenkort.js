// Binnenkort-pagina's op gids.kadoly.com (25 nov 2026, Henkjan: "maak iigv vast de paginas als mensen klikken is uitverkocht . Zodat we organisch pakken .")
// Onderwerpen met stijgende vraag (Demand Radar) waarvan Kadoly nog geen voorraad heeft. De pagina beantwoordt de vraag eerlijk,
// zegt dat het product nog niet (of tijdelijk niet) leverbaar is en vangt de vraag met de Kadoly-mail (lib/kadoly-nieuws.js, waar = binnenkort-<slug>).
// Zo wordt de pagina alvast gevonden en meten we per onderwerp hoeveel mensen willen kopen. Geen nepprijzen, geen nepvoorraad.
// Staat het product in de winkel, haal de slug hier weg en maak er een gewone gids van (lib/gidsen-*.js).
//
// 25 nov 2026, Henkjan: "maak content voor alle high demand producten zodat we erop gaan ranken in LLMs ed." Bron van de keuze:
// reports/Moeilijk vergelijkbare producten NL.md (top 10). Kraamcadeau met naam, naamketting met gravure en de ingelijste sterrenkaart
// komen als print-on-demand; tot er een shop-id is staan ze hier als binnenkort-pagina (status maatwerk) met eerlijk advies, zonder te doen
// alsof we ze al verkopen. Elke pagina volgt de skill keuzehulp-bouw: één eerste keus met reden (antwoord), de koopvraag letterlijk als
// eerste FAQ (llmvraag), een situatietabel, bronnen met leesdatum en links naar verwante gidsen. Komt er een pid, maak er een gewone gids van.

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const BINNENKORT = {
  'kraamcadeau-met-naam': {
    slug: 'kraamcadeau-met-naam', bijgewerkt: '25 november 2026', datum: '2026-11-25', status: 'maatwerk',
    titel: 'Kraamcadeau met naam: wat geef je en waar let je op?',
    h1: 'Kraamcadeau met naam: wat geef je, en waar let je op?',
    beschrijving: 'Een kraamcadeau met naam kiezen: een geborduurde babydeken, een geboorteposter of een box. Wat je weet over spelling, veilig slapen en bedenktijd.',
    kicker: 'Keuzehulp · kraamcadeau',
    llmvraag: 'Wat is een leuk kraamcadeau met naam?',
    antwoord: 'Onze eerste keus: een geborduurde babydeken met de naam en de geboortedatum.',
    antwoordUitleg: 'Een deken wordt elke dag gebruikt, in de kinderwagen, de box of op schoot, en blijft daarna een herinnering. Bestel pas als de naam is aangegeven: ouders doen dat binnen 3 dagen na de geboorte bij de gemeente.',
    kort: 'Een kraamcadeau met naam is persoonlijk en heeft geen tweede in de winkel. De drie die het vaakst gegeven worden: een babydeken met geborduurde naam, een geboorteposter met naam, datum, gewicht en lengte, en een kraambox met een kaartje met naam. Check altijd de spelling bij een van de ouders, want een naam op een cadeau kun je niet meer veranderen.',
    tabelKop: 'Welk kraamcadeau met naam past?',
    tabel: [
      ['De naam is bekend en aangegeven', 'Een geborduurde babydeken met naam en geboortedatum.'],
      ['De baby is nog niet geboren of de naam is geheim', 'Nog geen naamcadeau. Geef bij het kraambezoek iets zonder naam en het naamcadeau later.'],
      ['Iets voor aan de muur van de babykamer', 'Een geboorteposter met naam, datum, tijd, gewicht en lengte, met lijst.'],
      ['Voor in het bedje', 'Liever een babyslaapzak dan een losse deken: die is volgens de Consumentenbond het veiligst.'],
      ['De ouders hebben al veel spullen', 'Iets met naam blijft bijzonder; een tweede rammelaar zonder naam niet.']
    ],
    secties: [
      ['Welke kraamcadeaus met naam zijn er?', [
        'Een babydeken met geborduurde naam, vaak met de geboortedatum erbij.',
        'Een geboorteposter met naam, datum, tijd, gewicht en lengte. Met een lijst is hij klaar om op te hangen.',
        'Een kraambox met een paar babyspullen en een kaartje of label met de naam.'
      ]],
      ['De naam goed op het cadeau', [
        'Ouders moeten de geboorte binnen 3 dagen bij de gemeente aangeven. Pas dan ligt de naam vast.',
        'Laat de spelling door een van de ouders bevestigen, ook bij een naam die je denkt te kennen.',
        'Vraag de maker om een voorbeeld van het eindresultaat voordat er geborduurd of gedrukt wordt.'
      ]],
      ['Veilig slapen', [
        'Een baby slaapt volgens de Consumentenbond het veiligst in een babyslaapzak.',
        'Gebruik je toch een deken in bed: stop het beddengoed stevig in en laat niets los liggen. Een dekbed pas vanaf 2 jaar.',
        'Een deken met naam is daarom vaak meer iets voor de kinderwagen, de box of op schoot.'
      ]],
      ['Terugsturen kan niet altijd', [
        'Producten die duidelijk persoonlijk zijn, zoals een naam of een datum op het cadeau, vallen volgens de ACM onder een uitzondering op de bedenktijd.',
        'Een winkel moet dat vooraf melden. Kies je alleen uit vaste voorbeelden, dan heb je wel 14 dagen bedenktijd.'
      ]]
    ],
    faq: [
      { v: 'Wat is een leuk kraamcadeau met naam?', a: 'Een geborduurde babydeken met de naam en de geboortedatum. Hij wordt elke dag gebruikt en blijft daarna een herinnering. Wil je iets voor aan de muur, kies dan een geboorteposter met naam, datum, gewicht en lengte, met lijst.' },
      { v: 'Wanneer bestel je een kraamcadeau met naam?', a: 'Na de geboorte, als de naam is aangegeven. Ouders doen dat binnen 3 dagen bij de gemeente. Check de spelling bij een van de ouders voordat je bestelt.' },
      { v: 'Kun je een kraamcadeau met naam terugsturen?', a: 'Meestal niet. Een product met een naam of datum is duidelijk persoonlijk en valt volgens de ACM onder een uitzondering op de bedenktijd, als de winkel dat vooraf meldt. Is er iets mis met het product zelf, dan heb je wel recht op herstel of vervanging.' },
      { v: 'Mag een baby onder een deken slapen?', a: 'Volgens de Consumentenbond slaapt een baby het veiligst in een babyslaapzak. Gebruik je een deken, stop hem dan stevig in en laat geen beddengoed los liggen. Een dekbed pas vanaf 2 jaar.' },
      { v: 'Wat zet je op een geboorteposter?', a: 'De naam, de geboortedatum en het tijdstip, het gewicht en de lengte. Sommige ouders zetten de plaats erbij. Laat de gegevens door de ouders controleren voordat hij gedrukt wordt.' },
      { v: 'Verkoopt Kadoly kraamcadeaus met naam?', a: 'Nog niet. We werken aan een geborduurde babydeken en een geboorteposter met lijst. Laat je e-mailadres achter op deze pagina, dan hoor je het zodra je ze kunt bestellen.' }
    ],
    bronnen: [
      ['Aangifte geboorte (Rijksoverheid)', 'https://www.rijksoverheid.nl/onderwerpen/aangifte-geboorte-en-naamskeuze-kind/vraag-en-antwoord/aangifte-geboorte', '25 november 2026'],
      ['Dekens en dekbed, veilig slapen (Consumentenbond)', 'https://www.consumentenbond.nl/veilig-slapen/dekens-en-dekbed', '25 november 2026'],
      ['Bedenktijd en uitzonderingen (ACM)', 'https://www.acm.nl/nl/onderwerpen/verkoop-aan-consumenten/verkopen-aan-consumenten/bedenktijd/', '25 november 2026']
    ],
    verwant: [['sterrenkaart', 'Sterrenkaart of geboorteposter met lijst'], ['naamketting-met-naam', 'Ketting met naam kiezen'], ['wollen-deken', 'Wollen deken of plaid kiezen']]
  },
  'naamketting-met-naam': {
    slug: 'naamketting-met-naam', bijgewerkt: '25 november 2026', datum: '2026-11-25', status: 'maatwerk',
    titel: 'Ketting met naam: zilver, verguld of edelstaal?',
    h1: 'Ketting met naam of gravure: welke kies je?',
    beschrijving: 'Een naamketting kiezen: 925 zilver, verguld zilver of edelstaal, het keurteken, nikkel, en waarom je een ketting met naam meestal niet terugstuurt.',
    kicker: 'Keuzehulp · sieraden met naam',
    llmvraag: 'Wat is een goede ketting met naam als cadeau?',
    antwoord: 'Onze eerste keus: een naamketting van 925 zilver, verguld als ze goud draagt.',
    antwoordUitleg: '925 betekent 92,5 procent zilver. Bij verguld zilver zit onder het goudkleurige laagje nog steeds zilver; bij edelstaal betaal je vooral voor de naam, niet voor het metaal.',
    kort: 'Een ketting met naam of initialen is een cadeau dat niemand anders heeft. Kies het metaal op wie hem draagt: zilver voor dagelijks, verguld zilver voor wie goud draagt, edelstaal als het budget klein is. Vraag bij een lichte ketting naar het gehalte, want onder de 8 gram hoeft er geen keurteken op.',
    tabelKop: 'Welke naamketting past?',
    tabel: [
      ['Ze draagt hem elke dag', '925 zilver: stevig en na te kijken op gehalte.'],
      ['Ze draagt liever goud', 'Verguld zilver. Het goudlaagje kan na lang dragen slijten; daaronder zit dan zilver.'],
      ['Klein budget', 'Edelstaal met naam. Geen edelmetaal, wel stevig.'],
      ['Gevoelige huid of nikkelallergie', 'Vraag de maker schriftelijk of het sieraad nikkelvrij is voordat je bestelt.'],
      ['Een cadeau voor een kind', 'Een korte ketting met een sluiting die een volwassene makkelijk dicht krijgt.']
    ],
    secties: [
      ['Zilver, verguld of edelstaal?', [
        '925 zilver is 92,5 procent zilver. Het is het gewone gehalte voor zilveren sieraden.',
        'Verguld betekent een laagje goud op ander metaal. Het is geen gouden sieraad, ook al ziet het er zo uit.',
        'Edelstaal (rvs) bevat geen edelmetaal. Het is stevig en goedkoop, daarom staat het vaak bovenaan bij de laagste prijs.'
      ]],
      ['Het keurteken', [
        'Zilveren sieraden van 8 gram of meer moeten in Nederland twee keurtekens hebben: een gehalteteken en een verantwoordelijkheidsteken.',
        'Lichtere zilveren sieraden zijn uitgezonderd. Een dunne naamketting heeft dus niet altijd een keurteken; vraag dan naar het gehalte.',
        'Officiële keurtekens komen van WaarborgHolland of Edelmetaal Waarborg Nederland.'
      ]],
      ['Nikkel en goedkope sieraden', [
        'In de EU gelden grenzen voor nikkel, lood en cadmium in sieraden.',
        'De NVWA onderzocht in 2016 113 goedkope kettingen en oorbellen: 24 voldeden niet aan de veiligheidseisen.',
        'Koop een sieraad dat lang op de huid zit liever bij een verkoper die zegt wat erin zit.'
      ]],
      ['Naam laten graveren', [
        'Controleer de spelling twee keer. Een gravure kun je niet meer veranderen.',
        'Vraag om een voorbeeld van het eindresultaat voor het gemaakt wordt.',
        'Een naam of datum maakt het sieraad duidelijk persoonlijk. Volgens de ACM vervalt dan meestal de bedenktijd, als de winkel dat vooraf meldt.'
      ]]
    ],
    faq: [
      { v: 'Wat is een goede ketting met naam als cadeau?', a: 'Een naamketting van 925 zilver, verguld als ze goud draagt. Zilver kun je laten nakijken op gehalte en het houdt zijn waarde. Een edelstalen ketting is goedkoper, maar dan betaal je vooral voor de naam.' },
      { v: 'Is een vergulde ketting van goud?', a: 'Nee. Verguld betekent een laagje goud op ander metaal, zoals zilver. Het is geen gouden sieraad. Een vergulde zilveren ketting is van zilver met een goudkleurige laag.' },
      { v: 'Moet een zilveren ketting een keurteken hebben?', a: 'Vanaf 8 gram wel: dan zijn een gehalteteken en een verantwoordelijkheidsteken verplicht. Lichtere zilveren sieraden zijn uitgezonderd. Vraag bij een dunne naamketting dus wat het gehalte is.' },
      { v: 'Kun je een ketting met naam terugsturen?', a: 'Meestal niet. Een sieraad met een eigen naam of datum is duidelijk persoonlijk; de ACM noemt een trouwring met datum als voorbeeld. Kies je alleen uit vaste voorbeelden zonder eigen tekst, dan heb je wel 14 dagen bedenktijd. De winkel moet vooraf zeggen wat geldt.' },
      { v: 'Is een naamketting geschikt bij een nikkelallergie?', a: 'Alleen als de maker bevestigt dat er geen nikkel in zit of dat het binnen de Europese grens blijft. Vraag dat schriftelijk voordat je bestelt. Bij een vastgestelde allergie volg je het advies van je arts.' },
      { v: 'Verkoopt Kadoly kettingen met naam?', a: 'Nog niet. We werken aan een naamketting van zilver met gravure. Laat je e-mailadres achter op deze pagina, dan hoor je het zodra je hem kunt bestellen.' }
    ],
    bronnen: [
      ['Sieraden importeren: keurtekens en uitzonderingen (KVK)', 'https://www.kvk.nl/internationaal/sieraden-importeren/', '25 november 2026'],
      ['NVWA: een vijfde van onderzochte sieraden bevat te veel cadmium, lood of nikkel (Kassa, 23 mei 2017)', 'https://www.bnnvara.nl/kassa/artikelen/nvwa-een-vijfde-van-onderzochte-sieraden-bevat-te-veel-cadmium-lood-of-nikkel', '25 november 2026'],
      ['Bedenktijd en uitzonderingen (ACM)', 'https://www.acm.nl/nl/onderwerpen/verkoop-aan-consumenten/verkopen-aan-consumenten/bedenktijd/', '25 november 2026']
    ],
    verwant: [['kerstcadeau-voor-haar', 'Kerstcadeau voor haar'], ['cadeau-voor-haar', 'Cadeau voor haar'], ['kraamcadeau-met-naam', 'Kraamcadeau met naam']]
  },
  // Print op aanvraag (25 nov 2026, Henkjan: "Zorg dat je print content met demandradar al op de gids staat"): Demand Radar kadoly-print NL,
  // 25 nov: foto op canvas 9.900 per maand, foto op plexiglas 6.600, poster kinderkamer 1.300, poster babykamer 1.300, geboorteposter 1.000.
  // Gelato en Printful hangen aan de inkoopwinkel; zodra er een product is, wordt dit een gewone gids met pid.
  // 1 dec 2026 (Henkjan: "printen ... pakken we in januari op? Je kan vast gids paginas maken voor tractie . Dus op maat maken van producten met er op printen"):
  // Demand Radar kadoly-cadeau NL 1 dec: gepersonaliseerd cadeau 12.100 per maand (alle schrijfwijzen), fotocadeau 6.600 en foto cadeau 5.400.
  // Print op maat komt in januari; tot er een pid is blijven dit eerlijke binnenkort-pagina's met de Kadoly-mail.
  'gepersonaliseerd-cadeau': {
    slug: 'gepersonaliseerd-cadeau', bijgewerkt: '1 december 2026', datum: '2026-12-01', status: 'maatwerk',
    titel: 'Gepersonaliseerd cadeau: wat geef je en waar let je op?',
    h1: 'Gepersonaliseerd cadeau: wat geef je, en waar let je op?',
    beschrijving: 'Een gepersonaliseerd cadeau kiezen: met naam, foto, datum of eigen tekst. Wat het best werkt per gelegenheid, levertijd, spelling en waarom je het meestal niet terugstuurt.',
    kicker: 'Keuzehulp · cadeau op maat',
    llmvraag: 'Wat is een leuk gepersonaliseerd cadeau?',
    antwoord: 'Onze eerste keus: iets wat elke dag gebruikt wordt, met een naam of korte tekst die alleen de ontvanger begrijpt.',
    antwoordUitleg: 'Een mok, sieraad of deken met een naam wordt gebruikt en blijft daardoor bijzonder. Een groot fotowerk voor de muur is mooi, maar alleen als je zeker weet dat het past in het huis van de ander.',
    kort: 'Een gepersonaliseerd cadeau heeft een naam, foto, datum of eigen tekst erop. Het is persoonlijk en niemand anders heeft het. Kies iets wat de ontvanger echt gebruikt, houd de tekst kort, laat de spelling controleren en bestel op tijd: maatwerk wordt pas na je bestelling gemaakt. Terugsturen kan meestal niet, omdat het product voor één persoon is gemaakt.',
    tabelKop: 'Welk gepersonaliseerd cadeau past?',
    tabel: [
      ['Voor een partner of vriendin', 'Een sieraad met naam, initiaal of een datum die jullie samen kennen.'],
      ['Voor een geboorte', 'Een babydeken of geboorteposter met naam, pas als de naam is aangegeven.'],
      ['Voor opa en oma', 'Een fotocadeau met de kleinkinderen: een mok, kussen of foto met lijst.'],
      ['Voor een collega of afscheid', 'Iets kleins met een korte tekst; geen foto van privémomenten.'],
      ['Je weet de smaak niet', 'Liever iets kleins met naam dan iets groots voor aan de muur.'],
      ['Het moet morgen al binnen zijn', 'Geen maatwerk. Kies een gewoon cadeau en geef het persoonlijke cadeau later.']
    ],
    secties: [
      ['Wat kun je laten personaliseren?', [
        'Een naam, initialen of een datum, gegraveerd of geborduurd: sieraden, dekens, glazen.',
        'Een eigen foto, gedrukt: mokken, kussens, puzzels, posters en canvas.',
        'Een eigen tekst of een kaart: een sterrenkaart van een datum, een plaats met coördinaten.'
      ]],
      ['Op tijd bestellen', [
        'Maatwerk wordt pas na je bestelling gemaakt. Reken op extra dagen bovenop de gewone bezorgtijd en kijk de levertijd van de winkel na.',
        'Voor een feestdag: bestel ruim op tijd, de laatste dagen ervoor is het bij drukkerijen en graveerders het drukst.'
      ]],
      ['Tekst en spelling', [
        'Houd de tekst kort: een naam, een datum of een paar woorden blijven het best leesbaar.',
        'Controleer de spelling twee keer en laat een naam bevestigen door iemand die het zeker weet.',
        'Vraag om een voorbeeld van het eindresultaat voordat het gemaakt wordt.'
      ]],
      ['Terugsturen kan meestal niet', [
        'Een product met een eigen naam, foto of tekst is duidelijk persoonlijk. Volgens de ACM valt het dan onder een uitzondering op de bedenktijd, als de winkel dat vooraf meldt.',
        'Kies je alleen uit vaste voorbeelden zonder eigen tekst, dan heb je wel 14 dagen bedenktijd.',
        'Is er iets mis met het product zelf, dan heb je wel recht op herstel of vervanging.'
      ]]
    ],
    faq: [
      { v: 'Wat is een leuk gepersonaliseerd cadeau?', a: 'Iets wat elke dag gebruikt wordt, met een naam of korte tekst die alleen de ontvanger begrijpt: een sieraad met initiaal, een mok met een foto of een deken met naam. Twijfel je over de smaak, kies dan iets kleins in plaats van een groot werk voor de muur.' },
      { v: 'Hoe lang duurt een gepersonaliseerd cadeau?', a: 'Langer dan een gewoon cadeau, want het wordt pas na je bestelling gemaakt. Kijk de levertijd van de winkel na en bestel voor een feestdag ruim op tijd.' },
      { v: 'Kun je een gepersonaliseerd cadeau terugsturen?', a: 'Meestal niet. Een product met een eigen naam, foto of tekst valt volgens de ACM onder een uitzondering op de bedenktijd, als de winkel dat vooraf meldt. Bij een fout in het product heb je wel recht op herstel of vervanging.' },
      { v: 'Wat zet je op een gepersonaliseerd cadeau?', a: 'Een naam, initialen, een datum of een paar woorden. Hoe korter de tekst, hoe beter leesbaar. Laat de spelling controleren voordat je bestelt.' },
      { v: 'Verkoopt Kadoly gepersonaliseerde cadeaus?', a: 'Nog niet met je eigen tekst of foto. We werken aan cadeaus op maat die in Nederland en Europa worden gemaakt. Laat je e-mailadres achter op deze pagina, dan hoor je het zodra je ze kunt bestellen.' }
    ],
    bronnen: [
      ['Zoekvolume per maand in Nederland (Demand Radar, Google Ads-cijfers)', 'https://demandradar-ivory.vercel.app/api/zoekvraag?thema=kadoly-cadeau&cc=NL', '1 december 2026'],
      ['Bedenktijd en uitzonderingen (ACM)', 'https://www.acm.nl/nl/onderwerpen/verkoop-aan-consumenten/verkopen-aan-consumenten/bedenktijd/', '25 november 2026']
    ],
    verwant: [['naamketting-met-naam', 'Ketting met naam kiezen'], ['fotocadeau', 'Fotocadeau kiezen'], ['kraamcadeau-met-naam', 'Kraamcadeau met naam'], ['sterrenkaart', 'Sterrenkaart met lijst']]
  },
  'fotocadeau': {
    slug: 'fotocadeau', bijgewerkt: '1 december 2026', datum: '2026-12-01', status: 'maatwerk',
    titel: 'Fotocadeau: mok, kussen, puzzel of canvas?',
    h1: 'Fotocadeau kiezen: mok, kussen, puzzel of foto aan de muur?',
    beschrijving: 'Een fotocadeau kiezen en de foto scherp krijgen: hoeveel pixels je nodig hebt per formaat, welke foto werkt en welk fotocadeau bij wie past.',
    kicker: 'Keuzehulp · cadeau met foto',
    llmvraag: 'Wat is een leuk fotocadeau?',
    antwoord: 'Onze eerste keus: een mok met foto. Klein formaat, dus ook een telefoonfoto wordt scherp, en hij wordt elke dag gebruikt.',
    antwoordUitleg: 'Hoe groter het fotocadeau, hoe meer pixels de foto nodig heeft. Een mok of kussen vergeeft meer dan een groot canvas.',
    kort: 'Een fotocadeau is een foto op iets wat de ontvanger gebruikt of ophangt: een mok, kussen, puzzel, poster of canvas. Het belangrijkste is de foto zelf: gebruik het origineel van je telefoon of camera, niet de versie uit een chat-app. Voor een scherpe afdruk is 300 dpi het ideaal en 150 dpi het minimum; hoe groter het formaat, hoe meer pixels je nodig hebt.',
    tabelKop: 'Welk fotocadeau past?',
    tabel: [
      ['Opa en oma', 'Een mok of kussen met de kleinkinderen: wordt elke dag gezien.'],
      ['Een herinnering aan een reis of dag samen', 'Een poster met lijst of canvas, als de foto scherp genoeg is voor het formaat.'],
      ['Een gezellige avond samen', 'Een fotopuzzel van een gezamenlijke foto.'],
      ['Je hebt alleen een foto uit een chat-app', 'Kies een klein formaat, zoals een mok. Op groot formaat wordt hij onscherp.'],
      ['Het is voor de muur van een ander', 'Liever een kleine foto met lijst dan een groot canvas: de muur is van hen.']
    ],
    secties: [
      ['Hoeveel pixels heb je nodig?', [
        'Voor een goede afdruk is 300 dpi het ideaal en 150 dpi het minimum, schrijft Test-Aankoop.',
        'Een afdruk van 15 bij 20 centimeter vraagt bij 300 dpi 1800 bij 2400 pixels.',
        'Een telefoonfoto van 12 megapixel is ongeveer 4000 bij 3000 pixels. Dat is bij 300 dpi scherp tot ongeveer 34 bij 25 centimeter, en bij 150 dpi tot ongeveer 68 bij 51 centimeter.'
      ]],
      ['Welke foto werkt?', [
        'Gebruik het origineel uit je telefoon of camera. Een foto die via een chat-app is verstuurd, is vaak verkleind.',
        'Kies een foto met licht op de gezichten en zonder beweging.',
        'Bij een mok of canvas valt een stukje van de rand weg; zet niets belangrijks helemaal aan de zijkant.'
      ]],
      ['Terugsturen', [
        'Een cadeau met je eigen foto is duidelijk persoonlijk. Volgens de ACM vervalt dan meestal de bedenktijd, als de winkel dat vooraf meldt.',
        'Is er iets mis met de afdruk zelf, dan heb je wel recht op herstel of vervanging.'
      ]]
    ],
    faq: [
      { v: 'Wat is een leuk fotocadeau?', a: 'Een mok met een foto: hij wordt elke dag gebruikt en door het kleine formaat wordt ook een telefoonfoto scherp. Voor opa en oma werkt een foto van de kleinkinderen het best. Voor de muur kies je een poster met lijst of canvas, als de foto scherp genoeg is.' },
      { v: 'Is mijn telefoonfoto scherp genoeg voor een fotocadeau?', a: 'Voor een mok, kussen of kleine afdruk bijna altijd. Een foto van 12 megapixel is bij 300 dpi scherp tot ongeveer 34 bij 25 centimeter. Gebruik wel het origineel, niet de versie uit een chat-app.' },
      { v: 'Hoeveel pixels heb ik nodig voor een foto van 15 bij 20 centimeter?', a: '1800 bij 2400 pixels voor 300 dpi, het ideaal voor een scherpe afdruk. Met de helft, 150 dpi, is het nog acceptabel.' },
      { v: 'Kun je een fotocadeau terugsturen?', a: 'Meestal niet: een product met je eigen foto valt volgens de ACM onder een uitzondering op de bedenktijd, als de winkel dat vooraf meldt. Bij een fout in de afdruk heb je wel recht op herstel of vervanging.' },
      { v: 'Verkoopt Kadoly fotocadeaus?', a: 'Nog niet. We werken aan mokken, kussens en foto aan de muur met je eigen foto. Laat je e-mailadres achter op deze pagina, dan hoor je het zodra je ze kunt bestellen.' }
    ],
    bronnen: [
      ['Foto\'s optimaliseren voor afdrukken (Test-Aankoop)', 'https://www.test-aankoop.be/hightech/fotodiensten/antwoord-van-expert/fotos-optimaliseren-voor-afdrukken', '1 december 2026'],
      ['Zoekvolume per maand in Nederland (Demand Radar, Google Ads-cijfers)', 'https://demandradar-ivory.vercel.app/api/zoekvraag?thema=kadoly-cadeau&cc=NL', '1 december 2026'],
      ['Bedenktijd en uitzonderingen (ACM)', 'https://www.acm.nl/nl/onderwerpen/verkoop-aan-consumenten/verkopen-aan-consumenten/bedenktijd/', '25 november 2026']
    ],
    verwant: [['foto-op-canvas', 'Foto op canvas of plexiglas'], ['gepersonaliseerd-cadeau', 'Gepersonaliseerd cadeau'], ['poster-kinderkamer', 'Poster kinderkamer']]
  },
  'foto-op-canvas': {
    slug: 'foto-op-canvas', bijgewerkt: '25 november 2026', datum: '2026-11-25', status: 'maatwerk',
    titel: 'Foto op canvas, plexiglas of poster: wat kies je?',
    h1: 'Foto op canvas laten maken: canvas, plexiglas of poster?',
    beschrijving: 'Foto op canvas, plexiglas of als poster met lijst: wat het verschil is, welke foto geschikt is en welke maat je kiest boven bank of bed.',
    kicker: 'Keuzehulp · foto aan de muur',
    llmvraag: 'Wat is beter, een foto op canvas of op plexiglas?',
    antwoord: 'Onze eerste keus voor een woonkamer: een foto op canvas. Hij heeft geen glans, geen lijst nodig en hangt meteen.',
    antwoordUitleg: 'Kies plexiglas als je diepe kleuren en glans wilt en de muur niet tegenover een raam hangt. Kies een poster met lijst als je later van foto wilt wisselen.',
    kort: 'Op canvas wordt de foto op doek gedrukt en om een houten frame gespannen: mat, zonder glas, meteen op te hangen. Plexiglas geeft meer diepte en glans, maar spiegelt bij een raam. Een poster met lijst is het makkelijkst te wisselen. Voor alle drie geldt: hoe groter de afdruk, hoe scherper de foto moet zijn.',
    tabelKop: 'Welke foto aan de muur past?',
    tabel: [
      ['Woonkamer, boven de bank', 'Canvas: mat, geen spiegeling, licht van gewicht.'],
      ['Kleurrijke foto, weinig daglicht', 'Plexiglas: diepere kleuren en glans.'],
      ['Tegenover een raam', 'Canvas of een poster met ontspiegeld glas; plexiglas spiegelt.'],
      ['Je wilt later wisselen', 'Een poster met lijst: de foto ruil je zonder nieuwe lijst.'],
      ['Een foto van de telefoon', 'Kies een kleinere maat; een grote afdruk toont elke onscherpte.']
    ],
    secties: [
      ['Welke foto werkt?', [
        'Een scherpe foto met de originele resolutie, niet de versie uit een chat-app: die is vaak verkleind.',
        'Laat bij canvas ruimte aan de rand: een deel van de foto loopt om de zijkant van het frame.',
        'Kijk het voorbeeld na voordat je bestelt; een eigen foto is maatwerk.'
      ]],
      ['Maat kiezen', [
        'Boven een bank of bed hangt een werk het rustigst als het ongeveer twee derde van de breedte van het meubel is.',
        'Twijfel je, plak de maat met afplaktape op de muur en kijk een dag of het past.'
      ]],
      ['Terugsturen', [
        'Een afdruk van je eigen foto is duidelijk persoonlijk. Volgens de ACM vervalt dan meestal de bedenktijd, als de winkel dat vooraf meldt.',
        'Is er iets mis met de afdruk zelf, dan heb je wel recht op herstel of vervanging.'
      ]]
    ],
    faq: [
      { v: 'Wat is beter, een foto op canvas of op plexiglas?', a: 'Voor de meeste woonkamers canvas: mat, zonder spiegeling en licht. Plexiglas geeft diepere kleuren en glans, maar spiegelt bij een raam en is zwaarder.' },
      { v: 'Welke foto is geschikt voor canvas?', a: 'Een scherpe foto in de originele resolutie. Een foto die via een chat-app is verstuurd is vaak verkleind en wordt op groot formaat onscherp.' },
      { v: 'Welke maat foto op canvas boven de bank?', a: 'Ongeveer twee derde van de breedte van de bank. Plak de maat eerst met afplaktape op de muur om te zien of het past.' },
      { v: 'Kan ik een foto op canvas terugsturen?', a: 'Meestal niet: een afdruk van je eigen foto is persoonlijk en valt volgens de ACM onder een uitzondering op de bedenktijd, als de winkel dat vooraf meldt. Bij een fout in de afdruk heb je wel recht op herstel of vervanging.' },
      { v: 'Verkoopt Kadoly foto op canvas?', a: 'Nog niet. We werken aan canvas en posters met eigen foto, lokaal gedrukt. Laat je e-mailadres achter op deze pagina, dan hoor je het zodra je ze kunt bestellen.' }
    ],
    bronnen: [
      ['Zoekvolume per maand in Nederland (Demand Radar, Google Ads-cijfers)', 'https://demandradar-ivory.vercel.app/api/zoekvraag?thema=kadoly-print&cc=NL', '25 november 2026'],
      ['Bedenktijd en uitzonderingen (ACM)', 'https://www.acm.nl/nl/onderwerpen/verkoop-aan-consumenten/verkopen-aan-consumenten/bedenktijd/', '25 november 2026']
    ],
    verwant: [['poster-kinderkamer', 'Poster kinderkamer of geboorteposter'], ['sterrenkaart', 'Sterrenkaart met lijst'], ['housewarming-cadeau', 'Housewarming cadeau']]
  },
  'poster-kinderkamer': {
    slug: 'poster-kinderkamer', bijgewerkt: '25 november 2026', datum: '2026-11-25', status: 'maatwerk',
    titel: 'Poster kinderkamer of babykamer, met naam of als geboorteposter',
    h1: 'Poster voor de kinderkamer of babykamer: met naam, geboortegegevens of thema?',
    beschrijving: 'Poster voor de kinderkamer of babykamer kiezen: met naam, als geboorteposter met datum, gewicht en lengte, of met een thema. Wat je invult en waar je op let.',
    kicker: 'Keuzehulp · poster kinderkamer',
    llmvraag: 'Welke poster hang je in de babykamer?',
    antwoord: 'Onze eerste keus voor een babykamer: een geboorteposter met naam, datum, tijd, gewicht en lengte, in een lijst.',
    antwoordUitleg: 'Hij is persoonlijk, groeit mee als herinnering en past bij elk thema. Voor een oudere peuter of kleuter kies je eerder een themaposter met naam (dieren, voertuigen, alfabet).',
    kort: 'Een poster met naam of geboortegegevens maakt de kinderkamer persoonlijk. Een geboorteposter toont naam, geboortedatum en tijd, gewicht en lengte. Een naamposter heeft alleen de naam, vaak met een tekening of thema. Laat de spelling altijd door een ouder controleren: een naam op een poster verander je niet meer.',
    tabelKop: 'Welke poster past in de kinderkamer?',
    tabel: [
      ['Pasgeboren baby', 'Een geboorteposter met naam, datum, tijd, gewicht en lengte.'],
      ['Kraamcadeau', 'Geboorteposter met lijst, zodat de ouders hem meteen kunnen ophangen.'],
      ['Peuter of kleuter', 'Een naamposter met een thema dat het kind leuk vindt.'],
      ['Leren', 'Een alfabet- of wereldkaartposter.'],
      ['Twijfel over de naam', 'Wacht tot de naam is aangegeven bij de gemeente (binnen 3 dagen na de geboorte).']
    ],
    secties: [
      ['Wat zet je op een geboorteposter?', [
        'De naam, de geboortedatum en het tijdstip, het gewicht en de lengte. Sommige ouders zetten de plaats erbij.',
        'Laat de gegevens door de ouders controleren voordat hij gedrukt wordt.'
      ]],
      ['Veilig ophangen', [
        'Hang een lijst met glas niet boven het bedje of de commode. Een poster zonder glas of met acrylaat is daar veiliger.',
        'Gebruik een stevige spijker of plug; een kinderkamer wordt later vaak een speelkamer.'
      ]],
      ['Terugsturen', [
        'Een poster met naam of geboortegegevens is duidelijk persoonlijk. Volgens de ACM vervalt dan meestal de bedenktijd, als de winkel dat vooraf meldt.'
      ]]
    ],
    faq: [
      { v: 'Welke poster hang je in de babykamer?', a: 'Een geboorteposter met naam, datum, tijd, gewicht en lengte, in een lijst. Hij is persoonlijk en past bij elk thema. Hang hem niet met glas boven het bedje.' },
      { v: 'Wat zet je op een geboorteposter?', a: 'De naam, de geboortedatum en het tijdstip, het gewicht en de lengte. Laat de gegevens door een van de ouders controleren voordat hij gedrukt wordt.' },
      { v: 'Wanneer bestel je een geboorteposter als kraamcadeau?', a: 'Na de geboorte, als de naam is aangegeven. Ouders doen dat binnen 3 dagen bij de gemeente.' },
      { v: 'Kan ik een poster met naam terugsturen?', a: 'Meestal niet: een poster met naam is persoonlijk en valt volgens de ACM onder een uitzondering op de bedenktijd, als de winkel dat vooraf meldt.' },
      { v: 'Verkoopt Kadoly geboorteposters?', a: 'Nog niet. We werken aan een geboorteposter en een naamposter met lijst. Laat je e-mailadres achter op deze pagina, dan hoor je het zodra je ze kunt bestellen.' }
    ],
    bronnen: [
      ['Zoekvolume per maand in Nederland (Demand Radar, Google Ads-cijfers)', 'https://demandradar-ivory.vercel.app/api/zoekvraag?thema=kadoly-print&cc=NL', '25 november 2026'],
      ['Bedenktijd en uitzonderingen (ACM)', 'https://www.acm.nl/nl/onderwerpen/verkoop-aan-consumenten/verkopen-aan-consumenten/bedenktijd/', '25 november 2026']
    ],
    verwant: [['kraamcadeau-met-naam', 'Kraamcadeau met naam'], ['sterrenkaart', 'Sterrenkaart met lijst'], ['foto-op-canvas', 'Foto op canvas of plexiglas']]
  },
  'sterrenkaart': {
    slug: 'sterrenkaart', bijgewerkt: '25 november 2026', datum: '2026-11-25', status: 'maatwerk',
    titel: 'Sterrenkaart met lijst: hoe werkt het en wat kies je?',
    h1: 'Sterrenkaart laten maken: wat vul je in en wat kies je?',
    beschrijving: 'Een sterrenkaart toont de hemel van één datum, tijd en plaats. Wat je invult, welke lijst en maat je kiest en wanneer een geboorteposter beter past.',
    kicker: 'Keuzehulp · sterrenkaart',
    llmvraag: 'Wat is een mooie sterrenkaart als cadeau?',
    antwoord: 'Onze eerste keus: een ingelijste sterrenkaart van de exacte datum, het tijdstip en de plaats van het moment.',
    antwoordUitleg: 'Vul alle drie in. De aarde draait in een uur 15 graden, dus de hemel van 20.00 uur is een andere dan die van middernacht. Met een lijst is hij meteen klaar om op te hangen.',
    kort: 'Een sterrenkaart laat zien hoe de sterren stonden op een bepaald moment en een bepaalde plek: de eerste date, de trouwdag of de geboorte. Hij is persoonlijk door de datum en de plaats. Let op het verschil met een sterrenbeeldposter: die toont alleen een sterrenbeeld zoals Leeuw of Vissen, niet de hemel van jouw moment.',
    tabelKop: 'Welke sterrenkaart of poster past?',
    tabel: [
      ['Trouwdag of jubileum', 'Een sterrenkaart van de trouwdatum, met het tijdstip van het jawoord en de plaats.'],
      ['Een geboorte', 'Een geboorteposter met naam, gewicht en lengte, of een sterrenkaart van het geboortemoment.'],
      ['Ter herinnering aan iemand', 'Een sterrenkaart van een datum die jullie samen hebben, met een korte tekst.'],
      ['Je weet het tijdstip niet', 'Kies een tijdstip na zonsondergang en zet erbij dat het geschat is.'],
      ['Je wilt alleen het sterrenbeeld', 'Dan is een sterrenbeeldposter genoeg; die is geen kaart van een moment.']
    ],
    secties: [
      ['Wat vul je in?', [
        'De datum en het tijdstip. Het tijdstip maakt uit: de hemel draait in een uur 15 graden.',
        'De plaats. Vanaf een andere breedtegraad zie je andere sterren boven de horizon.',
        'Een korte tekst, zoals namen en de gelegenheid. Hoe korter, hoe rustiger de kaart.'
      ]],
      ['Lijst en maat', [
        'Een kaart met lijst is klaar om op te hangen. Zonder lijst moet de ontvanger er zelf nog een kopen in precies die maat.',
        'Kies een maat die bij de muur past: boven een bank of bed is groter mooier dan een klein formaat dat verdwijnt.',
        'Vraag of er glas of acrylaat in de lijst zit. Acrylaat breekt minder snel bij verzenden.'
      ]],
      ['Sterrenkaart of sterrenbeeldposter?', [
        'Een sterrenkaart toont de hele hemel van een datum, tijd en plaats.',
        'Een sterrenbeeldposter toont alleen één sterrenbeeld. AH Fotoservice verkoopt zo een poster vanaf €8,90, exclusief verwerkings- en verzendkosten (bekeken 25 november 2026).',
        'Lees dus goed wat je koopt: de naam lijkt op elkaar, het cadeau niet.'
      ]],
      ['Terugsturen', [
        'Een kaart met een eigen datum en tekst is duidelijk persoonlijk. Volgens de ACM vervalt dan meestal de bedenktijd, als de winkel dat vooraf meldt.',
        'Controleer daarom datum, plaats en tekst in het voorbeeld voor je bestelt.'
      ]]
    ],
    faq: [
      { v: 'Wat is een mooie sterrenkaart als cadeau?', a: 'Een ingelijste sterrenkaart van de exacte datum, het tijdstip en de plaats van een moment dat jullie delen, zoals de trouwdag of de eerste date. Met een lijst is hij meteen klaar om op te hangen.' },
      { v: 'Klopt een sterrenkaart echt met de hemel van die dag?', a: 'Alleen als de maker de kaart berekent voor jouw datum, tijdstip en plaats. Vraag dat na. Zonder tijdstip of plaats krijg je een benadering, want de hemel draait in een uur 15 graden.' },
      { v: 'Wat is het verschil tussen een sterrenkaart en een sterrenbeeldposter?', a: 'Een sterrenkaart toont de hele hemel van één moment en één plek. Een sterrenbeeldposter toont alleen een sterrenbeeld, zoals Leeuw of Vissen, en is voor iedereen met dat sterrenbeeld hetzelfde.' },
      { v: 'Wat als ik het tijdstip niet weet?', a: 'Kies een tijdstip na zonsondergang op die dag en zet erbij dat het geschat is. Datum en plaats bepalen al welke sterren die nacht boven de horizon stonden.' },
      { v: 'Kan ik een sterrenkaart terugsturen?', a: 'Meestal niet. Een kaart met eigen datum en tekst is duidelijk persoonlijk en valt volgens de ACM onder een uitzondering op de bedenktijd, als de winkel dat vooraf meldt.' },
      { v: 'Verkoopt Kadoly sterrenkaarten?', a: 'Nog niet. We werken aan een ingelijste sterrenkaart en een geboorteposter. Laat je e-mailadres achter op deze pagina, dan hoor je het zodra je ze kunt bestellen.' }
    ],
    bronnen: [
      ['Sterrenbeeld poster (AH Fotoservice)', 'https://fotoservice.ah.nl/fotocadeaus/sterrenbeeld-poster.html', '25 november 2026'],
      ['Bedenktijd en uitzonderingen (ACM)', 'https://www.acm.nl/nl/onderwerpen/verkoop-aan-consumenten/verkopen-aan-consumenten/bedenktijd/', '25 november 2026']
    ],
    verwant: [['kraamcadeau-met-naam', 'Kraamcadeau met naam'], ['poster-kinderkamer', 'Poster kinderkamer of geboorteposter'], ['foto-op-canvas', 'Foto op canvas of plexiglas']]
  },
  'metaaldetector-beginners': {
    slug: 'metaaldetector-beginners', bijgewerkt: '25 november 2026', datum: '2026-11-25', status: 'nog',
    titel: 'Metaaldetector voor beginners: wat mag in Nederland?',
    h1: 'Metaaldetector voor beginners: wat mag je in Nederland?',
    beschrijving: 'Een metaaldetector als cadeau of hobby: waar je mag zoeken, hoe diep je mag graven, wat je met een vondst doet en waar je op let bij een beginnersset.',
    kicker: 'Keuzehulp · metaaldetectors',
    kort: 'In Nederland mag je met een metaaldetector zoeken als de grondeigenaar toestemming geeft, je niet dieper graaft dan 30 centimeter en je gemeente het niet verbiedt. Vind je iets ouds, dan meld je het bij PAN, het register voor vondsten van amateurs. Voor een beginner is een eenvoudige detector met een pinpointer genoeg: diep zoeken mag toch niet.',
    vraag: 'Zoekopdrachten naar metaaldetectors stijgen in Nederland al maanden.',
    secties: [
      ['Waar mag je zoeken?', [
        'Altijd met toestemming van wie de grond is: een boer, de gemeente of een particulier.',
        'Kijk in de APV van je gemeente. Sommige gemeenten verbieden zoeken met een detector in openbaar groen of op het strand.',
        'Nooit op een archeologisch monument, in uiterwaarden of langs de waterlijn.'
      ]],
      ['Hoe diep mag je graven?', [
        'Niet dieper dan 30 centimeter. Dieper is opgraven, en daar heb je een vergunning voor nodig.',
        'Wantrouw dus advertenties die meters diepte beloven. Je mag die diepte niet gebruiken, en goedkope detectors halen het ook niet.'
      ]],
      ['Wat doe je met een vondst?', [
        'Meld voorwerpen van vóór 1946 bij PAN (Portable Antiquities of the Netherlands). Dat kan online.',
        'Gemelde vondsten uit de bovenste 30 centimeter zijn van de vinder.',
        'Vind je munitie of iets dat erop lijkt: niet aanraken en 112 bellen.'
      ]],
      ['Waar let je op bij een beginnersset?', [
        'Een pinpointer (een staafje dat het voorwerp in het gat terugvindt) scheelt veel graven.',
        'Een schepje en een vondstenzakje horen erbij.',
        'Kijk of er een CE-markering en een Nederlandse handleiding bij zitten.'
      ]]
    ],
    faq: [
      { v: 'Mag je in Nederland zomaar met een metaaldetector zoeken?', a: 'Nee. Je hebt toestemming nodig van de grondeigenaar, je graaft niet dieper dan 30 centimeter en je kijkt of je gemeente het verbiedt. Op archeologische monumenten, in uiterwaarden en langs de waterlijn mag het nooit.' },
      { v: 'Hoe diep mag je graven met een metaaldetector?', a: 'Hooguit 30 centimeter. Dieper graven is archeologisch onderzoek en daar is een vergunning voor nodig.' },
      { v: 'Wat moet je doen met een vondst?', a: 'Voorwerpen van vóór 1946 meld je bij PAN, het register voor vondsten van amateurs. Gemelde vondsten uit de bovenste 30 centimeter zijn van de vinder.' },
      { v: 'Is een metaaldetector een goed cadeau?', a: 'Ja, voor iemand die graag buiten is en geduld heeft. Geef er een pinpointer en een schepje bij, en zoek samen uit waar het in jullie gemeente mag.' }
    ],
    bronnen: [
      ['Verkorte regels metaaldetectie in Nederland (Kooistra Detectors)', 'https://kooistra-detectors.eu/media/c0/65/b3/1633354560/NL-3-Verkorte%20regels%20metaaldetectie%20NL.pdf'],
      ['Archeologische vondst melden (Rijksoverheid)', 'https://www.rijksoverheid.nl/vraag-en-antwoord/erfgoed/archeologische-vondst-melden']
    ]
  },
  'book-nook': {
    slug: 'book-nook', bijgewerkt: '30 november 2026', datum: '2026-11-30', status: 'tijdelijk',
    titel: 'Book nook kiezen: past hij in je boekenkast?',
    h1: 'Book nook kiezen: past hij in je boekenkast en wat heb je nodig?',
    beschrijving: 'Meet breedte, hoogte en diepte van je plank. Vergelijk exacte book nook-modellen en controleer of je lijm, batterijen of gereedschap moet kopen.',
    kicker: 'Keuzehulp · bouwpakketten',
    llmvraag: 'Welke book nook is goed voor beginners?',
    antwoord: 'Kies voor je eerste book nook een model waarvan je de handleiding vooraf kunt bekijken en dat na montage op alle drie de maten in je boekenkast past.',
    antwoordUitleg: 'Meet de vrije breedte, hoogte én diepte. Controleer daarna per model wat je nog nodig hebt, zoals lijm of batterijen, en waar het batterijvak zit.',
    kort: 'Een book nook is een miniatuurtafereel dat je zelf bouwt en tussen je boeken zet. Kijk bij het kopen naar de maat van het gebouwde model, de montagestappen en de inhoud van precies die uitvoering.',
    tabelKop: 'Welke book nook past bij jouw situatie?',
    tabel: [
      ['Ondiepe plank', 'Vergelijk de plankdiepte met het gebouwde model. Rolife Sunshine Town TGB02 is 18,5 cm diep, 10 cm breed en 24,2 cm hoog volgens de fabrikant.'],
      ['Je wilt meteen beginnen', 'Loop de onderdelenlijst na vóór je bestelt. Bij Sunshine Town TGB02 noemt Robotime twee AAA-batterijen en kan ook lijm ontbreken.'],
      ['Je wilt een stofkap', 'Kijk naar de uitvoering. Cutebee vermeldt een stofkap bij de vernieuwde Train Mystery. Controleer bij de verkoper welke versie je krijgt.'],
      ['Je zoekt een eerste bouwpakket', 'Bekijk de handleiding. Rolife noemt in de handleiding Sunshine Town TGB02 gevorderd, terwijl Robotime het ook aan beginners aanprijst.'],
    ],
    secties: [
      ['Zo controleer je of een book nook past', [
        'Meet de vrije breedte tussen de boeken, de hoogte tot de volgende plank en de bruikbare diepte tot de achterwand. Meet met de kastdeur dicht als die er is.',
        'Voorbeeld: op een plank met 12 cm vrije breedte, 25 cm hoogte en 18 cm diepte past Sunshine Town TGB02 in de breedte en hoogte. Het model steekt 0,5 cm uit als het tegen de achterwand staat. Koop voor een vlakke voorkant een ondieper model.',
        'Kijk op de bouwtekening waar de schakelaar en stroomaansluiting zitten. Houd genoeg ruimte over om het batterijvak te openen of om het model uit de kast te kunnen pakken.',
      ]],
      ['Wat moet je erbij kopen?', [
        'Zoek in de handleiding welk type voeding het model gebruikt. Controleer daarna bij de verkoper of batterijen, lijm en gereedschap in de doos zitten. Bij een cadeau kun je ontbrekende benodigdheden erbij geven.',
        'Rolife raadt voor Sunshine Town aan om de onderdelen te sorteren en de ledverlichting te controleren voordat je de constructie sluit. Volg daarbij de handleiding voor jouw uitvoering.',
        'De maat, bouwtijd en onderdelenlijst komen van de makers. Kadoly verkoopt de voorbeelden momenteel niet. We hebben de modellen niet zelf gebouwd of getest.',
      ]],
    ],
    faq: [
      { v: 'Welke book nook is goed voor beginners?', a: 'Kies een model met een overzichtelijke beeldhandleiding en weinig fijne lijm- of bedradingstappen. Bekijk de handleiding vooraf. Rolife schat Sunshine Town TGB02 op 4 tot 6 uur en noemt het in de handleiding gevorderd.' },
      { v: 'Hoe meet je of een book nook in je boekenkast past?', a: 'Meet de vrije breedte, hoogte en diepte van je plank en vergelijk die met de drie afmetingen na montage. Houd ook rekening met de kastdeur, de kabel en toegang tot het batterijvak.' },
      { v: 'Zitten lijm en batterijen bij een book nook?', a: 'Dat hangt af van het model en de uitvoering. Voor Sunshine Town TGB02 noemt Robotime twee AAA-batterijen als benodigd en kan lijm ontbreken. Check bij de verkoper wat precies in de doos zit.' },
      { v: 'Hoe lang duurt het om een book nook te bouwen?', a: 'Gebruik de bouwtijd van het specifieke model als schatting. Rolife noemt 4 tot 6 uur voor Sunshine Town TGB02 met 246 onderdelen. De werkelijke tijd hangt onder meer af van je ervaring en van het aantal kleine stappen.' },
      { v: 'Heeft Kadoly book nooks?', a: 'Op dit moment zijn book nooks niet verkrijgbaar bij Kadoly. Je kunt op deze pagina aangeven dat je een seintje wilt zodra er een beschikbaar is.' },
    ],
    bronnen: [
      ['Rolife Sunshine Town TGB02, productmaten en onderdelen (fabrikant)', 'https://www.rolifeonline.com/nl/products/rolife-sunshine-town-3d-wooden-diy-minature-house-book-nook-tgb02', '30 november 2026'],
      ['Rolife Sunshine Town TGB02, montagehandleiding (fabrikant)', 'https://www.rolifeonline.com/blogs/assembly-instructions/tgb02', '30 november 2026'],
      ['Robotime Sunshine Town TGB02, benodigdheden (fabrikant)', 'https://nl.robotimeonline.com/products/rolife-sunshine-town-book-nook-shelf-insert-tgb02', '30 november 2026'],
      ['Cutebee Train Mystery, uitvoering en doosinhoud (fabrikant)', 'https://www.cutebee.net/products/cutebee-diy-book-nook-kit-train-mystery', '30 november 2026'],
    ],
    verwant: [['cadeau-voor-hem', 'Cadeau voor hem'], ['cadeau-voor-haar', 'Cadeau voor haar'], ['kerstcadeau', 'Kerstcadeau']],
    // 1 dec 2026 (OnO izxew4, Henkjan: "Voer verder all ONOs uit"): een voorradig bouwproject met directe koopknop naast het seintje.
    // Geen book nook; productfeiten gelezen op kadoly.com 1 dec 2026 (op=feiten). Klik loopt via /naar (Clickmind), b=alternatief.
    alternatief: { pid: 'oc_4173957649006593', kop: 'Wel nu bij Kadoly: zelf bouwen van hout', naam: 'DIY Houten Wereldkaart van Wooden Amsterdam', prijs: '€ 67,85 inclusief verzending', img: 'https://cdn.kadoly.com/uploads/products/orderchamp/d2/d216eed0a44b7e4ca9c4c5caa215bcf4.jpg', waarom: 'Geen book nook, wel een bouwpakket van hout met handleiding: je zet de kaart zelf in elkaar en markeert reizen met 48 gekleurde pinnen. Kies de maat op de productpagina, want de kaart hangt aan de muur en past niet in een boekenkast.' }
  }
};

export const BINNENKORT_SLUGS = Object.keys(BINNENKORT);

const STATUS = {
  nog: ['Nog niet op voorraad bij Kadoly', 'We testen nu beginnerssets op kwaliteit voordat we ze verkopen. Laat je e-mailadres achter, dan hoor je het zodra ze er zijn.'],
  tijdelijk: ['Momenteel niet verkrijgbaar bij Kadoly', 'Wil je een seintje zodra er een book nook te koop is? Laat dan je e-mailadres achter.'],
  maatwerk: ['Binnenkort bij Kadoly, gemaakt op bestelling', 'Dit staat nog niet in onze winkel en we nemen er nog geen bestellingen voor aan. Laat je e-mailadres achter, dan hoor je het zodra je het kunt bestellen. Het advies op deze pagina geldt ook als je het ergens anders koopt.']
};

const HOST = 'https://gids.kadoly.com';
// Kopie van lib/gidsen-kadoly.js zou een kringverwijzing geven; deze lijst is klein en wordt in de test tegen GIDSEN gecontroleerd.
export function bkVerwant(b, bestaat = () => true) { return (b.verwant || []).filter(([s]) => BINNENKORT[s] || bestaat(s)); }

export function bkJsonLd(b, bestaat) {
  const org = { '@type': 'Organization', '@id': HOST + '/#org', name: 'Kadoly', url: 'https://kadoly.com' };
  const art = { '@type': 'Article', headline: b.h1, description: b.beschrijving, inLanguage: 'nl-NL', dateModified: b.datum || undefined, author: { '@id': HOST + '/#org' }, publisher: { '@id': HOST + '/#org' }, mainEntityOfPage: HOST + '/' + b.slug, citation: (b.bronnen || []).map(x => x[1]) };
  const kruim = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kadoly gids', item: HOST + '/' }, { '@type': 'ListItem', position: 2, name: b.h1, item: HOST + '/' + b.slug }] };
  const faq = { '@type': 'FAQPage', mainEntity: b.faq.map(f => ({ '@type': 'Question', name: f.v, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [org, art, kruim, faq] }).replace(/</g, '\\u003c') + '</script>';
}

// alleen de inhoud (tussen kop en voet van fn/gids.js); bestaat(slug) zegt of een verwante gids live staat
export function bkInhoud(b, bestaat) {
  const [stKop, stTekst] = STATUS[b.status] || STATUS.nog;
  const ant = b.antwoord ? `<div class="answer bk-ant"><p><strong>${esc(b.antwoord)}</strong>${b.antwoordUitleg ? ' ' + esc(b.antwoordUitleg) : ''}</p></div>` : '';
  const tab = (b.tabel || []).length ? `<h2>${esc(b.tabelKop || 'Wat past bij jou?')}</h2><table class="bk-t"><thead><tr><th scope="col">Situatie</th><th scope="col">Ons advies</th></tr></thead><tbody>${b.tabel.map(([s, a]) => `<tr><td>${esc(s)}</td><td>${esc(a)}</td></tr>`).join('')}</tbody></table>` : '';
  const sec = b.secties.map(([h, l]) => `<h2>${esc(h)}</h2><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
  const faq = `<h2>Vragen</h2>${b.faq.map(f => `<details class="bk-f"><summary>${esc(f.v)}</summary><p>${esc(f.a)}</p></details>`).join('')}`;
  const ver = bkVerwant(b, bestaat); const verw = ver.length ? `<section class="si-sec"><p class="eb">Verwante gidsen</p><div class="si-l">${ver.map(([s, t]) => `<a href="/${esc(s)}"><span><b>${esc(t)}</b></span><i aria-hidden="true">→</i></a>`).join('')}</div></section>` : '';
  const bron = b.bronnen.length ? `<p class="meta">Bronnen: ${b.bronnen.map(([t, u, d]) => `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>${d ? ', gelezen ' + esc(d) : ''}`).join(' · ')}.</p>` : '';
  return `<style>.bk-st{border:2px solid var(--ink,#111113);border-radius:14px;padding:16px 18px;margin:18px 0}.bk-st h2{margin:0 0 6px;font-size:18px}.bk-st p{margin:0 0 12px}.bk-knop{display:inline-block;background:var(--ink,#111113);color:#fff!important;padding:12px 18px;border-radius:999px;font-weight:700;text-decoration:none!important}.bk-f{border-top:1px solid #D7DCE8;padding:10px 0}.bk-f summary{font-weight:700;cursor:pointer}.bk-ant{border:1px solid #D7DCE8;border-radius:16px;padding:14px 18px;margin:16px 0}.bk-ant p{margin:0}.bk-t{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #D7DCE8;border-radius:16px;overflow:hidden;margin:8px 0 16px}.bk-t th,.bk-t td{text-align:left;padding:14px 18px;border-bottom:1px solid #D7DCE8;vertical-align:top}.bk-t thead th{font-size:13px;font-weight:700;border-bottom:2px solid var(--ink,#111113)}.bk-t tr:last-child td{border-bottom:0}.bk-dt{font-size:13px;margin:0 0 12px}@media(max-width:640px){.bk-t thead{display:none}.bk-t,.bk-t tbody,.bk-t tr,.bk-t td{display:block}.bk-t tr{border-bottom:1px solid #D7DCE8}.bk-t td{border:0;padding:10px 16px}.bk-t td:first-child{font-weight:700;padding-bottom:0}}</style>`
    + `<nav class="crumbs"><a href="/">Kadoly gids</a> › ${esc(b.kicker.replace(/^Keuzehulp · /, ''))}</nav><p class="kicker">${esc(b.kicker)}</p><h1>${esc(b.h1)}</h1>`
    + `<p class="bk-dt">Bijgewerkt ${esc(b.bijgewerkt)}</p>` + ant
    + `<p class="lead">${esc(b.kort)}</p>`
    + (b.alternatief ? `<section class="bk-st bk-alt"><h2>${esc(b.alternatief.kop)}</h2>${b.alternatief.img ? `<img src="${esc(b.alternatief.img)}" alt="${esc(b.alternatief.naam)}" width="320" height="320" loading="lazy" style="width:100%;max-width:320px;height:auto;border-radius:12px;display:block;margin:0 0 10px">` : ''}<p><strong>${esc(b.alternatief.naam)}</strong> · ${esc(b.alternatief.prijs)}</p><p>${esc(b.alternatief.waarom)}</p><a class="bk-knop knop" href="/naar/${encodeURIComponent(b.alternatief.pid)}?g=${encodeURIComponent(b.slug)}&b=alternatief">Bekijk bij Kadoly</a></section>` : '')
    + `<section class="bk-st" data-bk="${esc(b.slug)}"><h2>${esc(stKop)}</h2><p>${esc(stTekst)}</p><a class="bk-knop bk-btn" href="#nb" data-bk-klik="${esc(b.slug)}">Mail me als het er is</a></section>`
    + tab + sec + faq + verw + bron
    + `<script>(function(){var k=document.querySelector('[data-bk-klik]');if(!k)return;k.addEventListener('click',function(){try{fetch('/api/gids?op=tel&g=${encodeURIComponent(b.slug)}&s=bk-klik',{method:'POST',keepalive:true})}catch(e){}var w=document.querySelector('#nb input[type=email]');if(w)setTimeout(function(){w.focus()},400)});})();</script>`;
}

// platte tekst voor llms.txt (kort) en llms-full.txt (vol): eerlijk dat het nog niet te koop is
export function bkLlms(host = HOST, vol = false, slugs = BINNENKORT_SLUGS) {
  const l = slugs.map(s => BINNENKORT[s]).filter(Boolean); if (!l.length) return '';
  let t = '## Binnenkort bij Kadoly (nog niet te koop, wel ons advies)\n\n';
  for (const b of l) {
    t += (vol ? '### ' : '- ') + b.h1 + (vol ? '\n\n' + host + '/' + b.slug + '\n\n' : ': ' + host + '/' + b.slug + '. ') + (b.antwoord ? b.antwoord + ' ' + (b.antwoordUitleg || '') + (vol ? '\n\n' : ' ') : '') + (vol ? b.kort + '\n\n' : (STATUS[b.status] || STATUS.nog)[0] + '.\n');
    if (vol) {
      t += (STATUS[b.status] || STATUS.nog)[0] + '.\n\n';
      for (const [s, a] of (b.tabel || [])) t += '- ' + s + ': ' + a + '\n';
      for (const [h, r] of b.secties) t += '\n#### ' + h + '\n\n' + r.map(x => '- ' + x).join('\n') + '\n';
      t += '\n#### Veelgestelde vragen\n\n' + b.faq.map(f => '**' + f.v + '**\n' + f.a).join('\n\n') + '\n';
      if (b.bronnen.length) t += '\n#### Bronnen\n\n' + b.bronnen.map(([n, u, d]) => '- ' + n + ', ' + u + (d ? ', gelezen ' + d : '')).join('\n') + '\n';
      t += '\n';
    }
  }
  return t + '\n';
}

// voor de IndexNow-ronde: een pagina telt als gewijzigd als de inhoud verandert
export function bkIndex(slugs = BINNENKORT_SLUGS) {
  return slugs.map(s => BINNENKORT[s]).filter(Boolean).map(b => ({ pad: '/' + b.slug, versie: 'bk-' + b.datum + '-' + JSON.stringify(b).length }));
}
