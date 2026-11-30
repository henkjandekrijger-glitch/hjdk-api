// We Are Many: advertentie-hooks en advertentiebeelden (Henkjan 9 nov 2026: "Ads moeten we ook goede hook vinden voor überhaupt verkeer,
// dat gaan we iedere dag optimaliseren"). Elke hook hoort bij een familie van openers in lib/wam.js, zodat de chat de belofte van de
// advertentie meteen voortzet (message match). Regels uit de campagneskill: geen prijzen of cijfers, geen nep-urgentie, knoptekst altijd
// ingevuld, titel max 30 tekens, tekst max 40 tekens (PropellerAds In-Page). De beelden tekent /api/wam?op=beeld&h=<hook>&t=<taal>&v=icon|img.
export const HOOKS = {
  teveel: { familie: 'besparen', kleur: '#0F6E56',
    en: { titel: 'Paying too much?', tekst: 'Ask me. I check if it can be cheaper.', knop: 'Check now', beeld: 'Paying too much?' },
    nl: { titel: 'Betaal je te veel?', tekst: 'Vraag mij. Ik kijk of het goedkoper kan.', knop: 'Check het', beeld: 'Betaal je te veel?' },
    de: { titel: 'Zahlst du zu viel?', tekst: 'Ich prüfe, ob es günstiger geht.', knop: 'Jetzt prüfen', beeld: 'Zahlst du zu viel?' } },
  opzeggen: { familie: 'opzeggen', kleur: '#993C1D',
    en: { titel: 'Forgot a subscription?', tekst: 'Name it. I help you cancel it today.', knop: 'Start', beeld: 'Cancel it today' },
    nl: { titel: 'Vergeten abonnement?', tekst: 'Zeg welke. Ik help je vandaag opzeggen.', knop: 'Begin', beeld: 'Vandaag nog opgezegd' },
    de: { titel: 'Abo vergessen?', tekst: 'Sag welches. Ich helfe beim Kündigen.', knop: 'Los geht\'s', beeld: 'Heute noch gekündigt' } },
  regelaar: { familie: 'open', kleur: '#3C3489',
    en: { titel: 'Your own personal fixer', tekst: 'Bills, deals, complaints: just ask.', knop: 'Try it', beeld: 'Your own fixer' },
    nl: { titel: 'Je eigen regelaar', tekst: 'Rekeningen, deals, klachten: vraag maar.', knop: 'Probeer het', beeld: 'Je eigen regelaar' },
    de: { titel: 'Dein eigener Kümmerer', tekst: 'Rechnungen, Deals, Ärger: frag einfach.', knop: 'Ausprobieren', beeld: 'Dein Kümmerer' } },
  wens: { familie: 'wens', kleur: '#185FA5',
    en: { titel: 'What do you want sorted?', tekst: 'Type it. I find the best way to get it.', knop: 'Ask', beeld: 'What do you want?' },
    nl: { titel: 'Wat wil je geregeld?', tekst: 'Typ het. Ik zoek de beste manier.', knop: 'Vraag', beeld: 'Wat wil je geregeld?' },
    de: { titel: 'Was soll geklärt werden?', tekst: 'Schreib es. Ich finde den besten Weg.', knop: 'Fragen', beeld: 'Was brauchst du?' } },
  samen: { familie: 'samen', kleur: '#085041',
    en: { titel: 'Together we pay less', tekst: 'Join people who want the same deal.', knop: 'Join', beeld: 'We are many' },
    nl: { titel: 'Samen betalen we minder', tekst: 'Doe mee met mensen die hetzelfde willen.', knop: 'Doe mee', beeld: 'We zijn met velen' },
    de: { titel: 'Zusammen zahlen wir weniger', tekst: 'Mach mit bei Leuten mit gleichem Ziel.', knop: 'Mitmachen', beeld: 'Wir sind viele' } },
  rekening: { familie: 'besparen', kleur: '#854F0B',
    en: { titel: 'Is your bill fair?', tekst: 'Tell me what you pay. I compare it.', knop: 'Compare', beeld: 'Is your bill fair?' },
    nl: { titel: 'Is jouw rekening eerlijk?', tekst: 'Zeg wat je betaalt. Ik vergelijk het.', knop: 'Vergelijk', beeld: 'Eerlijke rekening?' },
    de: { titel: 'Ist deine Rechnung fair?', tekst: 'Sag mir, was du zahlst. Ich vergleiche.', knop: 'Vergleichen', beeld: 'Faire Rechnung?' } },
  vraag: { familie: 'open', kleur: '#72243E',
    en: { titel: 'Quick question for you', tekst: 'What would make your week easier?', knop: 'Answer', beeld: 'Quick question' },
    nl: { titel: 'Korte vraag aan jou', tekst: 'Wat zou jouw week makkelijker maken?', knop: 'Antwoord', beeld: 'Korte vraag' },
    de: { titel: 'Kurze Frage an dich', tekst: 'Was würde deine Woche leichter machen?', knop: 'Antworten', beeld: 'Kurze Frage' } },
  // Henkjan 9 nov: niet alles over geld; zoeken (baan, woning, iets of iemand) en anonieme peilingen
  zoek: { familie: 'zoek', kleur: '#1D5C8C',
    en: { titel: 'What are you looking for?', tekst: 'A job, a home, anything. I keep looking.', knop: 'Tell me', beeld: 'What are you looking for?' },
    nl: { titel: 'Wat zoek jij?', tekst: 'Baan, woning, wat dan ook. Ik zoek mee.', knop: 'Zeg het', beeld: 'Wat zoek jij?' },
    de: { titel: 'Was suchst du?', tekst: 'Job, Wohnung, egal was. Ich suche mit.', knop: 'Sag es', beeld: 'Was suchst du?' } },
  // Henkjan 11 nov 16:21 UTC: "Rotterdam werkt niet zorg voor beter ads en opvolging . Nu ." Huur vergelijken: woning is het grote onderwerp in NL
  huur: { familie: 'huur', kleur: '#9A3412',
    en: { titel: 'How much rent do you pay?', tekst: 'Anonymous. See what others pay.', knop: 'Compare', beeld: 'Your rent?' },
    nl: { titel: 'Hoeveel huur betaal jij?', tekst: 'Anoniem. Zie wat anderen betalen.', knop: 'Vergelijk', beeld: 'Jouw huur?' },
    de: { titel: 'Wie viel Miete zahlst du?', tekst: 'Anonym. Sieh, was andere zahlen.', knop: 'Vergleichen', beeld: 'Deine Miete?' } },
  peil: { familie: 'peil', kleur: '#5B3E96',
    en: { titel: 'How do you compare?', tekst: 'Anonymous poll. See what others said.', knop: 'Answer', beeld: 'How do you compare?' },
    nl: { titel: 'Hoe sta jij ervoor?', tekst: 'Anoniem peilen. Zie wat anderen zeiden.', knop: 'Antwoord', beeld: 'Hoe sta jij ervoor?' },
    de: { titel: 'Wie stehst du da?', tekst: 'Anonyme Umfrage. Sieh, was andere sagen.', knop: 'Antworten', beeld: 'Wie stehst du da?' } },
  uil: { familie: 'uil', kleur: '#1F2A44',
    en: { titel: 'Night owl or early bird?', tekst: 'Tap one. See what everyone else said.', knop: 'Tap', beeld: 'Night owl or early bird?' },
    nl: { titel: 'Ochtendmens of nachtuil?', tekst: 'Tik er één. Zie wat de rest zei.', knop: 'Tik', beeld: 'Ochtendmens of nachtuil?' },
    de: { titel: 'Frühaufsteher oder Nachteule?', tekst: 'Tipp eins. Sieh, was andere sagten.', knop: 'Tippen', beeld: 'Frühaufsteher oder Nachteule?' } },
  irritatie: { familie: 'irritatie', kleur: '#B42318',
    en: { titel: 'Which company annoys you most?', tekst: 'Anonymous poll. See who tops the list.', knop: 'Vote', beeld: 'Most annoying company?' },
    nl: { titel: 'Welk bedrijf irriteert je?', tekst: 'Anoniem. Zie wie er bovenaan staat.', knop: 'Stem', beeld: 'Wie irriteert jou?' },
    de: { titel: 'Welche Firma nervt dich?', tekst: 'Anonym. Sieh, wer ganz oben steht.', knop: 'Abstimmen', beeld: 'Wer nervt dich?' } },
  aanbod: { familie: 'aanbod', kleur: '#0B6E4F',
    en: { titel: 'Looking for customers?', tekst: 'Tell me what you offer. I find buyers.', knop: 'Tell me', beeld: 'Looking for customers?' },
    nl: { titel: 'Op zoek naar klanten?', tekst: 'Zeg wat je biedt. Ik zoek kopers.', knop: 'Vertel', beeld: 'Klanten gezocht?' },
    de: { titel: 'Suchst du Kunden?', tekst: 'Sag, was du anbietest. Ich finde Käufer.', knop: 'Erzähl', beeld: 'Kunden gesucht?' } },
  klacht: { familie: 'open', kleur: '#A32D2D',
    en: { titel: 'Company not listening?', tekst: 'I help you write a complaint that works.', knop: 'Start', beeld: 'Get heard' },
    nl: { titel: 'Bedrijf luistert niet?', tekst: 'Ik help je een klacht die werkt.', knop: 'Begin', beeld: 'Word gehoord' },
    de: { titel: 'Firma hört nicht zu?', tekst: 'Ich helfe dir mit einer Beschwerde.', knop: 'Start', beeld: 'Werde gehört' } }
};
// extra advertentievarianten per hook (10 nov, Henkjan: "OF VERBETERINGEN!!!"): de dagelijkse kopie vervangt elke dag de zwakste
// advertenties door de sterkste nog ongebruikte varianten (propellerads-mcp lib/wamkopie.ts). Titel max 30, tekst max 40 tekens.
// acht frames rond echte mensen en een AI die bemiddelt (Henkjan 12 nov 22:38 UTC: "AI chatbot voor alleen echte mensen ... vind juiste frame en blijf roulerend leren
// test 8 met je campagne teksten"). Zelfde id als de kernzin op de pagina (lib/wam.js PUNCH h1-h8): wie via frame hN komt, ziet die kernzin. Titel max 30, tekst max 40 tekens.
const FRAMES = {
  h1: { kleur: '#2B47C4', en: ['Talk to me, reach everyone', 'I connect you with real people near you', 'Start'], nl: ['Praat met mij, bereik iedereen', 'Ik verbind je met echte mensen', 'Start'], de: ['Rede mit mir, erreiche alle', 'Ich verbinde dich mit echten Menschen', 'Start'] },
  h2: { kleur: '#0B6E4F', en: ['AI for real people only', 'Say what you need. I find the person.', 'Ask'], nl: ['AI alleen voor echte mensen', 'Zeg wat je zoekt. Ik vind de persoon.', 'Vraag'], de: ['KI nur für echte Menschen', 'Sag, was du suchst. Ich finde wen.', 'Fragen'] },
  h3: { kleur: '#1D5C8C', en: ['Need something? Ask me', 'I find the real person who has it.', 'Ask'], nl: ['Iets nodig? Vraag het mij', 'Ik vind het echte mens dat het heeft.', 'Vraag'], de: ['Brauchst du was? Frag mich', 'Ich finde den Menschen, der es hat.', 'Fragen'] },
  h4: { kleur: '#5B3E96', en: ['This chat ends with a person', 'Tell me what you need. I connect you.', 'Start'], nl: ['Deze chat eindigt bij een mens', 'Zeg wat je zoekt. Ik verbind je.', 'Start'], de: ['Dieser Chat endet bei Menschen', 'Sag, was du suchst. Ich verbinde dich.', 'Start'] },
  h5: { kleur: '#9A3412', en: ['Real people near you', 'Tell me what you need. I do the match.', 'Tell me'], nl: ['Echte mensen in je buurt', 'Zeg wat je zoekt. Ik koppel.', 'Vertel'], de: ['Echte Menschen in deiner Nähe', 'Sag, was du suchst. Ich vermittle.', 'Erzähl'] },
  h6: { kleur: '#085041', en: ['Tell me once', 'I ask everyone around you for you.', 'Tell me'], nl: ['Zeg het mij één keer', 'Ik vraag het iedereen om je heen.', 'Vertel'], de: ['Sag es mir einmal', 'Ich frage alle um dich herum.', 'Erzähl'] },
  h7: { kleur: '#3C3489', en: ['Your AI middleman', 'Connects you with real people nearby.', 'Start'], nl: ['Jouw AI-tussenpersoon', 'Verbindt je met echte mensen hier.', 'Start'], de: ['Dein KI-Vermittler', 'Verbindet dich mit Menschen hier.', 'Start'] },
  h8: { kleur: '#B42318', en: ['Ask once, real people answer', 'Rooms, work, help: tell me what you need', 'Ask'], nl: ['Eén vraag, echte mensen', 'Kamer, werk, hulp: zeg wat je zoekt', 'Vraag'], de: ['Einmal fragen, Menschen da', 'Zimmer, Job, Hilfe: sag, was du suchst', 'Fragen'] },
};
for (const [id, f] of Object.entries(FRAMES)) { HOOKS[id] = { familie: 'open', kleur: f.kleur }; for (const t of ['en', 'nl', 'de']) HOOKS[id][t] = { titel: f[t][0], tekst: f[t][1], knop: f[t][2], beeld: f[t][0] }; }
export const FRAME_IDS = Object.keys(FRAMES);
export const VARIANTEN = [
  // route "ik praat met iedereen, dus praat met mij en je hebt contact met iedereen" (Henkjan 10 nov 16:09); vraagkant erbij: 97 aanbiedingen tegen 9 zoektochten
  { hook: 'aanbod', taal: 'en', titel: 'Talk to me, reach everyone', tekst: 'One chat connects you with people here.', knop: 'Start' },
  { hook: 'aanbod', taal: 'en', titel: 'I talk to hundreds daily', tekst: 'Say what you offer. I find who needs it', knop: 'Tell me' },
  { hook: 'zoek', taal: 'en', titel: 'Looking for a room?', tekst: 'People here rent rooms. Tell me what.', knop: 'Find one' },
  { hook: 'zoek', taal: 'en', titel: 'Looking for work?', tekst: 'People here are hiring. Tell me more.', knop: 'Tell me' },
  { hook: 'aanbod', taal: 'en', titel: 'Got a room to rent?', tekst: 'Tell me. I connect you with renters.', knop: 'Tell me' },
  { hook: 'aanbod', taal: 'en', titel: 'Need staff fast?', tekst: 'Say the job. I connect you to people.', knop: 'Start' },
  { hook: 'zoek', taal: 'en', titel: 'Need a hand with something?', tekst: 'Tell me. I know who offers it here.', knop: 'Ask' },
  { hook: 'aanbod', taal: 'en', titel: 'Selling something?', tekst: 'Tell me what. I find buyers near you.', knop: 'Tell me' },
  { hook: 'peil', taal: 'en', titel: 'Change one thing this week?', tekst: 'Tap an answer. See what others chose.', knop: 'Answer' },
  { hook: 'peil', taal: 'en', titel: 'Quick anonymous poll', tekst: 'Tap once. See how you compare.', knop: 'Vote' },
  { hook: 'uil', taal: 'en', titel: 'What time did you go to bed?', tekst: 'Tap it. See how you compare.', knop: 'Tap' },
  { hook: 'samen', taal: 'en', titel: 'Want a better deal together?', tekst: 'Join others who want the same deal.', knop: 'Join' },
  { hook: 'regelaar', taal: 'en', titel: 'Got something to sort out?', tekst: 'Bills, deals, hassle: just ask me.', knop: 'Ask' },
  { hook: 'klacht', taal: 'en', titel: 'Which company let you down?', tekst: 'Tell me. I help you get heard.', knop: 'Start' },
  { hook: 'irritatie', taal: 'en', titel: 'Fed up with a company?', tekst: 'Anonymous. See how many agree.', knop: 'Vote' },
  { hook: 'aanbod', taal: 'en', titel: 'Do you run a small business?', tekst: 'Tell me what you offer. Free.', knop: 'Tell me' },
  { hook: 'peil', taal: 'nl', titel: 'Wat zou jij veranderen?', tekst: 'Anoniem. Zie wat anderen kozen.', knop: 'Antwoord' },
  { hook: 'aanbod', taal: 'nl', titel: 'Meer klanten nodig?', tekst: 'Zeg wat je doet. Ik zoek mensen.', knop: 'Vertel' },
  { hook: 'samen', taal: 'nl', titel: 'Samen een betere deal?', tekst: 'Doe mee met mensen die hetzelfde willen.', knop: 'Doe mee' },
  { hook: 'irritatie', taal: 'nl', titel: 'Klaar met een bedrijf?', tekst: 'Anoniem. Zie wie het met je eens is.', knop: 'Stem' },
  { hook: 'peil', taal: 'de', titel: 'Was würdest du ändern?', tekst: 'Anonym. Sieh, was andere wählten.', knop: 'Antworten' },
  { hook: 'aanbod', taal: 'de', titel: 'Mehr Kunden gesucht?', tekst: 'Sag, was du machst. Ich suche Leute.', knop: 'Erzähl' },
  { hook: 'samen', taal: 'de', titel: 'Zusammen günstiger?', tekst: 'Mach mit bei Leuten mit gleichem Ziel.', knop: 'Mitmachen' },
  { hook: 'irritatie', taal: 'de', titel: 'Genug von einer Firma?', tekst: 'Anonym. Sieh, wie viele zustimmen.', knop: 'Abstimmen' },
  ...Object.entries(FRAMES).flatMap(([id, f]) => ['en', 'nl', 'de'].map(t => ({ hook: id, taal: t, titel: f[t][0], tekst: f[t][1], knop: f[t][2] }))),
];
export const hookTekst = (h, taal) => { const x = HOOKS[h]; if (!x) return null; return x[taal] || x.en; };

