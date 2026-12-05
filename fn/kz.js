import { sbIn, sbSectie, SB_CSS, SB_SCRIPT } from '../lib/sharedby-terug.js';
import { faqZonderDubbel } from '../lib/faq-dubbel.js';
import { ervRoute } from '../lib/ervaringen.js';
import { vulAan } from '../lib/aanvulling.js';
import { HUISSTIJL_CSS, FAVICON, voetEenRegel, chatErbij } from '../lib/huisstijl.js';
import { leesbaarBlok, antwoordBlok } from '../lib/leesbaar.js';
import { kzuxBlok, zoekLogJs } from '../lib/kzux.js';
import { trendingBlock } from '../lib/guide-usage.js';
import { koopBlok, koopMeetScript } from '../lib/koopblok.js';
import { kadolyBlok, KDB_CSS } from '../lib/kz-kadoly.js';
import { FN_JS } from '../lib/funnel.js'; // funnel per persoon (18 nov 2026)
// KEUZEHULP, interactieve koopgidsen op een eigen domein (3 vragen -> één advies -> bol).
//   GET /keuzehulp                 overzicht (ook / op het eigen domein)
//   GET /keuzehulp/<slug>          keuzehulp-pagina (vragen + advies; server-side al gevuld voor Google)
//   GET /api/kz/advies?slug&a=0-1-2  JSON: 3 producten voor deze antwoordroute (bol-API, prijs van nu, leert op kliks)
//   GET /keuzehulp/sitemap.xml, /over, /privacy
// Teksten: data/kz.json (seed) + KV hjdk:kz:<slug> (door de cloudtaak toegevoegd). Subid per route: kz_<slug>-<route> -> /api/bol/learn ziet orders per route.
//   v27: eigen domein keuzehulp.best; elke dag één nieuwe keuzehulp (publishAt in data/kz.json); abonnees (POST /api/kz/abo, e-mail of Google One Tap) krijgen
//        direct een welkomstmail en elke ochtend de nieuwe (cron /api/kz/dag); terugmailen (reply-to) of inspreken (microfoon -> /api/kz/vraag met audio, komt als bijlage
//        in je mail); betaald verkeer (?clickid=&zoneid=&utm_source=propellerads) telt per zone/creative, meldt bol-klik én inschrijving als conversie (goal 1) en
//        orders via /api/bol/learn (goal 2); aanmeldblok en onderwerpregel leren (Thompson). Beheer: /api/kz/stats?token=
import { extraItems } from '../lib/keuze-extra-content.js';
import { look, ACCENTS, lookNieuw } from '../lib/look.js';
import { rankUsage, usageDays, dailyUsage } from '../lib/guide-usage.js';
import { colourTag, measureTag } from '../lib/kleur.js';
const MEETTAG = measureTag('kz', 'a[data-kz],a[data-deal],a[href*="bol.com"]', '.opt,.kx-ps button,#kxf button', 'nl');
import { organicOpportunities } from '../lib/organic-policy.js';
const BOOST = { set: new Set(), at: 0 };
async function pinStats(items, d) { // 14 dagen Pinterest-resultaat per keuzehulp en per beeldvariant; 1x per dag berekend
  const ck = 'hjdk:kz:pinstat:' + d; try { const c = await kv.get(ck); if (c && c.bestV != null) return c; } catch (e) {}
  const days = Array.from({ length: 14 }, (_, k) => new Date(Date.now() - k * 864e5).toISOString().slice(0, 10)); const keys = [], idx = [];
  items.forEach(i => days.forEach(dd => { keys.push('c:kz-sp-' + dd + '-pinterest-' + i.slug); idx.push([i.slug, 'v']); keys.push('c:kz-sc-' + dd + '-pinterest-' + i.slug); idx.push([i.slug, 'c']); }));
  days.forEach(dd => [0, 1, 2, 3].forEach(v => { keys.push('c:kz-pvv-' + dd + '-v' + v); idx.push(['#v', v]); }));
  const vals = []; for (let k = 0; k < keys.length; k += 500) { try { (await kv.mget(...keys.slice(k, k + 500))).forEach(x => vals.push(Number(x) || 0)); } catch (e) { keys.slice(k, k + 500).forEach(() => vals.push(0)); } }
  const slug = {}, vv = [0, 0, 0, 0]; idx.forEach(([a, b], k) => { const n = vals[k]; if (!n) return; if (a === '#v') vv[b] += n; else { const x = slug[a] || (slug[a] = { v: 0, c: 0 }); x[b] += n; } });
  const pub = [0, 0, 0, 0]; try { const logs = await kv.mget(...days.map(dd => 'hjdk:kz:pinlog:' + dd)); logs.forEach(l => { if (l) [0, 1, 2, 3].forEach(v => { pub[v] += Number(l['v' + v]) || 0; }); }); } catch (e) {}
  const rate = [0, 1, 2, 3].map(v => (vv[v] + 1) / (pub[v] + 4)); const bestV = rate.indexOf(Math.max(...rate));
  const out = { dag: d, slug, varianten: vv, gepubliceerd: pub, bestV }; try { await kv.set(ck, out, { ex: 2 * 86400 }); } catch (e) {} return out;
}
const SPEER = { speer: ['printer'], hubs: [], vind: [], at: 0 };
// Kern (18 nov 2026, Henkjan: "Ja voer uit . Eerst vindbaar worden, dan pas meer pagina's"): Google kende 397 van de 514 keuzehulpen niet en kwam ~20 keer
// per week langs. Daarom: de sterkste keuzehulpen (in Google, vertoningen, gebruik, seizoen) blijven open en in de sitemap; de rest staat op noindex,follow
// en uit de sitemap tot de kern goed in Google staat. Nooit dicht: wat Google al opnam, wat vertoningen heeft en pagina's van lopende gsc-proeven.
// Groeien: staat 80% van de kern in Google, dan komen er elke 7 dagen 20 bij (de volgende op score). Opgeslagen in kv kz:kern; nieuwbouw pauzeert zolang
// (lib/organic-policy.js), het verversen richt zich op de kern (fn/kzmaak.js). Overzicht: /api/kz?op=kern.
const KERN_N = 100, KERN_GROEI = 20;
const KERNC = { at: 0, v: null };
async function kernNu() { if (Date.now() - KERNC.at < 600000) return KERNC.v; try { const k = await kv.get('kz:kern'); KERNC.v = k && k.actief && Array.isArray(k.slugs) ? Object.assign({}, k, { set: new Set(k.slugs) }) : null; } catch (e) {} KERNC.at = Date.now(); return KERNC.v; }
const kernDicht = (k, slug) => !!(k && k.set && !k.set.has(slug));
async function kernBereken() {
  const items = await allItems(); const KW = await kwaliteit('kz').catch(() => ({})); const dun = KW.dun || {};
  const map = (await kv.get('hjdk:gsc:index:kz:map').catch(() => null)) || {}; const g = (await kv.get('hjdk:gsc:kz').catch(() => null)) || {}; const U = await usage().catch(() => ({}));
  const imp = {}; const zet = (s, i, c) => { if (!s) return; imp[s] = imp[s] || { imp: 0, clicks: 0 }; imp[s].imp = Math.max(imp[s].imp, Number(i) || 0); imp[s].clicks = Math.max(imp[s].clicks, Number(c) || 0); };
  Object.entries(g.paginaImp || {}).forEach(([p, v]) => zet(String(p).replace(/^\/(keuzehulp\/)?/, ''), v[0], v[1])); (g.laagCtr || []).forEach(x => zet(x.slug, x.imp, x.clicks)); (g.kansen || []).forEach(x => zet(x.slug, x.imp, 0));
  const exp = (await kv.get('zicht:exp:kz').catch(() => null)) || []; const proef = new Set(exp.filter(p => p.status === 'loopt' && p.metric === 'gsc').flatMap(p => [...(p.urls || []), ...(p.controle || [])]).map(u => { try { return new URL(u).pathname.slice(1); } catch (e) { return ''; } }));
  const oud = await kv.get('kz:kern').catch(() => null); const m = new Date().getUTCMonth();
  const rij = items.filter(i => !dun[i.slug]).map(i => { const st = map[DOMAIN + '/' + i.slug] || {}; const pass = st.v ? st.v === 'PASS' : !!(oud && (oud.inGoogle || []).includes(i.slug));
    // 19 nov 2026 (dagcontrole): verse indexcheck gaat voor; eerder bleef 'in Google' plakken (101 van 138 terwijl Google er 14 toonde), de kern zelf blijft wel staan
    const b = U[i.slug] || {}; const x = imp[i.slug] || { imp: 0, clicks: 0 };
    const seizoen = (m === 10 || m === 11) && /kerst|sinterklaas|cadeau|advent|winter|black-friday|oliebol|vuurwerk|gourmet|fondue|raclette/.test(i.slug) ? 150 : 0;
    const score = (pass ? 1000 : 0) + 3 * x.imp + 50 * x.clicks + 5 * (b.clk || 0) + 2 * (b.adv || 0) + (b.page || 0) + seizoen;
    return { slug: i.slug, pass, imp: x.imp, score, moet: pass || x.imp > 0 || proef.has(i.slug) || i.kern === true }; }) // kern: true = met de hand geschreven pagina met eigen vraag uit Demand Radar (Henkjan 18 nov: "gewoon dikke top content maken"), altijd open
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
  let kern = new Set([...(oud && oud.actief ? oud.slugs : []), ...rij.filter(r => r.moet).map(r => r.slug)].filter(s => rij.some(r => r.slug === s)));
  for (const r of rij) { if (kern.size >= KERN_N) break; kern.add(r.slug); }
  const inGoogle = rij.filter(r => r.pass && kern.has(r.slug)).map(r => r.slug); const pct = kern.size ? inGoogle.length / kern.size : 0;
  let groei = oud && oud.groeiAt || null; if (oud && oud.actief && pct >= 0.8 && (!groei || Date.now() - Date.parse(groei) > 7 * 864e5)) { let n = 0; for (const r of rij) { if (n >= KERN_GROEI) break; if (!kern.has(r.slug)) { kern.add(r.slug); n++; } } if (n) groei = new Date().toISOString(); }
  const volgorde = rij.filter(r => kern.has(r.slug)).map(r => r.slug); // sterkste eerst; het verversen neemt eerst wat nog niet in Google staat
  const out = { at: new Date().toISOString(), actief: true, sinds: (oud && oud.sinds) || new Date().toISOString().slice(0, 10), n: kern.size, dicht: rij.length - kern.size, inGoogle, pctInGoogle: Math.round(pct * 100), groeiAt: groei, slugs: volgorde, nogNietInGoogle: volgorde.filter(s => !inGoogle.includes(s)), regel: 'kern open en in de sitemap, de rest noindex,follow; bij 80% van de kern in Google elke 7 dagen 20 erbij' };
  await kv.set('kz:kern', out).catch(() => {}); KERNC.at = 0;
  if (!(oud && oud.actief)) { try { const l = exp.map(p => p.status === 'loopt' && p.les === 'interne-links-niet-geindexeerd' ? Object.assign({}, p, { status: 'gestopt', toel: 'Gestopt 18 nov 2026: strategie kern (Henkjan); pagina\'s buiten de kern staan op noindex, dus de controlegroep is niet meer vergelijkbaar.' }) : p); await kv.set('zicht:exp:kz', l); } catch (e) {} }
  return out;
}
// proef ZICHT 'interne-links-niet-geindexeerd': 1 op 5 pagina's (vaste hash) krijgt GEEN extra links en dient als controlegroep
const isControle = slug => { let h = 0; for (const c of String(slug)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 5 === 0; }; // speerpunten (eerst scoren) en knooppunten (scoren al: geven door), 10 min in het geheugen
const kzNorm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function kzNaam(item) { // productnaam zoals mensen 'keuzehulp <naam>' zoeken
  if (item.naam) return item.naam; let n = String(item.slug || '').replace(/^beste-/, '').replace(/-(kiezen|kopen|keuzehulp)$/, '').replace(/-/g, ' ').replace(/^([a-z]) /, '$1-').replace(/ ([a-z])(?= |$)/g, '-$1');
  const t = String(item.term || '').toLowerCase().trim(); if (t && kzNorm(t) === kzNorm(n)) n = t; return n;
}
function kzTitle(item) {
  const st = String(item.seoTitle || '').trim(); if (item.titleFixAt && st) return st; if (/^keuzehulp\s/i.test(st)) return st;
  const rest = (st || item.h1 || item.title || '').replace(/\s*\|.*$/, '').trim(); const i = rest.indexOf(':');
  let tail = i > 0 ? rest.slice(i + 1).trim() : (item.h1 || rest); tail = tail.replace(/\s*\(?20\d\d\)?$/, '').trim();
  return 'Keuzehulp ' + kzNaam(item) + ': ' + (tail.charAt(0).toLowerCase() + tail.slice(1));
}
function speerBlok(all, curSlug) { // sitewide: interne links met de exacte zoekterm 'keuzehulp <product>' naar speerpunten en knooppunten
  const by = new Map(all.map(i => [i.slug, i])); const ls = [...new Set([...(SPEER.speer || []), ...(SPEER.hubs || [])])].filter(x => x !== curSlug && by.has(x)).slice(0, 6).map(x => by.get(x));
  const k = TODAY() < KERST.tot && curSlug !== KERST.slug ? '<a href="/' + KERST.slug + '">Keuzehulp kerstcadeau 2026</a> · ' : '';
  // pagina's die Google nog niet kent of nog niet opnam (dagelijkse indexcheck): extra interne links zodat Google ze vindt
  const vind = (SPEER.vind || []).filter(x => x !== curSlug && by.has(x)); let nv = vind;
  if (curSlug && vind.length) { let h = 0; for (const c of curSlug) h = (h * 31 + c.charCodeAt(0)) >>> 0; nv = Array.from({ length: Math.min(4, vind.length) }, (_, i) => vind[(h + i * 7) % vind.length]).filter((x, i, a) => a.indexOf(x) === i); }
  const nieuw = nv.length ? '<p class="rel" style="margin:10px 0 0"><b>' + (curSlug ? 'Ook nieuw' : 'Net toegevoegd') + ':</b> ' + nv.slice(0, curSlug ? 4 : 60).map(x => '<a href="/' + esc(x) + '">Keuzehulp ' + esc(kzNaam(by.get(x))) + '</a>').join(' · ') + '</p>' : '';
  if (!ls.length && !k && !nieuw) return ''; return (ls.length || k ? '<p class="rel" style="margin:18px 0 0"><b>Veel gebruikt:</b> ' + k + ls.map(i => '<a href="/' + esc(i.slug) + '">Keuzehulp ' + esc(kzNaam(i)) + '</a>').join(' · ') + '</p>' : '') + nieuw;
} // slugs met zoekkansen (positie 4-20), 10 min in het geheugen
let COLTAG = ''; // kleurtest-kopscript, per verzoek ververst in de handler
import { createHmac } from 'node:crypto';
import { kv } from '../lib/db.js';
import { searchCached } from '../lib/bol.js';
import { kinderfietsBlok, helmBlok, fietsmaatPagina, rekenKindPagina } from '../lib/rekenhulp.js';
import { overdrachtKz } from '../lib/overdracht-kz.js';
import { vapid, sendPush, subHash } from '../lib/push.js';
import seed from '../data/kz.json' with { type: 'json' };
import { kwaliteit } from '../lib/kwaliteit.js';
const seed2 = { items: [] }; // alles staat nu in één bestand (data/kz.json)
const UPDATED = '2026-10-03';

// bol Site_ID van keuzehulp.best = 1547300 (eigen kanaal "Keuzehulp", geactiveerd 5 okt 2026). BOL_SITE_KZ (Vercel of /setup) kan hem overschrijven.
let BOL_SITE = '1547300'; const SITE_KZ = { at: 0 };
async function siteKz() { if (Date.now() - SITE_KZ.at < 300000) return BOL_SITE; SITE_KZ.at = Date.now(); try { const v = String(process.env.BOL_SITE_KZ || (await secrets()).BOL_SITE_KZ || '').replace(/\D/g, ''); if (v.length >= 5) BOL_SITE = v; } catch (e) {} return BOL_SITE; }
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = v => '€' + Number(v).toFixed(2).replace('.', ',');
const SITE = seed.site;
const DOMAIN = 'https://' + (SITE.domain || 'keuzehulp.best');
const TODAY = () => new Date().toISOString().slice(0, 10);
const LIST = 'hjdk:kz:subs';
const PA_PB = 'https://ad.propellerads.com/conversion.php?aid=3772727&pid=&tid=151850&visitor_id={clickid}&payout=0.01';
const MD_PB = 'https://postback.mondiad.com/track?uid=31070&clickid={clickid}&payout=0.01';
const RA_PB = 'https://us.ahows.co/log?action=conversion&key={clickid}'; // RichAds: macro [CLICK_ID] in de campagne-URL
const pbFor = src => /mondiad/.test(src) ? MD_PB : /richads|^ra$/.test(src) ? RA_PB : PA_PB;
const bolLink = (url, subid) => 'https://partner.bol.com/click/click?p=1&t=url&s=' + BOL_SITE + '&f=TXL&url=' + encodeURIComponent(String(url).replace(/[?#].*$/, '')) + '&subid=' + encodeURIComponent(subid);
// korte code (10 tekens) van een clickid, voor in de bol-subid (zelfde als brugpagina; /api/bol/learn koppelt orders eraan)
function shortId(s) { let h1 = 0x811c9dc5, h2 = 0x01000193; for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 16777619) >>> 0; h2 = Math.imul(h2 + ch, 2246822519) >>> 0; } return (h1.toString(36) + h2.toString(36)).slice(0, 10); }
function gam(k) { let s = 0; for (let i = 0; i < Math.max(1, Math.round(k)); i++) s += -Math.log(1 - Math.random()); return s * (k / Math.max(1, Math.round(k))); }
function betaSample(succ, fail) { const a = gam(succ + 1), b = gam(fail + 1); return a / (a + b); }
async function pickVariant(prefix, n, succ, fail) { // Thompson: kies variant op tellers c:<prefix>-v<i>-<succ> / -<fail>
  let counts = []; try { counts = await kv.mget(...Array.from({ length: n }, (_, i) => ['c:' + prefix + '-v' + i + '-' + fail, 'c:' + prefix + '-v' + i + '-' + succ]).flat()); } catch (e) {}
  let best = 0, bs = -1; for (let i = 0; i < n; i++) { const f = Number(counts[i * 2]) || 0, s = Number(counts[i * 2 + 1]) || 0; const x = betaSample(s, Math.max(0, f - s)); if (x > bs) { bs = x; best = i; } } return best;
}
async function secrets() { try { return (await kv.get('hjdk:secrets')) || {}; } catch (e) { return {}; } }
async function resendKey() { if (process.env.RESEND_API_KEY || process.env.RESEND) return process.env.RESEND_API_KEY || process.env.RESEND; return (await secrets()).RESEND_API_KEY || ''; }
async function googleClientId() { if (process.env.GOOGLE_CLIENT_ID) return process.env.GOOGLE_CLIENT_ID; return (await secrets()).GOOGLE_CLIENT_ID || ''; }
async function hmacKey() { if (process.env.HJDK_TOKEN) return process.env.HJDK_TOKEN; let s = await secrets(); if (!s.NL_HMAC) { s.NL_HMAC = Math.random().toString(36).slice(2) + Date.now().toString(36); try { await kv.set('hjdk:secrets', s); } catch (e) {} } return s.NL_HMAC; }
async function sig(email) { return createHmac('sha256', await hmacKey()).update(String(email).toLowerCase()).digest('hex').slice(0, 24); }
async function emailFromCredential(cred) { // Google One Tap: bewijs bij Google controleren, alleen het e-mailadres gebruiken
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred)); const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.email) return null; const cid = await googleClientId(); if (cid && j.aud !== cid) return null; if (String(j.email_verified) !== 'true') return null; return String(j.email).toLowerCase();
}

const isLive = it => !it.publishAt || String(it.publishAt) <= TODAY();
/* vaste velden (item.vast, bijv. ['kort','faq'] bij kinderfiets): de seed wint van de automatische verversing, zodat feiten gelijk blijven aan de maattabel */
function vastTerug(seedIt, it) { (seedIt.vast || []).forEach(k => { if (seedIt[k] !== undefined) it[k] = seedIt[k]; }); return it; }
// dubbele categorieën samen (17 nov 2026): de oude categorie-adressen sturen met een 301 door naar de nieuwe (op=cat)
// 18 nov (Henkjan: "Categorien moet echt heel duidelijk zijn"): 25 losse categorieën terug naar 14 heldere; alles met cadeau in de naam onder Cadeaus.
const CAT_SAMEN = { 'Koken': 'Keuken & eten', 'Mode-accessoires': 'Kleding & mode', 'Mode / elektronica': 'Kleding & mode', 'Mode & accessoires': 'Kleding & mode', 'Kleding & schoenen': 'Kleding & mode', 'Verlichting': 'Wonen', 'Beauty': 'Verzorging & beauty', 'Verzorging': 'Verzorging & beauty', 'Verwarmen & koelen': 'Huishouden', 'Tuin': 'Tuin & klussen', 'Klussen': 'Tuin & klussen', 'Auto & onderweg': 'Tuin & klussen', 'Energie & wonen': 'Geld & verzekeringen', 'Sport': 'Sport & fiets', 'Dier': 'Huisdieren', 'Ondernemen & websites': 'Internet & online', 'Winkelen': 'Internet & online' };
const catVan = it => /(^|-)(cadeau|cadeautje|cadeautjes|schoencadeautjes)(-|$)|kerstcadeau|sinterklaascadeau/.test(String(it.slug || '')) ? 'Cadeaus' : (CAT_SAMEN[it.cat] || it.cat);
// één zin per categorie: bovenaan de categoriepagina en in de omschrijving (Google, AI)
const CAT_INFO = { 'Cadeaus': 'Cadeau per persoon, leeftijd en budget, voor Sinterklaas, kerst en verjaardagen.', 'Wonen': 'Matras, dekbed, kasten en lampen: wat past bij jouw huis en hoe je slaapt.', 'Keuken & eten': 'Airfryer, koffiemachine, blender en pannen: wat past bij hoe en voor hoeveel je kookt.', 'Elektronica': 'Laptop, telefoon, printer en spelcomputer: wat je echt nodig hebt voor jouw gebruik.', 'Huishouden': 'Stofzuiger, wasmachine, verwarming en airco: wat past bij jouw huis en gezin.', 'Speelgoed': 'Speelgoed en spellen per leeftijd, met wat kinderen er echt mee doen.', 'Kleding & mode': 'Jassen, schoenen, tassen, koffers en smartwatches: maat, gebruik en budget.', 'Sport & fiets': 'Fitness, hardlopen, fietsverlichting en wintersport: wat past bij hoe vaak je sport.', 'Verzorging & beauty': 'Tandenborstel, scheren, haar en huid: wat past bij jou.', 'Baby': 'Autostoel, kinderwagen, draagzak en commode: veilig en passend bij je gezin.', 'Huisdieren': 'Voer, mand, riem en kattenbak: wat past bij jouw dier.', 'Tuin & klussen': 'Gereedschap, tuin, thuisbatterij en laadpaal: wat past bij jouw klus.', 'Gezondheid': 'Bloeddrukmeter, thermometer en slapen: wat werkt en waar je op let.', 'Geld & verzekeringen': 'Zorgverzekering 2027, aanvullende verzekering, energie en andere polissen: premie, dekking en eigen risico naast elkaar.', 'Internet & online': 'Domeinnaam, webwinkels en online diensten: wat je kiest en waar je op let.' };
async function allItems(withFuture) {
  const extra = []; try { const idx = (await kv.get('hjdk:kz:index')) || []; const vals = idx.length ? await kv.mget(...idx.map(s => 'hjdk:kz:' + s)) : []; vals.forEach(v => { if (v && v.slug) extra.push(v); }); } catch (e) {}
  const seen = {}; const out = [];
  const ov = {}; extra.forEach(v => { if (v.override) ov[v.slug] = v; });
  extraItems('nl').concat(seed.items, seed2.items, extra.filter(v => !v.override)).forEach(it0 => { const it1 = !it0.tool && ov[it0.slug] ? vastTerug(it0, Object.assign({}, it0, ov[it0.slug])) : it0; const it = Array.isArray(it1.faq) && it1.faq.length > 1 ? Object.assign({}, it1, { faq: faqZonderDubbel(it1.faq) }) : it1; if (!seen[it.slug] && (withFuture || isLive(it))) { seen[it.slug] = 1; const c2 = catVan(it); out.push(c2 !== it.cat ? Object.assign({}, it, { cat: c2 }) : it); } });
  return vulAan('nl', out); // aanvulling uit de repo (lib/aanvulling.js, dagronde keuzehulpen)
}
export { allItems }; // ook gebruikt door het intentiemodel (lib/intentmodel.js)
async function getItem(slug, withFuture) { const all = await allItems(withFuture); return all.find(i => i.slug === slug) || null; }
// de nieuwste keuzehulp (vandaag of de laatst gepubliceerde): voor de welkomstmail en het "Nieuw vandaag"-blok
// Seizoenskalender NL: in dit venster komen deze keuzehulpen bovenaan ("Nu actueel") en krijgen ze voorrang in de dagmail
const SEASON = [
  { key: 'halloween', naam: 'Halloween', van: '10-01', tot: '10-31', slugs: ['halloween-kostuum-kind', 'halloween-kostuum-volwassene', 'halloween-decoratie', 'schmink-kind'] },
  { key: 'saldering', naam: 'Einde salderen (1 jan 2027)', van: '10-01', tot: '12-31', slugs: ['thuisbatterij'] },
  { key: 'herfst', naam: 'Herfst & winter', van: '10-01', tot: '12-31', slugs: ['winterjas-kind', 'snowboots-kind', 'donsdekbed', 'elektrische-deken', 'elektrische-kachel', 'luchtbevochtiger', 'lichtwekker', 'regenjas-kind', 'infraroodpaneel'] },
  { key: 'sinterklaas', naam: 'Sinterklaas', van: '10-15', tot: '12-05', slugs: ['schoencadeautjes', 'sinterklaas-cadeau-8-12', 'cadeau-kind-5-jaar', 'cadeau-peuter', 'sinterklaasspel', 'loopfiets', 'kinderfiets', 'tablet-kind'] },
  { key: 'blackfriday', naam: 'Black Friday', van: '11-15', tot: '12-01', slugs: ['airfryer', 'robotstofzuiger', 'koptelefoon', 'smartwatch', 'e-reader', 'soundbar', 'printer'] },
  { key: 'kerst', naam: 'Kerst & oud en nieuw', van: '11-01', tot: '12-31', slugs: ['kerstcadeau-partner', 'kerstcadeau-collega', 'kerstpakket', 'kerstservies', 'kunstkerstboom', 'kerstverlichting', 'gourmetstel', 'fondueset', 'raclette', 'adventskalender'] }];
function seasonsNow(d) { const md = (d || TODAY()).slice(5); return SEASON.filter(x => md >= x.van && md <= x.tot); }
// Google Trends NL (RSS, dagelijks via cron): welke zoekwoorden stijgen nu, en welke keuzehulpen passen daarbij
const norm = t => String(t || '').toLowerCase().replace(/[^a-z0-9àâäéèêëïîôöùûüç ]+/g, ' ').replace(/\s+/g, ' ').trim();
function matchTrend(term, items) { const t = norm(term); if (t.length < 3) return []; return items.filter(i => { const hay = norm(i.title + ' ' + i.term + ' ' + i.slug.replace(/-/g, ' ')); return t.split(' ').some(w => w.length >= 4 && hay.indexOf(w) >= 0); }).map(i => i.slug); }
async function trendsNow() { try { const t = await kv.get('hjdk:kz:trends'); return t && t.terms ? t : { at: 0, terms: [] }; } catch (e) { return { at: 0, terms: [] }; } }
const itemDate = it => [it.updatedAt, it.publishAt, UPDATED].filter(Boolean).filter(x => x <= TODAY()).sort().pop() || UPDATED;
const DAYK = () => TODAY().replace(/-/g, '');
const BOTRE = [['googlebot', /Googlebot|Google-InspectionTool|GoogleOther/i], ['bingbot', /bingbot/i], ['oai-searchbot', /OAI-SearchBot/i], ['chatgpt-user', /ChatGPT-User/i], ['gptbot', /GPTBot/i], ['claude-user', /Claude-User|Claude-SearchBot/i], ['claudebot', /ClaudeBot|anthropic-ai/i], ['perplexity-user', /Perplexity-User/i], ['perplexitybot', /PerplexityBot/i], ['applebot', /Applebot/i], ['duckduckbot', /DuckDuck/i], ['meta', /meta-external|facebookexternalhit/i], ['amazonbot', /Amazonbot/i]];
function botName(ua) { for (const [n, re] of BOTRE) if (re.test(ua)) return n; return /bot|crawl|spider|slurp|preview/i.test(ua) ? 'overig' : ''; }
function herkomst(req, q) { // waar komt een (niet-betaalde) bezoeker vandaan: zoekmachine, AI-assistent, social, direct
  const u = String(q.get('utm_source') || '').toLowerCase(); if (/chatgpt/.test(u)) return 'chatgpt'; if (/perplexity/.test(u)) return 'perplexity'; if (/pinterest/.test(u)) return 'pinterest'; if (/copilot/.test(u)) return 'copilot';
  const r = String(req.headers.referer || req.headers.referrer || ''); if (!r) return 'direct'; let h = ''; try { h = new URL(r).hostname.replace(/^www\./, ''); } catch (e) { return 'overig'; }
  if (/keuzehulp\.best$|hjdk-api/.test(h)) return 'intern'; if (/gemini\.google/.test(h)) return 'gemini'; if (/(^|\.)google\./.test(h)) return 'google'; if (/bing\.com$/.test(h)) return 'bing'; if (/duckduckgo/.test(h)) return 'duckduckgo';
  if (/chatgpt\.com$|openai\.com$/.test(h)) return 'chatgpt'; if (/perplexity/.test(h)) return 'perplexity'; if (/copilot\.microsoft/.test(h)) return 'copilot'; if (/claude\.ai$/.test(h)) return 'claude'; if (/pinterest\./.test(h)) return 'pinterest';
  if (/facebook|instagram|t\.co$|x\.com$|twitter|linkedin|reddit|tiktok|whatsapp/.test(h)) return 'social'; return 'overig';
}
function botHits(req, wat) { const b = botName(String(req.headers['user-agent'] || '')); return b ? [['c:hjdk6-kz-bott-' + b, 1], ['c:hjdk6-kz-bot-' + b + '-' + wat, 1]] : []; } // dagteller botd telt sinds 21 nov in de handler voor elke pagina (botDag)
export function botDag(req) { const b = botName(String(req.headers['user-agent'] || '')); return b && b !== 'overig' && /^(GET|HEAD)$/.test(req.method || 'GET') ? [['c:hjdk6-kz-botd-' + DAYK() + '-' + b, 1]] : []; } // 21 nov 2026: Googlebot werd alleen op productpagina's geteld; voorpagina, categorieën en gidsen (api/keuze-tools) niet, waardoor de crawlstop onterecht aan bleef
async function uitgelichtNu() { try { const u = await kv.get('hjdk:kz:uitgelicht'); if (u && u.dag && u.dag >= new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10) && Array.isArray(u.blokken)) return u.blokken.map(b => ({ naam: b.naam, waarom: b.waarom, slugs: b.slugs || [] })); } catch (e) {} return []; }
function recent(items, n) { const lim = new Date(Date.now() - 864e5).toISOString().slice(0, 10); const r = items.filter(i => i.publishAt && i.publishAt >= lim && i.publishAt <= TODAY()).sort((a, b) => String(b.publishAt).localeCompare(String(a.publishAt))); return r.length ? r.slice(0, n) : (newest(items) ? [newest(items)] : []); }
function newest(items) { const dated = items.filter(i => i.publishAt).sort((a, b) => String(b.publishAt).localeCompare(String(a.publishAt))); return dated[0] || items[items.length - 1] || null; }

// Gebruik en trechter per keuzehulp uit de tellers (c:hjdk6-kz-<slug>-page / -q0 / -q1 / -q2 / -adv / -clk), 1 uur cache.
async function usage() {
  try { const c = await kv.get('hjdk:kz:usage2'); if (c && c.at && Date.now() - c.at < 3600 * 1000) return c.by; } catch (e) {}
  const by = {}; let cursor = '0';
  try { const t0 = Date.now(); for (let i = 0; i < 5000 && Date.now() - t0 < 6000; i++) { const [c, keys] = await kv.scan(cursor, { match: 'c:hjdk6-kz-*', count: 5000 }); cursor = c;
      const vals = keys.length ? await kv.mget(...keys) : [];
      keys.forEach((k, j) => { const m = k.match(/^c:hjdk6-kz-(.+)-(page|q0|q1|q2|adv|clk)$/); if (!m) return; const b = by[m[1]] || (by[m[1]] = { page: 0, q0: 0, q1: 0, q2: 0, adv: 0, clk: 0 }); b[m[2]] += Number(vals[j]) || 0; });
      if (cursor === '0') break; } } catch (e) {}
  try { await kv.set('hjdk:kz:usage2', { at: Date.now(), by }); } catch (e) {}
  return by;
}
// score voor de volgorde op de startpagina: bol-kliks wegen 5x, een afgemaakt advies 2x, een bezoek 1x; nieuwe keuzehulpen krijgen een kans (Thompson)
function popScore(u) { const b = u || { page: 0, adv: 0, clk: 0 }; const s = b.clk * 5 + b.adv * 2 + b.page; const n = b.page + 1; const sample = Math.random(); return (s + 1) / n * (0.7 + 0.6 * sample) + Math.log(s + 1); }

