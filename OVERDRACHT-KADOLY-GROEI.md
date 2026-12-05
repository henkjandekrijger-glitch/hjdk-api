# Overdracht Kadoly organische groei en contentmarketing

Live: https://hjdk-api-henq.vercel.app/api/shop?op=groeioverdracht (met de Clickmind-stand van vandaag bovenaan; als tekst: `&vorm=tekst`; lezen met de Vercel-tool `web_fetch_vercel_url`). Bron: `OVERDRACHT-KADOLY-GROEI.md` in repo hjdk-api. Werk dit bestand bij in dezelfde commit als elke wijziging in hoe de groei werkt: de stand, een regel in het logboek en de dagupdate.

Opgezet op 23 nov 2026. Henkjan gaf de opdracht: "Maak een plan voor me voor organische groei dan ga ik die aan andere chat uitbesteden . We MOETEN ook met content marketing groeien ." en daarna: "Mag heel uitgebreid zijn met dagelijkse grote updates ik maak heel acccount vrij ervooor ."

Dit plan wordt sinds 23 november uitgevoerd in een eigen ChatGPT-werkaccount (verder: het groei-account). Dat account werkt elke dag aan organische groei van kadoly.com en stuurt Henkjan elke dag één grote update. Twee geplande taken zijn actief om 09:43 en 17:43 UTC. De pushinstelling is via de beschikbare tools niet instelbaar of bevestigd.

## Actuele meetafspraken (groei-account, 23 november 2026)
- 30 november Curaçao, distributie-OnO: bestaande orgstand toont expliciet dagvenster versus cumulatieve kanaal/posttellers, plus leesdekking en zichtbare afkapping. Verlanglijst houdt onleesbare totalen apart en zet dan geen nulgedreven optimalisatie in. Deelactie betekent geen ontvangen uitnodiging. Beschermde Merchant-controle `/api/shop?op=gratisstand&vorm=veldcheck` vergelijkt eerste 25 unieke exacte SKU's op prijs inclusief winkelverzending en voorraad met winkelcatalogus, zonder prijzen of voorraad te herschrijven. ETA ontbreekt als vergelijkbare feedwaarde. 2 betaalde orders gezien: Google Ads €75,60 met Clickmind-herkomst, €69,95 zonder bevestigde bron. Geen betrouwbare kanaal-CPA of organische order claimen. Bescherm bestaande proeven; pas na meetdekking kan een kanaalbesluit worden genomen.
- `orgstand?dagen=7` begrenst alleen dagelijkse kliktellers. Kanaal- en posttotalen zijn cumulatief sinds 16 november. Ze zijn geen weekcijfers. Dagelijkse snapshots staan vanaf nu in `kadoly/groei/`; weekvergelijkingen en opt-ins per motor blijven onbekend totdat er passend afgebakende data is.
- Eerste onderzoek en beheerderstaak: `docs/kadoly-groei-ochtendronde-2026-11-23.md`. De botmeting simuleert headers vanaf één verbinding, geen echte provider-IP's. Ochtendmeting: Pinterest kreeg 200 op home en robots.txt; Facebook, Bing en Google kregen daar 403. Middagcontrole hieronder gebruikt een andere verbinding en vervangt geen echte crawlerinspectie. Blokkerende regel en echte crawlerstatus moeten nog in de logs en inspectietools worden vastgesteld.
- Koopmeting: 2 TikTok-kopen voor samen € 91,36 bevestigd; organische kooproute en het verschil met 5 betaalde feedregels blijven onbewezen en zijn aan de shop overgedragen. Geen testkoop of conversie nagebootst.
- Nieuwe lootjestool: concept in `docs/kadoly-lootjes-concept.html`, alleen lokaal en expliciet uitgesloten van Vercel. Geen echte groepen of deelnemerslinks, geen openbare route. Wacht op Henkjans ja.
- Werktoegang: GitHub-connector heeft pushrecht. Bij ontbrekend lokaal Git-netwerk lees/schrijf via die connector, controleer de actuele main en alle betrokken bestands-SHA's, behoud andermans wijzigingen en werk in één geteste commit. De oude `/home/claude`-paden en `add_repo` zijn geen beschikbare tools in dit werkaccount. Sinds 26 november is de Zernio-connector hier beschikbaar; de eerdere browserblokkade is vervallen. Op 23 november is de ingelogde Zernio-browser gebruikt voor de drie expliciet goedgekeurde merkconcepten; publicatie is met post-ID’s en openbare pinlinks bevestigd (zie de aanvulling in Dagupdates).

## 0. Leesroute voor elke sessie
1. Lees dit document helemaal, live via de link hierboven. Begin daarna bij de dagupdate van gisteren (onderaan).
2. Lees de werkafspraken in `CLAUDE.md` van hjdk-api: kosten, push en router.
3. Lees de deeloverdrachten die je raakt (zie 13): social, TikTok, gids en redactie, shop.
4. Doe het werk van vandaag (zie 8 en 9) en eindig met de dagupdate (zie 9).

## 1. Stand bij de start (23 nov 2026)
Kadoly (kadoly.com, ADSFAIR B.V.) is een webshop van onafhankelijke merken. Er staan ongeveer 3.800 producten in, waarvan 743 uniek: die zijn nergens anders met een vergelijkbare prijs te vinden. Pakketten (vaste sets) en de hoek Rust & ritueel komen erbij. De klant betaalt EUR 6,95 verzending per bestelling. Prijzen op kadoly.com zijn alles-in. Klantenservice is open ma t/m vr van 9:00 tot 17:30 (NL).

Organisch verkeer, Clickmind 16 tot 22 nov (`/api/shop?op=orgstand&dagen=7`):

| Kanaal | Kliks | Echte mensen | Actie | Mandje | Koop |
|---|---|---|---|---|---|
| Facebook | 33 | 9 | 2 | 1 | 0 |
| gids.kadoly.com | 6 | 1 | 1 | 0 | 0 |
| Pinterest | 3 | 0 | 0 | 0 | 0 |

- Posts met de meeste kliks: v-kersthoek_set (6), v-n261119a (5) en 1117-sieraad (4). v-kerstfinds gaf het enige mandje. Keuzehulpen die al kliks gaven: cadeau voor een zwangere vrouw, cadeau oma 80 jaar, cadeau juf of meester.
- Social 16 tot 20 nov:
  - Facebook: 0 volgers;
  - Instagram: 1 volger, bijna geen bereik;
  - Pinterest: 2 volgers, 65 vertoningen, 10 pinkliks.
  Sinds 20 nov gaan er op Facebook en Instagram geen productposts meer uit, alleen video's.
- gids.kadoly.com:
  - 38 gidsen en 5 cadeautipshubs (voor haar, voor hem, kerstcadeau, housewarming, voor moeder);
  - elke dag een nieuwe gids en elke dag een redactieartikel;
  - de AI-crawlers komen er al (GPTBot, ClaudeBot, Meta, Bing, Apple);
  - Google-vertoningen zijn er nog bijna niet;
  - de nieuwsbrief heeft 0 abonnees;
  - in de gidsuitproef van 28 dagen leverde de productpagina-arm 391 kliks op, 7 keer de kassa, 5 keer betalen en 0 kopen.
- kadoly.com in Google: ongeveer 431 organische kliks per 28 dagen (stand 14 nov).
- Verkopen tot nu toe: 2, beide via TikTok-advertenties (15 tot 20 nov). TikTok-advertenties staan stil. Google Shopping loopt op EUR 15 per dag, maar dat is betaald en valt buiten dit plan.
- Vertrouwen: WebwinkelKeur is aangevraagd (aspirant, nog 0 reviews). Google Klantenreviews is aangevraagd op 19 nov.

## 2. Doel, noordster en streefcijfers
**Vastgesteld door Henkjan op 26 november 2026: "Ja akkoord . GO !"** Het doel is uiterlijk 20 december 2026 15 bevestigde organische aankopen per 7 dagen. Staat nu als actief doel op het dashboard. De twee getoonde gids-pinconcepten zijn hiermee vrijgegeven binnen het bestaande plafond; niet nogmaals toestemming vragen voor deze twee concrete stukken. Publicatie blijft afzonderlijk te bewijzen. Zernio-postoverzicht bleef bij de uitvoering hangen; geen pin als geplaatst of ingepland geregistreerd.

Noordster: **verkopen uit organisch verkeer**, gemeten in Clickmind (keten klik, echt mens, actie, mandje, koop). Voorlopers die we elke dag volgen:
- echte bezoekers per kanaal;
- e-mailadressen met toestemming;
- terugkerende bezoekers.

Henkjan wil vooral kopers die terugkomen ("Die herhalings aankopen van deze mensen daar gaat het om dus alles moet perfect verlopen !!"). Elke organische koper telt dus dubbel: hij moet een goede ervaring hebben en een reden om terug te komen.

Streefcijfers per week (organisch, Clickmind). Stel ze bij na week 1 met de echte cijfers:

| Week | Echte bezoekers | Adressen | Organische verkopen | Wat er moet staan |
|---|---|---|---|---|
| 1 (23 tot 29 nov) | 150 | 30 | eerste mandjes | blokkades weg, lootjes live, Pinterest op orde |
| 2 (30 nov tot 6 dec) | 400 | 100 | 3 | Sinterklaas-piek, merken delen, eerste persverhaal |
| 3 (7 tot 13 dec) | 800 | 200 | 10 | kerst: Secret Santa, kerstgidsen, video's die werken op schaal |
| 4 (14 tot 20 dec) | 1.200 | 300 | 15 | laatste besteldag kerst 16 dec, daarna last minute |
| 5 en 6 (21 dec tot 3 jan) | houd 50% van week 4 | | | januari en Valentijn voorbereiden |

## 3. Spelregels (gelden voor alles)
- **Eerst laten zien, dan live.** Een nieuw soort ding (tool, paginatype, mail, kanaal): eerst het idee in een paar regels, dan het stuk zelf met een klikbare link, live pas na Henkjans ja. Gaat het om meer van iets wat al goedgekeurd is (de volgende gids, pin of video in een bestaande vorm), dan mag het gewoon live.
- **Eerlijk.** Echte productfoto's, echte prijzen, echte levertijden. Nooit nep-reviews, nooit verzonnen schaarste of urgentie. Een deadline alleen als hij echt is. Elk cijfer in een tekst komt van een pagina of uit de data.
- **Positionering.** Kadoly is een webshop van onafhankelijke merken voor alles. Cadeauvragen zijn een goede ingang, maar noem Kadoly nooit een cadeauwinkel.
- **Per medium.** Elk medium krijgt een stuk dat daarvoor gemaakt is, niet een tekstje dat overal hetzelfde is. Leer per medium.
- **Clickmind in elke link**, behalve op Pinterest:
  - vorm: korte link `go.kadoly.com/o/<code>` uit `https://hjdk-api-henq.vercel.app/api/shop?op=orgkort&k=<kanaal>&p=<pid>&c=<post>&vorm=tekst` (b=<pakket> voor een pakket; sinds 24 nov, nooit meer de lange vorm met ?k= in een post); profiel- en biolinks: `go.kadoly.com/o/<kanaal>` (ig, tt, fb ...);
  - kanalen: fb, ig, pin, tt, th, x, li, yt, tg, wa, gbp, nb, bs, rd, g;
  - Pinterest linkt direct naar kadoly.com met utm (zie de social-overdracht), want doorstuurlinks ziet Pinterest als spam;
  - op gids.kadoly.com lopen de links via `/naar` en `op=gidsuit`.
- **Teksten schrijft Claude zelf**, in de sessie. Geen AI Gateway en geen AI-aanroep tijdens het laden van een pagina.
- **Mail namens Henkjan** gaat altijd via de skill mail-lerend:
  - regels lezen;
  - concept melden met `op=meld`;
  - aan Henkjan laten zien;
  - pas versturen na zijn "verstuur".
  Adressen van ontvangers komen nooit in code, pagina's of het werklog.
- **Geen geld uitgeven.** Geen advertenties, boosts, aankopen of abonnementen. Demand Radar alleen binnen zijn dagrem: per thema hooguit één aankoop per 7 dagen, nooit in een lus.
- **Code in hjdk-api:**
  - eerst `git pull --rebase`;
  - commit met expliciete bestandsnamen, nooit `git add -A`;
  - de rooktest moet slagen (`node scripts/rooktest.mjs`, met de commentaarcheck);
  - een nieuw eindpunt komt als actie (op=...) in een bestaand bestand in fn/, nooit in api/;
  - elke push is een build en kost geld, dus hooguit 2 pushes per ronde, liefst 1;
  - posts via Zernio hebben geen push nodig.
- **Meldingen** aan Henkjan: hooguit één per uur. De grote dagupdate is de vaste melding.
- **Nooit vastlopen.** Bouw bij alles wat je maakt meteen de controle die meet of het werkt. Na een fout probeer je het hooguit één keer opnieuw op dezelfde manier, daarna een andere aanpak, of melden met de reden. Blijf nooit langer dan 15 minuten hangen.
- **Wat alleen Henkjan kan** (wachtwoorden, codes, betalen, koppelingen in apps): vraag het hem stap voor stap, één vraag per keer, met de exacte link.

## 4. Wie doet wat
Er draaien al rondes. Het groei-account is de regisseur van alle organische groei en verdubbelt die rondes niet: het stuurt ze bij via hun opdrachtbestanden in de repo.