// Advertentiebeeld met @vercel/og: v=icon (192x192) of v=img (492x328, 3:2). Vlak, groot woord, merk klein.
export async function beeld(h, taal, v) {
  const x = HOOKS[h] || HOOKS.regelaar; const t = x[taal] || x.en;
  const [{ ImageResponse }, { INTER_500, INTER_800 }] = await Promise.all([import('@vercel/og'), import('./pinfont.js')]);
  const fonts = [{ name: 'Inter', data: Buffer.from(INTER_500, 'base64'), weight: 500, style: 'normal' }, { name: 'Inter', data: Buffer.from(INTER_800, 'base64'), weight: 800, style: 'normal' }];
  const el = (type, style, children) => ({ type, props: { style: Object.assign({ display: 'flex' }, style), children } });
  if (v === 'icon') {
    const tree = el('div', { width: 192, height: 192, background: x.kleur, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', borderRadius: 0 }, [
      el('div', { color: '#fff', fontSize: 64, fontWeight: 800, letterSpacing: -2, fontFamily: 'Inter' }, 'WAM'),
      el('div', { color: 'rgba(255,255,255,0.85)', fontSize: 18, fontWeight: 500, marginTop: 4, fontFamily: 'Inter' }, 'we are many')]);
    return new ImageResponse(tree, { width: 192, height: 192, fonts });
  }
  const tree = el('div', { width: 492, height: 328, background: x.kleur, padding: 34, flexDirection: 'column', justifyContent: 'space-between' }, [
    el('div', { color: '#fff', fontSize: t.beeld.length > 22 ? 40 : t.beeld.length > 16 ? 46 : 54, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1, fontFamily: 'Inter', maxWidth: 424 }, t.beeld),
    el('div', { alignItems: 'center', justifyContent: 'space-between', width: 424 }, [
      el('div', { color: 'rgba(255,255,255,0.9)', fontSize: 22, fontWeight: 500, fontFamily: 'Inter' }, 'wearemany.now'),
      el('div', { background: '#fff', color: x.kleur, fontSize: 22, fontWeight: 800, padding: '10px 18px', borderRadius: 999, fontFamily: 'Inter' }, t.knop)])]);
  return new ImageResponse(tree, { width: 492, height: 328, fonts });
}

