# hnkjn.me · de regels die nu gelden

Dit is het enige regelboek voor hnkjn.me en alle projecten eronder. Het geldt voor elke AI die hier werkt: Claude, ChatGPT, Codex en de uitvoerders.
Samengevoegd op 4 december 2026 uit 216 losse regels (Henkjan: "De regels graag consolideren en aan me tonen" en "Rust doorvoeren").
De oude regels met alle citaten en geschiedenis staan in `docs/regels-archief-2026-12-04.md`. Bij tegenspraak geldt deze pagina.
Live te lezen als bouwopdracht: https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=bouwprompt

## 1. Het doel

Henkjan (4 dec 2026): "Het doel is al deze projecten intelligent lerende self healing en self cleaning en self growing te laten zijn . En dit op een totaal AI native manier te doen."

- **Lerend**: elke actie heeft vooraf een voorspelling en achteraf een meting en een les. De volgende actie bouwt op de lessen van alle projecten.
- **Self-healing**: wat kapot gaat of stilvalt, wordt gevonden en hersteld zonder Henkjan.
- **Self-cleaning**: wat dubbel, oud, onuitvoerbaar of zinloos is, verdwijnt vanzelf naar het archief. Er wordt niets weggegooid.
- **Self-growing**: als er plek is, start het project vanzelf zijn beste volgende actie.
- **AI-native**: Henkjan stuurt met de chat en met één tik. Hij ziet doelen, voortgang en beslissingen, nooit de machinerie.

## 2. Hoe hnkjn.me verandert (één bouwer, één ingang)

- Een wijziging aan hnkjn.me zelf begint altijd bij de ingang **hnkjn.me wijzigen** (Regie). Die schiet deze regels plus Henkjans wens als opdracht in een Claude-chat (bouwprompt, `?vorm=bouwprompt&id=`).
- Eén bouwer tegelijk: alleen de chat die de bouwprompt kreeg wijzigt het scherm (`lib/executive*.js`, `lib/aanwijzen.js`) en dit regelboek. Andere uitvoerders melden een wens als taak voor project `dashboard`.
- Elke wijziging werkt deze pagina bij in dezelfde commit. **Vervang** de regel die verandert; plak er geen nieuwe laag onder. Zet het citaat van Henkjan erbij met datum.
- Elke zichtbare wijziging: eerst het echte scherm bekijken (mobiel 390 breed en desktop), testen, één push per afgeronde taak, en de live link melden.
- Een UX-wens of bug is een **NoNo**: meteen doen, geen actie met voorspelling.

## 3. Hoe een project werkt

**Doel.** Elk project heeft één doel: getal, eenheid en datum. Alleen Henkjan zet of wijzigt het (Wijzig doel, of in de chat). Het oude doel blijft in de geschiedenis.

**Acties (OnO).** Een actie is werk dat het doel moet laten bewegen. De zes regels:
1. Altijd een voorspelling: welke uitkomst, hoeveel, wanneer gemeten.
2. Altijd aan een dag-, week-, maand- of jaardoel.
3. Een blokkade wegnemen telt: de waarde is wat erachter wacht.
4. Volgorde op hefboom: verwachte uitkomst gedeeld door inspanning. Henkjans aandacht is de duurste inspanning. Elke actie maakt ook de volgende groter (Henkjan 4 dec 2026: "kunt een ONO zelfs zo maken dat deze altijd het doel heeft de volgende hefboom groter te laten zijn"): Opent, Maakt zeker, Maakt sneller, Maakt goedkoper of Blijft lopen, met één zin hoe, en vooraf **Stopt als** (toestand en datum).
5. Pas af na meting: voorspelling tegen werkelijkheid, plus een les. Alleen een gevalideerde meting telt (zie Van output naar uitkomst).
6. Soort: blokkade, lek, opschalen of nieuw. Een route die twee keer ruim onder de voorspelling bleef, krijgt geen nieuwe actie zonder Henkjans ja.

Een voorstel bestaat alleen met een les uit eerdere acties (met onderzoek en bronnen), de situatie binnen en buiten, de inzet van de facilitaire diensten (Clickmind, campagnes, Mailmind, Videomind, distributie, ZICHT, DemandRadar), de werktijd, het **uitkomstcontract**: `meetbron` (clickmind, kasboek, winkel, mailmind, zoek, platform of lijst) en `weg` (in één zin hoe de actie het doelgetal beweegt), en `binnen24`: wat 24 uur na de start gemeten is, in de eenheid van het doel, en welk klein stuk dan af is. Een start ligt nooit na de meetdatum.

