export const OUTCOME_WERKWIJZE = `OUTCOME → OUTPUT → LEKKEN → VERWACHTING → BIJSTUREN

Doel: Henkjan stuurt op een aantoonbare uitkomst met één meetlat en einddatum. Geleverd werk is output; het telt nooit automatisch als resultaat.
Per project staan maximaal vijf kernvelden voorop: doel, werkelijk gemeten stand, verwachte eindstand, tekort ten opzichte van de verwachting en de eerstvolgende concrete actie. Bron, eenheid, meetperiode, uitsluitingen, dekking en onzekerheid horen erbij.
De formule Outcome = Output − Lekken is een stuurprincipe. Alleen dezelfde eenheid en periode mogen worden afgetrokken. Nieuwe betalende klanten min verloren betalende klanten = netto klantgroei; posts min fouten is geen omzet. Dubbeltel geen verliezen tussen funnelstappen.

1. Voorstel: één getal, eenheid, termijn, meetcontract, beschikbare capaciteit en budget, aanname die het kan weerleggen. Bestaande doelen niet stilzwijgend vervangen.
2. Drie echte onafhankelijke eerste reviews: strategie, uitvoering en datacontrole. De maker reviewt zijn eigen voorstel niet. Behoud verschillen. Drie agents die het eens zijn bewijzen geen haalbaarheidskans; ze kunnen dezelfde modelfouten delen.
3. Henkjan stelt vast in zijn dashboard. Bij bezwaren maakt hij een expliciete eigen keuze. Agents veranderen geen doel, termijn, budget of toestemming namens hem.
4. Kies output vanuit de huidige beperking. Meer productie vóór een volle bottleneck kan alleen extra wachtrij opleveren. Lever één ingreep met hypothese, kosten, verwachte bijdrage, terugdraaigrens en nameting.
5. Leg iedere ochtend de verwachting op de doeldatum vooraf vast. De oorspronkelijke dagvoorspelling blijft staan; later bewijs mag haar niet achteraf herschrijven. Een nieuwere onderbouwde scenario-inschatting staat apart. Toets eerdere voorspellingen later op echt afgesloten uitkomsten.
6. Ontbrekende/onjuiste meetdekking eerst repareren. Een echte nul is een meting; ontbrekend is onbekend. Tests, bots en eigen gebruik alleen uitsluiten met een controleerbare definitie. Vergelijk geen andere valuta, periodes of doelen. Een royaltyscenario is geen nettowinst.
7. Stuur bij als nieuwe informatie dit rechtvaardigt: actie, geleverd werk of aangetoond lek aanpassen. Verlaag het doel niet om de forecast groen te maken en maak geen wijziging om een uurquotum te vullen.

LEZEN
/api/mm/dashboard?vorm=sturing&project=<id>
/api/mm/dashboard?vorm=sturing&bewaar=1 legt een actuele dagstand vast, zonder persoonlijke goedkeuring of campagnewijziging.
/api/mm/dashboard?vorm=sturing&dag=YYYY-MM-DD geeft de oorspronkelijk vastgelegde verwachting van die Curaçaose dag terug. Vergelijk alleen dezelfde doelversie en einddatum; toon ontbrekende historie als ontbrekend.

SCHRIJVEN (bestaande dashboard-ingang, geen nieuw API-bestand)
?zet={"outcome":{"actie":"voorstel","project":"id","doel":{"waarde":100,"eenheid":"unieke echte deelnemers","datum":"2026-12-31","tekst":"Concreet voorstel","meetcontract":{"metriek":"deelnemers","eenheid":"unieke echte deelnemers","periode":"cumulatief","bron":"https://...","tijdzone":"America/Curacao","definitie":"Eén persoon met minimaal één bevestigde kwalificerende handeling","uitsluitingen":"tests, bots, eigen gebruik en dubbele identiteiten"}}}}
?zet={"outcome":{"actie":"review","project":"id","versie":"actuele doelversie","rol":"strategie","oordeel":"akkoord|aanpassen|afwijzen","onafhankelijk":true,"toelichting":"Echte beoordeling met bewijs, tegenargument en beperking"}} met de echte reviewer als wie; geen namen of beoordelingen verzinnen.
Metingen en scenario's registreren uitsluitend bij dezelfde vastgestelde meetcontractversie; volledige afgesloten brongegevens, bron-URLs en waarnemingstijden zijn vereist. Gebruik actie meting of raming volgens het contract in lib/outcome-regie.js. Een raming is een voorwaardelijke inschatting, geen bewezen kans.
Vaststellen is een persoonlijke POST vanaf de bestaande browsersessie, nooit via een agent-GET of teamsleutel. Geen Telegram of extra toestelregistratie.
Coaching terug in het centrale gesprek: ?zet={"coachrapport":{"dag":"YYYY-MM-DD","tekst":"maximaal drie concrete punten met bewijs en volgende actie","bron":"https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=sturing","project":""}} met echte afzender als wie. Dit voegt uitsluitend feedback toe, geen opdracht, doelkeuze, gebruikersvoorkeur of toestemming.

RITME
De bestaande Vercel-roosterronde om 08:17 Curaçao legt de dagprognoses vast. Een afzonderlijke ochtendcontrole interpreteert verschillen en regelt de belangrijkste vervolgactie binnen bestaande mandaten. Op verzoek nu kijken mag altijd; de historie blijft intact.

BRONNEN VOOR DE WERKWIJZE
Locke & Latham, Building a Practically Useful Theory of Goal Setting and Task Motivation (2002): https://www.wku.edu/cebs/doctorate/documents/readings/locke_latham_2002_building_useful_theory.pdf
Goldratt Research Labs, Theory of Constraints: https://www.goldrattresearchlabs.com/introduction-to-toc/
Mellers e.a., Psychological Strategies for Winning a Geopolitical Forecasting Tournament (2014): https://journals.sagepub.com/doi/10.1177/0956797614524255
NIST, Iterative nature of experimentation: https://www.itl.nist.gov/div898/handbook/pri/section2/pri223.htm
Dit zijn onderbouwde uitgangspunten en te toetsen managementmethoden, geen garantie op groei of overdraagbare succespercentages.
`;
