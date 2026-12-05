# Kadoly adressen: elke dag een verse kopie tot $0,05 per adres

Henkjan, 28 nov 2026: "adressen campagne die start iedere dag opnieuw vers met geleerde en 8 ads met verbeterde creatives tot we op max 5 cent per adres zitten . Zet in dboard."

De dagronde `kadoly-adressen` (lib/rondes.js) voert dit elke dag om 07:17 Nederlandse tijd uit (voor het dagvenster van 08:00). Verander de werkwijze hier, niet in de geplande taak. Chatnaam op het dashboard: `kadoly-adressen`.

## Opdracht van 2 december 2026 (gaat voor alles hieronder dat ermee botst)

Henkjan, 2 dec 2026: "Zorg dat prop ads campagne lerend gaat draaien iedere dag weer met als doel max 0.05 per adres . En bevestigen hooeft niet mailmind moet zorgen dat ze vet veel adressen op haalt en dat ze belooft iets cools te sturen zodat ze in mail kijken ." en "Mailmind moet alles doen mbt de adressen ."

- Deze werkwijze is de vaste dagronde `kadoly-adressen` in lib/rondes.js (02:17 Curaçao = 07:17 NL, vóór het dagvenster). Geen losse geplande taak meer.
- Aanmelden gaat zonder bevestigingsstap (sinds 1 dec). Mailmind (lib/mailmind-adressen.js) doet alles met de adressen: de pagina belooft een cadeautip in de mail (zegels: uitleg `mail`, winactie: zeker `c`), de welkomstmail levert die tip altijd, en Mailmind kiest en leert het onderwerp (klik telt). Stand: https://hjdk-api-henq.vercel.app/api/post?op=mailmind&adressen=kadoly
- De stop van 30 november (oude serie, tafellamp-weekbrief) is hiermee vervangen voor lijn Z. Lijn W (winactie) blijft uit tot lijn Z twee dagen op rij $0,05 per adres haalt; dan W opnieuw vanaf A2 12201178 op stap $0,35.

Wat we weten (28 nov tot 2 dec, PropellerAds `conversions` en eigen telling):
- Zegel B 12199133 (CPA-doel $0,15) is de goedkoopste lijn: 30 nov $0,82 voor 5 adressen ($0,16), 1 dec $0,36 voor 3 ($0,12). Zegel C 12201180 op $0,05 krijgt bijna geen verkeer (win rate 4,8%, 1 dec 784 vertoningen): een lager CPA-doel alleen is geen route naar $0,05.
- Bijna alle adressen komen van twee plekken: 9357307 (zegel 7 van 94 bezoeken, winactie 9 van 227) en 11808959 (zegel 6 van 38, winactie 8 van 42). Ruim 900 andere plekken gaven samen bijna niets.
- Op de zegelpagina wint kop d "Pak je 3 gratis spaarzegels" (4,4%) en knop b "Pak mijn 3 zegels" (4,1%); stap "eerst knop, dan veld" (2,4%) en de korte uitleg blijven.
- Rekensom naar $0,05: bij $0,007 per klik is $0,05 per adres 14% aanmelding per bezoek. Dat haalt alleen een plek als 11808959 (15,8%). De route is dus: geld naar de bewezen plekken, de rest eruit, en de pagina beter (de Mailmind-belofte is de nieuwe proef).

Lijn Z+ (goede plekken, vanaf 3 dec): elke dag naast de Z-kopie een kopie met een witte lijst van alleen de plekken die in de eigen telling (winstand `zegelProef.gezien.plek` en `proef.gezien.plek`, veld mail) minstens 1 adres gaven, met `set_campaign_zones` (witte lijst), CPA-doel $0,15, dagbudget $5. Een plek gaat van de witte lijst af zodra hij $0,15 kostte zonder adres. Een plek uit de gewone Z-kopie die een adres geeft, gaat de volgende dag erbij.

## Lijnen

Een lijn is een soort adrescampagne op PropellerAds (NL, iPhone, In-Page). Elke lijn heeft per dag precies één lopende campagne: de kopie van vandaag.

| Lijn | Landt op | Naam begint met | Stand 28 nov |
|---|---|---|---|
| W, winactie Bureau set | winactiepagina | `[In-Page] KADOLYWIN PAKKET Bureau set winactie` | A2 12201178, CPA-doel $0,75, 08-23 NL; ook 12195955 (SHOP-LUS ... winactie C, $0,10) hoort hierbij |
| T, winactie tafelhaard | winactiepagina met tafelhaard | `[In-Page] SHOP-LUS WONEN Tafelhaard Zand winactie` | 12190717, CPA $0,01 sinds 26 nov |
| Z, spaarzegels | zegelpagina | `[In-Page] KADOLYWIN ZEGEL` | B 12199133 ($0,15) loopt; C 12201180 ($0,05) zonder volume: stoppen zodra de eerste Z-dagkopie loopt |
| Z+, goede plekken | zegelpagina | `[In-Page] KADOLYWIN ZEGEL PLUS goede plekken` | nieuw vanaf 3 dec, witte lijst |

