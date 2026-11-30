# Vraagkeuze — 30 november 2026

Status: de oefen- en toetsoutput is geleverd. De kandidaat is **niet ingevoerd**.

| Meting | Productiecode als nulversie | Kandidaat | Verschil |
| --- | ---: | ---: | ---: |
| 1.000 nieuwe synthetische oefensituaties | 874 | 880 | +6 |
| 200 vooraf apart gehouden situaties | 195 | 195 | 0 |
| Behouden feiten, toetsset | 200/200 | 200/200 | 0 |
| Behouden correcties, toetsset | 45/45 | 45/45 | 0 |

De oorspronkelijke werkraming was acht minder onbruikbare vervolgstappen op dezelfde 200 gevallen. Waargenomen: nul; afwijking: min acht. Geen aantoonbare overdracht naar de nieuwe onderwerpen. Geen businesswinst of extra menselijke contacten aangetoond. De formele oorspronkelijke toets blijft 30 november 20.00 UTC (16.00 Curaçao); deze eerdere technische waarneming is geen verschoven meetmoment.

De kandidaat verwijdert knoppen die horen bij een andere, al expliciet beantwoorde eigenschap. Een volledig gedeelde lijst blijft geldig; ontbrekende voorkeuren worden niet verzonnen. De runtime, taalmodelgewichten en intentieclassifier zijn niet gewijzigd. Dit was oefening van een lokale vraagkeuzeregel, geen training van het taalmodel bij de provider.

## Vooraf vastgezet

25 nieuwe onderwerpen: vier oefenonderwerpen en één toetsvoorwerp per rol (zoeken, aanbieden, bericht, ontmoeten, verkennen). In totaal 1.000 oefencases en 200 toetscases in NL/EN/DE, zonder tekstduplicaten met de oude 10.000. Invoer bevat onder meer ontkenningen, toekomstige levering en plaatscorrecties. De replays gebruiken de echte `gwStap`, met synthetische modelvoorstellen en sessiegeïsoleerd geheugen. Zij toetsen niet of een echt taalmodel ontkenningen correct extraheert.

Checksums van de volledige cases zijn vóór de eerste replay opgeslagen in de oorspronkelijke projectlog. De kandidaat is op 13.45.43 UTC bevroren en daarna ongewijzigd op de toetsset uitgevoerd. Zie `nov30-resultaten.json` voor hashes, broncommit en alle scores. Er zijn nul provider-modelaanroepen gedaan; kosten van agenttijd zijn onbekend.

De nieuwe onderwerpen delen bewust de vraagtemplates, criteria en foutsoorten van de oude proef. Er zijn per oefenonderwerp 50 varianten en per toetsonderwerp 40. Daardoor bevat de toetsset minder ontbrekende-optievarianten en bleek de nulscore 195/200. Er was maximaal vijf punten ruimte; de oorspronkelijke raming van acht was hier niet haalbaar. De set of meetlat is na dit resultaat niet aangepast. Dit is een les voor de volgende proefopzet, geen reden om deze uitslag te vervangen.

## Volgende stap

Behoud productie. Onderzoek bij de volgende bestaande controle echte uitval per vraagversie en ontbrekende knoppen. Een volgende vooraf gescheiden proef moet dezelfde foutverdeling en vergelijkbare aantallen hebben. Geen verzonnen keuzeknoppen toevoegen om de score te verhogen. De vijf resterende toetsmissers zijn veilige vrije-tekstvraag; nut bij bezoekers blijft onbekend. D7 controle op 7 december, binnen de bestaande ronde.

Herhalen zonder netwerk of verzending:

```sh
node scripts/myway-kwaliteit/nov30-reproduce.mjs --run
node scripts/myway-kwaliteit/nov30-knoppen.test.mjs
```

De knoptest leest de bewaarde kandidaat in `fixtures`, zodat de afgewezen wijziging niet in productie hoeft te staan. Bronbestanden en aggregate uitkomsten worden bewaard; fictieve voorbeelden zijn geen klanten, aanvragen of contacten.