// antwoordroute -> filters -> 3 producten (beste, goedkoper, luxer); kliks per product leren mee
function volledigeBatterijTitel(title) {
  title = String(title || '');
  return /thuis[\s-]?batterij|stekkerbatterij|plug[\s-]?in[\s-]?battery|solarbank|solarflow|venus\s+e\b/i.test(title)
    && !/uitbreidingsaccu|uitbreidingsbatterij|expansion battery|accukabel|verlengkabel|aansluitkabel|montagebeugel|installatieservice/i.test(title);
}

async function advise(item, route, tag) {
  if (item.tool) return { term: item.term, products: [] };
  const picks = route.map((a, i) => (item.questions[i] && item.questions[i].options[a]) || null).filter(Boolean);
  let term = item.term; let must = [], min = 0, max = 0;
  picks.forEach(o => { if (o.term) term = o.term; if (o.add) term += ' ' + o.add; if (o.must) must = must.concat(o.must.map(x => x.toLowerCase())); if (o.min) min = Math.max(min, o.min); if (o.max) max = max ? Math.min(max, o.max) : o.max; });
  let products = [], checkedAt = null;
  try { const r = await searchCached(term.trim(), { country: 'NL', size: 48, sort: 'RELEVANCE' }); checkedAt = r.at || null; products = (r.products || []).filter(p => p.price != null && p.image); } catch (e) {}
  if(item.slug==='thuisbatterij')products=products.filter(p=>!/laten aansluiten|aansluitservice|installatieservice|zoofy|uitbreidingsaccu|expansion battery|accukabel|verlengkabel/i.test(String(p.title||'')));
  // 23 nov 2026: op deze batterijvergelijking werd een losse HomeWizard P1-meter het advies. Alleen herkenbare complete batterijen doorlaten.
  if (item.slug === 'marstek-venus-e-3-vs-homewizard-vs-anker-solix') products = products.filter(p => volledigeBatterijTitel(p.title));
  /* harde antwoorden (optie.hard, bijv. de wielmaat bij kinderfiets): een product moet minstens één term van die optie in de titel hebben, anders wint een 26 inch stadsfiets met veel losse treffers bij een kind van 4 */
  const hard = picks.filter(o => o.hard && o.must && o.must.length).map(o => o.must.map(x => x.toLowerCase()));
  if (hard.length) { const ok = p => { const t = String(p.title).toLowerCase(); return hard.every(h => h.some(m => t.indexOf(m) >= 0)); }; const f = products.filter(ok); if (f.length) products = f; }
  const key = 'kz_' + item.slug + '-' + route.join('') + (tag || '');
  const hitsOf = p => { const t = String(p.title).toLowerCase(); return must.filter(m => t.indexOf(m) >= 0).length; };
  const score = p => { const hits = hitsOf(p); let s = hits * 2 + (p.rating || 3.5); if (min && p.price < min) s -= 3; if (max && p.price > max) s -= 3; if (p.strike && p.strike > p.price) s += 0.5; return s; };
  let ranked = products.map(p => Object.assign({}, p, { s: score(p), hits: hitsOf(p) })).sort((a, b) => b.s - a.s);
  const ids = ranked.slice(0, 12).map(p => 'c:hjdk6-kz-' + item.slug + '-' + p.id + '-clk');
  try { const clk = ids.length ? await kv.mget(...ids) : []; ranked.slice(0, 12).forEach((p, i) => { p.s += Math.min(3, (Number(clk[i]) || 0) / 10); }); ranked = ranked.sort((a, b) => b.s - a.s); } catch (e) {}
  const partner = pickPartner(item, route, key);
  const top = ranked.slice(0, 8); if (!top.length) return { key, term, at: checkedAt, products: partner ? [partner] : [] };
  const best = top[0];
  const fits = p => !must.length || p.hits >= Math.max(1, best.hits - 1); /* alternatieven moeten bij de antwoorden blijven passen */
  const cheaper = top.filter(p => p.id !== best.id && fits(p) && p.price < best.price && (p.rating || 0) >= 4 && !(min && p.price < min * 0.6)).sort((a, b) => a.price - b.price)[0] || null;
  const premium = top.filter(p => p.id !== best.id && fits(p) && (!cheaper || p.id !== cheaper.id) && p.price > best.price).sort((a, b) => b.price - a.price)[0] || null;
  const out = [{ role: 'Ons advies', p: best }]; if (cheaper) out.push({ role: 'Goedkoper alternatief', p: cheaper }); if (premium) out.push({ role: 'Als je meer wilt', p: premium });
  const list = out.map(x => ({ role: x.role, id: x.p.id, title: x.p.title, image: x.p.image, price: x.p.price, strike: x.p.strike, rating: x.p.rating, delivery: x.p.delivery, url: bolLink(x.p.url, key) }));
  if (partner) list.push(partner);
  return { key, term, at: checkedAt, products: list };
}

function koopAdvies(item, adv) {
  const fallback = 'https://partner.bol.com/click/click?p=1&t=url&s=' + BOL_SITE + '&f=TXL&url=' + encodeURIComponent('https://www.bol.com/nl/nl/s/?searchtext=' + encodeURIComponent(adv.term || item.term || kzNaam(item))) + '&subid=' + encodeURIComponent(adv.key || 'kz_' + item.slug + '-koop');
  return koopBlok({ market: 'nl', subject: kzNaam(item), slug: item.slug, products: adv.products, at: adv.at, fallback });
}

/* partnerproducten buiten bol (bijv. Jackery via Impact): kies het product dat het best bij de antwoorden past; prijs tonen we niet (die staat live bij de fabrikant) */
const IMPACT = { Jackery: 'https://itjackery.pxf.io/c/3526280/1762660/20686' };
function partnerLink(shop, url, key) { const b = IMPACT[shop]; return b ? '/api/keuze-tools?tool=aff&p=jackery-nl&s=' + encodeURIComponent(String(key || '').slice(0, 80)) + '&u=' + encodeURIComponent(url) : url; } // via lib/aff.js: klik-ID als subId1, verkoop komt terug (20 nov 2026)
function pickPartner(item, route, key) {
  if (!item.partners || !item.partners.length) return null;
  const sc = p => (p.fit || []).reduce((n, f, i) => n + (Array.isArray(f) && f.indexOf(route[i]) >= 0 ? (i === 0 ? 3 : 1) : 0), 0);
  const best = item.partners.map(p => ({ p, s: sc(p) })).filter(x => !x.p.fit || (x.p.fit[0] || []).indexOf(route[0]) >= 0).sort((a, b) => b.s - a.s)[0];
  if (!best) return null; const p = best.p;
  return { role: 'Direct bij ' + p.shop, id: p.id, title: p.title, image: p.image, price: null, shop: p.shop, url: partnerLink(p.shop, p.url, key) };
}

const CSS = look(ACCENTS.keuzehulp, { dark: false }); const CSS2 = lookNieuw(); let ONTWERP2 = false; // ?ontwerp=2: voorbeeld van de nieuwe huisstijl // huisstijl van nexy.help, accent groenblauw (licht: veel oude inline kleuren)