Een plan of nieuw voorstel begint altijd bij de **hefboomcontext** (`?vorm=hefboomcontext&project=<id>`, `lib/hefboomcontext.js`; Henkjan 4 dec 2026: "We moeten echt met alle context die we hebben vinden wat max leverage is voor project want alle variabelen zijn er"): doel en gat, knelpunt uit de radar, echte mensen per kanaal, geld, alles wat hier en in andere projecten gemeten is met de hefboom per uur werk, de rij, wat vastzit, wat Henkjan zei, de grenzen en de formule. Werkwijze: minstens 10 kandidaten, voor elk de hefboom uitgerekend, de set met de hoogste hefboom gekozen, minstens één neemt het knelpunt of een blokkade weg.

Een nieuwe actie is altijd compleet en nooit een herhaling (Henkjan 4 dec 2026: "een nieuwe moet altijd volledig ono worden dus compleet en wel niet repetered"). De chat maakt hem samen met Henkjan compleet: titel in gewone taal, voorspelling van minstens 1 hele eenheid met meetdatum, en de les. Bestaat zoiets al, dan werkt de chat dat bij; `geef_opdracht` in `lib/assistent.js` geeft anders niets door.

**Van output naar uitkomst (4 dec 2026).** Henkjan: "Maak een echt onderbouwde aanpak om verschil tussen output en outcome te doorbreken ZEKER na een aantal gedaan te hebben" en "Ik vind 48 uur lang . 24 doen . Klok is wel heel slim dan hebben we aftikkende klok . Bouw nu ." Aanpak met bronnen: https://claude.ai/artifact/Cx7UkLhqogPepn5Kc9SrnZ. Code: `lib/uitkomst.js`.
- **Validatiepoort**: een meting telt alleen als uitkomst in de eenheid van het projectdoel, met bron, volledige dekking en toerekening, en niet boven 20 keer de voorspelling zonder bevestiging. Anders is het output: zichtbaar (Meer → Poort), maar buiten de kalibratie en buiten de gemeten hefboom.
- **Inputmaat**: elk project heeft één getal dat wij zelf bewegen en dat meebeweegt met het doel (`zet project inputmaat`). De Stand toont het als Stuurt op.
- **24-uursmeting** (Henkjan 5 dec 2026, op het voorstel "Elke nieuwe actie levert binnen 72 uur een meting op, desnoods van een klein stuk van het werk. Dan zijn de 10 metingen voor het bewijs er in ongeveer een week.": "24 uur ."): elk nieuw voorstel heeft `binnen24` (voorspelling voor de eerste 24 uur). 24 uur na de start, live of niet, komt de eerste meting (`zet output meting24`, in de eenheid van het doel, 0 mag, met bron, dekking en toerekening; nooit overschreven). Wat dan vastzit, wordt losgemaakt of gestopt. Wat al liep zonder meting, kreeg die meting vanaf de invoering. De gevalideerde 24-uursmeting telt in de kalibratie en de rangtoets zolang de hoofdmeting er niet is (gemeten hefboom = gemeten/voorspeld na 24 uur x de voorspelling, per uur werk). Blijft hij 24 uur over tijd uit, dan telt dat als mislukt. De voorspelde hefboom bevriest bij de start.
- **24-uursklok**: na de eerste meting krijgt elke gestarte actie elke 24 uur een besluit, live of niet: houden, bijstellen of stoppen (`zet output besluit`, samen met `meting24` in één keer). Elk uur maakt de meet- en besluitronde per project hooguit één taak voor de acties waarvan de klok afliep; die taak telt niet mee voor de focus. Blijft het besluit uit, dan loopt de klok zichtbaar door en vervangt na 24 uur een nieuwe ronde de oude. Stoppen sluit wat eraan hangt.
- Een actie met contract die 24 uur na zijn meetdatum nog geen meting heeft, telt in de kalibratie als mislukt.

