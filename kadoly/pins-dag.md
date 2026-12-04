# Kadoly pins: elke dag minstens 20, lerend

Henkjan 2 dec 2026: "Ga weer pinnen en optimaliseer per dag maak ONO daarvoor minimaal 20 pins taktisch lerend per dag dus iedere dag NIEUWE ONO lerend van de vorige dagen."

Dit vervangt de oude regel "week 1 en 2 hooguit 3 pins per dag" uit OVERDRACHT-KADOLY-SOCIAL.md. De ronde `kadoly-pins` (lib/rondes.js, 06:17 Curaçao) volgt dit bestand.

## Vast

- Account: Pinterest kadolyshop, Zernio account_id `6afb8a5d86e8bb18f844fc95`. Borden: Sieraden 271060540011940606, Wonen en decoratie 271060540011940607, Cadeau-ideeën 271060540011940609, Hobby en creatief 271060540011940610.
- Alleen Nederlandse Kadoly-pins van deze ronde. Uitzondering sinds 3 dec 2026 (Henkjan: "27 boekenpins doen we weer wel niemand heeft daar laast van", opdracht 8a5or7, project content): de Engelse boekpins van stockingbooks.com die in het boekenpinlogboek staan (`/api/bs?op=pinlijst`) blijven op dit account, tellen mee voor de dagruimte en haal je NIET weg; de schakelaar `/api/bs?op=pinschakel` staat sinds 4 dec 2026 op aan. Een ontbrekende logregel of onbekende publicatiestatus is geen bewijs dat een Engelse pin ongeautoriseerd is. Controleer eerst post-ID, actuele toestemming en oorspronkelijke eigenaar; verwijder/annuleer geen goedgekeurde boekplanning op basis van de oude stopregel. Deze ronde maakt geen tweede boekbatch. Pinlog is geen livebewijs: lees de providerstatus, zonder uitgaande testklik.
- Link direct naar de pagina, geen doorstuurlink: product `https://kadoly.com/product/<pid>?lang=nl&utm_source=pinterest&utm_medium=social&utm_campaign=pin-<JJMMDD>-<nr>&utm_content=<pid>`, gids `https://gids.kadoly.com/<pad>?utm_source=pinterest&utm_medium=social&utm_campaign=pin-<JJMMDD>-<nr>`. cm.js meet de landing.
- Beeld 1000x1500: `https://go.kadoly.com/api/shop/beeld/<pid>/g.jpg?s=gids` (product) of het eigen gidsbeeld. Elk beeld uniek; nooit hetzelfde product binnen 14 dagen.
- Titel hooguit 100 tekens, zoekterm voorop (Pinterest is een zoekmachine), geen hashtags, geen gedachtestreepjes. Beschrijving 1 tot 2 zinnen: voor wie, waarom, één feit (maat, materiaal, levertijd voor kerst).
- Posten: Zernio `call_tool` `posts_create_post` met `platformSpecificData` {boardId, title, link}, gepland over de dag (07:00 tot 23:00 Curaçao, ongeveer elk uur één), niet allemaal tegelijk.
- Producten alleen uit de lijst met minstens €8 marge per order (actie b51nye) en leverbaar; liefst met levering vóór kerst. De lijst staat live op `https://hjdk-api-henq.vercel.app/api/shop?op=margekaart` (beschermde host, veld `eerstekeus`; `&merk=glam` per merk). Een product dat daar onder `stap4` staat met advies `geen promotie` krijgt geen pin.

## Mix per dag (start; het leren verschuift dit)

- 12 productpins (sieraden, wonen, cadeau), elk een ander product.
- 6 gidspins naar gids.kadoly.com (vergelijkingen: bijzettafel, lantaarn, parelketting, tafellamp, enz.).
- 2 seizoenspins (kerstcadeau voor haar, hem, collega; laatste besteldag).
- Kerstgidsen sieraden en cadeaus voor haar (taak ydrbm3, OnO bw842b, live 3 dec): van 4 tot en met 20 december gaan minstens 3 van de 6 gidspins naar deze 10 pagina's, elke dag andere, bord Sieraden of Cadeau-ideeën, met de laatste besteldag in de beschrijving: /kerstcadeau-vrouw-onder-30, /moissanite-sieraden, /ketting-met-hartje, /sieraad-met-edelsteen, /kerstsieraden, /parel-oorbellen, /creolen, /oorknopjes, /haarclip-cadeau, /enkelbandje. Beeld: het eigen gidsbeeld `https://gids.kadoly.com/beeld/<slug>.jpg` of de eerste keus van de pagina. Een pagina die 410 geeft (minder dan 4 producten) of noindex heeft, sla je over.

