# Herstelvoorstel: echte publicatietijden blijven behouden

**Concept voor de bestaande herstelopdracht 281rwp. Geen code aangepast of uitgerold. Geen pin of site gewijzigd.**

Verwachting: na bronherstel blijven alle drie bevestigde publicatietijden ook na twee imports correct. Dat is een technische acceptatiegrens. Extra verkeer, uitkliks en winst blijven onbekend.

## De concrete fout

De vorige twee handmatige tijdcorrecties zijn teruggedraaid door dezelfde import. De huidige bron `lib/paspoort.js`, functie `stukUitBoekpin`, zet altijd `status: 'geplaatst'` en `t: x.t`. SHA: c34bbeb6d8766d7a8f9e34d7be4b0bf87a9c380c.

Nieuw onderzocht: `pinProviderbewijs` in `lib/bspin.js` bewaart post, account, status, gezien, URL en bron. Het bewaart geen echte providerpublicatietijd. SHA: 5482101704c26b6774bd59c24fe7a493b6866af6. Het veld gezien is de waarnemingstijd. Dat veld mag dus evenmin als publicatietijd worden gebruikt.

De echte tijden zijn nu opnieuw rechtstreeks uit Zernio get_post gelezen. Ze blijven met oorspronkelijke registratie en waarnemingen in het pinregister staan.

| Pin | Provider-ID | Registratie UTC | Echte publicatie UTC |
|---|---|---|---|
| 1 | 6b1252670661d3ac86627bcf | 2026-12-04T05:41:25.275Z | 2026-12-04T14:31:05.727Z |
| 2 | 6b1252746a8fb8c39e234fb6 | 2026-12-04T05:41:26.210Z | 2026-12-04T17:31:28.707Z |
| 3 | 6b1252740661d3ac86627c12 | 2026-12-04T05:41:27.883Z | 2026-12-04T20:31:11.806Z |

## Kleinst afgebakende bronreparatie

1. Bewaar bij het bestaande providerbewijs ook de werkelijk teruggegeven publicatietijd als afzonderlijk veld. Alleen na overeenkomst van post-ID en account en geldige providerbevestiging. Behoud registratie en waarneming afzonderlijk. Dit is een voorgesteld veldcontract, geen claim dat het huidige eindpunt dit al ondersteunt.
2. Laat de bestaande import de bewezen bronfase en echte publicatietijd volgen. Een gepland item wordt geen publicatie. Een bevestigde publicatie zonder betrouwbare tijd krijgt tijd onbekend; registratie of gezien is geen vervanger.
3. Behoud alle historische publicatiebewijzen bij een later onbeschikbaar of geannuleerd providerantwoord. Maak het verschil tussen historie en huidige zichtbaarheid expliciet. Geen automatische herpost bij twijfel.
4. Bewaar onbekende voorspellingen als onbekend bij normalisatie. Gebruik de huidige geïmporteerde nulwaarden niet als oorspronkelijke voorspelling. De eerdere volledige objecten staan in het distributieverslag van 4 december.
5. Schrijf geen gedeeltelijke klikcijfers. Pending-defaults en generieke clicks zijn geen organische uitgaande kliks. Het afzonderlijke bestaande herstel voor echte Amazon-uitkliks blijft bij zijn huidige eigenaar.

## Zes concrete controles

[Controlecases met de drie echte bronrecords](2026-12-05-publicatiebron-controlecases.json). Dit zijn reviewfixtures, geen uitgevoerde geautomatiseerde tests.

| Controle | Vereiste uitkomst |
|---|---|
| Gepland, zonder pinlink | Niet gepubliceerd; echte publicatietijd onbekend |
| Drie bevestigde publicaties | Exact de drie tijden uit bovenstaande tabel |
| Published, tijd ontbreekt | Published behouden, tijd onbekend, geen fallback |
| Oude publicatie later unavailable | Oude bewijzen behouden, actuele cijfers onbekend |
| Pending of alleen generic clicks | Geen complete klikcijfers of pinuitkomst schrijven |
| Twee imports achter elkaar | Dezelfde echte tijden, onbekende voorspellingen en oorspronkelijke inhoud behouden |

## Controle, les en vervolg

Nulmeting 5 december: drie van drie paspoorttijden zijn opnieuw de boeklogregistratie rond05:41UTC. Zernio bevestigt drie publicaties. Alleen de eerste is onafhankelijk in de nieuwste50 Pinterest-posts teruggevonden; de tweede en derde bestemming en bord blijven onbevestigd. Dit voorstel belooft geen herstel van hun publieke zichtbaarheid.

Toegepaste eerdere les: herhaald handmatig overschrijven is geen duurzaam bronherstel. Concrete verbetering van dit voorstel is het onderscheid tussen registratie, waarneming en publicatie, plus expliciete herimportcontroles.

Bestaande eigenaar281rwp kan dit binnen zijn bestaande opdracht op een reviewbranch implementeren. Deze ronde maakt geen tweede taak, geen extra ritme en geen main-uitrol. Eerst technische werking na de echte bronreparatie meten. Het volgende bestaande distributiemoment is5dec15:37Curaçao. Na48uur en7dagen per echte pin publiceren we alleen de daadwerkelijk beschikbare maten; inhoudelijk oordeel18tot25dec met voldoende vergelijkbare data.


## Nameting 5 december 19:39 UTC

De bronfix is nog niet aangetoond: alle3CM-tijden zijn nog registratietijden. De genoemde historische referentie281rwp staat niet in de teruggegeven open takenlijst; een actuele uitvoering of claim is hier niet bevestigd. Het voorstel en de6fixtures blijven ongewijzigd ter beoordeling, zonder nieuwe taak of code-uitrol. De per-pin48uur/7dagenmomenten staan nu in [de distributiecontrole](2026-12-05-distributie-controle.md); de ochtend6dec09:15 is vóór alle48-uursmomenten.