**Hefboomarchitect (5 dec 2026).** Henkjan: "Nee ik bedoel het werkelijk construeren van de grootste hefbomen door jou ." en "Ja en doe deep research en miss wiskundig rekendwerk op kansberekening etc maar zeker bestaande data vindt je manieren om de hefbomen te maximeren en blokkades te elimineren en route naar de maximale hefboom ." Elke maandag en donderdag bouwt Opus over alle projecten heen de grootste hefbomen (ronde `hefboomarchitect-ma`/`-do`, `lib/architect.js`, `?vorm=architect`). Het pakket geeft:
- de kans per doel (Poisson: dicht wat in de rij staat, gekalibreerd, het gat vóór de doeldatum);
- de grootste hefbomen die op Henkjans ja wachten, om ze binnen de regels te herontwerpen of tot één tik te bundelen;
- wat gestart is maar vastzit, om blokkades met dezelfde oorzaak te bundelen;
- de routes met hun Beta-kans (raak = minstens 80% van de voorspelling) en de waarde van informatie;
- het geld uit het kasboek.
- de rangtoets: of de volgorde van de rij klopte met wat gemeten werd.

Methode: per serieuze kandidaat minstens 2 bronnen als prior, verwachte waarde = kans x uitkomst, hefboom per uur werk met Henkjans tijd 5 keer zo zwaar, eerst goedkope tests waar de onzekerheid en de inzet groot zijn. Hooguit 6 nieuwe acties per ronde, compleet en meteen met voorspelling in de eenheid van het doel (de doelversie staat in de hefboomcontext). Zijn eigen voorspellingen worden gekalibreerd als maker `claude-hefboomarchitect`.

**Focus en plank (Rust, 4 dec 2026).**
- Per project lopen hooguit **3** dingen tegelijk. De rest ligt **op de plank** en start vanzelf als er plek is (`focusRonde` in `lib/taken.js`, elke 5 minuten).
- De plekken gaan naar de hoogste hefboom: werk van een actie hoog in de rij ruilt met lager werk dat open staat, ook als het op de plank lag (Henkjan 4 dec 2026: "Ja", nadat plek 1 van de hele rij op de plank lag).
- Henkjans eigen opdrachten gaan altijd voor. Een lopende uitvoering wordt nooit onderbroken.
- Werk dat geen enkele uitvoerder kan doen omdat toegang ontbreekt, ligt op de plank met reden "toegang". Henkjan ziet daarvan één regel **Toegang nodig**.
- Vaste rondes, nakijktaken en geplande metingen tellen niet mee.
- Er zijn geen automatische voorstelrondes meer. Een voorstel start vanzelf alleen als het project plek heeft en het voorstel compleet is. Geld boven de grenzen, mail naar mensen of nieuw publiek start nooit zonder zijn ja.

