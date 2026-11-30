// Distinct application topics fixed before comparison. Final two topics are reserved.
const rows = [
 ['servieshuur','vraag','aantal','materiaal','Ons buurtcafé wil servies huren voor een diner.','Our community café needs to hire tableware for a dinner.','Unser Nachbarschaftscafé möchte Geschirr für ein Essen leihen.'],
 ['koelruimte','aanbod','volume','duur','Onze coöperatie heeft een koelcel beschikbaar.','Our co-op can offer cold storage space.','Unsere Genossenschaft hat Platz im Kühlraum.'],
 ['pontbericht','bericht','ontvanger','geldigheid','Ik wil reizigers laten weten dat de pont tijdelijk elders vertrekt.','I want to tell passengers that the ferry is temporarily leaving from a different pier.','Ich möchte Fahrgäste über die vorübergehend andere Fähranlegestelle informieren.'],
 ['tekenmaatje','ontmoeten','gezelschap','ritme','Ik zoek iemand om buiten mee te tekenen.','I would like to find someone to sketch outdoors with.','Ich suche jemanden zum gemeinsamen Zeichnen im Freien.'],
 ['lampenkeuze','verkennen','prioriteit','gebruik','Ik vergelijk leeslampen voor onze gezamenlijke ruimte.','I am comparing reading lights for our shared room.','Ich vergleiche Leselampen für unseren Gemeinschaftsraum.'],
 ['foliesnijder','vraag','formaat','afwerking','Ik zoek iemand die onze raamfolie op maat kan snijden.','We need someone to cut window film to size.','Wir suchen jemanden für den Zuschnitt von Fensterfolie.'],
 ['cursushulp','aanbod','niveau','vorm','Ik bied hulp aan voor een cursus gebarentaal.','I can help with a sign language course.','Ich biete Unterstützung für einen Gebärdensprachkurs an.'],
 ['zaalbericht','bericht','bereik','actie','Ik wil de betrokkenen laten weten waar de repetitie nu is.','I want the people involved to know where rehearsal has moved.','Ich möchte den Beteiligten den neuen Probenort mitteilen.'],
 ['sterkijken','ontmoeten','sfeer','gezelschap','Ik wil samen met iemand naar de sterren kijken.','I would like to meet someone to go stargazing together.','Ich möchte mit jemandem zusammen Sterne beobachten.'],
 ['plantbakkeuze','verkennen','gebruik','prioriteit','Ik wil weten welke plantenbak past bij mijn balkon.','I want to decide which planter suits my balcony.','Ich möchte herausfinden, welcher Pflanzkübel zu meinem Balkon passt.'],
];
export const nieuweOnderwerpen=rows.map(([id,rol,eerste,tweede,nl,en,de],i)=>({id,rol,eerste,tweede,tekst:{nl,en,de},split:i<8?'dev':'test'}));
