// MyWay-artikelchat (Henkjan 5 dec 2026: "Bedenk voor ieder artikel op Todayin een AI native engagement chat", "wat is de generic aanpak
// onafhankelijk van onderwerp", "kijk heel goed naar integratie met My way"). Eén chat onder elk Todayin-artikel, gedragen door MyWay:
// - artikelkaart: wat er in het artikel staat (soort, momenten, getallen, wat niet zeker is, aanbieders, bronnen), uit de HTML, zonder AI;
// - intenties: vaste bouwstenen die volgen uit die kenmerken, niet uit het onderwerp; dezelfde set voor elke editie;
// - leren zoals de MyWay-startpills (mwPills): Thompson op waarde per keer getoond, per taal en artikelsoort (kv ac:open:<taal>:<soort>),
//   waarden tik 1, tweede beurt 3, uitkomst 6, adres gegeven of bijdrage 10, doorgestuurd of naar MyWay 20;
// - antwoorden alleen uit het artikel (Haiku, zoals lpChat op de antwoordpagina's); weet hij het niet, dan "Laat het nalopen";
// - zoeken of aanbieden (samen gaan, prijs, expert) gaat naar de MyWay-intake met de vraag al ingevuld (myway.chat/?vraag=).
// Er gaat geen mail weg: adressen worden alleen genoteerd tot Henkjan de mailroute aanzet. Preview: myway.chat/?op=artikel&url=<artikel>.
import { createHash, randomBytes } from 'node:crypto';

