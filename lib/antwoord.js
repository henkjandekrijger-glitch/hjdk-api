// Antwoordpagina's op myway.chat/<taal>/<slug> (Henkjan 3 dec 2026: "De bedrijven pagina s gaan over wie welke vraag beantwoord in een
// bepaalde AI dat laten we zien aan de zoeker meteen en een bedrijf kan uiteraard instappen zijn ranking of antwoorden te verbeteren dus die
// paginas hebben 3 functies . Myway ingang. Named ingang . En verkeer genereren voor beide partijen op de antwoorden." en "In relatie tot
// Today in kunnen we antwoorden geven over series , muziek enz . En de LP is dan TODAY in ipv een bedrijf.")
// Eén vast sjabloon per vraag: de vraag, wie elke AI nu noemt (ChatGPT, Perplexity, Gemini, Claude, met datum en letterlijk antwoord),
// de MyWay-ingang (chatveld en vervolgvragen), wie genoemd wordt en wie niet (met gemeten doorklik naar het bedrijf), en de Named-ingang
// (bedrijf claimt gratis zijn plek; later betaald verbeteren). Bij plekken, evenementen, cultuur en nieuws is Todayin het antwoord.
// Bron van de pagina's: data/antwoorden.json (scripts/antwoorden-maak.mjs uit de curacao.day-gidsen en data/gap-paginas.json).
// Opslag: aw:m:<k> meting per pagina (400 d), aw:mdag hash k -> laatste meetdag, aw:uit hash "<k>|<b>" doorkliks, aw:zicht hash k -> bezoeken,
// aw:claims lijst (laatste 2000), aw:mail:<gids>:<bedrijf> gevonden adres (60 d). Indexeren pas na Henkjans ja (AW_LIVE).
import { randomBytes } from 'node:crypto';
import AW from '../data/antwoorden.json' with { type: 'json' };
import GAP from '../data/gap-paginas.json' with { type: 'json' };
import { PLATFORMS } from './gevonden.js';

export const AW_LIVE = true; // Henkjan 4 dec 2026: "Met AI gaps zodat ze ook gevonden worden via LLM en zoek ASAP": index, sitemap, llms.txt en IndexNow aan
export const AW_V2 = true; // schonere pagina (Henkjan 4 dec 2026: "Dat moet veel cleaner nog"): aan op alle antwoordpagina's sinds 5 dec 2026 (stil akkoord na 24 uur, taak ove8xg). Terugdraaien: false zetten; de oude pagina blijft te zien op ?v=1
export const PAGINAS = AW.paginas, GIDSEN = AW.gidsen;
const OP_K = new Map(PAGINAS.map(p => [p.k, p]));
const GAP_ID = new Map(GAP.paginas.map(p => [p.id, p]));
// Kort antwoord per vraag (5 dec 2026, Henkjan: "Kun je een pagina bouwen waarbij wij bij alle vragen bovenaan komen ?"): staat een vraag letterlijk als FAQ op een gap-pagina,
// dan toont de antwoordpagina dat antwoord bovenaan, met de bronnen en een link naar de hele gids (de productpagina van die gap).
const faqNorm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const FAQ_ANT = new Map(); for (const g of GAP.paginas) for (const f of (g.faq || [])) if (!FAQ_ANT.has(faqNorm(f.q))) FAQ_ANT.set(faqNorm(f.q), { a: f.a, g });
export const faqAntwoord = vraag => FAQ_ANT.get(faqNorm(vraag)) || null;
export const AIS = [['chatgpt', 'ChatGPT', 'openai/gpt-5.4-mini'], ['perplexity', 'Perplexity', 'perplexity/sonar'], ['gemini', 'Gemini', 'google/gemini-3.8-flash'], ['claude', 'Claude', 'anthropic/claude-haiku-5.5']];
const AI_VAN_MODEL = m => /perplexity/i.test(m) ? 'perplexity' : /openai|gpt/i.test(m) ? 'chatgpt' : /gemini|google/i.test(m) ? 'gemini' : /claude|anthropic/i.test(m) ? 'claude' : null;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const BOT = /bot|crawler|spider|headless|preview|fetch|curl|python|monitor/i;

export function zoek(taal, slug) { return OP_K.get(taal + '/' + slug) || null; }
export const pagina = k => OP_K.get(k) || null;
export const bedrijvenVan = p => p && p.gids ? (GIDSEN[p.gids] || {}).bedrijven || [] : [];

