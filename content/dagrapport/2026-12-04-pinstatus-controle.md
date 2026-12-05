# Boekpins: publicatiestatus, 4 december 2026

Gecontroleerd 2026-12-04T13:46:42.090Z. Dit is een controleverslag, geen publicatieopdracht.

## Drie geplande pins

De provider bevestigt onderstaande planning op kadolyshop, account `6afb8a5d86e8bb18f844fc95`. Alle drie hebben status `scheduled`, target `pending`, nog geen bevestigde pin-ID, permalink of publicatietijd. Registratie in het boekenlog rond05:41UTC bewijst geen publicatie.

| Boek | Provider-ID | Gepland Curaçao | Provider | Clickmind na herstel |
|---|---|---|---|---|
| Christmas stocking stuffer: Joyful Christmas Word Search | `6b1252670661d3ac86627bcf` | 2026-12-04 10:30 | scheduled / pending | gepland |
| Stocking stuffer for women: Manifest Your Sh*t: 5 Minute Manifestation Journal | `6b1252746a8fb8c39e234fb6` | 2026-12-04 13:30 | scheduled / pending | gepland |
| White elephant gift under $5: Sharpen Your Mind While the Toots Align | `6b1252740661d3ac86627c12` | 2026-12-04 16:30 | scheduled / pending | gepland |

## Daadwerkelijk intern hersteld

Drie bestaande Clickmind-paspoorten stonden foutief op `geplaatst`. Met het huidige bestaande opslageindpunt is uitsluitend hun status naar `gepland` veranderd. Volledige teruglezing bevestigt dat alle andere velden identiek zijn: originele copy, afbeelding, medium/doel, datum, bestemming en onbekende cijfers. Er zijn geen posts of planningen gewijzigd, geen nieuwe paspoorten gemaakt en geen prestatiecijfers ingevuld.