| Ronde | Wanneer | Opdrachtbestand | Groei-account |
|---|---|---|---|
| Social (FB, IG, YouTube, Pinterest) | 08:41 UTC | `kadoly/taak-social.md` | stuurt vorm, aantallen en thema's bij in dat bestand |
| Gidsronde (nieuwe gids per dag) | 11:20 UTC | `OVERDRACHT-KADOLY-GIDS.md` (Nieuwe gids kiezen) | geeft het seizoensthema en de voorrangslijst mee |
| Redactie (artikel per dag) | 13:07 UTC | `OVERDRACHT-KADOLY-GIDS.md` (Redactie) | zet de onderwerpen van de week klaar |
| TikTok en video's | TikTok-chat, kadoly-video | `OVERDRACHT-KADOLY-TIKTOK.md`, `kadoly/reels.json` | vraagt vormen en producten aan |
| Google Shopping en shop | Henkjans hoofdchat | `OVERDRACHT-YOORS-SHOP.md` | alleen lezen; koopproblemen melden |

Wat het groei-account zelf bouwt en draait: de motoren A, E, F, G en H hieronder, de meting over alle kanalen, en de dagupdate.

Afspraak over bestanden: verander in de opdrachtbestanden van een andere ronde alleen de werkwijze, niet hun logboeken of data. Zet bovenaan zo'n wijziging "(groei-account, <dag>)".

Mailt de hoofdchat de eerste klanten persoonlijk (stond op 23 nov open), dan doet het groei-account dat niet nog eens.

## 5. Blokkades eerst (dag 1 en 2)
1. **Bottoegang tot kadoly.com.** Meting 23 november: volledige browser- en Pinterest-header krijgen 200 op home en robots.txt; Facebook-, Bing- en Google-header krijgen 403 via CloudFront. Andere nagebootste zoekbotheaders geven een gemengd resultaat. Dit bewijst geen blokkade van echte geverifieerde crawler-IP's, geen specifieke WAF-regel en ook geen bevestigde mislukte Pinterest-claim.

   Eerst de beheerder en logregels rond 12:09 UTC vaststellen, dan echte crawlerinspectie en één product/feed controleren. Alleen de aangetoonde blokkade voor geverifieerde zoek- en previewbots op openbare pagina's aanpassen. Geen algemene allow op user-agent. AWS-labeluitzonderingen staan na de bestaande Bot Control-groep en vóór de betrokken volgende blokregel; exacte plaats pas na inspectie. Bescherming van betaal- en accountpaden behouden. Trainingbots zijn een aparte keuze. De concrete beheerderstaak en primaire AWS-bron staan in het onderzoeksverslag hierboven.
2. **Wordt een organische koop gemeten?** De keten liep tot nu toe nooit tot koop. Controleer of een betaalde bestelling na een organische klik als koop in Clickmind komt (org:p, org:d). Gebruik als test de twee TikTok-bestellingen van 15 tot 20 nov: staan ze als koop in de keten van hun campagne? Zo niet, zoek waar de koop wegvalt en repareer dat eerst; zonder koopmeting leert niets.
3. **Lek aan het eind.** In de gidsuitproef kwamen 5 mensen bij betalen en kocht er niemand. Zoek uit of dat meting is of echt afhaken (betaalmethoden, verzendkosten die pas laat komen, vertrouwen). Rapporteer het aan de shop (OVERDRACHT-YOORS-SHOP.md); de shop lost het op.
4. **Na de firewall:**
   - kadoly.com opnieuw claimen op Pinterest kadolyshop (de meta-tag staat al);
   - catalogus Kadoly NL (4868048294986) aan de Pinterest-feed koppelen;
   - in Bing Webmaster Tools de sitemap van kadoly.com indienen en IndexNow sturen.

## 6. De motoren
Elke motor heeft een eigen Clickmind-code, zodat we per motor de keten tot koop zien. Oordeel na 14 dagen (zie 10).

### A. Lootjes en verlanglijst (seizoensmotor, groeit vanzelf via WhatsApp-groepen)
- **Wat:** een gratis hulpmiddel op `gids.kadoly.com/lootjes`:
  - groep maken zonder account, namen toevoegen, eventueel uitsluiten (partners trekken elkaar niet), budget en datum kiezen, trekken;
  - iedereen krijgt een eigen link voor WhatsApp en ziet alleen zijn eigen lootje;
  - iedereen vult een verlanglijst in (vrije tekst of producten van Kadoly aanklikken), en wie jou trok ziet jouw lijst;
  - bij het budget komen suggesties met echte producten van kleine merken, met alles-in prijs en de echte levertijd tot 5 december.
- **Waarom:** lootjes trekken is een vaste Nederlandse gewoonte. Eén organisator stuurt de link naar 5 tot 15 mensen, dus elke groep brengt nieuwe bezoekers zonder advertentiegeld. Deelnemers starten later zelf een groep (voor het werk, de vrienden, de kerst).
- **Sinterklaas-extra's:**
  - een gedichtenhulp: per soort cadeau een paar korte rijmpjes, vooraf door Claude geschreven en vast op de pagina, niet live gegenereerd;
  - surprise-ideeën: een surprise maken rond het cadeau.
- **Kerst:** dezelfde tool als Secret Santa, met een variant voor collega's en teams. Daarna het hele jaar een verlanglijst voor verjaardagen.
- **Privacy:** alleen voornamen, geen account. Een groep wordt 30 dagen na de datum gewist. Het e-mailadres is optioneel en alleen voor één herinnering met de laatste besteldag, en dan alleen als iemand dat aanvinkt.
- **Vindbaar:** de pagina richt zich op "lootjes trekken" en "lootjes trekken online". Check de grootte in Demand Radar en de concurrenten (lootjestrekken.nl, Elfster, Drawnames). Ons verschil: de verlanglijst met echte cadeaus, de gedichtjes en geen account nodig.
- **Meten** (k=lootjes):
  - groepen, deelnemers per groep, lijsten ingevuld, kliks op suggesties, adressen, verkopen;
  - de virale maat: nieuwe groepen per groep (een deelnemer die zelf een groep start).
- **Planning:** het idee op dag 1 aan Henkjan, live op dag 2 of 3. Henkjan deelt hem als eerste in zijn eigen familie- en vriendengroep. Sinterklaaslootjes worden nu getrokken, dus elke dag telt.

### B. Pinterest als zoekmachine
- Pinterest werkt zonder volgers. De social-ronde zet nu 3 productpins per dag. Het groei-account:
  - maakt borden per ontvanger en gelegenheid (Sinterklaas, kerst, Secret Santa, collega, oma, juf, housewarming, cadeau onder 10, 20 of 25 euro), met titels met zoekwoord voorop;
  - laat de social-ronde ideepins maken op cadeauvragen uit Demand Radar en Pinterest Trends (NL);
  - verhoogt na week 2 het aantal pins volgens de maat in taak-social.md (plafond eerst 5, dan 10 als bereik per pin houdt);
  - koppelt de catalogus zodra de firewall open is, zodat elk goedgekeurd product vanzelf een productpin wordt.
- Meten: Clickmind via utm op kadoly.com (cm.js) en Zernio-analytics per pin.

### C. Antwoordcontent voor Google en AI-assistenten
- **Gidsen en keuzehulpen** (bestaande ronde): het groei-account geeft elke week een voorrangslijst mee in de gidsoverdracht. Volgorde:
  1. seizoen, met piek binnen 6 weken;
  2. vraag zonder gids;
  3. een gat in AI-antwoorden (Demand Radar gaps);
  4. kliks die we al hebben.

  Voorbeelden voor nu, toets ze eerst aan de data:
  - lootjes cadeau 20 euro;
  - Secret Santa cadeau en cadeau collega kerst;
  - surprise ideeën;
  - schoencadeautjes (bestaat al: aanscherpen);
  - kerstcadeau onder 25 euro;
  - cadeau voor iemand die alles heeft;
  - duurzaam cadeau.

  Elke gids krijgt:
  - de echte laatste besteldag (Sinterklaas 27 nov, kerst 16 dec, zoals de gidsen nu);
  - de pakketten als kant-en-klaar antwoord, zodra die live staan.
- **Redactie** (bestaande ronde): een artikel per dag dat lezers echt verder helpt. Onderwerpen voor de komende weken:
  - laatste besteldag Sinterklaas en kerst, met echte levertijden per merk;
  - lootjes trekken: regels en tips;
  - surprise maken: ideeën met stappen;
  - cadeau inpakken zonder plastic;
  - Black Friday en Cyber Monday echt checken (bestaat al: bijwerken);
  - retour en bedenktijd van een cadeau;
  - wat geef je iemand die alles heeft.
- **Waar ChatGPT-bezoek binnenkomt:** keuzehulp.best (Kadoly-blok, KADOLY_BIJ). Elke nieuwe gids krijgt daar ook een plek.
- Volg de skill zicht-seo-llm. Elke nieuwe pagina krijgt een proef in ZICHT. Geen pagina per kleine zoekvariant: één sterke pagina per echte vraag.

### D. Video's (TikTok, Instagram Reels, Facebook Reels, YouTube Shorts)
- kadoly-video maakt elke nacht 3 video's; de social-ronde zet ze uit (minstens 2 per dag per platform). Het groei-account:
  - kijkt welke vormen echte bezoekers opleveren (nu: kersthoek-set, kerstfinds, sieraden);
  - laat kadoly-video daar meer van maken, met nieuwe vormen erbij:
    - een pakket uitpakken;
    - een lootje van 20 euro, wat krijg je;
    - één vraag, drie antwoorden (voor haar, voor hem, voor oma);
    - merkverhaal in 15 seconden;
  - houdt per vorm de maat bij in `kadoly/reels.json` > lerend.
- TikTok en YouTube staan nog niet in Zernio (alleen Facebook, Instagram en Pinterest). Vraag Henkjan ze te koppelen in Zernio; tot dan doet de TikTok-chat TikTok.

### E. Merken als verspreiders
- **Wat:** elk merk in de pakketten en elk merk met verkoop of mandjes krijgt:
  - een pagina "<merk> bij Kadoly" (bestaat er al een merkpagina op kadoly.com, gebruik die);
  - een deelpakket: pinbeeld, storybeeld 1080x1920, korte tekst, en een link met eigen Clickmind-code (`c=merk-<slug>`).
- **Mail:** volgens mail-lerend, soort partner. Eén vraag: willen ze het delen met hun volgers of op hun site zetten. Henkjan ziet elk concept; hooguit 5 per dag, elk na zijn "verstuur".
- **Begin bij** de merken in de pakketten: Mica, Housevitamin, Kolibri, Green Goose, Soeji.
- **Meten:** kliks en kopen per merkcode, antwoorden in de postlus.

### F. Klanten en terugkoop
- Elke organische koper moet een perfecte ervaring hebben. Volg elke bestelling uit organisch verkeer tot ze bezorgd is (Orderchamp-mails "verzonden"). Zie je een probleem, meld het dezelfde dag aan Henkjan.
- Na bezorging (alleen na Henkjans ja op de opzet): één persoonlijke mail van Henkjan met:
  - de vraag of alles goed kwam;
  - een reviewlink (WebwinkelKeur zodra goedgekeurd, Google Klantenreviews);
  - hoe ze hem bereiken.
- Terugkomen:
  - een seizoensherinnering (verjaardag, Moederdag) alleen met toestemming;
  - de Kadoly Spaarpot (staat uit tot Henkjans woord);
  - eventueel 10% tegoed, als Henkjan daar ja op zegt (dat staat open).

### G. Eigen publiek: e-mail en een WhatsApp-kanaal
- Elke motor vraagt met toestemming een e-mailadres: lootjes, herinnering laatste besteldag, nieuwe pakketten, nieuwe gidsen. Gebruik het bestaande blok Kadoly-nieuws en de dubbele opt-in van de gidsen (`lib/kadoly-nieuws.js`). Eén mail per week hooguit, alleen als er iets nieuws is.
- Een WhatsApp-kanaal "Kadoly vondsten" (één vondst per dag, via Clickmind k=wa) kan een sterk eigen kanaal worden in NL. Dat loopt via Henkjans nummer, dus alleen na zijn ja.

### H. Pers en links: data-verhalen
- Eens per twee weken een verhaal met eigen data. Voorbeelden:
  - wat kost een Sinterklaascadeau van een klein merk (alle producten tot 25 euro);
  - de 10 meest gekozen cadeaus op de verlanglijsten (pas als A genoeg data heeft, alleen totalen, nooit namen);
  - hoeveel Black Friday-kortingen echt waren (op de catalogusprijzen).
- Elk verhaal wordt een redactieartikel met de cijfers en de bron, plus een pitch aan 10 tot 20 journalisten en cadeautipsrubrieken (soort journalist in de postlus). Concepten eerst aan Henkjan.

### I. Vertrouwen dat organisch verkeer laat kopen
- Geen eigen motor, wel een voorwaarde. Eerlijke trustsignalen op gidsen en landingspagina's:
  - wie erachter zit;
  - klantenservice-tijden;
  - verzendkosten vooraf;
  - echte levertijd;
  - retour.
- Logo's van WebwinkelKeur en Google pas na hun goedkeuring. Productpagina's zelf horen bij de shop; meld daar wat je ziet.

## 7. Kalender
- Black Friday vr 27 nov, Cyber Monday ma 30 nov.
- Sinterklaas za 5 dec; laatste besteldag in de gidsen 27 nov (per merk nakijken).
- Secret Santa en kerstborrels in de eerste helft van december.
- Kerst vr 25 dec; laatste besteldag in de gidsen 16 dec. Daarna last minute: alles met snelle levering.
- Oud en nieuw. Daarna:
  - januari (opruimen, wonen, goede voornemens, Blue Monday 18 jan);
  - Valentijn zo 14 feb (start 3 weken eerder);
  - Pasen 28 mrt;
  - Moederdag zo 9 mei;
  - Vaderdag zo 20 jun.
