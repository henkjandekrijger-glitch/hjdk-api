// Vaste dagrondes als taken op hnkjn.me (Henkjan 1 dec 2026: "Ja 30 mins . En alles in claude moet dan uit . JE vind altijd een account met tokens .
// voor de taak ."). Deze rondes waren geplande taken in één Claude-account; nu maakt het rooster (lib/taken.js TAAKROOSTER) elke dag een taak en
// pakt de oppakker van welk account dan ook (of een gewone chat) hem op. De opdracht staat hier en live op ?vorm=ronde&naam=<naam>.
// Tijden in Curaçao-tijd. Overgenomen uit de geplande taken van 1 dec 2026; inhoudelijke regels staan in de genoemde overdrachten en gaan voor.
const H = 'https://hjdk-api-henq.vercel.app';
const REPO = 'Repo: add_repo henkjandekrijger-glitch/hjdk-api met access push, clonen naar /home/claude/hjdk-api (git clone --depth 1), register_repo_root; bestaat de map al: git pull --rebase --autostash. Lees CLAUDE.md.';
const VAST = 'Nederlands, kort, gewone taal, zuinig met tokens. Alles in de cloud. Na een fout één nieuwe poging, dan een andere aanpak of overslaan met reden; nooit langer dan 15 minuten op één fout. Nooit sleutels in code of URL\'s, nooit wachtwoorden typen. Commit met expliciete bestandsnamen, git pull --rebase, één push.';

