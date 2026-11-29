// Organisatie-indeling, los van doelen, toestemming, budgetten en projecthistorie.
const FACILITAIR = Object.freeze({
  clickmind:'Distributie, klikkwaliteit en conversielessen voor de projecten.',
  mailmind:'Mailresultaten, reacties en geleerde verbeteringen voor de projecten.',
  mail:'Verzending, juiste afzenders, toestemming en afleverstatus.',
  video:'Videoproductie, distributie en meetbare bijdrage per project.',
  campagnes:'Gedeelde campagne-uitvoering, doeltracking en budgetbewaking.',
  dashboard:'Centrale regie, outcomes, uitvoering en leerlussen.',
  kosten:'Resourcegebruik, kosten en rendement van alle diensten.'
});
export function projectRol(id){return Object.hasOwn(FACILITAIR,id)?{rol:'facilitair',groep:'Facilitair',bijdrage:FACILITAIR[id]}:{rol:'project',groep:'Projecten',bijdrage:''};}
export const FACILITAIRE_DIENSTEN = Object.freeze([
  {naam:'DemandRadar',bijdrage:'Vraag, trends en kansen voor de projecten.',url:'https://demandradar-ivory.vercel.app/'},
  {naam:'ZICHT',bijdrage:'Organische vindbaarheid in zoekmachines en AI.',url:'https://hjdk-api-henq.vercel.app/api/zicht?op=stand'},
  {naam:'Sociale distributie · Zernio',bijdrage:'Publiceren en meten via de bestaande gekoppelde kanalen.'},
  {naam:'Centrale leerlus',bijdrage:'Bewijs en lessen delen op het moment dat een project ze nodig heeft.',url:'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=leerprompt'}
]);
