# Kadoly gratis vermeldingen: titels met de zoekterm voorop

Henkjan, 28 nov 2026: "Optimaliseer GMC gratis zodat meer verkeer ." en "Kijk ook naar demandradar en zoek woorden uit de longtail waar we mee kunnen scoren ?"

Code `lib/gmctitel.js`, titels in `data/kadoly-gmc-titels.json`, zoekwoorden in `data/kadoly-zoekwoorden.json`, test `node scripts/test-gmctitel.mjs`.
De aanvullende bron Kadoly titels (Merchant Center 5876502305, bron 10802261974, eerst in de regel) haalt elke nacht `https://keuzehulp.best/api/shop/gmctitels.csv` op.

## Proef

- Arm b (vaste helft op het product-id, `arm(id)`) krijgt een nieuwe titel, arm a houdt de winkeltitel en is de controle.
- Start 29 nov met 152 producten (op voorraad, geen variant, marge minstens EUR 5). Oordeel 13 dec op `/api/shop?op=gmctitels&vorm=stand`: gratis vertoningen en kliks per 100 producten, b tegen a.
- Raak (b minstens 20% meer): alle producten krijgen zo'n titel, ook arm a. Mis: titels uit de bron, les in de overdracht.

## Uitbreiden (elke dag hoogstens 100 titels, tot de proef klaar is)

1. Lijst: `/api/shop?op=gmctitels&vorm=lijst&n=2000&marge=-1000` (beschermde host). Neem rijen met `arm: "b"` en `heeft: false`, de hoogste marge eerst.
2. Zet de ids van rijen met `arm: "a"` uit dezelfde lijst bij `controle` (zelfde keuze, zodat de vergelijking eerlijk blijft).
3. Schrijf per product één titel, regels:
   - Begin met het woord waarop mensen zoeken, in de vorm uit `data/kadoly-zoekwoorden.json` (bijvoorbeeld `Oorbellen goud verguld`, `Zilveren ketting`, `Parelketting`, `Oplaadbare lamp`, `Bloempot binnen`, `Plantenbak buiten`, `Bijzettafel`, `Wasmand`, `Rieten mand`, `Dienblad hout`, `Lantaarn`).
   - Daarna de feiten uit de titel van de winkel: materiaal, kleur, maat, aantal, modelnaam. Merk aan het eind, behalve Kadoly.
   - Alleen wat in de titel, het merk of de soort staat. Verguld wordt `goud verguld`, goudkleurig blijft `goudkleurig` (nooit `gouden` als het geen goud is), sterling zilver wordt `zilveren ... sterling zilver`.
   - Geen sfeerwoorden (`voor gezellige avonden`, `tijdloos design`, `elegant`), geen prijs, geen `gratis`, `korting`, `actie`, `beste` of `nu`, geen gedachtestreepje, hoogstens 150 tekens; de eerste 70 tellen het zwaarst.
   - `dames` of `heren` alleen als de winkeltitel het zegt (unisex wordt `heren en dames`).
4. `node scripts/test-gmctitel.mjs` moet slagen, dan één commit en één push.
5. Werklog `wie=kadoly-gmc-titels`: hoeveel titels erbij, hoeveel in de bron (`x-titels` op de .csv).

## Kansen zonder product (voor de inkoop, niet voor titels)

Demand Radar NL+BE per maand, 28 nov 2026, waar de winkel nog niets voor heeft: hanglamp eettafel 24.100, horloge heren 32.500 en dames 17.700, tulpenvaas 10.490, aroma diffuser 8.500, wasmand 3 vakken 7.320, boeket kunstbloemen 7.190, sierkussens voor op de bank 5.400.

## Uitbreiding 29 november, taak p3eldp

De stilgevallen claim is overgenomen na bron- en historiecontrole. De eerste 152 titels dateren van 28 november; er was nog geen uitbreiding op 29 november. Actuele kandidaten: 710 arm-b-producten, 559 zonder titel (oude taak noemde 716; veranderde voorraad is geen levering). Deze batch voegt 25 titels toe, hoogste ontbrekende marges eerst, minimum EUR2,55. Alleen feiten uit de actuele winkeltitel en merk, geen nieuw materiaal of goudgehalte afgeleid. Bij twijfel alleen zekere feiten behouden. 28 aanvullende arm-a-IDs boven dezelfde margegrens toegevoegd; bestaande controle blijft behouden. Bewaar batches apart: later toegevoegde producten hebben minder blootstellingsdagen.

Vooraf: CSV152→177 na productiecontrole; dit is een feedscenario, geen verkeers- of koopvoorspelling. Dagtoets30nov13:00UTC: aanvullende bron en daadwerkelijke Google-opname apart; weektoets6dec22:30UTC: vergelijkbare gratis vertoningen/kliks, productdagen en echte toegeschreven organische aankopen. Geen winnaar na7dagen; oorspronkelijke proef13dec en deze batch pas na14volledige blootstellingsdagen beoordelen. Ontbrekende providerdata is onbekend. Eén productiepush voor deze batch; resterende titels blijven bij dezelfde bestaande taak, hoogstens100nieuwe per dag, geen herhaling van deze25. Batch-IDs/nulmeting staan onder batches in het JSON-bestand.

## Dagbatch 30 november

25 nieuwe arm-b-titels, hoogste ontbrekende marges eerst (minimaal EUR 2), met 27 aanvullende arm-a-controleproducten boven dezelfde margegrens. De oorspronkelijke 177 titels blijven gelijk. Vooraf vastgelegd feedscenario 177 → 202; dit voorspelt geen verkeer of aankopen. Huidige kandidaatstand 708 arm-b-producten, 532 zonder titel. Veranderende voorraad is geen levering.

De prestatiestand op 30 november bevat data van 15–28 november en valt vóór beide uitbreidingsbatches. Gebruik die niet als effectmeting. Eerst Google-opname toetsen op 30 november 09:00 Curaçao; weektoets 7 december 01:30 Curaçao. Voor deze batch pas na veertien volledige blootstellingsdagen oordelen, niet het oude startmoment gebruiken; effectToets 15 december blijft voorwaardelijk aan de werkelijke Google-opnamedatum. Ontbrekende opname of meetdekking blijft onbekend. Bronfeiten, batch-ID’s en oorspronkelijke verwachting blijven bewaard. Geen artikelen, Ads-wijziging of extra rooster.
