// Kant-en-klare opdracht voor Babita's Claude Code in de yoo.rs-shop (Henkjan 20 okt 2026: "zorg dat het voor haar kant en klare prompt is voor claude code").
// Live opgebouwd: de cijfers van de laatste 24 uur staan erin, zodat ze ziet wat er nu misgaat. Geen sleutels, geen persoonsgegevens.
export function shopPrompt({ tot = {}, lekLink = '', datum = '' } = {}) {
  const n = v => Number(v) || 0;
  return `Je werkt in de code van de Yoors Shop (yoo.rs, PHP). Voer de taken hieronder in deze volgorde uit. Lees per taak eerst de bestaande code, verander zo weinig mogelijk, test, en meld per taak in één zin wat je deed en hoe je het getest hebt.

Stand ${datum} (laatste 24 uur, gemeten door de campagne-lus): ${n(tot.paKliks)} betaalde kliks, ${n(tot.aangekomen)} aangekomen, ${n(tot.echt)} echte mensen op de productpagina, ${n(tot.tik)} tikken, ${n(tot.cart)} winkelwagens, ${n(tot.afreken)} op de afrekenpagina, ${n(tot.betaal)} betaling gestart, ${n(tot.koop)} betaald. PropellerAds krijgt de tikken en winkelwagens wel binnen; alles na de winkelwagen ontbreekt. Daarom kunnen de campagnes niet leren wat verkoopt.

Volgorde = prioriteit: de bovenste taak levert het meeste op.

TAAK OT — OP TIJD VOOR KERST PER PRODUCT, MET DATUM (3 dec 2026, Kadoly-OnO 0w09qy)
Waarom: de kassa heeft de bekende verbeteringen al (Apple Pay, Google Pay, iDEAL bovenaan, e-mail eerst, leverdatum bij de betaalknop); verder winst zit in levertijdzekerheid. Een koper wil weten of het cadeau voor kerst in huis is, per product.
1. Elk product waarvan de verwachte bezorgdatum (dezelfde berekening als de leverdatum bij de betaalknop, postcode-onafhankelijk minimum) uiterlijk woensdag 23 december is, krijgt "Op tijd voor kerst: <dag datum>" op de productpagina bij de prijs, in de winkelwagen en direct naast de betaalknop. Een kleine regel, geen label, geen kleur-alarm.
2. Tot en met de laatste besteldag van dat product (besteldatum + levertijd haalt 23 december nog) blijft de regel staan. Daarna, voor een product dat niet meer op tijd komt, eerlijk: "Na kerst in huis: <dag datum>". Geen aftelklok, geen "nog maar x over", geen nepdeadline.
3. Bestelling met meerdere producten: de laatste aankomstdatum telt; komt er één na kerst, noem dat product bij naam in de wagen.
4. Zet een kenmerk op de regel (data-cm="optijd" bij op tijd, data-cm="natijd" bij na kerst) zodat Clickmind meet wat de regel doet; maak niets lerends nieuws.
Test: een product met levertijd 3 dagen toont vandaag "Op tijd voor kerst"; zet de klok in een test op 22 december 20:00 voor een product met 5 dagen: "Na kerst in huis"; wagen met beide noemt het late product.
Meld klaar met POST op=taken (id OT) en zet de status op gedaan.

TAAK SV — SINTERKLAAS-STROOK WEG (2 dec 2026, Henkjan verwijderde de Sinterklaas-push, OnO ansxaz, met Verwijder)
Waarom: Henkjan wil deze push niet meer. Alles wat eraan hangt stopt; de kerstpush (OnO zz0maw) blijft zoals gepland.
1. Haal vandaag de strook "Op tijd voor pakjesavond" (uit TAAK FD) van de voorpagina van kadoly.com, inclusief de link "Laatste besteldag Sinterklaas" en de links met utm_campaign=feestdagen-sinterklaas. Zet niets anders op die plek.
2. Laat de rest van TAAK FD staan: vanaf zaterdag 5 december 00:00 Amsterdam verschijnt de kerststrook "Op tijd voor kerst" zoals al gebouwd, en na 23 december 12:00 verdwijnt hij. De hartarmband-301 blijft.
Test: (a) voorpagina vandaag op 390 px: geen strook en geen Sinterklaas-link; (b) zet de klok in een test op 5 december 00:01 Amsterdam: kerststrook staat er. Meld klaar met POST op=taken (id SV) en zeg wat je weghaalde.

TAAK ZK — ZOEKEN ZONDER RESULTAAT OPLOSSEN (4 dec 2026, Kadoly-OnO ivzsia)
Waarom: wie zelf zoekt koopt snel, en een lege resultatenpagina verliest die bezoeker. Op 2 dec gaven de zoekopdrachten noodpakket, kookboekrek en adventskalender 0 producten. Doel van Kadoly: 15 bevestigde organische aankopen per 7 dagen op 20 december.
1. Zoektermen bewaren en geven. Bewaar bij elke zoekactie op /shop/search?q= alleen: de zoekterm (kleine letters, getrimd), de datum en het aantal gevonden producten; geen IP, geen sessie, geen persoonsgegevens. Geef ze op GET /shop/api/search-terms?days=30 (header X-Lus-Key = SHOP_FEED_KEY; maximaal 90 dagen) als {"items":[{"term":"kookboekrek","count":4,"results":0}]} met de 100 meest gebruikte termen en het aantal zoekacties per term in die dagen (count) en het aantal producten dat de laatste zoekactie gaf (results). Bestaat dit al, controleer dan dat days=30 werkt en results erin zit. Het dashboard leest dit adres elke week (op=zoektermen) en elke dag na de catalogusronde.
2. Synoniemen en vaste links. Haal elke nacht GET https://gids.kadoly.com/api/shop?op=zoeksyn (header X-Lus-Key): per regel term, ook (spellingvarianten die dezelfde zoekvraag zijn), zoek (extra woorden die je mag meezoeken als de term zelf niets geeft), categorie (slug onder /categorie/, alleen als die pagina bestaat) en link. Geeft een zoekterm of een variant nul producten, zoek dan met de extra woorden; heeft de regel een categorie of link, toon bovenaan "Misschien zoek je:" met die categorie of link. Bewaar de lijst in de winkel; is het ophalen mislukt, houd de vorige lijst. Verzin zelf geen synoniemen en geen categorie die niet bestaat.
3. Lege resultatenpagina. Heeft een zoekactie ook na stap 2 geen producten, toon dan niet "niets gevonden" maar: de kop uit leeg.titel ("Geen resultaat voor <term>"), de zin uit leeg.uitleg, de 8 producten die op voorraad zijn met de meeste echte bezoeken en winkelwagens van de laatste 30 dagen (bij ontbreken van cijfers de beste verkoop) en de 6 grootste categorieen als knoppen. Zoek eerst breder zoals de chat al doet (woordstam, enkelvoud en meervoud, spelling zonder streepje of spatie). Eén zoekveld bovenaan blijft staan zodat de bezoeker direct opnieuw kan zoeken. Zet data-cm="nulzoek" op het blok en data-cm="nulzoek-klik" op elke tegel en knop, zodat Clickmind meet hoeveel lege zoekopdrachten alsnog een productklik worden. Geen pop-up, geen korting als lokmiddel.
4. Controle op telefoon (390 px): zoek noodpakket, kookboekrek en adventskalender; elke pagina toont de lege-resultatenpagina of de extra zoekresultaten, nooit een lege pagina, en een tegel opent een echt product. Zoek ook een term die wel resultaat geeft (kaarsen) en zie dat niets verandert.
Meld klaar met POST op=taken (id ZK) en zeg welke van de vier punten live staan; staat /shop/api/search-terms er al, zeg dat ook. Het dashboard meet daarna per week hoeveel zoekopdrachten zonder resultaat er waren en hoeveel daarvan een klik kregen.

TAAK IM — ELKE NACHT ALLE LEVERANCIERS IMPORTEREN (1 dec 2026, Henkjan: "Zet ze id winkel" en "Maak ONO voor dagelijkse import")
Waarom: deze leveranciers zijn gekoppeld en goedgekeurd, maar hun producten staan niet in de winkel, terwijl het de producten met de meeste marge zijn: AW Dropship 99 producten (gemiddeld ongeveer € 31 marge), Shopify-inkoop Lèmme en Little Loua 177 (ongeveer € 27), Bijouxmode 37 (minstens € 15), Droppery 451 goedgekeurd (ongeveer € 57) waarvan pas een deel in de winkel staat. De winkel verkoopt nu vooral producten met € 1,30 marge.
1. Eén nachtelijke import om 05:45 UTC die vier feeds na elkaar leest, elk met header X-Lus-Key = SHOP_FEED_KEY en het veld volgende tot het null is:
   a. Droppery: GET https://gids.kadoly.com/api/dp?op=feed&start=0&size=250 (uitwerking TAAK D);
   b. AW Dropship: GET https://gids.kadoly.com/api/dp?op=awfeed&start=0&size=250 (uitwerking TAAK A, hoek Rust & ritueel);
   c. Shopify-inkoop: GET https://gids.kadoly.com/api/dp?op=shfeed&start=0&size=250 (uitwerking TAAK S);
   d. Bijouxmode: GET https://gids.kadoly.com/api/dp?op=bjxfeed&start=0&size=250 (uitwerking TAAK B).
2. Alleen een product met keur.ok = true (of zonder keur-veld in de bjx-feed) komt online. Staat een product niet meer in zijn feed of is de voorraad 0: offline zetten, niet verwijderen. Bestaat het al: prijs, voorraad, levertijd en beelden bijwerken, de eigen tekst niet overschrijven.
3. Geef elk product een id met het voorvoegsel van zijn bron, zodat de datapagina (/api/lus-feed) per bron te tellen is: dp_ (Droppery), aw_ (AW), sh_ (Shopify-inkoop), bjx_ (Bijouxmode); oc_ blijft Orderchamp. Zet in de datapagina per product ook created_at (datum waarop het product voor het eerst online kwam).
4. Na elke import: POST https://gids.kadoly.com/api/shop?op=taken met id IM en in de tekst per bron: nieuw online, bijgewerkt, offline, fouten. Een bron die faalt stopt de andere niet.
Test: na de eerste run staan op kadoly.com minstens 80 AW-, 150 Shopify-inkoop-, 30 Bijouxmode- en 400 Droppery-producten (de keuring wisselt per nacht iets); een product dat uit een feed verdwijnt is de volgende ochtend offline. Meld klaar met POST op=taken (id IM).

TAAK NW — DE WINKEL LEEFT: ELKE DAG NIEUW (1 dec 2026, Henkjan: "ook dagelijkse update NIEUW in de winkel . De winkel moet leven")
Waarom: wie terugkomt moet zien dat er iets veranderd is. Elke nacht komen er via TAAK IM nieuwe producten bij; die moeten zichtbaar zijn.
1. Homepage: direct onder de kop een rij "Nieuw vandaag" (of "Nieuw sinds <dag>" als er vandaag niets bij kwam): de 8 nieuwste producten op created_at, met foto, naam, prijs inclusief verzending en de leverdag. Geen rij als er in 7 dagen niets nieuws is.
2. Pagina kadoly.com/nieuw: alle producten van de laatste 14 dagen, nieuwste eerst, per dag een kopje ("Dinsdag 1 december: 12 nieuw"). In de sitemap met lastmod van vandaag, index,follow.
3. Op elke productkaart die korter dan 7 dagen online staat een label "Nieuw".
4. De Google-feed: products die korter dan 14 dagen online staan krijgen g:custom_label_3 = nieuw.
5. Nooit een product als nieuw tonen alleen omdat de prijs of voorraad veranderde.
Test: zet een testproduct met created_at vandaag online en kijk of het op de homepage, op /nieuw en met label verschijnt; haal het daarna weg. Meld klaar met POST op=taken (id NW).

TAAK LM — LEERLUS-MAIL ZONDER TESTADRESSEN EN DUIDELIJK ALS LEERLUS (1 dec 2026, Henkjan bij de mail "Nieuw in de shop sinds 18:50" met cmtest@example.com: "Leerlus mail met fake adrees wil ik niet zien . Of moet uidelijk leerlus mail zijn .")
Waarom: de vierurige mail aan Henkjan ("Nieuw in de shop sinds ...", blok Afrekenen en de tabel Clickmind vandaag per netwerk) toonde een testbezoek als echte klant.
1. Testverkeer telt niet mee en staat niet in die mail: een e-mailadres op example.com, example.org, example.net, .test, .invalid, .localhost of mailinator, of een adres dat begint met test, cmtest of qa; plus elke sessie met het testkenmerk dat de kassa al kent (test=1, hj met test, of de bekende testapparaten). Zulke regels gaan niet in het blok Afrekenen en niet in de tellingen van de tabel.
2. Blijft er na het filter niets nieuws over: geen mail sturen.
3. Onderwerp en kop maken duidelijk dat het de leerlus is: onderwerp "Leerlus Kadoly: nieuw in de shop sinds HH:MM", kop idem. De aparte verkoopmail (echte betaalde bestelling) blijft zoals hij is.
4. Onderaan één regel: "Testbezoeken (x) zijn weggelaten." als er iets is weggefilterd, zonder de adressen.
Test: (a) een afrekenpoging met cmtest@example.com komt niet in de mail en niet in de tabel; (b) met alleen testverkeer gaat er geen mail; (c) onderwerp begint met "Leerlus Kadoly:".
Meld klaar met POST op=taken (id LM).

TAAK GF — GRATIS GOOGLE: PRIJS NAAR DE MARKT EN HET JUISTE MERK (1 dec 2026, Henkjan op het voorstel /api/shop?op=gratisstand&vorm=voorstel: "2 ja")
Waarom: OnO ehjoyn. Google toont gratis vermeldingen vaker als prijs en merk kloppen; nu staat bij ongeveer 180 producten "Kadoly" als merk terwijl de GTIN bij een ander merk hoort, en een paar producten zijn duurder dan de markt.
1. Lees GET https://hjdk-api-henq.vercel.app/api/shop?op=gratisstand&vorm=toepas (zelfde sleutel als op=taken). JSON: prijzen [{id, nu, nieuw}] en merk [{id, gtin, merk}].
2. Prijzen: zet de verkoopprijs (inclusief verzending, zoals op de productpagina) van elk id op nieuw. Alleen ids uit deze lijst, alleen als de huidige prijs nog gelijk is aan nu (anders overslaan en melden).
3. Merk: zet bij elk id het merk (brand in de productgegevens en g:brand in google-shopping-nl.xml) op de waarde merk. Laat de GTIN ongemoeid.
4. Vernieuw daarna de feed; Merchant Center haalt hem 's nachts op.
Test: (a) productpagina en feed tonen voor één id uit prijzen dezelfde nieuwe prijs; (b) feed toont voor één id uit merk de nieuwe g:brand; (c) aantal items in de feed ongewijzigd.
Meld klaar met POST op=taken (id GF) met het aantal gewijzigde prijzen en merken.

TAAK NI — DUNNE PRODUCTPAGINA'S UIT GOOGLE (1 dec 2026, Henkjan op het voorstel "minder pagina's, betere gidsen": "3 . ja .")
Waarom: OnO oin2mt. Ongeveer 2.000 productpagina's van kadoly.com zonder eigen inhoud vragen Googles aandacht; de gidsen met koopknop moeten die krijgen.
1. Lees elke nacht https://gids.kadoly.com/api/gids?op=indexlijst (openbaar, JSON: houd en noindex, lijsten met product-id's zoals oc_... en dp_...).
2. Productpagina's van een id in noindex: <meta name="robots" content="noindex,follow"> in de kop en weg uit sitemap.xml en uit de Google-sitemaps van de winkel. Ze blijven bereikbaar, te koop en in de productfeed (Merchant Center, Pinterest): alleen niet in de zoekindex.
3. Ids in houd: geen noindex, wel in de sitemap. Staat een id niet in een van beide lijsten (nieuw product): laat zoals het was.
4. Is de lijst niet te lezen of korter dan 100 ids in houd: niets veranderen (veiligheid), en meld het.
Test: (a) curl een product uit noindex: meta robots noindex,follow; (b) curl een product uit houd: geen noindex; (c) sitemap.xml bevat geen id uit noindex; (d) feed ongewijzigd in aantal.
Meld klaar met POST op=taken (id NI).

TAAK FD — FEESTDAGEN: OP TIJD VOOR PAKJESAVOND EN KERST BOVENAAN KADOLY.COM, EN DE HARTARMBAND-404 (1 dec 2026, Henkjan: "Voer verder all ONOs uit .")
Waarom: OnO ansxaz (Sinterklaas, meting 4 dec) en zz0maw (Kerst, meting 20 dec). Kopers zoeken nu "op tijd"; de winkel toont dat nergens bovenaan.
1. Voorpagina kadoly.com, direct onder de kop: één strook "Op tijd voor pakjesavond" met 10 producten waarvan de verwachte bezorgdatum (dezelfde berekening als op de productpagina, postcode-onafhankelijk minimum) uiterlijk vrijdag 4 december is, voorraad ja, prijs tussen 10 en 40 euro inclusief verzending, de meeste mandjes eerst. Link onder de strook: "Laatste besteldag Sinterklaas" naar https://gids.kadoly.com/redactie/laatste-besteldag-sinterklaas-2026-pakjesavond. Na zaterdag 5 december 00:00 Amsterdam wisselt de strook vanzelf naar "Op tijd voor kerst": 10 producten met bezorgdatum uiterlijk woensdag 23 december, link naar https://gids.kadoly.com/redactie/laatste-besteldag-kerst-2026-op-tijd-onder-de-boom. Na 23 december 12:00 verdwijnt de strook.
2. Elke productlink in de strook krijgt utm_source=kadoly&utm_medium=strook&utm_campaign=feestdagen-<sinterklaas|kerst> zodat de bron per bestelling (lib/herkomst.js) hem herkent. Geen nepdeadline, geen aftelklok, geen "laatste kans" als de datum het niet draagt.
3. Hartarmband: /product/your-heart-in-my-heart-bracelet?lang=nl (product oc_4251973869322241) geeft 404. Zoek waarom (slug veranderd, product verwijderd, taalroute). Is het product nog leverbaar: herstel de route en laat de oude slug met 301 naar de werkende pagina gaan. Niet leverbaar: 301 naar de categorie Armbanden. De Pinterest-advertentie 687325089760 is op 1 dec gepauzeerd en blijft uit tot Henkjan hem weer aanzet.
Test: (a) voorpagina op 390 px breed toont de strook boven de vouw met 10 producten en de gidslink; (b) zet de klok in een test op 5 december 00:01 Amsterdam: strook wordt kerst; (c) curl -I de oude hartarmband-URL: 200 of 301, nooit 404.
Meld klaar met POST op=taken (id FD) en zet de status op gedaan.

TAAK GB — GOOGLE-BOTS ALTIJD DOOR (1 dec 2026, Henkjan bij de oude taak 4: "Doorlaten")
Waarom: 59 productpagina's staan in Merchant Center als "Productpagina niet beschikbaar". Met een Google-user-agent geeft /product een 403 van CloudFront (vermoedelijk de WAF). Zo komen die producten niet gratis in Google.
1. Zoek in CloudFront, de WAF en de app welke regel deze 403 geeft (rate limit, botregel, IP-reputatie, geoblokkade).
2. Laat echte Google-crawlers altijd door op /product/<id>, /sitemap*.xml, robots.txt en de afbeeldingen: Googlebot, Storebot-Google, Google-InspectionTool, AdsBot-Google en Googlebot-Image. Echt = het IP staat in de gepubliceerde Google-lijsten (https://developers.google.com/static/search/apis/ipranges/googlebot.json en special-crawlers.json) of de omgekeerde DNS eindigt op googlebot.com of google.com. In AWS WAF kan dat met de beheerde Bot Control-categorie "verified bots" op Allow, of met een IP-set uit die lijsten. Geen user-agent alleen vertrouwen: wie zich als Googlebot voordoet van een ander IP blijft geblokkeerd.
3. Geen rate limit, captcha of challenge voor deze geverifieerde bots.
Test: (a) laat de WAF-log zien dat een verzoek van een IP uit googlebot.json een 200 kreeg; (b) een verzoek met Googlebot-user-agent vanaf een gewoon IP wordt nog steeds behandeld zoals eerst; (c) schrijf in de toelichting welke regel de 403 gaf en wat je veranderde. Meld klaar met POST op=taken (id GB).

TAAK PJ — PRODUCT-GEGEVENS ALLEEN OP ECHTE PRODUCTPAGINA'S (1 dec 2026, Henkjan bij de oude taak 3: "Weghalen")
Waarom: Merchant Center haalt zelf "producten" van onze site op (automatische bron), ruim 1.300 afgekeurd. De seizoenspagina's (templates/season/page.html.twig) geven nog JSON-LD van het type Product binnen een ItemList, ook voor het printables-pakket, buiten /product/<id>.
1. Alleen https://kadoly.com/product/<id> mag Product- of Offer-gegevens hebben (JSON-LD of microdata). Haal ze overal anders weg: seizoenspagina's, bol-blokken, vergelijkingen, pakketpagina's, contentpagina's.
2. Een lijst op zo'n pagina mag een ItemList blijven, met per item alleen ListItem met position, name en url naar de productpagina.
Test: (a) curl een seizoenspagina en grep op "@type": "Product" en itemtype=".*Product": niets; (b) een productpagina heeft nog steeds Product met offers; (c) noem in de toelichting welke templates je aanpaste. Meld klaar met POST op=taken (id PJ).

TAAK DR — "MENSEN BEKEKEN DIT VANDAAG" WEG (1 dec 2026, Henkjan bij de oude taak 0: "Weghalen")
Waarom: de regel telt bots mee, dus het getal klopt niet en kost vertrouwen.
1. Haal de regel "… mensen bekeken dit vandaag" (data-cm-zicht="drukte", VisitorHelp::busy) weg uit product_preview.html.twig en overal waar hij nog staat. Niet vervangen.
2. Laat de bijbehorende telling in de code staan als die elders gebruikt wordt; alleen de weergave gaat weg.
Test: curl een productpagina en grep op "bekeken dit vandaag" en data-cm-zicht="drukte": niets. Meld klaar met POST op=taken (id DR).

TAAK CK — COOKIEKEUZE "ADVERTENTIES" WEG (1 dec 2026, Henkjan bij de oude taak 9: "Keuze weghalen")
Waarom: we doen geen remarketing; een keuze zonder doel hoort niet in de cookiebalk.
1. Haal de keuze "Advertenties" uit de cookiebalk. yoors_consent krijgt geen m1 meer; zet bij elke bezoeker m0 (ook wie eerder m1 had) en stuur het event yoors:consent met detail.marketing = false.
2. Geen code die bezoekers naar een advertentiepubliek (PropellerAds of ander) stuurt; staat die er, zet hem uit.
3. Haal uit /shop/privacy en /shop/cookies elke zin over advertentietoestemming als die er staat. De keuze voor statistiek blijft zoals hij is.
Test: (a) de cookiebalk op 360 px toont geen keuze Advertenties; (b) na accepteren staat in yoors_consent m0. Meld klaar met POST op=taken (id CK).

TAAK Q — VRAAG KADOLY 100 KEER BETER: URGENTE VRAGEN BEREIKEN HENKJAN, ROBOTS ERUIT, ELKE TAAL GOED (1 dec 2026, Henkjan: "Die chat moet diep onderzocht ... 100 x beter en een dagelijks rapport ik krijg nu urgente vragen niet binnen maar wordt wel gebruikt")
Waarom: de export van 15 nov tot 1 dec (/dashboard/admin/vraag-kadoly/export) telt 1.009 gesprekken, waarvan ongeveer 818 robots (één beurt, Engels, desktop, landing /zoeken?q=..., piek 679 op 29 nov) en maar ongeveer 45 echte mensen. 296 van de 458 AI-antwoorden waren Engels. Er waren 13 overdrachten en 11 meldingen, maar de melding bevat het laatste antwoord van de bot of "widget" in plaats van de vraag van de klant. Retour, mislukte betaling, waar is mijn bestelling en graveren gaven geen enkele melding. De chat zegt "Henkjan leest mee" terwijl niemand meeleest. "puzzel" vond 8 keer niets, en er zijn lussen in de keuzeknoppen (unset:occ, budget) en een Duitse lus "Mit dieser Auswahl finde ich nichts". Zet de instelling "Mag elders kopen adviseren" NIET uit (Henkjan: laten staan). Model en dagplafond niet veranderen.
1. Robotfilter: een gesprek krijgt pas een AI-antwoord en telt pas mee in het overzicht na een menselijk teken: de bezoeker typte of tikte zelf in de chat (pointer- of toetsgebeurtenis, niet alleen een paginalading), de pagina was minstens 3 seconden zichtbaar, en het is geen headless browser (navigator.webdriver, ontbrekende talen, schermgrootte 0). Een landing op /zoeken?q=... zonder zo'n teken krijgt alleen de gewone zoekresultaten, nooit een AI-antwoord. Hooguit 20 AI-antwoorden per IP per dag. Bewaar per gesprek mens = true of false.
2. Taal: antwoord altijd in de taal van de laatste vraag van de bezoeker (herken nl, en, de, fr, es, pap; bij twijfel Nederlands). Geef die taal expliciet mee aan het model ("Antwoord in het Nederlands") en controleer het antwoord: is het in een andere taal, vraag het één keer opnieuw. De keuzeknoppen en vaste antwoorden staan in dezelfde taal.
3. Seintjes naar Henkjan, met de vraag zelf. Een seintje gaat bij: (a) de bezoeker vraagt om een mens, of schrijft "contact", "klantenservice", "bellen", "iemand spreken"; (b) een vraag over een bestaande bestelling, betaling, retour, ruilen, bezorging of track and trace, of een klacht; (c) de chat had geen antwoord of vond niets (how none, of search met 0 resultaten) bij een echte mens; (d) een kassa die 15 minuten na het begin niet betaald is en waarin de klant de chat gebruikte. Inhoud: de letterlijke vraag van de klant, de laatste drie beurten, de pagina, wat er in de winkelwagen zit (product en bedrag), de taal, en een link om in de chat te antwoorden (punt 4). Nooit het e-mailadres of telefoonnummer van de klant in het seintje. Stuur het op twee manieren tegelijk:
   - mail naar het adres dat nu al de meldingen krijgt (instelling op de beheerpagina; bestaande meldingsmail, maar met de inhoud hierboven en als onderwerp "Vraag Kadoly: <soort>: <eerste 60 tekens van de vraag>");
   - POST https://go.kadoly.com/api/shop?op=vk met header X-Lus-Key: <SHOP_FEED_KEY> (dezelfde sleutel als de nachtronde) en JSON {"seintje":{"soort":"mens|bestelling|betaling|retour|bezorging|onbeantwoord|kassa|anders","session":"<sessie>","vraag":"<letterlijke vraag>","laatste":["<beurt>","<beurt>","<beurt>"],"pagina":"<pad>","wagen":"<product en bedrag>","taal":"nl","antwoord":"<link naar punt 4>"}}. Die gaat via WhatsApp naar Henkjan. Hetzelfde gesprek met dezelfde vraag geeft binnen 6 uur maar één seintje. Stil-uren gelden niet voor (a) en (b).
4. Antwoorden in de chat zelf (zoals het helperscherm van MyWay): een beheerpagina /dashboard/admin/vraag-kadoly/gesprek/<sessie> (alleen ingelogd als beheerder) toont het hele gesprek en heeft één tekstveld. Wat Henkjan daar typt verschijnt binnen 10 seconden in de chat van de klant als "Henkjan van Kadoly", ook als de klant het venster opnieuw opent (sessie in een eerste-partijcookie, 7 dagen). Zolang Henkjan in een gesprek antwoordt (30 minuten na zijn laatste bericht), zwijgt de AI daar. Staat de klant niet meer op de site en liet hij een e-mailadres achter, dan gaat het antwoord ook als mail.
5. Eerlijke belofte: vervang "Henkjan leest mee" door wat waar is: "Een mens van Kadoly krijgt je vraag meteen door en antwoordt hier of per mail." Bij een seintje zegt de chat: "Ik heb je vraag doorgezet naar Henkjan van Kadoly. Laat je e-mailadres achter, dan krijg je het antwoord ook per mail." met één e-mailveld. De WhatsApp-knop blijft als tweede keus.
6. Lussen en lege zoekresultaten: (a) een keuzeknop die naar dezelfde vraag terugvoert (unset:occ, budget) slaat over naar de producten; dezelfde vraag nooit twee keer in één gesprek; (b) bij 0 resultaten zoekt de chat eerst breder (woordstam, enkelvoud en meervoud, synoniemen, Engelse en Duitse woorden naar Nederlands, bijvoorbeeld puzzel naar puzzels, legpuzzel, puzzle) en toont dan de 4 best passende producten uit dezelfde categorie, nooit "ik vind niets"; (c) vindt hij ook dan niets en heeft de klant al 2 keer gezocht, dan seintje soort onbeantwoord. Gebruik "Mag elders kopen adviseren" alleen na een echte zoektocht zonder passend product.
7. Elke gebeurtenis naar het dagrapport: stuur elke rij die je nu in de export zet ook (in bundels, hooguit één POST per 10 seconden per sessie, fout negeren, nooit de chat ophouden) naar POST https://go.kadoly.com/api/shop?op=vk met dezelfde header en JSON {"events":[{"at","session","source","device","lang","type","how","pill","text","product","results","mens":true|false,"kost":<euro's van dit AI-antwoord>,"zwak":"<reden, als de chat zelf weet dat het antwoord slecht was: geen producten, verkeerde taal, herhaling>"}]}. Geen e-mailadressen, telefoonnummers of namen in text.
8. Test: (a) een gesprek als robot (curl naar /zoeken?q=test zonder interactie) krijgt geen AI-antwoord en telt niet mee; (b) "Where is my order 1234?" in het Nederlands-ingestelde venster: antwoord in het Engels, seintje soort bestelling, de meldingsmail komt binnen met de letterlijke vraag, en de POST naar op=vk geeft 200 met seintje.id; (c) "puzzel" toont puzzels; (d) antwoord vanaf de gespreksbeheerpagina verschijnt in de chat van de klant; (e) "Ik wil iemand spreken" om 03:00 Nederlandse tijd geeft toch een seintje. Meld in de toelichting de seintje-id's van test (b) en (e).

TAAK DN — KADOLY.COM STUURT DOOR NAAR DE ACTIEPAGINA'S, EN EEN NETTE FOUTPAGINA (27 nov 2026: Henkjan opende kadoly.com/verlanglijst en kreeg "That page is not here" met de kop Yoors en een kapot logo)
TAAK BON: DIGITALE KADOLY-BON €25 / €50 / €75, DIRECT PER MAIL EN ALS PDF (3 dec 2026, voorspelling: 15 aankopen per 7 dagen op 20 dec; PostNL laatste aanlevering is 24 dec, wie later is kan alleen nog een digitale bon geven)
Waarom: late kopers haken af omdat levering voor kerst niet meer lukt. Een direct leverbaar alternatief vangt ze op.
BELANGRIJK: bouw dit achter een uitzetvlag (veld bon_live, standaard false). Zonder bon_live=true is niets zichtbaar en wordt niets verkocht of gemaild. Henkjan zet hem pas aan na zijn akkoord op de voorbeeldpagina en na het antwoord van de boekhouder over btw.
1. Product "Kadoly-bon" met drie waarden: €25, €50, €75. Geen verzending, geen voorraad.
2. Persoonlijke tekst: veld voor naam ontvanger, naam gever en een boodschap van hooguit 300 tekens; staat op de bon.
3. Levering direct na betaling: een mail aan de koper (en op wens aan de ontvanger op een gekozen datum) met een PDF van de bon: Kadoly-opmaak, waarde, persoonlijke tekst, unieke code (minstens 12 tekens, niet te raden), geldig tot 2 jaar na aankoopdatum, hoe je hem inwisselt.
4. Verzilveren: op de kassa een veld "Bon- of tegoedcode"; de code wordt gecontroleerd (bestaat, niet verlopen, saldo) en het saldo gaat van het orderbedrag af. Restsaldo blijft staan (meervoudige voucher). Elke inwisseling wordt vastgelegd met order en tijd. Een code kan nooit meer dan zijn saldo kosten.
5. Btw: behandel de bon als meervoudige voucher (btw pas bij inwisseling, niet bij verkoop). Dit staat nog niet vast: de boekhouder (Mervyn) bevestigt het. Maak de btw-behandeling daarom een instelling, niet hard in de code.
6. Vanaf 12 december (datum als vlag bon_van) op elke productpagina en op de kassa een regel: "Te laat voor levering? Geef een bon." met link naar de bon. Voor 12 december niet tonen.
7. Meet: bon bekeken, bon in winkelwagen, bon betaald, code ingewisseld, met de herkomst van TAAK H.
8. Test: bestelling van een bon in testmodus, mail met PDF komt aan, code werkt op een tweede bestelling, verlopen en overbesteed worden geweigerd, alles uit bij bon_live=false. Meld per stap wat je deed.

TAAK N: KADOLY.COM STUURT DOOR NAAR DE ACTIEPAGINA'S, EN EEN NETTE FOUTPAGINA (27 nov 2026: Henkjan opende kadoly.com/verlanglijst en kreeg "That page is not here" met de kop Yoors en een kapot logo)
Waarom: de winactie en de verlanglijst staan op go.kadoly.com. Wie het adres zonder "go." intypt of doorstuurt, komt nu op een Engelse foutpagina van Yoors.
1. Stuur deze paden met een 302 door naar go.kadoly.com, met pad en querystring erbij: /verlanglijst en alles daaronder (/verlanglijst/<code>) en /winactie. Voorbeeld: https://kadoly.com/verlanglijst/AB12CDE?x=1 gaat naar https://go.kadoly.com/verlanglijst/AB12CDE?x=1.
2. De foutpagina (404) van kadoly.com: kop en logo van Kadoly (niet Yoors), Nederlandse tekst ("Deze pagina bestaat niet (meer)"), een zoekveld en drie knoppen: Cadeaus, Nieuw, Hulp bij kiezen (https://gids.kadoly.com/). Status 404 houden, geen redirect naar de voorpagina.
3. Test: open https://kadoly.com/verlanglijst en https://kadoly.com/winactie (moeten op go.kadoly.com uitkomen) en https://kadoly.com/bestaat-niet (Kadoly-foutpagina, status 404).

TAAK GL — LINKS NAAR DE GIDS (25 nov 2026, Henkjan: "Ja voer nu alles in een keer door")
Waarom: Google heeft van gids.kadoly.com maar een paar pagina's opgenomen. Zonder gewone links vanaf kadoly.com vindt Google de gids nauwelijks, en zonder opname in Google verschijnt niets in Discover.
1. Zet in de footer van elke pagina van kadoly.com een gewone link (a href, geen JavaScript) naar https://gids.kadoly.com/ met de tekst "Kadoly gids: hulp bij kiezen" en een naar https://gids.kadoly.com/redactie met de tekst "Redactie".
2. Zet op elke productpagina onder de omschrijving één link "Hulp bij kiezen" naar de gidspagina van dezelfde soort, als die bestaat. De lijst met gidspagina's staat in https://gids.kadoly.com/sitemap.xml; kies op de categorie of het woord in de titel (bijv. tafelhaard, lamp, servies, ketting, oorbellen). Bestaat er geen passende gids, laat de link weg.
3. Controleer daarna met de URL-inspectie van Search Console (eigendom gids.kadoly.com) dat https://gids.kadoly.com/redactie te crawlen is, en vraag indexering aan voor de vijf nieuwste artikelen.

TAAK GV — GEVONDEN WORDEN IN GOOGLE, LENS EN DISCOVER (25 nov 2026, Henkjan: "Zorg dat we hier veel beter in worden", na een koop van 2 tafelhaarden om 08:30 vanaf een iPhone in de Google-app zonder advertentieklik)
Waarom: de gratis vermeldingen in Google Shopping gaven in 28 dagen maar 23 vertoningen en 2 kliks, terwijl 4.490 producten zijn goedgekeurd. Een koper uit de Google-app is ons bewezen beste koper, maar we zien niet waar hij vandaan kwam. Google Lens en Discover kiezen producten op het beeld, de prijs en de productgegevens.
1. Herkomst per bestelling: bewaar bij het eerste bezoek van een sessie in een eerste-partijcookie ys_ref (30 dagen, httponly, secure, SameSite=Lax; niet overschrijven) de verwijzer (alleen de host, bijv. www.google.com, lens.google.com, l.instagram.com), de landingspagina (pad plus query, hooguit 200 tekens), utm_source, utm_medium, utm_campaign en of er srsltid in de URL stond. Zet die per order in de datapagina (/shop/api/lus-feed): ref_host, landing, utm_source, utm_medium, utm_campaign. Geen naam, e-mail of adres. Klaar als een testorder vanaf een Google-zoekresultaat ref_host www.google.com heeft.
2. Productpagina's klaar voor Lens en Discover: meta robots met max-image-preview:large op elke productpagina en gidspagina; og:image en de eerste productfoto minstens 1200 px breed (de originele foto, niet verkleind); alt met de productnaam; breedte en hoogte op elke img. Controleer met de Rich Results Test op https://kadoly.com/product/oc_4174002164744193?lang=nl dat Product, offers, shippingDetails en hasMerchantReturnPolicy (TAAK 6) zonder fouten staan.
3. Lokkers zichtbaar als aanbieding: geef in de Google-feed (cdn.kadoly.com/uploads/feeds/google-shopping-nl.xml) bij elk product met een lokkerprijs uit https://go.kadoly.com/api/shop/prijslijst de gewone prijs in g:price en de lokkerprijs in g:sale_price, met g:sale_price_effective_date van vandaag tot de einddatum uit de prijslijst. Dan toont Google de doorgestreepte prijs en het label Aanbieding. De productpagina toont dezelfde twee prijzen (gewone prijs doorgestreept, lokkerprijs, alles inclusief btw en verzending). Zet ook elke lokker uit de prijslijst echt in de feed: nu ontbreken oc_4174002164400133 en oc_4174002211717121 (zie https://hjdk-api-henq.vercel.app/api/shop?op=lokkercheck).
4. Meer gegevens per product in de feed: g:product_highlight (3 tot 4 korte feiten uit de omschrijving: maat, materiaal, batterijduur), g:lifestyle_image_link als er een sfeerfoto is (het product in een kamer of in de hand), g:unit_pricing_measure bij geuren, kaarsen en verzorging (ml of g; nu 130 meldingen), titels niet in hoofdletters (52 meldingen), en repareer de 29 producten met een fout in image_link en de 24 met landing_page_error (Merchant Center, Diagnose).
5. Bestsellers eerst: zet bij de producten die al verkochten (oc_4174002164744193 tafelhaard Zand, oc_4173959244120065 bronzen tafellamp, oc_4174003417645057 bloempot Colyn groen, oc_4173958217613313 placemat Boho) een sfeerfoto als eerste foto als de leverancier die heeft, en als lifestyle_image_link in de feed.

TAAK R — EÉN RETOURAFSPRAAK OVERAL (25 nov 2026, Henkjan: "Ja geef me winkelcode prompt" op het advies over koopzekerheid)
Waarom: de homepage en /about beloven algemeen gratis retourneren, terwijl bijvoorbeeld het dressoir "retour op eigen kosten" heeft. Een tegenstrijdige belofte kost vertrouwen en geldt bij de ACM als misleidend.
1. Bepaal per product één retourafspraak uit de leveranciersgegevens: termijn (dagen), wie de retourkosten betaalt, uitzonderingen (gepersonaliseerd = niet retour). Zet die als velden retour_dagen, retour_kosten ('gratis' of 'klant'), retour_uitzondering bij het product.
2. Toon op elke plek alleen die afspraak: productpagina (bij de koopknop, één regel), winkelwagen, afrekenpagina, bevestigingsmail en de antwoorden van de chat. Neem in de bevestigingsmail de afspraak letterlijk op zoals die gold op het moment van kopen.
3. Algemene teksten (homepage, /about, voet, FAQ, Google Shopping-feed g:return_policy) beloven niets wat niet voor elk product geldt: "14 dagen bedenktijd; per product staat of retour gratis is". Geen "gratis retourneren" meer als algemene belofte zolang er producten met retour op eigen kosten zijn.
Test: zoek in de HTML van /, /about, /shop, het dressoir en drie sieraden op "gratis retour" en "retour"; elke vermelding klopt met de velden van dat product. Meld de lijst met URL en wat er nu staat.

TAAK F — PRODUCTGEGEVENS UIT DE PRODUCTCHECK TOEPASSEN (25 nov 2026, Henkjan: "doe 2")
Waarom: titels met "18k goud" op verguld zilver (Waarborgwet), titels die twee uitvoeringen noemen zonder keuze (Lisberg-armband "zilver of goud"), vulwoorden ("Elegante", "voor tijdloze stijl"), merknaam achter de titel, Engels in Nederlandse titels en planten bij beauty. Go.kadoly.com controleert de hele catalogus elke keer dat je hem ophaalt.
Bron (openbaar): https://go.kadoly.com/api/shop/productcheck (JSON: rijen met id, titel, voorstel, issues, categorie). Leesbaar: ?vorm=tekst. Alleen één soort: &soort=waarborg|uitvoering|categorie|engels|merk|vulwoorden|lang.
1. Elke nacht: haal de rijen op. Heeft een rij een voorstel, zet dat als weergavetitel (titel op de pagina, in de lijsten, in Google Shopping en in de AI-feed); bewaar de leverancierstitel apart voor inkoop en orders. Een titel die Henkjan of jij met de hand zette, blijft staan.
2. issues bevat uitvoering (de titel noemt twee materialen, maar er is niets te kiezen): levert de leverancier beide en komt de keuze in de order bij hem aan, maak dan een keuzeveld (bijv. Zilver / Verguld). Anders: zet het product uit voor nieuwe bestellingen tot Henkjan de uitvoering heeft bevestigd. Meld per product wat je deed.
3. categorie gevuld: verplaats het product naar die categorie (bestaat hij niet, de dichtstbijzijnde onder Wonen).
4. Gebruik nooit "goud", "gouden" of een karaat in een titel of omschrijving van verguld, plated, staal of messing; alleen bij echt goud (585, 750, massief).
Test: /api/shop/productcheck?soort=waarborg geeft na de nachtronde op de winkelpagina's van die producten de nieuwe titel; Polly parel hoops heet "Polly Parel Hoops Oorbellen verguld zilver". Meld aantallen per soort voor en na.

TAAK U — DE STAP "VERDER" VOOR DE KASSA: HALF WEG, METEN (25 nov 2026, advies koopzekerheid)
Waarom: vóór de eigenlijke kassa staat een scherm met "Verder". Een extra handeling op het spannendste moment.
1. Verdeel bezoekers vast (cookie kd_pv, 90 dagen) in a (zoals nu) en b (zonder dat scherm, meteen de kassa). Zet window.kdProef = { verder: 'a' | 'b' } op elke pagina vóór cm.js laadt, en zet proef_verder bij de order in de datapagina (/shop/api/lus-feed).
2. b mag niets missen wat dat scherm nu vraagt: wat daar verplicht is, staat in de kassa zelf.
Test: in een privévenster met cookie kd_pv=b gaat "Bestellen" meteen naar de kassa; met a zoals nu. Meld de URL's. Clickmind vergelijkt afrekenpagina, betaalknop en betaald per arm.

TAAK J — ECHTE VIDEO ALS TEGEL IN DE FOTOGALERIJ (25 nov 2026, advies koopzekerheid: "laat het product zichzelf bewijzen")
Bron: https://go.kadoly.com/api/shop/ttvideo?p=<product-id> (video uit de advertentie, 9:16, zonder geluid; leeg = geen video). Nu alleen bij bezoek uit TikTok bovenaan; voortaan voor iedereen als tegel in de galerij.
1. Productpagina: is er een video, zet hem als tweede tegel in de bestaande galerij (na de hoofdfoto), met een afspeelicoon op de miniatuur. Niet vanzelf afspelen, niet bovenaan buiten de galerij, geen extra knop in de koopzone. Afspelen na een tik, gedempt, met poster = de hoofdfoto. preload="none".
2. Op mobiel blijft het eerste scherm gelijk: hoofdfoto, prijs, koopknop.
Test: de tafelhaard (oc_4174002164744193) heeft een videotegel; een product zonder video ziet er uit zoals nu. Laadtijd van de pagina gelijk (video pas na de tik). Meld de URL.

TAAK E — GRATIS VERZENDING EERSTE BESTELLING: ECHT OF NIET (25 nov 2026, Henkjan: "gratis verzending + alles wat je bedenkt als maar waar is en converteert")
Waarom: de lerende modal (gids.kadoly.com en kadoly.com) heeft een e-mailbelofte "Gratis verzending op je eerste bestelling". Die staat UIT tot dit waar is: het shopbeleid van 18 nov 2026 noemt geen gratis eerste verzending meer, en de oude tekst in de chat en de modal is weggehaald.
1. Zeg Henkjan of de winkel nu bij een eerste bestelling (eerste keer dit e-mailadres) EUR 0 verzending rekent. Zo ja: hoe (automatisch, of met een code).
2. Zo nee en Henkjan wil het: reken bij de eerste betaalde bestelling per e-mailadres EUR 0 verzending, zichtbaar op de afrekenpagina als "Verzending: gratis (eerste bestelling)", voordat iemand betaalt. Geen doorgestreepte prijs.
3. Test met een nieuw adres in een privévenster: totaal op de afrekenpagina = productprijs zonder verzending; met een adres dat al bestelde: met verzending.
Daarna zet Claude de belofte aan met /api/mm/motorbeheer?p=kadoly&waar=verzending&v=1&tekst=<hoe het werkt> (beschermde host); pas dan toont de modal hem.

TAAK H — HERKOMST BIJ ELKE BESTELLING (25 nov 2026, Henkjan: "Zorg dat je niets meer mist en altijd bron kan vinden !")
Waarom: van de laatste 5 betaalde bestellingen hadden er 3 geen kenmerk, ook die van 25 nov 07:30 UTC (2x tafelhaard, EUR 69,95). De herkomst van elke bezoeker meet Clickmind sinds 25 nov zelf (cm.js op kadoly.com: verwijzer, utm, klik-id's per bezoek, en de e-mail-vingerafdruk bij het afrekenen); de winkel hoeft daarvoor niets te bouwen. Er blijven twee kleine dingen voor de winkel:
1. Bedankpagina na betaling: één vraag "Hoe kwam je bij Kadoly?" met tikknoppen Google, TikTok, Instagram/Facebook, Pinterest, Via iemand, Al eerder gekocht, Anders. Eén tik, niet verplicht, geen tekstveld; het antwoord bij de order als hoe_gevonden (de tekst van de knop in kleine letters). Dit vangt wat geen meting ziet (iemand die het van een vriendin hoorde).
2. Datapagina (/shop/api/lus-feed): per order de velden hoe_gevonden en product_title erbij. Geen naam, e-mail of adres. Verder niets aan die JSON veranderen.
3. Laat cm.js (go.kadoly.com/cm.js) op elke pagina staan, ook op de afrekenpagina en de bedankpagina; niet vertragen of uitstellen achter de cookiemelding wegzetten zonder dat te melden.
Test: bestel met de testbetaling, tik op de bedankpagina "Google" en kijk of die order in de datapagina hoe_gevonden google en product_title heeft. Controle aan onze kant: https://hjdk-api-henq.vercel.app/api/shop?op=verkopen toont bij die order een bron.

TAAK W — MELDINGEN MET ÉÉN TIK OOK OP KADOLY.COM (25 nov 2026, Henkjan: "Ze mogen ook push doen via modal en dan niet een adres invoeren maar een keer klikken .")
Waarom: de lerende modal heeft een knop "Zet meldingen aan" (geen e-mailadres, de browser vraagt pas na de tik). Een browser staat dat alleen toe met een service worker op hetzelfde domein. Op gids.kadoly.com staat die al (/kadoly-sw.js); op kadoly.com niet, dus daar toont de modal de knop nu niet.
1. Zet op https://kadoly.com/sw.js (in de root, scope /) een bestand met precies deze ene regel: importScripts('https://gids.kadoly.com/kadoly-sw.js');  Content-Type application/javascript, geen redirect, niet achter een inlog. Heeft kadoly.com al een service worker (PWA), zet die regel dan bovenaan in die bestaande worker en meld Henkjan het pad.
2. Niet zelf registreren en geen meldingen-vraag in de winkel: dat doet de modal (cm.js), alleen na een tik van de bezoeker.
3. Test: open https://kadoly.com/sw.js in een privévenster: je ziet de regel. In Chrome DevTools > Application > Service Workers zie je na een tik op de knop in de modal (voorbeeld: https://kadoly.com/?mmm=m-push~v0~hoek) sw.js actief.
Daarna zet Claude push aan voor kadoly.com met /api/mm/motorbeheer?pushsw=kadoly.com:/sw.js (beschermde host); pas dan toont de modal de knop daar.

TAAK B — BIJOUXMODE: STALEN SIERADEN MET NAAM EN NATUURSTEEN, VANDAAG (25 nov 2026, Henkjan: "We moeten meer in de winkel brengen vandaag.")
Bijouxmode (groothandel in Frankrijk, dropship) levert stalen kettingen met naam (gravure), kettingen en armbanden met natuursteen en herensets. Ongeveer 37 gekozen producten, elk met minstens EUR 15 marge per bestelling. Bron: GET https://gids.kadoly.com/api/dp?op=bjxfeed&start=0&size=250 met header X-Lus-Key = SHOP_FEED_KEY; volg volgende tot het null is. Elk product: sku (BJX-...), titel en omschrijving (al Nederlands, niet vertalen of aanvullen), hoek (met-naam-gravure of stalen-sieraden), hoeknaam, categorie, subcategorie, materiaal, steen, maten, prijs_kadoly, verzending_klant (6,95), levertijd_tekst (3 tot 8 werkdagen), beelden, gravure (null of { verplicht, tekst_max, veld }), keur { marge, label bjx, marge_bak }.
1. Import vandaag en daarna elke nacht. Alleen wat in de feed staat is te koop; een BJX-product dat er niet meer in staat gaat offline (niet verwijderen). Prijs = prijs_kadoly, verzending 6,95 per bestelling, levertijd_tekst bij de prijs. Titels nooit aanpassen met "goud", "gouden" of "18k" (Waarborgwet: het is goudkleurig staal).
2. Twee verborgen hoeken, zelfde regels als TAAK A punt 4: /categorie/met-naam-gravure (kop "Met naam: stalen kettingen met gravure, in 3 tot 8 werkdagen bezorgd") en /categorie/stalen-sieraden (kop "Stalen sieraden met natuursteen"), met de subcategorieen uit subcategorie. Niet in het hoofdmenu, niet op de homepage, niet in Ook populair; wel in zoeken, Google Shopping (g:custom_label_2 = hoek, g:custom_label_0 = bjx, g:brand = Kadoly, g:identifier_exists = no), link onderaan de site, data-hoek="<hoek>" op elke pagina.
3. Gravure: heeft een product gravure, zet dan boven de koopknop één tekstveld met het label uit gravure.veld, maxlength = gravure.tekst_max, verplicht (zonder tekst geen mandje), en laat de ingevulde tekst live zien onder de foto ("Zo komt het erop: ..."). De tekst gaat mee met de regel in de wagen en in de order (gravure_tekst). Geen meerprijs: de gravure zit in prijs_kadoly. Zet onder het veld: "Gepersonaliseerd, dus niet te retourneren."
4. Betaalde order met BJX-regels: POST https://gids.kadoly.com/api/dp?op=bjxorder (X-Lus-Key) met { order_id, klant: { naam, email, telefoon, adres1, adres2, plaats, postcode, land }, regels: [{ sku, aantal, gravure_tekst }] }. Een gemengde order: alleen de BJX-regels hierheen. Het antwoord ok true = bewaard en gemeld; Henkjan plaatst hem bij Bijouxmode.
Test: open /categorie/met-naam-gravure op een telefoon, kies BJX-naam-hart-z, typ "Emma", zie de voorvertoning, zet in de wagen en ga tot de betaalpagina (niet betalen): totaal = prijs + 6,95. Zonder tekst kan het niet in de wagen. Meld per punt klaar of niet, met de URL.

TAAK C — CONTENT UIT DE GIDS IN DE WINKEL ZELF (25 nov 2026, Henkjan: "ontwikkel ook manier om content in winkel zelf te plaatsen")
De gids (gids.kadoly.com) heeft per product dat erin staat een kort, gecontroleerd stuk uitleg: waarom dit product, het korte antwoord van de gids en 3 vragen met antwoord. Zet dat op de productpagina zelf, zodat Google en AI-assistenten het op kadoly.com lezen en de koper niet weg hoeft. TAAK G (2 links) blijft; dit blok komt ervoor in de plaats waar beide zouden staan.
1. Haal één keer per nacht https://gids.kadoly.com/api/gids?op=winkelcontent op (JSON, openbaar, zonder sleutel): perProduct: { <product-id>: { url, html } }. Bewaar het in de winkel (bestand of database). Lukt het ophalen niet, houd dan de vorige versie.
2. Productpagina: staat het product in perProduct, zet dan het html-blok letterlijk onder de productomschrijving, in de HTML die de server stuurt (geen JavaScript, geen iframe). Het blok bevat zelf zijn opmaak, een gewone link naar de gids en een FAQPage-script (JSON-LD). Staat de productpagina al een FAQPage, laat dan het script uit het blok weg (één FAQPage per pagina). Staat het blok er, laat dan het losse blok "Hulp bij kiezen" van TAAK G weg (de link naar de gids zit in dit blok).
3. Staat het product er niet in: niets tonen.
4. Niet aanpassen aan de tekst: wijzigen gebeurt in de gids, de winkel neemt het elke nacht over.
Test: curl de productpagina van oc_4174003724075009 (bouclé plaid Paris) en zie in de HTML class="kd-gids" en de link naar https://gids.kadoly.com/wollen-deken; check met https://search.google.com/test/rich-results dat er precies één FAQPage is. Een product zonder gids heeft geen blok. Lever per controle de URL en wat je in de HTML vond.

TAAK G — DE GIDS IN GOOGLE KRIJGEN (24 nov 2026, Henkjan: "Check met demandradar waar wij enorm op kunnen scoren organisch SEO en LLM" en daarna "Ja . begin .")
Google heeft van gids.kadoly.com maar 6 van de 67 pagina's opgenomen en leest de gids een paar keer per week. Kadoly.com zelf wordt wel gelezen (Merchant Center, productpagina's). Gewone links vanaf kadoly.com laten Google de gids vinden en geven hem gewicht. Verander zo weinig mogelijk aan de opmaak.
1. Productpagina: haal één keer per nacht https://gids.kadoly.com/api/gids?op=pidgids op (JSON, perProduct: { <product-id>: [ { url, titel } ] }) en bewaar het. Staat het product erin, zet dan onder de productomschrijving één blok "Hulp bij kiezen" met hooguit 2 gewone links (<a href="https://gids.kadoly.com/...">titel</a>, zonder nofollow, zonder JavaScript, in de HTML die de server stuurt). Staat het er niet in: geen blok.
2. Onderaan elke pagina (footer) één gewone link "Kadoly gids" naar https://gids.kadoly.com/ en in de footer van de categoriepagina's wonen, cadeaus en keuken ook "Home staging" naar https://gids.kadoly.com/home-staging-accessoires en "Cadeautips" naar https://gids.kadoly.com/cadeau-voor-haar.
3. robots.txt van kadoly.com: voeg de regel "Sitemap: https://gids.kadoly.com/sitemap.xml" toe (onder de bestaande Sitemap-regel). Laat de rest van robots.txt ongemoeid.
4. Niet doen: geen canonical of noindex naar de gids, geen redirect, geen links die alleen voor bots zichtbaar zijn.
De volgorde in perProduct is de prioriteit: neem de eerste twee. Bij dp_1022, dp_1023, dp_1028, dp_1037 en dp_1032 staat de tv-meubelrekenhulp vooraan. Zo komt de link ook echt op de meubels waar de rekenhulp over gaat.
Test: open een productpagina die in een gids staat (bijvoorbeeld oc_4174003724075009, de bouclé plaid Paris) met curl en zie de link naar https://gids.kadoly.com/wollen-deken in de HTML. Controleer bij dp_1022 de gewone link naar https://gids.kadoly.com/tv-meubel-breedte-berekenen. Een product zonder gids heeft geen blok. curl https://kadoly.com/robots.txt toont de nieuwe Sitemap-regel. Lever per controle de URL en het gevonden href op; een bijgewerkte opdracht alleen bewijst geen live winkelwijziging.
Later (niet nu, eerst vragen): de gids onder kadoly.com/gids zetten, zodat hij meelift op het hoofddomein.

TAAK L — LOKKERS (23 nov 2026, Henkjan: "Ja zet live", en later: "Lokkers zijn niet geschrapt dat is een apart proces ." De margevloer van TAAK M geldt niet voor deze drie.)
Drie producten staan als lokker in Google Shopping, ver onder de marktprijs: rietdiffuser Amsterdam 500 ml (oc_4174002164400133, € 15,95 met verzending), ivory kaarsenhouder trio (oc_4174003456851970, € 29,95) en bloemvaas boekvorm (oc_4174002211717121, € 13,95). De prijs komt uit de prijslijst (TAAK Y); lees die vandaag nog in, zodat prijs in Google, op de productpagina en in de kassa gelijk is (anders keurt Google af).
1. Hooguit 1 per klant per lokker: in de winkelwagen niet meer dan 1 stuk, en op de productpagina één regel "Actieprijs, 1 per klant".
2. Onder de koopknop van een lokker: het pakket of 2 producten van hetzelfde merk die er goed bij passen ("Maak het cadeau compleet"), met één tik in dezelfde bestelling.
3. Staat het product niet meer in de prijslijst als lokker (de stopregel: EUR 60 verlies of 14 dagen zonder extra verkoop), dan geldt weer de gewone prijs en verdwijnt de regel van punt 1.
4. EERST (24 nov, gevonden door de lokkercontrole): de rietdiffuser (oc_4174002164400133) en de bloemvaas (oc_4174002211717121) staan niet in de Google-feed cdn.kadoly.com/uploads/feeds/google-shopping-nl.xml; de kaarsenhouder wel. Zoek waarom de feed ze overslaat (waarschijnlijk een filter op marge, prijs of verlies) en laat lokkers uit de prijslijst altijd door, met g:price = de lokkerprijs met verzending (15.95 en 13.95 EUR) en verzending 0.
Test: zet een lokker en een ander product in de winkelwagen, probeer 2 lokkers: het blijft 1. Totaal met verzending klopt met de prijslijst. In de feed staan alle drie de lokkers met hun lokkerprijs.

TAAK M — MARGEVLOER SIERADEN EN HORLOGES (23 nov 2026, Henkjan: "Zorg vor marges . Geen verlies meer accepteren .")
De sieraden en horloges van GLAM & GLORY, Menthe à l'eau, LanLivia, Luxaa en Lisberg verdienden € 1,40 tot € 2,20 per bestelling. De prijslijst (TAAK Y) zet ze nu op minstens € 10 marge en 20% van de omzet zonder btw. Lees de prijslijst vandaag nog in; zet bij nieuwe producten van Orderchamp voortaan nooit een prijs onder de inkoop + verzending + btw + € 10.

TAAK K — GOOGLE-KLIK BIJ ELKE BESTELLING (23 nov 2026, Henkjan: "Zorg dat je echt alles meet ." en "Zorg dat clickmind noooooooit vertragend is .")
Waarom: Google Shopping brengt de meeste bezoekers van kadoly.com (30 dagen: 11.439 bezoeken uit de gratis vermeldingen, 138 advertentiekliks), maar geen bestelling is aan Google te koppelen. Google Ads ziet nul aankopen en kan dus niet leren welke producten verkopen.
1. Lees op elke pagina serverkant (PHP, bij het laden, geen extra JavaScript) gclid, gbraid, wbraid en srsltid uit de URL en bewaar ze in een eerste-partijcookie ys_g (90 dagen, httponly, secure, SameSite=Lax), alleen overschrijven als er een nieuwe in de URL staat. Alleen als de bezoeker advertentiecookies toestond in de cookiemelding; anders niets bewaren.
2. Sla die waarden bij het aanmaken van de order op bij de order (velden gclid, gbraid, wbraid, srsltid).
3. Zet ze per order in de datapagina van de shop (de JSON met orders die go.kadoly.com ophaalt): order.gclid, order.gbraid, order.wbraid, order.srsltid. Verder niets aan die JSON veranderen.
4. Snelheid: geen nieuw script, geen redirect, niets dat op het laden wacht. Zet ook de wachttijd in het korte script in de kop dat html.cm-wacht zet (setTimeout 1500) op 300: de proefblokken mogen hooguit 0,3 seconde onzichtbaar zijn.
5. Google Klantenreviews op de bedankpagina na betaling (Merchant Center Kadoly 5876502305, het standaard opt-in-script van Google met order_id, e-mail, land NL en verwachte leverdatum = vandaag + max_handling_time + max_transit_time uit de feed). Alleen laden op de bedankpagina, async, na de betaling. Waarom: Kadoly heeft nog geen winkelbeoordeling; Google laat de gratis vermeldingen bijna niet zien (1 klik in 28 dagen) en weegt winkelkwaliteit en reviews mee.
Test: open kadoly.com/product/<een product>?gclid=test123 met toestemming, bestel met de testbetaling en kijk of die order in de datapagina gclid test123 heeft. Zonder toestemming: geen cookie. Op de bedankpagina verschijnt de vraag van Google Klantenreviews.

TAAK T — KLANTENSERVICE-TIJDEN IN DE WINKEL (22 nov 2026, Henkjan: "gewoon NL tijden noteren . Ik regel support vanuit NL ." en "snelle respons als er vragen zijn")
Waarom: een onbekende winkel moet laten zien dat er mensen achter zitten en wanneer (vergelijk deonlinedrogist.nl: "klantenservice Wij zijn: nu bereikbaar" bovenin en een blok met telefoon, chat, WhatsApp en tijden boven de voet).
1. Tijden: maandag tot en met vrijdag 9:00 tot 17:30 uur, Nederlandse tijd (Europe/Amsterdam). Binnen die tijden antwoord binnen een uur via WhatsApp (+31 6 55395630) of de chat; daarbuiten antwoordt de AI-hulp direct.
2. In de kop (ypn__band, naast de drie claims): "Nu bereikbaar" met een groene stip als het binnen de tijden is, anders "Maandag vanaf 9:00 bereikbaar" of "Morgen vanaf 9:00 bereikbaar". Reken in de browser in Europe/Amsterdam, niet in de tijd van de bezoeker.
3. Productpagina, blok "Goed om te weten": de regel "Vragen" wordt "Klantenservice": status zoals hierboven, dan "WhatsApp of de chat: binnen kantoortijd antwoord binnen een uur" (zo staat het al in de Shopify-winkel, lib/shoptheme.js).
4. Voet: één regel met de tijden bij telefoon en e-mail.
Test: bekijk de kop op een werkdag om 10:00 en om 20:00 Nederlandse tijd (zet de klok van je testbrowser om) en op zaterdag; geen andere kleuren dan de huisstijl.

TAAK V — VERTROUWEN ZOALS DE GROTE WINKELS (22 nov 2026, Henkjan op de vergelijking met deonlinedrogist.nl: "Ja maak een briefing voor code en voer de rest door")
Waarom: Kadoly is nieuw en onbekend; een bezoeker wil op de productpagina zonder zoeken zien wanneer het komt, of het er echt is en wie erachter zit. De Shopify-winkel van Kadoly heeft dit al (lib/shoptheme.js), kadoly.com moet hetzelfde tonen. Geen nullen, geen "nog geen reviews", niets verzinnen.
1. Leverdatum bij de prijs, als echte datum: "Vandaag besteld, tussen donderdag 27 en maandag 1 december in huis" (één datum als min = max). Reken in werkdagen vanaf vandaag in Nederlandse tijd met de levertijd van de leverancier (data-days die er al is). Ken je de besteltijd van de leverancier (bijv. voor 15:00 besteld = vandaag verzonden), zet die ervoor: "Voor 15:00 besteld, morgen verzonden". Onbekende levertijd: toon niets, geen schatting.
2. Voorraad concreet: 1 tot 5 stuks "Nog 3 op voorraad", 20 of meer "Ruim op voorraad", daartussen "Op voorraad". Uitverkocht blijft zoals nu (yso-blok). Bron: de voorraad die al per product binnenkomt (AW, Droppery, Orderchamp, inkoopwinkel).
3. Reviews: stuur na elke bezorgde bestelling automatisch de reviewuitnodiging van WebwinkelKeur (Kadoly is aspirant-lid sinds 17 november 2026, winkel-id 1226796). Toon de score (bijv. 9,4/10) met het aantal en "geschreven na aankoop" pas vanaf 10 reviews, bij de titel en in de voet. Daaronder nooit.
4. Wie erachter zit: de regel onder de koopknop wordt "Kadoly is van Henkjan de Krijger, medeoprichter van Mijndomein · een handelsnaam van AdsFair B.V., Gouda · KVK 60126035". Op de pagina Over Kadoly één alinea met dezelfde feiten.
Niet overnemen: gratis verzending vanaf een bedrag (Henkjan: geen gratis verzending), awards die we niet hebben, een maximum per persoon, reviews van mensen die het product gratis kregen.
Test: een product met levertijd 2-4, een met 3 stuks voorraad, een zonder bekende levertijd (geen datum), op telefoon en desktop.

TAAK Z — SAMEN SPAREN IN DE WINKEL (23 nov 2026, Henkjan: "Geven van zegels met een link en zo geconnect sparen 1 zegel per aan koop" en "Alles geeft een zegel"; staat nog uit: toon alles alleen als het veld live true is)
1. Productpagina: haal https://gids.kadoly.com/api/gids?op=ss&product=<product-id> op en zet het veld tekst (bijv. "1 zegel bij je aankoop. Gratis te krijgen voor 1 kaart van 5 zegels.") onder de prijs, in een omlijnd label met een zwarte stip ervoor. Geen tekst of live false: niets tonen.
2. Winkelmandje: haal https://gids.kadoly.com/api/gids?op=ss&mand=<id>:<aantal>,<id>:<aantal> op en zet het veld tekst ("Deze bestelling geeft 1 zegel. Wie jou uitnodigde, krijgt er ook 1.") in een omlijnd blok direct boven de afrekenknop.
3. Bedankpagina na betalen en de bevestigingsmail: de regel "Deze bestelling gaf 1 zegel" met één knop "Zet je zegel op je kaart" naar https://gids.kadoly.com/api/gids?op=ss&o=<ordernummer>. Op de bedankpagina is dit het enige blok onder de bestelgegevens.
4. Datapagina /api/lus-feed: geef per bestelling ook bezorgd door (status delivered en delivered_at) en blijf refund, return en cancel doorgeven zoals nu. Met bezorgd sturen wij op het bezorgmoment één bericht om een zegel door te geven; met retour gaat de zegel eraf.
5. Later, samen met het tegoed van de Spaarpot: een volle kaart inwisselen in de kassa (een code die één cadeau op 0 euro zet). Tot die er is, loopt inwisselen via WhatsApp met Henkjan.
Test: een product met en zonder marge (beide 1 zegel), een mandje met twee producten (1 zegel), en de knop op de bedankpagina op telefoon.

TAAK PT — EIGEN TITEL EN OMSCHRIJVING VOOR DE PRODUCTEN MET DE MEESTE ECHTE BEZOEKERS (2 dec 2026, Kadoly-OnO sgu3tr)
Met de leverancierstekst kiest Google vaak één winkel om te tonen; een eigen omschrijving hielp Fleet Feet naar pagina 1 (Practical Ecommerce). Bron: GET https://keuzehulp.best/api/shop?op=producttekst geeft per product-id { titel, omschrijving, zoekterm, batch }; alleen feiten uit de productgegevens, in batches van 20 (batch 1 staat erin, de rest volgt).
1. Toon voor elk product in die lijst de titel als H1 en title-tag, en de omschrijving als productomschrijving in plaats van de leverancierstekst (die mag achter Meer informatie blijven staan). Zet dezelfde titel en omschrijving in de Google Shopping-feed (g:title, g:description) en in de JSON-LD van de pagina.
2. Haal de lijst elke nacht opnieuw op; een product dat niet in de lijst staat houdt zijn leverancierstekst. Pas niets aan aan de teksten zelf.
3. Meld per batch klaar met de lijst van producten die live staan. De meting (echte mensen, mandje, koop tegen de nulmeting) doet het dashboard.

TAAK S — INKOOPWINKEL: PRODUCTEN VAN SHOPIFY-LEVERANCIERS IN EIGEN TESTHOEKEN (21 nov 2026, Henkjan: "Shopify . We kunnen misschien nog meer van ze leren") (22 nov 2026, Henkjan: "JA doen ." op het voorstel om alleen via kadoly.com te verkopen en Shopify alleen als verborgen inkoopwinkel te houden: deze taak gaat nu voor; toon bij deze producten ook de punten van TAAK T en V)
Achter Kadoly staat een verborgen Shopify-winkel (Kadoly Inkoop) waarop dropship-apps aansluiten (Syncee, Gelato, Printful ...). Bron: GET https://gids.kadoly.com/api/dp?op=shfeed&start=0&size=250 (X-Lus-Key), volg volgende. Elk product: sku (SH-...), hub_variant, titel, omschrijving, merk/leverancier, hoek, prijs_kadoly, adviesprijs, verzending_klant (6,95), voorraad, beelden, kenmerken, keur.
1. Import elke nacht na 05:45 UTC. Elk product staat alleen in zijn hoek (zelfde regels als TAAK A punt 4: /categorie/<hoek>, niet in menu of homepage, wel zoeken, Shopping met g:custom_label_2 = hoek, link onderaan, data-hoek op de pagina). Niet meer in de feed = offline.
2. Elke regel in de feed is een variant: groepeer regels met dezelfde hub_id tot één product met keuzes (kenmerken, bijv. maat en kleur). Engelse titels vertalen zonder iets te verzinnen. Prijs = prijs_kadoly, verzending 6,95. voorraad null = niet bijgehouden (handgemaakt op bestelling): wel te koop.
3. Betaalde order met SH-regels: POST https://gids.kadoly.com/api/dp?op=shorder (X-Lus-Key) met { order_id, klant: { naam, email, telefoon, adres1, adres2, plaats, postcode, land }, regels: [{ sku, hub_variant, aantal }] }. Gemengde order: alleen de SH-regels hierheen.
Test: zodra de feed producten heeft, één hoek op een telefoon openen, een product in de wagen tot de betaalpagina. Meld per punt klaar of niet.

TAAK P — PAKKETTEN IN DE WINKEL (versie 2, 21 nov 2026, Henkjan: "deze pakketten mogen ook best een plek op de winkel zelf hebben . Geef daar goede Ux voor aan code")
Waarom: een los product levert per bestelling € 0 tot € 2 op, een pakket € 16 tot € 35. Elk pakket is een kant-en-klaar cadeau van één merk voor één ontvanger of moment (Winterse verwenbox, Winteravond box, Kersthoek set, Sfeerset haard en geur, Plantenhoek set, Boho wandmanden set, Bureau set voor hem), net onder een cadeaubudget (€ 50, € 75, € 100). Elke nacht (04:47 UTC) rekent go.kadoly.com ze opnieuw door; elk pakket heeft een VAST adres op slug.
Wij leveren de HTML (server-side, goed voor Google; wij verbeteren de UX zonder dat jij opnieuw bouwt). Jij zet hem op zijn plek, maakt de koop-route en de feed. Bouw geen eigen pakketkaarten of pakketpagina.

Gegevens (openbaar): https://go.kadoly.com/api/shop/pakketten (velden per pakket: code, slug, naam, voor, groep, verhaal, let, merk, link, geldigTot, regels [id, titel, kort, img, los, aantal, prijs], verzending, totaal, losBijOns, besparing, grens, gratis {id, titel, los}, keuze {regel, vraag, opties [{label, id}]}, levertijd). Eén pakket: https://go.kadoly.com/api/shop/bundel?slug=<slug> (zelfde velden plus geldig). De regelprijzen plus verzending tellen precies op tot het totaal.
HTML: https://go.kadoly.com/api/shop/pakkethtml?vorm=<vorm> met vorm = strip, lijst, detail (&slug=), product (&pid=), mand (&pids=id,id), meta (&slug=, JSON met title, description, canonical, image). Elk stuk heeft zijn eigen <style> (klassen kp-...) en een klein script; een leeg antwoord betekent: niets tonen.

PHP om in te voegen (één functie, 10 minuten cache, 3 seconden time-out; bij een fout of leeg antwoord toon je niets):
  function kadoly_pakket($vorm, $q = []) {
    $url = 'https://go.kadoly.com/api/shop/pakkethtml?' . http_build_query(array_merge(['vorm' => $vorm], $q));
    $f = sys_get_temp_dir() . '/kp_' . md5($url); if (is_file($f) && time() - filemtime($f) < 600) return file_get_contents($f);
    $ctx = stream_context_create(['http' => ['timeout' => 3, 'ignore_errors' => true]]); $h = @file_get_contents($url, false, $ctx);
    $ok = isset($http_response_header[0]) && strpos($http_response_header[0], ' 200') !== false;
    if ($ok && $h !== false) { @file_put_contents($f, $h); return $h; } return is_file($f) ? file_get_contents($f) : '';
  }

1. Route kadoly.com/pakket/<slug>: shopkop, dan echo kadoly_pakket('detail', ['slug' => $slug]), dan de vertrouwensregel van de productpagina (iDEAL, PayPal, Klarna, gratis retourneren, WebwinkelKeur, KvK), dan de voet. In de <head>: title, description, canonical en og:image uit vorm=meta. Geeft meta 404 (pakket bestaat niet meer): 302 naar /pakketten. cm.js laden zoals op de productpagina, met data-bundel="<code>".
2. Route kadoly.com/pakket/<slug>/koop (GET, parameters keuze en vervang): haal https://go.kadoly.com/api/shop/bundel?slug=<slug>. Niet geldig: terug naar /pakket/<slug>. Anders: zet elke regel in de winkelwagen met regel.prijs en aantal 1, als één pakket (pakketcode op elke regel, één verzending = het veld verzending). keuze = een id uit keuze.opties: die vervangt de regel op plek keuze.regel (zelfde prijs). vervang=1: haal eerst losse regels uit de wagen die in het pakket zitten. Daarna naar de kassa. In de kassa nog een keer de API: geldig en totaal gelijk, anders de losse prijzen.
3. Route kadoly.com/pakketten: shopkop, echo kadoly_pakket('lijst'), voet. Title "Cadeaupakketten: kant-en-klare cadeaus, samen voordeliger | Kadoly". Zet hem in het menu als eerste item "Cadeaupakketten" tot en met 25 december, daarna als gewoon item.
4. Homepage: echo kadoly_pakket('strip') direct onder het eerste blok.
5. Productpagina: echo kadoly_pakket('product', ['pid' => $id]) direct onder de koopknop (leeg als het product in geen pakket zit).
6. Winkelwagen: echo kadoly_pakket('mand', ['pids' => implode(',', $idsInWagen)]) boven de totalen (leeg als er niets te zeggen is).
7. Oude adressen kadoly.com/bundel/<code>: haal https://go.kadoly.com/api/shop/bundel?code=<code>; heeft het antwoord een slug, dan 301 naar /pakket/<slug>; anders de productpagina van het eerste product.
8. Google Shopping: elk pakket als eigen product in google-shopping-nl.xml: id = pakket-<slug> (vast), titel = naam + ": " + de korte namen van de regels, prijs = totaal, link = https://kadoly.com/pakket/<slug>, afbeelding = img van de eerste regel, brand = merk, g:is_bundle = yes, beschikbaar zolang het pakket in de API staat. Haal een pakket dat niet meer in de API staat uit de feed.
9. Sitemap: /pakketten en elke /pakket/<slug>, lastmod = dag uit de API.
Test: open op een telefoon /pakketten, /pakket/winteravond-box, /pakket/kersthoek-set (kies Rood, druk Pakket in mandje: de wagen heeft de rode set van 26), de productpagina van oc_4174003419430913 (blok "Ook in de Winteravond box") en een wagen met alleen die lantaarn (blok "Maak er de Winteravond box van"). Reken af tot de betaalpagina (niet betalen): totaal gelijk aan de API. Meld per punt klaar of niet.

TAAK D — DROPPERY: ALLES WAT DE KEURING GOEDKEURT IN DE WINKEL, TEGEN DE JUISTE PRIJS (21 nov 2026, Henkjan: "Zet alles van droppery in de winkel" en "Ja 1 - 3 gaan we doen")
Waarom: een Droppery-meubel of XL-hanglamp levert € 140 tot € 557 per verkoop op, honderd keer een Orderchamp-product. Maar de shop rekent nu meer dan Droppery zelf en zelfs meer dan de adviesprijs: Oxford eettafel € 1.911,99 (Droppery € 1.529,99, advies € 1.699,99), Winston € 1.461,99 (€ 1.169,99), Tanner mediaconsole € 1.629,99 (€ 1.304,10), Sky-hanglamp XXL € 484,97 (€ 449,97). Daarmee verkoop je niets en keurt Google Shopping de prijs af.
Bron: GET https://gids.kadoly.com/api/dp?op=feed&start=0&size=250 met header X-Lus-Key = SHOP_FEED_KEY. Sinds 21 nov in pagina's (er komen ~2.500 producten): volg het veld volgende tot het null is; totaal geeft het aantal. Zonder start/size krijg je alleen de eerste 250. Elk product heeft nu ook: categorie, prijs_kadoly, gratis_verzending, keur {ok, score, label, rol, marge, marge_bak, vraag, reden}.
1. Import elke nacht en na elke wijziging. Alleen producten met keur.ok = true staan zichtbaar in de winkel; keur.ok = false gaat offline (niet verwijderen, de keuring kan morgen anders zijn). keur.rol = 'onderdeel' (plafondfitting) nooit los tonen: alleen als vast onderdeel in de prijs van de hanglamp met dat fitting_sku.
2. Prijs = prijs_kadoly (de Droppery-prijs, nooit boven de adviesprijs). Geen eigen opslag. Staat adviesprijs hoger dan prijs_kadoly, toon de adviesprijs doorgestreept. Verzending gratis.
3. Categorie = categorie uit de feed (Verlichting, Eettafels, Tafels, Kasten, Bedden, Tuin en barbecue, Keuken, Wonen). Maak de ontbrekende categoriepagina's aan en zet ze in het menu onder Wonen.
4. Productpagina: alle beelden, de volledige omschrijving, maten en gewicht als lijst bovenaan (uit de omschrijving), levertijd zoals de feed hem geeft, en "Gratis bezorgd, ook bij meubels". Zet onder de koopknop de link naar de gids als die er is (gids.kadoly.com/eettafel, /dressoir, /grote-hanglamp).
5. Google Shopping (google-shopping-nl.xml): elk keur.ok-product. Zonder EAN: g:identifier_exists = no en g:brand = merk of leverancier (Modus Furniture, Bazar Bizar), nooit een verzonnen GTIN. g:custom_label_0 = keur.label (dp-top, dp-mid of dp-test; dp-test = marge EUR 5 tot 15, de proef van Henkjan 21 nov: wel in de winkel en in Shopping, apart label zodat het bod laag kan), g:custom_label_1 = keur.marge_bak, g:product_type = categorie. Prijs = prijs_kadoly, verzending 0.
6. Clickmind: de productpagina's van Droppery krijgen dezelfde cm.js-meting als de rest; niets apart.
8. Testhoeken (21 nov 2026, lib/hoeken.js): heeft een product een veld hoek (kinderkamer, kerstverlichting, verlichting-design), dan staat het alleen in die hoek, met dezelfde regels als TAAK A punt 4: eigen categoriepagina /categorie/<hoek>, niet in het hoofdmenu, niet op de homepage, niet in Ook populair, wel in zoeken, Google Shopping (g:custom_label_2 = hoek) en een link onderaan de site; data-hoek="<hoek>" op elke pagina van de hoek. Producten zonder hoek blijven waar ze staan.
7. Meld een betaalde order met Droppery-producten via POST /api/dp?op=order (zoals nu). Test: zet één goedgekeurd meubel in de wagen en reken af tot de betaalpagina (niet betalen): prijs = prijs_kadoly, verzending 0.
Test: open op een telefoon de Oxford eettafel, een Tanner dressoir en de Whipped-hanglamp: prijs gelijk aan prijs_kadoly in de feed, adviesprijs doorgestreept waar hoger. De plafondfitting en de keukenspullen met keur.ok = false zijn niet te vinden. Meld per punt klaar of niet.

TAAK O — ORDERCHAMP: NIEUWE PUBLICATIES KOMEN NIET BINNEN (21 nov 2026, Henkjan: "Gebeurt auto ?" en "Zit er veel jewelry tussen ik wil daarvoor gaan met de kerst")
Wat er mis is: op 21 nov rond 14:00 UTC zijn ~170 sieraden van LanLivia, Luxaa en Lisberg Jewellery in Orderchamp gepubliceerd naar de koppeling "Yoors" (Orderchamp, Dropshipping, Instellingen, Software: custom API, URL https://yoo.rs, access token en gedeeld geheim voor X-Orderchamp-Signature). Om 16:05 UTC staan ze in Orderchamp, Importlijst nog op "Synchroniseren" en zijn ze niet te vinden in de winkel (zoeken op moissanite, sterling zilver, oorstekers, oorringen: 0). Oudere producten staan wel op "Gesynchroniseerd", dus de koppeling werkte eerder.
1. Zoek uit waarom: draait het ophalen van publicaties nog (cron of wachtrij), komen de webhooks binnen (yoo.rs stuurt nu door naar kadoly.com; een POST die een 301 krijgt, wordt een GET en de webhook valt weg: zet het webhookadres op de echte host of laat yoo.rs POST zonder doorsturen afhandelen), en geeft de API een fout terug (token verlopen, signature-check).
2. Haal alle publicaties op die nog niet in de winkel staan, maak de producten aan (oc_<listing-id>, zoals de rest), en bevestig ze aan Orderchamp zodat de status "Gesynchroniseerd" wordt.
3. Laat dit voortaan elk uur lopen en meld een fout (geen nieuwe publicaties binnen na 2 uur terwijl Orderchamp er heeft) in het logboek.
Stand 23 nov 16:50 UTC: GLAM & GLORY Jewels (445 producten) en Menthe à l'eau (180 horloges) staan sinds ~14:55 UTC in de importlijst en zijn 2 uur later nog niet in de winkel (zoeken op glory, menthe, horloge: 0). LanLivia en Luxaa staan er wel, maar Orderchamp toont ze nog als "Synchroniseren" (punt 2, bevestigen, ontbreekt).
4. Sieraden krijgen de categorie Sieraden (subcategorieen Kettingen, Oorbellen, Armbanden, Ringen, Horloges) en staan wel in het hoofdmenu: dit is de kerstcampagne.
Test: zoek op kadoly.com naar "moissanite" en "oorringen": producten van Luxaa en LanLivia, prijs en foto's goed; in Orderchamp, Importlijst staan ze op "Gesynchroniseerd". Meld per punt klaar of niet.

TAAK A — AW DROPSHIP: EIGEN HOEK "RUST & RITUEEL" (21 nov 2026, Henkjan: "Maak AW in orde en maken we aparte spirituele hoek" en "we verstoppen het anders gewoon van de rest . en draaien experiment")
Waarom: Demand Radar meet per maand in NL en BE edelstenen 213.517, diffusers 123.288, tarot 40.561, wierook 38.859, etherische olie 19.644, zoutlamp 9.655 en klankschaal 9.398 zoekopdrachten. Kadoly heeft daar niets voor. AW Dropship EU (Ancient Wisdom, Slowakije) levert in 4 werkdagen en is aan Kadoly gekoppeld (verkoopkanaal "Kadoly (Manual/API)"). AW verkoopt tegen ongeveer 1,75 keer de inkoop, dus losse spullen van € 10 leveren te weinig op; daarom vooral pakketten van 5 dingen rond € 70 (marge minstens € 15) en los alleen wat de keuring goedkeurt.
Bron: GET https://gids.kadoly.com/api/dp?op=awfeed&start=0&size=250 met header X-Lus-Key = SHOP_FEED_KEY. Volg volgende tot het null is. Elk product: sku (AW-<code>), aw_sku, rol (product of onderdeel), titel_en, omschrijving_en, merk (Ancient Wisdom), ean, inkoop (excl. btw), adviesprijs, prijs_kadoly, verzending_klant, voorraad, levertijd, gewicht, maten, materiaal, herkomst, beelden, categorie, hoek, subcategorie, keur {ok, score, label (aw-top of aw-mid), marge, marge_bak, vraag}. De eerste pagina heeft ook pakketten: [{ slug, naam, voor, verhaal, vraag, link, prijs, los, besparing, verzending_klant, levertijd, regels: [{ sku, naam, aantal, los, beeld }] }].
1. Import elke nacht (na 05:30 UTC, dan is de keuring van die nacht klaar). Alleen wat in de feed staat is te koop; een AW-product dat er niet meer in staat gaat offline (niet verwijderen). rol onderdeel: importeren maar verborgen, alleen als regel van een pakket te koop.
2. Titel en omschrijving zijn Engels: vertaal naar goed Nederlands. Niets verzinnen: geen genezende of spirituele beloftes die niet in de Engelse tekst staan, geen "geneest", "beschermt tegen", "verlaagt stress". Zet de zoekterm uit keur.vraag.term vooraan in de titel als die past (bijv. "Palo santo, 1 kg eerste kwaliteit"). Materiaal, maten en herkomst als lijst bovenaan.
3. Prijs = prijs_kadoly (de adviesprijs van AW, incl. btw). Geen eigen opslag. Verzending = verzending_klant (€ 6,95 per bestelling, één keer per bestelling, ook als er meer AW-producten in zitten), zichtbaar bij de prijs zoals bij de rest van Kadoly.
4. De hoek: één nieuwe categorie "Rust & ritueel" (/categorie/rust-ritueel) met de subcategorieen uit het veld subcategorie (Edelstenen en kristallen, Klankschalen en trommels, Wierook en salie, Aromatherapie, Kaarsen, Bad en lichaam, Thee, Sieraden met edelsteen, Tassen en kleding, Tarot en pendels, Beelden en decoratie). Bovenaan de hoek de pakketten, daaronder de losse producten. Apart van de rest: niet in het hoofdmenu, niet in "Ook populair", niet op de homepage en niet bij de andere categorieen. Wel: een link "Rust & ritueel" onderaan de site (footer), in de zoekresultaten als iemand ernaar zoekt, en op de eigen categoriepagina's. Kop van de hoek: "Rust & ritueel: edelstenen, klankschalen, wierook en salie, in 4 werkdagen bezorgd".
4b. Pakketten uit de feed: elk op kadoly.com/pakket/<slug> (zelfde opzet als de andere pakketten: één prijs, de regels met naam en losse prijs, "los € X, in het pakket € Y", foto's van de regels, één knop "Pakket in mandje" die de regels als één pakketregel in de wagen zet). Een pakket dat niet meer in de feed staat gaat offline. Bij afrekenen gaan de regels als gewone AW-regels naar /api/dp?op=aworder.
5. Google Shopping (google-shopping-nl.xml): elk product met rol product en elk pakket. g:gtin = ean als die er is (pakket: g:identifier_exists = no), anders g:identifier_exists = no; g:brand = Ancient Wisdom; g:product_type = categorie (pakket: Rust & ritueel > Pakketten); g:custom_label_0 = keur.label (pakket: aw-pakket); g:custom_label_1 = keur.marge_bak; g:custom_label_2 = rust-ritueel. Prijs = prijs_kadoly, verzending 6,95.
6. Clickmind: zelfde cm.js-meting als de rest; zet op elke AW-pagina data-hoek="rust-ritueel" zodat de proef de hoek apart kan tellen.
7. Een betaalde order met AW-producten: POST https://gids.kadoly.com/api/dp?op=aworder (X-Lus-Key) met { order_id, klant: { naam, email, telefoon, adres1, adres2, plaats, postcode, land }, regels: [{ sku, aantal }] }. Het antwoord zegt of het mandje bij AW klaar staat. Een gemengde order (AW en andere leveranciers) splits je: alleen de AW-regels hierheen.
Test: open op een telefoon /categorie/rust-ritueel, /pakket/rookritueel-set en een losse klankschaal. Titel Nederlands, prijs gelijk aan de feed, verzending € 6,95, de hoek staat niet in het hoofdmenu en niet op de homepage. Zet het pakket in de wagen en reken af tot de betaalpagina (niet betalen): totaal = pakketprijs + 6,95. Meld per punt klaar of niet.

TAAK X — EERST, VANDAAG (19 nov 2026, Henkjan: "Ja doe dat vraag dat ."): geen naakt of intieme lichaamsdelen op kadoly.com
Whop (Meta) keurde twee Kadoly-advertenties af met "Explicit sexual content": op de landingspagina staan bij de aanbevolen producten artikelen in de vorm van blote geslachtsdelen en borsten. Blijft dat zo, dan kan Meta ook de 14 advertenties afkeuren die nu lopen, en uiteindelijk het advertentieaccount.
1. Haal deze producten uit de shop (niet meer zichtbaar, niet in zoeken, aanbevelingen, "Ook gekozen", categorieën, sitemap, Merchant-feed en RSS): oc_4174004500398081 ('Laten We Naakt Gaan' plaque), oc_4174004682178562 (tegel 'All Bums'), oc_4174004630552578 (ovaal lichaamslijn), oc_4174004631650305 (ovaal vrouwen lijntekening), oc_4174004638973955 (ovaal kunst voor vrouwen), oc_4174004632600578 (ovaal lijntekening), oc_4174004630306818 (ovaal lijn kunst), oc_4174004463386625 en oc_4174004492648449 (posters lijntekening dama).
2. Bekijk daarna de foto's van alle producten van Label2X, by Vivi en ScandiArt en van alle tegels, posters, kaarsen, vazen en sleutelhangers. Alles wat een bloot lichaam, billen, borsten of geslachtsdelen laat zien, of die vorm heeft, gaat er op dezelfde manier uit. Twijfel = eruit.
3. Zet een vaste regel in de import van Orderchamp en Droppery: zulke producten komen er nooit meer in (op titel en op categorie, plus een lijst met ids die je met de hand aanvult).
4. Test: open https://kadoly.com/product/oc_4174004461895681?lang=nl (muursticker puntjes, een van de afgekeurde) en drie andere productpagina's van Label2X op een telefoon. Bij de aanbevelingen en "Ook gekozen" staat niets meer van het bovenstaande. Zoek in de shop op "naakt", "bums" en "dama": geen resultaat.
5. Meld in één zin hoeveel producten eruit gingen, met hun ids. De campagne-lus (go.kadoly.com) filtert ze al sinds 19 nov (lib/shopgevoelig.js); stuur nieuwe ids ook naar Henkjan, dan komen ze daar ook in.

TAAK Y — Prijslijst volledig inlezen (17 nov, nog maar deels gedaan)
Lees https://go.kadoly.com/api/shop/prijslijst elke nacht helemaal in (prijs_nieuw = productprijs zonder verzending). Op 19 nov stonden nog de oude prijzen bij onder meer de rietdiffuser (18,45 in plaats van 24,45), de babydeken (26,35 in plaats van 35,95) en de eiken snijplank (109,29 in plaats van 131,05). Test: die drie tonen op kadoly.com de nieuwe prijs. Meld hoeveel rijen je bijwerkte en hoeveel er nog openstaan.

TAAK 0 — Afrekenpagina: de lekken die er nu in zitten (eerst doen)
Gemeten 22 oktober: 6 bezoekers op de afrekenpagina, 0 betalingen gestart. Gast-afrekenen werkt al (account is een vinkje, goed zo). Wat er wel mis is, op /shop/checkout/<id>:
1. Adresvelden zonder autocomplete: f-name, f-street, f-zip, f-city, f-country en f-phone hebben geen autocomplete- en geen name-attribuut. De browser vult dan verkeerd in; bij een echte test kwam de postcode in "Straat + huisnummer" en een andere postcode in "Postcode". Zet autocomplete="name", "address-line1", "postal-code", "address-level2", "country" en "tel", inputmode="numeric" waar het past, en geef elk veld een name.
2. Postcode + huisnummer eerst, straat en plaats vullen zich vanzelf (PostcodeAPI of PDOK, gratis). Controleer dat Straat een huisnummer bevat en dat de postcode 4 cijfers + 2 letters is, met een duidelijke melding bij het veld, niet pas na Betalen.
3. Taal: een cookieloze aanvraag geeft Engels (lang="en", "Pay", "Price summary"), en Henkjan kreeg zelf ook de Engelse versie. De knop Naar afrekenen linkt zonder lang. Neem de taal van de productpagina mee (?lang=nl in de link, of uit de sessie) en val voor NL-bezoekers terug op Nederlands. Ook de productnaam op de afrekenpagina in het Nederlands (nu "3D DIY House Kit The Green Grocery for Craft Lovers" terwijl de advertentie en productpagina Nederlands zijn).
4. "Bewaar dit adres" en "Maak dit mijn standaardadres" staan vooraf aangevinkt, ook voor een gast zonder account. Alleen tonen als iemand een account maakt of ingelogd is, en dan niet vooraf aangevinkt.
5. Betaalknop: "Betaal €28,99 met iDEAL" in plaats van "Pay", en op mobiel ook onderaan, na de betaalmethode, in beeld (sticky). Nu staat Betalen in het overzicht bovenaan, vóór het formulier.
6. "Kortingscode?" naast de betaalknop laat mensen weggaan om een code te zoeken. Klein onderaan zetten of alleen tonen als iemand via een link met code komt.
7. Apple Pay en Google Pay toevoegen (bij Mollie of Stripe een vinkje); op mobiel de snelste route.
8. Vertrouwen bij de knop: "14 dagen bedenktijd, gratis retour" (staat nu alleen elders), "Vragen? WhatsApp" en de review-score als die er is.
9. Wie zijn e-mail invult maar niet betaalt: na 1 uur één herinneringsmail met de winkelwagen en een link terug (alleen als hij afrekenen startte; afmelden kan).
10. Meten: de afrekenpagina meldt nog geen betaalstart (TAAK 1). Zonder die melding zien we niet of mensen bij Betalen, bij de bank of bij het formulier afhaken.
Test op een telefoon in een privévenster: https://kadoly.com/product/oc_4174004346978305?lang=nl&hj=test1020, Naar afrekenen, laat de telefoon het adres invullen en controleer dat alles in het goede veld staat en de pagina Nederlands is.

TAAK 1 — Afrekenmeldingen (belangrijkste)
1. Download https://keuzehulp.best/api/shop/babita (yoors-shop-conversies.php, versie 2) en zet hem in de shop. Bestaat er al een oudere ShopConversies-klasse: vervang die.
2. Roep aan:
   - ShopConversies::onthoud($_GET) op elke pagina, vóór er uitvoer is;
   - ShopConversies::winkelwagen() als iets in de winkelwagen gaat (staat er waarschijnlijk al);
   - ShopConversies::afrekenen() als de afrekenpagina opent;
   - bij "betalen": $kenmerk = ShopConversies::voorOrder(); sla $kenmerk op bij de order (eigen kolom of JSON-veld), en roep ShopConversies::betaalStart($orderId, $bedrag, $kenmerk, $methode) aan;
   - als een betaling mislukt, wordt afgebroken of verloopt: ShopConversies::betaalMislukt($orderId, $kenmerk, $methode, $reden);
   - op de ENE centrale plek waar een order de status betaald krijgt (de webhook of statusafhandeling van de betaalprovider), voor ELKE methode, ook iDEAL: ShopConversies::betaald($orderId, $bedrag, $kenmerkUitDeOrder, $methode). Niet alleen in de PayPal-code.
   In een webhook is er geen cookie: geef altijd het kenmerk mee dat bij de order is opgeslagen.
3. Test: open https://kadoly.com/shop/?hj=test1020, leg een product in de winkelwagen, open afrekenen, start een iDEAL-betaling en breek die één keer af en rond die één keer af. Binnen het uur moet op ${lekLink || 'de lekkenpagina'} bij afrekenen, betaling gestart, mislukt en betaald een tijd van de laatste melding staan.

TAAK 5 — Bestellingen in de datapagina
De datapagina https://kadoly.com/shop/api/lus-feed (header X-Lus-Key) geeft producten, maar "orders" is leeg. Vul "orders" met alle bestellingen van de laatste 30 dagen, ook onbetaalde, met: order_id, created_at, paid_at, product_id, quantity, amount, hj (het opgeslagen kenmerk), status (paid, open, expired, cancelled, refunded) en payment_method. Geen naam, e-mail of adres. Klaar als https://keuzehulp.best/api/shop/feedcheck bij "bestellingen" meer dan 0 laat zien.

TAAK 6 — Productgegevens voor Google Shopping
Zet op elke productpagina volledige JSON-LD van het type Product met: name, image, description, brand, sku (het product-id), offers met price, priceCurrency EUR, availability, url, shippingDetails (verzendkosten naar NL en levertijd in dagen) en hasMerchantReturnPolicy (14 dagen, NL). Dan kan Google prijzen zelf bijwerken en verzending en retour bij de producten laten zien. Controleer één pagina met https://search.google.com/test/rich-results .

TAAK 7 — Sitemap: alleen nog controleren
/sitemap.xml werkt en staat in robots.txt. Controleer dat alle productpagina's (https://kadoly.com/product/<id>?lang=nl) erin staan met lastmod, en dat nieuwe producten er vanzelf bij komen.

TAAK 8 — Productpagina die mensen vasthoudt
Van de bezoekers via advertenties is maar ${n(tot.aangekomen) ? Math.round(n(tot.echt) / n(tot.aangekomen) * 100) : 4}% een echt mens die blijft (doel 15%). Dezelfde advertentieplekken geven op onze eigen pagina's 33% echte mensen: het lek zit op de productpagina van yoo.rs, niet in het verkeer. Doe dit, en meet vóór en na met PageSpeed Insights (mobiel) en de lekkenpagina:
1. Meten: cm.js meet dit sinds 21 oktober zelf (tabel "Gedrag op de pagina" op de lekkenpagina): pagina geladen, 1 s in beeld, 5/15/30/60/180 seconden gekeken, scrollen 25/50/90%, tik op foto, variant of aantal, bewaren, vergelijken, delen, chat, bundel gezien en bundel-tik, tik op Bestellen/winkelwagen, afrekenknop, winkelwagen- en afrekenpagina, 2 of 4+ pagina's, en of iemand terugkomt. Verander de id's buy-btn, bb-sticky-buy, bundle-card, bundle-go, gal-save en compare-btn niet zonder het te melden; daar haakt de meting op in. Zet op nieuwe knoppen of blokken die je wilt laten meten data-cm="<naam>".
2. Snel: het productblok (foto, naam, prijs, knop) zit direct in de HTML die de server stuurt, niet pas na JavaScript. Eén hoofdfoto van 800 pixels breed, WebP, kleiner dan 80 kB, met fetchpriority="high". Chat, spel, punten, trackers en andere scripts pas laden nadat de pagina zichtbaar is (defer, of na het load-event). Cache de HTML van productpagina's in CloudFront. Doel: eerste inhoud binnen 1 seconde op 4G.
3. Bovenaan precies wat de advertentie beloofde: dezelfde foto en prijs (Uil €9,95), "Gratis verzending bij je eerste bestelling", levertijd als datum ("Vandaag besteld, vrijdag in huis") en een grote knop "In winkelwagen" die onderaan in beeld blijft (sticky).
4. Niets ervoor: geen pop-up, inlogvraag, spel of punten, en geen cookiemuur die de pagina blokkeert (een smalle balk onderaan is genoeg). Geen nieuwsbrief-pop-up in de eerste 30 seconden.
5. Vertrouwen naast de knop: iDEAL-logo, "14 dagen bedenktijd", "verzonden vanuit NL", contact, en echte reviews als die er zijn.
6. Eerlijk prijsanker: "elders €35,50" alleen waar dat gecontroleerd is (veld lokker of de prijsradar).
7. Eén keuze: geen groot menu bovenaan op mobiel; andere producten en de bundel pas onder de knop.
8. Afrekenen zonder account: iDEAL bovenaan, Apple Pay en Google Pay erbij, adres via postcode en huisnummer.
9. Wie terugkomt ziet zijn winkelwagen terug (30 tot 55% klikt binnen 10 minuten opnieuw op de advertentie).
10. Klaar als op de lekkenpagina per uur minstens 60% "pagina geladen", 15% echt mens en 3% tik staat.

TAKEN 10 TOT 15 — De bezoeker helpen met wat hij al deed (gedragseconomie, eerlijk)
Elke dag komen honderden mensen op de shop en laten gedrag achter. Gebruik dat voor henzelf: minder zoeken, minder twijfel, betere keuze. Regels die voor alle zes gelden:
- Alleen echte gegevens. Geen verzonnen aantallen, geen "nog maar 2" tenzij de voorraad echt 2 is, geen aftelklokken, geen nepkorting.
- Niets vooraf aangevinkt dat geld kost. Geen schuldgevoel-knoppen ("Nee, ik wil geen korting"). Alles is met één tik weg te klikken.
- Wat op het toestel van de bezoeker blijft (localStorage of een eigen cookie van yoo.rs) en niet naar een ander gaat, is een functie van de winkel; daar is geen extra toestemming voor nodig. Gaat het naar een derde partij, dan valt het onder TAAK 9.
- Meting: zet data-cm-zicht="<naam>" op het blok (telt als het half in beeld komt) en data-cm="<naam>" op de knop (telt een tik). Gebruik precies de namen hieronder; cm.js en de lekkenpagina tellen ze per uur.

TAAK 10 — Verder waar je was (wie terugkomt, hoeft niet opnieuw te zoeken)
Waarom: na een eerste bezoek is de zoekmoeite het grootste obstakel; wie terugkomt (30 tot 55% klikt binnen 10 minuten opnieuw) wil verder, niet opnieuw beginnen. Een onafgemaakte keuze trekt (Zeigarnik), en wat je al gekozen had, voelt al een beetje van jou.
1. Bewaar in localStorage (sleutel yoors_recent) de laatste 8 bekeken product-id's met tijd, plus gekozen variant en aantal. Geen account of inlog nodig.
2. Bij een volgend bezoek: bovenaan de shop en op elke productpagina, onder de koopknop, een smalle balk "Verder waar je was" met de laatst bekeken producten (foto, naam, actuele prijs). Was er iets in de winkelwagen: "Je winkelwagen staat nog klaar" met één tik naar afrekenen.
3. Is de prijs sinds het vorige bezoek gedaald, zet dat erbij met het echte oude en nieuwe bedrag. Gestegen: gewoon de nieuwe prijs, geen melding.
4. Een kruisje haalt de balk weg en wist yoors_recent.
Meting: data-cm-zicht="verderzicht" op de balk, data-cm="verder" op elk product of de winkelwagenlink erin.

TAAK 12 — Anderen kozen ook (kiezen makkelijker maken)
Waarom: te veel keuze doet mensen afhaken. Wat bezoekers met dezelfde interesse daarna bekeken of kochten, is de beste korte lijst.
1. Bereken elke nacht per product de 4 producten die bezoekers van dat product in dezelfde sessie het vaakst ook bekeken, bewaarden of kochten (bestellingen tellen drie keer zo zwaar). Minimaal 5 gedeelde bezoekers, anders vul je aan met producten uit dezelfde categorie in dezelfde prijsband.
2. Toon ze onder de koopknop als "Wie dit bekeek, koos ook" met foto, prijs en levertijd. Hooguit 4, horizontaal te vegen.
Meting: data-cm="ookgekozen" op elk product in het blok.

TAAK 13 — Zekerheid op het moment van twijfel
Waarom: wie op Bestellen tikt maar niet doorgaat, twijfelt meestal over de totaalprijs, de levertijd of het risico. Verlies weegt zwaarder dan winst, dus haal het risico weg met feiten, niet met druk.
1. cm.js zet in sessionStorage cmSeg = "warm" na een tik op Bestellen of de winkelwagenpagina, en "heet" op de afrekenpagina. Is cmSeg warm en is de bezoeker 20 seconden later niet op afrekenen (of gaat hij terug naar de productpagina), toon dan één keer per sessie een rustig blok bij de knop: totaalprijs inclusief verzending als één bedrag, levertijd als datum ("Vandaag besteld, vrijdag in huis"), "14 dagen bedenktijd, gratis retour" als dat zo is, iDEAL, en "verzonden vanuit NL".
2. Geen pop-up over de pagina, geen extra korting als lokmiddel, geen klok.
3. Laat de hele prijs al op de productpagina zien (inclusief verzending), zodat er bij afrekenen niets bijkomt.
Meting: data-cm-zicht="zeker" op het blok.

Werkwijze: commit per taak met een duidelijke boodschap. Zet nooit sleutels in code of commits. Lukt een taak niet, schrijf dan precies wat er misgaat en ga door met de volgende.`;
}

