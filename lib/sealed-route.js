// Checkatrade-les in de MyWay-intake (taak yd5d5f, 1 dec 2026; bron in lib/sealed-helper.js BRONNEN: Checkatrade-app in ChatGPT).
// Checkatrade stelt bij een eenvoudige klus een paar kwalificerende vragen en gaat dan meteen naar prijs en vakman; bij een complexe klus
// eerst beschrijving en situatie, daarna pas een lijst. Toepassing:
// - eenvoudig (concreet, weinig harde eisen, geen probleem of conflict): zodra de kaart gereed is gaat de chat naar het concept,
//   een extra verfijnvraag die niets verplichts invult vervalt.
// - complex (conflict, juridisch, overname, een probleem zonder helder doel, veel harde eisen): eerst de fase (wat ligt er al of loopt er),
//   pas daarna details; de afvallervraag (lib/sealed-blindevlek.js) blijft op het beslismoment.
// - gewoon: niets anders dan voorheen.
// Meting: gw:stat route_eenvoudig, route_complex, route_snel, route_fase; per vraag via vraagSpoor (veld fase).
const COMPLEX_RE = /conflict|juridis|advocaat|rechtszaak|geschil|claim|letsel|scheiding|erfenis|overname|fusie|verbouw|renovat|strategie|reorganis|omzet daalt|daalt|probleem|misgaat|gaat mis|lawyer|legal|dispute|litigation|acquisition|merger|renovation|strategy|declin|anwalt|rechtsstreit|übernahme|umbau|sanierung|strategie|rückgang/;
const COMPLEX_UC = /juridisch|recht|legal|conflict|overname|acquisit|proces|strategie|verbouw|renovat|advies|probleem|vraag-verhelderen/;

export function intakeRoute(s) {
  const eigen = (s.stappen || []).filter(x => x.wie === 'bezoeker').map(x => x.zei).join(' ').toLowerCase();
  const uc = String(s.intake?.usecase || '').toLowerCase();
  const crit = Object.values(s.intake?.criteria || {}), hard = crit.filter(c => c.hard && c.nodig).length;
  if (s.berichtLabel || s.ontmoeting) return 'gewoon';
  if (COMPLEX_UC.test(uc) || COMPLEX_RE.test(eigen) || (s.feiten?.situatie && !s.feiten?.doel) || hard >= 4) return 'complex';
  if (s.intake && hard <= 2 && (s.feiten?.onderwerp || /^(bezorgen|op-locatie|op-afstand)$/.test(s.intake.bereik || ''))) return 'eenvoudig';
  return 'gewoon';
}

export const ROUTE_HINT = {
  eenvoudig: 'Eenvoudige, concrete vraag (Checkatrade-les): stel alleen een kwalificerende vraag die de keuze van een partij verandert, zoals bij een tv ophangen het formaat en de soort muur. Zet klaar op true zodra de kaart voldoende is; geen extra verfijning.',
  complex: 'Complexe vraag (Checkatrade-les): vraag eerst in welke fase het is (wat er al ligt of loopt) en wat een partij meteen uitsluit (termijn, rechtsgebied, budget, keurmerk). Pas daarna details. Geen oordeel of advies over de zaak zelf.',
};

const FASE = {
  nl: ['In welke fase is het nu?', ['Het is nog een idee', 'Er ligt al iets op papier', 'Het loopt al', 'Er is een termijn of haast', 'Weet ik nog niet'], 'Zo vraagt de chat daarna alleen wat in jouw fase telt.'],
  en: ['What stage is this at now?', ['It is still an idea', 'Something is already on paper', 'It is already under way', 'There is a deadline or urgency', 'Not sure yet'], 'Then the chat only asks what matters at your stage.'],
  de: ['In welcher Phase ist es jetzt?', ['Es ist noch eine Idee', 'Es liegt schon etwas vor', 'Es läuft bereits', 'Es gibt eine Frist oder Eile', 'Weiß ich noch nicht'], 'Dann fragt der Chat nur, was in Ihrer Phase zählt.'],
};
export function faseVraag(taal) {
  const [vraag, pills, waarom] = FASE[taal] || FASE.nl;
  return { vraag, pills, waarom, veld: 'fase', sleutel: 'fase', meer: false, klaar: false, zeg: '', route: 'fase' };
}

// Past het antwoord van de beurt aan. gereed = kaartKwaliteit(s).gereed. Geeft { a, gedaan } terug; gedaan is 'snel', 'fase' of ''.
export function routeStuur(s, a, { gereed, taal, max }) {
  const route = intakeRoute(s);
  if (route === 'eenvoudig' && !a.klaar && a.vraag && gereed && s.n >= 1 && !s.intake?.criteria?.[a.veld]?.nodig && !a.blindeVlek)
    return { a: { ...a, klaar: true, vraag: '', pills: [], hersteld: false }, gedaan: 'snel', route };
  const fase = s.feiten?.fase || (s.onbekend || []).includes('fase') || (s.gevraagd || []).includes('fase');
  if (route === 'complex' && !fase && s.n <= 2 && s.n < max - 1 && !a.blindeVlek && a.veld !== 'fase' && (a.vraag || (a.klaar && !gereed)))
    return { a: { ...a, ...faseVraag(taal) }, gedaan: 'fase', route };
  return { a, gedaan: '', route };
}