**Hefboommotor (4 dec 2026).** Henkjan: "bedenk mechanisme dat we niet 20 dingen aan zetten maar echt leren van onoos en echt max leverage ah produceren zijn" en "vaak kan een ono of twee een weg openen door blokkade naar andere enorme volgende leverage"; hij koos "Top 5 over alles". Code: `lib/hefboom.js`.
- Alle complete acties van alle projecten staan in één rij.
- **Bijdrage**: de voorspelde uitkomst gedeeld door wat nog nodig is voor het doel.
- **Kalibratie**: de mediaan van gemeten gedeeld door voorspeld op dezelfde route (alleen gevalideerde metingen), gekrompen naar het gemiddelde van alle routes zolang de route weinig metingen heeft (twee metingen wegen even zwaar als het gemiddelde). Een route die nog nooit gemeten is, telt voor dat gemiddelde (70% tot er 3 metingen zijn).
- **Kalibratie per maker**: hoe de voorspellingen van een uitvoerder of persoon uitkwamen tegen het gemiddelde, op dezelfde manier gekrompen, telt mee vanaf 2 metingen (0,5 tot 1,5 keer).
- **Terugblik**: na 5 gevalideerde metingen op een route telt die route mee; boven de mediaan van die routes wint hij (1,25 keer), 3 keer op rij onder de helft van de voorspelling verliest hij. Onder Hoogste hefboom nu staat dan één zin wie wint en wie verliest.
- **Rangtoets** (Henkjan 5 dec 2026: "Heb je nu een methode om de grootste hefbomen bewezen te vinden ?", "Ja bouw"): vlak voor de start bewaren we per actie de voorspelde hefboom per uur werk (`mm:hefboom:voorspeld`). Na de meting staat die naast de gemeten hefboom per uur. Na 10 gemeten acties volgt een oordeel over de laatste 40: de volgorde klopt als hoger voorspeld ook hoger uitkomt (Spearman minstens 0,2) en de bovenste helft per uur meer haalde dan de rest. Klopt hij niet, dan zijn 2 van de 5 plekken voor verkennen en zoekt de hefboomarchitect waarom. Zolang er geen 10 metingen zijn, is de methode niet bewezen.
- **Maakt de volgende groter** (Henkjan 4 dec 2026: "Ja doe diep onderzoek naar alle maniere om leverage te verhogen"): Opent telt via de ketting; Maakt zeker telt de helft van wat op de route wacht, minder naarmate de route vaker gemeten is (waarde van informatie); Maakt goedkoper telt wat de volgende acties door de besparing meer opleveren; Maakt sneller telt 20% van wat op de route wacht; Blijft lopen telt de actie zelf zo vaak als het effect terugkomt. Dat alles maal hoe vaak zo'n belofte eerder uitkwam (start op 50%). Uitgekomen betekent: de volgende gemeten actie op die route haalde meer per uur werk dan de route tot dan haalde.
- **Inspanning**: werkminuten plus Henkjans minuten maal 5.
- **Ketting**: een actie krijgt ook 70% van de hefboom van wat hij vrijmaakt, tot 3 stappen diep. Wat op een open blokkade wacht, komt na die blokkade.
- Een route die de laatste 2 metingen onder de helft van de voorspelling bleef, start niet vanzelf.
- Over alle projecten lopen hooguit **5** acties tegelijk. De volgende start pas als er plek is, altijd de hoogste ketting eerst (`startVoorstellen` in `lib/output.js`). 1 van de 5 plekken (2 als de rangtoets zegt dat de volgorde niet klopt) blijft voor een route met minder dan 3 metingen, zodat we betere wegen blijven vinden. Vanzelf starten kijkt niet naar een project dat vol zit met lager werk: de hoogste startbare acties krijgen de plekken en de focusronde zet het lagere werk op de plank (Henkjan 4 dec 2026: "Ik wil die max hefbomen in werking zien", "Wachten is B S").

**Self-healing.**
- De radar controleert elke ochtend per project of het werkt, of het stroomt, of het gemeten wordt en of het werk draait (`lib/radar.js`). Iets kapot wordt een herstel, een lek of kans wordt een actie.
- Valt een taak stil, dan start hij hooguit 1 keer per 24 uur opnieuw (`lib/bezig.js`).
- Raakte een uitvoerder zijn beurt kwijt midden in een externe handeling, dan kijkt een andere uitvoerder bij de bron na of het gebeurd is. Dat is de nakijktaak (`nakijkTaken`). Nooit blind herhalen, en Henkjan ziet daar geen formulier van.

**Intake-poort (4 dec 2026).** Henkjan: "als ik bijv van een complex project als today in naar hnkjn.me ga voor operationeel dan moet hnkjn.me afdwingen dat het er goed in komt te staan". Een project staat pas goed met een doel (getal, eenheid, datum), een meting van deze week, een overdracht, een inputmaat en minstens één complete actie in de rij. Mist er iets, dan krijgt het elk uur hooguit één intaketaak per 24 uur, en de Stand toont één regel wat ontbreekt (`lib/intake.js`). Dit geldt alleen voor echte projecten, niet voor facilitaire diensten (Clickmind, Distributie, Omzet) en niet voor onderdelen van Regie (Kosten, AdsFair, Henri, Administratie). Een intaketaak die niet (meer) nodig is, sluit vanzelf.

**Self-cleaning en zinpoort.** `lib/opruim.js` ruimt elke nacht op wat dubbel is, niet kan starten of 14 dagen over zijn meting is. Elk uur gaat ook naar Opgeruimd wat nergens op slaat (Henkjan 4 dec 2026: "Staan nu nog veel dingen in die nergens op slaan", koos "Ja, alles doen"): na een dag nog geen voorspelling, een voorspelling onder 1 hele eenheid, geen eerdere les, of het lijkt op wat Henkjan met **Nee** wegtikte. Wachtende taken daarvan stoppen mee; wat een uitvoerder nu doet, loopt door. Alles blijft terug te zetten (Regie → Opgeruimd).