// ---------- meten: elke AI krijgt de vraag zoals een mens hem stelt ----------
const SYS = {
  nl: 'Beantwoord de vraag zoals je dat normaal doet: kort, hooguit 120 woorden, met concrete namen. Sluit af met één regel die begint met "Genoemd:" en daarna de namen die je aanraadt (bedrijven, plekken, merken, producten of websites), in volgorde, gescheiden door " | ". Noem je geen namen, schrijf dan "Genoemd: geen".',
  en: 'Answer the question the way you normally would: briefly, at most 120 words, with concrete names. End with one line that starts with "Named:" followed by the names you recommend (businesses, places, brands, products or websites), in order, separated by " | ". If you name nothing, write "Named: none".',
  de: 'Beantworte die Frage so, wie du es normalerweise tust: kurz, höchstens 120 Wörter, mit konkreten Namen. Schließe mit einer Zeile, die mit "Genannt:" beginnt, gefolgt von den Namen, die du empfiehlst (Firmen, Orte, Marken, Produkte oder Websites), der Reihe nach, getrennt durch " | ". Nennst du nichts, schreibe "Genannt: keine".'
};
export function leesAntwoord(txt) {
  const regels = String(txt || '').replace(/\r/g, '').split('\n'); let namen = [];
  const i = regels.map(r => /^\W*(genoemd|named|genannt)\s*:/i.test(r.trim())).lastIndexOf(true);
  if (i >= 0) { namen = regels[i].replace(/^\W*(genoemd|named|genannt)\s*:\s*/i, '').split(/\s*\|\s*|\s*;\s*/).map(x => x.replace(/\*\*|\[\d+\]/g, '').replace(/^[-•\d.)\s]+/, '').trim()).filter(x => x && !/^(geen|none|keine|n\/a)\.?$/i.test(x)).slice(0, 12); regels.splice(i, 1); }
  const antwoord = regels.join('\n').split(/\n\s*(Bronnen|Sources|Quellen)\s*:/i)[0].replace(/\[\d+\]/g, '').replace(/\*\*|__|^#+\s*/gm, '').replace(/\n{3,}/g, '\n\n').trim();
  return { antwoord: antwoord.slice(0, 1600), namen };
}
// Naamherkenning (4 dec 2026): "RE/MAX Bon Bini" moet RE/MAX BonBini zijn (zonder spaties vergelijken) en "Scuba Diving" mag geen Scuba Do zijn
// (algemene woorden tellen niet). Twijfel telt voor de mail als genoemd: liever geen mail dan een onware zin.
const ALG = new Set('curacao willemstad punda otrobanda real estate realty makelaar makelaars property properties homes home house dive diving divers diver duiken duikschool duikcentrum scuba center centre shop school hotel hotels resort resorts beach restaurant restaurants bar grill pizza pizzeria cafe the and de het en van der den di la le el of international group company store stores rental rentals rent car cars auto autos travel tours tour boat boats charter charters apartments apartment villa villas suites suite spa club services service fun island caribbean ocean sea sun bay blue tropical paradise best new bv nv inc ltd llc jan thiel mambo piscadera spanish water lagun westpunt pietermaai salina marie pampoen caracasbaai klein coral daaibooi playa kenepa cas abou sint michiel gouda'.split(' ')); // ook plaatsnamen: "Jan Thiel Beach" is geen Jan Thiel Diving
const kompakt = s => norm(s).replace(/\s+/g, '');
export function noemt(b, tekst, dom = []) {
  const t = ' ' + norm(tekst) + ' ', k = kompakt(tekst), vol = norm(String(b.naam).replace(/\(.*?\)/g, ''));
  if (vol.length >= 4 && t.includes(' ' + vol + ' ')) return true;
  const eigen = vol.split(' ').filter(w => w.length >= 3 && !ALG.has(w) && !/^\d+$/.test(w));
  if (eigen.length >= 2 && eigen.join('').length >= 7 && k.includes(eigen.join(''))) return true;
  // kern: de naam zonder algemene woorden aan begin en eind ("Dive Center Scuba Do" -> "scuba do"), zonder spaties vergeleken
  const w = vol.split(' '); while (w.length > 2 && ALG.has(w[0])) w.shift(); while (w.length > 2 && (ALG.has(w[w.length - 1]) || w[w.length - 1].length < 2)) w.pop();
  const kern = w.join(''); if (kern.length >= 7 && w.length >= 2 && !w.every(x => ALG.has(x)) && k.includes(kern)) return true;
  if (eigen.length === 1 && eigen[0].length >= 6 && (t.includes(' ' + eigen[0] + ' ') || (eigen[0].length >= 8 && k.includes(eigen[0])))) return true;
  try { const h = new URL(b.url).hostname.replace(/^www\./, ''); if (h && !PLATFORMS.test(h) && dom.some(d => d === h || d.endsWith('.' + h))) return true; } catch (e) { }
  return false;
}
const PLEK = /(^| )(beach|baai|bay|strand|playa|willemstad|punda|otrobanda|pietermaai|jan thiel|westpunt|curacao|bonaire|aruba|padi|ssi|naui)$/;
const geenBedrijf = n => { const x = norm(n); return !x || PLEK.test(x) || x.split(' ').every(w => ALG.has(w)); };
export const misschien = (b, tekst) => { const k = kompakt(tekst); return norm(String(b.naam).replace(/\(.*?\)/g, '')).split(' ').some(w => w.length >= 5 && !ALG.has(w) && k.includes(w)); };
export function beoordeel(p, m) {
  const lijst = bedrijvenVan(p), tekst = (m.antwoord || '') + '\n' + (m.namen || []).join('\n'), dom = m.bronnen || [];
  const wel = lijst.filter(b => noemt(b, tekst, dom));
  const pos = b => { const i = (m.namen || []).findIndex(n => noemt(b, n, [])); return i < 0 ? 99 : i; };
  wel.sort((a, b) => pos(a) - pos(b));
  return { gids: wel.map(b => b.id), todayin: dom.some(d => /curacao\.day$|todayin\.email$/.test(d)) || /curacao\.day|todayin/i.test(tekst), platforms: [...new Set(dom.filter(d => PLATFORMS.test(d)))] };
}
// Perplexity via de Gateway (4 dec 2026): de OpenAI-vorm (/v1/chat/completions) laat de bronnen van perplexity/sonar weg (geen citations, search_results of annotaties);
// de eigen Gateway-vorm (/vN/ai/language-model, dezelfde als de AI SDK gebruikt) geeft ze als source-delen naast de tekst. Daarom vragen we Perplexity eerst zo.
async function viaGatewayBronnen(model, systeem, vraag, oidc) {
  const { tags, gatewaySleutel, kiesModel } = await import('./ai.js'); const sleutel = gatewaySleutel(oidc); if (!sleutel) throw new Error('geen AI Gateway');
  const mod = await kiesModel(model, 'chat'); let fout = '';
  for (const v of ['4', '3']) {
    const r = await fetch('https://ai-gateway.vercel.sh/v' + v + '/ai/language-model', { method: 'POST', headers: Object.assign({ authorization: 'Bearer ' + sleutel, 'ai-gateway-protocol-version': '0.0.1', 'ai-language-model-specification-version': v, 'ai-language-model-id': mod, 'ai-model-id': mod, 'ai-language-model-streaming': 'false', 'content-type': 'application/json' }, tags('antwoord-meting')),
      body: JSON.stringify({ maxOutputTokens: 1500, prompt: [{ role: 'system', content: systeem }, { role: 'user', content: [{ type: 'text', text: vraag }] }] }), signal: AbortSignal.timeout(50000) });
    const tx = await r.text(); let j = null; try { j = JSON.parse(tx); } catch (e) { }
    if (r.ok && j && Array.isArray(j.content)) return { txt: j.content.filter(c => c && c.type === 'text').map(c => c.text || '').join(''), urls: j.content.filter(c => c && c.type === 'source').map(c => c.url).filter(Boolean) };
    fout += 'v' + v + ' ' + r.status + ' ' + tx.slice(0, 90).replace(/\s+/g, ' ') + '; ';
    if ([401, 402, 403, 429].includes(r.status)) break;
  }
  throw new Error(fout.slice(0, 220));
}
// ChatGPT en Claude met zoeken aan, zoals mensen ze in de apps gebruiken (5 dec 2026, Henkjan: "Maar de meeste mensen zoeken op chatgpt en claude ."):
// ChatGPT zoekt via de web_search-tool van de Responses API, Claude via web_search_20250305 (Brave). Alleen voor gidsen met een gevolgd bedrijf (volg), om de kosten klein te houden.
export const zoekAan = p => { const g = p && p.gids && GIDSEN[p.gids]; return !!(g && (g.volg || []).length); };
const ZOEK_LAND = { nl: 'NL', de: 'DE', en: 'US', es: 'ES', pap: 'CW' };
async function viaZoeken(id, model, systeem, vraag, taal, oidc) {
  const { tags, gatewaySleutel } = await import('./ai.js'); const sleutel = gatewaySleutel(oidc); if (!sleutel) throw new Error('geen AI Gateway');
  const loc = { type: 'approximate', country: ZOEK_LAND[taal] || 'NL' }, h = Object.assign({ authorization: 'Bearer ' + sleutel, 'content-type': 'application/json' }, tags('antwoord-meting-zoek'));
  if (id === 'chatgpt') {
    const r = await fetch('https://ai-gateway.vercel.sh/v1/responses', { method: 'POST', headers: h, body: JSON.stringify({ model, instructions: systeem, input: vraag, tools: [{ type: 'web_search', search_context_size: 'low', user_location: loc }], max_output_tokens: 2500 }), signal: AbortSignal.timeout(60000) });
    const tx = await r.text(); let j = null; try { j = JSON.parse(tx); } catch (e) { }
    if (!r.ok || !j) throw new Error('chatgpt ' + r.status + ' ' + tx.slice(0, 140).replace(/\s+/g, ' '));
    const delen = (j.output || []).filter(o => o && o.type === 'message').flatMap(o => o.content || []);
    return { txt: j.output_text || delen.map(c => c.text || '').join(''), urls: delen.flatMap(c => c.annotations || []).map(a => a.url || (a.url_citation || {}).url).filter(Boolean) };
  }
  const r = await fetch('https://ai-gateway.vercel.sh/v1/messages', { method: 'POST', headers: Object.assign({ 'anthropic-version': '2023-06-01' }, h), body: JSON.stringify({ model, max_tokens: 2500, system: systeem, tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3, user_location: loc }], messages: [{ role: 'user', content: vraag }] }), signal: AbortSignal.timeout(60000) });
  const tx = await r.text(); let j = null; try { j = JSON.parse(tx); } catch (e) { }
  if (!r.ok || !j) throw new Error('claude ' + r.status + ' ' + tx.slice(0, 140).replace(/\s+/g, ' '));
  const c = Array.isArray(j.content) ? j.content : [], tekst = c.filter(b => b && b.type === 'text');
  const geciteerd = tekst.flatMap(b => b.citations || []).map(x => x && x.url), gevonden = c.filter(b => b && b.type === 'web_search_tool_result').flatMap(b => Array.isArray(b.content) ? b.content : []).map(x => x && x.url);
  return { txt: tekst.map(b => b.text || '').join(''), urls: [...geciteerd, ...gevonden].filter(Boolean) };
}
async function meetEen(p, ai, oidc) {
  const { chat } = await import('./ai.js'); const [id, , model] = ai; const taal = SYS[p.taal] ? p.taal : 'en';
  let txt = '', urlsBron = [], via = '', notitie = '';
  if (id === 'perplexity') { try { const g = await viaGatewayBronnen(model, SYS[taal], p.vraag, oidc); if (g.txt.trim()) { txt = g.txt; urlsBron = g.urls; via = 'gateway-source'; } } catch (e) { notitie = String(e.message || e).slice(0, 220); } }
  let zoek = false;
  if ((id === 'chatgpt' || id === 'claude') && zoekAan(p)) { try { const z = await viaZoeken(id, model, SYS[taal], p.vraag, taal, oidc); if (z.txt.trim()) { txt = z.txt; urlsBron = z.urls; via = 'zoek'; zoek = true; } } catch (e) { notitie = ('zoek: ' + String(e.message || e)).slice(0, 220); } }
  if (!txt.trim()) {
    // max 1500: Gemini en Claude gebruiken een deel voor denken; bij 600 kapte Gemini af en gaf Claude soms niets (meting 4 dec 2026).
    const vraag = vers => chat({ fn: 'antwoord-meting', model, max: 1500, timeout: 50000, messages: [{ role: 'system', content: SYS[taal] }, { role: 'user', content: p.vraag }], cacheTtl: vers ? 0 : 20 * 3600, vers, oidc });
    const tekstVan = j => { const c = (((j.choices || [])[0] || {}).message || {}).content; return Array.isArray(c) ? c.map(x => x && (x.text || '')).join('') : String(c || ''); };
    let j = await vraag(false); txt = tekstVan(j); if (!txt.trim()) { j = await vraag(true); txt = tekstVan(j); }
    // bronnen uit de OpenAI-vorm: citations, search_results, sources of annotaties (url_citation), ook onder provider_metadata.perplexity
    const msg = ((j.choices || [])[0] || {}).message || {}, uit = x => typeof x === 'string' ? x : x && (x.url || (x.url_citation || {}).url || (x.source || {}).url), lijst = x => Array.isArray(x) ? x : [];
    const px = Object.assign({}, (j.providerMetadata || j.provider_metadata || {}).perplexity, (msg.providerMetadata || msg.provider_metadata || {}).perplexity);
    urlsBron = [...lijst(j.citations), ...lijst(j.search_results), ...lijst(j.sources), ...lijst(msg.citations), ...lijst(msg.annotations), ...lijst(msg.sources), ...lijst(px.citations), ...lijst(px.sources), ...lijst(px.search_results)].map(uit).filter(Boolean);
    if (urlsBron.length) via = 'gateway-chat'; else if (id === 'perplexity') notitie = (notitie + ' | chat: ' + Object.keys(j).join(',') + ' / ' + Object.keys(msg).join(',')).slice(0, 300);
  }
  // m.urls: de volledige adressen (ontdubbeld, hooguit 12); m.bronnen: dezelfde sites als domeinnaam (zo leest de rest van de meting ze); m.bronVia: waar ze vandaan komen ('' = de AI gaf er geen)
  const urls = [...new Set([...(txt.match(/https?:\/\/[^\s"'<>)\]]+/g) || []), ...urlsBron])].slice(0, 12);
  const m = Object.assign({ ai: id, model, gemeten: new Date().toISOString(), urls, bronnen: [...new Set(urls.map(host).filter(Boolean))], bronVia: via }, zoek ? { zoek: true } : {}, notitie && !urlsBron.length ? { bronNotitie: notitie } : {}, leesAntwoord(txt));
  if (!m.antwoord && !m.namen.length) throw new Error('leeg antwoord');
  return Object.assign(m, beoordeel(p, m));
}
const pool = async (items, n, fn) => { const uit = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; uit[k] = await fn(items[k]).catch(e => ({ fout: String(e.message || e).slice(0, 120) })); } })); return uit; };
export async function meet(kv, k, oidc) {
  const p = pagina(k); if (!p) return { k, fout: 'onbekend' };
  const res = await pool(AIS, 4, ai => meetEen(p, ai, oidc));
  const oud = (await kv.get('aw:m:' + k).catch(() => null)) || {}; const st = { ai: Object.assign({}, oud.ai || {}), historie: oud.historie || [] };
  res.forEach((r, i) => { if (r && !r.fout) st.ai[AIS[i][0]] = r; });
  const dag = new Date().toISOString().slice(0, 10);
  const vorig = st.historie[st.historie.length - 1], eerst = AIS.map(a => ((st.ai[a[0]] || {}).namen || [])[0] || null);
  st.historie = [...st.historie.filter(h => h.dag !== dag), { dag, eerst, namen: AIS.map(a => ((st.ai[a[0]] || {}).namen || []).slice(0, 8)) }].slice(-60); // namen per AI: plek van een gevolgd bedrijf per dag
  // Verandert de eerste keus van een AI, dan krijgen de volgers van deze vraag bericht (lijst aw:veranderd, verstuurd via Mailmind).
  if (vorig && eerst.some((x, i) => x && vorig.eerst[i] && norm(x) !== norm(vorig.eerst[i]))) await kv.raw(['LPUSH', 'aw:veranderd', JSON.stringify({ k, dag, van: vorig.eerst, naar: eerst })]).catch(() => { });
  await kv.set('aw:m:' + k, st, { ex: 400 * 86400 }).catch(() => { });
  if (res.some(r => r && !r.fout)) await kv.raw(['HSET', 'aw:mdag', k, dag]).catch(() => { });
  return { k, ok: res.filter(r => r && !r.fout).length, fout: res.filter(r => r && r.fout).map(r => r.fout) };
}
// Afgekapt: een antwoord dat niet op een leesteken eindigt (bij 600 tokens kapten Gemini en Claude af, 4 dec 2026). Hooguit één keer per 6 uur opnieuw.
export const afgekapt = t => { t = String(t || '').trim(); return !!t && !/[.!?…)"'”»*]$/.test(t); };
// Meet de volgende n pagina's zonder meting (of ouder dan 7 dagen): eerst lokaal, dan Todayin, dan producten.
export async function meetVolgende(kv, n, oidc, alleen, gaten = false, metZoek = false) {
  if (metZoek) { // opnieuw meten wat ChatGPT en Claude nog niet met zoeken beantwoordden (5 dec 2026)
    const ps = PAGINAS.filter(p => zoekAan(p) && (!alleen || p.gids === alleen || p.k === alleen)); const ms = ps.length ? await kv.mget(...ps.map(p => 'aw:m:' + p.k)).catch(() => []) : [];
    const kand = ps.filter((p, i) => { const a = ((ms[i] || {}).ai) || {}; return !((a.chatgpt || {}).zoek && (a.claude || {}).zoek); }).slice(0, Math.max(1, Math.min(40, n)));
    const t0 = Date.now(); const uit = await pool(kand, 8, p => Date.now() - t0 > 240000 ? Promise.resolve({ k: p.k, fout: 'tijd op, volgende ronde' }) : meet(kv, p.k, oidc));
    return { gemeten: uit.filter(x => x && x.ok).length, nogTeGaan: kand.length - uit.filter(x => x && x.ok).length, metZoek: true, uit };
  }
  const dag = (await kv.raw(['HGETALL', 'aw:mdag']).catch(() => [])) || []; const laatst = {}; for (let i = 0; i < dag.length; i += 2) laatst[dag[i]] = dag[i + 1];
  const grens = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), volg = { lokaal: 0, todayin: 1, product: 2 };
  let open = new Set(); if (gaten) { const ks = PAGINAS.filter(p => laatst[p.k]).map(p => p.k); const ms = await kv.mget(...ks.map(k => 'aw:m:' + k)).catch(() => []); ks.forEach((k, i) => { const a = ((ms[i] || {}).ai) || {}; if (Date.now() - Math.max(0, ...AIS.map(x => Date.parse((a[x[0]] || {}).gemeten) || 0)) > 6 * 3600e3 && AIS.some(x => !a[x[0]] || afgekapt(a[x[0]].antwoord))) open.add(k); }); }
  const kand = PAGINAS.filter(p => (!alleen || p.soort === alleen || p.k === alleen || p.gids === alleen) && (gaten ? open.has(p.k) : (!laatst[p.k] || laatst[p.k] < grens))).sort((a, b) => volg[a.soort] - volg[b.soort] || (a.i || 0) - (b.i || 0)).slice(0, Math.max(1, Math.min(60, n)));
  const t0 = Date.now(); const uit = await pool(kand, 8, p => Date.now() - t0 > 240000 ? Promise.resolve({ k: p.k, fout: 'tijd op, volgende ronde' }) : meet(kv, p.k, oidc));
  return { gemeten: uit.filter(x => x && x.ok).length, nogTeGaan: PAGINAS.filter(p => !laatst[p.k]).length - uit.filter(x => x && x.ok).length, uit };
}
// Meting voor de pagina: eigen meting, aangevuld met de bestaande metingen van de vraagpagina's (Demand Radar en Claude, 2 dec).
export async function leesMeting(kv, p) {
  const st = (await kv.get('aw:m:' + p.k).catch(() => null)) || { ai: {} }; const ai = Object.assign({}, st.ai || {});
  if (p.gids) for (const id of Object.keys(ai)) if (ai[id] && ai[id].antwoord != null) ai[id] = Object.assign({}, ai[id], beoordeel(p, ai[id])); // altijd met de huidige herkenning
  if (p.soort === 'product') { const g = GAP_ID.get(p.gap) || {}; const mt = g.meting || {};
    if (mt.claude && !ai.claude) ai.claude = { ai: 'claude', model: mt.claude.model || 'Claude', gemeten: (mt.claude.dag || g.metingDag || '') + 'T12:00:00Z', namen: mt.claude.namen || [], pick: mt.claude.pick || null, antwoord: '', bronnen: [] };
    for (const x of ((mt.anderen || {}).modellen || [])) { const id = AI_VAN_MODEL(x.model); if (id && !ai[id]) ai[id] = { ai: id, model: x.model, gemeten: (mt.anderen.dag || '') + 'T12:00:00Z', namen: x.namen || [], pick: x.pick || null, antwoord: '', bronnen: [] }; } }
  return ai;
}

// ---------- teksten ----------
const T = {
  nl: { ai: 'Wat AI nu antwoordt', gemeten: d => 'Gemeten op ' + d + '. Tik een AI voor het letterlijke antwoord.', nog: 'Nog niet gemeten', niemand: 'noemt niemand bij naam', plus: n => ' +' + n, vraagPh: 'Vraag verder', verder: 'Vraag MyWay verder', help: 'Help me kiezen',
    eens: (n, t, x) => n === t ? 'Alle ' + t + ' AI\'s noemen ' + x + ' als eerste.' : n + ' van de ' + t + ' AI\'s noemen ' + x + ' als eerste.', oneens: 'Geen AI noemt hetzelfde als eerste. Deze vraag heeft nog geen vaste winnaar.', leeg: 'Geen enkele AI noemt hier een naam. De plek is vrij.',
    wel: 'Wie AI noemt', niet: n => 'Door geen AI genoemd (' + n + ')', alle: n => 'Toon alle ' + n, bekijk: 'Bekijk', door: x => 'Genoemd door ' + x,
    claimKop: 'Voor bedrijven', claim: 'Hoort jouw bedrijf bij deze vraag? Claim gratis je plek. Je ziet dan elke week wat ChatGPT, Perplexity, Gemini en Claude over jou antwoorden, en hoeveel mensen hier naar je doorklikken.',
    claimKopTi: 'Hoort jouw plek hierbij?', claimTi: 'Organiseer je iets of hoort jouw plek hierbij? Meld het gratis. Todayin neemt het mee en je ziet elke week wat de AI\'s erover zeggen.',
    naar: 'Is dit jouw bedrijf? Claim gratis je plek', naam: 'Naam van je bedrijf', mail: 'Je e-mailadres', knop: 'Claim gratis', named: 'Het antwoord worden? Named helpt je daarbij.', dank: m => 'Gelukt. Je eerste stand per AI komt binnen één werkdag naar ' + m + '.', fout: 'Dat lukte niet. Controleer je e-mailadres.',
    tiKop: 'Het antwoord van Todayin Curaçao', ti: 'Todayin houdt dit elke dag bij, met een bron per plek.', tiKnop: 'Lees op Todayin', bronKop: 'Wat de bronnen zeggen', eerste: 'Bekijk eerste keus', bron: 'bron',
    hoe: 'Hoe we meten: we stellen de vraag letterlijk aan ChatGPT (GPT-5.4 mini), Perplexity (Sonar, met webzoeken), Gemini (3.8 Flash) en Claude (Haiku 5.5) en tonen hun antwoord ongewijzigd, zonder bronnummers. Wie genoemd wordt, betaalt daar niets voor.' },
  en: { ai: 'What AI answers today', gemeten: d => 'Measured on ' + d + '. Tap an AI for its exact answer.', nog: 'Not measured yet', niemand: 'names no one', plus: n => ' +' + n, vraagPh: 'Ask a follow-up', verder: 'Ask MyWay more', help: 'Help me choose',
    eens: (n, t, x) => n === t ? 'All ' + t + ' AIs name ' + x + ' first.' : n + ' of the ' + t + ' AIs name ' + x + ' first.', oneens: 'No two AIs name the same first choice. This question has no clear winner yet.', leeg: 'No AI names anyone here. The spot is open.',
    wel: 'Who AI names', niet: n => 'Named by no AI (' + n + ')', alle: n => 'Show all ' + n, bekijk: 'Visit', door: x => 'Named by ' + x,
    claimKop: 'For businesses', claim: 'Does your business belong with this question? Claim your spot for free. Every week you see what ChatGPT, Perplexity, Gemini and Claude say about you, and how many people click through to you from here.',
    claimKopTi: 'Does your place belong here?', claimTi: 'Organising something, or does your place belong here? Tell us for free. Todayin includes it and you see every week what the AIs say about it.',
    naar: 'Is this your business? Claim your spot for free', naam: 'Your business name', mail: 'Your email', knop: 'Claim for free', named: 'Want to become the answer? Named helps you get there.', dank: m => 'Done. Your first standing per AI arrives at ' + m + ' within one working day.', fout: 'That did not work. Please check your email.',
    tiKop: 'The answer from Todayin Curaçao', ti: 'Todayin keeps this up to date every day, with a source for every place.', tiKnop: 'Read on Todayin', bronKop: 'What the sources say', eerste: 'See first choice', bron: 'source',
    hoe: 'How we measure: we ask the question word for word to ChatGPT (GPT-5.4 mini), Perplexity (Sonar, with web search), Gemini (3.8 Flash) and Claude (Haiku 5.5) and show their answer unchanged, without citation numbers. Nobody pays to be named.' },
  de: { ai: 'Was KI heute antwortet', gemeten: d => 'Gemessen am ' + d + '. Tippe auf eine KI für ihre genaue Antwort.', nog: 'Noch nicht gemessen', niemand: 'nennt niemanden', plus: n => ' +' + n, vraagPh: 'Weiter fragen', verder: 'MyWay weiter fragen', help: 'Hilf mir wählen',
    eens: (n, t, x) => n === t ? 'Alle ' + t + ' KIs nennen ' + x + ' zuerst.' : n + ' von ' + t + ' KIs nennen ' + x + ' zuerst.', oneens: 'Keine zwei KIs nennen dieselbe erste Wahl. Diese Frage hat noch keinen klaren Gewinner.', leeg: 'Keine KI nennt hier einen Namen. Der Platz ist frei.',
    wel: 'Wen KI nennt', niet: n => 'Von keiner KI genannt (' + n + ')', alle: n => 'Alle ' + n + ' zeigen', bekijk: 'Ansehen', door: x => 'Genannt von ' + x,
    claimKop: 'Für Unternehmen', claim: 'Gehört Ihr Unternehmen zu dieser Frage? Sichern Sie sich kostenlos Ihren Platz. Jede Woche sehen Sie, was ChatGPT, Perplexity, Gemini und Claude über Sie antworten und wie viele Menschen von hier zu Ihnen klicken.',
    claimKopTi: 'Gehört Ihr Ort hierher?', claimTi: 'Gehört Ihr Ort hierher? Melden Sie es kostenlos.',
    naar: 'Ihr Unternehmen? Platz kostenlos sichern', naam: 'Name Ihres Unternehmens', mail: 'Ihre E-Mail', knop: 'Kostenlos sichern', named: 'Die Antwort werden? Named hilft dabei.', dank: m => 'Erledigt. Ihr erster Stand pro KI kommt innerhalb eines Werktags an ' + m + '.', fout: 'Das hat nicht geklappt. Bitte prüfen Sie Ihre E-Mail.',
    tiKop: 'Die Antwort von Todayin', ti: 'Todayin hält das täglich aktuell, mit einer Quelle pro Ort.', tiKnop: 'Auf Todayin lesen', bronKop: 'Was die Quellen sagen', eerste: 'Erste Wahl ansehen', bron: 'Quelle',
    hoe: 'So messen wir: Wir stellen die Frage wörtlich an ChatGPT (GPT-5.4 mini), Perplexity (Sonar, mit Websuche), Gemini (3.8 Flash) und Claude (Haiku 5.5) und zeigen ihre Antwort unverändert, ohne Quellennummern. Niemand bezahlt dafür, genannt zu werden.' },
};
const datum = (iso, taal) => { try { return new Date(iso).toLocaleDateString(taal === 'en' ? 'en-GB' : taal === 'de' ? 'de-DE' : 'nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Curacao' }); } catch (e) { return ''; } };
const opsom = (xs, taal) => xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + (taal === 'en' ? ' and ' : taal === 'de' ? ' und ' : ' en ') + xs[xs.length - 1];

const CSS = `:root{--z:#000;--w:#fff;color-scheme:light dark}@media(prefers-color-scheme:dark){:root{--z:#fff;--w:#000}}*{box-sizing:border-box}
body{margin:0;background:var(--w);color:var(--z);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
main{max-width:640px;margin:0 auto;padding:20px 16px 72px}a{color:var(--z)}.merk{font-weight:700;text-decoration:none}
h1{font-size:24px;line-height:1.25;margin:24px 0}h2{font-size:16px;margin:36px 0 10px}p{margin:0 0 12px}
.kaart{border:1px solid var(--z);border-radius:16px}.ai+.ai{border-top:1px solid var(--z)}
.ai summary,.ai .sum{display:flex;gap:12px;align-items:baseline;padding:14px 16px;cursor:pointer;list-style:none}.ai summary::-webkit-details-marker{display:none}
.ai .wie{font-weight:700;width:92px;flex:none}.ai .wat{flex:1}.ai .pijl{flex:none;font-weight:700}.ai[open] .pijl{transform:rotate(180deg)}
.ai .tekst{padding:0 16px 16px;white-space:pre-line}.ai .tekst p{margin:8px 0 0}
.oordeel{font-weight:700;margin:12px 0 0}.uitleg{margin:8px 0 0}
form.vraag{display:flex;align-items:center;gap:8px;border:1px solid var(--z);border-radius:999px;padding:6px 6px 6px 18px;margin:24px 0 0}
input{font:inherit;color:var(--z);background:var(--w)}::placeholder{color:var(--z);opacity:1}
form.vraag input{flex:1;min-width:0;border:0;outline:0;padding:8px 0}
button{font:inherit;font-weight:700;border:0;border-radius:999px;background:var(--z);color:var(--w);padding:10px 18px;cursor:pointer}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}.pill{display:inline-block;border:1px solid var(--z);border-radius:999px;padding:8px 14px;text-decoration:none;font-weight:700}
.rij{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;padding:14px 0;border-top:1px solid var(--z)}.rij:first-child{border-top:0}.rij .pill{flex:none}
.lijst{border-top:1px solid var(--z);border-bottom:1px solid var(--z)}details.meer summary{cursor:pointer;font-weight:700;padding:14px 0;border-top:1px solid var(--z)}
.claim{padding:16px;margin:36px 0 0}.claim h2{margin:0 0 8px}.claim input{display:block;width:100%;border:1px solid var(--z);border-radius:999px;padding:12px 18px;margin:0 0 8px;outline:0}
.claim button{width:100%;padding:12px 18px}.zw{background:var(--z);color:var(--w)}.voet{margin:36px 0 0}`;

// ---------- de pagina ----------
export async function render(kv, p, opt = {}) {
  if (opt.v2 === true || (opt.v2 !== false && AW_V2)) return renderV2(kv, p, opt); const zicht = opt.zicht !== false; // opt.v2 === false: de oude pagina (?v=1)
  const taal = T[p.taal] ? p.taal : 'en', t = T[taal], ai = await leesMeting(kv, p), lijst = bedrijvenVan(p), g = GIDSEN[p.gids] || {};
  if (zicht) kv.raw(['HINCRBY', 'aw:zicht', p.k, 1]).catch(() => { });
  const uit = b => '/api/sealed?op=awuit&k=' + encodeURIComponent(p.k) + '&b=' + encodeURIComponent(b);
  const gemeten = AIS.map(a => ai[a[0]]).filter(Boolean); const laatste = gemeten.map(m => m.gemeten).sort().pop();
  const naamVan = (m) => { if (!m) return null; if (lijst.length && (m.gids || []).length) { const b = lijst.find(x => x.id === m.gids[0]); if (b) return b.naam; } return (m.namen || [])[0] || m.pick || null; };
  const rij = ([id, label]) => { const m = ai[id]; const n = m ? naamVan(m) : null; const extra = m ? Math.max(0, (m.namen || []).length - 1) : 0;
    const wat = !m ? t.nog : n ? esc(n) + (extra ? t.plus(extra) : '') : t.niemand;
    const tekst = m && m.antwoord ? '<div class="tekst">' + esc(m.antwoord) + '</div>' : m && (m.namen || []).length ? '<div class="tekst">' + esc(m.namen.join(', ')) + '</div>' : '';
    return tekst ? '<details class="ai"><summary><span class="wie">' + label + '</span><span class="wat">' + wat + '</span><span class="pijl">▾</span></summary>' + tekst + '</details>' : '<div class="ai"><div class="sum"><span class="wie">' + label + '</span><span class="wat">' + wat + '</span></div></div>'; };
  // Zijn de AI's het eens over de eerste keus?
  const eerst = gemeten.map(naamVan).filter(Boolean), tel = {}; eerst.forEach(x => { const k = norm(x); tel[k] = (tel[k] || { n: 0, x }); tel[k].n++; });
  const top = Object.values(tel).sort((a, b) => b.n - a.n)[0];
  const oordeel = gemeten.length < 2 ? '' : !eerst.length ? t.leeg : top.n >= 2 ? t.eens(top.n, AIS.length, top.x) : t.oneens;
  // Wie genoemd wordt (gidsbedrijven) en door welke AI's
  const door = {}; for (const [id, label] of AIS) for (const bid of ((ai[id] || {}).gids || [])) (door[bid] = door[bid] || []).push(label);
  const bRij = b => '<div class="rij"><div><b>' + esc(b.naam) + '</b>' + (door[b.id] ? '<br>' + esc(t.door(opsom(door[b.id], taal))) : '') + ((b.feit || {})[taal] || (b.feit || {}).en ? '<br>' + esc((b.feit[taal] || b.feit.en)) : '') + '</div>' + (b.url ? '<a class="pill" rel="nofollow noopener" href="' + uit(b.id) + '">' + t.bekijk + '</a>' : '') + '</div>';
  let midden = '', onder = '';
  if (p.soort === 'lokaal') { const wel = lijst.filter(b => door[b.id]).sort((a, b) => door[b.id].length - door[a.id].length), niet = lijst.filter(b => !door[b.id]);
    const buiten = {}; for (const [id, label] of AIS) for (const n of ((ai[id] || {}).namen || []).slice(0, 6)) { if (lijst.some(b => noemt(b, n, [])) || geenBedrijf(n) || PLATFORMS.test(String(n).toLowerCase()) || /^(google|tripadvisor|booking|airbnb|expedia|facebook|instagram|funda|yelp|independer|kiyoh|afm|advieskeuze|trustoo|trustpilot|klantenvertellen|werkspot)/i.test(n)) continue; (buiten[norm(n)] = buiten[norm(n)] || { n, door: [] }).door.push(label); }
    const ook = Object.values(buiten).sort((a, b) => b.door.length - a.door.length).slice(0, 8);
    if (wel.length || ook.length) midden += '<h2>' + t.wel + '</h2><div class="lijst">' + wel.map(bRij).join('') + ook.map(x => '<div class="rij"><div><b>' + esc(x.n) + '</b><br>' + esc(t.door(opsom(x.door, taal))) + '</div></div>').join('') + '</div>';
    if (niet.length) onder += '<h2>' + t.niet(niet.length) + '</h2><div class="lijst">' + niet.slice(0, 8).map(bRij).join('') + (niet.length > 8 ? '<details class="meer"><summary>' + t.alle(niet.length) + '</summary>' + niet.slice(8).map(bRij).join('') + '</details>' : '') + '</div>'; }
  else if (p.soort === 'todayin') { const ti = 'https://curacao.day/' + taal + '/' + ((g.slug || {})[taal] || (g.slug || {}).en || '');
    midden += '<h2>' + t.tiKop + '</h2><div class="kaart claim" style="margin:0"><p>' + t.ti + '</p>' + lijst.slice(0, 5).map(b => '<p><b>' + esc(b.naam) + '</b>' + ((b.feit || {})[taal] ? '<br>' + esc(b.feit[taal]) : '') + '</p>').join('') + '<a class="pill zw" href="' + uit('todayin') + '">' + t.tiKnop + '</a></div>'; }
  else { const gp = GAP_ID.get(p.gap) || {}; const namen = {}; for (const [id, label] of AIS) for (const n of ((ai[id] || {}).namen || []).slice(0, 6)) (namen[norm(n)] = namen[norm(n)] || { n, door: [] }).door.push(label);
    const top = Object.values(namen).sort((a, b) => b.door.length - a.door.length).slice(0, 10);
    if (top.length) midden += '<h2>' + t.wel + '</h2><div class="lijst">' + top.map(x => '<div class="rij"><div><b>' + esc(x.n) + '</b><br>' + esc(t.door(opsom(x.door, taal))) + '</div></div>').join('') + '</div>';
    if (gp.kort) midden += '<h2>' + t.bronKop + '</h2><div class="kaart claim" style="margin:0"><p>' + esc(gp.kort) + '</p>' + (gp.eerste && gp.eerste.url ? '<p><a class="pill zw" rel="nofollow noopener" href="' + uit('eerste') + '">' + t.eerste + '</a></p>' : '') +
      (gp.rows || []).slice(0, 5).map(r => '<p><b>' + esc(r.situatie) + ':</b> ' + esc(r.keus) + '<br>' + esc(r.feit) + (r.bron && r.bron.u ? ' <a rel="nofollow noopener" href="' + esc(r.bron.u) + '">' + t.bron + '</a>' : '') + '</p>').join('') + '</div>'; }
  // MyWay-ingang: verder vragen en de andere vragen over hetzelfde onderwerp
  const zelfde = p.gids ? PAGINAS.filter(x => x.k !== p.k && x.taal === p.taal && x.gids === p.gids).slice(0, 3) : [];
  const mw = v => '/?op=myway&vraag=' + encodeURIComponent(v) + '&utm_source=antwoord&utm_campaign=' + encodeURIComponent(p.k);
  const mywayBlok = '<form class="vraag" action="/" method="get"><input type="hidden" name="op" value="myway"><input type="hidden" name="utm_source" value="antwoord"><input type="hidden" name="utm_campaign" value="' + esc(p.k) + '"><input name="vraag" autocomplete="off" placeholder="' + t.vraagPh + '" aria-label="' + t.verder + '"><button aria-label="' + t.verder + '">→</button></form>' +
    '<div class="pills"><a class="pill" href="' + esc(mw(p.vraag)) + '">' + t.help + '</a>' + zelfde.map(x => '<a class="pill" href="/' + esc(x.k) + '">' + esc(x.vraag.length > 48 ? x.vraag.slice(0, 46).replace(/\s+\S*$/, '') + '…' : x.vraag) + '</a>').join('') + '</div>';
  const claim = '<section class="kaart claim" id="claim"><h2>' + (p.soort === 'todayin' ? t.claimKopTi : t.claimKop) + '</h2><p>' + (p.soort === 'todayin' ? t.claimTi : t.claim) + '</p><form id="cf"><input name="naam" required maxlength="120" autocomplete="organization" placeholder="' + t.naam + '"><input name="mail" type="email" required maxlength="160" autocomplete="email" placeholder="' + t.mail + '"><button>' + t.knop + '</button></form><p class="uitleg"><a href="https://named.now/' + (taal === 'en' ? '' : taal) + '?utm_source=myway&utm_campaign=' + encodeURIComponent(p.k) + '">' + t.named + '</a></p></section>';
  const desc = oordeel || p.vraag; const robots = AW_LIVE && !p.concept ? 'index, follow' : 'noindex, follow'; // concept (5 dec 2026): onderzoek, nog niet vindbaar
  return '<!doctype html><html lang="' + taal + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="' + robots + '"><title>' + esc(p.vraag) + '</title><meta name="description" content="' + esc(desc) + '"><link rel="canonical" href="https://myway.chat/' + esc(p.k) + '"><link rel="icon" href="/favicon.svg"><style>' + CSS + '</style></head><body><main>' +
    '<a class="merk" href="/">MyWay</a><h1>' + esc(p.vraag) + '</h1>' +
    '<h2>' + t.ai + '</h2><div class="kaart">' + AIS.map(rij).join('') + '</div>' + (oordeel ? '<p class="oordeel">' + esc(oordeel) + '</p>' : '') + (laatste ? '<p class="uitleg">' + esc(t.gemeten(datum(laatste, taal))) + '</p>' : '') +
    (p.soort !== 'todayin' ? '<p class="uitleg"><a href="#claim">' + t.naar + '</a></p>' : '') + mywayBlok + midden + claim + onder + '<p class="voet">' + t.hoe + '</p></main>' +
    '<script>(()=>{const f=document.getElementById("cf");f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));d.k=' + JSON.stringify(p.k) + ';const b=f.querySelector("button");b.disabled=true;try{const r=await fetch("/api/sealed?op=awclaim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)});const j=await r.json();if(!j.ok)throw 0;f.outerHTML="<p class=oordeel>"+' + JSON.stringify(t.dank('§')) + '.replace("§",d.mail.replace(/[<>&]/g,""))+"</p>"}catch(x){b.disabled=false;b.textContent=' + JSON.stringify(t.fout) + '}}})()</script></body></html>';
}

// ---------- de pagina, schone versie (Henkjan 4 dec 2026: "we tonen ze de consumenten pagina met de mededeling wat consumenten zien . Dat moet veel
// cleaner nog . En dan inderdaad een makkelijke ingang om die pagina te volgen. Dan moet er dus bij staan wanneer geupdate .") ----------
// Volgorde: vraag, bijgewerkt + Volg, (voor een bedrijf uit de mail: zo ziet een klant dit, en jouw plek), het oordeel, de vier AI's, wie AI noemt,
// volgen, verder vragen; onderaan dicht: claim, niet genoemd, hoe we meten.
const T2 = {
  nl: { bij: d => 'Bijgewerkt ' + d + ' · elke week opnieuw gevraagd', volg: 'Volg', klant: 'Zo ziet een klant dit.', klantUit: 'Wie deze vraag aan AI stelt, krijgt de antwoorden hieronder.',
    niet: b => b + ' wordt hier door geen van de vier AI\'s genoemd.', wel: (b, x, n) => b + ' wordt genoemd door ' + x + (n ? ', beste plek ' + n : '') + '.', volgPlek: 'Volg jouw plek',
    volgKop: 'Volg deze vraag', volgUit: 'Je krijgt een mail zodra een AI iets anders antwoordt.', volgUitB: b => 'Je krijgt elke week de plek van ' + b + ' per AI, en een mail zodra die verandert.', mail: 'Je e-mailadres', knop: 'Volg', dank: 'Gelukt. Je volgt deze vraag.', bedoel: x => 'Bedoel je ' + x + '?', fout: 'Dat lukte niet. Controleer je e-mailadres.',
    verderKop: 'Vraag verder', claimKop: 'Jouw bedrijf hoort hierbij? Claim gratis je plek', nietKop: n => 'Niet genoemd (' + n + ')', meerKop: n => 'Nog ' + n + ' genoemd',
    bijNaam: x => 'Bekijk bij ' + x, kortKop: 'Kort antwoord', situKop: 'Per situatie', vragenKop: 'Alle vragen', alles: x => 'Alles over ' + x + ' →', aiKop: 'Wat AI nu antwoordt', onsHoe: ' Het korte antwoord bovenaan is van MyWay, met een bron per feit.',
    hoeZoek: 'Hoe we meten: we stellen de vraag letterlijk aan ChatGPT (GPT-5.4 mini, zoekt op internet), Perplexity (Sonar, zoekt op internet), Gemini (3.8 Flash) en Claude (Haiku 5.5, zoekt op internet) en tonen hun antwoord ongewijzigd, zonder bronnummers. Wie genoemd wordt, betaalt daar niets voor.' },
  en: { bij: d => 'Updated ' + d + ' · asked again every week', volg: 'Follow', klant: 'This is what a customer sees.', klantUit: 'Anyone who asks AI this question gets the answers below.',
    niet: b => 'None of the four AIs name ' + b + ' here.', wel: (b, x, n) => b + ' is named by ' + x + (n ? ', best position ' + n : '') + '.', volgPlek: 'Follow your spot',
    volgKop: 'Follow this question', volgUit: 'You get an email as soon as an AI answers differently.', volgUitB: b => 'Every week you get ' + b + '\'s position per AI, and an email as soon as it changes.', mail: 'Your email', knop: 'Follow', dank: 'Done. You are following this question.', bedoel: x => 'Did you mean ' + x + '?', fout: 'That did not work. Please check your email.',
    verderKop: 'Ask a follow-up', claimKop: 'Your business belongs here? Claim your spot for free', nietKop: n => 'Not named (' + n + ')', meerKop: n => n + ' more named',
    bijNaam: x => 'See at ' + x, kortKop: 'Short answer', situKop: 'By situation', vragenKop: 'All questions', alles: x => 'All about ' + x + ' →', aiKop: 'What AI answers now', onsHoe: ' The short answer at the top is by MyWay, with a source for every fact.',
    hoeZoek: 'How we measure: we ask the question word for word to ChatGPT (GPT-5.4 mini, searches the web), Perplexity (Sonar, searches the web), Gemini (3.8 Flash) and Claude (Haiku 5.5, searches the web) and show their answer unchanged, without source numbers. Being named costs nothing.' },
  de: { bij: d => 'Aktualisiert am ' + d + ' · jede Woche neu gefragt', volg: 'Folgen', klant: 'So sieht ein Kunde das.', klantUit: 'Wer diese Frage einer KI stellt, bekommt die Antworten unten.',
    niet: b => 'Keine der vier KIs nennt ' + b + ' hier.', wel: (b, x, n) => b + ' wird genannt von ' + x + (n ? ', beste Position ' + n : '') + '.', volgPlek: 'Ihrem Platz folgen',
    volgKop: 'Dieser Frage folgen', volgUit: 'Sie bekommen eine E-Mail, sobald eine KI anders antwortet.', volgUitB: b => 'Jede Woche bekommen Sie den Platz von ' + b + ' pro KI, und eine E-Mail, sobald er sich ändert.', mail: 'Ihre E-Mail', knop: 'Folgen', dank: 'Erledigt. Sie folgen dieser Frage.', bedoel: x => 'Meinten Sie ' + x + '?', fout: 'Das hat nicht geklappt. Bitte prüfen Sie Ihre E-Mail.',
    verderKop: 'Weiter fragen', claimKop: 'Ihr Unternehmen gehört dazu? Platz kostenlos sichern', nietKop: n => 'Nicht genannt (' + n + ')', meerKop: n => 'Noch ' + n + ' genannt',
    bijNaam: x => 'Ansehen bei ' + x, kortKop: 'Kurze Antwort', situKop: 'Je nach Situation', vragenKop: 'Alle Fragen', alles: x => 'Alles über ' + x + ' →', aiKop: 'Was KI jetzt antwortet', onsHoe: ' Die kurze Antwort oben stammt von MyWay, mit einer Quelle pro Fakt.',
    hoeZoek: 'So messen wir: Wir stellen die Frage wörtlich an ChatGPT (GPT-5.4 mini, sucht im Web), Perplexity (Sonar, sucht im Web), Gemini (3.8 Flash) und Claude (Haiku 5.5, sucht im Web) und zeigen die Antwort unverändert, ohne Quellennummern. Genannt zu werden kostet nichts.' } };
// Nieuwe opmaak (Henkjan 5 dec 2026: "laat me verbeterde opmaak zien ik ben nu niet onder de indruk" en "met my way chat erboven als centrale ingang"):
// de pagina is een MyWay-gesprek. Bovenaan de vraag als zwarte ballon (de h1), het antwoord van MyWay met een zwarte lijn links, de pills en het vraagveld.
// Daaronder het bewijs: wat de vier AI's letterlijk antwoorden en wie ze noemen, met de eigen opgave van bedrijven. Drie lettermaten (17, 21, 30), zwart en wit.
const T3 = {
  nl: { bij: d => 'Bijgewerkt ' + d, aiKop: 'Wat ChatGPT, Perplexity, Gemini en Claude zeggen', meest: x => 'Het vaakst genoemd: ' + x + '.', aanrader: x => 'Het vaakst aangeraden: ' + x + '.', ook: x => 'Ook genoemd: ' + x + '.', bedrijvenKop: 'Wat bedrijven zelf zeggen', meerKop: 'Meer vragen', bedrijfKop: 'Geef je antwoord', bedrijfTitel: 'Ben je een bedrijf?', bedrijvenNav: 'Voor bedrijven', namedKop: 'Wordt jouw bedrijf hier genoemd?', namedUit: 'Vul je bedrijfsnaam in. Je ziet meteen of ChatGPT, Perplexity, Gemini en Claude je noemen als iemand dit vraagt.', namedKnop: 'Bekijk', namedJa: (b, n, w) => b + ' wordt genoemd door ' + n + ' van de 4: ' + w + '.', namedNee: b => b + ' wordt bij deze vraag nog niet genoemd.', namedVerder: 'Krijg gratis elke week je plek per AI, en geef je eigen antwoord op deze vraag.', claimKnop: 'Stuur mij mijn plek', namedMeer: 'Wat Named voor je bedrijf doet →', bronnenKop: 'Bronnen', bedrijfUit: 'Geef je eigen antwoord op deze vraag. Alleen feiten: wat je levert, voor wie, waar en tegen welke prijs. We kijken het na op je eigen site en zetten het erbij, met je naam.', bedrijfKnop: 'Stuur je antwoord', voet: 'MyWay is onafhankelijk. Bedrijven betalen niet voor een plek in het antwoord.', perAi: 'Hieronder staat per AI het letterlijke antwoord.', nogNiet: 'Het antwoord op deze vraag zoeken we deze week uit. Vraag het MyWay hieronder.',
    eigen: 'Eigen opgave', site: 'site', claimUit: 'Je ziet elke week wat de vier AI\'s over je antwoorden. Vul ook je feiten aan: we kijken ze na op je eigen site en zetten ze bij je naam, als eigen opgave.', urlPh: 'Je website', overPh: 'Jouw antwoord op deze vraag, alleen feiten', reclame: w => 'Alleen feiten, haal dit weg: ' + w, ovDank: m => 'Gelukt. Je eerste stand per AI komt binnen één werkdag naar ' + m + '. Je feiten staan erbij zodra ze zijn nagekeken.' },
  en: { bij: d => 'Updated ' + d, aiKop: 'What ChatGPT, Perplexity, Gemini and Claude say', meest: x => 'Named most: ' + x + '.', aanrader: x => 'Most recommended: ' + x + '.', ook: x => 'Also named: ' + x + '.', bedrijvenKop: 'What businesses say themselves', meerKop: 'More questions', bedrijfKop: 'Give your answer', bedrijfTitel: 'Are you a business?', bedrijvenNav: 'For businesses', namedKop: 'Is your business named here?', namedUit: 'Type your business name. You see right away whether ChatGPT, Perplexity, Gemini and Claude name you when someone asks this.', namedKnop: 'Check', namedJa: (b, n, w) => b + ' is named by ' + n + ' of the 4: ' + w + '.', namedNee: b => b + ' is not named for this question yet.', namedVerder: 'Get your position per AI every week for free, and give your own answer to this question.', claimKnop: 'Send me my position', namedMeer: 'What Named does for your business →', bronnenKop: 'Sources', bedrijfUit: 'Give your own answer to this question. Facts only: what you offer, for whom, where and at what price. We check it on your own site and add it with your name.', bedrijfKnop: 'Send your answer', voet: 'MyWay is independent. Businesses do not pay for a place in the answer.', perAi: 'Below is each AI\'s answer, word for word.', nogNiet: 'We are working out the answer to this question this week. Ask MyWay below.',
    eigen: 'Own statement', site: 'website', claimUit: 'Every week you see what the four AIs answer about you. Add your facts too: we check them on your own site and show them with your name, as your own statement.', urlPh: 'Your website', overPh: 'Your answer to this question, facts only', reclame: w => 'Facts only, please remove: ' + w, ovDank: m => 'Done. Your first position per AI goes to ' + m + ' within one working day. Your facts appear once they are checked.' },
  de: { bij: d => 'Aktualisiert am ' + d, aiKop: 'Was ChatGPT, Perplexity, Gemini und Claude sagen', meest: x => 'Am häufigsten genannt: ' + x + '.', aanrader: x => 'Am häufigsten empfohlen: ' + x + '.', ook: x => 'Auch genannt: ' + x + '.', bedrijvenKop: 'Was Unternehmen selbst sagen', meerKop: 'Weitere Fragen', bedrijfKop: 'Ihre Antwort geben', bedrijfTitel: 'Sind Sie ein Unternehmen?', bedrijvenNav: 'Für Unternehmen', namedKop: 'Wird Ihr Unternehmen hier genannt?', namedUit: 'Geben Sie Ihren Firmennamen ein. Sie sehen sofort, ob ChatGPT, Perplexity, Gemini und Claude Sie bei dieser Frage nennen.', namedKnop: 'Prüfen', namedJa: (b, n, w) => b + ' wird von ' + n + ' der 4 genannt: ' + w + '.', namedNee: b => b + ' wird bei dieser Frage noch nicht genannt.', namedVerder: 'Erhalten Sie jede Woche kostenlos Ihren Platz pro KI und geben Sie Ihre eigene Antwort auf diese Frage.', claimKnop: 'Meinen Platz senden', namedMeer: 'Was Named für Ihr Unternehmen tut →', bronnenKop: 'Quellen', bedrijfUit: 'Geben Sie Ihre eigene Antwort auf diese Frage. Nur Fakten: was Sie anbieten, für wen, wo und zu welchem Preis. Wir prüfen es auf Ihrer Website und fügen es mit Ihrem Namen hinzu.', bedrijfKnop: 'Antwort senden', voet: 'MyWay ist unabhängig. Unternehmen zahlen nicht für einen Platz in der Antwort.', perAi: 'Unten steht die Antwort jeder KI im Wortlaut.', nogNiet: 'Die Antwort auf diese Frage klären wir diese Woche. Fragen Sie MyWay unten.',
    eigen: 'Eigene Angabe', site: 'Website', claimUit: 'Jede Woche sehen Sie, was die vier KIs über Sie antworten. Ergänzen Sie auch Ihre Fakten: Wir prüfen sie auf Ihrer eigenen Website und zeigen sie bei Ihrem Namen, als eigene Angabe.', urlPh: 'Ihre Website', overPh: 'Ihre Antwort auf diese Frage, nur Fakten', reclame: w => 'Nur Fakten, bitte entfernen: ' + w, ovDank: m => 'Erledigt. Ihr erster Stand pro KI geht innerhalb eines Werktags an ' + m + '. Ihre Fakten erscheinen, sobald sie geprüft sind.' } };
const CSS2 = `:root{--z:#000;--w:#fff;color-scheme:light dark}@media(prefers-color-scheme:dark){:root{--z:#fff;--w:#000}}*{box-sizing:border-box}
body{margin:0;background:var(--w);color:var(--z);font:17px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:680px;margin:0 auto;padding:0 20px 80px}a{color:var(--z)}p{margin:0 0 12px}
.kop{display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid var(--z)}.merk{font-size:21px;font-weight:800;letter-spacing:-.02em;text-decoration:none}
h1{font-size:30px;line-height:1.15;letter-spacing:-.02em;margin:0}h2{font-size:21px;line-height:1.25;letter-spacing:-.01em;margin:56px 0 14px}
.chat{margin:28px 0 0}.jij{display:flex;justify-content:flex-end}.jij h1{background:var(--z);color:var(--w);border-radius:24px 24px 6px 24px;padding:16px 20px;max-width:94%}
.mw{margin:22px 0 0;border-left:3px solid var(--z);padding:0 0 0 16px}.mw .wie{font-weight:800;margin:0 0 6px}.mw p:last-child{margin:0}
.knop,button{display:inline-block;font:inherit;font-weight:700;border:0;border-radius:999px;background:var(--z);color:var(--w);padding:12px 22px;text-decoration:none;cursor:pointer;line-height:1.3}
.pill{display:inline-block;border:2px solid var(--z);border-radius:999px;padding:8px 16px;font-weight:700;text-decoration:none;line-height:1.3}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0}.acties{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:16px 0 0}
form.vraag{display:flex;align-items:center;gap:8px;border:2px solid var(--z);border-radius:999px;padding:5px 5px 5px 20px;margin:14px 0 0}
input,textarea{font:inherit;color:var(--z);background:var(--w)}::placeholder{color:var(--z);opacity:1}
form.vraag input{flex:1;min-width:0;border:0;outline:0;padding:10px 0;background:transparent}form.vraag button{width:46px;height:46px;padding:0;font-size:21px;flex:none}
.bij{margin:22px 0 0}.voor{border:2px solid var(--z);border-radius:20px;padding:16px 18px;margin:24px 0 0}.voor p:last-child{margin:0}
.rijen{border-top:1px solid var(--z)}.rij{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:14px 0;border-bottom:1px solid var(--z)}.rij .pill{flex:none}
.oordeel{font-weight:800;margin:0 0 14px}
.ai{border-bottom:1px solid var(--z)}.ai summary{display:flex;gap:12px;align-items:baseline;padding:14px 0;cursor:pointer;list-style:none}.ai summary::-webkit-details-marker{display:none}
.ai .naam{font-weight:800;width:104px;flex:none}.ai .wat{flex:1}.ai .pijl{flex:none;font-weight:800}.ai[open] .pijl{transform:rotate(180deg)}.ai .tekst{padding:0 0 16px;white-space:pre-line}
.tel{display:inline-flex;gap:3px;margin:0 8px 0 0;vertical-align:-1px}.tel i{display:block;width:11px;height:11px;border:2px solid var(--z);border-radius:3px}.tel i.v{background:var(--z)}
.ov{display:block;margin:6px 0 0}details.meer summary,details.dicht summary{cursor:pointer;font-weight:800;padding:14px 0;border-bottom:1px solid var(--z);list-style:none}details.meer summary::-webkit-details-marker,details.dicht summary::-webkit-details-marker{display:none}
form.volg{display:flex;gap:8px;margin:12px 0 0}form.volg input{flex:1;min-width:0;border:2px solid var(--z);border-radius:999px;padding:10px 18px;outline:0}
form.claim{margin:14px 0 18px}form.claim input,form.claim textarea{display:block;width:100%;border:2px solid var(--z);border-radius:22px;padding:12px 18px;margin:0 0 8px;outline:0}form.claim textarea{min-height:96px;resize:vertical}form.claim button{width:100%}
.onder{margin:56px 0 0;border-top:1px solid var(--z)}
@media(max-width:520px){h1{font-size:26px}.ai .naam{width:92px}}`;
export async function renderV2(kv, p, opt = {}) {
  const taal = T[p.taal] ? p.taal : 'en', t = T[taal], u = T2[taal], v = T3[taal], ai = await leesMeting(kv, p), lijst = bedrijvenVan(p);
  if (opt.zicht !== false) kv.raw(['HINCRBY', 'aw:zicht', p.k, 1]).catch(() => { });
  const uit = b => '/api/sealed?op=awuit&k=' + encodeURIComponent(p.k) + '&b=' + encodeURIComponent(b);
  const gemeten = AIS.map(a => ai[a[0]]).filter(Boolean); const laatste = gemeten.map(m => m.gemeten).sort().pop();
  const naamVan = m => { if (!m) return null; if (lijst.length && (m.gids || []).length) { const b = lijst.find(x => x.id === m.gids[0]); if (b) return b.naam; } return (m.namen || [])[0] || m.pick || null; };
  const rij = ([id, label]) => { const m = ai[id]; const n = m ? naamVan(m) : null; const extra = m ? Math.max(0, (m.namen || []).length - 1) : 0;
    const wat = !m ? t.nog : n ? esc(n) + (extra ? t.plus(extra) : '') : t.niemand;
    const tekst = m && m.antwoord ? '<div class="tekst">' + esc(m.antwoord) + '</div>' : m && (m.namen || []).length ? '<div class="tekst">' + esc(m.namen.join(', ')) + '</div>' : '';
    return tekst ? '<details class="ai"><summary><span class="naam">' + label + '</span><span class="wat">' + wat + '</span><span class="pijl">▾</span></summary>' + tekst + '</details>' : '<div class="ai"><div class="rij" style="border:0"><span class="naam">' + label + '</span><span class="wat">' + wat + '</span></div></div>'; };
  const eerst = gemeten.map(naamVan).filter(Boolean), tel = {}; eerst.forEach(x => { const k = norm(x); tel[k] = (tel[k] || { n: 0, x }); tel[k].n++; });
  const top = Object.values(tel).sort((a, b) => b.n - a.n)[0];
  const oordeel = gemeten.length < 2 ? '' : !eerst.length ? t.leeg : top.n >= 2 ? t.eens(top.n, AIS.length, top.x) : t.oneens;
  const door = {}, plek = {}; for (const [id, label] of AIS) { const m = ai[id] || {}; for (const bid of (m.gids || [])) { (door[bid] = door[bid] || []).push(label); const b = lijst.find(x => x.id === bid); const i = b ? (m.namen || []).findIndex(n => noemt(b, n, [])) : -1; if (i >= 0) plek[bid] = Math.min(plek[bid] || 99, i + 1); } }
  const vb = opt.voor ? lijst.find(x => x.id === opt.voor) : null, vnaam = vb ? String(vb.naam).replace(/\s*\(.*?\)/g, '') : '';
  const voor = vb ? '<section class="voor"><p><b>' + u.klant + '</b> ' + u.klantUit + '</p><p><b>' + esc(door[vb.id] ? u.wel(vnaam, opsom(door[vb.id], taal), plek[vb.id]) : u.niet(vnaam)) + '</b></p></section>' : '';
  // Wie AI noemt: gidsbedrijven en andere namen, de meest genoemde eerst; hooguit 6 open
  let namen = [];
  if (p.soort === 'product') { const nm = {}; for (const [id, label] of AIS) for (const n of ((ai[id] || {}).namen || []).slice(0, 6)) { const x = (nm[nkey(n)] = nm[nkey(n)] || { naam: n, door: [] }); if (!x.door.includes(label)) x.door.push(label); } namen = Object.values(nm); }
  else { namen = lijst.filter(b => door[b.id]).map(b => ({ naam: b.naam, door: door[b.id], b }));
    const buiten = {}; for (const [id, label] of AIS) for (const n of ((ai[id] || {}).namen || []).slice(0, 6)) { if (lijst.some(b => noemt(b, n, [])) || geenBedrijf(n) || PLATFORMS.test(String(n).toLowerCase()) || /^(google|tripadvisor|booking|airbnb|expedia|facebook|instagram|funda|yelp|independer|kiyoh|afm|advieskeuze|trustoo|trustpilot|klantenvertellen|werkspot)/i.test(n)) continue; { const x = (buiten[nkey(n)] = buiten[nkey(n)] || { naam: n, door: [] }); if (!x.door.includes(label)) x.door.push(label); } }
    namen = namen.concat(Object.values(buiten)); }
  namen.sort((a, b) => b.door.length - a.door.length);
  const niet = p.soort === 'lokaal' ? lijst.filter(b => !door[b.id]) : [];
  const ovs = await overVan(kv, namen.map(x => x.naam).concat(niet.map(b => b.naam)));
  const ovRegel = naam => { const o = ovs[nkey(naam)]; return o && o.over ? '<span class="ov"><b>' + v.eigen + '</b> · ' + esc(datum(o.t, taal)) + ': ' + esc(o.over) + (o.url ? ' · <a rel="nofollow noopener" target="_blank" href="' + esc(o.url) + '">' + v.site + '</a>' : '') + '</span>' : ''; };
  const blok = d => '<span class="tel" aria-hidden="true">' + AIS.map(([, l]) => '<i' + (d.includes(l) ? ' class="v"' : '') + '></i>').join('') + '</span>';
  const nRij = x => '<div class="rij"><div><b>' + esc(x.naam) + '</b><br>' + blok(x.door) + esc(t.door(opsom(x.door, taal))) + ovRegel(x.naam) + '</div>' + (x.b && x.b.url ? '<a class="pill" rel="nofollow noopener" href="' + uit(x.b.id) + '">' + t.bekijk + '</a>' : '') + '</div>';
  const wie = namen.length ? '<h2>' + t.wel + '</h2><div class="rijen">' + namen.slice(0, 6).map(nRij).join('') + (namen.length > 6 ? '<details class="meer"><summary>' + u.meerKop(namen.length - 6) + '</summary>' + namen.slice(6, 20).map(nRij).join('') + '</details>' : '') + '</div>' : '';
  const ti = p.soort === 'todayin' ? '<h2>' + t.tiKop + '</h2><div class="rijen">' + lijst.slice(0, 5).map(b => '<div class="rij"><div><b>' + esc(b.naam) + '</b>' + ((b.feit || {})[taal] ? '<br>' + esc(b.feit[taal]) : '') + '</div></div>').join('') + '</div><p class="pills"><a class="knop" href="' + uit('todayin') + '">' + t.tiKnop + '</a></p>' : '';
  const gp = p.soort === 'product' ? GAP_ID.get(p.gap) || {} : {};
  const fa = p.soort !== 'product' ? faqAntwoord(p.vraag) : null;
  const kVan = q => { const x = PAGINAS.find(y => y.taal === p.taal && faqNorm(y.vraag) === faqNorm(q) && y.soort !== 'product'); return x ? x.k : null; };
  const bronA = b => '<a rel="nofollow noopener" target="_blank" href="' + esc(b.u) + '">' + esc(String(b.t).split(':')[0]) + '</a>';
  // eerste zin vet: de uitkomst eerst
  const vet = s => { s = String(s || ''); const i = s.search(/[.!?](\s|$)/); return i > 0 && i < s.length - 1 ? '<b>' + esc(s.slice(0, i + 1)) + '</b>' + esc(s.slice(i + 1)) : '<b>' + esc(s) + '</b>'; };
  // Opzet (Henkjan 5 dec 2026: "Ik ben niet geinteresserd in AIs als consument alleen in de antwoorden . En de vragen . En dan is er een ingang om bedrijven
  // de kans te geven er bij te komen met hun antwoorden . Meer is het even niet", "Het is NIET opmaak van hnkjn.me die heeft geen liggende strepen overal", "Verbeter 10x deze UX"):
  // de vraag (h1), het antwoord, het vraagveld van MyWay (contact loopt via de chat), meer vragen met hun antwoord, en één ingang voor bedrijven.
  // Geen AI-meting, geen doorklikknoppen, geen lijnen. hnkjn.me: één lettermaat (16, op mobiel 24), vet 600 voor koppen, pills 1 px rond.
  const plat = s => String(s || '').replace(/\s+/g, ' ').trim();
  let antwTekst = '', antwHtml = '';
  if (gp.kort) antwTekst = gp.kort; else if (fa) antwTekst = fa.a;
  if (antwTekst) antwHtml = vet(antwTekst);
  else if (p.soort === 'todayin' && lijst.length) { const top = lijst[0], f = (top.feit || {})[taal], rest = lijst.slice(1, 3).map(b => b.naam); // Todayin is de bron (5 dec 2026)
    antwTekst = v.aanrader(top.naam) + (f ? ' ' + plat(f) + '.' : '') + (rest.length ? ' ' + v.ook(opsom(rest, taal)) : '');
    antwHtml = '<b>' + esc(v.aanrader(top.naam)) + '</b>' + (f ? ' ' + esc(plat(f)) + '.' : '') + (rest.length ? ' ' + esc(v.ook(opsom(rest, taal))) : ''); }
  else if (namen.length) { const top = namen[0], f = top.b && top.b.feit && top.b.feit[taal];
    antwTekst = v.aanrader(top.naam) + (f ? ' ' + plat(f) : '') + (namen.length > 1 ? ' ' + v.ook(opsom(namen.slice(1, 3).map(x => x.naam), taal)) : '');
    antwHtml = '<b>' + esc(v.aanrader(top.naam)) + '</b>' + (f ? ' ' + esc(plat(f)) : '') + (namen.length > 1 ? ' ' + esc(v.ook(opsom(namen.slice(1, 3).map(x => x.naam), taal))) : ''); }
  else antwHtml = esc(v.nogNiet);
  // antwoorden van bedrijven zelf (eigen opgave, nagekeken)
  const ovLijst = [...new Map(namen.map(x => x.naam).concat(lijst.map(b => b.naam)).map(n => [nkey(n), ovs[nkey(n)]]).filter(([, o]) => o && o.over)).values()];
  const bedrijven = ovLijst.length ? '<section class="panel"><h2>' + v.bedrijvenKop + '</h2>' + ovLijst.map(o => '<p><b>' + esc(o.naam) + '</b> · ' + v.eigen + ', ' + esc(datum(o.t, taal)) + '<br>' + esc(o.over) + (o.url ? ' <a rel="nofollow noopener" target="_blank" href="' + esc(o.url) + '">' + v.site + '</a>' : '') + '</p>').join('') + '</section>' : '';
  // meer vragen met hun antwoord: de vragen uit dezelfde gids
  const kVanAlle = q => { const x = PAGINAS.find(y => y.taal === p.taal && faqNorm(y.vraag) === faqNorm(q) && y.k !== p.k); return x ? x.k : null; };
  let qa = [];
  if (gp.faq) qa = gp.faq.map(f => ({ q: f.q, a: f.a, k: kVanAlle(f.q) }));
  else if (fa && fa.g) qa = (fa.g.faq || []).filter(f => faqNorm(f.q) !== faqNorm(p.vraag)).map(f => ({ q: f.q, a: f.a, k: kVanAlle(f.q) }));
  if (p.gids) for (const x of PAGINAS.filter(y => y.k !== p.k && y.taal === p.taal && y.gids === p.gids)) if (!qa.some(y => faqNorm(y.q) === faqNorm(x.vraag))) { const f2 = faqAntwoord(x.vraag); qa.push({ q: x.vraag, a: f2 ? f2.a : '', k: x.k }); }
  qa = qa.slice(0, 24);
  const qaHtml = qa.length ? '<section class="panel" id="meer"><h2>' + v.meerKop + '</h2>' + qa.map(x => '<div class="q"><h3>' + (x.k ? '<a href="/' + esc(x.k) + '">' + esc(x.q) + '</a>' : esc(x.q)) + '</h3>' + (x.a ? '<p>' + esc(x.a) + '</p>' : '') + '</div>').join('') + '</section>' : '';
  const situ = (gp.rows || []).length ? '<section class="panel"><h2>' + u.situKop + '</h2>' + gp.rows.map(r => '<p><b>' + esc(r.situatie) + '</b><br>' + esc(r.keus) + '. ' + esc(r.feit) + ' ' + bronA(r.bron) + '</p>').join('') + '</section>' : '';
  if (opt.kennis) return { vraag: p.vraag, taal, antwoord: antwTekst, rijen: (gp.rows || []).map(r => r.situatie + ': ' + r.keus + '. ' + (r.feit || '')),
    faq: qa.filter(x => x.a).map(x => x.q + ' ' + x.a), bedrijven: lijst.slice(0, 10).map(b => b.naam + ((b.feit || {})[taal] ? ': ' + b.feit[taal] : '')) };
  const ld = gp.kort ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: (gp.faq || []).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
    : antwTekst ? { '@context': 'https://schema.org', '@type': 'QAPage', mainEntity: { '@type': 'Question', name: p.vraag, answerCount: 1, acceptedAnswer: { '@type': 'Answer', text: antwTekst } } } : null;
  const ldPagina = { '@type': 'WebPage', url: 'https://myway.chat/' + p.k, name: p.vraag, inLanguage: taal, dateModified: String(laatste || new Date().toISOString()).slice(0, 10), publisher: { '@type': 'Organization', name: 'MyWay', url: 'https://myway.chat/' } };
  const ldAlles = ld ? { '@context': 'https://schema.org', '@graph': [Object.assign({}, ld, { '@context': undefined }), ldPagina] } : { '@context': 'https://schema.org', ...ldPagina };
  // Ingang voor Named (Henkjan 5 dec 2026: "dit moet ingang voor Named worden . Laat me goede UX zien"): een bedrijf vult zijn naam in en ziet meteen
  // of het bij deze vraag genoemd wordt; daarna laat het zijn mail achter voor zijn plek per AI (claim, Named) en kan het zijn eigen antwoord geven.
  const nNorm = x => nkey(x);
  const kand = namen.map(x => [nNorm(x.naam), x.naam, x.door.length, opsom(x.door, taal)]).concat(lijst.filter(b => !namen.some(x => nkey(x.naam) === nkey(b.naam))).map(b => [nNorm(b.naam), b.naam, 0, '']));
  const namedUrl = 'https://named.now/' + (taal === 'en' ? '' : taal) + '?utm_source=myway&utm_medium=antwoord&utm_campaign=' + encodeURIComponent(p.k);
  const bedrijf = '<section class="panel" id="bedrijf"><h2>' + v.namedKop + '</h2><p>' + v.namedUit + '</p><form class="nzoek" id="nz"><input name="b" required maxlength="120" autocomplete="organization" placeholder="' + t.naam + '" aria-label="' + t.naam + '"><button>' + v.namedKnop + '</button></form><div id="nuit" aria-live="polite"></div>'
    + '<form class="claim" id="cf" hidden><input type="hidden" name="naam"><input name="mail" type="email" required maxlength="160" autocomplete="email" placeholder="' + t.mail + '"><input name="url" maxlength="200" autocomplete="url" inputmode="url" placeholder="' + v.urlPh + '"><textarea name="over" maxlength="600" placeholder="' + v.overPh + '"></textarea><button>' + v.claimKnop + '</button></form>'
    + '<p class="nlink"><a href="' + esc(namedUrl) + '">' + v.namedMeer + '</a></p></section>';
  const bronLijst = (gp.bronnen || (fa && fa.g && fa.g.bronnen) || []).slice(0, 12);
  const bronnenHtml = bronLijst.length ? '<section class="panel"><h2>' + v.bronnenKop + '</h2>' + bronLijst.map(b => '<p><a rel="nofollow noopener" target="_blank" href="' + esc(b.u) + '">' + esc(b.t) + '</a></p>').join('') + '</section>' : '';
  // alleen voor een bedrijf dat via onze mail komt: wat de AI's zeggen
  const ais = vb && gemeten.length ? '<section class="panel"><h2>' + v.aiKop + '</h2>' + (oordeel ? '<p><b>' + esc(oordeel) + '</b></p>' : '') + AIS.map(([id, label]) => { const m = ai[id]; return m && m.antwoord ? '<p><b>' + label + '</b><br>' + esc(m.antwoord) + '</p>' : ''; }).join('') + '</section>' : '';
  const startPills = (gp.pills || (fa && fa.g && fa.g.pills) || []).filter(x => String(x).length <= 26).slice(0, 2); startPills.unshift(t.help);
  const desc = (antwTekst || p.vraag).slice(0, 155); const robots = AW_LIVE && !p.concept ? 'index, follow' : 'noindex, follow'; // concept (5 dec 2026): onderzoek, nog niet vindbaar
  // hnkjn.me-look (Henkjan 5 dec 2026: "Dit is NIET hnkjn.me look . Standaard deze grootte zetten .Ook mobiel."): pills bovenaan, blokken met een dunne zwarte rand
  // en ronde hoeken (.panel zoals het dashboard), vet 600 voor koppen, overal 16 px (ook mobiel), en het vraagveld onderaan vast zoals de chat van hnkjn.me.
  const css = '<style>:root{--ink:#000;--bg:#fff;--line:#000;--ok:#000;color-scheme:light}@media (prefers-color-scheme:dark){:root{--ink:#000;--bg:#fff;--line:#000;--ok:#000}}'
    + 'body{margin:0;background:#fff;color:#000;font:400 16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased}.wrap{max-width:800px;margin:auto;padding:24px 24px 176px}'
    + '#app h1,#app h2,#app h3{font-size:inherit;line-height:inherit;font-weight:600;letter-spacing:0;margin:0 0 8px}#app b{font-weight:600}#app p{margin:0 0 12px}#app p:last-child{margin-bottom:0}#app a{color:#000;text-underline-offset:4px}'
    + '.lpnav{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}.panel{padding:16px;border:1px solid #000;border-radius:16px;margin:0 0 16px}.q{margin:0 0 16px}.q:last-child{margin:0}.q h3 a{text-decoration:none}'
    + '#app .ai,#app .me,#app .pill,#app .cta,#app .typ input,#app .typ textarea,#app .sub,#app .textbtn,#app #helpstatus,#app #meeruitleg{font-size:inherit}'
    + '#app .pill,.lpnav a,.bedrijf summary{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 16px;border:1px solid #000;border-radius:24px;background:#fff;color:#000;font-weight:400;text-decoration:none;cursor:pointer}#app .lpnav a.nu{background:#000;color:#fff}'
    + '#app .pills{margin:0 0 16px}#app #log{margin:0 0 16px}#app .assist{border:0;margin:0}#app .ai{margin:0 0 12px}'
    // Eén chat (Henkjan 5 dec 2026: "Als ik bij 1 kan kiezen en chat opent is bij 2 chat niet logisch ... gewoon 2 houden en dan 1 inschieten in 2"): de pills staan
    // in het vraagveld onderaan (een witte balk tegen de onderrand, er schemert niets onder door); een tik of een vraag opent het gesprek schermvullend,
    // zoals een chat-app, met het vraagveld onderaan op dezelfde plek (Henkjan 5 dec 2026: "Ik zi rare gekrompen ux"). Sluiten (×) laat het gesprek staan.
    + '#dock{position:fixed;left:0;right:0;bottom:0;z-index:20;background:#fff;padding:8px 16px calc(16px + env(safe-area-inset-bottom))}#dock .dvak{max-width:752px;margin:0 auto;border:1px solid #000;border-radius:24px;padding:8px}'
    + '#dock .dkop,#dock .dlijf{display:none}#dock.open{top:0;display:flex;flex-direction:column;padding-top:16px}#dock.open .dvak{width:100%}'
    + '#dock.open .dkop{display:flex;align-items:center;justify-content:space-between;width:100%;max-width:752px;margin:0 auto 8px;padding:0 0 0 8px}#dock.open .dlijf{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow-y:auto;width:100%;max-width:752px;margin:0 auto;padding:0 8px 16px;overscroll-behavior:contain}#dock .dlijf>#log{margin:auto 0 0}#dock .dkop b{padding-right:16px}#dock .assist,#dock #helpstatus{display:none}'
    + '#dock .dkop button{width:44px;height:44px;border:1px solid #000;border-radius:50%;background:#fff;color:#000;font:inherit;font-size:20px;cursor:pointer}'
    + '#dock .pills{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;margin:0 0 8px;padding:0;scrollbar-width:none}#dock .pills::-webkit-scrollbar{display:none}#dock .pills:empty{display:none}#dock .pill{flex:none;white-space:nowrap}'
    + '#dock.open .pills{flex-wrap:wrap;overflow:visible}html.dockopen,html.dockopen body{overflow:hidden}'
    + '#app .typ{position:static;margin:0;display:flex;align-items:center;gap:8px;background:#fff;border:0;padding:0 0 0 8px}'
    + '#app .typ input{flex:1;min-width:0;border:0;outline:0;background:transparent;min-height:44px;padding:0}#app .typ .cta{flex:none;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;background:#000;color:#fff;font-size:20px}'
    + 'form.nzoek{display:flex;gap:8px;margin:12px 0}form.nzoek input{flex:1;min-width:0;font:inherit;color:#000;background:#fff;border:1px solid #000;border-radius:24px;padding:8px 16px;min-height:44px;outline:0}form.nzoek button{flex:none;min-height:44px;border:0;border-radius:24px;background:#000;color:#fff;font:inherit;font-weight:600;padding:8px 20px;cursor:pointer}#nuit p{margin:0 0 8px}.nlink{margin:12px 0 0}.bedrijf{margin:12px 0 0}.bedrijf summary{list-style:none}.bedrijf summary::-webkit-details-marker{display:none}.bedrijf[open] summary{background:#000;color:#fff}'
    + 'form.claim{margin:16px 0 0}form.claim input,form.claim textarea{display:block;width:100%;font:inherit;color:#000;background:#fff;border:1px solid #000;border-radius:12px;padding:8px 12px;min-height:44px;margin:0 0 8px;outline:0}form.claim textarea{min-height:120px;resize:vertical}'
    + 'form.claim button{width:100%;min-height:44px;border:0;border-radius:24px;background:#000;color:#fff;font:inherit;font-weight:600;cursor:pointer}.voet{margin:24px 0 0}</style>';
  const lp = '<nav class="lpnav"><a class="nu" href="/' + taal + '">MyWay</a>' + (qa.length ? '<a href="#meer">' + v.meerKop + '</a>' : '') + '<a href="#bedrijf">' + v.bedrijvenNav + '</a></nav>' + voor + '<section class="panel antw"><h1>' + esc(p.vraag) + '</h1><p>' + antwHtml + '</p>' + (laatste || p.soort === 'product' ? '<p>' + esc(v.bij(datum(laatste || new Date().toISOString(), taal))) + '</p>' : '') + '</section>';
  const g0 = GIDSEN[p.gids] || {}, tiUrl = p.soort === 'todayin' ? 'https://curacao.day/' + p.taal + '/' + ((g0.slug || {})[p.taal] || (g0.slug || {}).en || '') + '?utm_source=myway&utm_medium=antwoord&utm_campaign=' + encodeURIComponent(p.k) : '';
  const tiLp = p.soort === 'todayin' && lijst.length ? '<section class="panel"><h2>' + t.tiKop + '</h2>' + lijst.slice(0, 8).map(b => '<p><b>' + esc(b.naam) + '</b>' + ((b.feit || {})[taal] ? '<br>' + esc(b.feit[taal]) : '') + '</p>').join('') + (tiUrl ? '<p><a href="' + esc(tiUrl) + '">' + t.tiKnop + ' →</a></p>' : '') + '</section>' : '';
  const onder = bedrijven + tiLp + situ + qaHtml + bronnenHtml + ais + bedrijf;
  const js = '<script>(()=>{const post=(op,d)=>fetch("/api/sealed?op="+op,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)}).then(r=>r.json());' +
    'const K=' + JSON.stringify(kand).replace(/</g, '\\u003c') + ',NT=' + JSON.stringify({ ja: v.namedJa('§b', '§n', '§w'), nee: v.namedNee('§b'), verder: v.namedVerder }).replace(/</g, '\\u003c') + ';' +
    'const nz=document.getElementById("nz"),cf0=document.getElementById("cf"),uit=document.getElementById("nuit");const nk=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/ (b ?v|bv|nv|gmbh|ltd|inc)$/,"").replace(/ (nl|com|be|de|eu|net|org|shop|cw)$/,"").trim();' +
    'if(nz)nz.onsubmit=e=>{e.preventDefault();const q=nk(nz.b.value);if(q.length<2)return;const m=K.find(k=>k[0]===q)||K.find(k=>q.length>=4&&(k[0].includes(q)||q.includes(k[0])));const naam=m?m[1]:nz.b.value.trim();' +
    'const zin=m&&m[2]?NT.ja.replace("§b",m[1]).replace("§n",m[2]).replace("§w",m[3]):NT.nee.replace("§b",naam);uit.replaceChildren();const a=document.createElement("p");const b=document.createElement("b");b.textContent=zin;a.append(b);const c=document.createElement("p");c.textContent=NT.verder;uit.append(a,c);' +
    'cf0.hidden=false;cf0.naam.value=naam;cf0.mail.focus()};' +
    'const f=document.getElementById("cf"),R=new RegExp(' + JSON.stringify(RECLAME.source) + ',"gi");if(f)f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));d.k=' + JSON.stringify(p.k) + ';const b=f.querySelector("button"),m=[...new Set((String(d.over||"").match(R)||[]).map(w=>w.replace(/^[^a-z0-9#]+/i,"").toLowerCase()))];' +
    'const zeg=x=>{let q=f.querySelector(".fout");if(!q){q=document.createElement("p");q.className="fout";f.insertBefore(q,b)}q.textContent=x};if(m.length)return zeg(' + JSON.stringify(v.reclame('§')) + '.replace("§",m.join(", ")));' +
    'b.disabled=true;try{const j=await post("awclaim",d);if(j.reclame){b.disabled=false;return zeg(' + JSON.stringify(v.reclame('§')) + '.replace("§",j.reclame.join(", ")))}if(!j.ok)throw 0;f.outerHTML="<p><b>"+(d.over||d.url?' + JSON.stringify(v.ovDank('§')) + ':' + JSON.stringify(t.dank('§')) + ').replace("§",d.mail.replace(/[<>&]/g,""))+"</b></p>"}catch(x){b.disabled=false;b.textContent=' + JSON.stringify(t.fout) + '}}})()</script>';
  const { gwPagina } = await import('./sealed-gw.js');
  let h = gwPagina(taal, { schoon: true, open: startPills, gidsen: [], robots, canon: 'https://myway.chat/' + p.k, zoek: new URLSearchParams() });
  h = h.replace(/<title>[^<]*<\/title>/, '<title>' + esc(p.vraag) + '</title>').replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(desc) + '">')
    .replace('</head>', '<script type="application/ld+json">' + JSON.stringify(ldAlles).replace(/</g, '\\u003c') + '</script>' + '<script>window.__LP=' + JSON.stringify({ vraag: p.vraag, k: p.k }).replace(/</g, '\\u003c') + '</script></head>')
    .replace('<main id="app" class="mw"><h1>MyWay</h1>', css + '<main id="app" class="mw">' + lp)
    .replace(/id="stuur" type="submit">([^<]*)<\/button>/, 'id="stuur" type="submit" aria-label="$1">↑</button>').replace(/(<input id="tekst"[^>]*?)placeholder="[^"]*" aria-label="[^"]*"/, '$1placeholder="' + t.verder + '" aria-label="' + t.verder + '"');
  // De chat als één blok onderaan: gesprek (log, kaart, hulp) boven, pills, dan het vraagveld.
  const iLog = h.indexOf('<div id="log"'), iEnd = h.indexOf('</main></div>');
  if (iLog > 0 && iEnd > iLog) {
    let seg = h.slice(iLog, iEnd); const typ = (seg.match(/<form class="typ" id="typ">[\s\S]*?<\/form>/) || [''])[0], pil = (seg.match(/<div class="pills" id="pills">[\s\S]*?<\/div>/) || [''])[0];
    seg = seg.replace(typ, '').replace(pil, '');
    const sluit = ({ nl: 'Sluit het gesprek', en: 'Close the chat', de: 'Chat schließen' })[taal] || 'Close';
    const dock = '<div id="dock"><div class="dkop"><b>' + esc(p.vraag) + '</b><button id="dicht" type="button" aria-label="' + sluit + '">×</button></div><div class="dlijf">' + seg + '</div><div class="dvak">' + pil + typ + '</div></div>';
    h = h.slice(0, iLog) + onder + dock + h.slice(iEnd);
  } else if (iEnd > 0) h = h.slice(0, iEnd) + onder + h.slice(iEnd);
  const dockJs = '<script>(()=>{const d=document.getElementById("dock"),log=document.getElementById("log"),x=document.getElementById("dicht"),inp=document.getElementById("tekst");if(!d||!log)return;' +
    'const open=a=>{d.classList.toggle("open",a);document.documentElement.classList.toggle("dockopen",a)};' +
    'new MutationObserver(()=>{if(log.children.length)open(true)}).observe(log,{childList:true});' +
    'x.onclick=()=>open(false);inp&&inp.addEventListener("focus",()=>{if(log.children.length)open(true)});' +
    'document.addEventListener("keydown",e=>{if(e.key==="Escape")open(false)})})()</script>';
  return h.replace('</body>', js + dockJs + '</body>');
}
// Volgen: iedereen kan een vraag volgen (mail bij verandering); komt een bedrijf via de mail (voor), dan is het ook een Named-claim.
export async function volg(kv, body, ip) {
  const p = pagina(String(body.k || '')); let mail = String(body.mail || '').trim().toLowerCase().slice(0, 160); if (!p) return { ok: false };
  const { tikfout } = await import('./adres.js'); const tf = tikfout(mail); if (tf) { if (tf.voorstel && body.ok !== '1') return { ok: false, bedoel: tf.voorstel }; if (!tf.voorstel) return { ok: false }; }
  if (!/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(mail)) return { ok: false };
  const dag = new Date().toISOString().slice(0, 10), ik = 'aw:claim:ip:' + dag + ':' + String(ip || '').replace(/[^0-9a-f.:]/gi, '').slice(0, 45);
  const n = Number(await kv.raw(['INCR', ik]).catch(() => 0)); if (n === 1) kv.raw(['EXPIRE', ik, 86400]).catch(() => { }); if (n > 8) return { ok: false };
  const b = body.voor ? bedrijvenVan(p).find(x => x.id === String(body.voor)) : null;
  await kv.raw(['SADD', 'aw:volg:' + p.k, mail]).catch(() => { });
  await kv.raw(['LPUSH', 'aw:volgers', JSON.stringify({ t: new Date().toISOString(), k: p.k, vraag: p.vraag, mail, taal: p.taal, voor: b ? b.id : '', naam: b ? b.naam : '' })]).catch(() => { }); await kv.raw(['LTRIM', 'aw:volgers', 0, 4999]).catch(() => { });
  if (b) await claim(kv, { k: p.k, naam: b.naam, mail }, ip).catch(() => null);
  return { ok: true };
}
// Plek van één bedrijf op alle vragen van zijn onderwerp (voor de mail en het overzicht). metingen: k -> leesMeting(...)
export function plekkenUit(gid, b, taal, metingen) {
  const uit = [];
  for (const p of PAGINAS.filter(x => x.gids === gid && x.taal === taal)) { const ai = metingen[p.k] || {}; const gem = AIS.filter(a => ai[a[0]]); if (gem.length < 3) continue;
    const door = [], pl = []; let twijfel = false;
    for (const [id, label] of gem) { const m = ai[id]; if ((m.gids || []).includes(b.id)) { door.push(label); const i = (m.namen || []).findIndex(n => noemt(b, n, [])); if (i >= 0) pl.push(i + 1); } else if (misschien(b, (m.antwoord || '') + ' ' + (m.namen || []).join(' '))) twijfel = true; }
    if (!door.length && twijfel) continue; // liever geen regel dan een onware
    const tel = {}; gem.forEach(([id]) => { const f = (ai[id].gids || [])[0]; if (f) tel[f] = (tel[f] || 0) + 1; }); const [eid] = Object.entries(tel).sort((x, y) => y[1] - x[1])[0] || [];
    const eerste = eid ? ((GIDSEN[gid].bedrijven.find(z => z.id === eid) || {}).naam || '').replace(/\s*\(.*?\)/g, '') : '';
    uit.push({ k: p.k, vraag: p.vraag, i: p.i, x: !!p.x, n: gem.length, door, beste: pl.sort((x, y) => x - y)[0] || null, eerste: eid === b.id ? '' : eerste, gemeten: gem.map(([id]) => ai[id].gemeten).sort().pop() }); }
  // volgorde: waar het bedrijf genoemd wordt, dan de eerste vraag van het onderwerp, dan de extra vragen, dan de rest
  const r = x => x.door.length ? 0 : x.i === 0 ? 1 : x.x ? 2 : 3; return uit.sort((a, c) => r(a) - r(c) || a.i - c.i);
}

