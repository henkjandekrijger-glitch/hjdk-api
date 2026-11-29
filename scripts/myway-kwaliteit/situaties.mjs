// Authored briefs for the controlled dialogue replay. The last three topics in each
// role are reserved for development (1) and final evaluation (2), in all languages.
const rows = `
dozen|vraag|formaat|materiaal|Ik zoek verzenddozen voor aardewerk.|I need shipping boxes for pottery.|Ich suche Versandkartons für Keramik.
drukwerk|vraag|oplage|afwerking|We willen menukaarten laten drukken voor ons café.|Our café needs printed menus.|Unser Café möchte Speisekarten drucken lassen.
interim|vraag|inzet|werk|We zoeken tijdelijk een planner voor onze werkplaats.|We need an interim planner for our workshop.|Wir suchen vorübergehend jemanden für die Werkstattplanung.
koelwagen|vraag|capaciteit|duur|Ik wil een koelwagen huren om taarten te vervoeren.|I'd like to hire a refrigerated van for cakes.|Ich möchte einen Kühlwagen für Torten mieten.
onderdelen|vraag|materiaal|afwerking|Onze machinebouwer zoekt iemand die beugels op tekening kan maken.|Our machine builder needs brackets made to a drawing.|Unser Maschinenbauer sucht jemanden für Halterungen nach Zeichnung.
vertaling|vraag|taal|vorm|Ik zoek iemand die een audiotour voor bezoekers vertaalt.|I need someone to translate an audio tour for visitors.|Ich brauche jemanden für die Übersetzung einer Audiotour.
reparatie|vraag|onderdeel|werkwijze|Mijn fiets heeft een reparatie nodig voor de volgende rit.|I need my bicycle repaired before the next ride.|Mein Fahrrad muss vor der nächsten Tour repariert werden.
linnen|vraag|maatserie|aantal|Voor een pension willen we bedlinnen bestellen.|We need bed linen for a guesthouse.|Wir möchten Bettwäsche für eine Pension bestellen.
koorrepetitie|vraag|capaciteit|uitrusting|Ons koor zoekt een repetitieruimte met vrije avonden.|Our choir is looking for an evening rehearsal room.|Unser Chor sucht einen Proberaum für abends.
etiketten|vraag|drager|oplage|Voor onze confituur zoek ik etiketten die op de pot blijven zitten.|We need labels that will stay on our jam jars.|Für unsere Marmelade suche ich Etiketten, die auf dem Glas haften.
keuken|aanbod|uitrusting|inzet|Ik stel mijn professionele keuken beschikbaar op vrije dagen.|My commercial kitchen is available on its unused days.|Ich stelle meine Profiküche an freien Tagen zur Verfügung.
resthout|aanbod|materiaal|volume|We hebben resthout over dat een andere werkplaats kan gebruiken.|We have spare timber another workshop could use.|Wir haben Restholz für eine andere Werkstatt übrig.
drukpers|aanbod|oplage|afwerking|Onze drukpers heeft plek voor een extra opdracht.|We have room for another job on our printing press.|Unsere Druckerei hat Platz für einen zusätzlichen Auftrag.
mentor|aanbod|vorm|niveau|Ik begeleid graag een beginnende maker in mijn atelier.|I'd be happy to mentor a new maker in my studio.|Ich begleite gerne jemanden beim Einstieg in die Atelierarbeit.
koerier|aanbod|volume|inzet|Op onze retourritten is nog ruimte voor pakketten.|Our return trips have space for more parcels.|Auf unseren Rückfahrten ist noch Platz für Pakete.
rechten|aanbod|gebruik|duur|Ik geef illustraties van eigen hand in licentie.|I license illustrations that I draw myself.|Ich lizenziere meine eigenen Illustrationen.
ondertitels|aanbod|taal|vorm|Mijn studio maakt ondertitels voor korte films.|My studio offers subtitles for short films.|Mein Studio bietet Untertitel für Kurzfilme an.
naaiwerk|aanbod|werk|inzet|Ons naaiatelier neemt kleine reparatieopdrachten aan.|Our sewing studio is taking on small repair jobs.|Unser Nähatelier nimmt kleine Reparaturaufträge an.
bakfiets|aanbod|duur|capaciteit|Mijn bakfiets mag worden geleend op dagen dat ik thuis werk.|I can lend my cargo bike on days I work from home.|Ich kann mein Lastenrad an meinen Homeofficetagen verleihen.
appelkrat|aanbod|aantal|materiaal|Onze boomgaard heeft herbruikbare fruitkratten over.|Our orchard has reusable crates available for others.|Unser Obsthof hat Mehrwegkisten abzugeben.
ingang|bericht|inhoud|geldigheid|Ik wil concertbezoekers laten weten dat de ingang is verplaatst.|I'd like to tell concertgoers that the entrance has moved.|Ich möchte Konzertgästen mitteilen, dass der Eingang verlegt wurde.
water|bericht|actie|geldigheid|Kun je aan de moestuinders doorgeven dat de waterpomp weer werkt?|Can you tell the plot holders that the water pump works again?|Kannst du den Gärtnern mitteilen, dass die Wasserpumpe wieder läuft?
dienstregeling|bericht|bereik|geldigheid|Onze reizigers moeten weten dat de ochtendbus een andere halte krijgt.|We need to tell riders that the morning bus will use a different stop.|Unsere Fahrgäste sollen erfahren, dass der Morgenbus eine andere Haltestelle anfährt.
rooster|bericht|actie|kanaal|Ik heb een roosterwijziging voor de vrijwilligers van de boekenmarkt.|I have a rota update for the book fair volunteers.|Ich habe eine Dienstplanänderung für die Helfer des Büchermarkts.
gevonden|bericht|bereik|reactie|Iemand liet een schetsboek liggen bij het buurthuis. Ik wil dat daar onder de aandacht brengen.|Someone left a sketchbook at the community centre. I want to get the word out.|Im Nachbarschaftshaus blieb ein Skizzenbuch liegen. Ich möchte das dort bekannt machen.
buurtmaaltijd|bericht|ontvanger|actie|Ik wil het bericht verspreiden dat er porties over zijn van de buurtmaaltijd.|I'd like to spread the word about leftover portions from the community meal.|Ich möchte die Nachricht über übrige Portionen vom Nachbarschaftsessen weitergeben.
repetitienieuws|bericht|kanaal|geldigheid|Ik heb een mededeling voor orkestleden over een verplaatste repetitie.|I have a notice for the orchestra about a rehearsal change.|Ich habe eine Mitteilung für die Orchestermitglieder zur verschobenen Probe.
ophaalpunt|bericht|actie|bereik|We willen deelnemers informeren over een nieuw ophaalpunt voor de fietstocht.|We want to notify riders of a new collection point for the cycle tour.|Wir möchten die Teilnehmenden über einen neuen Abholort für die Radtour informieren.
lift|bericht|geldigheid|reactie|De lift bij de leeszaal is weer open. Kunnen jullie dat de bezoekers laten weten?|The lift by the reading room is open again. Could you pass that on to visitors?|Der Aufzug am Lesesaal ist wieder offen. Könnt ihr den Gästen Bescheid geben?
zaaldienst|bericht|actie|kanaal|Ik wil de zaalvrijwilligers vertellen dat hun briefing is verplaatst.|Could you let the venue volunteers know their briefing has moved?|Die Helfer im Saal sollen von der verschobenen Einweisung erfahren.
wandelen|ontmoeten|tempo|gezelschap|Ik wil iemand ontmoeten om samen te wandelen.|I'd like to meet someone to go walking together.|Ich möchte jemanden zum gemeinsamen Wandern kennenlernen.
koffiedate|ontmoeten|sfeer|vorm|Ik zoek een ontspannen koffiedate om te kijken of het klikt.|I'd like a relaxed coffee date to see if we click.|Ich suche ein entspanntes Kaffeedate zum Kennenlernen.
taalmaatje|ontmoeten|taal|ritme|Ik zou graag met een taalmaatje oefenen.|I'd like to practise with a language partner.|Ich würde gerne mit einem Sprachpartner üben.
boeken|ontmoeten|onderwerp|gezelschap|Ik zoek gezelschap om over boeken te praten.|I'd like some company to talk about books.|Ich suche Gesellschaft für ein Gespräch über Bücher.
klimmen|ontmoeten|niveau|ritme|Ik zou graag met iemand gaan boulderen.|I'd like to go bouldering with someone.|Ich würde gerne mit jemandem bouldern gehen.
spelavond|ontmoeten|gezelschap|sfeer|Ik wil mensen leren kennen voor een spelavond.|I'd like to meet people for a games night.|Ich möchte Leute für einen Spieleabend kennenlernen.
zingen|ontmoeten|niveau|vorm|Ik zoek iemand om samen voor ons plezier te zingen.|I'm looking for someone to sing with for fun.|Ich suche jemanden, um zum Spaß zusammen zu singen.
museum|ontmoeten|tempo|sfeer|Ik zou graag samen met iemand een tentoonstelling bezoeken.|I'd like company for a visit to an exhibition.|Ich würde gerne gemeinsam mit jemandem eine Ausstellung besuchen.
muziekdate|ontmoeten|sfeer|gezelschap|Ik zou een andere vrijgezel willen ontmoeten bij een klein concert.|I'd like to meet another single person at a small gig.|Ich würde gerne bei einem kleinen Konzert einen anderen Single kennenlernen.
nieuwindestad|ontmoeten|vorm|ritme|Ik ben net verhuisd en wil nieuwe mensen leren kennen.|I've just moved and would like to make new friends.|Ich bin gerade umgezogen und würde gerne neue Kontakte knüpfen.
keuzefiets|verkennen|prioriteit|gebruik|Ik twijfel tussen een fiets huren en er een kopen.|I'm trying to decide whether to hire a bike or buy one.|Ich schwanke zwischen einem Leihfahrrad und dem Kauf.
factuur|verkennen|knelpunt|werkwijze|Ik wil begrijpen wat onze factuurverwerking zo traag maakt.|I want to understand what slows down our invoice processing.|Ich möchte verstehen, was unsere Rechnungsbearbeitung ausbremst.
leren|verkennen|niveau|leerdoel|Ik wil weten hoe ik zelf een geluidsopname kan monteren.|I want to find out how to edit an audio recording myself.|Ich möchte herausfinden, wie ich selbst eine Tonaufnahme schneiden kann.
repareren|verkennen|onderdeel|prioriteit|Ik twijfel of het zin heeft mijn platenspeler te laten repareren.|I'm wondering whether my record player is worth repairing.|Ich überlege, ob sich die Reparatur meines Plattenspielers lohnt.
werkvorm|verkennen|leerdoel|niveau|Ik probeer te kiezen hoe ons team een nieuwe vaardigheid kan leren.|I'm comparing ways for our team to learn a new skill.|Ich vergleiche Möglichkeiten, wie unser Team etwas Neues lernen kann.
voorraad|verkennen|knelpunt|prioriteit|Ik wil doorgronden waarom onze voorraad steeds uit balans raakt.|I'd like to figure out why our stock levels keep getting out of balance.|Ich möchte herausfinden, warum unsere Lagerbestände ständig ins Ungleichgewicht geraten.
gereedschap|verkennen|gebruik|prioriteit|Ik wil eerst snappen welk gereedschap bij mijn klus past.|I'd like to work out which tools suit my project.|Ich möchte erst verstehen, welches Werkzeug für mein Projekt passt.
atelierkeuze|verkennen|gebruik|prioriteit|Ik weeg af of ik een atelier moet delen of alleen huren.|I'm weighing up whether to share a studio or rent one alone.|Ich möchte abwägen, ob ich ein Atelier teilen oder alleine mieten sollte.
routekeuze|verkennen|prioriteit|tempo|Ik wil uitzoeken welke van twee wandelroutes bij mij past.|I'd like help choosing between two walking routes.|Ich möchte herausfinden, welche von zwei Wanderrouten zu mir passt.
archief|verkennen|drager|gebruik|Ik wil weten of ik mijn fotoarchief beter kan digitaliseren of op papier bewaren.|I'm trying to decide between digitising my photo archive and keeping prints.|Ich möchte entscheiden, ob ich mein Fotoarchiv digitalisieren oder auf Papier behalten soll.
`.trim().split('\n');

export const rollen = ['vraag', 'aanbod', 'bericht', 'ontmoeten', 'verkennen'];
export const talen = ['nl', 'en', 'de'];
export const families = rows.map((row, i) => {
  const [id, rol, eerste, tweede, nl, en, de] = row.split('|');
  const topic = i % 10;
  return {id, rol, eerste, tweede, tekst:{nl, en, de}, split:topic < 7 ? 'train' : topic === 7 ? 'dev' : 'test'};
});