Dagbudget per kopie: Z $5, Z+ $5 (W $10 en T $5 alleen als ze weer aan mogen, zie boven). Samen nooit meer dan het testbudget SHOP-LUS ($20 per dag per saldo, tool `budget_stand`). Harde grenzen uit CLAUDE.md gelden altijd.

## Bodtrap

Stappen voor het CPA-doel: $0,75 > $0,50 > $0,35 > $0,25 > $0,15 > $0,10 > $0,05. Lijn T staat al op $0,01 en blijft daar zolang hij adressen geeft.

Per lijn, op de cijfers van gisteren (kopie van gisteren; zie Meten):

- 5 of meer adressen: een stap omlaag.
- 2 tot 4 adressen: zelfde stap.
- 0 of 1 adres bij $1 of meer kosten, of minder dan $0,50 uitgegeven (geen volume): een stap omhoog, nooit boven $0,75.
- $3 of meer kosten zonder één adres: die lijn krijgt vandaag geen kopie; melden.
- Twee dagen op rij $0,05 of minder per adres met 5 of meer adressen: doel gehaald. De lijn blijft dagelijks vers op die stap; meld het één keer met de cijfers.
- Kost een lijn twee dagen op rij meer dan 3 keer zoveel per adres als de goedkoopste lijn en meer dan $0,50: geen kopie meer; melden.

## Kosten per plek (Henkjan 28 nov 2026: "Ben jij ook zo dom met de kosten als andere site of doe jij beter ?")

Les van 25 tot 28 november: $11,84 voor 20 adressen ($0,59 per adres). Alle 20 adressen kwamen van 11 plekken (zones), die samen $5,63 kostten ($0,28 per adres). Ruim 900 andere plekken kostten $6,21 (52%) zonder één adres. De bodtrap keek alleen naar het totaal per campagne; geen regel keek naar wat elke plek kost tegen het doel per adres.

- Clickmind haalt elk uur een plek weg zodra die vandaag $0,05 kostte zonder adres, of $0,02 bij een klikprijs van twee keer het midden (lib/leer.js, `doelPerAdres` in `mm:instelling`). Elke kopie moet daarin staan, anders werkt de regel niet voor die kopie.
- Plekken met een adres in de eigen telling (winstand `proef.gezien.plek` en `zegelProef.gezien.plek`, veld mail) blokkeer je nooit, ook als PropellerAds daar 0 conversies telt: 9357307 gaf volgens PropellerAds geen adres in A2, maar wel 6 in de eigen telling.

## Meten (gisteren, per campagne)

1. Kosten: `api_get /adv/statistics?tz=%2B0000&day_from=<gisteren> 00:00:00&day_to=<gisteren> 23:59:59&group_by[]=campaign_id&campaign_id[]=...` (veld `spent`).
2. Adressen, eigen telling (gaat voor PropellerAds): `https://hjdk-api-henq.vercel.app/api/shop?op=winstand&k=<ids met komma>` > `campagnes[id].adressen`. Telt sinds de start van die campagne; een kopie loopt één dag, dus dat is de dag.
3. Kosten per adres = kosten / eigen adressen.
4. Per advertentie: `creative_stats` (gisteren) en in winstand `proef.gezien.advertentie` (winactie) of `zegelProef.gezien.advertentie` (zegel): bezoek, tik, mail per banner-id.

## De kopie maken

1. Lees eerst `https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=bij&project=kadoly` en de briefing `https://hjdk-api-henq.vercel.app/api/mm/briefing?medium=propeller&project=kadoly&doel=aanmelding`. Kijk de landing na op de uitkomstpoort: `/api/mm?op=stuk&poort=<doel-URL>`. Staat daar `dicht: true`: geen kopie, melden.
2. Behoud de 6 beste advertenties: meeste eigen adressen (mail), dan aanmeldingen per bezoek, dan CTR. Geen advertentie met prijs, levertijd of kale productnaam.
3. Maak 2 nieuwe, elk met `beeld_van` de beste advertentie en een knoptekst:
   - native: een variant op de beste tekst, met de kop of knop die op de landing het best scoort (winstand: `proef.factoren.kop` en `knop`, of `zegelProef`);
   - trend: wat de laatste 14 dagen bij ons het best liep volgens de briefing.
   Titel hoogstens 30 tekens, omschrijving hoogstens 40, gewoon Nederlands, geen gedachtestreepjes, geen prijs, geen levertijd.