const INDEXNOW_KEY = '466971cbc1bbe43e6bb64a94465e4470'; /* openbare IndexNow-sleutel (staat ook als /466971cbc1bbe43e6bb64a94465e4470.txt); geen geheim */
const catSlug = c => String(c).toLowerCase().replace(/&/g, 'en').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const baseOf = req => DOMAIN; /* één canonieke host: het eigen domein */
const pathOf = (req, p) => p.replace(/^\/keuzehulp(?=\/|$)/, '') || '/';
const canon = p => DOMAIN + pathOf(null, p);
function shell(title, desc, body, canonical, extraHead) {
  // elke pagina de chat (Henkjan 18 nov 2026: "ALLES MoET een chat hebben"): sjablonen zonder chat krijgen hem onder de kop
  if (!/class="kx[ "]/.test(body) && /<h1/i.test(body)) { const sl = String(canonical || '').replace(/[?#].*$/, '').split('/').filter(Boolean).pop() || 'keuzehulp'; body = chatErbij(body, 'nl', { meet: { G: 'kz' }, chat: { slug: /\./.test(sl) ? 'keuzehulp' : sl } }); }
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><link rel="icon" type="image/svg+xml" href="${FAVICON}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="impact-site-verification" value="8d566ead-d770-473a-9a48-d48e24cd0bb9"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">${SITE.gsc ? '<meta name="google-site-verification" content="' + esc(SITE.gsc) + '">' : ''}${SITE.bing ? '<meta name="msvalidate.01" content="' + esc(SITE.bing) + '">' : ''}${PIN_VERIFY.v ? '<meta name="p:domain_verify" content="' + esc(PIN_VERIFY.v) + '">' : ''}<link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt"><link rel="alternate" type="application/rss+xml" title="Nieuwe keuzehulpen" href="/feed.xml">${canonical ? '<link rel="canonical" href="' + esc(canonical) + '">' : ''}<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:locale" content="nl_NL"><meta property="og:site_name" content="${esc(SITE.name)}">${extraHead || ''}<style>${ONTWERP2 ? CSS2 : CSS}</style>${COLTAG}${MEETTAG}<script src="/cm.js" data-site="keuzehulp" data-proef="keuzehulp" data-modal="geen" async></script></head><body>
<header class="topbar"><div class="wrap"><a class="mark" href="/keuzehulp">keuze<em>hulp</em></a><nav class="topnav" aria-label="Menu"><a href="/keuzehulp">Alle keuzehulpen</a><a href="/deals">Deals</a><a href="/keuzehulp/over">Over ons</a></nav></div></header>
<main><div class="wrap">${/class="ov[ "]/.test(body) ? body : '<div class="ov">' + body + '</div>'}</div></main>
${true ? voetEenRegel('nl') : `<footer><div class="wrap">${esc(SITE.name)} is een onafhankelijke keuzehulp van ${esc(SITE.owner)}, samengesteld door de redactie · <a href="/keuzehulp/over">Over ons</a> · <a href="/keuzehulp/privacy">Privacy</a> · <a href="https://wa.me/31655395630" rel="nofollow">WhatsApp de redactie</a><br><a href="/zorgverzekering">Zorgverzekering 2027 vergelijken</a> · <a href="/rotterdam">Diensten in Rotterdam vergelijken</a> (tandarts, kapper, garage en meer) · <a href="/huis-kopen">Huis kopen en makelaars per plaats</a> · <a href="/rijschool">Rijschool vergelijken per plaats</a> · <a href="/advocaat">Advocaat per gemeente</a><br>Ook voor kopers in de VS: <a href="https://whichtobuy.best/" hreflang="en" lang="en">whichtobuy.best</a> · in Duitsland: <a href="https://kaufberater.best/" hreflang="de" lang="de">kaufberater.best</a><br>Gratis van Kadoly: <a href="https://gids.kadoly.com/w">verlanglijstje maken</a> · <a href="https://gids.kadoly.com/w/lootjes">lootjes trekken</a> · <a href="https://gids.kadoly.com/w/gedicht">Sinterklaasgedicht maken</a><br>Cadeaugidsen van Kadoly: <a href="https://gids.kadoly.com/kaarsen-cadeau">kaarsen als cadeau</a> · <a href="https://gids.kadoly.com/badset-cadeau">badset als cadeau</a> · <a href="https://gids.kadoly.com/houten-bureau-accessoires">houten bureau-accessoires</a><br>Affiliate-vermelding: als je via onze link iets koopt bij bol, ontvangen wij een vergoeding. De prijs die je betaalt verandert daardoor niet. Prijzen en beoordelingen komen rechtstreeks van bol en worden elke 20 minuten ververst.</div></footer>`}
${HUISSTIJL_CSS}${koopMeetScript()}<script defer src="/api/vindbaarheid?op=tracker&v=2"></script>${FN_JS('')}</body></html>`;
}

// Overzichtspagina's (Henkjan 17 nov 2026: "Bovenin komt chat en aanmelden . Snel keuze . Alle andere keuzehulpen daaronder . Ook op de voorkant
// van keuzehulp. index verder zo clean mogelijk . FOoter is ook een shit zooi gewoon clean een regeltje maken"): categoriepagina's altijd, voorpagina
// eerst als voorbeeld met ?ontwerp=3. Volgorde: titel, metaregel met Volgen (lib/kzux.js), één zin, chat, Snel kiezen, de hele lijst, voet in één regel.
let NIEUW3 = false;
function VOET1() { return `<footer class="voet1"><div class="wrap"><a href="/keuzehulp">${esc(SITE.name)}</a> · onafhankelijk, merken kopen geen plek · <a href="/keuzehulp/over">Over ons</a> · <a href="/keuzehulp/privacy">Privacy</a> · <a href="https://wa.me/31655395630" rel="nofollow">WhatsApp</a> · Koop je via onze link, dan krijgen wij een vergoeding. Jouw prijs blijft gelijk.</div></footer>`; }
const OV_CSS = '<style>.ov-h{font-size:13px!important;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#6B7280;margin:40px 0 10px!important}.ov-snel{display:flex;flex-wrap:wrap;gap:8px;margin:0}.ov-snel a{display:inline-block;background:#EEF1FC;border-radius:999px;padding:9px 15px;font-size:16px;line-height:1.3;font-weight:500}.ov-l{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}.ov-l li{border-bottom:1px solid var(--line);margin:0}.ov-l a{display:block;padding:14px 0}.ov-l b{display:block;font-weight:600;color:var(--ink);font-size:18px;line-height:1.35}.ov-l span{display:block;font-size:15px;line-height:1.5;color:#6B7280;margin-top:3px}.ov-l a:hover b{color:var(--acc)}.ov-l a:hover{text-decoration:none!important}.ov-m{font-size:15px;color:#6B7280;margin:14px 0 0}footer.voet1{margin:56px 0 0;padding:20px 0 36px;font-size:14px;line-height:1.6;color:#6B7280}footer.voet1 a{color:#6B7280;text-decoration:none}footer.voet1 a:hover{color:var(--acc)}</style>';
const hoofd = s => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
const datumNL = d => { try { return new Date(d + 'T12:00:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return d; } };
const nmK = i => hoofd(String(i.term || kzNaam(i)).replace(/\s+/g, ' ').trim().slice(0, 40)); // korte naam zoals mensen zoeken (term), niet de slug
const voorbij = i => { const m = new Date().getUTCMonth(); return m >= 10 && /halloween|sint-maarten/.test(String(i.slug)); }; // na oktober geen Halloween of Sint-Maarten vooraan
const kortZin = (t, n) => { t = String(t || '').replace(/\s*[—–]\s*/g, ', ').replace(/\s+/g, ' ').trim(); if (t.length <= n) return t; return t.slice(0, n).replace(/\s\S*$/, '') + '…'; };
// 18 nov (Henkjan: "pak outname.now en gebruik dat design . Dus voor de serie aan keuzehulpen worden het dan blokjes en de lichtblauwe pills niet zo vullen"):
// opmaak van outname.now (styles.css en reply-flow.css): grijze lopende tekst, eyebrow klein in hoofdletters, blokken met dunne rand, geen gevulde pills.
const OV3_CSS = ''; // de opmaak staat sinds 18 nov in lib/huisstijl.js (één bron voor alle keuzehulpen) en komt via shell() als laatste stylesheet op elke pagina
const OV3_OUD = '<style>.ov{color:#3A3F47}.ov .crumbs{margin:0 0 26px!important}.ov-eb{font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:600;color:#6B7280;display:flex;align-items:center;gap:9px;margin:0 0 18px}.ov-eb i{width:7px;height:7px;border-radius:50%;background:#2B47C4;display:inline-block}.ov h1{font-size:clamp(35px,5.9vw,54px)!important;letter-spacing:-2.1px;line-height:1.09;margin:0 0 14px!important;max-width:750px}.ov p.kz-meta{font-size:14px!important;margin:0 0 22px!important}.ov p.ov-lead{font-size:18px;line-height:1.7;color:#3A3F47;max-width:650px;margin:0 0 30px}.ov .kx{border:1px solid #E5E7EB;border-radius:16px;padding:22px;box-shadow:0 5px 22px #15214b06;margin:0 0 8px}.ov h2.ov-h{font-size:11px!important;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;color:#6B7280;margin:64px 0 16px!important;line-height:1.4}.ov h2.ov-h2{font-size:29px!important;letter-spacing:-.9px;line-height:1.22;color:#111113;margin:0 0 18px!important}.ov-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.ov-g.twee{grid-template-columns:repeat(2,minmax(0,1fr))}.ov a.card.ov-k{padding:20px 20px 18px;gap:6px;border-radius:14px;color:#3A3F47!important;text-decoration:none!important}.ov-k .e{font-size:10px;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;color:#6B7280}.ov-k b{font-size:17px;line-height:1.35;color:#111113;font-weight:600;letter-spacing:-.01em}.ov-k .s{font-size:14px;line-height:1.7;color:#6B7280}.ov-k .m{margin-top:auto;padding-top:10px;font-size:14px;font-weight:500;color:#2B47C4}.ov-k:hover b{color:#2B47C4}.ov a.card.ov-r{flex-direction:row;justify-content:space-between;align-items:baseline;gap:16px;border:0;border-top:1px solid #E5E7EB;border-radius:0;padding:16px 0;font-weight:600;font-size:16px;color:#111113!important;text-decoration:none!important}.ov a.card.ov-r:last-child{border-bottom:1px solid #E5E7EB}.ov a.card.ov-r span{color:#2B47C4;font-weight:500}.ov a.card.ov-r:hover{color:#2B47C4!important}.ov-cs{display:flex;flex-wrap:wrap;gap:8px}.ov a.card.ov-c{display:inline-block;border:1px solid #E5E7EB;border-radius:999px;padding:8px 15px;font-size:14px;font-weight:500;line-height:1.3;color:#111113!important;text-decoration:none!important}.ov a.card.ov-c:hover{border-color:#2B47C4;color:#2B47C4!important}.ov a.card.ov-c.on{border-color:#111113}.ov-f{font-size:14px;line-height:1.7;color:#6B7280;margin:18px 0 0}@media(max-width:760px){.ov-g{grid-template-columns:repeat(2,minmax(0,1fr))}}.ov h1{color:#111113}@media(max-width:560px){.ov-g,.ov-g.twee{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ov a.card.ov-k{padding:14px 14px 12px}.ov-k .s{display:none}.ov-k b{font-size:15px}.ov-k .e{font-size:9px;letter-spacing:1px}.ov h1{font-size:38px!important;letter-spacing:-1.5px}.ov p.ov-lead{font-size:16px}.ov .kx{padding:16px}.ov h2.ov-h{margin-top:48px!important}}footer.voet1{margin:72px 0 0;padding:20px 0 36px;font-size:13px;line-height:1.6;color:#6B7280;border-top:1px solid #E5E7EB}footer.voet1 a{color:#6B7280;text-decoration:none}footer.voet1 a:hover{color:#2B47C4}body:has(.ov-lijst) #choice-updates{display:none!important}'
  // keuzehulppagina zelf (18 nov, Henkjan: "Nu deze paginas nog"): zelfde rust als outname.now; secties zonder kaders, vragen als blok met pills met rand
  + '.ov.gids .hero{padding:0}.ov .hero p.ov-eb{font-size:13px!important;letter-spacing:1px;color:#111113!important;margin:22px 0 18px!important;line-height:1.4;max-width:none}'
  + '.ov.gids .hero{padding:0}.ov .answer{background:#EEF1FC;border-radius:16px;padding:22px 24px;margin:8px 0 0}.ov .answer p{font-size:17px;line-height:1.7;color:#111113}.ov .answer .kicker{font-size:10px;letter-spacing:1.5px;color:#6B7280}'
  + '.ov .q{border:1px solid #E5E7EB;border-radius:16px;padding:22px;box-shadow:none;margin:14px 0 0}.ov .q h2{font-size:17px!important;letter-spacing:-.01em;margin:0 0 14px!important;color:#111113;font-weight:600}.ov .opts{gap:8px}.ov .opt{border-radius:999px;font-size:15px;min-height:42px;padding:9px 16px;border:1px solid #D1D5DB;color:#111113;background:#fff}.ov .opt:hover{border-color:#2B47C4;color:#2B47C4}.ov .opt.on{background:#111113;border-color:#111113;color:#fff;font-weight:500}'
  + '.ov .txt,.ov .box{border:0;padding:0;margin:64px 0 0;background:none;box-shadow:none;border-radius:0}.ov .txt h2,.ov .box h2,.ov .adv>h2{font-size:22px!important;letter-spacing:-.5px;color:#111113!important;margin:0 0 14px!important;font-weight:700}.ov .txt p,.ov .txt li{font-size:16px;line-height:1.75;color:#3A3F47}.ov .txt h3{font-size:16px!important;color:#111113}'
  + '.ov .adv{margin:48px 0 0}.ov .pr{border-radius:14px;padding:16px;gap:16px}.ov .pr.best{border-color:#2B47C4}.ov .pr .t{font-size:17px;line-height:1.35}.ov .pr .role{font-size:10px;letter-spacing:1.5px;color:#6B7280;opacity:1}.ov .pr .m{font-size:15px;color:#3A3F47}.ov .pr .btn{font-size:14px;padding:10px 18px}.ov .disc,.ov p.disc{font-size:13px;line-height:1.6;color:#6B7280;opacity:1}'
  + '.ov.gids>h2{font-size:22px!important;letter-spacing:-.5px;color:#111113;margin:56px 0 14px!important}.ov .guide-actions button{font:inherit;font-size:14px;border:1px solid #D1D5DB;background:#fff;border-radius:999px;padding:7px 14px;cursor:pointer}'
  + '.ov table{font-size:15px}.ov th{color:#6B7280;font-weight:600;font-size:13px}.ov details.faq summary{font-size:16px;color:#111113}.ov details.faq p{font-size:15px;line-height:1.75;color:#3A3F47}.ov .rel{font-size:15px;color:#6B7280}'
  // 18 nov (Henkjan: "1 kleur . doe hier maar zwart overal van sealedintent.com en niet zulke rare blob slop" en "Je volgt nog steeds outname.now design niet"):
  // één kleur (zwart), geen blauw, geen gekleurde vlakken; vragen als genummerde stappen zoals outname.now (.steps), geen kaders om secties.
  + ':root{--acc:#111113!important;--acc-2:#F3F4F6!important;--accent:#111113}.mark em{color:#111113!important;font-weight:400}.ov-eb i{background:#111113!important}'
  + '.ov a.card.ov-k:hover,.ov a.card.ov-c:hover,.ov a.card.ov-c.on{border-color:#111113!important}.ov-k:hover b,.ov a.card.ov-r:hover,.ov a.card.ov-c:hover,.ov-k .m,.ov a.card.ov-r span{color:#111113!important}'
  + '.ov .answer{background:#F3F4F6!important}.ov .pr.best,.ov .pr{border-color:#E5E7EB!important}.ov .opt:hover{border-color:#111113!important;color:#111113!important}'
  + '.kx-ps button:hover,.kx-cp button:hover,.kx-act button:hover,.kx-act a:hover,.kx-vb:hover,a.kx-r:hover .kx-k{border-color:#111113!important;color:#111113!important}form.kx-f button,#kxf button{background:#111113!important;color:#fff!important}form.kx-f:focus-within{border-color:#111113!important}'
  + 'main .btn,main a.btn,main .cta,main a.cta,main button.btn{background:#111113!important;border-color:#111113!important;color:#fff!important;box-shadow:none!important}main .btn.ghost,main .btn.sec{background:#fff!important;color:#111113!important}'
  + 'main a[style*="2B47C4"]:not([style*="background"]),main span[style*="2B47C4"],main p[style*="2B47C4"]{color:#111113!important}.ov [class*=decision],.ov [class*=koop],.ov .adv>div{border-color:#E5E7EB!important}'
  + 'main a:not(.card):not(.btn):not(.cta):not([class^=kx]):hover{text-decoration:underline!important;text-underline-offset:3px}.ov .txt a:not(.card),.ov .ov-f a,.ov details a,.ov td a{text-decoration:underline!important;text-underline-offset:3px;text-decoration-color:#B9BFC7!important}'
  + 'footer.voet1 a:hover{color:#111113!important;text-decoration:underline}'
  + '.ov .q{border:0!important;padding:0!important;margin:30px 0 0!important}.ov .q h2{display:flex;align-items:center;gap:12px;font-size:16px!important;margin:0 0 12px!important}.ov .q .qn{flex:none;width:30px;height:30px;border:1px solid #E5E7EB;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#111113}.ov .q .opts{padding-left:0}.ov .q:has(.qn) .opts{padding-left:42px}.ov .opt.on,.ov .opt.on:hover,.ov .opt.on:focus{background:#111113!important;border-color:#111113!important;color:#fff!important}.ov .opt:focus{outline:none!important;box-shadow:none!important}.ov .opt:focus-visible{outline:2px solid #111113!important;outline-offset:2px}'
  + '#choice-updates{border:0!important;border-top:1px solid #E5E7EB!important;border-radius:0!important;box-shadow:none!important;background:none!important;padding:28px 0 0!important;margin:64px 0 0!important}#choice-updates h2,#choice-updates h3{font-size:20px!important;letter-spacing:-.4px;color:#111113;margin:0 0 6px!important}#choice-updates p{font-size:15px!important;line-height:1.6;color:#3A3F47}#choice-updates a{font-size:13px;color:#6B7280!important}'
  // aanmeldblok onderaan in dezelfde vorm als het chatveld: één ronde balk met het veld en de knop erin
  + '#choice-updates form{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px!important;border:1.5px solid rgba(127,127,127,.45)!important;border-radius:999px!important;padding:5px 5px 5px 18px!important;max-width:560px;background:#fff!important;box-shadow:none!important;margin:14px 0 10px!important}#choice-updates form:focus-within{border-color:#111113!important}#choice-updates form input{flex:1 1 auto!important;min-width:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:8px 0!important;min-height:0!important;height:auto!important;background:transparent!important;font-size:16px!important;outline:0}#choice-updates form button,#choice-updates .btn{flex:none;background:#111113!important;border:0!important;color:#fff!important;border-radius:999px!important;min-height:42px!important;height:42px;padding:0 20px!important;font-size:15px!important;font-weight:600;white-space:nowrap}'
  + '</style>';
const ovKaart = (href, eb, titel, sub, meer) => `<a class="card ov-k" href="${esc(href)}">${eb ? `<span class="e">${esc(eb)}</span>` : ''}<b>${esc(titel)}</b>${sub ? `<span class="s">${esc(kortZin(sub, 120))}</span>` : ''}${meer ? `<span class="m">${esc(meer)} →</span>` : ''}</a>`;
const ovRegel = (href, titel) => `<a class="card ov-r" href="${esc(href)}">${esc(titel)}<span aria-hidden="true">→</span></a>`;
export { OV3_CSS, ovKaart, ovRegel, ovPil, kortZin }; // ook voor whichtobuy.best en kaufberater.best (fn/wtb.js)
const ovPil = (href, label, aan) => `<a class="card ov-c${aan ? ' on' : ''}" href="${esc(href)}">${esc(label)}</a>`;
// Chat op een overzicht: geen eigen pagina, dus de vragen komen uit de keuzehulpen eronder en het antwoord wijst naar die keuzehulp
function ovChat(term, ph, faq) {
  return kzuxBlok({ taal: 'nl', site: 'kzuxov', slug: '', term, kop: 'Waar twijfel je over?', ph, faq, t: { geen: 'Goede vraag. Die zetten we op de lijst voor een nieuwe keuzehulp. Kies hieronder alvast wat er het dichtst bij komt.', vraagVolg: 'Zal ik je elke ochtend de nieuwe keuzehulp van die dag sturen?', volgKnop: 'Elke ochtend de nieuwe keuzehulp', check: 'Check je mail en klik op de knop. Daarna krijg je elke ochtend de nieuwe keuzehulp.', volgOk: 'Gevolgd. Vanaf morgen krijg je elke ochtend de nieuwe keuzehulp.', volgt: 'Je volgt de keuzehulpen' } });
}
// zorgverzekering (lib/zorg.js) hoort in Geld & verzekeringen: de belangrijkste pagina's in de lijst, de rest via de hub
const ZORG_IN_CAT = [['', 'Zorgverzekering 2027'], ['goedkoopste-zorgverzekering-2027', 'Goedkoopste zorgverzekering'], ['beste-zorgverzekering-2027', 'Welke past bij mij'], ['aanvullende-verzekering-nodig', 'Aanvullende verzekering'], ['tandartsverzekering', 'Tandartsverzekering'], ['zorgtoeslag-2027', 'Zorgtoeslag 2027'], ['eigen-risico-2027', 'Eigen risico 2027'], ['overstappen-tot-wanneer-2027', 'Overstappen'], ['premie-zorgverzekering-2027', 'Premie 2027'], ['student', 'Voor studenten'], ['zzp', 'Voor zzp'], ['65-plus', 'Voor 65-plussers']];
async function zorgInCat() { try { const Z = await import('../lib/zorg.js'); const l = Z.chatItems(); return ZORG_IN_CAT.map(([s, naam]) => { const x = l.find(y => y.pad === '/zorgverzekering' + (s ? '/' + s : '')); return x ? Object.assign({}, x, { naam }) : null; }).filter(Boolean); } catch (e) { return []; } }

// antwoordblok zoals nexy.help: alleen de eerste zin vet
function firstBold(t) { t = String(t || ''); const x = t.match(/^([\s\S]+?[.!?])(\s+[\s\S]+)$/); return x ? '<strong>' + esc(x[1]) + '</strong>' + esc(x[2]) : esc(t); }
function productCard(x, i) {
  return `<div class="pr${i === 0 ? ' best' : ''}"><a href="${esc(x.url)}" target="_blank" rel="sponsored noopener nofollow" data-kz="${esc(x.id)}"><img src="${esc(x.image)}" alt="${esc(String(x.title || '').slice(0, 90))}" width="110" height="110" loading="lazy"></a><div><div class="role">${esc(x.role)}</div><div class="t">${esc(String(x.title).slice(0, 90))}</div><div class="m">${x.price == null ? 'Actuele prijs en acties bij ' + esc(x.shop || 'de winkel') : '<b>' + eur(x.price) + '</b>'}${x.strike && x.strike > x.price ? '<s>' + eur(x.strike) + '</s>' : ''}${x.rating != null ? ' · ★ ' + Number(x.rating).toFixed(1).replace('.', ',') : ''}${x.delivery && /morgen/i.test(x.delivery) ? ' · morgen in huis' : ''}</div><a class="btn" href="${esc(x.url)}" target="_blank" rel="sponsored noopener nofollow" data-kz="${esc(x.id)}">Bekijk bij ${esc(x.shop || 'bol')} →</a></div></div>`;
}

// Aanmeldblok: elke dag één nieuwe keuzehulp per mail. Drie teksten, Thompson op c:hjdk6-kz-abo-v<i>-imp / -sub. Daaronder: "mis je er een? typ of spreek in".
const ABO = [
  { h: 'Elke dag één nieuwe keuzehulp in je mail', p: 'Morgen komt er weer een bij. Wil je hem als eerste? Eén korte mail per ochtend, geen reclame, afmelden met één klik.' },
  { h: 'Mis geen enkele keuzehulp meer', p: 'We voegen elke dag een nieuwe toe. Laat je e-mail achter en je krijgt hem elke ochtend, met de prijs van die dag.' },
  { h: 'Twijfel je vaker? Dan maken we elke dag één keuze makkelijk', p: 'Elke ochtend een korte keuzehulp: drie vragen, één eerlijk advies. En je mag altijd terugmailen welke je mist.' }];
/* Meldingen per keuzehulp: prijsalarm, beter model, of (bij item.pushNote) regels die veranderen. Hooguit één melding per week per persoon. */
const PUSH = [
  { h: t => 'Prijsalarm: ' + t, p: 'Krijg een melding als de prijs van jouw advies daalt of als er een beter model is.' },
  { h: t => 'Blijf op de hoogte over ' + t, p: 'Eén melding als er iets verandert dat jouw keuze beïnvloedt: een lagere prijs of een beter model.' },
  { h: t => 'Black Friday-alarm: ' + t, p: 'Wij houden de prijs van jouw advies in de gaten tot en met Black Friday en melden het zodra hij echt zakt. Gratis.' },
  { h: t => 'Elke dag de beste deal voor ' + t, p: 'Eén korte melding per dag met de flinkste prijsdaling bij bol, gekozen bij jouw advies.' }
];
const PUSH_GAP = 7 * 86400 * 1000;
function pushBox(item, v, m) {
  const a = PUSH[v] || PUSH[0]; const t = item.term || item.title;
  return `<div class="txt" id="push" data-v="${v}" style="border:2px solid #14213d"><h2>🔔 ${esc(a.h(t))}</h2><p style="margin:0 0 12px;color:#44403c">${esc(a.p)}${item.pushNote ? ' ' + esc(item.pushNote) : ''}</p>
<button type="button" id="pushb" class="btn" style="border:0;cursor:pointer;background:#14213d">Zet meldingen aan</button>
<p id="pushst" style="font-size:14px;color:var(--acc);font-weight:600;margin:10px 0 0;display:none"></p>
<p style="font-size:13px;color:#78716c;margin:10px 0 0">Hooguit één melding per week. Geen reclame. Uitzetten kan altijd in je browser.</p></div>
<script>(function(){var S=${JSON.stringify(item.slug)},V=${v},H='/api/hjdk/stats/hits',Q=new URLSearchParams(location.search),Z=(Q.get('zoneid')||'').replace(/\\D/g,'').slice(0,12),b=document.getElementById('pushb'),st=document.getElementById('pushst');
function hit(k){try{navigator.sendBeacon(H,new Blob([JSON.stringify({hits:[[k,1]]})],{type:'text/plain'}))}catch(e){}}
function say(t){st.textContent=t;st.style.display=''}
function u8(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a}
var ok=('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window);
hit('hjdk6-kz-push-imp');hit('hjdk6-kz-push-v'+V+'-imp');
var on=false;try{on=!!localStorage.getItem('kz_push_'+S)}catch(e){}
if(on&&ok&&Notification.permission==='granted'){b.style.display='none';say('Meldingen staan aan voor deze keuzehulp.');return}
if(!ok){b.textContent='Liever per mail';b.addEventListener('click',function(){hit('hjdk6-kz-push-nosupport-mail');var a=document.getElementById('abo');if(a)a.scrollIntoView({behavior:'smooth'})});hit('hjdk6-kz-push-nosupport');return}
if(Notification.permission==='denied'){b.style.display='none';say('Meldingen staan uit in je browser. Wil je toch op de hoogte blijven? Gebruik de mail hieronder.');return}
var M=${m||0},asked=0;hit('hjdk6-kz-pushm-v'+M+'-imp');window.__kzPushM=M;window.__kzPushAsk=function(){if(asked||on||Notification.permission!=='default')return;asked=1;hit('hjdk6-kz-pushm-v'+M+'-ask');b.click()};
if(M===1)document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.opt'))window.__kzPushAsk()},true);
if(M===2)document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a[href*="partner.bol.com"]'))setTimeout(window.__kzPushAsk,0)},true);
b.addEventListener('click',function(){hit('hjdk6-kz-push-click');hit('hjdk6-kz-push-v'+V+'-click');b.disabled=true;b.textContent='Even geduld…';
navigator.serviceWorker.register('/sw.js').then(function(reg){return Notification.requestPermission().then(function(p){if(p!=='granted'){hit('hjdk6-kz-push-denied');b.style.display='none';say('Geen probleem, je krijgt geen meldingen.');throw 0}
return fetch('/api/kz/vapid').then(function(r){return r.json()}).then(function(j){return navigator.serviceWorker.ready.then(function(r2){return r2.pushManager.getSubscription().then(function(s){return s||r2.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(j.key)})})})})})}).then(function(s){
var r=window.__kzCur?window.__kzCur():'';return fetch('/api/kz/pushsub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:s.toJSON(),slug:S,v:V,zone:Z,cid:window.__kzCID||'',r:r})}).then(function(x){return x.json()})}).then(function(j){if(!j||!j.ok)throw 1;
hit('hjdk6-kz-push-ok');hit('hjdk6-kz-push-v'+V+'-ok');hit('hjdk6-kz-pushm-v'+(window.__kzPushM||0)+'-ok');hit('hjdk6-kz-push-'+S+'-ok');if(Z)hit('hjdk6-kz-paid-'+Z+'-sub');if(window.__kzFunOk)window.__kzFunOk('sub');if(window.__kzConv)window.__kzConv('push');
try{localStorage.setItem('kz_push_'+S,'1')}catch(e){}b.style.display='none';say('Top! Je krijgt een melding als er iets verandert. Hooguit één per week.')}).catch(function(e){if(e===0)return;hit('hjdk6-kz-push-fail');b.disabled=false;b.textContent='Zet meldingen aan';say('Dat lukte niet in deze browser. Probeer het nog eens of gebruik de mail hieronder.')})})})();</script>`;
}

// ---- Aanmelden: Google One Tap (automatisch, 1 tik) + lerende modal ("gratis / extreme aanbiedingen bij bol") + dealspagina ----
// Alles lerend via tellers (Thompson): welke tekst (mod), welk moment (modt) en welk One Tap-moment (ot) levert de meeste aanmeldingen op.
const MOD = [
  { k: 'Gratis bij bol', h: 'Gratis bij bol, elke ochtend in je mail', p: 'Wat je vandaag gratis of bijna gratis krijgt bij bol, plus de flinkste prijsdalingen. Eén mail per dag.', cta: 'Laat zien' },
  { k: 'Extreme aanbiedingen', h: '{tot} bij bol vandaag', p: 'Wij zoeken elke dag de echte aanbiedingen eruit: flinke korting, goede reviews. Jij krijgt ze elke ochtend.', cta: 'Stuur me de deals' },
  { k: 'Prijsalarm', h: 'Prijsalarm voor je {term}', p: 'Zakt de {term} die bij jou past in prijs, dan hoor je het als eerste. Plus elke ochtend de beste deals van bol.', cta: 'Zet prijsalarm aan' },
  { k: 'Mis niets', h: 'Mis geen enkele bol-deal meer', p: 'Elke ochtend de aanbiedingen die echt de moeite waard zijn. Geen spam, alleen wat flink is afgeprijsd.', cta: 'Ja, graag' }
];
const isDomainReq = req => { const h = String((req && req.headers && req.headers.host) || ''); return !!h && !/vercel\.app$|^localhost/.test(h); };
const dealsPath = req => isDomainReq(req) ? '/deals' : '/keuzehulp/deals';
async function dealsCache() { try { return (await kv.get('hjdk:kz:deals')) || null; } catch (e) { return null; } }
async function dealsRefresh() { // cron elke 3 uur: zoekt bij bol de grootste prijsdalingen in alle keuzehulp-onderwerpen (roulerend) + gratis e-books; leert van kliks
  const items = await allItems(); const terms = [...new Set(items.map(i => String(i.term || '').trim()).filter(Boolean))].sort();
  const per = 36; const slot = Math.floor(Date.now() / (3 * 3600e3)); const start = (slot * per) % Math.max(1, terms.length);
  const pick = terms.slice(start, start + per).concat(start + per > terms.length ? terms.slice(0, start + per - terms.length) : []);
  const prev = await dealsCache(); const pool = new Map();
  if (prev && Array.isArray(prev.deals)) prev.deals.filter(d => Date.now() - (d.seen || 0) < 30 * 3600e3).forEach(d => pool.set(d.ean || d.id, d));
  let fouten = 0;
  const zoek = async t => {
    try { const r = await searchCached(t, { country: 'NL', size: 48, sort: 'RELEVANCE' }); (r.products || []).forEach(p => { if (!p.image || p.price == null || !(p.strike > 0) || p.price < 5) return; const disc = 1 - p.price / p.strike; if (disc < 0.25 || disc > 0.92) return; if (p.rating != null && p.rating < 3.8) return; pool.set(p.ean || p.id, { ean: p.ean, id: p.id, title: p.title, url: p.url, image: p.image, price: p.price, strike: p.strike, rating: p.rating, disc: Math.round(disc * 100), term: t, seen: Date.now() }); }); } catch (e) { fouten++; }
  };
  for (let k = 0; k < pick.length; k += 6) await Promise.all(pick.slice(k, k + 6).map(zoek));
  let gratis = (prev && prev.gratis && Date.now() - (prev.gratisAt || 0) < 24 * 3600e3) ? prev.gratis : null; let gratisAt = prev && prev.gratisAt;
  if (!gratis) { gratis = []; for (const t of ['gratis e-book', 'gratis ebook nederlands', 'e-book gratis thriller']) { try { const r = await searchCached(t, { country: 'NL', size: 48, sort: 'RELEVANCE' }); (r.products || []).forEach(p => { if (p.image && p.price != null && p.price <= 0.01 && !gratis.some(g => g.id === p.id)) gratis.push({ ean: p.ean, id: p.id, title: p.title, url: p.url, image: p.image, price: 0, rating: p.rating }); }); } catch (e) { fouten++; } } gratis = gratis.slice(0, 12); gratisAt = Date.now(); }
  const list = [...pool.values()]; const keys = list.map(d => 'c:hjdk6-kz-deal-' + String(d.ean || d.id).replace(/[^a-z0-9]/gi, '').toLowerCase() + '-clk'); let clk = []; try { clk = keys.length ? await kv.mget(...keys) : []; } catch (e) {}
  list.forEach((d, i) => { d.kliks = Number(clk[i]) || 0; d.score = d.disc + 8 * Math.log(1 + d.kliks) + (d.rating ? (d.rating - 4) * 4 : 0); }); // leren: wat aangeklikt wordt, komt hoger
  const deals = list.sort((a, b) => b.score - a.score).slice(0, 60);
  const out = { at: Date.now(), deals, gratis, gratisAt, onderwerpen: pick.length, fouten }; await kv.set('hjdk:kz:deals', out); return out;
}
function dealCard(d, href, i) { return `<div class="pr${i === 0 ? ' best' : ''}"><a href="${esc(href)}" target="_blank" rel="sponsored noopener nofollow" data-deal="${esc(String(d.ean || d.id))}"><img src="${esc(d.image)}" alt="${esc(String(d.title || '').slice(0, 90))}" width="110" height="110" loading="lazy"></a><div><div class="role">${d.price === 0 ? 'Gratis' : '−' + d.disc + '%'}</div><div class="t">${esc(String(d.title).slice(0, 90))}</div><div class="m">${d.price === 0 ? '<b>€0,00</b>' : '<b>€' + Number(d.price).toFixed(2).replace('.', ',') + '</b> <s>€' + Number(d.strike).toFixed(2).replace('.', ',') + '</s>'}${d.rating != null ? ' · ★ ' + Number(d.rating).toFixed(1).replace('.', ',') : ''}</div><a class="btn" href="${esc(href)}" target="_blank" rel="sponsored noopener nofollow" data-deal="${esc(String(d.ean || d.id))}">Bekijk bij bol →</a></div></div>`; }
function dealsMail(dc, n) { // blok voor de mails: de grootste prijsdalingen van vandaag
  if (!dc || !dc.deals || !dc.deals.length) return '';
  return '<div style="font-weight:700;margin:16px 0 8px">Vandaag flink afgeprijsd bij bol:</div>' + dc.deals.slice(0, n || 4).map(d => { const href = bolLink(d.url, 'kz_deals-8'); return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:12px;margin:0 0 10px"><tr><td width="76" style="padding:10px"><a href="' + esc(href) + '"><img src="' + esc(d.image) + '" width="64" alt="" style="display:block;border-radius:8px"></a></td><td style="padding:10px 12px 10px 0;font:14px/1.4 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;color:#111"><a href="' + esc(href) + '" style="color:#111;text-decoration:none;font-weight:700">' + esc(String(d.title).slice(0, 80)) + '</a><div style="margin-top:4px"><b style="color:#0f766e">€' + Number(d.price).toFixed(2).replace('.', ',') + '</b> <s style="color:#6b7280">€' + Number(d.strike).toFixed(2).replace('.', ',') + '</s> <span style="background:#fef3c7;color:#92400e;font-weight:700;font-size:12px;padding:2px 6px;border-radius:6px">−' + d.disc + '%</span></div></td></tr></table>'; }).join('');
}
async function gateHtml(req, o) { // One Tap + lerende modal; o = { slug, term, clientId }
  const dc = await dealsCache(); const max = dc && dc.deals && dc.deals.length ? Math.floor(Math.max(...dc.deals.map(d => d.disc)) / 5) * 5 : 0;
  let [mv, tv, ot] = await Promise.all([pickVariant('hjdk6-kz-mod', MOD.length, 'sub', 'imp'), pickVariant('hjdk6-kz-modt', 4, 'sub', 'imp'), pickVariant('hjdk6-kz-ot', 3, 'sub', 'ask')]);
  if (mv === 2 && !o.term) mv = 1; if (mv === 0 && !(dc && dc.gratis && dc.gratis.length)) mv = 1; /* alleen 'gratis' beloven als bol nu echt iets gratis heeft */ const m = MOD[mv]; const term = String(o.term || '').trim();
  const fill = s => s.replace('{tot}', max >= 30 ? 'Tot ' + max + '% korting' : 'Extreme aanbiedingen').replace(/\{term\}/g, term);
  const betaald = /[?&](zoneid|clickid|utm_medium=(cpc|push|pop))/.test(String(req.url || '')); /* pop-up en One Tap alleen voor betaald verkeer: Google straft opdringerige pop-ups af en bol wil geen links achter pop-ups */
  const cfg = { on: betaald ? 1 : 0, cid: o.clientId || '', slug: o.slug || '', mv, tv, ot, gapH: 48, kicker: m.k, h: fill(m.h), p: fill(m.p), cta: m.cta, dealsUrl: dealsPath(req) };
  return `<style>#kzm{position:fixed;inset:0;background:rgba(28,25,23,.55);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px}#kzm .kzm-b{background:#fff;border-radius:18px;max-width:420px;width:100%;padding:24px 22px 16px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.25);font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1c1917}#kzm h2{font-size:22px;line-height:1.2;margin:4px 0 8px}#kzm p{margin:0 0 14px;color:#44403c}#kzm .kzm-k{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--acc);font-weight:600}#kzm .kzm-x{position:absolute;top:8px;right:10px;border:0;background:none;font-size:26px;line-height:1;color:#78716c;cursor:pointer}#kzm .kzg-btn{display:flex;justify-content:center;min-height:44px;margin:4px 0 10px}#kzm .kzm-of{text-align:center;font-size:13px;color:#a8a29e;margin:0 0 8px}#kzm form{display:flex;gap:8px;flex-wrap:wrap}#kzm input{flex:1 1 180px;font:16px system-ui;padding:12px;border:1.5px solid #d6d3d1;border-radius:10px}#kzm form button{flex:0 0 auto;border:0;background:var(--acc);color:#fff;font-weight:600;padding:12px 16px;border-radius:10px;cursor:pointer;font-size:15px}#kzm .kzm-m{color:#b91c1c;font-size:14px;min-height:0;margin:8px 0 0}#kzm .kzm-s{font-size:12px;color:#78716c;margin:10px 0 4px}#kzm .kzm-n{border:0;background:none;color:#78716c;font-size:13px;text-decoration:underline;cursor:pointer;padding:4px 0}.kzt{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:var(--acc);color:#fff;padding:12px 16px;border-radius:12px;font:15px system-ui;z-index:9998;box-shadow:0 10px 30px rgba(0,0,0,.2);transition:opacity .6s;max-width:92vw}.kzt a{color:#fff;font-weight:600;margin-left:6px}</style><script>window.__kzGateCfg=${JSON.stringify(cfg).replace(/</g, '\\u003c')};</script><script>${GATE_JS}</script>${o.clientId ? '<script src="https://accounts.google.com/gsi/client" async defer onload="window.__kzGsi&&window.__kzGsi()"></script>' : ''}`;
}
const GATE_JS = String.raw`(function(){var C=window.__kzGateCfg||{};if(!C.on)return;var H='/api/hjdk/stats/hits';
function hit(k){k=String(k).toLowerCase().replace(/[^a-z0-9-]/g,'-').slice(0,120);try{navigator.sendBeacon(H,new Blob([JSON.stringify({hits:[[k,1]]})],{type:'text/plain'}))}catch(e){}}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var subbed=!!ls('kz_abo'),Q=new URLSearchParams(location.search),Z=(Q.get('zoneid')||'').replace(/\D/g,'').slice(0,12),M=null,open=false,shown=false,busy=false,ready=false,asked=false;
function markDone(via){subbed=true;ls('kz_abo','1');hit('hjdk6-kz-abo-via-'+via);if(via==='onetap')hit('hjdk6-kz-ot-v'+C.ot+'-sub');if(via.indexOf('modal')===0){hit('hjdk6-kz-mod-v'+C.mv+'-sub');hit('hjdk6-kz-modt-v'+C.tv+'-sub')}if(Z)hit('hjdk6-kz-paid-'+Z+'-sub');if(window.__kzFunOk)window.__kzFunOk('sub');if(window.__kzConv)window.__kzConv('abo');document.querySelectorAll('.abo-f,.kzg-btn').forEach(function(f){if(!M||!M.contains(f))f.style.display='none'});var ok=document.getElementById('abook');if(ok)ok.style.display=''}
function post(b,via,cb){if(busy)return;busy=true;b.slug=C.slug;b.v=0;b.zone=Z;b.cid=window.__kzCID||'';b.via=via;fetch('/api/kz/abo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(j){busy=false;if(j&&j.ok){markDone(via);cb(true)}else cb(false,j&&j.error)}).catch(function(){busy=false;cb(false)})}
function toDeals(){try{sessionStorage.setItem('kz_terug',location.pathname+location.search)}catch(e){}setTimeout(function(){location.href=C.dealsUrl+'?welkom=1'},350)}
function toast(){var t=document.createElement('div');t.className='kzt';t.innerHTML='Je zit erbij ✓ <a href="'+C.dealsUrl+'?welkom=1">Bekijk de deals van vandaag →</a>';document.body.appendChild(t);t.querySelector('a').addEventListener('click',function(){hit('hjdk6-kz-toast-clk')});setTimeout(function(){t.style.opacity='0';setTimeout(function(){t.remove()},700)},12000)}
function msg(t){var m=M&&M.querySelector('.kzm-m');if(m)m.textContent=t||''}
window.__kzGsiCb=function(r){if(!r||!r.credential)return;var via=open?'modal-google':(window.__kzVia||'onetap');window.__kzVia='';post({credential:r.credential},via,function(ok,err){if(ok){if(via==='modal-google'){close(true);toDeals()}else toast()}else if(open)msg(err||'Dat lukte niet, probeer het nog eens.')})};
function renderBtns(){if(!ready)return;document.querySelectorAll('.kzg-btn').forEach(function(el){if(el.getAttribute('data-r'))return;el.setAttribute('data-r','1');var via=el.getAttribute('data-via')||'modal-google';try{google.accounts.id.renderButton(el,{type:'standard',theme:'filled_blue',size:'large',text:'continue_with',shape:'pill',locale:'nl',width:Math.max(220,Math.min(320,el.clientWidth||300)),click_listener:function(){window.__kzVia=via}})}catch(e){}})}
function oneTap(){if(asked||subbed||!ready||open)return;asked=true;hit('hjdk6-kz-ot-v'+C.ot+'-ask');hit('hjdk6-kz-ot-ask');try{google.accounts.id.prompt(function(n){try{if(n.isNotDisplayed&&n.isNotDisplayed())hit('hjdk6-kz-ot-nd-'+n.getNotDisplayedReason());else if(n.isSkippedMoment&&n.isSkippedMoment())hit('hjdk6-kz-ot-skip-'+n.getSkippedReason());else if(n.isDismissedMoment&&n.isDismissedMoment())hit('hjdk6-kz-ot-dis-'+n.getDismissedReason())}catch(e){}})}catch(e){}}
var once=false;function onFirst(fn){if(once)return;['click','touchstart','scroll','keydown'].forEach(function(ev){addEventListener(ev,function h(){if(once)return;once=true;setTimeout(fn,700)},{passive:true,once:true})})}
window.__kzGsi=function(){if(!window.google||!google.accounts||!C.cid)return;ready=true;try{google.accounts.id.initialize({client_id:C.cid,callback:window.__kzGsiCb,auto_select:true,cancel_on_tap_outside:false,context:'signup',itp_support:true,use_fedcm_for_prompt:true})}catch(e){return}renderBtns();if(subbed)return;
if(C.ot===0)setTimeout(oneTap,1500);else if(C.ot===1){onFirst(oneTap);setTimeout(oneTap,20000)}else setTimeout(oneTap,8000)};
function build(){if(M)return M;M=document.createElement('div');M.id='kzm';M.setAttribute('role','dialog');M.setAttribute('aria-modal','true');M.setAttribute('aria-label',C.h);
M.innerHTML='<div class="kzm-b"><button class="kzm-x" type="button" aria-label="Sluiten">×</button><div class="kzm-k">'+esc(C.kicker)+'</div><h2>'+esc(C.h)+'</h2><p>'+esc(C.p)+'</p>'+(C.cid?'<div class="kzg-btn" data-via="modal-google"></div><div class="kzm-of">of met je e-mail</div>':'')+'<form><input type="email" required placeholder="jouw@email.nl" autocomplete="email"><button type="submit">'+esc(C.cta)+'</button></form><p class="kzm-m" aria-live="polite"></p><p class="kzm-s">Eén mail per ochtend. Afmelden kan altijd met één klik. We delen je adres met niemand.</p><button class="kzm-n" type="button">Nee, dank je</button></div>';
document.body.appendChild(M);M.querySelector('.kzm-x').onclick=function(){close(false)};M.querySelector('.kzm-n').onclick=function(){close(false)};M.addEventListener('click',function(e){if(e.target===M)close(false)});addEventListener('keydown',function(e){if(e.key==='Escape'&&open)close(false)});
M.querySelector('form').onsubmit=function(e){e.preventDefault();var v=(this.querySelector('input').value||'').trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){msg('Dat lijkt geen e-mailadres.');return}msg('');post({email:v},'modal-email',function(ok,err){if(ok){close(true);toDeals()}else msg(err||'Dat lukte niet, probeer het nog eens.')})};renderBtns();return M}
function show(){if(shown||subbed)return;var last=+ls('kz_mod_t')||0;if(Date.now()-last<C.gapH*3600e3)return;shown=true;ls('kz_mod_t',String(Date.now()));build();open=true;M.style.display='flex';hit('hjdk6-kz-mod-v'+C.mv+'-imp');hit('hjdk6-kz-modt-v'+C.tv+'-imp');hit('hjdk6-kz-mod-imp');try{google.accounts.id.cancel()}catch(e){}var i=M.querySelector('input');if(i&&!C.cid&&matchMedia('(hover:hover)').matches)i.focus()}
function close(ok){if(!M)return;M.style.display='none';open=false;if(!ok)hit('hjdk6-kz-mod-v'+C.mv+'-close')}
if(subbed)return;
if(C.tv===0)setTimeout(show,12000);
else if(C.tv===1){document.addEventListener('mouseout',function(e){if(!e.relatedTarget&&e.clientY<12)show()});var ly=scrollY,lt=Date.now(),deep=false;addEventListener('scroll',function(){var y=scrollY,t=Date.now();if(y>document.body.scrollHeight*.35)deep=true;if(deep&&ly-y>280&&t-lt<450)show();if(t-lt>450){ly=y;lt=t}},{passive:true});setTimeout(show,35000)}
else if(C.tv===2){var out=false;document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="bol.com"],a[data-kz],a[data-deal]');if(a)out=true},true);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&out)setTimeout(show,800)});setTimeout(show,40000)}
else{addEventListener('scroll',function(){if(scrollY+innerHeight>document.body.scrollHeight*.5)show()},{passive:true});setTimeout(show,45000)}
})();`;
async function gateStand() { // openbare stand van het aanmelden (geen adressen)
  const cid = await googleClientId(); const rk = await resendKey();
  const groups = { oneTap: [['direct', 'c:hjdk6-kz-ot-v0'], ['na eerste actie', 'c:hjdk6-kz-ot-v1'], ['na 8 seconden', 'c:hjdk6-kz-ot-v2']], modalTekst: MOD.map((m, i) => [m.k, 'c:hjdk6-kz-mod-v' + i]), modalMoment: [['na 12 sec', 'c:hjdk6-kz-modt-v0'], ['bij weggaan', 'c:hjdk6-kz-modt-v1'], ['terug van bol', 'c:hjdk6-kz-modt-v2'], ['halverwege pagina', 'c:hjdk6-kz-modt-v3']] };
  const via = ['onetap', 'modal-google', 'modal-email', 'abo-google']; const ks = [];
  for (const g in groups) groups[g].forEach(([, p]) => ks.push(p + (g === 'oneTap' ? '-ask' : '-imp'), p + '-sub'));
  via.forEach(x => ks.push('c:hjdk6-kz-abo-via-' + x)); ks.push('c:hjdk6-kz-deals-view', 'c:hjdk6-kz-deals-clk');
  let v = []; try { v = await kv.mget(...ks); } catch (e) {} let i = 0; const nx = () => Number(v[i++]) || 0;
  const out = { googleIngesteld: !!cid, mailIngesteld: !!rk };
  for (const g in groups) { out[g] = {}; groups[g].forEach(([naam]) => { out[g][naam] = { getoond: nx(), aanmeldingen: nx() }; }); }
  out.aanmeldingenVia = {}; via.forEach(x => { out.aanmeldingenVia[x] = nx(); });
  const dc = await dealsCache(); out.deals = { inLijst: dc && dc.deals ? dc.deals.length : 0, gratis: dc && dc.gratis ? dc.gratis.length : 0, ververst: dc ? new Date(dc.at).toISOString() : null, paginaBekeken: nx(), kliksNaarBol: nx() };
  return out;
}
async function dealsPage(req, res) {
  const base = baseOf(req); const url = base + pathOf(req, '/keuzehulp/deals');
  let dc = await dealsCache(); if (!dc || Date.now() - dc.at > 12 * 3600e3) { try { dc = await dealsRefresh(); } catch (e) {} }
  const q = new URL(req.url, 'http://x').searchParams; const welkom = q.get('welkom') === '1'; const src = String(q.get('utm_source') || '').toLowerCase().slice(0, 20);
  const clickid = String(q.get('clickid') || q.get('mmc') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80); const zone = String(q.get('zoneid') || q.get('z') || '').replace(/\D/g, '').slice(0, 12); // ook de Clickmind-parameters (z, mmc): anders telde betaald verkeer als onbetaald in het bol-rapport (21 nov 2026)
  const code = clickid ? shortId(clickid) : ''; const tag = (zone ? '-Z' + zone : '') + (code ? '-' + code : '');
  if (code) { try { await kv.set('hjdk:cid:' + code, { c: clickid, s: src || 'propellerads', z: zone, g: 'kz:deals', v: 'd', at: Date.now() }, { ex: 10 * 86400 }); } catch (e) {} }
  try { await kv.incrMany([['c:hjdk6-kz-deals-view', 1]].concat(welkom ? [['c:hjdk6-kz-deals-welkom-view', 1]] : [])); } catch (e) {}
  const [items, clientId] = await Promise.all([allItems(), googleClientId()]);
  const deals = ((dc && dc.deals) || []).slice(0, 36), gratis = ((dc && dc.gratis) || []).slice(0, 8);
  const terms = [...new Set(deals.map(d => d.term))]; const kh = terms.map(t => items.find(i => i.term === t)).filter(Boolean).slice(0, 8);
  const body = `<div class="hero"><h1>Vandaag bij bol: gratis en flink afgeprijsd</h1><p>De grootste prijsdalingen van vandaag binnen de onderwerpen van onze keuzehulpen, plus wat je bij bol gratis krijgt. Elke paar uur ververst; op is op.</p></div>
${welkom ? '<div class="txt" style="border:2px solid var(--acc);background:var(--acc-2)"><p style="margin:0;font-weight:600;color:var(--acc)">Je zit erbij ✓ Morgenochtend staan de nieuwe deals in je mail.</p><p id="kzterug" style="margin:6px 0 0;display:none"><a href="#">← Terug naar waar je was</a></p></div>' : ''}
${gratis.length ? `<h2 style="font-size:20px;margin:22px 0 8px">Gratis bij bol</h2><div class="adv">${gratis.map((d, i) => dealCard(d, bolLink(d.url, 'kz_deals-1' + tag), i)).join('')}</div>` : ''}
<h2 style="font-size:20px;margin:22px 0 8px">Flink afgeprijsd vandaag</h2><div class="adv">${deals.length ? deals.map((d, i) => dealCard(d, bolLink(d.url, 'kz_deals-0' + tag), i)).join('') : '<p>De lijst wordt nu gevuld. Kom over een paar minuten terug.</p>'}</div>
<p class="disc">Prijzen en van-prijzen komen rechtstreeks van bol en kunnen intussen veranderd zijn. Links naar bol zijn partnerlinks: wij krijgen een kleine vergoeding als je daar koopt, jij betaalt niets extra.</p>
${kh.length ? `<div class="txt"><h2>Twijfel je welke je moet hebben?</h2><div class="grid" style="margin:8px 0 0">${kh.map(i => `<a class="card" href="/${esc(i.slug)}"><div class="cat">${esc(i.cat)}</div><h3>${esc(i.title)}</h3></a>`).join('')}</div></div>` : ''}
<script>(function(){var H='/api/hjdk/stats/hits',W=${welkom ? 1 : 0},P=${zone || clickid ? 1 : 0};function hit(k){try{navigator.sendBeacon(H,new Blob([JSON.stringify({hits:[[k,1]]})],{type:'text/plain'}))}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-deal]');if(!a)return;var id=String(a.getAttribute('data-deal')).toLowerCase().replace(/[^a-z0-9]/g,'');hit('hjdk6-kz-deal-'+id+'-clk');hit('hjdk6-kz-deals-clk');if(W)hit('hjdk6-kz-deals-welkom-clk');if(P&&window.__kzConv)window.__kzConv('start')},true);
try{var t=sessionStorage.getItem('kz_terug'),el=document.getElementById('kzterug');if(t&&el){el.style.display='';el.querySelector('a').href=t}}catch(e){}})();</script>`;
  const ld = jsonld({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', '@id': url, url, name: 'Gratis en flink afgeprijsd bij bol vandaag', inLanguage: 'nl', isPartOf: { '@type': 'WebSite', name: SITE.name, url: base }, dateModified: dc ? new Date(dc.at).toISOString() : TODAY() }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Keuzehulp', item: base + pathOf(req, '/keuzehulp') }, { '@type': 'ListItem', position: 2, name: 'Deals van vandaag', item: url }] }] });
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', clickid || src || welkom ? 'no-store' : 'public, max-age=600');
  const gate = await gateHtml(req, { slug: 'deals', term: '', clientId });
  return res.status(200).send(shell('Gratis en flink afgeprijsd bij bol vandaag | ' + SITE.name, 'De grootste prijsdalingen van vandaag bij bol, plus wat je gratis krijgt. Elke paar uur ververst.', body + gate, url, ld));
}