// Advertentiebeelden per dossier (Henkjan 25 nov 2026: "maak concretere ads per dossier en verhoog CTR"): vaste teksten, geen tekst uit de URL.
// Les 25 nov: concreet geld of een herkenbaar ticket haalde 1,5 tot 1,9% CTR, abstracte zinnen 0,3 tot 0,6%. Kleuren van WAM, niet van het bedrijf.
import { koopHoeken } from './wam-koopteksten.js';
export const DOSSIER_BEELD = {
  koopadvies: {kleur:'#171717',knopKleur:'#ffffff',woord:'Keuze',iconLabel:'Koopadvies',label:'Welke robotstofzuiger?',knop:'Help mij kiezen',beeld:koopHoeken.map(a=>a.title),woorden:koopHoeken.map(a=>a.icon),knoppen:koopHoeken.map(a=>a.cta)},
  blendle: { kleur: '#1d1d1f', knopKleur: '#FFD23F', woord: 'Blendle', knop: 'Lees dossier', beeld: ['€99 per jaar. Nooit gelezen.', 'Opgezegd en toch betaald?', 'Ticket dicht. Geld weg.', 'Ook €99 kwijt aan Blendle?'] },
  incasso: { kleur: '#0F6E56', knopKleur: '#ffffff', woord: 'Incasso', knop: 'Reken na', beeld: ['€40 extra. Mag dat?', 'Reken je incassokosten na', 'Wat mag een incasso kosten?', 'Brief van een incassobureau?'] },
  anp: { kleur: '#2B47C4', knopKleur: '#ffffff', woord: 'Fotoclaim', knop: 'Lees dossier', beeld: ['€391 voor één foto?', 'Fotoclaim ontvangen?', 'Wat rechters ervan vonden', 'Eerst lezen, dan betalen'] },
  loterij: { kleur: '#1d1d1f', knopKleur: '#ffffff', woord: 'Loterij', knop: 'Lees hoe', beeld: ['Loterij opzeggen? Gratis.', 'Zo zeg je je lot op', 'Geen opzegdienst nodig', 'De officiële weg, met bron'] },
  macht: { kleur: '#B3261E', knopKleur: '#ffffff', woord: 'Samen', knop: 'Lees dossier', beeld: ['Incasso te hoog?', "Ticket 'opgelost'. Niets gebeurd.", 'Alleen sta je zwak', 'Samen krijgt het bedrijf het te horen'] },
  // 26 nov 2026 (Henkjan: "Ik zou machteloos niet meer noemen maar juist empowering ads maken"): beelden voor de aansluitcampagne naar de voorkant
  // 26 nov 2026 (Henkjan: "prop campagne op US voor deze en algemeen"): Engelse beelden voor het Planet Fitness-dossier en de VS-lijst
  uspf: { kleur: '#1d1d1f', knopKleur: '#FFD23F', woord: 'Cancel', label: 'Planet Fitness: the facts', knop: 'Get the letter', beeld: ['Cancel Planet Fitness: 3 ways', 'Miss the 10th, pay a month more', '$58 to leave early. The rules.', 'Your cancel letter, filled in'] },
  us: { kleur: '#111113', knopKleur: '#ffffff', woord: 'Me too', label: 'Hardest to cancel in the US', knop: 'See the top 10', beeld: ['The 10 hardest to cancel', 'Stuck with a subscription?', 'Cancel with the official route', 'Count yourself in'] },
  samen: { kleur: '#111113', knopKleur: '#ffffff', woord: 'We are many', label: 'Samen sterker', knop: 'Doe mee', beeld: ['Samen staan klanten sterk', 'Eén klacht negeren ze. Duizend niet.', 'Word één van de velen', 'Elke week: wat we samen bereikten'] },
};
export async function dossierBeeld(d, i, v) {
  const x = DOSSIER_BEELD[d] || DOSSIER_BEELD.macht; const index=Math.abs(Number(i)||0)%x.beeld.length, t=x.beeld[index];
  const [{ ImageResponse }, { INTER_500, INTER_800 }] = await Promise.all([import('@vercel/og'), import('./pinfont.js')]);
  const fonts = [{ name: 'Inter', data: Buffer.from(INTER_500, 'base64'), weight: 500, style: 'normal' }, { name: 'Inter', data: Buffer.from(INTER_800, 'base64'), weight: 800, style: 'normal' }];
  const el = (type, style, children) => ({ type, props: { style: Object.assign({ display: 'flex' }, style), children } });
  const tekstKleur = x.knopKleur === '#ffffff' ? x.kleur : '#1d1d1f';
  if (v === 'icon') {
    const w = x.woorden?.[index] || x.woord, maat = w.length > 7 ? 34 : 42;
    const tree = el('div', { width: 192, height: 192, background: x.kleur, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }, [
      el('div', { color: '#fff', fontSize: maat, fontWeight: 800, letterSpacing: -1, fontFamily: 'Inter' }, w),
      el('div', { color: x.knopKleur, fontSize: 20, fontWeight: 800, marginTop: 8, fontFamily: 'Inter' }, x.iconLabel || 'dossier')]);
    return new ImageResponse(tree, { width: 192, height: 192, fonts });
  }
  const tree = el('div', { width: 492, height: 328, background: x.kleur, padding: 34, flexDirection: 'column', justifyContent: 'space-between' }, [
    el('div', { color: x.knopKleur, fontSize: 24, fontWeight: 800, fontFamily: 'Inter' }, (x.label || 'Dossier ' + x.woord)),
    el('div', { color: '#fff', fontSize: t.length > 26 ? 38 : t.length > 18 ? 44 : 52, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1, fontFamily: 'Inter', maxWidth: 424 }, t),
    el('div', { alignItems: 'center', justifyContent: 'space-between', width: 424 }, [
      el('div', { color: 'rgba(255,255,255,0.9)', fontSize: 22, fontWeight: 500, fontFamily: 'Inter' }, 'wearemany.now'),
      el('div', { background: x.knopKleur, color: tekstKleur, fontSize: 22, fontWeight: 800, padding: '10px 18px', borderRadius: 999, fontFamily: 'Inter' }, x.knoppen?.[index] || x.knop)])]);
  return new ImageResponse(tree, { width: 492, height: 328, fonts });
}