**Pauze en archief.**
- Een project op pauze doet niets, tot Hervat.
- Archiveren zet alles stil, ook campagnes.
- Een actie kan ook los op pauze.

## 4. Wat Henkjan ziet

**Elk project en Alles** hebben dezelfde blokken, in deze volgorde (Henkjan 5 dec 2026: "deze shit is fokking onduidelijk", "Niet met pijltjes werken . Gewoon 1 duidelijke zin wat de leverage zal zijn", "bouw"). Er zijn geen dichte regels met pijltjes meer; Meer is een pill.
1. **Stand**: één zin of het doel gehaald wordt, met dezelfde gekalibreerde som als de hefboommotor (`doelKans` in `lib/architect.js`): "verwacht X van Y", en "Met jouw ja op N acties: Z" als er iets op zijn ja wacht. Een zwart-witte balk, Stuurt op (de inputmaat) en Doel · Nu · Verwacht (met kans) · Nog nodig. Onder Alles staat de doelentabel.
2. **Jij** (kop: "N wachten op jou"): alles wat zijn ja of zijn eigen browser nodig heeft staat open, de grootste hefboom bovenaan; alleen wat een termijn of geld heeft gaat voor. In een project één zin Toegang nodig (alleen de toegang die geen enkele uitvoerder heeft). Een vraag zonder wat Ja oplevert komt niet door de vraagpoort en gaat elk uur terug naar wie hem stelde (`vragenTerug` in `lib/taken.js`).
3. **Wij**: eerst de kaarten van wat na zijn ja loopt, dan wat nu werkt, dan drie vaste zinnen: wanneer het volgende start (nooit welke uitvoerder of wie aan een limiet zit; Henkjan 5 dec 2026: "Dit hoef ik niet te weten vind gewoon capaciteit en laat wat relevants weten"), wat er nog te doen is met wat dat samen oplevert, en wat live staat met wat dat samen oplevert. Onder Alles staat daarna **Hoogste hefboom nu**: één zin of de gemeten hefboom per uur werk groeit, één zin of de volgorde klopt (rangtoets), de echte top 5 van de rij met die ene tik op de kaart, en één regel Daarna in de rij.
4. **Klaar**: de laatste 24 uur. Gemeten resultaten als kaart, een opdracht van Henkjan die af is als één zin met Bekijk, plannen samen als één zin ("Plan gemaakt: N nieuwe acties, samen +X verwacht"), en opgeleverd zonder meting als één zin.

Een leeg blok verdwijnt.

**Elk item** is één kaart (Henkjan 5 dec 2026: "Als ik ga door zeg ga ik ervanuit dat het dan in gang gezet wordt en compleet gemonitord tot bereikt is .laat dat ook zien die ux als in progress . In zelfde scherm . Weg is een raar wordt . Doe gewoon Nee."):
- Een vette titel in gewone taal, één zin **Levert op** (de voorspelling met meetdatum), één zin **Na 24 uur** (wat we dan meten, daarna wat gemeten is), één zin waar hij staat, en de knoppen die nu iets doen.
- Wacht hij op zijn ja: **Ja, ga door** en **Nee**. Nee haalt hem weg, wat eraan hangt stopt, en de zinpoort leert ervan (`mm:onzin`).
- Na zijn ja blijft dezelfde kaart staan, onder Wij, met de stappen **Jouw ja · Werkt · Live · Gemeten** (wie het doet, wanneer, de meetdatum), de klok "Eerste meting over …" en daarna "Volgende check over …", en alleen nog **Stop** (zet de uitvoering stil, zonder dat de zinpoort leert). Het moment van zijn ja staat op de actie (`jaVanHenkjan`).
- Na de meting: één zin **Gemeten** (met de voorspelling ernaast) en één zin **Geleerd**.
- Achter **Meer**: fase en soort, **Bouwt op**, **Hefboom**, **Volgende**, **Stopt als**, **Vroeg signaal**, **Meetbron**, **Besluiten**, **Output**, **Evaluatie**, **Poort**, Aanpassen en Herhaal.
- **Plan voor 100%** (Henkjan 5 dec 2026: "Als iik plan maken klik wil ik plan zien niet een kryptiesch iets"): één tik toont meteen het plan in de Stand: de acties op volgorde van wat ze opleveren, met waar elk staat (wacht op jouw ja, loopt, live, start vanzelf), wat alles samen oplevert, en wat er daarna nog ontbreekt. Voor dat restant worden nieuwe acties gemaakt; die komen in hetzelfde plan.

