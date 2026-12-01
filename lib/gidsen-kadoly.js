// De gidsen van gids.kadoly.com (fn/gids.js). Elke gids is met de hand geschreven op echte productfeiten uit de shop (op=feiten);
// geen massapagina's, geen verzonnen cijfers. We hebben de producten niet zelf vastgehad (Henkjan 30 okt: nog niet zelf bestellen),
// dus elk oordeel rust op wat de maker opgeeft, en we zeggen erbij wat de maker niet vermeldt.
// Velden: slug, titel (hooguit 60 tekens), beschrijving (hooguit 155), kicker, h1, kort, keuze [{pid, label, naam, waarom, beperking}],
// tabelKop, tabel [{situatie, advies, pid}], check {vragen [{k, vraag, opties [[waarde, label]]}], regels [{id, als {k: [waarden]}, kop, tekst, pid}]},
// uitleg [{kop, alineas}], zoKozenWe, faq [{v, a}], bijgewerkt (JJJJ-MM-DD). Seizoensdata (Sinterklaas, kerst) elk jaar nalopen.
import { cadeauTips } from './gidsen-cadeautips.js';
import { feestGidsen } from './gidsen-feest.js';
import { homeStaging } from './gidsen-homestaging.js';
import { radarGidsen } from './gidsen-radar.js';
import { WONEN } from './gidsen-wonen.js';
import { MEUBELS } from './gidsen-meubels.js';
export const GIDSEN = {
  '3d-houten-puzzel-volwassenen': {
    slug: '3d-houten-puzzel-volwassenen',
    titel: '3D houten puzzel voor volwassenen: welke kies je?',
    beschrijving: 'Zeven 3D houten bouwpakketten naast elkaar: onderdelen, lijm, formaat en wat beweegt. Met prijs en levertijd van vandaag, en voor wie ze niet passen.',
    kicker: 'Keuzehulp · bouwpakketten van hout',
    h1: '3D houten puzzel voor volwassenen: welke past bij jou?',
    kort: 'Bouw je voor het eerst, begin dan met de boeknook: 168 onderdelen, geen lijm en volgens de maker 2 tot 4 uur werk. Wil je iets dat echt beweegt, kies de spin of de Speedster, die op een elastiekmotor tot 10 meter rijdt. Ervaren bouwers vinden de grootste uitdaging in de Magische Winkel (311 onderdelen, vijf sterren). Alle pakketten zijn volgens de makers bedoeld voor 14 jaar en ouder.',
    keuze: [
      { pid: 'oc_4174004503183364', label: 'Beste eerste bouwpakket', naam: 'Boeknook De Scholar\'s Boekwinkel', waarom: '168 onderdelen die zonder lijm in elkaar klikken. De maker rekent 2 tot 4 uur bouwen. Daarna staat er een klein boekwinkeltje tussen je boeken.', beperking: 'Klein: 17 cm hoog. Het is een plankdecoratie, geen groot pronkstuk.' },
      { pid: 'oc_4174004332822530', label: 'Beweegt echt', naam: 'Spin met bewegende poten', waarom: '293 onderdelen, geen lijm. Een motor op elastiek laat de poten lopen. Na het bouwen 35 cm breed.', beperking: 'Vier van de vijf sterren moeilijkheid: niet in één avondje klaar voor wie nog nooit bouwde.' },
      { pid: 'oc_4174004402634753', label: 'Voor wie van auto\'s houdt', naam: 'Speedster V2', waarom: '442 onderdelen, geen lijm. De auto rijdt op een elastiekmotor tot 10 meter, met vooruit, achteruit en neutraal. Deuren, kofferbak en motorkap gaan open, met een V8 onder de kap.', beperking: 'Het model is maar 16 cm lang. Veel techniek in een klein formaat.' },
      { pid: 'oc_4174004386267138', label: 'Groot pronkstuk', naam: 'Grammofoon', waarom: 'Na het bouwen 41 cm lang, 27 cm breed en 31 cm hoog, en 1,2 kilo hout. Valt op in de kast.', beperking: 'De maker noemt geen aantal onderdelen en geen moeilijkheid. Meet eerst of er plek is.' },
      { pid: 'oc_4174004469792770', label: 'Met muziek', naam: 'Muziekdoos Bosfeest', waarom: '89 onderdelen. Als hij af is, speelt hij de melodie Always with me. Een cadeau dat iets doet als je het opendraait.', beperking: 'Lijm zit er niet bij. Vier sterren moeilijkheid en volgens de maker vanaf 15 jaar.' },
      { pid: 'oc_4174004474920961', label: 'Voor de echte uitdaging', naam: 'Magische Winkel met geluid', waarom: '311 onderdelen en de hoogste moeilijkheid: vijf sterren. Een winkeltje vol details met geluidseffecten.', beperking: 'Lijm en batterijen zitten er niet bij (de maker raadt witte lijm aan). Niet voor een eerste keer.' },
      { pid: 'oc_4174004451622913', label: 'Kleinste budget', naam: 'Uil spaarpot', waarom: '88 onderdelen en na het bouwen een echte spaarpot van 13 cm hoog. Een klein cadeau of een proefje om te zien of bouwen iets voor je is.', beperking: 'De maker raadt lijm aan voor een stevige spaarpot. Lijm zit er niet bij.' },
    ],
    tabelKop: 'Welk bouwpakket past bij jouw situatie?',
    tabel: [
      { situatie: 'Nog nooit gebouwd, wil een rustige avond', advies: 'Een pakket zonder lijm met weinig onderdelen.', pid: 'oc_4174004503183364' },
      { situatie: 'Wil dat het na het bouwen beweegt', advies: 'Een model met elastiekmotor.', pid: 'oc_4174004332822530' },
      { situatie: 'Houdt van auto\'s en techniek', advies: 'Een rijdend model met deuren die opengaan.', pid: 'oc_4174004402634753' },
      { situatie: 'Zoekt iets groots voor de kast', advies: 'Kies op formaat, niet op aantal onderdelen.', pid: 'oc_4174004386267138' },
      { situatie: 'Wil een cadeau met muziek', advies: 'Een muziekdoos; koop er wel houtlijm bij.', pid: 'oc_4174004469792770' },
      { situatie: 'Ervaren bouwer, wil een uitdaging', advies: 'Vijf sterren en de meeste details.', pid: 'oc_4174004474920961' },
      { situatie: 'Budget onder de 20 euro', advies: 'Een klein model met een functie.', pid: 'oc_4174004451622913' },
      { situatie: 'Cadeau voor een kind jonger dan 14', advies: 'Niet doen: de makers bedoelen deze pakketten voor 14 jaar en ouder.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'voor', vraag: 'Voor wie is het?', opties: [['zelf', 'Voor mezelf'], ['volw', 'Cadeau voor een volwassene'], ['tiener', 'Cadeau voor een tiener van 14 of ouder'], ['kind', 'Cadeau voor een kind jonger dan 14']] },
        { k: 'ervaring', vraag: 'Hoeveel ervaring met bouwpakketten?', opties: [['nooit', 'Nog nooit gedaan'], ['paar', 'Een paar keer'], ['veel', 'Veel']] },
        { k: 'leuk', vraag: 'Wat maakt het leuk?', opties: [['beweegt', 'Dat het beweegt'], ['kast', 'Iets moois voor de kast'], ['muziek', 'Muziek'], ['maakt', 'Maakt niet uit']] },
      ],
      regels: [
        { id: 'kind', als: { voor: ['kind'] }, kop: 'Liever niet voor een kind onder de 14', tekst: 'De makers bedoelen al deze bouwpakketten voor 14 jaar en ouder, sommige voor 15 jaar en ouder. Voor een jonger kind raden we ze af, tenzij een volwassene meebouwt.' },
        { id: 'muziek', als: { leuk: ['muziek'] }, kop: 'De muziekdoos Bosfeest', tekst: '89 onderdelen en hij speelt een melodie als hij af is. Let op: lijm zit er niet bij en de maker geeft vier sterren moeilijkheid. Heb je nog nooit gebouwd, koop dan houtlijm erbij en neem er een paar avonden voor.', pid: 'oc_4174004469792770' },
        { id: 'beweegt-veel', als: { leuk: ['beweegt'], ervaring: ['veel'] }, kop: 'De Speedster V2', tekst: '442 onderdelen zonder lijm, en hij rijdt tot 10 meter op een elastiekmotor. Voor wie van techniek houdt.', pid: 'oc_4174004402634753' },
        { id: 'beweegt', als: { leuk: ['beweegt'] }, kop: 'De spin met bewegende poten', tekst: '293 onderdelen zonder lijm en de poten lopen echt. Reken op meer dan één avond.', pid: 'oc_4174004332822530' },
        { id: 'kast-nooit', als: { leuk: ['kast'], ervaring: ['nooit'] }, kop: 'Begin met de boeknook', tekst: 'Voor een eerste keer is de grammofoon groot werk zonder opgave van de moeilijkheid. De boeknook is klein, zonder lijm en volgens de maker in 2 tot 4 uur klaar.', pid: 'oc_4174004503183364' },
        { id: 'kast', als: { leuk: ['kast'] }, kop: 'De grammofoon', tekst: 'Na het bouwen 41 bij 27 bij 31 cm: een echt pronkstuk. Meet eerst of je er plek voor hebt.', pid: 'oc_4174004386267138' },
        { id: 'uitdaging', als: { leuk: ['maakt'], ervaring: ['veel'] }, kop: 'De Magische Winkel', tekst: 'Vijf sterren en 311 onderdelen. Koop witte houtlijm en batterijen erbij, die zitten er niet in.', pid: 'oc_4174004474920961' },
        { id: 'paar', als: { leuk: ['maakt'], ervaring: ['paar'] }, kop: 'De spin met bewegende poten', tekst: 'Een stap verder dan een beginnerspakket, zonder lijm, en hij doet iets als hij af is.', pid: 'oc_4174004332822530' },
        { id: 'nooit', als: { leuk: ['maakt'], ervaring: ['nooit'] }, kop: 'De boeknook', tekst: '168 onderdelen, geen lijm, 2 tot 4 uur. Bevalt het, dan is de spin of de Speedster een mooie volgende.', pid: 'oc_4174004503183364' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een 3D houten puzzel?', alineas: [
        'Aantal onderdelen en sterren. De makers geven de moeilijkheid in sterren, van een tot vijf. Meer onderdelen en meer sterren betekent meer avonden werk. Alleen bij de boeknook noemt de maker een bouwtijd: 2 tot 4 uur.',
        'Lijm. De meeste pakketten klikken zonder lijm in elkaar (de boeknook, de spin, de Speedster en de trein). Bij de muziekdoos Bosfeest en de Magische Winkel zit geen lijm, terwijl je die wel nodig hebt; bij de uil raadt de maker lijm aan.',
        'Formaat. Kijk naar de centimeters, niet naar de foto. De Speedster is 16 cm lang, de boeknook 17 cm hoog en de grammofoon ruim 40 cm lang.',
        'Wat het doet als het af is. Sommige modellen bewegen op een elastiekmotor, spelen muziek of zijn een spaarpot. Dat maakt het als cadeau vaak leuker dan alleen iets om neer te zetten.',
      ] },
    ],
    zoKozenWe: 'We legden alle 3D houten bouwpakketten uit onze winkel naast elkaar: bijna 150 stuks, vrijwel allemaal geleverd door Art Bizniz, veel onder het merk Eco-Wood-Art. We kozen op wat de maker zelf opgeeft: aantal onderdelen, moeilijkheid, formaat, of er lijm nodig is en wat het model doet. We hebben ze niet zelf gebouwd. Daarom staat bij elk pakket ook wat de maker niet vermeldt of wat tegen kan vallen.',
    faq: [
      { v: 'Heb je lijm nodig voor een 3D houten puzzel?', a: 'Meestal niet. De boeknook, de spin, de Speedster en de trein klikken zonder lijm in elkaar. Bij de muziekdoos Bosfeest en de Magische Winkel zit geen lijm in het pakket, terwijl de maker die wel aanraadt (witte houtlijm). Bij de uil spaarpot raadt de maker lijm aan voor een stevige spaarpot.' },
      { v: 'Vanaf welke leeftijd is een 3D houten puzzel geschikt?', a: 'De makers bedoelen deze pakketten voor 14 jaar en ouder. De muziekdoos Bosfeest en de Magische Winkel zijn volgens de maker voor 15 jaar en ouder.' },
      { v: 'Hoe lang ben je bezig met een 3D houten puzzel?', a: 'Alleen voor de boeknook geeft de maker een bouwtijd: 2 tot 4 uur voor 168 onderdelen. Pakketten met 300 tot 500 onderdelen en vier of vijf sterren kosten meer avonden.' },
      { v: 'Welke 3D houten puzzel is het moeilijkst?', a: 'Van deze keuze de Magische Winkel: vijf sterren en 311 onderdelen, met lijm en batterijen die je zelf koopt. De trein (538 onderdelen) en de Speedster (442) hebben vier sterren.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Het merk verstuurt het pakket met DHL en track en trace; reken op 3 tot 5 werkdagen. Bij elk product hierboven staat de verwachte dag als je vandaag bestelt. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik het terugsturen als het tegenvalt?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'sierpot-orchidee': {
    slug: 'sierpot-orchidee',
    titel: 'Sierpot voor een orchidee: welke maat en welke pot?',
    beschrijving: 'Zeven keramische sierpotten voor een orchidee naast elkaar: maat, afwerking en wat de maker niet zegt. Met prijs en levertijd van vandaag.',
    kicker: 'Keuzehulp · sierpotten voor binnen',
    h1: 'Sierpot voor een orchidee: welke maat en welke pot past?',
    kort: 'Meet eerst de doorsnede van het plastic kweekpotje: een orchidee uit de winkel staat meestal in een potje van 9 of 12 cm, en de sierpot moet die maat hebben. Voor een rustige, natuurlijke look past de travertine Gummy pot (potmaat 9). Wil je wat glans, kies de gouden Groove pot (mat goud, grof patroon) of de zilveren Elite pot. Staat je plant in een potje van 12 cm, neem dan de gouden Elite pot van 12 cm. Alle potten zijn van keramiek van Kolibri; geen van de makers zegt dat er een gat in de bodem zit, dus giet geen water in de sierpot zelf.',
    keuze: [
      { pid: 'oc_4173958833750017', label: 'Rustig en natuurlijk', naam: 'Gummy pot travertine Ø9 cm', waarom: 'Keramiek met een gladde afwerking in travertinekleur, potmaat 9. Valt niet op, laat de bloem spreken en past bij hout en linnen.', beperking: 'De maker noemt geen hoogte en niet of er een gat in de bodem zit.' },
      { pid: 'oc_4173958827622401', label: 'Wat glans zonder te glimmen', naam: 'Groove pot goud 9 cm', waarom: 'Mat goud met een grof patroon over de hele pot, doorsnede 9 cm. Voor wie wat sprankeling wil maar geen spiegelende metallic.', beperking: 'Mat, dus niet het glanzende goud van de Elite pot. Hoogte niet opgegeven.' },
      { pid: 'oc_4173958834143233', label: 'Echt glanzend', naam: 'Elite pot zilver Ø9 cm', waarom: 'Glanzend zilver keramiek, potmaat 9. De meest luxe uitstraling van deze rij.', beperking: 'Glans laat vingers en kalkvlekken eerder zien. Hoogte niet opgegeven.' },
      { pid: 'oc_4173958902906881', label: 'Zacht en tijdloos', naam: 'Retro pot wit Ø9 cm', waarom: 'Afgeronde vorm met fijne ribbels en een matte, zachte afwerking, doorsnede 9 cm. De maker raadt hem zelf aan bij een orchidee.', beperking: 'Wit mat keramiek kan sneller vuil ogen dan glanzend. Geen hoogte opgegeven.' },
      { pid: 'oc_4173958838009857', label: 'Elke pot anders', naam: 'Safari pot 9 cm, handgemaakt', waarom: 'Met de hand gemaakt keramiek met potmaat 9 cm. Omdat hij handgemaakt is, is geen pot precies gelijk.', beperking: 'Kleur en afwerking kunnen volgens de maker afwijken van de foto. Wil je precies wat je ziet, kies een andere.' },
      { pid: 'oc_4173958838910977', label: 'Voor een grotere plant', naam: 'Elite pot goud Ø12 cm', waarom: 'Dezelfde glanzende Elite pot, maar in goud en met potmaat 12. Voor een orchidee of plant in een kweekpot van 12 cm.', beperking: 'Een orchidee in een potje van 9 cm zakt hierin weg; dan heb je de 9 cm-maat nodig.' },
      { pid: 'oc_4173958901841921', label: 'Met een boodschap', naam: 'Pot I love you', waarom: 'Glanzend wit keramiek met een handgeschreven rood "i love you". Leuk met een kleine plant erin voor iemand die je lief is.', beperking: 'Let op de maat: de titel zegt 9 cm, maar in de specificaties staat 6 cm. Ga uit van een kleine pot en meet je plant.' },
    ],
    tabelKop: 'Welke sierpot past bij jouw situatie?',
    tabel: [
      { situatie: 'Orchidee in een kweekpotje van 9 cm, rustig interieur', advies: 'Een matte pot in een natuurtint.', pid: 'oc_4173958833750017' },
      { situatie: 'Wil wat goud, maar niet te opvallend', advies: 'Mat goud met structuur.', pid: 'oc_4173958827622401' },
      { situatie: 'Wil een luxe, glanzende pot', advies: 'Glanzend zilver of goud uit de Elite-lijn.', pid: 'oc_4173958834143233' },
      { situatie: 'Plant staat in een kweekpotje van 12 cm', advies: 'Neem potmaat 12, niet 9.', pid: 'oc_4173958838910977' },
      { situatie: 'Houdt van ambacht en vindt verschil mooi', advies: 'Een handgemaakte pot.', pid: 'oc_4173958838009857' },
      { situatie: 'Wil een pot met een lieve boodschap', advies: 'Kleine pot met tekst; check de maat.', pid: 'oc_4173958901841921' },
      { situatie: 'Wil de plant direct in aarde planten, zonder kweekpot', advies: 'Niet doen met deze potten: de makers noemen geen gat in de bodem, dus het water kan niet weg. Laat de plant in zijn kweekpot staan.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'maat', vraag: 'Hoe breed is het plastic potje van je plant?', opties: [['9', 'Ongeveer 9 cm'], ['12', 'Ongeveer 12 cm'], ['groter', 'Groter dan 12 cm'], ['weet', 'Weet ik niet']] },
        { k: 'stijl', vraag: 'Welke look zoek je?', opties: [['rustig', 'Rustig en natuurlijk'], ['glans', 'Glans, goud of zilver'], ['uniek', 'Handgemaakt en uniek'], ['maakt', 'Maakt niet uit']] },
      ],
      regels: [
        { id: 'groter', als: { maat: ['groter'] }, kop: 'Deze potten zijn te klein', tekst: 'De potten in deze gids hebben potmaat 9 of 12. Voor een plant in een groter potje passen ze niet. Kijk in de rubriek wonen bij de grotere bloempotten.' },
        { id: 'weet', als: { maat: ['weet'] }, kop: 'Meet eerst even', tekst: 'Meet de bovenkant van het plastic potje van rand tot rand. Een orchidee uit de supermarkt of bloemist staat meestal in 9 of 12 cm. Bestel pas als je het weet; terugsturen kan wel, maar meten is sneller.' },
        { id: 'twaalf', als: { maat: ['12'] }, kop: 'De gouden Elite pot van 12 cm', tekst: 'Potmaat 12 en glanzend goud. In deze gids de enige voor een potje van 12 cm.', pid: 'oc_4173958838910977' },
        { id: 'rustig', als: { maat: ['9'], stijl: ['rustig'] }, kop: 'De Gummy pot in travertine', tekst: 'Glad keramiek in een zachte steenkleur, potmaat 9. Wil je liever wit, kijk dan naar de Retro pot.', pid: 'oc_4173958833750017' },
        { id: 'glans', als: { maat: ['9'], stijl: ['glans'] }, kop: 'De Groove pot goud of de Elite pot zilver', tekst: 'Groove is mat goud met structuur, Elite is glanzend zilver. Allebei potmaat 9.', pid: 'oc_4173958827622401' },
        { id: 'uniek', als: { maat: ['9'], stijl: ['uniek'] }, kop: 'De handgemaakte Safari pot', tekst: 'Elke pot is anders. De maker zegt erbij dat kleur en afwerking kunnen afwijken van de foto.', pid: 'oc_4173958838009857' },
        { id: 'maakt', als: { maat: ['9'], stijl: ['maakt'] }, kop: 'De travertine Gummy pot', tekst: 'Een neutrale pot die bij bijna elke orchideekleur past, en veel gekozen door onze bezoekers.', pid: 'oc_4173958833750017' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een sierpot voor een orchidee?', alineas: [
        'De maat. Een sierpot is een overpot: de plant blijft in zijn plastic kweekpotje staan en dat potje zet je erin. Potmaat 9 betekent dat een kweekpot van 9 cm erin past. Meet daarom het potje van je plant, niet de plant zelf.',
        'Geen gat in de bodem. Geen van deze makers vermeldt een afvoergat. Laat de orchidee daarom in zijn kweekpot staan, geef water bij de gootsteen en zet hem pas terug als hij is uitgelekt. Staat de wortel in een laagje water, dan kan hij gaan rotten.',
        'De afwerking. Mat (travertine, Groove, Retro) oogt rustig en laat minder vlekken zien. Glanzend (Elite) oogt luxe, maar vingers en kalk zie je sneller. Handgemaakt (Safari) is elke keer een beetje anders.',
        'Wat de maker niet zegt. Bij geen van deze potten staat een hoogte. Een hoge orchidee met lange bloemtak kan in een lage pot topzwaar staan; zet hem dan op een plek waar hij niet om kan vallen.',
      ] },
    ],
    zoKozenWe: 'We legden alle sierpotten uit onze winkel naast elkaar en kozen de keramische potten van Kolibri met potmaat 9 of 12: de maten waarin orchideeën meestal verkocht worden. Daarbij keken we ook welke potten bezoekers van onze advertenties het vaakst in hun winkelwagen legden; de travertine Gummy pot staat daar bovenaan. We kozen op wat de maker opgeeft: maat, materiaal en afwerking. We hebben de potten niet zelf vastgehad. Daarom staat bij elke pot wat de maker niet vermeldt, en waar titel en specificaties elkaar tegenspreken.',
    faq: [
      { v: 'Welke maat sierpot heb ik nodig voor een orchidee?', a: 'Dezelfde maat als het plastic kweekpotje. De meeste orchideeën uit de winkel staan in een potje van 9 of 12 cm. Meet de bovenrand van rand tot rand en kies potmaat 9 of 12.' },
      { v: 'Moet een sierpot een gat in de bodem hebben?', a: 'Een sierpot heeft meestal geen gat, en bij deze potten vermeldt de maker er ook geen. Daarom laat je de orchidee in zijn kweekpot staan en giet je geen water in de sierpot zelf. Laat de plant na het water geven uitlekken voor je hem terugzet.' },
      { v: 'Kan ik de orchidee direct in de sierpot planten?', a: 'Dat raden we af. Zonder gat in de bodem blijft water staan en kunnen de wortels gaan rotten. Laat hem in het doorzichtige kweekpotje staan: daar komt ook licht bij de wortels.' },
      { v: 'Wat is het verschil tussen de Groove pot en de Elite pot?', a: 'De Groove pot is mat goud of zilver met een grof patroon. De Elite pot is glad en glanzend, in zilver of goud, en is er in potmaat 9 en 12.' },
      { v: 'Ziet de handgemaakte Safari pot er precies uit als op de foto?', a: 'Niet altijd. De maker zegt dat kleur en afwerking door het handwerk kunnen afwijken. Valt hij tegen, dan kun je hem binnen 14 dagen terugsturen.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Het merk verstuurt zelf met track en trace; bij elke pot hierboven staat de verwachte dag als je vandaag bestelt, meestal binnen 3 werkdagen. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'lantaarn-voor-binnen': {
    slug: 'lantaarn-voor-binnen',
    titel: 'Lantaarn voor binnen: welke past bij jouw kaarslicht?',
    beschrijving: 'Zeven lantaarns voor kaarslicht naast elkaar: glas, cortenstaal, jute en terracotta, met maten en wat de maker niet zegt. Prijs en levertijd van vandaag.',
    kicker: 'Keuzehulp · lantaarns en windlichten',
    h1: 'Lantaarn voor binnen: welke past bij jou?',
    kort: 'Wil je een strakke lantaarn met glas, waar je de kaars goed in ziet branden, kies de Arzilla van Mica Decorations: 35 cm hoog, met een deurtje en een hendel, in goud of zwart. Is er weinig plek, dan is de Storm lantaarn (23 cm hoog) de kleinere. Wil je lichtpatronen op tafel en muur, kies cortenstaal met uitgesneden sterren (35 cm) of schedels (15 cm). Voor een warme, zachte look is er de Liliano van jute (36 cm hoog, 30 cm breed) met een glazen houder. Geen van deze lantaarns heeft zelf licht: je zet er een kaars of een led-kaars in.',
    keuze: [
      { pid: 'oc_4174003425230849', label: 'Strak met glas, in goud', naam: 'Arzilla lantaarn goud', waarom: 'Metaal in goud met grote glazen zijkanten, zodat je het kaarslicht van alle kanten ziet. Met een deurtje om de kaars erin te zetten en een hendel om hem te dragen. 13,5 bij 13,5 cm en 34,5 cm hoog.', beperking: 'De maker noemt niet welke kaars erin past. Meet de deuropening voor je een dikke kaars koopt.' },
      { pid: 'oc_4174003419709441', label: 'Strak met glas, in zwart', naam: 'Arzilla lantaarn zwart', waarom: 'Dezelfde Arzilla in tijdloos zwart: grote glazen zijkanten, een deurtje en een stevige hendel. 14 bij 13 cm en 35 cm hoog. Volgens de maker voor binnen en buiten.', beperking: 'Als materiaal staat alleen "duurzaam materiaal"; de maker zegt niet precies waarvan hij is gemaakt.' },
      { pid: 'oc_4174003419430913', label: 'Klein en modern', naam: 'Storm lantaarn zwart', waarom: 'Glazen lantaarn met een zwart metalen frame, 13,5 bij 13 cm en 23 cm hoog. Past op een vensterbank of tussen andere spullen op tafel.', beperking: 'Lager dan de Arzilla, dus minder ruimte voor een hoge kaars. De maker noemt geen deurtje of hendel.' },
      { pid: 'oc_4174003629801473', label: 'Sterren op de muur', naam: 'Lantaarn met uitgesneden sterren', waarom: 'Rond, 35 cm hoog en 15 cm breed, van 1 mm dik cortenstaal dat al geroest is. Rondom uitgesneden sterren, die met een kaars erin lichtpunten op tafel en muur geven. Volgens de maker voor een theelicht, stompkaars of led-licht.', beperking: 'Handgemaakt, dus elke lantaarn is iets anders. De maker zegt niet of de roest afgeeft; zet hem binnen op een onderzetter.' },
      { pid: 'oc_4174003627704321', label: 'Stoer en gothic', naam: 'Skull lantaarn van cortenstaal', waarom: 'Handgemaakt van cortenstaal, 15 cm hoog en 12 cm breed, op drie stalen bolletjes. Met een kaars erin schijnen de uitgesneden schedels op tafel en muur. Volgens de maker het hele jaar door ook buiten te gebruiken.', beperking: 'Klein, en de schedels zijn niet voor iedereen. De maker zegt niet of de roest afgeeft.' },
      { pid: 'oc_4174003301285890', label: 'Zacht en natuurlijk', naam: 'Liliano lantaarn zwart, jute', waarom: 'Gemaakt van jute met een speels streeppatroon, 36 cm hoog en 30 cm breed. Er zit een glazen houder bij, zodat de kaars niet tegen de jute staat. Groot genoeg als blikvanger op tafel of op de grond.', beperking: 'Jute is stof: gebruik de kaars alleen in de glazen houder en liever een led-kaars. De maker noemt niet hoe groot de glazen houder is.' },
      { pid: 'oc_4174003366658049', label: 'Voor terras en balkon', naam: 'Pietra lantaarn antraciet, terracotta', waarom: 'Van terracotta uit Portugal, met ronde gaten die het licht verspreiden en een hengsel om hem te dragen. De maker noemt hem vooral voor het terras of balkon.', beperking: 'De maker geeft geen maten op en er zijn nog maar een paar op voorraad. Bestel hem als je de maat niet erg vindt, of vraag het ons eerst.' },
    ],
    tabelKop: 'Welke lantaarn past bij jouw situatie?',
    tabel: [
      { situatie: 'Wil de kaars goed zien branden, strak interieur', advies: 'Een lantaarn met grote glazen zijkanten.', pid: 'oc_4174003419709441' },
      { situatie: 'Houdt van goud en een warme, luxe uitstraling', advies: 'De Arzilla in goud.', pid: 'oc_4174003425230849' },
      { situatie: 'Weinig plek, bijvoorbeeld een smalle vensterbank', advies: 'Een lage glazen lantaarn van 23 cm.', pid: 'oc_4174003419430913' },
      { situatie: 'Wil lichtpatronen op de muur in de donkere maanden', advies: 'Cortenstaal met uitgesneden sterren.', pid: 'oc_4174003629801473' },
      { situatie: 'Houdt van stoer en een beetje griezelig, het hele jaar', advies: 'De kleine skull lantaarn.', pid: 'oc_4174003627704321' },
      { situatie: 'Wil een zachte, natuurlijke look en een groot formaat', advies: 'Jute met glazen houder, liefst met een led-kaars.', pid: 'oc_4174003301285890' },
      { situatie: 'Zoekt vooral iets voor buiten op het terras', advies: 'Terracotta of cortenstaal.', pid: 'oc_4174003366658049' },
      { situatie: 'Wil een lantaarn met eigen lampje of stekker', advies: 'Niet deze: geen van deze lantaarns heeft eigen licht. Je zet er zelf een kaars of led-kaars in.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'licht', vraag: 'Wat zet je erin?', opties: [['kaars', 'Een echte kaars'], ['led', 'Een led-kaars'], ['eigen', 'Ik wil een lantaarn met eigen licht']] },
        { k: 'waar', vraag: 'Waar komt hij te staan?', opties: [['binnen', 'Binnen'], ['buiten', 'Vooral buiten'], ['allebei', 'Binnen en buiten']] },
        { k: 'stijl', vraag: 'Welke look zoek je?', opties: [['strak', 'Strak met glas'], ['patroon', 'Lichtpatronen op de muur'], ['zacht', 'Zacht en natuurlijk'], ['maakt', 'Maakt niet uit']] },
      ],
      regels: [
        { id: 'eigen', als: { licht: ['eigen'] }, kop: 'Deze lantaarns hebben geen eigen licht', tekst: 'Alle lantaarns in deze gids zijn voor een kaars of led-kaars die je er zelf in zet. Zoek je een lamp met stekker of batterij, kijk dan in de rubriek wonen bij verlichting.' },
        { id: 'zacht-kaars', als: { stijl: ['zacht'], licht: ['kaars'] }, kop: 'De Liliano van jute, maar met een led-kaars', tekst: 'Jute is stof. De maker levert een glazen houder mee voor de kaars, maar wij raden bij jute een led-kaars aan. Wil je per se een echte vlam, kies dan glas of cortenstaal.', pid: 'oc_4174003301285890' },
        { id: 'zacht', als: { stijl: ['zacht'] }, kop: 'De Liliano lantaarn van jute', tekst: '36 cm hoog en 30 cm breed, met een glazen houder erbij. Met een led-kaars erin geeft hij een zachte gloed.', pid: 'oc_4174003301285890' },
        { id: 'buiten', als: { waar: ['buiten'], stijl: ['strak', 'maakt'] }, kop: 'De Pietra van terracotta of de zwarte Arzilla', tekst: 'De maker noemt de Pietra voor terras en balkon, maar geeft geen maten. Wil je weten hoe groot hij is, kies dan de zwarte Arzilla: 35 cm hoog en volgens de maker voor binnen en buiten.', pid: 'oc_4174003366658049' },
        { id: 'patroon-buiten', als: { stijl: ['patroon'], waar: ['buiten', 'allebei'] }, kop: 'De lantaarn met uitgesneden sterren', tekst: 'Cortenstaal dat volgens de maker het hele jaar buiten kan staan. 35 cm hoog, voor een theelicht, stompkaars of led-licht.', pid: 'oc_4174003629801473' },
        { id: 'patroon', als: { stijl: ['patroon'] }, kop: 'Sterren of schedels van cortenstaal', tekst: 'De sterrenlantaarn is 35 cm hoog, de skull lantaarn 15 cm. Zet ze binnen op een onderzetter: de maker zegt niet of de roest afgeeft.', pid: 'oc_4174003629801473' },
        { id: 'strak', als: { stijl: ['strak', 'maakt'] }, kop: 'De Arzilla lantaarn', tekst: 'Grote glazen zijkanten, een deurtje en een hendel, 35 cm hoog. In zwart of goud. Weinig plek? Dan is de Storm lantaarn van 23 cm de kleinere.', pid: 'oc_4174003419709441' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een lantaarn voor binnen?', alineas: [
        'Het materiaal bepaalt het licht. Achter glas zie je de vlam zelf, rustig en helder (Arzilla, Storm). Uitgesneden cortenstaal laat het licht in een patroon op muur en tafel vallen (sterren, schedels). Jute en terracotta met gaten geven een zachtere, verspreide gloed.',
        'De maat. Kijk naar de centimeters, niet naar de foto. Deze lantaarns lopen van 15 cm (skull) tot 36 cm hoog (Liliano). Een hoge lantaarn staat mooi op de grond of een lage tafel, een kleine past op de vensterbank.',
        'Welke kaars erin past. Alleen bij de sterrenlantaarn noemt de maker het: theelicht, stompkaars of led-licht. Bij de andere staat het niet. Meet de opening of het deurtje voor je een dikke kaars koopt; een theelicht of led-kaars past bijna altijd.',
        'Veilig met kaarslicht. Laat een brandende kaars nooit alleen en zet de lantaarn niet onder een plank of bij gordijnen. Bij jute raden we een led-kaars aan. Metaal kan warm worden; pak hem bij de hendel of laat hem eerst afkoelen.',
        'Roest. Cortenstaal wordt geleverd met een roestlaag die bij het uiterlijk hoort. De makers zeggen niet of die afgeeft; zet hem binnen op een onderzetter of bord.',
      ] },
    ],
    zoKozenWe: 'We legden alle lantaarns en windlichten uit onze winkel naast elkaar en lieten de grote glazen vloerlantaarns van meer dan 100 euro en een week levertijd weg. We keken ook welke lantaarns bezoekers van onze advertenties in hun winkelwagen legden: de skull lantaarn van cortenstaal staat daar bovenaan, gevolgd door de Arzilla in goud en zwart. We kozen op wat de maker opgeeft: materiaal, maten en waarvoor hij bedoeld is. We hebben de lantaarns niet zelf vastgehad. Daarom staat bij elke lantaarn wat de maker niet vermeldt, zoals de maat van de Pietra of welke kaars erin past. De bruine Liliano lieten we weg, omdat de beschrijving daar over een zwarte lantaarn gaat.',
    faq: [
      { v: 'Welke kaars past in een lantaarn?', a: 'Een theelicht of led-kaars past in vrijwel elke lantaarn. Voor een stompkaars moet je de opening meten. Alleen bij de sterrenlantaarn noemt de maker het zelf: theelicht, stompkaars of led-licht.' },
      { v: 'Kan een lantaarn voor binnen ook buiten staan?', a: 'Bij sommige wel. De makers noemen de zwarte Arzilla, de Storm lantaarn en de cortenstalen sterren- en skull lantaarn voor binnen en buiten; de cortenstalen volgens de maker zelfs het hele jaar door. De Pietra van terracotta is vooral voor terras en balkon. Bij de jute Liliano noemt de maker het terras, maar hij zegt niet of jute tegen regen kan.' },
      { v: 'Is een lantaarn van jute veilig met een kaars?', a: 'De maker levert een glazen houder mee, zodat de kaars niet tegen de jute staat. Toch raden we bij jute een led-kaars aan, en laat een echte kaars nooit alleen branden.' },
      { v: 'Geeft een cortenstalen lantaarn roest af?', a: 'De makers zeggen het niet. Cortenstaal krijgt een roestlaag die bij het uiterlijk hoort. Zet hem binnen voor de zekerheid op een onderzetter, bord of dienblad.' },
      { v: 'Wat is het verschil tussen een lantaarn en een windlicht?', a: 'In de praktijk gebruiken mensen beide woorden voor hetzelfde: een houder waarin een kaars beschut brandt. Een lantaarn heeft vaak een hendel om hem te dragen, zoals de Arzilla en de Pietra.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Het merk verstuurt zelf met track en trace; bij elke lantaarn hierboven staat de verwachte dag als je vandaag bestelt, meestal binnen 2 tot 3 werkdagen. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'oplaadbare-tafellamp': {
    slug: 'oplaadbare-tafellamp',
    titel: 'Oplaadbare tafellamp: welke draadloze lamp past bij jou?',
    beschrijving: 'Zeven oplaadbare tafellampen zonder snoer naast elkaar: batterijduur, lichtstanden, maat en spatwater. Met prijs en levertijd van vandaag.',
    kicker: 'Keuzehulp · draadloze lampen',
    h1: 'Oplaadbare tafellamp: welke past bij jou?',
    kort: 'Wil je de meeste keuze in licht, kies een lamp met drie lichtstanden (kaarslicht, sfeer en taaklicht), zoals de zwarte Tavellio met linnen kap of de lichtbruine met glas: tot 100 uur licht op de laagste stand. Wil je de langste batterijduur en een slanke metalen lamp, kies de Milou in goud of de blauwe: tot 120 uur. Alleen warm licht en smal, dan de lichtbruine van 25 cm hoog. Alle lampen laad je op met een USB-C-kabel die erbij zit. Op vol licht geven ze volgens de makers ongeveer 10 uur licht; een oplaadbare lamp is sfeerlicht, geen vervanging voor je plafondlamp.',
    keuze: [
      { pid: 'oc_4173959228096513', label: 'Drie lichtstanden, met kap', naam: 'Tavellio oplaadbare lamp zwart, linnen kap', waarom: 'Rubberhout met een kap van linnenmix, 18 cm breed en 27 cm hoog. Drie lichtstanden (2700K, 4000K en 6000K) en dimmen met een draai aan de knop. Batterij van 5000 mAh: volgens de maker 10 tot 100 uur licht. IP44, dus bestand tegen spatwater.', beperking: 'Uitzetten doe je door de knop drie seconden vast te houden; even wennen. De maker zegt niet hoe lang opladen duurt.' },
      { pid: 'oc_4173959235305473', label: 'Laag en breed, ook buiten', naam: 'Tavellio oplaadbare lamp lichtbruin', waarom: 'Rubberhout en glas, 20 cm breed en 21 cm hoog. Drie lichtstanden en dimbaar, 5000 mAh en 10 tot 100 uur licht. Volgens de maker door IP44 bestand tegen spatten en geschikt voor binnen en buiten, bijvoorbeeld op een tuintafel.', beperking: 'Laag: geeft licht op tafel, minder om bij te lezen in een stoel. De maker zegt niet hoe lang opladen duurt.' },
      { pid: 'oc_4173959243857921', label: 'Langste batterij, goud', naam: 'Milou oplaadbare tafellamp goud', waarom: 'Slanke lamp van metaal, 10 cm breed en 30 cm hoog. De grootste batterij in deze gids (5200 mAh): volgens de maker 10 tot 120 uur licht. Drie lichtkleuren, aanraakdimmer en IP54, dus bestand tegen spatten en stof.', beperking: 'Metaal en goud passen niet in elk interieur. Levertijd is hier wat langer dan bij de andere lampen.' },
      { pid: 'oc_4173959222984705', label: 'Hoogste, in blauw', naam: 'Tavellio oplaadbare tafellamp blauw', waarom: 'Slank metalen ontwerp van 38 cm hoog, de hoogste in deze gids. 5200 mAh en 10 tot 120 uur licht, drie lichtstanden en dimmen met een aanraking. IP54.', beperking: 'Er zijn er nog maar een paar op voorraad en de maker toont er één foto van. Smal, dus het licht valt vooral naar beneden.' },
      { pid: 'oc_4173959218610177', label: 'Smal en alleen warm licht', naam: 'Tavellio tafellamp lichtbruin, glas', waarom: 'Rubberhout en glas, 10 cm breed en 25 cm hoog: past op een smalle vensterbank of nachtkastje. Eén lichtkleur, warm wit (2700K), dimbaar met een aanraking. 4000 mAh: 10 tot 80 uur licht.', beperking: 'Geen koeler werklicht. De maker schrijft "schakelen tussen warm en helder licht", maar noemt één lichtstand; wij lezen dat als dimmen. Nog maar een paar op voorraad.' },
      { pid: 'oc_4173959224541185', label: 'Kap wisselen', naam: 'Tavellio lamp met verwisselbare kap, klein', waarom: 'Kleine houten lamp, 15 cm breed en 16,5 cm hoog, met een kap die je kunt wisselen, bijvoorbeeld van stof naar glas. Drie lichtstanden, dimbaar, 5000 mAh en 10 tot 100 uur licht. IP44.', beperking: 'In de doos noemt de maker alleen de USB-C-kabel; een tweede kap zit er dus niet bij. Levertijd wat langer.' },
      { pid: 'oc_4173959227441153', label: 'Mini, voor nachtkastje', naam: 'Tavellio mini lamp donkerbruin', waarom: 'Heel klein: 8 cm breed en 9 cm hoog, van rubberhout en polyethyleen. Warm licht (2700K), dimbaar, IP44. Het kleinste en voordeligste lampje in deze gids.', beperking: 'Kleine batterij (2000 mAh). De maker noemt 4 tot 30 uur, maar schrijft ook "ongeveer 10 uur op de hoogste stand"; dat spreekt elkaar tegen. Reken op korter dan bij de grotere lampen.' },
    ],
    tabelKop: 'Welke oplaadbare lamp past bij jouw situatie?',
    tabel: [
      { situatie: 'Wil kunnen wisselen tussen gezellig en helder licht', advies: 'Een lamp met drie lichtstanden en een kap.', pid: 'oc_4173959228096513' },
      { situatie: 'Wil hem zo min mogelijk opladen', advies: 'Een lamp met 5200 mAh: tot 120 uur op de laagste stand.', pid: 'oc_4173959243857921' },
      { situatie: 'Zoekt licht voor de tuintafel of het balkon', advies: 'De lichtbruine die de maker voor binnen en buiten noemt.', pid: 'oc_4173959235305473' },
      { situatie: 'Smalle vensterbank, alleen sfeerlicht', advies: 'Smal, 10 cm, warm wit.', pid: 'oc_4173959218610177' },
      { situatie: 'Nachtkastje of boekenkast, zo klein mogelijk', advies: 'Het minilampje van 9 cm hoog.', pid: 'oc_4173959227441153' },
      { situatie: 'Wil een opvallende hoge lamp', advies: 'De blauwe van 38 cm.', pid: 'oc_4173959222984705' },
      { situatie: 'Zoekt de hoofdverlichting van een kamer', advies: 'Niet deze: een oplaadbare lamp is sfeer- of leeslicht en geeft op vol licht ongeveer 10 uur licht. Neem een lamp met stekker.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'doel', vraag: 'Waarvoor wil je hem vooral?', opties: [['sfeer', 'Sfeerlicht op tafel of vensterbank'], ['lezen', 'Lezen of werken'], ['hoofd', 'De hoofdverlichting van een kamer']] },
        { k: 'waar', vraag: 'Waar komt hij te staan?', opties: [['binnen', 'Binnen'], ['buiten', 'Ook buiten, op tafel of balkon'], ['klein', 'Op een klein plekje, zoals een nachtkastje']] },
        { k: 'laden', vraag: 'Hoe vaak wil je hem opladen?', opties: [['weinig', 'Zo min mogelijk'], ['maakt', 'Maakt niet uit']] },
      ],
      regels: [
        { id: 'hoofd', als: { doel: ['hoofd'] }, kop: 'Een oplaadbare lamp is geen hoofdverlichting', tekst: 'Deze lampen zijn voor sfeer of een leesplek. Op vol licht gaan ze volgens de makers ongeveer 10 uur mee, daarna moeten ze aan de lader. Voor een hele kamer kies je beter een lamp met stekker; kijk in de rubriek wonen bij verlichting.' },
        { id: 'klein', als: { waar: ['klein'] }, kop: 'Het minilampje of de smalle lichtbruine', tekst: 'Het minilampje is 9 cm hoog, maar heeft een kleine batterij. Wil je langer licht, neem dan de smalle lichtbruine van 10 cm breed en 25 cm hoog.', pid: 'oc_4173959227441153' },
        { id: 'buiten', als: { waar: ['buiten'] }, kop: 'De lichtbruine Tavellio met glas', tekst: 'De maker noemt deze lamp voor binnen en buiten, met IP44 tegen spatwater. Laat hem niet in de regen staan: spatwaterdicht is niet waterdicht.', pid: 'oc_4173959235305473' },
        { id: 'lezen', als: { doel: ['lezen'] }, kop: 'Een lamp met drie lichtstanden', tekst: 'Voor lezen of werken wil je helderder, koeler licht. De zwarte Tavellio met linnen kap heeft drie lichtstanden en dim je met een draai aan de knop.', pid: 'oc_4173959228096513' },
        { id: 'weinig', als: { laden: ['weinig'] }, kop: 'De Milou: tot 120 uur licht', tekst: 'Met 5200 mAh de grootste batterij in deze gids. Op de laagste stand volgens de maker tot 120 uur, op vol licht ongeveer 10 uur.', pid: 'oc_4173959243857921' },
        { id: 'sfeer', als: { doel: ['sfeer'] }, kop: 'De lichtbruine Tavellio met glas', tekst: 'Laag en breed, drie lichtstanden en tot 100 uur licht. Wil je alleen warm licht en iets smallers, dan is er de lichtbruine van 25 cm hoog.', pid: 'oc_4173959235305473' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een oplaadbare tafellamp?', alineas: [
        'De batterijduur. De makers geven een bereik: ongeveer 10 uur op vol licht en veel langer als je dimt. Bij deze lampen loopt dat van 30 uur (minilampje) tot 120 uur (Milou en de blauwe). De mAh-waarde zegt hoe groot de batterij is: 2000 bij het minilampje, 5000 tot 5200 bij de grotere.',
        'De lichtkleur. 2700K is warm wit, zoals een gloeilamp. 4000K is neutraal wit en 6000K koel wit, handig om bij te lezen of te werken. De makers noemen de standen kaarslicht, sfeerverlichting en taakverlichting. Lampen met één stand geven alleen warm wit.',
        'Bediening. Bij de meeste dim je met een aanraking, bij de zwarte met linnen kap met een draaiknop.',
        'Spatwater. IP44 betekent bestand tegen spatwater, IP54 ook tegen stof. Dat is niet hetzelfde als waterdicht: laat geen enkele lamp buiten in de regen staan. Alleen bij de lichtbruine met glas (20 cm breed) noemt de maker binnen en buiten.',
        'Opladen. Bij alle lampen zit een USB-C-kabel. Een stekkerblok noemen de makers niet; gebruik een gewone USB-lader. Hoe lang opladen duurt, zeggen de makers niet.',
      ] },
    ],
    zoKozenWe: 'We legden alle oplaadbare lampen uit onze winkel naast elkaar en lieten de wandlampen en de lampen van meer dan 100 euro weg. We keken ook welke lampen bezoekers van onze advertenties in hun winkelwagen legden: de oplaadbare tafellampen van Tavellio in lichtbruin, donkerbruin en zwart staan daar bovenaan. We kozen op wat de maker opgeeft: maat, materiaal, batterij, lichtstanden en spatwater. We hebben de lampen niet zelf vastgehad. Daarom staat bij elke lamp wat de maker niet vermeldt of waar zijn tekst zichzelf tegenspreekt. De donkerbruine variant van de smalle lamp lieten we weg, omdat de beschrijving daar over een lichtbruine lamp gaat.',
    faq: [
      { v: 'Hoe lang gaat een oplaadbare tafellamp mee op één lading?', a: 'Volgens de makers ongeveer 10 uur op vol licht. Gedimd veel langer: tot 80, 100 of 120 uur, afhankelijk van de lamp. Het minilampje met de kleinste batterij gaat het kortst mee.' },
      { v: 'Hoe laad ik een draadloze lamp op?', a: 'Met de USB-C-kabel die erbij zit, aan een gewone USB-lader of laptop. Een stekkerblok noemen de makers niet. Hoe lang opladen duurt, staat er niet bij.' },
      { v: 'Kan een oplaadbare tafellamp buiten staan?', a: 'Alleen bij de lichtbruine Tavellio met glas noemt de maker binnen en buiten. De andere hebben IP44 of IP54: bestand tegen spatwater, niet waterdicht. Zet hem bij regen binnen.' },
      { v: 'Is een oplaadbare lamp fel genoeg om bij te lezen?', a: 'Een lamp met drie lichtstanden heeft een koelere, heldere stand voor taaklicht. De makers geven geen lumen op, dus hoe fel precies weten we niet. Voor de verlichting van een hele kamer is een oplaadbare lamp niet bedoeld.' },
      { v: 'Wat betekent 2700K, 4000K en 6000K?', a: 'De kleur van het licht. 2700K is warm wit, 4000K neutraal wit en 6000K koel wit. Lampen met drie standen kunnen alle drie.' },
      { v: 'Wanneer heb ik hem in huis?', a: 'Het merk verstuurt zelf met track en trace; bij elke lamp hierboven staat de verwachte dag als je vandaag bestelt. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik hem terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'windspinner-tuin': {
    slug: 'windspinner-tuin',
    titel: 'Windspinner voor de tuin: welke past bij jou?',
    beschrijving: 'Zes windspinners van roestvrij staal naast elkaar: maat, kristallen staart, ophangen of in de grond, en binnen gebruiken. Met prijs en levertijd.',
    kicker: 'Keuzehulp · windspinners',
    h1: 'Windspinner voor de tuin: welke kies je?',
    kort: 'Wil je de meeste schittering, kies een windspinner met kristallen staart, zoals de vlinder: 16 cm spinner, 22 cm staart en 60 cm van haak tot kristal, geleverd in een doos. Wil je een groter, rustiger draaibeeld, kies een mandala of vortex van 30 tot 45 cm. Heb je geen plek om iets op te hangen, neem dan de kleurrijke spinner op een paal die je in de grond steekt. Binnen draaien deze spinners niet vanzelf: daarvoor heb je een batterijmotor nodig, en die zit er niet bij.',
    keuze: [
      { pid: 'oc_4174004346978305', label: 'Meest gekozen, met kristal', naam: 'Windspinner vlinder met kristallen staart', waarom: 'Roestvrij staal, roest volgens de maker niet. Spinner van 16 cm met een kristallen bol in het midden en een kristallen staart van 22 cm: 60 cm van haak tot kristal. Haak en draad zitten erbij en hij komt in een doos.', beperking: 'Een spinner van 16 cm is klein; op afstand zie je vooral de staart. Binnen heb je een batterijmotor nodig.' },
      { pid: 'oc_4174004467843073', label: 'Met kijkbal', naam: 'Windspinner met zonnige kijkbal', waarom: 'Zelfde maten als de vlinder (16 cm spinner, 22 cm staart, 60 cm totaal), maar met een spiegelende kijkbal in het midden die licht weerkaatst. Als de spinner draait, draait de staart mee. In een doos.', beperking: 'De maker noemt de batterijmotor uitdrukkelijk als niet inbegrepen. Een haak noemt hij niet.' },
      { pid: 'oc_4174004312571905', label: 'Groot mandala-beeld', naam: 'Windspinner mandala blauw, 30 cm', waarom: 'Een blauw mandala-patroon van 30 cm doorsnee, van roestvrij staal, voor tuin of balkon. Groter draaibeeld dan een spinner met staart.', beperking: 'Geen kristallen staart. De maker noemt geen haak of wartel en geen gebruik binnen.' },
      { pid: 'oc_4174004350517250', label: 'Binnen en buiten', naam: 'Windspinner RVS vortex, 45 cm', waarom: 'Ongeveer 45 cm hoog en van roestvrij staal. De maker noemt hem uitdrukkelijk voor binnen en buiten.', beperking: 'Titel en tekst lopen uiteen: de tekst noemt een groene vortex, de titel geen kleur. Kijk op de foto welke kleur je krijgt. Een haak noemt de maker niet.' },
      { pid: 'oc_4174004454850563', label: 'Op een paal in de grond', naam: 'Kleurrijke windspinner met paal', waarom: 'Groot: 60 cm doorsnee op een paal van ongeveer 145 cm, waarvan ongeveer 15 cm in de grond gaat. Weegt 600 gram. Poedercoating en daarna gekleurd, voor buiten.', beperking: 'De titel zegt 66 cm, de maker zegt 60 cm doorsnee. Volgens de maker niet geschikt voor kinderen onder de 3. Nog maar een paar op voorraad.' },
      { pid: 'oc_4174004466647043', label: 'Met vogel', naam: 'Windspinner blauwe tit, 30 cm', waarom: 'Roestvrij staal met een blauwe-tit-motief, 30 cm volgens de titel. Haak en wartel om soepel te draaien, plat verpakt.', beperking: 'De producttekst gaat over een kolibrie, niet over een blauwe tit; de maker heeft de tekst overgenomen. Kijk op de foto wat je krijgt.' },
    ],
    tabelKop: 'Welke windspinner past bij jouw situatie?',
    tabel: [
      { situatie: 'Wil zoveel mogelijk schittering in de zon', advies: 'Een spinner met kristallen staart.', pid: 'oc_4174004346978305' },
      { situatie: 'Houdt van spiegelende tuinbollen', advies: 'Een spinner met kijkbal in het midden.', pid: 'oc_4174004467843073' },
      { situatie: 'Wil een groot, rustig draaibeeld', advies: 'Een mandala van 30 cm.', pid: 'oc_4174004312571905' },
      { situatie: 'Wil hem ook binnen ophangen', advies: 'De vortex die de maker voor binnen en buiten noemt. Draaien doet hij binnen alleen met een batterijmotor.', pid: 'oc_4174004350517250' },
      { situatie: 'Heeft geen boom, haak of overkapping', advies: 'Een spinner op een paal die in de grond gaat.', pid: 'oc_4174004454850563' },
      { situatie: 'Zoekt iets met een vogel', advies: 'De blauwe tit; kijk wel op de foto.', pid: 'oc_4174004466647043' },
      { situatie: 'Wil dat hij binnen vanzelf draait zonder iets erbij te kopen', advies: 'Niet doen: binnen draait een windspinner alleen met een batterijmotor, en die zit er niet bij.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar komt hij?', opties: [['boom', 'Buiten, aan een boom, haak of overkapping'], ['grond', 'Buiten, maar ik heb niets om hem aan te hangen'], ['binnen', 'Binnen']] },
        { k: 'motor', vraag: 'Wil je er een batterijmotor bij kopen?', opties: [['ja', 'Ja, dat is goed'], ['nee', 'Nee, liever niet']] },
        { k: 'kids', vraag: 'Spelen er kinderen onder de 3 in de tuin?', opties: [['ja', 'Ja'], ['nee', 'Nee']] },
      ],
      regels: [
        { id: 'binnen-nee', als: { waar: ['binnen'], motor: ['nee'] }, kop: 'Liever geen windspinner binnen', tekst: 'Binnen staat de lucht stil, dus volgens de makers heb je een batterijmotor nodig om hem te laten draaien. Die zit er niet bij. Zonder motor hangt hij stil; zoek dan liever een andere decoratie.' },
        { id: 'binnen', als: { waar: ['binnen'] }, kop: 'De vortex van 45 cm', tekst: 'De maker noemt deze uitdrukkelijk voor binnen en buiten. Koop er een batterijmotor bij, anders draait hij niet.', pid: 'oc_4174004350517250' },
        { id: 'grond-kids', als: { waar: ['grond'], kids: ['ja'] }, kop: 'Let op met de paalspinner', tekst: 'De kleurrijke spinner op een paal is de enige die je in de grond zet, maar de maker noemt hem niet geschikt voor kinderen onder de 3. Hang liever een kleine spinner buiten bereik op, bijvoorbeeld aan een schuurtje of balkon.' },
        { id: 'grond', als: { waar: ['grond'] }, kop: 'De kleurrijke spinner op een paal', tekst: '60 cm doorsnee op een paal van ongeveer 145 cm, waarvan 15 cm in de grond. Je hebt geen haak of boom nodig.', pid: 'oc_4174004454850563' },
        { id: 'boom', als: { waar: ['boom'] }, kop: 'De vlinder met kristallen staart', tekst: 'Haak en draad zitten erbij, 60 cm van haak tot kristal. Hang hem waar zon op valt, dan schittert de staart het meest.', pid: 'oc_4174004346978305' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een windspinner?', alineas: [
        'Maat. Kijk naar de doorsnee van de spinner zelf. Bij de spinners met staart is die 16 cm, met een staart van 22 cm eronder en 60 cm in totaal van haak tot kristal. De mandala en blauwe tit zijn 30 cm, de vortex ongeveer 45 cm hoog, de paalspinner 60 cm doorsnee.',
        'Ophangen of in de grond. De meeste spinners hang je op aan een haak met een wartel of draad, zodat ze vrij kunnen draaien. Alleen de kleurrijke spinner heeft een paal die in de grond gaat.',
        'Binnen. Binnen waait het niet. De makers raden een batterijmotor aan om de spinner binnen te laten draaien; die zit nergens bij.',
        'Materiaal. Deze spinners zijn van roestvrij staal; de makers zeggen dat ze buiten niet roesten. De paalspinner heeft een poedercoating met kleur erop.',
        'Wind. Een windspinner draait vanzelf in de wind. Hoeveel wind hij aankan, zeggen de makers niet.',
      ] },
    ],
    zoKozenWe: 'We legden alle windspinners uit onze winkel naast elkaar: tientallen, vrijwel allemaal van Art Bizniz, en we lieten de windgongen weg. We keken welke spinners bezoekers van onze advertenties in hun winkelwagen legden: de vlinder met kristallen staart staat daar bovenaan. We kozen op wat de maker opgeeft: maat, materiaal, ophangen, staart en binnen gebruiken. We hebben ze niet zelf vastgehad. Daarom staat bij elke spinner wat de maker niet vermeldt of waar titel en tekst elkaar tegenspreken. Spinners zonder enige maat, zoals de kolibrie en het rode hart, lieten we weg.',
    faq: [
      { v: 'Hoe hang je een windspinner op?', a: 'Aan een haak, tak of overkapping met de haak en wartel of draad die erbij zit, zodat hij vrij kan draaien. Bij de vlinder met kristallen staart noemt de maker haak en draad. De kleurrijke spinner met paal steek je ongeveer 15 cm in de grond.' },
      { v: 'Kan een windspinner binnen hangen?', a: 'Ja, maar binnen waait het niet. Volgens de makers heb je een batterijmotor nodig om hem te laten draaien, en die zit er niet bij. De vortex van 45 cm noemt de maker uitdrukkelijk voor binnen en buiten.' },
      { v: 'Roest een windspinner van RVS?', a: 'De makers zeggen dat hun spinners van roestvrij staal buiten niet roesten. De paalspinner is gecoat en daarna gekleurd.' },
      { v: 'Wat doet de kristallen staart?', a: 'Als de spinner draait, draait de staart mee. De kristallen bollen vangen het licht, wat volgens de maker een glinsterend effect geeft. Hang hem daarom waar zon op valt.' },
      { v: 'Hoe groot is een windspinner met staart?', a: 'Bij de vlinder en de kijkbal is de spinner 16 cm, de staart 22 cm en de hele lengte van haak tot kristal 60 cm.' },
      { v: 'Wanneer heb ik hem in huis?', a: 'Het merk verstuurt zelf met track en trace; reken op 3 tot 5 werkdagen. Bij elke spinner hierboven staat de verwachte dag als je vandaag bestelt. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik hem terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'muursticker-kinderkamer': {
    slug: 'muursticker-kinderkamer',
    binnenkort: ['kraamcadeau-met-naam', 'sterrenkaart'],
    titel: 'Muursticker kinderkamer: welke past bij jouw muur?',
    beschrijving: 'Zeven muurstickers voor baby- of kinderkamer: tekst boven het bed of losse hartjes en stippen, maat en hoe je plakt. Met prijs en levertijd.',
    kicker: 'Keuzehulp · muurstickers',
    h1: 'Muursticker voor de kinderkamer: welke kies je?',
    kort: 'Wil je één blikvanger boven het bed, kies een tekststicker zoals Speel de hele dag (60 cm breed) of To the moon and back: die plak je in één keer met de applicatiefolie die erbij zit. Wil je een hele muur speels maken, kies losse stickers die je één voor één plakt: 100 stippen in 4 maten, of 36 hartjes van 4 cm. Alle stickers zijn van vinyl en komen van Label2X. Moet de sticker later zonder sporen weg, in een huurhuis bijvoorbeeld? De maker belooft dat niet, dus test eerst op een plek die je niet ziet.',
    keuze: [
      { pid: 'oc_4174004461895681', label: 'Meest gekozen, hele muur', naam: 'Muursticker getekende puntjes', waarom: '100 stippen van vinyl: 25 in elk van 4 maten. Je haalt ze één voor één van het vel en plakt ze waar je wilt, dus je maakt zelf het patroon. Genoeg voor een groot vlak.', beperking: 'De maker noemt de maten van de stippen niet in centimeters en geen kleur in de tekst; kijk op de foto.' },
      { pid: 'oc_4174004498399233', label: 'Tekst, vaste maat', naam: 'Muursticker Speel de hele dag, 60 cm breed', waarom: 'Tekststicker van vinyl, 60 cm breed. Applicatiefolie zit erbij, zodat de letters in één keer op de muur komen. De enige tekststicker hier met één vaste maat.', beperking: 'De maker noemt geen hoogte. Kijk op de foto in welke taal de tekst staat.' },
      { pid: 'oc_4174004489125890', label: 'Tekst boven het bed', naam: "Muursticker To the moon and back", waarom: 'Tekststicker van vinyl voor boven het bed, met applicatiefolie erbij. De maker noemt 30 of 60 cm breed.', beperking: 'Er staat één prijs bij twee maten; kijk op de productpagina welke breedte je krijgt voor je bestelt.' },
      { pid: 'oc_4174004466548737', label: 'Tekst, dromen', naam: 'Muursticker Droom groot', waarom: 'Tekststicker van vinyl met applicatiefolie erbij, voor boven het bed of een andere muur. De maker noemt 30 of 60 cm breed.', beperking: 'Ook hier één prijs bij twee maten; kijk welke breedte je krijgt. De productlink spreekt van Dream big, dus de tekst is mogelijk Engels.' },
      { pid: 'oc_4174004464435201', label: 'Rustig bij het slapen', naam: 'Muursticker slaperige ogen', waarom: 'Vinyl sticker met slapende oogjes, met applicatiefolie erbij. De maker noemt 30 of 60 cm breed.', beperking: 'Eén prijs bij twee maten; kijk welke breedte je krijgt.' },
      { pid: 'oc_4174004496941058', label: 'Veel hartjes, laagste prijs', naam: 'Muursticker hartjes terra', waarom: '36 hartjes van vinyl, elk 4 cm hoog. Je plakt ze één voor één. Meer stuks dan de andere hartjesset.', beperking: 'De maker noemt geen breedte van de hartjes en maar één kleur.' },
      { pid: 'oc_4174004604813313', label: 'Hartjes in 3 kleuren', naam: 'Muursticker hartjes natuur', waarom: '18 hartjes van vinyl, 6 in elk van 3 kleuren, elk 4 cm hoog en 5 cm breed. Je plakt ze één voor één.', beperking: 'Half zoveel hartjes als de terra-set. Welke kleuren het zijn, zie je alleen op de foto.' },
    ],
    tabelKop: 'Welke muursticker past bij jouw situatie?',
    tabel: [
      { situatie: 'Wil een hele muur speels maken', advies: '100 stippen in 4 maten, zelf een patroon plakken.', pid: 'oc_4174004461895681' },
      { situatie: 'Wil een tekst boven het bed met een zekere maat', advies: 'Speel de hele dag, 60 cm breed.', pid: 'oc_4174004498399233' },
      { situatie: 'Wil een lieve tekst voor een babykamer', advies: 'To the moon and back; kijk welke breedte je krijgt.', pid: 'oc_4174004489125890' },
      { situatie: 'Wil iets rustigs boven het bedje', advies: 'De slaperige ogen.', pid: 'oc_4174004464435201' },
      { situatie: 'Wil veel hartjes voor weinig geld', advies: '36 hartjes van 4 cm in terra.', pid: 'oc_4174004496941058' },
      { situatie: 'Wil hartjes in meer kleuren', advies: '18 hartjes, 6 in elk van 3 kleuren.', pid: 'oc_4174004604813313' },
      { situatie: 'Moet hem later zeker zonder sporen weghalen', advies: 'Niet zomaar doen: de maker belooft niet dat de sticker zonder resten loskomt. Test eerst op een verborgen plek, of kies iets dat je ophangt.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'wat', vraag: 'Wat wil je op de muur?', opties: [['tekst', 'Eén tekst of beeld boven het bed'], ['muur', 'Losse stickers over een hele muur']] },
        { k: 'weg', vraag: 'Moet hij later zeker zonder sporen weg (huurhuis)?', opties: [['ja', 'Ja'], ['nee', 'Nee, of dat risico neem ik']] },
        { k: 'maat', vraag: 'Weet je precies hoe breed de plek is?', opties: [['ja', 'Ja, ik wil een vaste maat'], ['nee', 'Maakt niet zoveel uit']] },
      ],
      regels: [
        { id: 'weg-ja', als: { weg: ['ja'] }, kop: 'Eerst testen, of liever niet', tekst: 'Geen van de makers belooft dat de sticker zonder resten of verfschade loskomt. Moet de muur zeker schoon blijven, plak dan eerst één stip of hartje op een plek die je niet ziet, of kies decoratie die je ophangt in plaats van plakt.' },
        { id: 'muur', als: { wat: ['muur'] }, kop: 'De getekende puntjes', tekst: '100 stippen in 4 maten die je één voor één plakt, dus je bepaalt zelf hoeveel ruimte je vult. Wil je hartjes, neem de terra-set met 36 stuks.', pid: 'oc_4174004461895681' },
        { id: 'tekst-maat', als: { wat: ['tekst'], maat: ['ja'] }, kop: 'Speel de hele dag, 60 cm breed', tekst: 'De enige tekststicker hier met één vaste breedte. Bij de andere teksten staat 30 of 60 cm met één prijs.', pid: 'oc_4174004498399233' },
        { id: 'tekst', als: { wat: ['tekst'] }, kop: 'To the moon and back', tekst: 'Een tekst voor boven het bed, met applicatiefolie zodat hij in één keer op de muur komt. Kijk op de productpagina welke breedte je krijgt.', pid: 'oc_4174004489125890' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een muursticker voor de kinderkamer?', alineas: [
        'Eén sticker of veel losse. Een tekst of beeld boven het bed is één geheel dat je met applicatiefolie plakt: die folie houdt de losse letters op hun plek tot ze op de muur zitten. Stippen en hartjes haal je één voor één van het vel en plak je waar je wilt.',
        'Maat. Meet de plek voor je bestelt. Bij drie tekststickers noemt de maker 30 of 60 cm breed met één prijs; kijk op de productpagina welke je krijgt. Speel de hele dag is altijd 60 cm. De hartjes zijn 4 cm hoog, de natuurhartjes 5 cm breed.',
        'Aantal. Voor een hele muur heb je veel stuks nodig: de puntjes zijn 100 stippen, de terra-hartjes 36, de natuurhartjes 18.',
        'Materiaal. Alle stickers hier zijn van vinyl, gemaakt door Label2X.',
        'Weghalen. De makers zeggen niet of de stickers zonder resten loskomen of wat ze doen met verf of behang. Twijfel je, test dan eerst op een plek die je niet ziet.',
      ] },
    ],
    zoKozenWe: 'We legden alle muurstickers uit onze winkel naast elkaar: negen, allemaal van Label2X. We keken welke bezoekers van onze advertenties in hun winkelwagen legden: de getekende puntjes staan daar ruim bovenaan. We kozen op wat de maker opgeeft: maat, aantal, materiaal en hoe je plakt. We hebben ze niet zelf vastgehad. Daarom staat bij elke sticker wat de maker niet vermeldt, zoals welke breedte je krijgt als er twee maten bij één prijs staan. De zwarte hartjes en de gewone hartjesset lieten we weg om het overzicht kort te houden: de natuurhartjes hebben dezelfde maat in meer kleuren.',
    faq: [
      { v: 'Hoe plak je een muursticker met applicatiefolie?', a: 'Bij de tekststickers zit applicatiefolie. Die houdt de letters op hun plek, zodat je de hele tekst in één keer op de muur zet en daarna de folie eraf haalt. Stippen en hartjes haal je gewoon één voor één van het vel.' },
      { v: 'Gaat een muursticker er weer af zonder schade?', a: 'Dat beloven de makers niet. Ze noemen het materiaal (vinyl) maar niet hoe hij loskomt. Moet de muur zeker schoon blijven, test dan eerst op een plek die je niet ziet.' },
      { v: 'Hoe groot is een muursticker boven het bed?', a: 'De tekststickers zijn 30 of 60 cm breed volgens de maker. Speel de hele dag is altijd 60 cm. Bij de andere drie staat één prijs bij twee maten; kijk op de productpagina welke breedte je krijgt.' },
      { v: 'Hoeveel stickers zitten er in een set?', a: 'De getekende puntjes zijn 100 stippen, 25 in elk van 4 maten. De terra-hartjes zijn 36 stuks van 4 cm hoog. De natuurhartjes zijn 18 stuks, 6 per kleur, 4 bij 5 cm.' },
      { v: 'Kan ik een muursticker ook in een babykamer gebruiken?', a: 'De maker noemt alle stickers hier voor de baby- of kinderkamer, bijvoorbeeld boven het bed. Iets over leeftijd zegt hij niet.' },
      { v: 'Wanneer heb ik hem in huis?', a: 'Het merk verstuurt zelf met track en trace; reken op 5 tot 7 werkdagen. Bij elke sticker hierboven staat de verwachte dag als je vandaag bestelt. Voor Sinterklaas 2026 bestel je uiterlijk woensdag 25 november, voor kerst uiterlijk maandag 14 december.' },
      { v: 'Kan ik hem terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'schoencadeautjes-sinterklaas': {
  "slug": "schoencadeautjes-sinterklaas",
  "titel": "Schoencadeautjes Sinterklaas: wat past echt in de schoen?",
  "beschrijving": "Kleine Sinterklaascadeautjes die in een schoen passen, voor kinderen en volwassenen, plus een mat om de schoen op te zetten. Met maat, prijs en levertijd.",
  "kicker": "Keuzehulp · Sinterklaas",
  "h1": "Schoencadeautjes voor Sinterklaas: wat past er echt in de schoen?",
  "kort": "Kies voor een kind de set van vijf paar alpacasokken als de maat past; controleer die eerst bij de maker. Voor een volwassene die zich scheert is het glazen flesje scheerolie van 30 ml een klein cadeau. Een schoenzetmat is aankleding naast de schoen, geen noodzakelijk cadeau. De ronde mat is 40 cm breed; de XL is 66 × 50 cm. Bekijk bij elk product de actuele totaalprijs en bezorgschatting voor jouw land. De eerder genoemde mini-handcrème en heren-rendiersokken zijn niet meer beschikbaar en raden we hier niet aan.",
  "keuze": [
    {
      "pid": "oc_4173959376683009",
      "label": "Voor kinderen",
      "naam": "Kinder alpacasokken, 5 paar",
      "waarom": "Vijf paar sokken van alpacawol. De maker noemt ze dun genoeg voor kinderschoenen en laarzen, zacht en warm. Een paar per avond is een schoencadeautje voor vijf keer schoen zetten.",
      "beperking": "De maker noemt in de tekst geen maten; kijk op de productpagina welke maat je krijgt."
    },
    {
      "pid": "oc_4174004650409987",
      "label": "Om de schoen op te zetten",
      "naam": "Schoenzetmat rond, 40 cm",
      "waarom": "Een ronde mat van 40 cm breed om de schoen op te zetten, ook samen met broertjes of zusjes. Volgens de maker past een schoen tot maat 30 er goed op.",
      "beperking": "Volgens de maker niet van stof of jute; het exacte materiaal is niet opgegeven. Controleer de bezorgschatting voor jouw adres. Voor grotere schoenen staat de XL mat hieronder."
    },
    {
      "pid": "oc_4173959369080833",
      "label": "Warm voor haar",
      "naam": "Dames alpacasokken met rendier, 2 paar",
      "waarom": "Twee paar extra dikke sokken van 100% alpacawol, zonder synthetische vezels, met een rendier erop. Feestelijk en meteen te gebruiken.",
      "beperking": "Extra dik, dus ze vullen een kleine schoen snel. De maker noemt geen maten in de tekst."
    },
    {
      "pid": "oc_4173959354744833",
      "label": "Voor wie zich scheert",
      "naam": "Natuurlijke scheerolie, 30 ml",
      "waarom": "Een flesje van 30 ml met pipet. Volgens de maker genoeg voor ongeveer 180 scheerbeurten, zonder zeep, op basis van onder meer argan en jojoba.",
      "beperking": "Het flesje is van glas: pak het goed in als het in een schoen gaat."
    },
    {
      "pid": "oc_4173959358431233",
      "label": "Voor een volwassen schoen",
      "naam": "Kurken damesportemonnee met kaartvakken",
      "waarom": "Portemonnee van 100% kurk, gemaakt in Portugal, met 8 kaartvakken, 2 extra vakken en een rits. Een schoencadeautje dat je elke dag gebruikt.",
      "beperking": "Hij is 19 bij 10 bij 2,5 cm: dat past in een volwassen schoen, niet in een kleine kinderschoen."
    },
    {
      "pid": "oc_4174004652687361",
      "label": "Voor grotere schoenen of samen zetten",
      "naam": "XL schoenzetmat, 66 × 50 cm",
      "waarom": "Volgens de maker flexibel, op te rollen en geschikt tot schoenmaat 38.",
      "beperking": "Controleer de gekozen kleur en de actuele bezorgschatting. Een mat is geen voorwaarde om de schoen te zetten; productgegevens zijn makeropgaven, geen eigen test."
    }
  ],
  "tabelKop": "Welk schoencadeautje past bij jouw situatie?",
  "tabel": [
    {
      "situatie": "Kind tot maat 30 zet de schoen",
      "advies": "De ronde schoenzetmat van 40 cm.",
      "pid": "oc_4174004650409987"
    },
    {
      "situatie": "Broertjes en zusjes of grotere voeten tot maat 38",
      "advies": "De XL schoenzetmat van 66 bij 50 cm.",
      "pid": "oc_4174004652687361"
    },
    {
      "situatie": "Schoencadeautje voor een kind",
      "advies": "Alpacasokken, 5 paar: een paar per avond.",
      "pid": "oc_4173959376683009"
    },
    {
      "situatie": "Klein cadeautje voor haar",
      "advies": "Dames alpacasokken met rendier, mits maat en gewenste dikte passen.",
      "pid": "oc_4173959369080833"
    },
    {
      "situatie": "Zoekt snoep, chocoladeletters of een adventskalender",
      "advies": "Die verkoopt Kadoly niet. Kijk daarvoor bij een supermarkt of speelgoedwinkel.",
      "pid": ""
    },
    {
      "situatie": "Klein cadeau voor iemand die zich scheert",
      "advies": "Scheerolie van 30 ml; verpak het glazen flesje zorgvuldig.",
      "pid": "oc_4173959354744833"
    }
  ],
  "check": {
    "vragen": [
      {
        "k": "voor",
        "vraag": "Voor wie is het schoencadeautje?",
        "opties": [
          [
            "kind",
            "Een kind"
          ],
          [
            "haar",
            "Een vrouw"
          ],
          [
            "hem",
            "Een man"
          ]
        ]
      },
      {
        "k": "mat",
        "vraag": "Heb je al een mat of plek om de schoen op te zetten?",
        "opties": [
          [
            "ja",
            "Ja"
          ],
          [
            "nee",
            "Nee"
          ]
        ]
      },
      {
        "k": "snel",
        "vraag": "Moet het er binnen 4 werkdagen zijn?",
        "opties": [
          [
            "ja",
            "Ja"
          ],
          [
            "nee",
            "Nee, er is nog tijd"
          ]
        ]
      }
    ],
    "regels": [
      {
        "id": "mat-snel",
        "als": {
          "mat": [
            "nee"
          ],
          "snel": [
            "ja"
          ]
        },
        "kop": "De mat haalt het misschien niet",
        "tekst": "Een gewenste bezorgdag is geen garantie. Controleer de product- en landgebonden schatting vóór betalen. Is die te laat of onzeker voor jouw avond, gebruik een bestaande plek om de schoen te zetten en koop de mat niet voor die deadline."
      },
      {
        "id": "mat",
        "als": {
          "mat": [
            "nee"
          ],
          "voor": [
            "kind"
          ]
        },
        "kop": "Ronde schoenzetmat van 40 cm",
        "tekst": "Voor schoenen tot maat 30. Zijn er meer kinderen of grotere voeten, kies de XL mat van 66 bij 50 cm tot maat 38.",
        "pid": "oc_4174004650409987"
      },
      {
        "id": "kind",
        "als": {
          "voor": [
            "kind"
          ]
        },
        "kop": "Kinder alpacasokken, 5 paar",
        "tekst": "Dun genoeg voor kinderschoenen volgens de maker, en met vijf paar heb je een cadeautje voor vijf avonden.",
        "pid": "oc_4173959376683009"
      },
      {
        "id": "haar",
        "als": {
          "voor": [
            "haar"
          ]
        },
        "kop": "Alpacasokken met rendier",
        "tekst": "Twee paar extra dikke sokken volgens de maker. Controleer de maat; een niet meer leverbare handcrème is geen alternatief.",
        "pid": "oc_4173959369080833"
      },
      {
        "id": "hem",
        "als": {
          "voor": [
            "hem"
          ]
        },
        "kop": "Scheerolie als de ontvanger zich scheert",
        "tekst": "30 ml in een glazen flesje. Bevestig dat dit bij zijn scheerroutine en huid past; anders is dit geen passend cadeau.",
        "pid": "oc_4173959354744833"
      }
    ]
  },
  "uitleg": [
    {
      "kop": "Maat, budget en bezorging vóór je koopt",
      "alineas": [
        "Meet cadeau en schoen. De kurken portemonnee meet volgens de maker 19 × 10 × 2,5 cm; dat bevestigt geen pasvorm in iedere schoen. Sokken kun je oprollen. Pak het glazen flesje scheerolie zorgvuldig in.",
        "Vergelijk het bedrag inclusief btw en verzending op de kaarten van vandaag. Een klein artikel is niet automatisch een cadeau onder €20 of €25; controleer je budget vóór betalen.",
        "Pakjesavond is 5 december 2026. Er is geen uniforme laatste besteldag: maker, voorraad en bestemmingsland bepalen de schatting. De datum bij het product is een verwachting, geen garantie. Is op tijd aankomen essentieel en onzeker, kies een lokaal beschikbaar alternatief.",
        "Een mat is decoratie om schoenen op te zetten. Gebruik gerust een bestaande plek; je hoeft daarvoor niets te kopen."
      ]
    }
  ],
  "zoKozenWe": "We zochten in onze winkel naar dingen die klein genoeg zijn voor een schoen en die je echt gebruikt. We lieten grote cadeaus weg, zoals houten bouwpakketten: die staan in onze gids over 3D houten puzzels. We kozen op wat de maker opgeeft: maat, materiaal en aantal. We hebben de producten niet zelf vastgehad. Daarom staat bij elk product wat de maker niet vermeldt of waar zijn teksten elkaar tegenspreken. Snoep, chocoladeletters en adventskalenders hebben we niet in het assortiment.",
  "faq": [
    {
      "v": "Wat is een goed schoencadeautje voor Sinterklaas?",
      "a": "Voor kinderen zijn de vijf paar alpacasokken een mogelijkheid als de maat past. Voor een volwassene die zich scheert: scheerolie van 30 ml. Controleer de maat, totaalprijs en bezorgschatting hierboven; we hebben deze producten niet zelf getest."
    },
    {
      "v": "Past een schoenzetmat op elke schoen?",
      "a": "De ronde mat is 40 cm breed en past volgens de maker bij schoenen tot maat 30. De XL mat is 66 bij 50 cm en past tot maat 38, ook voor meer schoenen tegelijk."
    },
    {
      "v": "Wanneer moet ik bestellen voor Sinterklaas 2026?",
      "a": "Pakjesavond is zaterdag 5 december 2026. Controleer per product en bestemmingsland de actuele bezorgschatting vóór betaling. Er is geen algemene uiterste besteldag en geen bezorggarantie. Koop voor een harde deadline alleen wanneer de levering voldoende zeker is; kies anders lokaal."
    },
    {
      "v": "Verkopen jullie chocoladeletters of adventskalenders?",
      "a": "Nee. Kadoly verkoopt geen eten, snoep of adventskalenders. Hier vind je cadeautjes die je gebruikt."
    },
    {
      "v": "Past een portemonnee in een kinderschoen?",
      "a": "Deze kurken portemonnee is 19 bij 10 bij 2,5 cm. Dat past in een volwassen schoen, maar niet in een kleine kinderschoen. Meet de beschikbare ruimte en kies alleen iets dat past."
    },
    {
      "v": "Kan ik het terugsturen?",
      "a": "Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns."
    }
  ],
  "bijgewerkt": "2026-11-26"
},
  'kerstballen-set': {
    slug: 'kerstballen-set',
    titel: 'Kerstballen set kopen: glas of onbreekbaar, welke kies je?',
    beschrijving: 'Kerstballen per set: 26 glazen ballen in drie maten of 60 onbreekbare ballen voor huizen met kinderen en huisdieren. Met kleur, maat, prijs en levertijd.',
    kicker: 'Keuzehulp · kerstballen',
    h1: 'Kerstballen set: glas of onbreekbaar, welke past bij jouw boom?',
    kort: 'Wil je glans en een klassieke boom, kies een glazen set van 26 ballen van Mica Decorations in drie maten (5, 6 en 7 cm), in wit, goud, rood, zwart of champagne. Lopen er kleine kinderen of huisdieren rond, kies een onbreekbare set: 60 ballen van 7 cm van gerecycled polystyreen, die tegen een stootje kunnen. Voor een volle boom van gemiddelde maat heb je vaak meer dan één set nodig; combineer dan glas bovenin met onbreekbaar onderin. Mica Decorations verstuurt in ongeveer 2 werkdagen.',
    keuze: [
      { pid: 'oc_4174003395198977', label: 'Glas, warm en modern', naam: 'Glazen kerstballen champagne, set van 26', waarom: '26 ballen van 100% glas: 12 van 7 cm, 6 van 6 cm en 8 van 5 cm, in mat, glanzend en glitter. Ongeveer 14 gram per bal en 2 jaar garantie volgens de maker.', beperking: 'Glas breekt. Niet voor de onderste takken als er kleine kinderen of huisdieren bij kunnen.' },
      { pid: 'oc_4174003397361666', label: 'Glas, rustig wit', naam: 'Glazen kerstballen wit, set van 26', waarom: '26 glazen ballen in 7, 6 en 5 cm, glanzend en met glitter. Wit past bij vrijwel elke boom en verlichting.', beperking: 'Glas breekt. De maker noemt bij wit niet hoeveel ballen er van elke maat zijn.' },
      { pid: 'oc_4174003396820994', label: 'Glas, klassiek goud', naam: 'Glazen kerstballen goud, set van 26', waarom: 'Dezelfde set van 26 glazen ballen van Mica Decorations, in goud. Goud combineert met warme lichtjes.', beperking: 'Glas breekt. Maten en afwerking hebben we niet apart gecontroleerd voor goud; kijk op de productpagina.' },
      { pid: 'oc_4174003395592193', label: 'Glas, traditioneel rood', naam: 'Glazen kerstballen rood, set van 26', waarom: 'Set van 26 glazen ballen in rood, voor een traditionele kerstboom.', beperking: 'Glas breekt. Maten voor rood niet apart gecontroleerd; kijk op de productpagina.' },
      { pid: 'oc_4174003395936257', label: 'Glas, opvallend zwart', naam: 'Glazen kerstballen zwart, set van 26', waarom: 'Set van 26 glazen ballen in zwart, voor een strakke of moderne boom.', beperking: 'Glas breekt. Zwart valt weg in een donkere boom zonder lichtjes.' },
      { pid: 'oc_4174003399868419', label: 'Onbreekbaar, met kinderen of huisdieren', naam: 'Onbreekbare kerstballen goud, set van 60', waarom: '60 ballen van 7 cm in verschillende vormen en afwerkingen, van gerecycled polystyreen. Volgens de maker bestand tegen stoten en vallen.', beperking: 'Geen glas: hoe de glans oogt, zie je op de foto. De voorraad was bij het schrijven klein.' },
      { pid: 'oc_4174003397951489', label: 'Onbreekbaar in donkerrood', naam: 'Onbreekbare kerstballen donkerrood, set van 60', waarom: '60 onbreekbare ballen van 7 cm van gerecycled polystyreen, in donkerrood en verschillende vormen.', beperking: 'Alle ballen zijn 7 cm; wil je kleinere ballen voor bovenin, combineer met een glazen set.' },
    ],
    tabelKop: 'Welke kerstballen passen bij jouw situatie?',
    tabel: [
      { situatie: 'Kleine kinderen of huisdieren bij de boom', advies: 'Onbreekbaar: 60 ballen van 7 cm.', pid: 'oc_4174003399868419' },
      { situatie: 'Klassieke boom met glans', advies: 'Glazen set van 26 in goud.', pid: 'oc_4174003396820994' },
      { situatie: 'Rustige, lichte boom', advies: 'Glazen set van 26 in wit.', pid: 'oc_4174003397361666' },
      { situatie: 'Warm en modern, mix van mat en glitter', advies: 'Glazen set van 26 in champagne.', pid: 'oc_4174003395198977' },
      { situatie: 'Traditionele kerstkleuren', advies: 'Glazen set van 26 in rood, of onbreekbaar in donkerrood.', pid: 'oc_4174003395592193' },
      { situatie: 'Grote of volle boom', advies: 'Combineer: onbreekbaar onderin, glas bovenin, zodat je ook kleinere ballen hebt.', pid: 'oc_4174003397951489' },
    ],
    check: {
      vragen: [
        { k: 'kind', vraag: 'Kunnen kleine kinderen of huisdieren bij de boom?', opties: [['ja', 'Ja'], ['nee', 'Nee']] },
        { k: 'kleur', vraag: 'Welke kleur zoek je?', opties: [['goud', 'Goud'], ['wit', 'Wit'], ['rood', 'Rood'], ['anders', 'Champagne of zwart']] },
      ],
      regels: [
        { id: 'kind-rood', als: { kind: ['ja'], kleur: ['rood'] }, kop: 'Onbreekbaar in donkerrood', tekst: '60 ballen van 7 cm die tegen een stootje kunnen. Hang glas alleen bovenin, buiten bereik.', pid: 'oc_4174003397951489' },
        { id: 'kind', als: { kind: ['ja'] }, kop: 'Onbreekbaar in goud', tekst: '60 ballen van 7 cm van gerecycled polystyreen. Wil je toch glas, hang het dan alleen in de bovenste takken.', pid: 'oc_4174003399868419' },
        { id: 'goud', als: { kleur: ['goud'] }, kop: 'Glazen set van 26 in goud', tekst: 'Klassiek met warme lichtjes. Glas breekt, dus hang de kleinste ballen bovenin.', pid: 'oc_4174003396820994' },
        { id: 'wit', als: { kleur: ['wit'] }, kop: 'Glazen set van 26 in wit', tekst: 'Glanzend en met glitter, in 7, 6 en 5 cm.', pid: 'oc_4174003397361666' },
        { id: 'rood', als: { kleur: ['rood'] }, kop: 'Glazen set van 26 in rood', tekst: 'Voor een traditionele boom.', pid: 'oc_4174003395592193' },
        { id: 'anders', als: { kleur: ['anders'] }, kop: 'Glazen set van 26 in champagne', tekst: 'Mat, glanzend en glitter door elkaar. Liever strak, kies zwart.', pid: 'oc_4174003395198977' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij kerstballen?', alineas: [
        'Glas of onbreekbaar. Glas geeft de meeste glans, maar breekt als hij valt. Onbreekbare ballen van polystyreen kunnen tegen een stootje en zijn lichter, maar zijn geen glas.',
        'Maten. Een boom ziet er voller uit met verschillende maten: grotere ballen binnenin en onderaan, kleinere bovenin en aan de punten. De glazen sets hebben 5, 6 en 7 cm; de onbreekbare sets alleen 7 cm.',
        'Aantal. Hoeveel ballen je nodig hebt, hangt af van de hoogte en hoe vol je de boom wilt. Met 26 glazen ballen heb je een basis; 60 onbreekbare ballen vullen veel meer takken.',
        'Kleur. Kies één of twee kleuren die passen bij de lichtjes: warm wit licht bij goud en champagne, koud wit licht bij wit en zilver.',
        'Op tijd. Mica Decorations verstuurt in ongeveer 2 werkdagen. Bij elke set hierboven staat de verwachte dag als je vandaag bestelt.',
      ] },
    ],
    zoKozenWe: 'We legden alle kerstballen uit onze winkel naast elkaar: glazen sets en onbreekbare sets van Mica Decorations en losse ornamenten van Housevitamin. Losse ornamenten lieten we weg: wie een boom aankleedt, zoekt een set. We kozen op wat de maker opgeeft: aantal, maat, materiaal en afwerking. We hebben de ballen niet zelf vastgehad. Bij champagne en wit lazen we de maten na; bij de andere kleuren staat erbij dat we dat niet apart deden.',
    faq: [
      { v: 'Hoeveel kerstballen heb je nodig voor een kerstboom?', a: 'Dat hangt af van de hoogte en hoe vol je hem wilt. Een glazen set van 26 is een basis; een onbreekbare set van 60 vult veel meer takken. Voor een volle boom combineer je vaak twee sets.' },
      { v: 'Zijn onbreekbare kerstballen veilig voor kinderen en huisdieren?', a: 'De maker noemt ze onbreekbaar en bestand tegen stoten en vallen, gemaakt van gerecycled polystyreen. Ze breken dus niet in scherven zoals glas. Laat kleine kinderen er toch niet mee spelen.' },
      { v: 'Welke maten zitten in de glazen set?', a: 'Bij de champagne set zijn het 12 ballen van 7 cm, 6 van 6 cm en 8 van 5 cm, samen 26. De witte set noemt dezelfde drie maten.' },
      { v: 'Hoe zwaar is een glazen kerstbal?', a: 'Bij de champagne set noemt de maker ongeveer 14 gram per bal.' },
      { v: 'Wanneer heb ik ze in huis?', a: 'Mica Decorations verstuurt in ongeveer 2 werkdagen. Voor kerst 2026 bestel je uiterlijk vrijdag 18 december. Bij elke set hierboven staat de verwachte dag.' },
      { v: 'Kan ik ze terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'alpaca-sokken': {
    slug: 'alpaca-sokken',
    titel: 'Alpaca sokken: dik, dun of voor kinderen? Zo kies je',
    beschrijving: 'Zeven sets alpaca sokken van green-goose: extra dik voor thuis, dun voor in de schoen, voor dames, heren en kinderen. Met materiaal, levertijd en prijs.',
    kicker: 'Keuzehulp · sokken',
    h1: 'Alpaca sokken: welke kies je?',
    kort: 'Wil je warme voeten op de bank of buiten, kies extra dikke sokken: de rendiersokken voor dames of heren, of de heren 4-pack. Moeten ze in nette schoenen of sneakers passen, kies een dunne: de heren 4 paar met dunne pasvorm, of de zakelijke sokken. Voor kinderen is er een set van 5 dunne paar. Alle sets komen van green-goose. Let op: in de zakelijke sokken zit maar 35% alpaca, en geen van de makers noemt een wasvoorschrift of de maten in de tekst. Kijk de maat na op de productpagina voor je bestelt.',
    keuze: [
      { pid: 'oc_4173959369080833', label: 'Meest gekozen, dames', naam: 'Dames alpaca sokken rendier, 2 paar', waarom: 'Volgens de maker 100% alpaca wol, zonder synthetische stoffen. Extra dik en rekbaar, met een rendierdesign. Voor buiten en thuis.', beperking: 'De maker noemt geen maten en geen wasvoorschrift. Het rendier past vooral bij de winter en de feestdagen.' },
      { pid: 'oc_4173959383220225', label: 'Heren, feestelijk', naam: 'Heren alpaca sokken rendier, 2 paar', waarom: 'Extra dikke sokken met een geborduurd rendier. Volgens de maker zonder synthetische vezels. Voor buiten en thuis.', beperking: 'De tekst spreekt zichzelf tegen: eerst 95% wol, verderop 100% alpaca. Geen maten en geen wasvoorschrift genoemd.' },
      { pid: 'oc_4173959388692481', label: 'Heren, meeste warmte per pak', naam: 'Heren alpaca sokken wintercomfort, 4 paar', waarom: '95% alpaca en 5% elastaan, extra dik voor koude dagen. Vier paar in één pak.', beperking: 'De kleur kies je niet: de maker schrijft dat je 2 paar in willekeurige kleur krijgt. Dat is verwarrend bij een pak van 4; vraag het na als de kleur ertoe doet.' },
      { pid: 'oc_4173959378452481', label: 'Heren, dun in de schoen', naam: 'Heren alpaca sokken ademend, 4 paar', waarom: 'Dunne pasvorm, voor sneakers, laarzen of nette schoenen. De maker noemt ze licht, zacht en ademend.', beperking: 'De maker noemt geen percentage alpaca. Deze set gaat met DHL en heeft een iets langere levertijd dan de rest.' },
      { pid: 'oc_4173959388299265', label: 'Middenweg in dikte', naam: 'Alpaca sokken medium dikte', waarom: '95% alpaca en 5% elastaan. Voller dan de dunne sokken, minder dik dan de rendiersokken. Voor thuis, werk of een wandeling.', beperking: 'De titel noemt geen aantal; het productadres spreekt van 2 paar. Niet gezegd of ze voor dames of heren zijn.' },
      { pid: 'oc_4173959388086273', label: 'Nette schoenen', naam: 'Alpaca zakelijke sokken, 2 paar', waarom: 'Dun en slank, voor nette en leren schoenen op kantoor. De maker noemt ze vochtregulerend.', beperking: 'Maar 35% alpaca; de rest is acryl, polyester, elastaan en nylon. Zoek je puur natuur, kies dan een andere.' },
      { pid: 'oc_4173959376683009', label: 'Kinderen', naam: 'Kinder alpaca sokken, 5 paar', waarom: 'Vijf dunne paar die in kinderschoenen en laarzen passen, voor school en buiten spelen. De maker schrijft dat ze niet kriebelen.', beperking: 'Geen leeftijd, maat of percentage alpaca in de tekst. Kijk op de productpagina welke maat je krijgt.' },
    ],
    tabelKop: 'Welke alpaca sokken passen bij jouw situatie?',
    tabel: [
      { situatie: 'Warme voeten op de bank, voor een vrouw', advies: 'De extra dikke rendiersokken voor dames.', pid: 'oc_4173959369080833' },
      { situatie: 'Warme voeten buiten of thuis, voor een man', advies: 'De heren 4-pack wintercomfort, extra dik.', pid: 'oc_4173959388692481' },
      { situatie: 'Iets feestelijks voor de feestdagen, voor een man', advies: 'De heren rendiersokken met geborduurd rendier.', pid: 'oc_4173959383220225' },
      { situatie: 'Moeten in sneakers of laarzen passen', advies: 'De heren 4 paar met dunne pasvorm.', pid: 'oc_4173959378452481' },
      { situatie: 'Draagt nette schoenen op het werk', advies: 'De zakelijke sokken; weet dat er 35% alpaca in zit.', pid: 'oc_4173959388086273' },
      { situatie: 'Wil niet te dik en niet te dun', advies: 'De medium dikte, 95% alpaca.', pid: 'oc_4173959388299265' },
      { situatie: 'Voor een kind, naar school', advies: '5 dunne paar voor in kinderschoenen.', pid: 'oc_4173959376683009' },
      { situatie: 'Kan niet tegen wol', advies: 'Niet doen: alle sokken hier bevatten alpaca wol. Kijk naar de bamboesokken in de shop.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'wol', vraag: 'Kan de drager tegen wol?', opties: [['ja', 'Ja'], ['nee', 'Nee, wol geeft klachten']] },
        { k: 'wie', vraag: 'Voor wie zijn ze?', opties: [['dames', 'Een vrouw'], ['heren', 'Een man'], ['kind', 'Een kind']] },
        { k: 'waar', vraag: 'Waar draagt hij of zij ze?', opties: [['thuis', 'Thuis of buiten, warm is belangrijker dan dun'], ['schoen', 'In sneakers of nette schoenen']] },
      ],
      regels: [
        { id: 'wol-nee', als: { wol: ['nee'] }, kop: 'Liever niet', tekst: 'Alle sokken in deze gids bevatten alpaca wol. Geeft wol klachten, kies dan iets anders, bijvoorbeeld bamboesokken.' },
        { id: 'kind', als: { wie: ['kind'] }, kop: 'Kinder alpaca sokken, 5 paar', tekst: 'Dun genoeg voor kinderschoenen en laarzen. De maker noemt geen leeftijd of maat in de tekst; kijk die na op de productpagina.', pid: 'oc_4173959376683009' },
        { id: 'heren-schoen', als: { wie: ['heren'], waar: ['schoen'] }, kop: 'Heren alpaca sokken ademend, 4 paar', tekst: 'Dunne pasvorm voor sneakers, laarzen en nette schoenen. Voor kantoor kan ook de zakelijke sok, maar daarin zit maar 35% alpaca.', pid: 'oc_4173959378452481' },
        { id: 'heren', als: { wie: ['heren'] }, kop: 'Heren alpaca sokken wintercomfort, 4 paar', tekst: 'Extra dik, 95% alpaca. Liever iets feestelijks? Neem de rendiersokken.', pid: 'oc_4173959388692481' },
        { id: 'dames-schoen', als: { wie: ['dames'], waar: ['schoen'] }, kop: 'Alpaca sokken medium dikte', tekst: 'De rendiersokken voor dames zijn extra dik en passen niet in elke schoen. De medium dikte is minder vol; de maker zegt niet of hij voor dames of heren is, dus kijk de maat na.', pid: 'oc_4173959388299265' },
        { id: 'dames', als: { wie: ['dames'] }, kop: 'Dames alpaca sokken rendier, 2 paar', tekst: 'Extra dik en volgens de maker 100% alpaca. De meest gekozen sokken in onze winkel.', pid: 'oc_4173959369080833' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij alpaca sokken?', alineas: [
        'Dikte. Extra dikke sokken zijn voor thuis, buiten en laarzen met ruimte. In een sneaker of nette schoen zit een dunne sok prettiger. De makers noemen per sok extra dik, medium of dun.',
        'Hoeveel alpaca. Bij de rendiersokken voor dames noemt de maker 100% alpaca, bij de 4-pack wintercomfort en de medium dikte 95% met 5% elastaan. De zakelijke sokken hebben 35% alpaca met acryl, polyester, elastaan en nylon. Bij de kindersokken en de dunne heren 4 paar staat geen percentage.',
        'Aantal paar. Twee paar bij de rendiersokken en de zakelijke sokken, vier bij de heren packs, vijf bij de kindersokken.',
        'Maat. Geen van de makers noemt de maten in de tekst. Kijk op de productpagina welke maat je krijgt, zeker als het een cadeau is.',
        'Wassen. De makers geven geen wasvoorschrift. Kijk op het label als de sokken binnen zijn.',
      ] },
    ],
    zoKozenWe: 'We legden alle sokken uit onze winkel naast elkaar en hielden de alpaca sokken over: allemaal van green-goose. De dames rendiersokken staan bij de bezoekers van onze advertenties het vaakst in de winkelwagen. We kozen op wat de maker opgeeft: materiaal, dikte, aantal paar en waar je ze draagt. We hebben de sokken niet zelf gedragen. Daarom staat bij elke set wat de maker niet vermeldt, zoals de maat, en waar de tekst zichzelf tegenspreekt. Bamboe- en katoenen sokken lieten we weg: die zijn geen alpaca.',
    faq: [
      { v: 'Zijn alpaca sokken warmer dan gewone sokken?', a: 'De makers noemen de rendiersokken en de 4-pack wintercomfort extra dik voor koude dagen. Een meting van de warmte geven ze niet, dus vergelijken met andere sokken kunnen we niet.' },
      { v: 'Kriebelen alpaca sokken?', a: 'Bij de kindersokken schrijft de maker dat ze niet kriebelen. Bij de andere sokken zegt hij daar niets over. Wie gevoelig is voor wol, test eerst één paar.' },
      { v: 'Welke alpaca sokken passen in nette schoenen?', a: 'De dunne sokken: de heren 4 paar met dunne pasvorm en de zakelijke sokken. In de zakelijke sokken zit 35% alpaca, de rest is kunstvezel.' },
      { v: 'Zijn deze sokken 100% alpaca?', a: 'Alleen bij de rendiersokken voor dames noemt de maker 100% alpaca zonder tegenspraak. Bij de heren rendiersokken staat zowel 95% als 100%. De 4-pack wintercomfort en de medium dikte zijn 95% alpaca met 5% elastaan, de zakelijke sokken 35%.' },
      { v: 'Hoe was je alpaca sokken?', a: 'De makers geven geen wasvoorschrift in de productbeschrijving. Kijk op het label van de sokken.' },
      { v: 'Wanneer heb ik ze in huis?', a: 'Het merk verstuurt zelf met track en trace; de meeste sets zijn in ongeveer 3 werkdagen bij je, de heren 4 paar ademend iets later. Bij elke set hierboven staat de verwachte dag. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik ze terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'vegan-handzeep': {
    slug: 'vegan-handzeep',
    titel: 'Vegan handzeep: welke geur kies je? Zes uit één reeks',
    beschrijving: 'Zes vegan handzepen van Housevitamin, 530 ml, met pomp: amber, hout en salie, citroen, groene thee, pioenroos en komkommer. Wat de maker belooft.',
    kicker: 'Keuzehulp · verzorging',
    h1: 'Vegan handzeep: welke geur past bij jou?',
    kort: 'Alle zes zepen in deze gids komen uit dezelfde reeks van Housevitamin: vegan, 530 ml, in een bruine plastic fles van 7 bij 7 bij 21 cm met zwarte pomp en speelse print. Het enige verschil is de geur. Wil je iets warms voor de badkamer, kies amber of hout en salie. Wil je iets fris voor bij het aanrecht, kies citroen bergamot basilicum, komkommer of groene thee. Houd je van bloemig, kies pioenroos. Let op: de maker geeft geen lijst met ingrediënten. Heeft iemand een gevoelige huid, eczeem of een allergie voor geurstoffen, dan raden we deze zepen af tot je de ingrediënten op de fles hebt gezien.',
    keuze: [
      { pid: 'oc_4174002183962625', label: 'Meest gekozen, warm', naam: 'Vegan handzeep amber, 530 ml', waarom: 'Een warme ambergeur. De maker schrijft dat de zeep zonder dierlijke producten is gemaakt en niet op dieren is getest, en noemt hem geschikt voor dagelijks gebruik.', beperking: 'Geen ingrediëntenlijst in de tekst. Hoe sterk de geur is, zegt de maker niet.' },
      { pid: 'oc_4174002184486913', label: 'Warm en kruidig', naam: 'Vegan handzeep hout en salie, 530 ml', waarom: 'Een frisse houtgeur met salie, die volgens de maker op je handen blijft hangen. Ook geschikt als je iets zoekt dat niet bloemig of zoet ruikt.', beperking: 'Geen ingrediëntenlijst. De fles is van plastic, net als bij de andere zepen.' },
      { pid: 'oc_4174002183503874', label: 'Fris voor de keuken', naam: 'Vegan handzeep citroen, bergamot en basilicum, 530 ml', waarom: 'Een mix van citroen, bergamot en basilicum. Fris, en past bij het aanrecht waar je vaak handen wast.', beperking: 'Geen ingrediëntenlijst. Of de citroengeur uit olie of uit parfum komt, zegt de maker niet.' },
      { pid: 'oc_4174002188566529', label: 'Licht en fris', naam: 'Vegan handzeep komkommer, 530 ml', waarom: 'Een frisse komkommergeur. Voor wie liever iets lichts ruikt dan iets zoets.', beperking: 'Geen ingrediëntenlijst en geen woord over hoe sterk de geur is.' },
      { pid: 'oc_4174002184257537', label: 'Rustig groen', naam: 'Vegan handzeep groene thee, 530 ml', waarom: 'Een groene theegeur. De maker noemt fles en pomp allebei van plastic en zet er bijpassende kamersprays naast.', beperking: 'Geen ingrediëntenlijst. De kamersprays die de maker noemt, staan niet in deze gids.' },
      { pid: 'oc_4174002188189697', label: 'Bloemig', naam: 'Vegan handzeep pioenroos, 530 ml', waarom: 'Een bloemige pioenroosgeur. Volgens de maker te combineren met handcrème, kamerspray en geurverspreider uit dezelfde reeks.', beperking: 'Geen ingrediëntenlijst. Bloemige geuren zijn een kwestie van smaak; weet je die niet, kies dan een frisse.' },
    ],
    tabelKop: 'Welke handzeep past bij jouw situatie?',
    tabel: [
      { situatie: 'Voor in de badkamer, warm en knus', advies: 'Amber, de meest gekozen zeep uit deze reeks.', pid: 'oc_4174002183962625' },
      { situatie: 'Voor iemand die niet van zoet of bloemig houdt', advies: 'Hout en salie.', pid: 'oc_4174002184486913' },
      { situatie: 'Bij het aanrecht in de keuken', advies: 'Citroen, bergamot en basilicum.', pid: 'oc_4174002183503874' },
      { situatie: 'Zo licht mogelijk van geur', advies: 'Komkommer of groene thee; de maker noemt bij geen van beide hoe sterk de geur is.', pid: 'oc_4174002188566529' },
      { situatie: 'Houdt van bloemen', advies: 'Pioenroos.', pid: 'oc_4174002188189697' },
      { situatie: 'Klein presentje als je ergens gaat eten', advies: 'Neem een frisse geur, die past bij de meeste mensen. De maker noemt de verpakking vrolijk, een cadeauverpakking zit er niet bij.', pid: 'oc_4174002183503874' },
      { situatie: 'Gevoelige huid, eczeem of allergisch voor geurstoffen', advies: 'Niet doen zonder de ingrediënten te kennen: de maker geeft geen lijst.', pid: '' },
      { situatie: 'Zoekt een zeep zonder plastic', advies: 'Niet deze: fles en pomp zijn van plastic.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'huid', vraag: 'Heeft de gebruiker een gevoelige huid, eczeem of een allergie voor geurstoffen?', opties: [['nee', 'Nee'], ['ja', 'Ja']] },
        { k: 'plastic', vraag: 'Moet het zonder plastic?', opties: [['nee', 'Maakt niet uit'], ['ja', 'Ja, liefst geen plastic']] },
        { k: 'geur', vraag: 'Welke geur past?', opties: [['warm', 'Warm of houtig'], ['fris', 'Fris'], ['bloem', 'Bloemig']] },
      ],
      regels: [
        { id: 'huid-ja', als: { huid: ['ja'] }, kop: 'Liever niet zonder ingrediënten', tekst: 'De maker geeft geen ingrediëntenlijst en alle zepen hier zijn geparfumeerd. Bij een gevoelige huid of allergie raden we ze af tot je de lijst op de fles hebt gezien. Vraag het ons gerust via de chat.' },
        { id: 'plastic-ja', als: { plastic: ['ja'] }, kop: 'Dan niet deze', tekst: 'Fles en pomp zijn van plastic. In de shop staat ook een biologische zeep van green-goose; die is niet bedoeld als pompzeep voor bij de wastafel.' },
        { id: 'warm', als: { geur: ['warm'] }, kop: 'Vegan handzeep amber', tekst: 'De meest gekozen zeep uit deze reeks. Liever iets kruidigers? Neem hout en salie.', pid: 'oc_4174002183962625' },
        { id: 'fris', als: { geur: ['fris'] }, kop: 'Vegan handzeep citroen, bergamot en basilicum', tekst: 'Fris, en past goed bij het aanrecht. Nog lichter? Kijk naar komkommer of groene thee.', pid: 'oc_4174002183503874' },
        { id: 'bloem', als: { geur: ['bloem'] }, kop: 'Vegan handzeep pioenroos', tekst: 'De enige bloemige geur in deze reeks.', pid: 'oc_4174002188189697' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij vegan handzeep?', alineas: [
        'Vegan zegt iets over dierlijke ingrediënten, niet over je huid. Vegan betekent dat er geen dierlijke stoffen in zitten. Of een zeep mild is voor jouw huid, hangt af van de ingrediënten en de geurstoffen. Die lijst geeft de maker hier niet.',
        'Dierproefvrij. De maker noemt alle zes de zepen dierproefvrij. Een keurmerk noemt hij niet.',
        'Inhoud en fles. Alle zes hebben 530 ml in een fles van 7 bij 7 bij 21 cm met pomp. Fles en pomp zijn van plastic. Of je de fles kunt bijvullen of dat er navulling is, zegt de maker niet.',
        'Geur. Dit is het enige echte verschil. Warm: amber, hout en salie. Fris: citroen bergamot basilicum, komkommer, groene thee. Bloemig: pioenroos. Hoe sterk elke geur is, staat er niet bij.',
        'Samen bestellen. Alle zes komen van hetzelfde merk en worden samen verstuurd. Kadoly geeft bundelkorting als je meer producten in één keer bestelt.',
      ] },
    ],
    zoKozenWe: 'We legden alle zeep in onze winkel naast elkaar en hielden de vloeibare handzepen met pomp over: zes geuren van Housevitamin. De amberzeep staat bij de bezoekers van onze advertenties het vaakst in de winkelwagen, daarna hout en salie. Omdat de zepen alleen in geur verschillen, kozen we op geur en op waar je hem neerzet. We hebben de zepen niet zelf gebruikt of geroken. Daarom staat bij elke zeep wat de maker niet vermeldt, zoals de ingrediënten. Stukken zeep, zeepzakjes en zeephouders lieten we weg: dat is geen pompzeep.',
    faq: [
      { v: 'Wat is het verschil tussen deze zes handzepen?', a: 'Alleen de geur. Inhoud, fles, pomp en formule zijn volgens de maker hetzelfde: vegan, 530 ml, bruine plastic fles met zwarte pomp.' },
      { v: 'Is vegan handzeep beter voor je huid?', a: 'Niet vanzelf. Vegan betekent zonder dierlijke ingrediënten. De maker noemt de formule mild en hydraterend, maar geeft geen ingrediëntenlijst, dus wij kunnen dat niet nakijken.' },
      { v: 'Is deze handzeep geschikt bij eczeem of een gevoelige huid?', a: 'Dat weten we niet: de maker geeft geen ingrediënten en alle zepen zijn geparfumeerd. Bij eczeem of een allergie raden we ze af tot je de lijst op de fles hebt gezien.' },
      { v: 'Is de handzeep dierproefvrij?', a: 'De maker noemt alle zes dierproefvrij. Bij de amberzeep schrijft hij er uitdrukkelijk bij dat hij niet op dieren is getest. Een keurmerk noemt hij niet.' },
      { v: 'Is een handzeep een leuk klein cadeau?', a: 'De maker noemt de verpakking vrolijk en geschikt als presentje. Een cadeauverpakking zit er niet bij. Weet je de smaak niet, kies dan een frisse geur.' },
      { v: 'Wanneer heb ik hem in huis?', a: 'Het merk verstuurt zelf met track en trace; meestal ben je in ongeveer 3 werkdagen klaar. Bij elke zeep hierboven staat de verwachte dag. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik hem terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'scheerset-cadeau': {
    slug: 'scheerset-cadeau',
    titel: 'Scheerset cadeau: klassiek scheermes, olie of kwast?',
    beschrijving: 'Zeven duurzame scheerspullen van green-goose: klassieke scheermessen met 10 mesjes, cadeausets met scheerolie, losse olie en een kwast. Met wat erin zit.',
    kicker: 'Keuzehulp · verzorging',
    h1: 'Scheerset als cadeau: welke kies je?',
    kort: 'Zoek je een complete scheerset om cadeau te geven, kies de cadeauset met bamboe scheermes, 10 mesjes, 30 ml scheerolie en een bamboe doekje: die is er in een gewone versie en een versie voor vrouwen. Wil je alleen het scheermes, kies een klassiek scheermes met 10 mesjes in zwart of roségoud. Scheert de ontvanger al met een klassiek scheermes, geef dan de scheerolie of de houten scheerkwast. Alles komt van green-goose. Let op: dit zijn klassieke scheermessen met losse mesjes, geen scheerapparaat met cartridges. Scheert iemand elektrisch en wil hij dat zo houden, dan raden we een scheermes af.',
    keuze: [
      { pid: 'oc_4173959359135745', label: 'Compleet cadeau', naam: 'Scheerset met bamboe scheermes, 10 mesjes, scheerolie en doekje', waarom: 'In de doos zitten volgens de maker een bamboe veiligheidsscheermes, 10 roestvrijstalen mesjes, 30 ml biologische scheerolie en een bamboe doek van 26 bij 26 cm. Alles in één, dus geschikt als compleet cadeau.', beperking: 'De tekst noemt het scheermes bamboe en spreekt ook van een metalen handvat. Vervangende mesjes zitten er niet bij.' },
      { pid: 'oc_4173959384449025', label: 'Compleet, voor vrouwen', naam: 'Scheer cadeauset voor vrouwen met bamboe scheermes', waarom: 'Een bamboe scheermes met 10 mesjes, 30 ml biologische scheerolie en een bamboe doek van 26 bij 26 cm. De mesjes wissel je volgens de maker met een driedelige schroefsluiting.', beperking: 'De omschrijving noemt ook een aluin stick, maar in de lijst van wat in de doos zit staat die niet. Ga er niet van uit dat hij erbij zit.' },
      { pid: 'oc_4173959355039745', label: 'Alleen het scheermes', naam: 'Klassiek scheermes zwart met 10 mesjes', waarom: 'Een roestvrijstalen klassiek scheermes met 10 mesjes. Volgens de maker gaat elk mesje 7 tot 11 scheerbeurten mee en is de set plasticvrij.', beperking: 'Geen olie, kwast of doekje erbij. De tekst zegt dat de mesjes in andere klassieke scheermessen passen, maar zet vervangende mesjes van andere merken onder niet inbegrepen.' },
      { pid: 'oc_4173959352008705', label: 'Roségoud', naam: 'Klassiek scheermes roségoud met 10 mesjes', waarom: 'Hetzelfde soort klassieke scheermes als de zwarte, maar in roségoud, met 10 roestvrijstalen mesjes. De maker noemt product en verpakking plasticvrij.', beperking: 'Alleen het scheermes en de mesjes. Geen scheerolie erbij.' },
      { pid: 'oc_4173959378681857', label: 'Vlindersluiting', naam: 'Klassiek scheermes zwart met vlindersluiting en 10 mesjes', waarom: 'Een zwart scheermes met vlindersluiting: je draait aan de greep en de kop gaat open voor een nieuw mesje. Volgens de maker passen ook mesjes van andere merken.', beperking: 'Zonder doos: je krijgt alleen het scheermes en de mesjes. Als cadeau moet je hem dus zelf inpakken.' },
      { pid: 'oc_4173959354744833', label: 'Meest gekozen', naam: 'Natuurlijke scheerolie, 30 ml', waarom: 'Een glazen flesje met pipet; je wrijft 3 tot 5 druppels uit voor het scheren. Volgens de maker goed voor ongeveer 180 scheerbeurten. De ingrediënten staan erbij: onder meer water, arganolie, vitamine E en jojobaolie.', beperking: 'Een flesje olie alleen is een klein cadeau. De maker noemt de olie natuurlijk, maar water staat bovenaan de ingrediënten.' },
      { pid: 'oc_4173959362543617', label: 'Voor bij scheerzeep', naam: 'Houten scheerkwast classic', waarom: 'Een handgreep van geolied beukenhout met haren van synthetisch nylon, ongeveer 6 cm lang. Verdeelt scheerschuim of scheercrème over de huid.', beperking: 'Alleen nuttig met scheerschuim of scheercrème; met de scheerolie heb je hem niet nodig. Geen schuim of zeep erbij.' },
    ],
    tabelKop: 'Welke scheerset past bij jouw situatie?',
    tabel: [
      { situatie: 'Een compleet cadeau voor een man', advies: 'De scheerset met bamboe scheermes, mesjes, scheerolie en doekje.', pid: 'oc_4173959359135745' },
      { situatie: 'Een compleet cadeau voor een vrouw', advies: 'De scheer cadeauset voor vrouwen; reken niet op een aluin stick.', pid: 'oc_4173959384449025' },
      { situatie: 'Wil van wegwerpmesjes af, alleen het scheermes', advies: 'Het klassieke scheermes zwart met 10 mesjes.', pid: 'oc_4173959355039745' },
      { situatie: 'Houdt van een gouden kleur', advies: 'Het klassieke scheermes in roségoud.', pid: 'oc_4173959352008705' },
      { situatie: 'Voor jezelf, de doos maakt niet uit', advies: 'Het scheermes met vlindersluiting, zonder doos.', pid: 'oc_4173959378681857' },
      { situatie: 'Scheert al met een klassiek scheermes', advies: 'De scheerolie, of de kwast als hij scheerschuim gebruikt.', pid: 'oc_4173959354744833' },
      { situatie: 'Klein presentje of schoencadeautje', advies: 'De scheerolie of de houten scheerkwast.', pid: 'oc_4173959362543617' },
      { situatie: 'Scheert elektrisch en wil dat zo houden', advies: 'Niet doen: dit zijn scheermessen met losse mesjes, niets voor een scheerapparaat.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'nu', vraag: 'Hoe scheert de ontvanger nu?', opties: [['elek', 'Elektrisch, en dat wil hij of zij zo houden'], ['weg', 'Met wegwerpmesjes of cartridges'], ['klas', 'Al met een klassiek scheermes']] },
        { k: 'wie', vraag: 'Voor wie is het?', opties: [['man', 'Een man'], ['vrouw', 'Een vrouw']] },
        { k: 'wat', vraag: 'Wat zoek je?', opties: [['alles', 'Een compleet cadeau in een doos'], ['mes', 'Alleen een scheermes']] },
      ],
      regels: [
        { id: 'elek', als: { nu: ['elek'] }, kop: 'Liever niet', tekst: 'Alle scheermessen hier werken met losse mesjes. Wie elektrisch scheert en dat wil houden, heeft er weinig aan. Kies dan een ander cadeau.' },
        { id: 'klas', als: { nu: ['klas'] }, kop: 'Natuurlijke scheerolie, 30 ml', tekst: 'Heeft iemand al een klassiek scheermes, dan is een tweede vaak niet nodig. De olie gaat volgens de maker ongeveer 180 scheerbeurten mee. Gebruikt hij scheerschuim, kijk dan naar de houten scheerkwast.', pid: 'oc_4173959354744833' },
        { id: 'vrouw-alles', als: { wie: ['vrouw'], wat: ['alles'] }, kop: 'Scheer cadeauset voor vrouwen', tekst: 'Scheermes, 10 mesjes, scheerolie en bamboe doek in één doos. Reken niet op de aluin stick die de omschrijving ook noemt.', pid: 'oc_4173959384449025' },
        { id: 'vrouw-mes', als: { wie: ['vrouw'], wat: ['mes'] }, kop: 'Klassiek scheermes roségoud', tekst: 'Een klassiek scheermes met 10 mesjes, zonder olie.', pid: 'oc_4173959352008705' },
        { id: 'man-alles', als: { wie: ['man'], wat: ['alles'] }, kop: 'Scheerset met bamboe scheermes, olie en doekje', tekst: 'Scheermes, 10 mesjes, 30 ml scheerolie en een bamboe doek in één doos.', pid: 'oc_4173959359135745' },
        { id: 'man-mes', als: { wie: ['man'], wat: ['mes'] }, kop: 'Klassiek scheermes zwart met 10 mesjes', tekst: 'Een roestvrijstalen klassiek scheermes. Is het voor jezelf, dan kan ook de versie met vlindersluiting; die komt zonder doos.', pid: 'oc_4173959355039745' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een scheerset als cadeau?', alineas: [
        'Klassiek scheermes of cartridges. Een klassiek scheermes, ook wel safety razor, werkt met een los mesje dat je zelf in de kop legt. De maker schrijft dat je daarmee dichter op de huid scheert dan met een wegwerpmesje en minder kans hebt op irritatie en ingegroeide haren. Dat is zijn belofte; een meting geeft hij niet.',
        'Wat zit erin. De twee cadeausets hebben een scheermes, 10 mesjes, 30 ml scheerolie en een bamboe doek. De losse scheermessen hebben alleen het mes en 10 mesjes. De scheerolie en de kwast zijn losse aanvullingen.',
        'Mesjes. Elk mesje gaat volgens de maker 7 tot 11 scheerbeurten mee. Met 10 mesjes kom je dus een tijd vooruit; daarna koop je nieuwe. Bij het scheermes met vlindersluiting schrijft de maker dat mesjes van andere merken passen.',
        'Losse mesjes zijn scherp. Bewaar ze buiten bereik van kinderen en gooi oude mesjes veilig weg.',
        'Olie of schuim. De scheerolie smeer je met de hand uit; een kwast heb je daarbij niet nodig. De kwast is voor wie scheerschuim of scheercrème gebruikt.',
        'Inpakken. De cadeausets komen in een doos. Het scheermes met vlindersluiting komt zonder doos.',
      ] },
    ],
    zoKozenWe: 'We legden alle scheerspullen in onze winkel naast elkaar: allemaal van green-goose. De scheerolie staat bij de bezoekers van onze advertenties het vaakst in de winkelwagen, daarna de scheerkwast. We kozen op wat de maker opgeeft: wat er in de doos zit, het materiaal en hoe je de mesjes wisselt. We hebben de scheermessen niet zelf gebruikt. Daarom staat bij elk product wat de maker niet vermeldt of waar de tekst zichzelf tegenspreekt. Het bamboe scheermes met 10 mesjes zonder olie lieten we weg: dat lijkt sterk op het zwarte scheermes.',
    faq: [
      { v: 'Wat zit er in een scheerset van green-goose?', a: 'De cadeausets: een bamboe scheermes, 10 roestvrijstalen mesjes, 30 ml biologische scheerolie en een bamboe doek van 26 bij 26 cm. De losse scheermessen: het mes en 10 mesjes.' },
      { v: 'Hoe lang gaan de scheermesjes mee?', a: 'Volgens de maker 7 tot 11 scheerbeurten per mesje. Bij elke set zitten er 10.' },
      { v: 'Is een klassiek scheermes geschikt voor vrouwen?', a: 'Ja, de maker heeft een cadeauset voor vrouwen en een scheermes in roségoud. Werking en mesjes zijn hetzelfde als bij de andere scheermessen.' },
      { v: 'Heb ik een scheerkwast nodig bij scheerolie?', a: 'Nee. De scheerolie wrijf je met de hand uit: 3 tot 5 druppels. De kwast is voor scheerschuim of scheercrème.' },
      { v: 'Is een scheerset een goed Sinterklaas- of kerstcadeau?', a: 'Voor iemand die met de hand scheert wel; de cadeausets komen in een doos. Voor iemand die elektrisch scheert en dat wil houden, raden we het af. Voor een schoencadeautje past de scheerolie of de kwast.' },
      { v: 'Wanneer heb ik hem in huis?', a: 'Het merk verstuurt zelf met track en trace; meestal is het in ongeveer 3 werkdagen bij je. Bij elk product hierboven staat de verwachte dag. Voor Sinterklaas 2026 bestel je uiterlijk vrijdag 27 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik hem terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'flatlay-achtergrond': {
    slug: 'flatlay-achtergrond',
    titel: 'Flatlay achtergrond: welk fotobord van 40x40 cm kies je?',
    beschrijving: 'Vijf flatlay borden van Label2X voor productfoto\'s: papier licht, beton, zand, marmer en marmer glitter. Allemaal 40x40 cm en mat, voor kleine producten.',
    kicker: 'Keuzehulp · productfotografie',
    h1: 'Flatlay achtergrond voor productfoto\'s: welk bord past?',
    kort: 'Alle vijf borden in deze gids komen van Label2X en zijn hetzelfde, op de look na: 40 bij 40 cm, licht van gewicht en super mat afgewerkt. De maker gebruikt ze zelf voor haar eigen productfoto\'s. Wil je een rustige, lichte achtergrond die bij bijna alles past, kies papier licht: die staat het vaakst in de winkelwagen. Zoek je iets stoers, kies beton licht. Warm en naturel: zand. Luxe: marmer, en voor feestelijke foto\'s marmer glitter. Let op: 40 bij 40 cm is klein. Voor sieraden, cosmetica, kaarten of een kopje is dat genoeg; wil je kleding of een hele outfit plat neerleggen, dan raden we deze borden af.',
    keuze: [
      { pid: 'oc_4174004648525825', label: 'Meest gekozen, past overal bij', naam: 'Flatlay bord papier licht, 40x40 cm', waarom: 'Een lichte papierlook als rustige achtergrond. Bij een lichte, egale achtergrond valt het product zelf het meest op. Mat afgewerkt, dus volgens de maker voor een luxe uitstraling zonder glans.', beperking: 'De maker noemt het materiaal niet, alleen hoogwaardige materialen. Ook de dikte staat er niet bij.' },
      { pid: 'oc_4174004649410562', label: 'Stoer en strak', naam: 'Flatlay bord beton licht, 40x40 cm', waarom: 'Een lichte betonlook. Past bij stoere of minimalistische producten, zoals mannenverzorging, keramiek of tech.', beperking: 'Of het bord van echt beton is of een betonprint heeft, zegt de maker niet. Ze noemt het wel lichtgewicht.' },
      { pid: 'oc_4174004649132035', label: 'Warm en naturel', naam: 'Flatlay bord zand, 40x40 cm', waarom: 'Een zandkleurige achtergrond. Past bij natuurlijke producten, zoals hout, bamboe, kaarsen of verzorging in aardetinten.', beperking: 'Geen woord over materiaal, dikte of of het bord tegen water kan.' },
      { pid: 'oc_4174004649820161', label: 'Luxe', naam: 'Flatlay bord marmer, 40x40 cm', waarom: 'Een marmerlook voor een luxe uitstraling. Past bij sieraden, parfum en cosmetica.', beperking: 'Of het echt marmer is, zegt de maker niet. Omdat ze het bord lichtgewicht noemt, ga er niet van uit dat het een stenen plaat is.' },
      { pid: 'oc_4174004648837122', label: 'Feestelijk', naam: 'Flatlay bord marmer glitter, 40x40 cm', waarom: 'Een marmerlook met glitter. Voor feestelijke foto\'s, zoals kerst, cadeaus of sieraden.', beperking: 'De glitter trekt de aandacht; voor een rustige webshopfoto is een egaal bord vaak handiger. De maker noemt het bord wel mat, maar zegt niet hoe de glitter oplicht.' },
    ],
    tabelKop: 'Welk flatlay bord past bij jouw situatie?',
    tabel: [
      { situatie: 'Eerste achtergrond voor je webshop', advies: 'Papier licht: rustig en past bij de meeste producten.', pid: 'oc_4174004648525825' },
      { situatie: 'Sieraden, parfum of cosmetica', advies: 'Marmer.', pid: 'oc_4174004649820161' },
      { situatie: 'Stoere of minimalistische producten', advies: 'Beton licht.', pid: 'oc_4174004649410562' },
      { situatie: 'Hout, bamboe, kaarsen of naturel verzorging', advies: 'Zand.', pid: 'oc_4174004649132035' },
      { situatie: 'Kerst- of cadeaufoto\'s', advies: 'Marmer glitter.', pid: 'oc_4174004648837122' },
      { situatie: 'Eén vaste look op Instagram', advies: 'Kies één bord en gebruik het steeds; de maker schrijft dat een vaste achtergrond je merk herkenbaar maakt. Papier licht is de veiligste keuze.', pid: 'oc_4174004648525825' },
      { situatie: 'Kleding of een hele outfit plat neerleggen', advies: 'Niet deze: 40 bij 40 cm is te klein.', pid: '' },
      { situatie: 'Nat of vet eten direct op het bord', advies: 'Liever niet: de maker zegt niet of het bord tegen water of vet kan. Zet eten op een bord of schaal.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'maat', vraag: 'Hoe groot is wat je fotografeert?', opties: [['klein', 'Klein, zoals sieraden, een flesje of een kopje'], ['groot', 'Groot, zoals kleding of een hele set']] },
        { k: 'nat', vraag: 'Fotografeer je nat of vet eten direct op het bord?', opties: [['nee', 'Nee'], ['ja', 'Ja']] },
        { k: 'look', vraag: 'Welke look past bij je producten?', opties: [['rustig', 'Rustig en licht'], ['stoer', 'Stoer'], ['warm', 'Warm en naturel'], ['luxe', 'Luxe'], ['feest', 'Feestelijk']] },
      ],
      regels: [
        { id: 'groot', als: { maat: ['groot'] }, kop: 'Liever niet', tekst: 'De borden zijn 40 bij 40 cm. Voor kleding of een flatlay van een hele set is dat te klein; dan heb je een groter vlak nodig, zoals een vloer of een tafel.' },
        { id: 'nat', als: { nat: ['ja'] }, kop: 'Pas op met nat eten', tekst: 'De maker zegt niet of de borden tegen water of vet kunnen. Leg eten liever op een bord of schaal en zet dat op de achtergrond.' },
        { id: 'rustig', als: { look: ['rustig'] }, kop: 'Flatlay bord papier licht', tekst: 'Een lichte, rustige achtergrond die bij bijna alles past. Het meest gekozen bord.', pid: 'oc_4174004648525825' },
        { id: 'stoer', als: { look: ['stoer'] }, kop: 'Flatlay bord beton licht', tekst: 'Een lichte betonlook voor strakke, stoere foto\'s.', pid: 'oc_4174004649410562' },
        { id: 'warm', als: { look: ['warm'] }, kop: 'Flatlay bord zand', tekst: 'Een zandkleur die past bij hout, bamboe en aardetinten.', pid: 'oc_4174004649132035' },
        { id: 'luxe', als: { look: ['luxe'] }, kop: 'Flatlay bord marmer', tekst: 'Een marmerlook voor sieraden, parfum en cosmetica.', pid: 'oc_4174004649820161' },
        { id: 'feest', als: { look: ['feest'] }, kop: 'Flatlay bord marmer glitter', tekst: 'Marmer met glitter, voor kerst- en cadeaufoto\'s. Voor rustige webshopfoto\'s past papier licht beter.', pid: 'oc_4174004648837122' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een flatlay achtergrond?', alineas: [
        'Wat is flatlay? Bij een flatlay leg je producten plat neer en fotografeer je recht van boven. De achtergrond is dan het hele beeld rond je product, dus die bepaalt de sfeer.',
        'Formaat. Alle vijf borden zijn 40 bij 40 cm. Dat is genoeg voor kleine producten en een paar losse spullen eromheen. Voor grotere producten of kleding is het te klein.',
        'Mat of glans. De maker noemt de borden super mat. Een matte achtergrond geeft minder spiegeling van je lamp of het raam dan een glanzende.',
        'Look. Dit is het enige verschil tussen de vijf. Licht en rustig: papier licht. Stoer: beton licht. Warm: zand. Luxe: marmer. Feestelijk: marmer glitter.',
        'Wat de maker niet zegt. Het materiaal, de dikte, of het bord tegen water kan en of er aan beide kanten een print zit. Marmer en beton zijn dus een look; ga er niet van uit dat het echte steen is.',
        'Vaste look. De maker schrijft dat je merk herkenbaarder wordt als je steeds dezelfde achtergrond gebruikt, bijvoorbeeld op Instagram. Begin daarom met één bord dat bij de meeste producten past.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar alle achtergronden voor productfoto\'s en vonden vijf flatlay borden, allemaal van Label2X. Papier licht staat bij de bezoekers van onze advertenties het vaakst in de winkelwagen. Omdat de borden alleen in look verschillen, kozen we op look en op wat je fotografeert. We hebben de borden niet zelf vastgehad of gebruikt. Daarom staat bij elk bord wat de maker niet vermeldt, zoals het materiaal en of het tegen water kan.',
    faq: [
      { v: 'Wat is een flatlay bord?', a: 'Een plat bord dat je als achtergrond gebruikt als je producten van bovenaf fotografeert. Deze borden van Label2X zijn 40 bij 40 cm, licht van gewicht en mat afgewerkt.' },
      { v: 'Welke flatlay achtergrond is het best voor een webshop?', a: 'Een rustige, lichte achtergrond laat het product het meest spreken; daarom kiezen we papier licht als eerste bord. Voor sieraden en cosmetica past marmer.' },
      { v: 'Is het marmer- en betonbord echt marmer of beton?', a: 'Dat zegt de maker niet. Ze noemt de borden lichtgewicht en van hoogwaardige materialen. Ga ervan uit dat het om de look gaat, niet om echte steen.' },
      { v: 'Is 40x40 cm groot genoeg?', a: 'Voor kleine producten wel: sieraden, flesjes, kaarten, een kop of een kaars. Voor kleding of een hele set niet.' },
      { v: 'Kan ik eten op het bord fotograferen?', a: 'De maker zegt niet of de borden tegen water of vet kunnen. Leg eten liever op een bord of schaal op de achtergrond.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Het merk verstuurt zelf; reken op ongeveer 7 werkdagen. Bij elk bord hierboven staat de verwachte dag. Als cadeau voor Sinterklaas 2026 bestel je uiterlijk woensdag 25 november, voor kerst uiterlijk maandag 14 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'houten-legpuzzel-volwassenen': {
    slug: 'houten-legpuzzel-volwassenen',
    titel: 'Houten legpuzzel voor volwassenen: welke kies je?',
    beschrijving: 'Zes houten legpuzzels van berkenmultiplex: schildpad, vos, wolf, adelaar, T-Rex en wereldkaart. Van 141 tot 570 stukjes, voor 14 jaar en ouder.',
    kicker: 'Keuzehulp · puzzels',
    h1: 'Houten legpuzzel voor volwassenen: welke past?',
    kort: 'Alle zes puzzels in deze gids zijn platte legpuzzels van Eco-Wood-Art, gemaakt van berkenmultiplex en volgens de maker voor 14 jaar en ouder. Puzzel je zelden, begin met de schildpad (150 stukjes): die staat het vaakst in de winkelwagen. Voor iets meer uitdaging en kleur: de wolf (260). Zoek je een groot project, kies de T-Rex (570 stukjes, 56,5 cm breed) of de wereldkaart (501). Voor een kind jonger dan 14 raden we ze af. Dit is geen 3D bouwpakket: daarvoor is er onze gids over 3D houten puzzels.',
    keuze: [
      { pid: 'oc_4174004320108545', label: 'Meest gekozen, fijne eerste puzzel', naam: 'Houten puzzel schildpad, 150 stukjes', waarom: '150 stukjes in naturel berkenhout. Klaar is hij 39,5 bij 28,1 cm. Een overzichtelijke eerste houten puzzel en volgens de maker geleverd in een cadeauverpakking.', beperking: 'Het hout heeft één kleur. Je puzzelt dus vooral op vorm, niet op kleur; dat vinden sommige mensen lastiger dan verwacht.' },
      { pid: 'oc_4174004387364865', label: 'Klein en rustig', naam: 'Houten puzzel vos, 141 stukjes', waarom: 'Het kleinste aantal stukjes in deze gids. Naturel hout, klaar 40 bij 28 cm. Dit is de puzzel met de minste stukjes in deze selectie.', beperking: 'Net als de schildpad zonder kleur. De puzzeltijd is niet opgegeven; weinig stukjes garanderen geen korte puzzeltijd.' },
      { pid: 'oc_4174004425408513', label: 'Met kleur', naam: 'Houten puzzel wolf, 260 stukjes', waarom: '260 stukjes met een wolf in zwart, blauw, wit, grijs, geel en oranje. De kleuren helpen bij het zoeken. Klaar 35,6 bij 27,4 cm.', beperking: 'Kleiner eindresultaat dan je bij 260 stukjes zou denken, dus kleine stukjes. De maker noemt geen moeilijkheidsgraad.' },
      { pid: 'oc_4174004426260481', label: 'Groot en kleurrijk', naam: 'Houten puzzel adelaar, 370 stukjes', waarom: '370 stukjes in zes kleuren. Klaar 44,9 bij 38,7 cm, dus een mooi formaat om op te hangen of neer te zetten.', beperking: 'De maker zegt niet of er een lijst of ophangsysteem bij zit.' },
      { pid: 'oc_4174004401651713', label: 'De meeste stukjes', naam: 'Houten puzzel T-Rex, 570 stukjes', waarom: 'De meeste stukjes in deze gids: 570. Klaar 56,5 bij 34,5 cm. Voor wie al vaker puzzelt en een flinke klus wil.', beperking: 'Naturel hout zonder kleur én veel stukjes: niet voor een eerste keer. Meet of je tafel ruimte biedt voor 56,5 cm puzzelbreedte en extra ruimte voor losse stukjes.' },
      { pid: 'oc_4174004414971905', label: 'Leerzaam', naam: 'Houten puzzel wereldkaart in kleur, 501 stukjes', waarom: '501 stukjes en klaar 55 bij 39,3 cm. Volgens de maker een manier om meer te leren over landen en continenten. Kleurrijk, dus goed te doen samen.', beperking: 'De duurste in deze gids en groot. De maker geeft twee verschillende gewichten op; meet vooral of je de ruimte hebt.' },
    ],
    tabelKop: 'Welke houten legpuzzel past bij jouw situatie?',
    tabel: [
      { situatie: 'Eerste houten puzzel', advies: 'De schildpad: 150 stukjes en het meest gekozen.', pid: 'oc_4174004320108545' },
      { situatie: 'Zo weinig mogelijk stukjes', advies: 'De vos: 141 stukjes, het minst in deze gids.', pid: 'oc_4174004387364865' },
      { situatie: 'Puzzelen op kleur', advies: 'De wolf, of groter: de adelaar.', pid: 'oc_4174004425408513' },
      { situatie: 'Ervaren puzzelaar die een klus zoekt', advies: 'De T-Rex: 570 stukjes in naturel hout.', pid: 'oc_4174004401651713' },
      { situatie: 'Samen puzzelen of iets leren', advies: 'De wereldkaart: 501 stukjes in kleur.', pid: 'oc_4174004414971905' },
      { situatie: 'Cadeau voor iemand die van dieren houdt', advies: 'De adelaar of de wolf: kleurrijk en mooi om neer te zetten.', pid: 'oc_4174004426260481' },
      { situatie: 'Kind jonger dan 14', advies: 'Niet deze: de maker bedoelt ze voor 14 jaar en ouder.', pid: '' },
      { situatie: 'Je wilt iets bouwen dat rechtop staat', advies: 'Niet deze: dit zijn platte legpuzzels. Kijk in onze gids over 3D houten puzzels.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'leeftijd', vraag: 'Voor wie is de puzzel?', opties: [['volw', '14 jaar of ouder'], ['kind', 'Een kind jonger dan 14']] },
        { k: 'soort', vraag: 'Wat zoek je?', opties: [['plat', 'Een platte legpuzzel'], ['3d', 'Iets dat je bouwt en dat rechtop staat']] },
        { k: 'ervaring', vraag: 'Hoeveel puzzel je?', opties: [['weinig', 'Zelden of nooit'], ['vaak', 'Vaak, ik wil een uitdaging']] },
        { k: 'kleur', vraag: 'Kleur of naturel hout?', opties: [['kleur', 'Met kleur'], ['hout', 'Naturel hout']] },
      ],
      regels: [
        { id: 'kind', als: { leeftijd: ['kind'] }, kop: 'Liever niet voor een kind onder de 14', tekst: 'De maker bedoelt al deze puzzels voor 14 jaar en ouder. Voor een jonger kind raden we ze af. Meepuzzelen door een volwassene verandert het opgegeven leeftijdsadvies niet.' },
        { id: '3d', als: { soort: ['3d'] }, kop: 'Dan past een 3D bouwpakket beter', tekst: 'Dit zijn platte legpuzzels. Wil je iets bouwen dat rechtop staat, kijk dan in onze gids over 3D houten puzzels voor volwassenen.' },
        { id: 'weinig-hout', als: { ervaring: ['weinig'], kleur: ['hout'] }, kop: 'De schildpad', tekst: '150 stukjes in naturel hout en het meest gekozen. Een overzichtelijke eerste houten puzzel.', pid: 'oc_4174004320108545' },
        { id: 'weinig-kleur', als: { ervaring: ['weinig'], kleur: ['kleur'] }, kop: 'De wolf', tekst: '260 stukjes in zes kleuren. De kleuren helpen bij het zoeken.', pid: 'oc_4174004425408513' },
        { id: 'vaak-hout', als: { ervaring: ['vaak'], kleur: ['hout'] }, kop: 'De T-Rex', tekst: '570 stukjes in naturel hout, klaar 56,5 cm breed. De meeste stukjes in deze gids.', pid: 'oc_4174004401651713' },
        { id: 'vaak-kleur', als: { ervaring: ['vaak'], kleur: ['kleur'] }, kop: 'De wereldkaart', tekst: '501 stukjes in kleur, klaar 55 bij 39,3 cm. Wil je het iets kleiner, kies de adelaar (370 stukjes).', pid: 'oc_4174004414971905' },
      ],
    },
    bronnen: ['puzzel', 'vrijetijd2025'],
    bronnenControle: '2026-11-09',
    uitleg: [
      { kop: 'Maakt een houten legpuzzel je geheugen beter?', alineas: [
        'Koop deze puzzels voor het puzzelplezier en het ontwerp. We hebben geen onderzoek gevonden dat bij een van deze zes Eco-Wood-Art-modellen een geheugenvoordeel aantoont.',
        'Fissler en collega’s verdeelden 100 gezonde volwassenen van 50 jaar en ouder willekeurig over puzzelen plus begeleiding of alleen begeleiding. Na 30 puzzeldagen verbeterde de puzzelvaardigheid, maar de brede visueel-ruimtelijke uitkomst niet meer dan bij de controlegroep. Verbanden met eerdere puzzelervaring bewijzen geen oorzaak. Ravensburger financierde de studie en leverde de puzzels; volgens de auteurs had het bedrijf geen rol in analyse of publicatie.',
        'Een systematische review uit 2025 bundelde 23 studies met 1.293 oudere deelnemers en rapporteerde gunstige cognitieve uitkomsten bij vrijetijdsspellen. Daaronder vielen onder meer mahjong, kaarten en VR. Dat is geen test van deze houten legpuzzels. We lazen het abstract; financiering van die review konden we daarin niet vaststellen. De auteurs verklaarden geen bekende concurrerende belangen.',
        'De onderzoeken meten verschillende activiteiten en uitkomsten. Een positief gemiddeld resultaat bij andere spellen is geen bewijs voor dit model; de legpuzzelstudie sluit een langeretermijneffect evenmin uit. Wij zijn de verkoper en hebben deze modellen niet zelf getest.',
      ] },
      { kop: 'Waar let je op bij een houten legpuzzel?', alineas: [
        'Plat of 3D. Een houten legpuzzel leg je plat op tafel, net als een kartonnen puzzel. Een 3D houten puzzel is een bouwpakket dat rechtop komt te staan. Deze gids gaat over platte legpuzzels.',
        'Aantal stukjes. Hier van 141 tot 570. Meer stukjes betekent kleinere stukjes of een groter eindresultaat. Hoe lang het duurt, zegt de maker niet.',
        'Kleur of naturel hout. Bij naturel hout puzzel je vooral op de vorm van de stukjes. Met kleur heb je meer houvast. Voor een eerste keer is kleur vaak makkelijker, of kies een klein aantal stukjes.',
        'Formaat als hij af is. Kijk naar de maat en je tafel: de T-Rex is 56,5 cm breed, de wereldkaart 55 cm. Wil je hem daarna neerzetten of ophangen, meet dan ook die plek.',
        'Materiaal. Alle zes zijn van berkenmultiplex, 4 tot 5 mm dik. De maker noemt het eco-vriendelijk, maar geeft geen keurmerk zoals FSC op.',
        'Leeftijd. De maker bedoelt ze voor 14 jaar en ouder. Dat staat op elke puzzel in deze gids.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar alle platte houten puzzels en vonden er ruim twintig, de meeste van Eco-Wood-Art. De schildpad staat bij de bezoekers van onze advertenties het vaakst in de winkelwagen. We kozen zes puzzels die samen het hele bereik dekken: weinig en veel stukjes, naturel hout en kleur. We hebben de puzzels niet zelf gelegd. Daarom staat bij elke puzzel wat de maker niet vermeldt, zoals de moeilijkheid of een lijst.',
    faq: [
      { v: 'Wat is het verschil tussen een houten legpuzzel en een 3D houten puzzel?', a: 'Een legpuzzel leg je plat, zoals een gewone puzzel. Een 3D houten puzzel is een bouwpakket dat je in elkaar zet tot een staand model. Deze gids gaat over legpuzzels.' },
      { v: 'Welke houten puzzel is goed voor een beginner?', a: 'Een puzzel met weinig stukjes, zoals de schildpad (150) of de vos (141). Wil je meer houvast, kies dan kleur: de wolf heeft 260 stukjes in zes kleuren.' },
      { v: 'Zijn deze puzzels geschikt voor kinderen?', a: 'De maker bedoelt ze voor 14 jaar en ouder. Voor jongere kinderen raden we ze af. Meepuzzelen door een volwassene verandert het opgegeven leeftijdsadvies niet.' },
      { v: 'Waar zijn de puzzels van gemaakt?', a: 'Van berkenmultiplex, 4 tot 5 mm dik. De maker noemt het eco-vriendelijk, maar geeft geen keurmerk op.' },
      { v: 'Zit er een lijst bij?', a: 'Dat zegt de maker niet. Ga ervan uit dat je een lijst zelf moet kopen. Meet de puzzel eerst: de maten staan bij elke puzzel hierboven.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Reken op ongeveer 5 werkdagen; bij elke puzzel hierboven staat de verwachte dag. Als cadeau voor Sinterklaas 2026 bestel je uiterlijk donderdag 26 november, voor kerst uiterlijk woensdag 16 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'orchidee-cadeau': {
    slug: 'orchidee-cadeau',
    titel: 'Orchidee als cadeau: welke plantenset kies je?',
    beschrijving: 'Zeven orchideeën en plantensets van Kolibri als cadeau: in sierpot, op dienblad, in een mand of zonder pot. Wat de kweker opgeeft en wat niet.',
    kicker: 'Keuzehulp · planten als cadeau',
    h1: 'Orchidee als cadeau: welke plantenset past?',
    kort: 'Alle zeven in deze gids komen van Kolibri Company en worden volgens de maker vers van de kweker verstuurd, met 2 tot 4 stelen afhankelijk van wat er is. Wil je meteen een compleet cadeau, kies de Gradience set: orchidee en vetplant in roze naar witte potten op een schaal, en het meest gekozen bij ons. Voor één klassieke witte orchidee: de orchidee in de zilveren pot (35 cm hoog). Groot en met weinig zorg: de mand met drie orchideeën en een waterreservoir. Heeft de ontvanger al een mooie pot, neem dan de verrassingsdoos zonder sierpot. Zoek je alleen een pot voor een orchidee die er al is, kijk dan in onze gids over sierpotten.',
    keuze: [
      { pid: 'oc_4173958884671489', label: 'Meest gekozen, compleet cadeau', naam: 'Plantenset Gradience: orchidee en vetplant', waarom: 'Een Phalaenopsis orchidee en een vetplant (6 cm) in keramieken potten met een kleurverloop van roze naar wit, samen op een schaal (de Cloud Plate). Uitpakken en neerzetten; er hoeft niets bij.', beperking: 'De titel noemt roze orchideeën, maar de maker beschrijft een paarse orchidee ‘Vienna’; de potten zijn roze. Reken dus op een paarse bloem. De orchidee heeft 2 of 3 stelen.' },
      { pid: 'oc_4173958872186881', label: 'Klein en strak', naam: 'Witte orchidee en vetplant in één pot', waarom: 'Eén buisvormige pot met aan de ene kant een witte orchidee ‘Amabilis’ en aan de andere kant vetplant ‘Miranda’. Past op een boekenplank, bijzettafel of vensterbank.', beperking: 'De maker noemt geen maat van de pot, geen materiaal en geen verzorging voor twee planten in één pot.' },
      { pid: 'oc_4173958836879361', label: 'Eén klassieke orchidee', naam: 'Witte orchidee in zilveren pot, 35 cm', waarom: 'Een witte orchidee ‘Amabilis’ in een keramieken pot met zilveren afwerking, 35 cm hoog met potmaat 9. De enige in deze gids met verzorging erbij: één keer per week water geven door de pot onder te dompelen, licht maar niet in de volle zon, 18 tot 21 graden en niet bij de verwarming.', beperking: 'Eén plant, geen schaal of tweede plant. Wie al veel orchideeën heeft, vindt dit misschien weinig verrassend.' },
      { pid: 'oc_4173958869827585', label: 'Vrolijk en kleurrijk', naam: 'Cadeauset met lila en oranje orchidee', waarom: 'Een orchidee (pot 9 cm) en een kleine groene plant (pot 6 cm) in ronde Candy potten in lila en oranje, op een organisch dienblad. Voor wie van kleur houdt.', beperking: 'De groene plant kan afwijken van de foto, zegt de maker. Deze set heeft een langere levertijd dan de rest; kijk naar de bezorgdag hierboven.' },
      { pid: 'oc_4173958880296961', label: 'Rustig en chic', naam: 'Slow Living set in marmerlook op dienblad', waarom: 'Twee keramieken potten met een marmerprint op een wit ovaal dienblad. Past bij een modern, klassiek of rustig interieur.', beperking: 'De maker beschrijft vooral de potten. Welke orchidee en welke tweede plant erin staan, wordt niet precies gezegd; plantgrootte 6 cm en die kan variëren.' },
      { pid: 'oc_4173958886326274', label: 'Groot en weinig zorg', naam: 'Mand met 3 orchideeën en 3 Rhipsalis', waarom: 'Een mand van gedraaid katoen met drie orchideeën (pot 9 cm), drie Rhipsalis plantjes (pot 6 cm) en een inleg met waterreservoir en watergeeflonten. Volgens de maker hoef je de orchideeën daardoor minder vaak uit de mand te halen.', beperking: 'De duurste in deze gids en groot. Hoe groot de mand precies is, zegt de maker niet.' },
      { pid: 'oc_4173958903676929', label: 'Zonder pot, zelf aanvullen', naam: 'Verrassingsdoos met 2 orchideeën', waarom: 'Twee orchideeën van dezelfde kleur, potmaat 9 cm, met 3 of 4 stelen. De kweker kiest de soort. Handig als de ontvanger al sierpotten heeft.', beperking: 'Geleverd zonder sierpot en je kiest de kleur niet zelf. Als cadeau oogt hij pas af met een pot of een cadeautasje erbij.' },
    ],
    tabelKop: 'Welke orchidee of plantenset past bij jouw situatie?',
    tabel: [
      { situatie: 'Compleet cadeau, meteen klaar', advies: 'De Gradience set: twee planten in potten op een schaal.', pid: 'oc_4173958884671489' },
      { situatie: 'Eén mooie witte orchidee', advies: 'De orchidee in de zilveren pot, 35 cm hoog.', pid: 'oc_4173958836879361' },
      { situatie: 'Weinig plek', advies: 'Het duo in één pot: twee planten, één pot.', pid: 'oc_4173958872186881' },
      { situatie: 'Ontvanger houdt van kleur', advies: 'De cadeauset met lila en oranje.', pid: 'oc_4173958869827585' },
      { situatie: 'Rustig of chic interieur', advies: 'De Slow Living set in marmerlook.', pid: 'oc_4173958880296961' },
      { situatie: 'Groot gebaar, weinig water geven', advies: 'De mand met drie orchideeën en een waterreservoir.', pid: 'oc_4173958886326274' },
      { situatie: 'Ontvanger heeft al sierpotten', advies: 'De verrassingsdoos zonder pot.', pid: 'oc_4173958903676929' },
      { situatie: 'Je zoekt alleen een pot', advies: 'Niet deze: kijk in onze gids over sierpotten voor een orchidee.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'thuis', vraag: 'Is de ontvanger thuis als het pakket komt?', opties: [['ja', 'Ja, of er neemt iemand aan'], ['nee', 'Vaak niet thuis']] },
        { k: 'licht', vraag: 'Is er een lichte plek zonder volle zon?', opties: [['ja', 'Ja'], ['nee', 'Nee, het is er donker']] },
        { k: 'pot', vraag: 'Heeft de ontvanger al sierpotten?', opties: [['ja', 'Ja'], ['nee', 'Nee']] },
        { k: 'omvang', vraag: 'Hoe groot mag het zijn?', opties: [['klein', 'Klein, voor een plank of tafeltje'], ['groot', 'Groot, een echt stuk']] },
      ],
      regels: [
        { id: 'niet-thuis', als: { thuis: ['nee'] }, kop: 'Liever niet als pakket bij iemand die vaak weg is', tekst: 'Dit zijn levende planten. De maker zegt niet hoe lang ze in de doos goed blijven. Laat het liever bezorgen op een adres waar iemand het aanneemt, bijvoorbeeld bij jou thuis, en geef het zelf.' },
        { id: 'donker', als: { licht: ['nee'] }, kop: 'Dan raden we een orchidee af', tekst: 'De maker adviseert een lichte plek zonder volle zon. Is die er niet, dan is een plant geen goed cadeau. Kies liever iets anders uit onze gidsen.' },
        { id: 'pot', als: { pot: ['ja'] }, kop: 'De verrassingsdoos', tekst: 'Twee orchideeën van dezelfde kleur, potmaat 9 cm, zonder sierpot. Ze passen in de potten die de ontvanger al heeft.', pid: 'oc_4173958903676929' },
        { id: 'klein', als: { pot: ['nee'], omvang: ['klein'] }, kop: 'De Gradience set', tekst: 'Orchidee en vetplant in potten op een schaal: compleet en niet groot. Wil je het nog kleiner, kies het duo in één pot.', pid: 'oc_4173958884671489' },
        { id: 'groot', als: { pot: ['nee'], omvang: ['groot'] }, kop: 'De mand met drie orchideeën', tekst: 'Drie orchideeën en drie Rhipsalis in een katoenen mand met waterreservoir: een groot cadeau dat minder water geven vraagt.', pid: 'oc_4173958886326274' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een orchidee als cadeau?', alineas: [
        'Compleet of los. Een set met sierpot en schaal kun je zo geven. Een orchidee zonder sierpot staat in een plastic kweekpotje; dan heb je er nog een pot of tasje bij nodig.',
        'Potmaat. De orchideeën in deze gids hebben potmaat 9 cm, de kleine plantjes 6 cm. Wil de ontvanger later een andere sierpot, dan moet die bij die maat passen.',
        'Stelen en bloemen. Levende planten verschillen. De maker belooft 2 of 3 stelen, bij de verrassingsdoos 3 of 4, afhankelijk van wat de kweker heeft. Een plant kan dus net anders zijn dan op de foto.',
        'Kleur. Kijk naar de beschrijving, niet alleen naar de titel. Bij de Gradience set noemt de titel roze orchideeën, terwijl de maker een paarse orchidee beschrijft in roze potten.',
        'Verzorging. Alleen bij de orchidee in de zilveren pot geeft de maker verzorging op: één keer per week onderdompelen, licht zonder volle zon, 18 tot 21 graden en niet bij de verwarming. Bij de andere sets staat geen verzorging vermeld.',
      ] },
      { kop: 'Een plant versturen in de winter', alineas: [
        'De maker verpakt de planten in een doos die speciaal is gemaakt om schade onderweg te voorkomen. Over vorst tijdens het vervoer zegt de maker niets.',
        'Zorg daarom dat er iemand thuis is om het pakket aan te nemen, en haal de plant meteen uit de doos. Geef je hem pas later, zet hem dan op een lichte plek binnen.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar orchideeën en plantensets en vonden er ruim veertig, bijna allemaal van Kolibri Company. De Gradience set staat bij de bezoekers van onze advertenties het vaakst in de winkelwagen. We kozen zeven die samen de belangrijkste keuzes dekken: compleet of los, klein of groot, wit of kleur. We hebben de planten niet zelf gehad. Daarom staat bij elke keuze wat de maker niet vermeldt.',
    faq: [
      { v: 'Is een orchidee een goed cadeau?', a: 'Voor iemand met een lichte plek zonder volle zon wel. De maker adviseert 18 tot 21 graden en geen plek bij de verwarming. Is het er donker, kies dan liever iets anders.' },
      { v: 'Welke orchidee is het makkelijkst als cadeau?', a: 'Een set die compleet is, zoals de Gradience set: orchidee en vetplant in potten op een schaal. Wil je weinig water geven, neem de mand met waterreservoir.' },
      { v: 'Hoe vaak moet een orchidee water?', a: 'Bij de orchidee in de zilveren pot zegt de maker: één keer per week, door de pot onder te dompelen. Bij de andere sets geeft de maker geen verzorging op.' },
      { v: 'Zit er een sierpot bij?', a: 'Bij alle sets in deze gids wel, behalve bij de verrassingsdoos. Die wordt zonder sierpot geleverd.' },
      { v: 'Ziet de plant er precies zo uit als op de foto?', a: 'Niet altijd. Het zijn levende planten; het aantal stelen en bloemen kan verschillen, en bij sommige sets ook de groene plant.' },
      { v: 'Wanneer heb ik het in huis?', a: 'De meeste sets zijn er volgens de winkel in 1 tot 3 werkdagen; de cadeauset met lila en oranje duurt langer. Bij elke plant hierboven staat de verwachte dag. Als cadeau voor Sinterklaas 2026 bestel je uiterlijk donderdag 26 november, voor kerst uiterlijk woensdag 16 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'kerststal': {
    slug: 'kerststal',
    titel: 'Kerststal voor binnen of buiten: welke kies je?',
    beschrijving: 'Zes metalen kerststallen van cortenstaal naast elkaar: voor tafel, tuin, kerstboom of met een theelicht. Maten, wat erbij zit en wat de maker niet zegt.',
    kicker: 'Keuzehulp · kerststal',
    h1: 'Kerststal kiezen: binnen, buiten of in de boom?',
    kort: 'Zet je hem binnen op tafel of de vensterbank, kies de metalen kerststal van 30 cm op een vastgelaste voetplaat: in twee minuten neergezet. Voor de tuin of een bloembak: de buitenkerststal van 28 bij 35 cm. Wil je dat hij licht geeft, neem de 3D-kerststal met theelichthouder. Voor een voortuin die opvalt: de XL-set met een Jozef van 120 cm. Alle zes zijn van cortenstaal van Rostikal, worden al geroest geleverd en zijn platte silhouetten zonder kerstgroen of verlichting.',
    keuze: [
      { pid: 'oc_4174003654639619', label: 'Beste voor binnen', naam: 'Metalen kerststal met figuren, 30 cm', waarom: '30 cm hoog en 31 cm breed, op een ovale voetplaat die is vastgelast, zodat hij niet wiebelt op tafel, dressoir of vensterbank. Volgens de maker in twee minuten neergezet en ook geschikt voor bij de voordeur.', beperking: 'Een plat silhouet met stal en figuren in één stuk. Wie losse beeldjes zoekt om neer te zetten, kiest de figurenset.' },
      { pid: 'oc_4174003566460930', label: 'Beste voor de tuin of bloembak', naam: 'Cortenstalen buitenkerststal met figuren', waarom: '28 cm hoog en 35 cm breed, 1,5 mm dik. De maker biedt hem met staven om in de grond of bloembak te steken, of met een ovale voetplaat voor vensterbank of trap. Weerbestendig, het hele jaar buiten.', beperking: 'De omschrijving spreekt zichzelf tegen over de staven: de ene keer horen ze erbij, in de specificatie staan ze bij niet inbegrepen. Kijk bij bestellen welke uitvoering je kiest. Kerstballen en groen op de foto zitten er niet bij.' },
      { pid: 'oc_4174003622625282', label: 'Geeft licht', naam: '3D-kerststal met theelichthouder', waarom: '26 bij 26 cm en 7 cm diep, met een houder voor een theelicht of klein kaarsje erachter. Als de kaars brandt, vallen de figuren als schaduw op de muur of in het raam. Ophangen of neerzetten.', beperking: 'De duurste van de kleine stallen. Het theelicht zit er niet bij. Zet een brandende kaars nooit onbeheerd neer.' },
      { pid: 'oc_4174003703873538', label: 'Losse figuren', naam: 'Figurenset Maria, Jozef met lantaarn en kribbe', waarom: 'Drie losse figuren, elk op een eigen voetplaat, zodat je ze zelf opstelt. De maker maakt de set in twee maten: klein voor vensterbank en dressoir (Jozef ongeveer 30 cm) en groot voor tuin en voordeur (Jozef ongeveer 115 cm).', beperking: 'Een stal of dak zit er niet bij, alleen de figuren en de kribbe. Kijk bij bestellen welke maat je krijgt: de prijs kan per maat verschillen. Levertijd langer dan de andere.' },
      { pid: 'oc_4174003667730433', label: 'Voor in de kerstboom', naam: 'Kerststal als hanger, 10 bij 8 cm', waarom: 'Een kleine kerststal van 1 mm cortenstaal met een gat voor een lint of haak. Licht genoeg voor een smal takje, voor de kerstboom, een deurkrans, het raam of als cadeauhanger.', beperking: 'De maker waarschuwt dat roest kan afgeven op lichte oppervlakken. Lint zit er niet bij.' },
      { pid: 'oc_4174003682148353', label: 'Groot voor de voortuin', naam: 'Tuinkerststal XL: Jozef 120 cm, Maria 75 cm, stal 50 cm', waarom: 'Drie grote figuren van 1,5 mm cortenstaal op vastgelaste voetplaten, die zonder staaf op gras, grind of bestrating staan. De maker raadt aan Maria en Jozef wat uit elkaar te zetten met de stal in het midden en ze \'s avonds aan te lichten.', beperking: 'Veruit de duurste. Meet eerst de plek: de voetplaten zijn 50 bij 30 cm.' },
    ],
    tabelKop: 'Welke kerststal past bij jouw situatie?',
    tabel: [
      { situatie: 'Op tafel, dressoir of vensterbank', advies: 'Een stal op een vastgelaste voetplaat.', pid: 'oc_4174003654639619' },
      { situatie: 'In de tuin of in een bloembak', advies: 'De buitenkerststal met staven of voetplaat.', pid: 'oc_4174003566460930' },
      { situatie: 'Je wilt dat hij licht geeft', advies: 'De 3D-stal met een theelicht erachter.', pid: 'oc_4174003622625282' },
      { situatie: 'Je wilt de figuren zelf opstellen', advies: 'De losse figurenset, in klein of groot.', pid: 'oc_4174003703873538' },
      { situatie: 'In de kerstboom of aan een krans', advies: 'De hanger van 10 bij 8 cm.', pid: 'oc_4174003667730433' },
      { situatie: 'Een voortuin die opvalt', advies: 'De XL-set met Jozef van 120 cm.', pid: 'oc_4174003682148353' },
      { situatie: 'Klein cadeau of attentie voor de buren', advies: 'De hanger: klein, licht en het goedkoopst.', pid: 'oc_4174003667730433' },
      { situatie: 'Je zoekt een klassieke stal met gekleurde beeldjes', advies: 'Niet deze: dit zijn platte silhouetten van geroest staal.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar komt de kerststal?', opties: [['binnen', 'Binnen, op tafel of vensterbank'], ['buiten', 'Buiten, in de tuin of bloembak'], ['boom', 'In de kerstboom of aan een krans']] },
        { k: 'stijl', vraag: 'Wat voor kerststal zoek je?', opties: [['silhouet', 'Strak en modern, een silhouet'], ['klassiek', 'Klassiek, met gekleurde beeldjes'], ['licht', 'Met licht']] },
        { k: 'formaat', vraag: 'Hoe groot mag hij zijn?', opties: [['klein', 'Klein, tot ongeveer 30 cm'], ['groot', 'Groot, een echt stuk']] },
      ],
      regels: [
        { id: 'klassiek', als: { stijl: ['klassiek'] }, kop: 'Dan passen deze niet', tekst: 'Alle kerststallen in deze gids zijn platte silhouetten van geroest cortenstaal, zonder kleur. Zoek je een stal met geschilderde beeldjes, dan raden we deze af.' },
        { id: 'boom', als: { waar: ['boom'] }, kop: 'De kerststal als hanger', tekst: '10 bij 8 cm, 1 mm cortenstaal, met een gat voor een lint. Hang hem niet tegen een lichte muur of gordijn: de maker zegt dat roest kan afgeven op lichte oppervlakken.', pid: 'oc_4174003667730433' },
        { id: 'licht', als: { stijl: ['licht'] }, kop: 'De 3D-kerststal met theelichthouder', tekst: 'Met een theelicht erachter vallen de figuren als schaduw op de muur. Theelicht zelf kopen, en een brandende kaars nooit onbeheerd laten staan.', pid: 'oc_4174003622625282' },
        { id: 'buiten-groot', als: { waar: ['buiten'], formaat: ['groot'] }, kop: 'De tuinkerststal XL', tekst: 'Jozef 120 cm, Maria 75 cm en de stal 50 cm, op voetplaten van 50 bij 30 cm die zonder staaf op gras of grind staan. Wil je het iets kleiner en goedkoper, neem de figurenset in de grote maat.', pid: 'oc_4174003682148353' },
        { id: 'buiten', als: { waar: ['buiten'] }, kop: 'De buitenkerststal', tekst: '28 bij 35 cm, met staven voor in de grond of bloembak of met een voetplaat. Kijk bij bestellen welke uitvoering je kiest; de omschrijving is niet eenduidig over de staven.', pid: 'oc_4174003566460930' },
        { id: 'binnen-groot', als: { waar: ['binnen'], formaat: ['groot'] }, kop: 'De losse figurenset', tekst: 'Maria, Jozef met lantaarn en de kribbe, elk op een eigen voetplaat. In de kleine maat is Jozef ongeveer 30 cm, genoeg voor een dressoir of brede vensterbank.', pid: 'oc_4174003703873538' },
        { id: 'binnen', als: { waar: ['binnen'] }, kop: 'De metalen kerststal van 30 cm', tekst: 'Op een vastgelaste voetplaat, dus hij staat stevig. Leg op een lichte vensterbank of tafel iets onder: het is geroest staal.', pid: 'oc_4174003654639619' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een kerststal?', alineas: [
        'Binnen of buiten. Alle zes zijn volgens de maker weerbestendig en mogen het hele jaar buiten staan. Voor buiten kies je een stal met staven of een zware voetplaat, zodat hij bij wind blijft staan.',
        'Staan, steken of hangen. Een voetplaat is voor tafel, vensterbank, trap of bestrating. Staven zijn voor gras, aarde of een bloembak. Een hanger met een gat is voor de kerstboom of een krans.',
        'Formaat. Kijk naar de centimeters, niet naar de foto. De hanger is 10 cm, de stallen voor binnen rond de 30 cm, en de XL-set heeft een Jozef van 120 cm.',
        'Wat erbij zit. Op de foto\'s staan soms kerstballen, groen of kaarsjes. Die zitten er niet bij: je krijgt de stal of de figuren. Bij de 3D-stal koop je het theelicht los.',
      ] },
      { kop: 'Cortenstaal: wat is dat en geeft het af?', alineas: [
        'Cortenstaal is staal dat een roestlaag vormt. Volgens de maker beschermt die laag het staal, en worden deze stallen al geroest geleverd, zodat je niet hoeft te wachten tot de kleur komt. Buiten wordt de patina met de tijd dieper.',
        'Bij de hanger waarschuwt de maker dat roest kan afgeven op lichte oppervlakken. Bij de andere staat dat niet, maar het is hetzelfde materiaal. Zet een stal op een lichte vensterbank, tafel of tegel daarom op een onderzetter of plankje.',
        'Licht. Een silhouet van staal komt het mooist uit als er licht achter staat, zegt de maker. Een lampje of kaars erachter werpt de figuren als schaduw op de muur. Verlichting zit er niet bij.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar kerststallen en vonden er zes, alle zes van Rostikal, een familiewerkplaats die volgens de maker sinds 2007 in Neunburg vorm Wald werkt. Een metalen kerststal kwam bij de bezoekers van onze advertenties in de winkelwagen. We zetten ze naast elkaar op wat de maker opgeeft: maat, hoe hij staat of hangt, en wat erbij zit. We hebben de stallen niet zelf vastgehad. Daarom staat bij elke keuze wat de maker niet of tegenstrijdig vermeldt.',
    faq: [
      { v: 'Kan een metalen kerststal buiten blijven staan?', a: 'Volgens de maker wel: alle zes zijn van cortenstaal en weerbestendig, ook het hele jaar door. Kies voor buiten een stal met staven of een zware voetplaat, zodat hij bij wind blijft staan.' },
      { v: 'Geeft een cortenstalen kerststal roest af?', a: 'Dat kan. Bij de hanger zegt de maker dat roest kan afgeven op lichte oppervlakken. Zet een stal binnen daarom op een onderzetter of plankje.' },
      { v: 'Zitten er figuren bij de kerststal?', a: 'Bij de stallen voor binnen en buiten zijn de figuren deel van het silhouet. De figurenset bestaat juist uit losse figuren (Maria, Jozef met lantaarn en de kribbe), zonder stal. De XL-set heeft Maria, Jozef en een stal.' },
      { v: 'Welke kerststal is geschikt voor in de tuin?', a: 'Voor een bloembak of klein perk de buitenkerststal van 28 bij 35 cm met staven. Voor een voortuin die opvalt de XL-set met een Jozef van 120 cm, of de figurenset in de grote maat.' },
      { v: 'Hoe verlicht je een metalen kerststal?', a: 'Zet een lampje of kaars erachter: dan vallen de figuren als schaduw op de muur of in het raam. De 3D-stal heeft er een houder voor een theelicht voor. Laat een brandende kaars nooit onbeheerd staan.' },
      { v: 'Is een kerststal een goed cadeau?', a: 'Voor iemand die zijn huis met kerst versiert wel, zeker de stal van 30 cm of de hanger als kleine attentie. Voor wie een klassieke stal met gekleurde beeldjes heeft, is een geroest silhouet misschien niet wat hij zoekt.' },
      { v: 'Wanneer heb ik het in huis?', a: 'De meeste stallen zijn er volgens de winkel in 2 werkdagen, de figurenset in 4. Bij elke stal hierboven staat de verwachte dag. Voor de eerste advent (zondag 29 november 2026) bestel je uiterlijk woensdag 25 november, de figurenset uiterlijk maandag 23 november. Voor kerst uiterlijk donderdag 17 december, de figurenset uiterlijk dinsdag 15 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bijgewerkt: '2026-11-26',
  },
  'wollen-deken': {
    slug: 'wollen-deken',
    titel: 'Wollen deken of plaid: welke kies je?',
    beschrijving: 'Fleece, schapenwol, bouclé of merino met kasjmier: acht dekens en plaids naast elkaar. Wat de maker opgeeft over wol, maat en gebruik, en wat niet.',
    kicker: 'Keuzehulp · plaids en dekens',
    binnenkort: ['kraamcadeau-met-naam'],
    h1: 'Wollen deken of plaid kiezen: welke past bij jou?',
    kort: 'Onze eerste keus voor echte wol is de plaid Verona: volgens de maker 100% Nieuw-Zeelandse wol, effen blauw en voor bank of bed. Wil je vooral iets warms en goedkoops voor op de bank, kies de fleece plaid van 180 bij 130 cm. Ook voor buiten op het terras: de RIO van 100% schapenwol. Voor een dikke, zachte look de bouclé van 80% wol. De Milano bevat volgens de maker merino met kasjmier, maar welke deken het minst kriebelt is niet getest. Voor op bed moet je de maat eerst bevestigen: de beddeken heeft tegenstrijdige maten. Let op: bij de wollen dekens noemt de maker vaak geen maat en geen wasvoorschrift.',
    keuze: [
      { pid: 'oc_4174003429965826', label: 'Goedkoopst en makkelijk', naam: 'Fleece plaid donkerblauw, 180 x 130 cm', waarom: 'Zachte fleece van polyester, 180 bij 130 cm: groot genoeg om je op de bank in te wikkelen. Dezelfde plaid staat ook in rood en terra in de winkel.', beperking: 'Geen wol: fleece is polyester. Het ademend vermogen is niet gemeten. De maker geeft geen wasvoorschrift.' },
      { pid: 'oc_4174003714670593', label: 'Echte wol, rustig', naam: 'Wollen plaid Verona, 100% Nieuw-Zeelandse wol', waarom: 'Volgens de maker 100% Nieuw-Zeelandse wol, voor over de bank of het bed. Effen blauw, een klassiek ontwerp dat bij veel interieurs past.', beperking: 'De maker noemt geen maat en geen gewicht.' },
      { pid: 'oc_4174003725877250', label: 'Ook voor het terras', naam: 'Wollen deken RIO, 100% schapenwol', waarom: '100% schapenwol met een kleurrijk ruitpatroon. Volgens de maker voor binnen op de bank, en ook buiten op het terras bij frisse avonden.', beperking: 'De titel zegt grijs, de beschrijving heeft het over de RIO in groen. De geleverde kleur is onbekend; laat die vóór bestellen bevestigen. Een foto lost dit conflict niet op. Geen maat opgegeven.' },
      { pid: 'oc_4174003724075009', label: 'Dik en zacht', naam: 'Bouclé plaid Paris, ivoor', waarom: 'Bouclé van 80% wol en 20% polyester: de gekrulde draad geeft een dikke, zachte look. Volgens de maker voor binnen en buiten.', beperking: 'Geen pure wol, en ivoor is licht van kleur: minder handig met huisdieren of kleine kinderen op de bank. Geen maat opgegeven.' },
      { pid: 'oc_4174003728695297', label: 'Merino met kasjmier', naam: 'Merino-kasjmier plaid Milano, diepgroen', waarom: '90% merinowol en 10% kasjmier, volgens de maker zijdezacht, licht en ademend. Gemaakt in Oekraïne, met een fijn afgewerkte rand.', beperking: 'Duurder dan gewone wol en geen maat opgegeven. Vezeldiameter en vergelijkende huid- of gewichtstest ontbreken. De makerclaim zijdezacht bewijst niet dat deze plaid bij jou minder kriebelt.' },
      { pid: 'oc_4174003727745025', label: 'Voor de kerstdagen', naam: 'Wollen deken Tartan Noel, rood en groen', waarom: '100% schapenwol met een klassieke tartanruit in rood en groen. De maker noemt wol warm, ademend en vuilafstotend.', beperking: 'Een uitgesproken kerstpatroon; na januari past het niet bij iedereen. Geen maat opgegeven.' },
      { pid: 'oc_4174003715375106', label: 'Voor op bed', naam: 'Merino beddeken, 600 gram per m²', waarom: '80% merinowol en 20% nylon, 600 gram per vierkante meter. Het nylon maakt de deken sterker, zegt de maker.', beperking: 'De titel noemt 200 x 220 cm, de specificatie 140 x 200 cm. De geleverde maat is onbekend. Bestel hem pas voor een bepaald bed nadat de winkel de juiste variant heeft bevestigd.' },
      { pid: 'oc_4174003736772610', label: 'Hotellook op bed', naam: 'Wollen bedloper, 130 x 250 cm', waarom: 'Een loper van 130 bij 250 cm voor over het voeteneind of het hele bed: extra warmte en een opgemaakte hotellook.', beperking: 'De maker schrijft zowel 100% wol als wolmix; de precieze samenstelling is dus niet duidelijk.' },
    ],
    tabelKop: 'Welke deken of plaid past bij jouw situatie?',
    tabel: [
      { situatie: 'Iets warms voor op de bank, klein budget', advies: 'De fleece plaid van 180 bij 130 cm.', pid: 'oc_4174003429965826' },
      { situatie: 'Echte wol, niet te duur', advies: 'Een plaid van 100% Nieuw-Zeelandse wol.', pid: 'oc_4174003714670593' },
      { situatie: 'Ook buiten op het terras', advies: 'Schapenwol, volgens de maker ook voor frisse avonden buiten.', pid: 'oc_4174003725877250' },
      { situatie: 'Een dikke, zachte look', advies: 'Bouclé van 80% wol.', pid: 'oc_4174003724075009' },
      { situatie: 'Wol kriebelt snel bij jou', advies: 'Geen geteste winnaar: vezeldiameter en huidreactie onbekend.', pid: '' },
      { situatie: 'Sfeer met kerst', advies: 'Een tartanruit in rood en groen.', pid: 'oc_4174003727745025' },
      { situatie: 'Extra warmte op bed', advies: 'Merino beddeken, pas na bevestiging van de maat.', pid: 'oc_4174003715375106' },
      { situatie: 'Een opgemaakt bed als in een hotel', advies: 'Een bedloper over het voeteneind.', pid: 'oc_4174003736772610' },
      { situatie: 'Je wilt een deken die zelf verwarmt', advies: 'Niet deze: kijk naar een elektrische deken.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar gebruik je hem het meest?', opties: [['bank', 'Op de bank'], ['bed', 'Op bed'], ['buiten', 'Buiten op terras of balkon']] },
        { k: 'huid', vraag: 'Hoe gaat het met wol en jouw huid?', opties: [['goed', 'Geen probleem'], ['kriebel', 'Wol kriebelt snel'], ['allergie', 'Ik wil wol vermijden, bijvoorbeeld op medisch advies']] },
        { k: 'budget', vraag: 'Wat wil je uitgeven?', opties: [['laag', 'Onder de 30 euro'], ['midden', '45 tot 60 euro'], ['hoog', 'Het mag meer zijn']] },
      ],
      regels: [
        { id: 'allergie', als: { huid: ['allergie'] }, kop: 'Liever geen wol', tekst: 'Wil je wol vermijden, kies dan geen wollen deken op basis van deze gids. De fleece is volgens de maker polyester. We hebben geen allergietest; volg bij een vastgestelde allergie je eigen medische advies.', pid: 'oc_4174003429965826' },
        { id: 'laag', als: { budget: ['laag'] }, kop: 'De fleece plaid', tekst: '180 bij 130 cm, zacht en warm, ruim onder de 30 euro. Volgens de maker polyester; warmte en ademend vermogen zijn niet onderling getest.', pid: 'oc_4174003429965826' },
        { id: 'kriebel', als: { huid: ['kriebel'] }, kop: 'Geen bewezen minst kriebelende deken', tekst: 'De maker noemt de Milano zijdezacht, maar geeft geen vezeldiameter of huidtest. Onderzoek naar fijn merino in kleding is geen test van deze plaid. Kies hem niet op een belofte dat hij niet kriebelt.' },
        { id: 'bed', als: { waar: ['bed'] }, kop: 'Het merino beddeken', tekst: '80% merino en 20% nylon, 600 gram per vierkante meter. Let op: de titel noemt 200 bij 220 cm, de specificatie 140 bij 200 cm. De juiste variant is onbekend; laat de maat vóór bestellen bevestigen. Wil je vooral een mooi opgemaakt bed, kies de bedloper van 130 bij 250 cm.', pid: 'oc_4174003715375106' },
        { id: 'buiten', als: { waar: ['buiten'] }, kop: 'De RIO van schapenwol', tekst: 'Volgens de maker ook voor buiten bij frisse avonden. Dat is geen opgave van regenbestendigheid. De kleur is tegenstrijdig en moet vóór bestellen worden bevestigd.', pid: 'oc_4174003725877250' },
        { id: 'hoog', als: { budget: ['hoog'] }, kop: 'Merino met kasjmier', tekst: '90% merino en 10% kasjmier volgens de maker. Geen vergelijkende meting van zachtheid, gewicht of warmte; de maat ontbreekt.', pid: 'oc_4174003728695297' },
        { id: 'bank', als: { waar: ['bank'] }, kop: 'De Verona van Nieuw-Zeelandse wol', tekst: '100% wol, effen blauw, voor over de bank. Bouclé is een andere structuur; een gemeten verschil in dikte of zachtheid ontbreekt.', pid: 'oc_4174003714670593' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een plaid of wollen deken?', alineas: [
        'Materiaal. Vergelijk de opgegeven vezelpercentages: polyester, 100% wol, een wolmix of merino met kasjmier. Woorden als zacht en ademend komen van de maker. We hebben warmte, huidgevoel en ademend vermogen van deze dekens niet gemeten.',
        'Onderzoek en beperking. Een literatuurreview uit 2017 verbindt prikgevoel onder meer aan grove vezels en bespreekt gunstige bevindingen voor fijn merino in kleding. Dat ondersteunt geen rangorde van deze dekens: vezeldiameter en vergelijkende huidtests ontbreken. Kriebel is ook niet automatisch een allergie. De auteurs melden geen belangenconflicten; financiering van de review is niet vastgesteld.',
        'Maat. Een plaid voor de bank is meestal rond de 130 bij 180 cm, zoals de fleece in deze gids. Bij de wollen dekens van MoST noemt de maker vaak geen maat. Is de maat belangrijk, vraag die dan in de chat voor je bestelt.',
        'Wassen. De makers geven hier geen wasvoorschrift. Wol hoeft weinig gewassen te worden: vaak is een paar uur luchten genoeg. Volg het label dat bij de deken zit.',
        'Stookkosten. Twee makers zeggen dat een wollen deken helpt om stookkosten te besparen. Dat klopt alleen als je de thermostaat ook lager zet; cijfers geven ze niet.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar dekens en plaids en vonden er ruim negentig, bijna allemaal van MoST Blankets (wol) en Mica Decorations (fleece). We kozen acht die samen de belangrijkste keuzes dekken: fleece of wol, bank of bed, dik of licht, en een voor de kerst. We hebben de dekens niet zelf gehad. Bij elke keuze staat wat de maker niet of tegenstrijdig vermeldt.',
    faq: [
      { v: 'Welke wollen plaid is het beste?', a: 'Voor echte wol is de plaid Verona onze eerste keus: volgens de maker 100% Nieuw-Zeelandse wol, effen en voor bank of bed. De maat staat er niet bij. Wil je het zachtst ogende materiaal, kijk naar de Milano met 90% merino en 10% kasjmier; die is duurder en ook niet op huidgevoel getest. Klein budget: de fleece plaid van 180 bij 130 cm, die is van polyester.' },
      { v: 'Wat is warmer, fleece of wol?', a: 'We hebben deze modellen niet op warmte vergeleken. Vezelpercentages en bij de beddeken 600 gram per vierkante meter zijn opgegeven; een materiaalnaam alleen bepaalt geen winnaar.' },
      { v: 'Kriebelt een wollen deken?', a: 'Dat is voor deze modellen niet getest. De review bespreekt het belang van vezeldiameter en fijn merino in kleding; onze makers geven geen vezeldiameter. Merino of kasjmier in de naam garandeert geen bepaald huidgevoel.' },
      { v: 'Wat is een bouclé deken?', a: 'Een deken van gekrulde draad, die dik en zacht oogt. De bouclé in deze gids is 80% wol en 20% polyester.' },
      { v: 'Hoe groot is een plaid?', a: 'Voor de bank meestal rond de 130 bij 180 cm, zoals de fleece plaid hier. Bij de wollen plaids noemt de maker geen maat; vraag die na als het ertoe doet.' },
      { v: 'Hoe was je een wollen deken?', a: 'De makers geven geen wasvoorschrift. Wol hoeft weinig gewassen: vaak is luchten genoeg. Volg het label dat bij de deken zit.' },
      { v: 'Is een wollen deken een goed kerstcadeau?', a: 'Dat hangt af van de ontvanger, de bevestigde maat en het gewenste materiaal. Bij twijfel over huidgevoel kunnen we geen geteste winnaar aanwijzen. De fleece bevat volgens de maker polyester; ook daarvan is geen allergietest beschikbaar.' },
      { v: 'Wanneer heb ik het in huis?', a: 'De fleece is er volgens de winkel in 2 werkdagen, de wollen dekens in 4 tot 5. Bij elke deken hierboven staat de verwachte dag. Voor Sinterklaas bestel je een wollen deken uiterlijk vrijdag 27 november, voor kerst uiterlijk maandag 14 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bronnen: ['wolHuid'],
    bronnenControle: '2026-11-10',
    bijgewerkt: '2026-11-26',
  },
  'kerstkrans': {
    slug: 'kerstkrans',
    titel: 'Kerstkrans voor deur of muur: welke kies je?',
    beschrijving: 'Zeven kerstkransen naast elkaar: rode besjes, dennenappels, wit of besneeuwd, 40 tot 50 cm. Plus wat je nodig hebt om zelf een adventskrans te maken.',
    kicker: 'Keuzehulp · kerstkrans en advent',
    h1: 'Kerstkrans kiezen: welke kleur, welke maat, en kan hij buiten?',
    kort: 'Voor een klassieke rode krans: de rode besjes in 40 of 50 cm, kant-en-klaar. Natuurlijker: een krans met dennenappels van 45 cm. Licht en fris: de witte krans, ook de goedkoopste. Een winterse look met sneeuw: de Belfort van 40 cm. Bij drie van de eerste zes kransen zegt de maker voor binnen; bij de andere is buitengebruik niet bevestigd. Nieuw is de Bodi van 50 cm met bordeauxrode besjes en dennenappels. Die is niet dezelfde als de volledig rode foamkrans van 50 cm. Maak je er een adventskrans van, gebruik dan led-theelichtjes.',
    keuze: [
      { pid: 'oc_4174003400785923', label: 'Klassiek rood', naam: 'Kerstkrans rode besjes, 40 cm', waarom: 'Rode besjes van schuim op een krans van 40 cm, 230 gram, voorgemonteerd. Om op te hangen of plat neer te leggen, en volgens de maker ook als basis voor een kerststukje.', beperking: 'Volgens de maker voor binnen. Grotendeels schuim en papier: geen echte kaarsen erin.' },
      { pid: 'oc_4174003344064513', label: 'Groter, zelfde look', naam: 'Kerstkrans rode besjes, 50 cm', waarom: 'Dezelfde rode besjes op een krans van 50 cm, voor een grote deur of een lege muur. 250 gram, voorgemonteerd.', beperking: 'Ook voor binnengebruik volgens de maker.' },
      { pid: 'oc_4174003352485889', label: 'Warm en natuurlijk', naam: 'Krans Landon, dennenappels met rood', waarom: 'Bruine dennenappels met rode accenten, 45 cm, van kunststof. Volgens de maker voor deuren, muren en andere plekken.', beperking: 'De maker zegt niets over regen. Ook onder een afdak is buitengeschiktheid niet bevestigd. Laat die vóór buitengebruik navragen.' },
      { pid: 'oc_4174003348471809', label: 'Dennenappels, kleurconflict', naam: 'Krans Brant met dennenappels', waarom: 'Een krans met een natuurlijke bruine uitstraling en dennenappels, 45 cm, van kunststof.', beperking: 'De titel noemt een groene krans, de maker beschrijft hem als bruin. De geleverde kleur is onbekend; laat die vóór bestellen bevestigen. Ook buitengebruik is niet bevestigd.' },
      { pid: 'oc_4174003440009217', label: 'Licht en het goedkoopst', naam: 'Krans Hanley, wit met dennenappels', waarom: 'Een witte krans met dennenappels, 45 cm, van kunststof. Een lichte kleur voor een donkerdere achtergrond. Vergelijk de actuele prijs inclusief verzending hierboven.', beperking: 'Wit valt weg tegen een witte deur of muur. Niets over buiten opgegeven.' },
      { pid: 'oc_4174003327549441', label: 'Winterse look', naam: 'Winterkrans Belfort, besneeuwd met rode besjes', waarom: 'Dennentakken met nepsneeuw en rode besjes, 40 cm, 0,4 kilo. Aan een haak, lint of kranshouder, of neergelegd op een tafel.', beperking: 'Volgens de maker voor binnen. De maker zegt niet dat er een haak of lint bij zit.' },
      { pid: 'oc_4174003352977410', label: 'Nieuw: besjes met dennenappels', naam: 'Kerstkrans Bodi, 50 cm met bordeauxrode besjes', waarom: 'Volgens de maker groene takken en bladeren, bordeauxrode besjes en natuurlijke dennenappels. Diameter 50 cm en hoogte 13 cm. Een ander model dan de rode foamkrans van 50 cm.', beperking: 'De maker noemt een voordeur als plek, maar geeft geen regen- of weersbestendigheid op. Ook onder een afdak niet als bewezen buitenkrans behandelen. Geen haak of lint bevestigd.' },
      { pid: 'oc_4174003567198209', label: 'Zelf een adventskrans maken', naam: 'Vier kroontjes als theelichthouder', waarom: 'Vier kroontjes van cortenstaal, 6 cm breed en met spies 15 cm hoog. Steek ze in een krans of in groen en zet er een theelicht in. Na de kerst kunnen ze in een bloempot.', beperking: 'Alleen de kroontjes: geen krans, groen of theelichtjes. In een krans van kunststof of schuim liever led-theelichtjes.' },
      { pid: 'oc_4174003567820801', label: 'De advent tellen', naam: 'Adventcijfers 1 tot 4', waarom: 'Vier cijfers van 7 bij 4 cm uit cortenstaal, met een gaatje om op te hangen. Bind ze aan een glas, tak of zakje: zo telt de krans de zondagen.', beperking: 'Touw of lint zit er niet bij.' },
    ],
    tabelKop: 'Welke kerstkrans past bij jouw situatie?',
    tabel: [
      { situatie: 'Klassiek rood aan deur of muur', advies: 'De rode besjes van 40 cm.', pid: 'oc_4174003400785923' },
      { situatie: 'Grote deur of lege muur', advies: 'Dezelfde rode besjes in 50 cm.', pid: 'oc_4174003344064513' },
      { situatie: 'Bordeauxrode besjes met dennenappels, 50 cm', advies: 'De nieuwe Bodi; buitengebruik is niet bevestigd.', pid: 'oc_4174003352977410' },
      { situatie: 'Natuurlijk, met dennenappels', advies: 'De Landon van 45 cm.', pid: 'oc_4174003352485889' },
      { situatie: 'Licht interieur, klein budget', advies: 'De witte Hanley.', pid: 'oc_4174003440009217' },
      { situatie: 'Winters, met sneeuw', advies: 'De besneeuwde Belfort.', pid: 'oc_4174003327549441' },
      { situatie: 'Zelf een adventskrans maken', advies: 'Een krans plat op tafel met vier kroontjes.', pid: 'oc_4174003567198209' },
      { situatie: 'De vier adventszondagen aftellen', advies: 'De cijfers 1 tot 4.', pid: 'oc_4174003567820801' },
      { situatie: 'Een krans die buiten in de regen hangt', advies: 'Niet deze: de makers noemen binnen of zeggen niets over buiten.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar komt de krans?', opties: [['binnen', 'Binnen, aan deur of muur'], ['afdak', 'Buiten, onder een afdak'], ['open', 'Buiten, in regen en wind']] },
        { k: 'stijl', vraag: 'Welke stijl past bij je?', opties: [['rood', 'Klassiek rood'], ['natuur', 'Natuurlijk, met dennenappels'], ['wit', 'Licht en wit'], ['sneeuw', 'Winters, met sneeuw']] },
        { k: 'kaars', vraag: 'Wil je er lichtjes in, als adventskrans?', opties: [['ja', 'Ja'], ['nee', 'Nee']] },
      ],
      regels: [
        { id: 'open', als: { waar: ['open'] }, kop: 'Liever niet in regen en wind', tekst: 'Bij deze kransen zegt de maker voor binnen, of niets over regen. In de open lucht raden we ze af. Binnen is de aangewezen keuze. Een afdak verandert een binnenkrans niet in een buitenkrans.' },
        { id: 'afdak', als: { waar: ['afdak'] }, kop: 'Ook onder een afdak eerst bevestiging nodig', tekst: 'De rode foamkransen en de Belfort zijn voor binnen opgegeven. Bij Landon, Brant, Hanley en Bodi ontbreekt bevestigde weersbestendigheid. Kies binnen of laat het bedoelde buitengebruik eerst bevestigen.' },
        { id: 'kaars', als: { kaars: ['ja'] }, kop: 'Met led-theelichtjes', tekst: 'Leg een krans plat op tafel en steek de vier kroontjes erin. De kransen zijn van kunststof, schuim en papier: gebruik led-theelichtjes in plaats van echte kaarsen.', pid: 'oc_4174003567198209' },
        { id: 'rood', als: { stijl: ['rood'] }, kop: 'De rode besjes', tekst: '40 cm voor een gewone deur of kleine muur, 50 cm voor een grote deur. Beide voorgemonteerd.', pid: 'oc_4174003400785923' },
        { id: 'natuur', als: { stijl: ['natuur'] }, kop: 'De Landon met dennenappels', tekst: 'Bruine dennenappels met rode accenten, 45 cm. Bij de Brant spreken titel en tekst elkaar tegen over de kleur; laat die eerst bevestigen.', pid: 'oc_4174003352485889' },
        { id: 'wit', als: { stijl: ['wit'] }, kop: 'De witte Hanley', tekst: 'Een witte krans; vergelijk de actuele prijzen hierboven. Tegen een witte deur valt hij weg; kies dan liever een donkere krans.', pid: 'oc_4174003440009217' },
        { id: 'sneeuw', als: { stijl: ['sneeuw'] }, kop: 'De Belfort', tekst: 'Besneeuwde takken met rode besjes, 40 cm. Een meegeleverde haak of lint is niet bevestigd.', pid: 'oc_4174003327549441' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een kerstkrans?', alineas: [
        'Binnen of buiten. Bij de rode foamkransen en de Belfort zegt de maker: voor binnen. Bij Landon, Brant, Hanley en de nieuwe Bodi is weerbestendigheid niet opgegeven. Een voordeur noemen bewijst geen regenbestendigheid; ook onder een afdak eerst het bedoelde gebruik bevestigen.',
        'Maat. 40 cm past op een gewone binnendeur of een kleine muur; 45 tot 50 cm valt op aan een voordeur of boven een dressoir.',
        'Ophangen. Met een kranshaak over de bovenkant van de deur, een lint of een spijkertje. De makers zeggen niet dat er een haak bij zit.',
        'Kaarsen. De rode besjes zijn voor 80 procent schuim en voor 10 procent papier. De NFPA adviseert minstens 30 cm afstand tussen een brandende kaars en brandbaar materiaal. Een echte kaars in deze kransen past daar niet bij; gebruik led-theelichtjes. Dit is algemene brandpreventie, geen test van een krans.',
      ] },
      { kop: 'Zelf een adventskrans maken', alineas: [
        'Leg de krans van 40 cm plat op tafel, steek de vier kroontjes erin met elk een led-theelichtje, en bind de cijfers 1 tot 4 eraan. Elke zondag gaat er een lichtje bij.',
        'De eerste advent is in 2026 op zondag 29 november, de vierde op zondag 20 december.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar kerstkransen en vonden een groep kransen van Mica Decorations, plus adventsdecoratie van Rostikal. We vergelijken zeven kransen: rood, natuurlijk, wit of besneeuwd, 40 tot 50 cm, plus twee adventsonderdelen. De vandaag toegevoegde Bodi is apart gecontroleerd op model en maten. We hebben de kransen niet zelf gehad. Bij elke keuze staat wat de maker niet of tegenstrijdig vermeldt.',
    faq: [
      { v: 'Kan een kerstkrans buiten hangen?', a: 'De rode foamkransen en Belfort zijn voor binnen opgegeven. Bij de andere ontbreekt bevestigde weerbestendigheid. Ook een afdak bewijst niet dat ze buiten kunnen; laat dat eerst bevestigen of hang ze binnen.' },
      { v: 'Welke maat kerstkrans voor de voordeur?', a: '45 tot 50 cm valt goed op aan een voordeur; 40 cm past op een binnendeur of kleine muur.' },
      { v: 'Hoe hang je een kerstkrans op zonder te boren?', a: 'Met een kranshaak over de bovenkant van de deur, of aan een lint dat je aan de binnenkant vastzet. De makers zeggen niet dat er een haak bij zit.' },
      { v: 'Kun je van een kerstkrans een adventskrans maken?', a: 'Ja. Leg hem plat, steek er vier theelichthouders in en tel de zondagen af met de cijfers 1 tot 4. Gebruik led-theelichtjes: deze kransen zijn van kunststof, schuim en papier.' },
      { v: 'Wanneer hang je de kerstkrans op?', a: 'Veel mensen doen dat rond de eerste advent, in 2026 op zondag 29 november, en halen hem weg na Driekoningen op 6 januari.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Alle kransen en de adventsonderdelen zijn er volgens de winkel in 2 werkdagen. Bij elk product hierboven staat de verwachte dag. Voor de eerste advent bestel je uiterlijk woensdag 25 november, voor kerst uiterlijk donderdag 17 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bronnen: ['vuur'],
    bronnenControle: '2026-11-10',
    bijgewerkt: '2026-11-26',
  },
  'vaas-kiezen': {
    slug: 'vaas-kiezen',
    titel: 'Vaas kiezen: voor verse bloemen of droogbloemen?',
    beschrijving: 'Negen vazen naast elkaar: glas, keramiek, riet en bananenvezel. Welke houden water, welke zijn voor droogbloemen, en wat de maker niet vermeldt.',
    kicker: 'Keuzehulp · vazen',
    h1: 'Vaas kiezen: welke houdt water en welke is voor droogbloemen?',
    kort: 'Voor verse bloemen is de glazen Volta Elite door de winkel als geschikt beschreven. Bij de Brenno ontbreekt een expliciete opgave over waterdichtheid. Glas alleen bewijst het bedoelde gebruik niet: de nieuwe Guan van 75 cm wordt juist voor takken en droogbloemen beschreven. Keramiek is mooi, maar bij twee van deze vazen zegt de maker zelf dat keramiek poreus is en niet helemaal waterdicht: zet er dan een glazen of plastic binnenvaas in. De grote vazen van riet en bananenvezel zijn voor droogbloemen en takken, niet voor water.',
    keuze: [
      { pid: 'oc_4174003507085314', label: 'Glas, gebruik met water navragen', naam: 'Handgeblazen glazen vaas Brenno, groen, 23 cm breed', waarom: 'Volgens de maker mondgeblazen glas met een diameter van 23 cm. Kleine luchtbelletjes en verschillen in dikte horen erbij: elke vaas is anders.', beperking: 'De maker noemt geen hoogte, opening of expliciete waterdichtheid. Vraag gebruik met water na. Niet in de vaatwasser: volg de reinigingsinstructie.' },
      { pid: 'oc_4174003504218113', label: 'Zwaar en chic', naam: 'Glazen vaas Volta Elite, donkerbruin, 19 cm breed', waarom: 'Dik mondgeblazen glas waar de kleur tijdens het blazen in komt, volgens de maker zodat die niet vervaagt. Voor verse boeketten, droogbloemen of leeg als decoratie.', beperking: 'Geen hoogte opgegeven en niet voor de vaatwasser. Donker glas laat minder goed zien wanneer het water ververst moet.' },
      { pid: 'oc_4174003426213889', label: 'Smal en goedkoop', naam: 'Keramische vaas Boaz, roze, 30 cm', waarom: 'Handgemaakt keramiek met een bobbelige structuur, 30 cm hoog en 11 cm breed: voor een paar stelen, takken of pluimen.', beperking: 'De maker zegt dat keramiek poreus is en niet helemaal waterdicht. Voor verse bloemen een waterdichte binnenvaas erin; die zit er niet bij.' },
      { pid: 'oc_4174003390201857', label: 'Breed voor op tafel', naam: 'Keramische vaas Pippa, groen, 32 cm', waarom: 'Handgemaakt keramiek in groen-beige, 32 cm hoog en 21 cm breed. Of jouw boeket past hangt ook af van de niet opgegeven opening.', beperking: 'Ook hier noemt de maker een waterdichte voering als iets wat je zelf nodig hebt voor verse bloemen.' },
      { pid: 'oc_4174003316129793', label: 'Blikvanger', naam: 'Geribbelde vaas Altea, goud', waarom: 'Handgemaakt keramiek met ribbels en een goudkleurige afwerking, voor losse bloemen, pluimen of siertakken. Mooi met of zonder bloemen.', beperking: 'De maker noemt geen maten en zegt niets over waterdicht. Geschiktheid voor water is onbekend; laat die bevestigen of controleer of een waterdichte binnenvaas past.' },
      { pid: 'oc_4174003469516802', label: 'Basic, gebruiksgrenzen navragen', naam: 'Matte vaas Tasman, klein', waarom: 'De maker noemt gebruik voor een boeket, een losse steel en als waxinelichthouder. We hebben hittebestendigheid en stabiliteit niet getest.', beperking: 'Geen maat en geen materiaal opgegeven. De titel zegt ivoor, de beschrijving taupe. Laat de juiste kleine variant bevestigen. Kies voor licht een led-theelicht zolang materiaal en gebruiksvoorwaarden voor een echte vlam onbekend zijn.' },
      { pid: 'oc_4174003278561281', label: 'Nieuw: hoge glazen fles voor droogbloemen', naam: 'Blauwe Guan flesvaas van gerecycled glas, 75 cm', waarom: 'Volgens de maker uit Spanje, 100% gerecycled glas, 75 cm hoog en diameter 25 cm. Genoemd voor een tak, pluim of droogbloem.', beperking: 'Gebruik met water, de opening en het reinigen zijn niet opgegeven. Koop hem niet als bewezen waterdichte bloemenvaas op grond van het materiaal alleen.' },
      { pid: 'oc_4174003330154497', label: 'Groot, voor droogbloemen', naam: 'Vaas Loulou van riet met handvatten', waarom: 'Riet en ijzer, 42 cm hoog en 40 cm breed, in warm bruin met zwarte accenten. Op zichzelf een decoratiestuk, of gevuld met droogbloemen.', beperking: 'Van riet: geen water. Niet voor verse bloemen.' },
      { pid: 'oc_4173958203981825', label: 'Hoog, voor takken en pluimen', naam: 'Geweven vaas Sakra van bananenvezel, 56 cm', waarom: 'Handgemaakt en fair trade in Java, van bananenvezel en raffia op een metalen frame. 56 cm hoog, 30 cm breed, 1,5 kilo: een vloervaas voor droogbloemen of palmbladeren.', beperking: 'Geen water. Voor een plant of verse bloemen alleen met een waterdichte binnenvaas, die er niet bij zit.' },
    ],
    tabelKop: 'Welke vaas past bij jouw situatie?',
    tabel: [
      { situatie: 'Een boeket verse bloemen', advies: 'Volta Elite wordt voor verse boeketten beschreven; hoogte en opening nog navragen.', pid: 'oc_4174003504218113' },
      { situatie: 'Verse bloemen, maar je wilt keramiek', advies: 'Keramiek met een glazen binnenvaas erin.', pid: 'oc_4174003390201857' },
      { situatie: 'Een paar losse stelen of takken', advies: 'Een smalle vaas van 30 cm.', pid: 'oc_4174003426213889' },
      { situatie: 'Leeg, als decoratie', advies: 'Een vaas die zelf opvalt.', pid: 'oc_4174003316129793' },
      { situatie: 'Een lichtje in plaats van bloemen', advies: 'Tasman met led-theelicht; echte vlam niet onafhankelijk getest.', pid: 'oc_4174003469516802' },
      { situatie: 'Een hoge glazen fles voor droogbloemen', advies: 'De nieuwe Guan van 75 cm; gebruik met water is onbekend.', pid: 'oc_4174003278561281' },
      { situatie: 'Droogbloemen in de woonkamer', advies: 'Riet of bananenvezel.', pid: 'oc_4174003330154497' },
      { situatie: 'Hoge takken of pampas op de vloer', advies: 'Een vloervaas van 56 cm.', pid: 'oc_4173958203981825' },
      { situatie: 'Een vaas die in de vaatwasser kan', advies: 'Niet deze: de makers zeggen met de hand schoonmaken.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'wat', vraag: 'Wat komt erin?', opties: [['vers', 'Verse bloemen'], ['droog', 'Droogbloemen of takken'], ['leeg', 'Niets, hij staat er zelf mooi']] },
        { k: 'maat', vraag: 'Hoe groot?', opties: [['klein', 'Een paar stelen'], ['boeket', 'Een vol boeket'], ['vloer', 'Groot, op de vloer']] },
        { k: 'vaat', vraag: 'Moet hij in de vaatwasser kunnen?', opties: [['ja', 'Ja'], ['nee', 'Nee, met de hand is goed']] },
      ],
      regels: [
        { id: 'vaat', als: { vaat: ['ja'] }, kop: 'Dan raden we deze vazen af', tekst: 'Bij de glazen vazen zegt de maker: niet in de vaatwasser, met een zacht doekje schoonmaken. Bij keramiek, riet en bananenvezel ligt dat nog meer voor de hand.' },
        { id: 'vers-vloer', als: { wat: ['vers'], maat: ['vloer'] }, kop: 'Een grote vaas voor verse bloemen hebben we hier niet bevestigd', tekst: 'De grote vazen van riet en bananenvezel zijn voor droogbloemen. De Guan is 75 cm hoog maar wordt ook voor droogbloemen beschreven. Een groot boeket met water kunnen we zonder aanvullende specificaties niet aanbevelen.' },
        { id: 'vers-klein', als: { wat: ['vers'], maat: ['klein'] }, kop: 'De smalle Boaz, met een binnenvaas', tekst: '30 cm hoog en 11 cm breed. Keramiek is volgens de maker niet helemaal waterdicht: zet er een smal glas of buisje in.', pid: 'oc_4174003426213889' },
        { id: 'vers', als: { wat: ['vers'] }, kop: 'Volta Elite: voor verse boeketten beschreven', tekst: 'De winkel noemt verse boeketten als gebruik. Hoogte en opening ontbreken; controleer die voordat je een groot boeket koopt. Geen eigen waterdichtheidstest.', pid: 'oc_4174003504218113' },
        { id: 'droog-vloer', als: { wat: ['droog'], maat: ['vloer'] }, kop: 'De Sakra van bananenvezel', tekst: '56 cm hoog, voor pampas, takken of palmbladeren. Geen water erin.', pid: 'oc_4173958203981825' },
        { id: 'droog', als: { wat: ['droog'] }, kop: 'De Loulou van riet', tekst: '42 cm hoog en 40 cm breed, met handvatten. Voor droogbloemen of als decoratiestuk.', pid: 'oc_4174003330154497' },
        { id: 'leeg', als: { wat: ['leeg'] }, kop: 'De geribbelde Altea', tekst: 'Goudkleurig keramiek met ribbels: valt op, ook zonder bloemen.', pid: 'oc_4174003316129793' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een vaas?', alineas: [
        'Waterdicht. Controleer het bedoelde gebruik; materiaal alleen is geen modeltest. Keramiek niet altijd: bij de Boaz en de Pippa zegt de maker zelf dat keramiek poreus is en niet helemaal waterdicht, en dat je voor verse bloemen een waterdichte voering nodig hebt. Riet en bananenvezel zijn alleen voor droogbloemen, of met een waterdichte binnenvaas.',
        'Opening en hoogte. Een smalle vaas houdt een paar stelen rechtop; een brede opening is voor een vol boeket. Er is hier geen vaste maatregel die voor elk boeket past. Een opgegeven diameter is niet automatisch de diameter van de opening; controleer ook de stabiliteit bij hoge stelen.',
        'Schoonmaken. De glazen vazen van Vase The World mogen niet in de vaatwasser: met een zacht doekje en een beetje water. Mondgeblazen glas heeft kleine luchtbelletjes en verschillen in dikte; dat hoort erbij.',
        'Onderhoud en bron. De RHS adviseert schone vazen, het waterpeil controleren en water elke twee tot vier dagen verversen. Dat maakt een bereikbare binnenkant belangrijk. Dit is verzorgingsadvies, geen test van onze vazen. Volg bij het reinigen ook de instructie van de maker.',
        'Maten. Bij een paar vazen noemt de maker geen hoogte of geen materiaal. Dat staat bij de keuze erbij; vraag het in de chat als het voor jou uitmaakt.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar vazen en vonden er ruim tweehonderd, de meeste van Vase The World en Mica Decorations. We kozen er negen die samen de belangrijkste keuzes dekken: glas of keramiek, verse bloemen of droogbloemen, smal, breed of op de vloer. We hebben de vazen niet zelf gehad. Bij elke keuze staat wat de maker niet of tegenstrijdig vermeldt.',
    faq: [
      { v: 'Is een keramische vaas waterdicht?', a: 'Niet altijd. Bij de Boaz en de Pippa zegt de maker dat keramiek poreus is en niet helemaal waterdicht; voor verse bloemen raadt hij een waterdichte voering aan.' },
      { v: 'Welke vaas is het beste voor verse bloemen?', a: 'Volta Elite wordt in de winkel voor verse boeketten beschreven, maar hoogte en opening ontbreken. Glas alleen bewijst geen waterdichtheid: de Guan wordt voor droogbloemen beschreven. Bij keramiek controleer je het bedoelde gebruik en of een binnenvaas past.' },
      { v: 'Welke vaas gebruik je voor droogbloemen?', a: 'Een vaas die geen water hoeft te houden, zoals de Loulou van riet of de Sakra van bananenvezel. Die mogen ook niet nat worden.' },
      { v: 'Kan een glazen vaas in de vaatwasser?', a: 'De glazen vazen in deze gids niet, zegt de maker. Maak ze schoon met een zacht doekje en een beetje water.' },
      { v: 'Hoe groot moet een vaas zijn voor een boeket?', a: 'Dat hangt af van steellengte, opening, gewicht en stabiliteit. Een buitendiameter is geen openingsmaat. Waar hoogte of opening ontbreekt, kun je de pasvorm van een boeket niet vooraf vaststellen.' },
      { v: 'Waarom zitten er luchtbelletjes in het glas?', a: 'Dat komt door het mondblazen. Volgens de maker horen kleine luchtbelletjes en verschillen in dikte erbij; geen twee vazen zijn hetzelfde.' },
      { v: 'Wanneer heb ik het in huis?', a: 'De vazen van Mica Decorations zijn er volgens de winkel in 2 werkdagen, die van Vase The World en Soeji in 3. Bij elke vaas hierboven staat de verwachte dag. Voor Sinterklaas bestel je uiterlijk dinsdag 1 december, voor kerst uiterlijk woensdag 16 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bronnen: ['vaas', 'vuur'],
    bronnenControle: '2026-11-10',
    bijgewerkt: '2026-11-26',
  },
  'kerstdecoratie': {
    slug: 'kerstdecoratie',
    titel: 'Kerstdecoratie 2026: binnen, buiten of rond de boom?',
    beschrijving: 'Acht stukken kerstdecoratie naast elkaar: een smalle kerstboom, een guirlande, een boomrok en cortenstaal voor buiten. Met wat de maker niet zegt.',
    kicker: 'Keuzehulp · kerstdecoratie',
    h1: 'Kerstdecoratie kiezen: wat zet je binnen, en wat kan buiten?',
    kort: 'Voor een smalle vensterbank of schouw: een ijzeren kerstboom van 9 cm breed en 90,5 cm hoog. Voor een dressoir of bureau: een kunstboompje van 45 cm met rode besjes. Rond de kerstboom: een rok van zeegras van 58 cm die de standaard verbergt. Voor buiten zegt in deze gids alleen de maker van het cortenstaal dat het weerbestendig is: het rendier, de staande ster en het kerstbord. Bij de guirlande, de kleine kerstbomen en de discobal is buitengebruik niet opgegeven. Voor kerst bestel je uiterlijk woensdag 16 december.',
    keuze: [
      { pid: 'oc_4174003438927874', label: 'Voor vensterbank of schouw', naam: 'Smalle gouden kerstboom van ijzer, 90,5 cm', waarom: 'Volgens de maker van stevig ijzer met een gehamerd effect dat het licht weerkaatst. 90,5 cm hoog, 17,5 cm lang en 9 cm breed: smal genoeg voor een vensterbank of schouw. Dezelfde boom is er ook in rood.', beperking: 'Meet de hoogte onder je raam of boven de schouw: 90,5 cm is hoog. Buitengebruik is niet opgegeven; zet hem binnen.' },
      { pid: 'oc_4174003439681537', label: 'Klein, voor dressoir of bureau', naam: 'Kunstkerstboompje Ceder met rode besjes, 45 cm', waarom: 'Een kunstboompje van 45 cm hoog en 18 cm breed in een zwart potje van 10 cm. De maker noemt een dressoir, bijzettafel, aanrecht, kantoor of hal. In een mooiere pot of mand wordt het een klein kerststuk.', beperking: 'Geen lichtjes erbij, en een sierpot of mand ook niet.' },
      { pid: 'oc_4174003403096065', label: 'Rond de kerstboom', naam: 'Kerstboomrok van zeegras, off white, 58 cm', waarom: 'Gevlochten zeegras in off white en bruin, 58 cm doorsnee en 26 cm hoog. Hij verbergt de kerstboomstandaard. Dezelfde rok is er ook in zwart en goud.', beperking: 'Je krijgt alleen de rok, geen boom. De maat van de opening binnenin geeft de maker niet op: meet eerst je standaard.' },
      { pid: 'oc_4174002179178498', label: 'Glans in de boom of bij het raam', naam: 'Roze discobal van 20 cm', waarom: 'Spiegeltegels van glas op schuim, 20 bij 20 bij 20 cm. In kerstverlichting of zonlicht verspreidt hij lichtvlekjes door de kamer. Ook in zilver en roze met goud.', beperking: '20 cm is groot voor in de boom en het gewicht staat er niet bij. Hang hem aan een stevige tak, aan het plafond of bij het raam. De tegels zijn van glas: hang hem buiten bereik van kleine kinderen.' },
      { pid: 'oc_4174003569524737', label: 'Klein en ook voor buiten', naam: 'Rendier Rudi van cortenstaal, 6 tot 30 cm', waarom: 'Zes maten. De vier kleine (6 tot 18 cm) hebben een punt om in een bloempot of bloembak te steken, de twee grote (20 en 30 cm) staan op een voetplaat. Volgens de maker handgemaakt en weerbestendig, ook voor het hele jaar buiten.', beperking: 'De prijs hangt af van de maat; die kies je op de productpagina. Cortenstaal roest met opzet: roestwater kan vlekken geven op lichte tegels of hout.' },
      { pid: 'oc_4174003599360002', label: 'Een ster die zelf staat', naam: '3D-kerstster van cortenstaal, 30 of 50 cm', waarom: 'Een dichte ster van 8 tot 10 cm diep die op twee punten staat, zodat je geen haak nodig hebt. 30 cm voor vensterbank of tafel, 50 cm voor voordeur, terras of border. Volgens de maker handgemaakt in Duitsland, voor binnen en buiten.', beperking: 'De maker zegt niets over wind: zet hem buiten beschut of tegen een muur. De prijs verschilt per maat. Ook hier kan roestwater vlekken geven.' },
      { pid: 'oc_4174003690258433', label: 'Welkom bij de voordeur', naam: 'Staand kerstbord van cortenstaal, 71 cm', waarom: 'Een smal bord van 71 cm hoog en 15 cm breed op een voetplaat van 20 bij 15 cm. Volgens de maker weerbestendig, voor naast de voordeur, op de trap of binnen in de hal.', beperking: 'Welke tekst erop staat is niet eenduidig: de Nederlandse omschrijving noemt "Vrolijk Kerstfeest", de beschrijving van de maker "Frohe Weihnachten" (Duits). Laat dat in de chat bevestigen voordat je bestelt.' },
      { pid: 'oc_4174003352190978', label: 'Langs raam of schouw', naam: 'Guirlande Belfort met sneeuw en rode besjes, 178 cm', waarom: 'Dennentakken met nepsneeuw en rode besjes, 178 cm lang, van kunststof (PE). Boven een raam of over de schouw. Uit dezelfde Belfort-reeks als de besneeuwde krans in onze gids over kerstkransen.', beperking: 'De maker noemt ook de gevel, maar geeft geen weerbestendigheid op: buiten is niet bevestigd. Er zit geen verlichting in; wil je een lichtsnoer erdoor, gebruik dan led.' },
    ],
    tabelKop: 'Welke kerstdecoratie past bij jouw plek?',
    tabel: [
      { situatie: 'Smalle vensterbank of schouw', advies: 'De ijzeren kerstboom van 9 cm breed en 90,5 cm hoog.', pid: 'oc_4174003438927874' },
      { situatie: 'Dressoir, bureau of hal', advies: 'Het Ceder-boompje van 45 cm.', pid: 'oc_4174003439681537' },
      { situatie: 'De kerstboomstandaard wegwerken', advies: 'De rok van zeegras van 58 cm; meet eerst je standaard.', pid: 'oc_4174003403096065' },
      { situatie: 'Iets dat opvalt in de boom of bij het raam', advies: 'De discobal van 20 cm, aan een stevige tak.', pid: 'oc_4174002179178498' },
      { situatie: 'Buiten in een bloembak of border', advies: 'Rendier Rudi in een kleine maat met steekpunt.', pid: 'oc_4174003569524737' },
      { situatie: 'Buiten, zonder haak of spijker', advies: 'De staande ster van 50 cm, beschut.', pid: 'oc_4174003599360002' },
      { situatie: 'Naast de voordeur', advies: 'Het kerstbord van 71 cm; laat de tekst eerst bevestigen.', pid: 'oc_4174003690258433' },
      { situatie: 'Groen boven het raam of over de schouw', advies: 'De Belfort-guirlande van 178 cm.', pid: 'oc_4174003352190978' },
      { situatie: 'Kerstverlichting', advies: 'Niet in deze gids: lichtjes hebben we hier niet vergeleken.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar komt het?', opties: [['binnen', 'Binnen, op vensterbank, kast of schouw'], ['boom', 'In of rond de kerstboom'], ['buiten', 'Buiten, in de tuin of bij de voordeur']] },
        { k: 'stijl', vraag: 'Welke stijl past bij je?', opties: [['natuur', 'Landelijk en natuurlijk'], ['glans', 'Glans en goud'], ['sneeuw', 'Winters, met sneeuw en rode besjes']] },
        { k: 'kind', vraag: 'Lopen er kleine kinderen of huisdieren rond?', opties: [['ja', 'Ja'], ['nee', 'Nee']] },
      ],
      regels: [
        { id: 'buiten-sneeuw', als: { waar: ['buiten'], stijl: ['sneeuw'] }, kop: 'De sneeuwlook binnen, cortenstaal buiten', tekst: 'Bij de besneeuwde guirlande is buitengebruik niet opgegeven: hang hem binnen boven het raam. Voor buiten zegt in deze gids alleen de maker van het cortenstaal dat het weerbestendig is, zoals rendier Rudi.', pid: 'oc_4174003569524737' },
        { id: 'buiten-glans', als: { waar: ['buiten'], stijl: ['glans'] }, kop: 'Glans voor buiten hebben we hier niet', tekst: 'De discobal en de gouden kerstboom zijn niet voor buiten opgegeven. De staande ster van cortenstaal glanst niet, maar kan volgens de maker wel buiten staan.', pid: 'oc_4174003599360002' },
        { id: 'buiten', als: { waar: ['buiten'] }, kop: 'De staande ster of het rendier', tekst: 'Cortenstaal is volgens de maker weerbestendig. De ster van 50 cm voor bij de voordeur, Rudi in een kleine maat in de bloembak. Zet ze niet op lichte tegels: roestwater kan vlekken geven.', pid: 'oc_4174003599360002' },
        { id: 'boom-kind', als: { waar: ['boom'], kind: ['ja'] }, kop: 'De boomrok, en geen glazen bal laag in de boom', tekst: 'De discobal heeft tegels van glas; hang hem hoog of laat hem weg. De rok van zeegras werkt de standaard weg en heeft geen glas.', pid: 'oc_4174003403096065' },
        { id: 'boom-glans', als: { waar: ['boom'], stijl: ['glans'] }, kop: 'De discobal van 20 cm', tekst: 'Spiegeltegels die het licht van je kerstverlichting door de kamer strooien. Hang hem aan een stevige tak: het gewicht staat er niet bij.', pid: 'oc_4174002179178498' },
        { id: 'boom', als: { waar: ['boom'] }, kop: 'De kerstboomrok van zeegras', tekst: 'Gevlochten zeegras, 58 cm doorsnee, verbergt de standaard. Meet eerst of je standaard erin past.', pid: 'oc_4174003403096065' },
        { id: 'binnen-glans', als: { waar: ['binnen'], stijl: ['glans'] }, kop: 'De smalle gouden kerstboom', tekst: 'Gehamerd ijzer dat het licht weerkaatst, 9 cm breed en 90,5 cm hoog. Meet eerst de hoogte onder je raam.', pid: 'oc_4174003438927874' },
        { id: 'binnen-sneeuw', als: { waar: ['binnen'], stijl: ['sneeuw'] }, kop: 'De Belfort-guirlande', tekst: 'Dennentakken met nepsneeuw en rode besjes, 178 cm, boven het raam of over de schouw. Staan er kaarsen op de schouw, houd ze dan op afstand.', pid: 'oc_4174003352190978' },
        { id: 'binnen', als: { waar: ['binnen'] }, kop: 'Het Ceder-boompje van 45 cm', tekst: 'Een klein kunstboompje met rode besjes voor een dressoir, bureau of hal. Zet het in een mand of mooie pot.', pid: 'oc_4174003439681537' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij kerstdecoratie?', alineas: [
        'Binnen of buiten. In deze gids zegt alleen de maker van het cortenstaal, Rostikal, dat het weerbestendig is en het hele jaar buiten kan. Bij de stukken van Mica Decorations en de discobal van Housevitamin is buitengebruik niet opgegeven. Dat een tekst de gevel of de voordeur noemt, bewijst nog niet dat iets tegen regen kan.',
        'Cortenstaal. Dat roest met opzet: er komt een bruine laag op die volgens de maker in de loop van de tijd verandert. Regen kan roestwater geven dat vlekken maakt op lichte tegels, natuursteen of hout. Zet het in de aarde, in een bak of op een ondergrond die mag verkleuren.',
        'Maten. Meet voordat je bestelt: de smalle kerstboom is 90,5 cm hoog, de guirlande 178 cm lang, de boomrok 58 cm breed. Bij de boomrok staat de maat van de opening er niet bij.',
        'Licht en kaarsen. Bij geen van deze stukken zit verlichting. Wil je lichtjes in de guirlande of rond de boom, gebruik dan led. De NFPA adviseert minstens 30 cm afstand tussen een brandende kaars en alles wat kan branden; houd kaarsen op de schouw dus uit de buurt van de guirlande. Dit is algemene brandpreventie, geen test van deze producten.',
      ] },
      { kop: 'Wanneer zet je de kerstversiering neer?', alineas: [
        'In Nederland wachten veel mensen tot na Sinterklaas op 5 december. Anderen beginnen met de eerste advent, in 2026 op zondag 29 november. Opruimen gebeurt vaak rond Driekoningen, 6 januari.',
        'Mica Decorations en Rostikal leveren volgens de winkel in 2 werkdagen, Housevitamin in 3. Voor de eerste advent bestel je uiterlijk dinsdag 24 november, voor het weekend van 5 en 6 december uiterlijk dinsdag 1 december, voor kerst uiterlijk woensdag 16 december.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar kerstdecoratie en vonden ruim honderd stukken, vooral van Mica Decorations, Rostikal en Housevitamin. Kerstballen, kerstkransen en kerststallen hebben een eigen gids; hier gaat het om de rest: kleine kerstbomen, een boomrok, een guirlande, een discobal en decoratie voor buiten. We kozen acht stukken die samen de belangrijkste plekken dekken. We hebben ze niet zelf gehad. Bij elke keuze staat wat de maker niet of tegenstrijdig vermeldt.',
    faq: [
      { v: 'Welke kerstdecoratie kan buiten staan?', a: 'In deze gids alleen het cortenstaal van Rostikal: rendier Rudi, de staande ster en het kerstbord. Die maker noemt ze weerbestendig. Bij de guirlande, de kleine kerstbomen en de discobal is buitengebruik niet opgegeven.' },
      { v: 'Geeft cortenstaal roestvlekken?', a: 'Dat kan. Cortenstaal roest met opzet en regen kan roestwater geven. Zet het in de aarde of in een bak, of op een ondergrond die mag verkleuren.' },
      { v: 'Wat is een kerstboomrok?', a: 'Een rok of mand rond de voet van de kerstboom die de standaard verbergt. Deze van zeegras is 58 cm breed en 26 cm hoog. Meet eerst of je standaard erin past.' },
      { v: 'Welke kerstdecoratie past in een kleine ruimte?', a: 'Een smalle kerstboom van 9 cm breed voor de vensterbank, of het Ceder-boompje van 45 cm op een dressoir of bureau.' },
      { v: 'Wanneer zet je de kerstversiering neer?', a: 'Veel mensen in Nederland na Sinterklaas op 5 december, anderen bij de eerste advent op zondag 29 november 2026. Opruimen gebeurt vaak rond Driekoningen op 6 januari.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Mica Decorations en Rostikal leveren volgens de winkel in 2 werkdagen, Housevitamin in 3. Bij elk product hierboven staat de verwachte dag. Voor kerst bestel je uiterlijk woensdag 16 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    bronnen: ['vuur'],
    bronnenControle: '2026-11-11',
    bijgewerkt: '2026-11-26',
  },
  'serviesset': {
    slug: 'serviesset',
    titel: 'Serviesset voor 4 personen: welke past bij jou?',
    beschrijving: 'Zeven serviessets van steengoed en keramiek naast elkaar: wat zit erin, wat mag in vaatwasser, magnetron en oven, en wat de maker niet vermeldt.',
    kicker: 'Keuzehulp · servies',
    h1: 'Serviesset kiezen: welk servies voor 4 personen past bij jou?',
    kort: 'Wil je in één keer dekken voor vier, met mokken erbij: Racco en Tabo bevatten volgens de maker 4 dinerborden, 4 kleine borden, 4 kommen en 4 mokken. Ozzu telt 16 delen, maar de verdeling is niet opgegeven. Strak en rustig is Racco (antraciet of beige), rustiek en handgemaakt is Tabo (groen of zwart, met maten opgegeven; ovengebruik is niet bevestigd). Het voordeligst is de off-white Ozzu, maar daar staan geen maten bij. Zoek je grote borden en geen mokken, dan is de Ddoria van EDDA er in sets van 8 tot 40 delen. Voor ontbijt of brunch is er de Ddoria-brunchset met kleine borden, kommen en mokken. Alles wat hier staat mag volgens de maker in de vaatwasser en de magnetron.',
    keuze: [
      { pid: 'oc_4174003336871938', label: 'Licht en voordelig', naam: 'Serviesset Ozzu, off-white, 16-delig', waarom: 'Steengoed in een gebroken wit dat bij bijna elke tafel past. 16 delen met borden, mokken en kommen. Volgens de maker vaatwasser- en magnetronbestendig.', beperking: 'De maker geeft geen maten van borden, kommen of mokken en zegt niet hoeveel van elk erin zit. De winkel meldt nog maar weinig op voorraad.' },
      { pid: 'oc_4174003357499393', label: 'Strak en donker', naam: 'Serviesset Racco, antraciet, 16-delig', waarom: '100% steengoed in donkergrijs, rond en effen. 4 dinerborden, 4 ontbijtborden, 4 mokken en 4 kommen voor vier personen. Vaatwasser- en magnetronbestendig, 2 jaar garantie volgens de maker.', beperking: 'Geen maten per onderdeel; alleen de doos (31 x 29 x 29 cm, 8,17 kg) staat erbij. Over de oven zegt de maker niets.' },
      { pid: 'oc_4174003345670145', label: 'Warm en mat', naam: 'Serviesset Racco, beige met oranje rand, 16-delig', waarom: 'Dezelfde Racco-set in warm beige met een dun oranje randje en een matte afwerking. 4 dinerborden, 4 ontbijtborden, 4 mokken en 4 schaaltjes. Volgens de maker vaatwasser- en magnetronbestendig.', beperking: 'Ook hier geen maten per onderdeel en niets over de oven. Slijtage en bestekstrepen zijn niet getest; de afwerking is geen bewijs voor een bepaalde levensduur.' },
      { pid: 'oc_4174003276759042', label: 'Rustiek en handgemaakt', naam: 'Serviesset Tabo, groen met bruin, 16-delig', waarom: 'Handgemaakt keramiek, elk stuk een beetje anders. Wel met maten: dinerbord 26 cm, klein bord 20,5 cm, kom 15 cm breed en 8 cm hoog, mok 10,5 cm hoog. Vaatwasser en magnetron volgens de maker. Hittebestendig tot 180 °C wordt genoemd, maar ovengebruik is niet expliciet bevestigd.', beperking: 'Handgemaakt betekent kleine verschillen in kleur en vorm; wie strak gelijk servies wil, kiest beter Racco. Een dinerbord van 26 cm is wat kleiner dan de Ddoria van 28,5 cm.' },
      { pid: 'oc_4174003277299713', label: 'Rustiek in zwart', naam: 'Serviesset Tabo, zwart, 16-delig', waarom: 'De Tabo-set in zwart keramiek: 4 dinerborden van 26 cm, 4 kleine borden van 20,5 cm, 4 kommen en 4 mokken. Handgemaakt, vaatwasser en magnetron volgens de maker. De vermelde hittebestendigheid van 180 °C bevestigt op zichzelf geen ovengebruik.', beperking: 'We hebben kalksporen, vingerafdrukken en slijtage van dit model niet getest. Er staan maar twee foto\'s bij, dus je ziet minder van de afwerking.' },
      { pid: 'oc_4174004737720321', label: 'Grote borden, zonder mokken', naam: 'Steengoed servies Ddoria van EDDA, 8 tot 40 delig', waarom: 'Grijs steengoed met een glanzende bovenkant en matte onderkant, kleur en glazuur met de hand aangebracht. Groot bord 28,5 cm, klein bord 21,5 cm, kom 13,5 cm, schaal 22 cm. Vaatwasser, magnetron en oven tot 180 °C.', beperking: 'In deze set zitten borden, schalen en kommen, geen mokken. De prijs hangt af van het aantal delen dat je kiest; kijk bij de winkel welke set je bestelt.' },
      { pid: 'oc_4174004737409025', label: 'Voor ontbijt en brunch', naam: 'Steengoed brunchset Ddoria van EDDA, 12 tot 24 delig', waarom: 'Kleine borden van 21,5 cm, kommen van 13,5 cm en mokken van 0,35 liter, in sets voor 4, 6 of 8 personen. Steengoed met handmatig aangebracht glazuur; vaatwasser en magnetron zijn opgegeven. Ovengebruik is voor deze brunchvariant niet bevestigd.', beperking: 'Geen dinerborden: voor het avondeten heb je de Ddoria-borden of een andere set nodig. De prijs hangt af van het aantal delen.' },
    ],
    tabelKop: 'Welke serviesset past bij jouw tafel?',
    tabel: [
      { situatie: 'Eerste eigen huis, licht en voordelig', advies: 'De off-white Ozzu; vraag de maten na als je kast krap is.', pid: 'oc_4174003336871938' },
      { situatie: 'Modern en rustig, donker', advies: 'Racco in antraciet.', pid: 'oc_4174003357499393' },
      { situatie: 'Warm en mat', advies: 'Racco in beige met oranje rand.', pid: 'oc_4174003345670145' },
      { situatie: 'Landelijk, elk stuk anders', advies: 'Tabo in groen of zwart.', pid: 'oc_4174003276759042' },
      { situatie: 'Ook ovenschotels opdienen', advies: 'De Ddoria-dinerset noemt expliciet ovengebruik tot 180 °C; volg de productinstructie.', pid: 'oc_4174004737720321' },
      { situatie: 'Grote borden, mokken heb je al', advies: 'Ddoria van EDDA, borden van 28,5 cm.', pid: 'oc_4174004737720321' },
      { situatie: 'Brunch of ontbijt voor 4 tot 8', advies: 'De Ddoria-brunchset.', pid: 'oc_4174004737409025' },
      { situatie: 'Kerstservies met print', advies: 'Niet in deze gids: deze sets zijn effen en voor het hele jaar.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'wat', vraag: 'Wat zoek je?', opties: [['compleet', 'Alles voor 4: borden, kommen en mokken'], ['borden', 'Vooral borden, mokken heb ik al'], ['brunch', 'Voor ontbijt of brunch']] },
        { k: 'stijl', vraag: 'Welke stijl past bij je?', opties: [['strak', 'Strak en effen'], ['rustiek', 'Rustiek, elk stuk anders']] },
        { k: 'oven', vraag: 'Wil je er ook mee in de oven?', opties: [['ja', 'Ja'], ['nee', 'Nee']] },
      ],
      regels: [
        { id: 'brunch-oven', als: { wat: ['brunch'], oven: ['ja'] }, kop: 'Ovengebruik van de brunchset eerst bevestigen', tekst: 'Bij deze brunchvariant staat geen expliciete ovenopgave. De ovenvermelding van de Ddoria-dinerset geldt niet automatisch voor de brunchset.' },
        { id: 'brunch', als: { wat: ['brunch'] }, kop: 'De Ddoria-brunchset', tekst: 'Kleine borden, kommen en mokken voor 4, 6 of 8 personen. Geen dinerborden. Ovengebruik van deze brunchvariant is niet bevestigd.', pid: 'oc_4174004737409025' },
        { id: 'borden', als: { wat: ['borden'] }, kop: 'Ddoria van EDDA', tekst: 'Grote borden van 28,5 cm, kleine borden, schalen en kommen, zonder mokken. Kies zelf het aantal delen.', pid: 'oc_4174004737720321' },
        { id: 'oven', als: { oven: ['ja'] }, kop: 'Ovengebruik: Ddoria-dinerset', tekst: 'Alleen de Ddoria-dinerset noemt hier expliciet ovengebruik tot 180 °C. Bij Racco en Ozzu ontbreekt dat; bij Tabo is alleen hittebestendigheid genoemd. Volg ook bij Ddoria de productinstructie.', pid: 'oc_4174004737720321' },
        { id: 'strak', als: { stijl: ['strak'] }, kop: 'Racco in antraciet of beige', tekst: 'Effen steengoed, 4 dinerborden, 4 ontbijtborden, 4 mokken en 4 kommen. Licht en voordeliger: de off-white Ozzu, al staan daar geen maten bij.', pid: 'oc_4174003357499393' },
        { id: 'rustiek', als: { stijl: ['rustiek'] }, kop: 'Tabo in groen of zwart', tekst: 'Handgemaakt keramiek met maten erbij, dinerbord 26 cm. Ovengebruik is niet bevestigd. Kleine verschillen in kleur en vorm horen erbij.', pid: 'oc_4174003276759042' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een serviesset?', alineas: [
        'Wat zit erin. Bij Racco en Tabo is de verdeling voor vier personen opgegeven: 4 dinerborden, 4 kleine borden, 4 kommen en 4 mokken. Voor Ozzu zijn alleen 16 delen en de soorten genoemd; de aantallen per soort ontbreken. Bij de Ddoria van EDDA zijn het borden, schalen en kommen, zonder mokken. Tel dus na wat je nodig hebt.',
        'Maat van het bord. Bij Tabo is het dinerbord 26 cm, bij Ddoria 28,5 cm. Bij Racco en Ozzu staat de maat er niet bij. Meet je kast en vaatwasser als je ruimte krap is.',
        'Steengoed of keramiek. Steengoed is keramiek dat heet gebakken wordt en daardoor stevig en weinig poreus is. De makers hier noemen alle sets geschikt voor vaatwasser en magnetron; alleen de Ddoria-dinerset noemt expliciet de oven tot 180 °C. Tabo noemt hittebestendigheid, zonder expliciet ovengebruik. De brunchvariant erft de ovenopgave van de dinerset niet. Staat er niets over de oven, gebruik het daar dan niet voor.',
        'Handgemaakt. Bij Tabo en Ddoria is elk stuk een beetje anders in kleur en glazuur. Dat is zo bedoeld, maar wie strak gelijk servies wil, kiest effen sets als Racco. De NVWA adviseert bij servies altijd het etiket en de gebruiksaanwijzing te volgen. Dat is algemeen advies, geen test van deze sets.',
      ] },
      { kop: 'Veiligheidswaarschuwing: controleer model, kleur en batch', alineas: ['De NVWA publiceerde op 17 mei 2024 een waarschuwing voor acht blauwe Racco-artikelen uit batch 51/23/EM, verkocht via Karwei vanaf februari 2024, wegens te veel kobalt. De waarschuwing adviseert die artikelen niet te gebruiken. De twee geselecteerde Racco-sets hier zijn antraciet en beige; dit is geen bewijs dat die onder dezelfde waarschuwing vallen, maar evenmin een test van hun veiligheid. Artikel- en batchnummer van je geleverde servies moet je apart controleren. Bij een overeenkomst met de waarschuwing: niet gebruiken.'] },
      { kop: 'Op tijd voor de feestdagen', alineas: [
        'Mica Decorations levert volgens de winkel in 2 werkdagen, EDDA in 3. Voor het weekend van Sinterklaas op 5 december bestel je Mica uiterlijk dinsdag 1 december en EDDA uiterlijk maandag 30 november. Voor het kerstdiner bestel je uiterlijk woensdag 16 december.',
        'Een serviesset als cadeau? Bij Kadoly heb je 14 dagen na ontvangst om terug te sturen, met een retourlabel.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar servies en vonden ruim 150 borden, kommen, mokken en schalen, vooral van Aulica, Mica Decorations en EDDA. Voor deze gids namen we alleen complete sets, zodat je in één keer kunt dekken. We kozen op wat de maker opgeeft: wat erin zit, materiaal, maten en of het in vaatwasser, magnetron en oven mag. We hebben de sets niet zelf vastgehad. De grijze Racco lieten we weg, omdat titel en tekst elkaar daar tegenspreken: steengoed in de titel, aardewerk in de beschrijving.',
    faq: [
      { v: 'Wat zit er in een 16-delige serviesset voor 4 personen?', a: 'Bij Racco en Tabo van Mica Decorations: 4 dinerborden, 4 kleine borden, 4 kommen en 4 mokken. Bij de Ddoria van EDDA zijn het 4 grote borden, 4 kleine borden, 4 schalen en 4 kommen, zonder mokken.' },
      { v: 'Welke serviesset mag in de vaatwasser?', a: 'Alle zeven sets in deze gids zijn volgens de maker vaatwasser- en magnetronbestendig.' },
      { v: 'Welk servies mag in de oven?', a: 'Alleen de Ddoria-dinerset noemt expliciet ovengebruik tot 180 °C. Bij Tabo is hittebestendigheid genoemd; dat bevestigt geen ovengebruik. Bij Racco, Ozzu en de Ddoria-brunchvariant is ovengebruik niet bevestigd.' },
      { v: 'Wat is het verschil tussen steengoed en keramiek?', a: 'Steengoed is een soort keramiek die op hoge temperatuur gebakken wordt en daardoor stevig en weinig poreus is. Racco, Ozzu en Ddoria zijn steengoed, Tabo is keramiek. Kijk voor gebruik altijd naar wat de maker opgeeft.' },
      { v: 'Is handgemaakt servies elk stuk anders?', a: 'Ja. Bij Tabo en Ddoria zeggen de makers dat kleur en glazuur per stuk verschillen. Dat hoort erbij en is geen fout.' },
      { v: 'Wanneer heb ik het in huis?', a: 'Mica Decorations levert volgens de winkel in 2 werkdagen, EDDA in 3. Bij elk product hierboven staat de verwachte dag. Voor kerst bestel je uiterlijk woensdag 16 december.' },
      { v: 'Kan ik het terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    alleSchemaVolledig: true,
    bronnen: ['servies', 'raccoWaarschuwing'],
    bronnenControle: '2026-11-11',
    bijgewerkt: '2026-11-26',
  },
  'bloempot-binnen': {
    slug: 'bloempot-binnen',
    titel: 'Bloempot voor binnen: welke maat en welke pot kies je?',
    beschrijving: 'Zeven bloempotten voor kamerplanten naast elkaar: maat, materiaal, op poten of niet, en wat de maker niet zegt over een gat in de bodem.',
    kicker: 'Keuzehulp · bloempotten en plantenbakken',
    h1: 'Bloempot voor binnen kiezen: welke maat en welke pot past?',
    kort: 'Meet eerst de doorsnede van het kweekpotje van je plant en kies een bloempot die iets ruimer is. Voor een middelgrote kamerplant als een monstera of sanseveria noemt de maker de Benson pot van 26 cm. Voor een grotere plant kun je Lux (33 cm hoog, 31,5 cm breed) of Benson (32 cm breed) bekijken, maar de binnenmaat en passende kweekpot moeten eerst worden bevestigd. Wil je twee planten op hoogte, kies een set op standaard: Dione in bruin of Donau in geel. Voor balkon of terras is de Doppio op poten gemaakt. Een afvoergat en lekdichtheid zijn niet bevestigd. Gebruik een passende kweekpot met afvoergaten, laat die na water geven uitlekken en controleer of de buitenpot je vloer beschermt.',
    keuze: [
      { pid: 'oc_4174003434799105', label: 'Voor monstera of sanseveria', naam: 'Benson bloempot metaal, 26 cm', waarom: 'Metalen pot met een industriële look, 24 cm hoog en 26 cm breed. De maker noemt hem zelf geschikt voor kamerplanten als de monstera en de sanseveria.', beperking: 'De titel zegt lichtgrijs, de tekst van de maker noemt donkerbruin. De geleverde kleur is onbekend; laat de juiste variant vóór bestellen bevestigen. Een foto lost het conflict niet op. Of er een gat in de bodem zit, staat er niet bij.' },
      { pid: 'oc_4174003310346241', label: 'Grote kamerplant, stoer', naam: 'Benson bloempot metaal, 32 cm', waarom: 'Dezelfde Benson in een grotere maat: 27 cm hoog en 32 cm breed, lichtgrijs met donkere details. Volgens de maker ook in andere maten en kleuren.', beperking: 'Niet gezegd of de pot waterdicht is of een gat heeft. Een binnenpot met gaten helpt de plant afwateren, maar voorkomt geen lekkage uit een onbekende buitenpot. Laat lekdichtheid vóór plaatsing op een kwetsbare vloer bevestigen.' },
      { pid: 'oc_4174003491749889', label: 'Statement naast de bank', naam: 'Lux bloempot lichtbruin', waarom: 'Hoog en rond, 33 cm hoog en 31,5 cm breed, met ribbels in de voet. De maker ziet hem op de vloer naast de bank of op een dressoir.', beperking: 'De maker noemt het materiaal niet en zegt niets over een gat of waterdicht zijn.' },
      { pid: 'oc_4174003463553026', label: 'Twee planten, warm bruin', naam: 'Dione bloempotten op standaard, set van 2', waarom: 'Twee metalen potten in twee tinten bruin: klein 25 cm hoog en 23 cm breed, groot 35 cm hoog en 26 cm breed. Volgens de maker waterbestendig en bedoeld voor binnen.', beperking: 'Waterbestendig zegt niet dat er geen water uit kan lekken als je te veel geeft. Gat in de bodem niet genoemd.' },
      { pid: 'oc_4174003489996801', label: 'Kleur en hoogte', naam: 'Donau bloempotten op standaard geel, set van 2', waarom: 'Twee gele metalen potten op een standaard: klein 29 cm hoog en 19,5 cm breed, groot 45 cm hoog en 22 cm breed. Voor woonkamer, hal of eetkamer.', beperking: 'Smaller dan de andere potten, dus voor kleinere planten. Controleer de actuele voorraad bij bestellen; een eerdere lage voorraad is geen vaste productspecificatie.' },
      { pid: 'oc_4174003502546945', label: 'Met uitneembare binnenpot', naam: 'Fiberstone plantenpot taupe met binnenpot', waarom: 'Volgens de maker licht fiberstone met een binnenpot die je eruit tilt om de plant te wisselen of water te geven. Voor binnen en buiten; voor buiten boor je volgens de maker zelf een gat in de bodem.', beperking: 'De maker noemt geen maten. Vraag de binnenmaat, bruikbare diepte en openingsmaat vóór bestellen na. Die kun je niet betrouwbaar uit een foto afleiden. Afvoergaten in de meegeleverde binnenpot zijn niet opgegeven. De duurste van deze rij.' },
      { pid: 'oc_4174003462815745', label: 'Voor balkon of terras', naam: 'Doppio bloempot op poten antraciet', waarom: 'Van gerecycled plastic, licht en makkelijk te verplaatsen, 18,5 cm hoog en 33 cm breed op pootjes. Volgens de maker weerbestendig.', beperking: 'De maker bedoelt hem voor buiten en voor kleinere planten: hij is laag. Of hij tegen vorst kan, staat er niet bij.' },
    ],
    tabelKop: 'Welke bloempot past bij jouw plant?',
    tabel: [
      { situatie: 'Monstera of sanseveria van gemiddelde maat', advies: 'De Benson van 26 cm, met de plant in zijn kweekpot.', pid: 'oc_4174003434799105' },
      { situatie: 'Grote kamerplant op de vloer', advies: 'Lux of Benson bekijken, maar eerst binnenmaat, kweekpot en stabiliteit controleren.', pid: 'oc_4174003491749889' },
      { situatie: 'Twee planten bij elkaar op hoogte', advies: 'Een set op standaard: Dione in bruin.', pid: 'oc_4174003463553026' },
      { situatie: 'Kleur in de hal of eetkamer', advies: 'Donau in geel, voor kleinere planten.', pid: 'oc_4174003489996801' },
      { situatie: 'Vaak van plant wisselen', advies: 'Een pot met uitneembare binnenpot.', pid: 'oc_4174003502546945' },
      { situatie: 'Balkon of terras', advies: 'De Doppio op poten, weerbestendig volgens de maker.', pid: 'oc_4174003462815745' },
      { situatie: 'Orchidee in een potje van 9 of 12 cm', advies: 'Kijk in onze gids over sierpotten voor een orchidee: deze potten zijn te groot.', pid: '' },
      { situatie: 'Grote of topzware vloerplant', advies: 'Geen bevestigde keuze zonder binnenmaat, wortelkluit en stabiliteit te controleren.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar komt de plant te staan?', opties: [['binnen', 'Binnen'], ['buiten', 'Op balkon of terras']] },
        { k: 'maat', vraag: 'Hoe groot is de plant?', opties: [['klein', 'Klein, op een tafel of kast'], ['middel', 'Middelgroot, zoals een monstera of sanseveria'], ['groot', 'Groot, een boompje van meer dan een meter'], ['orchidee', 'Een orchidee']] },
        { k: 'wens', vraag: 'Wat is belangrijk?', opties: [['strak', 'Rustig en stoer'], ['hoogte', 'Plant op hoogte, op een standaard'], ['wissel', 'Makkelijk plant wisselen'], ['maakt', 'Maakt niet uit']] },
      ],
      regels: [
        { id: 'groot', als: { maat: ['groot'] }, kop: 'Eerst kluit, binnenmaat en stabiliteit controleren', tekst: 'Planthoogte alleen bepaalt de passende pot niet. De binnenmaat en draagkracht ontbreken; bij Fiberstone ontbreken ook de buitenmaten. We kunnen voor een topzware plant geen passende, stabiele keuze bevestigen zonder die gegevens.' },
        { id: 'orchidee', als: { maat: ['orchidee'] }, kop: 'Kies een sierpot voor een orchidee', tekst: 'Een orchidee staat meestal in een potje van 9 of 12 cm. Deze bloempotten zijn daar te groot voor. In onze gids over sierpotten voor een orchidee staan potten op die maat.' },
        { id: 'buiten', als: { waar: ['buiten'] }, kop: 'De Doppio op poten', tekst: 'Gemaakt voor buiten, weerbestendig en licht volgens de maker. Hij is laag (18,5 cm), dus voor kleinere planten. Of hij vorst aankan, zegt de maker niet: zet hem in de winter liever binnen.', pid: 'oc_4174003462815745' },
        { id: 'wissel', als: { wens: ['wissel'] }, kop: 'Fiberstone met uitneembare binnenpot', tekst: 'Je tilt de binnenpot eruit om water te geven of van plant te wisselen. De maker noemt geen maten: vraag binnenmaat, diepte en opening op vóór bestellen. Afmetingen uit een foto afleiden is niet betrouwbaar.', pid: 'oc_4174003502546945' },
        { id: 'hoogte-klein', als: { wens: ['hoogte'], maat: ['klein'] }, kop: 'Donau op standaard in geel', tekst: 'Twee smalle potten op een standaard, 19,5 en 22 cm breed. Goed voor kleinere planten. Controleer de actuele voorraad bij de winkel.', pid: 'oc_4174003489996801' },
        { id: 'hoogte', als: { wens: ['hoogte'] }, kop: 'Dione op standaard in bruin', tekst: 'Twee potten van 23 en 26 cm breed, waterbestendig volgens de maker. Zet de plant in zijn kweekpot erin.', pid: 'oc_4174003463553026' },
        { id: 'middel', als: { maat: ['middel'] }, kop: 'De Benson van 26 cm', tekst: 'De maker noemt hem zelf voor monstera en sanseveria. Dat is geen pasgarantie voor jouw plant. Meet je kweekpot en laat de bruikbare binnenmaat en stabiliteit bevestigen.', pid: 'oc_4174003434799105' },
        { id: 'klein', als: { maat: ['klein'] }, kop: 'Donau op standaard of de Doppio', tekst: 'Voor een kleine plant binnen is de Donau-set het smalst. De Doppio is breed maar laag en bedoeld voor buiten.', pid: 'oc_4174003489996801' },
        { id: 'rest', als: { wens: ['strak', 'maakt'] }, kop: 'De Lux of de grote Benson', tekst: 'Allebei ruim 30 cm breed aan de buitenkant; of je kweekpot past is niet opgegeven. De Lux is hoger (33 cm), de Benson stoerder in metaal.', pid: 'oc_4174003491749889' },
      ],
    },
    uitleg: [
      { kop: 'Waar let je op bij een bloempot voor binnen?', alineas: [
        'Maat. Meet de doorsnede van het plastic kweekpotje bovenaan en kies een bloempot die iets ruimer is, zodat het potje er makkelijk in en uit gaat. Controleer ook de bruikbare binnendiepte en de smalste opening. De opgegeven productdiameter is niet automatisch een binnenmaat.',
        'Gat in de bodem. Geen van de makers in deze gids zegt dat er een gat in de bodem zit. Niet opgegeven betekent onbekend, niet bewezen afwezig. Geef een uitneembare kweekpot met gaten apart water en laat die uitlekken. Waterbestendig is geen garantie dat de buitenpot niet lekt.',
        'Materiaal. Metaal (Benson, Dione, Donau) geeft een stoere look. Gerecycled plastic (Doppio) is licht en bedoeld voor buiten. Fiberstone is licht maar sterk en heeft hier een binnenpot die je eruit tilt. Bij de Lux noemt de maker het materiaal niet.',
        'Op poten of op een standaard. Een standaard zet de plant hoger, zodat hij beter opvalt en je minder hoeft te bukken. Een set van twee op verschillende hoogtes geeft een rustig geheel.',
      ] },
      { kop: 'Wat onderbouwen de bronnen wel en niet?', alineas: ['De RHS adviseert afvoergaten bij de pot waarin de wortels groeien en het weggieten van overtollig water. Virginia Cooperative Extension beschrijft in juni 2026 dat zowel potvorm als potgrond het vasthouden van water beïnvloeden; alleen snel weglopend water bewijst geen goede bewatering. Een decoratieve buitenpot vraagt daarom een andere gebruikscheck dan een pot waarin je rechtstreeks plant.', 'Dit is algemene tuinbouwvoorlichting, geen test van deze zeven potten. Waterdichtheid, binnenmaten, draagkracht en vorstbestendigheid van het exacte model blijven onbekend waar de maker ze niet opgeeft. Wij zijn de verkoper en hebben de potten niet zelf getest.'] },
      { kop: 'Op tijd in huis', alineas: [
        'Mica Decorations levert volgens de winkel in 2 werkdagen, Vase The World in 3. Bij elke pot hierboven staat de verwachte dag als je vandaag bestelt. Een bloempot als cadeau voor Sinterklaas: bestel Mica uiterlijk dinsdag 1 december en Vase The World uiterlijk maandag 30 november. Voor kerst uiterlijk woensdag 16 december.',
        'Je krijgt alleen de pot, zonder plant. Valt hij tegen, dan heb je 14 dagen na ontvangst om hem terug te sturen, met een retourlabel.',
      ] },
    ],
    zoKozenWe: 'We zochten in onze winkel naar bloempotten, plantenpotten en plantenbakken en vonden er ruim 200, vooral van Mica Decorations, Vase The World, Rostikal en Kolibri Company. De kleine orchideepotten staan in een eigen gids en de cortenstalen plantenbakken van Rostikal zijn voor de tuin. Voor deze gids kozen we potten voor kamerplanten met verschillende maten en stijlen, plus de Doppio omdat bezoekers hem vaak in hun winkelwagen legden. We kozen op wat de maker opgeeft: maat, materiaal en waar de pot voor bedoeld is. We hebben de potten niet zelf vastgehad. Daarom staat bij elke pot ook wat de maker niet vermeldt.',
    faq: [
      { v: 'Welke maat bloempot heb ik nodig?', a: 'Meet de doorsnede van het kweekpotje van je plant en kies een bloempot die iets ruimer is. De potten in deze gids zijn tussen 19,5 en 33 cm breed. Bij de Fiberstone pot noemt de maker geen maten.' },
      { v: 'Moet een bloempot voor binnen een gat hebben?', a: 'De pot waarin de wortels groeien moet geschikt zijn voor afwatering. Een decoratieve buitenpot kan een kweekpot met gaten bevatten; laat die apart uitlekken en giet overtollig water weg. Afvoergaten en lekdichtheid van deze buitenpotten zijn niet bevestigd.' },
      { v: 'Welke bloempot past bij een monstera?', a: 'De maker van de Benson pot van 26 cm noemt hem zelf geschikt voor een monstera of sanseveria. Kies op je eigen kweekpot, wortelkluit, opening en stabiliteit, niet alleen op de plantnaam of buitenmaat.' },
      { v: 'Kan een bloempot voor buiten ook binnen?', a: 'Vaak wel, maar volg de maker. De Doppio is gemaakt voor buiten. De Fiberstone pot is volgens de maker voor binnen en buiten; voor buiten boor je zelf een gat. De Benson, Lux, Dione en Donau zijn voor binnen bedoeld.' },
      { v: 'Is een metalen bloempot waterdicht?', a: 'Voor deze modellen is lekdichtheid niet bevestigd. De maker noemt Dione waterbestendig; dat is niet hetzelfde als waterdicht. Een kweekpot met gaten kan water doorlaten: laat hem apart uitlekken en bescherm de ondergrond totdat lekdichtheid is bevestigd.' },
      { v: 'Zit er een plant bij de bloempot?', a: 'Nee. Je krijgt alleen de pot.' },
      { v: 'Kan ik de bloempot terugsturen?', a: 'Het op 26 november gecontroleerde retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dat vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden. Lees kadoly.com/returns.' },
    ],
    alleSchemaVolledig: true,
    bronnen: ['rhs', 'water2026'],
    bronnenControle: '2026-11-12',
    bijgewerkt: '2026-11-26',
  },
  'tafelhaard': {
    slug: 'tafelhaard',
    titel: 'Tafelhaard kiezen: risico’s, maten en brandduur',
    beschrijving: 'Bio-ethanol tafelhaarden kritisch vergeleken. Waarom we binnengebruik afraden, welke brander je moet vermijden en wat per model onbekend blijft.',
    kicker: 'Keuzehulp · tafelhaarden en vuurpotten',
    h1: 'Tafelhaard kiezen: eerst de risico’s, dan maat en kleur',
    kort: 'Voor sfeer op de eettafel binnen raden we deze bio-ethanol tafelhaarden af. Fraunhofer WKI adviseert ethanolhaarden buiten te gebruiken vanwege de uitstoot in de binnenlucht. Ook buiten is een haard niet automatisch veilig: de Amerikaanse toezichthouder CPSC waarschuwt voor branders waarin je vloeibare alcohol in een open bak giet en daar aansteekt. De branderconstructie en volledige veiligheidsinstructies van deze zes modellen zijn hier niet bevestigd. Bestel daarom nog niet voor gebruik met brandstof voordat die informatie is gecontroleerd. Voor sfeer zonder verbranding kun je een led-kaars in een lantaarn kiezen. Hieronder vergelijken we alleen opgegeven maten, materiaal en brandduur, zonder veiligheidstest of aankoopaanbeveling.',
    keuze: [
      { pid: 'oc_4174002164744193', label: 'Zandkleur, 18 cm', naam: 'Tafelhaard zand, 18 x 18 cm', waarom: 'Winkelopgave: metaal en glas, 18 x 18 x 26,5 cm, decoratieve stenen en een metalen brandblusser. De titel noemt rond; de afmetingen beschrijven de vorm niet eenduidig.', beperking: 'Brandduur, reservoirconstructie en volledige handleiding niet bevestigd. Het genoemde accessoire bewijst geen bescherming tegen een vloeistofbrand. Geen advies voor gebruik binnen.' },
      { pid: 'oc_4174002203230209', label: 'Taupe, 18 cm', naam: 'Tafelhaard taupe, 18 x 18 cm', waarom: 'Winkelopgave: metaal en glas, 18 x 18 x 26,5 cm en tot 60 minuten brandduur. Dat is een fabrikantgegeven, geen door ons gemeten tijd.', beperking: 'Vulhoeveelheid, reservoirconstructie en volledige handleiding niet bevestigd. Tot 60 minuten is geen reden om na een uur bij te vullen; nooit brandend of warm bijvullen.' },
      { pid: 'oc_4174002201985025', label: 'Zwart, 18 cm', naam: 'Tafelhaard zwart, 18 x 18 cm', waarom: 'Winkelopgave: zwart metaal en glas, 18 x 18 x 26,5 cm, stenen en een metalen brandblusser in de doos.', beperking: 'Geen opgegeven brandduur of bevestigd bewijs over de branderconstructie. De winkelclaim schoon brandend nemen we niet over als bewijs van schone binnenlucht.' },
      { pid: 'oc_4174002202804226', label: 'Rond zwart, 21 cm', naam: 'Ronde tafelhaard zwart, 21 cm', waarom: 'Winkelopgave: 21 x 21 x 28 cm, metaal en glas, brandstopper en tot 60 minuten brandduur.', beperking: 'Buitengebruik is niet expliciet bevestigd. Een brandstopper bewijst geen veilige reservoirconstructie. Voor binnen raden we een alternatief zonder verbranding aan.' },
      { pid: 'oc_4174002165055489', label: 'Rond zand, 21 cm', naam: 'Ronde tafelhaard zand, 21 cm', waarom: 'Winkelopgave: 21 x 21 x 28 cm, metaal en glas, stenen, een metalen brandblusser en tot 60 minuten brandduur.', beperking: 'De maker noemt binnen en buiten, maar dat is geen onafhankelijke veiligheidstest. Zonder bevestigde constructie en handleiding geven we geen gebruiksaanbeveling.' },
      { pid: 'oc_4174003681067009', label: 'Cortenstaal, maat onzeker', naam: 'Rostikal vuurpot van cortenstaal', waarom: 'Winkelopgave: cortenstaal van 1,5 mm en een deksel om te doven. Er worden twee maten genoemd: diameter 8 of 10 cm, hoogte met deksel 12 of 13 cm.', beperking: 'De aangeboden variant is niet aan een exacte maat gekoppeld. Windbestendige vlam is een makerclaim, geen bewijs van windveiligheid. Reservoirconstructie niet bevestigd; geen advies voor gebruik bij wind.' },
    ],
    tabelKop: 'Wanneer past een tafelhaard niet bij jouw vraag?',
    tabel: [
      { situatie: 'Sfeer op een tafel binnen', advies: 'Wij raden bio-ethanol binnen af vanwege emissies. Kies een led-kaars zonder verbranding.', pid: '' },
      { situatie: 'Buiten met wind', advies: 'Geen modelaanbeveling: een blijvende vlam bewijst geen veilig gebruik bij wind.', pid: '' },
      { situatie: 'Vloeibare alcohol direct in een open bak aansteken', advies: 'Niet kopen of gebruiken bij deze constructie; zie de CPSC-waarschuwing.', pid: '' },
      { situatie: 'Branderconstructie of handleiding onbekend', advies: 'Eerst documentatie van het exacte model en de variant laten controleren.', pid: '' },
      { situatie: 'Kleine kinderen of huisdieren kunnen erbij', advies: 'Liever geen open vlam of bereikbare brandstof.', pid: '' },
      { situatie: 'De kamer verwarmen', advies: 'Geen keuze uit deze gids: vermogen en verwarmingsgeschiktheid zijn niet opgegeven.', pid: '' },
      { situatie: 'Alleen maten vergelijken', advies: 'Housevitamin: 18 x 18 x 26,5 of 21 x 21 x 28 cm; Rostikal: variant eerst bevestigen.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar wil je de haard gebruiken?', opties: [['binnen', 'Binnen'], ['buiten', 'Buiten']] },
        { k: 'brander', vraag: 'Hoe is de brander opgebouwd?', opties: [['onbekend', 'Dat weet ik niet'], ['open', 'Vloeibare alcohol aansteken in een open bak'], ['bevestigd', 'Exacte constructie en handleiding zijn gecontroleerd']] },
        { k: 'thuis', vraag: 'Kunnen kleine kinderen of huisdieren erbij?', opties: [['nee', 'Nee'], ['ja', 'Ja']] },
      ],
      regels: [
        { id: 'binnen', als: { waar: ['binnen'] }, kop: 'Voor binnen raden we dit af', tekst: 'Fraunhofer WKI adviseert ethanolhaarden buiten te gebruiken vanwege de emissies. Een raam open is geen bewijs van veilige binnenlucht. Kies voor sfeer bijvoorbeeld een led-kaars in een lantaarn.' },
        { id: 'open', als: { brander: ['open'] }, kop: 'Deze open alcoholbrander niet gebruiken', tekst: 'CPSC waarschuwt voor vloeibare alcohol die je in een open reservoir giet en daar aansteekt. Er kan een onbeheerste vloeistofbrand ontstaan. Ook buiten geldt dit constructierisico.' },
        { id: 'onbekend', als: { brander: ['onbekend'] }, kop: 'Eerst het exacte model laten controleren', tekst: 'Bij de zes modellen is de branderconstructie niet bevestigd. Gebruik geen brandstof zolang constructie, passende handleiding en maximale vulhoeveelheid onbekend zijn. Een ontbrekende opgave bewijst geen defect.' },
        { id: 'kind', als: { thuis: ['ja'] }, kop: 'Liever geen open vlam', tekst: 'Als kleine kinderen of huisdieren bij de haard of brandstof kunnen, raden we een alternatief zonder verbranding aan.' },
        { id: 'buiten', als: { waar: ['buiten'] }, kop: 'Documentatie is nog geen veiligheidsgarantie', tekst: 'Laat alleen het exacte model en de aangeboden variant beoordelen. Controleer toegestaan buitengebruik, ondergrond, vrije afstanden, windvoorwaarden en brandstof. Deze gids geeft geen geteste veilige keuze; maat en kleur komen pas daarna.' },
      ],
    },
    uitleg: [
      { kop: 'Wat zegt onderzoek over de binnenlucht?', alineas: [
        'Schripp en collega’s onderzochten in 2014 vier ethanolhaarden met acht brandstoffen in een emissiekamer van 48 m³, met ventilatie volgens de makers. In meerdere proeven lagen CO2 en stikstofdioxide dicht bij of boven de gebruikte richtwaarden; ook fijn en ultrafijn stof kwam vrij. Geen van onze zes exacte modellen is hiermee getest.',
        'Het abstract, de uitgeversmetadata en de toelichting van het onderzoeksinstituut zijn geraadpleegd; de volledige tijdschrifttekst was niet toegankelijk. Het WKI-jaarverslag noemt IKEA-Stiftung Deutschland als projectfinancier. De uitgever vermeldt dat de auteurs geen concurrerende financiële belangen verklaren; dat betekent niet dat financiering ontbreekt.',
        'Tegencheck: Fraunhofer IKTS beschrijft katalytische emissiereductie in het project CleanEtOH-fire uit 2018 tot 2020, met industriepartners en SMWA/EFRE-financiering. Dat maakt constructieverschillen relevant. Er is geen bewijs dat onze modellen die techniek hebben; het is geen vrijgave voor deze haarden.',
      ] },
      { kop: 'Brandgevaar: welke constructie moet je vermijden?', alineas: [
        'CPSC waarschuwde op 19 december 2024 voor vloeibare alcohol in een open reservoir die je daar aansteekt: de brandende vloeistof kan zich verspreiden. Bij bijvullen kan een nauwelijks zichtbare vlam brandstofdamp ontsteken en brandende vloeistof wegslingeren. Dit is een Amerikaanse waarschuwing, geen uitspraak over Nederlandse wettelijke toelating.',
        'Een nieuwe waarschuwing van 16 juli 2026 noemt Houswise Vesper, Altair, Quad en Astra. Dat zijn andere merken en modellen dan Housevitamin en Rostikal. We stellen niet dat onze producten zijn teruggeroepen, en ook niet dat ze daarmee veilig zijn. De exacte constructie is beslissend.',
        'Zonder bevestigde constructie en de handleiding van de aangeboden variant geven we geen aankoopadvies voor brandend gebruik. Is het daadwerkelijk een open bak met direct aangestoken vloeibare alcohol, dan raden we kopen en gebruiken af. Alleen voorzichtig bijvullen lost dat constructierisico niet op.',
      ] },
      { kop: 'Welke productverschillen zijn wel opgegeven?', alineas: [
        'De Housevitamin-modellen verschillen in kleur en buitenmaat: 18 x 18 x 26,5 cm tegenover 21 x 21 x 28 cm. Bij taupe 18 cm en beide ronde modellen van 21 cm noemt de winkel tot 60 minuten. Bij zand 18 cm, zwart 18 cm en Rostikal is geen brandduur opgegeven. Geen van deze tijden is door ons gemeten.',
        'De Rostikal-winkelpagina noemt twee maten en een optionele brandstofvariant. Zonder exacte variantkoppeling kiezen we geen maat uit de foto. Het metalen accessoire bij Housevitamin wordt brandblusser genoemd; type en werking zijn niet bevestigd. Reken dit niet als bewezen geschikt blusmiddel voor een brand.',
        'Volg voor een aantoonbaar passend toestel de eigen handleiding: nooit brandend of nog warm bijvullen, nooit brandend verplaatsen en brandstof buiten bereik van kinderen bewaren. Wij geven geen universele wachttijd, vulhoeveelheid of windgrens zonder modelgegevens.',
      ] },
      { kop: 'Prijs, verzending en bezorging', alineas: [
        'De kaarten tonen de huidige winkelprijs; de verzending zit in die prijs, er komt bij de kassa niets bij. De bezorgdag is een schatting uit de actuele catalogus, geen garantie. Controleer variant, voorraad en voorwaarden opnieuw vóór bestellen.',
      ] },
    ],
    zoKozenWe: 'We vergelijken zes beschikbare tafelhaarden en vuurpotten op de gecontroleerde winkelbeschrijvingen van 13 november 2026: maat, materiaal, accessoires en opgegeven brandduur. We hebben ze niet gebruikt of getest en zijn als verkoper niet onafhankelijk. Advertentiekliks waren aanleiding voor deze gids, geen kwaliteitsbewijs. Het externe onderzoek gaat over categorie en constructie, niet over deze exacte modellen. Vanwege de ontbrekende constructiegegevens geven we nu geen aankoopaanbeveling voor brandend gebruik. Nieuwe modellen in de aanvullende lijst zijn evenmin afzonderlijk beoordeeld.',
    faq: [
      { v: 'Is een bio-ethanol tafelhaard veilig binnen?', a: 'Wij raden deze haarden binnen af. Fraunhofer WKI wijst op uitstoot naar de binnenlucht. Een makerclaim geschikt voor binnen of rookvrij is geen bewijs van schone lucht; onze exacte modellen zijn niet onafhankelijk getest.' },
      { v: 'Zijn Housevitamin en Rostikal teruggeroepen?', a: 'De aangehaalde CPSC-waarschuwing van juli 2026 betreft Houswise Vesper, Altair, Quad en Astra. Dat is geen bewijs van een terugroepactie voor onze modellen. De algemene waarschuwing voor direct aangestoken alcohol in een open bak maakt controle van hun constructie wel nodig.' },
      { v: 'Kan een tafelhaard buiten bij wind?', a: 'Wij geven daarvoor geen modelaanbeveling. De windbestendige vlam van Rostikal is een makerclaim. Een vlam die blijft branden bewijst geen veilige ondergrond, windgrens of branderconstructie.' },
      { v: 'Hoe lang brandt een tafelhaard?', a: 'Volgens de winkel tot 60 minuten bij Housevitamin taupe 18 cm en de twee ronde modellen van 21 cm. Voor zand en zwart 18 cm en Rostikal is de duur onbekend. Nooit automatisch na een uur bijvullen.' },
      { v: 'Mag je een warme tafelhaard bijvullen?', a: 'Nee. Vul nooit bij als hij brandt of nog warm is; een kleine vlam kan slecht zichtbaar zijn. De handleiding bepaalt de afkoeltijd en vulhoeveelheid. Ontbreken die, gebruik dan geen brandstof.' },
      { v: 'Geeft een tafelhaard genoeg warmte voor de kamer?', a: 'Dat is niet onderbouwd: vermogen en verwarmingsgeschiktheid ontbreken bij deze selectie. Kies voor verwarming een toestel dat daarvoor bedoeld is.' },
      { v: 'Wat controleer ik vóór aankoop?', a: 'Exact model en variant, reservoirconstructie, volledige handleiding, passende brandstof, toegestane plek en maximale vulhoeveelheid. Zonder bevestiging raden we bestellen voor brandend gebruik af. Overweeg voor sfeer een led-kaars zonder verbranding.' },
    ],
    bronnen: ['ethanolStudie', 'ethanolWki', 'ethanolFinanciering', 'ethanolCpsc', 'ethanolHouswise', 'ethanolKatalysator'],
    bronnenControle: '2026-11-13',
    alleSchemaVolledig: true,
    bijgewerkt: '2026-11-13',
  },
  'kaarsen-cadeau': {
    slug: 'kaarsen-cadeau',
    titel: 'Kaarsen als cadeau: kaarsenset of geurkaars kiezen',
    beschrijving: 'Zes kaarsen als cadeau naast elkaar: handgeverfde dinerkaarsen, geurkaarsen in glas en in steengoed. Met was, brandduur en wat de maker niet zegt.',
    kicker: 'Keuzehulp · kaarsen als cadeau',
    h1: 'Kaarsen als cadeau: welke kaarsenset of geurkaars past?',
    kort: 'Zoek je kaarsen voor op tafel, kies dan de handgeverfde dip dye set van Vivi: 6 dinerkaarsen van 18 cm, volgens de maker elk ongeveer 6,5 uur brandduur. Je hebt er wel kandelaars voor nodig. Wil je vooral geur, kies een geurkaars van EDDA in een steengoed beker: volgens de maker ongeveer 40 uur, met ceder en citroen, hergebruik als drinkbeker is een makeropgave die je vóór gebruik moet controleren. Voor een kleurige set met geur is er de set van 4 saliekaarsen in glas. Mag er in het huis geen open vuur zijn, door kleine kinderen of huisdieren, dan raden we een echte kaars af.',
    keuze: [
      { pid: 'oc_4174005828042753', label: 'Voor op tafel', naam: 'Vivi dip dye kaarsenset Pompoen Specerij', waarom: '6 dinerkaarsen van 18 cm hoog en 2,2 cm breed, met de hand geverfd door vrouwen in München. Volgens de maker brandt elke kaars ongeveer 6,5 uur. De verpakking kun je hergebruiken.', beperking: 'Gemaakt van paraffine, dus niet van plantaardige was. De maker noemt geen geur. Je hebt kandelaars nodig waar een kaars van 2,2 cm in past; die zitten er niet bij.' },
      { pid: 'oc_4174005851930625', label: 'Met glitter', naam: 'Vivi dip dye kaarsenset Glitter Pumpkin Spice', waarom: 'Dezelfde set van 6 handgeverfde dinerkaarsen van 18 cm, in de glittervariant. Volgens de maker ongeveer 6,5 uur per kaars.', beperking: 'De maker zegt niet waar de glitter zit en noemt geen geur. Net als bij de andere Vivi-set: paraffine, en kandelaars koop je los.' },
      { pid: 'oc_4174004869283841', label: 'Kleurig met geur', naam: 'Set van 4 saliekaarsen in glas', waarom: 'Vier geurkaarsen met saliegeur in glas, in geel, oranje, blauw en groen. Elke kaars is 7 bij 7 bij 8,5 cm. Je hebt geen kandelaar nodig.', beperking: 'De maker noemt geen brandduur en niet welke was het is. Op de foto staan brood en fruit; die zitten er niet bij. Langere levertijd dan de andere kaarsen.' },
      { pid: 'oc_4174004744241153', label: '40 uur opgegeven', naam: 'EDDA geurkaars Aalina, Mountain Air', waarom: 'Een geurkaars in een handgemaakte beker van steengoed, 8 cm breed en 10,5 cm hoog. Was van koolzaad- en kokosolie, met etherische olie van ceder en citroen. Volgens de maker ongeveer 40 uur. De maker noemt de gereinigde beker geschikt als drinkbeker; dat hebben wij niet getest.', beperking: 'Eén kaars, geen set. Controleer voedselcontactgeschiktheid en hoe was- en geurresten moeten worden verwijderd vóór hergebruik als drinkbeker. De ovenopgave betreft het lege steengoed, niet de kaars.' },
      { pid: 'oc_4174004745093121', label: 'Zonder paraffine', naam: 'EDDA geurkaars Eelina, Mountain Air', waarom: 'Zelfde geur en maat als de Aalina, in beige. De maker noemt de was vrij van paraffine, soja, palmolie, bijenwas en synthetische toevoegingen. Ongeveer 40 uur brandduur.', beperking: 'Natuurlijke was en olie bewijst geen lagere uitstoot. Ook hier één kaars per beker. Drinkbekerhergebruik is een makerclaim: reiniging en voedselcontactgeschiktheid eerst controleren.' },
      { pid: 'oc_4174004663975937', label: 'Klein cadeautje', naam: 'Vanille geurkaars in gouden houder', waarom: 'Een kleine vanillekaars in een gouden glazen houder met een stekelpatroon, 8 bij 8 bij 7,5 cm. Leuk als klein extra cadeau.', beperking: 'De maker noemt geen brandduur en geen soort was. De bloem op de foto zit er niet bij. Van deze zes heeft hij de langste levertijd.' },
    ],
    tabelKop: 'Welke kaars past bij jouw situatie?',
    tabel: [
      { situatie: 'Sfeer op de eettafel, kandelaars zijn er al', advies: 'Dinerkaarsen van 18 cm hoog en 2,2 cm breed.', pid: 'oc_4174005828042753' },
      { situatie: 'Wil iets feestelijks met glans', advies: 'De glittervariant van dezelfde set.', pid: 'oc_4174005851930625' },
      { situatie: 'Wil vooral geur, en lang plezier', advies: 'Een geurkaars van ongeveer 40 uur in een steengoed beker.', pid: 'oc_4174004744241153' },
      { situatie: 'Liever geen paraffine', advies: 'De Eelina: volgens de maker zonder paraffine, soja en palmolie.', pid: 'oc_4174004745093121' },
      { situatie: 'Kleur en geur, zonder kandelaar', advies: 'Vier saliekaarsen in glas.', pid: 'oc_4174004869283841' },
      { situatie: 'Klein extra cadeautje', advies: 'Een kleine vanillekaars in een gouden houder.', pid: 'oc_4174004663975937' },
      { situatie: 'Kleine kinderen of huisdieren in huis, of geen open vuur toegestaan', advies: 'Niet deze: kies een led-kaars in een lantaarn.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'vuur', vraag: 'Past een vlam en geur bij de ontvanger?', opties: [['ja', 'Ja, open vuur en geur zijn welkom'], ['nee', 'Nee, liever geen open vuur'], ['gevoelig', 'Geur geeft klachten of ik weet het niet']] },
        { k: 'wat', vraag: 'Wat wil je vooral?', opties: [['tafel', 'Kaarsen voor op tafel'], ['geur', 'Een lekkere geur'], ['klein', 'Een klein cadeautje erbij']] },
        { k: 'kandelaar', vraag: 'Is er een kandelaar voor dinerkaarsen?', opties: [['ja', 'Ja'], ['nee', 'Nee'], ['weet', 'Weet ik niet']] },
      ],
      regels: [
        { id: 'geurgevoelig', als: { vuur: ['gevoelig'] }, kop: 'Geen geurkaars als verrassing', tekst: 'Kies bij bekende geurklachten of onbekende voorkeur geen geurkaars. Ook natuurlijke etherische olie kan ongewenst zijn. De Vivi-set heeft geen opgegeven geur, maar is daarmee niet bewezen geurstofvrij. Kies bij twijfel een alternatief zonder geur en verbranding.' },
        { id: 'geenvuur', als: { vuur: ['nee'] }, kop: 'Dan raden we een echte kaars af', tekst: 'Alle kaarsen in deze gids hebben een open vlam. De NFPA raadt aan kaarsen buiten bereik van kinderen en huisdieren te houden en nooit alleen te laten branden. Kies liever een led-kaars, bijvoorbeeld in een lantaarn uit onze lantaarngids.' },
        { id: 'tafel-geen', als: { wat: ['tafel'], kandelaar: ['nee', 'weet'] }, kop: 'Eerst een kandelaar, of kies de set in glas', tekst: 'De Vivi-kaarsen zijn dinerkaarsen van 2,2 cm breed en hebben een kandelaar nodig; die zit er niet bij. Wil je meteen kunnen aansteken, neem dan de 4 saliekaarsen in glas.', pid: 'oc_4174004869283841' },
        { id: 'tafel', als: { wat: ['tafel'] }, kop: 'De dip dye kaarsenset van Vivi', tekst: '6 handgeverfde dinerkaarsen van 18 cm, volgens de maker elk ongeveer 6,5 uur. Meet of je kandelaar past bij 2,2 cm breed.', pid: 'oc_4174005828042753' },
        { id: 'geur', als: { wat: ['geur'] }, kop: 'Een EDDA geurkaars in steengoed', tekst: 'De Aalina heeft volgens de maker ceder en citroen en ongeveer 40 uur brandduur. De was is opgegeven als koolzaad- en kokosolie. De aparte Eelina-kaart vermeldt expliciet paraffinevrij. Dat is geen bewijs van schonere verbranding. Controleer reiniging vóór hergebruik van de beker.', pid: 'oc_4174004744241153' },
        { id: 'klein', als: { wat: ['klein'] }, kop: 'De vanillekaars in gouden houder', tekst: 'Klein, 8 bij 8 bij 7,5 cm. Let op de levertijd als je hem voor een vaste datum nodig hebt.', pid: 'oc_4174004663975937' },
      ],
    },
    uitleg: [
      { kop: 'Dinerkaarsen of geurkaars: wat is het verschil?', alineas: [
        'Dinerkaarsen zijn lange, dunne kaarsen voor in een kandelaar, voor licht en sfeer op tafel. De Vivi-sets zijn 18 cm hoog en 2,2 cm breed. Een geurkaars staat in een pot of beker en is er vooral voor de geur. Bij de EDDA-kaarsen is dat ceder en citroen, bij de set van 4 salie en bij de gouden houder vanille.',
        'Brandduur. Alleen Vivi en EDDA noemen een brandduur: ongeveer 6,5 uur per dinerkaars en ongeveer 40 uur per EDDA-kaars. Bij de andere kaarsen staat het er niet bij. Het zijn opgaven van de maker, wij hebben ze niet gemeten.',
        'Was. Vivi gebruikt vegan paraffine. EDDA gebruikt een mengsel van koolzaad- en kokosolie; bij de Eelina noemt de maker de was vrij van paraffine, soja, palmolie en bijenwas. Bij de saliekaarsen en de vanillekaars noemt de maker de soort was niet.',
      ] },
      { kop: 'Natuurlijke was is geen bewijs van schonere lucht', alineas: [
        'Crunkelton en collega’s vergeleken in mei 2026 zes winkelkaarsen in een afgesloten, ongeventileerde ruimte: drie paraffine-, twee soja- en één bijenwaskaars. Bij de natuurlijke groep maten zij meer ultrafijne deeltjes; bij paraffine meer grotere deeltjes. Maten en lonten verschilden, dus dit is geen zuivere vergelijking van wassoorten. Geen van onze modellen of EDDA’s koolzaad-kokosmengsel is hiermee getest.',
        'Tegenbewijs: Petry en collega’s concludeerden in 2014 op basis van emissiekamers en twee blootstellingsmodellen dat normaal gebruik in hun onderzochte scenario’s geen bekende gezondheidsrisico’s opleverde. Het onderzoek had betrokkenheid van geur- en kaarsenbedrijven. Dat bewijst geen nulrisico voor iedereen of veiligheid van deze modellen. Uitstoot, blootstelling en ziekte zijn verschillende vragen.',
        'Fraunhofer WKI adviseert regelmatig te ventileren bij kaarsgebruik. Bij geurklachten of onbekende voorkeur geven we geen geurkaarsadvies als verrassing. Paraffinevrij, vegan en natuurlijke olie zijn materiaalopgaven, geen gezondheidstest.',
      ] },
      { kop: 'Veilig branden', alineas: [
        'De NFPA, de Amerikaanse organisatie voor brandpreventie, geeft deze tips: laat een brandende kaars nooit alleen, houd hem minstens 30 cm weg van alles wat kan branden, zet hem op een stevige ondergrond en buiten bereik van kinderen en huisdieren. Doof de kaars voor je gaat slapen. Dat is algemeen advies, geen test van deze kaarsen.',
      ] },
      { kop: 'Op tijd voor Sinterklaas en kerst', alineas: [
        'Bij elk product staat de verwachte bezorgdag als je vandaag bestelt; dat is een schatting, geen garantie. De EDDA-kaarsen hebben de kortste levertijd. De set van 4 saliekaarsen en de vanillekaars duren het langst. Een vaste besteldatum garandeert geen levering voor 5 december of kerst. Bekijk de actuele bezorgschatting, reken extra marge voor drukte en bevestig een noodzakelijke deadline vóór bestellen.',
      ] },
    ],
    zoKozenWe: 'We legden alle kaarsen uit onze winkel naast elkaar en lieten kandelaars, lantaarns en houders zonder kaars weg; daarvoor is er de lantaarngids. De dip dye set van Vivi kwam het vaakst in de winkelwagen van bezoekers van onze advertenties, daarom staat hij bovenaan. We kozen op wat de maker opgeeft: soort kaars, maat, was, geur en brandduur. We hebben de kaarsen niet zelf vastgehad of laten branden. Daarom staat bij elke kaars wat de maker niet vermeldt. De Halloween-set van Vivi lieten we weg, omdat het seizoen voorbij is.',
    faq: [
      { v: 'Is een kaarsenset een goed cadeau?', a: 'Voor wie van sfeer houdt wel: kaarsen raken op, dus ze staan niet in de weg. Weet je niet of er een kandelaar is, kies dan een geurkaars in een pot of beker. Mag er geen open vuur zijn, geef dan liever een led-kaars.' },
      { v: 'Hoe lang brandt een dinerkaars?', a: 'Volgens Vivi brandt elke kaars uit hun dip dye set ongeveer 6,5 uur. Dat is een opgave van de maker; tocht en de lengte van de lont maken verschil.' },
      { v: 'Welke geurkaars heeft een opgegeven brandduur?', a: 'Bij de EDDA-kaarsen vermeldt de maker ongeveer 40 uur. Bij de saliekaarsen en de vanillekaars is de brandduur onbekend. Daarom kunnen we niet vaststellen welke het langst brandt; we hebben de tijden niet gemeten.' },
      { v: 'Welke kaars is zonder paraffine?', a: 'De EDDA Eelina: de maker noemt de was vrij van paraffine, soja, palmolie, bijenwas en synthetische toevoegingen. De Aalina is van koolzaad- en kokosolie. De Vivi-kaarsen zijn van paraffine.' },
      { v: 'Ruiken de Vivi-kaarsen naar pompoen?', a: 'De maker noemt geen geur, alleen de naam Pumpkin Spice en de kleuren. Zoek je geur, kies dan een geurkaars.' },
      { v: 'Wanneer moet ik bestellen voor Sinterklaas?', a: 'Kijk bij elk product naar de verwachte bezorgdag. Plan extra marge bovenop de actuele bezorgschatting. Een uiterste besteldatum is geen bezorggarantie; laat een noodzakelijke deadline eerst bevestigen.' },
    ],
    bronnen: ['vuur', 'kaars2026', 'kaarsPetry', 'kaarsWki', 'servies'],
    bronnenControle: '2026-11-14',
    alleSchemaVolledig: true,
    bijgewerkt: '2026-11-14',
  },
  'houten-bureau-accessoires': {
    slug: 'houten-bureau-accessoires',
    titel: 'Houten bureau accessoires: penhouder, bak of mat kiezen',
    beschrijving: 'Zeven houten bureau accessoires naast elkaar: penhouders, een verzamelbak, een koptelefoonstandaard en een bureaumat. Met maten en wat de maker niet zegt.',
    kicker: 'Keuzehulp · houten bureau accessoires',
    h1: 'Houten bureau accessoires: welke past bij jouw bureau?',
    kort: 'Vergelijk eerst de beschikbare ruimte, het aantal stuks en de aangeboden variant. De Japanse houten penhouder meet volgens de winkel 11 bij 4,3 cm, maar de tekst noemt zowel een losse houder als een set van vijf. Bevestig vóór bestellen wat deze prijs omvat. Voor pennen kun je ook de geometrische houder met aluminium binnenbak vergelijken; een verzamelbak is bedoeld voor sleutels en telefoon. De capaciteit is niet onderling gemeten. Heeft iemand een koptelefoon die steeds rondslingert, dan past de houten koptelefoonstandaard. Een monsterset helpt alleen bij het vergelijken van kleur en textuur; hij vervangt geen bruikbaar bureauaccessoire of pasmaatcontrole. Zoek je iets om op te laden of een beeldschermverhoger, dan is deze gids niet de juiste.',
    keuze: [
      { pid: 'oc_4173957639913473', label: 'Klein cadeau', naam: 'Japanse houten penhouder van Wooden Amsterdam', waarom: 'Een smalle penhouder van massief hout, 11 bij 4,3 cm. Je kiest eiken, notenhout of zwart eiken. Volgens de maker kun je meerdere houders naast elkaar zetten.', beperking: 'De tekst noemt een set van 5 maar ook een losse houder; kijk op de productpagina wat je voor deze prijs krijgt. De maker noemt geen hoogte en niet hoeveel pennen erin passen.' },
      { pid: 'oc_4173957647843329', label: 'Met binnenbak', naam: 'Geometrische houten pennenhouder van Oakywood', waarom: 'Een pennenhouder van 8,5 bij 8,5 bij 8 cm, met de hand gemaakt van massief Amerikaans walnoot of eiken in Polen. Volgens de maker beschermt een aluminium binnenbak het hout tegen inkt; lekdichtheid en vlekbestendigheid hebben wij niet getest.', beperking: 'Elk exemplaar heeft volgens de maker eigen verschillen in nerf en kleur, dus hij kan afwijken van de foto. Hij is duurder dan de Japanse penhouder.' },
      { pid: 'oc_4173957637144577', label: 'Voor sleutels en telefoon', naam: 'Houten verzamelbak van Oakywood', waarom: 'Een platte bak van massief hout voor sleutels, portemonnee en telefoon, in eiken, notenhout of zwart eiken. Er zijn drie maten: 12 bij 20, 24 bij 20 en 36 bij 20 cm. De maker geeft 2 jaar garantie.', beperking: 'De maker noemt niet welke maat je voor de getoonde prijs krijgt; controleer dat op de productpagina. Bruikbare binnenmaat en bescherming tegen vlekken zijn niet opgegeven.' },
      { pid: 'oc_4173957636800513', label: 'Voor de koptelefoon', naam: 'Houten koptelefoonstandaard van Oakywood', waarom: 'Een standaard van 11 bij 11 bij 28 cm, van massief hout op een stalen frame. Volgens de maker past elke over-ear en on-ear koptelefoon.', beperking: 'Niet voor oordopjes. De maker noemt geen gewicht en geen grens voor de breedte van de beugel. Hij laadt niet op.' },
      { pid: 'oc_4173957649448961', label: 'Hele bureau', naam: 'Bureaumat van vilt en kurk van Oakywood', waarom: 'Een bureaumat van merinowolvilt, kurk en Washpapa, met de hand gemaakt in Polen. Er zijn drie maten: 62 bij 30, 90 bij 30 en 100 bij 40 cm, in antraciet, grijs en steengrijs. Schoonmaken met stofzuiger of vochtige doek.', beperking: 'Geen hout, wel van dezelfde maker. Meet je bureau eerst: de grootste mat is 1 meter breed. De maker noemt niet welke maat en kleur je voor de getoonde prijs krijgt.' },
      { pid: 'oc_4174002206703618', label: 'Vrolijk en goedkoop', naam: 'Opbergpot geel en zwart van Housevitamin', waarom: 'Een klein potje in het patroon van Engelse drop, voor paperclips of sieraden. De maker noemt ook snoep, maar voedselcontactgeschiktheid is niet bevestigd. Leuk als klein extra cadeau naast een groter cadeau.', beperking: 'Geen hout. De titel zegt keramiek en 9 bij 9 bij 6 cm, de tekst zegt dolomiet en 9 bij 6 bij 7 cm; welke klopt weten we niet. De bruikbare binnenmaat en stabiliteit met lange pennen zijn onbekend; we wijzen hem niet op alleen de buitenmaat af.' },
      { pid: 'oc_4173957640323073', label: 'Eerst kiezen', naam: 'Monsterset hout en vilt van Oakywood', waarom: 'Kleine stukjes massief walnoot, eiken en zwart eiken, fineer en vilt in een paar kleuren. Zo zie en voel je de houtsoort voor je een duurder stuk koopt.', beperking: 'Dit is geen bureau accessoire maar een set monsters. Als cadeau alleen zinvol voor iemand die zelf een Oakywood-product wil uitkiezen.' },
    ],
    tabelKop: 'Welk accessoire past bij jouw situatie?',
    tabel: [
      { situatie: 'Klein cadeau voor een collega of thuiswerker', advies: 'Een smalle houten penhouder in de houtsoort die bij het bureau past.', pid: 'oc_4173957639913473' },
      { situatie: 'Veel pennen en potloden, en inkt mag het hout niet raken', advies: 'De pennenhouder met aluminium binnenbak.', pid: 'oc_4173957647843329' },
      { situatie: 'Sleutels en telefoon slingeren rond', advies: 'Een houten verzamelbak, in de maat die op het bureau of kastje past.', pid: 'oc_4173957637144577' },
      { situatie: 'Koptelefoon ligt steeds op het bureau', advies: 'Een houten koptelefoonstandaard van 28 cm hoog.', pid: 'oc_4173957636800513' },
      { situatie: 'Je wilt een deel van het bureaublad bedekken', advies: 'Meet de vrije ruimte; bescherming tegen krassen, vlekken en morsen is een makerclaim, geen eigen test.', pid: 'oc_4173957649448961' },
      { situatie: 'Klein vrolijk extraatje', advies: 'De gele opbergpot van Housevitamin.', pid: 'oc_4174002206703618' },
      { situatie: 'Je weet niet welke houtsoort bij het bureau past', advies: 'Eerst de monsterset.', pid: 'oc_4173957640323073' },
      { situatie: 'Je zoekt een laptopstandaard, oplader of beeldschermverhoger', advies: 'Niet deze gids: dit zijn opbergers. Kijk in onze tech-rubriek.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'wat', vraag: 'Wat moet er opgeruimd worden?', opties: [['pennen', 'Pennen en potloden'], ['klein', 'Sleutels, telefoon en kleine spullen'], ['koptelefoon', 'Een koptelefoon'], ['bureau', 'Het hele bureaublad'], ['tech', 'Laptop, scherm of opladen']] },
        { k: 'hout', vraag: 'Weet je welke houtsoort of kleur past?', opties: [['ja', 'Ja'], ['nee', 'Nee, ik twijfel']] },
        { k: 'voor', vraag: 'Voor wie is het?', opties: [['zelf', 'Voor mezelf'], ['cadeau', 'Als cadeau']] },
      ],
      regels: [
        { id: 'tech', als: { wat: ['tech'] }, kop: 'Dan is deze gids niet de juiste', tekst: 'Alles in deze gids is om op te bergen. Er zit geen laptopstandaard, oplader of beeldschermverhoger bij. Zoek liever in onze tech-rubriek.' },
        { id: 'twijfel-zelf', als: { wat: ['pennen', 'klein'], hout: ['nee'], voor: ['zelf'] }, kop: 'Begin met de monsterset', tekst: 'Alleen als kleur of textuur je keuze blokkeert, kan een monsterset helpen. Hij lost geen opbergvraag op en bewijst geen pasvorm, krasbestendigheid of waterdichtheid. Bevestig eerst maat en aantal van het uiteindelijke product.', pid: 'oc_4173957640323073' },
        { id: 'pennen', als: { wat: ['pennen'] }, kop: 'De Japanse penhouder of de geometrische pennenhouder', tekst: 'De Japanse penhouder is opgegeven als 11 bij 4,3 cm, maar losse houder versus set van vijf is niet duidelijk. Eerst aantal en variant bevestigen. De geometrische houder heeft een aluminium binnenbak volgens de maker; capaciteit en lekdichtheid zijn niet gemeten.', },
        { id: 'klein', als: { wat: ['klein'] }, kop: 'De houten verzamelbak', tekst: 'Er zijn drie maten, van 12 tot 36 cm lang. Kijk op de productpagina welke maat je bestelt.', pid: 'oc_4173957637144577' },
        { id: 'koptelefoon', als: { wat: ['koptelefoon'] }, kop: 'De houten koptelefoonstandaard', tekst: 'Voor over-ear en on-ear koptelefoons. Niet voor oordopjes, en hij laadt niet op.', pid: 'oc_4173957636800513' },
        { id: 'bureau', als: { wat: ['bureau'] }, kop: 'De bureaumat van vilt en kurk', tekst: 'Meet je bureau eerst: de maten zijn 62, 90 en 100 cm breed. Kies op de productpagina de maat en kleur.', pid: 'oc_4173957649448961' },
      ],
    },
    uitleg: [
      { kop: 'Eiken, notenhout of zwart eiken?', alineas: [
        'De meeste accessoires in deze gids zijn er in drie houtsoorten. Eiken is licht, notenhout (walnoot) is donkerbruin en zwart eiken is eiken met een zwarte afwerking. Welke kleur het beste past is smaak; er is geen objectieve winnaar.',
        'Massief hout heeft een eigen nerf. Oakywood zegt bij de pennenhouder en de koptelefoonstandaard dat elk stuk verschilt in nerf en kleur. Het kan er dus iets anders uitzien dan op de foto.',
      ] },
      { kop: 'Meet voor je kiest', alineas: [
        'De verzamelbak en de bureaumat zijn er in drie maten. Bij de getoonde prijs staat niet welke maat je krijgt. Kijk dat na op de productpagina en meet je bureau. De grootste mat is 100 bij 40 cm.',
        'De koptelefoonstandaard is 28 cm hoog. Staat hij onder een plank of kastje, meet dan of de koptelefoon er nog op past.',
      ] },
      { kop: 'Eerst indelen, dan pas iets kopen', alineas: [
        'De HSE-checklist adviseert genoeg werkruimte en veelgebruikte spullen binnen comfortabel bereik. Probeer eerst de bestaande spullen anders te zetten of minder op het bureau te bewaren. Een extra organizer kan ook ruimte innemen; als muis of toetsenbord daardoor verder weg komt, is niets bijkopen een betere keuze.',
        'Dit is algemene werkplekinrichting, geen bewijs dat een penhouder, houten standaard of vilten mat klachten behandelt. De Cochrane-review van 28 oktober 2026 vond in 20 studies met 2.478 mensen met bestaande arm-, nek- of schouderklachten weinig of geen betekenisvolle winst van ergonomische aanpassingen tegenover geen behandeling of gebruikelijke zorg. Bewijszekerheid was beperkt; sommige vergelijkingen met oefentherapie wezen op mogelijke winst in kwaliteit van leven. Dit gaat niet over preventie en test geen van onze modellen.',
        'Financiering en raadpleeggrenzen staan bij de bron. Wij zijn de verkoper en hebben deze producten niet gebruikt of getest.',
        'Gebruik de gele opbergpot voor bureauartikelen. Voor onverpakt voedsel vragen we eerst bevestiging van het bedoelde voedselcontact en de reinigingsinstructie. Een onbekende opgave is geen bewezen materiaalgebrek; het woord keramiek of dolomiet op zichzelf bevestigt die geschiktheid niet.',
      ] },
      { kop: 'Op tijd voor Sinterklaas en kerst', alineas: [
        'Bij elk product staat de verwachte bezorgdag als je vandaag bestelt; dat is een schatting, geen garantie. Bestel je voor 5 december of kerst, reken dan extra dagen voor drukte bij de post. Wil je zeker zijn, vraag het ons voor je bestelt.',
      ] },
    ],
    zoKozenWe: 'We legden alle bureau accessoires uit onze winkel naast elkaar. De Japanse penhouder van Wooden Amsterdam kwam vaak in de winkelwagen van bezoekers van onze advertenties, daarom staat hij bovenaan. We lieten bureaus, laptopstandaards, opladers en beeldschermverhogers weg, omdat dat andere keuzes zijn. Een set van zes modulaire bakjes lieten we ook weg, omdat de prijs in onze winkel en op de productpagina niet overeenkwamen. We kozen op wat de maker opgeeft: maat, houtsoort en waarvoor het is. We hebben de producten niet zelf vastgehad. Daarom staat bij elk product wat de maker niet zegt.',
    faq: [
      { v: 'Wat is een leuk bureau accessoire als cadeau?', a: 'Een klein stuk dat iets oplost: een penhouder voor wie veel schrijft, een verzamelbak voor wie steeds zijn sleutels zoekt, een koptelefoonstandaard voor wie veel belt. Kies de houtsoort die bij het bureau past.' },
      { v: 'Welke houten pennenhouder is het mooist?', a: 'Dat is smaak. De Japanse penhouder is smal en strak. De geometrische pennenhouder heeft schuine kanten en een aluminium binnenbak tegen inkt. Beide zijn van massief hout.' },
      { v: 'Is een bureaumat van vilt handig?', a: 'Volgens de maker beschermt de mat van vilt en kurk tegen krassen, morsen en vlekken, en maak je hem schoon met de stofzuiger of een vochtige doek. Wij hebben dat niet getest.' },
      { v: 'Passen alle koptelefoons op de houten standaard?', a: 'Volgens de maker alle over-ear en on-ear koptelefoons. Voor oordopjes is hij niet bedoeld. De maker noemt geen grens voor gewicht of breedte.' },
      { v: 'Waar worden de Oakywood-producten gemaakt?', a: 'Volgens de maker in Polen, met de hand. Wooden Amsterdam verkoopt ze, met een showroom in Utrecht.' },
      { v: 'Kan ik een bureau accessoire terugsturen?', a: 'Ja, bij Kadoly stuur je binnen 14 dagen na ontvangst gratis terug. Wij sturen een retourlabel en je krijgt het hele bedrag terug.' },
    ],
    bronnen: ['bureauHse', 'bureauCochrane2026', 'servies'],
    bronnenControle: '2026-11-15',
    alleSchemaVolledig: true,
    bijgewerkt: '2026-11-15',
  },
  'badset-cadeau': {
    slug: 'badset-cadeau',
    titel: 'Badset cadeau: badset, douche of handverzorging?',
    beschrijving: 'Zeven verwencadeaus naast elkaar: drie badsets in een houten doos, drie handverzorgingssets en een rugscrubber. Met wat erin zit en wat de maker niet zegt.',
    kicker: 'Keuzehulp · badset cadeau',
    h1: 'Badset cadeau: welke verwenset past bij de ontvanger?',
    kort: 'Heeft de ontvanger een bad, kies dan de badset Roos en Argan: 100 ml badschuim en een massageborstel in een houten doos. Wil je meer in de doos, dan heeft de badset Den en Winterbessen badolie, lotion, een geurkaars, een spiegeltje en een massagestick. Geen bad? Kies de set met aloë vera: douchegel, zeep en een houten gezichtsroller. Zoekt de ontvanger handverzorging en verdraagt die de geur en ingrediënten, vergelijk dan de sets van Housevitamin: handzeep, handcrème en een mini handcrème. In de gecontroleerde online productgegevens vonden we geen volledige ingrediëntenlijsten. Bij een gevoelige huid of een parfumallergie raden we een geurset als verrassing af.',
    keuze: [
      { pid: 'oc_4173959375896577', label: 'Voor wie een bad heeft', naam: 'Badset Roos en Argan van green-goose', waarom: 'Volgens de maker 100 ml badschuim met rozen- en arganolie en een massageborstel, in een herbruikbare houten doos. Een eenvoudige set voor een avond in bad.', beperking: 'Zonder bad heb je weinig aan badschuim. Volledige ingrediëntenlijst online niet gevonden en geen maat van de doos of de borstel.' },
      { pid: 'oc_4173959373897729', label: 'Meeste in de doos', naam: 'Badset Den en Winterbessen van green-goose', waarom: 'In de houten doos zitten volgens de maker 100 ml badolie, 60 ml hand- en bodylotion, een geurkaars, een compact spiegeltje en een massagestick. Bezoekers van onze advertenties legden deze set in de winkelwagen.', beperking: 'De titel noemt den en winterbessen, maar de tekst zegt dat de set naar lotus en jojoba ruikt. Reken dus niet op een dennengeur. De geurkaars is open vuur. Volledige ingrediëntenlijst online niet gevonden.' },
      { pid: 'oc_4173959376158721', label: 'Zonder bad', naam: 'Badset met aloë vera en sheaboter van green-goose', waarom: 'Een set voor onder de douche: 100 ml douchegel, een zeepje van 27 gram en een houten gezichtsroller, in een herbruikbare houten doos. Volgens de maker met aloë vera-extract en sheaboter.', beperking: 'De naam zegt XL, maar de douchegel is 100 ml. Er zit geen badproduct in, ondanks het woord badset. Volledige ingrediëntenlijst online niet gevonden.' },
      { pid: 'oc_4174002222333954', label: 'Fris, voor de handen', naam: 'Handverzorgingsset citroen, bergamot en basilicum van Housevitamin', waarom: 'Een handzeep van 220 ml en een handcrème van 220 ml, allebei met pomp, plus een mini handcrème van 30 ml voor in de tas. Volgens de maker vegan en dierproefvrij, in flessen van gerecycled plastic. De doos is 18,5 bij 6,5 bij 16,5 cm.', beperking: 'Volledige ingrediëntenlijst online niet gevonden. Het is handverzorging, geen badset.' },
      { pid: 'oc_4174002222628865', label: 'Groene thee', naam: 'Handverzorgingsset groene thee van Housevitamin', waarom: 'Dezelfde set van handzeep, handcrème en mini handcrème, met een groene theegeur. Volgens de maker vegan en dierproefvrij.', beperking: 'Volledige ingrediëntenlijst online niet gevonden. De opgegeven aantallen en volumes zijn gelijk; of alleen de parfumering verschilt is zonder volledige ingrediëntenlijsten onbekend.' },
      { pid: 'oc_4174002223988737', label: 'Komkommer', naam: 'Handverzorgingsset komkommer van Housevitamin', waarom: 'Ook handzeep en handcrème van 220 ml en een mini handcrème van 30 ml, met komkommergeur. Volgens de maker vegan, dierproefvrij en in gerecycled plastic.', beperking: 'De titel noemt een luxe bad, maar er zit niets voor in bad in. Volledige ingrediëntenlijst online niet gevonden.' },
      { pid: 'oc_4173959362314241', label: 'Klein extraatje', naam: 'Rugscrubber van sisal en bamboe van green-goose', waarom: 'Een rugscrubber met sisalvezels en een bamboe handgreep, voor onder de douche. Leuk als klein cadeau of naast een van de sets.', beperking: 'De maker geeft geen lengte en zegt niet hoe ruw de vezels zijn. Hardheid en huidverdraagzaamheid zijn niet onderzocht; zonder die gegevens adviseren we hem niet als verrassing bij huidklachten.' },
    ],
    tabelKop: 'Welke set past bij jouw situatie?',
    tabel: [
      { situatie: 'De ontvanger heeft een bad', advies: 'De badset Roos en Argan, met badschuim en massageborstel.', pid: 'oc_4173959375896577' },
      { situatie: 'Je wilt veel verschillende dingen in de doos', advies: 'De badset Den en Winterbessen: badolie, lotion, geurkaars, spiegeltje en massagestick.', pid: 'oc_4173959373897729' },
      { situatie: 'Alleen een douche', advies: 'De set met aloë vera: douchegel, zeep en gezichtsroller.', pid: 'oc_4173959376158721' },
      { situatie: 'De ontvanger wil handzeep en handcrème en kent zijn of haar huidreactie', advies: 'Een handverzorgingsset, als geur en ingrediënten passen. Geen bewezen geschiktheid voor beroepsmatig veel handen wassen.', pid: 'oc_4174002222333954' },
      { situatie: 'Een cadeau voor een collega of de buren', advies: 'Een handverzorgingsset: die vraagt geen bad, maar past alleen als de ontvanger deze geur en ingrediënten verdraagt.', pid: 'oc_4174002222628865' },
      { situatie: 'Klein schoencadeautje', advies: 'De rugscrubber van sisal en bamboe.', pid: 'oc_4173959362314241' },
      { situatie: 'Gevoelige huid, eczeem of parfumallergie', advies: 'Niet als verrassing: de volledige ingrediëntenlijst ontbreekt in de gecontroleerde online gegevens. Vraag eerst wat de ontvanger kan gebruiken.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'huid', vraag: 'Heeft de ontvanger een gevoelige huid, eczeem of een parfumallergie?', opties: [['nee', 'Nee'], ['ja', 'Ja'], ['weet', 'Weet ik niet']] },
        { k: 'wat', vraag: 'Waar wil je de ontvanger mee verwennen?', opties: [['bad', 'Een moment in bad of onder de douche'], ['handen', 'Iets voor de handen']] },
        { k: 'bad', vraag: 'Heeft de ontvanger een bad?', opties: [['ja', 'Ja'], ['nee', 'Nee'], ['weet', 'Weet ik niet']] },
      ],
      regels: [
        { id: 'huid', als: { huid: ['ja'] }, kop: 'Liever geen geurset als verrassing', tekst: 'In de gecontroleerde online productgegevens vonden we geen volledige ingrediëntenlijsten. Bij een gevoelige huid, eczeem of een parfumallergie kunnen we dus niet zeggen of een set geschikt is. Vraag de ontvanger wat hij of zij kan gebruiken, of kies een cadeau zonder geur.' },
        { id: 'weet-huid', als: { huid: ['weet'] }, kop: 'Eerst even navragen', tekst: 'De zes verzorgingssets worden met geur aangeboden; volledige ingrediëntenlijsten vonden we online niet. Vraag eerst welke producten en geuren de ontvanger al verdraagt. We kunnen zonder die informatie geen set als veiligste aanwijzen. Een cadeau zonder huidproduct is ook een optie.' },
        { id: 'handen', als: { wat: ['handen'] }, kop: 'Een handverzorgingsset van Housevitamin', tekst: 'Handzeep en handcrème van 220 ml met pomp, plus een mini handcrème van 30 ml. Kies citroen, groene thee of komkommer.', pid: 'oc_4174002222333954' },
        { id: 'geen-bad', als: { wat: ['bad'], bad: ['nee', 'weet'] }, kop: 'De set met aloë vera', tekst: 'Douchegel, zeep en een houten gezichtsroller: daar heb je geen bad voor nodig.', pid: 'oc_4173959376158721' },
        { id: 'bad', als: { wat: ['bad'], bad: ['ja'] }, kop: 'De badset Roos en Argan', tekst: 'Badschuim en een massageborstel in een houten doos. Wil je meer in de doos en is een kaars geen bezwaar, kijk dan naar de set Den en Winterbessen.', pid: 'oc_4173959375896577' },
      ],
    },
    uitleg: [
      { kop: 'Bad, douche of handen?', alineas: [
        'Twee van de drie badsets van green-goose zijn voor in bad: de set Roos en Argan heeft badschuim, de set Den en Winterbessen badolie. De set met aloë vera heet ook badset, maar heeft douchegel en zeep. Die past dus ook bij iemand zonder bad.',
        'De handverzorgingssets van Housevitamin zijn iets anders: een grote handzeep en handcrème voor bij de wastafel en een kleine tube voor onderweg. Een geurset is niet automatisch passend bij handen die door veel wassen geïrriteerd zijn. De opgegeven volumes zijn gelijk. De volledige samenstelling per geur is niet beschikbaar voor vergelijking.',
      ] },
      { kop: 'Wat de makers niet zeggen', alineas: [
        'In de gecontroleerde online gegevens van de zes cosmeticasets vonden we geen volledige ingrediëntenlijsten. Woorden als natuurlijk, vegan of met aloë vera zeggen niet of iemand met een gevoelige huid of allergie het kan gebruiken. Daarom raden we deze sets af als verrassing voor wie daar last van heeft.',
        'Bij de set Den en Winterbessen spreken titel en tekst elkaar tegen: de tekst noemt lotus en jojoba als geur. De set met aloë vera heet XL, maar bevat 100 ml douchegel. We hebben de sets niet zelf geroken of gebruikt.',
      ] },
      { kop: 'Parfum, ingrediënten en huid: wat weten we wel?', alineas: [
        'De American Academy of Dermatology adviseert bij atopisch eczeem parfumvrije huidverzorging. Dat is algemene deskundigenvoorlichting, geen test of goedkeuring van deze sets. De pagina noemt steun van Sanofi en Regeneron; de AAD zegt de inhoud zelf te hebben ontwikkeld.',
        'Vraag vóór aankoop een foto van de volledige INCI-lijst per flesje. Online ontbrekende informatie bewijst niet dat het etiket ontbreekt of het product onveilig is. Ook vegan, natuurlijk, aloë vera of een groene-theegeur bewijzen geen individuele huidverdraagzaamheid.',
        'De Europese Commissie licht de uitgebreidere etikettering van parfumallergenen toe: voor nieuw op de markt gebrachte cosmetica geldt de wijziging sinds 31 juli 2026, met een overgang voor eerdere voorraad tot 31 juli 2028. Een vermeld allergeen is geen algemeen onveiligheidsoordeel. Wij hebben de etiketten en marktintroductiedatum van deze exemplaren niet gecontroleerd.',
      ] },
      { kop: 'Een kaars in de doos', alineas: [
        'De set Den en Winterbessen heeft een geurkaars. De NFPA, de Amerikaanse organisatie voor brandpreventie, adviseert een brandende kaars nooit alleen te laten en hem ver weg te houden van alles wat kan branden. In een kleine badkamer met handdoeken is dat iets om op te letten.',
      ] },
      { kop: 'Op tijd voor Sinterklaas en kerst', alineas: [
        'Bij elk product staat de verwachte bezorgdag als je vandaag bestelt; dat is een schatting, geen garantie. Deze sets hebben een korte levertijd. Bestel voor Sinterklaas uiterlijk vrijdag 27 november en voor kerst uiterlijk woensdag 16 december, dan heb je marge voor drukte bij de post.',
      ] },
    ],
    zoKozenWe: 'We legden alle bad- en verzorgingssets uit onze winkel naast elkaar. De badset Den en Winterbessen en de set met aloë vera kwamen bij bezoekers van onze advertenties in de winkelwagen; daarom staan de badsets bovenaan. We kozen op wat de maker opgeeft: wat er in de doos zit, de inhoud in ml en het materiaal. We hebben de sets niet zelf gebruikt en kunnen niets zeggen over hoe ze ruiken of hoe de huid reageert. Losse handzepen staan in onze gids over vegan handzeep.',
    faq: [
      { v: 'Wat zit er in een badset van green-goose?', a: 'Dat verschilt per set. Roos en Argan: 100 ml badschuim en een massageborstel. Den en Winterbessen: 100 ml badolie, 60 ml lotion, een geurkaars, een spiegeltje en een massagestick. Aloë vera: 100 ml douchegel, een zeepje van 27 gram en een houten gezichtsroller. Alle drie in een houten doos.' },
      { v: 'Welke badset is goed voor iemand zonder bad?', a: 'De set met aloë vera en sheaboter: daar zit douchegel en zeep in, geen badschuim of badolie. Of kies een handverzorgingsset.' },
      { v: 'Is een badset een goed cadeau voor een vrouw?', a: 'Voor wie graag ontspant in bad of onder de douche wel. Weet je niet of ze een gevoelige huid heeft of niet tegen parfum kan, vraag het dan eerst: de volledige ingrediëntenlijst ontbreekt in de gecontroleerde online gegevens.' },
      { v: 'Wat is een leuk verwenpakketje voor een collega?', a: 'Een handverzorgingsset van Housevitamin: handzeep, handcrème en een mini handcrème. Daarvoor is geen bad nodig; vraag wel welke geur en huidproducten de ontvanger verdraagt.' },
      { v: 'Zijn deze sets vegan?', a: 'Housevitamin noemt de handverzorgingssets vegan en dierproefvrij. Bij de badsets van green-goose staat dat niet.' },
      { v: 'Kan ik een badset terugsturen?', a: 'Meld je retour binnen 14 dagen na ontvangst; daarna heb je volgens de shop nog 14 dagen om terug te sturen, met gratis retourlabel. Voor geopende hygiëneproducten kan een vooraf vermelde uitzondering gelden. Controleer die vóór openen op de productpagina en in het retourbeleid.' },
    ],
    bronnen: ['huidAad', 'parfumEu', 'vuur'],
    bronnenControle: '2026-11-16',
    alleSchemaVolledig: true,
    bijgewerkt: '2026-11-16',
  },
  'whisky-set-cadeau': {
    slug: 'whisky-set-cadeau',
    titel: 'Whisky set cadeau: karaf met glazen of losse glazen?',
    beschrijving: 'Zeven whiskysets naast elkaar: karaffen met 4 glazen, een set met houten standaard en sets van 6 glazen. Met maten, vaatwasser en wat de maker niet zegt.',
    kicker: 'Keuzehulp · whisky set cadeau',
    h1: 'Whisky set cadeau: welke whiskyset past bij de ontvanger?',
    kort: 'Voor kort uitschenken kun je een karaf met 4 glazen van Aulica vergelijken: gestreept, glad of geslepen. Alle drie zijn volgens de maker niet geschikt voor de vaatwasser. Moet het wel in de vaatwasser, kies dan losse glazen: de set van 6 kristallen glazen van 280 ml of de set van 6 grotere glazen van 390 ml. Er zijn ook 6 mini glaasjes, waarvan de inhoud in ml onbekend is. De set met houten standaard kwam het vaakst in de winkelwagen, maar de maker zegt niet hoeveel glazen erin zitten. Drinkt de ontvanger geen sterke drank, dan raden we een whiskyset af.',
    keuze: [
      { pid: 'oc_4174004606468097', label: 'Om neer te zetten', naam: 'Whiskyglas set met houten standaard', waarom: 'Glazen op een houten standaard van 28 bij 13 bij 10 cm; volgens de productnaam met keramische ijsblokjes. Deze set legden bezoekers van onze advertenties het vaakst in de winkelwagen van alle whiskysets.', beperking: 'De tekst noemt niet hoeveel glazen en ijsblokjes erin zitten; laat aantal en variant vóór aankoop bevestigen. Foto\'s bewijzen de leveringsomvang niet. Niet voor de vaatwasser, magnetron of oven.' },
      { pid: 'oc_4174004900626435', label: 'Karaf met glazen, gestreept', naam: 'Gestreepte whiskyset met karaf en 4 glazen van Aulica', waarom: 'Een karaf van 9,2 bij 8 bij 23,5 cm en vier gestreepte glazen van 9 bij 8 bij 8,5 cm. Aulica is een Frans familiebedrijf dat sinds 1978 servies en tafelaccessoires ontwerpt.', beperking: 'Niet voor de vaatwasser, magnetron of oven. De inhoud van karaf en glazen staat niet in de tekst.' },
      { pid: 'oc_4174004900872193', label: 'Karaf met glazen, glad', naam: 'Gladde whiskyset met karaf en 4 glazen', waarom: 'Een gladde karaf van 10 bij 10 bij 21,5 cm met vier glazen van 8,3 bij 8,3 bij 9,2 cm, voor wie een rustige vorm zoekt.', beperking: 'Volgens de maker alleen met de hand wassen. De inhoud staat niet in de tekst; actuele beschikbaarheid staat bij de prijs.' },
      { pid: 'oc_4174004901134337', label: 'Karaf met glazen, geslepen', naam: 'Geslepen whiskyset met karaf en 4 glazen', waarom: 'De hoogste karaf van de drie, 30 cm, met vier geslepen glazen van 8,3 bij 8,3 bij 9,2 cm. Volgens de maker beschermend verpakt.', beperking: 'Niet voor de vaatwasser, magnetron of oven. De inhoud staat niet in de tekst.' },
      { pid: 'oc_4174004612644866', label: 'Losse glazen, vaatwasser', naam: 'Set van 6 kristallen whiskyglazen van 280 ml', waarom: 'Zes glazen van 280 ml, 9 bij 9 bij 8 cm. Volgens de maker van kristal en geschikt voor de vaatwasser.', beperking: 'Geen karaf en geen dienblad, alleen de glazen. Of het kristal lood bevat zegt de maker niet. Vaatwasserbestendig is geen bevestiging van loodvrij materiaal; vraag de materiaalspecificatie en gebruiksinstructie na.' },
      { pid: 'oc_4174004624588801', label: 'Grote glazen met ijs', naam: 'Set van 6 whiskyglazen van 390 ml', waarom: 'Zes ruime glazen van 390 ml: plek voor ijs of een mixdrankje. Volgens de maker geschikt voor de vaatwasser.', beperking: 'Alleen de glazen, geen karaf. De maker geeft de maat van de doos, niet van één glas.' },
      { pid: 'oc_4174004620263425', label: 'Om te proeven', naam: 'Set van 6 mini whiskyglaasjes', waarom: 'Zes kleine glaasjes van 5 bij 5 bij 5 cm, om een paar whisky\'s naast elkaar te proeven. Volgens de maker geschikt voor de vaatwasser.', beperking: 'Inhoud in ml en bruikbare binnenmaat zijn onbekend. Of jouw ijsblokjes passen is niet vastgesteld.' },
    ],
    tabelKop: 'Welke whiskyset past bij jouw situatie?',
    tabel: [
      { situatie: 'Je wilt een complete set om uit te schenken', advies: 'Een karaf met 4 glazen van Aulica, bijvoorbeeld de gestreepte set.', pid: 'oc_4174004900626435' },
      { situatie: 'De ontvanger heeft een klassiek interieur', advies: 'De geslepen set met de karaf van 30 cm.', pid: 'oc_4174004901134337' },
      { situatie: 'Het moet in de vaatwasser kunnen', advies: 'De zes kristallen glazen van 280 ml; de karafsets zijn handwas.', pid: 'oc_4174004612644866' },
      { situatie: 'De ontvanger drinkt whisky met ijs', advies: 'De zes glazen van 390 ml.', pid: 'oc_4174004624588801' },
      { situatie: 'Proeven of een whiskyavond met vrienden', advies: 'De zes mini glaasjes, naast de glazen die er al zijn.', pid: 'oc_4174004620263425' },
      { situatie: 'Iets om op de kast te zetten', advies: 'De set met houten standaard; vraag na hoeveel glazen erin zitten.', pid: 'oc_4174004606468097' },
      { situatie: 'De ontvanger drinkt geen sterke drank of wil minderen', advies: 'Geen whiskyset. Kies een ander cadeau.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'drinkt', vraag: 'Drinkt de ontvanger graag whisky of andere sterke drank?', opties: [['ja', 'Ja'], ['nee', 'Nee of wil minderen'], ['weet', 'Weet ik niet']] },
        { k: 'wat', vraag: 'Wat zoek je?', opties: [['karaf', 'Een karaf met glazen'], ['glazen', 'Alleen glazen'], ['proef', 'Iets om te proeven'], ['stand', 'Iets om neer te zetten']] },
        { k: 'vaat', vraag: 'Moet het in de vaatwasser kunnen?', opties: [['ja', 'Ja'], ['nee', 'Nee, met de hand is goed']] },
      ],
      regels: [
        { id: 'drinkt-niet', als: { drinkt: ['nee'] }, kop: 'Liever geen whiskyset', tekst: 'Een karaf en glazen zijn vooral leuk voor wie whisky of sterke drank drinkt. Drinkt de ontvanger dat niet of wil die minderen, kies dan een ander cadeau.' },
        { id: 'weet', als: { drinkt: ['weet'] }, kop: 'Eerst even navragen', tekst: 'Weet je niet of de ontvanger sterke drank drinkt, vraag het dan eerst of kies iets anders. Wil je toch glazen geven, dan zijn de glazen van 390 ml ook bruikbaar voor water of fris.', pid: 'oc_4174004624588801' },
        { id: 'karaf-vaat', als: { wat: ['karaf'], vaat: ['ja'] }, kop: 'Een karafset is handwas', tekst: 'Alle drie de karafsets zijn volgens de maker niet geschikt voor de vaatwasser. Moet het in de vaatwasser, kies dan losse glazen, zoals de zes kristallen glazen van 280 ml.', pid: 'oc_4174004612644866' },
        { id: 'karaf', als: { wat: ['karaf'] }, kop: 'Een karaf met 4 glazen van Aulica', tekst: 'Kies de gestreepte set, de gladde set of de geslepen set met de karaf van 30 cm. Alle drie met de hand wassen.', pid: 'oc_4174004900626435' },
        { id: 'proef', als: { wat: ['proef'] }, kop: 'De zes mini glaasjes', tekst: 'Volgens de maker 5 bij 5 bij 5 cm en vaatwasserbestendig. Inhoud in ml en passing van ijsblokjes zijn niet bevestigd.', pid: 'oc_4174004620263425' },
        { id: 'stand-vaat', als: { wat: ['stand'], vaat: ['ja'] }, kop: 'De set met standaard is handwas', tekst: 'Volgens de maker gaan deze glazen niet in de vaatwasser. Moet dat wel, kies dan de zes kristallen glazen van 280 ml.', pid: 'oc_4174004612644866' },
        { id: 'stand', als: { wat: ['stand'] }, kop: 'De set met houten standaard', tekst: 'Mooi om neer te zetten. De maker zegt niet hoeveel glazen erin zitten; bevestig aantal en variant vóór bestellen.', pid: 'oc_4174004606468097' },
        { id: 'glazen', als: { wat: ['glazen'] }, kop: 'Zes glazen voor de vaatwasser', tekst: 'Kies de kristallen glazen van 280 ml voor een klassieke borrel, of de glazen van 390 ml als er ijs bij moet.', pid: 'oc_4174004612644866' },
      ],
    },
    uitleg: [
      { kop: 'Karaf met glazen of losse glazen?', alineas: [
        'Een karaf met 4 glazen kan passen om aan tafel uit te schenken. Gebruik een onbekende karaf niet automatisch voor langdurige opslag; vraag het bedoelde gebruik en materiaal na. Losse glazen zijn handiger voor wie al een karaf heeft of vaak met meer mensen drinkt: deze sets hebben 6 glazen.',
        'Let op het wassen. De drie karafsets van Aulica en de set met houten standaard zijn volgens de maker niet geschikt voor de vaatwasser. De drie sets van 6 glazen wel.',
      ] },
      { kop: 'Welke maat glas?', alineas: [
        'De maker noemt 280 ml en 390 ml voor twee glazensets. Dat is geen advies om die hoeveelheid alcohol in te schenken. Of een bepaald ijsblok past hangt van de binnenmaat af; die kennen we niet. Bij de mini glaasjes is alleen 5 bij 5 bij 5 cm opgegeven.',
      ] },
      { kop: 'Wat de makers niet zeggen', alineas: [
        'Bij de karafsets staan maten in cm, maar niet hoeveel ml er in de karaf en de glazen gaat. Bij de set met houten standaard staat niet hoeveel glazen en ijsblokjes erin zitten. Bij de kristallen glazen staat niet of er lood in het kristal zit. We hebben de sets niet zelf vastgehad.',
      ] },
      { kop: 'Kristal, lood en bewaren: wat bewijzen de bronnen?', alineas: [
        'Health Canada adviseert loodkristal voor kort serveren en niet voor opslag. Uit het uiterlijk of het woord kristal kunnen wij het loodgehalte van deze producten niet bepalen. De Aulica-karaffen heten glas; dat is geen onafhankelijk aangetoonde loodvrijverklaring. Bewaar de drank bij twijfel in de oorspronkelijke fles en vraag de materiaalspecificatie.',
        'Een BfR-studie uit 2024 mat met ICP-MS onder meer loodafgifte uit loodkristal in water, citroenzuur en witte wijn. Afgifte nam binnen 24 uur toe; herhaalde contacten lieten meestal minder of gelijke afgifte zien, maar na vier maanden rust weer meer. Onze modellen zijn niet getest en resultaten voor metalen heupflacons zijn niet toepasbaar op deze glazen.',
        'Er is ook relativerend bewijs: Guadagnino en collega’s vonden in 2000 afnemende afgifte bij herhaald kort contact en beoordeelden hun scenario’s destijds als zonder significant gezondheidsrisico. Die conclusie gebruikte een wekelijkse loodgrens die EFSA in 2010 niet meer passend vond. Dit rechtvaardigt geen huidige veiligheidsgarantie. Financiering en raadpleeggrenzen staan bij de bronnen.',
        'Wij zijn de verkoper en hebben deze producten niet gebruikt of getest. Een onbekende samenstelling is geen bewezen onveiligheid. Ook claims dat een glas aroma of kleur verbetert zijn niet voor deze modellen onafhankelijk aangetoond.',
      ] },
      { kop: 'Op tijd voor Sinterklaas en kerst', alineas: [
        'Bij de controle op 17 november rekent de catalogus voor deze sets met ongeveer 7 werkdagen. Controleer de verwachte bezorgdag en verzending voor jouw adres opnieuw vóór betaling. Plan extra marge voor een feestdag; wij geven geen gegarandeerde uiterste besteldatum.',
      ] },
    ],
    zoKozenWe: 'We legden alle whiskysets en whiskyglazen uit onze winkel naast elkaar. De set met houten standaard kwam bij bezoekers van onze advertenties het vaakst in de winkelwagen; daarom staat hij bovenaan. We kozen op wat de maker opgeeft: wat er in de set zit, de maten, het materiaal en of het in de vaatwasser mag. We hebben de sets niet zelf gebruikt en zeggen niets over hoe stevig het glas is. We verkopen geen whisky, alleen glazen en karaffen.',
    faq: [
      { v: 'Wat is een leuk cadeau voor een whiskyliefhebber?', a: 'Een karaf met glazen is een compleet cadeau om uit te schenken. Heeft de ontvanger al een karaf, kies dan zes glazen of een set mini glaasjes om verschillende whisky\'s te proeven.' },
      { v: 'Welke whiskyglazen mogen in de vaatwasser?', a: 'Volgens de makers de zes kristallen glazen van 280 ml, de zes glazen van 390 ml en de zes mini glaasjes. De karafsets en de set met houten standaard zijn handwas.' },
      { v: 'Wat zit er in een whisky set met karaf?', a: 'Bij de drie sets van Aulica een glazen karaf en vier bijpassende glazen. De inhoud in ml staat niet in de tekst, wel de maten in cm.' },
      { v: 'Hoe groot moet een whiskyglas zijn?', a: '280 en 390 ml zijn opgegeven glasinhouden, geen norm voor een portie of ijsmaat. Meet je ijsblokjes en vraag de bruikbare binnenmaat na. Van de mini glaasjes kennen we alleen de buitenmaat.' },
      { v: 'Wanneer moet ik bestellen voor kerst?', a: 'Controleer de actuele verwachte bezorgdag bij het product en vóór betaling. De catalogus rekent bij onze controle op 17 november met ongeveer 7 werkdagen. Neem extra marge voor feestdagdrukte; dit is geen levergarantie.' },
      { v: 'Kan ik een whiskyset terugsturen?', a: 'Meld je retour binnen 14 dagen na ontvangst; volgens het shopbeleid heb je daarna nog 14 dagen om terug te sturen, met een gratis retourlabel. Pak glas goed in voor de terugweg.' },
    ],
    actueleBestelinfo: true,
    alleSchemaVolledig: true,
    bronnen: ['kristalCanada', 'kristalBfr2024', 'kristalGuadagnino', 'loodEfsa'],
    bronnenControle: '2026-11-17',
    bijgewerkt: '2026-11-17',
  },
  // 18 nov 2026 (Henkjan: "maak dit helemaal compleet de gids van kadoly en de keuzehulpen met neutrale info"): grote rotan hanglampen van
  // Bazar Bizar (Antwerpen) via Droppery. De producten komen pas in de shop na de import; daarom zoekt elke keuze zijn product op titel (zoek, lib/gidsen-kadoly.js vulPids).
  // Maten: bazarbizar.be productpagina's (18 nov) en de Droppery-feed; regels voor maat en hoogte uit NL verlichtingsadvies (zie uitleg).
  'grote-hanglamp': {
    slug: 'grote-hanglamp',
    titel: 'Grote hanglamp (XL rotan): welke maat past bij jouw ruimte?',
    beschrijving: 'Zeven XL-hanglampen van 1 tot 1,5 meter breed naast elkaar: maat, hoogte, gewicht en welke tafel of kamer erbij past. Met de rekensom voor ophanghoogte.',
    kicker: 'Keuzehulp · grote hanglampen',
    h1: 'Grote hanglamp: welke XL-lamp past bij jouw ruimte?',
    kort: 'Een XL-hanglamp van 1 tot 1,5 meter breed past niet boven elke eettafel. Vuistregel: de lamp is hooguit half zo breed als de tafel lang is. Een lamp van 110 cm vraagt dus een tafel van zo\'n 2,20 meter, een lamp van 150 cm een tafel van 3 meter. Kleiner is je tafel, hang hem dan boven de zithoek, in een hoge woonkamer of in een vide. Laag en licht ogend: Sky XL zwart (110 cm breed, 31 cm hoog). Grootste statement: Sky XXL of Macaron XL (150 cm). Naturel en hoog: Whipped. Messing met eigen snoer: Fortune Cookie. De rotan kappen komen zonder snoer: je hebt een plafondfitting met E27-fitting nodig.',
    keuze: [
      { pid: '', zoek: ['\\bsky\\b', '\\bxl\\b', 'zwart|black'], label: 'Laagste en lichtste XL', naam: 'Sky hanglamp zwart XL', waarom: 'IJzeren frame met zwart rotan, 110 cm breed en maar 31 cm hoog. Weegt 5 kg. Door de platte vorm past hij ook onder een gewoon plafond boven een lange eettafel of de zithoek.', beperking: 'Zonder snoer en fitting: neem een plafondfitting mee. Zwart rotan laat minder licht door dan naturel; voor een donkere kamer heb je extra licht nodig.' },
      { pid: '', zoek: ['\\bsky\\b', '\\bxxl\\b'], label: 'Grootste plat model', naam: 'Sky hanglamp zwart XXL', waarom: 'Dezelfde platte Sky, maar 150 cm breed en 43 cm hoog. Weegt 10 kg. Voor een ruime woonkamer, een vide of een tafel van 3 meter.', beperking: 'Boven een gewone eettafel van 1,80 tot 2 meter is hij te groot. Laat het plafondpunt en de bevestiging controleren: 10 kg aan één haak.' },
      { pid: '', zoek: ['macaron', '\\bxl\\b'], label: 'Rond en speels', naam: 'Macaron hanglamp zwart XL', waarom: 'Rotan om een ijzeren frame, volgens Bazar Bizar 150 cm breed en 47 cm hoog. Weegt 7 kg. Een ronde, zachte vorm die als een schijf boven de ruimte hangt.', beperking: 'Even groot als de Sky XXL: alleen voor ruime kamers of een heel lange tafel. Zonder snoer en fitting.' },
      { pid: '', zoek: ['\\bdome\\b', '\\bxl\\b'], label: 'Hoge koepel, donker hout', naam: 'Dome hanglamp donkere walnoot XL', waarom: 'Rotan met een donkere walnootkleur, 100 cm breed en 84 cm hoog. Weegt 4,25 kg. Een hoge koepel die vooral naar beneden licht geeft.', beperking: 'Hoog: met 70 cm boven het tafelblad komt de bovenkant op ongeveer 2,30 meter. Onder een plafond van 2,40 meter hangt hij te krap. Zonder snoer en fitting.' },
      { pid: '', zoek: ['whipped', '\\bxl\\b'], label: 'Naturel en luchtig', naam: 'Whipped hanglamp naturel XL', waarom: 'Handgevlochten naturel rotan, ongeveer 1 meter breed en 80 tot 87 cm hoog (Bazar Bizar en Droppery noemen net andere maten). Weegt 5,4 kg. Naturel rotan laat het meeste licht door van deze lampen.', beperking: 'Hoog, net als de Dome: reken de plafondhoogte na. Handgemaakt, dus kleur en vlechtwerk verschillen per lamp. Zonder snoer en fitting.' },
      { pid: '', zoek: ['whipped', '\\bxxl\\b'], label: 'Het grootste stuk', naam: 'Whipped hanglamp naturel XXL', waarom: 'De grootste in deze gids: 138 cm breed en 103 cm hoog, weegt 13 kg. Voor hoge plafonds, een vide of een trapgat.', beperking: 'Onder een gewoon plafond van 2,40 tot 2,60 meter past hij boven een tafel niet. Zwaar: laat de bevestiging in het plafond controleren.' },
      { pid: '', zoek: ['fortune cookie|gelukskoekje'], label: 'Messing, met snoer', naam: 'Fortune Cookie hanglamp messing XL', waarom: 'IJzer in messingkleur, 100 cm breed, 70 cm diep en 31 cm hoog. Wel bekabeld met een E27-fitting, dus geen losse fitting nodig. Een gebogen vorm die het licht naar beneden kaatst.', beperking: 'Weegt bijna 13 kg en heeft geen stekker: laat hem door iemand met verstand van elektra ophangen. Metaal laat geen licht door de kap heen.' },
    ],
    tabelKop: 'Welke grote hanglamp past bij jouw ruimte?',
    tabel: [
      { situatie: 'Eettafel van 2,20 meter of langer, gewoon plafond', advies: 'Een platte lamp van rond 1 meter: hij past onder het plafond en hangt niet in je zicht.', pid: '', zoek: ['\\bsky\\b', '\\bxl\\b', 'zwart|black'] },
      { situatie: 'Eettafel van 3 meter of een heel ruime eetkamer', advies: 'Een lamp van 150 cm breed, plat of rond.', pid: '', zoek: ['\\bsky\\b', '\\bxxl\\b'] },
      { situatie: 'Tafel korter dan 2 meter', advies: 'Een XL-lamp is daar te groot. Kies twee kleinere lampen of een lamp van 50 tot 80 cm; zet de grote lamp boven de zithoek.', pid: '' },
      { situatie: 'Boven de zithoek of midden in de woonkamer', advies: 'Hier mag hij groot: de regel voor de tafel geldt niet. Kies op plafondhoogte.', pid: '', zoek: ['macaron', '\\bxl\\b'] },
      { situatie: 'Vide, trapgat of plafond boven 3 meter', advies: 'Een hoge lamp die de ruimte vult.', pid: '', zoek: ['whipped', '\\bxxl\\b'] },
      { situatie: 'Warm licht, veel licht door de kap', advies: 'Naturel rotan laat meer licht door dan zwart rotan of metaal.', pid: '', zoek: ['whipped', '\\bxl\\b'] },
      { situatie: 'Donker interieur of hout', advies: 'Een donkere walnootkleur of zwart.', pid: '', zoek: ['\\bdome\\b', '\\bxl\\b'] },
      { situatie: 'Geen losse fitting willen', advies: 'De messing lamp is al bekabeld.', pid: '', zoek: ['fortune cookie|gelukskoekje'] },
    ],
    check: {
      vragen: [
        { k: 'waar', vraag: 'Waar komt de lamp?', opties: [['tafel', 'Boven de eettafel'], ['zit', 'Boven de zithoek of midden in de kamer'], ['vide', 'In een vide, trapgat of heel hoge ruimte']] },
        { k: 'tafel', vraag: 'Hoe lang is je tafel?', opties: [['kort', 'Korter dan 2 meter'], ['lang', '2 tot 2,80 meter'], ['xl', '2,80 meter of langer'], ['geen', 'Geen tafel eronder']] },
        { k: 'plafond', vraag: 'Hoe hoog is je plafond?', opties: [['laag', 'Rond 2,40 tot 2,60 meter'], ['hoog', '2,60 tot 3 meter'], ['zeerhoog', 'Hoger dan 3 meter']] },
      ],
      regels: [
        { id: 'kort', als: { waar: ['tafel'], tafel: ['kort'] }, kop: 'Geen XL boven deze tafel', tekst: 'Een lamp van 1 meter of meer is te groot voor een tafel korter dan 2 meter: hij steekt uit en hangt in je zicht. Kies twee lampen van 40 tot 50 cm, of hang de grote lamp boven de zithoek. In de keuzehulp hanglamp boven de eettafel vind je kleinere lampen.' },
        { id: 'vide', als: { waar: ['vide'] }, kop: 'Whipped XXL', tekst: '138 cm breed en 103 cm hoog: genoeg om een hoge ruimte te vullen. Laat de bevestiging controleren, hij weegt 13 kg.', pid: '', zoek: ['whipped', '\\bxxl\\b'] },
        { id: 'xllaag', als: { tafel: ['xl'], plafond: ['laag'] }, kop: 'Sky XXL: groot maar plat', tekst: '150 cm breed en maar 43 cm hoog. Met 70 cm boven een tafel van 75 cm komt de bovenkant op ongeveer 1,90 meter, ruim onder een gewoon plafond.', pid: '', zoek: ['\\bsky\\b', '\\bxxl\\b'] },
        { id: 'xl', als: { tafel: ['xl'] }, kop: 'Macaron XL of Sky XXL', tekst: 'Beide 150 cm breed. De Macaron is rond en zacht, de Sky plat en strak.', pid: '', zoek: ['macaron', '\\bxl\\b'] },
        { id: 'langlaag', als: { tafel: ['lang'], plafond: ['laag'] }, kop: 'Sky XL zwart', tekst: '110 cm breed en 31 cm hoog: de lamp die het makkelijkst onder een gewoon plafond past.', pid: '', zoek: ['\\bsky\\b', '\\bxl\\b', 'zwart|black'] },
        { id: 'lang', als: { tafel: ['lang'] }, kop: 'Een lamp van ongeveer 1 meter', tekst: 'De Sky XL is plat, de Whipped XL en Dome XL zijn hoog en vragen een plafond van 2,60 meter of meer. De Fortune Cookie in messing is al bekabeld.', pid: '', zoek: ['whipped', '\\bxl\\b'] },
        { id: 'zit', als: { waar: ['zit'] }, kop: 'Hier mag hij groot', tekst: 'Boven de zithoek geldt de tafelregel niet. Kies op plafondhoogte: plat (Sky, Macaron) onder een gewoon plafond, hoog (Whipped, Dome) als er ruimte is.', pid: '', zoek: ['macaron', '\\bxl\\b'] },
      ],
    },
    uitleg: [
      { kop: 'Hoe groot mag een hanglamp boven de eettafel zijn?', alineas: [
        'Verlichtingswinkels hanteren een eenvoudige regel: de lamp, of alle lampen samen, is hooguit half zo breed als de tafel lang is. Lucide noemt het zo: bij een ronde tafel van 100 cm hooguit een lamp van 50 cm. Tolhuijs zegt het voor lange tafels: tel de doorsnede van de lampen op, dat moet minder zijn dan de helft van de tafellengte.',
        'Voor de lampen in deze gids betekent dat: een lamp van 100 tot 110 cm boven een tafel van 2 tot 2,20 meter of langer, een lamp van 138 tot 150 cm boven een tafel van 2,80 tot 3 meter. Is je tafel korter, dan oogt een XL-lamp te zwaar. Het is een vuistregel, geen wet: boven een zithoek of midden in een grote kamer mag hij groter.',
      ] },
      { kop: 'Hoe hoog hang je hem op?', alineas: [
        'Boven een eettafel hangt de onderkant van de lamp meestal 60 tot 80 cm boven het tafelblad. Zo kijk je er zittend onderdoor en stoot je je hoofd niet als je opstaat. Philips Hue noemt voor een hoger plafond: 7,5 cm hoger per 30 cm plafond boven 2,44 meter.',
        'Reken bij een hoge lamp na of hij onder je plafond past: tafelhoogte (meestal rond 75 cm) plus 60 tot 80 cm plus de hoogte van de lamp. Voor de Dome XL van 84 cm hoog is dat 2,20 tot 2,40 meter tot de bovenkant. Voor de Sky XL van 31 cm hoog maar 1,65 tot 1,85 meter. Daar komt nog het snoer naar het plafond bij.',
      ] },
      { kop: 'Snoer, fitting en ophangen', alineas: [
        'De rotan kappen van Bazar Bizar komen zonder snoer, fitting en lamp. Je hebt een plafondfitting nodig: een plafondkap met snoer en een E27-fitting. De naturel witte fitting van Bazar Bizar heeft volgens de maker 250 cm snoer en is geschikt voor E27-lampen tot 40 watt. Er is ook een zwarte met katoenen snoer.',
        'De Fortune Cookie is wel bekabeld, met een E27-fitting maar zonder stekker. Laat hem aansluiten op het plafondpunt.',
        'Zware lampen: de Whipped XXL weegt 13 kg, de Fortune Cookie bijna 13 kg en de Sky XXL 10 kg. Hang die aan een haak die in een balk of betonplafond zit, niet alleen aan een plug in gips.',
      ] },
      { kop: 'Rotan: wat moet je weten?', alineas: [
        'Rotan is gevlochten plantenvezel en licht van gewicht voor zijn formaat. Elke lamp is met de hand gemaakt in Indonesië, dus kleur en vlechtwerk verschillen per stuk. Bazar Bizar noemt zulke verschillen normaal bij handwerk. Dat is een fabrikantclaim over productvariatie, geen uitsluiting van het herroepingsrecht bij Kadoly.',
        'Naturel rotan laat het meeste licht door en geeft een patroon op muur en plafond. Zwart rotan geeft minder licht en meer contrast. Gebruik een lamp met warm wit licht, rond 2700 Kelvin, en let op het maximale wattage van de fitting.',
        'Bazar Bizar raadt aan rotan buiten af te dekken, omdat de zon de kleur kan laten verbleken. Binnen hoeft dat niet; stof hem af met een zachte droge doek of borstel.',
      ] },
      { kop: 'Levering en retour', alineas: [
        'Bazar Bizar verstuurt vanuit Kontich bij Antwerpen. Droppery noemt een levertijd van 2 tot 5 werkdagen. Controleer de doos bij aankomst: schade meld je volgens Bazar Bizar binnen 3 dagen, met foto\'s van de doos, de verpakking en de lamp.',
        'Je hebt 14 dagen bedenktijd. Een kap van 1,5 meter terugsturen is een flink pakket, dus meet eerst je tafel en plafond na met deze gids.',
      ] },
    ],
    // 19 november: winkelbevestiging/fitting en retourbeleid kunnen conflicteren; zie broncheck.
    zoKozenWe: 'We kozen zeven grote hanglampen van Bazar Bizar, een Belgisch merk uit Kontich dat handgemaakte lampen van rotan maakt in Indonesië. De maten komen van de productpagina\'s van Bazar Bizar (18 november 2026) en uit de productgegevens van Droppery, waar Kadoly ze inkoopt; waar die twee verschillen, staat dat erbij. De regels voor maat en hoogte komen uit verlichtingsadvies van Lucide, Tolhuijs, Straluma en Philips Hue. We hebben de lampen niet zelf opgehangen. Kadoly verdient aan een bestelling; daarom staat bij elke lamp ook wanneer hij niet past.',
    faq: [
      { v: 'Wat moet ik vóór aankoop van Sky, Dome of Whipped bevestigen?', a: 'Controleer de meegeleverde fitting en kabel. De winkeltekst van Sky XL en Whipped XL noemt zowel inbegrepen als niet inbegrepen onderdelen. Bevestig de uitvoering, het totale bedrag en de retourkosten vóór betalen. Onze broncheck van 19 november licht de tegenstrijdigheden toe: gids.kadoly.com/onderzoek-en-bronnen#instroom-19nov.' },
      { v: 'Hoe groot moet een hanglamp boven de eettafel zijn?', a: 'Vuistregel: hooguit half zo breed als de tafel lang is. Boven een tafel van 2 meter dus een lamp tot ongeveer 1 meter, of twee lampen van samen 1 meter.' },
      { v: 'Hoe hoog hang je een hanglamp boven de eettafel?', a: 'De onderkant meestal 60 tot 80 cm boven het tafelblad. Grote lampen iets hoger, kleine iets lager.' },
      { v: 'Past een XL-hanglamp onder een gewoon plafond?', a: 'Een platte wel: de Sky XL is 31 cm hoog. Hoge modellen zoals de Dome XL (84 cm) en Whipped XL (80 tot 87 cm) komen tot 2,20 tot 2,40 meter; reken het na met je plafondhoogte.' },
      { v: 'Zit er een snoer bij de rotan lamp?', a: 'Nee. De rotan kappen van Bazar Bizar komen zonder snoer en fitting. Je hebt een plafondfitting met E27-fitting nodig. Alleen de Fortune Cookie in messing is bekabeld, wel zonder stekker.' },
      { v: 'Welke lamp past in een rotan hanglamp?', a: 'Een E27-lamp. Kies warm wit licht, rond 2700 Kelvin, en niet meer watt dan de fitting aangeeft: bij de naturel witte fitting van Bazar Bizar is dat 40 watt.' },
      { v: 'Hoeveel lampen hang je boven een lange eettafel?', a: 'Bij een tafel van 2 meter of langer vaak twee of drie lampen, of één brede lamp. Tel de breedte van de lampen op: samen hooguit de helft van de tafellengte.' },
      { v: 'Kan ik een grote rotan lamp retourneren?', a: 'Volgens het Kadoly-retourbeleid meld je binnen 14 dagen na ontvangst dat je wilt herroepen; daarna heb je nog 14 dagen om terug te sturen. De beleidspagina noemt een gratis retourlabel. Je mag beoordelen zoals in een winkel; meer gebruik kan waardevermindering geven. De productpagina spreekt over retour op eigen kosten: bevestig deze tegenspraak vóór aankoop bij Kadoly. Originele verpakking en ongebruikt zijn hier geen absolute voorwaarden. Kleine handwerkverschillen sluiten herroepen niet uit.' },
    ],
    bijgewerkt: '2026-11-19',
  },
  // 18 nov 2026 (Henkjan: "Ok we doen eerst europa ... zet de goede content erbij"): high ticket. Buitensauna's van Baltresto (Maardu, Estland;
  // dealeraanvraag verstuurd of klaar). Modellen en levering: baltresto.com/shop/outdoor-saunas en /delivery (18 nov). Gaat live zodra de
  // producten in de shop staan (vulPids zoekt op titel).
  'buitensauna': {
    slug: 'buitensauna',
    titel: 'Buitensauna of barrelsauna: welke maat, welk hout en welke kachel?',
    beschrijving: 'Barrelsauna\'s van 2 tot 4 meter naast elkaar: hoeveel mensen, met of zonder kleedruimte, vuren of thermowood, elektrisch of hout. Met wat je vooraf regelt: ondergrond, stroom en levering.',
    kicker: 'Keuzehulp · buitensauna',
    h1: 'Buitensauna kopen: welke barrelsauna past bij jouw tuin?',
    kort: 'Kies eerst het aantal mensen en of je een kleedruimte wilt, dan het hout en de kachel. Een barrel van 2 meter is ruim voor 2 tot 4 mensen; met een buitenbank of kleedruimte wordt hij langer, maar niet ruimer binnen. Thermowood gaat buiten langer mee dan vuren. Een elektrische kachel voor een sauna van deze maat vraagt meestal krachtstroom; een houtkachel heeft geen stroom nodig. Deze sauna\'s worden op bestelling gemaakt: reken op ruim twee maanden levertijd, en zorg voor een vlakke ondergrond en een plek waar de vrachtwagen kan lossen.',
    keuze: [
      { pid: '', zoek: ['sauna', 'barrel|ton', '\\b2 ?m|2,0 ?m|200 ?cm'], label: 'Compact voor 2 tot 4 mensen', naam: 'Barrelsauna 2 meter, 4 personen', waarom: 'De kleinste volwaardige barrel: past in een gewone achtertuin en is snel warm door het kleine volume.', beperking: 'Geen kleedruimte en geen bankje buiten: je kleedt je binnen om.' },
      { pid: '', zoek: ['sauna', 'barrel|ton', '2[,.]4 ?m|240 ?cm'], label: 'Met bankje buiten', naam: 'Barrelsauna 2,4 meter, 4 personen, met buitenbank', waarom: 'Binnen even ruim als de 2 meter, maar met een overdekte zitplek buiten om af te koelen.', beperking: 'Het bankje telt niet als zitplaats binnen.' },
      { pid: '', zoek: ['sauna', 'barrel|ton', '\\b3 ?m|3,0 ?m|300 ?cm', 'kleed|dressing'], label: 'Met kleedruimte', naam: 'Barrelsauna 3 meter, 4 personen, met kleedruimte', waarom: 'Een aparte kleedruimte voor de saunaruimte: je hangt je kleren droog op en de warmte blijft binnen.', beperking: 'Langer en zwaarder: meet de plek en de weg naar de tuin goed na.' },
      { pid: '', zoek: ['sauna', 'barrel|ton', '3[,.]6 ?m|360 ?cm'], label: 'Voor 6 mensen', naam: 'Barrelsauna 3,6 meter, 6 personen, met buitenbank', waarom: 'Ruim genoeg voor een gezin of vrienden, met een zitplek buiten.', beperking: 'Een grotere ruimte vraagt een zwaardere kachel; elektrisch is dat meestal krachtstroom.' },
      { pid: '', zoek: ['sauna', 'barrel|ton', '\\b4 ?m|4,0 ?m|400 ?cm', '8'], label: 'Het grootste model', naam: 'Barrelsauna 4 meter, 8 personen, met kleedruimte', waarom: 'Voor 8 mensen met een kleedruimte: voor grote tuinen, een B&B of een vakantiehuis.', beperking: 'Langste levertijd en het zwaarste transport; lossen gaat vaak met een kraan.' },
    ],
    tabelKop: 'Welke buitensauna past bij jouw situatie?',
    tabel: [
      { situatie: 'Gewone achtertuin, 2 tot 4 mensen', advies: 'Een barrel van rond 2 meter.', pid: '', zoek: ['sauna', 'barrel|ton', '\\b2 ?m|2,0 ?m|200 ?cm'] },
      { situatie: 'Je wilt buiten kunnen afkoelen', advies: 'Een model met overdekte buitenbank.', pid: '', zoek: ['sauna', 'barrel|ton', '2[,.]4 ?m|240 ?cm'] },
      { situatie: 'Je wilt je droog omkleden', advies: 'Een model met kleedruimte, vanaf 3 meter.', pid: '', zoek: ['sauna', 'barrel|ton', '\\b3 ?m|3,0 ?m|300 ?cm', 'kleed|dressing'] },
      { situatie: 'Gezin of vrienden, 5 of 6 mensen', advies: 'Een barrel van 3,6 meter of meer.', pid: '', zoek: ['sauna', 'barrel|ton', '3[,.]6 ?m|360 ?cm'] },
      { situatie: 'Geen krachtstroom in de tuin', advies: 'Kies een houtkachel, of een kleine elektrische kachel tot ongeveer 3,6 kW in een kleine sauna.', pid: '' },
      { situatie: 'Binnen, op zolder of in de badkamer', advies: 'Een buitensauna is daar niet voor gemaakt. Kijk naar een infraroodcabine.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'wie', vraag: 'Met hoeveel mensen tegelijk?', opties: [['klein', '2 tot 4'], ['zes', '5 of 6'], ['acht', '7 of 8']] },
        { k: 'kleed', vraag: 'Wil je een kleedruimte of buitenbank?', opties: [['kleed', 'Kleedruimte'], ['bank', 'Bankje buiten'], ['nee', 'Hoeft niet']] },
        { k: 'stroom', vraag: 'Heb je krachtstroom in de tuin?', opties: [['ja', 'Ja, of ik laat het aanleggen'], ['nee', 'Nee'], ['weet', 'Weet ik niet']] },
      ],
      regels: [
        { id: 'acht', als: { wie: ['acht'] }, kop: 'Barrelsauna 4 meter voor 8', tekst: 'Met kleedruimte. Reken op het zwaarste transport en lossen met een kraan.', pid: '', zoek: ['sauna', 'barrel|ton', '\\b4 ?m|4,0 ?m|400 ?cm', '8'] },
        { id: 'zes', als: { wie: ['zes'] }, kop: 'Barrelsauna 3,6 meter', tekst: 'Ruimte voor 6, met een zitplek buiten.', pid: '', zoek: ['sauna', 'barrel|ton', '3[,.]6 ?m|360 ?cm'] },
        { id: 'kleed', als: { kleed: ['kleed'] }, kop: 'Barrelsauna 3 meter met kleedruimte', tekst: 'Je kleedt je droog om en de warmte blijft in de saunaruimte.', pid: '', zoek: ['sauna', 'barrel|ton', '\\b3 ?m|3,0 ?m|300 ?cm', 'kleed|dressing'] },
        { id: 'bank', als: { kleed: ['bank'] }, kop: 'Barrelsauna 2,4 meter met buitenbank', tekst: 'Binnen ruim voor 4, buiten een overdekte plek om af te koelen.', pid: '', zoek: ['sauna', 'barrel|ton', '2[,.]4 ?m|240 ?cm'] },
        { id: 'geenstroom', als: { stroom: ['nee', 'weet'] }, kop: 'Kies een houtkachel', tekst: 'Een elektrische kachel voor een barrel voor 4 mensen vraagt meestal krachtstroom. Een houtkachel heeft geen stroom nodig. Of laat een elektricien kijken wat er kan.' },
        { id: 'klein', als: { wie: ['klein'] }, kop: 'Barrelsauna 2 meter', tekst: 'Ruim voor 2 tot 4 mensen en snel warm.', pid: '', zoek: ['sauna', 'barrel|ton', '\\b2 ?m|2,0 ?m|200 ?cm'] },
      ],
    },
    uitleg: [
      { kop: 'Hoe groot moet je buitensauna zijn?', alineas: [
        'Reken ongeveer 60 cm bank per persoon. Een barrel van 2 meter lang is ruim voor 2 tot 4 mensen; van 3,6 meter of meer voor 6. Een buitenbank of kleedruimte maakt de sauna langer, maar het saunadeel zelf niet groter.',
        'Hoe kleiner de saunaruimte, hoe sneller hij warm is en hoe minder stroom of hout hij kost. Kies dus niet groter dan je echt gebruikt.',
      ] },
      { kop: 'Vuren of thermowood?', alineas: [
        'Baltresto maakt hun sauna\'s van vuren (spruce) of thermowood. Thermowood is met hitte behandeld: donkerder, stabieler en beter bestand tegen regen en zon. Vuren is lichter van kleur en goedkoper, maar moet buiten om de één à twee jaar worden behandeld om grauw worden en scheuren tegen te gaan.',
      ] },
      { kop: 'Elektrisch of hout?', alineas: [
        'Een elektrische kachel is makkelijk: thermostaat aan en wachten. Voor een barrel voor 4 mensen of meer is dat meestal een kachel van 6 tot 9 kW, en die vraagt krachtstroom van 400 volt. Laat dat door een elektricien aanleggen. Alleen een kleine kachel tot ongeveer 3,6 kW kan op een gewone groep.',
        'Een houtkachel heeft geen stroom nodig en geeft de sfeer van een echte Finse sauna. Je stookt zelf bij en hebt een rookafvoer nodig. Houd rekening met de buren en met stookadvies bij slecht weer.',
      ] },
      { kop: 'Ondergrond, vergunning en levering', alineas: [
        'Een barrelsauna ligt op houten dragers en heeft een vlakke, stevige ondergrond nodig: tegels, een betonplaat of betonpoeren. Een bijgebouw in de achtertuin is vaak vergunningvrij, maar check het op omgevingsloket.nl met je eigen adres.',
        'Baltresto maakt elke sauna op bestelling: volgens hun leveringspagina 8 tot 9 weken productie en daarna hooguit 10 dagen transport naar Nederland of Duitsland. De vrachtwagen levert tot waar hij kan komen; het lossen regel je zelf, bij grote modellen vaak met een kraan of een paar sterke helpers. Montage zit er niet bij.',
      ] },
    ],
    zoKozenWe: 'We kozen barrelsauna\'s van Baltresto, een fabrikant uit Maardu in Estland die volgens eigen zeggen al 17 jaar buitensauna\'s en houtgestookte hottubs maakt. Modellen, houtsoorten, kachels en levering komen van baltresto.com (18 november 2026). De regels voor maat en stroom zijn algemene vuistregels. We hebben de sauna\'s niet zelf getest. Kadoly verdient aan een bestelling; daarom staat bij elke sauna ook wanneer hij niet past.',
    faq: [
      { v: 'Hoe lang is de levertijd van een barrelsauna?', a: 'Bij Baltresto 8 tot 9 weken productie, daarna hooguit 10 dagen transport naar Nederland of Duitsland. Bestel je in januari, dan zit je in het voorjaar in de sauna.' },
      { v: 'Heb ik krachtstroom nodig voor een barrelsauna?', a: 'Voor een elektrische kachel van 6 tot 9 kW, die bij een barrel voor 4 mensen of meer hoort, meestal wel. Een houtkachel heeft geen stroom nodig.' },
      { v: 'Is thermowood beter dan vuren?', a: 'Buiten gaat thermowood langer mee zonder behandeling. Vuren is goedkoper maar moet om de één à twee jaar behandeld worden.' },
      { v: 'Wordt de sauna in elkaar gezet geleverd?', a: 'De sauna komt met de vrachtwagen. Het lossen en neerzetten regel je zelf; montage zit er niet bij. Meet vooraf de weg naar je tuin.' },
      { v: 'Heb ik een vergunning nodig?', a: 'Vaak niet voor een bijgebouw in de achtertuin, maar het hangt af van maat, hoogte en plek. Check het op omgevingsloket.nl.' },
      { v: 'Hoeveel mensen passen in een barrelsauna van 2 meter?', a: 'Ruim 2 tot 4 mensen. Wil je met 6, kies dan 3,6 meter of meer.' },
    ],
    bijgewerkt: '2026-11-18',
  },
  // 18 nov 2026: massagestoelen van Rest Lords (Olsztyn, Polen; officiële Europese verdeler van iRest, eigen merk Massaggio). Namen, prijzen
  // en kenmerken: restlords.com/en/?p=38 (18 nov). Afmetingen en gewicht staan niet op het overzicht en staan dus niet in deze gids.
  'massagestoel': {
    slug: 'massagestoel',
    titel: 'Massagestoel kopen: welke iRest of Massaggio past bij jou?',
    beschrijving: 'Zes massagestoelen van iRest en Massaggio naast elkaar: welk mechanisme, welke massage voor benen en voeten, en voor wie ze passen.',
    kicker: 'Keuzehulp · massagestoelen',
    h1: 'Massagestoel kopen: welke past bij jou?',
    kort: 'Het verschil tussen massagestoelen zit vooral in het mechanisme en in wat er naast je rug gemasseerd wordt. Een 2D-mechanisme beweegt op en neer en opzij, 3D en 4D duwen ook dieper en wisselen van tempo. Wil je ook je kuiten en voeten, kies dan een stoel met kuitmassage en voetrollers. Voor rug, nek en voeten zonder extra\'s: Massaggio Eccellente 2 PRO. Meer kuitmassage: Esclusivo 2 of iRest Supearl. Het hele lichaam met airbags en stretchen: Massaggio Stravagante 2. Diepe 4D-massage met verwarming: iRest Grandease of Brillactiq.',
    keuze: [
      { pid: '', zoek: ['grandease|a550'], label: 'Diepe massage met warmte', naam: 'iRest Grandease (A550)', waarom: 'Een 4D-mechanisme voor diepe massage, met dubbele verwarming via een grafeenmat.', beperking: 'Een van de duurdere stoelen in deze gids. Afmetingen en gewicht staan niet op het overzicht van Rest Lords: meet je ruimte en vraag ze op.' },
      { pid: '', zoek: ['brillactiq|a665'], label: 'Het meest uitgebreid', naam: 'iRest Brillactiq (A665)', waarom: '4D-massage met een systeem dat je lichaam scant voordat de massage begint.', beperking: 'De duurste stoel in deze gids.' },
      { pid: '', zoek: ['stravagante'], label: 'Het hele lichaam', naam: 'Massaggio Stravagante 2', waarom: '3D-mechanisme met 64 airbags en stretchen van het hele lichaam.', beperking: 'Veel airbags betekent een stevige knijpmassage; niet iedereen vindt dat prettig.' },
      { pid: '', zoek: ['supearl|a336'], label: 'Kuiten en voeten', naam: 'iRest Supearl (A336)', waarom: 'Mechanische kuitmassage en voetrollers, met een slim 2D-systeem voor je rug.', beperking: '2D gaat minder diep dan 3D of 4D.' },
      { pid: '', zoek: ['esclusivo'], label: 'Golvende kuitmassage', naam: 'Massaggio Esclusivo 2', waarom: 'SL-vorm van 135 cm voor rug en billen, golvende kuitmassage en drie voetrollers.', beperking: 'Minder extra\'s dan de duurdere modellen.' },
      { pid: '', zoek: ['eccellente', 'pro'], label: 'Instap met voetmassage', naam: 'Massaggio Eccellente 2 PRO', waarom: 'SL-vorm, voetrollers en stretchen van het onderlichaam, voor een lagere prijs.', beperking: 'Geen 3D- of 4D-mechanisme.' },
    ],
    tabelKop: 'Welke massagestoel past bij jou?',
    tabel: [
      { situatie: 'Vooral rug en nek, niet te duur', advies: 'Een stoel met SL-vorm en voetrollers.', pid: '', zoek: ['eccellente', 'pro'] },
      { situatie: 'Vaak zware benen of moeie voeten', advies: 'Een stoel met kuitmassage en voetrollers.', pid: '', zoek: ['supearl|a336'] },
      { situatie: 'Het hele lichaam, met airbags', advies: 'Veel airbags en stretchen.', pid: '', zoek: ['stravagante'] },
      { situatie: 'Diepe massage en warmte voor de rug', advies: 'Een 4D-mechanisme met verwarming.', pid: '', zoek: ['grandease|a550'] },
      { situatie: 'Pacemaker, rugklacht of zwanger', advies: 'Vraag eerst je arts. Makers raden een massagestoel in die gevallen vaak af.', pid: '' },
    ],
    check: {
      vragen: [
        { k: 'benen', vraag: 'Wil je ook je kuiten en voeten laten masseren?', opties: [['ja', 'Ja'], ['nee', 'Vooral rug en nek']] },
        { k: 'diep', vraag: 'Hoe stevig mag de massage zijn?', opties: [['diep', 'Diep en stevig'], ['zacht', 'Rustig en ontspannend']] },
      ],
      regels: [
        { id: 'diepbenen', als: { benen: ['ja'], diep: ['diep'] }, kop: 'Massaggio Stravagante 2', tekst: '3D met 64 airbags en stretchen van het hele lichaam.', pid: '', zoek: ['stravagante'] },
        { id: 'diep', als: { diep: ['diep'] }, kop: 'iRest Grandease (A550)', tekst: '4D voor diepe massage, met verwarming via een grafeenmat.', pid: '', zoek: ['grandease|a550'] },
        { id: 'benen', als: { benen: ['ja'] }, kop: 'iRest Supearl (A336)', tekst: 'Kuitmassage en voetrollers, met een 2D-mechanisme voor je rug.', pid: '', zoek: ['supearl|a336'] },
        { id: 'rug', als: { benen: ['nee'] }, kop: 'Massaggio Eccellente 2 PRO', tekst: 'SL-vorm voor rug en billen, voetrollers en een lagere prijs.', pid: '', zoek: ['eccellente', 'pro'] },
      ],
    },
    uitleg: [
      { kop: '2D, 3D of 4D?', alineas: [
        'Het mechanisme is het deel met de massagekoppen achter je rug. Een 2D-mechanisme beweegt op en neer en naar links en rechts. Een 3D-mechanisme duwt ook naar voren, dus dieper in je spieren. 4D voegt daar wisselend tempo en ritme aan toe, zoals bij een masseur.',
      ] },
      { kop: 'SL-vorm, kuiten en voeten', alineas: [
        'Een SL-vorm betekent dat de massagekoppen je rug volgen van je nek tot onder je billen. Wil je ook je benen, kijk dan naar kuitmassage (met rollers of airbags) en voetrollers. Airbags knijpen in armen, heupen en benen; dat voelt stevig.',
      ] },
      { kop: 'Ruimte en levering', alineas: [
        'Een massagestoel kantelt naar achteren en heeft in liggende stand extra ruimte achter zich nodig. Meet de plek en de deuren. Rest Lords levert met DPD op een pallet, in 2 tot 6 werkdagen naar Nederland, België en Duitsland; je zet hem zelf in elkaar.',
      ] },
    ],
    zoKozenWe: 'We kozen zes stoelen van Rest Lords, de Poolse Europese verdeler van iRest en het eigen merk Massaggio. Namen en kenmerken komen van de modellenpagina van Rest Lords (18 november 2026). Afmetingen en gewicht staan daar niet; die zetten we erbij zodra we ze van de leverancier hebben. We hebben de stoelen niet zelf getest. Kadoly verdient aan een bestelling; daarom staat bij elke stoel ook een beperking.',
    faq: [
      { v: 'Wat is het verschil tussen 2D, 3D en 4D bij een massagestoel?', a: '2D beweegt op en neer en opzij. 3D duwt ook dieper je spieren in. 4D wisselt daarbij van tempo en ritme.' },
      { v: 'Wat betekent SL-vorm?', a: 'De massagekoppen volgen je rug van je nek tot onder je billen, zodat ook je onderrug en billen gemasseerd worden.' },
      { v: 'Hoe wordt een massagestoel bezorgd?', a: 'Rest Lords levert met DPD op een pallet, in 2 tot 6 werkdagen naar Nederland, België en Duitsland. Je zet de stoel zelf in elkaar.' },
      { v: 'Mag iedereen in een massagestoel?', a: 'Met een pacemaker, een rugklacht of als je zwanger bent: vraag eerst je arts.' },
    ],
    bijgewerkt: '2026-11-18',
  },
};
// Cadeautips (21 nov 2026): hubs per ontvanger en moment, opgebouwd uit de keuzes hierboven (lib/gidsen-cadeautips.js).
Object.assign(GIDSEN, MEUBELS); // eettafels en kasten via Droppery (21 nov 2026, lib/gidsen-meubels.js)
Object.assign(GIDSEN, WONEN); // manden en bijzettafels (21 nov 2026, lib/gidsen-wonen.js)
Object.assign(GIDSEN, cadeauTips(GIDSEN));
Object.assign(GIDSEN, feestGidsen(GIDSEN)); // 20 cadeaugidsen feestdagen (1 dec 2026, Henkjan: "3 . ja ."; lib/gidsen-feest.js)
Object.assign(GIDSEN, homeStaging(GIDSEN)); // home staging (24 nov 2026, lib/gidsen-homestaging.js): één pagina per AI-gat
Object.assign(GIDSEN, radarGidsen(GIDSEN)); // 30 gidsen uit Demand Radar (1 dec 2026, Henkjan: "Maak 30 gidsen ism demandradar"; keuzes live uit de catalogus, lib/gidsen-radar.js)
export const GIDS_IDS = Object.keys(GIDSEN);








// Producten die nog geen vaste shop-id hebben (nieuw via Droppery, 18 nov 2026): een keuze, tabelregel of checkregel met zoek (lijst van
// regex-teksten die allemaal in de producttitel moeten staan) krijgt de id van het eerste leverbare product dat past. cat = { id: { t, vr } }.
export function vulPids(cat) {
  if (!cat) return 0; const items = Object.entries(cat); let n = 0;
  const vind = z => { if (!Array.isArray(z) || !z.length) return ''; const rs = z.map(x => new RegExp(x, 'i')); const ok = items.filter(([, i]) => i && rs.every(r => r.test(String(i.t || i.title || '')))); const lev = ok.find(([, i]) => i.vr !== false) || ok[0]; return lev ? lev[0] : ''; };
  for (const g of Object.values(GIDSEN)) for (const lijst of [g.keuze || [], g.tabel || [], (g.check && g.check.regels) || []]) for (const k of lijst) if (k && k.zoek && !k.vast) { const id = vind(k.zoek); if (id && id !== k.pid) { k.pid = id; n++; } }
  return n;
}
