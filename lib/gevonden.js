// Gevonden-motor (taak 9i8m5e, Henkjan 2 dec 2026): per open gap (branche x stad waar AI niemand of alleen platforms noemt)
// een landingspagina: de vraag, het gemeten AI-antwoord met datum en model, de bedrijven in die stad uit onze gidsdata
// (alleen bronfeiten, geen eigen scores) en MyWay-pills erboven (ik zoek / ik ben een van deze bedrijven).
// Plus mailconcepten (NL+EN, A/B named.now vs betheanswer.now) op een link; versturen alleen na Henkjans 'verstuur'.
//   GET /api/zicht?op=gevonden                         overzicht van de gaps en hun meting
//   GET /api/zicht?op=gevonden&gap=<id>[&taal=en]      de landingspagina (noindex tot Henkjans ja)
//   GET /api/zicht?op=gevonden&gap=<id>&mails=1        de mailconcepten
//   GET /api/zicht?op=gevonden&meet=1[&gap=<id>]       meten (Perplexity sonar met webzoeken, hooguit 1x per gap per taal per 20 uur)
// Bron van de bedrijven: data/cur/<gids>.json (curacao.day-gidsen, elk item met bronnen). Een gap telt als open als het
// antwoord geen enkel bedrijf uit onze lijst noemt; noemt het alleen platforms, dan staat dat er letterlijk bij.
import huiskopen from '../data/cur/huiskopen.json' with { type: 'json' };
import duiken from '../data/cur/duiken.json' with { type: 'json' };
import bouwmarkt from '../data/cur/bouwmarkt.json' with { type: 'json' };

const GIDS = { huiskopen, duiken, bouwmarkt };
export const GAPS = {
  'makelaar-curacao': { gids: 'huiskopen', stad: 'Curaçao', branche: { nl: 'makelaar', en: 'real estate agent' }, meervoud: { nl: 'makelaars', en: 'real estate agents' } },
  'duikschool-curacao': { gids: 'duiken', stad: 'Curaçao', branche: { nl: 'duikschool', en: 'dive shop' }, meervoud: { nl: 'duikscholen', en: 'dive shops' } },
  'bouwmarkt-curacao': { gids: 'bouwmarkt', stad: 'Curaçao', branche: { nl: 'bouwmarkt', en: 'hardware store' }, meervoud: { nl: 'bouwmarkten', en: 'hardware stores' } },
};
export const PLATFORMS = /(^|\.)(tripadvisor\.[a-z.]+|google\.[a-z.]+|yelp\.com|facebook\.com|instagram\.com|booking\.com|airbnb\.[a-z.]+|expedia\.[a-z.]+|jamesedition\.com|caribbeanhousehunt\.com|realtor\.com|zillow\.com|funda\.nl|padi\.com|divessi\.com|wikipedia\.org|reddit\.com|youtube\.com|linkedin\.com|yellowpages\.[a-z.]+|curacao\.com|amazon\.[a-z.]+|bing\.com)$/i;
const KV = id => 'gevonden:gap:' + id;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9#]+/g, ' ').trim();
const STOP = new Set(['curacao', 'real', 'estate', 'the', 'de', 'and', 'en', 'international', 'realty', 'resort', 'beach', 'dive', 'diving', 'center', 'centre', 'shop', 'school', 'makelaars', 'bv', 'nv', 'n v', 'b v', 'properties', 'group', 'store']);