4. `kopie_met_verse_creatives` met `campaign_id` = de kopie van gisteren, `behouden_ids` = de 6, `nieuwe_creatives` = de 2, `cta` = de knop van de beste (hoogstens 15 tekens, PropellerAds weigert langer met een 400; 5 dec: "Pak mijn zegels", ook als `button_text` bij de 2 nieuwe), `bod_van_bron` true, `doel` 8. Naam: dezelfde lijnnaam met `CPA-doel <stap> | <datum> | kopie <bron> | dagkopie 6 beste + 2 nieuw`.
5. Bod en budget op de kopie: `update_campaign` met `rate` = de stap, `daily_limit` volgens de tabel (PropellerAds eist minstens $10 per dag, $5 geeft een 400: laat het op $10, de uitgave blijft door het bod en de witte lijst klein), `total_limit` 30, en `toestemming_henkjan`: `Henkjan 28 nov 2026: "adressen campagne die start iedere dag opnieuw vers met geleerde en 8 ads met verbeterde creatives tot we op max 5 cent per adres zitten" en 27 nov 2026: "Ja B"`.
5b. Plekken eruit vóór de start: lees `api_get /adv/statistics` over de laatste 3 dagen met `group_by[]=zone_id` voor alle Kadoly-adrescampagnes (twee pagina's van 500, `order_by=spent` loopt van laag naar hoog). Elke plek die samen $0,02 of meer kostte zonder adres (PropellerAds `conversions` 0 en geen mail in de eigen telling) gaat met `zones_erbij_uitsluiten` op de kopie.
5c. Doel per adres op de kopie: lees `https://hjdk-api-henq.vercel.app/api/mm/instelling`, neem `doelPerAdres` over, zet de nieuwe id erbij op 0.05, haal de gestopte voorganger eruit en schrijf de hele lijst terug met `/api/mm/instelling?j={"doelPerAdres":{...}}` (j vervangt het hele veld; laat de ids van andere projecten, zoals TK, staan).
6. Zegelkopie: zet hem in de zegelroute, anders landt hij op de winactie: `https://hjdk-api-henq.vercel.app/api/shop?op=zegelcamp&id=<nieuwe id>`.
7. Doel vastzetten: `/api/mm?op=stuk&campagne=propeller:<nieuwe id>&doel=aanmelding`.
8. Voorganger(s) stoppen zodra de kopie status 6 heeft en alle 8 advertenties goedgekeurd zijn (`api_get /adv/campaigns/<id>`: `status` 6, `creatives[].policy_status` 2): `update_campaign status stop` (met `opvolger_lager_bewust: true` als de kopie lager biedt). Nog in de keuring: plan met `send_later` over 45 minuten een vervolg in deze sessie dat stap 8 doet. Bij lijn W stopt ook 12195955 zodra de eerste W-dagkopie loopt.
9. Zet de 8 advertenties van elke kopie (6 oud, 2 nieuw) op een voorstel voor Henkjan: `/api/mm?op=voorstel&j=<JSON>` geeft `/voorstel?id=<id>`. Henkjan vroeg op 28 nov zelf om elke dag 8 ads met verbeterde creatives, dus de 2 nieuwe gaan meteen mee; zegt hij "eerst zien", dan wacht de kopie voortaan op zijn ja op het voorstel.

## Melden

- Elke dag ook de Mailmind-stand lezen (`/api/post?op=mailmind&adressen=kadoly`) en in het werklog zetten: aanmeldingen per bron, geopend, klik en welk onderwerp wint.

- Dashboard, stand van chat `kadoly-adressen`: per lijn gisteren kosten, adressen, kosten per adres, het nieuwe CPA-doel, en de afstand tot $0,05. `wacht: []` tenzij er iets op Henkjans ja wacht. `toon`: de voorstellink van stap 9.
- Output per kopie: `zet={"project":"kadoly","output":{"wat":"...","intentie":"kosten per adres naar $0,05","metriek":"kosten","richting":"omlaag","drempel":0.05,"verwacht":"...","oordeel":"<morgen>","link":"https://hjdk-api-henq.vercel.app/api/shop?op=winstand"}}`.
- Werklog: `/api/mm/handover?log=<per lijn: gisteren kosten, adressen, per adres; vandaag kopie id, stap, welke 2 nieuw>&wie=kadoly-adressen`.
- Geld: de kosten van gisteren komen vanzelf uit de uurwacht.
- Geen bericht aan Henkjan bij een gewone dag; wel bij doel gehaald, een lijn zonder kopie, of een fout.
- OVERDRACHT-YOORS-SHOP.md alleen bijwerken als de werkwijze verandert (een push kost een build).

## Nooit

- Geen campagnes buiten deze drie lijnen aanraken. Niet in bulk herstarten.
- Geen conversie-postback wijzigen. Geen nieuwe landing.
- Hooguit één nieuwe poging bij een fout, daarna melden.