// voorvertoning van een doorgestuurde vraag (praisy-lessen 13 nov: een persoonlijke voorvertoning verdubbelt de opens; de vraag zelf groot,
// niets weggeven wat de ontvanger moet doen behalve antwoorden); 1200x630 voor WhatsApp, Telegram en iMessage
export async function deelBeeld(kop, zin, voet) {
  const [{ ImageResponse }, { INTER_500, INTER_800 }] = await Promise.all([import('@vercel/og'), import('./pinfont.js')]);
  const fonts = [{ name: 'Inter', data: Buffer.from(INTER_500, 'base64'), weight: 500, style: 'normal' }, { name: 'Inter', data: Buffer.from(INTER_800, 'base64'), weight: 800, style: 'normal' }];
  const el = (type, style, children) => ({ type, props: { style: Object.assign({ display: 'flex' }, style), children } });
  const z = String(zin || '').slice(0, 90), maat = z.length > 60 ? 56 : z.length > 36 ? 66 : 80;
  const tree = el('div', { width: 1200, height: 630, background: '#2B47C4', padding: 64, flexDirection: 'column', justifyContent: 'space-between' }, [
    el('div', { color: 'rgba(255,255,255,0.9)', fontSize: 36, fontWeight: 500, fontFamily: 'Inter' }, String(kop || '')),
    el('div', { color: '#fff', fontSize: maat, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1, fontFamily: 'Inter', maxWidth: 1072 }, z),
    el('div', { alignItems: 'center', justifyContent: 'space-between', width: 1072 }, [
      el('div', { color: 'rgba(255,255,255,0.9)', fontSize: 30, fontWeight: 500, fontFamily: 'Inter' }, 'wearemany.now'),
      el('div', { background: '#fff', color: '#2B47C4', fontSize: 32, fontWeight: 800, padding: '16px 30px', borderRadius: 999, fontFamily: 'Inter' }, String(voet || ''))])]);
  return new ImageResponse(tree, { width: 1200, height: 630, fonts });
}
