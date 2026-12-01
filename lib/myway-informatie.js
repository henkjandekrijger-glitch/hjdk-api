// MyWay: informatie en berichten als gewoon aanbod of vraag (Henkjan, taak ukdf8u, 1 dec 2026).
// Eén model voor producten, diensten, capaciteit en informatie: richting 'heeft' (ik deel iets) of 'zoekt'
// (ik wil updates over ...). Iemand plakt meteen zijn bericht; de chat vraagt hoogstens wat wezenlijk ontbreekt
// (publiek, onderwerp of geldigheid). Na controle bewaart de kaart het oorspronkelijke bericht met een expliciete
// deelkeuze. Bij nieuw aanbod zoeken we bestaande ontvangers, bij nieuwe vraag bestaand aanbod; levering alleen
// via de privé-statuskaart van wie zelf een ontvangstkeuze maakte. Geen mail, geen publicatie, geen nieuw publiek.
import { createHash } from 'node:crypto';

export const INFO_LABEL = { nl: 'Ik wil iets delen', en: 'I want to share something', de: 'Ich möchte etwas teilen' };
export const UPDATES_LABEL = { nl: 'Ik wil updates over …', en: 'I want updates about …', de: 'Ich möchte Updates zu …' };

const T = {
  nl: {
    plak: 'Plak of typ je bericht. Ik vraag daarna alleen wat nog ontbreekt.',
    updatesOver: 'Waarover wil je updates?',
    onderwerp: 'Waar gaat je bericht over?', onderwerpPills: ['Een activiteit', 'Iets in de buurt', 'Werk of een opdracht', 'Een product of dienst'],
    publiek: 'Voor wie is dit bericht bedoeld?', publiekPills: ['Iedereen die hierover updates wil', 'Mensen in de buurt', 'Leden of klanten', 'Vakgenoten'],
    geldig: 'Tot wanneer is dit relevant?', geldigPills: ['Vandaag', 'Deze week', 'Deze maand', 'Blijft geldig'],
    soortDelen: 'Informatie delen', soortUpdates: 'Updates ontvangen', updatesTitel: o => 'Updates over ' + o,
    rij: { publiek: 'Voor wie', geldig: 'Geldig tot', onderwerp: 'Onderwerp', ontvang: 'Ontvangen via' },
    blijft: 'Blijft geldig', totStop: 'Tot ik stop', statuskaart: 'Mijn privé-statuskaart',
    klaar: 'Controleer je bericht. Na je ja bewaren we het precies zo en kies je zelf of het gedeeld wordt.',
    reden: { onderwerp: w => 'zelfde onderwerp: ' + w, taal: 'zelfde taal', regio: r => 'zelfde regio: ' + r, geldig: d => 'geldig tot ' + d, publiek: p => 'bedoeld voor: ' + p }
  },
  en: {
    plak: 'Paste or type your message. I will only ask what is still missing.',
    updatesOver: 'What would you like updates about?',
    onderwerp: 'What is your message about?', onderwerpPills: ['An activity', 'Something local', 'Work or a project', 'A product or service'],
    publiek: 'Who is this message for?', publiekPills: ['Anyone who wants updates on this', 'People nearby', 'Members or customers', 'People in my field'],
    geldig: 'Until when is this relevant?', geldigPills: ['Today', 'This week', 'This month', 'Stays valid'],
    soortDelen: 'Sharing information', soortUpdates: 'Receiving updates', updatesTitel: o => 'Updates about ' + o,
    rij: { publiek: 'For whom', geldig: 'Valid until', onderwerp: 'Topic', ontvang: 'Delivered to' },
    blijft: 'Stays valid', totStop: 'Until I stop', statuskaart: 'My private status card',
    klaar: 'Check your message. After your yes we keep it exactly like this and you choose whether it is shared.',
    reden: { onderwerp: w => 'same topic: ' + w, taal: 'same language', regio: r => 'same area: ' + r, geldig: d => 'valid until ' + d, publiek: p => 'meant for: ' + p }
  },
  de: {
    plak: 'Fügen Sie Ihre Nachricht ein oder schreiben Sie sie. Ich frage danach nur, was noch fehlt.',
    updatesOver: 'Wozu möchten Sie Updates?',
    onderwerp: 'Worum geht es in Ihrer Nachricht?', onderwerpPills: ['Eine Veranstaltung', 'Etwas in der Nähe', 'Arbeit oder ein Auftrag', 'Ein Produkt oder Service'],
    publiek: 'Für wen ist diese Nachricht bestimmt?', publiekPills: ['Alle, die dazu Updates wollen', 'Menschen in der Nähe', 'Mitglieder oder Kunden', 'Fachleute'],
    geldig: 'Bis wann ist das relevant?', geldigPills: ['Heute', 'Diese Woche', 'Diesen Monat', 'Bleibt gültig'],
    soortDelen: 'Information teilen', soortUpdates: 'Updates erhalten', updatesTitel: o => 'Updates zu ' + o,
    rij: { publiek: 'Für wen', geldig: 'Gültig bis', onderwerp: 'Thema', ontvang: 'Zustellung' },
    blijft: 'Bleibt gültig', totStop: 'Bis ich stoppe', statuskaart: 'Meine private Statuskarte',
    klaar: 'Prüfen Sie Ihre Nachricht. Nach Ihrem Ja speichern wir sie genau so, und Sie entscheiden, ob sie geteilt wird.',
    reden: { onderwerp: w => 'gleiches Thema: ' + w, taal: 'gleiche Sprache', regio: r => 'gleiche Region: ' + r, geldig: d => 'gültig bis ' + d, publiek: p => 'bestimmt für: ' + p }
  }
};
export const infoTekst = taal => T[taal] || T.nl;

