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
  { slug: 'sierkussen', t: 'sierkussen', v: 18100, wie: 'op de bank of het bed', re: 'sierkussen|kussenhoes|\\bkussen\\b', uit: 'hond|\\bkat(?:ten)?(?:\\b|kussen|mand|bed|huis)|zitkussen|stoelkussen|vloerkussen|nanotech|hoofdkussen', min: 10, max: 90 },
  { slug: 'wanddecoratie', t: 'wanddecoratie', v: 18100, wie: 'aan een lege muur', re: 'wanddecoratie|wandbord|wandpaneel|wandspiegel|wanddeco|muurdecoratie|wandobject|wandplank', min: 15, max: 200 },
  { slug: 'geurstokjes', t: 'geurstokjes', v: 18100, wie: 'voor een vaste geur in huis', re: 'geurstok|huisparfum|reed ?diffuser|rietdiffuser|diffuser|geurverspreider', uit: 'f[oö]hn|haar|auto', min: 8, max: 80 },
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
  // Longtail (1 dec 2026, Henkjan: "Ja bouw maar zorg voor niet straffen van google"): zoekterm met één eigenschap. Een gids waarvan de keuze voor de helft of meer
  // al in een andere gids staat, krijgt noindex en gaat uit sitemap en llms (overlap in vulRadar), zodat er geen bijna gelijke pagina's in Google staan.
  { slug: 'gouden-ketting-dames-verguld', t: 'gouden ketting dames', v: 9900, wie: 'verguld of goudkleurig, voor elke dag', re: '(ketting|collier).*(goud|verguld)|(goud|verguld).*(ketting|collier)', uit: 'heren|armband|ring\\b|oorbel|enkelband', min: 15, max: 150, lt: 5 },
  { slug: 'gouden-ring-dames', t: 'gouden ring dames', v: 9900, wie: 'verguld of goudkleurig, ook verstelbaar', re: '\\bring\\b.*(goud|verguld)|(goud|verguld).*\\bring\\b', uit: 'servet|paddenstoel|heren', min: 15, max: 150, lt: 5 },
  { slug: 'ketting-met-kralen', t: 'ketting met kralen', v: 8100, wie: 'kleurig, met parels of edelsteen', re: '(ketting|collier).*(kraal|kralen|parel|steen|miyuki)|(kraal|kralen|parel|miyuki).*(ketting|collier)', uit: 'armband|heren', min: 15, max: 150 },
  { slug: 'zilveren-armband-dames', t: 'zilveren armband dames', v: 6600, wie: 'sterling zilver of zilverkleurig', re: '(armband|bangle).*(zilver|sterling|925)|(zilver|sterling|925).*(armband|bangle)', uit: 'verguld|heren|mannen|kaart', min: 15, max: 200 },
  { slug: 'zilveren-ketting-dames', t: 'zilveren ketting dames', v: 6600, wie: 'sterling zilver, voor elke dag', re: '(ketting|collier).*(zilver|sterling|925)|(zilver|sterling|925).*(ketting|collier)', uit: 'verguld|heren|armband|ring\\b', min: 15, max: 300 },
  { slug: 'zilveren-ring-dames', t: 'zilveren ring dames', v: 4400, wie: 'sterling zilver, smal of opvallend', re: '\\bring\\b.*(zilver|sterling|925)|(zilver|sterling|925).*\\bring\\b', uit: 'verguld|goudkleurig|heren|servet|ketting|hond', min: 15, max: 150 },
  { slug: 'bangle-armband', t: 'bangle armband', v: 4400, wie: 'een stevige armband die blijft zitten', re: 'bangle|slavenarmband|armband.*(stijf|open)', min: 15, max: 150 },
  { slug: 'bedelarmband', t: 'bedelarmband', v: 3600, wie: 'met bedels of munten', re: '(armband).*(bedel|charm|munt)|(bedel|charm|munt).*(armband)', uit: 'kaart', min: 15, max: 150 },
  { slug: 'hanglamp-woonkamer', t: 'hanglamp woonkamer', v: 8100, wie: 'groot genoeg voor de woonkamer (vanaf 40 cm)', re: 'hanglamp.*(xl|\\bl\\b|groot|grote|[4-9]\\d ?cm)|(xl|groot|grote|[4-9]\\d ?cm).*hanglamp|lampenkap.*([4-9]\\d ?cm)', min: 40, max: 900 },
  { slug: 'hanglamp-slaapkamer', t: 'hanglamp slaapkamer', v: 6600, wie: 'klein en zacht licht (tot 35 cm)', re: 'hanglamp.*(\\bs\\b|\\bm\\b|klein|[12]\\d ?cm|3[0-5] ?cm)|(klein|[12]\\d ?cm).*hanglamp', min: 30, max: 400 },
  { slug: 'japandi-hanglamp', t: 'japandi hanglamp', v: 4400, wie: 'rustig, licht hout en natuurlijke vezels', re: 'hanglamp.*(japandi|bamboe|raffia|papier|jute|naturel|natuurlijk)|(japandi|bamboe|raffia|jute).*hanglamp', min: 30, max: 900 },
  { slug: 'houten-hanglamp', t: 'houten hanglamp', v: 3600, wie: 'van hout of met houten details', re: 'hanglamp.*(hout|walnoot|eiken|teak|notenhout)|(hout|walnoot|eiken|teak).*hanglamp', min: 30, max: 900 },
  { slug: 'zwarte-hanglamp', t: 'zwarte hanglamp', v: 3600, wie: 'strak en donker', re: 'hanglamp.*zwart|zwart.*hanglamp|lampenkap.*zwart', min: 25, max: 900 },
  { slug: 'beige-hanglamp', t: 'beige hanglamp', v: 3600, wie: 'licht en warm van kleur', re: 'hanglamp.*(beige|creme|crème|ecru|naturel|lichtbruin)|(beige|crème|lichtbruin).*hanglamp', min: 25, max: 900 },
  { slug: 'tafellamp-op-batterij', t: 'tafellamp op batterij', v: 2900, wie: 'zonder stopcontact, op tafel of buiten', re: '(tafellamp|lampje|lamp).*(oplaadbaar|draadloos|batterij|usb)|(oplaadbaar|oplaadbare|draadloze|batterij).*(tafellamp|lamp)', uit: 'hanglamp|vloerlamp', min: 15, max: 150 },
  { slug: 'staande-leeslamp', t: 'staande leeslamp', v: 6600, wie: 'naast de leesstoel of bank', re: 'vloerlamp|staande lamp|leeslamp|booglamp', min: 40, max: 900 },
  { slug: 'bijzettafel-buiten', t: 'bijzettafel buiten', v: 8100, wie: 'voor terras of balkon, ook binnen te gebruiken', re: 'bijzettafel.*(buiten|tuin|terras)|(buiten|tuin).*bijzettafel', min: 20, max: 300 },
  { slug: 'houten-bijzettafel', t: 'houten bijzettafel', v: 5400, wie: 'warm hout naast bank of bed', re: 'bijzettafel.*(hout|mango|teak|eiken|walnoot|notenhout)|(hout|houten|mango|teak).*bijzettafel', min: 25, max: 600 },
  { slug: 'zwarte-bijzettafel', t: 'zwarte bijzettafel', v: 4400, wie: 'strak, metaal of hout', re: 'bijzettafel.*zwart|zwart.*bijzettafel', min: 20, max: 600 },
  { slug: 'bijzettafel-bank', t: 'bijzettafel voor bank', v: 3600, wie: 'naast of over de armleuning', re: 'bijzettafel.*(bank|dienblad|klein|compact|c-?vorm|handvat)|(compacte|kleine).*bijzettafel', min: 20, max: 300 },
  { slug: 'ronde-bijzettafel', t: 'ronde bijzettafel', v: 3600, wie: 'rond, voor een zachte vorm', re: 'bijzettafel.*(rond|ø)|ronde.*bijzettafel', min: 20, max: 600 },
  { slug: 'opbergmand-met-deksel', t: 'opbergmand met deksel', v: 4400, wie: 'om rommel uit het zicht te houden', re: '(mand|opbergbox|opbergdoos|opbergkorf).*deksel', uit: 'wasmand|ijs|snoep|glas', min: 15, max: 200 },
  { slug: 'rieten-wasmand', t: 'rieten wasmand', v: 3600, wie: 'gevlochten, voor badkamer of slaapkamer', re: 'wasmand.*(riet|rotan|bamboe|waterhyacint|bananenvezel|zeegras|jute)|(riet|rotan|bamboe|waterhyacint|bananenvezel|zeegras).*wasmand', min: 20, max: 200 },
  { slug: 'houten-dienblad', t: 'houten dienblad', v: 3600, wie: 'om te serveren of als decoratie', re: '(dienblad|serveerplank|plateau|serveerblad).*(hout|mango|eiken|acacia|bamboe)|(hout|houten|mango|eiken|bamboe).*(dienblad|serveerplank|plateau)', min: 10, max: 120 },
  { slug: 'porseleinen-servies', t: 'porseleinen servies', v: 3600, wie: 'borden, kommen en schalen voor elke dag', re: 'porselein|dinerbord|dessertbord|soepkom|diepe? bord|serviesset', uit: 'plateau|vaas', min: 10, max: 300 },
  { slug: 'glazen-vaas', t: 'glazen vaas', v: 2900, wie: 'helder of gekleurd glas', re: 'vaas.*(glas|glazen)|(glas|glazen).*vaas', min: 10, max: 150 },
  { slug: 'metalen-wanddecoratie', t: 'metalen wanddecoratie', v: 3600, wie: 'van metaal of cortenstaal', re: '(wand|muur).*(metaal|metalen|ijzer|cortenstaal|staal)|(metaal|metalen|ijzer|cortenstaal).*(wand|muur)', uit: 'tafel|lamp', min: 15, max: 250 },
  { slug: 'houten-wanddecoratie', t: 'houten wanddecoratie', v: 2900, wie: 'warm hout aan de muur', re: '(wand|muur).*(hout|houten)|(hout|houten).*(wand|muur)', uit: 'tafel|lamp|plank', min: 15, max: 250 },
  { slug: 'plantenbak-cortenstaal', t: 'plantenbak cortenstaal', v: 6600, wie: 'roestbruin staal dat jaren meegaat', re: 'corten.*(bak|kolom|pot|schaal|zuil|säule|standaard|plantenkolom)|(bak|kolom|pot|schaal|säule|standaard).*corten', uit: 'lantaarn|skull|bord|vuurschaal', min: 25, max: 400 },
  { slug: 'kunstplant-buiten', t: 'kunstplant buiten', v: 2900, wie: 'groen op terras of balkon zonder water geven', re: '(kunstplant|kunstboom|nepplant|kunstgras).*(buiten|uv|tuin|terras)|(buiten|uv).*(kunstplant|kunstboom)', min: 15, max: 300 },
  { slug: 'kerstversiering-buiten', t: 'kerstversiering buiten', v: 3600, wie: 'voor tuin, voordeur of balkon', re: '(kerst|rendier|winter|christmas).*(buiten|tuin|voordeur|weerbestendig)|(buiten|tuin).*(kerst|rendier)', min: 10, max: 200 },
  { slug: 'opbergbox-kerstballen', t: 'opbergbox kerstballen', v: 4400, wie: 'om kerstballen heel te bewaren', re: '(opberg|bewaar).*(kerst|bal)|kerstbal.*(opberg|box|doos)', min: 8, max: 80 },
  { slug: 'kraamcadeau-jongen', t: 'kraamcadeau jongen', v: 5400, wie: 'voor een pasgeboren jongen', re: '(baby|ledikant|nursery|kinderkamer|babykamer|spaarpot).*(blauw|walvis|leeuw|hippo|giraffe|superheld|mint|camel)|(blauw|walvis|leeuw|hippo|giraffe|superheld|safari|teddy).*(baby|nursery|kinderkamer|ledikant)', min: 15, max: 100 },
  { slug: 'kraamcadeau-meisje', t: 'kraamcadeau meisje', v: 4400, wie: 'voor een pasgeboren meisje', re: '(baby|ledikant|nursery|kinderkamer|babykamer|spaarpot).*(roze|konijn|hert|regenboog|hart|wolk|paars)|(roze|konijn|hert|regenboog).*(baby|nursery|kinderkamer|ledikant|spaarpot)', min: 15, max: 80 },
  { slug: 'kerstcadeau-voor-man', t: 'kerstcadeau voor man', v: 22200, wie: 'voor hem, onder de boom', divers: 1, re: 'whisky|scheer|herensok|heren|mannen|bier|flesopener|cocktail', uit: 'dames|vrouw|poster|kerstbal|oma|slak', min: 10, max: 100 },
  { slug: 'afscheidscadeau-collega', t: 'afscheidscadeau collega', v: 5400, wie: 'als bedankje bij vertrek', divers: 1, re: 'mok|kaars|plantje|notitieboek|tegel|theelicht|onderzetter|sokken|dienblad|kandelaar', uit: 'kerst', min: 10, max: 35 },
  { slug: 'cadeau-idee-vrouw', t: 'cadeau idee vrouw', v: 12100, wie: 'iets moois voor in huis', divers: 1, re: 'geurkaars|plaid|vaas|kandelaar|dienblad|sierkussen|kussenhoes|fruitschaal|theekop|wanddecoratie|spiegel', min: 20, max: 70 },
  { slug: 'verjaardagscadeau-vrouw', t: 'verjaardagscadeau vrouw', v: 4400, wie: 'voor haar verjaardag', divers: 1, re: 'oorbel|ring\\b|armband|ketting|badset|wellness|geurkaars|haarclip|broche', uit: 'kerst|heren|kaart', min: 20, max: 60 },
  { slug: 'leuke-cadeautjes-vrouwen', t: 'leuke cadeautjes voor vrouwen', v: 6600, wie: 'klein en leuk, onder de 25 euro', divers: 1, re: 'haarclip|haarspeld|broche|sokken|mok|oorbel|kaars|badset|zeep|armbandkaart|enkelband', uit: 'heren|mannen|kerst', min: 8, max: 25 },
  // 7 cadeaugidsen uit het voorstel van 27 nov (lib/gids-idee.js, taak wjvssw, Henkjan 1 dec: "3 . ja ."), gebouwd als taak jso3lb (OnO q4l14o):
  // ze kwamen via lib/gidsen-feest.js niet live omdat hun producten nog geen gidsfeiten hadden. Hier kiezen ze live uit de catalogus.
  // kop = titel en H1 (de cadeauvraag), voor = alleen producten die volgens de winkel uiterlijk die dag in huis zijn (zolang die dag nog komt),
  // vers = producten die al in een andere gids staan schuiven achteraan (geen dubbele producten, geen noindex door overlap).
  // v = 0: geen eigen Demand Radar-volume gemeten; de pagina noemt dan ook geen zoekvolume.
  { slug: 'cadeau-beste-vriendin-onder-25', t: 'cadeau voor je beste vriendin', kop: 'Cadeau voor je beste vriendin onder 25 euro', v: 0, vers: 1, voor: '2026-12-10', divers: 1, wie: 'voor je beste vriendin', re: 'bff|best ?friend|bestie|vriendin|vriendschap|friendship|better half|gin to my|partner in crime|soul ?sister|happily ever|armbandkaart|badset|cadeauset|giftset|wellness|geurkaars|haarclip|enkelband|oorbel', uit: 'heren|mannen|oma|opa|kerstbal|baby', min: 8, max: 25, alle: 'Alle cadeautjes voor vriendinnen bij Kadoly' },
  { slug: 'cadeau-koffie-thee-onder-30', t: 'cadeau voor koffie- en theeliefhebbers', kop: 'Cadeau voor koffie- en theeliefhebbers onder 30 euro', v: 0, vers: 1, voor: '2026-12-10', divers: 1, wie: 'voor wie elke dag koffie of thee drinkt', re: '\\bmok(ken)?\\b|espresso|koffie|\\bthee(?!licht)|cappuccino|latte|beker', uit: 'kaars|kandelaar|theelicht|waxine|geur|tafel\\b|kerstbal|muurcirkel|wandcirkel|tuin|buiten', min: 8, max: 30, alle: 'Alles voor koffie en thee bij Kadoly' },
  { slug: 'cadeau-tiener-onder-30', t: 'cadeau voor een tiener', kop: 'Cadeau voor een tiener onder 30 euro', v: 0, vers: 1, voor: '2026-12-10', divers: 1, wie: 'voor een tiener of jong volwassene', re: 'haarclip|haarspeld|haarklem|scrunchie|sleutelhanger|tasje|telefoon|oorbel|enkelband|armband|ketting|sokken|ring\\b|broche|spel\\b|puzzel', uit: 'baby|heren|mannen|oma|opa|kerstbal|kinderkamer|ledikant|goud 14|sterling', min: 8, max: 30, alle: 'Alle accessoires bij Kadoly' },
  { slug: 'armband-cadeau-onder-25', t: 'armband als cadeau', kop: 'Armband cadeau onder 25 euro', v: 0, vers: 1, voor: '2026-12-10', wie: 'voor haar, om te geven', re: 'armband|bangle', uit: 'heren|mannen|horloge', min: 8, max: 25, alle: 'Alle armbanden bij Kadoly' },
  { slug: 'oorbellen-cadeau-onder-50', t: 'oorbellen als cadeau', kop: 'Oorbellen cadeau onder 50 euro', v: 0, vers: 1, voor: '2026-12-10', wie: 'voor haar, om te geven', re: 'oorbel|oorknop|creool|hoops|ear ?cuff|oorhanger', min: 10, max: 50, alle: 'Alle oorbellen bij Kadoly' },
  { slug: 'ketting-cadeau-onder-45', t: 'ketting als cadeau', kop: 'Ketting cadeau onder 45 euro', v: 0, vers: 1, voor: '2026-12-10', wie: 'voor haar, om te geven', re: 'ketting|collier', uit: 'heren|hond|sleutel|mok|kerst|armband|enkel|bril|telefoon|tas', min: 10, max: 45, alle: 'Alle kettingen bij Kadoly' },
  { slug: 'kerstcadeau-collega-onder-25', t: 'kerstcadeau voor een collega', kop: 'Kerstcadeau voor collega onder 25 euro', v: 0, vers: 1, voor: '2026-12-10', divers: 1, wie: 'voor een collega, neutraal en bruikbaar', re: '\\bmok\\b|geurkaars|kaars|plantje|notitieboek|onderzetter|sokken|theelicht|dienblad|kandelaar|zeep|handcr[eè]me|kerstbal|tegel', uit: 'baby|kinderkamer|dames|heren|oma|opa', min: 10, max: 25, alle: 'Alle kleine cadeaus bij Kadoly' },
  { slug: 'origineel-cadeau-man', t: 'origineel cadeau man', v: 4400, wie: 'iets wat hij nog niet heeft', divers: 1, re: 'whisky|cocktail|flesopener|kaasschaaf|kaassnij|champagneglas|bamboe sok|herensok|scheer|ijsblok', uit: 'dames|vrouw|kerstbal|poster|oma|slak', min: 10, max: 80 },
  // 10 kerstgidsen sieraden en cadeaus voor haar (3 dec 2026, taak ydrbm3, OnO bw842b). Zoekvraag uit Demand Radar (api/zoekvraag thema sieraden,
  // kadoly-cadeau en spiritueel, NL, opgehaald 26 tot 29 nov 2026): kerstcadeaus voor vrouwen 8.100 per maand (december 60.500), moissanite 3.600,
  // ketting met hartje 3.600, sieraad met edelsteen 1.300 (december 2.900). De andere zes zijn cadeauvragen zonder eigen gemeten volume (v = 0, dan
  // noemt de pagina geen zoekvolume; broche viel af: alle broches hebben dezelfde prijs). Overgeslagen omdat er al een pagina is: ketting met naam (/naamketting-met-naam), oorbellen dames, gouden
  // oorbellen; omdat de winkel te weinig heeft: sieradendoos (1 product), horloge dames (0), cadeau voor oma (3), ketting met initiaal (1).
  // Nieuwe velden: vr1 = eerste FAQ-vraag; eerst = de eerste keus komt bij voorkeur uit deze soort; marge = de eerste keus heeft bij voorkeur marge (mg > 0).
  // voor 23 december = alleen producten die volgens de winkel vóór kerst in huis zijn; de laatste besteldag per product staat in het koopblok (lib/gids-shop.js).
  { slug: 'kerstcadeau-vrouw-onder-30', t: 'kerstcadeaus voor vrouwen', kop: 'Kerstcadeau voor vrouw onder 30 euro', vr1: 'Wat is een goed kerstcadeau voor een vrouw onder 30 euro?', v: 8100, vers: 1, marge: 1, voor: '2026-12-23', divers: 1, wie: 'voor haar, onder de boom', re: 'oorbel|armband|ketting|enkelband|\\bring\\b|haarclip|haarklem|broche|badset|cadeauset|giftset|geurkaars|sokken|armbandkaart|sjaal', uit: 'heren|mannen|baby|\\boma\\b|\\bopa\\b|kerstbal|hond|kinder|slipper', min: 10, max: 30, alle: 'Alle cadeautjes voor haar bij Kadoly' },
  { slug: 'moissanite-sieraden', t: 'moissanite', kop: 'Moissanite sieraad als kerstcadeau', vr1: 'Wat is een goed moissanite sieraad als cadeau?', v: 3600, vers: 1, marge: 1, voor: '2026-12-23', wie: 'met moissanite als steen', re: 'moissanite', uit: 'heren', min: 30, max: 200, alle: 'Alle moissanite sieraden bij Kadoly' },
  { slug: 'ketting-met-hartje', t: 'ketting met hartje', kop: 'Ketting met hartje of ander sieraad met een hart', vr1: 'Wat is een mooie ketting met hartje als cadeau?', v: 3600, marge: 1, voor: '2026-12-23', eerst: 'ketting|collier', wie: 'met een hart als hanger of motief', re: '(ketting|collier|hanger|\\bring\\b|oorbel|armband).*(hart|love)|(hart|love).*(ketting|collier|hanger|\\bring\\b|oorbel|armband)', uit: 'festival|heren|tegel|decoratie|herinnering|kaart', min: 15, max: 90, alle: 'Alle sieraden met een hart bij Kadoly' },
  { slug: 'sieraad-met-edelsteen', t: 'sieraad met edelsteen', kop: 'Sieraad met edelsteen als kerstcadeau', vr1: 'Wat is een mooi sieraad met edelsteen als cadeau?', v: 1300, vers: 1, marge: 1, voor: '2026-12-23', lt: 10, wie: 'met agaat, lapis lazuli, rozenkwarts of een andere steen', re: '(armband|ketting|oorbel|\\bring\\b|hanger).*(agaat|howliet|lapis|amazoniet|amethist|rozenkwarts|maansteen|chalcedon|edelste|jade|turkoois|tijgeroog|labradoriet|aventurijn|granaat|citrien|onyx)|(agaat|howliet|lapis|amazoniet|amethist|rozenkwarts|maansteen|chalcedon|edelste|jade|turkoois|tijgeroog|labradoriet|aventurijn|granaat|citrien|onyx).*(armband|ketting|oorbel|\\bring\\b|hanger)', uit: 'heren|mannen', min: 15, max: 120, alle: 'Alle sieraden met edelsteen bij Kadoly' },
  { slug: 'kerstsieraden', t: 'kerstsieraden', kop: 'Kerstsieraden: ketting, armband en oorbellen met kerstmotief', vr1: 'Welke sieraden met een kerstmotief zijn er?', v: 0, vers: 1, marge: 1, voor: '2026-12-23', wie: 'om te dragen met de feestdagen', re: '(ketting|oorbel|armband|\\bring\\b|broche|hanger|enkelband|haarclip).*(kerst|sneeuwvlok|rendier|\\bski\\b|christmas|gingerbread|zuurstok|pepermunt)|(kerst|sneeuwvlok|rendier|\\bski\\b|christmas|gingerbread).*(ketting|oorbel|armband|\\bring\\b|broche|haarclip)', uit: 'obsidiaan|tuin|decoratie|heren', min: 10, max: 120, alle: 'Alle sieraden bij Kadoly' },
  { slug: 'parel-oorbellen', t: 'parel oorbellen', kop: 'Parel oorbellen als kerstcadeau', vr1: 'Wat zijn mooie parel oorbellen als cadeau?', v: 0, vers: 1, marge: 1, voor: '2026-12-23', wie: 'met zoetwaterparel of parelmoer', re: '(oorbel|hoops?\\b|oorknop|stud|threader|creool).*(parel|pearl)|(parel|pearl).*(oorbel|hoops?\\b|oorknop|stud|threader|creool)', uit: 'ketting|armband|haar', min: 15, max: 150, alle: 'Alle oorbellen bij Kadoly' },
  { slug: 'creolen', t: 'creolen', kop: 'Creolen als kerstcadeau', vr1: 'Wat zijn mooie creolen als cadeau?', v: 0, vers: 1, marge: 1, voor: '2026-12-23', wie: 'ronde oorringen, klein of groot', re: 'creool|creolen|\\bhoops?\\b|hoepel', uit: 'parel|ketting|armband|haar', min: 15, max: 120, alle: 'Alle oorbellen bij Kadoly' },
  { slug: 'haarclip-cadeau', t: 'haarclip', kop: 'Haarclip als cadeau voor haar', vr1: 'Welke haarclip geef je als cadeau?', v: 0, vers: 1, marge: 1, voor: '2026-12-23', wie: 'voor dik, lang of halflang haar', re: 'haarclip|haarklem|haarspeld|klauwclip|scrunchie', min: 8, max: 40, alle: 'Alle haaraccessoires bij Kadoly' },
  { slug: 'enkelbandje', t: 'enkelbandje', kop: 'Enkelbandje als cadeau', vr1: 'Wat is een mooi enkelbandje als cadeau?', v: 0, vers: 1, marge: 1, voor: '2026-12-23', wie: 'verstelbaar en waterbestendig', re: 'enkelband', min: 10, max: 80, alle: 'Alle enkelbandjes bij Kadoly' },
  { slug: 'oorknopjes', t: 'oorknopjes', kop: 'Oorknopjes als kerstcadeau', vr1: 'Wat zijn mooie oorknopjes als cadeau?', v: 0, vers: 1, marge: 1, voor: '2026-12-23', wie: 'klein en voor elke dag', re: 'oorknop|\\bstuds?\\b|oorsteker', uit: 'parel|ketting|armband|heren', min: 15, max: 100, alle: 'Alle oorbellen bij Kadoly' },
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
  // vers-gidsen (cadeaugidsen) als laatste: zij ontwijken producten die al in een andere gids staan
  const bezet = new Set(Object.values(G).filter(g => g && !g.radar).flatMap(g => (g.keuze || []).map(k => k.pid)));
  const vandaag = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' });
  for (const r of [...RADAR.filter(x => !x.vers), ...RADAR.filter(x => x.vers)]) {
    const re = new RegExp(r.re, 'i'), weg = r.uit ? new RegExp(r.uit, 'i') : null, ltMax = r.lt || 7;
    const opTijd = i => !r.voor || vandaag > r.voor || leverDatum(i.lt).toISOString().slice(0, 10) <= r.voor; // na die dag geldt alleen ltMax
    const kand = items.filter(i => i && i.id && i.t && i.img && i.vr !== false && (!mag || mag(i)) && re.test(i.t) && !(weg && weg.test(i.t)))
      .map(i => Object.assign({}, i, { _p: thuis(i) })).filter(i => i._p >= r.min && i._p <= r.max && N(i.lt) > 0 && N(i.lt) <= ltMax && opTijd(i))
      .map(i => Object.assign(i, { _s: Math.log1p(N(i.v)) + 2 * Math.log1p(N(i.f)) + (N(i.rc) ? N(i.r) * Math.log1p(N(i.rc)) : 0) + 1.5 * Math.log1p(Math.max(0, N(i.mg))) + N(i.sc) / 100 - (r.vers && bezet.has(i.id) ? 1000 : 0) }))
      .sort((a, b) => b._s - a._s);
    const kies = [], soort = {}, perSoort = r.divers ? 1 : 99;
    for (const i of kand) { if (kies.some(x => lijkt(x, i, r.t))) continue; const m = String((i.t.match(re) || [''])[0]).toLowerCase().replace(/(en|s|je|jes)$/, ''); if ((soort[m] || 0) >= perSoort) continue; soort[m] = (soort[m] || 0) + 1; kies.push(i); if (kies.length >= 6) break; }
    // eerste keus (3 dec 2026, taak ydrbm3): bij voorkeur uit de soort van de zoekvraag (eerst) en met marge voor Kadoly (marge); anders de hoogste score
    if (r.eerst || r.marge) { const ee = r.eerst ? new RegExp(r.eerst, 'i') : null, goed = i => (!ee || ee.test(i.t)) && (!r.marge || N(i.mg) > 0);
      const j = [kies.findIndex(goed), kies.findIndex(i => !ee || ee.test(i.t)), kies.findIndex(i => !r.marge || N(i.mg) > 0)].find(x => x > 0 || x === 0);
      if (j > 0) kies.unshift(kies.splice(j, 1)[0]); }
    uit[r.slug] = kies.length;
    const g = G[r.slug]; if (!g) continue;
    if (kies.length < 4) { g.keuze = []; continue; }
    for (const i of kies) bezet.add(i.id);
    const prijzen = kies.map(i => i._p), dag = i => nlDatum(leverDatum(i.lt));
    const gebruikt = new Set(); const lab = (i, n) => { if (n === 0) return 'Onze eerste keus'; let l = label(i, n, prijzen); if (gebruikt.has(l)) l = i._p === Math.min(...prijzen) && !gebruikt.has('Voordeligst') ? 'Voordeligst' : i._p === Math.max(...prijzen) && !gebruikt.has('Luxer') ? 'Luxer' : (i.b && !gebruikt.has('Van ' + i.b) ? 'Van ' + i.b : 'Ook goed'); gebruikt.add(l); return l; };
    g.keuze = kies.map((i, n) => ({ pid: i.id, label: lab(i, n), naam: i.t,
      waarom: (i.b ? 'Van ' + i.b + '. ' : '') + euro(i._p) + ' met verzending, besteld vandaag in huis ' + dag(i) + '.' + (N(i.rc) >= 3 ? ' Beoordeeld met ' + String(N(i.r)).replace('.', ',') + ' van 5 door ' + N(i.rc) + ' kopers.' : ''),
      beperking: '' }));
    const [a, b, c] = kies, lo = Math.min(...prijzen), hi = Math.max(...prijzen);
    g.kort = 'Onze eerste keus: ' + a.t + ' voor ' + euro(a._p) + ', in huis ' + dag(a) + '. Ook goed: ' + b.t + ' (' + euro(b._p) + ')' + (c ? ' of ' + c.t + ' (' + euro(c._p) + ')' : '') + '. Alle prijzen inclusief verzending.';
    g.titel = r.kop ? r.kop + ': ' + kies.length + ' ideeën van ' + euro(lo) + ' tot ' + euro(hi) : hoofd(r.t) + ' kopen: ' + kies.length + ' keuzes van ' + euro(lo) + ' tot ' + euro(hi);
    g.beschrijving = (r.kop || hoofd(r.t) + ' ' + r.wie) + ': ' + kies.length + ' keuzes uit de winkel, met prijs inclusief verzending en bezorgdag. Eerste keus: ' + a.t + '.';
    g.tabel = g.keuze.map((k, n) => ({ situatie: k.label, advies: euro(kies[n]._p) + ', in huis ' + dag(kies[n]), pid: k.pid }));
    g.faq = [
      { v: r.vr1 || (r.kop ? 'Wat is een goed ' + r.t + '?' : 'Wat is een goede ' + r.t + '?'), a: 'Onze eerste keus is ' + a.t + (a.b ? ' van ' + a.b : '') + ' voor ' + euro(a._p) + ' inclusief verzending. Wil je iets anders, kijk dan naar ' + b.t + '.' },
      r.kop ? { v: 'Zit de verzending in de prijs?', a: 'Ja. Elk product op deze pagina kost met verzending hooguit ' + r.max + ' euro, nu van ' + euro(lo) + ' tot ' + euro(hi) + '. De prijs komt live uit de winkel; wordt een product duurder of is het niet meer op tijd leverbaar, dan valt het vanzelf weg.' } : { v: 'Wat kost een ' + r.t + '?', a: 'Op deze pagina van ' + euro(lo) + ' tot ' + euro(hi) + ', inclusief btw en verzending. De prijs komt live uit de winkel.' },
      { v: 'Is het op tijd in huis?', a: 'Besteld vandaag is de snelste keuze in huis ' + nlDatum(leverDatum(Math.min(...kies.map(i => N(i.lt))))) + '. Bij elk product staat de eigen bezorgdag. Dat is een schatting, geen garantie.' },
      { v: 'Kan ik het terugsturen?', a: 'Meld je retour binnen 14 dagen na ontvangst; per product staat of het retourlabel gratis is.' },
    ];
    g.bijgewerkt = new Date().toISOString().slice(0, 10);
    if (r.kop) g.kicker = 'Cadeautips · tot ' + r.max + ' euro met verzending' + (r.voor && vandaag <= r.voor ? ' · in huis vóór ' + Number(r.voor.slice(8)) + ' december' : '');
    // eigen feiten over juist deze keuze (geen sjabloontekst): materialen, prijsspreiding, merken, snelste bezorgdag
    const mat = {}; for (const i of kies) for (const [re, l] of KENMERK) if (re.test(i.t)) { mat[l] = (mat[l] || 0) + 1; break; }
    const ps = prijzen.slice().sort((x, y) => x - y), med = ps[Math.floor(ps.length / 2)], merken = [...new Set(kies.map(i => i.b).filter(Boolean))];
    const matZin = Object.entries(mat).sort((x, y) => y[1] - x[1]).map(([l, n]) => n + ' ' + klein(l)).join(', ');
    g.uitleg = [{ kop: 'Wat valt op aan deze ' + kies.length + ' keuzes', alineas: [
      'Ze kosten van ' + euro(lo) + ' tot ' + euro(hi) + ' inclusief verzending; de middelste prijs is ' + euro(med) + '.' + (matZin ? ' Naar materiaal of soort: ' + matZin + '.' : '') + (merken.length ? ' Ze komen van ' + merken.length + (merken.length === 1 ? ' maker: ' : ' makers: ') + merken.slice(0, 5).join(', ') + '.' : ''),
      'Besteld vandaag is de snelste keuze in huis ' + nlDatum(leverDatum(Math.min(...kies.map(i => N(i.lt))))) + ', de langzaamste ' + nlDatum(leverDatum(Math.max(...kies.map(i => N(i.lt))))) + '.',
    ] }].concat(g.uitleg.filter(u => u.kop === 'Hoe kozen we?'));
  }
  // Geen bijna gelijke pagina's in Google: grote zoekterm eerst; een gids waarvan de helft of meer van de keuzes al in een andere gids staat krijgt noindex
  const vast = Object.entries(G).filter(([id, g]) => g && !g.radar && (g.keuze || []).length).map(([id, g]) => [id, new Set(g.keuze.map(k => k.pid))]);
  for (const r of RADAR.slice().sort((a, b) => b.v - a.v)) {
    const g = G[r.slug]; if (!g) continue; g.noindex = false; g.dubbel = null; const A = (g.keuze || []).map(k => k.pid); if (A.length < 4) continue;
    const hit = vast.find(([id, B]) => A.filter(p => B.has(p)).length / A.length >= 0.5);
    if (hit) { g.noindex = true; g.dubbel = hit[0]; uit[r.slug] = 'dubbel:' + hit[0]; continue; }
    vast.push([r.slug, new Set(A)]);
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
      titel: r.kop || hoofd(r.t) + ' kopen: de beste keuzes', beschrijving: (r.kop || hoofd(r.t) + ' ' + r.wie) + ', met prijs inclusief verzending en bezorgdag.',
      kicker: r.kop ? 'Cadeautips · tot ' + r.max + ' euro met verzending' : hoofd(r.t) + ' · ' + r.wie,
      h1: r.kop ? r.kop + ': wat past?' : hoofd(r.t) + ': welke kies je?', maxPrijs: r.kop ? r.max : undefined,
      kort: '', tabelKop: 'Welke past bij jou?', tabel: [], faq: [],
      uitleg: [{ kop: 'Hoe kozen we?', alineas: [
        'We zochten in de winkel naar ' + (r.kop ? 'cadeaus ' + r.wie + ' tot ' + r.max + ' euro met verzending' : r.t) + ' die nu leverbaar zijn en binnen een paar werkdagen in huis zijn, en zetten bovenaan wat bezoekers het meest bekijken en bewaren. Bijna gelijke producten (zelfde merk, andere kleur) staan er één keer in.',
        'De keuze ververst zich vanzelf: is een product uitverkocht of te laat, dan schuift de volgende op. Prijs en bezorgdag komen live uit de winkel. Kadoly verdient aan elke verkoop.',
      ] }],
      zoKozenWe: !r.v ? 'Gekozen als cadeauvraag voor de feestdagen. Elk product kost met verzending hooguit ' + r.max + ' euro en is binnen een paar werkdagen in huis; bij elk product staat de verwachte bezorgdag. Producten die al in een andere gids van ons staan, laten we hier zo veel mogelijk weg.' : 'Gekozen op vraag: "' + r.t + '" wordt in Nederland ongeveer ' + r.v.toLocaleString('nl-NL') + ' keer per maand gezocht (Demand Radar, november 2026).',
    };
  }
  return uit;
}

// voor het raster "Meer bij Kadoly" (lib/gidsen-alle.js-vorm)
export const RADAR_ALLE = Object.fromEntries(RADAR.map(r => [r.slug, { re: r.re, uit: r.uit, kop: r.alle || 'Alle ' + r.t.replace(/^(\w)/, x => x) + ' bij Kadoly' }]));