export function vraagVan(id, taal) { const g = GAPS[id]; const d = GIDS[g.gids]; return ((d.llmVragen || {})[taal] || [])[0] || ''; }
export function bedrijven(id) {
  const g = GAPS[id]; const d = GIDS[g.gids];
  return (d.items || []).map(x => ({ id: x.id, naam: x.naam, plaats: x.plaats || '', url: x.url || '', feit: x.feiten || [], scores: x.scores || [], bronnen: x.bronnen || [] }))
    .sort((a, b) => a.naam.localeCompare(b.naam));
}
// Wordt een bedrijf genoemd? Op de volledige naam (zonder haakjes) of op zijn eigen woorden (zonder algemene woorden), of op zijn domein.
export function genoemd(b, tekst, domeinen) {
  const t = ' ' + norm(tekst) + ' '; const vol = norm(String(b.naam).replace(/\(.*?\)/g, ''));
  if (vol.length >= 4 && t.includes(' ' + vol + ' ')) return true;
  const eigen = vol.split(' ').filter(w => w.length >= 3 && !STOP.has(w)); if (eigen.length && t.includes(' ' + eigen.join(' ') + ' ') && eigen.join(' ').length >= 5) return true;
  try { const h = new URL(b.url).hostname.replace(/^www\./, ''); if (h && !PLATFORMS.test(h) && domeinen.some(d => d === h || d.endsWith('.' + h))) return true; } catch (e) { }
  return false;
}
export function beoordeel(id, meting) {
  const lijst = bedrijven(id); const dom = meting.bronnen || [];
  const alg = new Set([GAPS[id].branche.nl, GAPS[id].branche.en, GAPS[id].meervoud.nl, GAPS[id].meervoud.en].map(norm)); // 'Hardware Store' als naam telt niet als vermelding
  const wel = lijst.filter(b => !alg.has(norm(b.naam)) && genoemd(b, String(meting.antwoord).replace(/\*\*/g, ''), dom)).map(b => b.naam);
  const platforms = [...new Set(dom.filter(d => PLATFORMS.test(d)))];
  const status = wel.length ? 'bezet' : platforms.length ? 'alleen-platforms' : 'open';
  return { genoemd: wel, platforms, status, inLijst: lijst.length };
}
export async function meet(id, taal, oidc) {
  const { vraagAI } = await import('./zicht.js'); const { kv } = await import('./db.js');
  const vraag = vraagVan(id, taal); if (!vraag) return { id, taal, fout: 'geen vraag' };
  const model = 'perplexity/sonar';
  const j = await vraagAI(model, vraag, taal, oidc, { fn: 'gevonden-meting', cacheTtl: 20 * 3600 });
  const txt = String((((j.choices || [])[0] || {}).message || {}).content || ''); const raw = JSON.stringify(j);
  const urls = [...new Set([...(txt.match(/https?:\/\/[^\s"'<>)\]]+/g) || []), ...((j.citations || j.search_results || []).map(x => typeof x === 'string' ? x : x && x.url).filter(Boolean))])].slice(0, 12);
  const bronnen = [...new Set(urls.map(u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }).filter(Boolean))];
  const antwoord = txt.split(/\n\s*(Bronnen|Sources|Quellen):/i)[0].replace(/\[\d+\]/g, '').replace(/\*\*|__|^#+\s*/gm, '').trim();
  if (!antwoord) return { id, taal, fout: 'leeg antwoord', ruw: raw.slice(0, 200) };
  const m = { vraag, taal, model, gemeten: new Date().toISOString(), antwoord: antwoord.slice(0, 2000), urls, bronnen };
  Object.assign(m, beoordeel(id, m));
  const oud = (await kv.get(KV(id)).catch(() => null)) || {}; oud[taal] = m; oud.historie = [...(oud.historie || []), { taal, gemeten: m.gemeten, status: m.status, genoemd: m.genoemd.length }].slice(-40);
  await kv.set(KV(id), oud, { ex: 400 * 86400 }).catch(() => { });
  return { id, taal, status: m.status, genoemd: m.genoemd, platforms: m.platforms };
}
export async function lees(id) { const { kv } = await import('./db.js'); const st = (await kv.get(KV(id)).catch(() => null)) || {};
  for (const t of ['nl', 'en']) if (st[t]) { st[t].antwoord = String(st[t].antwoord || '').replace(/\*\*|__|^#+\s*/gm, ''); Object.assign(st[t], beoordeel(id, st[t])); } return st; } // oordeel altijd met de huidige herkenning

const CSS = `:root{--z:#111113;--w:#fff}*{box-sizing:border-box}body{margin:0;background:var(--w);color:var(--z);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Arial,sans-serif}
main{max-width:680px;margin:0 auto;padding:24px 16px 64px}h1{font-size:28px;line-height:1.2;margin:8px 0 16px}h2{font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin:32px 0 8px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px}.pill{display:inline-block;border:1.5px solid var(--z);border-radius:999px;padding:10px 18px;color:var(--z);text-decoration:none;font-weight:700}.pill.zw{background:var(--z);color:var(--w)}
.kaart{border:1.5px solid var(--z);border-radius:16px;padding:16px}.klein{font-size:13px}.rij{border-top:1px solid var(--z);padding:12px 0}.rij:first-child{border-top:0}
blockquote{margin:0;white-space:pre-line}a{color:var(--z)}details summary{cursor:pointer;font-weight:700;padding:12px 0}.status{font-weight:700;font-size:18px;margin:0 0 12px}
@media(prefers-color-scheme:dark){:root{--z:#fff;--w:#000}}`;
const T = {
  nl: { zoek: m => 'Ik zoek een ' + m, ben: m => 'Ik ben een van deze ' + m, vraag: 'De vraag', ai: 'Wat AI nu antwoordt', lijst: m => 'De ' + m + ' in onze gids', open: (n, m) => 'AI noemt geen van de ' + n + ' ' + m + ' uit onze gids. De plek is vrij.', plat: (n, m, p) => 'AI noemt geen van de ' + n + ' ' + m + ' uit onze gids, alleen platforms: ' + p + '.', bezet: (k, n, m) => 'AI noemt ' + k + ' van de ' + n + ' ' + m + ' uit onze gids.', gemeten: (mo, d) => 'Gemeten op ' + d + ' met ' + mo + ' (met webzoeken). Letterlijk antwoord, bronverwijzingen weggelaten.', nog: 'Nog niet gemeten.', bron: 'bron', meer: n => 'Toon alle ' + n, google: 'Google' },
  en: { zoek: m => 'I am looking for a ' + m, ben: m => 'I am one of these ' + m, vraag: 'The question', ai: 'What AI answers today', lijst: m => 'The ' + m + ' in our guide', open: (n, m) => 'AI names none of the ' + n + ' ' + m + ' in our guide. The spot is open.', plat: (n, m, p) => 'AI names none of the ' + n + ' ' + m + ' in our guide, only platforms: ' + p + '.', bezet: (k, n, m) => 'AI names ' + k + ' of the ' + n + ' ' + m + ' in our guide.', gemeten: (mo, d) => 'Measured on ' + d + ' with ' + mo + ' (web search on). Verbatim answer, citation markers removed.', nog: 'Not measured yet.', bron: 'source', meer: n => 'Show all ' + n, google: 'Google' },
};
const myway = (id, taal, bedrijf) => 'https://sealedintent.com/?' + new URLSearchParams(Object.assign({ city: 'Curacao', lang: taal, utm_source: 'gevonden', utm_campaign: id }, bedrijf ? { voor: 'bedrijf', gebied: 'local' } : {})).toString();
const datum = (iso, taal) => new Date(iso).toLocaleDateString(taal === 'en' ? 'en-GB' : 'nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Curacao' });

export async function lp(id, taal) {
  const g = GAPS[id]; const t = T[taal] || T.nl; taal = T[taal] ? taal : 'nl'; const st = await lees(id); const m = st[taal];
  const lijst = bedrijven(id); const mv = g.meervoud[taal];
  const statusTekst = !m ? t.nog : m.status === 'open' ? t.open(lijst.length, mv) : m.status === 'alleen-platforms' ? t.plat(lijst.length, mv, m.platforms.join(', ')) : t.bezet(m.genoemd.length, lijst.length, mv);
  const rij = b => { const f = (b.feit[0] || {})[taal] || (b.feit[0] || {}).en || ''; const s = (b.scores || []).find(x => x.platform && x.score && x.bron);
    return '<div class="rij"><b>' + (b.url ? '<a href="' + esc(b.url) + '" rel="nofollow noopener">' + esc(b.naam) + '</a>' : esc(b.naam)) + '</b>' + (b.plaats ? '<br>' + esc(b.plaats) : '') + (f ? '<br>' + esc(f) : '') +
      (s ? '<br><span class="klein">' + esc(s.platform) + ' ' + esc(s.score) + '/' + esc(s.max || 5) + (s.aantal ? ' (' + esc(s.aantal) + ')' : '') + (s.peildatum ? ', ' + esc(s.peildatum) : '') + ' · <a href="' + esc(s.bron) + '" rel="nofollow noopener">' + t.bron + '</a></span>' : '') + '</div>'; };
  const eerst = lijst.slice(0, 12), rest = lijst.slice(12);
  return '<!doctype html><html lang="' + taal + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' + esc(vraagVan(id, taal)) + '</title><style>' + CSS + '</style></head><body><main>' +
    '<div class="pills"><a class="pill zw" href="' + esc(myway(id, taal, false)) + '">' + esc(t.zoek(g.branche[taal])) + '</a><a class="pill" href="' + esc(myway(id, taal, true)) + '">' + esc(t.ben(mv)) + '</a></div>' +
    '<h2>' + t.vraag + '</h2><h1>' + esc(vraagVan(id, taal)) + '</h1><p class="status">' + esc(statusTekst) + '</p>' +
    (m ? '<h2>' + t.ai + '</h2><div class="kaart"><blockquote>' + esc(m.antwoord) + '</blockquote><p class="klein">' + esc(t.gemeten(m.model, datum(m.gemeten, taal))) + (m.bronnen.length ? ' ' + (taal === 'en' ? 'Sources used' : 'Gebruikte bronnen') + ': ' + esc(m.bronnen.join(', ')) + '.' : '') + '</p></div>' : '') +
    '<h2>' + esc(t.lijst(mv)) + ' (' + lijst.length + ')</h2>' + eerst.map(rij).join('') + (rest.length ? '<details><summary>' + esc(t.meer(lijst.length)) + '</summary>' + rest.map(rij).join('') + '</details>' : '') +
    '<p class="klein">' + (taal === 'en' ? 'Facts per business come from the linked sources in the curacao.day guide; we add no scores of our own.' : 'Feiten per bedrijf komen uit de gelinkte bronnen van de curacao.day-gids; we voegen geen eigen scores toe.') + '</p></main></body></html>';
}

// Mailconcepten: A wijst naar named.now, B naar betheanswer.now; verder gelijk (één verschil). {bedrijf} = naam uit de gids, {lp} = meetlink van de LP.
export function mails(id, m) {
  const g = GAPS[id]; const nl = (m.nl || {}), en = (m.en || {});
  const dn = nl.gemeten ? datum(nl.gemeten, 'nl') : '<datum meting>', de = en.gemeten ? datum(en.gemeten, 'en') : '<date of measurement>';
  const contact = { nl: 'Vragen? Antwoord op deze mail, of bel of app Henkjan: +31 6 55395630.', en: 'Questions? Reply to this mail, or call or WhatsApp Henkjan: +31 6 55395630.' };
  const kort = n => String(n).replace(/\s*\(.*?\)/g, '');
  const wie = (x, taal) => { const g2 = (x.genoemd || []).map(kort); return g2.length <= 1 ? g2.join('') : g2.slice(0, -1).join(', ') + (taal === 'nl' ? ' en ' : ' and ') + g2[g2.length - 1]; };
  const zin = (taal) => { const x = taal === 'nl' ? nl : en; if (!x.status || x.status !== 'bezet') return taal === 'nl' ? 'Het antwoord noemde geen enkele ' + g.branche.nl + ' bij naam. De plek is dus vrij.' : 'The answer did not name a single ' + g.branche.en + '. So the spot is open.';
    return taal === 'nl' ? 'Het antwoord noemde ' + wie(x, 'nl') + ', {bedrijf} niet.' : 'The answer named ' + wie(x, 'en') + ', not {bedrijf}.'; };
  const ond = taal => { const x = taal === 'nl' ? nl : en; return x.status === 'bezet' ? (taal === 'nl' ? 'AI noemt {bedrijf} niet bij de vraag naar een ' + g.branche.nl : 'AI does not name {bedrijf} among ' + g.meervoud.en + ' in Curaçao') : (taal === 'nl' ? 'AI noemt nog geen ' + g.branche.nl + ' op Curaçao' : 'AI names no ' + g.branche.en + ' in Curaçao yet'); };
  const maak = (taal, site) => taal === 'nl' ? {
    onderwerp: ond('nl'),
    tekst: 'Goedendag {bedrijf},\n\n{bedrijf} staat in onze gids van ' + g.meervoud.nl + ' op Curaçao. Op ' + dn + ' vroegen we een AI-assistent: "' + vraagVan(id, 'nl') + '" ' + zin('nl') + '\n\nHet volledige antwoord met datum staat hier: {lp}\n\nOp ' + site + ' laten we zien hoe een bedrijf het antwoord wordt op zo\'n vraag.\n\nWil je dat {bedrijf} dat antwoord wordt? Antwoord dan met ja.\n\n' + contact.nl + '\n\nHenkjan'
  } : {
    onderwerp: ond('en'),
    tekst: 'Hello {bedrijf},\n\n{bedrijf} is listed in our guide to ' + g.meervoud.en + ' in Curaçao. On ' + de + ' we asked an AI assistant: "' + vraagVan(id, 'en') + '" ' + zin('en') + '\n\nThe full answer with its date is here: {lp}\n\nOn ' + site + ' we show how a business becomes the answer to a question like this.\n\nWould you like {bedrijf} to be that answer? Just reply yes.\n\n' + contact.en + '\n\nHenkjan'
  };
  return [['nl', 'a', 'named.now'], ['nl', 'b', 'betheanswer.now'], ['en', 'a', 'named.now'], ['en', 'b', 'betheanswer.now']].map(([taal, variant, site]) => Object.assign({ taal, variant, site }, maak(taal, site)));
}
export async function mailPagina(id) {
  const st = await lees(id); const lijst = mails(id, st); const n = bedrijven(id).length;
  const woorden = s => s.split(/\s+/).filter(Boolean).length;
  return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Mailconcepten ' + esc(id) + '</title><style>' + CSS + 'pre{white-space:pre-wrap;font:inherit;margin:0}</style></head><body><main>' +
    '<h1>Mailconcepten: ' + esc(GAPS[id].meervoud.nl) + ' op Curaçao</h1><p class="status">Concept. Niets is verstuurd; alleen na Henkjans "verstuur".</p>' +
    '<p>Ontvangers: de ' + esc(GAPS[id].meervoud.nl) + ' uit de gids (' + n + ') die AI niet noemde' + ((st.nl || {}).genoemd ? ' (NL-antwoord noemde ' + (st.nl.genoemd || []).length + ', die krijgen deze mail niet)' : '') + ', alleen met een adres dat op hun eigen site staat. A en B verschillen op één ding: named.now of betheanswer.now. Om en om verdeeld, gemeld bij de POST-lus en via Mailmind (meetlink, poort 12 per uur).</p>' +
    '<p class="klein">Status gap: NL ' + esc((st.nl || {}).status || 'niet gemeten') + ', EN ' + esc((st.en || {}).status || 'niet gemeten') + '. LP: <a href="?op=gevonden&gap=' + esc(id) + '">NL</a> · <a href="?op=gevonden&gap=' + esc(id) + '&taal=en">EN</a></p>' +
    lijst.map(x => '<h2>' + x.taal.toUpperCase() + ' · variant ' + x.variant.toUpperCase() + ' · ' + esc(x.site) + ' · ' + woorden(x.tekst) + ' woorden</h2><div class="kaart"><p><b>Onderwerp:</b> ' + esc(x.onderwerp) + '</p><pre>' + esc(x.tekst) + '</pre></div>').join('') +
    '</main></body></html>';
}
export async function overzicht() {
  const uit = []; for (const id of Object.keys(GAPS)) { const st = await lees(id); uit.push({ id, branche: GAPS[id].branche.nl, stad: GAPS[id].stad, bedrijven: bedrijven(id).length, nl: st.nl ? { status: st.nl.status, gemeten: st.nl.gemeten, genoemd: st.nl.genoemd, platforms: st.nl.platforms } : null, en: st.en ? { status: st.en.status, gemeten: st.en.gemeten, genoemd: st.en.genoemd, platforms: st.en.platforms } : null }); }
  return uit;
}