Vaste woorden voor de stand zijn: Wacht op jou, Werkt nu, Wacht op een uitvoerder, Vast, Live, Gemeten, Op de plank.

**Een vraag aan Henkjan** heeft altijd deze opbouw:
- **Wat**: één zin.
- **Waarom**: welk doel komt hoeveel dichterbij.
- **Jij doet**: hooguit 3 stappen.
- Pills met de aanbevolen keuze voorop, met Wijzig.
- Een keuze valt nooit stil weg (Henkjan 4 dec 2026: "Ik heb ja geklikt en komt dan toch weer terug"): hij wacht zijn beurt af, een beantwoorde vraag blijft 15 minuten weg ook als een oudere stand binnenkomt, en lukt opslaan niet, dan zegt de kaart dat met de keuze om opnieuw te tikken.

Daarnaast:
- Een handeling die alleen in zijn browser kan, begint met **Nu doen**. Dat opent een klaargezette Claude-chat in de desktopapp die met de klus begint, en die chat meldt de klus zelf klaar. De klik staat meteen en blijvend op Werkt nu, **Gedaan** sluit de klus, en na 2 uur volgt de vraag of het gelukt is (Henkjan 4 dec 2026: "Die loop moet sluiten !!"). Waar Claude niet mag (Amazon, sleutels, betalen), staat: dit doe je zelf.
- Gewone taal: geen codes, geen interne woorden en geen techniek (repo, api, deploy, token).

**Stijl**:
- Alleen zwart en wit, nooit grijs.
- Vette kopjes en dunne lijnen.
- Tekst 16px, op mobiel 24px.
- Pills hooguit 26 tekens en heel. Er is nooit een pill Morgen.
- Elke keuze is een rij pills, de gekozen gevuld; nooit een keuzelijst (Henkjan 4 dec 2026: "Dit kan niet moet mooie pill zijn").
- Aantallen heel; alleen geld en procenten met decimalen.
- Onbekend is onbekend, nooit 0.
- Sociale sites openen in een nieuw tabblad, eigen pagina's in een venster op hnkjn.me.

**Distributie en Omzet** combineren met één projectpill. Distributie toont wat werkt en het laatste verkeer uit Clickmind, totaal en per project (`lib/verkeer.js`, `lib/verkeer-overzicht.js`; Henkjan 4 dec 2026: "Ja" op het nieuwe distributie-overzicht, met uurlijkse telling per project en kanaal). Eén zin bovenaan en vijf groepen: **Werkt** (minstens één echt mens in 14 dagen, met laatste keer, 24 uur per uur en voor welke projecten), **Alleen bots**, **Geen verkeer** (er wordt geplaatst, er komt niemand), **Meting klopt niet** (herkomst onbekend, het platform telt veel meer kliks dan Clickmind, eigen links met alleen servers) en **Niet actief**. Bij een project staat bij elk niet-actief kanaal **Activeer** (wat klaarstaat, Bouwt op, Voorspelling bij activeren, Jij doet hooguit 3 stappen) met **Nu doen** (maakt één taak, nooit dubbel) en **Niet gebruiken**. De telling gaat elk uur mee in `mm:pu:<uur>` (72 uur bewaard); een uur dat niet geteld is blijft onbekend, nooit 0. Bots en servers tellen niet als verkeer. Omzet toont omzet, kosten en saldo per dag, week, maand en jaar.

**Regie**: Health (per project groen, lichtgroen, oranje of rood, met waarom en herstel), Opgeruimd, Instructies, Kosten, AdsFair, Henri, Administratie, en **hnkjn.me wijzigen**.

## 5. De chat is het stuur

- Alles wat Henkjan typt gaat naar de assistent (`lib/assistent.js`). Die antwoordt binnen seconden via de AI Gateway, met het goedkoopste model dat het aankan: Haiku, Sonnet of Opus.
- Een vraag naar de stand krijgt hooguit 3 regels. Een opdracht ontstaat alleen als hij vraagt iets te doen. Een reactie op een item werkt dat item bij, ook bij een actie uit een plan. Zegt hij dat iets al gedaan is, dan staat die actie als gedaan en sluiten de taken die eraan hingen (Henkjan 4 dec 2026: "Allang gedaan : Pauzeer de 10 Pinterest-campagnes ...").
- Elke tik op een blok zet dat hele blok, met plaatje, in het chatveld. Knoppen en links blijven gewoon werken.
- Het gesprek hoort bij het gekozen project. Het blijft bewaard als de pagina zichzelf ververst; een nieuw tabblad begint leeg.
- Elke instructie van Henkjan gaat letterlijk in het instructieregister (`?zet={"instructie":{...}}`), met elke week een analyse.