export const AC_HOSTS = ['todayin.email', 'curacao.day', 'youandai.now', 'wearemany.now'];
export const AC_ORIGINS = AC_HOSTS.map(h => 'https://' + h).concat('https://myway.chat', 'https://hjdk-api-henq.vercel.app');
export function artikelUrl(s) {
  try { const u = new URL(String(s || '')); const host = u.hostname.replace(/^www\./, ''); if (u.protocol !== 'https:' || !AC_HOSTS.includes(host)) return null; u.hash = ''; return u.toString(); } catch { return null; }
}
const hash = s => createHash('sha256').update(String(s)).digest('hex').slice(0, 16);
const ent = s => String(s).replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
const tekst = s => ent(String(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const geenContact = s => String(s || '').replace(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi, '[adres]').replace(/\+?\d[\d\s-]{7,}\d/g, '[nummer]');

// ---------- artikelkaart ----------
export function leesHtml(html, url) {
  html = String(html || '');
  const lang = ((html.match(/<html[^>]*\blang="([a-z]{2})/i) || [])[1] || 'nl').toLowerCase();
  const titel = tekst((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').slice(0, 200);
  let body = (html.match(/<article class="factory-reading"[\s\S]*?<\/article>/i) || [])[0] || (html.match(/<main[\s\S]*?<\/main>/i) || [])[0] || html;
  const meta = tekst((body.match(/<p class="factory-date">([\s\S]*?)<\/p>/i) || [])[1] || '');
  const bronBlok = (body.match(/<section class="factory-sources"[\s\S]*?<\/section>/i) || [])[0] || '';
  const bronnen = [...bronBlok.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].map(m => ({ naam: tekst(m[2]).slice(0, 80), url: m[1] })).slice(0, 8);
  body = body.replace(bronBlok, ' ').replace(/<p class="factory-date">[\s\S]*?<\/p>/gi, ' ').replace(/<(script|style|svg|figure|nav|form|footer)\b[\s\S]*?<\/\1>/gi, ' ');
  const alineas = [...body.matchAll(/<(p|li|h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m => tekst(m[2])).filter(x => x.length > 25).slice(0, 30);
  const rubriek = (meta.split('·')[1] || '').trim().slice(0, 40);
  const datum = (html.match(/"datePublished":"([^"]+)"/) || [])[1] || '';
  return { url, lang: ['nl', 'en', 'de'].includes(lang) ? lang : 'en', titel, rubriek, datum, alineas, bronnen };
}
const MND = { januari: 0, februari: 1, maart: 2, april: 3, mei: 4, juni: 5, juli: 6, augustus: 7, september: 8, oktober: 9, november: 10, december: 11,
  january: 0, february: 1, march: 2, may: 4, june: 5, july: 6, august: 7, october: 9 };
const DATUM = new RegExp('(\\d{1,2})\\s+(' + Object.keys(MND).join('|') + ')(?:\\s+(20\\d\\d))?', 'gi');
const ONZEKER = /niet zeker|onzeker|nog niet (bekend|online|vast|duidelijk)|staat nog niet|is (nog )?onduidelijk|bronnen (verschillen|zijn het niet eens)|wordt nagevraagd|not sure|unclear|not yet (known|online|confirmed)|sources differ/i;
export function kenmerken(a, nu = new Date()) {
  const alles = [a.titel].concat(a.alineas).join(' '), zinnen = alles.split(/(?<=[.!?])\s+/);
  const vandaag = new Date(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth(), nu.getUTCDate()));
  const datums = []; let deadline = false;
  for (const m of alles.matchAll(DATUM)) {
    let j = m[3] ? +m[3] : nu.getUTCFullYear(); let d = new Date(Date.UTC(j, MND[m[2].toLowerCase()], +m[1]));
    if (!m[3] && d < vandaag - 60 * 864e5) d = new Date(Date.UTC(j + 1, MND[m[2].toLowerCase()], +m[1]));
    datums.push(d);
    if (/(uiterlijk|tot en met|t\/m|vóór|voor|deadline|until|before|by)\s*(\w+\s+){0,2}$/i.test(alles.slice(Math.max(0, m.index - 30), m.index))) deadline = deadline || d >= vandaag;
  }
  const toekomst = datums.filter(d => d >= vandaag).sort((x, y) => x - y), verleden = datums.filter(d => d < vandaag);
  const risico = /oplicht|nepmail|nep-sms|phishing|fraude|scam|fraud/i.test(alles);
  const evenement = /agenda|cultuur|sport|event/i.test(a.rubriek) || /gratis toegang|programma|begint om|opent om|tickets|kaartjes|festival|markt\b|concert|wedstrijd|voorstelling|expositie|tentoonstelling|exhibition|trapt .* af/i.test(alles);
  const getal = /€\s?\d|\$\s?\d|\d[\d.,]*\s?(%|procent|euro|dollar|kwh)\b/i.test(alles);
  const aanbieders = /verzeker|leverancier|installateur|makelaar|aanbieder|polis|contract|abonnement|tarief|premie|provider|insurer|supplier|webshop/i.test(alles);
  const besluit = /gemeenteraad|\braad (stelde|nam|besloot)|vastgesteld|stelt .* vast|besluit|wetsvoorstel|ministerie|kabinet|council|decided/i.test(alles);
  const onzeker = zinnen.filter(z => ONZEKER.test(z)).map(z => z.trim().slice(0, 240)).slice(0, 3);
  const hoofd = toekomst[0] || verleden.sort((x, y) => y - x)[0] || null;
  const moment = !hoofd ? 'geen' : hoofd >= vandaag ? (+hoofd === +vandaag ? 'op' : 'voor') : 'na';
  const soort = risico ? 'waarschuwing' : evenement && hoofd ? 'evenement' : besluit ? 'besluit' : (getal || aanbieders) ? 'uitleg' : 'nieuws';
  return { soort, moment, toekomst: toekomst.length > 0, eerste: toekomst[0] ? toekomst[0].toISOString().slice(0, 10) : '', deadline, getal, aanbieders, besluit, evenement, risico, onzeker };
}
export async function artikel(kv, url, { fetcher = fetch } = {}) {
  const u = artikelUrl(url); if (!u) return null;
  const k = 'ac:a:' + hash(u), oud = await kv.get(k).catch(() => null);
  if (oud && oud.url === u) return oud;
  let html = '';
  try { const r = await fetcher(u, { headers: { 'user-agent': 'MyWay-artikelchat/1 (+https://myway.chat)' }, signal: AbortSignal.timeout(5000) }); if (!r.ok) return null; html = await r.text(); } catch { return null; }
  const a = leesHtml(html, u); if (!a.titel || !a.alineas.length) return null;
  a.k = kenmerken(a); a.id = hash(u);
  await kv.set(k, a, { ex: 6 * 3600 }).catch(() => {});
  return a;
}

// ---------- intenties (de vaste bouwstenen) ----------
// s: score uit de context (artikelkaart k en lezer c), -1 = niet tonen. wat: hoe de chat het afhandelt.
export const INTENTIES = [
  { id: 'mij', nl: 'Wat betekent dit voor mij?', en: 'What does it mean for me?', de: 'Was heißt das für mich?', s: k => (k.getal || k.aanbieders || k.besluit) ? 8 : 3, wat: 'antwoord' },
  { id: 'geklikt', nl: 'Ik heb al geklikt', en: 'I already clicked', de: 'Ich habe geklickt', s: k => k.risico ? 9 : -1, wat: 'antwoord' },
  { id: 'familie', nl: 'Waarschuw je familie', en: 'Warn your family', de: 'Warne deine Familie', s: k => k.risico ? 8 : -1, wat: 'deel' },
  { id: 'herinner', nl: 'Herinner me op tijd', en: 'Remind me in time', de: 'Erinnere mich', s: k => (k.deadline || (k.toekomst && k.moment !== 'na')) ? 8 : -1, wat: 'volg' },
  { id: 'ga', nl: 'Ik ga ook', en: "I'm going too", de: 'Ich gehe auch', s: k => k.evenement && k.moment === 'voor' ? 7 : -1, wat: 'ga' },
  { id: 'samen', nl: 'Samen gaan met anderen', en: 'Go with others', de: 'Mit anderen hingehen', s: k => k.evenement && k.moment !== 'na' && k.moment !== 'geen' ? 6 : -1, wat: 'myway' },
  { id: 'onzeker', nl: 'Weet jij het zeker?', en: 'Do you know for sure?', de: 'Weißt du es sicher?', s: k => k.onzeker.length ? 8 : -1, wat: 'bijdrage' },
  { id: 'nalopen', nl: 'Laat het nalopen', en: 'Have it checked', de: 'Nachprüfen lassen', s: k => k.onzeker.length ? 6 : -1, wat: 'nalopen' },
  { id: 'prijs', nl: 'Vraag een prijs aan', en: 'Ask for a price', de: 'Preis anfragen', s: k => k.aanbieders ? 6 : -1, wat: 'myway' },
  { id: 'expert', nl: 'Vraag het een expert', en: 'Ask an expert', de: 'Frag einen Experten', s: k => (k.getal && k.aanbieders) || k.besluit ? 5 : 2, wat: 'myway' },
  { id: 'stem', nl: 'Klopt dit?', en: 'Is this right?', de: 'Stimmt das?', s: k => (k.getal || k.besluit) ? 4 : 2, wat: 'stem' },
  { id: 'hoe', nl: 'Hoe was het?', en: 'How was it?', de: 'Wie war es?', s: k => k.evenement && k.moment === 'na' ? 8 : -1, wat: 'stem' },
  { id: 'meer', nl: 'Ik weet meer', en: 'I know more', de: 'Ich weiß mehr', s: () => 3, wat: 'bijdrage' },
  { id: 'deel', nl: 'Stuur door', en: 'Share this', de: 'Weiterleiten', s: (k, c) => c.via === 'whatsapp' ? 8 : 4, wat: 'deel' },
  { id: 'fout', nl: 'Fout melden', en: 'Report an error', de: 'Fehler melden', s: () => 1, wat: 'bijdrage' },
  { id: 'bron', nl: 'Bron melden', en: 'Suggest a source', de: 'Quelle melden', s: () => 1, wat: 'bijdrage' }
];
const INT = Object.fromEntries(INTENTIES.map(x => [x.id, x]));
const label = (i, t) => i[t] || i.en;
const T = {
  nl: { ph: { onzeker: 'Weet jij het? Zeg het hier', evenement: 'Ga je ook? Of vraag iets', waarschuwing: 'Kreeg jij dit ook? Vraag het hier', anders: 'Vraag iets over dit artikel' },
    fout: 'Dat lukt nu even niet. Probeer het zo nog eens.', myway: 'Dit zet ik door naar MyWay. Daar maken we in een paar vragen duidelijk wat je zoekt en vragen we het anoniem aan de juiste mensen.', verder: 'Verder in MyWay',
    herinner: d => d ? 'Ik herinner je een dag van tevoren aan ' + d + '. Waar mag dat heen?' : 'Ik laat het je weten als hier iets verandert. Waar mag dat heen?',
    ga: n => n > 1 ? 'Genoteerd. Met jou gaan er nu ' + n + ' lezers.' : 'Genoteerd. Je bent de eerste lezer die zegt dat hij gaat.',
    bij: { onzeker: z => 'Dit weet het artikel nog niet: "' + z + '" Wat weet jij? Ik check het tegen de bronnen voor het zichtbaar wordt.', meer: 'Wat wil je aanvullen? Ik check het tegen de bronnen voor het zichtbaar wordt.', fout: 'Wat klopt er niet? Ik check het meteen tegen de bronnen.', bron: 'Plak de link van je bron. Ik kijk of hij nieuwer of beter is dan de onze.' },
    bijDank: 'Dank. Ik check het tegen de bronnen. Klopt het, dan staat het onder het artikel.', nalopen: 'We vragen het na bij de bron. Wil je het antwoord? Laat je mailadres achter.',
    stemDank: 'Dank, je stem telt mee.', stemNog: 'De uitslag staat hier zodra meer lezers stemden.', mailOk: 'Genoteerd. In deze testversie gaat er nog geen mail weg.', bedoel: m => 'Bedoel je ' + m + '?', mailFout: 'Dat lijkt geen mailadres.',
    deel: 'Klaar om te sturen.', opties: { stem: ['Ja', 'Nee', 'Weet ik niet'], hoe: ['Mooi', 'Prima', 'Viel tegen'] }, zoek: { samen: 'Ik zoek gezelschap voor: ', prijs: 'Ik zoek een aanbieder voor: ', expert: 'Ik zoek iemand met verstand van: ' },
    bewijs: { ga: n => n + ' lezers gaan', bij: n => n + ' lezers vulden dit aan' } },
  en: { ph: { onzeker: 'Do you know? Say it here', evenement: 'Going too? Or ask something', waarschuwing: 'Got this too? Ask here', anders: 'Ask something about this article' },
    fout: 'That did not work just now. Please try again.', myway: 'I am passing this on to MyWay. A few questions there make clear what you need, and we ask the right people anonymously.', verder: 'Continue in MyWay',
    herinner: d => d ? 'I will remind you a day before ' + d + '. Where should it go?' : 'I will let you know when this changes. Where should it go?',
    ga: n => n > 1 ? 'Noted. With you, ' + n + ' readers are going.' : 'Noted. You are the first reader to say you are going.',
    bij: { onzeker: z => 'The article does not know this yet: "' + z + '" What do you know? I check it against the sources before it shows.', meer: 'What would you like to add? I check it against the sources before it shows.', fout: 'What is wrong? I check it against the sources right away.', bron: 'Paste the link to your source. I check whether it is newer or better than ours.' },
    bijDank: 'Thanks. I check it against the sources. If it holds, it appears under the article.', nalopen: 'We will ask the source. Want the answer? Leave your email address.',
    stemDank: 'Thanks, your vote counts.', stemNog: 'The result appears here once more readers have voted.', mailOk: 'Noted. This test version does not send any email yet.', bedoel: m => 'Did you mean ' + m + '?', mailFout: 'That does not look like an email address.',
    deel: 'Ready to send.', opties: { stem: ['Yes', 'No', 'Not sure'], hoe: ['Great', 'Fine', 'Disappointing'] }, zoek: { samen: 'I am looking for company for: ', prijs: 'I am looking for a provider for: ', expert: 'I am looking for someone who knows about: ' },
    bewijs: { ga: n => n + ' readers are going', bij: n => n + ' readers added to this' } }
};
const tt = t => T[t] || T.en;
const datumTekst = (iso, t) => { try { return new Date(iso + 'T12:00:00Z').toLocaleDateString(t === 'nl' ? 'nl-NL' : t === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long' }); } catch { return ''; } };

// ---------- leren (zoals mwPills) ----------
const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random());
export async function kiesPills(kv, a, ctx, { n = 4, tel = true, zonder = [] } = {}) {
  const t = a.lang, sleutel = 'ac:open:' + t + ':' + a.k.soort, h = {};
  try { const r = await kv.raw(['HGETALL', sleutel]) || []; for (let i = 0; i + 1 < r.length; i += 2) h[r[i]] = Number(r[i + 1]) || 0; } catch {}
  const kand = INTENTIES.map(i => ({ i, c: i.s(a.k, ctx || {}) })).filter(x => x.c >= 0 && !zonder.includes(x.i.id));
  const r = kand.map(x => { const s = h['s|' + x.i.id] || 0, m = ((h['v|' + x.i.id] || 0) + 1) / (s + 2); return { ...x, s, w: x.c / 10 + m + gauss() * Math.sqrt(Math.max(0.25, m) / (s + 2)) }; }).sort((p, q) => q.w - p.w);
  const kies = r.slice(0, n), rest = r.slice(n);
  if (rest.length && kies.length === n && Math.min(...r.map(x => x.s)) < 200 && Math.random() < 0.2) kies[n - 1] = rest[Math.floor(Math.random() * rest.length)];
  if (tel) await Promise.all(kies.map(x => kv.raw(['HINCRBY', sleutel, 's|' + x.i.id, 1]).catch(() => null)));
  return kies.map(x => ({ id: x.i.id, l: label(x.i, t) }));
}
async function waarde(kv, s, w) {
  if (!s.start || !INT[s.start] || w <= (s.w || 0)) return;
  await kv.raw(['HINCRBYFLOAT', 'ac:open:' + s.taal + ':' + s.soort, 'v|' + s.start, String(Math.min(20, w) - (s.w || 0))]).catch(() => null); s.w = Math.min(20, w);
}

// ---------- de chat ----------
const TYPO = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'ziggo.n': 'ziggo.nl', 'kpnmail.n': 'kpnmail.nl' };
export function mailCheck(m) {
  m = String(m || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(m) && !/@[^\s@]+\.(n|co|con)$/.test(m)) return { ok: false };
  const [l, d] = m.split('@'); if (TYPO[d]) return { ok: false, bedoel: l + '@' + TYPO[d] }; return { ok: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(m), mail: m };
}
const feitenVan = a => ['Title: ' + a.titel, a.rubriek ? 'Section: ' + a.rubriek : '', 'Text:\n' + a.alineas.join('\n'), a.bronnen.length ? 'Sources: ' + a.bronnen.map(b => b.naam).join('; ') : ''].filter(Boolean).join('\n\n').slice(0, 9000);
const TAALNAAM = { nl: 'Dutch', en: 'English', de: 'German' };
async function antwoord(a, s, opdracht, { ai }) {
  const system = 'You are MyWay, the helper under the news article "' + a.titel + '". You help one reader with this article.\n'
    + 'Rules:\n- Use only the FACTS below. Never invent names, prices, dates or times. If the facts do not cover it, say so in one sentence and set "onbekend": true.\n'
    + (opdracht === 'geklikt' ? '- The reader already clicked a suspicious link. Give the concrete steps from the facts; if the facts give none, give the standard safe steps (stop, call your bank via the number on your card, report it, change passwords) in at most 4 short sentences.\n'
      : opdracht === 'mij' ? '- The reader asks what this means for them. Ask at most one short question when the answer depends on their situation (at most two in total), then answer for their situation in at most 3 short sentences.\n'
        : '- Answer in at most 3 short sentences.\n')
    + '- Plain words. Never mention AI, models, the facts or sources by these words.\n- Write in ' + (TAALNAAM[a.lang] || 'English') + '.\n'
    + '- pills: with a question, 2 to 4 short tappable answers; after an answer, 2 short follow-up questions. Each at most 26 characters.\n'
    + 'Reply with JSON only: {"zeg":"...","pills":["..."],"onbekend":false}\n\nFACTS\n' + feitenVan(a);
  const user = s.beurten.slice(-10).map(x => (x.wie === 'lezer' ? 'Reader: ' : 'MyWay: ') + x.zei).join('\n');
  try { const r = await ai({ fn: 'ac-chat', system, user, max: 500, timeout: 15000, model: 'haiku' }); const t0 = String((r && r.txt) || ''), j = JSON.parse(t0.slice(t0.indexOf('{'), t0.lastIndexOf('}') + 1));
    return { zeg: String(j.zeg || '').trim().slice(0, 900), pills: (Array.isArray(j.pills) ? j.pills : []).map(x => String(x).trim()).filter(x => x && x.length <= 26).slice(0, 4), onbekend: j.onbekend === true }; } catch { return { zeg: '', pills: [], onbekend: false }; }
}
async function bewijs(kv, a) {
  const t = tt(a.lang), uit = [];
  try { if (a.k.evenement) { const n = Number(await kv.raw(['HGET', 'ac:ga', a.id])) || 0; if (n > 1) uit.push(t.bewijs.ga(n)); } } catch {}
  try { const n = Number(await kv.raw(['HGET', 'ac:bijn', a.id])) || 0; if (n > 1) uit.push(t.bewijs.bij(n)); } catch {}
  return uit.join(' · '); // nooit een nul tonen: onder 2 valt de regel weg
}
export async function artikelChat(kv, b, { ai, fetcher } = {}) {
  const ctx = b.ctx || {};
  let sid = /^ac_[a-f0-9]{18}$/.test(String(b.sid || '')) ? b.sid : '', s = sid ? await kv.get('ac:s:' + sid).catch(() => null) : null;
  const url = artikelUrl(ctx.url || (s && s.url) || '');
  if (!s || (url && s.url !== url)) { if (!url) return { ok: false }; s = null; }
  const a = await artikel(kv, url || s.url, { fetcher }); if (!a) return { ok: false };
  const t = tt(a.lang);
  if (!s) { sid = 'ac_' + randomBytes(9).toString('hex'); s = { url: a.url, taal: a.lang, soort: a.k.soort, start: '', w: 0, wacht: '', gebruikt: [], beurten: [], via: String(ctx.via || '').slice(0, 20), t: new Date().toISOString(), proef: b.proef === true }; }
  const bewaar = () => kv.set('ac:s:' + sid, s, { ex: 86400 }).catch(() => {});
  const volgende = async extra => { const p = await kiesPills(kv, a, { via: s.via }, { n: 3, tel: false, zonder: s.gebruikt }); return (extra || []).concat(p).slice(0, 4); };
  if (b.start) { const pills = await kiesPills(kv, a, { via: s.via }, { tel: !s.proef }); await bewaar();
    return { ok: true, sid, pills, bewijs: await bewijs(kv, a), placeholder: t.ph[a.k.onzeker.length ? 'onzeker' : a.k.soort] || t.ph.anders, soort: a.k.soort }; }
  // Mailadres voor een herinnering of een nagelopen antwoord: alleen noteren; er gaat niets weg zolang de mailroute uit staat.
  if (b.mail != null && s.wacht.startsWith('mail:')) {
    const c = mailCheck(b.mail); if (!c.ok) return { ok: true, sid, zeg: c.bedoel ? t.bedoel(c.bedoel) : t.mailFout, kaart: { type: 'mail', waarde: c.bedoel || '' } };
    if (!s.proef) { const id = randomBytes(6).toString('hex'); await kv.set('ac:mail:' + id, { mail: c.mail, url: a.url, waarom: s.wacht.slice(5), datum: a.k.eerste, t: new Date().toISOString() }, { ex: 60 * 86400 }).catch(() => {});
      await kv.raw(['LPUSH', 'ac:volg', id]).catch(() => {}); await kv.raw(['LTRIM', 'ac:volg', 0, 1999]).catch(() => {}); }
    s.wacht = ''; await waarde(kv, s, 10); await bewaar(); return { ok: true, sid, zeg: t.mailOk, pills: await volgende() };
  }
  const keuze = String((Array.isArray(b.keuze) ? b.keuze[0] : b.keuze) || '').slice(0, 40);
  // Stem: keuze stem:<optie>
  if (keuze.startsWith('stem:')) { const opt = keuze.slice(5, 30); if (!s.proef) await kv.raw(['HINCRBY', 'ac:stem:' + a.id, opt, 1]).catch(() => {});
    let uitslag = ''; try { const r = await kv.raw(['HGETALL', 'ac:stem:' + a.id]) || []; let tot = 0; const v = []; for (let i = 0; i + 1 < r.length; i += 2) { tot += +r[i + 1]; v.push([r[i], +r[i + 1]]); }
      if (tot >= 5) uitslag = v.sort((x, y) => y[1] - x[1]).map(([k, n]) => k + ' ' + Math.round(100 * n / tot) + '%').join(' · '); } catch {}
    await waarde(kv, s, 6); await bewaar(); return { ok: true, sid, zeg: t.stemDank + ' ' + (uitslag || t.stemNog), pills: await volgende() }; }
  const i = INT[keuze];
  if (i) {
    if (!s.start) s.start = i.id; s.gebruikt.push(i.id); s.beurten.push({ wie: 'lezer', zei: label(i, a.lang) }); await waarde(kv, s, 1);
    if (i.wat === 'antwoord') { const r = await antwoord(a, s, i.id, { ai }); const zeg = r.zeg || t.fout; s.beurten.push({ wie: 'myway', zei: zeg }); await waarde(kv, s, 3); await bewaar();
      return { ok: true, sid, zeg, pills: r.pills.length ? r.pills.map(l => ({ l })) : await volgende() }; }
    if (i.wat === 'volg') { s.wacht = 'mail:herinner'; await bewaar(); return { ok: true, sid, zeg: t.herinner(a.k.eerste ? datumTekst(a.k.eerste, a.lang) : ''), kaart: { type: 'mail' } }; }
    if (i.wat === 'ga') { let n = 1; if (!s.proef) n = Number(await kv.raw(['HINCRBY', 'ac:ga', a.id, 1]).catch(() => 1)) || 1; await waarde(kv, s, 6); await bewaar();
      return { ok: true, sid, zeg: t.ga(n), pills: await volgende(INT.samen.s(a.k, {}) >= 0 && !s.gebruikt.includes('samen') ? [{ id: 'samen', l: label(INT.samen, a.lang) }] : []) }; }
    if (i.wat === 'myway') { const vraag = (t.zoek[i.id] || '') + a.titel; const link = 'https://myway.chat/?vraag=' + encodeURIComponent(vraag.slice(0, 280)) + '&van=artikel';
      await waarde(kv, s, 6); await bewaar(); return { ok: true, sid, zeg: t.myway, kaart: { type: 'myway', link, tekst: vraag, knop: t.verder }, pills: await volgende() }; }
    if (i.wat === 'bijdrage') { s.wacht = 'bij:' + i.id; await bewaar(); return { ok: true, sid, zeg: i.id === 'onzeker' ? t.bij.onzeker(a.k.onzeker[0] || a.titel) : t.bij[i.id] || t.bij.meer }; }
    if (i.wat === 'nalopen') { if (!s.proef) { await kv.raw(['LPUSH', 'ac:hulp', JSON.stringify({ url: a.url, titel: a.titel, vraag: a.k.onzeker[0] || '', t: new Date().toISOString() })]).catch(() => {}); await kv.raw(['LTRIM', 'ac:hulp', 0, 499]).catch(() => {}); }
      s.wacht = 'mail:nalopen'; await waarde(kv, s, 6); await bewaar(); return { ok: true, sid, zeg: t.nalopen, kaart: { type: 'mail' } }; }
    if (i.wat === 'stem') { await bewaar(); return { ok: true, sid, zeg: label(i, a.lang), kaart: { type: 'stem', opties: t.opties[i.id] || t.opties.stem } }; }
    if (i.wat === 'deel') { const tekstDeel = (i.id === 'familie' ? (a.lang === 'nl' ? 'Pas op: ' : 'Watch out: ') : '') + a.titel; await waarde(kv, s, 6); await bewaar();
      return { ok: true, sid, zeg: t.deel, kaart: { type: 'deel', tekst: tekstDeel, url: a.url }, pills: await volgende() }; }
  }
  const vrij = geenContact(String(b.tekst || keuze || '').trim()).slice(0, 600); if (!vrij) return { ok: false, sid };
  // Bijdrage van de lezer: bewaard om na te kijken tegen de bronnen, nooit meteen zichtbaar.
  if (s.wacht.startsWith('bij:')) { if (!s.proef) { await kv.raw(['LPUSH', 'ac:bij', JSON.stringify({ url: a.url, titel: a.titel, soort: s.wacht.slice(4), tekst: vrij, t: new Date().toISOString() })]).catch(() => {}); await kv.raw(['LTRIM', 'ac:bij', 0, 999]).catch(() => {}); await kv.raw(['HINCRBY', 'ac:bijn', a.id, 1]).catch(() => {}); }
    s.wacht = ''; await waarde(kv, s, 10); await bewaar(); return { ok: true, sid, zeg: t.bijDank, pills: await volgende() }; }
  // Vrije vraag: antwoord uit het artikel. Weet het artikel het niet, dan kan de lezer het laten nalopen.
  s.beurten.push({ wie: 'lezer', zei: vrij }); if (s.start) await waarde(kv, s, 3);
  if (!s.proef) { await kv.raw(['LPUSH', 'ac:vragen', JSON.stringify({ url: a.url, t: new Date().toISOString(), zei: vrij.slice(0, 300) })]).catch(() => {}); await kv.raw(['LTRIM', 'ac:vragen', 0, 999]).catch(() => {}); }
  const r = await antwoord(a, s, '', { ai }); const zeg = r.zeg || t.fout; s.beurten.push({ wie: 'myway', zei: zeg }); s.beurten = s.beurten.slice(-14); await bewaar();
  const extra = r.onbekend && !s.gebruikt.includes('nalopen') ? [{ id: 'nalopen', l: label(INT.nalopen, a.lang) }] : [];
  return { ok: true, sid, zeg, pills: extra.concat(r.pills.map(l => ({ l }))).slice(0, 4) };
}
// Waarde uit de browser voor wat alleen daar gebeurt: doorsturen of doorklikken naar MyWay (20).
export async function artikelWaarde(kv, b) {
  const sid = /^ac_[a-f0-9]{18}$/.test(String(b.sid || '')) ? b.sid : ''; if (!sid) return false;
  const s = await kv.get('ac:s:' + sid).catch(() => null); if (!s || s.proef) return false;
  await waarde(kv, s, Math.max(0, Math.min(20, Number(b.w) || 0))); await kv.set('ac:s:' + sid, s, { ex: 86400 }).catch(() => {}); return true;
}
export async function artikelStand(kv) {
  const lijst = async k => (await kv.raw(['LRANGE', k, 0, 19]).catch(() => []) || []).map(x => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean);
  const len = async k => Number(await kv.raw(['LLEN', k]).catch(() => 0)) || 0;
  return { bijdragen: await len('ac:bij'), nalopen: await len('ac:hulp'), vragen: await len('ac:vragen'), adressen: await len('ac:volg'), laatsteBijdragen: await lijst('ac:bij'), laatsteNalopen: await lijst('ac:hulp'), laatsteVragen: await lijst('ac:vragen') };
}

// ---------- de chat in de pagina (één script, ook later onder elk Todayin-artikel: <script src="https://myway.chat/?op=acjs" defer>) ----------
export function artikelScript() {
  return `(function(){var me=document.currentScript,base=(me&&me.src?new URL(me.src).origin:location.origin);
var plek=document.getElementById('myway-artikelchat');if(!plek){plek=document.createElement('section');plek.id='myway-artikelchat';var art=document.querySelector('article.factory-reading')||document.querySelector('main article')||document.querySelector('main');if(!art)return;art.parentNode.insertBefore(plek,art.nextSibling);}
var proef=plek.getAttribute('data-proef')==='1',url=plek.getAttribute('data-url')||location.href.split('#')[0],q=new URLSearchParams(location.search),via=q.get('via')||(/whatsapp/i.test(document.referrer)?'whatsapp':q.get('utm_source')||''),taal=(document.documentElement.lang||'nl').slice(0,2);
var W={nl:['Praat over dit artikel','Stuur','Door MyWay. Wat je deelt blijft privé tot het is nagekeken.','Stuur via WhatsApp','Kopieer','Gekopieerd','je@voorbeeld.nl','Zet aan'],en:['Talk about this article','Send','By MyWay. What you share stays private until it is checked.','Send via WhatsApp','Copy','Copied','you@example.com','Turn on'],de:['Sprich über diesen Artikel','Senden','Von MyWay. Was du teilst, bleibt privat, bis es geprüft ist.','Per WhatsApp senden','Kopieren','Kopiert','du@beispiel.de','Einschalten']}[taal]||null;if(!W)W=['Talk about this article','Send','By MyWay.','Send via WhatsApp','Copy','Copied','you@example.com','Turn on'];
var st=document.createElement('style');st.textContent='#myway-artikelchat{--i:#111113;--b:#fff;max-width:760px;margin:28px auto 8px;padding:18px 20px;border:1px solid var(--i);border-radius:14px;background:var(--b);color:var(--i);font:16px/1.5 Inter,-apple-system,"Segoe UI",Arial,sans-serif}@media(prefers-color-scheme:dark){#myway-artikelchat{--i:#f2f3f5;--b:#0f1116}}#myway-artikelchat h2{font-size:22px;line-height:1.2;margin:0 0 4px;color:var(--i)}#myway-artikelchat .b{font-size:14px;font-weight:600;margin:0 0 10px}#myway-artikelchat .log{display:flex;flex-direction:column;gap:10px;margin:8px 0 12px}#myway-artikelchat .me{align-self:flex-end;max-width:86%;background:var(--i);color:var(--b);border-radius:16px 16px 4px 16px;padding:9px 14px}#myway-artikelchat .ai{align-self:flex-start;max-width:92%;border:1px solid var(--i);border-radius:16px 16px 16px 4px;padding:9px 14px}#myway-artikelchat .ps{display:flex;flex-wrap:wrap;gap:8px}#myway-artikelchat button.p,#myway-artikelchat a.p{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border:1px solid var(--i);border-radius:999px;background:var(--b);color:var(--i);font:inherit;text-decoration:none;cursor:pointer}#myway-artikelchat button.p:hover,#myway-artikelchat a.p:hover,#myway-artikelchat .vol{background:var(--i);color:var(--b)}#myway-artikelchat form{display:flex;gap:8px;margin-top:12px}#myway-artikelchat input{flex:1;min-width:0;min-height:48px;border:1px solid var(--i);border-radius:999px;padding:10px 16px;font:inherit;background:var(--b);color:var(--i)}#myway-artikelchat form button{min-height:48px;padding:10px 20px;border:0;border-radius:999px;background:var(--i);color:var(--b);font:inherit;font-weight:700;cursor:pointer}#myway-artikelchat .k{font-size:14px;margin:10px 0 0}#myway-artikelchat .kaart{align-self:stretch;border:1px solid var(--i);border-radius:14px;padding:12px}#myway-artikelchat .kaart p{margin:0 0 8px}#myway-artikelchat.wakker input{animation:mwg 1.4s ease-out 2}@keyframes mwg{0%{box-shadow:0 0 0 0 var(--i)}100%{box-shadow:0 0 0 10px transparent}}@media(prefers-reduced-motion:reduce){#myway-artikelchat *{animation:none!important}}@media(max-width:540px){#myway-artikelchat{padding:14px}#myway-artikelchat form{flex-wrap:wrap}#myway-artikelchat form button{width:100%}}';document.head.appendChild(st);
plek.innerHTML='<h2></h2><p class="b" hidden></p><div class="log" aria-live="polite"></div><div class="ps"></div><form><input aria-label="'+W[0]+'"><button type="submit">'+W[1]+'</button></form><p class="k">'+W[2]+'</p>';plek.querySelector('h2').textContent=W[0];
var log=plek.querySelector('.log'),ps=plek.querySelector('.ps'),inp=plek.querySelector('input'),sid='',bezig=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function post(op,o){return fetch(base+'/?op='+op,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify(o)}).then(function(r){return r.json()})}
function pills(l){ps.innerHTML='';(l||[]).forEach(function(p){var b=el('button','p',p.l);b.type='button';b.onclick=function(){stuur(p.id?{keuze:[p.id]}:{tekst:p.l},p.l)};ps.appendChild(b)})}
function kaart(k){if(!k)return;var d=el('div','kaart');
if(k.type==='mail'){var f=el('form');var i=el('input');i.type='email';i.placeholder=W[6];i.value=k.waarde||'';i.setAttribute('aria-label',W[6]);var b=el('button',null,W[7]);b.type='submit';f.appendChild(i);f.appendChild(b);f.onsubmit=function(e){e.preventDefault();if(i.value.trim())stuur({mail:i.value.trim()},i.value.trim())};d.appendChild(f)}
if(k.type==='stem'){var r=el('div','ps');k.opties.forEach(function(o){var b=el('button','p',o);b.type='button';b.onclick=function(){stuur({keuze:['stem:'+o]},o)};r.appendChild(b)});d.appendChild(r)}
if(k.type==='deel'){d.appendChild(el('p',null,k.tekst));var r2=el('div','ps'),a=el('a','p vol',W[3]);a.href='https://wa.me/?text='+encodeURIComponent(k.tekst+' '+k.url);a.target='_blank';a.rel='noopener';a.onclick=function(){post('acpil',{sid:sid,w:20}).catch(function(){})};var c=el('button','p',W[4]);c.type='button';c.onclick=function(){try{navigator.clipboard.writeText(k.tekst+' '+k.url).then(function(){c.textContent=W[5]});post('acpil',{sid:sid,w:20}).catch(function(){})}catch(e){}};r2.appendChild(a);r2.appendChild(c);d.appendChild(r2)}
if(k.type==='myway'){d.appendChild(el('p',null,k.tekst));var a2=el('a','p vol',k.knop);a2.href=k.link;a2.target='_blank';a2.rel='noopener';a2.onclick=function(){post('acpil',{sid:sid,w:20}).catch(function(){})};d.appendChild(a2)}
log.appendChild(d)}
function stuur(o,toon){if(bezig)return;bezig=true;if(toon)log.appendChild(el('div','me',toon));o.sid=sid;o.proef=proef;o.ctx={url:url,via:via};
post('ac',o).then(function(r){bezig=false;if(!r||!r.ok){log.appendChild(el('div','ai','…'));return}sid=r.sid||sid;if(r.zeg)log.appendChild(el('div','ai',r.zeg));kaart(r.kaart);pills(r.pills||[])}).catch(function(){bezig=false})}
plek.querySelector('form').onsubmit=function(e){e.preventDefault();var t=inp.value.trim();if(!t)return;inp.value='';stuur({tekst:t},t)};
post('ac',{start:true,proef:proef,ctx:{url:url,via:via}}).then(function(r){if(!r||!r.ok){plek.hidden=true;return}sid=r.sid;pills(r.pills);inp.placeholder=r.placeholder||'';if(r.bewijs){var b=plek.querySelector('.b');b.textContent=r.bewijs;b.hidden=false}
if('IntersectionObserver' in window){var ob=new IntersectionObserver(function(g){if(g.some(function(x){return x.isIntersecting})){ob.disconnect();plek.classList.add('wakker')}},{threshold:.6});ob.observe(plek)}}).catch(function(){plek.hidden=true});
})();`;
}

// ---------- preview: een echt artikel met de chat erin, op myway.chat (noindex) ----------
export async function previewPagina(url, { fetcher = fetch, eigen = 'https://myway.chat', proef = true } = {}) {
  const u = artikelUrl(url); if (!u) return null;
  let html = ''; try { const r = await fetcher(u, { headers: { 'user-agent': 'MyWay-artikelchat/1 (+https://myway.chat)' }, signal: AbortSignal.timeout(6000) }); if (!r.ok) return null; html = await r.text(); } catch { return null; }
  const plek = '<section id="myway-artikelchat" data-url="' + u.replace(/"/g, '&quot;') + '"' + (proef ? ' data-proef="1"' : '') + '></section><script src="' + eigen + '/?op=acjs" defer></script>';
  const balk = '<div style="font:14px/1.4 -apple-system,Arial,sans-serif;background:#111113;color:#fff;padding:8px 16px">Voorbeeld van de MyWay-artikelchat onder dit artikel. Alleen te zien via deze link; er gaat niets naar lezers of mail.</div>';
  html = html.replace(/<head([^>]*)>/i, '<head$1><meta name="robots" content="noindex,nofollow"><base href="' + new URL(u).origin + '/">');
  html = html.replace(/<body([^>]*)>/i, '<body$1>' + balk);
  const i = html.search(/<article class="factory-reading"/i), j = i >= 0 ? html.indexOf('</article>', i) : -1;
  if (j > 0) html = html.slice(0, j + 10) + plek + html.slice(j + 10);
  else if (/<\/main>/i.test(html)) html = html.replace(/<\/main>/i, plek + '</main>'); else html = html.replace(/<\/body>/i, plek + '</body>');
  return html;
}