## Bestemming controleren (groei-account, 3 december 2026)

Neem vóór nieuwe planning de bestaande controle uit taak-social stap5a over. Lees de exacte gekozen SKU via `https://hjdk-api-henq.vercel.app/api/gids?op=pagina&u=%2Fproduct%2F<SKU>%3Flang%3Dnl`. Het buitenste HTTP200 is geen bewijs. Alleen `status:200` én `productBestemming.status:passend` laten deze controle slagen: eigen productpad en serverformulier naar `/checkout/<dezelfde SKU>`. Een200categoriepagina, andereSKU,404, fout of onbekend niet vrijgeven. Bij een oudere API zonder dit veld: controleer hops/eindpad en exactSKU-formulier zelf, anders onbekend.

Bewaar post-ID, SKU, controlemoment, bron en uitkomst bij de bestaande plaatsing. Voer dit ook voor reeds geplande slots uit in de bestaande pinronde, zonder tweede planning. Een kandidaat die niet slaagt, wordt niet als geldig afgevinkt; vervanging alleen binnen bestaande goedgekeurde vorm/voorraad/marge, geen willekeurige andere bestemming. Lees de echt opgeslagen Pinterest-link terug als de provider hem toont. Beeld-SKU en een berekende link bewijzen die opgeslagen bestemming niet. Ontbreekt dit providerbewijs, noteer het afzonderlijk.

Voor gidsen blijft de controle op eigen URL200, canonical en indexeerbaarheid gelden. Exact productformulier is uitsluitend voor productpins. Daarna blijven voorraad, marge, materiaal, levertijd en beeldcontrole nodig; serverbewijs is geen mobiele zichtbaarheid of werkende betaling. Geen echte trackinglink openen, geen mandje of aankoop nabootsen. Aantallen, ritme, campagnes en bestaande20slots ongewijzigd.

## Briefing aansluiten op bestaand werk (groei-account, 3 december middag)

Lees eerst de actuele centrale afspraken via `https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=leerprompt`. De centrale bron bevat Content compounding en Never work twice; onderstaande stap voegt uitsluitend de ontbrekende Kadoly-uitvoering toe, geen tweede beleid of extra ronde.

Vóór nieuwe content in stap4/5: zoek dezelfde vraag, landingspagina en familie in de bestaande pinactie, social-log, Clickmind en gids/redactie-overdracht. Zelfde onderwerp al in productie: sluit aan bij die eigenaar en gebruik zijn bronversie. Actueel afgerond werk hergebruiken; alleen aantoonbaar ontbrekende delta maken. De20slots blijven samen20, een variant is geen extra publicatie boven de goedgekeurde planning.

- Lees de bestaande Clickmind-briefing `https://hjdk-api-henq.vercel.app/api/mm?op=briefing&medium=pinterest&project=kadoly&doel=koop&vorm=json`, met `familie=<bestaande familie-id>` zodra bekend. Gebruik de eigen bron- en meetvensters; voorlopige kliklessen zijn geen verkoopbewijs. Kies maximaal3relevante lessen, niet opnieuw volledige research doen.
- Hergebruik actuele SEO- én LLM-dekking uit ZICHT/DemandRadar en de bestaande gidsbron. De gidsronde heeft deze al opgehaald: lees de bron/verwijzing voordat je opnieuw meet of koopt. `https://hjdk-api-henq.vercel.app/api/gids?op=groei&f=json` geeft Google-vensters en AI-dekking apart. Een algemene zoekvraag of oude maandvolume is geen gemeten AI-gat. Ontbrekend of402betekent onbekend; bestaande gidsuitvoerder volgt herstel binnen zijn rechten, geen nieuwe betaalde scan.
- Bewaar bij de oorspronkelijke dagactie, in bestaande situatie/les en de gekoppelde Clickmind-stukken: letterlijke vraag, NL/markt, bron-URL en datum, concreet SEO-gat, LLM-antwoordgat of gemotiveerde niet-toepasbaarheid, eerdere les plus tegenbewijs, gekozen verbetering en bronversie. Verwijs met dezelfde familie-id naar gids/artikel; elke pin houdt zijn eigen post-ID, variant en bestemming. Gebruik het bestaande paspoortveld `familie`; maak geen parallel register en herschrijf oudere registraties niet alsof die bronnen toen bekend waren.
- Registreer vooraf de bestaande dag-/weekraming en meetvensters. Na plaatsing: eigen platform-ID, werkelijke bestemming waar zichtbaar, bronlanding en koop apart; 24u/72u/D7alleen op gelijke leeftijd. Rapporteer per familie wat werkelijk verbeterde, wat onbekend bleef, en wat de volgende bestaande ronde anders doet. Een aangereikte bron is geen bewezen toepassing en een instructie is geen geleverde pin.

