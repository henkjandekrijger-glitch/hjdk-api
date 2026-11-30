// New synthetic topics. Topic number five in each role is held out before replay.
// The question contract and fault modes are shared with the earlier benchmark.
import {situaties as generate} from './corpus.mjs';
const rows=`
tentpanelen|vraag|materiaal|formaat|Ik zoek zijpanelen voor een markttent, geen complete tent.|I need side panels for a market tent, not a whole tent.|Ich suche Seitenwände für einen Marktstand, kein ganzes Zelt.
museumscan|vraag|drager|aantal|Ons museum wil oude landkaarten laten scannen zonder ze te verkopen.|Our museum needs old maps scanned without selling them.|Unser Museum möchte alte Landkarten scannen lassen, nicht verkaufen.
kostuum|vraag|werk|duur|Onze toneelgroep zoekt hulp bij kostuums voor een voorstelling volgende maand.|Our theatre group needs costume help for a show next month.|Unsere Theatergruppe braucht Kostümhilfe für eine Aufführung nächsten Monat.
regenbak|vraag|capaciteit|materiaal|Ik wil een regenwaterbak laten maken voor een schooltuin.|I need a rainwater tank made for a school garden.|Ich suche einen Regenwassertank für einen Schulgarten.
platenhoes|vraag|oplage|afwerking|Ons platenlabel zoekt bedrukte platenhoezen voor een latere uitgave.|Our record label needs printed sleeves for a later release.|Unser Plattenlabel sucht bedruckte Hüllen für eine spätere Veröffentlichung.
donkerekamer|aanbod|uitrusting|duur|Mijn fotoclub biedt een donkere kamer aan, niet de apparatuur te koop.|My photo club offers use of a darkroom, not equipment for sale.|Mein Fotoclub bietet eine Dunkelkammer zur Nutzung, keine Geräte zum Verkauf.
lasbank|aanbod|materiaal|inzet|Onze metaalwerkplaats heeft vrije uren op de lasbank volgende maand.|Our metal workshop has spare welding-bench time next month.|Unsere Metallwerkstatt hat nächsten Monat freie Zeiten an der Schweißbank.
projector|aanbod|vorm|duur|Ik leen mijn projector uit aan buurtgroepen en verkoop hem niet.|I lend my projector to neighbourhood groups; it is not for sale.|Ich verleihe meinen Projektor an Nachbarschaftsgruppen und verkaufe ihn nicht.
zwembadles|aanbod|niveau|ritme|Ik kan zwemles geven aan volwassenen die opnieuw willen beginnen.|I can teach swimming to adults who want to start again.|Ich kann Erwachsenen Schwimmen beibringen, die neu anfangen möchten.
audiohok|aanbod|uitrusting|duur|Onze omroep stelt een opnamehok beschikbaar op vrije middagen.|Our station offers a recording booth on unused afternoons.|Unser Sender stellt eine Aufnahmekabine an freien Nachmittagen bereit.
brugbericht|bericht|actie|geldigheid|Ik wil fietsers melden dat de houten brug volgende week dicht is.|I want to tell cyclists the wooden bridge will be closed next week.|Ich möchte Radfahrern melden, dass die Holzbrücke nächste Woche gesperrt ist.
plantendag|bericht|bereik|geldigheid|Ik wil een ruildag voor planten aankondigen, geen planten verkopen.|I want to announce a plant swap, not sell plants.|Ich möchte einen Pflanzentausch ankündigen, keine Pflanzen verkaufen.
oefenstop|bericht|ontvanger|actie|Ik heb een bericht over een gewijzigde EHBO-oefening voor cursisten.|I have a notice about a changed first-aid practice for trainees.|Ich habe eine Mitteilung zur geänderten Erste-Hilfe-Übung für Teilnehmende.
parkconcert|bericht|kanaal|reactie|Ik wil de bezoekers laten weten dat het parkconcert binnen plaatsvindt.|I want to tell visitors the park concert is moving indoors.|Ich möchte Gästen mitteilen, dass das Parkkonzert nach drinnen verlegt wird.
veerpont|bericht|actie|geldigheid|Ik wil pontreizigers waarschuwen dat de laatste overtocht vervroegd is.|I want to warn ferry users that the last crossing is earlier.|Ich möchte Fährgäste warnen, dass die letzte Überfahrt früher stattfindet.
vogeltocht|ontmoeten|tempo|gezelschap|Ik zoek iemand om vogels te kijken, geen betaalde gids.|I want someone to go birdwatching with, not a paid guide.|Ich suche jemanden zum Vogelbeobachten, keinen bezahlten Führer.
tekenmaat|ontmoeten|niveau|ritme|Ik wil iemand leren kennen om samen buiten te tekenen.|I would like to meet someone to sketch outdoors together.|Ich möchte jemanden kennenlernen, um gemeinsam draußen zu zeichnen.
theedate|ontmoeten|sfeer|vorm|Ik zoek een rustige theedate om elkaar te leren kennen.|I would like a quiet tea date to get to know each other.|Ich suche ein ruhiges Tee-Date zum Kennenlernen.
schaken|ontmoeten|niveau|gezelschap|Ik zoek een schaakmaatje zonder competitieverplichting.|I want a chess partner without a competition commitment.|Ich suche einen Schachpartner ohne Wettkampfpflicht.
sterren|ontmoeten|tempo|ritme|Ik wil samen met iemand sterren kijken op heldere avonden.|I would like company for stargazing on clear evenings.|Ich möchte mit jemandem an klaren Abenden Sterne beobachten.
isolatiekeus|verkennen|prioriteit|werkwijze|Ik wil eerst begrijpen welke isolatie past en nog geen offerte aanvragen.|I want to understand insulation options before requesting a quote.|Ich möchte Dämmoptionen verstehen und noch kein Angebot anfordern.
tuinkeus|verkennen|gebruik|prioriteit|Ik twijfel tussen een moestuinbak en planten in de volle grond.|I am choosing between raised beds and growing directly in the ground.|Ich schwanke zwischen Hochbeeten und Pflanzen im Boden.
geluidskeus|verkennen|knelpunt|werkwijze|Ik wil uitzoeken waarom onze vergaderruimte zo galmt.|I want to work out why our meeting room echoes so much.|Ich möchte herausfinden, warum unser Besprechungsraum so hallt.
ticketkeus|verkennen|prioriteit|gebruik|Ik wil begrijpen welk kaartverkoopsysteem bij een klein festival past.|I want to understand which ticketing system suits a small festival.|Ich möchte verstehen, welches Ticketsystem zu einem kleinen Festival passt.
compostkeus|verkennen|capaciteit|werkwijze|Ik wil eerst leren hoe onze buurt gezamenlijk kan composteren.|I first want to learn how our neighbourhood can compost together.|Ich möchte zuerst lernen, wie unsere Nachbarschaft gemeinsam kompostieren kann.
`.trim().split('\n');
export const families=rows.map((r,i)=>{
  const [id,rol,eerste,tweede,nl,en,de]=r.split('|');
  return {id:'nov30-'+id,rol,eerste,tweede,tekst:{nl,en,de},split:i%5===4?'test':'train'};
});
export function* situaties(){yield*generate({families,count:f=>f.split==='test'?40:50});}
