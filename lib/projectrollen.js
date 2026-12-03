// Organisatie-indeling, los van doelen, toestemming, budgetten en projecthistorie.
const FACILITAIR = Object.freeze({
  clickmind:'Alle distributieklikken én de volledige gebruikersreis: meetgaten, conversielekken, experimenten, bevestigde uitkomsten en terugkeer. Campagnes valt hieronder.',
  // Henkjan 1 dec 2026: "Voeg mail post lus samen met mailmind en haal hier weg": Mail (POST-lus) is opgegaan in Mailmind; project mail staat in het archief.
  mailmind:'Abonnees aantrekken en behouden én gerichte projectcontacten: relevante ontvanger, concrete vraag, antwoord, aantoonbaar gebruik in het project. Alle mail via POST-lus, toestemming en bezorgbewaking.',
  mail:'Opgegaan in Mailmind.',
  video:'Videoproductie, distributie en meetbare bijdrage per project.',
  distributie:'Alles organisch: kanalenkaart en distributie-ronde, sociale posts via Zernio, Videomind en ZICHT (Google en AI).',
  omzet:'Omzet min kosten per dag, week en maand, overall of per project (kasboek).',
  campagnes:'Gedeelde campagne-uitvoering, doeltracking en budgetbewaking.',
  dashboard:'Regie: hnkjn.me, outcomes, uitvoering, kosten en capaciteit, leerlus en instructieregister.',
  kosten:'Resourcegebruik, kosten en rendement van alle diensten.'
});
export function projectRol(id){return Object.hasOwn(FACILITAIR,id)?{rol:'facilitair',groep:'Facilitair',bijdrage:FACILITAIR[id]}:{rol:'project',groep:'Projecten',bijdrage:''};}
export const FACILITAIRE_DIENSTEN = Object.freeze([
  {naam:'Journey Learning',onder:'clickmind',bijdrage:'Meet alle primaire gebruikersreizen, grootste lek per project en getoetste verbeteringen.',url:'https://hjdk-api-henq.vercel.app/api/mm/dashboard?minds=journey'},
  {naam:'Projectcontacten',onder:'mailmind',bijdrage:'Van specifieke vraag en geverifieerde reply naar werkelijk gebruikte informatie, rechten of contact.',url:'https://hjdk-api-henq.vercel.app/api/mm/dashboard?minds=contacten'},
  {naam:'DemandRadar',onder:'demandradar',bijdrage:'Vraag, trends en kansen voor de projecten.',url:'https://demandradar-ivory.vercel.app/'},
  {naam:'ZICHT',onder:'distributie',bijdrage:'Organische vindbaarheid in zoekmachines en AI.',url:'https://hjdk-api-henq.vercel.app/api/zicht?op=stand'},
  {naam:'Sociale distributie · Zernio',onder:'distributie',bijdrage:'Publiceren en meten via de bestaande gekoppelde kanalen.',url:'https://hjdk-api-henq.vercel.app/geheugen'},
  {naam:'News',onder:'dashboard',bijdrage:'Kranten en nieuws lezen en delen (Henkjan 1 dec 2026: "Onder regie komt nog hnkjn.me/news").',url:'https://hnkjn.me/news'},
  {naam:'Centrale leerlus',onder:'dashboard',bijdrage:'Bewijs en lessen delen op het moment dat een project ze nodig heeft.',url:'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=leerprompt'}
]);