// 23 nov 2026 (Henkjan: "Maak iets zodat code die taak kan vinden en doorvoert een release doet op tijd iedere nacht ."): de briefing als losse taken
// voor de nachtronde van de winkel (fn/shop.js op=taken). id = letter of nummer van de taak (een dubbele krijgt -2), versie = hash van de tekst
// (zonder live cijfers, dus alleen anders als de taak zelf verandert). Bouwen alleen voor taken van de laatste 10 dagen; oudere taken alleen controleren.
import { createHash } from 'node:crypto';
const MAAND = { jan: 0, feb: 1, mrt: 2, maa: 2, apr: 3, mei: 4, jun: 5, jul: 6, aug: 7, sep: 8, okt: 9, nov: 10, dec: 11 };
export function shopTaken(nu = Date.now()) {
  const kop = [], blokken = [], gezien = {}; let huidig = null, groep = [];
  for (const r of shopPrompt({}).split('\n')) {
    const m = r.match(/^TAAK ([A-Z0-9]+) — (.*)$/);
    if (m) { gezien[m[1]] = (gezien[m[1]] || 0) + 1; huidig = { id: m[1] + (gezien[m[1]] > 1 ? '-' + gezien[m[1]] : ''), titel: m[2].trim(), regels: groep.concat([r]) }; groep = []; blokken.push(huidig); continue; }
    if (/^TAKEN \S/.test(r)) { groep = [r]; huidig = null; continue; } // inleiding van een groep taken: hoort bij de eerstvolgende taak
    if (groep.length) groep.push(r); else if (huidig) huidig.regels.push(r); else if (!/^Stand /.test(r)) kop.push(r);
  }
  let slot = ''; const laatste = blokken[blokken.length - 1];
  if (laatste) { const i = laatste.regels.findIndex(r => /^Werkwijze:/.test(r)); if (i > 0) { slot = laatste.regels.slice(i).join('\n').trim(); laatste.regels = laatste.regels.slice(0, i); } }
  const taken = blokken.map(b => {
    let datum = null; for (const d of b.titel.matchAll(/\b(\d{1,2}) (jan|feb|mrt|maa|apr|mei|jun|jul|aug|sep|okt|nov|dec)[a-z]*\.?(?: (\d{4}))?/g)) { const t = Date.UTC(Number(d[3] || 2026), MAAND[d[2]], Number(d[1])); if (!datum || t > datum) datum = t; }
    const tekst = b.regels.join('\n').trim();
    return { id: b.id, titel: b.titel.slice(0, 140), datum: datum ? new Date(datum).toISOString().slice(0, 10) : null, bouwen: !!(datum && nu - datum <= 10 * 864e5), versie: createHash('sha256').update(tekst).digest('hex').slice(0, 10), tekst };
  });
  return { kop: kop.join('\n').trim(), slot, taken };
}