const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const strip = s => String(s || '').replace(/\s*…\s*$/, '').trim();

// ---------- herkenning uit vrije tekst ----------
const UPDATES_RE = /\b(ik wil (graag )?(updates?|op de hoogte (gehouden worden|blijven))|hou(d)? me (op de hoogte|posted)|stuur me updates|updates? (over|on|about|zu|uber|ueber)\b|keep me (posted|updated|in the loop)|i (want|would like|'d like) (to get |to receive )?updates|notify me (about|when)|let me know (about|when)|halte?n? (sie )?mich auf dem laufenden|ich mochte (gerne )?updates|benachrichtig(e|en sie) mich)/;
const DELEN_RE = /\b(ik wil (iets |dit |graag iets )?(delen|laten weten|melden|bekendmaken)|mededeling|aankondiging|ter info(rmatie)?|fyi|for your information|i want to share|i'd like to share|announcement|heads[- ]up|please (share|note)|ich mochte (etwas |gerne etwas )?teilen|mitteilung|ankundigung|zur info(rmation)?|bekanntmachung|hinweis an)\b/;
const ZOEK_RE = /\b(ik zoek|ik wil (kopen|inhuren|huren)|wie (kan|heeft|weet)|looking for|i need|i want to (buy|hire)|we need|ich suche|wir suchen|ich brauche)\b/;

// 'updates' | 'delen' | null. Een lang geplakt bericht met meerdere regels telt als delen, tenzij het een zoekvraag is.
export function herkenInformatie(tekst) {
  const t = norm(tekst);
  if (!t.trim()) return null;
  if (UPDATES_RE.test(t)) return 'updates';
  if (DELEN_RE.test(t)) return 'delen';
  const regels = String(tekst).split(/\n+/).filter(r => r.trim()).length;
  if (regels >= 2 && t.length >= 90 && !ZOEK_RE.test(t)) return 'delen';
  return null;
}
export function isInfoStart(keuze, taal) {
  const k = String(keuze || '').trim().toLowerCase(); if (!k) return null;
  for (const t of Object.keys(INFO_LABEL)) {
    if (k === INFO_LABEL[t].toLowerCase()) return 'delen';
    if (k === UPDATES_LABEL[t].toLowerCase()) return 'updates';
  }
  return null;
}

// ---------- uit het bericht halen: onderwerp, publiek, geldigheid, regio ----------
const MAANDEN = { jan: 0, januari: 0, january: 0, januar: 0, feb: 1, februari: 1, february: 1, februar: 1, mrt: 2, maart: 2, mar: 2, march: 2, marz: 2, apr: 3, april: 3, mei: 4, may: 4, mai: 4, jun: 5, juni: 5, june: 5, jul: 6, juli: 6, july: 6, aug: 7, augustus: 7, august: 7, sep: 8, sept: 8, september: 8, okt: 9, oct: 9, oktober: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11, dezember: 11, dez: 11 };
const DAGEN = { zondag: 0, sunday: 0, sonntag: 0, maandag: 1, monday: 1, montag: 1, dinsdag: 2, tuesday: 2, dienstag: 2, woensdag: 3, wednesday: 3, mittwoch: 3, donderdag: 4, thursday: 4, donnerstag: 4, vrijdag: 5, friday: 5, freitag: 5, zaterdag: 6, saturday: 6, samstag: 6 };
const iso = d => d.toISOString().slice(0, 10);
const eindDag = d => { const x = new Date(d); x.setUTCHours(23, 59, 59, 0); return x; };

export function geldigheidUit(tekst, nu = new Date()) {
  const t = norm(tekst), vandaag = new Date(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth(), nu.getUTCDate()));
  const plus = n => { const d = new Date(vandaag); d.setUTCDate(d.getUTCDate() + n); return d; };
  const jaarVoor = (m, d, j) => { let y = j ? (j < 100 ? 2000 + j : j) : vandaag.getUTCFullYear(); let x = new Date(Date.UTC(y, m, d)); if (!j && x < vandaag) x = new Date(Date.UTC(y + 1, m, d)); return x; };
  if (/\b(blijft geldig|blijvend|permanent|altijd geldig|stays valid|ongoing|no end date|bleibt gultig|dauerhaft|tot ik stop|until i stop|bis ich stoppe)\b/.test(t)) return { tot: '', tekst: 'blijft' };
  const kandidaten = [];
  for (const m of t.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) kandidaten.push(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])));
  for (const m of t.matchAll(/\b(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2,4}))?\b/g)) { const d = +m[1], mo = +m[2] - 1; if (d >= 1 && d <= 31 && mo >= 0 && mo <= 11) kandidaten.push(jaarVoor(mo, d, m[3] ? +m[3] : 0)); }
  for (const m of t.matchAll(/\b(\d{1,2})\.?\s+([a-z]{3,9})\b(?:\s+(\d{4}))?/g)) if (m[2] in MAANDEN) kandidaten.push(jaarVoor(MAANDEN[m[2]], +m[1], m[3] ? +m[3] : 0));
  for (const m of t.matchAll(/\b([a-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:,?\s+(\d{4}))?/g)) if (m[1] in MAANDEN) kandidaten.push(jaarVoor(MAANDEN[m[1]], +m[2], m[3] ? +m[3] : 0));
  if (/\b(vandaag|vanavond|today|tonight|heute|heute abend)\b/.test(t)) kandidaten.push(vandaag);
  if (/\b(morgen|tomorrow)\b/.test(t) && !/\bmorgens\b/.test(t)) kandidaten.push(plus(1));
  if (/\b(deze week|this week|diese woche|dit weekend|this weekend|dieses wochenende)\b/.test(t)) kandidaten.push(plus((7 - vandaag.getUTCDay()) % 7));
  if (/\b(deze maand|this month|diesen monat)\b/.test(t)) kandidaten.push(new Date(Date.UTC(vandaag.getUTCFullYear(), vandaag.getUTCMonth() + 1, 0)));
  for (const [naam, dag] of Object.entries(DAGEN)) if (new RegExp('\\b' + naam + '\\b').test(t)) kandidaten.push(plus(((dag - vandaag.getUTCDay()) + 7) % 7 || 7));
  const geldig = kandidaten.filter(d => !isNaN(d) && d >= vandaag && d <= plus(800));
  if (!geldig.length) return { tot: '', tekst: '' };
  const laatste = new Date(Math.max(...geldig));
  return { tot: iso(laatste), tekst: iso(laatste) };
}