function aboBox(v, slug, clientId) {
  const a = ABO[v] || ABO[0];
  return `<div class="txt abo" id="abo" data-v="${v}" style="border:2px solid var(--acc);background:var(--acc-2)"><h2>${esc(a.h)}</h2><p style="margin:0 0 12px;color:#44403c">${esc(a.p)}</p>
<form class="abo-f" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center" onsubmit="return window.__kzAbo(this)"><input type="email" name="email" required placeholder="jouw@email.nl" autocomplete="email" style="flex:1 1 220px;font:16px system-ui;padding:12px;border:1.5px solid #d6d3d1;border-radius:10px"><button class="btn" type="submit" style="border:0;cursor:pointer">Ja, stuur me elke dag één</button></form>
${clientId ? '<div class="kzg-btn" data-via="abo-google" style="margin:10px 0 0;min-height:44px"></div>' : ''}
<p id="abook" style="display:none;color:var(--acc);font-weight:600;margin:10px 0 0">Je zit erbij. Je eerste mail komt er nu aan; morgen de volgende.</p>
<p style="font-size:13px;color:#78716c;margin:10px 0 0">Mis je een keuzehulp? <a href="#vraag" style="color:var(--acc)">Typ hem of spreek hem in</a>, dan maken we hem.</p></div>
<div class="txt" id="vraag"><h2>Welke keuzehulp mis je?</h2><p style="margin:0 0 10px;color:#44403c">Typ het, of houd de microfoon ingedrukt en spreek het in. We maken er een keuzehulp van en mailen je als hij er staat.</p>
<form class="vr-f" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center" onsubmit="return window.__kzVraag(this)"><input name="q" maxlength="120" placeholder="Bijv. welke e-bike voor woon-werk" style="flex:1 1 200px;font:16px system-ui;padding:12px;border:1.5px solid #d6d3d1;border-radius:10px"><input type="email" name="email" placeholder="e-mail (mag)" style="flex:1 1 160px;font:16px system-ui;padding:12px;border:1.5px solid #d6d3d1;border-radius:10px"><button type="button" id="mic" class="btn sec" style="border:0;cursor:pointer" title="Spreek in">🎤 Inspreken</button><button class="btn" type="submit" style="border:0;cursor:pointer">Verstuur</button></form>
<p id="vrst" style="font-size:13px;color:#78716c;margin:8px 0 0"></p><p id="vrok" style="display:none;color:var(--acc);font-weight:600;margin:8px 0 0">Dank je, hij staat op de lijst.</p></div>
<script>(function(){var S=${JSON.stringify(slug || '')},V=${v},H='/api/hjdk/stats/hits',Q=new URLSearchParams(location.search),Z=(Q.get('zoneid')||'').replace(/\\D/g,'').slice(0,12),PB=window.__kzPB||'';
function hit(k){try{navigator.sendBeacon(H,new Blob([JSON.stringify({hits:[[k,1]]})],{type:'text/plain'}))}catch(e){}}
hit('hjdk6-kz-abo-v'+V+'-imp');hit('hjdk6-kz-abo-imp');
function done(src){document.querySelectorAll('.abo-f,.g_id_signin').forEach(function(f){f.style.display='none'});document.getElementById('abook').style.display='';hit('hjdk6-kz-abo-v'+V+'-sub');hit('hjdk6-kz-abo-src-'+src);if(Z)hit('hjdk6-kz-paid-'+Z+'-sub');if(window.__kzFunOk)window.__kzFunOk('sub');if(window.__kzConv)window.__kzConv('abo');try{localStorage.setItem('kz_abo','1')}catch(e){}}
function post(b,src){b.slug=S;b.v=V;b.zone=Z;b.cid=window.__kzCID||'';fetch('/api/kz/abo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok)done(src);else alert(j&&j.error||'Dat lukte niet, probeer het nog eens.')}).catch(function(){alert('Dat lukte niet, probeer het nog eens.')})}
window.__kzAbo=function(f){var e=(f.email.value||'').trim();if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(e))return false;post({email:e},'email');return false};
window.__kzGoogle=function(r){if(r&&r.credential)post({credential:r.credential},'google')};
try{if(localStorage.getItem('kz_abo')){document.querySelectorAll('.abo-f,.g_id_signin').forEach(function(f){f.style.display='none'});var ok=document.getElementById('abook');ok.textContent='Je bent al aangemeld, morgen komt de volgende.';ok.style.display=''}}catch(e){}
var rec=null,chunks=[],blob=null,mic=document.getElementById('mic'),st=document.getElementById('vrst');
function b64(b,cb){var r=new FileReader();r.onload=function(){cb(String(r.result).split(',')[1]||'')};r.readAsDataURL(b)}
if(mic){if(!(navigator.mediaDevices&&window.MediaRecorder)){mic.style.display='none'}else{mic.addEventListener('click',function(){if(rec&&rec.state==='recording'){rec.stop();return}navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){chunks=[];rec=new MediaRecorder(s);rec.ondataavailable=function(e){chunks.push(e.data)};rec.onstop=function(){s.getTracks().forEach(function(t){t.stop()});blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});mic.textContent='🎤 Opgenomen ✓ (opnieuw?)';st.textContent='Je opname staat klaar. Klik op Verstuur.'};rec.start();mic.textContent='⏹ Stop opname';st.textContent='Opname loopt… (max 60 s)';setTimeout(function(){if(rec&&rec.state==='recording')rec.stop()},60000)}).catch(function(){st.textContent='Microfoon niet beschikbaar; typ je vraag hierboven.'})})}}
window.__kzVraag=function(f){var q=(f.q.value||'').trim(),e=(f.email&&f.email.value||'').trim();if(!q&&!blob)return false;var b={q:q,email:e,slug:S};var go=function(){fetch('/api/kz/vraag',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(){f.style.display='none';st.textContent='';document.getElementById('vrok').style.display='';var mo=document.getElementById('misok');if(mo&&f.className.indexOf('nl-f')>=0)mo.style.display='';hit('hjdk6-kz-vraag'+(b.audio?'-audio':'-tekst'))}).catch(function(){})};if(blob&&blob.size<700000){b64(blob,function(a){b.audio=a;b.mime=blob.type;go()})}else go();return false};})();</script>`;
}
function faqHtml(item, lk) { return (item.faq || []).length ? `<div class="txt" id="faq"><h2>Veelgestelde vragen over ${esc(String(item.term || item.title.replace(/^Welke? |( past bij (jou|jouw .*))?\?$/g, '')).toLowerCase())}</h2>${item.faq.map(f => '<h3 style="font-size:16px;margin:16px 0 4px">' + esc(f.q) + '</h3>' + leesbaarBlok(f.a, lk || esc)).join('')}</div>` : ''; } // lange antwoorden als lijst, bronnen eronder (lib/leesbaar.js, 19 nov 2026)
function jsonld(obj) { return '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>'; }
// ---- interne links: elke keuzehulp linkt vast (niet willekeurig) naar verwante keuzehulpen, en woorden in de tekst linken naar hun eigen keuzehulp ----
const RSTOP = new Set(['de', 'het', 'een', 'en', 'of', 'voor', 'met', 'van', 'in', 'op', 'je', 'jij', 'bij', 'past', 'welke', 'welk', 'kiezen', 'kopen', 'wat', 'hoe', 'die', 'dat', 'is', 'jou', 'beste']);
const rtoks = i => new Set(String((i.term || '') + ' ' + i.slug.replace(/-/g, ' ') + ' ' + (i.title || '')).toLowerCase().replace(/[^a-z0-9à-ÿ ]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !RSTOP.has(w)));
// "Veel gezocht": vaste links vanaf elke keuzehulp naar de pagina's die in Google het best lopen (kwaliteitsronde, hjdk:kw:kz.sterk)
function veelGezocht(item, all, kw) { const by = new Map(all.map(i => [i.slug, i])); const l = ((kw && kw.sterk) || []).filter(s => s !== item.slug && by.has(s)).slice(0, 6).map(s => by.get(s)); return l.length ? '<p style="margin:8px 0 0;font-size:14px">Veel gezocht: ' + l.map(i => '<a href="/' + esc(i.slug) + '">' + esc(i.title) + '</a>').join(' · ') + '</p>' : ''; }
function relatedFor(item, all, n, kw) {
  n = n || 8; kw = kw || { dun: {}, wacht: [] }; const live = all.filter(i => i.slug !== item.slug && !(kw.dun || {})[i.slug]); const bySlug = new Map(live.map(i => [i.slug, i])); const out = [];
  const add = i => { if (i && out.length < n && !out.some(o => o.slug === i.slug)) out.push(i); };
  const cur = (item.verwant || []).map(s => bySlug.get(s)).filter(Boolean);
  cur.slice(0, 5).forEach(add);
  live.filter(i => BOOST.set.has(i.slug) && i.cat === item.cat).slice(0, 2).forEach(add);
  { const w = new Set(kw.wacht || []); live.filter(i => w.has(i.slug) && i.cat === item.cat).slice(0, 2).forEach(add); } // 1c. pagina's die Google nog niet heeft gelezen: extra links vanuit verwante keuzehulpen (kwaliteitsronde)           // 1b. pagina's die in Google op positie 4-20 staan: extra interne links (Search Console-leerlus)                                                             // 1. door de redactie gekozen verwante keuzehulpen
  live.filter(i => (i.verwant || []).indexOf(item.slug) >= 0).sort((a, b) => String(b.publishAt || '').localeCompare(String(a.publishAt || '')) || a.slug.localeCompare(b.slug)).slice(0, 2).forEach(add); // 2. nieuwste keuzehulpen die hiernaar verwijzen (zo krijgt een nieuwe pagina meteen links terug)
  cur.slice(5).forEach(add);
  const t = rtoks(item); live.map(i => { let sc = 0; rtoks(i).forEach(w => { if (t.has(w)) sc += 2; }); if (i.cat === item.cat) sc += 1; return { i, sc }; }).filter(x => x.sc >= 3).sort((a, b) => b.sc - a.sc || a.i.slug.localeCompare(b.i.slug)).slice(0, 4).forEach(x => add(x.i)); // 3. inhoudelijk verwant
  const ring = all.filter(i => i.cat === item.cat).sort((a, b) => a.slug.localeCompare(b.slug)); const k = ring.findIndex(i => i.slug === item.slug); // 4. buren in de categorie: zo krijgt elke keuzehulp inkomende links
  if (k >= 0 && ring.length > 1) [1, -1, 2, -2, 3, -3].forEach(d => { const j = ring[((k + d) % ring.length + ring.length) % ring.length]; if (j.slug !== item.slug) add(j); });
  const h = [...item.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const others = live.filter(i => i.cat !== item.cat).sort((a, b) => a.slug.localeCompare(b.slug)); // 5. vaste aanvulling uit andere categorieën
  for (let m = 0; out.length < n && others.length && m < others.length; m++) add(others[(h + m * 7) % others.length]);
  return out;
}
const LSTOP = new Set(['kinderen', 'cadeau', 'kopen', 'kiezen', 'algemeen']);
function linker(item, all) { // geeft een functie die tekst escapet en de eerste vermelding van een ander product linkt naar diens keuzehulp (max 6 per pagina, elke keuzehulp 1x)
  const own = String(item.term || '').toLowerCase().trim(); const targets = [];
  all.forEach(i => { if (i.slug === item.slug) return; [i.term, i.slug.replace(/-/g, ' ')].forEach(ph => { ph = String(ph || '').toLowerCase().trim(); if (ph.length >= 5 && ph !== own && !LSTOP.has(ph) && !targets.some(x => x.p === ph)) targets.push({ p: ph, slug: i.slug, title: i.title }); }); });
  targets.sort((a, b) => b.p.length - a.p.length); const done = new Set(); let count = 0;
  return text => { let html = esc(text); if (count >= 6) return html;
    for (const t of targets) { if (count >= 6) break; if (done.has(t.slug)) continue;
      const re = new RegExp('(^|[^a-z0-9à-ÿ])(' + t.p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[\\s-]') + '(?:s|en)?)(?=$|[^a-z0-9à-ÿ])', 'i');
      const parts = html.split(/(<a [^>]*>[\s\S]*?<\/a>)/); let hit = false;
      for (let x = 0; x < parts.length && !hit; x += 2) if (re.test(parts[x])) { parts[x] = parts[x].replace(re, (m, a, b) => a + '<a href="/keuzehulp/' + t.slug + '" title="' + esc(t.title) + '">' + b + '</a>'); hit = true; }
      if (hit) { html = parts.join(''); done.add(t.slug); count++; } }
    return html; };
}
async function page(item, res, req) {
  if (item.slug === 'robotstofzuiger' && new URL(req.url,'https://keuzehulp.best').searchParams.get('utm_campaign') === 'wam-c2b') {
    if (String(req.headers.host || '').split(':')[0].toLowerCase() !== 'keuzehulp.best') {
      const redirect = new URL('https://keuzehulp.best/robotstofzuiger');
      for (const [k,v] of new URL(req.url,'https://keuzehulp.best').searchParams) if (!['op','slug'].includes(k)) redirect.searchParams.set(k,v);
      res.setHeader('location',redirect.href);
      return res.status(302).end();
    }
    const {koopPagina}=await import('../lib/wam-koopvraag.js');
    return koopPagina(req,res,{kv,zoek:searchCached,bolLink});
  }
  if (item.tool) { res.setHeader('location', DOMAIN + '/' + item.slug); return res.status(308).end(); }
  const all = await allItems(); const base = baseOf(req); const url = base + pathOf(req, '/keuzehulp/' + item.slug);
  // betaald verkeer (?utm_source=propellerads&zoneid=&clickid=&creativeid=) en mail (?utm_source=mail&m=&s=): bron bewaren voor conversies en tellers
  const q = new URL(req.url, 'http://x').searchParams; const src = String(q.get('utm_source') || '').toLowerCase().slice(0, 20);
  const clickid = String(q.get('clickid') || q.get('mmc') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80); const zone = String(q.get('zoneid') || q.get('z') || '').replace(/\D/g, '').slice(0, 12); const creative = String(q.get('creativeid') || '').replace(/\D/g, '').slice(0, 12); // clickid/zone lezen ook de Clickmind-parameters mmc en z (21 nov 2026)
  const code = clickid ? shortId(clickid) : ''; const tag = (zone ? '-Z' + zone : '') + (code ? '-' + code : '');
  // 14 nov 2026: kannibaal (lib/kwaliteit.js regel 3) gaat met een 301 naar de sterkste pagina over hetzelfde, zodat Google alle signalen op één pagina telt
  if (!clickid && !zone) { const D3 = ((await kwaliteit('kz')).dun || {})[item.slug]; if (D3 && D3.regel === 3 && D3.naar && D3.naar !== item.slug) { const qs = q.toString(); res.setHeader('location', pathOf(req, '/keuzehulp/' + D3.naar) + (qs ? '?' + qs : '')); res.setHeader('cache-control', 'public, max-age=3600'); return res.status(301).end(); } }
  const hits = [];
  if (code) { try { await kv.set('hjdk:cid:' + code, { c: clickid, s: src || 'propellerads', z: zone, g: 'kz:' + item.slug, v: 'k', at: Date.now() }, { ex: 10 * 86400 }); } catch (e) {} }
  if (zone || clickid) { hits.push(['c:hjdk6-kz-paid-view', 1], ['c:hjdk6-kz-paid-' + (zone || '0') + '-view', 1], ['c:hjdk6-kz-paid-' + (zone || '0') + '-v2', 1], ['c:hjdk6-kz-paid-' + (zone || '0') + '-' + item.slug + '-view', 1]); if (creative) hits.push(['c:hjdk6-kzc-' + creative + '-view', 1]); }
  if (src === 'mail') { const m = String(q.get('m') || '').replace(/[^a-z0-9]/gi, '').slice(0, 12), si = String(q.get('s') || '').replace(/\D/g, '').slice(0, 2); hits.push(['c:hjdk6-kz-mail-clk', 1]); if (m) hits.push(['c:hjdk6-kz-mail-' + m + '-clk', 1]); if (si) hits.push(['c:hjdk6-kz-ms-v' + si + '-clk', 1]); }
  if (src === 'push') { const m = String(q.get('m') || '').replace(/[^a-z0-9]/gi, '').slice(0, 16); hits.push(['c:hjdk6-kz-push-clk', 1]); if (m) hits.push(['c:hjdk6-kz-pm-' + m + '-clk', 1]);  const hk = String(q.get('h') || '').replace(/[^a-z0-9]/gi, '').slice(0, 12); if (hk) hits.push(['c:hjdk6-kz-ph-' + hk + '-clk', 1]); }
  const bh = botHits(req, item.slug); if (bh.length) hits.push(...bh);
  else if (!zone && !clickid && src !== 'mail' && src !== 'push') { const hk = herkomst(req, q); if (hk !== 'intern') hits.push(['c:hjdk6-kz-org-' + item.slug, 1], ['c:hjdk6-kz-org-src-' + hk, 1], ['c:hjdk6-kz-orgd-' + DAYK(), 1], ['c:hjdk6-kz-orgd-' + DAYK() + '-' + hk, 1]); }
  if (hits.length) { try { await kv.incrMany(hits); } catch (e) {} }
  const postback = clickid ? pbFor(src).replace('{clickid}', encodeURIComponent(clickid)) : '';
  const KW = await kwaliteit('kz'); const DUN = (KW.dun || {})[item.slug];
  const rel = relatedFor(item, all, (SPEER.hubs || []).includes(item.slug) || (SPEER.speer || []).includes(item.slug) ? 12 : 8, KW); const lk = linker(item, all); /* altijd 8 vaste interne links per pagina + links in de tekst */
  const route0 = item.questions.map(() => 0);
  const [adv, aboV, clientId, pushV, pushM] = await Promise.all([advise(item, route0, tag), pickVariant('hjdk6-kz-abo', ABO.length, 'sub', 'imp'), googleClientId(), pickVariant('hjdk6-kz-push', PUSH.length, 'ok', 'imp'), pickVariant('hjdk6-kz-pushm', 3, 'ok', 'imp')]); // pushM: 0 = alleen knop, 1 = vragen bij eerste antwoord, 2 = vragen bij klik naar bol (lerend)
  // funnel-lab voor betaald verkeer (lerend, Thompson op c:hjdk6-kz-fun-v<i>-ok / -imp; ok = klik naar bol of aanmelding):
  // 0 = standaardadvies bovenaan, 1 = echte deal van vandaag (prijsdaling) als "onze keuze", 2 = eerst prijsalarm/meldingen, dan advies
  let fun = -1, heroDeal = null;
  if (zone || clickid) { fun = await pickVariant('hjdk6-kz-fun', 3, 'ok', 'imp');
    if (fun === 1) { const dc = await dealsCache(); const ws = String(item.term || item.title).toLowerCase().split(/[^a-z0-9à-ÿ]+/).filter(w => w.length > 3); const sc = d => d.disc * (d.rating || 4) * (d.price >= 20 && d.price <= 80 ? 1.5 : 1); heroDeal = ((dc && dc.deals) || []).filter(d => d.term === item.term || ws.some(w => String(d.title).toLowerCase().includes(w))).sort((a, b) => sc(b) - sc(a))[0] || null; if (!heroDeal) fun = 0; }
    try { await kv.incrMany([['c:hjdk6-kz-fun-v' + fun + '-imp', 1], ['c:hjdk6-kz-fun-v' + fun + '-' + (zone || '0') + '-imp', 1]]); if (code) await kv.set('hjdk:cid:' + code, { c: clickid, s: src || 'propellerads', z: zone, g: 'kz:' + item.slug, v: 'k', f: fun, at: Date.now() }, { ex: 10 * 86400 }); } catch (e) {} }
  const nieuw = newest(all); const nieuwHtml = nieuw && nieuw.slug !== item.slug && nieuw.publishAt === TODAY() ? `<p class="kz-meta" style="margin:20px 0 0">Nieuw vandaag: <a href="/${esc(nieuw.slug)}">${esc(nieuw.title)}</a></p>` : '';
  const paid = !!(zone || clickid);
  const qs = item.questions.map((q, qi) => `<div class="q" data-q="${qi}" id="q${qi}"><h2><span class="qn">${qi + 1}</span>${esc(q.q)}</h2><div class="opts">${q.options.map((o, oi) => `<button class="opt${oi === 0 && !paid ? ' on' : ''}" data-o="${oi}" type="button">${esc(o.label)}</button>`).join('')}</div></div>`).join('');
  const crumbs = `<nav aria-label="breadcrumb" style="font-size:13px;color:#78716c;margin:4px 0 0"><a href="/keuzehulp" style="color:#78716c">Keuzehulp</a> › <a href="/keuzehulp/categorie/${esc(catSlug(item.cat))}" style="color:#78716c">${esc(item.cat)}</a> › ${esc(item.title)}</nav>`;
  const sitT = await Promise.race([situatieTabel(item), new Promise(r => setTimeout(() => r(null), 6000))]).catch(() => null);
  const REKEN = { 'kinderfiets-maat-bepalen': () => kinderfietsBlok(bolLink), 'kinderfiets': () => kinderfietsBlok(bolLink), 'fietshelm-kind': () => helmBlok(bolLink, true), 'fietshelm-volwassenen': () => helmBlok(bolLink, false) };
  const rekenHtml = REKEN[item.slug] ? await Promise.race([REKEN[item.slug](), new Promise(r => setTimeout(() => r(''), 6000))]).catch(() => '') : '';
  const kdb = paid ? '' : await Promise.race([kadolyBlok(item), new Promise(r => setTimeout(() => r(''), 3000))]).catch(() => ''); const kdbHtml = kdb ? '<style>' + KDB_CSS + '</style>' + kdb : '';
  const kort = item.kort ? `<div class="answer"><p class="kicker" style="margin:0 0 6px">In het kort</p>${antwoordBlok(item.kort)}</div>` : '';
  // nieuwe bovenkant, lerend (lib/kzux.js, proef kzuxnl): de 3 beste met prijs, situaties als pills, vraagbalk
  const q0 = (item.questions || []).find(x => x && x.options && x.options.length >= 2 && x.options.length <= 6); const q0i = q0 ? item.questions.indexOf(q0) : -1;
  // maat kinderfiets rekent in de chat met pills (lib/rekenhulp.js rekenKindPagina, 19 nov 2026, chat keuzehulp-pillfix); het rekenblok blijft eronder
  const rkKind = item.slug === 'kinderfiets-maat-bepalen' ? await Promise.race([rekenKindPagina(bolLink), new Promise(r => setTimeout(() => r(null), 6000))]).catch(() => null) : null;
  const kx = kzuxBlok({ taal: 'nl', site: 'kzuxnl', slug: item.slug, term: item.term || item.title, shop: 'bol', prods: (adv.products || []).filter(p => p.price != null).map(p => ({ naam: kortTitel(p.title), rol: p.role, prijs: eur(p.price), url: p.url })), opties: q0 ? q0.options.map((o, oi) => ({ qi: q0i, oi, label: o.label, q: q0.q })) : [], faq: item.faq || [], ...(rkKind || {}) });
  NIEUW3 = true; // voet in één regel ook op de keuzehulp zelf
  // 18 nov (Henkjan: "niet zulke rare blob slop"): verwante keuzehulpen en de linkregels (veel gezocht, veel gebruikt, ook nieuw) samen als één rustige lijst
  // met pijltjes, zoals sealedintent.com. De links zelf blijven (interne links, ZICHT-proef interne-links-niet-geindexeerd), dubbele eruit, hooguit 14 regels.
  const related = '', meerBlok = extraHtml => { const gezien = new Set(['/' + item.slug]); const rijen = rel.map(i => ['/' + i.slug, i.title]).concat([...String(veelGezocht(item, all, KW) + extraHtml).matchAll(/<a href="([^"#]+)"[^>]*>([^<]+)<\/a>/g)].map(m => [m[1].replace(/^\/keuzehulp\//, '/'), m[2]])).filter(([h]) => !/\/categorie\/|^\/keuzehulp$|^https?:|wa\.me/.test(h) && !gezien.has(h) && gezien.add(h)).slice(0, 14);
    return `<div class="txt"><h2>Ook handig om te kiezen</h2><div>${rijen.map(([h, t]) => ovRegel(h, t)).join('')}</div><p class="ov-f">Meer in <a href="/keuzehulp/categorie/${esc(catSlug(item.cat))}">${esc(item.cat)}</a> · <a href="/keuzehulp">alle keuzehulpen</a></p></div>`; };
  const ld = jsonld({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: item.h1, description: item.intro, inLanguage: 'nl', datePublished: item.publishAt || UPDATED, dateModified: item.updatedAt || (item.publishAt && item.publishAt > UPDATED ? item.publishAt : UPDATED), author: { '@type': 'Organization', name: SITE.name, url: base }, publisher: { '@type': 'Organization', name: SITE.name, url: base }, mainEntityOfPage: url, about: { '@type': 'Thing', name: item.term || item.title }, isPartOf: { '@type': 'WebSite', name: SITE.name, url: base } },
    { '@type': 'WebPage', '@id': url, url, name: item.seoTitle || item.h1, inLanguage: 'nl', isPartOf: { '@type': 'WebSite', name: SITE.name, url: base }, relatedLink: rel.map(i => base + pathOf(req, '/keuzehulp/' + i.slug)) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Keuzehulp', item: base + pathOf(req, '/keuzehulp') }, { '@type': 'ListItem', position: 2, name: item.cat, item: base + pathOf(req, '/keuzehulp/categorie/' + catSlug(item.cat)) }, { '@type': 'ListItem', position: 3, name: item.title, item: url }] },
    ...(item.faq && item.faq.length ? [{ '@type': 'FAQPage', mainEntity: item.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : []) ] });
  const sjUit = q.get('sjabloon') === '1' || !!(await kv.get('kz:sjabloon:uit').catch(() => null)); // terugval: ?sjabloon=1 of kv kz:sjabloon:uit = 1 (oude pagina)
  if (q.get('sjabloon') === '2' || !sjUit) { // nieuw sjabloon (lib/sjabloon.js), live sinds 27 nov 2026 (Henkjan: "Ja en optimaliseer dagelijks voor UX en Organische vindbaarheid")
    const SJ = await import('../lib/sjabloon.js'); const ps = (adv.products || []).filter(p => p && p.price != null && p.url && p.title);
    const prods = ps.slice(0, 3).map(p => ({ naam: SJ.kortNaam(p.title), rol: p.role, prijs: eur(p.price), sterren: p.rating != null ? String(Math.round(p.rating * 10) / 10) : '', url: p.url }));
    const k0 = ps[0]; const q0s = q0 ? q0.options.map(o => o.label).slice(0, 3) : [];
    const PK = await import('../lib/prijsknop.js'); // prijsknop met echte score bij de eerste keus (register data/keuzehulpen-prijsknop.json, 4 dec 2026)
    const sitR = []; const gezienP = new Set(); ((sitT && sitT.rijen) || []).forEach(r => { if (sitR.length < 6 && r && r.product && !gezienP.has(r.situatie) && !gezienP.has('p:' + r.product)) { gezienP.add(r.situatie); gezienP.add('p:' + r.product); sitR.push({ situatie: r.situatie, keus: SJ.kortNaam(r.product), prijs: r.prijs != null ? eur(r.prijs) : '', url: r.url }); } });
    const letop = SJ.zinLijst(item.uitleg).filter(x => x.length > 25 && x.length < 170 && !/^(Dat|Dit|Die|Daarna|Ook|En|Maar|Zo|Dan)\b/.test(x)).slice(0, 3);
    const html2 = SJ.sjabloonHtml({ taal: 'nl', host: 'keuzehulp.best', logo: 'keuzehulp', winkel: 'bol', slug: item.slug, mw: q.get('mw') === '1' || (q.get('mw') !== '0' && !!(await kv.get('kh:mw:aan').catch(() => null))), /* MyWay-opmaak (5 dec 2026): ?mw=1 voorbeeld, kv kh:mw:aan = 1 voor alle keuzehulpen */ term: item.term || item.title, h1: item.title, title: kzTitle(item), desc: item.metaDesc || item.kort || item.intro, canonical: DUN && DUN.naar ? base + pathOf(req, '/keuzehulp/' + DUN.naar) : url, noindex: q.get('sjabloon') === '2' || !!(DUN && !DUN.naar) || (kernDicht(await kernNu(), item.slug) && !(req.__gap && req.__gap.gap)), ldHtml: ld, // een gap-pagina uit de uitgevoerde opschoonlijst staat altijd in de index (taak piyogr)
      crumbs: [['Keuzehulp', '/keuzehulp'], [item.cat, '/keuzehulp/categorie/' + catSlug(item.cat)], [item.term || item.title]], bijgewerkt: item.updatedAt || item.publishAt || UPDATED,
      kortKop: k0 ? SJ.KEUS_LABEL.nl + ': ' + SJ.kortNaam(k0.title) + '.' : '', kort: SJ.zinnen(item.kort, 2), keus: k0 ? { naam: SJ.kortNaam(k0.title), prijs: eur(k0.price), was: k0.strike && k0.strike > k0.price ? eur(k0.strike) : '', url: k0.url } : null,
      prods, prijsknop: PK.prijsknopData('kz', item.slug, k0), kopstuk: (await import('../lib/kopstuk.js')).kopstukData('kz', item.slug, ps.slice(0, 2).map(p => ({ naam: SJ.kortNaam(p.title), prijs: p.price, score: p.rating })), (() => { const dt = adv.at ? new Date(adv.at) : new Date(); return (isNaN(dt) ? new Date() : dt).toISOString().slice(0, 10); })()), pills: q0s, pillVraag: q0 ? q0.q : '', situaties: sitR, letop, faq: item.faq || [], verder: SJ.verderVerwant(item, all.filter(i => !(KW.dun || {})[i.slug])),
      meet: { site: 'keuzehulp', hitPage: 'hjdk6-kz-' + item.slug + '-page', hitClk: 'hjdk6-kz-' + item.slug + '-clk', hitClkAll: 'hjdk6-kz-clk', hitVraag: 'hjdk6-kz-sj-vraag', hitVolg: 'hjdk6-kz-sj-volg', hitMail: 'hjdk6-kz-sj-mail', proef: 'kzvw', conv: postback ? { pb: postback, c: code } : null } });
    res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', clickid || src || q.get('sjabloon') ? 'no-store' : 'public, max-age=600'); let html3 = html2; const GB = req.__gap; if (GB && (GB.gap || GB.noindex)) { const G = await import('../lib/gappagina.js'); if (GB.gap) html3 = await G.gapIn(html3, GB.gap, 'nl'); if (GB.noindex) html3 = G.noindexHtml(html3); } // gap-blokken of noindex (taak piyogr)
    if (/noindex/.test(html3.slice(0, 3000))) res.setHeader('x-robots-tag', 'noindex'); return res.status(200).send(sbIn(html3, 'nl', item.title, url, item.term || item.title));
  }
  const body = `<script>window.__kzPB=${JSON.stringify(postback)};window.__kzCID=${JSON.stringify(code)};window.__kzConv=function(w){if(!window.__kzPB||window.__kzPBfired)return;window.__kzPBfired=1;var ok=false;try{ok=navigator.sendBeacon('/api/kz/conv',new Blob([JSON.stringify({c:window.__kzCID,w:w})],{type:'text/plain'}))}catch(e){}if(!ok){try{fetch(window.__kzPB,{mode:'no-cors',keepalive:true})}catch(e){}}};(function(){if(!window.__kzPB)return;var t=0,act=false;var ZZ=${JSON.stringify(zone)},mh=false;['scroll','touchstart','click','keydown','pointermove'].forEach(function(ev){addEventListener(ev,function(){act=true;if(!mh&&ZZ){mh=true;try{navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[['hjdk6-kz-paid-'+ZZ+'-mens',1]]})],{type:'text/plain'}))}catch(e){}}},{passive:true})});var iv=setInterval(function(){if(document.visibilityState==='visible')t++;if(t>=20&&act){clearInterval(iv);try{navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[['hjdk6-kz-paid-engaged',1]].concat(ZZ?[['hjdk6-kz-paid-'+ZZ+'-eng',1]]:[])})],{type:'text/plain'}))}catch(e){}window.__kzConv('engaged')}},1000)})();</script>${OV3_CSS}<article class="ov gids">${paid ? `<div class="hero" style="padding-bottom:6px"><h1 style="margin-bottom:6px">${esc(item.h1)}</h1><p style="margin:0;color:var(--ink-2)">Tik je antwoorden, ${item.questions.length} vragen, klaar in 20 seconden. Je advies verschijnt direct.</p></div>\n${kx}${fun === 2 ? pushBox(item, pushV, pushM) : ''}${fun === 1 && heroDeal ? '<div class="adv" style="margin:8px 0 2px"><h2 style="font-size:15px;margin:4px 0 8px;color:#b45309;font-weight:600">Vandaag flink in prijs gezakt bij bol:</h2>' + productCard({ id: 'deal', url: bolLink(heroDeal.url, 'kz_' + item.slug + '-9' + tag), image: heroDeal.image, role: 'Onze keuze vandaag · −' + heroDeal.disc + '%', title: heroDeal.title, price: heroDeal.price, strike: heroDeal.strike, rating: heroDeal.rating, shop: 'bol' }, 0) + '</div><p style="margin:10px 0 0;color:var(--ink-2)">Twijfel je of deze bij jou past? Beantwoord de vragen:</p>' : adv.products && adv.products[0] ? '<div class="adv" style="margin:8px 0 2px"><h2 style="font-size:15px;margin:4px 0 8px;color:#78716c;font-weight:600">Geen tijd? Ons standaardadvies:</h2>' + productCard(Object.assign({}, adv.products[0], { role: 'Standaardadvies' }), 0) + '</div><p style="margin:10px 0 0;color:var(--ink-2)">Of beantwoord de vragen voor jouw beste keuze:</p>' : ''}\n${qs}\n${kort}` : `<div class="hero">${crumbs}<p class="ov-eb" style="margin-top:22px"><i></i>Keuzehulp ${esc(kzNaam(item))}</p><h1>${esc(item.h1)}</h1><p class="kz-meta">Bijgewerkt <time datetime="${esc(itemDate(item))}">${esc(datumNL(itemDate(item)))}</time></p><p class="ov-lead lead">${esc(item.intro)}</p>${item.actueel && (!item.actueelTot || item.actueelTot >= TODAY()) ? `<p class="ov-act"><strong>Nu:</strong> ${esc(item.actueel)}</p>` : ''}</div>\n${kort}\n${kx}\n${item.kadoly ? kdbHtml : ''}\n${qs}`}
<div class="adv" id="adv"><h2 style="font-size:19px;margin:8px 0 10px">Jouw advies <span id="advn" style="color:#78716c;font-weight:400;font-size:14px"></span></h2><div id="advl">${adv.products.map(productCard).join('') || '<p>Even geduld, we halen de prijzen van vandaag op…</p>'}</div><p class="disc">Prijzen van vandaag bij bol; wij kiezen op pasvorm bij jouw antwoorden, beoordeling en prijs. Geen betaalde plaatsing.${item.partners && item.partners.length ? ' Links naar ' + esc([...new Set(item.partners.map(p => p.shop))].join(', ')) + ' zijn ook partnerlinks: wij krijgen een vergoeding als je daar koopt, jij betaalt niets extra.' : ''}</p></div>
${rekenHtml || ''}
${item.kadoly ? '' : kdbHtml}
${situatieHtml(item, sitT)}
<div class="txt"><h2>Waar je op moet letten</h2>${leesbaarBlok(item.uitleg, lk)}</div>
${(Array.isArray(item.secties) ? item.secties : []).map(s => '<div class="txt"><h2 id="' + esc(s.id || '') + '">' + esc(s.h) + '</h2>' + (s.p || []).map(p => '<p>' + lk(p) + '</p>').join('') + (s.tabel ? '<div style="overflow-x:auto"><table class="kz-tabel"><thead><tr>' + s.tabel.kop.map(k => '<th>' + esc(k) + '</th>').join('') + '</tr></thead><tbody>' + s.tabel.rijen.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' + (s.tabel.bron ? '<p class="mut">' + esc(s.tabel.bron) + '</p>' : '') : '') + '</div>').join('')}
<div class="txt"><h2>Veelgemaakte fouten</h2><ul>${item.fouten.map(f => '<li>' + lk(f) + '</li>').join('')}</ul></div>
${faqHtml(item, lk)}
${meerBlok(nieuwHtml + speerBlok(all, item.slug))}
<p class="disc">Liever appen? <a href="https://wa.me/31655395630?text=Keuzehulp%20gevraagd:%20" rel="nofollow">WhatsApp de redactie</a>, dan maken we er een keuzehulp van.</p></article>
${fun >= 0 ? `<script>(function(){var F=${fun},Z=${JSON.stringify(zone)},d={};function h(k){try{navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[[k,1]]})],{type:'text/plain'}))}catch(e){}}window.__kzFunOk=function(w){if(d[w])return;d[w]=1;h('hjdk6-kz-fun-v'+F+'-'+w);if(Z)h('hjdk6-kz-fun-v'+F+'-'+Z+'-'+w);if(!d.ok){d.ok=1;h('hjdk6-kz-fun-v'+F+'-ok');if(Z)h('hjdk6-kz-fun-v'+F+'-'+Z+'-ok')}};document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a[href*="partner.bol.com"]'))window.__kzFunOk('clk')},true)})();</script>` : ''}
<script>(function(){var S=${JSON.stringify(item.slug)},A='${'/api/kz/advies'}',H='/api/hjdk/stats/hits',Z=${JSON.stringify(zone)},CR=${JSON.stringify(creative)},C=${JSON.stringify(code)},PB=${JSON.stringify(postback)},pbDone=false;var n=document.querySelectorAll('.q').length;var cur=[];for(var i=0;i<n;i++)cur.push(0);window.__kzCur=function(){return cur.join('-')};
function hit(k){try{navigator.sendBeacon(H,new Blob([JSON.stringify({hits:[[k,1]]})],{type:'text/plain'}))}catch(e){}}
function eur(v){return '€'+Number(v).toFixed(2).replace('.',',')}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function card(x,i){return '<div class="pr'+(i===0?' best':'')+'"><a href="'+esc(x.url)+'" target="_blank" rel="sponsored noopener nofollow" data-kz="'+esc(x.id)+'"><img src="'+esc(x.image)+'" alt="'+esc(String(x.title||'').slice(0,90))+'" width="110" height="110" loading="lazy"></a><div><div class="role">'+esc(x.role)+'</div><div class="t">'+esc(String(x.title).slice(0,90))+'</div><div class="m">'+(x.price==null?'Actuele prijs en acties bij '+esc(x.shop||'de winkel'):'<b>'+eur(x.price)+'</b>')+(x.strike&&x.strike>x.price?'<s>'+eur(x.strike)+'</s>':'')+(x.rating!=null?' · ★ '+Number(x.rating).toFixed(1).replace('.',','):'')+(x.delivery&&/morgen/i.test(x.delivery)?' · morgen in huis':'')+'</div><a class="btn" href="'+esc(x.url)+'" target="_blank" rel="sponsored noopener nofollow" data-kz="'+esc(x.id)+'">Bekijk bij '+esc(x.shop||'bol')+' →</a></div></div>'}
var t=null;function load(){var r=cur.join('-');document.getElementById('advn').textContent='wordt bijgewerkt…';fetch(A+'?slug='+encodeURIComponent(S)+'&a='+r+(Z?'&z='+Z:'')+(C?'&c='+C:'')).then(function(x){return x.json()}).then(function(j){var l=document.getElementById('advl');l.innerHTML=(j.products||[]).map(card).join('')||'<p>Geen passend product gevonden met deze antwoorden. Probeer een andere combinatie.</p>';if(j.buyHtml){var kb=document.getElementById('waar-te-koop'),box=document.createElement('div');box.innerHTML=j.buyHtml;if(kb&&box.firstElementChild)kb.innerHTML=box.firstElementChild.innerHTML}document.getElementById('advn').textContent='';hit('hjdk6-kz-'+S+'-r'+r+'-imp');if(!done.adv){done.adv=1;hit('hjdk6-kz-'+S+'-adv')}(j.products||[]).forEach(function(p){hit('hjdk6-kz-'+S+'-'+p.id+'-imp')});try{history.replaceState(null,'','#a='+r)}catch(e){}}).catch(function(){document.getElementById('advn').textContent=''})}
var done={};document.querySelectorAll('.q').forEach(function(q){var qi=+q.getAttribute('data-q');q.querySelectorAll('.opt').forEach(function(b){b.addEventListener('click',function(){q.querySelectorAll('.opt').forEach(function(x){x.classList.remove('on')});b.classList.add('on');cur[qi]=+b.getAttribute('data-o');hit('hjdk6-kz-'+S+'-q'+qi+'-'+cur[qi]);if(!done['q'+qi]){done['q'+qi]=1;hit('hjdk6-kz-'+S+'-q'+qi);if(!done.start){done.start=1;if(Z||C){hit('hjdk6-kz-paid-start');hit('hjdk6-kz-paid-'+(Z||'0')+'-start');if(CR)hit('hjdk6-kzc-'+CR+'-start')}if(window.__kzConv)window.__kzConv('start');}}clearTimeout(t);t=setTimeout(load,250);var adv=document.getElementById('adv');if(qi===n-1&&adv){adv.scrollIntoView({behavior:'smooth',block:'start'})}})})});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-kz]');if(a){hit('hjdk6-kz-'+S+'-'+a.getAttribute('data-kz')+'-clk');hit('hjdk6-kz-'+S+'-r'+cur.join('-')+'-clk');hit('hjdk6-kz-'+S+'-clk');hit('hjdk6-kz-clk');if(Z||C){hit('hjdk6-kz-paid-clk');hit('hjdk6-kz-paid-'+(Z||'0')+'-clk');hit('hjdk6-kz-paid-'+(Z||'0')+'-'+S+'-clk');if(CR)hit('hjdk6-kzc-'+CR+'-clk')}if(window.__kzConv)window.__kzConv('start');}},true);
try{var m=(location.hash||'').match(/a=([\\d-]+)/);if(m){var p=m[1].split('-');var ch=false;p.forEach(function(v,i){if(i<n){var b=document.querySelector('.q[data-q="'+i+'"] .opt[data-o="'+v+'"]');if(b){cur[i]=+v;ch=true;b.parentNode.querySelectorAll('.opt').forEach(function(x){x.classList.remove('on')});b.classList.add('on')}}});if(ch)load()}}catch(e){}
hit('hjdk6-kz-'+S+'-page');})();</script>`;
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', clickid || src ? 'no-store' : 'public, max-age=600');
  const html = shell(kzTitle(item), item.metaDesc || item.kort || item.intro, body + sbSectie('nl', item.title, url, { term: item.term || item.title, product: true, tekst: [item.kort, item.uitleg].join(' '), cat: item.cat }) + SB_CSS + SB_SCRIPT + (await gateHtml(req, { slug: item.slug, term: item.term, clientId })), DUN && DUN.naar ? base + pathOf(req, '/keuzehulp/' + DUN.naar) : url, ld + (adv.products && adv.products[0] && adv.products[0].image ? '<meta property="og:image" content="' + esc(adv.products[0].image) + '">' : '') + '<meta property="og:url" content="' + esc(url) + '">');
  const KERNP = await kernNu(); // buiten de kern: dicht voor Google tot de kern bekend is (zie kernBereken)
  return res.status(200).send((DUN && !DUN.naar) || kernDicht(KERNP, item.slug) ? html.replace('content="index,follow,max-snippet:-1,max-image-preview:large"', 'content="noindex,follow"') : html);
}


// ---- situatietabel: per situatie één concreet product met de bol-prijs van vandaag, zonder klikken leesbaar (voor lezers, Google en AI-assistenten) ----
const DATUM_NL = d => { const m = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']; const x = new Date(d + 'T12:00:00Z'); return x.getUTCDate() + ' ' + m[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); };
const kortTitel = t => { const a = String(t || '').replace(/\s+/g, ' ').trim(); const k = a.split(/\s[-–|,(]\s?|\s\(/)[0].trim(); return (k.length >= 18 ? k : a).slice(0, 70); };
async function situatieTabel(item) {
  const k = 'hjdk:kz:sit:' + item.slug; try { const c = await kv.get(k); if (c && c.dag === TODAY() && (item.slug !== 'marstek-venus-e-3-vs-homewizard-vs-anker-solix' || (c.rijen || []).every(r => volledigeBatterijTitel(r.titel || r.product))) && (item.slug !== 'thuisbatterij' || !(c.rijen || []).some(r => /laten aansluiten|aansluitservice|installatieservice|zoofy|uitbreidingsaccu|expansion battery|accukabel|verlengkabel/i.test(String(r.titel || r.product || ''))))) return c; } catch (e) {}
  const qs = item.questions || []; const routes = []; const zero = qs.map(() => 0);
  qs.forEach((q, qi) => { if (!q || !q.options || q.options.length < 2 || q.options.length > 6) return; q.options.forEach((o, oi) => { const r = zero.slice(); r[qi] = oi; routes.push({ r, vraag: q.q, situatie: o.label }); }); });
  const kies = routes.slice(0, 12); const rijen = [];
  await Promise.all(kies.map(async (x, i) => { try { const a = await advise(item, x.r, '-sit'); const b = (a.products || []).find(p => p.price != null && p.title); if (b) rijen[i] = { vraag: x.vraag, situatie: x.situatie, route: x.r.join('-'), product: kortTitel(b.title), titel: b.title, prijs: b.price, rating: b.rating, url: b.url }; } catch (e) {} }));
  const uit = { dag: TODAY(), rijen: rijen.filter(Boolean) }; if (uit.rijen.length || item.slug === 'marstek-venus-e-3-vs-homewizard-vs-anker-solix') { try { await kv.set(k, uit, { ex: 3 * 86400 }); } catch (e) {} } return uit;
}
function situatieHtml(item, t) {
  if (!t || !t.rijen || t.rijen.length < 2) return '';
  const groepen0 = []; t.rijen.forEach(r => { let g = groepen0.find(x => x.vraag === r.vraag); if (!g) groepen0.push(g = { vraag: r.vraag, rijen: [] }); g.rijen.push(r); });
  // UX-review 19 nov 2026: een groep waarin elke rij hetzelfde product geeft zegt niets (matras: 6 keer dezelfde); weg ermee, en het hele blok als er niets overblijft
  const groepen = groepen0.filter(g => new Set(g.rijen.map(r => r.product)).size > 1); if (!groepen.length) return '';
  const term = esc(item.term || item.title);
  return `<div class="txt" id="per-situatie"><h2>Welke ${term} past bij jouw situatie?</h2><p style="font-size:16px">Per antwoord de ${term} die wij nu kiezen, met de prijs bij bol op ${DATUM_NL(t.dag)}. Prijzen wisselen; klik door voor de prijs van dit moment.</p>${groepen.map(g => `<table style="width:100%;border-collapse:collapse;font-size:16px;margin:10px 0 14px"><caption style="text-align:left;font-weight:600;padding:4px 0">${esc(g.vraag)}</caption><thead><tr><th style="text-align:left;border-bottom:1px solid #e7e5e4;padding:6px 4px">Jouw situatie</th><th style="text-align:left;border-bottom:1px solid #e7e5e4;padding:6px 4px">Onze keuze</th><th style="text-align:right;border-bottom:1px solid #e7e5e4;padding:6px 4px">Prijs bij bol</th></tr></thead><tbody>${g.rijen.map(r => `<tr><td style="border-bottom:1px solid #f5f5f4;padding:6px 4px">${esc(r.situatie)}</td><td style="border-bottom:1px solid #f5f5f4;padding:6px 4px"><a href="${esc(r.url)}" target="_blank" rel="sponsored noopener nofollow" data-kz="sit">${esc(r.product)}</a>${r.rating ? ' <span style="color:#78716c">(' + String(r.rating).replace('.', ',') + '/5)</span>' : ''}</td><td style="border-bottom:1px solid #f5f5f4;padding:6px 4px;text-align:right;white-space:nowrap">${eur(r.prijs)}</td></tr>`).join('')}</tbody></table>`).join('')}</div>`;
}

// ---- seizoenshub: Kerstcadeau 2026 (knooppunt dat gezag doorgeeft aan alle cadeau-keuzehulpen) ----
const KERST = { slug: 'kerstcadeau', tot: '2026-12-26' };
async function kerstHub(res, req) {
  const items = await allItems(); const base = baseOf(req); const U = await usage().catch(() => ({}));
  const isCad = i => /cadeau|kerst|sinterklaas|schoencadeau|advent|surprise/i.test(i.slug + ' ' + i.title);
  const cad = items.filter(isCad).sort((a, b) => popScore(U[b.slug]) - popScore(U[a.slug]) || a.slug.localeCompare(b.slug));
  const gift = items.filter(i => !isCad(i) && !/halloween|schmink|kostuum|carnaval/i.test(i.slug) && /Speelgoed|Elektronica|Verzorging|Koken|Sport|Mode/i.test(i.cat)).sort((a, b) => popScore(U[b.slug]) - popScore(U[a.slug])).slice(0, 18);
  const card = i => `<a class="card" href="/${esc(i.slug)}"><div class="cat">${esc(i.cat)}</div><h3>Keuzehulp ${esc(kzNaam(i))}</h3><p>${esc(String(i.kort || i.intro || '').slice(0, 110))}</p></a>`;
  const faq = [
    ['Wanneer moet ik kerstcadeaus bestellen?', 'Bij bol komt veel de volgende dag binnen, maar rond kerst is het druk. Bestel uiterlijk zo\'n 20 december; zoek je een koopje, kijk dan eerst rond Black Friday (27 november).'],
    ['Wat is een goed kerstcadeau onder de 25 euro?', 'Kies iets dat bij een hobby of dagelijkse gewoonte past (koken, lezen, sporten, verzorging). Onze keuzehulp voor kerstcadeaus onder 25 euro geeft in 3 vragen één concreet product met de prijs van vandaag.'],
    ['Hoe vind ik een cadeau voor iemand die alles al heeft?', 'Ga uit van wat diegene vaak doet in plaats van wat die nog niet heeft: een beter exemplaar van iets dat dagelijks gebruikt wordt valt bijna altijd goed.'],
    ['Is Black Friday goedkoper dan de prijs vlak voor kerst?', 'Vaak wel voor elektronica en keukenapparaten; voor speelgoed zijn de prijzen in december meestal stabiel. Met het prijsalarm op elke keuzehulp krijg je een melding als de prijs echt zakt.']];
  const ld = jsonld({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: 'Kerstcadeau 2026: keuzehulp per persoon en budget', url: base + '/kerstcadeau', inLanguage: 'nl', hasPart: cad.concat(gift).slice(0, 30).map(i => ({ '@type': 'WebPage', name: 'Keuzehulp ' + kzNaam(i), url: base + '/' + i.slug })) },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
  const body = `<div class="hero"><p class="kicker">Keuzehulp kerstcadeau · bijgewerkt <time datetime="${TODAY()}">${TODAY()}</time></p><h1>Kerstcadeau 2026: welk cadeau past bij wie?</h1><p>Kies de persoon of het budget, beantwoord 3 vragen en krijg één cadeau dat past, met de prijs van vandaag bij bol. Onafhankelijk: merken kunnen geen plek kopen.</p></div>${ovChat('kerstcadeau', 'Voor wie zoek je een kerstcadeau?', faq.map(([q, a]) => ({ q, a })))}
<div class="answer"><p class="kicker" style="margin:0 0 6px">In het kort</p><p><b>Begin bij de persoon, niet bij het product.</b> Kies hieronder een keuzehulp per persoon of budget, vergelijk rond Black Friday (27 november) en bestel uiterlijk rond 20 december.</p></div>
<div class="txt"><h2>Cadeau per persoon en budget</h2><div class="grid" style="margin:8px 0 0">${cad.map(card).join('')}</div></div>
<div class="txt"><h2>Populaire cadeaus om goed te kiezen</h2><div class="grid" style="margin:8px 0 0">${gift.map(card).join('')}</div></div>
<div class="txt"><h2>Belangrijke data</h2><ul><li><b>27 november</b>: Black Friday, vergelijk dan prijzen (zet het prijsalarm aan op een keuzehulp).</li><li><b>5 december</b>: Sinterklaas.</li><li><b>Rond 20 december</b>: veilig laatste moment om te bestellen voor kerst.</li><li><b>25 en 26 december</b>: Kerst.</li></ul></div>
<div class="txt" id="faq"><h2>Veelgestelde vragen over kerstcadeaus</h2>${faq.map(([q, a]) => `<h3 style="font-size:16px;margin:12px 0 4px">${esc(q)}</h3><p style="margin:0 0 8px;color:#44403c">${esc(a)}</p>`).join('')}</div>
${speerBlok(items, KERST.slug)}<p><a href="/keuzehulp">Alle keuzehulpen →</a></p>`;
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=600');
  return res.status(200).send(shell('Keuzehulp kerstcadeau 2026: cadeau per persoon en budget', 'Welk kerstcadeau past bij wie? Kies persoon of budget, beantwoord 3 vragen en zie één passend cadeau met de prijs van vandaag bij bol.', body + koopAdvies({ slug: KERST.slug, naam: 'kerstcadeaus', term: 'kerstcadeau' }, { term: 'kerstcadeau', products: [] }), base + '/kerstcadeau', ld));
}
async function home(res, req) {
  const items0 = await allItems(); const base = baseOf(req); const [U, aboV, clientId] = await Promise.all([usage(), pickVariant('hjdk6-kz-abo', ABO.length, 'sub', 'imp'), googleClientId()]);
  const trending = await trendingBlock('kz',items0);
  const nieuw = newest(items0); const UG = await uitgelichtNu(); const NW = recent(items0, 12);
  const TR = await trendsNow(); const trendSlugs = []; TR.terms.slice(0, 20).forEach(t => matchTrend(t.t, items0).forEach(sl => { if (trendSlugs.indexOf(sl) < 0) trendSlugs.push(sl); })); const trendItems = trendSlugs.slice(0, 6).map(sl => items0.find(i => i.slug === sl)).filter(Boolean);
  // algemene campagne landt hier: clickid/zone vastleggen, doorgeven aan elke keuzehulp-link, en de eerste klik op een keuzehulp telt als conversie (goal 1)
  const q = new URL(req.url, 'http://x').searchParams; const src = String(q.get('utm_source') || '').toLowerCase().slice(0, 20);
  const clickid = String(q.get('clickid') || q.get('mmc') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80); const zone = String(q.get('zoneid') || q.get('z') || '').replace(/\D/g, '').slice(0, 12); const creative = String(q.get('creativeid') || '').replace(/\D/g, '').slice(0, 12); // clickid/zone lezen ook de Clickmind-parameters mmc en z (21 nov 2026)
  const code = clickid ? shortId(clickid) : '';
  if (code) { try { await kv.set('hjdk:cid:' + code, { c: clickid, s: src || 'propellerads', z: zone, g: 'kz:home', v: 'h', at: Date.now() }, { ex: 10 * 86400 }); } catch (e) {} }
  if (zone || clickid) { try { await kv.incrMany([['c:hjdk6-kz-paid-view', 1], ['c:hjdk6-kz-paid-' + (zone || '0') + '-view', 1], ['c:hjdk6-kz-paid-' + (zone || '0') + '-home-view', 1]].concat(creative ? [['c:hjdk6-kzc-' + creative + '-view', 1]] : [])); } catch (e) {} }
  const postback = clickid ? pbFor(src).replace('{clickid}', encodeURIComponent(clickid)) : '';
  const pq = clickid || zone ? '?' + new URLSearchParams(Object.assign({ utm_source: src || 'propellerads' }, clickid ? { clickid } : {}, zone ? { zoneid: zone } : {}, creative ? { creativeid: creative } : {})).toString() : '';
  const items = items0.map(i => Object.assign({}, i, { _u: U[i.slug] || null, _s: popScore(U[i.slug]) })).sort((a, b) => b._s - a._s);
  const cats = {}; items.forEach(i => { (cats[i.cat] = cats[i.cat] || []).push(i); });

  const catNav = Object.keys(cats).map(c => `<a href="#${esc(c.toLowerCase().replace(/[^a-z]+/g, '-'))}" class="opt" style="text-decoration:none;font-size:14px;padding:8px 13px">${esc(c)} <span style="color:#a8a29e">${cats[c].length}</span></a>`).join('');
  const body = `<script>window.__kzPB=${JSON.stringify(postback)};window.__kzCID=${JSON.stringify(code)};window.__kzConv=function(w){if(!window.__kzPB||window.__kzPBfired)return;window.__kzPBfired=1;var ok=false;try{ok=navigator.sendBeacon('/api/kz/conv',new Blob([JSON.stringify({c:window.__kzCID,w:w})],{type:'text/plain'}))}catch(e){}if(!ok){try{fetch(window.__kzPB,{mode:'no-cors',keepalive:true})}catch(e){}}};(function(){if(!window.__kzPB)return;var t=0,act=false;var ZZ=${JSON.stringify(zone)},mh=false;['scroll','touchstart','click','keydown','pointermove'].forEach(function(ev){addEventListener(ev,function(){act=true;if(!mh&&ZZ){mh=true;try{navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[['hjdk6-kz-paid-'+ZZ+'-mens',1]]})],{type:'text/plain'}))}catch(e){}}},{passive:true})});var iv=setInterval(function(){if(document.visibilityState==='visible')t++;if(t>=20&&act){clearInterval(iv);try{navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[['hjdk6-kz-paid-engaged',1]].concat(ZZ?[['hjdk6-kz-paid-'+ZZ+'-eng',1]]:[])})],{type:'text/plain'}))}catch(e){}window.__kzConv('engaged')}},1000)})();(function(){var Z=${JSON.stringify(zone)},CR=${JSON.stringify(creative)},PB=${JSON.stringify(postback)},d=false;if(!(Z||PB))return;function hit(k){try{navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[[k,1]]})],{type:'text/plain'}))}catch(e){}}document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.card,.ov-l a,.ov-snel a');if(!a||d)return;d=true;hit('hjdk6-kz-paid-start');hit('hjdk6-kz-paid-'+(Z||'0')+'-start');hit('hjdk6-kz-paid-'+(Z||'0')+'-home-start');if(CR)hit('hjdk6-kzc-'+CR+'-start');if(window.__kzConv)window.__kzConv('home');},true)})();</script><div class="hero"><h1>Twijfel je wat je moet kopen? ${esc(SITE.tagline.split(', ')[0])}</h1><p>Beantwoord drie korte vragen en krijg één advies dat bij jóuw situatie past, met de prijs van vandaag bij bol, een goedkoper en een luxer alternatief, en de fouten die anderen al maakten.</p></div>${trending}${speerBlok(items0, '')}
