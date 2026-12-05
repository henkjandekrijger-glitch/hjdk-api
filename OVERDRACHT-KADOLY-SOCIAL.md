# Overdracht Kadoly social: Facebook, Instagram, Pinterest

## Actuele werkafspraak boekenpins (groei-account, 4 december 2026)
Henkjans nieuwere ja van3dec, opdracht8a5or7/content281rwp, staat boven de stopregel van27nov hieronder. De boekschakelaar is aan; goedgekeurde Engelse boekpins blijven bij hun boekenuitvoerder. Deze socialronde maakt geen extra boekbatch en verwijdert/annuleert geen geplande pin vanwege de oude stopregel of ontbrekende logstatus. `op=pinlijst` toont zonder aangeleverde providerstatus onbekend: een pinregistratie is geen bevestigde publicatie. Lees de werkelijke Zernio-status perIDvóór herhalen; een onbekende status is ook geen bewijs van niet-publiceren. De oorspronkelijke historische logregels blijven staan.

## Logregel 4 december 2026: carrousel 3 dec gemist, 4 dec klaargezet maar niet geplaatst (OnO rtmvl7, taak 8ggy9n)
Op 3 dec kwam er geen carrousel (vorige taak viel stil). 4 dec: 4 producten onder €25 met voorraad en passende productbestemming (sokken, kurken portemonnee, badset met douchegel, travertine pot) staan als beelden op media-branch `carrousel/20261204/` (ig-1..5, tt-1..5), `validate_media` geldig, niet geplaatst: vraag aan Henkjan (alleen TikTok doorgaan, Instagram-regel xqt9ls, prijsgrens). Onder €25 zijn er maar 4 producten met minstens €4 winst per bestelling; de reeks herhaalt dus snel. Fout hersteld in `scripts/kadoly-carrousel.py`: op 1080x1350 overlapte de productnaam het prijsblok (zichtbaar op de Instagram-carrousel van 2 dec, 4e product); de foto is nu kleiner op de lagere afmeting. Vorm en regels staan in `kadoly/video-uitleg.md` (rtmvl7).

