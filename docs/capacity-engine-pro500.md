# Capacity Engine voor Todayin

De Capacity Engine gebruikt de bestaande centrale dispatcher en de bestaande accountvoorraad in `mm:dash:acc`, velden `voorraad|chatgpt` en `voorraad|codex`. Hij maakt geen tweede motor, cron, worker of API-verbruik. Beide velden verwijzen bij `gedeeld: "openai-pro500"` naar één gedeelde voorraad; het overzicht kiest de nieuwste waarneming en telt percentages nooit op.

## Mandaat en verdeling

Pro500 is primair voor Todayin: 55% verdieping, 25% uitbreiding, 10% infrastructuur en 10% reserve. Het weekdoel is 90% werkelijk gemeten gedeeld gebruik. Andere projecten gebruiken primair de bestaande Claude-accounts. De percentages zijn een werkverdeling, geen bewijs dat deze inzet of productie al is geleverd. Geen nieuwe API-uitgaven, accounts of omzeiling van persoonlijke authenticatie of gebruikslimieten.

`beoordeelCapacityTaak` wordt binnen de bestaande claimselectie gebruikt. Alle bestaande bevoegdheden, mogelijkheden, gezondheid, vrije uitvoercapaciteit, leases, deduplicatie en handmatige stops blijven gelden. Een voorkeur is geen bewijs dat een uitvoerder beschikbaar is. Bij een ondersteunde actuele meting van minstens 90% gemeld gedeeld gebruik beschermt de dispatcher de reserve voor gewoon OpenAI-werk. Urgent herstel mag de reserve gebruiken wanneer de bestaande taak als fix is aangemerkt en een productiestop, storing, onbereikbaarheid of beveiligingsprobleem beschrijft, of expliciet `urgenteReparatie: true` bevat. Dit verleent geen nieuwe rechten of extra uitgaven.

De voorraad voor beide uitvoerders wordt in één Redis-write opgeslagen. De bestaande claimtransactie vergelijkt via `expectedVoorraad` bovendien de gekozen voorraad met de actuele waarde. Een meting die tussen selectie en claim verandert, maakt de claim ongeldig; de volgende ronde beoordeelt het bestaande werk opnieuw. Ook een eerste waarneming na een onbekende voorraad wordt zo afgevangen. Er komt geen tweede policy-implementatie in de transactie: deze vergelijkt alleen hetzelfde volledige gegevenssnapshot.

## Gebruik vastleggen

Gebruik de bestaande beschermde `voorraad`-route. `normaliseerVoorraad` valideert en bewaart de meting; bij een gedeelde pool bewaart de bestaande route dezelfde waarneming bij ChatGPT en Codex. Alleen werkelijk waargenomen gegevens invullen. Een bron bevat `soort` (`ui`, `cli`, `app` of `handmatig`), `locatie` en het echte ISO-meetmoment `gecontroleerd`.

De ondersteunde gebruikspagina is `https://chatgpt.com/settings/usage?tab=overview`. Codex CLI `/status` kan als aparte `resetBron` dienen. Een door CLI als onbekend gemeld plan bewijst geen abonnement; het abonnement krijgt zijn eigen verificatiebron. Een persoonlijke POST of aanmelding blijft persoonlijk.

De record kan deze velden bevatten:

- `gebruikt` en `resterend`: getoonde percentages, anders `null`.
- `precisie`: `exact`, `afgerond-procent` of `onbekend`.
- `reset`: werkelijk waargenomen resetmoment als ISO, anders `null`.
- `resetPrecisie`: `exact`, `minuut` of `onbekend`; `resetBron` bewaart de afzonderlijke bron.
- `bron`: bron en meetmoment van het gebruik.
- `abonnement`: `naam`, `geverifieerd`, eigen `bron`, `perMaand` en `valuta`; onbekende bedragen blijven `null`.
- `gedeeld: "openai-pro500"`, `venster: "week"`.
- `gekochtTegoed` en `automatischAanvullen`: alleen waargenomen waarde, anders `null`.

Bij de eerste controle op 3 december 2026 zag de eigenaarinterface ChatGPT Pro500, €510 per maand, 100% resterend als afgeronde waarde, geen gekocht tegoed en automatisch aanvullen uit. De gedeelde gebruiksruimte noemde Codex, Work, Workspace Agents en Excel; gewone chat was uitgesloten. CLI `/status` gaf reset op 10 december om 17:57 Curaçao, met minuutprecisie. Deze waarneming moet met zijn echte meetmoment via de bestaande route worden opgeslagen; dit document vult geen live meting in.