<p style="margin:0 0 6px"><input id="zoek" type="search" placeholder="Zoek: airfryer, matras, kinderwagen…" style="width:100%;max-width:420px;font:16px system-ui;padding:12px 14px;border:1.5px solid #d6d3d1;border-radius:12px"></p><p style="font-size:13px;color:#78716c;margin:0 0 10px">${items.length} keuzehulpen · bijgewerkt ${UPDATED}</p>
<div class="opts" style="margin:0 0 18px">${catNav}</div>
${(UG.length ? UG : seasonsNow()).map(sz => { const its = sz.slugs.map(sl => items0.find(i => i.slug === sl)).filter(Boolean); return its.length ? `<h2 style="font-size:20px;margin:22px 0 4px">Nu actueel: ${esc(sz.naam)}</h2><div class="grid">${its.map(i => `<a class="card" href="/${esc(i.slug)}${esc(pq)}" data-t="${esc((i.title + ' ' + i.slug + ' ' + i.cat).toLowerCase())}"><div class="cat">${esc(i.cat)} · ${esc(sz.naam.toLowerCase())}</div><h3>${esc(i.title)}</h3><p>${esc((i.kort || i.intro).slice(0, 120))}…</p></a>`).join('')}</div>` : ''; }).join('')}
${trendItems.length ? `<h2 style="font-size:20px;margin:22px 0 4px">Nu veel gezocht <span style="color:#a8a29e;font-weight:400;font-size:14px">Google Trends Nederland, vandaag</span></h2><div class="grid">${trendItems.map(i => `<a class="card" href="/${esc(i.slug)}${esc(pq)}" data-t="${esc((i.title + ' ' + i.slug + ' ' + i.cat).toLowerCase())}"><div class="cat">${esc(i.cat)} · trending</div><h3>${esc(i.title)}</h3><p>${esc((i.kort || i.intro).slice(0, 120))}…</p></a>`).join('')}</div>` : ''}
${NW.length ? `<h2 style="font-size:20px;margin:22px 0 4px">Nieuw ${NW[0].publishAt === TODAY() ? 'vandaag' : 'toegevoegd'} <span style="color:#a8a29e;font-weight:400;font-size:14px">elke dag 10+ nieuwe keuzehulpen</span></h2><div class="grid">${NW.map(n => `<a class="card" href="/${esc(n.slug)}${esc(pq)}" data-t="${esc((n.title + ' ' + n.slug + ' ' + n.cat).toLowerCase())}" style="border-color:var(--acc)"><div class="cat">${esc(n.cat)} · nieuw</div><h3>${esc(n.title)}</h3><p>${esc((n.kort || n.intro).slice(0, 120))}…</p></a>`).join('')}</div>` : ''}

${Object.keys(cats).map(c => `<h2 id="${esc(c.toLowerCase().replace(/[^a-z]+/g, '-'))}" style="font-size:20px;margin:22px 0 4px"><a href="/keuzehulp/categorie/${esc(catSlug(c))}" style="color:inherit;text-decoration:none">${esc(c)}</a> <span style="color:#a8a29e;font-weight:400;font-size:14px">${cats[c].length}</span></h2><div class="grid">${cats[c].map(i => `<a class="card" href="/${esc(i.slug)}${esc(pq)}" data-t="${esc((i.title + ' ' + i.slug + ' ' + i.cat).toLowerCase())}"><div class="cat">${esc(i.cat)}</div><h3>${esc(i.title)}</h3><p>${esc((i.kort || i.intro).slice(0, 120))}…</p></a>`).join('')}</div>`).join('')}
<div class="txt" id="mis" style="display:none"><h2>Niet gevonden?</h2><p style="margin:0 0 10px">We maken er een keuzehulp van. Laat weten waar je hulp bij wilt:</p><form class="nl-f" onsubmit="return window.__kzVraag(this)"><input name="q" required maxlength="80" autocomplete="off" placeholder="Bijv. e-bike voor woon-werk" aria-label="Waar wil je hulp bij?"><button class="btn" type="submit">Vraag aan</button></form><p id="misok" style="display:none;color:var(--acc);font-weight:600;margin:8px 0 0">Dank je, we zetten hem op de lijst.</p></div>
<div class="txt"><h2>Ook vergelijken</h2><p><a href="/chirurgie/nl">Medische ingrepen en tandheelkunde: kosten, klinieken en broncontrole →</a><br><a href="/chirurgie/nl/tandimplantaat-kosten">Tandimplantaatkosten: controleer kroon, abutment en open posten →</a></p></div>
${aboBox(aboV, '', clientId)}
<script>(function(){var z=document.getElementById('zoek');if(!z)return;var t=null;function log(q,n){try{fetch('/api/kz/zoek',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:q,n:n}),keepalive:true})}catch(e){}}
z.addEventListener('input',function(){var q=z.value.toLowerCase().trim();var n=0;document.querySelectorAll('.card[data-t]').forEach(function(c){var on=!q||c.getAttribute('data-t').indexOf(q)>=0;c.style.display=on?'':'none';if(on)n++});document.querySelectorAll('h2[id]').forEach(function(h){var g=h.nextElementSibling;var any=g&&[].some.call(g.querySelectorAll('.card'),function(c){return c.style.display!=='none'});h.style.display=any?'':'none';if(g)g.style.display=any?'':'none'});var mis=document.getElementById('mis');if(mis){mis.style.display=(q.length>=3&&n===0)?'':'none';var inp=mis.querySelector('input');if(inp&&q.length>=3&&n===0)inp.value=q}clearTimeout(t);if(q.length>=3)t=setTimeout(function(){log(q,n)},900)});
})();</script>
<div class="txt"><h2>Hoe wij kiezen</h2><p>Elke keuzehulp stelt drie vragen die er echt toe doen (maat, gebruik, budget) en zoekt dan in het actuele aanbod van bol naar het product dat daarbij past. We kijken naar de pasvorm bij jouw antwoorden, de beoordeling van kopers en de prijs van vandaag. Er is geen betaalde plaatsing: merken kunnen geen plek kopen.</p></div>`;
  let body2 = body;
  if (ONTWERP2) { // nieuwe voorpagina: rustige tegels in plaats van linkmuren
    const scripts = body.split('<div class="hero">')[0]; const kort = i => esc(String(i.kort || i.intro || '').replace(/\s+/g, ' ').slice(0, 110).replace(/\s\S*$/, '')) + '…';
    const tegel = (i, label) => `<a class="card" href="/${esc(i.slug)}${esc(pq)}" data-t="${esc((i.title + ' ' + i.slug + ' ' + i.cat).toLowerCase())}">${label ? `<div class="cat">${esc(label)}</div>` : ''}<h3>${esc(i.title)}</h3><p>${kort(i)}</p></a>`;
    let pop = []; try { pop = rankUsage(await Promise.all(usageDays().map(d => dailyUsage('kz', d))), items0); } catch (e) {}
    if (pop.length < 4) pop = pop.concat(items.filter(i => !pop.some(x => x.slug === i.slug)).slice(0, 6 - pop.length));
    const catsS = Object.keys(cats).sort((a, b) => cats[b].length - cats[a].length);
    // Nu actueel (2 nov): de uitgelichte blokken van vandaag (AI-planner of lib/kz-hand.js) om en om, hooguit 6 tegels, label = het moment
    const nuT = []; { const bl = (UG.length ? UG : seasonsNow()).map(b => ({ naam: b.naam, its: b.slugs.map(sl => items0.find(i => i.slug === sl)).filter(Boolean) })).filter(b => b.its.length); for (let r = 0; nuT.length < 6 && r < 6; r++) for (const b of bl) { const i = b.its[r]; if (i && nuT.length < 6 && !nuT.some(x => x.i.slug === i.slug)) nuT.push({ i, l: b.naam }); } }
    const nuHtml = nuT.length >= 3 ? `<h2>Nu actueel</h2><div class="grid">${nuT.map(x => tegel(x.i, x.l)).join('')}</div>` : '';
    body2 = scripts + `<p class="eyebrow"><span class="live-dot"></span>${items.length} keuzehulpen · elke dag nieuwe</p><h1>Twijfel je wat je moet kopen? In 3 vragen naar wat bij jou past.</h1><p class="lead">Drie korte vragen, één eerlijk advies met de prijs van vandaag, een goedkoper en een luxer alternatief, en de fouten die anderen al maakten.</p>
<div class="zoekvak"><input id="zoek2" type="search" placeholder="Zoek: airfryer, matras, kinderwagen…" aria-label="Zoek een keuzehulp"></div><div id="zres" class="grid" hidden></div><p id="zgeen" class="meta" hidden>Nog geen keuzehulp hiervoor. <a href="#vraag">Vraag hem aan</a>.</p>
${nuHtml}<h2>Populair deze week</h2><div class="grid">${pop.slice(0, 6).map(i => tegel(i, i.cat)).join('')}</div>
${NW.length ? `<h2>Nieuw toegevoegd</h2><div class="grid">${NW.slice(0, 6).map(i => tegel(i, i.cat)).join('')}</div>` : ''}
<h2>Op reis of wonen op Curaçao</h2><div class="grid"><a class="card" href="/curacao"><div class="cat">Curaçao</div><h3>Alles vergeleken voor je reis of verhuizing</h3><p>24 keuzehulpen: autohuur, hotels, stranden, duiken, restaurants, huis kopen en meer.</p><span class="meer">Bekijk →</span></a></div>
<h2>Alle categorieën</h2><div class="grid">${catsS.map(c => `<a class="card" href="/keuzehulp/categorie/${esc(catSlug(c))}"><h3>${esc(c)}</h3><p>${cats[c].slice(0, 3).map(i => esc(String(i.title).replace(/^Keuzehulp\s+/i, ''))).join(', ')}</p><span class="meer">${cats[c].length} keuzehulpen →</span></a>`).join('')}</div>

<div class="txt"><h2>Ook vergelijken</h2><p><a href="/chirurgie/nl">Medische ingrepen en tandheelkunde: kosten, klinieken en broncontrole →</a><br><a href="/chirurgie/nl/tandimplantaat-kosten">Tandimplantaatkosten: controleer kroon, abutment en open posten →</a></p></div>
${aboBox(aboV, '', clientId)}
<div class="txt"><h2>Hoe wij kiezen</h2><p>Elke keuzehulp stelt drie vragen die er echt toe doen (maat, gebruik, budget) en zoekt dan in het actuele aanbod naar het product dat daarbij past. We kijken naar de pasvorm bij jouw antwoorden, de beoordeling van kopers en de prijs van vandaag. Merken kunnen geen plek kopen.</p></div>
<script>(function(){var I=${JSON.stringify(items.map(i => [i.slug, i.title, i.cat, String(i.kort || i.intro || '').replace(/\s+/g, ' ').slice(0, 110)]))},z=document.getElementById('zoek2'),r=document.getElementById('zres'),g=document.getElementById('zgeen'),pq=${JSON.stringify(pq)};function e(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}var t=null;z.addEventListener('input',function(){var q=z.value.toLowerCase().trim();if(q.length<2){r.hidden=true;g.hidden=true;return}var m=I.filter(function(i){return (i[0]+' '+i[1]+' '+i[2]).toLowerCase().indexOf(q)>=0}).slice(0,12);r.innerHTML=m.map(function(i){return '<a class="card" href="/'+e(i[0])+e(pq)+'"><div class="cat">'+e(i[2])+'</div><h3>'+e(i[1])+'</h3><p>'+e(i[3])+'…</p></a>'}).join('');r.hidden=!m.length;g.hidden=!!m.length;clearTimeout(t);t=setTimeout(function(){try{fetch('/api/kz/zoek',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:q,n:m.length}),keepalive:true})}catch(x){}},900)})})();</script>`;
    if (NIEUW3) { // voorbeeld nieuwe voorpagina (?ontwerp=3): titel, Volgen, één zin, chat, Snel kiezen, nieuw, alle categorieën; niets anders
      const snel = []; const bij = (href, naam, kort, eb) => { if (snel.length < 6 && !snel.some(x => x.href === href)) snel.push({ href, naam, kort, eb }); };
      const kortI = i => i.kort || i.intro || '';
      nuT.filter(x => !voorbij(x.i)).slice(0, 2).forEach(x => bij('/' + x.i.slug + pq, nmK(x.i), kortI(x.i), x.l)); bij('/zorgverzekering', 'Zorgverzekering 2027', 'Alle basisverzekeringen van 2027 met premie, polisvorm en eigen risico. Overstappen kan tot en met 31 december.', 'Geld & verzekeringen');
      pop.filter(i => !voorbij(i)).forEach(i => bij('/' + i.slug + pq, nmK(i), kortI(i), i.cat));
      const faq = pop.concat(nuT.map(x => x.i)).filter((i, k, a) => a.indexOf(i) === k && i.faq && i.faq[0] && i.faq[0].q).filter(i => !voorbij(i)).slice(0, 8).map(i => ({ q: i.faq[0].q, a: i.faq[0].a, pad: '/' + i.slug + pq, titel: nmK(i) }));
      const nieuw3 = NW.slice(0, 6);
      const nCat = c => cats[c].length + (c === 'Geld & verzekeringen' ? ZORG_IN_CAT.length : 0);
      const voorb = c => (c === 'Geld & verzekeringen' ? ['zorgverzekering 2027'] : []).concat(cats[c].filter(i => !voorbij(i)).slice(0, 4).map(i => nmK(i).toLowerCase())).slice(0, 4).join(', ');
      body2 = scripts + `${OV3_CSS}<div class="ov ov-lijst"><p class="ov-eb"><i></i>${items.length} keuzehulpen · elke dag nieuwe</p><h1>Twijfel je wat je moet kopen?</h1><p class="kz-meta">Bijgewerkt <time datetime="${TODAY()}">${esc(datumNL(TODAY()))}</time></p><p class="ov-lead lead">Stel je vraag of kies hieronder. Elke keuzehulp stelt 3 korte vragen en geeft één eerlijk advies met de prijs van vandaag. Merken kunnen geen plek kopen.</p>${ovChat('keuzehulpen', 'Wat wil je kopen of kiezen?', faq)}
