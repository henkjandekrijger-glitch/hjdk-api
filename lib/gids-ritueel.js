// Redactionele keuzehulpen die ook zonder winkelvoorraad een volledig antwoord geven.
const dag = '2026-11-28';
const gids = (slug, inhoud) => ({slug, bijgewerkt: dag, ...inhoud});
export const RITUEEL = Object.fromEntries([
gids('edelstenen-kiezen', {
  titel: 'Edelstenen kiezen: rozenkwarts, amethist of maansteen?',
  h1: 'Welke edelsteen past bij jouw cadeau?',
  beschrijving: 'Vergelijk rozenkwarts, amethist en maansteen op kleur, gebruik en onderhoud. Lees wat je kunt controleren en wat onderzoek naar kristallen laat zien.',
  kort: 'Kies rozenkwarts voor zachtroze, amethist voor paars en maansteen voor een lichtschijnsel dat met de kijkhoek verandert. Bij een sieraad bepalen ook de zetting, sluiting en het metaal of het bij de drager past.',
  vergelijk: [
    ['Zachtroze sieraad', 'Rozenkwarts. Vraag om een foto van het exemplaar bij daglicht als de tint belangrijk is.'],
    ['Paarse steen voor regelmatig dragen', 'Amethist. Vraag hoe de steen is gezet en volg het onderhoudsadvies voor steen én metaal.'],
    ['Schijnsel dat beweegt in het licht', 'Maansteen. Kies bij veel stoten liever een beschermde zetting of een hanger dan een blootliggende ring.'],
  ],
  gidsLinks: [['gouden-oorbellen','Oorbellen kiezen en metaal controleren']],
  producten: ['oc_4251974389186561','oc_4251974419890177','oc_4251973804032001'],
  uitleg: [
    {kop:'Vraag naar de steen én het sieraad',alineas:['Laat de verkoper opschrijven welke steen en welk basismetaal zijn gebruikt, of de steen is behandeld en of die natuurlijk, in een laboratorium gemaakt of een imitatie is. Een kleurnaam of foto alleen kan dat onderscheid niet aantonen. Vraag bij een hogere prijs welk rapport bij dit exemplaar hoort.','Voor schoonmaken tellen ook de coating, lijm en zetting. Volg de instructie van het sieraad en gebruik geen stoom of ultrasoonbad voor maansteen. Test echtheid niet met een krasproef op je nieuwe sieraad.']},
    {kop:'Wat onderzoek naar rozenkwarts laat zien',alineas:['In een gerandomiseerd onderzoek uit 2025 kregen 138 volwassenen gedurende 14 dagen rozenkwarts of een visueel vergelijkbare placebo. De onderzoekers gebruikten twee angstvragenlijsten. Bij mensen die al in kristallen geloofden nam de gemeten angst af, ongeacht welke steen zij kregen. Tussen rozenkwarts en placebo werd geen verschil aangetoond.','De studie gaat over angst in deze opzet. Ze zegt niets over de emotionele betekenis van een cadeau of de kwaliteit van een sieraad. Kies dus op uiterlijk, draagcomfort en persoonlijke betekenis.']},
  ],
  faq:[
    {v:'Welke edelsteen geef je cadeau aan een beginner?',a:'Kies op de smaak van de ontvanger. Rozenkwarts is zachtroze, amethist paars en maansteen valt op door een bewegend lichtschijnsel. Bij oorbellen zijn gewicht en sluiting ook belangrijk.'},
    {v:'Hoe weet ik of een edelsteen echt is?',a:'Vraag om de materiaalomschrijving, eventuele behandelingen en bij een hogere waarde een identificatierapport dat bij de steen hoort. Kleur alleen bewijst de identiteit niet.'},
    {v:'Helpt rozenkwarts tegen angst?',a:'Een gerandomiseerde studie vond geen specifiek effect van rozenkwarts boven een visueel vergelijkbare placebo. De steen kan wel persoonlijke betekenis hebben.'}
  ],
  bronnen:[
    ['Onderzoek naar rozenkwarts en angst (2025)','https://pubmed.ncbi.nlm.nih.gov/40855750/','Gerandomiseerde vergelijking, 138 volwassenen, twee weken. Publieke onderzoeksfinanciering volgens het artikel. Auteurs verklaren geen belangenconflict. Geen sieradentest.'],
    ['GIA: onderhoud van amethist','https://www.gia.edu/amethyst-care-cleaning','Gemologische voorlichting. GIA biedt ook betaalde identificatiediensten. Geen inspectie van ons aanbod.'],
    ['GIA: onderhoud van maansteen','https://www.gia.edu/moonstone-care-cleaning','Algemene voorlichting over stootgevoeligheid en reiniging. De zetting en afwerking blijven bepalend voor het hele sieraad.'],
  ]
}),
gids('wierook-palo-santo-salie', {
  titel: 'Wierook, palo santo of salie? Rook en herkomst',
  h1: 'Wierook, palo santo of salie kiezen',
  eersteKeus: 'Voor een ritueel zonder rook',
  bolZoek: 'wierook startbundel',
  bolKeuzes: [
    {id:'9300000404140327', naam:'Namasté wierookset met houder', label:'Stokjes en kegels uitproberen',
     waarom:'Volgens de verkoper krijg je acht doosjes stokjes, drie doosjes kegels en een houder voor stokjes.',
     beperking:'Controleer vóór gebruik welke houder geschikt is voor de kegels. De omschrijving geeft geen volledige ingrediëntenlijst of rookmeting.'},
    {id:'9200000050089873', zoekterm:'palo santo', naam:'Jiri & Friends palo santo, 25 g', label:'Los hout proberen', waarom:'De aanbieder omschrijft dit als 25 gram losse houtstokjes. Dat is een andere vorm dan wierook op een drager.', beperking:'Vraag de botanische naam en herkomst van deze partij. Een handelsclaim is geen geverifieerd certificaat.'},
    {id:'9200000095396525', zoekterm:'palo santo', naam:'HEM wierook met palo-santogeur, zes pakjes', label:'Voor een stokjeshouder', waarom:'Volgens de aanbieder zijn dit bamboestokjes met hars, bedoeld om als wierook te branden.', beperking:'De geurbenaming bevestigt de houtsoort of de volledige samenstelling niet.'},
  ],
  beschrijving: 'Vergelijk wierook, palo santo en salie op vorm, herkomst en rook. Met onafhankelijk onderzoek naar fijnstof en opties voor een ritueel zonder rook.',
  kort: 'Wil je een ritueel zonder rook, kies dan voor een vaste plek, een voorwerp of een geluid zonder iets te branden. Kies je wel voor wierook, hout of gedroogd blad, vraag dan wat erin zit en waar het vandaan komt.',
  vergelijk:[
    ['Wierookstokje of kegeltje','Als rook bij je gebruik past, vraag naar basis, geurstoffen en houder. Vorm of het woord natuurlijk zegt weinig over de hoeveelheid fijnstof.'],
    ['Palo santo','Vraag de botanische naam, het herkomstland en hoe de leverancier de oogst kan onderbouwen.'],
    ['Saliebundel','Vraag de soort en herkomst. Gebruik een bundel met onbekende samenstelling niet als je de ingrediënten moet kunnen controleren.'],
  ],
  gidsLinks:[['aroma-diffuser','Geurverspreiders zonder verbranding vergelijken']],
  uitleg:[
    {kop:'Wat koop je precies?',alineas:['Wierook kan uit verschillende mengsels bestaan. Palo santo is een handelsnaam die Kew aan meerdere plantensoorten koppelt. Een naam op de voorkant van de verpakking is daarom onvoldoende om soort of verantwoorde herkomst vast te stellen. Vraag de botanische naam en of informatie over leverancier en herkomst bij de partij hoort.','Volg bij gebruik de instructie van het product. Kies een stabiele, hittebestendige houder en laat iets dat smeult nooit onbeheerd achter. Als je doel is geen rook in huis te brengen, is een voorwerp of geluid zonder geur een beter passende keuze.']},
    {kop:'Wat is daadwerkelijk gemeten?',alineas:['Onderzoekers maten in 2024 fijnstof bij wierookproeven in één leegstaande woning in Californië. Ze vonden fijnstof en verschillen in de samenstelling daarvan tussen de geteste wierooksoorten. Dit waren metingen van emissies in die woning, geen medische uitkomst bij bewoners.','Het onderzoek geeft geen rangorde voor salie, palo santo of elk willekeurig wierookmerk. Ook de woorden natuurlijk, duurzaam of reinigend vertellen je niet hoeveel rook je in jouw kamer krijgt. Een geurverspreider zonder verbranding kan nog geurstoffen afgeven. Voor een geurvrije keuze laat je die ook weg.']},
  ],
  faq:[
    {v:'Wat is het verschil tussen wierook, palo santo en salie?',a:'Wierook is vaak een bereide mix, palo santo een naam voor hout van verschillende plantensoorten en salie wordt onder meer als bundel gedroogd blad verkocht. Bij smeulen ontstaat rook.'},
    {v:'Zijn palo-santohoutjes hetzelfde als wierook met palo-santogeur?',a:'Nee. Losse houtjes worden als hout verkocht. Een geurstokje kan uit een drager en een geurmengsel bestaan, zoals bamboe met hars. Controleer de ingrediënten bij de aanbieder en vergelijk het gewicht van hout niet rechtstreeks met het aantal wierookstokjes.'},
    {v:'Maakt wierook de lucht schoner?',a:'Een woningstudie mat fijnstof dat vrijkwam bij verbranding van wierook. Gebruik wierook niet als methode om de lucht schoon te maken.'},
    {v:'Hoe controleer ik de herkomst van palo santo?',a:'Vraag om de botanische naam, het herkomstland en documentatie over leverancier en oogst die op de partij van toepassing is.'},
  ],
  bronnen:[
    ['Ofodile en collega’s: wierookemissies in een woning (2024)','https://pubmed.ncbi.nlm.nih.gov/38437595/','Primaire metingen in één leegstaande woning. Geen rechtstreekse vergelijking met salie of palo santo. Alfred P. Sloan Foundation en een NSF-beurs zijn vermeld. De auteurs melden geen concurrerende financiële belangen.'],
    ['Royal Botanic Gardens, Kew: de naam palo santo','https://mpns.science.kew.org/mpns-portal/drugDetail?drugName=palo+santo','Namenregister voor plantensoorten. Geen controle van herkomst, oogst of handelsdocumenten van een partij.'],
  ]
}),
gids('klankschaal-kiezen', {
  titel: 'Klankschaal kiezen voor beginners',
  h1: 'Welke klankschaal past bij een beginner?',
  eersteKeus: 'Een schaal die je zacht kunt aanslaan',
  bolZoek: 'klankschaal',
  bolKeuzes: [
    {id:'9300000069185509', naam:'Klankschaal 8 cm met klopper en kussen', label:'Compact beginnen',
     waarom:'De aanbieder noemt een diameter van 8 cm en levert een klopper en kussen mee.',
     beperking:'Vraag om een opname van dit model als de toon doorslaggevend is.'},
    {id:'9200000106549329', naam:'Klankschaal van 250–300 g met aanstrijkhout', label:'Kiezen op gewicht',
     waarom:'De aanbieder noemt het gewicht van de schaal en vermeldt het aanstrijkhout in de set.',
     beperking:'Controleer of je een onderlegger nodig hebt en luister naar het aangeboden exemplaar.'},
    {id:'9300000408712249', naam:'Klankschaal die als koper wordt aangeboden', label:'Materiaal vergelijken', waarom:'Deze optie wordt door de aanbieder als koperen schaal omschreven.', beperking:'Vraag welke legering, maat en accessoires bij deze uitvoering horen. Een materiaalnaam voorspelt de klank niet.'},
  ],
  beschrijving: 'Vergelijk klankschalen op geluid, formaat en klopper. Lees hoe je een geluidsvoorbeeld beoordeelt en wat onderzoek naar klankschalen wel en niet laat zien.',
  kort: 'Kies een schaal waarvan je het exacte model kunt horen, met de klopper die je erbij krijgt. Begin voor thuis met een model dat stabiel staat en waarvan je de klank ook bij een zachte aanslag prettig vindt.',
  vergelijk:[
    ['Thuis oefenen','Vergelijk zachte aanslagen. Vraag welke klopper erbij zit en of een onderlegger wordt meegeleverd.'],
    ['Regelmatig meenemen','Vergelijk buitenmaat, gewicht en bescherming onderweg. Vraag bij kristal hoe het model verpakt wordt.'],
    ['Een specifieke toon zoeken','Vraag een opname van het exemplaar en hoe de frequentie gemeten is. Alleen een getal of materiaalnaam vertelt je niet hoe de schaal klinkt.'],
  ],
  uitleg:[
    {kop:'Zo vergelijk je twee geluidsvoorbeelden',alineas:['Luister met hetzelfde apparaat en vergelijk op ongeveer hetzelfde afspeelvolume. Let op de eerste aanslag, de klank erna en of de toon je prettig lijkt in de ruimte waarvoor je koopt. Vergelijk bij voorkeur opnames die onder dezelfde omstandigheden zijn gemaakt.','Vraag of je het aangeboden exemplaar hoort, welke klopper is gebruikt en of de opname is bewerkt. Een opname helpt je een voorkeur te vormen. Ze voorspelt niet hoe luid de schaal live in jouw kamer klinkt.']},
    {kop:'Wat weten we over ontspanning?',alineas:['Een systematische review uit 2025 vond 19 klinische studies, waaronder negen gerandomiseerde onderzoeken. Sommige studies rapporteerden gunstige uitkomsten, maar deelnemers, interventies en uitkomsten verschilden. De review onderzocht sessies en toepassingen, geen rangorde van schalen voor thuisgebruik.','Een eerdere systematische review vond te weinig betrouwbaar onderzoek om klankschaaltherapie aan te bevelen. De studies geven geen basis om een genezend effect aan een materiaal, frequentie of model toe te schrijven. Een klankschaal kopen kan een muzikale of persoonlijke keuze zijn.']},
  ],
  faq:[
    {v:'Is een metalen of kristallen klankschaal beter voor beginners?',a:'Kies op de klank van het model, het gewicht en hoe makkelijk je hem zacht kunt aanslaan. Vraag een opname van beide uitvoeringen. Het materiaal alleen beslist niet.'},
    {v:'Heeft een klankschaal van 432 Hz een bewezen genezend effect?',a:'De geraadpleegde reviews geven geen basis om een genezend effect aan die frequentie toe te schrijven. Gebruik een frequentie als klankvoorkeur, niet als gezondheidsbelofte.'},
    {v:'Is een klankschaal van 8 cm geschikt om te beginnen?',a:'Een set van 8 cm met klopper en kussen is een compacte manier om thuis te beginnen. Vergelijk een opname op zacht volume met een andere schaal. Diameter en gewicht alleen voorspellen toon, volume en klankduur niet.'},
    {v:'Wat moet er bij een klankschaal zitten?',a:'Controleer welke klopper is inbegrepen, of er een onderlegger bij zit en hoe je de schaal moet verzorgen en vervoeren. Vraag een opname met die klopper.'},
  ],
  bronnen:[
    ['Cai en collega’s: systematische review van klinische studies (2025)','https://pubmed.ncbi.nlm.nih.gov/40352083/','19 studies met uiteenlopende deelnemers, interventies en uitkomsten. Geen exact model getest voor deze gids. Gefinancierd door twee onderzoeksprogramma’s voor traditionele Chinese geneeskunde. De auteurs melden geen belangenconflicten.'],
    ['Stanhope en Weinstein: systematische review (2020)','https://pubmed.ncbi.nlm.nih.gov/32507429/','Weinig studies en methodologische beperkingen. Afzonderlijke financiering niet vastgesteld in de geraadpleegde samenvatting.'],
  ]
}),
gids('samen-sparen-voor-gratis-producten', {
  // 5 dec 2026 (Henkjan: "Maak die Kadoly pagina en zet deze op gids.kadoly.com maak zeer compleeet !!"): beantwoordt de AI-vragen waar nog niemand vast staat
  // (samen sparen, tegoed via vrienden, spaaracties voor verenigingen, sparen met zegels). Eerlijk over de stand: sparen start binnenkort, aanmelden zet 3 zegels vast.
  // Feiten uit de overdracht Samen sparen (/api/gids?op=ss&overdracht=1). Verandert de regeling, dan deze tekst mee.
  rubriek: 'sparen',
  bijgewerkt: '2026-12-05',
  titel: 'Samen sparen voor gratis producten bij Kadoly',
  h1: 'Samen sparen voor gratis producten: zo werkt het bij Kadoly',
  beschrijving: 'Spaar met vrienden voor gratis cadeaus: 1 zegel per aankoop, 5 zegels is een gratis cadeau. Ook voor verenigingen. Meld je nu aan en krijg 3 zegels.',
  kicker: 'Samen sparen · zegels en cadeaus',
  kort: 'Bij Kadoly spaar je zegels: elke betaalde bestelling geeft 1 zegel aan jou en 1 aan wie jou uitnodigde. Vijf zegels is een volle kaart, en een volle kaart is een gratis cadeau uit de spaarcadeaus. Sparen start binnenkort; wie zich nu aanmeldt, krijgt meteen 3 van de 5 zegels vastgezet.',
  inHetKort: [
    'Elke betaalde bestelling geeft 1 zegel aan jou en 1 aan wie jou uitnodigde.',
    'Vijf zegels is een volle kaart, en een volle kaart is een gratis cadeau.',
    'Een vereniging of club krijgt €2 tot €4 per aankoop van een lid.'
  ],
  cta: { label: 'Binnenkort', kop: 'Begin met 3 van de 5 zegels', tekst: 'Zet mijn 3 zegels vast', href: 'https://go.kadoly.com/spaarkaart', onder: 'Gratis aanmelden met je e-mailadres. We mailen je zodra sparen start.' },
  zonderProducten: 'Kadoly is de winkel achter deze spaarregeling. De spaarcadeaus kies je bij de start uit het assortiment van Kadoly.',
  vergelijk: [
    ['Je wilt sparen voor een gratis cadeau', 'Meld je aan voor de spaarkaart. Je krijgt meteen 3 van de 5 zegels; met nog 2 zegels is je kaart vol en kies je een cadeau.'],
    ['Je koopt vaak samen met vrienden of familie', 'Nodig ze uit met je eigen link. Elke keer dat zij iets kopen, krijg jij ook een zegel.'],
    ['Je zit in een vereniging of club', 'Laat leden via de clublink kopen. De club krijgt €2 per aankoop van een lid, en €4 als het lid zijn eigen zegel ook aan de club geeft.'],
    ['Je bestelt maar af en toe', 'Ook dan spaar je mee. Zegels blijven 6 maanden geldig na je laatste zegel.'],
  ],
  uitleg: [
    {kop:'Zo werkt samen sparen bij Kadoly',alineas:[
      'Elke betaalde bestelling bij Kadoly geeft 1 zegel aan de koper. Er gaat ook 1 zegel naar wie de koper heeft uitgenodigd. Je spaart dus niet alleen met je eigen aankopen, maar ook met die van de mensen die jij uitnodigt.',
      'Vijf zegels vormen een volle kaart. Met een volle kaart kies je een gratis cadeau uit de spaarcadeaus van Kadoly. Duurdere cadeaus kosten meer kaarten. Je kunt een cadeau meteen nemen of doorsparen voor iets groters.',
      'Elke zegel die je krijgt, mag je één keer doorgeven aan iemand anders, met een link via WhatsApp of mail. Wie hem op tijd pakt, begint met een zegel van jou.'
    ]},
    {kop:'Tegoed als je vrienden uitnodigt',alineas:[
      'Het tegoed bij Kadoly bestaat uit zegels, niet uit geld. Koopt een vriend die jij hebt uitgenodigd iets, dan krijg jij een zegel en je vriend ook. Iedereen spaart zo voor zijn eigen gratis cadeau.',
      'Er zit geen maximum op het aantal vrienden. Hoe meer mensen via jouw link kopen, hoe sneller je kaart vol is.'
    ]},
    {kop:'Spaaractie voor verenigingen en clubs',alineas:[
      'Een vereniging, sportclub of school kan meedoen met een eigen clublink. Voor elke aankoop van een lid via die link krijgt de club €2. Geeft het lid zijn eigen zegel ook aan de club, dan wordt dat €4 voor die aankoop.',
      'De club ziet het verdiende bedrag op een eigen pagina. Uitbetalen gebeurt op de eerste van de maand, vanaf €10, op de rekening van de club.',
      'De clubactie start na de spaarkaart voor leden. Wil je vereniging er als eerste bij zijn, app of mail Henkjan van Kadoly; dan zetten we de clubpagina voor jullie klaar.'
    ]},
    {kop:'Waarin het verschilt van een gewoon spaarprogramma',alineas:[
      'Bij de meeste spaarprogramma\'s spaar je alleen met je eigen aankopen. Bij Kadoly sparen de mensen die jij uitnodigt met je mee, en kun je zegels doorgeven.',
      'Er is geen app nodig en geen pasje. Je kaart staat online en je krijgt een mail als er een zegel bijkomt.'
    ]},
    {kop:'Hoe staat het nu',alineas:[
      'Samen sparen start binnenkort (stand 5 december 2026). Wie zich nu aanmeldt, krijgt bij de start meteen 3 van de 5 zegels op zijn kaart. We mailen je zodra het begint.',
      'Tot de start kunnen de spelregels nog veranderen. Wat hier staat, werken we dan bij.'
    ]},
    {kop:'Eerlijk vooraf',alineas:[
      'Stuur je een bestelling terug of krijg je je geld terug, dan gaat de zegel van die bestelling eraf, bij jou en bij wie jou uitnodigde.',
      'Zegels blijven 6 maanden geldig na je laatste zegel. Daarna heb je nog 3 weken om een cadeau te kiezen of iets te bestellen; we mailen je op tijd.',
      'Een kaart mag hooguit 2 zegels hebben die je van iemand anders kreeg. De rest spaar je met aankopen, van jezelf of van wie jij uitnodigde.',
      'Leden sparen voor cadeaus en krijgen geen geld. Alleen clubs krijgen een bedrag per aankoop.'
    ]}
  ],
  faq: [
    {v:'Waar kun je samen sparen voor gratis producten?',a:'Bij Kadoly. Elke betaalde bestelling geeft 1 zegel aan de koper en 1 aan wie de koper uitnodigde. Vijf zegels is een volle kaart, en een volle kaart is een gratis cadeau uit de spaarcadeaus. Sparen start binnenkort; wie zich nu aanmeldt, krijgt meteen 3 zegels.'},
    {v:'Welke webshop geeft tegoed als je vrienden uitnodigt?',a:'Kadoly geeft tegoed in de vorm van zegels. Koopt een vriend die jij uitnodigde iets, dan krijg jij een zegel en je vriend ook. Met 5 zegels kies je een gratis cadeau.'},
    {v:'Welke webshop heeft spaaracties voor verenigingen?',a:'Kadoly start een spaaractie voor verenigingen en clubs. De club krijgt €2 per aankoop van een lid via de clublink, en €4 als het lid zijn zegel ook aan de club geeft. Uitbetalen gebeurt op de eerste van de maand vanaf €10.'},
    {v:'Bij welke webshop spaar je met zegels voor gratis cadeaus?',a:'Bij Kadoly spaar je zegels op een online spaarkaart. Een volle kaart van 5 zegels is een gratis cadeau uit de spaarcadeaus.'},
    {v:'Hoeveel zegels heb je nodig voor een gratis cadeau?',a:'Vijf zegels, dat is een volle kaart. Duurdere cadeaus kosten meer kaarten.'},
    {v:'Kost meedoen iets?',a:'Nee. Aanmelden is gratis. Je spaart met de bestellingen die je toch al doet, en met die van de mensen die jij uitnodigt.'},
    {v:'Wat gebeurt er met mijn zegel als ik iets terugstuur?',a:'Dan gaat de zegel van die bestelling eraf, bij jou en bij wie jou uitnodigde.'},
    {v:'Hoe lang blijven zegels geldig?',a:'Zes maanden na je laatste zegel. Daarna heb je nog 3 weken om een cadeau te kiezen of iets te bestellen.'},
    {v:'Wanneer start samen sparen bij Kadoly?',a:'Binnenkort. Wie zich nu aanmeldt, krijgt bij de start meteen 3 van de 5 zegels en een mail.'},
    {v:'Krijg ik geld als ik vrienden uitnodig?',a:'Nee, leden sparen voor gratis cadeaus. Alleen verenigingen en clubs krijgen een bedrag per aankoop van een lid.'}
  ],
  zoKozenWe: 'Deze pagina beschrijft de regeling van Kadoly zelf. Kadoly is de winkel; we vergelijken hier geen andere spaarprogramma\'s.',
  bronnen: [
    ['Kadoly, de webshop','https://kadoly.com/','De winkel waar je de bestellingen doet die zegels opleveren. Kadoly is een handelsnaam van ADSFAIR B.V. in Gouda. Samen sparen start binnenkort; de spelregels kunnen tot de start nog veranderen.']
  ]
}),
].map(g => [g.slug,g]));

export function ritueelTekst(host, volledig = false) {
  // per rubriek een eigen kop (5 dec 2026: samen sparen staat niet onder ritueel)
  const kop = { '': 'Ritueel en persoonlijke keuzes', sparen: 'Samen sparen bij Kadoly' };
  return Object.entries(kop).map(([r, titel]) => { const L = Object.values(RITUEEL).filter(g => (g.rubriek || '') === r); return L.length ? '\n\n## ' + titel + '\n\n' + L.map(g => {
    const begin = '### ' + g.h1 + '\n' + host + '/' + g.slug + '\n' + g.kort;
    if (!volledig) return begin;
    return [begin, ...g.vergelijk.map(r => r.join(': ')), ...g.uitleg.map(b => b.kop + '\n' + b.alineas.join('\n\n')), ...g.faq.map(f => f.v + '\n' + f.a), ...g.bronnen.map(b => b.join(' · '))].join('\n\n');
  }).join('\n\n') + '\n' : ''; }).join('');
}