## 6. Wie het werk doet

- **Uitvoerders**:
  - `claude-1` en `claude-2`: zijn twee Claude-accounts.
  - `chatgpt`: Sol High; twee ChatGPT-automatiseringen pakken werk op.
  - `codex`.
  - `github`: Claude via GitHub, met een cloudbrowser voor openbare pagina's. Zit Claude 1 aan zijn limiet, dan draait hij op Claude 2 (Henkjan 5 dec 2026: "Github kan gewoon ook claude 2 zitten"); alleen als ook Claude 2 op is, wacht hij.
  - `chrome`: Claude in zijn ingelogde Chrome, voor alles met een inlog.
- Ze pakken via `?vorm=taken`. Elke claim geeft `pakT`, `fence` en `leaseTot`; die gaan mee bij elke `taakzet`. Vernieuw elke 5 minuten. Bij `ok:false`, `leaseVerloren` of `gestopt` stop je direct.
- Een klus die op Henkjan wacht, mag de chat die het met hem deed klaar melden, zonder claim.
- **Model per taak** (`kiesModel`): Opus voor oordeel, voorspellen en strategie; Sonnet voor uitvoeren en bouwen; Haiku voor licht werk. Is het te zwaar, geef het dan terug met zwaarte zwaar.
- Een externe handeling krijgt eerst een vaste handeling-id, zodat ze nooit dubbel gebeurt.
- Waarom iets niet gepakt wordt: `?vorm=pakproef&account=<id>`.
- Een klus vraagt alleen wat echt nodig is: een eigen repository (eigenaar/naam), een browser of een koppeling. Claude 2 meldt alles wat hij echt heeft: al Henkjans repositories (hij koppelt ze zelf) en zijn koppelingen, ook Zernio. De Kadoly-winkel is de winkelcode in hjdk-api; de Tania Kross-site staat alleen op Vercel en gaat via de Vercel-koppeling (Henkjan 5 dec 2026: "Onzin vind een uitvoerder"). Geraden eisen uit de tekst van een teruggegeven klus tellen niet (Henkjan 5 dec 2026: "Is nooit iets over gezegd bedenk je zelf is bs", "er is gewoon capaciteit . En die vindt je gewoon").
- Amazon werkt alleen via de Amazon Ads API (aanvraag loopt). Nooit via een browser.

## 7. Geld, mail en veiligheid (harde grenzen)

- Hoogstens $10 per dag per campagne, $100 per dag per saldo zonder gegarandeerde omzet, en testprojecten $20 per dag voor 10 dagen.
- Mandaat A: omkeerbaar, gratis en niemand ziet het: zelf doen en achteraf melden (`zelf`). Omkeerbaar maar zichtbaar: na 24 uur stilte gaat het advies door. Geld boven de grenzen, mail naar mensen, nieuw publiek of iets wat niet terug kan: altijd zijn ja.
- Mandaat B: binnen de grenzen is geld geen vraag.
- Nooit campagnes in bulk herstarten.
- Mail in aantallen gaat altijd via Mailmind (`lib/mailmind.js`), met controle op tikfouten in adressen (`lib/adres.js`), en nooit zijn Gmail in gevaar.
- Alles wat de deur uit gaat, krijgt eerst de briefing en dan het paspoort (medium, waarvoor, doel; `lib/paspoort.js`). Het wordt native per platform gemaakt, plus één versie op wat daar nu groot is.
- Bij Henkjan blijven: akkoord op voorwaarden, betalen, wachtwoorden, codes en sleutels. Sleutels staan nooit in code, pagina's of links.
- Wat Henkjan moet zien of goedkeuren, staat altijd op een link die hij kan openen.

## 8. Meten

