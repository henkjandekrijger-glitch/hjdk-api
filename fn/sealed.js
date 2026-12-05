import { localSupplyCity } from '../lib/myway-localsupply-city.js';
import { dialoogStand, balansHtml } from '../lib/sealed-dialoog.js';
import { contactRegister, contactHtml, contactTekst } from '../lib/sealed-contactbewijs.js';
import { anonymousService, CHANNELS } from '../lib/sealed-anonymous.js';
// Sealed Intent (sealedintent.com). Alle verzoeken op die host komen via vercel.json hier binnen.
// Pagina's: / (voordeur), /nl /de /en (hub), /<taal>/<slug> (landingspagina). Verder robots.txt, sitemap.xml, llms.txt, zicht.json,
// logo.svg en het IndexNow-sleutelbestand. POST ?op=intent bewaart een verzegelde intentie en meldt hem via Telegram.
// Eigenaar: ?op=intents&token=HJDK_TOKEN (laatste 50, e-mail gemaskeerd). ?op=indexnow pingt alle URL's één keer per versie (BIJGEWERKT);
// daarna geeft hij alleen de bewaarde uitkomst terug, dus veilig om aan te roepen (kost niets, nooit in een lus).
import { kv } from '../lib/db.js';
import { UI, BIJGEWERKT } from '../lib/sealed-content.js';
import { ICONS } from '../lib/sealed-icons.js';
import { VAST, overdracht, overdrachtTekst } from '../lib/sealed-overdracht.js';
import { proefStand, proefTekst } from '../lib/proef.js';
import { zoekLp, bewaarKoper, vulKoperAan, lijstKopers, LP_INDEX } from '../lib/sealed-lp.js';
import { infoPagina, infoLinks, doorsturen } from '../lib/sealed-info.js';
import { eigenaarPost, koperPost, gesprekkenLijst, maakMailer, bezorgWachtend } from '../lib/sealed-post.js';
import { renderChatPage, renderManagePage, renderThreadPage, kleinePagina } from '../lib/sealed-chatpage.js';
import * as MAIL from '../lib/sealed-mail.js';
import { prijsTekst } from '../lib/sealed-prijs.js';
import { chatStart, chatEv, chatVrij, chatVraag, chatStand, chatStandTekst, chatLeer } from '../lib/sealed-chat.js';
import { berichten, HAIKU, SONNET } from '../lib/ai.js';
import { gwStap, gwStand, gwProef, gwPagina, gwVoorstelProef, gwDeelvoorstelProef, gwStatusPagina, gwKaart, gwTrek, gwBewaking, openPills, mwPills, mwPilWaarde, geoUit, TALEN as GW_TALEN } from '../lib/sealed-gw.js';
import { helperStand, helperActie, helperPagina, ontwerpPagina } from '../lib/sealed-helper.js';
import { agentActie, agentPagina, AGENT_PROTOCOL, lokaleAntwoordlink } from '../lib/sealed-agent.js';
import { GROWTH_SCRIPT } from '../lib/sealed.js';
import * as MW from '../lib/myway-keuze.js';
import { artikelChat, artikelWaarde, artikelStand, artikelScript, previewPagina, AC_ORIGINS } from '../lib/artikelchat.js';
import { sitemap, ROBOTS, llms, zichtJson, LOGO_SVG, INDEXNOW_KEY, BASE, HOST, url } from '../lib/sealed.js';

const anonymous = anonymousService(kv);
import { AW_LIVE } from '../lib/antwoord.js';
const INDEX_VERSION = BIJGEWERKT + '-antwoorden-v2'; // v2 4 dec 2026 avond: 22 vragen over de duikschool Dive Wederfoort erbij
// v1: // 4 dec 2026: 278 antwoordpagina's in de sitemap, IndexNow pingt ze één keer (was -chat-v4)
const GSC_META = process.env.SEALED_GSC_META || '';

// Voordeur kiest de taal van de bezoeker (Henkjan 15 nov 2026: "Moet totaal taal agnostisch zijn based on browser"):
// eerst de eigen keuze (cookie si_taal, gezet bij een tik op een taal), dan Accept-Language op volgorde van q, anders Engels.
// Zonder Accept-Language (de meeste bots) toont hij de voordeur zelf; dat adres is x-default (ZICHT-les vary-bij-taalkeuze).
export function kiesTaal(req) {
  const c = (String(req.headers.cookie || '').match(/(?:^|;\s*)si_taal=([a-z]{2})/) || [])[1];
  if (c && UI[c]) return c;
  const al = String(req.headers['accept-language'] || '').trim();
  if (!al) return '';
  const lijst = al.split(',').map((x, i) => { const [t, q] = x.trim().split(/;\s*q=/); return { t: String(t || '').slice(0, 2).toLowerCase(), q: q == null ? 1 : parseFloat(q) || 0, i }; }).sort((a, b) => b.q - a.q || a.i - b.i);
  for (const x of lijst) if (UI[x.t]) return x.t;
  return 'en';
}
const MANIFEST = JSON.stringify({ name: 'Sealed Intent', short_name: 'Sealed Intent', start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#111113', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] });

function stuur(res, status, type, body, cache = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400', taal = '', robots = '') {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', cache);
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (/html/.test(type)) { res.setHeader('X-Robots-Tag', robots || (status === 200 ? 'index, follow' : 'noindex')); if (taal) res.setHeader('Content-Language', taal); }
  // Prijszinnen gelijk aan de mails (lib/sealed-prijs.js): aan zodra SITE_PRIJS_GELIJK true is; res._prijsProef toont het vooraf op de beschermde host.
  const nieuw = MAIL.SITE_PRIJS_GELIJK || res._prijsProef === true;
  if (res._prijsProef === true) { res.setHeader('X-Robots-Tag', 'noindex, nofollow'); res.setHeader('Cache-Control', 'private, no-store'); }
  res.end(nieuw && /html|json/.test(type) ? prijsTekst(body, true) : body);
}
const schoon = (s, n = 200) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);

async function meld(tekst) {
  const s = process.env.MELD_SLEUTEL; if (!s) return false;
  try { const r = await fetch((process.env.MELD_URL || 'https://spel.todayin.email') + '/api/meld', { method: 'POST', headers: { 'content-type': 'application/json', 'x-meld-sleutel': s }, body: JSON.stringify({ bron: 'Sealed Intent', tekst: tekst.slice(0, 3400) }), signal: AbortSignal.timeout(8000) }); const j = await r.json().catch(() => ({})); return !!(j && j.ok); } catch (e) { return false; }
}

async function leesBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  const delen = []; for await (const d of req) delen.push(d); try { return JSON.parse(Buffer.concat(delen).toString('utf8') || '{}'); } catch (e) { return {}; }
}