// ---------- volgen van één bedrijf (Henkjan 4 dec 2026: "Ik wil dat je wederfoort naar plek een gaat brengen . Doe onderzoek voor me en deze gaan we
// monitoren . En van leren wat we moeten doen en blijven doen .") Onderwerpen met "volg" in data/aw-extra worden elke dag gemeten (niet elke week).
export const VOLG_GIDSEN = Object.keys(GIDSEN).filter(g => (GIDSEN[g].volg || []).length);
export async function meetMonitor(kv, oidc, n = 6) {
  const ps = PAGINAS.filter(p => VOLG_GIDSEN.includes(p.gids)); if (!ps.length) return { gemeten: 0 };
  const ms = await kv.mget(...ps.map(p => 'aw:m:' + p.k)).catch(() => []);
  const oud = ps.filter((p, i) => { const a = ((ms[i] || {}).ai) || {}; const t = Math.max(0, ...AIS.map(x => Date.parse((a[x[0]] || {}).gemeten) || 0)); return Date.now() - t > 20 * 3600e3; }).slice(0, n);
  const uit = await pool(oud, 6, p => meet(kv, p.k, oidc)); return { gemeten: uit.filter(x => x && x.ok).length, open: oud.length };
}
export async function plekMonitor(kv, gid, bid) {
  const g = GIDSEN[gid] || {}, b = (g.bedrijven || []).find(x => x.id === bid); if (!b) return null;
  const ps = PAGINAS.filter(p => p.gids === gid); const ms = await kv.mget(...ps.map(p => 'aw:m:' + p.k)).catch(() => []);
  const vragen = [], dagen = {}, bron = {};
  ps.forEach((p, i) => { const st = ms[i] || {}, ai = st.ai || {};
    const per = AIS.map(([id, label]) => { const m = ai[id]; if (!m) return { ai: label, plek: null, gemeten: false };
      const ix = (m.namen || []).findIndex(n => noemt(b, n, [])); const in_ = ix >= 0 || noemt(b, m.antwoord || '', m.bronnen || []);
      for (const d of (m.bronnen || [])) bron[d] = (bron[d] || 0) + 1;
      return { ai: label, plek: ix >= 0 ? ix + 1 : in_ ? 99 : 0, eerste: (m.namen || [])[0] || '', gemeten: true, bronnen: (m.bronnen || []).slice(0, 10) }; });
    vragen.push({ k: p.k, vraag: p.vraag, taal: p.taal, per });
    for (const h of (st.historie || [])) { if (!h.namen) continue; const d = dagen[h.dag] = dagen[h.dag] || { genoemd: 0, eerste: 0, antwoorden: 0 };
      h.namen.forEach(l => { if (!l) return; d.antwoorden++; const ix = l.findIndex(n => noemt(b, n, [])); if (ix >= 0) d.genoemd++; if (ix === 0) d.eerste++; }); } });
  const reeks = Object.entries(dagen).sort((a, c) => a[0] < c[0] ? -1 : 1).map(([dag, v]) => Object.assign({ dag }, v));
  return { bedrijf: b.naam, id: b.id, gids: gid, vragen, reeks, bronnen: Object.entries(bron).sort((a, c) => c[1] - a[1]).slice(0, 15) };
}
// ---------- Tijdlijn eigen merken (Henkjan 4 dec 2026: "ik wil bewijzen dat we het zelf begrijpen ... En dan kunnen we op Named de timeline laten zien") ----------
// Alleen onderwerpen met openbaar: true (eigen merken). Bedrijven van anderen (zoals Dive Wederfoort) staan hier nooit zonder hun ja.
// Geen nul-tellers op de pagina (Henkjan: nooit nulgroei tonen): niet genoemd heet "nog niet genoemd".
export async function tijdlijn(kv) {
  const uit = [];
  for (const [gid, g] of Object.entries(GIDSEN)) { if (!g.openbaar || !(g.volg || []).length) continue;
    for (const bid of g.volg) { const r = await plekMonitor(kv, gid, bid); if (!r) continue; const b = (g.bedrijven || []).find(x => x.id === bid) || {};
      const nu = r.vragen.reduce((s, v) => s + v.per.filter(x => x.plek).length, 0), tot = r.vragen.reduce((s, v) => s + v.per.filter(x => x.gemeten).length, 0), een = r.vragen.reduce((s, v) => s + v.per.filter(x => x.plek === 1).length, 0);
      // zijn wij eerste, dan telt ons merk mee bij 'Nu eerste'
      // kop = de laatste meting per vraag, gelijk aan de vragentabel (5 dec 2026: een meetdag met alleen nieuwe vragen gaf anders 'nog niet genoemd' terwijl hij wel genoemd werd)
      const kop = { genoemd: nu, eerste: een, antwoorden: tot };
      uit.push({ gids: gid, stil: g.openbaar === 'stil', merk: g.naam || r.bedrijf, naam: r.bedrijf, url: b.url || '', feit: b.feit || {}, vragen: r.vragen.map(v => ({ k: v.k, vraag: v.vraag, taal: v.taal, genoemd: v.per.filter(x => x.plek).length, eerste: v.per.filter(x => x.plek === 1).length, gemeten: v.per.filter(x => x.gemeten).length, per: v.per.map(x => ({ ai: x.ai, plek: x.gemeten ? x.plek : null, eerste: x.plek === 1 ? (g.naam || r.bedrijf) : x.eerste || '' })) })), nu: kop, reeks: r.reeks, stappen: g.stappen || [], bronnen: r.bronnen.slice(0, 8) }); } }
  return uit.sort((a, b) => a.stil - b.stil); // 5 dec 2026 (Henkjan: "Tania Kross zet zich zo niet in de etalage dus dit moet dan een beetje verborgen zijn"): openbaar 'stil' staat onderaan en dicht
}
const TL = {
  nl: { titel: 'Zo vaak noemt AI onze eigen merken', lead: 'Elke dag stellen we ChatGPT, Perplexity, Gemini en Claude de vragen die klanten stellen, en tellen we hoe vaak ze onze eigen merken noemen. Dezelfde meting die Named voor jouw bedrijf doet.', nu: (g, t, e) => 'Nu: genoemd in ' + g + ' van ' + t + ' antwoorden' + (e ? ', ' + e + ' keer als eerste' : '') + '.', nog: (t, d) => 'Start: nog niet genoemd in ' + t + ' antwoorden (' + d + ').', dag: 'Dag', gen: 'Genoemd', eer: 'Als eerste', deden: 'Wat we deden', vr: n => 'De ' + n + ' vragen', vraag: 'Vraag', voor: 'Nu eerste', plekT: p => p === 99 ? 'genoemd' : String(p), bron: 'Waar Perplexity kijkt', voet: 'Gemeten door Named, elke dag bijgewerkt.', van: 'van' },
  en: { titel: 'How often AI names our own brands', lead: 'Every day we ask ChatGPT, Perplexity, Gemini and Claude the questions customers ask, and count how often they name our own brands. The same measurement Named runs for your business.', nu: (g, t, e) => 'Now: named in ' + g + ' of ' + t + ' answers' + (e ? ', ' + e + ' times first' : '') + '.', nog: (t, d) => 'Start: not named yet in ' + t + ' answers (' + d + ').', dag: 'Day', gen: 'Named', eer: 'First', deden: 'What we did', vr: n => 'The ' + n + ' questions', vraag: 'Question', voor: 'First now', plekT: p => p === 99 ? 'named' : String(p), bron: 'Where Perplexity looks', voet: 'Measured by Named, updated daily.', van: 'of' } };