const PUBLIEK_WOORD = /\b(iedereen|allen|bewoners|buurtbewoners|buren|ouders|leden|klanten|collega'?s|vrijwilligers|studenten|ondernemers|everyone|everybody|residents|neighbou?rs|parents|members|customers|clients|colleagues|volunteers|students|founders|developers|alle|anwohner|nachbarn|eltern|mitglieder|kunden|kollegen|freiwillige|studierende)\b/i;
export function publiekUit(tekst) {
  const r = String(tekst || '');
  const aanhef = r.match(/^\s*(beste|lieve|hallo|hoi|beste allemaal|dear|hi|hello|hey|liebe|lieber|hallo zusammen)\s+([^,\n!:]{2,50})[,!:\n]/im);
  if (aanhef && !/^(allemaal|all|zusammen)$/i.test(aanhef[2].trim())) return aanhef[2].trim();
  const voor = r.match(/\b(?:voor|aan|for|to|fur|für|an)\s+((?:alle|all|iedereen|everyone|de|the|die|onze|our|unsere)\s+)?([^.,;:!?\n]{0,40}?\b(?:iedereen|bewoners|buurtbewoners|buren|ouders|leden|klanten|collega'?s|vrijwilligers|studenten|ondernemers|everyone|residents|neighbou?rs|parents|members|customers|clients|colleagues|volunteers|students|founders|developers|anwohner|nachbarn|eltern|mitglieder|kunden|kollegen|freiwillige|studierende)\b)/i);
  if (voor) return ((voor[1] || '') + voor[2]).trim().slice(0, 60);
  const w = r.match(PUBLIEK_WOORD);
  return w ? w[0] : '';
}
export function regioUit(tekst) {
  const m = String(tekst || '').match(/\b(?:in|te|bei|near|bij|rond|around)\s+([A-ZÀ-Ý][\wÀ-ÿ'-]+(?:[ ,]+[A-ZÀ-Ý][\wÀ-ÿ'-]+){0,2})/);
  return m ? m[1].replace(/[ ,]+$/, '').slice(0, 50) : '';
}
export function onderwerpUit(tekst) {
  const regels = String(tekst || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
  const eerste = regels[0] || '';
  const zonderAanhef = /^(beste|lieve|hallo|hoi|dear|hi|hello|hey|liebe|lieber)\b/i.test(eerste) && regels[1] ? regels[1] : eerste;
  const zin = zonderAanhef.split(/(?<=[.!?])\s/)[0].replace(/^(ik wil (iets |dit )?(delen|laten weten)[:,]?|i want to share[:,]?|ich mochte (etwas )?teilen[:,]?|ich möchte (etwas )?teilen[:,]?|fyi[:,]?|ter info[:,]?)\s*/i, '');
  const w = zin.split(/\s+/).filter(Boolean);
  return (w.length > 10 ? w.slice(0, 10).join(' ') + ' …' : w.join(' ')).replace(/[.:]$/, '').trim();
}

// Wat er na het plakken wezenlijk ontbreekt; hoogstens één vraag per beurt en elk veld maar één keer.
export function infoMist(info) {
  const mist = [];
  if (!info.onderwerp || info.onderwerp.split(/\s+/).length < 2 && info.origineel.length < 25) mist.push('onderwerp');
  if (info.soort === 'delen') {
    if (!info.publiek) mist.push('publiek');
    if (!info.geldigTekst) mist.push('geldig');
  }
  return mist.filter(v => !(info.gevraagd || []).includes(v));
}

function pasAntwoordToe(info, veld, zei, taal, nu) {
  const t = infoTekst(taal), z = String(zei || '').trim();
  if (!z) return;
  if (veld === 'onderwerp') { info.onderwerp = strip(z).slice(0, 120); if (info.soort === 'updates' && !info.origineel) info.origineel = z; }
  if (veld === 'publiek') info.publiek = z.slice(0, 80);
  if (veld === 'geldig') {
    const idx = t.geldigPills.findIndex(p => p.toLowerCase() === z.toLowerCase());
    const vandaag = new Date(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth(), nu.getUTCDate()));
    if (idx === 0) { info.geldigTot = iso(vandaag); info.geldigTekst = iso(vandaag); }
    else if (idx === 1) { const d = new Date(vandaag); d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7)); info.geldigTot = iso(d); info.geldigTekst = iso(d); }
    else if (idx === 2) { const d = new Date(Date.UTC(vandaag.getUTCFullYear(), vandaag.getUTCMonth() + 1, 0)); info.geldigTot = iso(d); info.geldigTekst = iso(d); }
    else if (idx === 3) { info.geldigTot = ''; info.geldigTekst = 'blijft'; }
    else { const g = geldigheidUit(z, nu); info.geldigTot = g.tot; info.geldigTekst = g.tekst || z.slice(0, 60); }
  }
}

// ---------- één beurt in de informatieroute ----------
// s: chatsessie (wordt aangepast). Geeft het antwoord voor de chat: vraag + pills, of klaar met kaart.
export function infoBeurt(s, { taal, keuze = [], tekst = '', start = null, nu = new Date() }) {
  const t = infoTekst(taal), zei = [keuze.join(', '), tekst].filter(Boolean).join('. ');
  if (start && !s.info) {
    s.info = { soort: start, origineel: '', onderwerp: '', publiek: '', geldigTot: '', geldigTekst: '', regio: '', taal, gevraagd: [], veld: '' };
    s.intake = { usecase: start === 'updates' ? 'updates-ontvangen' : 'informatie-delen', naam: start === 'updates' ? t.soortUpdates : t.soortDelen, object: '', actor: '', bereik: 'open', criteria: {} };
    s.kaart = { richting: start === 'updates' ? 'zoekt' : 'heeft' };
  }
  const info = s.info;
  const pillStart = keuze.length === 1 && !tekst && isInfoStart(keuze[0]);
  if (pillStart && !info.origineel) {
    if (start === 'updates' || info.soort === 'updates') { info.soort = 'updates'; s.kaart.richting = 'zoekt'; s.intake.usecase = 'updates-ontvangen'; s.intake.naam = t.soortUpdates; info.veld = 'onderwerp'; info.gevraagd = [...new Set([...info.gevraagd, 'onderwerp'])]; return { vraag: t.updatesOver, pills: t.onderwerpPills, veld: 'onderwerp', plak: false }; }
    info.veld = 'bericht';
    return { vraag: t.plak, pills: [UPDATES_LABEL[taal] || UPDATES_LABEL.en], veld: 'bericht', plak: true };
  }
  if (info.veld === 'bericht' && keuze.length === 1 && !tekst && isInfoStart(keuze[0]) === 'updates') {
    info.soort = 'updates'; s.kaart.richting = 'zoekt'; s.intake.usecase = 'updates-ontvangen'; s.intake.naam = t.soortUpdates; info.veld = 'onderwerp'; info.gevraagd = [...new Set([...info.gevraagd, 'onderwerp'])];
    return { vraag: t.updatesOver, pills: t.onderwerpPills, veld: 'onderwerp', plak: false };
  }
  if (!info.origineel && (info.veld === 'bericht' || info.veld === '' ) && zei) {
    // Het oorspronkelijke bericht: de letterlijke tekst (contactgegevens zijn bij binnenkomst al verborgen).
    let bron = tekst || zei;
    if (info.soort === 'updates') bron = bron.replace(/^.*?\b(updates?|op de hoogte( houden| gehouden worden| blijven)?|auf dem laufenden|posted|updated|in the loop|notify me|let me know)\b\s*(over|about|on|zu|uber|über|van|when|wanneer)?\s*/i, '').trim();
    else if (onderwerpUit(bron).length < 8) { info.veld = 'bericht'; return { vraag: t.plak, pills: [UPDATES_LABEL[taal] || UPDATES_LABEL.en], veld: 'bericht', plak: true }; }
    info.origineel = (info.soort === 'updates' ? (tekst || zei) : bron).slice(0, 4000);
    const g = geldigheidUit(bron, nu);
    info.onderwerp = info.onderwerp || onderwerpUit(bron);
    info.publiek = info.publiek || publiekUit(bron);
    info.regio = info.regio || regioUit(bron);
    if (g.tekst) { info.geldigTot = g.tot; info.geldigTekst = g.tekst; }
  } else if (info.veld && info.veld !== 'bericht') {
    pasAntwoordToe(info, info.veld, zei, taal, nu);
    if (info.veld === 'onderwerp' && info.soort === 'updates') { info.regio = info.regio || regioUit(zei); }
  }
  const mist = infoMist(info);
  if (mist.length && (info.gevraagd || []).length < 2) {
    const veld = mist[0];
    info.veld = veld; info.gevraagd = [...new Set([...(info.gevraagd || []), veld])];
    const vraag = veld === 'publiek' ? t.publiek : veld === 'geldig' ? t.geldig : info.soort === 'updates' ? t.updatesOver : t.onderwerp;
    const pills = veld === 'publiek' ? t.publiekPills : veld === 'geldig' ? t.geldigPills : t.onderwerpPills;
    return { vraag, pills, veld, plak: false };
  }
  info.veld = '';
  return { klaar: true, zeg: t.klaar };
}

// De kaart in het gewone formaat, zodat statuskaart, controle en agents hem zonder uitzondering lezen.
export function infoKaart(info, taal) {
  const t = infoTekst(taal), updates = info.soort === 'updates';
  const geldig = info.geldigTekst === 'blijft' ? (updates ? t.totStop : t.blijft) : info.geldigTekst || (updates ? t.totStop : '');
  const criteria = [{ id: 'onderwerp', label: t.rij.onderwerp, waarde: info.onderwerp, hard: true, nodig: true }];
  if (!updates) criteria.push({ id: 'publiek', label: t.rij.publiek, waarde: info.publiek || '', onbekend: !info.publiek, hard: false, nodig: true });
  criteria.push({ id: 'geldigheid', label: t.rij.geldig, waarde: geldig, onbekend: !geldig, hard: true, nodig: !updates });
  if (updates) criteria.push({ id: 'ontvangst', label: t.rij.ontvang, waarde: t.statuskaart, hard: false, nodig: false });
  return {
    richting: updates ? 'zoekt' : 'heeft', soort: updates ? t.soortUpdates : t.soortDelen,
    titel: (updates ? t.updatesTitel(info.onderwerp) : info.onderwerp).slice(0, 90),
    zoekt: updates ? info.onderwerp : '', biedt: updates ? '' : info.origineel,
    waar: info.regio || '', wanneer: '', budget: '', mits: '', niet: '', partijen: info.publiek && !updates ? [info.publiek] : [], waarde: 'klein', criteria
  };
}
export function infoKwaliteit(s) {
  const mist = [...(s.info?.origineel ? [] : ['bericht']), ...(s.info?.onderwerp ? [] : ['onderwerp'])];
  return { versie: 'info-1', gereed: mist.length === 0, mist, onbekend: [], bevestigd: !!s.bevestigd, profiel: s.intake?.usecase || 'informatie-delen' };
}

// ---------- relevantie: één rangschikking voor elk aanbod en elke vraag ----------
const STOP = new Set('de het een en of in op te van voor met aan bij is zijn wordt worden die dat dit deze er ook maar als om uit naar tot over door wij we ik je jij u mijn onze jullie wil willen kan kunnen graag niet geen wel the a an and or of in on to for with at by is are be this that these it we i you my our your want would like can could please not no from about der die das ein eine und oder zu fur mit an bei ist sind wir ich sie mein unser bitte nicht kein von uber auch'.split(' '));
// Kleine meertalige begrippenlijst: woorden in NL/EN/DE die hetzelfde betekenen tellen als hetzelfde begrip.
const BEGRIP = [['fiets', 'bike', 'bicycle', 'fahrrad', 'rad'], ['auto', 'car', 'wagen'], ['huis', 'woning', 'house', 'home', 'haus', 'wohnung', 'apartment', 'appartement'], ['werk', 'baan', 'vacature', 'job', 'jobs', 'arbeit', 'stelle', 'vacancy'], ['opdracht', 'project', 'assignment', 'auftrag'], ['buurt', 'wijk', 'neighbourhood', 'neighborhood', 'nachbarschaft', 'local', 'lokaal'], ['evenement', 'event', 'activiteit', 'activity', 'veranstaltung', 'bijeenkomst', 'meetup', 'treffen'], ['markt', 'market', 'rommelmarkt', 'flohmarkt', 'fleamarket'], ['korting', 'discount', 'rabatt', 'aanbieding', 'sale', 'angebot', 'deal'], ['cursus', 'workshop', 'training', 'course', 'kurs', 'les', 'lesson'], ['opslag', 'storage', 'lager', 'magazijn', 'warehouse'], ['verzending', 'shipping', 'versand', 'fulfilment', 'fulfillment', 'logistiek', 'logistics'], ['vrijwilliger', 'volunteer', 'freiwillige', 'ehrenamt'], ['ai', 'kunstmatige', 'artificial', 'ki', 'llm', 'agent', 'agents'], ['software', 'app', 'tool', 'saas'], ['eten', 'food', 'essen', 'restaurant', 'lunch', 'diner', 'dinner'], ['kind', 'kinderen', 'children', 'kids', 'kinder', 'school', 'schule'], ['sport', 'hardlopen', 'running', 'laufen', 'fitness', 'voetbal', 'football', 'fussball'], ['muziek', 'music', 'musik', 'concert', 'konzert'], ['zorg', 'care', 'pflege', 'gezondheid', 'health', 'gesundheit'], ['geld', 'money', 'financiering', 'funding', 'finanzierung', 'investering', 'investment'], ['ruimte', 'space', 'raum', 'kantoor', 'office', 'buro', 'werkplek', 'workspace', 'coworking'], ['capaciteit', 'capacity', 'kapazitat', 'productie', 'production', 'produktion'], ['repareren', 'reparatie', 'repair', 'reparatur', 'reparieren', 'repaircafe', 'fix', 'herstel', 'reparaturcafe'], ['update', 'updates', 'nieuws', 'news', 'nachrichten', 'neuigkeiten', 'informatie', 'information', 'info']];
const BEGRIP_VAN = new Map(); BEGRIP.forEach((g, i) => g.forEach(w => BEGRIP_VAN.set(w, 'b' + i)));
const stam = w => w.length > 5 ? w.replace(/(ingen|ungen|ing|ung|en|er|es|s|e)$/, '') : w;
export function begrippen(tekst) {
  const uit = new Map();
  for (const ruw of norm(tekst).split(/[^a-z0-9]+/)) {
    if (ruw.length < 2 || STOP.has(ruw) || /^\d+$/.test(ruw)) continue;
    const b = BEGRIP_VAN.get(ruw) || BEGRIP_VAN.get(stam(ruw)) || stam(ruw);
    if (b.length < 3 && !BEGRIP_VAN.has(ruw)) continue;
    if (!uit.has(b)) uit.set(b, ruw);
    // Samenstellingen (fietsreparatie, Fahrradwerkstatt): bekende begrippen binnen het woord tellen ook.
    if (ruw.length >= 8) for (const [w, id] of BEGRIP_VAN) if (w.length >= 4 && w !== ruw && ruw.includes(w) && !uit.has(id)) uit.set(id, ruw);
  }
  return uit;
}
const kaartTekst = k => [k.soort, k.titel, k.zoekt, k.biedt, (k.partijen || []).join(' '), ...(k.criteria || []).filter(c => c.id === 'onderwerp').map(c => c.waarde)].join(' ');
const geldigTot = r => r.info?.geldigTot ? Date.parse(r.info.geldigTot + 'T23:59:59Z') : r.expires ? Date.parse(r.expires) : Infinity;
const regioVan = r => norm(r.kaart?.waar || r.info?.regio || '').trim();
export const inhoudHash = r => createHash('sha256').update(norm(r.info?.origineel || kaartTekst(r.kaart || {})).replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 16);

// Score 0..1 met redenen. Harde voorwaarden (richting, status, geldigheid, harde regio) sluiten uit: score null.
export function relevantie(a, b, nu = Date.now()) {
  if (!a?.kaart || !b?.kaart || a.id === b.id) return null;
  if (a.kaart.richting === b.kaart.richting) return null;
  if (b.status === 'ingetrokken' || a.status === 'ingetrokken') return null;
  if (geldigTot(b) < nu || geldigTot(a) < nu) return null;
  if (!!a.proef !== !!b.proef) return null;
  const ra = regioVan(a), rb = regioVan(b);
  const hardeRegio = r => (r.kaart.criteria || []).some(c => c.hard && /regio|plaats|waar|levergebied|area|region/i.test(c.id + ' ' + (c.label || '')) && c.waarde);
  const regioPast = ra && rb ? ra.includes(rb) || rb.includes(ra) : null;
  if (regioPast === false && (hardeRegio(a) || hardeRegio(b))) return null;
  const ba = begrippen(kaartTekst(a.kaart) + ' ' + (a.info?.origineel || '')), bb = begrippen(kaartTekst(b.kaart) + ' ' + (b.info?.origineel || ''));
  const gedeeld = [...ba.keys()].filter(k => bb.has(k) && k !== BEGRIP_VAN.get('info'));
  if (!gedeeld.length) return null;
  const kleinste = Math.max(1, Math.min(ba.size, bb.size));
  let score = Math.min(1, gedeeld.length / Math.min(kleinste, 6));
  const redenen = [{ soort: 'onderwerp', waarde: gedeeld.slice(0, 3).map(k => bb.get(k)).join(', ') }];
  if (a.taal && a.taal === b.taal) { score += 0.1; redenen.push({ soort: 'taal' }); }
  if (regioPast) { score += 0.15; redenen.push({ soort: 'regio', waarde: b.kaart.waar || b.info?.regio }); }
  else if (regioPast === false) score -= 0.15;
  const tot = Math.min(geldigTot(a), geldigTot(b));
  if (Number.isFinite(tot)) redenen.push({ soort: 'geldig', waarde: new Date(tot).toISOString().slice(0, 10) });
  const pub = (b.kaart.richting === 'heeft' ? b : a).info?.publiek;
  if (pub) redenen.push({ soort: 'publiek', waarde: pub });
  return { score: Math.round(Math.max(0, Math.min(1, score)) * 100) / 100, redenen };
}
export function redenTekst(redenen, taal) {
  const r = infoTekst(taal).reden;
  return (redenen || []).map(x => x.soort === 'onderwerp' ? r.onderwerp(x.waarde) : x.soort === 'taal' ? r.taal : x.soort === 'regio' ? r.regio(x.waarde) : x.soort === 'geldig' ? r.geldig(x.waarde) : x.soort === 'publiek' ? r.publiek(x.waarde) : '').filter(Boolean).join(' · ');
}
export const DREMPEL = 0.34;
// Rangschik kandidaten voor rec. Ontdubbelt op kaart-id én op inhoud (hetzelfde bericht twee keer telt één keer).
export function rangschik(rec, kandidaten, { nu = Date.now(), max = 20 } = {}) {
  const gezien = new Map();
  for (const k of kandidaten) {
    const r = relevantie(rec, k, nu); if (!r || r.score < DREMPEL) continue;
    const sleutel = k.info ? 'h:' + inhoudHash(k) : 'id:' + k.id;
    const oud = gezien.get(sleutel);
    if (!oud || r.score > oud.score || (r.score === oud.score && String(k.at) > String(oud.at))) gezien.set(sleutel, { id: k.id, score: r.score, redenen: r.redenen, at: k.at });
  }
  const uniek = new Map(); for (const x of gezien.values()) if (!uniek.has(x.id)) uniek.set(x.id, x);
  return [...uniek.values()].sort((x, y) => y.score - x.score || String(y.at).localeCompare(String(x.at))).slice(0, max);
}
// Wie mag iets op zijn statuskaart krijgen: een eigen kaart die is uitgezet (zelf gekozen om passende partijen te
// ontmoeten) of een expliciete keuze voor updates. Informatie gaat alleen mee als de deler koos voor delen.
export const ontvangtInfo = r => r && r.status !== 'ingetrokken' && (r.status === 'uitgezet' || r.info?.ontvang === true);
export const deeltInfo = r => r && r.status !== 'ingetrokken' && r.info?.deelkeuze === 'delen';

// Levering: zet passende informatie in de privé-inbox van de ontvangende kaart (gw:info-in:<id>), nooit mail.
export async function leverInformatie(kv, rec, kandidaten, nu = Date.now()) {
  const geleverd = [];
  const passend = rangschik(rec, kandidaten, { nu });
  const opId = new Map(kandidaten.filter(Boolean).map(k => [k.id, k]));
  for (const p of passend) {
    const ander = opId.get(p.id);
    const [aanbod, vraag] = rec.kaart.richting === 'heeft' ? [rec, ander] : [ander, rec];
    if (!aanbod?.info || !deeltInfo(aanbod) || !ontvangtInfo(vraag)) continue;
    const sleutel = 'gw:info-in:' + vraag.id;
    const lijst = (await kv.get(sleutel).catch(() => null)) || [];
    if (lijst.some(x => x.van === aanbod.id || x.hash === inhoudHash(aanbod))) continue;
    lijst.unshift({ van: aanbod.id, hash: inhoudHash(aanbod), score: p.score, redenen: p.redenen, at: new Date(nu).toISOString() });
    await kv.set(sleutel, lijst.slice(0, 50), { ex: 60 * 86400 });
    geleverd.push({ aan: vraag.id, van: aanbod.id, score: p.score });
  }
  return { passend, geleverd };
}
export async function informatieVoor(kv, rec, nu = Date.now()) {
  if (!rec?.id) return [];
  const lijst = (await kv.get('gw:info-in:' + rec.id).catch(() => null)) || [];
  if (!lijst.length) return [];
  const bronnen = await kv.mget(...lijst.map(x => 'gw:k:' + x.van));
  return lijst.map((x, i) => ({ ...x, bron: bronnen[i] })).filter(x => x.bron && deeltInfo(x.bron) && geldigTot(x.bron) >= nu)
    .map(x => ({ van: x.van, score: x.score, redenen: x.redenen, at: x.at, onderwerp: x.bron.info.onderwerp, bericht: x.bron.info.origineel, geldigTot: x.bron.info.geldigTot || '', taal: x.bron.taal }));
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function informatieHtml(rec, items, taal) {
  const kop = { nl: ['Gedeeld met jou', 'Waarom je dit ziet', 'Je oorspronkelijke bericht', 'Deelkeuze', 'Delen met passende ontvangers', 'Alleen privé bewaard', 'Passende ontvangers gevonden', 'Ontvangen op deze statuskaart'], en: ['Shared with you', 'Why you see this', 'Your original message', 'Sharing choice', 'Share with matching recipients', 'Kept private only', 'Matching recipients found', 'Delivered to this status card'], de: ['Mit Ihnen geteilt', 'Warum Sie das sehen', 'Ihre ursprüngliche Nachricht', 'Freigabe', 'Mit passenden Empfängern teilen', 'Nur privat gespeichert', 'Passende Empfänger gefunden', 'Zustellung auf diese Statuskarte'] }[taal] || [];
  let html = '';
  if (rec.info && rec.kaart.richting === 'heeft') {
    html += `<section class="kaart" id="info-eigen"><strong>${esc(kop[2])}</strong><p style="white-space:pre-wrap">${esc(rec.info.origineel)}</p><dl><div class="row"><dt>${esc(kop[3])}</dt><dd>${esc(rec.info.deelkeuze === 'delen' ? kop[4] : kop[5])}</dd></div>${rec.info.deelkeuze === 'delen' ? `<div class="row"><dt>${esc(kop[6])}</dt><dd>${esc(String((rec.info.geleverd || []).length))}</dd></div>` : ''}</dl></section>`;
  }
  if (items?.length) {
    html += `<section id="info-in"><h2>${esc(kop[0])}</h2>` + items.map(x => `<div class="kaart"><strong>${esc(x.onderwerp)}</strong><p style="white-space:pre-wrap">${esc(x.bericht)}</p><p><strong>${esc(kop[1])}:</strong> ${esc(redenTekst(x.redenen, taal))}</p></div>`).join('') + '</section>';
  }
  return html;
}