100% resterend op een afgeronde meter betekent `gebruikt: null`, `resterend: 100`, `precisie: "afgerond-procent"`. De uitlezing geeft daarvan `reportedUsedPercent: 0`, maar `usedPercent: null`. Nul exact verbruik is niet bewezen. De meter wordt niet gereconstrueerd uit tokens, artikelen, afgeronde taken of een tijdplanning.

## Meting, planning en veroudering

Een ondersteunde UI-, CLI- of app-waarneming geldt maximaal 24 uur als actueel. Na het resetmoment is een nieuwe meting nodig; de oude week wordt niet automatisch op nul gezet. Handmatige meldingen blijven zichtbaar als meldingen en leveren geen geverifieerde exacte meter op. Onbekend of verouderd gebruik maakt een bestaand gezond account niet automatisch onbeschikbaar of op quota; de gewone dispatchercontroles blijven beslissend.

Een ondersteunde meting van minstens 90% in het huidige bekende weekvenster blijft de reserve beschermen tot het waargenomen resetmoment, ook wanneer de meting ouder dan 24 uur wordt. Veroudering bewijst geen aangevulde voorraad. De exacte actuele meter blijft dan onbekend en urgent herstel blijft mogelijk. Na reset wordt geen nieuwe voorraad verzonnen.

De streefstand is een planning op basis van het zevendaagse venster dat eindigt op de waargenomen reset. Hij staat expliciet als planning in het bestaande capaciteitsoverzicht. `remainingToTargetPercent` wordt alleen berekend bij exact gemeten actueel gebruik. De UI noemt afgeronde waarden, onbekende precisie en ontbrekende reset eerlijk.

## Controle

`node --test scripts/test-capacity-engine.mjs scripts/test-capaciteit-failover.mjs`

Voor de echte opslag-, claim- en concurrentiecontrole: `REDIS_TEST_SERVER=<lokaal redis-server-programma> node --test scripts/test-capacity-dispatch.mjs scripts/taaklease.test.mjs scripts/test-todayin-nacht.mjs`. De tests starten zelf een tijdelijke Redis zonder netwerkpoort en gebruiken geen productiedatabase of credentials.

De tests controleren onbekende waarden, afgeronde 100%, gedeelde voorraad zonder dubbeltelling, bron en resetprecisie, veroudering, reserve, taakvoorkeuren, behoud van onbekende accounttoegang, afwijzing van ongeldige gegevens en veilige weergave in de bestaande interface. Een geslaagde lokale test bewijst geen live publicatie of actieve cloudworker; dat vereist afzonderlijk productie- en leasebewijs.



## Ondersteunde Codex-appmeting

De bestaande voorraadroute accepteert ook `bron.soort: app` voor een werkelijk uitgevoerde eerste-partijmeting via `Codex desktop get_usage_limits`. Leg die locatienaam, het echte meetmoment en waar relevant `rateLimitsByLimitId.codex.primary` vast; noem deze bron niet UI of CLI. Geef `rateLimitsByLimitId` voorrang op de legacy `rateLimits`-weergave. `usedPercent` is het gerapporteerde gebruikte percentage en resterend is 100 min dat percentage, begrensd tot0–100. Ontbrekende/null-velden blijven onbekend. `windowDurationMins:10080` is een week; `resetsAt` is Unix-tijd in seconden en wordt met behoud van seconden omgezet naar ISO. Zo is1796939868 gelijk aan2026-12-10T21:57:48.000Z. Een gerapporteerde5% gebruikt/95% resterend maakt de onbekende procentprecisie niet exact: bewaar `precisie:onbekend`, terwijl een werkelijk gegeven seconde-reset `resetPrecisie:exact` mag houden. Dit document maakt geen live voorraadrecord.

Appmeting en -reset zijn ondersteunde meetbronnen voor actualiteit en de bestaande reservegrens; stale90%-waarnemingen blijven tot hun reset beschermd. Het telemetryveld `planType:promax` bewijst niet de commerciële abonnementnaam of maandprijs. Behoud daarvoor de afzonderlijke eerder werkelijk UI-geverifieerde Pro500/€510-bron; zonder zo'n bron blijven naam/bedrag ongeverifieerd of onbekend. Een appbron kan geen `abonnement.geverifieerd:true` claimen. Aankooptegoed, een beschikbare gratis reset en gebruiksruimte zijn verschillende gegevens: het lezen gebruikt of koopt geen reset/credits. Er komt geen automatische collector, cron, extra API-uitgave of persoonlijke authenticatieomweg bij.