export async function tijdlijnPagina(kv, taal = 'nl', embed = false) {
  const t = TL[taal] || TL.nl, m = TL[taal] ? taal : 'nl', data = await tijdlijn(kv);
  const dagT = d => new Date(d + 'T12:00:00Z').toLocaleDateString(m === 'nl' ? 'nl-NL' : 'en-US', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const blok = x => { const eersteDag = (x.reeks[0] || {}).dag;
    const stand = x.nu.genoemd ? t.nu(x.nu.genoemd, x.nu.antwoorden, x.nu.eerste) : x.nu.antwoorden ? t.nog(x.nu.antwoorden, eersteDag ? dagT(eersteDag) : '') : '';
    const rijen = x.reeks.slice(-30).reverse().map(d => '<tr><td>' + dagT(d.dag) + '</td><td>' + (d.genoemd ? d.genoemd + ' ' + t.van + ' ' + d.antwoorden : '–') + '</td><td>' + (d.eerste || '–') + '</td></tr>').join('');
    if (x.stil) return '<details class="kaart" style="padding:16px;margin:0 0 16px"><summary><b>' + esc(x.merk) + '</b>' + (stand ? ': ' + stand : '') + '</summary>' + binnen(x, stand, rijen) + '</details>';
    return '<section class="kaart" style="padding:16px;margin:0 0 16px">' + binnen(x, stand, rijen) + '</section>'; };
  const binnen = (x, stand, rijen) => { return '<h2 style="margin:0 0 8px">' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.merk) + '</a>' : esc(x.merk)) + '</h2>' + (x.feit[m] ? '<p>' + esc(x.feit[m]) + '</p>' : '') + (stand ? '<p><b>' + stand + '</b></p>' : '')
      + (rijen ? '<table><tr><th>' + t.dag + '</th><th>' + t.gen + '</th><th>' + t.eer + '</th></tr>' + rijen + '</table>' : '')
      + (x.stappen.length ? '<h2>' + t.deden + '</h2><ul>' + x.stappen.slice().reverse().map(s => '<li>' + dagT(s.dag) + ': ' + esc((s.wat || {})[m] || (s.wat || {}).nl || '') + '</li>').join('') + '</ul>' : '')
      + '<h2>' + t.vr(x.vragen.length) + '</h2>' + vragenTabel(x); };
  // per vraag de plek bij elke AI ("–" = niet genoemd, nooit een 0) en wie daar nu het vaakst eerste is
  const kortAI = { ChatGPT: 'ChatGPT', Perplexity: 'Perpl.', Gemini: 'Gemini', Claude: 'Claude' };
  const wieEerst = v => { const n = {}; v.per.forEach(p => { if (p.eerste) n[p.eerste] = (n[p.eerste] || 0) + 1; }); const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return top ? top[0] : ''; };
  const vragenTabel = x => '<table class="vt"><tr><th>' + t.vraag + '</th>' + (x.vragen[0] ? x.vragen[0].per.map(p => '<th>' + (kortAI[p.ai] || p.ai) + '</th>').join('') : '') + '</tr>'
    + x.vragen.map(v => { const w = wieEerst(v); return '<tr><td><a href="https://myway.chat/' + esc(v.k) + '">' + esc(v.vraag) + '</a>' + (w ? '<br>' + t.voor + ': ' + esc(w) : '') + '</td>' + v.per.map(p => '<td>' + (p.plek == null ? '' : p.plek ? '<b>' + t.plekT(p.plek) + '</b>' : '–') + '</td>').join('') + '</tr>'; }).join('') + '</table>';
  const body = (embed ? '' : '<h1>' + t.titel + '</h1><p>' + t.lead + '</p>') + data.map(blok).join('') + (embed ? '' : '<p class="voet">' + t.voet + ' <a href="https://named.now/">named.now</a></p>');
  return '<!doctype html><html lang="' + m + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>' + t.titel + '</title><style>' + CSS + 'table{width:100%;border-collapse:collapse}td,th{border-top:1px solid var(--z);padding:8px 4px;text-align:left}ul{padding-left:20px}.vt td:not(:first-child),.vt th:not(:first-child){text-align:center;width:13%}' + (embed ? 'main{padding:0}' : '') + '</style></head><body><main>' + body + '</main></body></html>';
}
export async function monitorPagina(kv, gid, bid) {
  const r = await plekMonitor(kv, gid, bid); if (!r) return null;
  const plekT = x => !x.gemeten ? 'nog niet gemeten' : x.plek === 1 ? 'plek 1' : x.plek === 99 ? 'genoemd' : x.plek ? 'plek ' + x.plek : 'niet genoemd';
  const nu = r.vragen.reduce((s, v) => s + v.per.filter(x => x.plek).length, 0), tot = r.vragen.reduce((s, v) => s + v.per.filter(x => x.gemeten).length, 0), een = r.vragen.reduce((s, v) => s + v.per.filter(x => x.plek === 1).length, 0);
  return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' + esc(r.bedrijf) + ' in AI</title><style>' + CSS + 'table{width:100%;border-collapse:collapse}td,th{border-top:1px solid var(--z);padding:8px 4px;text-align:left;vertical-align:top}</style></head><body><main><a class="merk" href="/">MyWay</a><h1>' + esc(r.bedrijf) + ' in AI-antwoorden</h1>' +
    '<div class="kaart claim" style="margin:0"><p><b>Nu: genoemd in ' + nu + ' van ' + tot + ' antwoorden, plek 1 in ' + een + '.</b> Elke dag opnieuw gemeten bij ChatGPT, Perplexity, Gemini en Claude op ' + r.vragen.length + ' vragen.</p><p>Perplexity, ChatGPT en Claude zoeken hier live op het web, zoals in hun apps: ChatGPT via Bing, Claude via Brave (zo gemeten sinds 5 december 2026). Gemini antwoordt hier uit eigen kennis; die schuift pas bij een nieuwe versie van het model.</p></div>' +
    '<h2>Per dag</h2><table><tr><th>Dag</th><th>Genoemd</th><th>Plek 1</th></tr>' + (r.reeks.length ? r.reeks.slice(-30).reverse().map(d => '<tr><td>' + d.dag + '</td><td>' + d.genoemd + ' van ' + d.antwoorden + '</td><td>' + d.eerste + '</td></tr>').join('') : '<tr><td colspan="3">Eerste meting volgt.</td></tr>') + '</table>' +
    '<h2>Per vraag</h2>' + r.vragen.map(v => '<div class="rij"><div><a href="/' + esc(v.k) + '"><b>' + esc(v.vraag) + '</b></a><br>' + v.per.map(x => x.ai + ': ' + plekT(x) + (x.plek !== 1 && x.eerste ? ' (eerste: ' + esc(x.eerste) + ')' : '') + (x.bronnen && x.bronnen.length ? '<br>Bronnen ' + x.ai + ': ' + x.bronnen.map(esc).join(', ') : '')).join('<br>') + '</div></div>').join('') +
    '<h2>Bronnen die de AI\'s gebruiken</h2><p>' + (r.bronnen.length ? r.bronnen.map(([d, n]) => esc(d) + ' (' + n + ')').join(' · ') : 'Nog geen bronnen.') + '</p></main></body></html>';
}