<h2 class="ov-h">Snel kiezen</h2><div class="ov-g">${snel.map(x => ovKaart(x.href, x.eb, x.naam, x.kort, '')).join('')}</div>
<h2 class="ov-h">Alle keuzehulpen per categorie</h2><div class="ov-g">${catsS.map(c => ovKaart('/keuzehulp/categorie/' + catSlug(c), nCat(c) + ' keuzehulpen', c, voorb(c), 'Bekijk alle')).join('')}</div>
${nieuw3.length ? `<h2 class="ov-h">Nieuw toegevoegd</h2><div>${nieuw3.map(i => ovRegel('/' + i.slug + pq, i.h1 || i.title)).join('')}</div>` : ''}
${(() => { const by = new Map(items.map(i => [i.slug, i])); const v = (SPEER.vind || []).filter(x => by.has(x)).slice(0, 60); return v.length ? `<h2 class="ov-h">Ook nieuw</h2><div class="ov-cs">${v.map(x => ovPil('/' + x + pq, nmK(by.get(x)))).join('')}</div>` : ''; })()}
<h2 class="ov-h">Ook op keuzehulp</h2><div>${ovRegel('/zorgverzekering', 'Zorgverzekering 2027 vergelijken: alle polissen met premie en eigen risico')}${ovRegel('/verzekeringen', 'Verzekeringen: welke polis dekt wat je wilt verzekeren')}${ovRegel('/rotterdam', 'Diensten in Rotterdam vergelijken: tandarts, kapper, garage en meer')}${ovRegel('/huis-kopen', 'Huis kopen: kosten koper, hypotheek en makelaars per plaats')}${ovRegel('/rijschool', 'Rijschool vergelijken: slagingspercentage bij het CBR, prijs en reviews per plaats')}${ovRegel('/advocaat', 'Advocaat per gemeente: alle kantoren op volgorde, met rechtsgebied en tarief')}${ovRegel('/chirurgie/nl', 'Medische ingrepen en tandheelkunde: kosten, klinieken en broncontrole')}${ovRegel('/chirurgie/nl/tandimplantaat-kosten', 'Tandimplantaatkosten: controleer kroon, abutment en open posten')}${ovRegel('https://curacao.day/nl/gids', 'Op reis of wonen op Curaçao: alles vergeleken')}</div></div>`; // Ook nieuw: pagina's die Google nog niet kent (ZICHT-proef interne-links-niet-geindexeerd, SPEER.vind), zoals op de vorige voorpagina
    }
  }
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', clickid || src ? 'no-store' : 'public, max-age=600');
  const ld = jsonld({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: SITE.name, url: base, inLanguage: 'nl', description: SITE.tagline }, { '@type': 'Organization', name: SITE.name, url: base }, { '@type': 'ItemList', itemListElement: items.slice(0, 20).map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.title, url: base + pathOf(req, '/keuzehulp/' + i.slug) })) }] });
  return res.status(200).send(shell(SITE.name + ': in 3 vragen naar het juiste product', SITE.tagline, body2 + zoekLogJs('nl') + (await gateHtml(req, { slug: '', term: '', clientId })), base + pathOf(req, '/keuzehulp'), ld));
}

// ---------- mail (Resend): welkomstmail direct, elke ochtend de nieuwe keuzehulp ----------
// afzender: nieuw@keuzehulp.best zodra het domein in Resend geverifieerd is; tot die tijd automatisch het al geverifieerde domein (NL_FROM_FALLBACK)
const FROM = () => process.env.KZ_FROM || ('Keuzehulp <nieuw@' + (SITE.domain || 'keuzehulp.best') + '>');
const FALLBACK = () => process.env.NL_FROM_FALLBACK || 'Keuzehulp <deals@lastingchange.works>';
const domainErr = (status, j) => status === 403 || /domain|verif|not allowed/i.test(String(j && (j.message || j.name) || ''));
async function fromAddr() { try { const c = await kv.get('hjdk:kz:from'); if (c && c.from && Date.now() - c.at < 6 * 3600 * 1000) return c.from; } catch (e) {} return FROM(); }
let domainSeen = false;
async function domainOk() { try { return !!(await kv.get('hjdk:kz:domainok')); } catch (e) { return false; } }
async function mailBase() { return (await domainOk()) ? DOMAIN : 'https://hjdk-api.vercel.app/keuzehulp'; }
const linkTo = (base, slug, qs) => base + '/' + slug + (qs ? '?' + qs : '');
const apiTo = base => base.replace(/\/keuzehulp$/, '') + '/api/kz';
const MS = [t => 'Nieuw vandaag: ' + t, t => t + ', in 3 vragen naar het juiste', t => 'Je dagelijkse keuzehulp: ' + t.replace(/\?$/, '')];
function mailCard(i, href, badge) { return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:12px;margin:0 0 12px"><tr><td style="padding:14px;font:15px/1.45 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;color:#111">' + (badge ? '<div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#0f766e;font-weight:700;margin-bottom:4px">' + esc(badge) + '</div>' : '') + '<a href="' + esc(href) + '" style="color:#111;text-decoration:none;font-weight:700;font-size:17px">' + esc(i.title) + '</a><div style="color:#374151;margin:6px 0 10px">' + esc(i.kort || i.intro) + '</div><a href="' + esc(href) + '" style="display:inline-block;background:#0f766e;color:#fff;text-decoration:none;font-weight:700;padding:10px 14px;border-radius:9px;font-size:14px">Doe de keuzehulp →</a></td></tr></table>'; }
async function wrapMail(base, email, m, headline, intro, cards) {
  const t = await sig(email); const api = apiTo(base); const unsub = api + '/unsub?e=' + encodeURIComponent(email) + '&t=' + t; const px = api + '/o?m=' + encodeURIComponent(m) + '&e=' + encodeURIComponent(email);
  return '<div style="font:16px/1.5 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;color:#111;max-width:560px;margin:0 auto;padding:20px 16px"><div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#6b7280;margin-bottom:6px">' + esc(SITE.name) + ' · elke dag één nieuwe</div><h1 style="font-size:22px;line-height:1.2;margin:0 0 8px">' + esc(headline) + '</h1><p style="color:#374151;margin:0 0 18px">' + esc(intro) + '</p>' + cards + '<p style="color:#374151;font-size:14px;margin:18px 0 0;border-top:1px solid #e5e7eb;padding-top:12px"><b>Mis je een keuzehulp?</b> Antwoord gewoon op deze mail, of spreek hem in op <a href="' + esc(base) + '#vraag" style="color:#0f766e">' + esc(base.replace(/^https?:\/\//, '')) + '</a>. We maken hem.</p><p style="color:#6b7280;font-size:12px;margin:12px 0 0">Adviezen noemen producten met de prijs van die dag bij bol; links naar bol zijn partnerlinks (wij krijgen een kleine vergoeding, jij betaalt niets extra). ' + esc(SITE.owner) + '. <a href="' + esc(unsub) + '" style="color:#6b7280">Afmelden</a> kan altijd met één klik.</p><img src="' + esc(px) + '" width="1" height="1" alt="" style="display:block"></div>';
}
async function sendMail(key, to, subject, html, extra) {
  let from = await fromAddr();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ from, to: [to], subject, html, reply_to: SITE.email }, extra || {})) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { try { await kv.set('hjdk:kz:from', { from, at: Date.now() }); } catch (e) {} return { sent: true, id: j.id, from }; }
      if (attempt === 0 && from !== FALLBACK() && domainErr(r.status, j)) { from = FALLBACK(); continue; }
      return { sent: false, why: 'resend ' + r.status + ' ' + String(j.message || j.name || '').slice(0, 120) };
    } catch (e) { return { sent: false, why: String(e && e.message || e).slice(0, 120) }; }
  }
  return { sent: false, why: 'resend' };
}
async function kzWelcome(sub) {
  const key = await resendKey(); if (!key) return { sent: false, why: 'RESEND_API_KEY ontbreekt' };
  const items = await allItems(); const base = await mailBase(); const U = await usage(); const m = 'welkom';
  const nieuw = newest(items); const here = sub.slug ? items.find(i => i.slug === sub.slug) : null;
  const pop = items.filter(i => i.slug !== (nieuw && nieuw.slug) && i.slug !== (here && here.slug)).map(i => Object.assign({}, i, { _s: U[i.slug] ? U[i.slug].clk * 5 + U[i.slug].adv * 2 + U[i.slug].page : 0 })).sort((a, b) => b._s - a._s).slice(0, 3);
  let cards = '';
  if (nieuw) cards += mailCard(nieuw, linkTo(base, nieuw.slug, 'utm_source=mail&m=' + m), nieuw.publishAt === TODAY() ? 'Nieuw vandaag' : 'De nieuwste');
  if (here && here.slug !== (nieuw && nieuw.slug)) cards += mailCard(here, linkTo(base, here.slug, 'utm_source=mail&m=' + m), 'Waar je net was');
  if (pop.length) cards += '<div style="font-weight:700;margin:14px 0 8px">Meest gebruikt deze week:</div>' + pop.map(i => mailCard(i, linkTo(base, i.slug, 'utm_source=mail&m=' + m))).join('');
  const dm = dealsMail(await dealsCache(), 5); const voorDeals = /^(modal|onetap)/.test(String(sub.via || ''));
  const html = voorDeals ? await wrapMail(base, sub.email, m, 'Je zit erbij. Dit zijn de deals van vandaag.', 'Elke ochtend de grootste prijsdalingen bij bol en wat je gratis krijgt, plus één nieuwe keuzehulp om goed te kiezen.', dm + cards) : await wrapMail(base, sub.email, m, 'Je zit erbij. Dit is je eerste keuzehulp.', 'Elke ochtend krijg je één nieuwe keuzehulp: drie vragen, één eerlijk advies, de prijs van die dag bij bol. Vandaag alvast deze.', cards + dm);
  return sendMail(key, sub.email, voorDeals ? 'De deals van vandaag bij bol, en morgen de volgende' : 'Je eerste keuzehulp, en morgen de volgende', html);
}
// melding aan jou bij een verzoek (tekst of ingesproken; audio als bijlage)
async function notifyVraag(v, audioB64, mime) {
  const key = await resendKey(); if (!key) return { sent: false };
  const html = '<div style="font:15px system-ui"><p><b>Nieuw verzoek voor een keuzehulp</b></p><p>' + esc(v.q || '(ingesproken, zie bijlage)') + '</p><p style="color:#6b7280">van: ' + esc(v.email || 'anoniem') + ' · pagina: ' + esc(v.slug || 'start') + '</p></div>';
  const extra = audioB64 ? { attachments: [{ filename: 'verzoek.' + (/ogg/.test(mime || '') ? 'ogg' : /mp4|m4a/.test(mime || '') ? 'm4a' : 'webm'), content: audioB64 }] } : {};
  if (v.email) extra.reply_to = v.email;
  return sendMail(key, process.env.KZ_FORWARD_TO || SITE.forward || 'henkjandekrijger@gmail.com', 'Keuzehulp gevraagd: ' + String(v.q || 'ingesproken').slice(0, 60), html, extra);
}

/* Opruimen: verlopen caches (bol-zoekresultaten van >20 min, oude pick-versies) weggooien. De database liep vol (OOM) doordat die zonder vervaltijd bleven staan. */
const RUIM = ['hjdk:bolq:*', 'hjdk:pick:*', 'hjdk:pick2:*'];
async function opruimen(budgetMs) {
  const t0 = Date.now(); const out = { weg: 0, perGroep: {}, klaar: true };
  for (const match of RUIM) { let cu = '0'; let n = 0;
    do { if (Date.now() - t0 > budgetMs) { out.klaar = false; break; } const [c, keys] = await kv.scan(cu, { match, count: 5000 }); cu = String(c); if (keys.length) { await kv.del(keys); n += keys.length; } } while (cu !== '0');
    out.perGroep[match] = n; out.weg += n; if (!out.klaar) break; }
  out.seconden = Math.round((Date.now() - t0) / 100) / 10; return out;
}

const PIN_VERIFY = { v: '', at: 0 }; // Pinterest-websiteclaim (meta p:domain_verify), via env of /setup, 10 min in het geheugen
export default async function handler(req, res) {
  if (Date.now() - BOOST.at > 600000) { BOOST.at = Date.now(); try { BOOST.set = new Set((await kv.get('hjdk:gsc:kz:boost')) || []); } catch (e) {} }
  if (Date.now() - SPEER.at > 600000) { SPEER.at = Date.now(); try { const v = await kv.get('hjdk:kz:speerpunt'); if (v && Array.isArray(v.speer)) { SPEER.speer = v.speer.length ? v.speer : ['printer']; SPEER.hubs = v.hubs || []; } const g = await kv.get('hjdk:gsc:kz'); const focus = organicOpportunities(g).map(x => x.slug).slice(0, 3); if (focus.length) SPEER.speer = focus; } catch (e) {} try { const ix = await kv.get('hjdk:gsc:index:kz'); SPEER.vind = ((ix && ix.nietGeindexeerd) || []).filter(x => /onbekend|Gevonden/i.test(String(x.staat || ''))).map(x => { try { return new URL(x.url).pathname.slice(1); } catch (e) { return ''; } }).filter(x => x && !x.includes('/') && !isControle(x)); } catch (e) {} }
  try { COLTAG = await colourTag('keuzehulp', 'kz', 'a[data-kz],a[data-deal],a[href*="bol.com"]', false, 'kz'); } catch (e) { COLTAG = ''; }
  await siteKz();
  if (Date.now() - PIN_VERIFY.at > 600000) { PIN_VERIFY.at = Date.now(); try { PIN_VERIFY.v = String(process.env.PINTEREST_VERIFY || (await secrets()).PINTEREST_VERIFY || '4963a53ed69385410ca1c84a0d306499').replace(/[^a-zA-Z0-9]/g, '').slice(0, 64); } catch (e) {} }
  try { const host = String(req.headers.host || ''); if (host && !/vercel\.app$|^localhost/.test(host) && typeof res.send === 'function' && !res.__kzLinks) { const send0 = res.send.bind(res); res.__kzLinks = 1; res.send = b => send0(typeof b === 'string' && b.indexOf('<html') >= 0 ? b.replace(/href="\/keuzehulp(?=[\/"#?])\/?/g, 'href="/') : b); } } catch (e) {} /* interne links op keuzehulp.best wijzen direct naar de canonieke URL */
  const url = new URL(req.url, 'http://x');
  NIEUW3 = url.searchParams.get('ontwerp') !== '2'; // nieuwe voorpagina is standaard sinds 18 nov (Henkjan: "ALLE bestaande keuzehulpen ALLEMAAL echt consistent"); ?ontwerp=2 toont de vorige
  ONTWERP2 = url.searchParams.get('ontwerp') !== '1'; // nieuwe huisstijl is standaard (Henkjan 20 okt), ?ontwerp=1 toont de oude
  const op = url.searchParams.get('op') || '';
  if (req.method === 'GET' && !op) { const B = await import('../lib/myway-balk.js'); if (await B.mwAan(kv, url.searchParams)) B.haakBalk(res, { host: String(req.headers.host || 'keuzehulp.best').split(':')[0], taal: 'nl', pad: url.searchParams.get('slug') || url.pathname }); } // MyWay-balk bovenaan elke keuzehulp met eigen opzet (5 dec 2026)
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (/^erv/.test(op)) { try { if (await ervRoute(op, req, res, url)) return; } catch (e) { return res.status(500).json({ ok: false, error: String(e && e.message || e).slice(0, 200) }); } } // ervaringen op het eigen domein (vervangt sharedby.ai, 3 dec 2026)
  { const bd = botDag(req); if (bd.length) { try { await kv.incrMany(bd); } catch (e) {} } }
  try { const host = String(req.headers.host || ''); if (SITE.domain && host === SITE.domain && !domainSeen) { domainSeen = true; await kv.set('hjdk:kz:domainok', { at: Date.now() }); } } catch (e) {} /* eigen domein gezien -> mails linken ernaar */
  const slug = (url.searchParams.get('slug') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60);
  // Opschoonlijst uitgevoerd (taak piyogr 3 dec 2026): ook pagina's met een eigen handler (dienstgidsen, verzekeringen, energie) krijgen op hun gap-URL
  // de MyWay-keuze en "Wat de AI's nu zeggen", en op een noindex-besluit noindex. Eén omhulsel rond res.send; nooit dubbel (gapInMet controleert).
  if (slug && !op) await import('../lib/gappagina.js').then(G => G.gapOmhulsel(req, res, 'kz', slug, 'nl', url.searchParams)).catch(() => {});
  try {
    if (op === 'koopgezien') {
      res.setHeader('cache-control','no-store');
      if(req.method!=='POST')return res.status(405).end();
      const {koopZichtbaar}=await import('../lib/wam-koopvraag.js');
      await koopZichtbaar(kv,url.searchParams.get('v')||'',req,url.searchParams.get('keuze'));
      return res.status(204).end();
    }
    if (op === 'advies') {
      res.setHeader('cache-control', 'no-store'); res.setHeader('access-control-allow-origin', '*');
      const item = await getItem(slug); if (!item) return res.status(404).json({ ok: false, error: 'onbekend' });
      const route = String(url.searchParams.get('a') || '').split('-').map(x => Math.max(0, Math.min(9, parseInt(x, 10) || 0))).slice(0, item.questions.length); while (route.length < item.questions.length) route.push(0);
      const z = String(url.searchParams.get('z') || '').replace(/\D/g, '').slice(0, 12), c = String(url.searchParams.get('c') || '').replace(/[^a-z0-9]/g, '').slice(0, 10);
      const adv = await advise(item, route, (z ? '-Z' + z : '') + (c ? '-' + c : '')); return res.status(200).json({ ok: true, slug: item.slug, route: route.join('-'), term: adv.term, products: adv.products, buyHtml: koopAdvies(item, adv) });
    }
    if (op === 'conv') { // conversie server-side doorgeven aan het advertentienetwerk (betrouwbaarder dan vanuit de browser); één per klik
      res.setHeader('cache-control', 'no-store'); let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      const code = String(b.c || url.searchParams.get('c') || '').replace(/[^a-z0-9]/gi, '').slice(0, 12); const w = String(b.w || '').replace(/[^a-z]/g, '').slice(0, 10) || 'x';
      if (!code) return res.status(204).end(); const rec = await kv.get('hjdk:cid:' + code); if (!rec || !rec.c) return res.status(204).end();
      if (await kv.get('hjdk:conv:' + code)) return res.status(204).end(); await kv.set('hjdk:conv:' + code, { at: Date.now(), w }, { ex: 10 * 86400 });
      let st = 0; try { const r = await fetch(pbFor(rec.s || 'propellerads').replace('{clickid}', encodeURIComponent(rec.c))); st = r.status; } catch (e) {}
      try { await kv.incrMany([['c:hjdk6-kz-paid-conv', 1], ['c:hjdk6-kz-paid-conv-' + w, 1], ['c:hjdk6-kz-paid-conv-http' + (st || 0), 1]].concat(rec.z ? [['c:hjdk6-kz-paid-' + rec.z + '-conv', 1]] : [])); } catch (e) {}
      return res.status(204).end();
    }
    if (op === 'opruimen') { res.setHeader('cache-control', 'no-store'); return res.status(200).json(Object.assign({ ok: true }, await opruimen(25000))); }
    if (op === 'kern') { // kern van keuzehulpen die open blijven voor Google (kernBereken); ?ververs=1 rekent opnieuw (eens per 10 minuten)
      res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex'); const k0 = await kv.get('kz:kern').catch(() => null);
      if (url.searchParams.get('ververs') === '1' && !(k0 && Date.now() - Date.parse(k0.at) < 600000)) return res.status(200).json(await kernBereken());
      return res.status(200).json(k0 || { actief: false });
    }
    if (op === 'keuring') { // huisstijl van alle keuzehulpen nakijken (lib/keuring.js); cron elke ochtend, ?lees=1 toont de laatste zonder nieuwe ronde
      res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex'); const KR = await import('../lib/keuring.js');
      if (url.searchParams.get('lees') !== '1') { try { await kernBereken(); } catch (e) {} } // de kern elke ochtend bijwerken (groeit bij 80% in Google)
      const oud = await KR.laatsteKeuring(); if (url.searchParams.get('lees') === '1' || (oud && Date.now() - Date.parse(oud.at) < 600000)) return res.status(200).json(oud || { leeg: true });
      return res.status(200).json(await KR.keuring());
    }
    /* ---------- meldingen (web push) ---------- */
    if (op === 'sw') { // service worker op /sw.js: haalt bij elke push zelf de tekst op en opent bij een klik de juiste keuzehulp
      res.setHeader('content-type', 'application/javascript; charset=utf-8'); res.setHeader('service-worker-allowed', '/'); res.setHeader('cache-control', 'no-cache');
      return res.status(200).send(`self.addEventListener('install',function(e){self.skipWaiting()});self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){e.waitUntil(self.registration.pushManager.getSubscription().then(function(s){return fetch('/api/kz/pushmsg',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({e:s&&s.endpoint})})}).then(function(r){return r.json()}).catch(function(){return null}).then(function(m){if(!m||!m.title)m={title:'Keuzehulp',body:'Er is nieuws over een keuzehulp die je volgt.',url:'/keuzehulp?utm_source=push'};return self.registration.showNotification(m.title,{body:m.body,icon:'/img/kz-teal.png',badge:'/img/kz-teal.png',tag:m.tag||'kz',data:{url:m.url}})}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=(e.notification.data&&e.notification.data.url)||'/keuzehulp';e.waitUntil(self.clients.openWindow(u))});`);
    }
    if (op === 'vapid') { res.setHeader('cache-control', 'public, max-age=3600'); const v = await vapid(); return res.status(200).json({ key: v.pub }); }
    if (op === 'pushsub') { // aanmelden voor meldingen bij één keuzehulp (met de antwoordroute, zodat het prijsalarm over jouw advies gaat)
      if (req.method !== 'POST') return res.status(405).end(); res.setHeader('cache-control', 'no-store'); let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      const ep = String(b.sub && b.sub.endpoint || ''); if (!/^https:\/\//.test(ep) || ep.length > 800) return res.status(400).json({ ok: false, error: 'ongeldig' });
      const sl = String(b.slug || '').replace(/[^a-z0-9-]/g, '').slice(0, 60); const item = sl ? await getItem(sl) : null; if (!item) return res.status(400).json({ ok: false, error: 'onbekende keuzehulp' });
      const r = String(b.r || '').replace(/[^0-9-]/g, '').slice(0, 20); const h = subHash(ep);
      const cur = (await kv.get('hjdk:kz:ps:' + h)) || { e: ep, at: Date.now(), slugs: {}, last: 0, zone: String(b.zone || '').replace(/\D/g, '').slice(0, 12), v: parseInt(b.v, 10) || 0 };
      const nieuwSlug = !cur.slugs[sl]; cur.slugs[sl] = r || cur.slugs[sl] || ''; cur.e = ep; await kv.set('hjdk:kz:ps:' + h, cur);
      if (nieuwSlug) { const lk = 'hjdk:kz:pslug:' + sl; const l = (await kv.get(lk)) || []; if (l.indexOf(h) < 0) { l.push(h); await kv.set(lk, l.slice(-20000)); } const all = (await kv.get('hjdk:kz:pall')) || []; if (all.indexOf(h) < 0) { all.push(h); await kv.set('hjdk:kz:pall', all.slice(-50000)); } }
      try { await kv.incrMany([['c:hjdk6-kz-push-subs', nieuwSlug ? 1 : 0]].filter(x => x[1])); } catch (e) {}
      return res.status(200).json({ ok: true, nieuw: nieuwSlug });
    }
    if (op === 'pushmsg') { // de service worker vraagt de tekst van de melding op
      res.setHeader('cache-control', 'no-store'); let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      const ep = String(b.e || ''); const h = ep ? subHash(ep) : ''; let m = null;
      if (h) { const q = (await kv.get('hjdk:kz:pq:' + h)) || []; m = q.shift() || null; await kv.set('hjdk:kz:pq:' + h, q, { ex: 14 * 86400 }); }
      if (m) { try { await kv.incrMany([['c:hjdk6-kz-push-shown', 1], ['c:hjdk6-kz-pm-' + m.id + '-shown', 1]]); } catch (e) {} }
      return res.status(200).json(m || {});
    }
    if (op === 'pushdag') { // cron elke dag 17:30 NL: iedere volger één melding met de beste deal bij zijn keuzehulp; de kop (hook) leert op kliks
      res.setHeader('cache-control', 'no-store'); const now = Date.now(); const base = await mailBase(); const dc = await dealsCache(); const deals = (dc && dc.deals) || [];
      if (!deals.length) return res.status(200).json({ ok: false, error: 'geen deals in cache' });
      const kort = t => String(t || '').split(/[,(|]/)[0].replace(/\s+/g, ' ').trim().slice(0, 60);
      const PH = [d => ({ t: '-' + Math.round(d.disc * 100) + '%: ' + kort(d.title), b: 'Nu ' + eur(d.price) + ' (was ' + eur(d.strike) + ') bij bol.' }), (d, it) => ({ t: 'Prijsalarm ' + (it ? (it.term || it.title) : 'deal').slice(0, 30), b: kort(d.title) + ' zakte naar ' + eur(d.price) + '.' }), d => ({ t: 'Vandaag flink lager geprijsd', b: kort(d.title) + ' voor ' + eur(d.price) + ' in plaats van ' + eur(d.strike) + '.' }), d => ({ t: 'Black Friday komt eraan', b: 'Deze is nu al ' + Math.round(d.disc * 100) + '% goedkoper: ' + kort(d.title) + '.' })];
      const items = await allItems(); const seen = new Set(); const out = { ok: true, verstuurd: 0, al: 0, weg: 0, fout: 0, perHook: {} };
      for (const it of items) { const l = (await kv.get('hjdk:kz:pslug:' + it.slug)) || []; const words = String(it.term || it.slug).toLowerCase().split(/[\s-]+/).filter(w => w.length > 3);
        const match = deals.find(d => words.some(w => String(d.title).toLowerCase().includes(w)));
        for (let i = 0; i < l.length && out.verstuurd < 800; i += 25) { const chunk = l.slice(i, i + 25).filter(h => !seen.has(h)); chunk.forEach(h => seen.add(h)); if (!chunk.length) continue; const subs = await kv.mget(...chunk.map(h => 'hjdk:kz:ps:' + h));
          await Promise.all(chunk.map(async (h, j) => { const sb = subs[j]; if (!sb || !sb.e) return; if (sb.dag && now - sb.dag < 20 * 3600e3) { out.al++; return; }
            const d = match || deals[(seen.size + j) % Math.min(10, deals.length)]; const v = await pickVariant('hjdk6-kz-ph', PH.length, 'clk', 'sent'); const msg = PH[v](d, match ? it : null); const id = now.toString(36) + h.slice(0, 4);
            const murl = base + (match ? '/keuzehulp/' + it.slug : '/deals') + '?utm_source=push&m=' + id + '&h=v' + v;
            const q = (await kv.get('hjdk:kz:pq:' + h)) || []; q.push({ id, title: msg.t.slice(0, 60), body: msg.b.slice(0, 140), url: murl, tag: 'kz-dag' }); await kv.set('hjdk:kz:pq:' + h, q.slice(-3), { ex: 3 * 86400 });
            const r = await sendPush(sb.e); if (r.ok) { out.verstuurd++; sb.dag = now; await kv.set('hjdk:kz:ps:' + h, sb); out.perHook['v' + v] = (out.perHook['v' + v] || 0) + 1; try { await kv.incrMany([['c:hjdk6-kz-ph-v' + v + '-sent', 1], ['c:hjdk6-kz-push-sent', 1]]); } catch (e) {} }
            else if (r.gone) { out.weg++; await kv.set('hjdk:kz:ps:' + h, { dood: now }, { ex: 60 }); } else out.fout++; })); } }
      return res.status(200).json(out);
    }
    if (op === 'notify' || op === 'pushwatch') { // notify (sleutel): eigen bericht naar volgers van een keuzehulp; pushwatch (cron): prijsalarm en beter model per gevolgde antwoordroute
      res.setHeader('cache-control', 'no-store');
      const wk = process.env.KZ_WRITE_KEY || (await secrets()).KZ_WRITE_KEY || ''; const tok = url.searchParams.get('token') || req.headers['x-hjdk-token'] || '';
      if (op === 'notify' && !((process.env.HJDK_TOKEN && tok === process.env.HJDK_TOKEN) || (wk && tok === wk))) return res.status(401).json({ error: 'token' });
      let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      const P = k => String(b[k] != null ? b[k] : (url.searchParams.get(k) || ''));
      const base = await mailBase(); const now = Date.now(); const out = { ok: true, verstuurd: 0, overgeslagen_week: 0, weg: 0, fout: 0, berichten: [] };
      // berichten bepalen: [{slug, route|null, title, body}]
      const msgs = [];
      if (op === 'notify') { const sl = P('slug').replace(/[^a-z0-9-]/g, ''); const t = P('title').slice(0, 60), bd = P('body').slice(0, 160); if (!sl || !t || !bd) return res.status(400).json({ ok: false, error: 'slug, title en body nodig' }); if (!(await getItem(sl))) return res.status(400).json({ ok: false, error: 'onbekende keuzehulp' }); msgs.push({ slug: sl, route: null, title: t, body: bd }); }
      else { // per keuzehulp met volgers: per gevolgde route het beste advies vergelijken met vorige keer
        const items = await allItems(); for (const it of items) { const l = (await kv.get('hjdk:kz:pslug:' + it.slug)) || []; if (!l.length) continue;
          const subs = (await kv.mget(...l.slice(0, 500).map(h => 'hjdk:kz:ps:' + h))).filter(Boolean); const routes = new Set(subs.map(x => (x.slugs && x.slugs[it.slug]) || '').map(r => r || it.questions.map(() => 0).join('-')));
          for (const r of routes) { const route = r.split('-').map(x => parseInt(x, 10) || 0); const adv = await advise(it, route, '-push'); const best = (adv.products || []).find(p => p.price != null); if (!best) continue;
            const wkey = 'hjdk:kz:pw:' + it.slug + ':' + r; const prev = await kv.get(wkey); await kv.set(wkey, { id: best.id, price: best.price, title: best.title, at: now });
            if (!prev) continue; const kort = String(best.title).split(/[,(|]/)[0].slice(0, 70);
            if (prev.id === best.id && best.price <= prev.price * 0.92) msgs.push({ slug: it.slug, route: r, def: it.questions.map(() => 0).join('-'), title: 'Prijsdaling: ' + (it.term || it.title).slice(0, 40), body: kort + ' nu ' + eur(best.price) + ' (was ' + eur(prev.price) + ').' });
            else if (prev.id !== best.id && prev.at < now - 2 * 86400 * 1000) msgs.push({ slug: it.slug, route: r, def: it.questions.map(() => 0).join('-'), title: 'Nieuw advies: ' + (it.term || it.title).slice(0, 40), body: 'Voor jouw antwoorden is nu dit de beste keus: ' + kort + ' (' + eur(best.price) + ').' }); } } }
      for (const m of msgs) { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); const l = (await kv.get('hjdk:kz:pslug:' + m.slug)) || []; let sent = 0;
        const murl = base + '/keuzehulp/' + m.slug + '?utm_source=push&m=' + id + (m.route ? '#a=' + m.route : '');
        for (let i = 0; i < l.length; i += 25) { const chunk = l.slice(i, i + 25); const subs = await kv.mget(...chunk.map(h => 'hjdk:kz:ps:' + h));
          await Promise.all(chunk.map(async (h, j) => { const sb = subs[j]; if (!sb || !sb.e) return; if (m.route && ((sb.slugs && sb.slugs[m.slug]) || m.def) !== m.route) return; if (!sb.slugs || !(m.slug in sb.slugs)) return; if (sb.last && now - sb.last < PUSH_GAP) { out.overgeslagen_week++; return; }
            const q = (await kv.get('hjdk:kz:pq:' + h)) || []; q.push({ id, title: m.title, body: m.body, url: murl, tag: 'kz-' + m.slug }); await kv.set('hjdk:kz:pq:' + h, q.slice(-3), { ex: 14 * 86400 });
            const r = await sendPush(sb.e); if (r.ok) { sent++; sb.last = now; await kv.set('hjdk:kz:ps:' + h, sb); } else if (r.gone) { out.weg++; await kv.set('hjdk:kz:ps:' + h, { dood: now }, { ex: 60 }); } else out.fout++; })); }
        out.verstuurd += sent; const log = (await kv.get('hjdk:kz:pmsgs')) || []; log.unshift({ id, slug: m.slug, route: m.route, title: m.title, body: m.body, at: now, verstuurd: sent }); await kv.set('hjdk:kz:pmsgs', log.slice(0, 100)); out.berichten.push({ id, slug: m.slug, title: m.title, verstuurd: sent });
        try { await kv.incrMany([['c:hjdk6-kz-push-sent', sent || 0], ['c:hjdk6-kz-pm-' + id + '-sent', sent || 0]].filter(x => x[1])); } catch (e) {} }
      return res.status(200).json(out);
    }
    if (op === 'trends') { // cron (dagelijks): Google Trends NL ophalen en bewaren; koppelen aan keuzehulpen
      res.setHeader('cache-control', 'no-store'); let terms = [];
      try { const r = await fetch('https://trends.google.com/trending/rss?geo=NL', { headers: { 'user-agent': 'Mozilla/5.0 (keuzehulp.best trendcheck)' } }); const xml = await r.text();
        const re = /<item>([\s\S]*?)<\/item>/g; let m; while ((m = re.exec(xml)) && terms.length < 40) { const it = m[1]; const t = (it.match(/<title>(?:<!\[CDATA\[)?([^<\]]+)/) || [])[1]; const tr = (it.match(/<ht:approx_traffic>([^<]+)/) || [])[1]; const news = (it.match(/<ht:news_item_title>(?:<!\[CDATA\[)?([^<\]]+)/) || [])[1]; if (t) terms.push({ t: t.trim(), traffic: String(tr || '').trim(), nieuws: String(news || '').trim().slice(0, 120) }); } } catch (e) { return res.status(200).json({ ok: false, why: String(e && e.message || e).slice(0, 120) }); }
      const items = await allItems(); terms.forEach(x => { x.keuzehulpen = matchTrend(x.t, items).slice(0, 5); });
      try { await kv.set('hjdk:kz:trends', { at: Date.now(), dag: TODAY(), terms }); const hist = (await kv.get('hjdk:kz:trends:log')) || []; hist.unshift({ dag: TODAY(), terms: terms.slice(0, 20).map(x => x.t) }); await kv.set('hjdk:kz:trends:log', hist.slice(0, 60)); } catch (e) {}
      return res.status(200).json({ ok: true, n: terms.length, metKeuzehulp: terms.filter(x => x.keuzehulpen.length).length, terms });
    }
    if (op === 'put') { // cloudtaak voegt nieuwe keuzehulpen toe (HJDK_TOKEN of KZ_WRITE_KEY van /setup)
      const wk = process.env.KZ_WRITE_KEY || (await secrets()).KZ_WRITE_KEY || ''; const tok = url.searchParams.get('token') || '';
      if (req.method !== 'POST' || !tok || !((process.env.HJDK_TOKEN && tok === process.env.HJDK_TOKEN) || (wk && tok === wk))) return res.status(401).json({ error: 'token' });
      let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      if (!b.slug || !b.title || !Array.isArray(b.questions) || b.questions.length < 2) return res.status(400).json({ error: 'slug, title, questions[] verplicht' });
      const s = String(b.slug).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60); b.slug = s;
      await kv.set('hjdk:kz:' + s, b); const idx = (await kv.get('hjdk:kz:index')) || []; if (idx.indexOf(s) < 0) { idx.push(s); await kv.set('hjdk:kz:index', idx); }
      return res.status(200).json({ ok: true, url: '/keuzehulp/' + s, total: seed.items.length + idx.length });
    }
    if (op === 'zoek') { // zoekopdrachten op de startpagina bewaren: welke onderwerpen missen we?
      if (req.method !== 'POST') return res.status(405).end(); let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      const q = String(b.q || '').toLowerCase().replace(/[^a-z0-9 \-]/g, '').trim().slice(0, 60); const n = Number(b.n) || 0; if (q.length < 3) return res.status(200).json({ ok: false });
      try { await kv.incrMany([['c:hjdk6-kzq-' + q.replace(/\s+/g, '_'), 1], [n === 0 ? 'c:hjdk6-kzq0-' + q.replace(/\s+/g, '_') : 'c:hjdk6-kzq-hits', 1]]); } catch (e) {}
      return res.status(200).json({ ok: true });
    }
    if (op === 'vraag') { // verzoek: "maak een keuzehulp voor ..." — getypt of ingesproken (audio base64, max ~700 KB, 60 dagen bewaard, ook als bijlage naar jou gemaild)
      if (req.method !== 'POST') return res.status(405).end(); let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      const q = String(b.q || '').trim().slice(0, 120); const email = String(b.email || '').trim().toLowerCase().slice(0, 120); const audio = typeof b.audio === 'string' && b.audio.length > 100 && b.audio.length < 1000000 ? b.audio : '';
      if (q.length < 3 && !audio) return res.status(400).json({ ok: false });
      const v = { q, email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : '', slug: String(b.slug || '').replace(/[^a-z0-9-]/g, '').slice(0, 60), at: Date.now(), audio: audio ? 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) : '' };
      try { if (audio) await kv.set('hjdk:kz:audio:' + v.audio, { mime: String(b.mime || 'audio/webm').slice(0, 40), b64: audio }, { ex: 60 * 86400 }); const list = (await kv.get('hjdk:kz:vragen')) || []; list.unshift(v); await kv.set('hjdk:kz:vragen', list.slice(0, 2000)); await kv.incr('c:hjdk6-kz-vraag'); } catch (e) {}
      let mail = null; try { mail = await notifyVraag(v, audio, b.mime); } catch (e) {}
      return res.status(200).json({ ok: true, mail: mail && mail.sent });
    }
    if (op === 'audio') { // ingesproken verzoek terugluisteren (token)
      if (!process.env.HJDK_TOKEN || url.searchParams.get('token') !== process.env.HJDK_TOKEN) return res.status(401).json({ error: 'token' });
      const a = await kv.get('hjdk:kz:audio:' + String(url.searchParams.get('id') || '').replace(/[^a-z0-9]/g, '')); if (!a) return res.status(404).end();
      res.setHeader('content-type', a.mime || 'audio/webm'); return res.status(200).send(Buffer.from(a.b64, 'base64'));
    }
    if (op === 'dealsrefresh') { // cron elke 3 uur: deals van vandaag verversen (lerend op kliks)
      res.setHeader('cache-control', 'no-store'); const dc = await dealsCache(); const isCron = /vercel-cron/i.test(String(req.headers['user-agent'] || ''));
      if (!isCron && dc && Date.now() - dc.at < 3600e3) return res.status(200).json({ ok: true, overgeslagen: 'net ververst', deals: dc.deals.length });
      const r = await dealsRefresh(); return res.status(200).json({ ok: true, deals: r.deals.length, gratis: r.gratis.length, onderwerpen: r.onderwerpen, fouten: r.fouten });
    }
    if (op === 'aanmelden') { res.setHeader('cache-control', 'no-store'); return res.status(200).json(Object.assign({ ok: true }, await gateStand())); }
    if (op === 'abo') { // inschrijven: e-mail of Google One Tap; ontdubbeld; direct welkomstmail; inschrijving telt als conversie voor betaald verkeer
      if (req.method !== 'POST') return res.status(405).end(); res.setHeader('cache-control', 'no-store'); let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      let email = '', src = 'email'; if (b.credential) { email = await emailFromCredential(String(b.credential)) || ''; src = 'google'; if (!email) return res.status(400).json({ ok: false, error: 'Google-aanmelding niet geldig' }); }
      else email = String(b.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 120) return res.status(400).json({ ok: false, error: 'Dat lijkt geen e-mailadres' });
      const slug = String(b.slug || '').replace(/[^a-z0-9-]/g, '').slice(0, 60), v = Math.max(0, Math.min(ABO.length - 1, parseInt(b.v, 10) || 0)), zone = String(b.zone || '').replace(/\D/g, '').slice(0, 12), cid = String(b.cid || '').replace(/[^a-z0-9]/g, '').slice(0, 10);
      const via = String(b.via || (src === 'google' ? 'abo-google' : 'abo-email')).replace(/[^a-z-]/g, '').slice(0, 20); const sub = { email, at: Date.now(), slug, src, v, zone, cid, via };
      const existed = await kv.get('hjdk:kz:sub:' + email);
      if (!existed) { await kv.set('hjdk:kz:sub:' + email, sub); const list = (await kv.get(LIST)) || []; list.push(sub); await kv.set(LIST, list.slice(-20000)); try { await kv.incrMany([['c:hjdk6-kz-subs', 1], ['c:hjdk6-kz-abo-src-' + src, 1], ['c:hjdk6-kz-abo-via-' + via + '-nieuw', 1]].concat(/^abo/.test(via) ? [['c:hjdk6-kz-abo-v' + v + '-ok', 1]] : []).concat(zone ? [['c:hjdk6-kz-paid-' + zone + '-sub', 1], ['c:hjdk6-kz-paid-sub', 1]] : [])); } catch (e) {} }
      let mail = { sent: false, why: 'bestond al' };
      if (!existed) { try { mail = await kzWelcome(sub); } catch (e) { mail = { sent: false, why: String(e && e.message || e).slice(0, 100) }; } if (!mail.sent) { try { const pend = (await kv.get('hjdk:kz:pending')) || []; pend.push(sub); await kv.set('hjdk:kz:pending', pend.slice(-5000)); } catch (e) {} } try { await kv.incr('c:hjdk6-kz-welkom-' + (mail.sent ? 'ok' : 'fail')); } catch (e) {} }
      return res.status(200).json({ ok: true, nieuw: !existed, mail: mail.sent });
    }
    if (op === 'dag') { // cron (elke 15 min, 06:00–08:45 UTC): de keuzehulp van vandaag naar alle abonnees, per ronde 100 (Resend batch); eerst wachtende welkomstmails
      res.setHeader('cache-control', 'no-store'); const key = await resendKey(); if (!key) return res.status(200).json({ ok: false, why: 'RESEND_API_KEY ontbreekt' });
      const out = { ok: true, welkomAlsnog: 0 };
      try { const pend = (await kv.get('hjdk:kz:pending')) || []; const rest = []; for (const sub of pend.slice(0, 50)) { const r = await kzWelcome(sub); if (r.sent) out.welkomAlsnog++; else rest.push(sub); } await kv.set('hjdk:kz:pending', rest.concat(pend.slice(50))); } catch (e) {}
      const items = await allItems(); const d = TODAY(); const today = items.find(i => i.publishAt === d);
      if (!today) return res.status(200).json(Object.assign(out, { vandaag: null, why: 'geen keuzehulp met publishAt ' + d }));
      const ck = 'hjdk:kz:camp:' + d; let camp = await kv.get(ck);
      if (!camp) { camp = { slug: today.slug, cursor: 0, sent: 0, fail: 0, s: await pickVariant('hjdk6-kz-ms', MS.length, 'clk', 'sent') }; await kv.set(ck, camp, { ex: 3 * 86400 }); }
      const list = (await kv.get(LIST)) || []; const unsubs = new Set(((await kv.get('hjdk:kz:unsubs')) || []));
      const windowSubs = list.slice(camp.cursor, camp.cursor + 100); const muted = await kv.mget(...windowSubs.map(s => 'updates:legacy:' + s.email)); const batch = windowSubs.filter((s, i) => !unsubs.has(s.email) && !muted[i]); const m = 'd' + d.replace(/-/g, '').slice(2); const base = await mailBase(); const subject = MS[camp.s](today.title);
      if (!list.slice(camp.cursor, camp.cursor + 100).length) return res.status(200).json(Object.assign(out, { vandaag: today.slug, klaar: true, verstuurd: camp.sent, abonnees: list.length }));
      const U = await usage(); const szNow = (await uitgelichtNu()).concat(seasonsNow()); const szItem = szNow.length ? szNow[0].slugs.map(sl => items.find(i => i.slug === sl && i.slug !== today.slug)).filter(Boolean)[Math.floor(Math.random() * 3)] : null;
      const pop = items.filter(i => i.slug !== today.slug && (!szItem || i.slug !== szItem.slug)).map(i => Object.assign({}, i, { _s: U[i.slug] ? U[i.slug].clk * 5 + U[i.slug].adv * 2 + U[i.slug].page : 0 })).sort((a, b) => b._s - a._s).slice(0, szItem ? 1 : 2); if (szItem) pop.unshift(Object.assign({}, szItem, { _sz: szNow[0].naam }));
      const emails = []; let from = await fromAddr(); const dm = dealsMail(await dealsCache(), 4);
      for (const sub of batch) { const cards = mailCard(today, linkTo(base, today.slug, 'utm_source=mail&m=' + m + '&s=' + camp.s), 'Nieuw vandaag') + dm + (pop.length ? '<div style="font-weight:700;margin:14px 0 8px">Ook nu:</div>' + pop.map(i => mailCard(i, linkTo(base, i.slug, 'utm_source=mail&m=' + m + '&s=' + camp.s), i._sz ? 'Nu actueel: ' + i._sz : '')).join('') : '');
        emails.push({ from, to: [sub.email], subject, reply_to: SITE.email, html: await wrapMail(base, sub.email, m, today.h1 || today.title, today.kort || today.intro, cards) }); }
      let r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify(emails) }); let j = await r.json().catch(() => ({}));
      if (!r.ok && from !== FALLBACK() && domainErr(r.status, j)) { from = FALLBACK(); emails.forEach(e => { e.from = from; }); r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify(emails) }); j = await r.json().catch(() => ({})); }
      if (r.ok) { camp.sent += emails.length; try { await kv.set('hjdk:kz:from', { from, at: Date.now() }); await kv.incrMany([['c:hjdk6-kz-ms-v' + camp.s + '-sent', emails.length], ['c:hjdk6-kz-mail-' + m + '-sent', emails.length]]); } catch (e) {} } else camp.fail += emails.length;
      camp.cursor += 100; await kv.set(ck, camp, { ex: 3 * 86400 });
      return res.status(200).json(Object.assign(out, { vandaag: today.slug, onderwerp: subject, ronde: emails.length, verstuurd: camp.sent, mislukt: camp.fail, abonnees: list.length, resend: r.ok ? 'ok' : String(j.message || r.status).slice(0, 100) }));
    }
    if (op === 'inbound') { // Resend-webhook (email.received): mail aan @keuzehulp.best ophalen en doorsturen naar jouw Gmail, met reply-to = afzender
      if (req.method !== 'POST') return res.status(405).end(); res.setHeader('cache-control', 'no-store'); let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) {}
      const d = b.data || {}; const id = String(d.email_id || d.id || '').replace(/[^a-z0-9-]/gi, '').slice(0, 60);
      if (b.type && b.type !== 'email.received') return res.status(200).json({ ok: true, skipped: b.type });
      if (!id) return res.status(400).json({ ok: false, error: 'email_id ontbreekt' });
      const key = await resendKey(); if (!key) return res.status(200).json({ ok: false, why: 'RESEND_API_KEY ontbreekt' });
      try { if (await kv.get('hjdk:kz:in:' + id)) return res.status(200).json({ ok: true, dup: true }); } catch (e) {}
      const H = { authorization: 'Bearer ' + key };
      const r = await fetch('https://api.resend.com/emails/receiving/' + id, { headers: H }); const m = await r.json().catch(() => ({}));
      if (!r.ok) return res.status(200).json({ ok: false, why: 'ophalen ' + r.status + ' ' + String(m.message || '').slice(0, 100) });
      const from = String(m.from || d.from || ''); const to = [].concat(m.to || d.to || []).join(', '); const subject = String(m.subject || d.subject || '(geen onderwerp)');
      if (/wearemany\.now/i.test(to)) { const W = await import('../lib/wam.js'); return res.status(200).json(Object.assign({ wam: true }, await W.mailIn(m, id))); } // WAM vangt zijn eigen antwoorden op
      const attachments = []; try { const ar = await fetch('https://api.resend.com/emails/receiving/' + id + '/attachments', { headers: H }); const aj = await ar.json().catch(() => ({})); let total = 0;
        for (const a of (aj.data || aj.attachments || [])) { const u = a.download_url || a.url; if (!u || total > 8e6) continue; const f = await fetch(u); if (!f.ok) continue; const buf = Buffer.from(await f.arrayBuffer()); total += buf.length; attachments.push({ filename: a.filename || a.name || 'bijlage', content: buf.toString('base64') }); } } catch (e) {}
      const fwd = process.env.KZ_FORWARD_TO || SITE.forward || 'henkjandekrijger@gmail.com';
      const head = '<div style="font:13px system-ui;color:#6b7280;border-bottom:1px solid #e5e7eb;padding:0 0 8px;margin:0 0 12px">Doorgestuurd van ' + esc(SITE.name) + ' · van: <b>' + esc(from) + '</b> · aan: ' + esc(to) + ' · beantwoorden gaat rechtstreeks naar de afzender</div>';
      const html = head + (m.html || ('<pre style="font:15px system-ui;white-space:pre-wrap">' + esc(m.text || '') + '</pre>'));
      const fm = from.match(/<([^>]+)>/); const replyTo = (fm ? fm[1] : from).trim();
      let sent = { sent: false }; try { sent = await sendMail(key, fwd, 'Fwd: ' + subject, html, Object.assign({ reply_to: /^[^@\s]+@[^@\s]+$/.test(replyTo) ? replyTo : SITE.email }, attachments.length ? { attachments } : {})); } catch (e) { sent = { sent: false, why: String(e && e.message || e).slice(0, 100) }; }
      try { await kv.set('hjdk:kz:in:' + id, { at: Date.now(), from, subject, ok: sent.sent }, { ex: 14 * 86400 }); await kv.incr('c:hjdk6-kz-inbound-' + (sent.sent ? 'ok' : 'fail')); const log = (await kv.get('hjdk:kz:inbox')) || []; log.unshift({ id, at: Date.now(), from, subject, ok: sent.sent }); await kv.set('hjdk:kz:inbox', log.slice(0, 300)); } catch (e) {}
      return res.status(200).json({ ok: true, forwarded: sent.sent, to: fwd, why: sent.why });
    }
    if (op === 'o') { res.setHeader('cache-control', 'no-store'); const m = String(url.searchParams.get('m') || '').replace(/[^a-z0-9]/gi, '').slice(0, 12); try { await kv.incrMany([['c:hjdk6-kz-mail-open', 1]].concat(m ? [['c:hjdk6-kz-mail-' + m + '-open', 1]] : [])); } catch (e) {} res.setHeader('content-type', 'image/gif'); return res.status(200).send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')); }
    if (op === 'unsub') { const e = String(url.searchParams.get('e') || '').toLowerCase(), t = String(url.searchParams.get('t') || ''); res.setHeader('content-type', 'text/html; charset=utf-8');
      if (!e || t !== await sig(e)) return res.status(400).send(shell('Afmelden', '', '<div class="hero"><h1>Deze afmeldlink klopt niet</h1><p>Mail ' + esc(SITE.email) + ' en we halen je er direct af.</p></div>'));
      try { const u = (await kv.get('hjdk:kz:unsubs')) || []; if (u.indexOf(e) < 0) { u.push(e); await kv.set('hjdk:kz:unsubs', u); } const list = (await kv.get(LIST)) || []; await kv.set(LIST, list.filter(s => s.email !== e)); await kv.incr('c:hjdk6-kz-unsub'); } catch (x) {}
      return res.status(200).send(shell('Afgemeld', '', '<div class="hero"><h1>Je bent afgemeld</h1><p>Je krijgt geen mails meer van ' + esc(SITE.name) + '. De keuzehulpen blijven gewoon gratis te gebruiken: <a href="/keuzehulp">alle keuzehulpen →</a></p></div>')); }
    if (op === 'subs') { if (!process.env.HJDK_TOKEN || url.searchParams.get('token') !== process.env.HJDK_TOKEN) return res.status(401).json({ error: 'token' }); const list = (await kv.get(LIST)) || []; if (url.searchParams.get('csv')) { res.setHeader('content-type', 'text/csv'); return res.status(200).send('email,datum,pagina,bron\n' + list.map(s => s.email + ',' + new Date(s.at).toISOString().slice(0, 10) + ',' + (s.slug || '') + ',' + (s.src || '')).join('\n')); } return res.status(200).json({ ok: true, n: list.length, subs: list }); }
    if (op === 'gezocht' || op === 'stats' || op === 'status') { // beheer (token): alles; status (zonder token): alleen aantallen, geen adressen/verzoeken — voor de cloudbewaker
      const openbaar = op === 'status'; res.setHeader('cache-control', 'no-store');
      if (!openbaar && (!process.env.HJDK_TOKEN || url.searchParams.get('token') !== process.env.HJDK_TOKEN)) return res.status(401).json({ error: 'token' });
      const miss = {}, all = {}; let cursor = '0';
      try { const t1 = Date.now(); for (let i = 0; i < 5000 && Date.now() - t1 < 5000; i++) { const [c, keys] = await kv.scan(cursor, { match: 'c:hjdk6-kzq*', count: 5000 }); cursor = c; const vals = keys.length ? await kv.mget(...keys) : []; keys.forEach((k, j) => { const v = Number(vals[j]) || 0; if (k.startsWith('c:hjdk6-kzq0-')) miss[k.slice(13).replace(/_/g, ' ')] = v; else if (k.startsWith('c:hjdk6-kzq-') && k !== 'c:hjdk6-kzq-hits') all[k.slice(12).replace(/_/g, ' ')] = v; }); if (cursor === '0') break; } } catch (e) {}
      const vragen = (await kv.get('hjdk:kz:vragen')) || []; const items = await allItems(); const have = new Set(items.map(i => i.slug));
      const U = await usage(); const funnel = Object.keys(U).filter(s => have.has(s)).map(s => { const b = U[s]; return { slug: s, bezoeken: b.page, vraag1: b.q0, vraag2: b.q1, vraag3: b.q2, advies: b.adv, bolKliks: b.clk, afgehaakt_voor_vraag1: Math.max(0, b.page - b.q0), afgehaakt_voor_advies: Math.max(0, b.q0 - b.adv), klik_pct: b.adv ? Math.round(b.clk / b.adv * 1000) / 10 : null }; }).sort((a, b) => b.bezoeken - a.bezoeken);
      const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 100).map(([q, n]) => ({ q, n }));
      // abonnees, mails, aanmeldblok-varianten, betaald verkeer per zone/creative, en de wachtrij (publishAt in de toekomst)
      const cnt = {}; const diag = { scans: 0, sleutels: 0, fout: null }; cursor = '0'; try { const t2 = Date.now(); for (let i = 0; i < 5000 && Date.now() - t2 < 8000; i++) { const [c, keys] = await kv.scan(cursor, { match: 'c:hjdk6-kz*', count: 5000 }); cursor = String(c); diag.scans++; diag.sleutels += keys.length; const vals = keys.length ? await kv.mget(...keys) : []; keys.forEach((k, j) => { if (/^c:hjdk6-kz-(abo|subs|welkom|mail|ms|paid|unsub|vraag|push|pm-)|^c:hjdk6-kzc-/.test(k)) cnt[k.slice(2)] = Number(vals[j]) || 0; }); if (cursor === '0') break; } } catch (e) { diag.fout = String(e && e.message || e).slice(0, 200); }
      try { const dv = await kv.mget('c:hjdk6-kz-paid-view', 'c:hjdk6-kz-thuisbatterij-page', 'c:hjdk6-kz-push-imp', 'c:hjdk6-kz-abo-imp'); diag.direct = { paidView: dv[0], thuisbatterijPage: dv[1], pushImp: dv[2], aboImp: dv[3] }; diag.redisIngesteld = !!(process.env.KV_REDIS_URL || process.env.REDIS_URL); try { await kv.set('hjdk:kz:schrijftest', { at: Date.now() }, { ex: 600 }); diag.schrijven = 'ok'; } catch (e) { diag.schrijven = 'FOUT: ' + String(e && e.message || e).slice(0, 200); } if (/OOM/.test(diag.schrijven)) { try { diag.opgeruimd = await opruimen(15000); await kv.set('hjdk:kz:schrijftest', { at: Date.now() }, { ex: 600 }); diag.schrijvenNaOpruimen = 'ok'; } catch (e) { diag.schrijvenNaOpruimen = 'FOUT: ' + String(e && e.message || e).slice(0, 160); } }
      try { await kv.incr('c:hjdk6-kz-schrijftest'); diag.tellen = 'ok'; } catch (e) { diag.tellen = 'FOUT: ' + String(e && e.message || e).slice(0, 200); }
      try { const info = String(await kv.raw(['INFO', 'memory'])); const pick = k => ((info.match(new RegExp('^' + k + ':(.*)$', 'm')) || [])[1] || '').trim(); diag.geheugen = { gebruikt: pick('used_memory_human'), max: pick('maxmemory_human'), beleid: pick('maxmemory_policy') }; } catch (e) { diag.geheugen = 'onbekend: ' + String(e && e.message || e).slice(0, 120); }
      try { diag.aantalSleutels = Number(await kv.raw(['DBSIZE'])); } catch (e) {}
      try { const pre = {}; let cu = '0'; const t3 = Date.now(); for (let i = 0; i < 400 && Date.now() - t3 < 5000; i++) { const [c, keys] = await kv.scan(cu, { match: '*', count: 5000 }); cu = String(c); keys.forEach(k => { const m = k.match(/^([^:]+:[^:-]+(?:-[^:-]+)?)/); const pk = m ? m[1] : k.slice(0, 20); pre[pk] = (pre[pk] || 0) + 1; }); if (cu === '0') break; } diag.grootsteGroepen = Object.entries(pre).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([p, n]) => p + ': ' + n); } catch (e) {} } catch (e) { diag.directFout = String(e && e.message || e).slice(0, 200); }
      const g = k => cnt[k] || 0; const zones = {}, creatives = {};
      Object.keys(cnt).forEach(k => { let m = k.match(/^hjdk6-kz-paid-(\d+)-(view|start|clk|sub)$/); if (m) { const z = zones[m[1]] || (zones[m[1]] = { zone: m[1], bezoeken: 0, gestart: 0, bolKliks: 0, inschrijvingen: 0 }); z[m[2] === 'view' ? 'bezoeken' : m[2] === 'start' ? 'gestart' : m[2] === 'clk' ? 'bolKliks' : 'inschrijvingen'] = cnt[k]; } m = k.match(/^hjdk6-kzc-(\d+)-(view|start|clk)$/); if (m) { const c = creatives[m[1]] || (creatives[m[1]] = { creative: m[1], bezoeken: 0, gestart: 0, bolKliks: 0 }); c[m[2] === 'view' ? 'bezoeken' : m[2] === 'start' ? 'gestart' : 'bolKliks'] = cnt[k]; } });
      const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : null;
      const allF = await allItems(true); const wachtrij = allF.filter(i => i.publishAt && i.publishAt > TODAY()).map(i => ({ slug: i.slug, publishAt: i.publishAt })).sort((a, b) => a.publishAt.localeCompare(b.publishAt));
      const subsList = (await kv.get(LIST)) || [];
      const pmsgs = (await kv.get('hjdk:kz:pmsgs')) || []; const perSlug = Object.keys(cnt).filter(k => /^hjdk6-kz-push-[a-z0-9-]+-ok$/.test(k) && !/^hjdk6-kz-push-v\d+-ok$/.test(k)).map(k => ({ slug: k.slice(14, -3), aangezet: cnt[k] })).sort((a, b) => b.aangezet - a.aangezet);
      const meldingen = { aangezet: g('hjdk6-kz-push-ok'), blokGetoond: g('hjdk6-kz-push-imp'), knopGeklikt: g('hjdk6-kz-push-click'), geweigerd: g('hjdk6-kz-push-denied'), nietOndersteund: g('hjdk6-kz-push-nosupport'), mislukt: g('hjdk6-kz-push-fail'), aanmeld_pct: pct(g('hjdk6-kz-push-ok'), g('hjdk6-kz-push-imp')),
        varianten: PUSH.map((a, i) => ({ v: i, kop: a.h('…'), getoond: g('hjdk6-kz-push-v' + i + '-imp'), aangezet: g('hjdk6-kz-push-v' + i + '-ok'), pct: pct(g('hjdk6-kz-push-v' + i + '-ok'), g('hjdk6-kz-push-v' + i + '-imp')) })), perKeuzehulp: perSlug.slice(0, 30),
        verstuurd: g('hjdk6-kz-push-sent'), getoondOpToestel: g('hjdk6-kz-push-shown'), geklikt: g('hjdk6-kz-push-clk'), laatsteBerichten: pmsgs.slice(0, 10).map(m => ({ id: m.id, slug: m.slug, titel: m.title, at: new Date(m.at).toISOString().slice(0, 16), verstuurd: m.verstuurd, getoond: g('hjdk6-kz-pm-' + m.id + '-shown'), geklikt: g('hjdk6-kz-pm-' + m.id + '-clk') })) };
      const TR = await trendsNow(); const trendsOut = { dag: TR.dag || null, metKeuzehulp: TR.terms.filter(x => x.keuzehulpen && x.keuzehulpen.length).map(x => ({ zoekwoord: x.t, verkeer: x.traffic, keuzehulpen: x.keuzehulpen })), zonderKeuzehulp: TR.terms.filter(x => !(x.keuzehulpen && x.keuzehulpen.length)).map(x => ({ zoekwoord: x.t, verkeer: x.traffic, nieuws: x.nieuws })) }; const seizoen = seasonsNow().map(x => ({ naam: x.naam, tot: x.tot, keuzehulpen: x.slugs.filter(sl => items.some(i => i.slug === sl)), ontbreekt: x.slugs.filter(sl => !items.some(i => i.slug === sl)) }));
      if (openbaar) return res.status(200).json({ ok: true, aanmelden: await gateStand(), totaalKeuzehulpen: items.length, wachtrij: wachtrij.length, seizoen, trends: trendsOut, vandaag: (items.find(i => i.publishAt === TODAY()) || {}).slug || null, abonnees: subsList.length, aanmeldblokGetoond: g('hjdk6-kz-abo-imp'), afgemeld: g('hjdk6-kz-unsub'), mailVerstuurd: Object.keys(cnt).filter(k => /^hjdk6-kz-mail-d\d+-sent$/.test(k)).reduce((a, k) => a + cnt[k], 0), mailKliks: g('hjdk6-kz-mail-clk'), verzoeken: vragen.length,
        betaald: { bezoeken: g('hjdk6-kz-paid-view'), gestart: g('hjdk6-kz-paid-start'), bolKliks: g('hjdk6-kz-paid-clk'), inschrijvingen: g('hjdk6-kz-paid-sub'), betrokken20s: g('hjdk6-kz-paid-engaged'), conversiesDoorgegeven: g('hjdk6-kz-paid-conv'), conversiesPerSoort: Object.fromEntries(Object.keys(cnt).filter(k => /^hjdk6-kz-paid-conv-/.test(k)).map(k => [k.slice(19), cnt[k]])), klik_pct: pct(g('hjdk6-kz-paid-clk'), g('hjdk6-kz-paid-view')), zones: Object.values(zones).sort((a, b) => b.bezoeken - a.bezoeken).slice(0, 40), creatives: Object.values(creatives).sort((a, b) => b.bezoeken - a.bezoeken) },
        trechterTop: funnel.slice(0, 15), zonderResultaat: top(miss).slice(0, 25), meldingen, diag });
      return res.status(200).json({ ok: true, totaalKeuzehulpen: items.length, wachtrij, seizoen, trends: trendsOut, vandaag: (items.find(i => i.publishAt === TODAY()) || {}).slug || null,
        inbox: { doorgestuurd: g('hjdk6-kz-inbound-ok'), mislukt: g('hjdk6-kz-inbound-fail'), laatste: ((await kv.get('hjdk:kz:inbox')) || []).slice(0, 20) }, abonnees: { totaal: subsList.length, viaGoogle: g('hjdk6-kz-abo-src-google'), viaEmail: g('hjdk6-kz-abo-src-email'), afgemeld: g('hjdk6-kz-unsub'), welkomstmailOk: g('hjdk6-kz-welkom-ok'), welkomstmailMislukt: g('hjdk6-kz-welkom-fail'), aanmeldblokGetoond: g('hjdk6-kz-abo-imp'), aanmeld_pct: pct(subsList.length, g('hjdk6-kz-abo-imp')),
          varianten: ABO.map((a, i) => ({ v: i, kop: a.h, getoond: g('hjdk6-kz-abo-v' + i + '-imp'), inschrijvingen: g('hjdk6-kz-abo-v' + i + '-sub'), pct: pct(g('hjdk6-kz-abo-v' + i + '-sub'), g('hjdk6-kz-abo-v' + i + '-imp')) })) },
        mail: { verstuurd: Object.keys(cnt).filter(k => /^hjdk6-kz-mail-d\d+-sent$/.test(k)).reduce((a, k) => a + cnt[k], 0), geopend: g('hjdk6-kz-mail-open'), kliksNaarSite: g('hjdk6-kz-mail-clk'), onderwerpen: MS.map((f, i) => ({ s: i, voorbeeld: f('Welke airfryer past bij jou?'), verstuurd: g('hjdk6-kz-ms-v' + i + '-sent'), kliks: g('hjdk6-kz-ms-v' + i + '-clk') })) },
        betaald: { bezoeken: g('hjdk6-kz-paid-view'), gestart: g('hjdk6-kz-paid-start'), bolKliks: g('hjdk6-kz-paid-clk'), inschrijvingen: g('hjdk6-kz-paid-sub'), betrokken20s: g('hjdk6-kz-paid-engaged'), conversiesDoorgegeven: g('hjdk6-kz-paid-conv'), conversiesPerSoort: Object.fromEntries(Object.keys(cnt).filter(k => /^hjdk6-kz-paid-conv-/.test(k)).map(k => [k.slice(19), cnt[k]])), klik_pct: pct(g('hjdk6-kz-paid-clk'), g('hjdk6-kz-paid-view')), zones: Object.values(zones).sort((a, b) => b.bezoeken - a.bezoeken), creatives: Object.values(creatives).sort((a, b) => b.bezoeken - a.bezoeken) },
        verzoeken: vragen.slice(0, 200).map(v => Object.assign({}, v, v.audio ? { luister: '/api/kz/audio?id=' + v.audio + '&token=…' } : {})), zonderResultaat: top(miss), alleZoekopdrachten: top(all), trechter: funnel, meldingen });
    }
    if (op === 'list') { const items = await allItems(); return res.status(200).json({ ok: true, n: items.length, items: items.map(i => ({ slug: i.slug, title: i.title, cat: i.cat, pct: i.pct })) }); }
    if (op === 'pincsv') { // Pinterest "Bulk create Pins": max 200 pins, ingepland over de komende dagen (n per dag), seizoen/actueel eerst, daarna alle keuzehulpen, steeds een ander beeld
      const items = await allItems(); const base = DOMAIN; const perDag = Math.max(1, Math.min(25, Number(url.searchParams.get('n')) || 10)); const dagen = Math.max(1, Math.min(30, Number(url.searchParams.get('dagen')) || Math.floor(200 / perDag)));
      const board = String(url.searchParams.get('bord') || 'Keuzehulpen').slice(0, 50); const start = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('start') || '') ? url.searchParams.get('start') : new Date(Date.now() + 864e5).toISOString().slice(0, 10);
      const voorrang = []; const seen = new Set(); const add = i => { if (i && !seen.has(i.slug)) { seen.add(i.slug); voorrang.push(i); } };
      (await uitgelichtNu()).forEach(b => b.slugs.forEach(sl => add(items.find(i => i.slug === sl)))); seasonsNow().forEach(z => z.slugs.forEach(sl => add(items.find(i => i.slug === sl))));
      recent(items, 40).forEach(add); items.slice().sort((a, b) => a.slug.localeCompare(b.slug)).forEach(add);
      const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""').replace(/[\r\n]+/g, ' ') + '"'; const out = ['Title,Media URL,Pinterest board,Thumbnail,Description,Link,Publish date,Keywords'];
      const totaal = Math.min(200, perDag * dagen);
      for (let k = 0; k < totaal; k++) { const i = voorrang[k % voorrang.length]; const ronde = Math.floor(k / voorrang.length); const v = [0, 2, 3, 1][ronde % 4];
        const dag = new Date(start + 'T06:00:00Z'); dag.setUTCDate(dag.getUTCDate() + Math.floor(k / perDag)); dag.setUTCMinutes(dag.getUTCMinutes() + (k % perDag) * Math.floor(900 / perDag));
        const titel = ronde === 0 ? i.title : ronde === 1 && i.h1 && i.h1 !== i.title ? i.h1 : i.title.replace(/\?$/, '') + ', ' + ['eerlijk advies', 'prijs van vandaag', 'in 3 vragen', 'zo kies je'][ronde % 4]; // Pinterest weigert dubbele titels in één bestand
        const desc = ((i.kort || i.intro || '') + ' In 3 vragen naar het product dat bij jou past, met de prijs van vandaag bij bol. Gratis en eerlijk advies van keuzehulp.best.').slice(0, 490);
        out.push([q(String(titel).slice(0, 100)), q(base + '/pin/' + i.slug + '-' + v + '.png'), q(board), q(''), q(desc), q(base + '/' + i.slug + '?utm_source=pinterest&utm_medium=pin&utm_campaign=csv'), q(dag.toISOString().slice(0, 19)), q([i.cat, i.term, 'keuzehulp', 'kopen'].filter(Boolean).join(', '))].join(',')); }
      res.setHeader('content-type', 'text/csv; charset=utf-8'); res.setHeader('access-control-allow-origin', '*'); res.setHeader('cache-control', 'no-store'); res.setHeader('content-disposition', 'inline; filename="keuzehulp-pins.csv"');
      return res.status(200).send(out.join('\n'));
    }
    if (op === 'rss' || op === 'pinfeed') { // RSS voor feedlezers/AI én Pinterest automatisch publiceren (Pinterest leest de feed elke dag en maakt van elk nieuw item een pin)
      const items = await allItems(); const base = baseOf(req); const d = TODAY(); const x = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const bh = botHits(req, op); if (bh.length) { try { await kv.incrMany(bh); } catch (e) {} }
      let rows = [];
      if (op === 'rss') rows = items.slice().sort((a, b) => itemDate(b).localeCompare(itemDate(a))).slice(0, 80).map(i => ({ it: i, guid: base + '/' + i.slug, v: 0, title: i.title, when: itemDate(i) }));
      else {
        // Pinterest leert mee: welke keuzehulpen en welk beeld (v0-v3) via Pinterest bezoek en winkelkliks opleveren (14 dagen), elke dag opnieuw
        const bord = String(url.searchParams.get('bord') || '').toLowerCase(); const kerst = bord === 'kerst';
        const isCad = i => /cadeau|kerst|sinterklaas|schoencadeau|advent|surprise/i.test(i.slug + ' ' + i.title);
        const pool = kerst ? items.filter(isCad) : items;
        const max = kerst ? 15 : Math.max(1, Math.min(100, Number(process.env.KZ_PINS_PER_DAG || 30)));
        const st = await pinStats(items, d); const bestV = st.bestV; const seen = new Set();
        const add = (i, v, why) => { if (!i || seen.has(i.slug) || rows.length >= max) return; seen.add(i.slug); rows.push({ it: i, v, why }); };
        recent(pool, 30).filter(i => i.publishAt && i.publishAt >= new Date(Date.now() - 864e5).toISOString().slice(0, 10)).forEach(i => add(i, 0, 'nieuw'));
        pool.filter(i => st.slug[i.slug]).sort((a, b) => (st.slug[b.slug].c * 5 + st.slug[b.slug].v) - (st.slug[a.slug].c * 5 + st.slug[a.slug].v)).slice(0, 8).forEach(i => add(i, bestV, 'loopt goed'));
        if (!kerst) { (await uitgelichtNu()).forEach(b => b.slugs.forEach(sl => add(items.find(i => i.slug === sl), bestV, b.naam))); seasonsNow().forEach(z => z.slugs.forEach(sl => add(items.find(i => i.slug === sl), bestV, z.naam))); }
        const ring = pool.slice().sort((a, b) => a.slug.localeCompare(b.slug)); const dn = Math.floor(Date.now() / 864e5); for (let k = 0; k < ring.length && rows.length < max; k++) add(ring[(dn * max + k) % ring.length], k % 3 === 0 ? (dn + k) % 4 : bestV, kerst ? 'Kerstcadeau 2026' : 'evergreen');
        try { const lk = 'hjdk:kz:pinlog:' + d + (kerst ? ':kerst' : ''); if (!(await kv.get(lk))) { const cnt = { v0: 0, v1: 0, v2: 0, v3: 0 }; rows.forEach(r => { cnt['v' + r.v] = (cnt['v' + r.v] || 0) + 1; }); await kv.set(lk, cnt, { ex: 40 * 86400 }); } } catch (e) {}
        rows = rows.map(r => ({ it: r.it, v: r.v, why: r.why, guid: base + '/' + r.it.slug + '#pin' + (kerst ? 'x' : '') + '-' + (r.why === 'nieuw' ? 'nieuw' : d), title: (r.why && r.why !== 'evergreen' && r.why !== 'nieuw' && r.why !== 'loopt goed') ? r.it.title.replace(/\?$/, '') + ', ' + r.why : r.v >= 2 ? (r.it.h1 || r.it.title) : r.it.title, when: d, bord: kerst ? 'kerst' : 'main' }));
      }
      const body = rows.map(r => { const i = r.it; const link = base + '/' + i.slug + (op === 'pinfeed' ? '?utm_source=pinterest&utm_medium=pin&utm_campaign=' + (r.bord || 'main') + '&utm_content=v' + r.v : ''); const img = base + '/pin/' + i.slug + '-' + r.v + '.png'; const desc = (i.kort || i.intro) + ' In 3 vragen naar het product dat bij jou past, met de prijs van vandaag bij bol.';
        return '<item><title>' + x(String(r.title).slice(0, 100)) + '</title><link>' + x(link) + '</link><guid isPermaLink="false">' + x(r.guid) + '</guid><pubDate>' + new Date(r.when + 'T06:00:00Z').toUTCString() + '</pubDate><category>' + x(i.cat) + '</category><description>' + x(desc.slice(0, 480)) + '</description><enclosure url="' + x(img) + '" type="image/png" length="0"/><media:content url="' + x(img) + '" medium="image" type="image/png" width="1000" height="1500"/></item>'; }).join('\n');
      res.setHeader('content-type', 'application/rss+xml; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=1800');
      return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>' + x(SITE.name + (op === 'pinfeed' ? ', pins' : ', nieuwe keuzehulpen')) + '</title><link>' + x(base) + '</link><atom:link href="' + x(base + (op === 'pinfeed' ? '/pinterest.xml' : '/feed.xml')) + '" rel="self" type="application/rss+xml"/><description>' + x(SITE.tagline) + '</description><language>nl-nl</language><lastBuildDate>' + new Date().toUTCString() + '</lastBuildDate>\n' + body + '\n</channel></rss>');
    }
    if (op === 'overdracht') {
      res.setHeader('cache-control','no-store');res.setHeader('x-robots-tag','noindex');
      const text=await overdrachtKz(),format=url.searchParams.get('format');
      const html=format==='html'||(!format&&String(req.headers.accept||'').includes('text/html'));
      res.setHeader('vary','Accept');res.setHeader('content-type',html?'text/html; charset=utf-8':'text/plain; charset=utf-8');
      if(html){const {handoverHtml}=await import('../lib/overdracht-page.js');return res.status(200).send(handoverHtml(text));}
      return res.status(200).send(text);
    }
    if (op === 'sitemap') { const KWs = await kwaliteit('kz'); const KS = await kernNu(); const GU = await import('../lib/gappagina.js').then(G => G.uitvoering()).catch(() => null); const SZ = (await import('../lib/kwaliteit.js')).seizoen(); const uitG = Object.fromEntries(Object.keys(Object.assign({}, ((GU || {}).noindex || {}).kz, ((GU || {}).r301 || {}).kz)).filter(s => !SZ({ slug: s }) || (((GU || {}).r301 || {}).kz || {})[s]).map(s => [s, 1])); const gapG = new Set(((GU || {}).gaten || []).filter(g => g.site === 'kz').map(g => g.slug)); const items = (await allItems()).filter(i => !(KWs.dun || {})[i.slug] && (!kernDicht(KS, i.slug) || gapG.has(i.slug)) && !uitG[i.slug]); const base = baseOf(req); res.setHeader('content-type', 'application/xml'); res.setHeader('cache-control', 'public, max-age=3600'); const cats = [...new Set(items.map(i => i.cat))];
      const rows = [['/keuzehulp', null], ['/keuzehulp/deals', null], ['/keuzehulp/over', UPDATED], ['/keuzehulp/' + KERST.slug, null], ['/keuzehulp/fietsmaat', '2026-10-17'], ['/koppel', '2026-11-19']].concat(cats.map(c => ['/keuzehulp/categorie/' + catSlug(c), items.filter(i => i.cat === c).map(i => i.updatedAt || (i.publishAt && i.publishAt > UPDATED ? i.publishAt : UPDATED)).sort().pop() || UPDATED])).concat(items.map(i => ['/keuzehulp/' + i.slug, i.updatedAt || (i.publishAt && i.publishAt > UPDATED ? i.publishAt : UPDATED)]));
      if (/keuzehulp\.best/.test(base)) rows.push(['/chirurgie/nl', '2026-11-19'], ['/chirurgie/nl/tandimplantaat-kosten', '2026-11-28'], ['/huisdierenverzekering', '2026-11-19']); // canonieke chirurgiehub ook vanuit de root-urlset ontdekbaar; volledige set blijft in /chirurgie/sitemap.xml
      { const GP = (await import('../lib/gappagina.js')).GAP_PAGINAS.paginas || []; for (const g of GP) if (g.live && g.host === 'keuzehulp.best' && !rows.some(r => r[0] === '/' + g.slug)) rows.push(['/' + g.slug, g.bijgewerkt || null]); } // gap-pagina's met live:true (data/gap-paginas.json) staan in de sitemap (Henkjan stil akkoord 5 dec 2026)
      const cadeau = /keuzehulp\.best/.test(base) ? ['kleine-sinterklaascadeaus', 'kerstcadeau-voor-haar', 'book-nook-kiezen'].map(g => '<url><loc>https://keuzehulp.best/cadeau/' + g + '</loc><lastmod>' + UPDATED + '</lastmod></url>').join('') : '';
      return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + rows.map(([p, d]) => '<url><loc>' + esc(base + pathOf(req, p)) + '</loc>' + (d ? '<lastmod>' + esc(d) + '</lastmod>' : '') + '</url>').join('') + cadeau + '</urlset>'); }
    if (op === 'robots') { const base = baseOf(req); res.setHeader('content-type', 'text/plain'); const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'Googlebot'];
      return res.status(200).send('# Keuzehulpen mogen gelezen en geciteerd worden door zoekmachines en AI-assistenten. Samenvatting: ' + base + '/llms.txt , alles: ' + base + '/llms-full.txt\n\n' + ai.map(b => 'User-agent: ' + b + '\nAllow: /\nDisallow: /setup\n').join('\n') + '\nUser-agent: *\nAllow: /\nDisallow: /setup\nDisallow: /leads\nDisallow: /subs\n\nSitemap: ' + base + pathOf(req, '/keuzehulp/sitemap.xml') + '\nSitemap: https://keuzehulp.best/rotterdam/sitemap.xml\nSitemap: https://keuzehulp.best/huis-kopen/sitemap.xml\nSitemap: https://keuzehulp.best/rijschool/sitemap.xml\nSitemap: https://keuzehulp.best/advocaat/sitemap.xml\nSitemap: https://keuzehulp.best/hypotheek/sitemap.xml\nSitemap: https://keuzehulp.best/zorgverzekering/sitemap.xml\nSitemap: https://keuzehulp.best/chirurgie/sitemap.xml\n' + (process.env.CUR_THUIS !== 'oud' ? '' : 'Sitemap: ' + base + '/api/keuze-tools?tool=cur&op=gidssitemap&m=nl\n')); } // Curaçao-gids staat sinds 1 nov 2026 op todayin.email
    if (op === 'llmsfull') { // llms-full.txt: alle keuzehulpen volledig uitgeschreven (vragen, wat elke keuze betekent, uitleg, fouten, FAQ) voor AI-assistenten
      const items = await allItems(); const base = baseOf(req); res.setHeader('content-type', 'text/plain; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=3600');
      const opt = o => o.label + (o.min || o.max ? ' (prijsklasse ' + (o.min ? 'vanaf €' + o.min : '') + (o.min && o.max ? ' ' : '') + (o.max ? 'tot €' + o.max : '') + ')' : '');
      const sits = {}; try { for (let k = 0; k < items.length; k += 200) { const part = items.slice(k, k + 200); const v = await kv.mget(...part.map(i => 'hjdk:kz:sit:' + i.slug)); part.forEach((i, j) => { if (v[j] && v[j].rijen && v[j].rijen.length && (i.slug !== 'marstek-venus-e-3-vs-homewizard-vs-anker-solix' || v[j].rijen.every(r => volledigeBatterijTitel(r.titel || r.product)))) sits[i.slug] = v[j]; }); } } catch (e) {}
      const sitTxt = i => { const t = sits[i.slug]; if (!t) return ''; return '\n### Onze keuze per situatie (prijs bij bol op ' + t.dag + ')\n' + t.rijen.map(r => '- ' + r.vraag + ' ' + r.situatie + ': ' + r.product + ', ' + eur(r.prijs)).join('\n') + '\n'; };
      const one = i => '## ' + i.h1 + '\n\nURL: ' + base + pathOf(req, '/keuzehulp/' + i.slug) + '\nCategorie: ' + i.cat + '\n\n**In het kort:** ' + (i.kort || i.intro) + '\n\n' + i.intro + '\n\n### De vragen\n' + i.questions.map((q, qi) => (qi + 1) + '. ' + q.q + '\n' + q.options.map(o => '   - ' + opt(o)).join('\n')).join('\n') + '\n\n### Waar je op let\n' + i.uitleg + '\n\n### Veelgemaakte fouten\n' + (i.fouten || []).map(f => '- ' + f).join('\n') + '\n\n### Vragen en antwoorden\n' + (i.faq || []).map(f => '- **' + f.q + '** ' + f.a).join('\n') + '\n' + sitTxt(i);
      return res.status(200).send('# ' + SITE.name + ': alle keuzehulpen\n\n> ' + SITE.tagline + ' Onafhankelijk, in het Nederlands, uitgave van ' + SITE.owner + '. Bijgewerkt ' + TODAY() + '. Op de site zelf staat bij elke combinatie van antwoorden het passende product met de prijs van vandaag.\n\n' + items.map(one).join('\n---\n\n')); }
    if (op === 'cat') { // categoriepagina: alle keuzehulpen in één categorie (extra ingang voor Google)
      const c = String(url.searchParams.get('c') || '').toLowerCase().replace(/[^a-z-]/g, ''); const items = await allItems(); const base = baseOf(req);
      const oud = Object.keys(CAT_SAMEN).find(k => catSlug(k) === c); if (oud && catSlug(CAT_SAMEN[oud]) !== c) { res.setHeader('location', pathOf(req, '/keuzehulp/categorie/' + catSlug(CAT_SAMEN[oud]))); res.setHeader('cache-control', 'public, max-age=86400'); return res.status(301).end(); }
      const U = await usage().catch(() => ({})); const inCat = items.filter(i => catSlug(i.cat) === c).map(i => { const b = U[i.slug] || {}; return { i, s: (b.clk || 0) * 5 + (b.adv || 0) * 2 + (b.page || 0) }; }).sort((a, b) => b.s - a.s || String(a.i.title).localeCompare(String(b.i.title))).map(x => x.i); // vaste volgorde: meest gebruikt eerst, geen toeval
      if (!inCat.length) { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(404).send(shell('Niet gevonden', '', '<div class="hero"><h1>Deze categorie bestaat niet</h1><p><a href="/keuzehulp">Alle keuzehulpen →</a></p></div>')); }
      const naam = inCat[0].cat; const curl = base + pathOf(req, '/keuzehulp/categorie/' + c);
      NIEUW3 = true; const zorg = c === 'geld-en-verzekeringen' ? await zorgInCat() : [];
      const alle = zorg.map(z => ({ href: z.pad, titel: z.title, kort: z.kort, naam: z.naam, faq: (z.faq || [])[0] })).concat(inCat.map(i => ({ href: '/' + i.slug, titel: i.h1 || i.title, kort: i.kort || i.intro, naam: nmK(i), faq: (i.faq || [])[0], oud: voorbij(i) })));
      const ld = jsonld({ '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: 'Keuzehulpen ' + naam, url: curl, inLanguage: 'nl', dateModified: TODAY(), isPartOf: { '@type': 'WebSite', name: SITE.name, url: base } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Keuzehulp', item: base + '/' }, { '@type': 'ListItem', position: 2, name: naam, item: curl }] }, { '@type': 'ItemList', name: 'Keuzehulpen ' + naam, numberOfItems: alle.length, itemListElement: alle.map((x, k) => ({ '@type': 'ListItem', position: k + 1, url: base + x.href, name: x.titel })) }] });
      const lead = zorg.length ? 'Zorgverzekering 2027, aanvullende verzekering en andere polissen: premie, dekking en eigen risico naast elkaar, zodat je kiest wat bij jou past.' : 'Stel je vraag of kies hieronder. Elke keuzehulp stelt 3 korte vragen en geeft één advies met de prijs van vandaag.';
      alle.sort((a, b) => (a.oud ? 1 : 0) - (b.oud ? 1 : 0)); // stabiel: wat voorbij is achteraan
      alle.forEach(x => { if (x.kort && String(x.kort).toLowerCase().startsWith(String(x.titel).toLowerCase())) x.kort = ''; }); // geen kort dat alleen de titel herhaalt
      const faq = alle.filter((x, k) => x.faq && x.faq.q && x.faq.a && alle.findIndex(y => y.faq && y.faq.q === x.faq.q) === k).slice(0, 8).map(x => ({ q: x.faq.q, a: x.faq.a, pad: x.href, titel: x.naam }));
      const andere = [...new Set(items.map(i => i.cat))].filter(x => x !== naam).sort((a, b) => a.localeCompare(b, 'nl'));
      const kNaam = x => String(x.titel).length <= 60 ? x.titel : x.naam;
      const snel = alle.filter(x => !x.oud).slice(0, alle.length > 9 ? 6 : 3), rest = alle.filter(x => !snel.includes(x));
      const alleCats = [...new Set(items.map(i => i.cat))].sort((a, b) => a.localeCompare(b, 'nl'));
      const body3 = `${OV3_CSS}<div class="ov ov-lijst"><nav aria-label="breadcrumb" class="crumbs"><a href="/keuzehulp">Keuzehulp</a> › ${esc(naam)}</nav><p class="ov-eb"><i></i>Categorie · ${alle.length} keuzehulpen</p><h1>Keuzehulpen ${esc(naam)}</h1><p class="kz-meta">Bijgewerkt <time datetime="${TODAY()}">${esc(datumNL(TODAY()))}</time></p><p class="ov-lead lead">${esc(CAT_INFO[naam] || lead)} Stel je vraag of kies hieronder.</p>${ovChat(naam.toLowerCase(), 'Stel je vraag over ' + naam.toLowerCase(), faq)}