async function anonymousRequest(req,res,op) {
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  try {
    const b=await leesBody(req);
    if(JSON.stringify(b).length>8192)return stuur(res,400,'application/json','{"ok":false}','no-store');
    if(b.website) return stuur(res,400,'application/json','{"ok":false,"error":"spam"}','no-store');
    const r=op==='intent'||op==='partij'?await anonymous.submit(req,b):await anonymous.control(op,b);
    return stuur(res,r.status,'application/json',JSON.stringify(r.body),'no-store');
  } catch { return stuur(res,503,'application/json','{"ok":false,"error":"unavailable"}','no-store'); }
}

async function eigenaar(op, res) {
  if (op === 'intents') {
    const ids = await kv.raw(['LRANGE', 'si:list', 0, 49]).catch(() => []);
    const recs = ids.length ? await kv.mget(...ids.map(i => 'si:i:' + i)) : [];
    const lijst = recs.filter(Boolean).map(r => { const {controlHash,...safe}=r;return {...safe,mail:r.mail?r.mail.replace(/^(.).*(@.*)$/, '$1***$2'):undefined}; });
    const pids = await kv.raw(['LRANGE', 'si:plist', 0, 49]).catch(() => []); const precs = pids.length ? await kv.mget(...pids.map(i => 'si:p:' + i)) : [];
    const aids=await kv.raw(['LRANGE','si:anon-partners',0,49]).catch(()=>[]), arecs=aids.length?await kv.mget(...aids.map(i=>'si:i:'+i)):[];
    const partijen = [...precs,...arecs].filter(Boolean).map(r=>{const {controlHash,...safe}=r;return {...safe,mail:r.mail?r.mail.replace(/^(.).*(@.*)$/, '$1***$2'):undefined};});
    return stuur(res, 200, 'application/json', JSON.stringify({ n: await kv.get('si:n').catch(() => null), lijst, partijen }, null, 1), 'no-store');
  }
  if (op === 'indexnow') {
    const oud = await kv.get('si:indexnow').catch(() => null); if (oud && oud.versie === INDEX_VERSION) return stuur(res, 200, 'application/json', JSON.stringify({ al: true, ...oud }), 'no-store');
    const urlList = [...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
    let status = 0; try { const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: BASE + '/' + INDEXNOW_KEY + '.txt', urlList }), signal: AbortSignal.timeout(15000) }); status = r.status; } catch (e) { status = String(e.message || e).slice(0, 80); }
    try { if (status === 200 || status === 202) await kv.set('si:indexnow', { versie: INDEX_VERSION, t: new Date().toISOString(), status, n: urlList.length }); } catch (e) {}
    return stuur(res, 200, 'application/json', JSON.stringify({ status, n: urlList.length }), 'no-store');
  }
  return stuur(res, 404, 'application/json', '{}', 'no-store');
}