- [pin:bs-20261204-sok-puzzel-bx4c](https://hjdk-api-henq.vercel.app/api/mm?op=stuk&id=pin%3Abs-20261204-sok-puzzel-bx4c)
  Bedoelde bestemming uit intern pinlog: https://stockingbooks.com/free-printable-christmas-word-search?utm_source=pinterest&utm_content=20261204-sok-puzzel-bx4c
  Beeld uit provider: https://stockingbooks.com/pin/B0DMZTBX4C-sok-puzzel.png

- [pin:bs-20261204-sok-haar-y1lr](https://hjdk-api-henq.vercel.app/api/mm?op=stuk&id=pin%3Abs-20261204-sok-haar-y1lr)
  Bedoelde bestemming uit intern pinlog: https://stockingbooks.com/stocking-stuffers?utm_source=pinterest&utm_content=20261204-sok-haar-y1lr#for-her
  Beeld uit provider: https://stockingbooks.com/pin/B0DMFSY1LR-sok-haar.png

- [pin:bs-20261204-we-ruzie-hq7x](https://hjdk-api-henq.vercel.app/api/mm?op=stuk&id=pin%3Abs-20261204-we-ruzie-hq7x)
  Bedoelde bestemming uit intern pinlog: https://stockingbooks.com/white-elephant-gifts-under-10?utm_source=pinterest&utm_content=20261204-we-ruzie-hq7x
  Beeld uit provider: https://stockingbooks.com/pin/B0DNQDHQ7X-we-ruzie.png

## Nog te verifiëren door dezelfde eigenaar

De huidige Zernio-uitlezing toont geen bord-ID of echte Pinterest-bestemmingsvelden. De link uit pinlog/Clickmind is een bedoelde bestemming, geen onafhankelijke verificatie van dat veld. Geen uitgaande testklik uitgevoerd. De accountgezondheid is afzonderlijk gezond; dat bewijst geen publicatie.

De woordzoekercopy zegt nog 'plus 3 free printable Christmas word search puzzles'. De live bestemming heeft12 puzzels en12 knoppen 'Print this puzzle', HTTP200 op4dec. De oorspronkelijke copy is bewaard en niet ongezien aangepast. Voor bestaande eigenaar `281rwp`: verifieer en corrigeer deze inhoudsafwijking binnen het exacte bestaande akkoord; nieuw ongezien materiaal eerst tonen. Prijs en pagina-aantal in de oorspronkelijke providertekst zijn hier niet opnieuw bij Amazon geverifieerd.

## Duurzame bronreparatie ter beoordeling

`lib/paspoort.js`, `stukUitPin`, maakt een boekenlogrecord onvoorwaardelijk `geplaatst` en gebruikt de registratietijd. Daarom kan een latere bestaande import deze tijdelijke statuscorrectie overschrijven. Voor dezelfde eigenaar: laat de bestaande import een expliciet gecontroleerde providerfase verwerken en behoud registratietijd apart van publicatietijd. Gepland blijft gepland, onbekend blijft onbevestigd; alleen provider-Published met echte pin-ID/permalink en tijd is geplaatst. Bewaar historische publicatie van de27oudeposts. Dit voorstel is niet uitgerold; geen maincode of cron veranderd.

## De27historische pins

Alle27 exacte provider-IDs opnieuw gelezen: cancelled/unavailable. Huidige vertoningen, saves, organische uitgaande kliks en per-pinlandingen zijn onbekend. Geretourneerde standaardnullen uitgesloten; alle oude publicatiebewijzen en eerdere cijfers behouden in PIN-LEERREGISTER.json. De drie geplandeIDs zijn afzonderlijk opgeslagen onder planned_posts.


| Post-ID | Onderwerp | Historisch gepubliceerd UTC | Leeftijd bij controle | Nu |
|---|---|---|---|---|
| `6b03305e0c584efce0d64de2` | we-regels | 2026-11-22T18:11:48.079Z | 11.813dagen | cancelled / unavailable |
| `6b033065c4d17d4a0f103be1` | sok-tiener | 2026-11-22T18:11:52.586Z | 11.813dagen | cancelled / unavailable |
| `6b03306970f37227beb16166` | enoch-wat | 2026-11-22T18:11:57.788Z | 11.813dagen | cancelled / unavailable |
| `6b03306ec4d17d4a0f103bf2` | apo-14 | 2026-11-22T18:12:02.901Z | 11.813dagen | cancelled / unavailable |
| `6b0344b6783be3b4addd3e43` | we-ruzie | 2026-11-22T19:38:34.357Z | 11.753dagen | cancelled / unavailable |
| `6b0344ba9978cd4d9a1ca580` | sok-haar | 2026-11-22T19:38:38.599Z | 11.753dagen | cancelled / unavailable |
| `6b0344bf56bdc437db134475` | we-dad | 2026-11-22T19:38:43.497Z | 11.753dagen | cancelled / unavailable |
| `6b0344c49978cd4d9a1ca59e` | sok-gids-hem | 2026-11-22T19:38:47.021Z | 11.753dagen | cancelled / unavailable |
| `6b049678d511266d6a856bec` | sok-puzzel | 2026-11-23T19:39:39.054Z | 10.752dagen | cancelled / unavailable |
| `6b04967b5d67d2299ad22eb9` | we-ideeen | 2026-11-23T19:39:42.100Z | 10.752dagen | cancelled / unavailable |
| `6b04967fd511266d6a856c13` | we-onder10 | 2026-11-23T19:39:45.169Z | 10.752dagen | cancelled / unavailable |
| `6b049681d511266d6a856c28` | lc-jaar | 2026-11-23T19:39:48.379Z | 10.752dagen | cancelled / unavailable |
| `6b05e7df7a6d18398505d60a` | ss-gen | 2026-11-24T19:39:15.178Z | 9.752dagen | cancelled / unavailable |
| `6b05e7e46cf47dfab007ad2f` | sok-gids-haar | 2026-11-24T19:39:20.434Z | 9.752dagen | cancelled / unavailable |
| `6b05e7e952ad165c265fa790` | lc-66 | 2026-11-24T19:39:24.246Z | 9.752dagen | cancelled / unavailable |
| `6b05e7ec6cf47dfab007ad4b` | lc-stappen | 2026-11-24T19:39:28.690Z | 9.752dagen | cancelled / unavailable |
| `6b05f89c3ea213a32f7d5a66` | sok-puzzel | 2026-11-24T20:54:16.973Z | 9.7dagen | cancelled / unavailable |
| `6b05f9fdacf4072f8e620181` | sok-hem | 2026-11-24T20:56:31.789Z | 9.699dagen | cancelled / unavailable |
| `6b07397bcb651a6eadc070bb` | enoch-wat | 2026-11-25T19:39:43.777Z | 8.752dagen | cancelled / unavailable |
| `6b073986be3f02dcc0ff44d7` | we-dad | 2026-11-25T19:39:54.507Z | 8.752dagen | cancelled / unavailable |
| `6b073998b436184d7f495f0b` | apo-14 | 2026-11-25T19:40:13.311Z | 8.752dagen | cancelled / unavailable |
| `6b0739a3be3f02dcc0ff4563` | sok-hem | 2026-11-25T19:40:23.516Z | 8.752dagen | cancelled / unavailable |
| `6b088afe6edb5e8d51c8b5eb` | onbekend | 2026-11-26T19:39:45.452Z | 7.752dagen | cancelled / unavailable |
| `6b088af9810e459fa7791c82` | onbekend | 2026-11-26T19:39:41.626Z | 7.752dagen | cancelled / unavailable |
| `6b088af5e1654dc25d265332` | onbekend | 2026-11-26T19:39:37.175Z | 7.752dagen | cancelled / unavailable |
| `6b088af06edb5e8d51c8b5af` | onbekend | 2026-11-26T19:39:33.155Z | 7.752dagen | cancelled / unavailable |
| `6b106497963b66993632bd82` | lc-30day-resolution | 2026-12-02T18:34:01.382Z | 1.798dagen | cancelled / unavailable |

Voor elk van deze27rijen: huidige vertoningen, saves, organische uitgaande kliks en pinlandingen onbekend; les is onvoldoende meetdekking, volgende keuze is dezelfde ID bij bestaande provideropvolging houden. Het volledige vorige snapshot en de nieuwe waarnemingstijd staan per post in het leerregister. Geen winnaar of publicatie-uitwissing.

## Toets in de bestaande opvolging

Bestaande distributieronde4dec15:37Curaçao leest de drie IDs: verwacht3/3 bronbevestigde fasen, waarbij de laatste pin nog gepland kan staan. Daarna alleen daadwerkelijke plaatsingen registreren. Verkeer en verkoop apart; geen winnaar uit plaatsingsaantal. Dagelijks signalen, inhoudsoordeel14tot21dagen na echtepublicatie plus voldoende vergelijkbare data. Gesloten4dec-dag op5dec vergelijken met160openingen. Geen nieuwe taak of rooster.


## Distributiecontrole 4 december, 2026-12-04T19:48:46.266Z

De ochtendverwachting was drie bronbevestigde fasen. Nu bevestigt de provider twee publicaties en één nog toekomstige planning. Dit zijn geen drie nieuwe plaatsingen door deze ronde.

| Boek | Providerfase | Werkelijk gepubliceerd UTC | Pinlink / volgende controle |
|---|---|---|---|
| Joyful Christmas Word Search | published / analytics synced | 2026-12-04T14:31:05.727Z | https://www.pinterest.com/pin/271060471319956957/ |
| Manifest Your Sh*t | published / analytics pending | 2026-12-04T17:31:28.707Z | https://www.pinterest.com/pin/271060471319960839/ |
| Sharpen Your Mind While the Toots Align | scheduled / pending | onbekend | Gepland20:30UTC/16:30Curaçao; bestaandevolgenderonde |

De eerste pin is ook teruggevonden via de rechtstreekse platformuitlezing, met bord271060540011963292, eigenaar kadolyshop en de werkelijke woordzoekerbestemming met UTM. De tweede staat als Published bij Zernio met echte pinlink en tijd, maar ontbreekt in de nieuwste50 platformposts. Beide publieke URL's waren niet toegankelijk via de openbare lezer. Dus publieke zichtbaarheid van de tweede niet onafhankelijk bevestigd; geen verwijderings- of nulverkeerclaim.

De eerste pin rapporteert synced0vertoningen/0saves/0genericclicks op een snapshot zonder bevestigd cumulatief venster. Organischeoutbound blijft onbekend. De tweede en derde hebben pendingstatistieken; standaardnullen uitgesloten. Geen gedeeltelijke cijfers naar Clickmind of pinuitkomst.

De import had de derde opnieuw foutief als geplaatst geschreven. Alleen die fase is opnieuw naar gepland gezet. Bij de eerste twee is de CM-tijd gecorrigeerd van boeklogregistratie05:41UTC naar de echte hierboven genoemde publicatietijd. Alle overige velden blijven exact gelijk, cijfersnull. De eerdere tijden/volledige oudeCMobjecten zijn bewaard in het rondebestand.

Precisering bronfunctie: de juiste naam is stukUitBoekpin, lib/paspoort.js:263; de ochtendnotitie noemde deze verkort stukUitPin. De bron zet onvoorwaardelijkgeplaatst en gebruikt x.t. Er is geen duurzame bronreparatie uitgerold. Dezelfde bestaande eigenaar281rwp houdt die opvolging; geen nieuwetaak.

De twee bewezen providerpublicaties zijn in het leerregister gepromoveerd, met volledige oorspronkelijkeplanning als historie. Register nu29historischgepubliceerdeIDs (27oudeonbeschikbaar,2nieuwePublished) en1noggepland. Alle30statusregels blijven navolgbaar.

Nieuwe@stockingbooks is door andereeigenaar ingericht en in Zernio verbonden; de rechtstreekse uitlezing gaf19:41UTCgeenposts enhasMorefalse. HoofdplannerwijstnaarhetzelfdegeverifieerdeaccountID6b12d08096f4275e42744f6a. Deze ronde gebruikt dat niet als uitwijkpublicatie en wijzigt geen account of bestaandeKadolyplanning.

Alleen concept: [exacte correctie van3naar12 gratis puzzels](2026-12-04-copycorrectie-woordzoeker.md), met bestaand beeld, volledige copy en dezelfde echte bestemming. Niets aan de livecopy gewijzigd. Prijs/pages blijven oude letterlijketext, niet opnieuw Amazongeverifieerd. Geen nieuwevideo onder de actuelepauze; eerderevolledigeconcepten behouden.

Volgend bij bestaande281rwp: na het tijdstip van de derde pin de bronfase/pin-ID/tijd bevestigen en importherstel bewaken. Gesloten4decverkeer op5dec; inhoudelijkevergelijking18tot25dec naechtepublicatieplusdata. Geen publicatieaantal als groeibewijs.


## Avondcontrole 4 december, 2026-12-05T03:49:37Z

De derde pin is providerbevestigd Published: [Sharpen Your Mind While the Toots Align](https://www.pinterest.com/pin/271060471319965015/), gepubliceerd4dec20:31:11.806UTC,16:31Curaçao. De eerste twee publicatietijden blijven14:31:05.727 en17:31:28.707UTC. Dit is3/3providerbevestiging, geen nieuwe plaatsing door deze ronde.

Native Pinterest-uitlezing nieuwste50: alleen eerste pin teruggevonden; tweede en derde niet, ondanks dat hun tijd in het leesvenster ligt. Bord/bestemming/publieke zichtbaarheid van die twee blijven onbevestigd. Niet opnieuw plaatsen bij onzekerheid. Syncedeerste0impressies/0saves/0genericclicks als gerapporteerd; pendingtweede/derde cijfers onbekend. Geen bevestigde organischeuitgaande kliks of per-pinlandingen.

Alle3CM-tijden zijn door de import teruggezet naar boeklogregistratie05:41UTC. Bestaande bronfunctie en SHA ongewijzigd. Eerdere tijdelijke herstelpogingen bewezen niet duurzaam; niet opnieuw als reparatie uitgevoerd of gemeld. Publicatiefasegeplaatst klopt nu wel met provider. Echte publicatietijden, oorspronkelijke planning en30gedateerde snapshots zijn bewaard in PIN-LEERREGISTER.json. Bronreparatie blijft bij281rwp.

Gesloten4dec: SB7/LC5,12samen tegenover25op3dec;160doel gemist met148. Alleen directbronrijen geregistreerd, geen bewezen nul voor ontbrekende bronkanalen.105ruweAmazonredirects apart. Geen nieuwe LC/gids/Short onder huidige focus, geen accountkeuze of herpost. Volledige bestaande correctiepreview blijft [concept](2026-12-04-copycorrectie-woordzoeker.md).