- Regel: een seizoensonderwerp staat 6 weken voor de piek live, zodat Google en Pinterest het op tijd vinden.

## 8. Weekplan
**Week 1 (23 tot 29 nov): fundament en Sinterklaas**
- ma 23 en di 24:
  - firewall opnieuw meten en de beheerder via Henkjan;
  - koopmeting controleren;
  - lootjes: idee aan Henkjan;
  - borden op Pinterest;
  - voorrangslijst voor gidsen en redactie.
- wo 25: lootjestool live na Henkjans ja (test op 360x640, contrast, links) en eerste deling door Henkjan.
- do 26 en vr 27 (Black Friday):
  - laatste besteldag Sinterklaas in gidsen, pins en video's;
  - deelpakketten voor de 5 pakketmerken;
  - mailconcepten aan Henkjan.
- za 28 en zo 29: eerste meting per motor; weekbericht in de dagupdate van maandag.

**Week 2 (30 nov tot 6 dec): Sinterklaas-piek en kerst klaarzetten**
- Lootjes naar Secret Santa.
- Kerstgidsen aanscherpen.
- Eerste data-verhaal plus pitch.
- Wat in week 1 werkte, verdrievoudigen.
- Na 5 dec: Sinterklaas-content laten staan voor volgend jaar en het archief aanvullen.

**Week 3 (7 tot 13 dec): kerst op schaal**
- Secret Santa voor teams en collega's.
- Pins en video's op de winnende vormen.
- Pakketten in gidsen en pins.
- Merken die deelden een tweede keer vragen.

**Week 4 (14 tot 20 dec): laatste besteldag 16 dec, daarna last minute**
- Alles met snelle levering vooraan.
- Na 16 dec: "nog op tijd" alleen voor merken die het echt halen.

**Week 5 en 6 (21 dec tot 3 jan)**
- Januari en Valentijn klaarzetten.
- Verlanglijst voor verjaardagen.
- Weekbalans van december aan Henkjan, met een voorstel voor het eerste kwartaal.

## 9. Dagritme en de grote dagupdate
Twee geplande taken in het groei-account (prompts in 14):
- **Ochtendronde, 09:43 UTC (05:43 Curaçao, 10:43 NL):**
  1. meten;
  2. lek kiezen;
  3. het grootste stuk werk van de dag bouwen;
  4. live controleren;
  5. de dagupdate schrijven, zodat die klaarstaat als Henkjan wakker wordt.
- **Middagronde, 17:43 UTC (13:43 Curaçao, 18:43 NL):** het tweede stuk werk (vaak content in bulk: borden, gidsvoorrang, deelpakketten, mailconcepten), opvolgen wat 's ochtends live ging, en antwoorden van merken en pers verwerken. Geen eigen update, tenzij er iets brak.

**De dagupdate** (elke dag, ook in het weekend). Titel: "Kadoly groei, <weekdag> <dag> <maand>". Inhoud, kort en concreet, zonder nullen:
1. **Uitkomst:** organische verkopen gisteren en deze week. Echte bezoekers, mandjes en adressen per kanaal en motor, met de pijl tegen de week ervoor.
2. **Live gegaan:** wat er gisteren en vandaag online kwam, met klikbare links.
3. **Geleerd:** wat werkte en wat niet, met cijfers. Welke vorm, welk onderwerp, welk tijdvak.
4. **Grootste lek nu:** waar in de keten (zien, klik, echt, actie, mandje, koop), wat er al aan gedaan is, en wanneer het volgende oordeel komt.
5. **Vandaag en morgen:** de twee grootste stukken werk.
6. **Eén vraag aan Henkjan,** alleen als het werk erop wacht, met de exacte link of stap.

Op maandag komt er een weekbalans bij: streefcijfers tegen de werkelijkheid, en welke motor meer of minder tijd krijgt.

Waar de update terechtkomt:
- als eindbericht van de ochtendronde, met push aan bij de geplande taak;
- bovenaan de sectie Dagupdates van dit document (bewaar de laatste 14, oudere naar het logboek in één regel);
- één regel in het werklog: `/api/mm/handover?log=<kort>&wie=kadoly-groei`.

## 10. Leerlus en oordeel
- **Maat per stuk content:** koop x100, mandje x10, echt mens x2, klik x1, per 1.000 vertoningen (zonder vertoningen: per stuk). Dezelfde maat als de social-ronde, zodat alles vergelijkbaar is.
- **Grootste lek eerst:** per motor de stap met de grootste val. Als een stap op nul blijft, los dat meteen op binnen deze regels en meld het daarna.
- **Oordeel:**
  - een vorm (soort post, video, pin, gids) die na 5 stuks 0 echte mensen geeft, gaat uit;
  - een vorm met 2x de gemiddelde maat over 5 of meer stuks krijgt 3x zoveel;
  - een motor die na 14 dagen geen echte bezoeker per dag oplevert, gaat uit of wordt omgebouwd (met reden in het logboek);
  - een pagina met 0 vertoningen in Google na 21 dagen wordt verbeterd of samengevoegd (ZICHT-les).
- **Proeven:** hooguit één nieuwe proef per stap van de keten tegelijk, altijd als arm tegen de huidige versie (zie de leerlus-skill). Minder dan 10 stuks per arm: niets concluderen.
- Leg elk besluit met cijfers vast in het logboek hieronder.

## 11. Beslissingen van Henkjan
Vraag ze één voor één, in deze volgorde, en alleen als het werk erop wacht.
1. Wie beheert de firewall van kadoly.com, en mag de allow-regel voor de bots erin?
2. Lootjes en verlanglijst: is het idee goed? (eerst het idee, dan de link)
3. Deelt Henkjan de lootjeslink in zijn eigen familie- en vriendengroepen?
4. Mogen we de merken mailen, hooguit 5 per dag en elk na zijn "verstuur"?
5. Mogen we een data-verhaal aan journalisten pitchen?
6. Komt er een WhatsApp-kanaal Kadoly vanuit zijn nummer?
7. Mogen we zijn Facebook-vrienden uitnodigen om de Kadoly-pagina te volgen? (stond al open)
8. Koppelt hij TikTok en YouTube in Zernio? (zijn stap; geef de link)
9. Zet hij de Instagram-biolink `go.kadoly.com/o/ig` in de app? (zijn stap)
10. Komt er 10% tegoed voor een tweede aankoop? (stond al open in de hoofdchat)

## 12. Toegang die het groei-account nodig heeft
- GitHub: repo `henkjandekrijger-glitch/hjdk-api` met push (add_repo, access push). Voor Demand Radar: `demand_radar` (openbaar; alleen lezen tenzij er een thema bij moet).
- Vercel-connector op team henq (`web_fetch_vercel_url` voor de beschermde vercel.app-hosts).
- Zernio-connector (profiel Kadoly `6afaf9820c09220040d746f4`). Account-id's:
  - Facebook `6afafaf7446856cecd87324f`;
  - Instagram `6afb8787a26245ebf04dc7be`;
  - Pinterest `6afb8a5d86e8bb18f844fc95`.
- Gmail-connector, alleen voor concepten en lezen. Let op: de Gmail-koppeling herschrijft links. Mail met een link gaat via Gmail in de browser; zie de skill mail-lerend.
- Chrome of de ingebouwde browser, voor Pinterest, Bing Webmaster Tools en Search Console. Wachtwoorden en codes vult Henkjan zelf in.
- Push-meldingen aan bij de geplande taken.

## 13. Waar alles staat
- Social: `https://hjdk-api-henq.vercel.app/api/shop?op=socoverdracht`. Bron `OVERDRACHT-KADOLY-SOCIAL.md`, werkwijze `kadoly/taak-social.md`, log `kadoly/social-log.json`, video's `kadoly/reels.json`.
- TikTok: `https://hjdk-api-henq.vercel.app/api/shop?op=ttoverdracht`. Video's: `https://kadoly-video-henq.vercel.app/api/lijst`.
- Gidsen en redactie: `OVERDRACHT-KADOLY-GIDS.md`. Stand `https://hjdk-api-henq.vercel.app/api/gids?op=stand&dagen=7`, redactie `op=redstand`, Google-groei `op=groei`. Code: `lib/kadoly-*.js`, `lib/gidsen-*.js`, `fn/gids.js`.
- Vraag en AI-gaten:
  - `https://hjdk-api-henq.vercel.app/api/gids?op=vraagkansen&kort=1`;
  - Demand Radar `https://demandradar-ivory.vercel.app/api/gaps?latest=1` en `/api/zoekvraag?thema=kadoly-cadeau` (ook kadoly-wonen, kadoly-hobby).
- Organische stand (Clickmind): `https://hjdk-api-henq.vercel.app/api/shop?op=orgstand&dagen=7` (kanalen en posts). Code: op=org en orgStand in `fn/shop.js`, kanalen in KAN_ORG.
- Producten kiezen:
  - `https://hjdk-api-henq.vercel.app/api/shop?op=kies&kort=1` (tractie, alles-in prijs, beeld);
  - zoeken: `op=zoek&kort=1&q=<woorden>`;
  - beelden: `https://keuzehulp.best/api/shop/img?p=<id>&t=ig`.
- Shop, Shopping, pakketten en koopproblemen: `OVERDRACHT-YOORS-SHOP.md` (live `/api/shop/overdracht`).
- ZICHT (vindbaarheid): skill zicht-seo-llm, sites kadolygids en kadoly.
- Mail: skill mail-lerend, regels `https://hjdk-api-henq.vercel.app/api/post?op=regels&t=1`.
- Werklog en overdracht van alles: `https://hjdk-api-henq.vercel.app/api/mm/handover`.

## 14. Start in het groei-account
**Eerste bericht in het nieuwe account** (Henkjan plakt dit):

> Jij bent het groei-account van Kadoly. Lees eerst de overdracht met de Vercel-tool web_fetch_vercel_url: https://hjdk-api-henq.vercel.app/api/shop?op=groeioverdracht&vorm=tekst. Koppel de repo henkjandekrijger-glitch/hjdk-api met push-toegang en lees CLAUDE.md. Maak daarna de twee geplande taken uit sectie 14 aan (push aan) en begin meteen met de ochtendronde van vandaag. Praat Nederlands met me, kort, zonder gedachtestreepjes. Laat elk nieuw soort ding eerst zien voor het live gaat.

**Geplande taak 1: "Kadoly groei: ochtendronde"**, dagelijks 09:43 UTC:

> Je bent het groei-account van Kadoly. Lees de overdracht: web_fetch_vercel_url https://hjdk-api-henq.vercel.app/api/shop?op=groeioverdracht&vorm=tekst en voer sectie 9 (ochtendronde) uit volgens het weekplan in sectie 8 en de regels in sectie 3. Repo: cd /home/claude/hjdk-api && git pull --rebase (ontbreekt hij: add_repo henkjandekrijger-glitch/hjdk-api met push, git clone, register_repo_root). Eindig met de dagupdate volgens sectie 9, zet die bovenaan Dagupdates in OVERDRACHT-KADOLY-GROEI.md, commit met bestandsnaam, push, en schrijf één regel in het werklog (wie=kadoly-groei). Is Henkjan er niet: vraag niets, kies de veiligste optie en zet je vraag in de update.

**Geplande taak 2: "Kadoly groei: middagronde"**, dagelijks 17:43 UTC:

> Je bent het groei-account van Kadoly. Lees de overdracht: web_fetch_vercel_url https://hjdk-api-henq.vercel.app/api/shop?op=groeioverdracht&vorm=tekst en de dagupdate van vanochtend. Doe het tweede stuk werk van vandaag uit sectie 9 (middagronde) volgens sectie 8 en de regels in sectie 3. Controleer wat vanochtend live ging. Commit met bestandsnaam, hooguit 2 pushes, één regel in het werklog (wie=kadoly-groei). Alleen een bericht aan Henkjan als er iets brak of als een stuk klaar is om te laten zien.

## Dagupdates (nieuwste bovenaan)