export default async function handler(req, res) {
  const u = new URL(req.url, 'https://' + HOST), q = u.searchParams, op = q.get('op') || '';
  if (q.get('prijs') === '1' && /\.vercel\.app$/i.test(String(req.headers.host || ''))) res._prijsProef = true;
  if(op==='growth'){const days=Array.from({length:7},(_,i)=>new Date(Date.now()-i*864e5).toISOString().slice(0,10)),counts={};for(const d of days){counts[d]={};for(const c of CHANNELS){const k='si:conversion:'+d+':'+c;counts[d][c]={browserSignals:+(await kv.get('si:visit:'+d+':'+c).catch(()=>0))||0,submissions:+(await kv.get(k).catch(()=>0))||0,intentSubmissions:+(await kv.get(k+':intent').catch(()=>0))||0,sampleReplySubmissions:+(await kv.get(k+':partner').catch(()=>0))||0,buyerCriteriaSubmissions:+(await kv.get('si:buyer-conv:'+d+':'+c).catch(()=>0))||0};}}return stuur(res,200,'application/json',JSON.stringify({basis:'Aggregate browser signals, not verified unique humans or confirmed search clicks. Anonymous submissions and buyer criteria are reported separately; test is an explicit QA channel.',segmentation:'Mode-specific anonymous counts start on 2026-11-17; earlier anonymous submissions remain only in submissions.',days:counts}),'no-store');}
  if(op==='visit'&&req.method==='POST'){const b=await leesBody(req);if(!CHANNELS.includes(b.channel)||/bot|crawler|spider|headless/i.test(String(req.headers['user-agent']||'')))return stuur(res,400,'application/json','{"ok":false}','no-store');const k='si:visit:'+new Date().toISOString().slice(0,10)+':'+b.channel;try{await kv.incr(k);await kv.raw(['EXPIRE',k,100*86400]);}catch{}return stuur(res,200,'application/json','{"ok":true}','no-store');}
  if (req.method === 'OPTIONS') return stuur(res, 204, 'text/plain', '', 'no-store');
  if(op==='gwbalans'){
    try{
      const b=await dialoogStand(kv,q.get('dagen')==='30'?30:7);
      if(q.get('vorm')==='json')return stuur(res,200,'application/json; charset=utf-8',JSON.stringify(b),'no-store');
      return stuur(res,200,'text/html; charset=utf-8',balansHtml(b),'no-store','nl','noindex, nofollow');
    }catch{return stuur(res,503,'text/plain; charset=utf-8','De dialoogmeting is tijdelijk niet beschikbaar.','no-store');}
  }
  if(op==='gwcontact'){
    // Contactbewijs per intake-gesprek (taak 5gznwf): alleen op de beschermde host, want het toont kaarttitels.
    if(String(req.headers.host||'').toLowerCase()!=='hjdk-api-henq.vercel.app')return stuur(res,404,'application/json','{}','no-store');
    try{
      const c=await contactRegister(kv,{dagen:Math.min(60,Math.max(1,+q.get('dagen')||14))});
      if(q.get('vorm')==='json')return stuur(res,200,'application/json; charset=utf-8',JSON.stringify(c),'no-store');
      if(q.get('vorm')==='tekst')return stuur(res,200,'text/plain; charset=utf-8',contactTekst(c),'no-store');
      return stuur(res,200,'text/html; charset=utf-8',contactHtml(c),'no-store','nl','noindex, nofollow');
    }catch{return stuur(res,503,'text/plain; charset=utf-8','Het contactbewijs is tijdelijk niet beschikbaar.','no-store');}
  }
  if(op==='gwagentpagina')return stuur(res,200,'text/html; charset=utf-8',agentPagina(),'private, no-store','en','noindex, nofollow');
  if(op==='gwagent'){
    res.setHeader('X-Robots-Tag','noindex, nofollow');
    if(req.method==='GET')return stuur(res,200,'application/json; charset=utf-8',JSON.stringify(AGENT_PROTOCOL,null,1),'no-store');
    if(req.method!=='POST')return stuur(res,405,'application/json','{"ok":false}','no-store');
    try{const b=await leesBody(req);if(JSON.stringify(b).length>12000)return stuur(res,400,'application/json','{"ok":false,"fout":"te groot"}','no-store');const r=await agentActie(kv,b);return stuur(res,r.ok?200:400,'application/json; charset=utf-8',JSON.stringify(r),'private, no-store');}catch{return stuur(res,400,'application/json','{"ok":false,"fout":"ongeldige aanvraag"}','no-store');}
  }
  // MyWay schone chat (Henkjan 3 dec 2026: "hele cleane interface chatveld met daaronder aantal placeholder lerende pills", hnkjn.me-looks):
  // dezelfde lerende intake als /<taal>/start (op=gw), alleen chatveld en lerende startpills (mwPills, waarde via op=mwpil). Preview tot Henkjans ja.
  // De oude knoppenboom (MW.mywayPagina) blijft alleen bron voor de keuzehulp-links in de chat en het blok op de gap-pagina's.
  // Antwoordpagina's (lib/antwoord.js, Henkjan 3 dec 2026): doorklik naar een genoemd bedrijf, claim van een bedrijf, meten en overzicht.
  if (op === 'awuit') { const A = await import('../lib/antwoord.js'); const url = await A.doorklik(kv, q.get('k') || '', q.get('b') || '', req.headers['user-agent']);
    if (!url) return stuur(res, 404, 'text/plain; charset=utf-8', 'Niet gevonden', 'no-store', '', 'noindex, nofollow');
    res.statusCode = 302; res.setHeader('Location', url); res.setHeader('Cache-Control', 'private, no-store'); res.setHeader('X-Robots-Tag', 'noindex, nofollow'); return res.end(); }
  if (op === 'awclaim') { if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    try { const b = await leesBody(req); if (JSON.stringify(b).length > 3200 || /bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || ''))) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store');
      const A = await import('../lib/antwoord.js'); const r = await A.claim(kv, b, String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()); return stuur(res, r.ok || r.reclame ? 200 : 400, 'application/json', JSON.stringify(r), 'no-store', '', 'noindex, nofollow'); }
    catch { return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store'); } }
  if (op === 'awvolg') { if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store'); // volgen van een antwoordpagina (Henkjan 4 dec 2026)
    try { const b = await leesBody(req); if (JSON.stringify(b).length > 1000 || /bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || ''))) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store');
      const A = await import('../lib/antwoord.js'); const r = await A.volg(kv, b, String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()); return stuur(res, r.ok || r.bedoel ? 200 : 400, 'application/json', JSON.stringify(r), 'no-store', '', 'noindex, nofollow'); }
    catch { return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store'); } }
  if (op === 'awtijdlijn') { // openbare tijdlijn eigen merken, voor op named.now (Henkjan 4 dec 2026); &json=1 voor de data, &embed=1 zonder kop en voet
    const A = await import('../lib/antwoord.js'); res.setHeader('access-control-allow-origin', '*');
    if (q.get('json')) return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await A.tijdlijn(kv)), 'public, max-age=600, s-maxage=1800');
    const taal = q.get('taal') === 'en' ? 'en' : 'nl'; return stuur(res, 200, 'text/html; charset=utf-8', await A.tijdlijnPagina(kv, taal, q.get('embed') === '1'), 'public, max-age=600, s-maxage=1800', taal, 'noindex, follow'); }
  if (op === 'awplek') { if (String(req.headers.host || '').toLowerCase() !== 'hjdk-api-henq.vercel.app') return stuur(res, 404, 'application/json', '{}', 'no-store'); // volgen van één bedrijf in AI (Henkjan 4 dec 2026)
    const A = await import('../lib/antwoord.js'); if (q.get('json')) return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await A.plekMonitor(kv, q.get('g') || 'duikverblijf', q.get('b') || 'wederfoort-apartments'), null, 1), 'no-store');
    const h = await A.monitorPagina(kv, q.get('g') || 'duikverblijf', q.get('b') || 'wederfoort-apartments'); return stuur(res, h ? 200 : 404, 'text/html; charset=utf-8', h || 'Onbekend', 'private, no-store', 'nl', 'noindex, nofollow'); }
  if (op === 'awmeet' || op === 'awstand' || op === 'antwoorden' || op === 'awmail' || op === 'awmailzoek' || op === 'awover') { const A = await import('../lib/antwoord.js'); const beschermd = String(req.headers.host || '').toLowerCase() === 'hjdk-api-henq.vercel.app';
    if (op === 'antwoorden') return stuur(res, 200, 'text/html; charset=utf-8', await A.overzichtPagina(kv, { claims: beschermd }), 'private, no-store', 'nl', 'noindex, nofollow');
    if (!beschermd) return stuur(res, 404, 'application/json', '{}', 'no-store');
    if (op === 'awstand') return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await A.stand(kv), null, 1), 'no-store');
    if (op === 'awover') return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await A.overBeheer(kv, q), null, 1), 'no-store'); // eigen opgave nakijken (5 dec 2026)
    if (op === 'awmail') return stuur(res, 200, 'text/html; charset=utf-8', await A.mailPagina(kv), 'private, no-store', 'nl', 'noindex, nofollow');
    if (op === 'awmailzoek') return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await A.mailRonde(kv, Number(q.get('n')) || 60), null, 1), 'no-store');
    const oidc = String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '');
    return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(q.get('k') ? await A.meet(kv, q.get('k'), oidc) : await A.meetVolgende(kv, Number(q.get('n')) || 30, oidc, q.get('g') || q.get('soort') || '', q.get('gaten') === '1', q.get('zoek') === '1'), null, 1), 'no-store'); }
  const mywayPagina = async (t, canon) => {
    const bot = /bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || ''));
    let open; try { open = await mwPills(kv, t, 4, { tel: !bot && q.get('proef') !== '1' }); } catch { open = await openPills(kv, t); }
    res.setHeader('Vary', 'Accept-Language');
    const robots = (MW.MYWAY_LIVE || AW_LIVE) ? 'index, follow' : 'noindex, nofollow'; // voordeur geïndexeerd zodra de antwoordpagina's live zijn
    return stuur(res, 200, 'text/html; charset=utf-8', gwPagina(t, { zoek: q, open, schoon: true, gidsen: MW.gidsen(t), robots, canon }), 'private, no-store', t, robots);
  };
  // MyWay-artikelchat onder elk Todayin-artikel (lib/artikelchat.js, Henkjan 5 dec 2026): script, chat, waarde, stand en preview.
  if (op === 'acjs' || op === 'ac' || op === 'acpil') { const o = String(req.headers.origin || ''); if (AC_ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); } }
  if (op === 'acjs') return stuur(res, 200, 'application/javascript; charset=utf-8', artikelScript(), 'public, max-age=300, s-maxage=300');
  if (op === 'ac' || op === 'acpil') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    try {
      const b = await leesBody(req); if (JSON.stringify(b).length > 4000 || /bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || ''))) return stuur(res, 200, 'application/json', '{"ok":false}', 'no-store');
      if (op === 'acpil') return stuur(res, 200, 'application/json', JSON.stringify({ ok: await artikelWaarde(kv, b) }), 'no-store');
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(), ik = 'ac:ip:' + new Date().toISOString().slice(0, 10) + ':' + ip.replace(/[^0-9a-f.:]/gi, '').slice(0, 45);
      const n = Number(await kv.raw(['INCR', ik]).catch(() => 0)); if (n === 1) await kv.raw(['EXPIRE', ik, 86400]).catch(() => {});
      if (n > 80) return stuur(res, 429, 'application/json', '{"ok":false,"fout":"te veel"}', 'no-store');
      const ai = o => berichten({ ...o, model: HAIKU, oidc: String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '') });
      return stuur(res, 200, 'application/json', JSON.stringify(await artikelChat(kv, b, { ai })), 'no-store');
    } catch { return stuur(res, 503, 'application/json', '{"ok":false}', 'no-store'); }
  }
  if (op === 'artikel') { const h = await previewPagina(q.get('url') || '', { eigen: 'https://' + String(req.headers.host || 'myway.chat'), proef: q.get('tel') !== '1' });
    return h ? stuur(res, 200, 'text/html; charset=utf-8', h, 'private, no-store', '', 'noindex, nofollow') : stuur(res, 404, 'text/plain; charset=utf-8', 'Alleen artikelen van Todayin, curacao.day, youandai.now of wearemany.now.', 'no-store', '', 'noindex, nofollow'); }
  if (op === 'acstand') { if (String(req.headers.host || '').toLowerCase() !== 'hjdk-api-henq.vercel.app') return stuur(res, 404, 'application/json', '{}', 'no-store');
    return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await artikelStand(kv), null, 1), 'no-store'); }
  if (op === 'myway') return mywayPagina(MW.taalVan(req, q));
  if (op === 'mwpil') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    try { const b = await leesBody(req); if (!/bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || ''))) await mwPilWaarde(kv, String(b.taal || ''), String(b.l || '').slice(0, 60), b.w, b.oud); } catch {}
    return stuur(res, 200, 'application/json', '{"ok":true}', 'no-store', '', 'noindex, nofollow');
  }
  if (op === 'mwtik') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    try { const b = await leesBody(req), id = String(b.id || '').slice(0, 40), basis = id.split(':')[0], geldig = MW.ids();
      if (!/bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || '')) && (geldig.has(basis) || basis === 'zelf' || basis === 'lp') && /^[a-z]+(:(open|raak|mis))?$/.test(id)) await kv.raw(['HINCRBY', 'mw:kies', id, 1]);
    } catch {}
    return stuur(res, 200, 'application/json', '{"ok":true}', 'no-store', '', 'noindex, nofollow');
  }
  if (op === 'gwontwerp') return stuur(res, 200, 'text/html; charset=utf-8', ontwerpPagina(), 'private, no-store', 'nl', 'noindex, nofollow');
  if(op==='localsupply'){
    if(String(req.headers.host||'').toLowerCase()!=='hjdk-api-henq.vercel.app')return stuur(res,404,'application/json','{}','no-store');
    const ids=await kv.raw(['LRANGE','gw:lijst',0,999])||[], records=ids.length?await kv.mget(...ids.map(i=>'gw:k:'+i)):[];
    const eligible=[];
    for(const rec of records.filter(Boolean)){
      if(rec.proef || rec.status!=='uitgezet' || rec.kaart?.richting!=='zoekt' || !rec.kwaliteit?.bevestigd || !rec.kwaliteit?.gereed || !(Date.parse(rec.expires)>Date.now()))continue;
      const city=localSupplyCity(rec.kaart?.waar);
      if(!city)continue;
      const mailbox=await kv.get('gw:km:'+rec.id);
      if(!mailbox?.mail)continue;
      const brief=rec.kaart;
      eligible.push({id:rec.id,city,expires:rec.expires,titel:brief.titel,zoekt:brief.zoekt,wanneer:brief.wanneer,mits:brief.mits,criteria:brief.criteria,reacties:(await kv.get('gw:reacties:'+rec.id)||[]).length});
    }
    if(q.has('slot')){
      const item=eligible.find(x=>x.id===q.get('case'));
      const rec=item && records.find(x=>x?.id===item.id);
      const invite=rec && await lokaleAntwoordlink(kv,rec,q.get('slot')||'');
      if(!invite)return stuur(res,404,'application/json','{"ok":false}','no-store');
      if(req.method==='POST'){
        if(req.headers.origin && req.headers.origin!=='https://hjdk-api-henq.vercel.app')return stuur(res,403,'application/json','{"ok":false}','no-store');
        const body=await leesBody(req);
        if(!/^[a-f0-9]{8,40}$/.test(body.gmailMessageId||'') || typeof body.tekst!=='string' || body.tekst.length>8000)return stuur(res,400,'application/json','{"ok":false}','no-store');
        const antwoord=await agentActie(kv,{actie:'antwoord',token:invite.link.split('#')[1],requestId:'gmail-'+body.gmailMessageId,actor:'bedrijf',omschrijving:body.tekst},{mailOntvangen:true});
        return stuur(res,antwoord.ok?200:400,'application/json',JSON.stringify(antwoord),'no-store');
      }
      return stuur(res,200,'application/json',JSON.stringify(invite),'no-store');
    }
    return stuur(res,200,'application/json',JSON.stringify({eligible}),'no-store');
  }
  if (op === 'gwhulp') {
    // Alleen de bestaande beschermde productiehost, nooit via een openbaar domein of een willekeurige vercel.app-alias.
    if (String(req.headers.host || '').toLowerCase() !== 'hjdk-api-henq.vercel.app') return stuur(res, 404, 'application/json', '{}', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (req.method === 'POST') {
      if (req.headers.origin !== 'https://hjdk-api-henq.vercel.app') return stuur(res, 403, 'application/json', '{"ok":false}', 'no-store');
      const b = await leesBody(req); if (JSON.stringify(b).length > 5000) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store');
      return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await helperActie(kv, b)), 'private, no-store');
    }
    if (req.method !== 'GET') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    return q.get('vorm') === 'json' ? stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await helperStand(kv)), 'private, no-store') : stuur(res, 200, 'text/html; charset=utf-8', helperPagina(), 'private, no-store', 'nl', 'noindex, nofollow');
  }
  // Eén ingang voor elke intentie (lib/sealed-gw.js, Henkjan 27 nov 2026): de chat, de stand, de controle en intrekken.
  if (op === 'awchatproef') { // proef van de antwoordchat, alleen op de beschermde host: ?op=awchatproef&k=<taal/slug>&keuze=|tekst=&sid=
    if (String(req.headers.host || '').toLowerCase() !== 'hjdk-api-henq.vercel.app') return stuur(res, 404, 'application/json', '{}', 'no-store');
    const ai = o => berichten({ ...o, model: o.model === 'haiku' ? HAIKU : SONNET, oidc: String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '') });
    const A = await import('../lib/antwoord.js'); return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await A.lpChat(kv, { sid: q.get('sid') || '', tekst: q.get('tekst') || '', keuze: q.get('keuze') ? [q.get('keuze')] : [], ctx: { ref: 'myway.chat/' + (q.get('k') || '') }, proef: true }, { ai })), 'no-store', '', 'noindex, nofollow'); }
  if (op === 'gw' || op === 'gwtrek') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    try {
      const b = await leesBody(req); if (JSON.stringify(b).length > 6000) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store');
      if (op === 'gwtrek') return stuur(res, 200, 'application/json', JSON.stringify({ ok: await gwTrek(kv, b.i, b.s) }), 'no-store');
      if (/bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || ''))) return stuur(res, 200, 'application/json', '{"ok":false}', 'no-store');
      // Hoogstens 80 beurten per adres per dag: AI kost geld, een lus van een bot mag dat niet opeten.
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(), ik = 'gw:ip:' + new Date().toISOString().slice(0, 10) + ':' + ip.replace(/[^0-9a-f.:]/gi, '').slice(0, 45);
      const n = Number(await kv.raw(['INCR', ik]).catch(() => 0)); if (n === 1) await kv.raw(['EXPIRE', ik, 86400]).catch(() => {});
      if (n > 80) return stuur(res, 429, 'application/json', '{"ok":false,"fout":"te veel"}', 'no-store');
      const ai = o => berichten({ ...o, model: o.model === 'haiku' ? HAIKU : SONNET, oidc: String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '') });
      // Op een antwoordpagina (ctx.ref myway.chat/<taal>/<slug>) is de chat een antwoordchat uit de feiten van die pagina (lib/antwoord.js lpChat).
      if (String((b.ctx && b.ctx.ref) || '').startsWith('myway.chat/')) { const A = await import('../lib/antwoord.js'); return stuur(res, 200, 'application/json', JSON.stringify(await A.lpChat(kv, b, { ai })), 'no-store'); }
      return stuur(res, 200, 'application/json', JSON.stringify(await gwStap(kv, b, req, { ai, meld, universeel:true })), 'no-store');
    } catch (e) { return stuur(res, 503, 'application/json', '{"ok":false,"error":"unavailable"}', 'no-store'); }
  }
  if (op === 'gwstand') { res.setHeader('X-Robots-Tag', 'noindex'); return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await gwStand(kv), null, 1), 'no-store'); }
  if (op === 'gwproef') {
    if (!/\.vercel\.app$/i.test(String(req.headers.host || ''))) return stuur(res, 404, 'application/json', '{}', 'no-store');
    const ai = o => berichten({ ...o, model: o.model === 'haiku' ? HAIKU : SONNET, oidc: String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '') });
    return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(await gwProef(ai, { geval: q.get('geval') || '' }), null, 1), 'no-store');
  }
  if (op === 'gwpagina') { // dezelfde pagina op de beschermde host, om te bekijken zonder de rewrite van sealedintent.com
    const t = GW_TALEN.includes(q.get('taal')) ? q.get('taal') : 'nl';
    return stuur(res, 200, 'text/html; charset=utf-8', gwPagina(t, { geo: geoUit(req), zoek:q, open: q.get('voor')==='bedrijf' ? [] : await openPills(kv, t) }), 'private, no-store', t, 'noindex, nofollow');
  }
  if (['intent','partij','receipt','withdraw','renew','plausible'].includes(op)) {
    if(req.method!=='POST')return stuur(res,405,'application/json','{"ok":false}','no-store');
    return anonymousRequest(req,res,op);
  }
  if (op === 'chatstart' || op === 'chatev' || op === 'chatvrij' || op === 'chatvraag' || op === 'chatsein') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    try {
      const b = await leesBody(req); if (JSON.stringify(b).length > 4096) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store');
      const bot = /bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || ''));
      if (op === 'chatstart') { const r = await chatStart(kv, { rol: b.rol, taal: b.taal, bot }); return stuur(res, r ? 200 : 400, 'application/json', JSON.stringify(r || { ok: false }), 'no-store'); }
      if (bot) return stuur(res, 200, 'application/json', '{"ok":true}', 'no-store');
      if (op === 'chatev') return stuur(res, 200, 'application/json', JSON.stringify({ ok: await chatEv(kv, b) }), 'no-store');
      if (op === 'chatvraag') return stuur(res, 200, 'application/json', JSON.stringify(await chatVraag(kv, b, o => berichten({ ...o, model: HAIKU }))), 'no-store');
      if (op === 'chatvrij') return stuur(res, 200, 'application/json', JSON.stringify({ ok: await chatVrij(kv, b) }), 'no-store');
      // seintje: alleen met de geldige privésleutel van de inzending; los van de anonieme record bewaard en mee verwijderd bij intrekken
      const mail = String(b.mail || '').trim().toLowerCase().slice(0, 160); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(mail)) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store');
      const c = await anonymous.control('receipt', b); if (c.status !== 200) return stuur(res, 404, 'application/json', '{"ok":false}', 'no-store');
      await kv.set('si:notify:' + String(b.id), { mail, at: new Date().toISOString() }, { ex: 37 * 86400 });
      // Staat de mail aan, dan krijgt de eigenaar één bevestigingsmail; na zijn klik loopt alles via zijn inbox (lib/sealed-mail.js).
      let bevestig = false; try { bevestig = await MAIL.vraagBevestiging(kv, c.body.record, mail); } catch { /* mail is extra */ }
      try { await meld(bevestig ? 'Een eigenaar gaf zijn e-mail; de bevestigingsmail is verstuurd.' : 'Een eigenaar vraagt een seintje per mail als een koper past (adres staat bij de inzending, niet in deze melding). De mail staat nog uit.'); } catch { /* melding is extra */ }
      return stuur(res, 200, 'application/json', JSON.stringify({ ok: true, bevestig }), 'no-store');
    } catch { return stuur(res, 503, 'application/json', '{"ok":false,"error":"unavailable"}', 'no-store'); }
  }
  if (op === 'chatstand') { const st = await chatStand(kv); return q.get('format') === 'json' ? stuur(res, 200, 'application/json', JSON.stringify(st, null, 1), 'no-store', '', 'noindex') : stuur(res, 200, 'text/plain; charset=utf-8', chatStandTekst(st) + '\n', 'no-store'); }
  if (op === 'chatleer') { const bewaking = await gwBewaking(kv); const r = await chatLeer(kv, { ai: o => berichten({ ...o, model: HAIKU }) });
    // Antwoordpagina's: elk uur hooguit 12 pagina's waarvan de meting ouder is dan 7 dagen, plus 6 met een ontbrekend of afgekapt antwoord (slot: één keer per 50 minuten).
    let antwoorden = null; try { if (await kv.raw(['SET', 'aw:meet:slot', '1', 'NX', 'EX', '3000'])) { const A = await import('../lib/antwoord.js'), oidc = String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '');
      const v = await A.meetMonitor(kv, oidc, 6), w = await A.meetVolgende(kv, 12, oidc, '', false), g = await A.meetVolgende(kv, 6, oidc, '', true); antwoorden = { gevolgd: v.gemeten, ververst: w.gemeten, hersteld: g.gemeten }; } } catch (e) { antwoorden = { fout: String(e.message || e).slice(0, 80) }; }
    return stuur(res, 200, 'application/json', JSON.stringify({ ...r, ingang: bewaking, antwoorden }, null, 1), 'no-store'); }
  if (op === 'koper') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    try { const b = await leesBody(req); if (JSON.stringify(b).length > 8192) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store'); const r = await bewaarKoper(kv, req, b, meld); if (r.status === 201) { try { const k = await kv.get('si:b:' + r.body.id), m = maakMailer(kv); if (k) await bezorgWachtend(kv, k, { stuurMail: m && m.koper, meld }); } catch { /* bezorgen is extra */ } try { const k = await kv.get('si:b:' + r.body.id); if (k) await MAIL.koppelKoper(kv, k); } catch { /* mail is extra */ } } return stuur(res, r.status, 'application/json', JSON.stringify(r.body), 'no-store'); } catch { return stuur(res, 503, 'application/json', '{"ok":false,"error":"unavailable"}', 'no-store'); }
  }
  if (op === 'koperplus') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    try { const b = await leesBody(req); if (JSON.stringify(b).length > 2048) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store'); return stuur(res, 200, 'application/json', JSON.stringify({ ok: await vulKoperAan(kv, b) }), 'no-store', '', 'noindex, nofollow'); } catch { return stuur(res, 503, 'application/json', '{"ok":false}', 'no-store'); }
  }
  // Anonieme berichten: de eigenaar met zijn privésleutel (op=post), de koper met de sleutel uit zijn link (op=gesprek).
  if (op === 'post' || op === 'gesprek') {
    if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store');
    try { const b = await leesBody(req); if (JSON.stringify(b).length > 4096) return stuur(res, 400, 'application/json', '{"ok":false}', 'no-store', '', 'noindex, nofollow');
      const mailer = maakMailer(kv); let r;
      if (op === 'post') { const c = await anonymous.control('receipt', b); if (c.status !== 200) return stuur(res, 404, 'application/json', '{"ok":false}', 'no-store', '', 'noindex, nofollow'); r = await eigenaarPost(kv, c.body.record, b, { stuurMail: mailer && mailer.koper, meld }); }
      else r = await koperPost(kv, b, { meld, seintje: mailer && mailer.eigenaar });
      return stuur(res, r.ok ? 200 : 400, 'application/json', JSON.stringify(r), 'no-store', '', 'noindex, nofollow');
    } catch { return stuur(res, 503, 'application/json', '{"ok":false,"error":"unavailable"}', 'no-store'); }
  }
  // Sealed Intent per mail (lib/sealed-mail.js): bevestigen, verlengen en keuren via een link uit een mail, inkomende mail van Resend,
  // de dagelijkse ronde "klopt dit nog?" en het instellen (alleen op de beschermde host *.vercel.app, achter de Vercel-inlog).
  if (['bevestig', 'verleng', 'keur', 'mailin', 'mailronde', 'mailzet', 'mailstand', 'mailproef', 'mailaan', 'maildomeinweg', 'maildomeinen', 'nodig', 'markt'].includes(op)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const beschermd = /\.vercel\.app$/i.test(String(req.headers.host || '')), e = x => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const pag = (taal, titel, html, status = 200) => stuur(res, status, 'text/html; charset=utf-8', kleinePagina(taal, titel, '<section><h1>' + e(titel) + '</h1>' + html + '</section>'), 'private, no-store', taal, 'noindex, nofollow');
    const P = { nl: { bOk: ['Bevestigd', 'Je e-mailadres is bevestigd. Vanaf nu loopt alles via je inbox: een koper die past stelt zijn vraag per mail en zegt wie hij is. Jij beslist of je antwoordt.'], fout: ['Deze link werkt niet', 'De link is verlopen of niet compleet. Vragen? App Henkjan op +31 6 55395630.'], vQ: ['Kloppen je voorwaarden nog?', 'Eén tik en ze staan weer een week aan.', 'Ja, ze kloppen nog'], vOk: 'Je voorwaarden staan weer een week aan.' },
      en: { bOk: ['Confirmed', 'Your email address is confirmed. From now on everything runs through your inbox: a buyer who fits asks his question by email and says who he is. You decide whether to answer.'], fout: ['This link does not work', 'The link has expired or is incomplete. Questions? Message Henkjan on WhatsApp at +31 6 55395630.'], vQ: ['Do your terms still hold?', 'One tap and they are active for another week.', 'Yes, they still hold'], vOk: 'Your terms are active for another week.' },
      de: { bOk: ['Bestätigt', 'Ihre E-Mail-Adresse ist bestätigt. Ab jetzt läuft alles über Ihr Postfach: Ein passender Käufer stellt seine Frage per E-Mail und sagt, wer er ist. Sie entscheiden, ob Sie antworten.'], fout: ['Dieser Link funktioniert nicht', 'Der Link ist abgelaufen oder unvollständig. Fragen? Schreiben Sie Henkjan per WhatsApp unter +31 6 55395630.'], vQ: ['Gelten Ihre Bedingungen noch?', 'Ein Tipp, und sie sind eine weitere Woche aktiv.', 'Ja, sie gelten noch'], vOk: 'Ihre Bedingungen sind eine weitere Woche aktiv.' } };
    const knopJs = (body, klaar) => `<script>document.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var d=${JSON.stringify(body)};d.ok=b.getAttribute('data-k')==='1';document.querySelectorAll('[data-k]').forEach(function(x){x.disabled=true});fetch(location.pathname+'?op=${op}',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){document.getElementById('uit').textContent=j.ok?(${klaar}):'Dat ging niet goed.'}).catch(function(){document.getElementById('uit').textContent='Dat ging niet goed.'})}})</script>`;
    try {
      if (op === 'bevestig') { const r = await MAIL.bevestig(kv, q.get('i'), q.get('s'), { meld }), t = r.taal || kiesTaal(req) || 'en'; return r.ok ? pag(t, P[t].bOk[0], '<p>' + e(P[t].bOk[1]) + '</p>') : pag(t, P[t].fout[0], '<p>' + e(P[t].fout[1]) + '</p>', 404); }
      if (op === 'verleng') {
        if (req.method === 'POST') { const b = await leesBody(req), r = await MAIL.verleng(kv, b.i, b.s); return stuur(res, r.ok ? 200 : 404, 'application/json', JSON.stringify({ ok: r.ok }), 'no-store'); }
        const i = q.get('i') || '', s = q.get('s') || '', rec = MAIL.linkKlopt('verleng', i, s) ? await kv.get('si:i:' + i).catch(() => null) : null, t = (rec && UI[rec.language] && rec.language) || kiesTaal(req) || 'en';
        if (!rec) return pag(t, P[t].fout[0], '<p>' + e(P[t].fout[1]) + '</p>', 404);
        return pag(t, P[t].vQ[0], '<p id="uit">' + e(P[t].vQ[1]) + '</p><p><button class="btn" data-k="1">' + e(P[t].vQ[2]) + '</button></p>' + knopJs({ i, s }, JSON.stringify(P[t].vOk)));
      }
      if (op === 'keur') {
        if (req.method === 'POST') { const b = await leesBody(req), r = await MAIL.keur(kv, b.t, b.n, b.s, b.ok === true); return stuur(res, r.ok ? 200 : 404, 'application/json', JSON.stringify(r), 'no-store'); }
        const t = q.get('t') || '', n = q.get('n') || '', s = q.get('s') || '', k = await MAIL.keurBeeld(kv, t, n, s);
        if (!k) return pag('nl', P.nl.fout[0], '<p>' + e(P.nl.fout[1]) + '</p>', 404);
        const kaart = (kop, x) => '<div class="kaart" style="margin:0 0 16px"><div class="kt"><b>' + e(kop) + '</b></div>' + x.split('\n').map(r => '<div class="kr"><span>' + e(r) + '</span></div>').join('') + '</div>';
        return pag('nl', k.wie, '<p class="eb">Dit gaat door (schoon)</p><p style="white-space:pre-wrap">' + e(k.tekst) + '</p>' + (k.tip ? '<p>Tip voor de ontvanger: ' + e(k.tip) + '</p>' : '') + (k.tipAfzender ? '<p>Tip voor de afzender: ' + e(k.tipAfzender) + '</p>' : '') + (k.origineel ? '<p class="eb">Zo kwam het binnen</p><p style="white-space:pre-wrap">' + e(k.origineel) + '</p>' : '') + (k.risico ? '<p><b>Let op: de AI kreeg dit niet schoon. Lees het na op herkenbare details.</b></p>' : '') + (k.afwijkend ? '<p><b>Let op: verstuurd vanaf een ander adres dan bij ons bekend.</b></p>' : '') + '<p id="uit">' + (k.wacht ? 'Doorlaten of tegenhouden?' : k.weg ? 'Al tegengehouden.' : 'Al doorgelaten.') + '</p>' + (k.wacht ? '<p><button class="btn" data-k="1">Laat door</button><button class="btn" data-k="0" style="background:#fff;color:#111113">Houd tegen</button></p>' : '') + kaart('Eigenaar', k.eigenaar) + kaart('Koper', k.koper) + knopJs({ t, n, s }, "j.door?(j.verstuurd?'Doorgelaten en verstuurd.':'Doorgelaten, maar de mail ging niet weg (staat de mail aan?).'):'Tegengehouden.'"));
      }
      if (op === 'mailin') { if (req.method !== 'POST') return stuur(res, 405, 'application/json', '{"ok":false}', 'no-store'); const b = await leesBody(req); const r = await MAIL.mailIn(kv, b, { meld, ai: o => berichten({ ...o, model: HAIKU }) }); return stuur(res, 200, 'application/json', JSON.stringify({ ok: r.ok, waarom: r.waarom }), 'no-store'); }
      if (op === 'mailronde') return stuur(res, 200, 'application/json', JSON.stringify(await MAIL.ronde(kv, { meld })), 'no-store');
      if (!beschermd) return stuur(res, 404, 'application/json', '{}', 'no-store');
      if (op === 'mailzet') return stuur(res, 200, 'application/json', JSON.stringify({ domein: await MAIL.domein(kv, q.get('maak') === '1'), haak: q.get('maak') === '1' ? await MAIL.haak(kv, BASE + '/?op=mailin') : undefined }, null, 1), 'no-store');
      if (op === 'mailaan') { if (q.get('zet') === '1' && !MAIL.SITE_PRIJS_GELIJK) return stuur(res, 200, 'application/json', JSON.stringify({ fout: 'De mail gaat nog niet aan: de site noemt een andere prijs dan de mails (eerste introductie gratis tegenover eerste ronde gratis en daarna 250 euro). Eerst de prijszinnen op de site gelijk trekken en SITE_PRIJS_GELIJK in lib/sealed-mail.js op true zetten.' }, null, 1), 'no-store'); if (q.get('zet') === '1' || q.get('zet') === '0') await kv.set('si:mail:aan', q.get('zet') === '1' ? 1 : 0); if (q.get('keur') === '1' || q.get('keur') === '0') await kv.set('si:mail:keur', q.get('keur') === '1' ? 1 : 0); if (q.get('nodig') === '1') await kv.del(['si:nodig:uit']); if (q.get('nodig') === '0') await kv.set('si:nodig:uit', { at: new Date().toISOString(), waarom: 'met de hand stilgezet' }); return stuur(res, 200, 'application/json', JSON.stringify(await MAIL.mailStand(kv), null, 1), 'no-store'); }
      if (op === 'maildomeinweg') return stuur(res, 200, 'application/json', JSON.stringify(await MAIL.domeinWeg(kv, q.get('naam') || ''), null, 1), 'no-store');
      if (op === 'mailstand') return stuur(res, 200, 'application/json', JSON.stringify(await MAIL.mailStand(kv), null, 1), 'no-store');
      // De mailroute van 21 nov 2026: domeinen bij Resend (alleen lezen), de stand per markt, en uitnodigen. Uitnodigen is één mail per keer,
      // pas na Henkjans "verstuur" in de chat; &proef=1 geeft alleen de tekst terug.
      if (op === 'maildomeinen') return stuur(res, 200, 'application/json', JSON.stringify(await MAIL.domeinen(kv), null, 1), 'no-store');
      if (op === 'markt') return stuur(res, 200, 'application/json', JSON.stringify(await MAIL.marktStand(kv), null, 1), 'no-store');
      if (op === 'nodig') return stuur(res, 200, 'application/json', JSON.stringify(await MAIL.nodig(kv, { rol: q.get('rol') || 'betaler', markt: q.get('markt') || 'bedrijf', groep: q.get('groep') || '', aan: q.get('aan') || '', naam: q.get('naam') || '', zin: q.get('zin') || '', soort: q.get('soort') || '', taal: q.get('taal') || 'nl', proef: q.get('proef') === '1' }), null, 1), 'no-store');
      if (op === 'mailproef') { const v = MAIL.voorbeelden(q.get('taal') || 'nl', q.get('markt') || 'bedrijf'); return stuur(res, 200, 'text/plain; charset=utf-8', Object.entries(v).map(([k, [o, x]]) => '== ' + k + ' ==\nOnderwerp: ' + o + '\n\n' + x).join('\n\n\n') + '\n', 'no-store'); }
    } catch (err) { return stuur(res, 503, 'application/json', JSON.stringify({ ok: false, error: 'unavailable' }), 'no-store'); }
  }
  if (op === 'kopers') {
    if (!process.env.HJDK_TOKEN || q.get('token') !== process.env.HJDK_TOKEN) return stuur(res, 403, 'application/json', '{"ok":false}', 'no-store');
    return stuur(res, 200, 'application/json', JSON.stringify({ ...(await lijstKopers(kv)), mailAan: !!process.env.SEALED_MAIL_FROM || await MAIL.mailAan(kv), gesprekken: await gesprekkenLijst(kv) }, null, 1), 'no-store');
  }
  if (op === 'indexnow') return eigenaar(op, res);
  if (op === 'intents') {
    if (!process.env.HJDK_TOKEN || q.get('token') !== process.env.HJDK_TOKEN) return stuur(res, 403, 'application/json', '{"ok":false}', 'no-store');
    return eigenaar(op, res);
  }
  if (op === 'overdracht') { const r = await overdracht(kv, { proefStand, proefTekst }); res.setHeader('X-Robots-Tag', 'noindex'); if (q.get('format') === 'json') return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify({ werking: VAST, stand: r }, null, 1), 'no-store', '', 'noindex'); return stuur(res, 200, 'text/plain; charset=utf-8', VAST + '\n' + overdrachtTekst(r) + '\n', 'no-store'); }
  if (op === 'robots') return stuur(res, 200, 'text/plain; charset=utf-8', ROBOTS);
  if (op === 'sitemap') return stuur(res, 200, 'application/xml; charset=utf-8', sitemap());
  if (op === 'llms') return stuur(res, 200, 'text/plain; charset=utf-8', llms());
  if (op === 'zicht') return stuur(res, 200, 'application/json; charset=utf-8', JSON.stringify(zichtJson(), null, 1));
  if (op === 'logo') return stuur(res, 200, 'image/svg+xml', LOGO_SVG, 'public, max-age=86400');
  if (op === 'icon') { const f = ICONS[q.get('f') || '']; if (!f) return stuur(res, 404, 'text/plain', '', 'no-store'); res.statusCode = 200; res.setHeader('Content-Type', f[0]); res.setHeader('Cache-Control', 'public, max-age=604800'); return res.end(Buffer.from(f[1], 'base64')); }
  if (op === 'manifest') return stuur(res, 200, 'application/manifest+json', MANIFEST, 'public, max-age=86400');
  if (op === 'key') return stuur(res, 200, 'text/plain; charset=utf-8', INDEXNOW_KEY, 'public, max-age=86400');
  const taal = q.get('taal') || '', slug = q.get('slug') || '';
  const opts = { gscMeta: GSC_META };
  // myway.chat: de voordeur is de schone MyWay-chat (Henkjan 3 dec 2026: "Ik wil morgen myway goed gaan trainen met echte mensen").
  const mwHost = /(^|\.)myway\.chat$/i.test(String(req.headers.host || '').split(':')[0]);
  if (mwHost && !slug && (!taal || ['nl', 'en', 'de'].includes(taal))) return mywayPagina(['nl', 'en', 'de'].includes(taal) ? taal : MW.taalVan(req, q), taal ? 'https://myway.chat/' + taal : undefined);
  if (slug && ['nl', 'en', 'de'].includes(taal)) { const A = await import('../lib/antwoord.js'); const ap = A.zoek(taal, slug);
    if (ap) return stuur(res, 200, 'text/html; charset=utf-8', await A.render(kv, ap, { zicht: !/bot|crawler|spider|headless/i.test(String(req.headers['user-agent'] || '')), v2: q.get('v') === '2', voor: String(q.get('voor') || '').slice(0, 80) }), 'private, no-store', taal, A.AW_LIVE ? '' : 'noindex, follow'); }
  if (!taal) {
    res.setHeader('Vary', 'Accept-Language, Cookie');
    const k = kiesTaal(req);
    if (k) { res.statusCode = 302; res.setHeader('Location', '/' + k + (u.search || '')); res.setHeader('Cache-Control', 'private, no-store'); return res.end(); }
    return stuur(res, 200, 'text/html; charset=utf-8', renderChatPage('en', null, { ...opts, growthScript: GROWTH_SCRIPT, links: infoLinks('en') }), 'private, no-store', 'en');
  }
  const chatOpts = { ...opts, growthScript: GROWTH_SCRIPT };
  // Onbekend adres: dezelfde chatpagina als de voordeur, met 404 en noindex (de oude blauwe hub is weg).
  const nietGevonden = t => stuur(res, 404, 'text/html; charset=utf-8', renderChatPage(t, null, { ...chatOpts, links: infoLinks(t), noindex: true }), 'public, max-age=60', t);
  if (!UI[taal]) return nietGevonden('en');
  if (!slug) return stuur(res, 200, 'text/html; charset=utf-8', renderChatPage(taal, null, { ...chatOpts, links: infoLinks(taal) }), 'public, max-age=60, s-maxage=300', taal);
  if (zoekLp(taal, slug)) return stuur(res, 200, 'text/html; charset=utf-8', renderChatPage(taal, zoekLp(taal, slug), chatOpts), 'public, max-age=60, s-maxage=300', taal, LP_INDEX ? '' : 'noindex, follow');
  // Opgeruimd 17 nov 2026 (Henkjan: "Ja prima voer door"): executive-pagina's, oud formulier, oude partijpagina en 'goede reactie' sturen door.
  const naar = doorsturen(taal, slug);
  if (naar) { res.statusCode = 301; res.setHeader('Location', naar); res.setHeader('Cache-Control', 'public, max-age=3600'); res.setHeader('X-Robots-Tag', 'noindex'); return res.end(); }
  const info = infoPagina(taal, slug, { mail: await MAIL.mailAan(kv).catch(() => false) });
  if (info) return stuur(res, 200, 'text/html; charset=utf-8', renderChatPage(taal, null, { ...chatOpts, pagina: info, links: infoLinks(taal, slug) }), 'public, max-age=60, s-maxage=300', taal);
  if (slug === 'start' && taal === 'nl' && q.get('proef') === 'deelvoorstel') return stuur(res, 200, 'text/html; charset=utf-8', gwDeelvoorstelProef(q), 'private, no-store', taal, 'noindex, nofollow');
  if (slug === 'start' && taal === 'nl' && q.get('proef') === 'voorstellen') return stuur(res, 200, 'text/html; charset=utf-8', gwVoorstelProef(q.get('weeg')), 'private, no-store', taal, 'noindex, nofollow');
  if (slug === 'start' && GW_TALEN.includes(taal)) return stuur(res, 200, 'text/html; charset=utf-8', gwPagina(taal, { geo: geoUit(req), zoek:q, open: q.get('voor')==='bedrijf' ? [] : await openPills(kv, taal), growthScript: GROWTH_SCRIPT }), 'private, no-store', taal, 'noindex, follow');
  if (slug === 'k' && GW_TALEN.includes(taal)) return stuur(res, 200, 'text/html; charset=utf-8', gwStatusPagina(taal, await gwKaart(kv, q.get('i'), q.get('s'))), 'private, no-store', taal, 'noindex, nofollow');
  if (slug === 'gesprek') return stuur(res, 200, 'text/html; charset=utf-8', renderThreadPage(taal), 'private, no-store', taal, 'noindex, nofollow');
  if (slug === 'manage') return stuur(res, 200, 'text/html; charset=utf-8', renderManagePage(taal), 'private, no-store', taal, 'noindex, nofollow');
  return nietGevonden(taal);
}