- Clickmind meet echte mensen per bezoek, per netwerk, per zone, per project en per kanaal (`lib/mensmeter.js`, `lib/verkeer.js`). Bots en servers tellen niet als verkeer.
- Kosten en opbrengst per dag gaan in het kasboek (`zet geld`).
- Output is nooit een resultaat. Alleen een gevalideerde meting telt (`metingTelt` in `lib/uitkomst.js`).
- Het kasboek van Kadoly vult zichzelf elke 30 minuten met de omzet per dag uit de betaalde bestellingen van de winkel (post winkel, EUR).
- Voorspelling en meting worden nooit overschreven.
- Loopt een meting achter, haal hem dan meteen op.

## 9. Techniek en kosten

- Altijd eerst `git pull --rebase`. Commit met expliciete bestandsnamen. Push één keer per afgeronde en geteste taak.
- Eén Vercel-functie: eindpunten staan in `fn/`, de router komt uit `node scripts/router-maak.mjs`. Nooit een nieuw bestand in `api/`.
- AI-werk zonder live bezoeker draait op de eigen accounts. De Gateway is voor de chat en voor live bezoekers.
- Bouw bij elk nieuw onderdeel ook de controle die meet of het werkt. Probeer een fout hooguit één keer opnieuw, en hang nooit langer dan 15 minuten.
- Belangrijke tests: `scripts/test-dashboard-blokken.mjs`, `scripts/test-aanwijzen.mjs`, `scripts/taaklease.test.mjs`. Tegen een lokale Redis (`KV_REDIS_URL=redis://127.0.0.1:<poort>`): `test-focus`, `test-nakijk`, `test-vrijklaar`, `test-projectpauze`, `test-bezig`, `test-verkeer`, `test-volgende`. Zonder Redis: `test-zinpoort`, `test-hefboom`, `test-intake`, `test-uitkomst`, `test-architect` (deze vijf draaien ook in `npm run rooktest`).

## 10. Per project: lees eerst de overdracht

Elke chat leest bij het begin `?vorm=bij&project=<id>` en schrijft na elke beurt waar Henkjan is gebleven (`zet chat`). Het werklog loopt via `/api/mm/handover?log=...&wie=<project>-<chat>`.

| Onderwerp | Overdracht | Code |
|---|---|---|
| KDP | `/api/wtb?op=kdpoverdracht&deel=kort` | kdp/rapport.md, OVERDRACHT-KDP.md |
| Kadoly | `/api/gids?op=dkoverdracht` | OVERDRACHT-KADOLY-*.md |
| Samen sparen | `/api/gids?op=ss&overdracht=1` | — |
| Keuzehulpen | `/api/kz?op=overdracht` | skills keuzehulp-bouw, keuzehulpen-groei, zicht-seo-llm |
| Curaçao Day bedrijfspagina's | `/curacao-gids?op=bzoverdracht` | OVERDRACHT-CURACAO-BEDRIJFSPAGINAS.md; vaste regels in het archief, onder "curacao.day bedrijfspagina's" |
| MyWay (heette Sealed Intent; Henkjan 4 dec 2026: "gaat helemaal Myway worden en zijn dus niet meer zo noemen") | sealedintent.com/overdracht | project-id `sealed` |
| Content en distributie | `/api/bs?op=content` | — |
| AdsFair | `/api/mm/adsfair?vorm=werkwijze` | live alleen na zijn ja |
| Clickmind | `/api/mm/overdracht` | — |
| Mailmind | `/api/post?op=mailmind` | — |
| Videomind | `/api/videomind?vorm=tekst` | — |
| Mail namens Henkjan | skill mail-lerend | — |
| Todayin-overzicht | `?vorm=todayin-overzicht` | lib/todayin-overview.js |

Opgeheven of in het archief (Henkjan 4 dec 2026: "Yoors shop kan er helemaal uit en helemaal stoppen . Chirurgie ook helemaal uitfaseren valt onder keuzehulpen . En die vallen allemaal onder GEVONDEN . WAM komt onder Todayin"): Yoors Shop is opgeheven (de winkelcode in `fn/shop.js` draait door, want dat is nu de winkel van Kadoly). Chirurgie staat in het archief en valt onder Keuzehulpen. De keuzehulpen vallen onder Gevonden. We Are Many staat in het archief als eigen project en valt onder Todayin. Sealed Intent heet voortaan alleen MyWay, onder Gevonden.

Skills staan in `.claude/skills/` en zijn live te lezen met `?vorm=skill&naam=<naam>`.
