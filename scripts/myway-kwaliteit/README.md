# MyWay-dialoogtoets van 29 november 2026

| Meetlat | Vorige chat | Vraagkeuze v4 |
| --- | ---: | ---: |
| Alle 10.000 gecontroleerde situaties | 3.600 | 8.704 |
| 2.000 apart gehouden situaties | 720 | 1.747 |
| Goede enkelvoudige vragen en echte of/of-keuzes | 2.000/2.000 | 2.000/2.000 |

De strenge score vereist één passende, nog ontbrekende beslissing met minstens twee relevante antwoordknoppen, of een terecht afgerond concept. Het daaropvolgende antwoord en eventuele correctie moeten bij de juiste voorwaarde blijven. De verwachte beslissingen liggen vooraf vast. Een nuttige vrije-tekstvraag kan hierdoor buiten de score vallen. Bij de 253 gemiste eindgevallen koos MyWay 240 keer voor een vrije-tekstvraag; in 13 gevallen bevatte de keuzelijst antwoorden op verschillende eigenschappen.

## Opzet

50 onderwerpen, verdeeld over zoeken, aanbieden, een bericht bezorgen, iemand ontmoeten en een keuze uitzoeken. Elke familie bevat 200 verschillende bezoekersinvoeren met bekende voorwaarden, andere volgordes en variaties in één of meer beurten. Alle drie de talen komen in elk onderwerp voor. De sets van 35 trainingsonderwerpen, 5 ontwikkelonderwerpen en 10 eindonderwerpen zijn gescheiden op onderwerp. Ze delen bewust het beoordelingscontract en de foutsoorten. De SHA-256-controles staan in `toets.mjs`.

De 10.000 proeven gebruiken `gwStap`, de productiecode voor het gesprek, met synthetische modelvoorstellen en geïsoleerd geheugen. Ze omvatten juiste vragen, een echte of/of-keuze, samengestelde vragen, gemengde knoppen, herhaling, contactgegevens vragen, te vroege afronding, te lang doorgaan en een optionele vraag vóór een noodzakelijke. Die verdeling is ontworpen om fouten uit te lokken. Ze geeft geen schatting van de frequentie van die fouten bij bezoekers. Op de nieuwe versie zijn in totaal 21.265 dialoogbeurten uitgevoerd. De 24 vrije livevragen in `live-cases.json` zijn een aparte steekproef op de echte modelroute.

## Wat is getraind

Lokale meertalige logistische regressie gebruikt 7.000 synthetische openingsberichten. Woorden en woordparen moeten in minstens twee trainingsonderwerpen voorkomen. Kalibratie op 1.000 andere situaties bepaalt wanneer de chat een aanwijzing krijgt. Op de eindset gaf het model 1.184 aanwijzingen, waarvan 1.180 overeenkwamen met de annotatie. In 816 situaties ging het gewone taalmodel zonder aanwijzing verder. Het basistaalmodel en zijn gewichten blijven bij de provider.

De runtime controleert daarnaast de vraag en knoppen tegen de bekende feiten en ontbrekende criteria van het huidige gesprek. Een naam, leverplaats, ontvanger of toestemming kan nooit uit de voorspelde bedoeling worden ingevuld. De echte bezoekersmetingen gebruiken de vraagversie en tellen vraaggebeurtenissen. Twee menselijke contacten blijven een afzonderlijke projectuitkomst.

## Herhalen

```sh
node scripts/myway-kwaliteit/train.mjs
node scripts/myway-kwaliteit/contract.mjs
npm run test:myway-10k
```

Een vergelijking met de oorspronkelijke productiecode kan vanuit deze checkout met een tweede worktree op commit `4f48e86`:

```sh
git worktree add --detach ../myway-baseline 4f48e86
node scripts/myway-kwaliteit/toets.mjs ../myway-baseline all /tmp/myway-before.ndjson
node scripts/myway-kwaliteit/toets.mjs . all /tmp/myway-after.ndjson --verify
```

De aparte modelsteekproef gebruikt 24 echte aanvragen in proefmodus en maximaal drie gelijktijdige verzoeken. De uitkomst kan per aanroep verschillen.

```sh
node scripts/myway-kwaliteit/live.mjs --live
```