Nulmeting bij deze verduidelijking: Clickmind3dec17:45UTC94stukken/91families, voorlopige basis21kliks uit61stukken; dit is een importset, geen totaal van alle platformkliks of aankopen. Vraagopening10stukken/4kliks is een te toetsen aanwijzing, geen winnaar. Google17–23nov7vertoningen tegenover24–30nov3, beide zonder klik. Actuele AI-panelmeting3dec ontbreekt door402; dus geen bewezen nieuw AI-gat. Volgende bestaande pinronde rapporteert één echte bronfamilie met bovenstaande velden en een controleerbare verbetering bij de bestaande dagactie; deze middag maakt geen nieuwe pins.

## Elke ochtend

1. Lees de 3 lessen: `/api/mm/dashboard?vorm=onolessen&project=kadoly&onderwerp=pinterest%20pins`.
2. Meet de pins van de laatste 14 dagen per pin: vertoningen, bewaard, uitgaande kliks (Zernio analytics of `metrics_get_post_metrics` met account_id) en landingen per `utm_campaign` (Clickmind, `/api/shop?op=orgstand`). Groepeer per soort (product, gids, seizoen), per bord, per titelvorm en per uur.
3. Beoordeel de actie van 7 dagen terug (outputregie actie evalueer): voorspelling tegen werkelijk, les. Een les noemt een getal ("gidspins geven 3x zoveel uitgaande kliks per vertoning als productpins").
4. Staat er al een pinsactie voor vandaag (de eerste is a70m93, voor 3 december, gemaakt op 2 december), werk die bij en maak geen tweede. Anders: maak de nieuwe actie van vandaag (zet output, project kadoly) met titel "Pinterest <datum>: 20 pins, <wat er anders is dan gisteren>", wat (de mix en de proef van vandaag, één ding tegelijk veranderen), intentie, link https://www.pinterest.com/kadolyshop/, werkMinuten, facilitair ["distributie","clickmind"], situatie (binnen: de cijfers van stap 2; buiten: wat Pinterest zelf adviseert, met bron), les met onderzoek en 2 bronnen. Daarna de voorspelling (outputregie actie voorspel) met meetmoment over 7 dagen, eenheid "uitgaande kliks naar kadoly", en een tweede getal in de onderbouwing: verwachte aankopen.
5. Tel eerst wat er voor vandaag al gepland staat: Zernio `posts_list_posts` met `tags=pins-<JJMMDD>` (elke pin krijgt tags `kadoly`, `pins-<JJMMDD>` en zijn soort, en `external_id` `kadoly-pin-<JJMMDD>-<nr>`). Vul alleen aan tot het aantal van vandaag in de verhouding 12/6/2; nooit dubbel. Maak en plan de pins. Lees ze terug in Zernio (status Scheduled of Published).
6. Werklog `/api/mm/handover?wie=kadoly-pins&log=<pins gisteren, vertoningen en uitgaande kliks per soort, les, wat vandaag anders>`.

## Beslisregels

- Een soort, bord of titelvorm die na 60 pins minder dan de helft van het gemiddelde aan uitgaande kliks per vertoning haalt: aandeel halveren.
- Een vorm die na 40 pins 2x het gemiddelde haalt: aandeel verdubbelen (binnen de 20 tot 30 per dag).
- Meldt Pinterest spam, een blokkade of een sterke daling van vertoningen na het opvoeren: terug naar 10 per dag en melden.
- Rem (Henkjan via OnO a70m93, 3 dec 2026; Tailwind raadt nieuwe accounts 3 tot 5 verse pins per dag aan, 20 is een bewuste proef): vergelijk elke ochtend de pins van de laatste 7 dagen met de 7 dagen daarvoor. Dalen de vertoningen per pin of de uitgaande kliks per pin met meer dan 25%, dan niet opschalen boven 20 en de dag erna 15 pins (zelfde verhouding); twee keer achter elkaar een daling: 10 per dag. Pas weer naar 20 als beide 7 dagen niet meer dalen.
- 3 december: de eerste 20 pins (12 product, 6 gids, 2 kerst) zijn op 3 december 01:04 UTC al ingepland door de uitvoerder van a70m93; de ronde van 06:17 vult niet aan maar meet en registreert alleen.
- Geen geld, geen advertenties, geen nieuwe borden zonder eerst tonen.
