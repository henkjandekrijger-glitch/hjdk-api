// Each line describes a single decision and answers on that same dimension.
const rows = `
formaat|eisen|Formaat;Welk formaat past bij de inhoud?;Klein/Middelgroot/Groot|Size;What size fits the contents?;Small/Medium/Large|Größe;Welche Größe passt zum Inhalt?;Klein/Mittel/Groß
materiaal|eisen|Materiaal;Welk materiaal heeft je voorkeur?;Karton/Hout/Kunststof|Material;Which material works best?;Cardboard/Wood/Plastic|Material;Welches Material kommt infrage?;Karton/Holz/Kunststoff
oplage|omvang|Oplage;Hoe groot is de eerste oplage?;50 exemplaren/250 exemplaren/1.000 exemplaren|Print run;How many copies are in the first run?;50 copies/250 copies/1,000 copies|Auflage;Wie groß ist die erste Auflage?;50 Stück/250 Stück/1.000 Stück
afwerking|eisen|Afwerking;Welke afwerking past?;Mat/Glanzend/Onbehandeld|Finish;Which finish would work?;Matt/Glossy/Unfinished|Oberfläche;Welche Oberfläche passt?;Matt/Glänzend/Unbehandelt
inzet|omvang|Inzet;Welke inzet past?;Een dag per week/Drie dagen per week/Voltijd|Availability;How much time should it cover?;One day a week/Three days a week/Full time|Zeitumfang;Welcher Zeitumfang passt?;Ein Tag pro Woche/Drei Tage pro Woche/Vollzeit
werk|werk|Werkzaamheden;Welke taak staat voorop?;Planning/Uitvoering/Controle|Main task;Which task comes first?;Planning/Hands-on work/Quality checks|Aufgabe;Welche Aufgabe steht im Vordergrund?;Planung/Ausführung/Prüfung
capaciteit|omvang|Capaciteit;Welke capaciteit is nodig?;Klein/Gemiddeld/Groot|Capacity;What capacity would work?;Small/Medium/Large|Kapazität;Welche Kapazität wird benötigt?;Klein/Mittel/Groß
duur|termijn|Duur;Voor hoelang is dit bedoeld?;Eén dag/Een week/Een maand|Duration;How long is it for?;One day/One week/One month|Dauer;Für wie lange ist das gedacht?;Einen Tag/Eine Woche/Einen Monat
taal|eisen|Taal;Welke taal staat centraal?;Engels/Spaans/Duits|Language;Which language should we focus on?;English/Spanish/German|Sprache;Um welche Sprache geht es?;Englisch/Spanisch/Deutsch
vorm|eisen|Vorm;Welke vorm werkt voor jou?;Persoonlijk/Online/Schriftelijk|Format;Which format works for you?;In person/Online/In writing|Form;Welche Form passt für dich?;Persönlich/Online/Schriftlich
onderdeel|inhoud|Onderdeel;Welk onderdeel geeft het probleem?;Een bewegend onderdeel/De behuizing/De aansluiting|Affected part;Which part is causing the problem?;A moving part/The housing/The connector|Bauteil;Welches Bauteil macht Probleme?;Ein bewegliches Teil/Das Gehäuse/Der Anschluss
werkwijze|werk|Werkwijze;Hoe wil je dit aanpakken?;Samen uitzoeken/Laten uitvoeren/Eerst een inschatting|Approach;How would you like to handle this?;Work through it together/Get it done for me/Get an assessment first|Vorgehen;Wie möchtest du vorgehen?;Gemeinsam prüfen/Erledigen lassen/Erst einschätzen lassen
maatserie|eisen|Maat;Welke maat moet passen?;Eenpersoons/Tweepersoons/Extra breed|Bed size;What bed size must it fit?;Single/Double/Extra wide|Bettgröße;Welche Bettgröße soll es sein?;Einzelbett/Doppelbett/Überbreite
aantal|omvang|Aantal;Hoeveel stuks betreft het?;Tien/Vijftig/Tweehonderd|Quantity;How many units are involved?;Ten/Fifty/Two hundred|Stückzahl;Wie viele Stück sind es?;Zehn/Fünfzig/Zweihundert
uitrusting|eisen|Uitrusting;Wat moet er aanwezig zijn?;Alleen de basis/Specifieke apparatuur/Volledige uitrusting|Equipment;What equipment is essential?;Just the basics/Specific equipment/Fully equipped|Ausstattung;Welche Ausstattung muss vorhanden sein?;Nur Grundausstattung/Bestimmte Geräte/Komplett ausgestattet
drager|inhoud|Ondergrond;Op welke ondergrond komt het?;Papier/Glas/Kunststof|Surface;What surface will it go on?;Paper/Glass/Plastic|Träger;Auf welchen Träger kommt es?;Papier/Glas/Kunststoff
volume|omvang|Volume;Om welk volume gaat het?;Een doos/Een pallet/Meerdere pallets|Volume;What volume is involved?;One box/One pallet/Several pallets|Volumen;Um welches Volumen geht es?;Ein Karton/Eine Palette/Mehrere Paletten
niveau|eisen|Niveau;Welk niveau past het beste?;Beginner/Enige ervaring/Gevorderd|Level;Which level fits best?;Beginner/Some experience/Advanced|Niveau;Welches Niveau passt am besten?;Anfänger/Etwas Erfahrung/Fortgeschritten
gebruik|doel|Gebruik;Waarvoor wil je het gebruiken?;Thuis/Voor een vereniging/Zakelijk|Use;What will it be used for?;At home/For a club/For a business|Nutzung;Wofür soll es genutzt werden?;Privat/Für einen Verein/Geschäftlich
inhoud|inhoud|Boodschap;Wat is de kern van je bericht?;Een wijziging/Een uitnodiging/Een herinnering|Message;What is the main point of your message?;A change/An invitation/A reminder|Nachricht;Was ist der Kern deiner Nachricht?;Eine Änderung/Eine Einladung/Eine Erinnerung
geldigheid|termijn|Geldigheid;Tot wanneer is het bericht relevant?;Tot vanavond/Tot na het weekend/Tot de volgende editie|Expiry;When will the notice stop being useful?;This evening/After the weekend/At the next edition|Gültigkeit;Bis wann ist die Nachricht relevant?;Bis heute Abend/Bis nach dem Wochenende/Bis zur nächsten Ausgabe
actie|doel|Gewenste reactie;Wat hoop je dat de ontvangers doen?;Alleen lezen/Even bevestigen/Zich aanmelden|Requested action;What would you like readers to do?;Just read it/Confirm receipt/Sign up|Gewünschte Reaktion;Was sollen die Empfänger tun?;Nur lesen/Kurz bestätigen/Sich anmelden
bereik|eisen|Verspreiding;Hoe breed mag het worden gedeeld?;Alleen de groep/Ook introducés/Openbaar|Sharing;How widely may it be shared?;Group members only/Guests too/Publicly|Verbreitung;Wie weit darf es geteilt werden?;Nur die Gruppe/Auch Gäste/Öffentlich
kanaal|eisen|Antwoordkanaal;Waar mogen reacties binnenkomen?;In de chat/Per e-mail/Beide kanalen|Reply channel;Where would you like replies?;In the chat/By email/Either channel|Antwortkanal;Wo dürfen Antworten ankommen?;Im Chat/Per E-Mail/Beides
reactie|eisen|Reactie;Welke reactie zou helpen?;Een bevestiging/Een vraag/Geen reactie nodig|Response;What sort of reply would help?;Acknowledgement/A question/No reply needed|Rückmeldung;Welche Rückmeldung würde helfen?;Eine Bestätigung/Eine Frage/Keine Antwort nötig
ontvanger|inhoud|Ontvangers;Voor wie is de boodschap bedoeld?;De deelnemers/Vrijwilligers/Omwonenden|Audience;Who should receive the message?;Participants/Volunteers/Neighbours|Empfänger;Für wen ist die Nachricht gedacht?;Teilnehmende/Helfer/Nachbarn
tempo|eisen|Tempo;Welk tempo past bij je?;Rustig/Gemiddeld/Stevig|Pace;What pace suits you?;Leisurely/Moderate/Brisk|Tempo;Welches Tempo passt?;Gemütlich/Mittel/Sportlich
gezelschap|omvang|Gezelschap;Met hoeveel mensen voel je je prettig?;Met één persoon/Klein groepje/Grotere groep|Group size;How many people would you feel comfortable with?;One other person/A small group/A larger group|Gruppe;Mit wie vielen Menschen fühlst du dich wohl?;Zu zweit/Kleine Runde/Größere Gruppe
sfeer|eisen|Sfeer;Wat voor sfeer spreekt je aan?;Rustig/Levendig/Spontaan|Atmosphere;What sort of atmosphere would you enjoy?;Quiet/Lively/Spontaneous|Atmosphäre;Welche Atmosphäre gefällt dir?;Ruhig/Lebhaft/Spontan
ritme|termijn|Frequentie;Hoe vaak zou je willen afspreken?;Eenmalig/Elke week/Elke maand|Frequency;How often would you like to meet?;Just once/Every week/Every month|Häufigkeit;Wie oft möchtest du dich treffen?;Einmal/Wöchentlich/Monatlich
onderwerp|inhoud|Gespreksthema;Waar zou je over willen praten?;Een ervaring/Een idee/Een gezamenlijke interesse|Topic;What would you enjoy talking about?;An experience/An idea/A shared interest|Gesprächsthema;Worüber würdest du gerne sprechen?;Ein Erlebnis/Eine Idee/Ein gemeinsames Interesse
prioriteit|eisen|Prioriteit;Wat weegt het zwaarst bij je keuze?;Prijs/Gemak/Levensduur|Priority;What matters most in your decision?;Price/Convenience/Useful life|Priorität;Was zählt bei deiner Entscheidung am meisten?;Preis/Komfort/Lebensdauer
knelpunt|situatie|Knelpunt;Waar loopt het als eerste vast?;Bij de invoer/Bij de overdracht/Bij de controle|Bottleneck;Where do things first get stuck?;At input/At handover/At review|Engpass;Wo hakt es zuerst?;Bei der Eingabe/Bei der Übergabe/Bei der Kontrolle
leerdoel|doel|Leerdoel;Wat wil je daarna zelf kunnen?;De basis toepassen/Zelfstandig uitvoeren/Iemand begeleiden|Learning goal;What would you like to do afterwards?;Apply the basics/Work independently/Coach someone else|Lernziel;Was möchtest du danach selbst können?;Grundlagen anwenden/Allein ausführen/Jemanden anleiten
plaats|regio|Plaats;Welke plaats past?;Leeds/Gouda/Bremen|Location;Which location would suit you?;Leeds/Gouda/Bremen|Ort;Welcher Ort passt?;Leeds/Gouda/Bremen
moment|termijn|Tijdstip;Wanneer moet dit gebeuren?;Vrijdagavond/Zaterdagmiddag/Maandagochtend|Timing;When should this happen?;Friday evening/Saturday afternoon/Monday morning|Termin;Wann soll das stattfinden?;Freitagabend/Samstagnachmittag/Montagmorgen
`.trim().split('\n');

const catalog = new Map();
for (const row of rows) {
  const [key, group, ...langs] = row.split('|');
  const entry = {};
  for (const [i, lang] of ['nl','en','de'].entries()) {
    const [label, question, options] = langs[i].split(';');
    entry[lang] = {id:'c-'+key, groep:group, label, vraag:question, pills:options.split('/')};
  }
  catalog.set(key,entry);
}
export function criterium(key, language) {
  return structuredClone(catalog.get(key)[language]);
}