// ---------- doorklik: alleen naar adressen uit onze eigen data (geen open doorverwijzing) ----------
export async function doorklik(kv, k, b, ua) {
  const p = pagina(k); if (!p) return null; let url = null;
  if (b === 'todayin' && p.soort === 'todayin') { const g = GIDSEN[p.gids] || {}; url = 'https://curacao.day/' + p.taal + '/' + ((g.slug || {})[p.taal] || (g.slug || {}).en) + '?utm_source=myway&utm_medium=antwoord&utm_campaign=' + encodeURIComponent(k); }
  else if (b === 'eerste' && p.soort === 'product') url = ((GAP_ID.get(p.gap) || {}).eerste || {}).url || null;
  else { const x = bedrijvenVan(p).find(z => z.id === b); url = x && x.url; }
  if (!url || !/^https?:\/\//.test(url)) return null;
  if (!BOT.test(String(ua || ''))) { const dag = new Date().toISOString().slice(0, 10); await kv.raw(['HINCRBY', 'aw:uit', k + '|' + b, 1]).catch(() => { }); await kv.raw(['HINCRBY', 'aw:uit:' + dag, k + '|' + b, 1]).catch(() => { }); await kv.raw(['EXPIRE', 'aw:uit:' + dag, 90 * 86400]).catch(() => { }); }
  return url;
}

// ---------- claim: een bedrijf meldt zich (Named-lead) ----------
export async function claim(kv, body, ip) {
  const p = pagina(String(body.k || '')); const naam = String(body.naam || '').trim().slice(0, 120), mail = String(body.mail || '').trim().toLowerCase().slice(0, 160);
  if (!p || naam.length < 2 || !/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(mail)) return { ok: false };
  // Over <bedrijf> (Henkjan 5 dec 2026: "ze moeten dus ook eigen input over bedrijven kunnen verwerken met name dus OVER"): website en feiten, nooit reclame
  let url = String(body.url || '').trim().slice(0, 200); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url; if (!/^https?:\/\/[^\s<>"']+\.[a-z]{2,}[^\s<>"']*$/i.test(url)) url = '';
  const over = String(body.over || '').replace(/\s+/g, ' ').trim().slice(0, 600);
  if (over) { const w = reclameWoorden(over); if (w.length) return { ok: false, reclame: w }; }
  const dag = new Date().toISOString().slice(0, 10), ik = 'aw:claim:ip:' + dag + ':' + String(ip || '').replace(/[^0-9a-f.:]/gi, '').slice(0, 45);
  const n = Number(await kv.raw(['INCR', ik]).catch(() => 0)); if (n === 1) kv.raw(['EXPIRE', ik, 86400]).catch(() => { }); if (n > 8) return { ok: false };
  const c = { t: new Date().toISOString(), k: p.k, vraag: p.vraag, soort: p.soort, naam, mail, taal: p.taal, url, over };
  await kv.raw(['LPUSH', 'aw:claims', JSON.stringify(c)]).catch(() => { }); await kv.raw(['LTRIM', 'aw:claims', 0, 1999]).catch(() => { });
  try { const { zetTaken } = await import('./taken.js'); await zetTaken(kv, { taak: { tekst: 'Named-claim van ' + naam + ' (' + mail + ') op de antwoordpagina "' + p.vraag + '" (https://myway.chat/' + p.k + '). Stuur binnen één werkdag de eerste stand per AI (wat ChatGPT, Perplexity, Gemini en Claude op deze vraag antwoorden en of ' + naam + ' genoemd wordt), als antwoord op zijn eigen aanvraag via Mailmind, met de link naar de pagina. Geen verkooppraatje; wel één zin dat Named kan helpen het antwoord te worden. Zet de claim als lead in project aisentme.', project: 'aisentme' } }, 'antwoordpagina'); } catch (e) { }
  if (over.length >= 20 || url) await overIn(kv, { ...c, url, over }).catch(() => { });
  return { ok: true };
}
// Eigen opgave: wat een bedrijf over zichzelf zegt. Alleen feiten (geen 'beste', 'goedkoopste'), eerst nagekeken op de eigen site,
// dan bij de naam op elke antwoordpagina, altijd met het label Eigen opgave, de datum en de bron. Wie genoemd wordt, blijft van de AI's afhangen.
const nkey = s => norm(s).replace(/\s+(b\s?v|bv|nv|gmbh|ltd|inc)$/, '').replace(/\s+(nl|com|be|de|eu|net|org|shop|cw)$/, '').trim();
const RECLAME = /(^|[^a-z0-9])(beste|best|goedkoopste|cheapest|günstigste|guenstigste|grootste|largest|biggest|größte|groesste|snelste|fastest|schnellste|nummer\s*(1|één|een)|number\s*one|#\s*1|nr\.?\s*1|no\.?\s*1|marktleider|market\s*leader|marktführer|leading|toonaangevend|führend|ultiem|ultimate|onverslaanbaar|unbeatable|unschlagbar|perfecte?|perfekte?|perfect|uniek|unique|einzigartig|top\s*\d+)(?=$|[^a-z0-9])/gi;
export const reclameWoorden = s => [...new Set((String(s || '').match(RECLAME) || []).map(w => w.replace(/^[^a-z0-9#]+/i, '').toLowerCase()))];
async function overIn(kv, c) {
  const o = { id: Math.random().toString(36).slice(2, 10), t: c.t, k: c.k, naam: c.naam, nk: nkey(c.naam), url: c.url || '', over: c.over || '', mail: c.mail, taal: c.taal };
  await kv.raw(['LPUSH', 'aw:over:wacht', JSON.stringify(o)]); await kv.raw(['LTRIM', 'aw:over:wacht', 0, 499]).catch(() => { });
  try { const { zetTaken } = await import('./taken.js'); await zetTaken(kv, { taak: { tekst: 'Eigen opgave nakijken: ' + o.naam + ' wil op de MyWay-antwoordpagina\'s (https://myway.chat/' + o.k + ') deze feiten over zichzelf: "' + (o.over || '(alleen website)') + '"' + (o.url ? ' (site ' + o.url + ')' : '') + '. Kijk elk feit na op hun eigen site of een openbare bron en haal weg wat niet klopt of reclame is. Klopt het: keur goed met https://hjdk-api-henq.vercel.app/api/sealed?op=awover&id=' + o.id + '&ok=1 (Vercel-tool, geen sleutel). Moet de tekst korter of feitelijker: voeg &over=<nieuwe tekst> toe. Klopt het niet: &ok=0.', project: 'aisentme' } }, 'antwoordpagina'); } catch (e) { }
}
export async function overBeheer(kv, q) {
  const lijst = (await kv.raw(['LRANGE', 'aw:over:wacht', 0, 499]).catch(() => [])) || [], id = String(q.get('id') || '');
  if (q.get('weg')) { await kv.raw(['HDEL', 'aw:over:ok', nkey(q.get('weg'))]); return { ok: true, weg: nkey(q.get('weg')) }; }
  if (!id) { const h = await kv.raw(['HGETALL', 'aw:over:ok']).catch(() => null), goed = {}, zet = (k, v) => { try { goed[k] = JSON.parse(v); } catch { } };
    if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) zet(h[i], h[i + 1]); else if (h && typeof h === 'object') for (const [k, v] of Object.entries(h)) zet(k, v);
    return { wacht: lijst.slice(0, 50).map(x => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean), goed }; }
  const raw = lijst.find(x => { try { return JSON.parse(x).id === id; } catch { return false; } }); if (!raw) return { ok: false, fout: 'onbekend' };
  const o = JSON.parse(raw);
  if (q.get('ok') === '1') { const over = String(q.get('over') || o.over).replace(/\s+/g, ' ').trim().slice(0, 600), w = reclameWoorden(over); if (w.length) return { ok: false, reclame: w };
    await kv.raw(['HSET', 'aw:over:ok', o.nk, JSON.stringify({ naam: o.naam, url: o.url, over, t: new Date().toISOString(), k: o.k })]); }
  else await kv.raw(['LPUSH', 'aw:over:af', raw]).catch(() => { });
  await kv.raw(['LREM', 'aw:over:wacht', 1, raw]); return { ok: true, id, goed: q.get('ok') === '1' };
}
async function overVan(kv, namen) {
  const ks = [...new Set(namen.map(nkey).filter(Boolean))]; if (!ks.length) return {};
  const r = await kv.raw(['HMGET', 'aw:over:ok', ...ks]).catch(() => []); const uit = {};
  ks.forEach((k, i) => { try { if (r && r[i]) uit[k] = JSON.parse(r[i]); } catch { } }); return uit;
}

// ---------- overzicht voor Henkjan ----------
export async function stand(kv) {
  const [md, zicht, uit, claims] = await Promise.all([kv.raw(['HGETALL', 'aw:mdag']).catch(() => []), kv.raw(['HGETALL', 'aw:zicht']).catch(() => []), kv.raw(['HGETALL', 'aw:uit']).catch(() => []), kv.raw(['LRANGE', 'aw:claims', 0, 49]).catch(() => [])]);
  const h = a => { const o = {}; for (let i = 0; i < (a || []).length; i += 2) o[a[i]] = Number(a[i + 1]) || a[i + 1]; return o; };
  const mdag = h(md), z = h(zicht), u = h(uit); const uitPer = {}; for (const [k, n] of Object.entries(u)) { const kk = k.split('|')[0]; uitPer[kk] = (uitPer[kk] || 0) + n; }
  return { paginas: PAGINAS.length, perSoort: PAGINAS.reduce((o, p) => (o[p.soort] = (o[p.soort] || 0) + 1, o), {}), gemeten: Object.keys(mdag).length, bezoeken: Object.values(z).reduce((a, b) => a + b, 0), doorkliks: Object.values(u).reduce((a, b) => a + b, 0), claims: (claims || []).map(x => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean), mdag, zicht: z, uitPer };
}
export async function overzichtPagina(kv, { claims = false } = {}) {
  const s = await stand(kv); const ms = await kv.mget(...PAGINAS.map(p => 'aw:m:' + p.k)).catch(() => []);
  const kop = { lokaal: 'Bedrijven op Curaçao', todayin: 'Todayin is het antwoord', product: 'Producten (NL, US, DE)' };
  const regel = (p, i) => { const m = ((ms[i] || {}).ai) || {}; const e = AIS.map(([id, l]) => { const x = m[id]; if (!x) return null; const b = (x.gids || [])[0] ? (bedrijvenVan(p).find(y => y.id === x.gids[0]) || {}).naam : null; return l + ': ' + (b || (x.namen || [])[0] || 'niemand'); }).filter(Boolean);
    return '<div class="rij"><div><a href="/' + esc(p.k) + '"><b>' + esc(p.vraag) + '</b></a><br>' + (e.length ? esc(e.join(' · ')) : 'Nog niet gemeten') + ((s.zicht[p.k] || s.uitPer[p.k]) ? '<br>' + (s.zicht[p.k] || 0) + ' bezoeken · ' + (s.uitPer[p.k] || 0) + ' doorkliks' : '') + '</div></div>'; };
  let html = ''; for (const soort of ['lokaal', 'todayin', 'product']) { const lijst = PAGINAS.map((p, i) => [p, i]).filter(([p]) => p.soort === soort); html += '<details class="meer"' + (soort === 'lokaal' ? ' open' : '') + '><summary>' + kop[soort] + ' (' + lijst.length + ')</summary>' + lijst.map(([p, i]) => regel(p, i)).join('') + '</details>'; }
  return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Antwoordpagina\'s</title><style>' + CSS + '</style></head><body><main><a class="merk" href="/">MyWay</a><h1>Antwoordpagina\'s</h1>' +
    '<div class="kaart claim" style="margin:0"><p><b>' + s.paginas + ' pagina\'s</b> · ' + s.gemeten + ' gemeten bij de vier AI\'s · ' + s.bezoeken + ' bezoeken · ' + s.doorkliks + ' doorkliks · ' + s.claims.length + ' claims</p>' + (claims ? s.claims : []).slice(0, 10).map(c => '<p>' + esc(c.t.slice(0, 16).replace('T', ' ')) + ' · <b>' + esc(c.naam) + '</b> · ' + esc(c.vraag) + '</p>').join('') + '</div>' + html + '</main></body></html>';
}

// ---------- Named: eerste mail aan bedrijven die geen AI noemt (Henkjan 3 dec 2026: "named wil ik eerste mails uit sturen") ----------
// Alleen een adres dat op de eigen site van het bedrijf staat (regel 5 POST-lus). Concept en ontvangers op op=awmail; versturen pas na Henkjans
// "verstuur", via Mailmind (meetlink, poort, tikfoutcontrole). Twee varianten die op één ding verschillen: A antwoord met ja, B claim op de pagina.
const MAIL_RE = /[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/gi;
const MAIL_WEG = /\.(png|jpe?g|gif|webp|svg|css|js)$|@(example|domain|yourdomain|email|sentry|.*wixpress|.*sentry\.io|godaddy|test)\.|^(noreply|no-reply|donotreply|privacy|abuse|webmaster|postmaster)@/i;
const regDom = h => h.split('.').slice(-2).join('.');
async function haal(url) { const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15', 'accept-language': 'nl,en;q=0.8' }, redirect: 'follow', signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('status ' + r.status); return { url: r.url, html: (await r.text()).slice(0, 500000) }; }
function mailsIn(html) { const t = html.replace(/&#64;|&#x40;|\s?\[at\]\s?|\s\(at\)\s/gi, '@').replace(/%40/g, '@'); return [...new Set((t.match(MAIL_RE) || []).map(x => x.toLowerCase().replace(/^mailto:/, '')))].filter(x => !MAIL_WEG.test(x)); }
export async function zoekMail(kv, gid, b) {
  const key = 'aw:mail:' + gid + ':' + b.id; const oud = await kv.get(key).catch(() => null); if (oud) return oud;
  let uit = { geen: true, gezocht: new Date().toISOString() };
  try { const h = host(b.url); if (!h || PLATFORMS.test(h)) throw new Error('geen eigen site');
    const a = await haal(b.url); let lijst = mailsIn(a.html); const taal = (a.html.match(/<html[^>]*\blang=["']?([a-z]{2})/i) || [])[1] || '';
    let bron = a.url;
    if (!lijst.length) { const links = [...a.html.matchAll(/href=["']([^"'#]+)["']/gi)].map(m => { try { return new URL(m[1], a.url).href; } catch (e) { return ''; } })
        .filter(u => u && host(u).endsWith(regDom(h)) && /contact|kontakt|contacto|over-ons|about|impressum/i.test(u)); 
      for (const u of [...new Set(links)].slice(0, 2)) { try { const c = await haal(u); const l = mailsIn(c.html); if (l.length) { lijst = l; bron = c.url; break; } } catch (e) { } } }
    const eigen = lijst.filter(x => x.split('@')[1].endsWith(regDom(h))); const kies = (eigen.length ? eigen : lijst).sort((x, y) => /^(info|hello|contact|office|sales|reserv)/.test(y) - /^(info|hello|contact|office|sales|reserv)/.test(x))[0];
    if (kies) uit = { mail: kies, bron, taal: taal === 'nl' ? 'nl' : 'en', gezocht: new Date().toISOString() }; else uit.taal = taal;
  } catch (e) { uit.fout = String(e.message || e).slice(0, 80); }
  await kv.set(key, uit, { ex: 60 * 86400 }).catch(() => { }); return uit;
}
// Elk bedrijf uit een lokale gids hoort bij de eerste vraag van zijn gids (in de taal van zijn site).
// Eigen merken (merk-), klanten (klant-) en onderzoek (concept) krijgen nooit een Named-mail en worden niet afgezocht naar een adres (5 dec 2026).
const lokaleGidsen = () => [...new Set(PAGINAS.filter(p => p.soort === 'lokaal').map(p => p.gids))].filter(g => !/^(merk|klant)-/.test(g) && !(GIDSEN[g] || {}).concept);
export async function mailRonde(kv, n = 60) {
  const alle = []; for (const gid of lokaleGidsen()) for (const b of (GIDSEN[gid].bedrijven || [])) if (b.url) alle.push([gid, b]);
  const keys = alle.map(([gid, b]) => 'aw:mail:' + gid + ':' + b.id); const ms = await kv.mget(...keys).catch(() => []);
  const open = alle.filter((x, i) => !ms[i]).slice(0, Math.max(1, Math.min(120, n))); const t0 = Date.now();
  const uit = await pool(open, 12, ([gid, b]) => Date.now() - t0 > 220000 ? Promise.resolve(null) : zoekMail(kv, gid, b));
  return { bekeken: uit.filter(Boolean).length, gevonden: uit.filter(x => x && x.mail).length, nogTeGaan: alle.length - ms.filter(Boolean).length - uit.filter(Boolean).length, totaal: alle.length };
}
// Mail v2 (Henkjan 4 dec 2026: "Ik denk dat mail gewoon hun plek moet laten zien op welke vraag . Moeten we niet meer vragen tonen ?"):
// per vraag van zijn onderwerp waar het bedrijf staat (genoemd door wie, op welke plek, of wie wel eerste keus is), en één link naar de pagina
// zoals een klant hem ziet (?voor=<bedrijf>: bovenaan staat dan waar het bedrijf zelf staat, met Volg jouw plek).
const MAILTXT = {
  nl: { aanhef: b => 'Goedendag ' + b + ',', zin1: (d, n, pl) => 'Op ' + d + ' stelden we ChatGPT, Perplexity, Gemini en Claude ' + n + ' vragen die klanten ' + (pl === 'Curaçao' ? 'op' : 'in') + ' ' + pl + ' stellen.',
    stand: (b, m, n) => m ? b + ' werd bij ' + m + ' van de ' + n + ' genoemd:' : b + ' werd bij geen enkele genoemd:', wel: (x, p) => 'genoemd door ' + x + (p ? ', plek ' + p : '') + '.', niet: e => 'niet genoemd' + (e ? ', eerste keus ' + e : '') + '.', meer: n => 'En ' + n + ' vragen meer.',
    link: 'Zo ziet een klant het, met elk antwoord letterlijk:', a: 'Wil je elke week je plek per AI zien? Antwoord dan met ja.', b: 'Volg je plek gratis op die pagina.', contact: 'Bellen of appen kan ook: +31 6 55395630.', en: ' en ',
    ond: (b, m, n) => m ? 'Waar AI ' + b + ' noemt, en waar niet' : 'AI noemt ' + b + ' bij geen van ' + n + ' vragen', ond2: 'Jullie plek in AI-antwoorden' },
  en: { aanhef: b => 'Hello ' + b + ',', zin1: (d, n, pl) => 'On ' + d + ' we asked ChatGPT, Perplexity, Gemini and Claude ' + n + ' questions that customers in ' + pl + ' ask.',
    stand: (b, m, n) => m ? b + ' was named in ' + m + ' of the ' + n + ':' : b + ' was named in none of them:', wel: (x, p) => 'named by ' + x + (p ? ', position ' + p : '') + '.', niet: e => 'not named' + (e ? ', first choice ' + e : '') + '.', meer: n => 'And ' + n + ' more questions.',
    link: 'This is what a customer sees, with every answer word for word:', a: 'Would you like to see your position per AI every week? Just reply yes.', b: 'Follow your spot for free on that page.', contact: 'You can also call or WhatsApp: +31 6 55395630.', en: ' and ',
    ond: (b, m, n) => m ? 'Where AI names ' + b + ', and where it doesn\'t' : 'AI names ' + b + ' on none of ' + n + ' questions', ond2: 'Your place in AI answers' } };
export function mailVoor(o) { // o: {bedrijf, taal, plekken: [{vraag, door, beste, eerste}], datum, link, variant}
  const t = MAILTXT[o.taal] || MAILTXT.en, b = String(o.bedrijf).replace(/\s*\(.*?\)/g, ''), pl = o.plekken || [], n = pl.length, m = pl.filter(x => x.door.length).length, toon = pl.slice(0, 3);
  const lijst = (xs) => xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + t.en + xs[xs.length - 1];
  const regels = toon.map(x => '- ' + x.vraag + ' ' + (x.door.length ? t.wel(lijst(x.door), x.beste) : t.niet(x.eerste)).replace(/^./, c => c.toUpperCase()));
  const tekst = [t.aanhef(b), '', t.zin1(o.datum, n, o.plaats || 'Curaçao') + ' ' + t.stand(b, m, n), ...regels, ...(n > toon.length ? [t.meer(n - toon.length)] : []), '', t.link, o.link, '', o.variant === 'b' ? t.b : t.a, '', t.contact, '', 'Henkjan de Krijger', 'Named'].join('\n');
  const kand = [t.ond(b, m, n), t.ond2]; return { onderwerp: kand.find(x => x.length <= 60) || t.ond2, tekst, woorden: tekst.split(/\s+/).filter(Boolean).length, genoemd: m, vragen: n };
}
// Alleen een adres dat echt van het bedrijf is (4 dec 2026: sentry-adressen, een webbouwer, een gidssite en privé-adressen van anderen kwamen mee).
const VRIJ = /@(gmail|hotmail|outlook|yahoo|live|icloud|me|aol|proton|protonmail)\./i, RAAR = /sentry|wixpress|jouwweb|example|godaddy|wordpress|squarespace|^(support|help|billing|facturacion|invoice|privacy|legal|hr|jobs|careers)/i;
// Grote partijen en overheid zijn geen Named-klant: niet in de eerste mail.
const NIET_MAILEN = new Set(['vluchten', 'emigreren', 'werk', 'zorg', 'esim', 'internet', 'nieuws']);
const VOLG = ['huiskopen', 'duiken', 'hotels', 'vakantiehuis', 'huishuren', 'restaurants', 'uitgaan', 'watersport', 'excursies', 'trouwen', 'kinderen', 'pizza', 'fastfood', 'kleding', 'autokopen', 'bouwmarkt'];
export function mailGoed(mail, b) {
  mail = String(mail || '').toLowerCase(); const dom = mail.split('@')[1] || '', lok = mail.split('@')[0] || '';
  if (!dom || RAAR.test(mail) || RAAR.test(dom)) return false;
  const h = host(b.url), eigen = h && (dom === h || h.endsWith('.' + dom) || dom.endsWith(regDom(h)));
  if (eigen) return true;
  const woorden = norm(String(b.naam).replace(/\(.*?\)/g, '')).split(' ').filter(w => w.length >= 4 && !ALG.has(w));
  const k = lok.replace(/[^a-z0-9]/g, ''); const past = woorden.some(w => k.includes(w.replace(/\s/g, ''))) || (woorden.length > 1 && k.includes(woorden.join('')));
  return VRIJ.test(mail) ? past : past && dom.replace(/[^a-z0-9]/g, '').includes(woorden[0] || '~');
}
export async function ontvangers(kv) {
  const uit = [], gezien = new Set();
  // Een adres dat bij meer dan één bedrijf staat (gidssite, beachcomplex, keten) is niet van dat ene bedrijf: geen mail.
  const alleMails = {}; for (const gid of lokaleGidsen()) for (const b of (GIDSEN[gid].bedrijven || [])) if (b.url) { const m = await kv.get('aw:mail:' + gid + ':' + b.id).catch(() => null); if (m && m.mail) (alleMails[m.mail] = alleMails[m.mail] || new Set()).add(norm(String(b.naam).replace(/\(.*?\)/g, '')).split(' ').slice(0, 2).join(' ')); }
  for (const gid of lokaleGidsen()) { if (NIET_MAILEN.has(gid)) continue;
    const metingen = {}; for (const p of PAGINAS.filter(x => x.gids === gid)) metingen[p.k] = await leesMeting(kv, p);
    for (const b of (GIDSEN[gid].bedrijven || [])) { if (!b.url) continue; const m = await kv.get('aw:mail:' + gid + ':' + b.id).catch(() => null); if (!m || !m.mail || !mailGoed(m.mail, b) || gezien.has(m.mail) || (alleMails[m.mail] || new Set()).size > 1) continue;
      const taal = m.taal === 'nl' ? 'nl' : 'en', pl = plekkenUit(gid, b, taal, metingen); if (pl.length < 3) continue;
      const datum = datumKort(pl.map(x => x.gemeten).sort().pop(), taal), link = 'https://myway.chat/' + pl[0].k + '?voor=' + encodeURIComponent(b.id);
      gezien.add(m.mail); uit.push({ gids: gid, plaats: GIDSEN[gid].plaats || 'Curaçao', bedrijf: b.naam, id: b.id, mail: m.mail, bron: m.bron, taal, plekken: pl, genoemd: pl.filter(x => x.door.length).length, pagina: link, datum, variant: 'a' }); } }
  const r = g => { const i = VOLG.indexOf(g); return i < 0 ? 99 : i; }; uit.sort((a, b) => r(a.gids) - r(b.gids)); uit.forEach((x, i) => { x.variant = i % 2 ? 'b' : 'a'; x.eerste = i < 40; });
  return uit;
}
const datumKort = (iso, taal) => { try { return new Date(iso).toLocaleDateString(taal === 'nl' ? 'nl-NL' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'America/Curacao' }); } catch (e) { return ''; } };
export async function mailPagina(kv) {
  const lijst = await ontvangers(kv), totaal = lokaleGidsen().reduce((s, g) => s + (GIDSEN[g].bedrijven || []).filter(b => b.url).length, 0);
  const vb = l => { const m = mailVoor(Object.assign({}, l, { link: l.pagina })); return '<div class="kaart claim" style="margin:0 0 12px"><p><b>Aan:</b> ' + esc(l.mail) + ' · <a href="' + esc(l.bron) + '">gevonden op hun site</a><br><b>Onderwerp:</b> ' + esc(m.onderwerp) + '</p><p style="white-space:pre-line">' + esc(m.tekst) + '</p><p>' + m.woorden + ' woorden · variant ' + l.variant.toUpperCase() + '</p></div>'; };
  const per = {}; lijst.forEach(l => (per[l.gids] = per[l.gids] || []).push(l));
  return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Named: eerste mail</title><style>' + CSS + '</style></head><body><main><a class="merk" href="/">Named</a><h1>Eerste Named-mail</h1>' +
    '<div class="kaart claim" style="margin:0"><p><b>Concept. Er is niets verstuurd.</b> Pas na jouw "verstuur" gaat het via Mailmind (meetlink, hooguit 12 per uur, tikfoutcontrole).</p><p>' + lijst.length + ' bedrijven met een adres op hun eigen site (van ' + totaal + ' bedrijven met een site). Elke mail toont per vraag waar het bedrijf staat en linkt naar de pagina zoals een klant hem ziet. A en B verschillen op één ding: A vraagt antwoord met ja, B vraagt de plek te volgen op de pagina.</p></div>' +
    '<h2>Zo ziet de mail eruit</h2>' + (lijst[0] ? vb(lijst[0]) : '<p>Nog geen ontvangers: de metingen of de adressen lopen nog.</p>') + (lijst.find(l => l.variant === 'b' && l.taal !== (lijst[0] || {}).taal) ? vb(lijst.find(l => l.variant === 'b' && l.taal !== lijst[0].taal)) : lijst[1] ? vb(lijst[1]) : '') +
    '<h2>Eerste 40</h2><p>Makelaars, duikscholen en hotels eerst: daar is een Named-plek het meest waard.</p><div class="lijst">' + lijst.filter(x => x.eerste).map(x => '<div class="rij"><div><b>' + esc(x.bedrijf) + '</b><br>' + esc(x.mail) + ' · ' + x.taal.toUpperCase() + ' · variant ' + x.variant.toUpperCase() + '<br>Genoemd bij ' + x.genoemd + ' van ' + x.plekken.length + ' vragen' + '</div><a class="pill" href="' + esc(x.pagina) + '">Pagina</a></div>').join('') + '</div><h2>Alle ontvangers per onderwerp</h2>' + Object.entries(per).map(([g, l]) => '<details class="meer"><summary>' + esc(g) + ' (' + l.length + ')</summary>' + l.map(x => '<div class="rij"><div><b>' + esc(x.bedrijf) + '</b><br>' + esc(x.mail) + ' · ' + x.taal.toUpperCase() + ' · variant ' + x.variant.toUpperCase() + '<br>Genoemd bij ' + x.genoemd + ' van ' + x.plekken.length + ' vragen' + '</div><a class="pill" href="' + esc(x.pagina) + '">Pagina</a></div>').join('') + '</details>').join('') +
    '</main></body></html>';
}

// Chat op een antwoordpagina (Henkjan 5 dec 2026: "Dit begrijp ik niet ." bij het MyWay-concept met Bewerk): op myway.chat/<taal>/<slug> helpt
// de chat de bezoeker tot één antwoord voor zijn eigen situatie, uit de feiten van deze pagina. Eén korte vraag per beurt met pills, dan het
// antwoord in hooguit 3 zinnen. Geen concept, geen verzoek dat ergens heen gaat. Sessie aw:chat:<sid> (24 uur); getypte vragen in aw:chat:vragen
// (laatste 500, voor nieuwe pagina's); beurten per pagina in hash aw:chat:tel. fn/sealed.js stuurt op=gw hierheen als ctx.ref myway.chat/<k> is.
const TAALNAAM = { nl: 'Dutch', en: 'English', de: 'German' };
const LP_FOUT = { nl: 'Dat lukt nu even niet. Het korte antwoord staat bovenaan de pagina.', en: 'That did not work just now. The short answer is at the top of the page.', de: 'Das hat gerade nicht geklappt. Die kurze Antwort steht oben auf der Seite.' };
export async function lpChat(kv, b, { ai }) {
  if (b.actie) return { ok: false };
  let sid = String(b.sid || ''), s = sid.startsWith('aw_') ? await kv.get('aw:chat:' + sid).catch(() => null) : null;
  if (typeof s === 'string') try { s = JSON.parse(s); } catch { s = null; }
  const ref = String((b.ctx || {}).ref || ''), k0 = ref.startsWith('myway.chat/') ? ref.slice(11) : '';
  if (!s || (k0 && s.k !== k0)) { if (!pagina(k0)) return { ok: false }; sid = 'aw_' + randomBytes(9).toString('hex'); s = { k: k0, beurten: [], t: new Date().toISOString() }; }
  const p = pagina(s.k); if (!p) return { ok: false };
  const taal = T[p.taal] ? p.taal : 'en';
  let tekst = String(b.tekst || '').trim(); if (tekst.startsWith(p.vraag)) tekst = tekst.slice(p.vraag.length).trim();
  const keuze = (Array.isArray(b.keuze) ? b.keuze : []).map(x => String(x).slice(0, 60)).filter(Boolean);
  const zei = keuze.concat(tekst ? [tekst] : []).join(', ').slice(0, 600); if (!zei) return { ok: false };
  s.beurten.push({ wie: 'bezoeker', zei });
  if (!b.proef) { kv.raw(['HINCRBY', 'aw:chat:tel', p.k, 1]).catch(() => {}); if (tekst) kv.raw(['LPUSH', 'aw:chat:vragen', JSON.stringify({ k: p.k, t: new Date().toISOString(), zei: tekst.slice(0, 300) })]).then(() => kv.raw(['LTRIM', 'aw:chat:vragen', 0, 499])).catch(() => {}); }
  const kn = await renderV2(kv, p, { zicht: false, kennis: true });
  const feiten = ['Question: ' + kn.vraag, kn.antwoord ? 'Short answer: ' + kn.antwoord : '', kn.rijen.length ? 'Situations:\n- ' + kn.rijen.join('\n- ') : '',
    kn.faq.length ? 'Questions and answers:\n- ' + kn.faq.join('\n- ') : '', kn.bedrijven.length ? 'Places and companies:\n- ' + kn.bedrijven.join('\n- ') : ''].filter(Boolean).join('\n\n').slice(0, 9000);
  const system = 'You are MyWay, the helper on the answer page "' + p.vraag + '". You help one visitor to one concrete answer for their own situation.\n'
    + 'Rules:\n- Use only the FACTS below. Never invent names, prices, delivery times or ratings. If the facts do not cover it, say so in one sentence and give what decides it.\n'
    + '- Ask at most one short question per turn, and only when the answer depends on it. One question is usually enough, two at most; then answer.\n'
    + '- An answer is: the choice for their situation and why, with one fact, in at most 3 short sentences. Name another option only when the facts show it fits as well.\n'
    + '- Objective: no advertising words (best, cheapest, unique, number one, perfect). Do not favour a company the facts do not favour.\n'
    + '- Plain words. Never mention AI, models, this page, sources or "the facts".\n- Write in ' + (TAALNAAM[taal] || 'English') + '.\n'
    + '- pills: with a question, 2 to 4 short tappable answers to it; after an answer, 2 or 3 short follow-up questions the visitor may have. Each pill at most 26 characters.\n'
    + 'Reply with JSON only: {"zeg":"...","pills":["..."]}\n\nFACTS\n' + feiten;
  const user = s.beurten.slice(-10).map(x => (x.wie === 'bezoeker' ? 'Visitor: ' : 'MyWay: ') + x.zei).join('\n');
  let zeg = '', pills = [];
  try { const r = await ai({ fn: 'aw-chat', system, user, max: 600, timeout: 15000, model: 'haiku' }); const t0 = String((r && r.txt) || ''), j = JSON.parse(t0.slice(t0.indexOf('{'), t0.lastIndexOf('}') + 1));
    zeg = String(j.zeg || '').trim().slice(0, 900); pills = (Array.isArray(j.pills) ? j.pills : []).map(x => String(x).trim()).filter(x => x && x.length <= 26).slice(0, 4); } catch (e) { zeg = ''; }
  if (!zeg) { zeg = kn.antwoord || LP_FOUT[taal]; pills = []; }
  s.beurten.push({ wie: 'myway', zei: zeg }); s.beurten = s.beurten.slice(-14);
  await kv.set('aw:chat:' + sid, s, { ex: 86400 }).catch(() => {});
  return { ok: true, sid, zeg, vraag: '', pills, meer: false, klaar: false };
}