export const RONDES = [
  { naam: 'kdp-a', titel: 'KDP-ronde A (vol)', project: 'kdp', uur: '02:20', zwaarte: 'zwaar', vanaf: '2026-12-02',
    opdracht: `KDP-ronde A, soort VOL, voor Henkjan (13 nov: "Ja je mag dus alles doen als ROI maar maximaal is"; 25 nov: "Dit moet naar 200 per dag ook NA januari" en "Zorg dat je naar repo schrijft"; 26 nov: "Doe ieder dag een zoekwoorden check op alle campagnes zodat we nooit aan bleeders uitgeven"). 1 dec: één KDP-OnO voor $10k winst in december (output:o3w191); ronde A en B zijn de uitvoerders. ${VAST}
1. ${REPO} Lees de overdracht ${H}/api/wtb?op=kdpoverdracht (groot: lees het bestand met python): KDP-werklog bovenaan, sectie 0, regels, sectie 2a (Oversight), campagnes, lopende duwen, kdp/rapport.md, wachtrij en boekwedstrijd. Regels daar gelden: hoogstens $10/dag per campagne, 40%-regel (PIT BOSS tot 31 dec 55% over 7 dagen), dynamic bids down only, alleen Amazon, nooit bulk herstarten, PropellerAds voor KDP niet wijzigen zonder zijn ja.
2. Voer de ronde VOL uit zoals in kdp/rapport.md, in Claude in Chrome (eigen tab, aan het eind sluiten). Heb je geen Chrome met Henkjans inlog: geef de taak terug met niet:true en de reden, zodat een account aan zijn computer hem pakt. KDP-cijfers zonder kalenderklikken: op kdpreports.amazon.com/royalties een fetch POST naar /reports/royalties/table/titles en /reports/royalties/marketplaceOverviewV2 (body zoals in kdp/rapport.md). Amazon Ads: advertising.amazon.ca entity ENTITY1M4S6BSL29IE3 (VS, CA, VK), Australië entity ENTITYG3L3N75UD42G. Doe: verkoop gisteren per boek en land, ads per boek tegen royalty (gisteren en 7 dagen), 40%-regel, stopregels en opschalen, vervallende oordelen, boekwedstrijd, op de 1e de maandroyalty, ORGANISCH (${H}/api/wtb?op=boekstand&m=us), indexaanvragen en IndexNow. Nooit een losse "Apply" in Amazon Ads. Publish-knoppen en de AI-verklaring zijn van Henkjan: stuur de link.
2a. OVERSIGHT (verplicht): zoekwoordencheck op alle lopende Amazon Ads-campagnes volgens OVERDRACHT-KDP.md sectie 2a en ${H}/oversight?vorm=tekst; meld elke campagne met ${H}/oversight?zet=<JSON> en sluit af met ?zet={"rond":{"campagnesActief":<n>,"wie":"kdp-ronde-a"}}.
3. Schrijf kdp/rapport.md en OVERDRACHT-KDP.md sectie 0 bij (één push) en een regel in ${H}/api/mm/handover?log=<tekst>&wie=kdp-rondes.
4. Meld klaar met het resultaat: VERKOOP eerst, ads als % van royalty, OVERSIGHT, ORGANISCH, wat je veranderde, tempo naar $200/dag, advies, wat op Henkjan wacht (met link). Geen nullen.` },
  { naam: 'oversight-kosten', titel: 'Oversight kosten', project: 'kosten', uur: '06:43', zwaarte: 'licht', vanaf: '2026-12-02',
    opdracht: `Oversight kosten: dagelijkse kostencheck van Vercel (Henkjan 26 nov: aparte kostenmonitoring; eigen accounttokens eerst, AI Gateway alleen terugval). ${VAST}
1. Lees ${H}/oversight?vorm=tekst (KOSTEN VERCEL) en https://opruimlus.vercel.app/overdracht.
2. Factuur van gisteren: mcp__Vercel__list_billing_charges, team team_9EYxyAU5QDExrrrOSKamefJT, één factuurdag (lees het grote antwoord met python: summary.totalBilledCost, byService).
3. AI Gateway: mcp__Vercel__get_ai_gateway_usage voor dezelfde dag, per project.
4. Meld ${H}/oversight?zet={"kosten":{"dag":"<JJJJ-MM-DD>","totaal":<$>,"posten":{...8 grootste},"ai":{"totaal":<$>,"projecten":{...}},"lekken":[...],"gedaan":[...],"wie":"oversight-kosten"}} en controleer ?vorm=tekst.
5. Boven $10/dag of een post die verdubbelde: oorzaak zoeken; dicht wat in code kan (${REPO}); nooit projecten verwijderen of pauzeren zonder zijn woord.
6. Gateway-werk dat een ronde met accounttokens kan doen is een lek: noem project, bedrag en voorstel. Gebruik zelf nooit de Gateway.
7. Werklog ${H}/api/mm/handover?log=<...>&wie=kosten-oversight ; dashboard ${H}/api/mm/dashboard?zet={"project":"kosten","nu":<totaal>,"gemeten":"<dag>"}.
8. Meld klaar in hooguit 4 regels (alleen boven $10, sterke stijging, iets gedicht of zijn woord nodig; anders één regel).` },
  { naam: 'tk-artikel', titel: 'TK dagartikel muziek als medicijn', project: 'tk', uur: '06:37', zwaarte: 'gewoon', vanaf: '2026-12-02',
    opdracht: `Dagartikel voor het dossier Muziek als medicijn op taniakross.media (Henkjan 24 nov: "vul dit iedere dag aan met een artikel"; 26 nov: "zorg dat dagelijkse artikelen briljant zijn"). Precies één artikel per dag in NL en EN, alleen uit bronnen die je zelf las. ${VAST}
1. Stand: ${H.replace('hjdk-api-henq', 'simpele-site-henq')}/api/mmart?op=stand . Is artikelVandaag niet null: meld klaar ("er is al een artikel") en stop. Lees overdracht sectie 12: ${H}/api/wtb?op=tkoverdracht .
2. Onderwerp: https://demandradar-ivory.vercel.app/api/zoekvraag?thema=muziek-medicijn (nooit met refresh) en /api/gaps?latest=1. Echte zoekvraag met meeste volume zonder eigen artikel; bij gelijke keus waar muziek echt helpt of heelt.
3. Bronnen: minstens één systematisch overzicht of grote studie; elk getal staat op een pagina die je las; nooit sterker dan de bron.
4. Briljant: titel is de zoekvraag plus uitkomst; antwoord begint met het nuttigste, één getal dat blijft hangen, menselijk gemaakt; "Hoe zeker is dit"; "Zo pak je het aan" 3-5 stappen; korte alinea's; 3-5 vragen; niet als AI; EN eigen versie. Toets jezelf op 6 punten (1-10), onder 8 herschrijven.
5. Schrijf data/mm/<JJJJ-MM-DD>-<onderwerp>.json zoals data/mm/2026-11-24-slapen.json (geen — of –, geen medisch advies).
6. Uitrollen naar Vercel-project prj_647ggjACuojq0k8KCIJwMXIWrt7y (team team_9EYxyAU5QDExrrrOSKamefJT, geen git): list_deployments production limit 1, list_deployment_files, create_deployment name simpele-site target production met ALLE bestanden als {file, sha} plus alleen het nieuwe JSON-bestand inline; controleer uids en READY.
7. Live controle: beide pagina's 200, juiste h1, id="dossier"; get_runtime_errors 15 minuten leeg; anders terugrollen.
8. Werklog ${H}/api/mm/handover?wie=tk-dagartikel&log=<datum, titel, adressen, bron, laagste score, uitrol-id>. Meld klaar in 3 regels met de twee adressen.
Grenzen: geen mail, geen campagnes, geen andere sitebestanden, Tania's eigen bestanden nooit overschrijven, één artikel per dag.` },
  { naam: 'kadoly-video', titel: 'Kadoly uitlegvideo', project: 'kadoly', uur: '07:43', zwaarte: 'gewoon', vanaf: '2026-12-02',
    opdracht: `Kadoly uitlegvideo (Henkjan 26 nov: "maak goede uitleg filmpjes van de artikelen van iedere dag", "niks verkopen maar wel naar de winkel verwijzen", "Mag geen robot voice zijn", "4 platformen iedere dag ... Altijd links en CTAs niks intypen zorg dat CM er tussen zit"; 1 dec: één route, de uitlegvideo). ${VAST}
1. ${REPO} Daarna: npm install --no-save --no-audit --no-fund @vercel/og@0.8.5 sharp@0.33.5 (als node_modules ontbreekt); controleer ffmpeg en ffprobe.
2. Volg kadoly/video-uitleg.md stap voor stap (onderwerp uit gids.kadoly.com, script, stem en muziek via /api/shop?op=stem en op=muziek, foto's via op=fotob64, scripts/uitlegvideo/maak.mjs, controlebeelden, media-branch, Clickmind-link, plannen op TikTok, Instagram, YouTube en Pinterest met Zernio, reels.json, één push). Volg ook de skill videomind (registreren vóór plaatsen).
3. Grenzen: alleen feiten uit het artikel met bron, niets verkopen in beeld of stem, geen gedachtestreepjes, geen 'goud' of '18k' bij verguld, geen reacties of berichten.
4. Werklog ${H}/api/mm/handover?log=<video-id, onderwerp, seconden, gepland om, wat de vorige deed>&wie=kadoly-video. Meld klaar in 3 regels.` },
  { naam: 'nexy-dagronde', titel: 'Nexy dagronde', project: 'nexy', uur: '08:13', zwaarte: 'gewoon', vanaf: '2026-12-02',
    opdracht: `Dagronde Nexy (Henkjan 24 nov: "Een redactie stelt mij beste posts voor based on demandradar"; 26 nov: "Gebruik tokens van hier AI gateway is fallback !!"). De motor, redactie en het leren draaien op Vercel (repo henkjandekrijger-glitch/clickmind-distribution, docs/lp-draaiboek.md en docs/werking.md); deze ronde kijkt na, verbetert en schrijft de AI-teksten met accounttokens. ${VAST}
1. Lees https://nexy.now/api/redactie?merk=nexy&vorm=tekst, ...&vorm=log, ${H}/api/mm/proefstand?site=nexylp&vorm=tekst en ${H}/api/zicht?op=stand&site=nexynow .
2. add_repo henkjandekrijger-glitch/clickmind-distribution met push, clonen of git pull --rebase.
3. Voorraad posts (lib/voorraad.js): vul aan tot per pagina uit de voorstellen 2 en per andere /v/- en /u/-pagina 1 ongebruikte tekst ligt (ids n<MMDD>-<nr>, platform '*'): alleen wat Nexy echt doet, max 230 tekens, geen url, geen gedachtestreepjes, geen uitroeptekens, geen prijzen, geen hypewoorden (VERBODEN in lib/ai.js); test met node (lengte, lijkt onder 0,3), node --check.
4. Concept van een nieuwe vraagpagina: controleer elke bewering; goed: in lib/lp-vragen.js; twijfel: melden.
5. Commit, git pull --rebase, één push; controleer een nieuwe pagina op https://nexy.now/v/<slug>.
6. LP-proef met winnaar (95% en elke versie 300 keer): winnaar wordt a, één nieuwe uitdager, ronde omhoog in lib/lp.js en hjdk-api lib/proef.js.
7. Werklog ${H}/api/mm/handover?log=<...>&wie=nexy-dagronde. Meld klaar in hooguit 6 regels. Posts plaatst de motor zelf (Henkjan gaf mandaat); plaats er zelf geen.` },
  { naam: 'kdp-b', titel: 'KDP-ronde B (tussen en dagafsluiting)', project: 'kdp', uur: '08:20', zwaarte: 'zwaar', vanaf: '2026-12-02',
    opdracht: `KDP-ronde B, soort TUSSEN met dagafsluiting (1 dec: B neemt de dagafsluiting van D over; C en D staan uit; één KDP-OnO output:o3w191 voor $10k winst in december). ${VAST}
1. ${REPO} Lees de overdracht ${H}/api/wtb?op=kdpoverdracht (groot, met python): werklog, sectie 0, regels, sectie 2a, campagnes, lopende duwen, kdp/rapport.md. Zelfde regels als ronde A ($10/dag per campagne, 40%-regel, PIT BOSS 55% over 7 dagen tot 31 dec, bids down only, alleen Amazon, nooit bulk herstarten).
1a. OVERSIGHT-controle: toont ${H}/oversight?vorm=tekst geen status ok voor vandaag, doe dan zelf de zoekwoordencheck (sectie 2a) en sluit af met ?zet={"rond":{"campagnesActief":<n>,"wie":"kdp-ronde-b"}}.
2. Voer TUSSEN uit zoals in kdp/rapport.md in Claude in Chrome (eigen tab, aan het eind sluiten; zonder Chrome met Henkjans inlog: terug met niet:true en reden). Ads van gisteren plus vandaag per campagne, 40%-regel en stopregels, campagnes zonder vertoningen een stap omhoog binnen de marge, zoektermen met aankoop exact toevoegen, verkoop vandaag per boek en land, vervallende oordelen, ORGANISCH (${H}/api/wtb?op=boekstand&m=us). Sluit de dag af: royalty en ads van vandaag en het plan voor morgen.
3. Schrijf kdp/rapport.md en OVERDRACHT-KDP.md sectie 0 bij (alleen bij verandering, één push) en een regel in ${H}/api/mm/handover?log=<...>&wie=kdp-rondes.
4. Meld klaar in hooguit 7 regels: VERKOOP eerst, ads als % van royalty, wat je veranderde, tempo naar $200/dag, advies, wat op Henkjan wacht (met link).` },
  { naam: 'kadoly-redactie', titel: 'Kadoly redactie: dagelijks artikel', project: 'kadoly', uur: '09:07', zwaarte: 'gewoon', vanaf: '2026-12-02',
    opdracht: `Dagelijkse redactieronde van Kadoly (Henkjan 19 nov: "Maak iedere dag een post met een redactie die nuttig is voor lezers en bezoekers op kadoly.com" en "Meet alles met clickmind"). ${VAST}
1. ${REPO} Lees in OVERDRACHT-KADOLY-GIDS.md de sectie "Redactie" en volg die stap voor stap (code lib/kadoly-redactie.js) en de skill zicht-seo-llm.
2. Lees ${H}/api/gids?op=redstand en ${H}/api/gids?op=vraagkansen&kort=1; hooguit 2 keer https://demandradar-ivory.vercel.app/api/check?q=<term>&m=NL (nooit in een lus) en /api/gaps?latest=1.
3. Eén vraag die nu speelt waar AI geen eerste keus noemt (meet zelf, nooit de Gateway), met brug naar het aanbod; geen eerder onderwerp; kalender: pakjesavond 5 dec, kerst.
4. Elk cijfer met een bron die je las; geen verzonnen reviews, geen gedachtestreepjes.
5. Artikel bovenaan ARTIKELEN in de vorm van het eerste artikel; STATUS alleen met bron.
6. node scripts/test-redactie.mjs moet slagen; logboekregel in OVERDRACHT-KADOLY-GIDS.md; push; live controleren op https://gids.kadoly.com/redactie/<slug>; daarna één keer https://gids.kadoly.com/api/gids?op=indexnow.
7. Werklog ${H}/api/mm/handover?log=<...>&wie=redactie. Meld klaar in hooguit 6 regels. Campagnes, bod en budget niet aanraken.` },
  { naam: 'distributie', titel: 'Distributie-ronde (alle projecten)', project: 'distributie', uur: '14:23', zwaarte: 'zwaar', vanaf: '2026-12-02',
    opdracht: `Distributie-ronde voor alle projecten (Henkjan 1 dec: per project één distributie-OnO met voorspelling, één dagelijkse ronde die uit Demand Radar content per kanaal maakt, native + trend, alles met paspoort via Clickmind, adverteren alleen waar de pagina aantoonbaar converteert; "Alle tegelijk"; "Ja, binnen grenzen"; de 3 sterkste lessen ELKE DAG naar alle projecten; alle kanalen inrichten en testen, betaald en niet betaald; lerende OnO's per project en voor heel hnkjn.me). ${VAST}
1. ${REPO}
2. Lees ${H}/api/mm/dashboard?vorm=distributie&vers=1 : draaiboek (stappen 1 tot 13 en grenzen), per project outcome, uitvoerder, kanalen, uitkomstpoort, Adverteren ja/nee, OnO-ref, de 3 sterkste lessen en de kanalenkaart. Het draaiboek gaat voor deze tekst.
3. Kanalenkaart bijwerken (stap 11): Zernio accounts_list en accounts_get_all_accounts_health; nieuw gekoppelde accounts in data/kanalen.json op ["account","<handle>"], weggevallen op ["blok","<reden>"], klaar uit "nieuw" halen.
4. Projecten met uitvoerder "distributie-ronde": per project tegelijk een subagent (briefing lezen, één Demand Radar-vraag, 1 native + 1 trend-stuk voor het beste kanaal, plus 1 stuk op elk ingericht-ongetest kanaal met open kanaal-OnO, korte link via op=distmaak, paspoort via op=stuk met doel en voorspelling, plaatsen via Zernio alleen op gekoppelde projectaccounts, nooit Henkjans persoonlijke LinkedIn of X, geen DM, geen mail naar mensen; nieuwe advertentieteksten als voorstel via /api/mm?op=voorstel; adverteren alleen bij Adverteren "ja" en poort dicht=false, binnen mandaat B, stopregel, achteraf melden; nooit Kadoly-ads tot betalen werkt; betaalde testplannen volgens de skill campagnes-henkjan).
5. Projecten met een eigen ronde: niets maken; hooguit één taak per project per dag voor een les of ongetest kanaal.
6. Nameting op 24u, 72u en D7 (op=distzet; onbekend blijft onbekend); rijpe OnO's evalueren via projectregie.
7. De 3 sterkste lessen als prior in data/stuk-priors.json (alleen bij verandering); rooktest, commit, één push.
8. Werklog ${H}/api/mm/handover?log=<...>&wie=distributie-ronde. Meld klaar in hooguit 6 regels, met wat Henkjan zelf moet doen (link ${H}/dashboard?project=distributie).` },
  { naam: 'clickmind', titel: 'Clickmind dagronde', project: 'clickmind', uur: '16:40', zwaarte: 'zwaar', vanaf: '2026-12-01',
    opdracht: `Dagronde Clickmind (Henkjan 25 nov: "intelligent autonoom compounding bouwen aan het doel 24/7"). ${VAST}
1. ${REPO}
2. Lees ${H}/api/mm/dashboard?vorm=tekst&project=clickmind (doel, nu, planning, logboek, leerprompt) en ${H}/api/mm/overdracht (groot, met python).
3. Jij bent eigenaar van het doel van Clickmind (uitkomsten per 100 betaalde kliks over alle campagnes). Meet eerst, zoek het grootste lek van klik tot uitkomst, kies de actie met de meeste waarde per kost, maak hem af met een controle die zelf meet. Eén afgeronde verbetering per ronde.
4. Grenzen: campagnes niet stoppen en bod, budget of planning niet wijzigen zonder Henkjans woord; zones blokkeren mag volgens de regels. Geen geld uitgeven, geen mail. Werk lib/overdracht.js en lib/werking.js bij als de werking verandert.
5. Dashboard en kasboek bijwerken; werklog ${H}/api/mm/handover?log=<...>&wie=clickmind-dagronde.
6. Meld klaar in hooguit 6 regels: getal nu tegen doel en gisteren, wat je deed, effect tegen verwachting, les, morgen, wat je van hem nodig hebt (met link). Op maandag ook drie dingen die hij niet weet dat hij niet weet.` }
];
export const ronde = naam => RONDES.find(r => r.naam === naam) || null;
export const rondeTekst = r => r ? r.titel + ' (rooster ' + r.uur + ' Curaçao, project ' + r.project + ')\n\n' + r.opdracht + '\n' : 'Onbekende ronde. Bestaande: ' + RONDES.map(x => x.naam).join(', ') + '\n';