// Eenmalige opdracht voor Claude Code in de winkelcode: de nachtronde op die computer inrichten (fn/shop.js op=nacht, openbaar, zonder sleutels).
export function nachtOpdracht(basis) {
  return `NACHTRONDE VOOR DE KADOLY-WINKEL (Henkjan 23 nov 2026: "Maak iets zodat code die taak kan vinden en doorvoert een release doet op tijd iedere nacht .")

Dit is een eenmalige opdracht voor Claude Code in de code van de winkel (kadoly.com). Richt op deze computer een nachtronde in die elke nacht om 05:00 UTC (01:00 Curaçao, 06:00 Nederland) zelf draait, zonder dat iemand iets hoeft te plakken.

INRICHTEN (nu, één keer)
1. Zet in de winkelrepo het bestand nachtronde.md met de tekst onder "WAT DE NACHTRONDE DOET" hieronder, letterlijk.
2. Maak een script (scripts/nachtronde.sh, op Windows scripts/nachtronde.ps1) dat in de map van de winkel Claude Code zonder scherm start (claude -p) met de opdracht: "Voer nachtronde.md uit." Geef het de rechten die het nodig heeft om bestanden te wijzigen, tests te draaien, te committen, te pushen en de release te doen; kies de vlaggen met claude --help. Uitvoer naar logs/nachtronde-<datum>.log, en zet logs/ in .gitignore.
3. Plan het script elke nacht om 05:00 UTC met de planner van dit systeem (launchd op een Mac, cron op Linux, Taakplanner op Windows). Zorg dat de computer dan wakker is (een wekmoment, of zeg Henkjan dat de computer aan en ingelogd moet blijven).
4. Schrijf onderaan nachtronde.md hoe de release in dit project gaat: welke opdracht, welke branch, en hoe je daarna ziet dat hij live staat. Weet je dat niet zeker, vraag het Henkjan nu één keer.
5. Het script leest SHOP_FEED_KEY uit de omgeving van de winkel (.env). Zet die sleutel nooit in nachtronde.md, het script, het log of een commit.
6. Draai het script één keer nu met de hand en laat Henkjan zien wat het meldde (stap g). Commit nachtronde.md en het script.

WAT DE NACHTRONDE DOET
a. git pull. Is de werkmap niet schoon of mislukt de pull: niets veranderen, alleen melden (stap g) met de reden.
b. Haal de open taken: GET ${basis}/api/shop?op=taken&vorm=tekst met header X-Lus-Key: <SHOP_FEED_KEY>. Daar staat per taak id, versie en "bouwen" of "alleen controleren".
c. Werk de taken van boven naar beneden af. Lees eerst de code: staat het er al, dan status bestond. Een taak met "alleen controleren" bouw je nooit: staat het er niet, dan status wacht met in één zin wat ontbreekt. Een taak met "bouwen": zo klein mogelijk bouwen, testen (de test uit de taak plus de tests van het project), één commit per taak met "TAAK <id>: <wat>". Faalt de test, probeer één andere aanpak; faalt die ook, zet de taak terug (git revert of reset van alleen die commit), status fout met de reden, en ga door. Heeft een taak iets van Henkjan nodig (een keuze, een account, een sleutel), dan status wacht met de vraag in één zin. Staat er bij een taak "eerder gedaan", pas dan alleen het verschil aan.
d. Begin na 90 minuten geen nieuwe taak meer; wat open blijft komt de volgende nacht.
e. Is er minstens één nieuwe commit: push en doe de release zoals onderaan dit bestand staat. Controleer daarna live: de homepage, een productpagina, de winkelwagen en de afrekenpagina geven 200 en tonen prijzen, en de datapagina (kadoly.com/shop/api/lus-feed met X-Lus-Key) geeft geldige JSON. Gaat er iets mis: zet de vorige release terug en meld release ok false met de reden.
f. Nooit: prijzen zetten die niet uit de prijslijst komen, producten, klanten of bestellingen verwijderen, betaal- of verzendinstellingen wijzigen, sleutels in code, het log of een commit.
g. Meld altijd, ook als er niets te doen was: POST ${basis}/api/shop?op=taken met header X-Lus-Key: <SHOP_FEED_KEY> en content-type application/json:
{"begin":"<iso-tijd>","eind":"<iso-tijd>","taken":[{"id":"L","versie":"<versie uit stap b>","status":"gedaan|bestond|wacht|fout","commit":"<korte hash of leeg>","toelichting":"<één zin: wat en hoe getest, of de reden>"}],"release":{"gedaan":true,"ok":true,"commit":"<hash>","toelichting":"<één zin>"}}
Krijg je geen 200 terug, probeer het één keer opnieuw na een minuut en zet het antwoord in het log.

Henkjan en de andere chats zien de uitkomst in de overdracht van de shop. Komt er een nacht geen melding, dan staat daar een waarschuwing.`;
}