## Logregel 2 december 2026: fotocarrousel per dag (OnO rtmvl7, taak rq5wqc)
Twee weken lang 1 fotocarrousel per dag op TikTok (kadoly.com, `6b0843e70e9a0994700ea737`, fotomodus) en Instagram (kadoly.shop, `6afb8787a26245ebf04dc7be`), naast de video's. Dag 1 (2 dec): "5 cadeaus onder €25 die op tijd komen" (kerstboom, plaid, zeephouder, badset, scheerolie; prijzen inclusief verzending met peildatum, bezorgdatum als schatting). Zernio-posts gepland: Instagram `6b105568062d7da22c2e258a` 20:30 NL, TikTok `6b1055673c1b55a2375beab8` 21:00 NL (externalId c-<datum>-ig/tt). Links via Clickmind `op=orgkort&k=tt|ig&u=<gidspad>&c=c-<datum>`. Paspoort: medium tiktok/instagram, doel klik, variant native, vorm fotocarrousel.
Dagelijks genereren: `python3 -I scripts/kadoly-carrousel.py spec.json fotob64.json uitmap` (spec: 5 leverbare producten onder €25 uit `op=zoek` met levertijd tot 8 dagen en `op=pagina`-eindstatus 200 per SKU, taak-social stap 5/5a; foto's `op=fotob64&t=sq&p=...`). Geeft ig-1..6.jpg (1080x1350) en tt-1..6.jpg (1080x1920). Zet ze op de media-branch onder `carrousel/<JJJJMMDD>/`, valideer met Zernio `validate_media`, plan met `posts_create_post` (TikTok: tiktokSettings media_type photo, privacy PUBLIC_TO_EVERYONE, consent-velden). Elke dag andere producten (niet de laatste 14 dagen gepost). Vergelijking na 7 dagen (taak uya2z6, niet voor 9 dec 18:00 UTC): weergaven, kliks, volgers per post, slechtste vorm stopt. Let op: de sandbox bereikt keuzehulp.best niet direct, foto's gaan via `op=fotob64`.

## Controle landingsbelofte 1 december 2026
**Nacontrole 1 december middag:** Zernio get_ad(live=true) leest advertentie687325089760 om17:50UTC als PAUSED/configuredPAUSED terug. Dit is onafhankelijk bewijs van de ingreep van de bestaande Pinterest-specialist, niet van deze organische ronde. De exacte product-ID-route geeft nog301→404. De productpagina is dus niet hersteld en mag niet opnieuw organisch worden geplaatst. De bestaande socialopdracht krijgt daarom stap5a: exacte SKU-eindstatus vóór plaatsing en materiaalbewijs; het HTTP200omhulsel van de controle-API is niet het eindstatusbewijs. Positieve controle muntbedels301→200. Geen andere campagnes, bedragen of gepubliceerde pins veranderd. Gids14echt/2mandjes zijn cumulatieve signalen; QA/bronontdubbeling en daadwerkelijke koop ontbreken. Snapshot: kadoly/groei/2026-12-01-middag.json.

De bestaande vrijgegeven landing-OnO heeft nu platformbewijs: Zernio geeft tien actuele Pinterest-advertenties, gesynchroniseerd rond 09:36 UTC. Advertentie `687325089760`, campagne `626760393498`, Hart in hart armband, staat ACTIVE en verwijst via product-ID `oc_4251973869322241` naar `/product/your-heart-in-my-heart-bracelet?lang=nl`. Twee afzonderlijke beschermde leescontroles bevestigen dat de bestemming 404 geeft. Geen advertentieklik, mandje of aankoop nagebootst. Niet bekend sinds wanneer deze pagina stuk is; historische uitgaven zijn dus geen bewezen verlies op deze 404.

Voor de bestaande Pinterest/Clickmind-uitvoerder: herstel dezelfde SKU-route als dit product nog leverbaar is, of voer het al geautoriseerde campagnebesluit via Clickmind uit. Geen willekeurig vervangproduct, geen automatische herstart. Deze organische ronde wijzigde geen campagne, budget of betaalde creative. Nieuwe controle in de bestaande middagronde op 1 december; alleen hersteld melden met actuele platform- en bestemmingsstatus.

Zes materiaalteksten vragen precisering op echte winkelfeiten. Klikbaar concept staat in deze bestaande overdracht; niets hiervan is als advertentietekst gepubliceerd:

| SKU | Tekst nu | Feiten | Voorstel voor dezelfde advertentie |
|---|---|---|---|
| oc_4254790016565249 | Chunky gouden ketting | roestvrij staal, goudkleurige plating | Chunky goudkleurige ketting van roestvrij staal van Glam & Glory. |
| oc_4254790057590785 | Gouden oorbellen met zoetwaterparels | 925 sterling zilver met goudkleurige plating | Verguld zilveren oorbellen met zoetwaterparels van Glam & Glory. |
| oc_4254790010142721 | Smiley ketting in goud | verguld roestvrij staal | Smiley ketting van verguld roestvrij staal van Glam & Glory. |
| oc_4254790005506049 | Zilveren ketting met gouden munt | 925 sterling zilver met goudkleurige plating | Ketting van verguld sterling zilver met kleine muntbedels van Glam & Glory. |
| oc_4254790012796929 | 18k goud vermeil | 925 zilver met goudkleurige plating;18k/laagdikte niet vastgesteld | Polly parel hoops van verguld zilver van Glam & Glory. |
| oc_4254790000459777 | Gouden hoops met zirkonia | gerecycled925zilveren basis, goudkleurige plating | Verguld zilveren hoops met zirkonia van Glam & Glory. |

De claim 18k/vermeil is niet bevestigd door de gelezen productfeiten; niet als bewezen onwaar aangemerkt. Voorraadtemplates bevatten zowel wel als niet op voorraad: zonder echte zichtbaarheid of catalogusbewijs geen voorraadconclusie. Van de muntbedelketting is de ID-route naar de eigen productslug 200 en de checkout-formactie voor dezelfde SKU aanwezig; prijs €49,95 inclusief €10,80 verzending, geen klik- of checkoutpraktijktoets. Overige platformaccounts zijn niet als volledig gecontroleerd gemeld. Snapshot: `kadoly/groei/2026-12-01.json`.


## Groei-nacontrole 30 november middag
Beide goedgekeurde gids-pins onafhankelijk als gepubliceerd teruggelezen. Social-log noemde ze nog gepland: nu status, echte publicatietijd, openbare pin-URL en gemeten tellers bijgewerkt; oorspronkelijke planvelden blijven behouden. Tv26nov18:45:58UTC:8vertoningen,1save,0gemelde kliks; plant29nov18:45:47UTC:0gemelde vertoningen/kliks, nog geen24uur oud. Geen nieuwe plaatsing, geen vergelijking van verschillende leeftijden als winnaar. Bedoelde gidsbestemmingen met Pinterest-UTM geven200; get_post geeft de echte outboundlink niet terug, dus die blijft onbevestigd. Gegevens: kadoly/groei/2026-11-30-middag.json. Reguliere ochtend1dec, D7tv3dec14:45Curaçao en plant6dec14:45Curaçao. OnO-kanaalcontrole blijft deels open voor accountgebonden betaalde dekking; bestaande specialistische uitvoerders behouden.

Stand 20 nov 2026 15:30 UTC. Geschreven door de chat kadoly-social (account Henkjan) voor wie dit in een ander account oppakt. Henkjan 20 nov: "Ja zet hier zodat delen."

Regie (sinds 23 nov 2026): het groei-account van Kadoly is regisseur van alle organische groei en stuurt deze lus bij via `kadoly/taak-social.md`. Plan: `OVERDRACHT-KADOLY-GROEI.md`, live https://hjdk-api-henq.vercel.app/api/shop?op=groeioverdracht.

Live lezen: https://hjdk-api-henq.vercel.app/api/shop?op=socoverdracht (met web_fetch_vercel_url; `&vorm=tekst` voor platte tekst). Bovenaan staat dan de live stand uit Clickmind. Bron: `OVERDRACHT-KADOLY-SOCIAL.md` in repo henkjandekrijger-glitch/hjdk-api. Werk dit bestand bij in dezelfde commit als elke wijziging aan de social-lus, en schrijf een regel in het werklog: `https://hjdk-api-henq.vercel.app/api/mm/handover?log=<tekst>&wie=kadoly-social`.

Lees daarnaast: `kadoly/taak-social.md` (de dagelijkse opdracht, dat is de bron van de werkwijze), `OVERDRACHT-YOORS-SHOP.md` (shop en kassa), `OVERDRACHT-KADOLY-TIKTOK.md` (TikTok en het Clickmind-gezicht) en de algemene handover https://hjdk-api-henq.vercel.app/api/mm/handover.

## Logregel 27 november 2026: klachten als haak voorbereid, UIT

Taak hdg2ux: week 1 (3 haken, elk native en trend) staat als voorstel op https://hjdk-api-henq.vercel.app/voorstel?id=vd5986673, niets geplaatst of ingepland. Het vaste ritme staat in `kadoly/taak-social.md` (blok "Klachten als haak: 3 per week") en is UIT tot Henkjans ja. Let op: `op=buiten&project=kadoly` gaf op 27 nov 0 klachten, dus de haken van week 1 zijn aannames; lib/buiten.js leest sinds die dag de Nederlandse App Store (bol, Wehkamp, fonQ, HEMA, IKEA, Etsy), test `node scripts/test-buiten.mjs`; "14 dagen retour" mag alleen als "14 dagen om te melden, per product staat of het label gratis is".

## Aanvulling 23 november 2026: goedgekeurde merkproef live

Na "JA allemaal live netjes ." op de getoonde UX heeft groei drie merkontwerpen gepubliceerd: drie stories op Facebook, dezelfde drie op Instagram, en drie pins op Pinterest @kadolyshop (Cadeau-ideeën). Alle zes Zernio-postobjecten zijn Published; alle negen plaatsingen en de openbare links staan in `kadoly/groei/2026-11-23-merken-live.json` en `kadoly/social-log.json`. De bestaande dagronde niet herhaald. De drie bestaande productpins van vandaag zijn in het log van gepland naar gepubliceerd gezet na dashboardcontrole.

Dit is een eenmalige extra proef met de drie goedgekeurde ontwerpen. Vaste frequentie blijft gelijk; geen borden, accounts of mail toegevoegd. De knop in de stories is beeld: Instagram Graph API ondersteunt geen linkstickers en toont geen captions. Facebook heeft de Clickmind-link in de custom caption, maar klikbaarheid is niet bevestigd. De pins hebben de juiste directe UTM-productlinks, openbaar HTTP 200. Geen bereik of koop uit publiceren afgeleid. De volgende ronde meet vóór de stories verlopen.

## 1. Wat het oplevert (16 tot en met 20 nov)
**Akkoord en uitvoering 26 november 2026:** Henkjans twee goedgekeurde gids-pins staan Scheduled in Zernio: tv 26 november 18:45 UTC, planten 27 november 18:45 UTC. Groei heeft planning, platformvalidatie en 1000x1500-beelden gecontroleerd, niet opnieuw geplaatst. Het latere Pinterest-plafond uit taak-social.md gaat voor de oorspronkelijke drie-pinsafspraak. De connector werkt hier nu; Facebook, Instagram, Pinterest, TikTok en YouTube zijn healthy volgens de live accountgezondheid. Publicatie en uitgaande pinlink na de geplande tijden controleren; campagnebehoud tot koop blijft onbewezen. Bewijs: kadoly/groei/2026-11-26-middag.json.


| Kanaal | Volgers | Posts | Bereik | Kliks (Clickmind) | Echte mensen | Mandje | Verkoop |
|---|---|---|---|---|---|---|---|
| Facebook-pagina Kadoly | 0 | 10 (6 product, 3 reels, 1 hook) | beeldposts 0, reel 1 weergave | 26 | 5 | 0 | 0 |
| Instagram @kadoly.shop | 1 | 10 (7 beeld, 3 reels) | hooguit 2 per post | 0 (biolink) | 0 | 0 | 0 |
| Pinterest kadolyshop | 2 | 10 pins | 65 vertoningen, 50 per maand | 10 pinkliks, 4 via Clickmind | 0 | 0 | 0 |

- Verkoop via social: 0. De verkopen van 17 en 19 nov kwamen van TikTok-advertenties.
- Facebook: 135 keer haalde een bot de linkvoorvertoning op (Clickmind telt die apart als `voorbeeld`, niet als klik). Beste posts op echte mensen: 1118-nieuw (serveertray, 2 echt) en v-kersthoek_set (6 kliks).
- Pinterest is het enige kanaal met bereik zonder volgers: dip dye kaarsen 32 vertoningen en 3 kliks, Sinterklaaszak 14 en 4, hartring 10 en 1, strikoorbellen 8 en 1. Samen ongeveer 15% klik op vertoning en 5 keer bewaard.
- Volgens Zernio geven Facebook en Instagram nog 0 bereik bij beeldposts. Een nieuwe pagina zonder volgers wordt bijna aan niemand getoond, ook reels nog niet (1 tot 2 weergaven).

### Wat het betekent (advies, nog geen besluit van Henkjan)
1. Pinterest is het kanaal dat zonder volgers en zonder geld werkt, want het is een zoekmachine. Het groeit pas echt als de catalogus erin staat: dan wordt elk product (5.116 in de feed) een productpin. Dat blokkeert nu op de firewall van kadoly.com (zie 5).
2. Facebook en Instagram leveren zonder volgers niets op. De dagelijkse productposts kosten wel elke ochtend een ronde. Opties: alleen nog reels (die worden aan niet-volgers getoond), of de Facebook- en Instagram-posts stilzetten tot er een manier is om volgers te halen (Meta-advertenties zijn dicht, het advertentieaccount is beperkt).

## 2. Accounts (allemaal in Zernio, profiel Kadoly `6afaf9820c09220040d746f4`)

- Facebook-pagina Kadoly: https://www.facebook.com/profile.php?id=61596079596846 (pagina-id 122111228361535986). Zernio account_id `6afafaf7446856cecd87324f`. Gebruikersnaam `kadolyshop` gaf Facebook nog niet (nieuwe pagina); de dagronde probeert het elke maandag.
- Instagram @kadoly.shop, zakelijk, ig-id 17841476967447591. Zernio account_id `6afb8787a26245ebf04dc7be`. Biolink hoort te zijn `https://go.kadoly.com/o/ig` (alleen in de app te zetten door Henkjan). Clickmind telt nog geen enkele biolinkklik: nakijken of hij er staat.
- Pinterest kadolyshop (account Kadoly, nieuw sinds 16 nov). Zernio account_id `6afb8a5d86e8bb18f844fc95`. Borden: Sieraden 271060540011940606 (standaard), Wonen en decoratie 271060540011940607, Cadeau-ideeën 271060540011940609, Hobby en creatief 271060540011940610.
- Oud Pinterest-account kadoly_shop (henkjan@kadoly.com): niet meer voor posts gebruiken. Daar staan nog Business Manager 450008325174655399, advertentierekening 549763863238 en campagne KADOLY PIN NL verkeer. Pas verwijderen als dat naar kadolyshop is overgezet.
- Zernio: accounts 1 en 2 gratis, 3 tot 10 kosten $6 per maand per account. Betaalmethode heeft Henkjan op 16 nov toegevoegd. Op hetzelfde Zernio-account staan ook curacao.day en MyLevel (andere profielen); raak die niet aan.

## 3. Hoe het werkt

(groei-account, 5 december middag) Voor Pinterest-aantallen, mix, rem en spreiding geldt de bestaande bron `kadoly/pins-dag.md` (Henkjan 2 dec, rem 3 dec) met dezelfde dagactie en eigenaar. `kadoly/taak-social.md` verwijst daarnaar; losse oude plafonds of het november-opbouwschema zijn geen tweede toestemming of stopmandaat. Tel bestaande planning en publicaties op hetzelfde account en dezelfde lokale dag vóór een besluit. Boekpins tellen mee volgens die bron. Bij ontbrekende remmeting blijft het actuele daggetal onbekend: niet opnieuw plannen, niet op de oude drie-pinsregel annuleren, en geen monitor naar uitvoerder uitbreiden. Dit is een instructiecorrectie, geen nieuw plafond of ritme. `orgstand`-kanaal- en posttotalen zijn cumulatief, ook met dagen=7; geen weekvergelijking uit die totalen afleiden. Eerdere meet- en loggegevens blijven behouden.

- **Dagronde**: geplande taak `trig_01Nv2F4rtiHPtLwVVxEG9oL3` "Kadoly Facebook en Instagram posten en leren", elke dag 08:41 UTC, staat AAN, laatste ronde 20 nov 08:44 UTC gelukt (19 nov niet gedraaid). Hij voert `kadoly/taak-social.md` uit: meten, leren, producten kiezen, posts inplannen via Zernio, vastleggen in `kadoly/social-log.json` en `kadoly/reels.json`, commit "Kadoly social <dag> (Claude)".
- **Plaatsingen**: voor Pinterest volgt de bestaande dagactie `kadoly/pins-dag.md`; de socialronde vult alleen werkelijk vrije plaatsen aan. Voor Facebook, Instagram en video volgt zij `kadoly/taak-social.md`, inclusief de afzonderlijk goedgekeurde uitzonderingen. Geen tweede dagbatch vanuit deze overdracht.
- **Video's (reels)**: wachtrij `kadoly/reels.json` (23 video's, 4 gepost), aangevuld uit het project kadoly-video (`https://kadoly-video-henq.vercel.app/api/lijst`, 3 per nacht). Tijdvakken 08:30, 15:30 en 21:00 NL.
- **Producten**: `https://hjdk-api-henq.vercel.app/api/shop?op=kies&kort=1` (tractie, zonder wat elders goedkoper of uitverkocht is, met `beeld` 1080x1350) en voor sieraden `op=zoek&kort=1&q=ring,ketting,oorbel,...`. Beeld: `https://keuzehulp.best/api/shop/img?p=<pid>&t=ig` (1080x1350) of `t=sq` (1080x1080).
- **Tekst**: Nederlands, kort, alleen feiten van de productpagina, geen prijs, geen levertijd, geen gedachtestreepjes, 3 tot 5 hashtags. Kadoly is een webshop voor alles, nooit als cadeauwinkel neerzetten.
- **Meten via Clickmind** (Henkjan 16 nov: "zorg dat alles via clickmind loopt" en "leren met clikmind !"):
  - Facebook-links: korte link `go.kadoly.com/o/<code>` uit `https://hjdk-api-henq.vercel.app/api/shop?op=orgkort&k=fb&p=<pid>&c=<post>&vorm=tekst` (sinds 24 nov; de lange vorm met ?k= werkt nog maar komt niet meer in posts; post = dag-soort, bijv. 1118-nieuw; video's `v-<id>`). Instagram: "Link in bio" met `go.kadoly.com/o/ig`.
  - Route: `vercel.json` stuurt `/o` naar `fn/shop.js` `op=org`. Die telt per dag `org:d:<dag>` (`k|uit`, `k|profiel`, `k|voorbeeld`), per post `org:p:<post>`, en geeft de klik aan `direct()` met net `x`, zone `o<kanaal>` en camp `<post>`. Zo meet Clickmind de hele keten per kanaal en per post: kliks, echt mens, actie, mandje, koop. Linkvoorvertoningsbots krijgen een 302 zonder telling.
  - Kanaalcodes (`KAN_ORG`): fb, ig, pin, tt, th, x, li, yt, tg, wa, gbp, nb, bs, rd. Een nieuw kanaal is alleen een nieuwe `k=`.
  - Stand: `https://keuzehulp.best/api/shop/orgstand` (openbaar, alleen totalen; `?dagen=` tot 30).
  - Maat per post: koop x100 > mandje x10 > echt x2 > kliks, per 1000 bereik.
- **Pinterest**: geen doorstuurlinks (Pinterest ziet die als spam). Pins linken direct naar `https://kadoly.com/product/<pid>?lang=nl&utm_source=pinterest&utm_medium=social&utm_campaign=pin-<post>&utm_content=<pid>`; cm.js op kadoly.com meet. Posten met Zernio `call_tool` `posts_create_post` en `platformSpecificData` {boardId, title (max 100), link}. Sinds 2 dec 2026 (Henkjan) minstens 20 pins per dag via de ronde kadoly-pins volgens kadoly/pins-dag.md, elke dag een nieuwe lerende actie; titel met zoekwoord voorop, geen hashtags, nooit hetzelfde product binnen 14 dagen.

## 4. Grenzen

- Geen berichten of DM's, niet zelf reageren op reacties (wel lezen en melden), niemand volgen of liken, geen boost of advertenties zonder Henkjans woord.
- Wachtwoorden, codes en betaalgegevens doet Henkjan zelf. Sleutels nooit in code, pagina's of URL's.
- Alleen Kadoly-producten. Niet aan campagnes komen waar Henkjan niet om vroeg.
- Commit met expliciete bestandsnamen, eerst `git pull --rebase`, push naar main (Vercel rolt uit).

## 5. Open, wacht op iemand

1. **Firewall kadoly.com** (grootste blokkade): de CloudFront/AWS WAF van kadoly.com geeft 403 aan bots (Pinterest, Pinterestbot, facebookexternalhit, Twitterbot, bingbot), browsers krijgen 200. Gevolg: Pinterest kan kadoly.com niet claimen en de feed `https://kadoly.com/pinterest.xml` niet lezen, Facebook en Pinterest tonen geen linkvoorvertoning en Bing kan de shop niet lezen. Nodig: een allow-regel voor die bots vóór de botregel, door de beheerder van kadoly.com (gevonden door distributie-chat, 20 nov 12:56 UTC).
2. **Pinterest claim en catalogus** (na punt 1): kadoly.com opnieuw claimen op kadolyshop (meta-tag `p:domain_verify` 04b613fe3ca1840528bcedd649e8f946 staat al in de kop), dan catalogus Kadoly NL (4868048294986) koppelen aan de feed. Daarna advertentierekening en campagne van kadoly_shop overzetten.
3. **Instagram-biolink** nakijken (Henkjan, in de app): `go.kadoly.com/o/ig`.
4. **Besluit Henkjan**: Facebook en Instagram doorgaan, alleen reels, of stilzetten (zie 1).
5. **Besluit Henkjan**: mogen we zijn Facebook-vrienden uitnodigen om de Kadoly-pagina te volgen (snelste manier aan de eerste volgers)?
6. **Centrale hub** voor alle kanalen van alle projecten via Clickmind (ontwerp 16 nov: één kanaalregister, één post-wachtrij, kruisposten, leren per kanaal, soort en tijdvak): wacht op Henkjans go. De meting (`op=org`, `KAN_ORG`) staat al klaar voor elk kanaal.

## 6. Logboek (nieuwste bovenaan)

- 5 dec 2026 (oppakker claude-2, taak evhoef, OnO zx3fot): het besteldagartikel (/redactie/laatste-besteldag-kerst-2026-op-tijd-onder-de-boom) krijgt van 5 tot en met 20 december elke dag 2 pins (binnen de 20 per dag, tags kadoly, pins-<JJMMDD>, seizoen; extern id kadoly-pin-<JJMMDD>-bk1 en -bk2; link direct met utm, geen doorstuurlink; elk een eigen beeld) en 1 Facebookpost (korte Clickmind-link `op=orgkort&k=fb&u=redactie/...&c=fb-besteldag-<JJMMDD>`, extern id kadoly-fb-<JJMMDD>-bk). Regel staat in kadoly/taak-social.md (vervangt 1 gidspin per dag). Wat per dag al ingepland is, staat bij Zernio onder de extern id's; wat nog niet staat vult de dagronde aan. Naast de posts staat sinds dezelfde dag een vaste regel naar het artikel op de gidsenhome en de 20 best bezochte gidsen (zie OVERDRACHT-KADOLY-GIDS.md, labels gids-besteldag-regel en gids-besteldag-home). Een Facebook-linkvoorvertoning van een gidslink via go.kadoly.com/o/<code> toont sinds die dag het artikel zelf (voorheen de homepage van kadoly.com). Meting op 12 december: klikken per label uit orgstand en per pin uit Clickmind (utm_campaign pin-<JJMMDD>-bk<nr>).

- 27 nov 2026, oppakker taak 4qiye9 (Kadoly Pinterest opschonen): de Engelse boekpins (stockingbooks.com en lastingchange.works) kwamen van de boekenpinronde (lib/bspin.js), op Henkjans woord van 22 nov. Schakelaar `/api/bs?op=pinschakel&uit=1|0` (stand: zonder `uit=`); lijst van de 26 boekpins voor Henkjans ja op weghalen: `/api/bs?op=pinlijst`. Er is niets verwijderd. Taak-stap 7a: nieuwe pinhaken `uitdaging` en `n vragen` met trendtweeling.

- 2026-11-26 (kadoly-chat, video): Henkjan: "4 platformen iedere dag mix van nuttig en gewoon product hq vids kort . Altijd links en CTAs niks intypen zorg dat CM er tussen zit". Video's nu naar TikTok @kadoly.com, Instagram, YouTube en Pinterest (plus Facebook als die werkt), per dag 1 uitlegvideo en de rest product. Geen 'zoek op' meer: biolinks go.kadoly.com/o/tt en /o/ig tonen de producten van de laatste video's (één tik, Clickmind c=v-<id>), YouTube en Facebook krijgen een korte link, Pinterest een directe link met utm. Clickmind kan nu ook naar een gidsartikel (u=<pad>). Eerste uitlegvideo: led kaarsen (64 s, echte stem eleven-v3 en muziek, eind 'Tik op de link'), id u261126led in reels.json, bestanden op de media-branch. Pinterest-plafond 8 per dag vanaf 27 nov (12 vanaf 1 dec, 15 vanaf 4 dec), gidspins naast productpins; de kaarsenhouder-productpin is teruggezet (6b08418dd98a40f15d5f4693).
- 2026-11-26 (kadoly-chat): twee goedgekeurde gids-pins ingepland op Pinterest kadolyshop, bord Wonen en decoratie, met eigen beeld 1000x1500 (go.kadoly.com/api/shop/beeld/<pid>/g.jpg?s=gids). Tv-meubel 26 nov 18:45 UTC (Zernio 6b083a2d58833ba789e0e2f8) in plaats van de kaarsenhouder-productpin (verwijderd), planten home staging 27 nov 18:45 UTC (6b083a2d58833ba789e0e2ff). Op 27 nov dus maar twee productpins (11:00 en 15:00). Meten na 24 uur en 7 dagen via utm_campaign gids-tv-20261125 en gids-planten-20261125.
- 2026-11-23: concrete UX-goedkeuring uitgevoerd: zes merkstories en drie merkpins gepubliceerd via ingelogd Zernio, alle postobjecten Published; publieke pins en UTM-links gecontroleerd. Meetbeperking storylink vastgelegd en bestaande ronde niet herhaald.

- 2026-11-20: overdracht geschreven, live op `/api/shop?op=socoverdracht`. Stand: 0 verkoop via social, Pinterest enige kanaal met bereik, firewall kadoly.com blokkeert Pinterest.
- 2026-11-18: video's (reels) erbij in de dagronde, wachtrij `kadoly/reels.json`.
- 2026-11-17: verkoop 17 nov bleek TikTok (tafelhaard, advertentie 1882048854125746), niet social.
- 2026-11-16: Facebook-pagina ingevuld, hook-post, Instagram @kadoly.shop en Pinterest kadolyshop aangemaakt en in Zernio gekoppeld, Clickmind-route `go.kadoly.com/o` live, dagronde 08:41 UTC gestart.