### Middagcontrole zaterdag 5 december 2026
- Ochtendwerk blijft goed: centrale hefboomcontext geeft HTTP200, noemt geen negen organische aankopen en houdt de negen actieve campagnes in hun oorspronkelijke eenheid. Geen tweede analyse of wijziging van die meting. De providercontrole van de drie boekpins is om10:32UTC al door een andere bestaande uitvoerder hergebruikt; geen tweede analyticsronde gedaan.
- Grootste nieuwe regielek: taak-social bevatte nog drie losse drie-pinsregels plus een oud8/12/15-opbouwschema, terwijl pins-dag Henkjans2dec-opdracht al als vervanging noemt, met de bestaande3dec-rem. De monitor16:05UTC noemde vijf pins daarom twee boven drie en adviseerde de resterende vijf tegen te houden. Dat oude plafond bewijst geen overschrijding van de nieuwere opdracht. Geen actuele remmeting of toestemming verzonnen.
- Tweede stuk af: actieve aantal-, mix- en spreidingsregels in taak-social en de werkwijze van de socialoverdracht verwijzen nu naar één bestaande bron, kadoly/pins-dag.md, met dezelfde dagactie/eigenaar. Geen nieuw daggetal, ritme, taak of monitorbevoegdheid. Boekpins blijven meetellen volgens die bron; geen extra gids-/productbatch of annulering op een oud drie-pinsplafond. Oorspronkelijke rem, historische logs, social-log, planning en providerinstellingen niet veranderd. Vooraf verwacht één eenduidige uitvoerregel; één instructiedelta geleverd, werkelijke toepassing blijft bij de volgende bestaande ronde.
- Providerdelta17:48UTC: zes gepubliceerde pins van deze lokale dag gezien, plus vier nog gepland voor14:40/16:15/18:00/20:05Curaçao. De uitlezing toont20van93gepubliceerde posts en reikt terug tot4dec; geen volledige providerhistorie geclaimd. De [deadlinepin](https://www.pinterest.com/pin/271060471319988471/) van13:25is inmiddels gepubliceerd. Geen pin gemaakt, verplaatst of geannuleerd en geen uitgaande testklik. Dagruimte niet op basis van deze aantallen opnieuw vastgesteld.
- Bron17:46UTC: Facebook54kliks/22echt-events/3mandjes, Pinterest3winkelkliks en YouTube11winkelkliks gelijk. Gids9461ruwe redirects tegenover9083vanochtend,222echt-events/2mandjes gelijk. Aparte14dagenmensmeter nu73Pinterest-mens-events tegenover46vanochtend; geen unieke nieuwe mensen of conversiecohort daarvan afgeleid. Vandaag19ruweUTC-linkevents, geen aankoopbewijs. Koopfeed dezelfde GoogleAdsorderEUR75,60; geen nieuwe organische koop bevestigd, werkelijke bronverkoop onbekend. Bestaande oppakker17:08UTC heeft deadlinegids en176/222algemene gidsbron al gelezen; bronherstel bij de bestaande Clickmind-eigenaar gelaten. Geen dubbele redactie, pins, koopbrontoets, zoek-/AI-scan of nieuwe gesloten dagmeting.
- Controle: rooktest inclusief commentaarcheck en routercheck geslaagd; drie bestaande KDP Redis-integratietests zonder REDIS_TEST_SERVER overgeslagen. Actieve oude aantalregels in taak-social niet meer gevonden, zeven verwijzingen naar de bestaande bron. Na uitrol dezelfde [socialoverdracht](https://hjdk-api-henq.vercel.app/api/shop?op=socoverdracht&vorm=tekst) teruglezen; definitief bewijs in centrale projectstand en één werklogregel van deze ronde. Les: oude instructie is geen nieuw stopmandaat; bronversie en oorspronkelijke eigenaar gaan vóór nog een ronde. Volgende bestaande social-/pinronde rapporteert bron, dagactie en geldige remmeting; echte bronlanding/koop en bestaande D7-vensters blijven apart. Nieuwe dienstenEUR0; tijd/tokens/model- en bouwkosten, kooptoerekening, volledige pinbestemming, mobiele UX en pushmelding onbevestigd. Geen vraag. Snapshot kadoly/groei/2026-12-05-middag.json.

### Kadoly groei, zaterdag 5 december
1. **Verwachting en uitkomst:** verwacht één verkeerde meetduiding te herstellen, zonder nieuwe aankopen door het herstel te claimen. Doel blijft 15 bevestigde organische aankopen per week op 20 december, eerste uiterlijk 6 december. Nog geen nieuwe organische koop bevestigd; acht dagen koopfeed dezelfde Google Ads-order van EUR75,60. Werkelijke organische bronverkoop onbekend. Zeven afgesloten lokale dagen 28nov–4dec; vergelijkbare unieke dag-/weekbezoekers en terugkeer ontbreken.
2. **Af werk:** de [centrale keuzecontext](https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=hefboomcontext&project=kadoly) hernoemde een meting van negen actieve Pinterest-campagnes tot negen organische aankopen en 60% van het gat per werkuur. Context gebruikt nu dezelfde bestaande validatiepoort als de motor: onjuiste eenheden, ontbrekend bewijs en onvolledige toerekening geven geen verkoophefboom. Oorspronkelijke meting blijft in eigen eenheid zichtbaar. Geen campagne gewijzigd. Productie 7508091 READY; om 5 december 05:51 Curaçao geeft dezelfde context HTTP200 met geen gevalideerde projectuitkomsten en met negen actieve campagnes uitsluitend in de oorspronkelijke eenheid. Oorspronkelijke evaluatie exact ongewijzigd teruggelezen. Verwacht één duidingsherstel, werkelijk één; technische reparatie is geen koop.
3. **Eerder werk gevolgd:** de laatste geplande boekpin is op 4 december 16:31 Curaçao gepubliceerd: [bekijken](https://www.pinterest.com/pin/271060471319965015/). Providerbewijs van 5 december 05:42 Curaçao in hetzelfde pinlog bijgewerkt en teruggelezen. Alle drie bestaande boekpins nu gepubliceerd; 29 registraties behouden, niets herplaatst. Eigen Stockingbooks-account, gidsredactie, Facebook-/pinplanning, koopbron en winkelwerk blijven bij de bestaande eigenaren. Deadline-ingangen op home plus20gidsen en planning5–7dec uit hun nieuwe overdracht hergebruikt.
4. **Verkeer en geleerd:** Facebook54kliks/22echt-events/3mandjes, Pinterest3winkelkliks en YouTube11winkelkliks gelijk. Gids9083ruwe redirects tegen7824gistermiddag, 222echt-events/2mandjes gelijk. Nieuwe mensmeter meldt apart46Pinterest-mensen in14dagen; dit is andere instrumentatie, niet optellen bij de oude klikreeks. Nieuwsbrief19adressen totaal, organische herkomst onbekend. Google19–25nov8vertoningen tegenover26nov–2dec2, beide zonder klik; nieuwe vensters, geen causale claim. Bestaand AI-panel5dec8antwoorden/geen gidsvermelding. Geen extra scan of zoekdata gekocht.
5. **Grootste lek en volgorde:** bereik leidt nog niet tot bewezen koop; valse omzetduiding mocht de vervolgstap niet sturen. Tien kandidaten afgewogen in snapshot; productie die al een eigenaar heeft niet herhaald, nieuwe mail/prijs-/campagneroutes niet gestart. Kwantitatieve verkoophefboom blijft onbekend zonder geldige aankoopleercurve. Middag controleert alleen noodzakelijke delta in bronduiding en bestaande distributie. Plantenpin6dec, homepage7dec, katoen9dec en bron-/statusproeven9–11dec blijven staan. Volgende bestaande OnO-toets: bezoek uit de reeds geplaatste deadline-ingangen tot winkel en koop volgen; niet opnieuw bouwen.
6. **Controle en grens:** contextregressie faalde vóór de reparatie en slaagt erna: campagneaantal wordt geen aankoop, echte koop en echte nulmeting blijven staan, brondata onveranderd. Rooktest inclusief commentaarcheck en routecontrole geslaagd; drie bestaande KDP Redis-integratietests zonder REDIS_TEST_SERVER overgeslagen. Eerste poging miste lokale parse5, aangevuld uit bestaande package.json zonder dependencybestanden te wijzigen. Nieuwe diensten EUR0; modelkeuze/verbruik, tijd/tokens/bouwkosten, mobiele UX, volledige pinbestemming en pushmelding onbevestigd. Dagplan: beide technische onderdelen gemeten klaar; zakelijke proeven blijven open. Afgesloten dagmetingen voor4dec met ontbrekende dekking vastgelegd. Leerlus, kosten en opbrengst bijgewerkt; één werklogregel opgeslagen om05:52Curaçao. Twee pushes, tweede alleen deze nameting en snapshot. Geen vraag, nieuwe taak, kanaal, geld of mail. Snapshot kadoly/groei/2026-12-05.json.

### Middagcontrole vrijdag 4 december 2026
- Ochtendherstel werkt nog: pinregistratie heet onbekend zonder providerbewijs. Dezelfde drie post-ID's rechtstreeks bij Zernio gecontroleerd: twee gepubliceerd, één gepland voor 16:30 Curaçao. Geen tweede pinbatch, verplaatsing of verwijdering. Het eigen Stockingbooks-account is inmiddels door de bestaande boekenuitvoerder ingericht; de drie historische Kadoly-pins blijven daar. Nieuwe productie niet overgenomen.
- Tweede stuk af: bestaande beschermde pinuitkomst kan nu gedateerd providerbewijs bij dezelfde pin bewaren; pinlijst geeft status, bron, meettijd en openbare publicatielink. Alleen status bijwerken wist geen kliks, saves, vertoningen of pinstand. Verkeerde identiteit, oudere meting en gelijktijdige wijziging worden geweigerd; eerdere status blijft in historie. Kadoly-lijst en nieuw planningsaccount expliciet onderscheiden. Geen provideractie of nieuwe publieke vorm.
- Vooraf verwacht: drie terugleesbare statusbewijzen, geen meetbare extra verspreiding of verkoop door administratie. Providerbewijs: [puzzelpin](https://www.pinterest.com/pin/271060471319956957/) gepubliceerd 10:31 Curaçao; [Manifest-pin](https://www.pinterest.com/pin/271060471319960839/) gepubliceerd 13:31 Curaçao; white-elephant-post 6b1252740661d3ac86627c12 nog gepland. Uitrol 93f076b staat READY. De drie waarnemingen van 17:48:34 UTC via bestaande route vastgelegd en om 17:49:44 UTC in de [statuslijst](https://hjdk-api-henq.vercel.app/api/bs?op=pinlijst&vorm=json) teruggelezen: twee published, één scheduled, alle 29 rijen en bestaande cijfers behouden. Een opgeslagen waarneming is geen doorlopende providercontrole.
- Meting 17:39 UTC: Facebook 54 kliks/22 echt-events/3 mandjes, Pinterest 3 winkelkliks, YouTube 11 winkelkliks onveranderd; gids 7824 ruwe redirects tegenover 7420 vanochtend, 222 echt-events/2 mandjes gelijk. Vandaag ook 6 YouTube-gidsredirects en 5 Facebook-gidsredirects; geen unieke mensen of koop bewezen. Acht dagen koopfeed dezelfde Google Ads-order EUR75,60. Geen nieuwe organische aankoop bevestigd; werkelijke bronverkoop, terugkeer en adressen per organische bron onbekend. Bestaande gesloten dagmeting niet dubbel geregistreerd, zoek-/AI-meting van vanochtend hergebruikt.
- Les: logregistratie, gedateerde providerstatus en verkoop apart bewaren. Grootste lek blijft aantoonbaar bereik tot koop. Bestaande pin-, video-, gids- en marge-eigenaren niet verdubbeld. Volgende bestaande ronde hercontroleert geplande pin; plantenpin 6dec, homepage 7dec, katoen 9dec en bron-/statusproeven 9–11dec blijven staan. Geen nieuwe taak, kosten, kanaal, mail, betaalde ingreep of vraag.
- Controle: 19 gerichte tests en volledige rooktest inclusief commentaarcheck en routercheck geslaagd; drie bestaande KDP Redis-integratietests zonder REDIS_TEST_SERVER overgeslagen. Centrale projectstand bijgewerkt: meetwerk 3/3 klaar, oorspronkelijke koopproef blijft open. Eén werklogregel opgeslagen om 17:50 UTC. Hooguit twee pushes, tweede uitsluitend deze controle-uitkomst en snapshot. Nieuwe diensten EUR0; tijd/tokens/model- en bouwkosten, mobiele UX, volledige pinbestemming en pushmelding onbevestigd. Snapshot kadoly/groei/2026-12-04-middag.json.

### Kadoly groei, vrijdag 4 december
1. **Verwachting en uitkomst:** verwacht één statusherstel, zodat3geplande boekpins niet langer als gepubliceerd gelden zonder providerbewijs. Interne correctie zelf0extra organische aankopen geraamd voor Dag/Week, indirect effect onbekend; zakelijke toets11dec05:43Curaçao. Geen nieuwe organische aankoop bevestigd. Acht dagen koopfeed: dezelfde GoogleAdsorder€75,60. Werkelijke organische bronverkoop onbekend; zeven afgesloten lokale dagen27novtotenmet3dec. Facebook54kliks/22echt/3mandjes, Pinterest3winkelkliks en YouTube11winkelkliks gelijk. Gids7420ruwe redirects/222echt-events/176algemeen/2mandjes; geen bewezen unieke dag-/weekgroei. Adressen en terugkeer per organische bron onvoldoende gedekt. Doel15organische aankopen per week20dec, eerste uiterlijk6decblijft.
2. **Af werk:** bestaande boekpinlijst noemde drie Zernio-geplande posts al gepubliceerd. Zonder aangeleverde providerstatus heet een pinlogregel nu onbekend, met statusBron; scheduled/published-bewijs blijft behouden. Log/historie, planner, koelperiode, account, schakelaar en posts niet veranderd. Socialopdracht afgestemd op nieuwer ja8a5or7van3dec: boekpins mogen weer, eigen boekenuitvoerder blijft eigenaar. Pins-dag beschermt goedgekeurde planning tegen verwijdering op basis van een ontbrekende logregel of oude stopregel. [Bestaande statuslijst](https://hjdk-api-henq.vercel.app/api/bs?op=pinlijst&vorm=json) toont het onderscheid na uitrol.
3. **Geleerd:** actuele boekschakelaar staat aan, pinlog bevat29rijen en de3nieuwe IDs staan erin. Pinterest bevestigt5geplande posts opKadoly:3boekpins en2uitlegvideo's. Een oude stopregel of algemeen projectbericht is dus geen annuleringmandaat. De Engelse boekpins zijn toegestaan; niets geannuleerd of herplaatst. Bronles: providerstatus perIDgaat voor een logregistratie.14gerichte tests slagen op onbekend, scheduled/published, koelperiode en ongewijzigd logboek. Rooktest inclcommentaarcheck/router geslaagd.
4. **Grootste lek:** bereik leidt nog niet tot bewezen koop. [Tv-pin](https://www.pinterest.com/pin/271060471319766759/) na7dagen14uur57bij eerste uitlezing:23vertoningen/1save/geen uitgaande klik. Dit is een latere cumulatieve meting, geen exactD7afkappunt; volledige kooptoerekening ontbreekt. Google18–24nov8vertoningen tegenover25nov–1dec2, beide zonder klik; nieuwe schuivende vensters, geen causale claim. Bestaand Perplexity-panel4dec8geslaagde antwoorden/geen gidsvermelding. Gisteren402blijft een meetgat, geen vergelijkbare nuldagsbaseline. Geen extra scan aangekocht.
5. **Vandaag en morgen:** middag statusveld en bestaande eigenaar volgen; geen eigen tweede pin-/video-/gidsronde. De margekaart en85productenlijst zijn09:37UTCdoor eigen uitvoerder hersteld; niet nogmaals berekend. Audioherstel blijft bij PR54/eigen videowerk. Morgen publicatie van goedgekeurde planning aan providerstatus toetsen; plantenpin6dec, homepage7dec, katoen9dec en bron-/statusproeven9–11decbehouden. Voor bestaande content281rwpgeen dubbele boekbatch maken.
6. **Controle en grens:** na uitrol3bekende geplande IDs in pinlijst teruglezen en planningstatus ongemoeid laten; instructiecorrectie is geen extra publicatie of koop. Er is geen betaalde instelling, mail, nieuw kanaal of nieuwe taak gestart. Nieuwe dienstenEUR0. Volledige pinbestemming, mobiele UX, kooptoerekening en pushmelding onbevestigd; tijd/tokens/model- en bouwkosten onbekend. Snapshot kadoly/groei/2026-12-04.json. Geen vraag nodig. Volgende bestaande OnO-toets: providerstatus van dezelfde3pins vóór een herstel/herplaatsing controleren; onbekend blijft open.
### Middagcontrole donderdag 3 december 2026
- Ochtendwerk hergebruikt:12/12productroutes plus1negatieve categoriecontrole uit980def1blijven het bronbewijs. Alleen noodzakelijke delta getoetst: huidige lantaarnroute200/passend met exactSKU-formulier, hartarmband200/afwijkend op /shop/sieraden. Geen tweede controle van alle12ongewijzigde SKU's en geen nieuwe pinplanning. De bestaande Pinterest-specialist bevestigde om12:00Curaçao7gepubliceerd/13gepland en twee juiste domeinen; die telling niet opnieuw volledig opgebouwd.
- Ontbrekende opgeslagen pinbestemming gericht onderzocht. Connectorveld ontbreekt; lokale browsertool gaf Unknown tool. Openbare lantaarnpin https://www.pinterest.com/pin/271060471319925453/ toont kadoly.com, maar Visit is een button zonder href of parentlink. Volledige URL/UTMblijft onbekend. Geen winkel-/trackingknop geklikt, geen eigen landing/cart/koop gesimuleerd. Zichtbaar domein is geen volledige bestemming. Geen routinevraag of herhaalde browserpoging.
- Tweede stuk af: in bestaande pins-dag uitsluitend ontbrekende uitvoerstap voor nieuwe centrale compoundingregel toegevoegd. Eén bestaande dagactie/familie/Clickmind-paspoort, bronversie en oorspronkelijke eigenaar hergebruiken; letterlijke vraag/markt/datum, SEO/LLM-gat of onbekend, les/tegenbewijs en concrete verbetering bij dezelfde actie. Geen tweede beleidsbron, register, cron of publiek stuk. Nieuwe20slots niet verdubbeld; naleving door de bestaande volgende pinronde nog te bewijzen.
- Eigen bronnen3dec17:45UTC: bestaande Clickmind-briefing94stukken/91families, voorlopige basis21kliks uit61stukken. Vraagopening10stukken/4kliks is een aanwijzing, geen verkoop- of causale les. Google7→3vertoningen in17–23en24–30nov, beide zonder zoekklik. AI3dec402, citaties/antwoordgat onbekend; geen nieuwe scan gekocht. De gedeelde les over uitvoering versus bronbeschikbaarheid is als overdrachtshypothese toegepast: bron gelezen betekent nog geen nieuwe content of werkelijke toepassing.
- Ketennacontrole: Facebook54kliks/22echt/3mandjes, Pinterest3winkelkliks en YouTube11winkelkliks gelijk aan ochtend. Gids6226→6581ruwe redirects,222echt-events/176algemeen/2mandjes gelijk. Geen aantoonbare extra kopers. Koopfeed dezelfde GoogleAdsorder€75,60. Werkelijke organische bronverkoop blijft onbekend. TV-pinD7pas14:45:58Curaçao, deze ronde start vóór dat moment; geen nieuwe vervroegde meting of nieuwe taak, eerstvolgende bestaande controle handelt de volledige termijn af.
- Vooraf geraamd:1opdrachtverduidelijking; directe dag/weekextra koop0door uitsluitend interne werkwijze, indirect effect onbekend. Oplevering is de aangepaste bestaande opdracht; output niet als nageleefde pin of koop afvinken. Rooktest inclcommentaarcheck/routercheck geslaagd na herstel van ontbrekende lokale parse5-dependency (geen dependencybestanden gewijzigd); na uitrol bronversie teruglezen. Volgende bestaande pinronde moet één echte familie met bronvelden opleveren, D7 10dec13:43Curaçao. Grootste lek blijft bereik/kooptoerekening. Nieuwe dienstenEUR0; tijd/tokens/bouwkosten, volledige mobiele UX, volledige pinbestemming en pushmelding onbevestigd. Snapshot kadoly/groei/2026-12-03-middag.json.
### Kadoly groei, donderdag 3 december
1. **Uitkomst:** geen nieuwe organische aankoop bevestigd. De acht dagen koopfeed bevatten nu één betaling van €75,60 via Google Ads; de order van 25 november valt buiten het schuivende venster, geen annulering bewezen. Werkelijke organische koop en unieke bezoekers blijven onbekend. Zeven afgesloten lokale dagen: 26 november tot en met 2 december. Facebook54kliks/22echt/3mandjes, Pinterest3winkelkliks en YouTube11winkelkliks gelijk. Gids6226ruwe redirects/222echt-events/2mandjes;176echt-events onder algemene g-gids. Cumulatief, geen dag- of weekgroei van unieke mensen. Adressen en terugkeer per bron niet volledig gedekt. Doel blijft15organische aankopen per week op20dec, eerste uiterlijk6dec.
2. **Live werk:** bestaande productbestemmingscontrole uitgebreid met exactSKU-bewijs. Nieuwe20pins-opdracht neemt dezelfde controle over als de socialronde. Alle12uit beeldmedia afgeleide product-ID-routes geven200en een formulier naar dezelfde checkoutSKU. De oude hartarmbandroute geeft inmiddels200op een categoriepagina, zonder eigenSKU-formulier: status200alleen is onvoldoende. Geen productpagina gerepareerd, geen pin/ad gewijzigd of nieuw geplaatst. Bestaande redactie publiceerde [echt goud, verguld of goudkleurig](https://gids.kadoly.com/redactie/echt-goud-verguld-of-goudkleurig-wat-is-het-verschil). De20geplande pins blijven bij hun eigen uitvoerder.
3. **Geleerd:** [tv-pin](https://www.pinterest.com/pin/271060471319766759/) staat gepubliceerd,18vertoningen/1save/geen uitgaande klik bij gesynchroniseerde meting. Op09:43UTCnog6dagen14uur57oud; D7pas3dec14:45:58Curaçao. Geen vervroegd eindoordeel of winnaar. Google17–23nov7vertoningen tegenover24–30nov3, beide zonder klik; andere vensters dan gisteren, geen causale claim. Algemene gidsbron is nu expliciet leesbaar, maar dat herstelt geen ontbrekende kooptoerekening.
4. **Grootste lek en verwachting:** weinig aantoonbaar bereik en ontbrekende koopherkomst. Binnen mandaat voorkomen dat nieuwe pins een categorie200als exact product goedkeuren. Vooraf dagplan:12routecontroles, directe dag/weekextra koop0geraamd, preventiewaarde onbekend. Numerieke registratie eerst geweigerd omdat soort controle niet als output werd opgenomen; hersteld naar lek na routecontrole en vóór codewijziging, zonder terugdatering. Verwacht helper:12passendeSKU's toelaten en categorie200afwijzen. Zakelijke OnO blijft open tot10dec05:43Curaçao. De bronindexles over niet dubbel plaatsen is toegepast; statusbewijs is gescheiden van verkoopbewijs.
5. **Vandaag en morgen:** middag helperuitslagen en toepassing door bestaande pinuitvoerder teruglezen. TV-pinD7niet afsluiten vóór14:45:58Curaçao, dus na de vaste middagstart; volgende bestaande controle neemt de volledige toets mee. Morgen eerdere publicaties en eerste echte bronlanding volgen. Plantenpin6dec, homepage7dec, katoen9dec en broncontrole9dec13:43behouden. Geen nieuwe taak, kosten, kanaal of ritme.
6. **Controle en grenzen:** exact producteindpad en formulier in server-HTML zijn geen bewijs van voorraad, zichtbare koopknop of werkende betaling. Zernio toont de opgeslagen uitgaande bestemmingslink hier niet; beeld-SKU is geen sluitend pinlinkbewijs. Rooktest inclusief commentaarcheck en routercheck geslaagd; positieve en negatieve controleroute na uitrol op productie teruglezen. Volledige mobiele UX, kooptoerekening, pushmelding en bouw/modelkosten onbevestigd. Nieuwe dienstenEUR0. Snapshot kadoly/groei/2026-12-03.json; geen vraag nodig.
### Middagcontrole woensdag 2 december 2026
- Ochtendherstel opnieuw live gecontroleerd: /sierkussen200, eigen canonical, geldige JSON-LD en 6 hoofdkeuzes; katoenen Rahayu blijft eerste. De eerdere7tegen6telde aanvullende productuitgangen mee. Tekstcorrectie van vanochtend nu meegenomen, ook in gidslog en snapshot, met behoud van nieuwe logregels van andere uitvoerders.
- Tweede stuk: bestaande orgstand en overdrachttekst tonen expliciet de algemene gidsbron. Om17:45UTC3655ruwe gidsredirects en97echt-events, waarvan94onder g-gids zonder concrete gidsnaam (94/97≈96,9%). Vanochtend3070/29/26. Geen unieke bezoekersgroei of nieuwe koop uit afleiden. Algemene bron rechtstreeks gelezen, ook als org:posts boven300afkapt. Mislukte/tegenstrijdige reads en nulnoemer geven geen aandeel. Bestaande historie, totaal- en producttellers ongemoeid; geen herlabeling of gesimuleerde events.
- Koopfeed blijft2betaalde orders:€75,60GoogleAds en€69,95onbekend. Facebook54kliks/22echt/3mandjes, Pinterest3winkelkliks en YouTube11winkelkliks gelijk. Sierkussenstand bevat nog geen geregistreerde lees-/productklikevents; leeg is geen bewezen afwezigheid van bezoekers. Geen nieuwe bevestigde organische koop; werkelijke bronverkoop onbekend.
- Vooraf vastgelegd: één broncontrole met onbekendbescherming; interne meetduiding voegt zelf geen klantaanbod of distributie toe, voorlopige directe dag/weekraming0extra bevestigde organische aankopen. Indirect effect onbekend. Gerichte7tests slagen inclusief afgekapt register, onleesbare bron, tegenstrijdige tellers en nulnoemer. Volledige rooktest inclusief commentaarcheck en routercheck geslaagd; na uitrol beide bestaande routes teruglezen. De nieuw toegevoegde uitslaglookup liet een bestaande intakefixture ten onrechte echt ECB ophalen, voorbij de1,5secondenrem. Alleen lokale koersfixture aangevuld; productie-intake en koerscode ongewijzigd. Zakelijke OnO blijft open tot D7 9dec13:43Curaçao.
- Keuze: bronfout zichtbaar houden heeft meer zekere waarde dan dubbele content. Eigenaren publiceerden al kerstcategorieën, budgetgids en carrouselplanning; niet herhaald. Betaalde campagnes blijven bij hun bevoegde uitvoerder. Les uit gedeelde index: een gedeeltelijke import of algemene melding bewijst geen volledige dekking; hier rechtstreeks bronbewijs naast de kanaalteller, overdrachtsproef zonder causale omzetclaim.
- Volgende bestaande ochtendronde3dec controleert echte bronstappen en D7tv-pin; plantenpin6dec, homepage7dec en katoen9dec behouden. Geen nieuwe vraag, taak, kosten, kanaal, mail of ritme. Nieuwe dienstenEUR0; volledige mobiele UX, kooptoerekening, pushmelding en bouw/modelkosten onbevestigd. Snapshot kadoly/groei/2026-12-02-middag.json.
### Kadoly groei, woensdag 2 december
1. **Uitkomst:** geen nieuwe bevestigde organische aankoop. De koopfeed over acht dagen bevat dezelfde twee betalingen: €75,60 Google Ads en €69,95 onbekende bron. In de zeven afgesloten lokale dagen 25 november tot en met 1 december blijft de werkelijke organische koop onbekend. Doel ongewijzigd: eerste vóór 6 december, 15 per week op 20 december. Facebook cumulatief 54 kliks, 22 echte events en 3 mandjes; Pinterest 3 winkelkliks; YouTube 11 winkelkliks. Gids 3070 ruwe redirects, 29 echte events en 2 mandjes. Daarvan staan 26 echte events onder generieke g-gids. Geen unieke dagbezoekers, vergelijkbare weektrend of adressen per kanaal bewezen.
2. **Live gegaan:** [sierkussengids](https://gids.kadoly.com/sierkussen) herstelt onterechte uitsluiting van katoen/katoenen door het woord kat. De echte radarmodule draait nu in de bestaande SSR-rooktest; ingeslikte renderfouten laten die test voortaan falen. Vier leverbare fixtures met correcte bron- en kooparmlinks slagen, dierenkussens en uitverkochte kandidaten vallen af. Geen nieuwe pagina of publicatieronde. De bestaande redactie plaatste vanochtend [kussenmaten voor je bank](https://gids.kadoly.com/redactie/welke-maat-sierkussen-past-op-je-bank); niet opnieuw gemaakt.
3. **Geleerd:** een geslaagde test met overgeslagen module bewijst geen werkende gids. Vóór herstel gaf de echte fixture 410, erna 200 met 4 van 4 producten. Cataloguszoekvraag katoen gaf 117 resultaten, met zowel leverbare als uitverkochte kussenhoezen; dit is geen vraagvolume of verkoopbewijs. Google: 5 naar 3 vertoningen in de definitieve weken 16–22 en 23–29 november, beide zonder klik. Indexinspectie 1 december: 6 van 100 geïnspecteerd, geen volledige telling van de 172 sitemap-URL’s.
4. **Grootste lek en verwachting:** vrijwel geen zoekklik en onvoldoende kooptoerekening. De gevonden selectiefout is binnen mandaat gerepareerd; nieuwe algemene gidsen zouden bestaande rondes verdubbelen. Vooraf vastgelegde voorlopige dag/weekraming: 0 extra bevestigde organische aankopen bij de huidige meetbasis, bovengrens onbekend. Werkelijke uitkomst blijft onbekend zonder toerekening. Technisch herstel is geen koopuitkomst. Bestaande ZICHT-lus volgt de URL observationeel; D7 op 9 december 05:43 Curaçao, eindtoets na 21 dagen. Catalogus en redactie veranderen mee, dus geen causale claim.
5. **Vandaag en morgen:** middag controleert de live productmix en echte bronstappen. Bestaande redactie, merchant-, video- en pinuitvoerders houden hun eigen werk. Nieuwste gids-pin [bijzettafel](https://www.pinterest.com/pin/271060471319894916/) heeft providerstatus gepubliceerd op 2 december 02:15 UTC; de uitgaande Pinterest-bestemming is niet onafhankelijk bevestigd. Bestaande D7-toetsen tv-pin 3 december, plantenpin 6 december en homepage 7 december blijven staan. Geen nieuwe taak, kosten of ritme.
6. **Controle en grenzen:** rooktest inclusief commentaarcheck en routercheck geslaagd; live na uitrol gecontroleerd: HTTP200, eigen canonical, index/follow, geldige JSON-LD, 6 hoofdkeuzes zowel vóór als na herstel; de 7 unieke productuitgangen bevatten ook een aanvullende link en nu de katoenen Rahayu-kussenhoes als eerste. Alle productlinks behouden g=sierkussen en koop/detailarm; sitemap, llms en robots bereikbaar. Volledige mobiele UX, kooptoerekening, afzonderlijke bouw/modelkosten en pushmelding blijven onbevestigd. Nieuwe diensten €0, geen budget, campagne, mail of winkelinstelling gewijzigd. Snapshot `kadoly/groei/2026-12-02.json`. Geen vraag nodig.
### Middagcontrole dinsdag 1 december 2026
- Ochtendbevinding opnieuw gemeten: dezelfde advertentie687325089760 staat nu PAUSED, met live statusReadAt17:50UTC. Dat bevestigt de bestaande Pinterest-uitvoerder; deze ronde veranderde geen betaalde instelling. De exacte hartarmband-SKU blijft301→404. Geen productherstel of volledige campagnestop gemeld; adsetACTIVE verandert het PAUSED-adbewijs niet.
- Tweede stuk af: stap5a toegevoegd aan de bestaande socialopdracht. Nieuwe organische productplaatsingen gaan pas door als de echte SKU-eindbestemming200geeft;404/fout/onbekend wordt overgeslagen. Het buitenste200van de controle-API is onvoldoende. Daarna gelden voorraad-, materiaal-, media- en mobiele controles nog steeds. Bron en tijd bij hetzelfde postrecord; geen nieuwe tool, pagina, cron of kanaal. Muntbedelroute301→200als positieve controle, hartarmband301→404als negatieve controle:2van2juiste beslissingen. Werking in lib/werking.js bijgewerkt.
- Voorspelling:1kapotte route door de bestaande controle laten afvangen, deze middag getoetst en1gevonden;1positieve route doorgelaten naar overige checks. Deze preventieve werkwijze levert op zichzelf geen nieuwe verspreiding: verwachte directe extra aankopen vandaag0. Vermeden toekomstige uitval en extra aankopen deze week blijven onbekend. Onderliggende koop-OnO blijft open tot de toets6dec; de kapotte winkelpagina is niet door deze wijziging gerepareerd.
- Keten tegen vanochtend: Facebook54kliks/22echt/3mandjes en YouTube11winkelkliks gelijk. Gids2550naar2621ruwe redirects,2naar14als echt getelde events,1naar2acties en2mandjes. Elf echte events zitten onder generieke g-gids, twee mandjes onder kerstbesteldagartikel. Geen onafhankelijke ontdubbeling van eigen controles en bronsignalen beschikbaar; geen unieke nieuwe mensen of omzetclaim. Koopfeed nog€75,60GoogleAds en€69,95onbekend. Geen bewezen organische aankoop. De lezerteller-/AI-gidsronde en nieuwe kerstboomredactie bestaan al, niet verdubbeld;longtailvoorstel en uitvoering blijven bij de eigen gids-chat; deze ronde neemt die besluiten niet over.
- Les: platformlevering en productbeschikbaarheid zijn aparte voorwaarden. De goedgekeurde advertentie maskeerde een404; preventie in organische publicatie is nu een expliciete overdrachtsproef, geen bewezen omzetles. Centrale lessenindex gaf geen vergelijkbare regel. Opties afgewogen: controle en preventie afmaken heeft meer zekere waarde dan dubbele content; betaalde instellingen blijven bij hun eigenaar.
- Volgende reguliere ronde2dec toetst gekozen SKU en bron vóór plaatsing. Bestaande6dec-landingtoets en D7pins/home blijven staan. Geen nieuwe vraag, taak, kosten of ritme. Nieuwe dienstenEUR0; bouw/modelkosten, volledige mobiele UX, kooptoerekening en pushmelding onbekend. Snapshot kadoly/groei/2026-12-01-middag.json. Rooktest inclusief commentaarcheck en routercheck geslaagd. Na rebase bleek de nieuwe MyWay-armproef de oudere flowtest niet deterministisch te maken; alleen de testfixture op controlearm a vastgezet, terwijl de aparte a/b-proeven blijven injecteren. Geen MyWay-productiecode veranderd.
### Kadoly groei, dinsdag 1 december
1. **Uitkomst:** geen bevestigde organische aankoop gisteren of in de zeven afgesloten lokale dagen 24 november tot en met 30 november. Werkelijk organische aankopen blijven onbekend door onvolledige brondekking. Twee betaalde orders: €75,60 Google Ads en €69,95 onbekende bron. Doel blijft 15 bevestigde organische aankopen per week op 20 december, eerste vóór 6 december. Facebook cumulatief 22 als echt gemeten tegen 21 gisteren, gids 2 tegen 1; geen extra mandje of koop bewezen. Dit zijn cumulatieven sinds 16 november, geen unieke dagcohorten. Adressen en terugkeer per organisch kanaal blijven onbekend.
2. **Af en zichtbaar:** de vandaag vrijgegeven landingcontrole leverde voor het eerst tien actuele Pinterest-creatives met hun exacte SKU-bestemming op. Eén actieve advertentie stuurt naar een rechtstreeks bevestigde 404: hartarmband `687325089760`, SKU `oc_4251973869322241`. De muntbedelketting geeft via de ID-route 200 en dezelfde checkout-SKU. De [bestaande social-overdracht](https://hjdk-api-henq.vercel.app/api/shop?op=socoverdracht&vorm=tekst) bevat nu bewijs, herstelcriterium en zes feitelijke tekstvoorstellen, waaronder goudkleurig staal in plaats van goud. Geen campagne, budget of creative veranderd. Materiaalzekerheid van 18k/vermeil blijft onbevestigd, niet als onwaar bewezen.
3. **Geleerd:** een actieve en goedgekeurde advertentie garandeert geen bereikbare productpagina. Eerst creative-ID en eindbestemming verbinden, dan pas een 200 of koopknop als ketenbewijs opvoeren. Mobiele user-agent in een serverfetch is geen echte mobiele UX-toets; ruwe tekst bevat ook verborgen voorraadtemplates. GSC-weken 15–21 en 22–28 november: 3 naar 5 vertoningen, zonder zoekklik. Beide gids-pins nog gepubliceerd: tv 8 vertoningen en 1 save op circa 111 uur; plant nog geen gemeten bereik op circa 39 uur. Geen winnaar bij ongelijke leeftijden en klein bereik.
4. **Grootste lek en verwachting:** zien en klikken leiden nog nauwelijks tot bewezen koop; nu is een concrete kapotte productbestemming gevonden. Vooraf verwacht één actuele belofte met echte bestemming vergelijken; twee ID-routes gecontroleerd en één 404 bewezen. Dag- en Weekbijdrage in extra organische aankopen blijven onbekend. Herstel van de winkelroute en eventueel het bestaande campagnebesluit liggen bij de bevoegde winkel/Pinterest-uitvoerder. Het stuk bewijs en de correcte materiaalteksten zijn af; werkelijk herstel is niet af. Geen historisch verlies uit het huidige 404-moment berekend.
5. **Vandaag en morgen:** middag 1 december dezelfde advertentie en SKU opnieuw controleren, herstel alleen op eindstatus en productbewijs bevestigen. Gidsenplan doet onder eigen dinsdagronde de Sinterklaas-lezerteller en drie AI-vragen; geen dubbele publicatie. Book Nook-pilot en margecontrole blijven bij bestaande eigenaren. Morgen de eerste echte bronstappen volgen. Bestaande D7-toetsen: tv-pin 3 december, plantenpin 6 december, homepage-ontsluiting 7 december. Geen nieuwe taak, kosten of ritme.
6. **Grenzen:** geen vraag nodig. Koopmeting, werkelijke mobiele zichtbaarheid, betaalde accountdekking buiten de teruggegeven Pinterest-set en pushmeldingen zijn niet volledig bevestigd. Extra diensten €0; bouw- en modelkosten onbekend. De gedeelde lessen uit MyLevel en MyWay zijn gebruikt voor bronvensters en het uitsluiten van tests; toepassing hier blijft een overdrachtsproef. Snapshot `kadoly/groei/2026-12-01.json`. Oorspronkelijke voorspellingen en doelen behouden. Rooktest inclusief commentaarcheck en routercheck geslaagd. Geen gewijzigde werking, alleen gecontroleerd bewijs en overdracht.
### Middagcontrole maandag 30 november 2026
- Ochtendlevering intact:10/10zoekgidsen één gewone link in de bestaande Gidsenlijst, eigen canonical en200. Geen nieuwe gidsen of dubbele pins gebouwd. Henkjans actuele vrijgave van de tien OnO’s gelezen; book-nookpilot en vervolgwerk1/2dec blijven bij bestaande eigenaren.
- Tweede stuk van vandaag: bestaande kanaalcontrole `ono-volg-kanalen` uitgevoerd voor het organische deel. Alle15geconfigureerde kanaalreads expliciet:4met cumulatieve events,11zonder events. Dat bewijst geen activiteit of nulbereik van die11platforms. Facebook53/21echt/3mandjes, Pinterest3kliks, YouTube11 ongewijzigd; gids1952ruwe redirects tegenover1757vanochtend, nog1echt/1actie. Geen koopgroei uit redirects. Zernio-pins gepubliceerd, tv8vertoningen/1save/geengemeldeklik; plant nog geen gemeten bereik en nog geen24uur oud.
- Concrete afwijking hersteld: beide gidspins stonden in social-log nog gepland. Zelfde records nu gepubliceerd met werkelijke publicatietijd, openbare pin-URL en platformtellers; oorspronkelijke planning behouden. Verwacht2/2registraties gelijk aan platformbewijs,10/10homepagelinks intact; extra aankopen Dag/Week onbekend. Bedoelde tv- en plantbestemming metUTM geven200, maar de echte outboundlink staat niet in get_post en blijft onbevestigd. Geen herpublicatie, testklik of aankoop gesimuleerd.
- Betaalde keten niet overgenomen: specialist meldt Google-order€75,60 en open netto bijdrage/Ads-verwerking;€69,95blijft onbekend. Pinterest-specialist meldt om16:01UTC10actieve campagnes en open stopbevestiging. Deze organische ronde verandert geen campagnes of budgetten en verklaart de accountcontrole niet af. Bron-, periode- en afkappingsdekking uit het nieuwe orgstand behouden; centrale lessenindex leeg, geen willekeurige lessen geleend.
- Les: planning is geen levering; koppel platformbewijs terug aan hetzelfde socialrecord. Volgende ochtend1dec05:43Curaçao: plant op24uur-leeftijd en echte vervolgacties; D7tv3dec14:45 en plant6dec14:45Curaçao, gids7dec05:43. Geen winnaar bij te weinig bereik. Kosten nieuwe dienstenEUR0; bouw/modelkosten, mobiele visuele toets, koopdekking en pushmelding onbekend. Snapshot kadoly/groei/2026-11-30-middag.json. Rooktest inclusief commentaarcheck en routercheck geslaagd; precies twee socialrecords gewijzigd, oorspronkelijke planning en overige60records behouden. Lokale dependencies na pull aangevuld uit bestaande package.json; geen dependencybestanden gewijzigd. Geen gewijzigde werking, alleen bewijsregistratie.

- 30 nov, OnO 1–10 uitgevoerd voor zover bron en ritme toelaten. Zernio bevestigde Facebook, Instagram, Pinterest, TikTok en YouTube organisch verbonden, geen Meta Ads-accountinzage via de gebruikte connector. In Clickmind UTC 24–29 nov: Facebook 14 uitgaande linkevents, YouTube 11; cumulatieve ketens zijn ander venster. Ads: Google €75,60 herleid, €69,95 onbekend. Proef 25/25 gelijke voorraad en prijs inclusief verzending, bij de basisprijzen verklaart €6,45 verzending het verschil. Geen geverifieerde CPA, Google-export gevraagd over 90 dagen 0 uploadbaar bij zes feedorders. Pinterest-spoor: 26-nov tv-pin 8 vertoningen/1 save/0 kliks, 29-nov plantpin 0 kliks; Flipboard-D14 blijft bij de bestaande specialistische ronde. Eerste nieuwe Short-proefklaar: Soeji waterhyacintmand oc_4173958161022977, A 'Was uit het zicht? Meet eerst de plek voor je mand.' B 'Bekijk de waterhyacintmand van Soeji.' Zelfde SKU, beeld, lengte en CTA 'Bekijk de maten'; onderscheid op broncodes per variant zodra bestaand slot vrij en publicatie toegestaan. Geen effect zolang weergave/kliks ontbreken. Gids kiest bestaand Sinterklaasartikel als dinsdagkandidaat; vandaag alleen ETA-veiligheid. Verlanglijst 288 open-events, 2 aangemaakte lijsten, 1 deelactie, 0 familie-openingen in afgelezen venster; geen causaliteitsclaim uit die ene deelactie. Toets bestaande rondes 24/72u/D7; 6 dec onderbouwde herkomst of expliciet onbekend. Geen campagnes gestart, geen budget veranderd of bericht verstuurd.
### Kadoly groei, maandag 30 november
1. **Uitkomst:** gisteren geen bewezen organische aankoop; één betaalde bestelling van €75,60 is door de bestaande winkelspecialist aan Google Ads gekoppeld. Zeven afgesloten dagen 23nov04:00 tot30nov04:00UTC: twee betaalde bestellingen, waarvan één bron onbekend. Werkelijk organische aankopen en gekwalificeerd organisch bezoek blijven onbekend. Doel15bevestigde organische aankopen per7dagen op20dec, eerste op6dec blijft. Sinds16nov Facebook53kliks/21echte/2acties/3mandjes; Pinterest3Clickmindkliks; YouTube11; gids1757ruwe redirects/1echt/1actie. Dit zijn cumulatieven, geen weekcohorten. Adressen en terugkeer per kanaal niet bevestigd.
2. **Opgeleverd:** de [bestaande Gidsenlijst](https://gids.kadoly.com/#gidsen) ontsluit nu de tien reeds live zoekgidsen, waaronder sieraden, dienblad, hanglamp, herenhorloge, tulpenvaas en wasmand. Nulmeting0van10homepagelinks; oplevergrens10van10. Alle tien stonden al in sitemap/llms. Eerste acht links en bestaande uitklapvorm behouden. Echte SSR-regressie test gewone links, beschrijvende titels, volgorde, totaal en dubbels binnen bestaande rooktest. ZICHT-voor/naproef in het bestaande register; geen extra cron, scan of contentproductie. De [plantenpin](https://www.pinterest.com/pin/271060471319843401/) is29nov18:45UTC gepubliceerd; de [tv-pin](https://www.pinterest.com/pin/271060471319766759/) heeft8vertoningen en1save, geen gemeten klik. Plant heeft nog geen gemeten bereik. Verschillende publicatieleeftijden, geen winnaar.
3. **Geleerd:** Google-gidskliks blijven uit. Vergelijkbare GSC-weken14tot20 en21tot27novPacific: vertoningen2naar6, kliks ongewijzigd; dit zijn weektotalen. Indexinspectie29nov:6van100bekekenURLs; actuele sitemap96URLs, geen actuele100pagina-claim. Centralelessenindex gaf geen regels terug; eigen technische bewijzen en Google Search Central apart gebruikt. Ruwe gidsredirects zijn geen mensen. Sitemap en llms voorkomen niet dat een module uit de gewone navigatie ontbreekt. Dat is nu regressiegetest, geen bewezen omzetles.
4. **Grootste lek en verwachting:** bereik naar echte koop blijft zwak. Drie opties afgewogen: nieuwe content zou bestaande gidsronde verdubbelen; accountgebonden checkout/Ads-export heeft al een eigenaar; bestaande gidsen via de homepage ontsluiten is klein, aantoonbaar en binnen mandaat. Verwacht technisch10van10links; extra aankopen Dag/Week onbekend bij ontbrekende bron- en koopdekking. Levercontrole vandaag, businessnameting7dec05:43Curaçao: indexering, definitieve GSC-paginadagen, echte bronbezoeken en productkliks. Bij kapotte links herstellen; bij geen effect eerst bron/blootstelling toetsen, geen blind verdrievoudigen. Kassalek-periodeherstel van gisteren werkt nog:26feedorders,2binnen7dagen,24erbuiten, niet afgekapt. Herhaalbare events zijn geen betaalconversie.
5. **Weekbalans en planning:** week1streefde150echte bezoekers en30adressen; actuele vergelijkbare weekdekking ontbreekt, niet gehaald of nul verzinnen. Cumulatieve FB21echt/3mandjes bewijst die weekdoelen niet. Ruwe UTC-weekkliks23tot29nov: Facebook20tegen36in16tot22nov, YouTube11; Pinterest gaat direct metUTM en mist daardoor deels in org:d. Meer aandacht naar ontdekking/indexering en gecontroleerde distributie; minder naar nieuwe algemene gidsen en bulk zonder bewezen bereik. Geen winnende motor om te verdrievoudigen. Vandaagmiddag in dezelfde ronde links en pinbestemming nalopen en bestaande gids/socialplanning opvolgen; morgen definitieve zoekdagen en koopbron opnieuw toetsen. Gratis Google-feed202titels en Ads-conversie-export liggen al bij bestaande uitvoerders, niet dubbel uitgevoerd.
6. **Drie weekvragen en grenzen:** meten we geld of bots? Daarom redirects los van echte aankopen. Ongeteste aanname: meer publicaties leiden vanzelf tot Google-opname; daarom deze ontsluitingsproef en geen nieuwe pagina. Afhankelijkheid: slechts6geïndexeerd en onvolledige kanaalattributie maken platformbereik kwetsbaar; daarom gewone eigen links en bestaande specialistische koopcontrole. Google adviseert gewone interne links, garandeert geen indexering: [bron](https://developers.google.com/search/docs/crawling-indexing/links-crawlable). Geen vraag nodig. Geen nieuwe betaalde dienst of uitgave; bouwkosten/modelkosten en pushmelding niet onafhankelijk bevestigd. Momentopname: kadoly/groei/2026-11-30.json. Oorspronkelijke ramingen en doelen behouden.
### Middagcontrole zondag 29 november 2026

- Nieuwste besluit gelezen en behouden:15bevestigde organische aankopen/7dagen uiterlijk20dec, eerste nieuwe organische aankoop uiterlijk6dec; daarnaast10via social/betaald samen uiterlijk31dec, apart en ontdubbeld. Dagplan onder actuele doelversie aangesloten vóór de ingreep. Bestaande uitvoerders en horizonten behouden; geen nieuwe taak, cron, toestemming of geld.
- Ochtendwijziging geeft15/15gelezen daglabels in orgstand met UTC/open-dag onderscheid. Facebook53kliks/21echt/3mandjes en Pinterest3kliks gelijk; YouTube8naar11winkelkliks. Gids1493naar1578doorsturen, nog1echt/1actie. Geen mensen- of koopgroei uit technische doorsturen afgeleid. Koopfeed nu twee betalingen: EUR69,95van25nov onbekende bron en [nieuwe orderstatus](https://hjdk-api-henq.vercel.app/api/shop?op=koperprofiel&dagen=8) EUR75,60van29nov16:52:43UTC via Google Ads, bevestigd door gclid in Clickmind. Die telt niet als organisch. Geen organische koop bewezen; werkelijke brondekking blijft onvolledig. Paid-specialist heeft de nieuwe order al gemeld, geen dubbel kasboek.
- Tweede stuk af: bestelbron en betaaluitval gecontroleerd. op=kassalek&dagen=7 presenteerde26bestellingen uit de hele feed, waaronder verlopen orders van10nov, naast gedragsdagtellers van7dagen. Dit was een bewezen meetfout. Filter nu op aanmaaktijd binnen hetzelfde UTC-dagtellervenster, inclusief open vandaag; vóór de200-orderlimiet en herkomstlookup. Periode, datumgaten, buitenperiode en afkapping expliciet. Verwachting bij dezelfde feed:2orders binnen23nov00:00UTC tot nu, geen oude PayPal-vervalorders als huidige uitval. Dit is een meetcorrectie, geen conversieverbetering of checkoutreparatie.
- Zeven tests slagen, inclusief de echte kassalek-handler met lokale feed/Clickmindstubs; tests voor datumboundaries, tijdzones, betaaldatum, onbekende tijd en afkapping. Opgenomen in rooktest. Rooktest inclusief commentaarcheck en routercheck geslaagd. Gedragsstappen zijn herhaalbare gebeurtenissen, geen unieke checkoutcohort;239betaalknop-events naast24afrekenpagina-events bij TikTok is geen betaalconversie. De nieuwe iDEAL-order bewijst dat één echte betaling slaagt, niet dat alle uitval opgelost is.
- Afweging: extra content/plaatsing verdubbelt bestaande gidsenplan/socialrondes; campagne of betaalmethode wijzigen valt buiten dit organische mandaat. Eerst het concrete vergelijkingslek afgemaakt. Les vóór volgende betaalanalyse: gelijke bestelperiode en brondefinitie toetsen vóór een conversieratio of uitvalconclusie; betaalde aankoop niet als organische winst boeken. Bron69,95 blijft onbekend; geen historische herlabeling.
- Morgen: op dezelfde nieuwe periode eerste echte uitval en herkomst opvolgen, plus vergelijkbare weekbalans. Gids-/socialrondes doen bestaande planning; plantpin na18:45UTC controleren via bestaande distributieronde. Deze middag is vóór publicatietijd, geen liveclaim. Pushmeldingen, tokens en aparte bouwkosten onbekend. Snapshot `kadoly/groei/2026-11-29-middag.json`. Geen nieuwe vraag aan Henkjan.
### Kadoly groei, zondag 29 november

1. **Uitkomst:** geen organische aankoop bewezen. De betaling van EUR69,95 op 25 november blijft onbekende herkomst. De 8-dagenfeed omvat het gesloten venster 22 november 04:00 tot 29 november 04:00 UTC, maar sluitende organische bronkoppeling ontbreekt. Op hnkjn.me zijn outcome en gekwalificeerd organisch bezoek daarom als onbekende dagmeting aangesloten bij de bestaande doelversie, niet als bewezen nul. Doel blijft 15 bevestigde organische aankopen per 7 dagen op 20 december. De oorspronkelijke verwachting van 28 november blijft ongewijzigd onbekend.
2. **Motorbalans:** Facebook cumulatief 53 kliks, 21 als echt gemeten bezoeken en 3 mandjes; Pinterest Clickmind 3 kliks; YouTube 8 winkelkliks, gelijk aan gistermiddag. Gids 1493 doorsturen tegen 1340, nog 1 echt en 1 actie. Over afgesloten UTC-dagen 22–28 november: 1406 ruwe gidsdoorsturen en 79 browserpagina-events, geen unieke externe mensen. Facebook 27 uitgaande kliks, YouTube 8 winkelkliks plus 2 gidskliks, 5 profielkliks en 5 hoekkliks. Niet optellen als mensen. Het voorafgaande venster 15–21 november bevat een dag vóór de huidige meetstart; ontbrekende hashes en wijzigende gidsinstrumentatie maken een zuivere organische weekgroeiclaim onmogelijk. Adressen en betalingen uit betaalde campagnes niet als organische uitkomst ingelezen.
3. **Geleerd en gecontroleerd:** de reparatie voor 14 zoekgidsen staat in de geleverde browsercode. Nog geen bron-gelabeld event van de tien nieuwe gidsen gevonden in de opgeslagen daghashes; één bronloos v-event is geen bewezen nieuwe bezoeker. Lokale route-/browsertest blijft het technische bewijs, geen effectclaim. [Tv-pin](https://www.pinterest.com/pin/271060471319766759/) heeft nu 5 vertoningen en 1 save, geen gemelde klik. Plantpin blijft vandaag 18:45 UTC gepland. Bestaande Pinterest-/socialronde voert de plaatsing uit. Extern tegenbewijs: Pinterest definieert outbound als een actie naar een bestemming buiten Pinterest, niet als door Kadoly geverifieerde aankomst: https://developers.pinterest.com/docs/analytics-and-reports/metrics-glossary/ (29 november gelezen). Betaald en organisch blijven gescheiden.
4. **Grootste lek en werk af:** de beschikbare tellingen onderbouwen nog geen gekwalificeerde organische koopketen. Bij de motorbalans bleek dat op=orgstand een lege dag en een mislukte KV-read hetzelfde liet lijken. Nu dagdekking per opgevraagde UTC-dag: gelezen, leeg en afgesloten, of onbekend. Bestaande dagen/kanalen/posts blijven intact, geen extra KV-read, opslag of bezoekerssignaal. Drie regressies met de echte orgStand-functie testen lege dagen, fout/ongeldige data, nul-events en de open huidige dag; voortaan in de rooktest. Rooktest inclusief commentaarcheck en routercheck geslaagd. Verwachting: betrouwbare dekking van de tellerlezing, geen automatische bevestiging van echte bezoekers of omzet.
5. **Vandaag en morgen:** bestaande gidsenplanronde doet lootjes-ingangen en morgen hanglampmaat; bestaande socialronde doet de twee geplande Pinterestplaatsen. Niet opnieuw gebouwd of geplaatst. Groei volgt vanmiddag eerste geldige dagdekking en echte zoekgids-events, morgen de weekbalans met dezelfde meetlat. Les bij de volgende distributiekeuze: kanaalklik, browser-event en bevestigde aankoop zijn aparte stappen; verhoog productie pas op aantoonbaar gekwalificeerd bezoek. Geen nieuwe taak of ritme, mail, geld, kanaal, campagne-ingreep of doelwijziging.
6. **Beperkingen:** echte bronkoppeling tot betaling, unieke externe bezoekers, opt-ins per organisch kanaal en een onderbouwde voorspelling voor 20 december blijven onbekend. Indexmeting van de gidsronde 28 november 6/87 is een inspectiesubset, live sitemap93 apart. Google over20–26nov 7 vertoningen tegen1 op13–19nov, zonder zoekklik; Perplexity8vragen/geen gidsbron. Geen extra betaalde meting gestart. Geen nieuwe vraag nodig. Pushmeldingen, tokens en afzonderlijke bouwkosten niet uit te lezen. Bewijs en afweging: `kadoly/groei/2026-11-29.json`.
## Logboek (nieuwste bovenaan)
- Archief: Middagcontrole zaterdag 28 november 2026; eerdere dagupdate bewaard in gitgeschiedenis.
- Archief: Kadoly groei, zaterdag 28 november; eerdere dagupdate bewaard in gitgeschiedenis.
- Archief: Middagcontrole vrijdag 27 november 2026; eerdere dagupdate bewaard in gitgeschiedenis.
- Archief: Middagcontrole donderdag 26 november 2026; eerdere dagupdate bewaard in gitgeschiedenis.
- Archief: Kadoly groei, donderdag 26 november; eerdere dagupdate bewaard in gitgeschiedenis.
- Archief: Middagcontrole woensdag 25 november 2026; eerdere dagupdate bewaard in gitgeschiedenis.
- Archief: Kadoly groei, woensdag 25 november; eerdere dagupdate bewaard in gitgeschiedenis.
- Archief: Organisch vervolg dinsdag 24 november 2026; eerdere dagupdate bewaard in gitgeschiedenis.
- 1dec middag: hartarmband-ad PAUSED onafhankelijk teruggelezen, product nog404. Bestaande socialopdracht uitgebreid met SKU-eindstatus- en materiaalcontrole, geen trackingklik of betaalde ingreep. Negatieve en positieve bestaande leescontrole2/2juist. Nieuwe organische koop onbekend; oorspronkelijke toets6dec behouden.
- Archief: Kadoly groei, dinsdag 24 november. Eerdere uitvoering blijft in githistorie.
- 1 december ochtend: bestaande landing-OnO gecontroleerd met tien actuele Pinterest-creatives en tien productfeiten. Actieve hartarmband-advertentie eindigt op 404; muntbedel-ID geeft 200. Bewijs en zes materiaaltekstconcepten in bestaande social-overdracht, geen betaalde ingreep. Dag/Week extra koop onbekend; bestaande middagronde volgt herstel.
- Archief: Middagcontrole dinsdag 24 november 2026. Eerdere uitvoering blijft in githistorie.
- 30nov middag:10/10ochtendlinks intact;15organische kanaalreads en beide gepubliceerde gids-pins gecontroleerd. Twee verouderde planstatussen in hetzelfde social-log met bewijs bijgewerkt; bedoelde bestemmingen200, daadwerkelijke pin-outbound en koop blijven onbevestigd. Betaalde specialistische rondes en OnO’s niet verdubbeld.
- Archief: Livegang merkconcepten, maandag 23 november 2026. Eerdere uitvoering blijft in githistorie.
- 30nov ochtend: weekbalans en actuele koopbron gelezen; tien bestaande zoekgidsen in de homepage Gidsenlijst ontsloten met SSR-regressie in rooktest. ZICHT-proef en Dag/Weekverwachting onbekend vastgelegd bij hetzelfde dagplan; D7op7dec. Geen nieuwe pagina, dubbele pin of uitgaven.
- Archief: Middagcontrole maandag 23 november 2026. Eerdere uitvoering blijft in githistorie.

- Archief: Kadoly groei, maandag 23 november. Eerdere uitvoering blijft in githistorie.

- 29novmiddag: bestelbron GoogleAds-order75,60 bevestigd, niet organisch; kassalek7dagen mengde26historische orders met dagtellers. Periodefilter vóór limiet/lookup met7regressies hersteld. Geen betaalroute/geld/campagne gewijzigd; onbekende koopbron69,95 blijft onbekend.

- 29 november ochtend: gesloten motorbalans en onbekende outcome/organische dagmeting op hnkjn.me aangesloten. orgstand maakt lege dag en leesfout onderscheidbaar met dagdekking/UTC; drie echte-functieregressies in rooktest. Geen nieuwe productie of koopgroeiclaim; oorspronkelijke verwachting behouden.

- 28 november middag: 14 zoekgidsen live gecontroleerd; verloren lees/klik-events voor tien nieuwe slugs en bronloos v hersteld. Regresstest echte route/browser in rooktest. Plantpin verplaatst door andere ronde naar29nov, niet dubbel geplaatst; geen bewezen organische koop.

- 28 november 2026 ochtend: aanvullende organische herkomst bij gidsuit vastgelegd zonder gids-/partnercampagne te overschrijven; zes regressies in rooktest. FB20 echt/3 mandjes, YouTube4 kliks; geen bewezen organische aankoop. Bestaande socialplanning en indexregie niet verdubbeld.

- 27 november 2026, middag: tv-gidspin gepubliceerd bevestigd, plantenplanning 28 november behouden; ontbrekende paspoorten met tekst/beeld/koopdoel toegevoegd, overschrijven door Zernio-klikdoel gerepareerd met zes regressies in rooktest. FB +1 echt, geen extra mandje of bewezen organische koop. Campagneherkomst tot koop en indexbesluit blijven open.
- 2026-11-26 middag: ochtendbronfix live; robots-gids-sitemap nu aanwezig en product heeft specifieke dressoirgids, tv-rekenhulplink nog afwezig. Zernio-connector beschikbaar: beide gidspins Scheduled en platformvalidatie geldig, 1000x1500-beelden visueel gecontroleerd, niet opnieuw gepubliceerd. Facebook hersteld en TikTok/YouTube healthy bevestigd. Gemengde Pinterest-accountcijfers afgebakend, campagnebehoud tot koop nog onbewezen. Snapshot, conceptstatus en bestaande socialinstructie op actuele feiten gezet; geen nieuwe werking of dubbele ronde.
- 2026-11-26 na Henkjans GO: doel 15 bevestigde organische aankopen/7 dagen uiterlijk 20 december actief op dashboard; de twee eerder getoonde gids-pins vrijgegeven. Akkoord doorgezet naar socialopdracht en conceptbestand. Geen nieuwe publicatie bevestigd: Zernio-postoverzicht blijft laden, connector ontbreekt, TinyFish heeft geen bevestigde Zernio-sessie. Bestaande drie productpins niet gewijzigd of verdubbeld. Voor de gidspinuitvoering blijven export, bron/voorraadcontrole, campagnebehoud en quota vereist; geen nieuwe toestemming voor dezelfde stukken vragen.
- 2026-11-26 ochtend: echte bezoeken/mandjes gelijk, gidsdoorsturen 796 zonder bewezen groei. Winkel heeft nu algemene gidslinks op dp_1022; tv-rekenhulp en gids-sitemap ontbreken nog. Pinterestbron in gedeelde browser/serverfunctie hersteld zonder historie of publicatie; spoof-/UTM-regressies toegevoegd. Bestaande weektestfixture aangevuld met vereiste impressies, runtime niet versoepeld. Socialronde al uitgevoerd, Facebook nog verlopen volgens social; AI-panel402, geen geld bijgevuld. Koopbron/organische omzet en push blijven onbewezen.
- 2026-11-25 middag: ochtendinspectie werkt, winkel-gidslinks/sitemap ontbreken nog. Facebook/Pinterest gelijk; gids +36 doorsturen zonder echt bezoek erbij; koopbron blijft onbewezen. Twee reviewbare gids-pinconcepten met echte foto’s en bronnen klaargezet, productie-uitgesloten en geen posts geplaatst. Nieuwe pinvorm wacht op ja; bestaand dagplafond behouden, Pinterestbron-/campagnemeting als uitvoeringsvoorwaarde. Redactie- en gidsrondes niet verdubbeld.
- 2026-11-25 ochtend: verse verkeers-/koop-/indexstand vastgelegd in kadoly/groei/2026-11-25.json; Facebook +5 echt/+1 mandje sinds vorige ochtend, gidsdoorsturen zonder echte groei. Nieuwe koop EUR69,95 bron onbekend, bestaande shopattributiereparatie niet gedupliceerd. Beschermde paginacontrole uitgebreid met HTML-gidslinks/rel en robots-sitemapbewijs, lokale tests en bestaande SSR-regressie bijgewerkt voor nieuwe binnenkortmodule. Socialronde al uitgevoerd; Facebookkoppeling verlopen volgens die ronde. Geen geld, mail, nieuwe publieke vorm of dubbele publicatie.
- 2026-11-24 organisch vervolg: tv-rekenhulp toegevoegd aan product-gidsexport en bezoek/maatkeuzetelling hersteld; shopopdracht met concreet HTML-bewijs aangescherpt. Feedclaims over bezorging/retour gecorrigeerd. Bestaande pagina's eerst laten ontdekken, geen duplicaten of domeinverhuizing. 7 GSC-vertoningen zijn per 28 dagen. Winkeluitvoering en echte Googlebottoegang nog onbevestigd.
- 2026-11-24 middag (groei-account): ochtendfix live gecontroleerd; Facebook +5 registraties en +1 echt bezoek, gids +17 doorsturen zonder extra echt bezoek. Bestaande redactie-, gids-, rekenhulp- en feedrondes gecontroleerd en niet verdubbeld. Geen organische koop bewezen, geen geld, mail, nieuw kanaal, bord, tool of extra publicatie. Pushmeldingen niet bevestigd.
- 2026-11-24 ochtend (groei-account): verkeer, checkout en koopattributie gemeten; verouderde standaardkoopcontrole gevonden. Catalogus naar 3.469 actuele producten ververst, koopcheck op actuele producten en checkoutpad gezet, botheaders herhaald en bestaande social-, gids- en redactierondes niet verdubbeld. Geen geld, mail, nieuw kanaal of advertentie. Story-inzichten en pushmeldingen niet bevestigd.
- 2026-11-23 na expliciet UX-akkoord: drie merkontwerpen geëxporteerd en als zes stories plus drie pins live gezet via de juiste Kadoly-accounts. Publicatiestatus en pinlinks gecontroleerd; bestaande ronde niet verdubbeld. Bewijs in kadoly/groei/2026-11-23-merken-live.json. Storylinkbeperking vastgelegd; geen mail, geld, nieuw kanaal of bord.
- 2026-11-23 middag (groei-account): ochtendresultaat en router gecontroleerd, actuele tellerstanden met ochtendsnapshot vergeleken, betaaltests uitgesloten van koopconclusies, bots opnieuw bereikbaar met runtimevoorbehoud. Drie merkdeelconcepten ter beoordeling voorbereid en uitgesloten van productie; foto-URLs gecontroleerd, geen mail/post. Nieuwe middagsnapshot, bestaande redactieronde als opvolgpunt.
- 2026-11-23 (groei-account): repo met pushrecht en CLAUDE.md gelezen, ochtend- en middagtaak actief; botheaders en koopmeting onderzocht, cumulatieve kanaalcijfers afgebakend, nulmeting bewaard en bestaande gids/socialronde bijgestuurd. Shop krijgt attributie- en retoursignaal. Lootjesconcept lokaal ter beoordeling en uitgesloten van Vercel. Pushmeldingen niet bevestigd. Beheerder CloudFront/WAF gevraagd; volgende controle middagronde.
- 2026-11-23: plan geschreven in de hoofdchat en live gezet op /api/shop?op=groeioverdracht. Startstand in sectie 1. Henkjan maakt een eigen account vrij voor de uitvoering, met elke dag een grote update.