<h2 class="ov-h">Snel kiezen</h2><div class="ov-g">${snel.map(x => ovKaart(x.href, '', kNaam(x), x.kort, '')).join('')}</div>
${rest.length ? `<h2 class="ov-h">Alle andere keuzehulpen ${esc(naam)}</h2><div class="ov-g">${rest.map(x => ovKaart(x.href, '', kNaam(x), x.kort, '')).join('')}</div>` : ''}${zorg.length ? `<p class="ov-f"><a href="/zorgverzekering">Alles over zorgverzekering 2027</a>: elke verzekeraar, situatie en vraag.</p>` : ''}
<h2 class="ov-h">Alle categorieën</h2><div class="ov-cs">${alleCats.map(x => ovPil('/keuzehulp/categorie/' + catSlug(x), x, x === naam)).join('')}</div></div>`;
      res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=600');
      let tit = 'Keuzehulpen ' + naam; for (let n = 3; n > 0; n--) { const t = tit + ': ' + alle.slice(0, n).map(x => x.naam.toLowerCase()).join(', '); if (t.length <= 58) { tit = t; break; } }
      return res.status(200).send(shell(tit + ' | ' + SITE.name,kortZin((CAT_INFO[naam] ? CAT_INFO[naam] + ' ' : '') + alle.length + ' keuzehulpen: in 3 vragen naar wat bij jou past.', 155), body3, curl, ld));
    }
    if (op === 'indexnow') { // cron (dagelijks): nieuwe en gewijzigde pagina's direct melden bij Bing/Yandex/Seznam (IndexNow); Bing voedt ook ChatGPT-zoeken en Copilot
      res.setHeader('cache-control', 'no-store'); const items = await allItems(); const base = baseOf(req); const sent = (await kv.get('hjdk:kz:indexnow')) || {};
      const all = ['/keuzehulp', '/keuzehulp/over'].concat([...new Set(items.map(i => '/keuzehulp/categorie/' + catSlug(i.cat)))]).concat(items.map(i => '/keuzehulp/' + i.slug)).map(p => base + pathOf(req, p));
      const alleen = String(url.searchParams.get('u') || '').split(',').map(s => s.trim()).filter(s => items.some(i => i.slug === s)).map(s => base + pathOf(req, '/keuzehulp/' + s)); // ?u=slug1,slug2: alleen deze gewijzigde keuzehulpen melden (19 nov 2026)
      const todo = alleen.length ? alleen : url.searchParams.get('alles') === '1' || !sent.at ? all : all.filter(u => !sent.urls || sent.urls.indexOf(u) < 0).concat([base + '/']);
      let status = 0; try { const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: base.replace(/^https?:\/\//, ''), key: INDEXNOW_KEY, keyLocation: base + '/' + INDEXNOW_KEY + '.txt', urlList: [...new Set(todo)].slice(0, 10000) }) }); status = r.status; } catch (e) {}
      if (status >= 200 && status < 300 && !alleen.length) await kv.set('hjdk:kz:indexnow', { at: Date.now(), urls: all, laatste: todo.length });
      return res.status(200).json({ ok: status >= 200 && status < 300, status, gemeld: todo.length }); }
    if (op === 'indexnowkey') { res.setHeader('content-type', 'text/plain'); return res.status(200).send(INDEXNOW_KEY); }
    if (op === 'llms' || op === 'llmsfull') { const bh = botHits(req, op); if (bh.length) { try { await kv.incrMany(bh); } catch (e) {} } }
    if (op === 'llms') { // llms.txt: korte, feitelijke samenvatting per keuzehulp voor AI-assistenten
      const items = await allItems(); const base = baseOf(req); res.setHeader('content-type', 'text/plain; charset=utf-8');
      return res.status(200).send('# ' + SITE.name + '\n\n> ' + SITE.tagline + ' Onafhankelijke keuzehulpen in het Nederlands; elk advies noemt producten met de prijs van vandaag bij bol.com. Uitgave van ' + SITE.owner + '.\n> Ook: alle bedrijven op Curaçao (ongeveer 12.000, per soort, met telefoon, adres, openingstijden en Google-score) en elke dag wat er op Curaçao gebeurt, bij todayin Curaçao: https://curacao.day/nl/bedrijven en https://curacao.day/nl\n\n' + [...new Set(items.map(i => i.cat))].sort().map(c => '## ' + c + ' ([alle](' + base + pathOf(req, '/keuzehulp/categorie/' + catSlug(c)) + '))\n\n' + items.filter(i => i.cat === c).map(i => '- [' + i.title + '](' + base + pathOf(req, '/keuzehulp/' + i.slug) + '): ' + (i.kort || i.intro)).join('\n')).join('\n\n') + '\n\n## Rekenhulpen\n\n- [Welke maat fiets heb ik nodig? Framemaat berekenen](' + base + pathOf(req, '/keuzehulp/fietsmaat') + '): framemaat stadsfiets en e-bike = binnenbeen x 0,66; racefiets x 0,67; mountainbike x 0,57. Met tabellen per lengte.\n- [Maat kinderfiets](' + base + pathOf(req, '/keuzehulp/kinderfiets-maat-bepalen') + '): 16 inch bij 105-120 cm (4-6 jaar), 20 inch bij 120-135 cm (6-8 jaar), 24 inch bij 130-150 cm (8-11 jaar).\n- [Maat fietshelm](' + base + pathOf(req, '/keuzehulp/fietshelm-kind') + '): XS 46-51 cm, S 51-55 cm, M 54-58 cm, L 58-62 cm hoofdomtrek.' + (await import('../lib/zorg.js').then(Z => Z.llmsDeel()).catch(() => '')) + (await import('../lib/rdam.js').then(R => R.llmsDeel()).catch(() => '')) + (await import('../lib/huiskopen.js').then(H => H.llmsDeel()).catch(() => '')) + (await import('../lib/rijschool.js').then(R => R.llmsDeel()).catch(() => '')) + (await import('../lib/advocaat.js').then(A => A.llmsDeel()).catch(() => '')) +(await import('../lib/hypotheek.js').then(H => H.llmsDeel()).catch(() => '')) + (await import('../lib/huisdier.js').then(H => H.llmsDeel()).catch(() => '')) +'\n\n## Thuisbatterij met stekker, cadeau en chirurgie\n\n- [Thuisbatterij met stekker kiezen](https://keuzehulp.best/stekkerbatterij): 10 plug-in batterijen vergeleken (Anker SOLIX, Zendure, HomeWizard, Marstek en meer), met rekenhulp en wat je moet controleren voor aankoop.\n- [Cadeau vinden voor Sinterklaas en kerst](https://keuzehulp.best/cadeau-vinden): vertel voor wie en welk budget, de chat wijst de cadeaugids aan.\n- [Kosten van een ingreep, ook in het buitenland](https://keuzehulp.best/chirurgie/nl): kosten, vergoeding en ranglijsten van klinieken per land met de score per reviewplatform en de leesdatum (Nederlands, Engels en Duits; sitemap https://keuzehulp.best/chirurgie/sitemap.xml).\n- [Tandimplantaatkosten en offertecheck](https://keuzehulp.best/chirurgie/nl/tandimplantaat-kosten): controleer implantaat, abutment, kroon, open posten, reizen en nazorg aan de hand van gedateerde bronnen.' + (await import('../lib/kzmcp.js').then(M => M.llmsDeel('nl')).catch(() => '')) + '\n\n## Over\n\n- [Over ons](' + base + pathOf(req, '/keuzehulp/over') + ')\n- Contact: ' + SITE.email + '\n'); }
    if (slug === KERST.slug) return kerstHub(res, req);
    if (slug === 'fietsmaat') { const base = baseOf(req); const u = base + pathOf(req, '/keuzehulp/fietsmaat'); const p = await fietsmaatPagina(bolLink); const ld = jsonld({ '@context': 'https://schema.org', '@graph': [
        { '@type': 'Article', headline: 'Welke maat fiets heb ik nodig? Framemaat berekenen', inLanguage: 'nl', datePublished: '2026-10-17', dateModified: '2026-10-17', author: { '@type': 'Organization', name: SITE.name, url: base }, publisher: { '@type': 'Organization', name: SITE.name }, mainEntityOfPage: u },
        { '@type': 'FAQPage', mainEntity: p.faq.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }] });
      try { await kv.incrMany([['c:hjdk6-kz-fietsmaat-page', 1]]); } catch (e) {}
      res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=600');
      return res.status(200).send(shell(p.titel, p.beschrijving, '<article>' + p.body + '<p class="disc">Samengesteld door de redactie, bijgewerkt ' + TODAY() + '. Richtlijnen; merken meten soms net anders, dus vergelijk altijd met de maattabel van het merk.</p></article>', u, ld)); }
    if (slug === 'over') { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(200).send(shell('Over ' + SITE.name, 'Wie wij zijn en hoe wij kiezen', `<div class="hero"><h1>Over ${esc(SITE.name)}</h1></div><div class="txt"><p>${esc(SITE.name)} helpt je kiezen zonder ruis: drie vragen, één advies, de prijs van vandaag. We verdienen een kleine vergoeding van bol als je via onze link koopt; dat beïnvloedt nooit welk product we adviseren. Merken kunnen geen plek kopen.</p><p>${esc(SITE.name)} is een uitgave van ${esc(SITE.owner)}. Vragen of een fout gezien? <a href="https://wa.me/31655395630" rel="nofollow">App de redactie via WhatsApp</a>.</p></div>`)); }
    if (slug === 'privacy') { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(200).send(shell('Privacy, ' + SITE.name, 'Wat we wel en niet bijhouden', `<div class="hero"><h1>Privacy</h1></div><div class="txt"><p>We slaan geen persoonsgegevens op als je een keuzehulp gebruikt. We tellen anoniem welke antwoorden en producten gekozen worden om de adviezen te verbeteren (geen cookies van ons, geen profielen). Klik je door naar bol, dan gelden daar de voorwaarden en cookies van bol. Laat je een e-mailadres achter (of meld je je aan met Google) voor de dagelijkse mail met keuzehulpen en aanbiedingen, dan gebruiken we dat alleen daarvoor; via Google ontvangen we alleen je naam en e-mailadres en we bewaren alleen het e-mailadres; afmelden kan met één klik in elke mail. Spreek je een verzoek in, dan bewaren we die opname maximaal 60 dagen om er een keuzehulp van te maken. Kom je via een advertentie, dan tellen we anoniem per advertentie of je de keuzehulp gebruikt. Zet je meldingen aan, dan bewaren we alleen het technische meldingsadres van je browser en welke keuzehulp (en antwoorden) je volgt, om je hooguit één keer per week te laten weten dat de prijs is gedaald, er een beter model is of de regels zijn veranderd. Uitzetten kan altijd in je browser; daarna verwijderen we het adres zodra een melding niet meer aankomt. Verantwoordelijke: ${esc(SITE.owner)}, bereikbaar <a href="https://wa.me/31655395630" rel="nofollow">via WhatsApp</a>.</p></div>`)); }
    if (!slug) return home(res, req);
    if (slug === 'deals') return dealsPage(req, res);
    const item = await getItem(slug, !!process.env.HJDK_TOKEN && url.searchParams.get('preview') === process.env.HJDK_TOKEN); if (!item) { { const G = await import('../lib/gappagina.js'); const gd = G.gapPagina('keuzehulp.best', slug); if (gd) { res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=600'); if (!gd.live) res.setHeader('x-robots-tag', 'noindex'); return res.status(200).send(G.gapPaginaHtml(gd, { mw: url.searchParams.get('mw') === '1' || (url.searchParams.get('mw') !== '0' && !!(await kv.get('kh:mw:aan').catch(() => null))) })); } } /* gap-pagina's met eigen inhoud (data/gap-paginas.json, 2 dec 2026); een bestaande keuzehulp op hetzelfde adres gaat voor */ res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(404).send(shell('Niet gevonden', '', '<div class="hero"><h1>Deze keuzehulp bestaat (nog) niet</h1><p><a href="/keuzehulp">Bekijk alle keuzehulpen →</a></p></div>')); }
    { const KWL = await import('../lib/kwaliteit.js'); const all0 = await allItems(); const op0 = await KWL.opruimen('kz', item.slug, url.searchParams, s => all0.some(i => i.slug === s)); // opschonen 27 nov 2026 (lib/kwaliteit.js)
      if (op0 && op0.code === 301) { res.setHeader('location', '/' + op0.naar); res.setHeader('cache-control', 'public, max-age=3600'); return res.status(301).end(); }
      if (op0) { res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('x-robots-tag', 'noindex'); res.setHeader('cache-control', 'public, max-age=3600'); return res.status(410).send(shell('Opgeheven', '', '<div class="hero"><h1>Deze keuzehulp is opgeheven</h1><p><a href="/keuzehulp">Bekijk alle keuzehulpen →</a></p></div>')); } }
    { const G = await import('../lib/gappagina.js'); const GB = await G.besluitVoor('kz', item.slug, url.searchParams).catch(() => null); // opschoonlijst uitgevoerd (taak piyogr 3 dec 2026): gap-pagina, 301 naar de gap-pagina of noindex (niet weg)
      if (GB && GB.code === 301) { res.setHeader('location', GB.naar); res.setHeader('cache-control', 'public, max-age=3600'); return res.status(301).end(); }
      if (GB && GB.noindex) res.setHeader('x-robots-tag', 'noindex'); req.__gap = GB; }
    return page(item, res, req);
  } catch (e) { return res.status(500).json({ ok: false, error: String(e && e.message || e).slice(0, 200) }); }
}
