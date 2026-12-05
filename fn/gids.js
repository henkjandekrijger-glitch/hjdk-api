// gids.kadoly.com: keuzehulpen van Kadoly zelf, voor zoekers in Google en AI-assistenten (Henkjan 30 okt 2026: "We gaan Kadoly.help maken
// en daar keuzehulpen maken voor alle content van Kadoly ... de long game om te verkopen via SEO en LLM ... Dit is ons LAB ook voor Kadoly";
// op de vraag waar: "gids.kadoly.com"). Plan en werkwijze: OVERDRACHT-KADOLY-GIDS.md.
// Regels: eerst de lijst met prijs en levertijd van vandaag, de keuzehulp als knop eronder; per product een eerlijke beperking; afraden alleen
// op harde feiten (maat, onderdelen, levertijd tegenover een deadline), want we hebben de producten niet zelf vastgehad (Henkjan: nog niet
// zelf bestellen). Alles wat AI moet kunnen citeren staat in de HTML. Geen gedachtestreepjes. Prijzen live uit de shopcatalogus.
// Kliks naar de shop gaan via /naar/<pid> (fn/shop.js op=gidsuit): Clickmind meet de keten tot betaald per gids.
import { catalogusInhoud, normaliseerGidsProduct } from '../lib/gids-catalogus.js';
import { gidsIndexPlan } from '../lib/gids-indexnow.js';
import { gidsOntdekking, productBestemming } from '../lib/gids-ontdekking.js';
import * as GC from '../lib/groepscadeau.js'; // groepscadeaus per moment (21 nov 2026), live pagina's op /<slug>, groepslinks op /samen/<id>
import { kv } from '../lib/db.js';
import { funnelStap, funnelStand, funnelHtml, fnIdUitCookie, isFnBot, bronVan, FN_JS } from '../lib/funnel.js'; // funnel per persoon (18 nov 2026)
import { lookNieuw } from '../lib/look.js';
import { LEESHOEK, LEESHOEK_CONTROLE, TAFELLAMP_GIDS, leeshoekAanbod, leeshoekPagina, leeshoekProefLink } from '../lib/kadoly-leeshoek.js';
import { GIDSEN, GIDS_IDS, vulPids } from '../lib/gidsen-kadoly.js';
import { RITUEEL, ritueelTekst } from '../lib/gids-ritueel.js';
import * as ZGS from '../lib/gidsen-zoek.js'; // zoekgidsen in kadoly.com-design (lib/gids-shop.js), live sinds 28 nov 2026 op Henkjans ja
// 1 dec 2026 (Henkjan: "Nee gids is niet goed . Ik heb niew format met meteen direct kopen erbij . Vind dat formaat en maak de rest oook zo ."):
// elke productgids (behalve home staging) rendert in het kadoly.com-format van lib/gids-shop.js: eerste keus als koopblok met Nu kopen naar de kassa.
const SHOP_FORMAT = new Set(GIDS_IDS.filter(s => GIDSEN[s] && !GIDSEN[s].homestaging && ((GIDSEN[s].keuze || []).length || GIDSEN[s].radar)));
const ZOEK_LIVE = new Set([...Object.keys(RITUEEL), ...ZGS.NIEUW_SLUGS, ...ZGS.BOL_SLUGS, ...Object.keys(ZGS.SCHERP), ...SHOP_FORMAT]); const ZOEK_NIEUW = [...ZGS.NIEUW_SLUGS, ...ZGS.BOL_SLUGS];
import { TV_PAD, TV_TITEL, TV_MEUBELS, tvPagina, tvLd, tvLlms, tvKern } from '../lib/tvrekenhulp.js';
import { alleVan } from '../lib/gidsen-alle.js'; // alles van een soort onder de keuze (10 nov 2026)
import { berichten, HAIKU } from '../lib/ai.js';
import { createHash } from 'node:crypto';
import { ONDERZOEK, BRONNEN, ONDERZOEK_DAG, onderwerpDag, bronnenHtml, adviesBlok, bronLink, nieuwProductAdvies, leveringsBeperking, aanbevelingToegestaan, dekking, onderzoekHub, onderzoekPagina, onderzoekTekst } from '../lib/gids-onderzoek.js';
import { bronScript, groeiRonde, groeiStand, groeiHtml, actueleAiStand } from '../lib/gids-groei.js';
import { BINNENKORT, BINNENKORT_SLUGS, bkInhoud, bkJsonLd, bkLlms, bkIndex } from '../lib/binnenkort.js'; // nog niet leverbare onderwerpen met vraag (25 nov 2026)
import * as NB from '../lib/kadoly-nieuws.js'; // aanmelding mail en meldingen (2 nov 2026)
import * as RED from '../lib/kadoly-redactie.js'; // redactie: elke dag een artikel (19 nov 2026)
import * as LG from '../lib/gids-llmgat.js'; // AI-gaten cadeauvragen, schakelaar uit tot Henkjans ja (27 nov 2026, taak o9w904)
import * as GB from '../lib/gidsbeeld.js'; // hoofdbeeld per pagina, ook voor Google Afbeeldingen (25 nov 2026)
import * as OT from '../lib/kadoly-optijd.js'; // Op tijd voor kerst: laatste besteldag per leverancier en de balk op elke pagina (3 dec 2026, taak vlarhi)
import * as BR from '../lib/kadoly-besteldag-regel.js'; // vaste regel naar het besteldagartikel op de 20 best bezochte gidsen en de home (5 dec 2026, OnO zx3fot)
import * as KCAT from '../lib/kadoly-kerstcat.js'; // categoriepagina's met de meeste kerstvraag, /categorie/<slug> (2 dec 2026, taak dkbsio)
import { kzuxBlok } from '../lib/kzux.js'; // de lerende chat van de keuzehulpen, geleend (19 nov 2026)

const HOST = 'https://gids.kadoly.com';
export const ACC = { acc: '#1D9BF0', acc2: '#E8F4FD', accD: '#60A5FA', acc2D: '#13202E' }; // Kadoly-blauw (30 okt, Henkjan: "Neem design van Kadoly over"; uitgelezen met op=stijl)
const WA = '31655395630'; // WhatsApp van Henkjan voor dringende vragen (30 okt: "Kan escaleren naar mij +31655395630 whatsapp als dringende vragen over iets"); staat ook in de voet van kadoly.com
const N = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const euro = v => '€' + N(v).toFixed(2).replace('.', ',');
const isBot = ua => /bot|crawl|spider|slurp|headless|preview|facebookexternalhit|python|curl|wget|monitor|lighthouse|pingdom/i.test(String(ua || ''));
const DAG = () => new Date().toISOString().slice(0, 10);
const INDEXNOW_KEY = '9eed19b173ae0446f4f8e9d13ef50c6d'; // IndexNow-sleutel van gids.kadoly.com (staat ook als bestand op /9eed19b173ae0446f4f8e9d13ef50c6d.txt)
const AIBOT = /(GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User|Google-Extended|Googlebot|bingbot|Applebot|CCBot|meta-externalagent|Bytespider|DuckAssistBot|YandexBot)/i;
// lerende volgorde (30 okt, Henkjan: "maak wat je neerzet helemaal lerend"): kliks per product (gk:p:<gids>, via /naar) tegen weergaven (_v, via het baken)
async function geleerd(slug) { try { const a = await kv.raw(['HGETALL', 'gk:p:' + slug]); const o = {}; if (Array.isArray(a)) for (let i = 0; i + 1 < a.length; i += 2) o[a[i]] = N(a[i + 1]); return o; } catch (e) { return {}; } }
async function telBot(ua, waar) { const m = String(ua || '').match(AIBOT); if (!m) return; try { const k = 'gk:d:' + DAG(); await kv.raw(['HINCRBY', k, '_bot|' + m[1].toLowerCase() + '|' + waar, '1']); await kv.raw(['EXPIRE', k, String(60 * 86400)]); } catch (e) {} }

let CAT = null, CAT_AT = 0, META = '', META_AT = 0; // META: Search Console-verificatie (gk:gscmeta, gezet door /api/gsc?op=verifieer&methode=META)
async function catalogus() {
  if (CAT && Date.now() - CAT_AT < 300000) return CAT;
  let c = null; try { c = await kv.get('hjdk:shop:cat'); } catch (e) {}
  const m = {}; const ruw = (c && c.items) || []; const dubbel = new Set(); for (const i of ruw) { if (m[i.id]) dubbel.add(i.id); m[i.id] = normaliseerGidsProduct(i); } CAT_BRON = { records:ruw.length, uniekeIds:Object.keys(m).length, dubbeleIds:[...dubbel], gecorrigeerdeRubrieken:Object.values(m).filter(i=>i.bronRubriek).length };
  try { vulPids(m); } catch (e) {} // keuzes met zoek (nieuwe Droppery-producten zonder vaste id) krijgen hun shop-id op titel (18 nov)
  // 18 nov: een gids zonder één leverbaar product (bijv. de 3D-puzzels en windspinners die uit de shop zijn) verdwijnt uit lijsten, sitemap en llms en geeft 410; bij een lege of kapotte catalogus blijven alle gidsen staan
  try { (await import('../lib/gidsen-radar.js')).vulRadar(GIDSEN, m, { thuis, leverDatum, nlDatum, mag: aanbevelingToegestaan }); } catch (e) { console.error('radar-gidsen', String(e.message).slice(0, 120)); } // 1 dec 2026: keuzes van de Demand Radar-gidsen
  LEVEND = Object.keys(m).length >= 50 ? new Set(GIDS_IDS.filter(id => (GIDSEN[id].keuze || []).some(k => m[k.pid] && m[k.pid].vr !== false))) : null;
  CAT = m; CAT_AT = Date.now(); return m;
}
let CAT_BRON = null;
let FOTO = null, FOTO_AT = 0; // foto's per gidsproduct (lib/gids-fotos.js), 10 min onthouden
async function fotoMap() { if (FOTO && Date.now() - FOTO_AT < 600000) return FOTO; try { FOTO = (await kv.get('gk:fotos')) || {}; } catch (e) { FOTO = FOTO || {}; } FOTO_AT = Date.now(); return FOTO; }
const gidsPids = () => [...new Set(GIDS_IDS.flatMap(id => (GIDSEN[id].keuze || []).map(k => k.pid)).filter(Boolean))];
let LG_AAN = false, LG_AT = 0; // kv-vlag gk:llmgat:aan, 60 s onthouden; zonder kv of bij een fout: uit
async function llmGatAan() { if (Date.now() - LG_AT < 60000) return LG_AAN; try { const v = await kv.get(LG.VLAG); LG_AAN = v === true || v === 1 || v === '1'; } catch (e) { LG_AAN = false; } LG_AT = Date.now(); return LG_AAN; }
let LEVEND = null;
const BK_OPEN = () => BINNENKORT_SLUGS.filter(x => !GIDSEN[x]); // binnenkort-pagina's zonder gewone gids (25 nov 2026)
const LEVENDE = () => GIDS_IDS.filter(id => !LEVEND || LEVEND.has(id));
const INDEXBAAR = () => LEVENDE().filter(id => !GIDSEN[id].noindex); // 1 dec 2026: radargidsen met dubbele keuze (noindex) niet in sitemap, llms of op de home
const thuis = i => Math.round((N(i.p) + (i.fs ? 0 : N(i.vk))) * 100) / 100;
const leverDatum = lt => { const d = new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' }) + 'T12:00:00Z'); let n = Math.max(1, N(lt) || 5); while (n > 0) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) n--; } return d; };
const nlDatum = d => d.toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long' });

// teller per gids per dag in één hash (klein: de database is krap)
// fotoproef (lib/gids-fotos.js): f-a/f-b = bekeken, -k = naar de kassa. Beslissen zodra er 100 bekeken per arm zijn en P(b beter) > 90% of < 10%.
async function fotoKans() {
  const s = { a: [0, 0, 0], b: [0, 0, 0] };
  for (let d = 0; d < 14; d++) { let h = null; try { h = await kv.raw(['HGETALL', 'gk:d:' + new Date(Date.now() - d * 864e5).toISOString().slice(0, 10)]); } catch (e) {} if (!h) continue; const L = Array.isArray(h) ? h : Object.entries(h).flat();
    for (let i = 0; i < L.length; i += 2) { const m = String(L[i]).match(/\|f-([ab])(-[ks])?$/); if (!m) continue; s[m[1]][m[2] === '-k' ? 1 : m[2] === '-s' ? 2 : 0] += Number(L[i + 1]) || 0; } }
  const g = (k, th) => { let x = 0; for (let i = 0; i < k; i++) x -= Math.log(Math.random()); return x * th; }; // gamma met geheel getal k
  const beta = (a, b) => { const x = g(a, 1), y = g(b, 1); return x / (x + y); };
  let win = 0; const n = 2000; for (let i = 0; i < n; i++) if (beta(s.b[1] + 1, Math.max(1, s.b[0] - s.b[1]) + 1) > beta(s.a[1] + 1, Math.max(1, s.a[0] - s.a[1]) + 1)) win++;
  const p = win / n, genoeg = s.a[0] >= 100 && s.b[0] >= 100;
  return { a: { bekeken: s.a[0], kassa: s.a[1], geveegd: s.a[2] }, b: { bekeken: s.b[0], kassa: s.b[1], geveegd: s.b[2] }, kansBBeter: Math.round(p * 100) / 100,
    uitslag: genoeg && p > 0.9 ? 'b wint (sfeerfoto voorop)' : genoeg && p < 0.1 ? 'a wint (productfoto voorop)' : 'nog open', aandeelB: Math.min(0.9, Math.max(0.1, p)) };
}
async function tel(slug, soort) { try { const k = 'gk:d:' + DAG(); await kv.raw(['HINCRBY', k, slug + '|' + soort, '1']); await kv.raw(['EXPIRE', k, String(60 * 86400)]); } catch (e) {} }

function ldJson(g, items, A) {
  const org = { '@type': 'Organization', '@id': HOST + '/#org', name: 'Kadoly', url: 'https://kadoly.com' };
  const lijst = { '@type': 'ItemList', name: g.h1, itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Product', name: x.naam, image: x.img || undefined, brand: x.merk ? { '@type': 'Brand', name: x.merk } : undefined, description: x.waarom, offers: { '@type': 'Offer', price: (N(x.prijs) + N(x.verzending)).toFixed(2), priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: 'https://kadoly.com/product/' + x.pid, shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: '0.00', currency: 'EUR' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'NL' } } } } })) };
  const faq = g.faq && g.faq.length ? { '@type': 'FAQPage', mainEntity: g.faq.map(f => ({ '@type': 'Question', name: f.v, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null;
  const kruim = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kadoly gids', item: HOST + '/' }, { '@type': 'ListItem', position: 2, name: g.h1, item: HOST + '/' + g.slug }] };
  const art = { '@type': 'Article', headline: g.h1, dateModified: g.bijgewerkt, author: { '@id': HOST + '/#org' }, publisher: { '@id': HOST + '/#org' }, mainEntityOfPage: HOST + '/' + g.slug, citation:g.bronnen?.map(id => BRONNEN[id]?.url).filter(Boolean) };
  // Per gids uitrollen: bestaande vergelijkbare proef-/controlepagina's blijven gelijk.
  const schemaAlle = A && (g.alleSchemaVolledig ? A.groepen.flatMap(gr => gr.items) : A.lijst.slice(0, 50));
  const alleL = A && A.n ? { '@type': 'ItemList', name: A.def.kop + ' bij Kadoly', numberOfItems: g.alleSchemaVolledig ? schemaAlle.length : A.totaal, itemListElement: schemaAlle.map((i, k) => ({ '@type': 'ListItem', position: k + 1, name: i.t, url: 'https://kadoly.com/product/' + i.id })) } : null;
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [org, art, kruim, lijst, alleL, faq].filter(Boolean) }).replace(/</g, '\\u003c');
}

const KAD = 'html{--prim:#111827;--on-prim:#fff;--link:#2563EB;--nav:hsla(0,0%,100%,.86);--veld:rgba(15,23,42,.05);--sh:0 16px 40px -12px rgba(15,23,42,.22),0 2px 6px rgba(15,23,42,.06)}';
const KAD_D = '--ink:#F3F4F6;--ink-2:#F3F4F6;--ink-3:#F3F4F6;--line:rgba(255,255,255,.1);--line-strong:rgba(255,255,255,.22);--bg:#0f1012;--bg-2:#17181c;--acc:#60A5FA;--acc-2:#13202E;--on-acc:#0f1012';
const KAD_D2 = '--prim:#F3F4F6;--on-prim:#0f172a;--link:#60A5FA;--nav:rgba(20,21,23,.86);--veld:hsla(0,0%,100%,.07);--sh:0 16px 40px -12px rgba(0,0,0,.6)';
export const CSS_KADOLY = `:root{--ink:#0B0D12;--ink-2:#0B0D12;--ink-3:#0B0D12;--line:#E6E8EB;--line-strong:#C9CED6;--bg:#fff;--bg-2:#F6F7F9;--acc:#1D9BF0;--acc-2:#E8F4FD;--on-acc:#fff}${KAD}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${KAD_D};${KAD_D2}}}:root[data-theme=dark]{${KAD_D};${KAD_D2}}
body{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.kn{position:sticky;top:0;z-index:20;background:var(--nav);-webkit-backdrop-filter:saturate(180%) blur(12px);backdrop-filter:saturate(180%) blur(12px);border-bottom:1px solid var(--line)}
.kn-in{max-width:72rem;margin:0 auto;padding:10px 16px;display:flex;align-items:center;gap:14px}.kn-merk{display:inline-flex;align-items:center;gap:8px;color:var(--ink);text-decoration:none;font-weight:700;font-size:1.125rem;letter-spacing:-.02em;flex:none}
.kn-gids{font-weight:600;color:var(--ink-3);font-size:.9375rem;border-left:1px solid var(--line);padding-left:9px;margin-left:1px}.kn-zoek{position:relative;flex:1;max-width:36rem;margin:0 auto}
.kn-zoek input{width:100%;height:44px;min-height:0;border:1px solid transparent;border-radius:12px;background:var(--veld);color:var(--ink);font:inherit;font-size:1rem;padding:0 14px 0 40px;outline:none;-webkit-appearance:none;appearance:none}
.kn-zoek input:focus{background:var(--bg);border-color:var(--acc);box-shadow:0 0 0 3px var(--acc-2)}.kn-zoek>svg{position:absolute;left:13px;top:13px;color:var(--ink-3);pointer-events:none}
.kn-shop{flex:none;color:var(--ink);text-decoration:none;font-weight:600;font-size:.9375rem;display:inline-flex;gap:7px;align-items:center}
@media(max-width:640px){.kn-in{flex-wrap:wrap;gap:10px}.kn-zoek{order:3;flex-basis:100%;max-width:none}.kn-shop{margin-left:auto}}
.kz{position:absolute;left:0;right:0;top:50px;background:var(--bg);border:1px solid var(--line);border-radius:12px;box-shadow:var(--sh);max-height:70vh;overflow:auto;padding:6px;z-index:25}.kz[hidden]{display:none}
.kzr{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;padding:8px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:.9375rem;line-height:1.3}.kzr:hover,.kzr:focus{background:var(--bg-2);outline:none}
.kzr img{width:44px;height:44px;object-fit:cover;border-radius:8px;background:var(--bg-2)}.kzr b{font-weight:700;white-space:nowrap}.kzg{display:block;padding:9px 8px;border-radius:8px;color:var(--ink);text-decoration:none;font-weight:600;font-size:.9375rem}.kzg:hover{background:var(--bg-2)}
.kzk{font-size:.6875rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);padding:8px 8px 4px;font-weight:600}.kzv{width:100%;text-align:left;border:0;background:var(--acc-2);color:var(--ink);border-radius:10px;padding:12px;font:inherit;font-weight:600;cursor:pointer;margin:6px 0 0}
.kc{position:fixed;right:16px;bottom:16px;width:min(26rem,calc(100vw - 32px));height:min(38rem,calc(100vh - 32px));display:flex;flex-direction:column;background:var(--bg);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);z-index:40}.kc[hidden]{display:none}
.kc-kop{display:flex;align-items:center;gap:9px;padding:12px 14px;border-bottom:1px solid var(--line);font-weight:700}.kc-kop small{display:block;font-weight:400;color:var(--ink-3);font-size:.75rem}.kc-kop button{margin-left:auto;border:0;background:none;font-size:1.5rem;line-height:1;cursor:pointer;color:var(--ink-2);padding:4px 6px}
.kc-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}.kc-m{max-width:90%;padding:10px 12px;border-radius:14px;font-size:.9375rem;line-height:1.5;white-space:pre-wrap}.kc-u{align-self:flex-end;background:var(--prim);color:var(--on-prim);border-bottom-right-radius:4px}.kc-a{align-self:flex-start;background:var(--bg-2);border-bottom-left-radius:4px}
.kc-p{display:grid;grid-template-columns:48px 1fr;gap:10px;align-items:center;margin:8px 0 0;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);text-decoration:none;font-size:.875rem;line-height:1.35;white-space:normal}.kc-p img{width:48px;height:48px;border-radius:8px;object-fit:cover}
.kc-wa{display:inline-flex;align-items:center;gap:8px;margin:10px 0 0;background:#25D366;color:#fff;border-radius:12px;padding:10px 14px;font-weight:700;text-decoration:none;white-space:normal}.kc-in{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}
.kc-in input{flex:1;min-width:0;height:44px;min-height:0;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-size:1rem;padding:0 12px}.kc-in button{height:44px;border:0;border-radius:12px;background:var(--prim);color:var(--on-prim);font:inherit;font-weight:700;padding:0 16px;cursor:pointer}
.kc-voet{font-size:.75rem;color:var(--ink-3);padding:0 14px 10px}.kc-voet a{color:var(--ink-3)}@media(max-width:640px){.kc{right:0;left:0;bottom:0;width:100%;height:88vh;border-radius:16px 16px 0 0}}
.kv{border-top:1px solid var(--line);margin:48px 0 0;padding:28px 0 40px;font-size:.875rem;color:var(--ink-3)}.kv-in{max-width:72rem;margin:0 auto;padding:0 16px}.kv-cols{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:22px}.kv-h{font-weight:700;color:var(--ink);margin:0 0 8px}.kv a{display:block;color:var(--ink-2);text-decoration:none;margin:0 0 6px}.kv a:hover{color:var(--ink)}
.kv-merk{display:flex;align-items:center;gap:8px;font-weight:700;color:var(--ink);font-size:1rem}.kv-pay{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:12px 0 0;font-size:.75rem}.kv-pay img,.kv-pay svg{display:block;height:18px;width:auto}.kv-onder{border-top:1px solid var(--line);margin:22px 0 0;padding:16px 0 0;display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:space-between}.kv-onder a{display:inline;margin:0}.kv-legal{display:flex;flex-wrap:wrap;gap:14px}
@media(max-width:720px){.kv-cols{grid-template-columns:1fr 1fr}}`;
// opmaak van de gidsen: outname.now (Henkjan 30 okt: "betere kadoly opmaak meer LLM optimised bijv looks van outname.now met de plusjes"), in Kadoly-kleuren
export const CSS_GIDS = `main.wrap{padding-top:34px}.wrap{max-width:820px}.meta{opacity:1;font-size:16px;margin:0 0 22px}.kicker{color:var(--ink)}.kicker .live-dot{background:var(--acc)}
.btn{border-radius:999px;font-weight:600;font-size:17px;padding:13px 22px}.btn.knop{background:var(--prim);border-color:var(--prim);color:var(--on-prim)}.btn.deel{background:transparent;border:1px solid var(--line-strong);color:var(--ink)}
.toc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}.toc a{border:1px solid var(--line);border-radius:999px;padding:6px 14px;font-size:16px;text-decoration:none!important}.toc a:hover{border-color:var(--acc)}
.pk{display:grid;grid-template-columns:120px 1fr;gap:20px;border:1px solid var(--line);border-radius:16px;padding:20px;margin:0 0 14px;background:var(--bg)}.pk-img img{width:120px;height:120px;object-fit:cover;border-radius:12px;background:var(--bg-2);display:block}
.pk h3{margin:2px 0 6px;font-size:20px}.pk p{margin:0 0 10px}.pk-lab{font-size:16px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:center;gap:10px}.pk-nr{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--acc-2);font-size:14px;letter-spacing:0}
.pk-prijs b{font-size:20px}.pk-dag{white-space:nowrap}.pk-let{border-left:3px solid var(--acc);padding:2px 0 2px 12px}.pk .btn{margin:4px 0 0}
dl.rows{margin:0 0 8px;border-top:1px solid var(--line)}dl.rows .r{display:grid;grid-template-columns:minmax(10rem,15rem) 1fr;gap:18px;border-bottom:1px solid var(--line);padding:16px 0}dl.rows dt{font-weight:600}dl.rows dd{margin:0}
.q{margin:32px 0 0}.q fieldset{border:0;padding:0;margin:0 0 18px}.q legend{font-weight:600;margin:0 0 10px;padding:0}.q .opt{position:relative;display:inline-flex;align-items:center}.q .opt input{position:absolute;opacity:0;pointer-events:none}.q .opt:has(input:checked){background:var(--prim);border-color:var(--prim);color:var(--on-prim);font-weight:600}.q .opt:has(input:focus-visible){box-shadow:0 0 0 3px var(--acc-2)}.uitkomst{margin:16px 0 0}.uitkomst:empty{display:none}
details.faq{padding:18px 0}details.faq summary{display:flex;justify-content:space-between;align-items:flex-start;gap:18px}details.faq summary::after{content:"+";flex:none;font-size:28px;line-height:.9;font-weight:300;color:var(--ink);transition:transform .2s}details.faq[open] summary::after{transform:rotate(45deg)}details.faq .a p{margin:10px 0 0}
.kh .opt.on{background:var(--prim);border-color:var(--prim);color:var(--on-prim)}.kh h2{font-size:20px;margin:24px 0 10px}.kh>h2:first-child{margin-top:0}.opt .tel{font-size:inherit;font-weight:400;margin-left:7px}.kh .pk{margin-top:14px}.cards a.card{text-decoration:none!important}.card .cat{opacity:1}
.rg{display:grid;gap:14px;grid-template-columns:repeat(3,minmax(0,1fr));margin:18px 0 0}.rk{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:16px;padding:14px;text-decoration:none!important;color:var(--ink)}.rk:hover{border-color:var(--acc)}.rk-img{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 0 6px}.rk-img img,.rk-img i{width:100%;height:auto;min-width:0;aspect-ratio:1;object-fit:cover;border-radius:10px;background:var(--bg-2);display:block}.rk h3{margin:0;font-size:20px}.rk p{margin:0;font-size:16px}
.pg{display:grid;gap:14px;grid-template-columns:repeat(4,minmax(0,1fr));margin:14px 0 8px}.mk{display:flex;flex-direction:column;gap:3px;text-decoration:none!important;color:var(--ink);font-size:16px;line-height:1.35}.mk img,.mk-leeg{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;background:var(--bg-2);display:block;margin:0 0 6px;border:1px solid var(--line)}.mk:hover img{border-color:var(--acc)}.mk-n{font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mk-p b{font-size:18px}.tel{font-weight:400;font-size:18px}
@media(max-width:820px){.rg{grid-template-columns:repeat(2,minmax(0,1fr))}.pg{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:480px){.rg{grid-template-columns:1fr}}
@media(max-width:640px){.pk{grid-template-columns:84px 1fr;gap:14px;padding:16px}.pk-img img{width:84px;height:84px}dl.rows .r{grid-template-columns:1fr;gap:4px}}`;

// Look van sealedintent.com (19 nov 2026, Henkjan: "Die gids ziet er niet uit pak de sealedintent.com look en voer hier door en ook op onderliggende
// paginas"): zwart op wit, geen blauw, geen schaduwen, één smalle kolom, rustige kop en voet in één regel. Alleen hier (niet in CSS_KADOLY, dat
// ook Curady gebruikt), als laatste laag zodat het overal wint. Altijd licht, zoals sealedintent.
const SI_VARS = '--ink:#111113;--ink-2:#111113;--ink-3:#111113;--line:#E5E7EB;--line-strong:#111113;--bg:#fff;--bg-2:#F3F4F6;--acc:#111113;--acc-2:#F3F4F6;--on-acc:#fff;--prim:#111113;--on-prim:#fff;--link:#111113;--veld:#F3F4F6;--nav:#fff;--sh:none;color-scheme:light';
export const CSS_SI = `:root,:root:not([data-theme=light]),:root[data-theme=dark]{${SI_VARS}}@media (prefers-color-scheme:dark){:root,:root:not([data-theme=light]),:root[data-theme=dark]{${SI_VARS}}}
html,body{background:#fff;color:var(--ink)}body{font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;-webkit-font-smoothing:antialiased}
main.wrap{max-width:680px;margin:0 auto;padding:44px 26px 0}main.wrap.wrap{max-width:680px}
main a{color:var(--ink)!important}main p a,main li>a,main dd a,main .meta a{text-decoration:underline!important;text-underline-offset:3px;text-decoration-thickness:1px}main a:hover{text-decoration-thickness:2px}
.si-top{border:0;background:#fff}.si-top-in{max-width:1040px;margin:0 auto;padding:22px 26px;display:flex;align-items:center;gap:22px}
.si-merk{display:flex;align-items:center;gap:10px;font-weight:700;font-size:20px;letter-spacing:-.02em;color:var(--ink);text-decoration:none}.si-merk span span{font-weight:400}.si-merk:hover{text-decoration:none}
.si-nav{margin-left:auto;display:flex;gap:18px;font-size:15px}.si-nav a{color:var(--ink);text-decoration:none}.si-nav a:hover{text-decoration:underline;text-underline-offset:3px}.si-nav a[aria-current]{font-weight:700}
.si-voet{border-top:1px solid var(--line);margin-top:72px}.si-voet div{max-width:680px;margin:0 auto;padding:18px 26px 26px;font-size:13px;line-height:1.6;display:flex;justify-content:space-between;gap:10px 16px;flex-wrap:wrap}.si-voet a{color:var(--ink);text-decoration:none}.si-voet a:hover{text-decoration:underline}.si-voet span{display:flex;gap:14px;flex-wrap:wrap}
h1{font-size:clamp(26px,3.6vw,32px)!important;line-height:1.15!important;letter-spacing:-.03em!important;font-weight:700;margin:0 0 10px!important;text-wrap:balance}
main h2{font-size:21px;line-height:1.25;letter-spacing:-.015em;font-weight:700;margin:52px 0 12px}main h3{font-size:17px;font-weight:700}
.kicker,.eb{font-size:13px!important;font-weight:600!important;letter-spacing:.06em!important;text-transform:uppercase;margin:0 0 14px!important;color:var(--ink)!important}.kicker .live-dot{display:none}
.crumbs{font-size:13px!important;margin:0 0 22px!important}.crumbs a{text-decoration:none!important}
.standfirst,.si-sub{font-size:17px!important;line-height:1.55;margin:0 0 30px}.meta{font-size:13px!important;margin:0 0 26px!important}
.answer{background:#F3F4F6!important;border:0!important;border-radius:12px!important;padding:18px 22px!important;margin:0 0 30px!important}
.toc{gap:8px!important;margin:0 0 6px!important}.toc a{border:1px solid var(--ink)!important;border-radius:999px!important;padding:6px 16px!important;font-size:15px!important;text-decoration:none!important}.toc a:hover{background:var(--ink);color:#fff!important}
.btn,.btn.knop{border-radius:999px!important;font-size:16px!important;font-weight:600!important;padding:11px 22px!important;box-shadow:none!important}.btn.knop{background:var(--ink)!important;border-color:var(--ink)!important;color:#fff!important;text-decoration:none!important}.btn.deel{background:#fff!important;border:1px solid var(--ink)!important;color:var(--ink)!important;text-decoration:none!important}
.pk{border:0!important;border-top:1px solid var(--line)!important;border-radius:0!important;padding:22px 0!important;margin:0!important;background:none!important}.pk:last-of-type{border-bottom:1px solid var(--line)!important}.pk-img img{border-radius:12px!important;background:#F3F4F6!important}.pk-nr{background:#F3F4F6!important}.pk-let{border-left:2px solid var(--ink)!important}.pk-lab{font-size:13px!important}
dl.rows .r{padding:14px 0!important}details.faq{border-top:1px solid var(--line);padding:16px 0!important}details.faq summary{font-weight:600}
.card,.rk,.nb,.mk img,.mk-leeg{box-shadow:none!important}.rk{border-radius:12px!important}.rk:hover,.mk:hover img{border-color:var(--ink)!important}
.si-l{margin:8px 0 0}.si-l a{display:flex;justify-content:space-between;gap:16px;border-top:1px solid var(--line);padding:15px 0;font-weight:600;text-decoration:none!important;line-height:1.4}.si-l a:last-child{border-bottom:1px solid var(--line)}.si-l a>i{flex:none;font-style:normal;font-weight:400}.si-l a small{display:block;font-weight:400;font-size:15px;margin-top:2px}.si-l a:hover{text-decoration:none}.si-l a:hover b{text-decoration:underline;text-underline-offset:3px}.si-l b{font-weight:600}.si-meer summary{cursor:pointer;font-weight:600;list-style:none;padding:15px 0;border-bottom:1px solid var(--line);text-decoration:underline;text-underline-offset:3px}.si-meer summary::-webkit-details-marker{display:none}.si-meer[open] summary{display:none}.si-meer .si-l{margin:0}.si-meer .si-l a:first-child{border-top:0}.crumbs,.crumbs a{color:var(--ink)!important}main .meta,main small,main .meta a{color:var(--ink)!important;opacity:1!important}.q .opt{border-radius:999px!important;border:1px solid var(--ink)!important}.q .opt:has(input:checked){background:var(--ink)!important;color:#fff!important}section.q{border:0!important;box-shadow:none!important;padding:0!important;background:none!important}
.si-sec{margin:64px 0 0}.si-sec .eb{margin:0 0 6px!important}
.nb{background:#F3F4F6!important;border:0!important;border-radius:16px!important;margin-top:72px!important}.nb-kick i{display:none!important}.nb-tr svg{stroke:var(--ink)}.nb-f input[type=email]{border-color:var(--ink)!important;border-radius:999px!important}.nb-f button{border-radius:999px!important}.nb-f input[type=email]:focus{outline:0!important;box-shadow:0 0 0 1px var(--ink)}
.nw-a,.nwl a{text-decoration:none!important}
#kx{margin:0 0 8px}.si-ant{padding:6px 22px!important}.si-ant-k{font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;margin:14px 0 4px!important}.si-keus a{display:grid;grid-template-columns:1fr auto;column-gap:14px;padding:12px 0;border-top:1px solid #E1E3E6;text-decoration:none!important}.si-keus a:first-child{border-top:0}.si-keus .l{grid-column:1;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}.si-keus b{grid-column:1;font-size:17px;line-height:1.35}.si-keus .p{grid-column:1;font-size:15px}.si-keus i{grid-column:2;grid-row:1/4;align-self:center;font-style:normal;font-size:18px}.si-keus a:hover b{text-decoration:underline;text-underline-offset:3px}.si-ant-v{font-size:14px!important;margin:4px 0 14px!important}.si-punt{padding-left:20px;margin:0 0 8px}.si-punt li{margin:0 0 8px;line-height:1.55}.kz-meta,p.kz-meta{color:var(--ink)!important;font-size:13px!important}.kz-meta a{color:var(--ink)!important}.answer.lead{font-size:17px!important;line-height:1.6!important;max-width:none}
@media(max-width:640px){.answer.lead,.answer.lead p{font-size:16px!important;line-height:1.55!important}.answer{padding:16px 18px!important}.si-top-in{padding:16px 18px;gap:14px}.si-nav{gap:14px;font-size:14px}main.wrap{padding:28px 18px 0}.si-voet div{padding:16px 18px 22px}.si-merk{font-size:18px}}`;
// Lerende modal op elke gidspagina (25 nov 2026, Henkjan: "Maak een extreem goed lerende modal die wijst op de chat. Wijst op de gidsen. Vraagt
// om email"): Clickmind cm.js met de modal kadolygids (lib/modalmotor.js MODALS), async na de pagina, en de shim window.cwVraag: de chatdeur van
// de modal opent de chat van de pagina (window.__kx.vraag, lib/kzux.js) met de vraag; staat er geen chat op de pagina, dan de zoekpagina.
const CM_GIDS = (pad, extra) => /cm\.js/.test(extra || '') ? '' : `<script src="https://go.kadoly.com/cm.js" data-site="kadolygids" data-modal="kadolygids" data-pt="${pad === '/' ? 'home' : /^\/(redactie|rubriek|categorie|zoek|nieuw)/.test(String(pad)) ? 'lijst' : 'gids'}" async></script>`;
const CW_SHIM = `<script>window.cwVraag=window.cwVraag||function(v){try{var k=document.getElementById('kx');if(window.__kx&&window.__kx.vraag){if(k)k.scrollIntoView({behavior:'smooth',block:'start'});window.__kx.vraag(String(v).slice(0,280));return}}catch(e){}location.href='/zoek?q='+encodeURIComponent(String(v).slice(0,160))};</script>`;
function kop(titel, besch, pad, extra, zoekQ) {
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titel)}</title><meta name="description" content="${esc(besch)}"><link rel="canonical" href="${HOST}${pad}">${META ? `<meta name="google-site-verification" content="${esc(META)}">` : ''}${extra && /name="robots"/.test(extra) ? '' : '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">'}<meta property="og:title" content="${esc(titel)}"><meta property="og:description" content="${esc(besch)}"><meta property="og:url" content="${HOST}${pad}"><meta property="og:type" content="article"><meta property="og:locale" content="nl_NL"><link rel="icon" type="image/svg+xml" href="https://cdn.kadoly.com/icon/shop/shop-mark.svg?v=1"><link rel="icon" type="image/png" sizes="32x32" href="https://cdn.kadoly.com/icon/shop/icon-32.png?v=1"><link rel="apple-touch-icon" sizes="180x180" href="https://cdn.kadoly.com/icon/shop/apple-180.png?v=1"><meta name="theme-color" content="#ffffff">${extra || ''}${CW_SHIM}${CM_GIDS(pad, extra)}<style>${lookNieuw(ACC)}${CSS_KADOLY}${CSS_GIDS}${NB.NB_CSS}${CSS_SI}</style></head><body>${SI_KOP(pad)}${OT.balkHtml(esc)}<main class="wrap">`;
}
// merkteken van kadoly.com zelf (kop van kadoly.com, 30 okt uitgelezen)
const MERK = s => `<svg width="${s}" height="${s}" viewBox="0 0 34 34" aria-hidden="true" focusable="false"><rect width="34" height="34" rx="9" fill="#1D9BF0"/><path d="M17 21l-7-8M17 21l7-8M13 14l-3-1 .6 3.1M23.4 16.1L24 13l-3 1" stroke="#D6ECFC" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M17 28V8M18.6 10.8L17 8l-1.6 2.8" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
const SHOPMERK = s => `<svg width="${s}" height="${s}" viewBox="0 0 34 34" aria-hidden="true" focusable="false"><rect width="34" height="34" rx="9" fill="#1D9BF0"/><path d="M9 13h14M19 9l4 4-4 4" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M25 21H11M15 25l-4-4 4-4" stroke="#D6ECFC" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
const KOPBALK = zq => `<header class="kn"><div class="kn-in"><a class="kn-merk" href="/" aria-label="Kadoly gids">${SHOPMERK(30)}<span>Kadoly</span><span class="kn-gids">Gids</span></a><form class="kn-zoek" role="search" action="/zoek" method="get" id="kf"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" name="q" id="kq" value="${esc(zq || '')}" placeholder="Zoek in Kadoly of stel een vraag" aria-label="Zoek in Kadoly of stel een vraag" autocomplete="off" maxlength="160" enterkeyhint="search" role="combobox" aria-expanded="false" aria-controls="kz"><div class="kz" id="kz" role="listbox" hidden></div></form><a class="kn-shop" href="https://kadoly.com/shop?utm_source=kadoly-gids&amp;utm_medium=gids&amp;utm_campaign=kop">${SHOPMERK(22)}<span>Shop</span></a></div></header>`;
// kop en voet in de sealedintent-look: merk links (zwart Kadoly-teken, "kadoly gids"), drie links rechts; voet in één regel
const SI_MERK = s => `<svg width="${s}" height="${s}" viewBox="0 0 34 34" aria-hidden="true" focusable="false"><rect width="34" height="34" rx="9" fill="#111113"/><path d="M9 13h14M19 9l4 4-4 4" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M25 21H11M15 25l-4-4 4-4" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
const SI_KOP = pad => { const nu = String(pad || ''); const l = [['/', 'Gidsen'], ['/redactie', 'Redactie'], ['https://kadoly.com/shop?utm_source=kadoly-gids&utm_medium=gids&utm_campaign=kop', 'Shop']]; return `<header class="si-top"><div class="si-top-in"><a class="si-merk" href="/" aria-label="Kadoly gids">${SI_MERK(26)}<span>kadoly<span> gids</span></span></a><nav class="si-nav" aria-label="Hoofdmenu">${l.map(([h, x]) => `<a href="${esc(h)}"${(h === '/' ? nu === '/' : h.startsWith('/') && nu.startsWith(h)) ? ' aria-current="page"' : ''}>${x}</a>`).join('')}</nav></div></header>`; };
const SI_VOET = `<footer class="si-voet"><div><span>© ${new Date().getFullYear()} Kadoly · ADSFAIR B.V. · KVK 60126035</span><span><a href="https://kadoly.com/shipping">Verzending</a><a href="https://kadoly.com/returns">Retour</a><a href="https://kadoly.com/privacy">Privacy</a><a href="https://wa.me/${WA}" rel="nofollow noopener">App Henkjan</a></span></div></footer>`;
const VOETBALK = `<footer class="kv"><div class="kv-in"><div class="kv-cols"><div><div class="kv-merk">${SHOPMERK(26)}Kadoly Shop</div><div class="kv-pay"><span>Veilig betalen met</span><img src="https://kadoly.com/img/icons/brands/ideal.svg" alt="iDEAL" width="24" height="22" loading="lazy"><img src="https://kadoly.com/img/icons/brands/paypal.png" alt="PayPal" width="62" height="15" loading="lazy" style="height:14px"><svg viewBox="0 0 38 24" width="32" height="20" role="img" aria-label="Mastercard"><circle cx="14" cy="12" r="9" fill="#EB001B"/><circle cx="24" cy="12" r="9" fill="#F79E1B"/><path d="M19 4.5a9 9 0 0 1 0 15 9 9 0 0 1 0-15z" fill="#FF5F00"/></svg></div></div>
<div><div class="kv-h">Kopen</div><a href="https://kadoly.com/shipping">Verzending en levering</a><a href="https://kadoly.com/returns">Retourneren</a><a href="https://kadoly.com/buyer-protection">Veilig kopen</a></div><div><div class="kv-h">Gids</div><a href="/">Alle gidsen</a><a href="#" data-kc>Stel een vraag</a><a href="/llms.txt">Voor AI-assistenten</a></div><div><div class="kv-h">Bedrijf</div><a href="https://kadoly.com/about">Over Kadoly Shop</a><a href="https://kadoly.com/help">Hulp en contact</a><a href="https://kadoly.com/review-policy">Reviewbeleid</a></div></div>
<div class="kv-onder"><span>© ${new Date().getFullYear()} Kadoly Shop · ADSFAIR B.V. · Albert Plesmanplein 20, 2805 AB Gouda · KVK 60126035 · <a href="mailto:henkjan@yoo.rs">henkjan@yoo.rs</a> · <a href="tel:+31655395630">+31 6 55 39 56 30</a></span><span class="kv-legal"><a href="https://kadoly.com/terms">Algemene voorwaarden</a><a href="https://kadoly.com/privacy">Privacybeleid</a><a href="https://kadoly.com/cookies">Cookiebeleid</a></span></div></div></footer>`;
const CHAT = `<section class="kc" id="kc" hidden aria-label="Vraag het Kadoly"><div class="kc-kop">${MERK(26)}<div>Kadoly hulp<small>Antwoord meteen, eerlijk advies</small></div><button type="button" id="kcx" aria-label="Sluiten">×</button></div><div class="kc-log" id="kcl" aria-live="polite"></div><form class="kc-in" id="kcf"><input id="kci" maxlength="400" placeholder="Stel je vraag" aria-label="Je vraag" autocomplete="off" enterkeyhint="send"><button type="submit">Stuur</button></form><div class="kc-voet">Dringend, bijvoorbeeld over een bestelling? <a id="kcw" href="https://wa.me/${WA}" target="_blank" rel="noopener nofollow">WhatsApp Henkjan van Kadoly</a></div></section>`;
// één script voor alle pagina's: armproef (productpagina of meteen afrekenen), zoeken die leert, chat met WhatsApp bij dringende vragen. Alles meet via /gidstel.
function hulpScript(slug, kans) {
  return `<script>(function(){var G=${JSON.stringify(slug)},KANS=${Number(kans) || 0.5},WA=${JSON.stringify(WA)};function t(x){try{navigator.sendBeacon('/gidstel?g='+encodeURIComponent(G)+'&s='+x)}catch(e){}}
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var arm;try{arm=localStorage.getItem('kg_arm')}catch(x){}if(arm!=='k'&&arm!=='p'){arm=Math.random()<KANS?'k':'p';try{localStorage.setItem('kg_arm',arm)}catch(x){}}
function naar(a){if(a.dataset.arm)return;a.dataset.arm=1;a.href+=(a.href.indexOf('?')<0?'?':'&')+'a='+arm;if(arm==='k'&&a.classList.contains('knop')&&/Bekijk bij Kadoly/.test(a.textContent))a.textContent='Bestellen bij Kadoly';}
document.querySelectorAll('a[href^="/naar/"]').forEach(naar);t('arm-'+arm);try{new MutationObserver(function(){document.querySelectorAll('a[href^="/naar/"]:not([data-arm])').forEach(naar)}).observe(document.body,{childList:true,subtree:true})}catch(x){}
var f=document.getElementById('kf'),q=document.getElementById('kq'),z=document.getElementById('kz'),tm,lt,laatst='',H='';
function dicht(){z.hidden=true;q.setAttribute('aria-expanded','false')}
function toon(d,v){var h='';if(d.producten&&d.producten.length){h+='<div class="kzk">Producten</div>';d.producten.forEach(function(p){h+='<a class="kzr" role="option" href="/naar/'+encodeURIComponent(p.pid)+'?g=zoek&b=zoek&h='+d.h+'" rel="nofollow"><img src="'+e(p.img)+'" alt="" loading="lazy" width="44" height="44"><span>'+e(p.naam)+'</span><b>'+e(p.prijsTekst)+'</b></a>'})}
if(d.gidsen&&d.gidsen.length){h+='<div class="kzk">Gidsen</div>';d.gidsen.forEach(function(g){h+='<a class="kzg" href="/'+e(g.slug)+'">'+e(g.h1)+'</a>'})}
if(!h)h='<div class="kzk">Niets gevonden in de winkel</div>';h+='<button type="button" class="kzv" id="kzv">Vraag het Kadoly: \\u201c'+e(v)+'\\u201d</button>';z.innerHTML=h;z.hidden=false;q.setAttribute('aria-expanded','true');z.querySelectorAll('a[href^="/naar/"]').forEach(naar);
document.getElementById('kzv').onclick=function(){dicht();open(v)};z.querySelectorAll('.kzr').forEach(function(a){a.addEventListener('click',function(){t('zoek-klik')})})}
q.addEventListener('input',function(){var v=q.value.trim();clearTimeout(tm);clearTimeout(lt);if(v.length<2){dicht();return}tm=setTimeout(function(){fetch('/zoek?f=json&q='+encodeURIComponent(v)).then(function(r){return r.json()}).then(function(d){if(q.value.trim()===v){H=d.h;toon(d,v)}}).catch(function(){})},180);
lt=setTimeout(function(){if(v!==laatst){laatst=v;fetch('/zoek?log=1&g='+encodeURIComponent(G)+'&q='+encodeURIComponent(v),{keepalive:true}).catch(function(){})}},1500)});
q.addEventListener('focus',function(){t('zoek-focus')});q.addEventListener('keydown',function(x){if(x.key==='Escape')dicht()});document.addEventListener('click',function(x){if(!f.contains(x.target))dicht()});
f.addEventListener('submit',function(x){x.preventDefault();var v=q.value.trim();if(v.length<2)return;dicht();open(v)});
var c=document.getElementById('kc'),l=document.getElementById('kcl'),ci=document.getElementById('kci'),hist=[],bezig=false;
function bel(r,html){var d=document.createElement('div');d.className='kc-m '+(r==='u'?'kc-u':'kc-a');d.innerHTML=html;l.appendChild(d);l.scrollTop=l.scrollHeight;return d}
function wa(v){return 'https://wa.me/'+WA+'?text='+encodeURIComponent('Hoi Kadoly, ik heb een vraag via de gids: '+v+' ('+location.href.split('?')[0]+')')}
function vraag(v){if(bezig||!v)return;bezig=true;hist.push({r:'u',t:v});bel('u',e(v));document.getElementById('kcw').href=wa(v);var w=bel('a','<span style="opacity:.6">Even kijken\\u2026</span>');t('chat-vraag');
fetch('/vraag',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({v:hist.slice(-8),p:G,a:arm})}).then(function(r){return r.json()}).then(function(d){var h=e(d.antwoord||'Dat weet ik niet zeker. Henkjan van Kadoly helpt je via WhatsApp.');
(d.producten||[]).forEach(function(p){h+='<a class="kc-p" href="/naar/'+encodeURIComponent(p.pid)+'?g='+encodeURIComponent(G.charAt(0)==='_'?'zoek':G)+'&b=chat" rel="nofollow"><img src="'+e(p.img)+'" alt="" loading="lazy"><span><b>'+e(p.naam)+'</b><br>'+e(p.prijsTekst)+(p.datum?' \\u00b7 in huis rond '+e(p.datum):'')+'</span></a>'});
if(d.dringend){h+='<a class="kc-wa" href="'+wa(v)+'" target="_blank" rel="noopener nofollow" data-wa>WhatsApp Henkjan van Kadoly</a>';t('chat-dringend')}
w.innerHTML=h;w.querySelectorAll('a[href^="/naar/"]').forEach(naar);w.querySelectorAll('.kc-p').forEach(function(a){a.addEventListener('click',function(){t('chat-klik')})});w.querySelectorAll('[data-wa]').forEach(function(a){a.addEventListener('click',function(){t('wa')})});hist.push({r:'a',t:d.antwoord||''});l.scrollTop=l.scrollHeight}).catch(function(){w.innerHTML='Dat lukte nu niet. <a href="'+wa(v)+'" target="_blank" rel="noopener nofollow">Stuur je vraag via WhatsApp</a>.'}).then(function(){bezig=false})}
function open(v){c.hidden=false;t('chat-open');if(!hist.length)bel('a','Hoi! Vertel wat je zoekt, dan help ik je kiezen. Ik zeg het ook eerlijk als iets niet past.');if(v)vraag(v);else ci.focus()}
document.getElementById('kcx').onclick=function(){c.hidden=true};document.getElementById('kcw').addEventListener('click',function(){t('wa')});
document.getElementById('kcf').addEventListener('submit',function(x){x.preventDefault();var v=ci.value.trim();ci.value='';vraag(v)});
document.querySelectorAll('[data-kc]').forEach(function(a){a.addEventListener('click',function(x){x.preventDefault();open('')})});})();</script>`;
}
// De chat (lib/kzux.js, geleend van de keuzehulpen) op elke pagina: staat hij nog niet in de pagina, dan zet VOET hem erbij en schuift de chat
// zichzelf direct onder de titel (kzux hoog()). o === false: de pagina heeft hem al zelf geplaatst.
const siRij = (href, titel, sub) => `<a href="${esc(href)}"><span><b>${esc(titel)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><i aria-hidden="true">→</i></a>`;
const HOME_VRAGEN = ['Cadeau onder 25 euro', 'Iets voor in huis', 'Sinterklaas voor een kind', 'Wanneer is het in huis?'];
function kadolyChat(g, o = {}) {
  const slug = o.slug || (g ? g.slug : 'vraag');
  const faq = o.faq || (g ? (g.faq || []).map(f => ({ q: f.v, a: f.a })) : []);
  return kzuxBlok({ taal: 'kadoly', site: 'kzuxkadoly', wie: o.wie, slug, term: o.term || (g ? g.h1.split(':')[0].replace(/\?$/, '') : ''), faq, vragen: o.vragen || (g ? null : HOME_VRAGEN), geenVolg: true, geenPillflow: !!o.geenPillflow, geenGeheugen: !!o.geenGeheugen, kop: o.kop || (g ? 'Vraag het Kadoly' : 'Wat zoek je?'), ph: o.ph || 'Of typ het hier' });
}
// e-mail uit de chat gaat naar de Kadoly-mail (lib/kadoly-nieuws.js, zelfde aanmelding als het blok onderaan, met bevestiging)
const CHATMAIL_JS = slug => `<script>(function(){var T0=Date.now();window.__cuMail=function(m){return fetch('/nieuws',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:m,website:'',waar:${JSON.stringify('chat-' + slug)},arm:'chat',ms:Date.now()-T0})}).then(function(r){return r.json()}).then(function(d){if(!d||!d.ok)throw d;return d})};document.querySelectorAll('[data-kc]').forEach(function(a){a.addEventListener('click',function(x){x.preventDefault();var i=document.getElementById('kxq'),k=document.getElementById('kx');if(k)k.scrollIntoView({behavior:'smooth',block:'start'});if(i)try{i.focus({preventScroll:true})}catch(e){}})})})();</script>`;
// armproef en meting van de knoppen naar de winkel (deel van het oude hulpscript, zonder zoekbalk en oude chat)
function armScript(slug, kans) {
  return `<script>(function(){var G=${JSON.stringify(slug)},KANS=${Number(kans) || 0.5};function t(x){try{navigator.sendBeacon('/gidstel?g='+encodeURIComponent(G)+'&s='+x)}catch(e){}}
var arm;try{arm=localStorage.getItem('kg_arm')}catch(x){}if(arm!=='k'&&arm!=='p'){arm=Math.random()<KANS?'k':'p';try{localStorage.setItem('kg_arm',arm)}catch(x){}}
function naar(a){if(a.dataset.arm)return;a.dataset.arm=1;a.href+=(a.href.indexOf('?')<0?'?':'&')+'a='+arm;if(arm==='k'&&a.classList.contains('knop')&&/Bekijk bij Kadoly/.test(a.textContent))a.textContent='Bestellen bij Kadoly';}
document.querySelectorAll('a[href^="/naar/"]').forEach(naar);t('arm-'+arm);try{new MutationObserver(function(){document.querySelectorAll('a[href^="/naar/"]:not([data-arm])').forEach(naar)}).observe(document.body,{childList:true,subtree:true})}catch(x){}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('#kx a[href^="/naar/"]');if(a)t('chat-klik')},true);})();</script>`;
}
const VOET = (g, kans, o) => `${o === false ? '' : kadolyChat(g, o || {})}${NB.blok(g ? g.slug : '_home', { mail: MAILK, info: NBI })}<p class="meta" style="margin-top:40px!important">Een gids van <a href="https://kadoly.com">Kadoly</a>, de webshop met producten van makers. Prijzen en levertijden komen elke paar minuten uit de winkel zelf${g ? ', laatst inhoudelijk bijgewerkt op ' + esc(g.bijgewerkt) : ''}. Wij verdienen aan een bestelling in onze eigen winkel; daarom staat bij elk product ook waarvoor het niet geschikt is.</p></main>${SI_VOET}${CHATMAIL_JS(g ? g.slug : 'home')}${armScript(g ? g.slug : '_home', kans)}${NB.NB_SCRIPT}${FN_JS(g ? g.slug : 'home')}</body></html>`;

// zoeken in de shopcatalogus en de gidsen (30 okt, Henkjan: "Zet er ook een zoek boven die alles leert en ook een chat kan worden").
// Leert: wat mensen aanklikken na een zoekvraag (gk:zk:<hash>) telt mee in de volgorde; elke vraag en vragen zonder uitkomst per dag in gk:zq:<dag>.
const STOP = new Set('de het een en of voor van met in op aan te je jij ik wil wat welke is zijn er om bij als dat die dit naar zoek zoeken mijn ons onze graag kan hoe iets ook leuk leuke mooi mooie goed goede'.split(' '));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const stam = w => w.length > 4 ? w.replace(/(tjes|tje|jes|je|en|s)$/, '') : w;
const woorden = s => [...new Set(norm(s).split(' ').filter(w => w.length > 1 && !STOP.has(w)))].slice(0, 8);
const qSleutel = ws => ws.slice().sort().join(' ').slice(0, 60);
const qHash = k => createHash('sha1').update(k).digest('hex').slice(0, 12);
let IDX = null, IDX_AT = -1;
async function index() { const cat = await catalogus(); if (IDX && IDX_AT === CAT_AT) return IDX; IDX = Object.values(cat).filter(i => i && i.vr !== false && i.t && i.id).map(i => ({ i, t: ' ' + norm(i.t) + ' ', m: ' ' + norm(i.b) + ' ', c: ' ' + norm((i.c || '') + ' ' + (i.s || '')) + ' ' })); IDX_AT = CAT_AT; return IDX; }
function score(x, ws) { let s = 0, hits = 0; for (const w of ws) { const st = stam(w); let h = 0; if (x.t.includes(' ' + w + ' ')) h = 3; else if (x.t.includes(' ' + w) || x.t.includes(' ' + st)) h = 2; else if (st.length > 3 && x.t.includes(st)) h = 1; if (x.m.includes(' ' + w)) h = Math.max(h, 2); if (x.c.includes(' ' + st)) h = Math.max(h, 1.2); if (h) hits++; s += h; } return hits ? s * (hits / ws.length) : 0; }
const prijsTekst = v => euro(v) + ' inclusief btw en verzending';
async function zoek(vraag, n = 8) {
  const ws = woorden(vraag); const k = qSleutel(ws); const h = qHash(k || '-'); if (!ws.length) return { ws, k, h, producten: [], gidsen: [] };
  const idx = await index(); let L = {}; try { const a = await kv.raw(['HGETALL', 'gk:zk:' + h]); if (Array.isArray(a)) for (let j = 0; j + 1 < a.length; j += 2) L[a[j]] = N(a[j + 1]); } catch (e) {}
  const lijst = []; for (const x of idx) { const s = score(x, ws); const l = N(L[x.i.id]); if (s > 0 || l > 0) lijst.push({ x, s: s + 1.6 * Math.log1p(l) + Math.min(0.4, N(x.i.f) / 60) }); }
  lijst.sort((a, b) => b.s - a.s);
  const producten = lijst.slice(0, n).map(({ x }) => ({ pid: x.i.id, naam: x.i.t, merk: x.i.b || '', prijs: thuis(x.i), prijsTekst: prijsTekst(thuis(x.i)), img: x.i.img || '', lt: N(x.i.lt) || 0, levering: leveringsBeperking(x.i), adviesHtml: bronLink(x.i), datum: !leveringsBeperking(x.i) && N(x.i.lt) ? nlDatum(leverDatum(x.i.lt)) : '' }));
  const gidsen = GIDS_IDS.map(id => GIDSEN[id]).map(g => { const t = ' ' + norm([g.h1, g.kicker, g.kort, g.keuze.map(c => c.naam || '').join(' ')].join(' ')) + ' '; let s = 0; for (const w of ws) if (t.includes(' ' + stam(w))) s++; return { g, s }; }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3).map(({ g }) => ({ slug: g.slug, h1: g.h1 }));
  return { ws, k, h, producten, gidsen };
}
async function logZoek(k, nul, g) { if (!k) return; try { const d = 'gk:zq:' + DAG(); await kv.raw(['HINCRBY', d, k, '1']); if (nul) await kv.raw(['HINCRBY', d, '0|' + k, '1']); await kv.raw(['EXPIRE', d, String(90 * 86400)]); } catch (e) {} await tel(g && (GIDSEN[g] || g === '_home') ? g : '_home', 'zoek'); }
async function zoekPagina(vraag, kans) { // zonder JavaScript: gewone uitkomstpagina (niet voor Google)
  const r = await zoek(vraag, 24);
  return kop('Zoeken: ' + vraag + ' | Kadoly gids', 'Zoeken in de winkel van Kadoly.', '/zoek', '<meta name="robots" content="noindex, follow">', vraag) + `<h1>Zoeken: ${esc(vraag)}</h1>${r.gidsen.length ? `<h2>Gidsen</h2><ul>${r.gidsen.map(g => `<li><a href="/${esc(g.slug)}">${esc(g.h1)}</a></li>`).join('')}</ul>` : ''}${r.producten.length ? `<h2>In de winkel</h2>` + r.producten.map(p => `<article class="pk"><a class="pk-img" href="/naar/${encodeURIComponent(p.pid)}?g=zoek&b=zoek&h=${r.h}" rel="nofollow">${p.img ? `<img src="${esc(p.img)}" width="120" height="120" alt="${esc(p.naam)}" loading="lazy">` : ''}</a><div><h3>${esc(p.naam)}</h3><p class="pk-prijs"><b>${esc(p.prijsTekst)}</b>${p.levering ? esc(p.levering) : ''}${p.datum ? ` · <span class="pk-dag">in huis rond ${esc(p.datum)}</span>` : ''}</p>${p.adviesHtml || ''}<a class="btn knop" href="/naar/${encodeURIComponent(p.pid)}?g=zoek&b=zoek&h=${r.h}" rel="nofollow">Bekijk bij Kadoly</a></div></article>`).join('') : '<p>Niets gevonden. <a href="#" data-kc>Stel je vraag</a>, dan zoeken we mee.</p>'}` + VOET(null, kans);
}

// chat: kort, eerlijk, alleen producten uit de winkel; dringend = WhatsApp naar Henkjan. Elke vraag gaat in gk:chat (alleen te lezen via de beschermde host).
const CHAT_SYS = `Je bent de hulp van Kadoly (kadoly.com), een Nederlandse webshop van ADSFAIR B.V. met producten van makers (wonen, hobby, keuken, beauty, kinderen, mode, tech en meer). Je helpt bezoekers van gids.kadoly.com kiezen en beantwoordt hun vragen.
Regels:
- Antwoord in de taal van de bezoeker (meestal Nederlands), kort: hoogstens 70 woorden, gewone woorden, vriendelijk en zeker. Geen gedachtestreepjes, geen opsommingstekens.
- Prijzen zijn alles inclusief (btw en verzending); noem nooit een apart verzendbedrag.
- Noem alleen producten uit KANDIDATEN en zet hun id in "producten" (hoogstens 3, beste eerst). Verzin geen eigenschappen die er niet staan (maat, materiaal, leeftijd): zeg dan dat het op de productpagina staat.
- Eerlijk: past niets, zeg dat en raad af of stel één vraag terug om beter te kiezen (voor wie, budget, gelegenheid). Prijzen zijn alles inclusief, ook btw en verzending; noem nooit een apart verzendbedrag. Levertijd: neem "in huis rond" letterlijk over uit de lijst, verander de dag niet. Producten met uitleg uit onze gids zijn door ons gekozen: gebruik die uitleg als ze passen.
- Bestelinfo die klopt: betalen met iDEAL, PayPal of creditcard, kopen zonder account; het merk verstuurt met track en trace; 14 dagen retour met retourlabel en het hele bedrag terug; bundelkorting 5% op 2 tot 20% op 6 producten. Mail: henkjan@yoo.rs.
- Zet "dringend" op true als: een bestelling niet aankomt, kapot of verkeerd is; er een probleem is met betalen of geld terug; iemand een klacht heeft; iemand een mens wil spreken; het om een grote of zakelijke bestelling gaat; of een cadeau zeker voor een vaste datum binnen moet zijn en de levertijd krap is. Zeg dan dat Henkjan van Kadoly via WhatsApp meteen helpt.
- Gaat de vraag niet over Kadoly of zijn producten: kort en vriendelijk terug naar waar je wel mee helpt.
Geef alleen JSON: {"antwoord":"...","producten":["oc_..."],"dringend":false,"onderwerp":"2 tot 4 woorden"}`;
// formulier (application/x-www-form-urlencoded) met herhaalde velden (o=...&o=...), ook als Vercel het al als object gaf
async function leesForm(req) { if (req.body && typeof req.body === 'object') return req.body; let s = typeof req.body === 'string' ? req.body : ''; if (!s) { try { for await (const c of req) { s += c; if (s.length > 20000) break; } } catch (e) {} }
  if (/^\s*\{/.test(s)) { try { return JSON.parse(s); } catch (e) { return {}; } } const u = new URLSearchParams(s), o = {}; for (const k of new Set(u.keys())) { const a = u.getAll(k); o[k] = a.length > 1 ? a : a[0]; } return o; }
async function leesBody(req) { if (req.body && typeof req.body === 'object') return req.body; if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } } let s = ''; try { for await (const c of req) { s += c; if (s.length > 20000) break; } } catch (e) {} try { return JSON.parse(s); } catch (e) { return {}; } }
async function chatAntwoord(req, oidc) {
  const b = await leesBody(req); const v = (Array.isArray(b.v) ? b.v : []).slice(-8).map(m => ({ r: m && m.r === 'a' ? 'a' : 'u', t: String((m && m.t) || '').replace(/\s+/g, ' ').trim().slice(0, 400) })).filter(m => m.t);
  const laatste = [...v].reverse().find(m => m.r === 'u'); if (!laatste) return { status: 400, j: { ok: false } };
  const p = String(b.p || '').replace(/[^a-z0-9_-]/g, '').slice(0, 60); const g = GIDSEN[p];
  let fz = null; if (!b.test) { const fid = fnIdUitCookie(req); if (fid && !isFnBot(req)) fz = await funnelStap(fid, 'vraag', p || 'gids'); } // funnel per persoon: een vraag in de chat = vergelijkt (18 nov)
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); const ik = 'gk:rl:' + qHash(ip + DAG());
  if (!b.test) try { const n = N(await kv.raw(['INCR', ik])); if (n === 1) await kv.raw(['EXPIRE', ik, '86400']); const tot = N(await kv.raw(['HINCRBY', 'gk:d:' + DAG(), 'chat|vraag', '1'])); await kv.raw(['EXPIRE', 'gk:d:' + DAG(), String(60 * 86400)]); if (n > 40 || tot > 2500) return { status: 200, j: { ok: true, antwoord: 'Ik krijg nu veel vragen. Henkjan van Kadoly helpt je graag via WhatsApp.', producten: [], dringend: true } }; } catch (e) {}
  const z1 = await zoek(laatste.t, 10); const z2 = v.length > 1 ? await zoek(v.filter(m => m.r === 'u').map(m => m.t).join(' '), 8) : { producten: [] };
  const cat = await catalogus(); const kand = new Map(); const soort = pid => { const i = cat[pid] || {}; return [i.c, i.s].filter(Boolean).join('/'); };
  if (g) for (const c of g.keuze) { const i = cat[c.pid]; if (i && i.vr !== false && aanbevelingToegestaan(i)) kand.set(c.pid, { pid: c.pid, naam: c.naam || i.t, merk: i.b || '', prijs: thuis(i), prijsTekst: prijsTekst(thuis(i)), img: i.img || '', lt: N(i.lt), datum: N(i.lt) ? nlDatum(leverDatum(i.lt)) : '', gids: c.label + ': ' + c.waarom + (c.beperking ? ' Let op: ' + c.beperking : '') }); } // de keuze van deze gids eerst, met onze uitleg
  for (const x of z1.producten.concat(z2.producten)) if (aanbevelingToegestaan(cat[x.pid]) && !kand.has(x.pid)) kand.set(x.pid, x);
  const lijst = [...kand.values()].slice(0, 18);
  const ctx = (fz && fz.f >= 4 ? 'BEZOEKER: staat op het punt te kopen (fase ' + fz.fase + '). Noem waar het past dat betalen in termijnen met Klarna kan en dat Henkjan via WhatsApp vragen beantwoordt.\n' : '') + 'VANDAAG: ' + nlDatum(new Date()) + '\nPAGINA: ' + (g ? g.h1 + '\nKORT ANTWOORD VAN DEZE GIDS: ' + g.kort : 'start van de gids') + '\nGIDSEN: ' + GIDS_IDS.map(id => GIDSEN[id].h1 + ' (' + HOST + '/' + id + ')').join('; ') +
    '\nKANDIDATEN (id | naam | merk | soort | prijs inclusief btw en verzending | in huis rond | uitleg uit onze gids):\n' + (lijst.length ? lijst.map(x => [x.pid, x.naam, x.merk || '-', soort(x.pid) || '-', euro(x.prijs), x.datum || 'zie product', x.gids || '-'].join(' | ')).join('\n') : '(geen passende producten gevonden)') +
    '\n\nGESPREK:\n' + v.map(m => (m.r === 'u' ? 'Bezoeker: ' : 'Kadoly: ') + m.t).join('\n');
  let out = { antwoord: '', producten: [], dringend: false, onderwerp: '' };
  try { const r = await berichten({ fn: 'gids-chat', model: HAIKU, system: CHAT_SYS, user: ctx, max: 500, oidc, timeout: 20000 }); const m = String(r.txt || '').match(/\{[\s\S]*\}/); if (m) out = Object.assign(out, JSON.parse(m[0])); } catch (e) { out.antwoord = 'Dat lukte nu even niet. Henkjan van Kadoly helpt je via WhatsApp.'; out.dringend = true; }
  const antwoord = String(out.antwoord || '').replace(/\s*[\u2014\u2013]\s*/g, ', ').slice(0, 700);
  const prods = (Array.isArray(out.producten) ? out.producten : []).map(id => kand.get(String(id))).filter(Boolean).slice(0, 3);
  const dringend = !!out.dringend; const onderwerp = norm(out.onderwerp).slice(0, 40);
  if (!b.test) try { await kv.raw(['LPUSH', 'gk:chat', JSON.stringify({ at: Date.now(), p: p || '_home', a: b.a === 'k' ? 'k' : 'p', v: laatste.t.slice(0, 300), ant: antwoord.slice(0, 300), d: dringend ? 1 : 0, o: onderwerp, pr: prods.map(x => x.pid) })]); await kv.raw(['LTRIM', 'gk:chat', '0', '1999']);
    const d = 'gk:zq:' + DAG(); if (onderwerp) await kv.raw(['HINCRBY', d, 'o|' + onderwerp, '1']); if (dringend) await kv.raw(['HINCRBY', 'gk:d:' + DAG(), 'chat|dringend', '1']); if (!prods.length) await kv.raw(['HINCRBY', 'gk:d:' + DAG(), 'chat|zonderproduct', '1']); await kv.raw(['EXPIRE', d, String(90 * 86400)]); } catch (e) {}
  return { status: 200, j: { ok: true, antwoord, producten: prods, dringend } };
}

// De lerende chat van de keuzehulpen op gids.kadoly.com (19 nov 2026, Henkjan: "gebruik de lerende chat die we nu in alle keuzehulpen aan het hangen zijn"
// en "Die lerende chat blijf je lenen van de keuzehulpen want die is dus totaal in beweging en wordt iedere dag beter"): lib/kzux.js en lib/kzchat.js met
// site 'kadoly'. Hier alleen wat Kadoly eigen is: welke pagina's de chat kent (chatItems) en het antwoord uit de winkel (kzKadoly), met producten,
// prijs inclusief btw en verzending en bezorgdag van vandaag. Heeft Kadoly niets wat past, dan zegt de chat dat en adviseert hij eerlijk wat je elders zoekt
// (Henkjan: "Je mag ook prima iets anders adviseren als wij het niet hebben").
export async function chatItems() {
  const l = [{ slug: 'vraag', pad: '/', term: 'iets van Kadoly', title: 'Kadoly gids', kort: 'Voorkant van de gids: zoek uit wat de bezoeker zoekt, voor wie en met welk budget, en noem de beste producten uit de winkel.' }];
  for (const id of LEVENDE()) { const g = GIDSEN[id]; l.push({ slug: id, pad: '/' + id, term: g.h1.split(':')[0], title: g.h1, kort: g.kort, faq: (g.faq || []).map(f => ({ q: f.v, a: f.a })) }); }
  try { for (const r of await rubrieken()) l.push({ slug: 'rubriek-' + r.c, pad: '/rubriek/' + r.c, term: r.naam.toLowerCase(), title: r.naam + ' bij Kadoly', kort: r.n + ' producten, ' + euro(r.min) + ' tot ' + euro(r.max) + ' inclusief btw en verzending.' }); } catch (e) {}
  for (const a of RED.nieuwsteEerst()) l.push({ slug: 'redactie-' + a.slug, pad: '/redactie/' + a.slug, term: a.zoekterm || a.titel, title: a.titel, kort: a.besch, faq: (a.faq || []).map(([q, x]) => ({ q, a: String(x).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s*\(\s*\)/g, '') })) });
  return l;
}
const KZ_SYS = `Je bent de chat van gids.kadoly.com, de gids van Kadoly (kadoly.com): een Nederlandse webshop van ADSFAIR B.V. met producten van makers. Je helpt een bezoeker kiezen en je zoekt uit wat hij echt wil.
Regels:
- Antwoord in het Nederlands, hoogstens 2 korte zinnen en hoogstens 35 woorden, gewone woorden, geen lijstjes, geen gedachtestreepjes, geen woorden in hoofdletters.
- Noem alleen producten uit KANDIDATEN en zet hun id in "producten" (hoogstens 3, beste eerst). Die verschijnen onder je antwoord als kaart met naam, prijs en bezorgdag: herhaal prijs en bezorgdag dus niet en noem een product kort (zonder merk of maten). Zeg waarom het past. Verzin geen eigenschappen, maten of materialen; staat het er niet, zeg dan dat het op de productpagina staat. Levertijd: neem "in huis rond" letterlijk over.
- Vraagt iemand naar het goedkoopste, het beste of wat past: noem de concrete keuze met prijs, niet alleen een bandbreedte.
- Past niets uit KANDIDATEN: zeg eerlijk dat Kadoly het niet heeft en geef één concreet advies waar of waarnaar je dan zoekt (soort product, waar je op let). Noem dan geen prijzen en geen winkels die je niet kent. Zet weet op true als je zo eerlijk hebt geholpen.
- Past een gids uit GIDSEN beter bij de vraag, zet de slug in "pagina", anders een lege string.
- Bestelinfo die klopt: betalen met iDEAL, PayPal, creditcard of Klarna, zonder account; het merk verstuurt met track en trace; 14 dagen retour met retourlabel en het hele bedrag terug.
- Zet "dringend" op true bij een probleem met een bestelling of betaling, een klacht, een vraag om een mens, een grote of zakelijke bestelling, of een cadeau dat zeker op een vaste datum binnen moet zijn terwijl de levertijd krap is. Zeg dan dat Henkjan van Kadoly via WhatsApp meteen helpt.
- Vraag nooit opnieuw wat de bezoeker al zei. Stel daarna hoogstens één korte vervolgvraag, alleen als het antwoord het advies verandert (voor wie, budget, wanneer nodig), met 2 of 3 korte tikbare antwoorden in "opties" (hoogstens 4 woorden).
- Vul "intentie" alleen met wat de bezoeker zei: wat, voorWie, budget, wanneer (lege string als onbekend). "samen" is true als de bezoeker samen met anderen beslist.
Geef alleen JSON: {"a":"antwoord","weet":true,"producten":["oc_..."],"pagina":"","vraag":"","opties":[],"intentie":{"wat":"","voorWie":"","budget":"","wanneer":""},"samen":false,"dringend":false}`;
const kortNaam = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); const d = s.split(/\s[-–|]\s/)[0]; return (d.length > 46 ? d.slice(0, 46).replace(/\s+\S*$/, '') : d) || s.slice(0, 46); };
export async function kzKadoly({ slug, vraag, hist, velden, ik, oidc }) {
  const pg = String(slug || ''); const g = GIDSEN[pg] || null; const vel = velden && typeof velden === 'object' ? velden : {};
  const eerder = (Array.isArray(hist) ? hist : []).filter(x => x && x[0] !== 'k').map(x => String(x[1] || '')).join(' ');
  const z1 = await zoek([vel.wat, vel.situatie, vraag].filter(Boolean).join(' '), 10); const z2 = eerder ? await zoek(eerder + ' ' + vraag, 6) : { producten: [] };
  const z3 = pg.startsWith('rubriek-') ? await zoek(pg.slice(8).replace(/-/g, ' '), 6) : { producten: [] };
  const cat = await catalogus(); const kand = new Map(); const soort = pid => { const i = cat[pid] || {}; return [i.c, i.s].filter(Boolean).join('/'); };
  if (g) for (const c of g.keuze) { const i = cat[c.pid]; if (i && i.vr !== false && aanbevelingToegestaan(i)) kand.set(c.pid, { pid: c.pid, naam: c.naam || i.t, merk: i.b || '', img: i.img || '', prijs: thuis(i), datum: N(i.lt) ? nlDatum(leverDatum(i.lt)) : '', gids: c.label + ': ' + c.waarom + (c.beperking ? ' Let op: ' + c.beperking : '') }); }
  for (const x of z1.producten.concat(z2.producten, z3.producten)) if (aanbevelingToegestaan(cat[x.pid]) && !kand.has(x.pid)) kand.set(x.pid, x);
  const lijst = [...kand.values()].slice(0, 18);
  const h = (Array.isArray(hist) ? hist : []).slice(-6).map(x => (x && x[0] === 'k' ? 'Kadoly: ' : 'Bezoeker: ') + String((x && x[1]) || '').slice(0, 300)).join('\n');
  const user = 'VANDAAG: ' + nlDatum(new Date()) + '\nPAGINA: ' + (g ? g.h1 + '\nKORT ANTWOORD VAN DEZE GIDS: ' + g.kort : pg || 'voorkant van de gids') +
    '\nGIDSEN (slug: titel): ' + LEVENDE().map(id => id + ': ' + GIDSEN[id].h1).join(' | ') +
    '\nKANDIDATEN (id | naam | merk | soort | prijs inclusief btw en verzending | in huis rond | uitleg uit onze gids):\n' + (lijst.length ? lijst.map(x => [x.pid, x.naam, x.merk || '-', soort(x.pid) || '-', euro(x.prijs), x.datum || 'zie product', x.gids || '-'].join(' | ')).join('\n') : '(geen passende producten gevonden)') +
    (Array.isArray(ik) && ik.length ? '\nEERDER ZOCHT DEZE BEZOEKER: ' + ik.slice(0, 3).join(' | ') : '') + (h ? '\n\nGESPREK TOT NU:\n' + h : '') + '\n\nNIEUW BERICHT: ' + String(vraag || '').slice(0, 400);
  const r = await berichten({ fn: 'gids-kz', model: HAIKU, system: KZ_SYS, user, max: 500, oidc, timeout: 20000, directKey: process.env.ANTHROPIC_API_KEY });
  const m = String(r.txt || '').match(/\{[\s\S]*\}/); const j = m ? JSON.parse(m[0]) : null; if (!j) return null;
  j.a = String(j.a || '').replace(/\s*[—–]\s*/g, ', ');
  const prods = (Array.isArray(j.producten) ? j.producten : []).map(id => kand.get(String(id))).filter(Boolean).slice(0, 3);
  const bron = g ? g.slug : pg.startsWith('rubriek-') || pg.startsWith('redactie-') ? pg.slice(0, 60) : 'zoek';
  j.producten = prods.map(x => ({ n: kortNaam(x.naam), p: euro(x.prijs) + ' inclusief btw en verzending', d: x.datum ? 'in huis ' + x.datum : '', u: '/naar/' + encodeURIComponent(x.pid) + '?g=' + encodeURIComponent(bron) + '&b=chat', i: x.img || '' }));
  j.verder = [];
  if (j.dringend) j.verder.push(['App Henkjan van Kadoly', 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hoi Kadoly, ik heb een vraag via de gids: ' + String(vraag || '').slice(0, 200))]);
  if (j.pagina && GIDSEN[j.pagina] && j.pagina === pg) j.pagina = '';
  try { await kv.raw(['LPUSH', 'gk:chat', JSON.stringify({ at: Date.now(), p: pg || '_home', a: 'kz', v: String(vraag || '').slice(0, 300), ant: j.a.slice(0, 300), d: j.dringend ? 1 : 0, pr: prods.map(x => x.pid) })]); await kv.raw(['LTRIM', 'gk:chat', '0', '1999']); if (!prods.length) await kv.raw(['HINCRBY', 'gk:d:' + DAG(), 'chat|zonderproduct', '1']); } catch (e) {}
  return j;
}

// armproef (30 okt, Henkjan: "Bekijk maar ook direct naar reken af"): de knop gaat naar de productpagina (p) of meteen naar afrekenen (k).
// Leert: zodra beide armen 40 kliks hebben en de ene duidelijk beter verkoopt (betaald x10, betaling gestart x3, afrekenpagina x1, per klik), krijgt die 80%.
let KANS = null, KANS_AT = 0;
async function armStand(dagen = 28) { const s = { k: { kliks: 0, afreken: 0, cart: 0, betaal: 0, koop: 0, omzet: 0, views: 0 }, p: { kliks: 0, afreken: 0, cart: 0, betaal: 0, koop: 0, omzet: 0, views: 0 } };
  for (let i = 0; i < dagen; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); try { const a = await kv.raw(['HGETALL', 'gk:d:' + d]); if (Array.isArray(a)) for (let j = 0; j + 1 < a.length; j += 2) { const f = a[j], n = N(a[j + 1]); let m = f.match(/\|uitarm-([kp])$/); if (m) s[m[1]].kliks += n; m = f.match(/\|px-(cart|afreken|betaal|koop)-([kp])$/); if (m) s[m[2]][m[1]] += n; m = f.match(/\|omzet-([kp])$/); if (m) s[m[1]].omzet += n / 100; m = f.match(/\|arm-([kp])$/); if (m) s[m[1]].views += n; } } catch (e) {} }
  return s; }
async function armKans() { if (KANS !== null && Date.now() - KANS_AT < 600000) return KANS; let k = 0.5; try { const s = await armStand(28); const w = x => (x.koop * 10 + x.betaal * 3 + Math.max(x.afreken, x.cart)) / Math.max(1, x.kliks); const ev = x => x.koop + x.betaal + Math.max(x.afreken, x.cart);
  if (s.k.kliks >= 40 && s.p.kliks >= 40) { const a = w(s.k), b = w(s.p); if (a >= 1.5 * b && ev(s.k) >= 5) k = 0.8; else if (b >= 1.5 * a && ev(s.p) >= 5) k = 0.2; } } catch (e) {} KANS = k; KANS_AT = Date.now(); return k; }

function productKaart(x, slug, blok, eerste, nr) {
  const dat = leverDatum(x.lt); const href = `/naar/${encodeURIComponent(x.pid)}?g=${encodeURIComponent(slug)}&b=${blok}`;
  return `<article class="pk" id="p-${esc(x.pid)}"><a class="pk-img" href="${href}" rel="nofollow" tabindex="-1" aria-hidden="true">${x.img ? `<img src="${esc(x.img)}" width="120" height="120" alt="${esc(x.naam)}" ${eerste ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : ''}</a><div>
<p class="pk-lab"><span class="pk-nr">${nr}</span>${esc(x.label)}${x.meest ? ' · meest aangeklikt door lezers' : ''}</p><h3>${esc(x.naam)}</h3>
<p class="pk-prijs"><b>${euro(x.prijs + x.verzending)}</b> inclusief btw en verzending${x.lt ? ` · <span class="pk-dag">in huis rond ${esc(nlDatum(dat))}</span>` : ''}</p>
<p>${esc(x.waarom)}</p>${x.beperking ? `<p class="pk-let"><b>Let op:</b> ${esc(x.beperking)}</p>` : ''}<a class="btn knop" href="${href}" rel="nofollow">Bekijk bij Kadoly</a></div></article>`;
}

// baken: telt echte lezers in de browser (zodat de pagina aan de rand van Vercel bewaard kan worden): weergave met herkomst, 15 en 60 seconden, scrollen
function baken(slug) {
  return `<script>(function(){var g=${JSON.stringify(slug)},s={};function t(x){if(s[x])return;s[x]=1;try{navigator.sendBeacon('/gidstel?g='+encodeURIComponent(g)+'&s='+x)}catch(e){}}${bronScript};var b=gidsBron(document.referrer||''),c='';if(b==='flipboard'){try{var u=new URL(location.href).searchParams.get('utm_content')||'';if(/^f01-[a-z0-9-]{1,16}$/.test(u))c=u;}catch(e){}}t('v-'+b);if(c)t('fbv-'+c);setTimeout(function(){if(!document.hidden){t('t15');if(c)t('fb15-'+c)}},15000);setTimeout(function(){if(!document.hidden)t('t60')},60000);addEventListener('scroll',function(){var h=document.documentElement,p=(h.scrollTop+innerHeight)/h.scrollHeight;if(p>.5)t('s50');if(p>.9)t('s90')},{passive:true});if(c)document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;try{var u=new URL(a.href,location.href);if(u.origin===location.origin&&u.pathname.indexOf('/naar/')===0)t('fbuit-'+c)}catch(e){}});})();</script>`;
}
const datumNl = d => { try { return new Date(d + 'T12:00:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d; } };
const BESTELLEN = `<dl class="rows"><div class="r"><dt>Verkoper en betalen</dt><dd>Je koopt bij Kadoly, ADSFAIR B.V. De beschikbare betaalmethoden staan bij het afrekenen.</dd></div><div class="r"><dt>Verzending</dt><dd>Volgens het shopbeleid van 18 november 2026 zit de verzending in de getoonde prijs. Controleer vóór betaling of het product naar jouw land kan. De maker verstuurt met track &amp; trace; een bezorgtijd is een verwachting, geen garantie. <a href="https://kadoly.com/shipping">Actueel verzendbeleid</a>.</dd></div><div class="r"><dt>Retour</dt><dd>Het algemene retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Het op 26 november gecontroleerde beleid koppelt retourkosten aan het product: gratis retourlabel of retour op eigen kosten. Controleer dit vóór aankoop bij het product en het afrekenen. Vooraf vermelde uitzonderingen en mogelijke waardevermindering staan in het <a href="https://kadoly.com/returns">retourbeleid</a>.</dd></div><div class="r"><dt>Samen kopen</dt><dd>De shop toont eventuele korting voor extra producten van dezelfde maker; controleer het bedrag vóór betalen.</dd></div></dl>`;
// alles van deze soort uit de winkel, onder de keuze (lib/gidsen-alle.js); kliks met b=alle tellen in gk:p:<gids> en sturen de volgorde
const alleRij = (i, g) => `<li><a class="nw-a" href="/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&amp;b=alle" rel="nofollow">${i.img ? `<img src="${esc(i.img)}" width="64" height="64" alt="${esc(i.t)}" loading="lazy" decoding="async">` : '<span class="nw-leeg"></span>'}<span class="nw-t"><b>${esc(i.t)}</b>${i.b ? `<span>${esc(i.b)}</span>` : ''}<span><b>${euro(thuis(i))}</b> inclusief btw en verzending${leveringsBeperking(i) ? ' · '+esc(leveringsBeperking(i)) : N(i.lt) ? ' · in huis rond ' + esc(nlDatum(leverDatum(i.lt))) : ''}</span></span></a>${nieuwProductAdvies(i)}</li>`;
function alleHtml(g, A) {
  if (!A || !A.n) return '';
  return `<section id="alle"><h2>${esc(A.def.kop)} bij Kadoly (${A.totaal})</h2><p>Naast onze keuze hierboven: ${A.totaal === 1 ? 'het andere product' : 'alle ' + A.totaal + ' andere producten'} van deze soort die Kadoly nu heeft, van ${euro(A.van)} tot ${euro(A.tot)} inclusief btw en verzending, met de bezorgdag van vandaag. Deze hebben we niet een voor een naast elkaar gezet: lees bij het product wat de maker opgeeft en wat erbij zit.${A.totaal > A.n ? ` We tonen de ${A.n} die lezers hier het vaakst kozen, daarna van laag naar hoog in prijs; de rest staat bij <a href="/alle-producten">alle producten</a>.` : ''}</p>${A.groepen.map(gr => `<h3>${esc(gr.naam)} (${gr.items.length})</h3><ul class="nwl">${gr.items.map(i => alleRij(i, g.slug)).join('')}</ul>`).join('')}</section>`;
}
// Hoofdbeeld per pagina (25 nov 2026, Henkjan: "Zet bij al je gidsen en alles wat je maakte plaatjes ... ALTIJD geoptimaliseerd voor google afbeeldingen")
const BK_BEELD = { sterrenkaart: 'sterren', 'poster-kinderkamer': 'geboorte', 'kraamcadeau-met-naam': 'geboorte', 'foto-op-canvas': 'canvas' };
const BK_ONDERSCHRIFT = { sterren: 'Voorbeeld van een sterrenkaart met lijst: de hemel van één datum, tijd en plaats (illustratie)', geboorte: 'Voorbeeld van een geboorteposter met naam, datum, gewicht en lengte (illustratie)', canvas: 'Voorbeeld van een foto op canvas met doorlopende rand (illustratie)' };
const lijstNl = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1] : (l[0] || '');
// Alleen deze observationele pagina's; lopende vergelijkbare proef-/controlepagina's blijven bevroren.
const ONDERZOEK_MEDIA = new Set(['onderzoek-en-bronnen', 'onderzoek-vaas-verse-bloemen', 'onderzoek-tafellamp-lumen']);
function onderzoekBeeld(slug, cat) {
  const p = ONDERZOEK.find(p => slug === 'onderzoek-' + p.id);
  const items = (p ? Object.values(cat).filter(p.match).sort((a,b) => String(a.id).localeCompare(String(b.id))) : ['dp_1010','dp_1009','dp_1017'].map(id => cat[id])).filter(i => i && i.img && i.vr !== false).slice(0,3);
  return { items, v: '1128-' + createHash('sha256').update(JSON.stringify(items.map(i=>[i.id,i.img]))).digest('hex').slice(0,10), alt: items.length ? 'Productfoto’s: ' + lijstNl(items.map(i=>i.t)) : 'Onderzoek en bronnen van Kadoly', onder: 'Winkelbeelden ter herkenning; geen bewijs van productkwaliteit of eigen test.' };
}
function beeldInfo(soort, x, cat) { // wat er op het beeld staat: { v, alt, onder }
  if (soort === 'gids') { const nm = x.keuze.map(k => cat && cat[k.pid]).filter(i => i && i.img && i.vr !== false).slice(0, 3).map(i => String(i.t).slice(0, 60)); return { v: x.bijgewerkt, alt: nm.length ? x.h1.split(':')[0] + ': ' + lijstNl(nm) : x.h1, onder: nm.length ? 'Onze keuze: ' + lijstNl(nm) : '' }; }
  if (soort === 'bk') { const t = BK_BEELD[x.slug]; return { v: x.datum, alt: t ? BK_ONDERSCHRIFT[t] : x.h1, onder: t ? BK_ONDERSCHRIFT[t] : '' }; }
  return { v: x.bijgewerkt, alt: x.h1, onder: '' };
}
function beeldBlok(pad, info, naam) { const ld = GB.beeldLd(HOST, pad, info.v, naam, info.onder || info.alt); return { fig: GB.figuurHtml(pad, info.v, esc(info.alt), info.onder ? esc(info.onder) : ''), kop: `<meta property="og:image" content="${HOST}/beeld/${pad}.jpg?v=${encodeURIComponent(info.v || '1')}"><meta property="og:image:width" content="${GB.BW}"><meta property="og:image:height" content="${GB.BH}"><meta property="og:image:alt" content="${esc(info.alt)}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` }; }
async function beeldMaak(f) { // PNG van het hoofdbeeld van pagina f
  const cat = await catalogus();
  if (Object.hasOwn(RITUEEL, f)) {
    const g = RITUEEL[f];
    const pids = (g.producten || []).filter(id => cat[id]?.img && cat[id].vr !== false);
    return (pids.length && await GB.collage(pids)) || GB.illustratie('kaart', g.h1);
  }
  if (ONDERZOEK_MEDIA.has(f)) return (await GB.collage(onderzoekBeeld(f, cat).items.map(i=>i.id))) || GB.illustratie('kaart', 'Onderzoek en bronnen van Kadoly');
  if (GIDSEN[f]) return (await GB.collage(GIDSEN[f].keuze.map(k => k.pid).filter(p => cat[p] && cat[p].img && cat[p].vr !== false))) || GB.illustratie('kaart', GIDSEN[f].h1);
  if (BINNENKORT[f]) { const b = BINNENKORT[f]; if (BK_BEELD[f]) return GB.illustratie(BK_BEELD[f], b.h1); let pids = []; try { pids = (await zoek(f.replace(/-/g, ' ').replace(/\b(met|naam|voor|de|het|een)\b/g, ' '), 6)).producten.filter(p => p.img).map(p => p.pid); } catch (e) {} return (pids.length ? await GB.collage(pids) : null) || GB.illustratie('kaart', b.h1); }
  if (/^redactie-/.test(f)) { const a = RED.ART[f.slice(9)]; if (!a) return null; const pids = []; for (const b of a.blokken || []) if (b.producten) { try { for (const i of RED.kiesProducten(cat, b.producten, thuis)) pids.push(i.id); } catch (e) {} } return (pids.length ? await GB.collage(pids) : null) || GB.illustratie('kaart', a.h1); }
  return null;
}
// zoekgids (28 nov 2026): de pagina in het design van kadoly.com, met koopblokken; voorbeeld = noindex en zonder meting (beschermde host)
async function zoekGidsPagina(s, voorbeeld, leeshoekControle = false) {
  const ZG = ZGS; const cat = await catalogus();
  if (Object.hasOwn(RITUEEL, s)) {
    const g = RITUEEL[s];
    const items = (g.producten || []).map(id => cat[id]).filter(i => i && i.vr !== false && thuis(i) > 0)
      .map(i => ({ soort:'k', id:i.id, naam:i.t, merk:i.b, prijs:thuis(i), img:i.img, lt:N(i.lt),
        label:'Uit het Kadoly-assortiment', waarom:'De steen en afwerking volgen de winkelomschrijving.',
        beperking:'Vraag na of de steen is behandeld als dat voor je keuze uitmaakt.' }));
    if (!items.length && g.bolKeuzes?.length) {
      try {
        const { searchCached } = await import('../lib/bol.js');
        const zoektermen = [...new Set(g.bolKeuzes.map(keuze => keuze.zoekterm || g.bolZoek))];
        const resultaten = await Promise.allSettled(zoektermen.map(term => searchCached(term, {country:'NL',size:12,sort:'RELEVANCE'})));
        const producten = resultaten.flatMap(r => r.status === 'fulfilled' ? r.value.products : []);
        for (const keuze of g.bolKeuzes) {
          const product = producten.find(p => p.id === keuze.id && p.price > 0 && p.image && /^https:\/\/www\.bol\.com\//.test(p.url));
          if (product) items.push({...keuze,soort:'b',prijs:product.price,img:product.image,url:product.url,delivery:product.delivery});
        }
      } catch (e) { /* Bij ontbrekende partnerdata blijft het redactionele advies bruikbaar. */ }
    }
    const media = beeldBlok(s, {v:g.bijgewerkt,alt:g.h1,onder:'Beeld bij de keuzehulp'},g.h1);
    const links = Object.values(RITUEEL).filter(x => x.slug !== s && (x.rubriek || '') === (g.rubriek || '')).map(x => [x.slug,x.h1]).concat(g.gidsLinks || []).concat(g.rubriek === 'sparen' ? [['', 'Kadoly gids: alle keuzehulpen']] : []);
    const bronnenHtml = '<section><h2>Bronnen en beperkingen</h2><p>Geraadpleegd op ' + datumNl(g.bijgewerkt) + '.</p><ol>' +
      g.bronnen.map(([titel,url,grens]) => '<li><a href="' + esc(url) + '">' + esc(titel) + '</a><p>' + esc(grens) + '</p></li>').join('') +
      '</ol></section><section><h2>Verder lezen</h2><ul>' + links.map(([pad,naam]) => '<li><a href="/' + esc(pad) + '">' + esc(naam) + '</a></li>').join('') + '</ul></section>';
    const { shopGidsHtml } = await import('../lib/gids-shop.js');
    return shopGidsHtml(g, { esc,euro,leverDatum,nlDatum,items,bronnenHtml,media,datum:datumNl(g.bijgewerkt) });
  }
  const nieuw = ZG.nieuweGids(s), bolg = ZG.bolGids(s), g0 = nieuw || bolg || ((ZG.SCHERP[s] || SHOP_FORMAT.has(s)) && LG.toepas(GIDSEN[s], { aan: await llmGatAan(), cat, thuis, euro, toegestaan: aanbevelingToegestaan })); if (!g0) return null;
  const bol = {}; if (bolg) { const { searchCached } = await import('../lib/bol.js'); for (const t of [...new Set(bolg.bol.map(b => b.q))]) { try { const r = await searchCached(t, { country: 'NL', size: 12, sort: 'RELEVANCE' }); for (const p of (r.products || [])) bol[p.id] = p; } catch (e) {} } }
  const g1 = Object.assign({}, ZG.zoekToepas(g0, { vul: LG.vul, cat, thuis, euro, toegestaan: aanbevelingToegestaan, bol }) || g0, { inHetKort: ZG.IN_HET_KORT[s] });
  const kItem = k => { const i = cat[k.pid]; if (!i || i.vr === false || !aanbevelingToegestaan(i)) return null; if (g0.maxPrijs && thuis(i) > g0.maxPrijs) return null; return { soort: 'k', id: k.pid, naam: k.naam || i.t, titel: i.t, label: k.label, waarom: k.waarom, beperking: k.beperking, specs: ZG.SPECS[k.pid] || [], prijs: thuis(i), img: i.img || '', merk: i.b || '', lt: N(i.lt) }; };
  const bItem = b => { const p = bol[b.id]; if (!p || !(p.price > 0)) return null; return { soort: 'b', id: b.id, naam: b.naam, label: b.label, waarom: b.waarom, beperking: b.beperking, specs: [], prijs: p.price, img: p.image || '', rating: p.rating, delivery: p.delivery, url: p.url }; };
  const kI = (g1.keuze || []).map(kItem).filter(Boolean), bI = (g1.bol || []).map(bItem).filter(Boolean), items = g1.bolEerst ? bI.concat(kI) : kI.concat(bI);
  if (!items.length) return null;
  const { ALLE } = await import('../lib/gidsen-alle.js'); let RA = {}; if (GIDSEN[s] && GIDSEN[s].radar) try { RA = (await import('../lib/gidsen-radar.js')).RADAR_ALLE; } catch (e) {} const def = RA[s] || ALLE[s] || ALLE[{ 'tulpenvaas': 'vaas-kiezen', 'wasmand-3-vakken': 'manden', 'aroma-diffuser': 'kaarsen-cadeau' }[s]];
  let alle = []; if (def) { const re = new RegExp(def.re, 'i'), uit = def.uit ? new RegExp(def.uit, 'i') : null, inG = new Set(kI.map(x => x.id)); alle = Object.values(cat).filter(i => i && i.id && i.t && i.vr !== false && thuis(i) > 0 && i.img && !inG.has(i.id) && aanbevelingToegestaan(i) && re.test(i.t) && !(uit && uit.test(i.t))).sort((a, b) => N(b.mg) - N(a.mg)).map(i => ({ pid: i.id, naam: i.t, prijs: thuis(i), img: i.img, merk: i.b || '' })); }
  const bronnen = (nieuw || bolg) ? ZG.zoekBronnenHtml(g1.bronnen, esc) : ((g1.bronnen || []).length ? `<section><h2>Bronnen en beperkingen</h2>${bronnenHtml(g1.bronnen, g1.bronnenControle)}</section>` : '');
  try { const FM = await fotoMap(); if (items.some(x => x.soort === 'k' && FM[x.id])) { const { galerij } = await import('../lib/gids-fotos.js'); for (const x of items) if (x.soort === 'k' && FM[x.id]) x.gal = galerij(FM[x.id].f); } } catch (e) {}
  const { shopGidsHtml } = await import('../lib/gids-shop.js');
  return shopGidsHtml(leeshoekControle ? { ...g1, slug: LEESHOEK_CONTROLE } : g1, { esc, euro, leverDatum, nlDatum, items, alle,
    regel: voorbeeld || leeshoekControle ? '' : BR.regelHtml('/' + s, esc), bovenaan: s === TAFELLAMP_GIDS && !voorbeeld && !leeshoekControle ? leeshoekProefLink() : '', alleKop: def ? def.kop + ' bij Kadoly' : '', alleZoek: s.replace(/-/g, ' '), bronnenHtml: bronnen + kcLinkHtml(s), chatHtml: kadolyChat(g1, { wie: 'Kadoly', geenGeheugen: true }), datum: datumNl(g1.radar ? g1.bijgewerkt : ZG.ZOEK_DAG), voorbeeld: voorbeeld ? (nieuw ? 'Nieuwe gids.' : bolg ? 'Nieuwe gids, tijdelijk met producten van bol.com.' : 'Bestaande gids in het nieuwe design, met de AI-vraag als eerste vraag.') : '' });
}
async function gidsPagina(g, geforceerd) {
  const cat = await catalogus();
  g = LG.toepas(g, { aan: geforceerd || await llmGatAan(), cat, thuis, euro, toegestaan: aanbevelingToegestaan });
  const items = g.keuze.map(k => { const i = cat[k.pid]; if (!i || i.vr === false || !aanbevelingToegestaan(i)) return null; if (g.maxPrijs && thuis(i) > g.maxPrijs) return null; return Object.assign({}, k, { naam: k.naam || i.t, prijs: N(i.p), verzending: i.fs ? 0 : N(i.vk), lt: N(i.lt) || 0, img: i.img || '', merk: i.b || '' }); }).filter(Boolean);
  const perPid = {}; items.forEach(x => { perPid[x.pid] = x; });
  // volgorde leert van de lezers: na 60 weergaven telt de klikkans per product (met voorkennis voor de redactievolgorde), daarvoor de redactievolgorde
  const L = await geleerd(g.slug); const vw = N(L._v);
  const A = alleVan(g.slug, g.keuze.map(k => k.pid), cat, L, thuis);
  if (vw >= 60) { items.forEach((x, i) => { x._s = (N(L[x.pid]) + Math.max(0.2, 1.5 - i * 0.2)) / (vw + 30); }); items.sort((a, b) => b._s - a._s); }
  const top = items.reduce((m, x) => (N(L[x.pid]) > N(L[m && m.pid])) ? x : m, null); if (top && N(L[top.pid]) >= 10) top.meest = true;
  const rijen = (g.tabel || []).map(r => { const x = perPid[r.pid]; return `<div class="r"><dt>${esc(r.situatie)}</dt><dd>${esc(r.advies)}${x ? ` <a href="/naar/${encodeURIComponent(x.pid)}?g=${encodeURIComponent(g.slug)}&b=tabel" rel="nofollow">${esc(x.naam)}</a>, ${euro(x.prijs + x.verzending)}` : ''}</dd></div>`; }).join('');
  const checkData = JSON.stringify({ vragen: g.check ? g.check.vragen : [], regels: g.check ? g.check.regels : [], producten: Object.fromEntries(items.map(x => [x.pid, { naam: x.naam, prijs: euro(x.prijs + x.verzending), lt: x.lt }])), slug: g.slug }).replace(/</g, '\\u003c');
  const check = g.check ? `<section class="q" id="check"><h2>Past het bij jou? Snelle check</h2><p>Twee of drie vragen. De uitkomst kan ook zijn dat je het beter niet koopt.</p><form id="gf">${g.check.vragen.map(v => `<fieldset><legend>${esc(v.vraag)}</legend><div class="opts">${v.opties.map(o => `<label class="opt"><input type="radio" name="${esc(v.k)}" value="${esc(o[0])}">${esc(o[1])}</label>`).join('')}</div></fieldset>`).join('')}<button class="btn knop" type="submit">Laat zien wat past</button></form><div class="uitkomst" id="gu" aria-live="polite"></div></section>
<script>(function(){var D=${checkData};var f=document.getElementById('gf'),u=document.getElementById('gu');f.addEventListener('submit',function(e){e.preventDefault();var a={};D.vragen.forEach(function(v){var x=f.querySelector('input[name="'+v.k+'"]:checked');if(x)a[v.k]=x.value;});if(Object.keys(a).length<D.vragen.length){u.innerHTML='<p>Kies bij elke vraag een antwoord.</p>';return;}var r=null;for(var i=0;i<D.regels.length;i++){var R=D.regels[i],ok=true;for(var k in R.als){if(R.als[k].indexOf(a[k])<0){ok=false;break;}}if(ok){r=R;break;}}if(!r){u.innerHTML='<p>Kies bij elke vraag een antwoord.</p>';return;}var h='<div class="answer"><p><strong>'+r.kop+'</strong></p><p>'+r.tekst+'</p>';if(r.pid&&D.producten[r.pid]){var p=D.producten[r.pid];h+='<p style="margin-top:14px"><a class="btn knop" href="/naar/'+encodeURIComponent(r.pid)+'?g='+encodeURIComponent(D.slug)+'&b=check" rel="nofollow">'+p.naam+', '+p.prijs+'</a></p>';}u.innerHTML=h+'</div>';try{navigator.sendBeacon('/gidstel?g='+encodeURIComponent(D.slug)+'&s=check-'+(r.id||'x'));}catch(x){}});})();</script>` : '';
  const delen = 'https://wa.me/?text=' + encodeURIComponent(g.h1 + ' ' + HOST + '/' + g.slug);
  const BB = beeldBlok(g.slug, beeldInfo('gids', g, cat), g.h1); const ogImg = BB.kop;
  const andere = LEVENDE().filter(id => id !== g.slug).map(id => GIDSEN[id]);
  const toc = [['keuze', 'Onze keuze'], rijen ? ['situatie', 'Welke past bij jou'] : null, g.check ? ['check', 'Snelle check'] : null, (g.uitleg || []).length ? ['uitleg', 'Waar let je op'] : null, ['bestellen', 'Bestellen'], g.faq && g.faq.length ? ['vragen', 'Vragen'] : null, A && A.n ? ['alle', A.def.kop] : null].filter(Boolean);
  return kop(g.titel, g.beschrijving, '/' + g.slug, ogImg + `<script type="application/ld+json">${ldJson(g, items, A)}</script>` + (A && A.n ? NW_CSS : '')) + BR.regelHtml('/' + g.slug, esc) +
    `<article><nav class="crumbs" aria-label="Kruimelpad"><a href="/">Kadoly gids</a> › ${esc(g.h1)}</nav><p class="kicker"><span class="live-dot"></span>${esc(g.kicker)}</p><h1>${esc(g.h1)}</h1>
<p class="meta kz-meta">Door de redactie van Kadoly · bijgewerkt <time datetime="${esc(g.bijgewerkt)}">${esc(datumNl(g.bijgewerkt))}</time> · prijs en levertijd van vandaag</p>${BB.fig}
<div class="answer lead si-ant"><p class="si-ant-k">Kort antwoord</p>${g.llmOpening ? `<p class="si-ant-open">${esc(g.llmOpening)}</p>` : ''}${items.length ? `<div class="si-keus">${items.slice(0, 3).map((x, i) => `<a href="/naar/${encodeURIComponent(x.pid)}?g=${encodeURIComponent(g.slug)}&amp;b=kort" rel="nofollow"><span class="l">${esc(x.label)}</span><b>${esc(x.naam)}</b><span class="p">${euro(x.prijs + x.verzending)}${x.lt ? ` · in huis ${esc(nlDatum(leverDatum(x.lt)))}` : ''}</span><i aria-hidden="true">→</i></a>`).join('')}</div><p class="si-ant-v">Alle prijzen inclusief btw en verzending. Hieronder per keuze waarom, en waar je op let.</p>` : `<p>${esc(g.kort)}</p>`}</div>
<h2 id="keuze">Onze keuze</h2>${items.map((x, i) => productKaart(x, g.slug, 'keuze', i === 0, i + 1)).join('')}
${rijen ? `<h2 id="situatie">${esc(g.tabelKop || 'Welke past bij jouw situatie?')}</h2><dl class="rows">${rijen}</dl>` : ''}
${items.length ? `<h2 id="weten">Wat je moet weten</h2><ul class="si-punt">${String(g.kort || '').split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9])/).map(z => z.trim()).filter(Boolean).map(z => `<li>${esc(z)}</li>`).join('')}</ul>` : ''}
${check}
${(g.uitleg || []).map((b, i) => `<h2${i === 0 ? ' id="uitleg"' : ''}>${esc(b.kop)}</h2>${b.alineas.map(p => `<p>${esc(p)}</p>`).join('')}`).join('')}
<h2 id="zo-kozen-we">Zo kozen we</h2><p>${esc(g.zoKozenWe)}</p>
${adviesBlok(g.keuze.map(k => cat[k.pid]).filter(Boolean))}
${g.bronnen?.length ? `<section id="bronnen"><h2>Bronnen en beperkingen</h2><p>Externe bronnen, gecontroleerd ${esc(g.bronnenControle || g.bijgewerkt)}. Categorieonderzoek is geen producttest.</p>${bronnenHtml(g.bronnen,g.bronnenControle)}</section>` : ''}
<h2 id="bestellen">Zo werkt een bestelling bij Kadoly</h2>${g.actueleBestelinfo ? "<dl class=\"rows\"><div class=\"r\"><dt>Verkoper</dt><dd>Je koopt bij Kadoly, ADSFAIR B.V.</dd></div><div class=\"r\"><dt>Verzending en levering</dt><dd>Met track &amp; trace. Controleer kosten, landen en bezorgschatting voor jouw adres vóór betaling. De verzending zit volgens het huidige shopbeleid in de getoonde prijs. Kortingen gelden zoals in de winkel bevestigd. <a href=\"https://kadoly.com/shipping\">Actueel verzendbeleid</a>.</dd></div><div class=\"r\"><dt>Retour</dt><dd>Het algemene retourbeleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Het op 26 november gecontroleerde beleid koppelt retourkosten aan het product: gratis retourlabel of retour op eigen kosten. Controleer dit vóór aankoop bij het product en het afrekenen. Bij meer gebruik dan nodig voor beoordeling kan waardevermindering gelden. <a href=\"https://kadoly.com/returns\">Actueel retourbeleid</a>.</dd></div></dl>" : BESTELLEN}
${g.faq && g.faq.length ? `<h2 id="vragen">Veelgestelde vragen</h2>${g.faq.map(f => `<details class="faq"><summary>${esc(f.v)}</summary><div class="a"><p>${esc(f.a)}</p></div></details>`).join('')}` : ''}
${alleHtml(g, A)}
<p style="margin:28px 0 0"><a class="btn deel" href="${esc(delen)}" rel="nofollow noopener">Deel deze gids via WhatsApp</a></p>
${g.slug === 'dressoir' ? `<section class="si-sec" id="rekenhulp"><p class="eb">Rekenhulp</p><div class="si-l"><a href="${TV_PAD}"><span><b>${esc(TV_TITEL)}</b></span><i aria-hidden="true">→</i></a></div></section>` : ''}
${(g.cluster || []).filter(id => GIDSEN[id]).length ? `<section class="si-sec" id="meer-home-staging"><p class="eb">Meer over home staging</p><div class="si-l">${g.cluster.filter(id => GIDSEN[id]).map(id => `<a href="/${esc(id)}"><span><b>${esc(GIDSEN[id].h1)}</b></span><i aria-hidden="true">→</i></a>`).join('')}</div></section>` : ''}
${(g.binnenkort || []).filter(x => BINNENKORT[x] && !GIDSEN[x]).length ? `<section class="si-sec" id="binnenkort"><p class="eb">Binnenkort bij Kadoly</p><div class="si-l">${g.binnenkort.filter(x => BINNENKORT[x] && !GIDSEN[x]).map(x => `<a href="/${esc(x)}"><span><b>${esc(BINNENKORT[x].h1)}</b><small>Nog niet te koop, wel ons advies</small></span><i aria-hidden="true">→</i></a>`).join('')}</div></section>` : ''}
${kcLinkHtml(g.slug)}
${andere.length ? `<section class="si-sec"><p class="eb">Andere gidsen van Kadoly</p><div class="si-l">${andere.slice(0, 8).map(a => `<a href="/${esc(a.slug)}"><span><b>${esc(a.h1)}</b></span><i aria-hidden="true">→</i></a>`).join('')}</div><p style="margin:14px 0 0"><a href="/">Alle ${andere.length + 1} gidsen</a></p></section>` : ''}</article>
${baken(g.slug)}` + VOET(g, await armKans());
}

// rubrieken (31 okt, Henkjan: "voorkant ... staat nog niets op ... Moeten rubrieken en alles in"): uit de shopcatalogus (c en s), met aantallen,
// prijzen inclusief btw en verzending en levertijd van vandaag. Volgorde per rubriek leert van kliks (gk:p:r-<rubriek>, na 60 weergaven), daarvoor de populariteit in de shop.
const RUBRIEK = { wonen: 'Wonen & decoratie', hobby: 'Hobby & creatief', kids: 'Kinderen & speelgoed', tech: 'Tech & gadgets', beauty: 'Beauty & verzorging', mode: 'Mode & accessoires', keuken: 'Keuken & tafel', cadeaus: 'Cadeaus & downloads', dieren: 'Dieren', sport: 'Tuin, buiten & sport', tuin: 'Tuin, buiten & sport', eten: 'Eten & drinken', overig: 'Overig' }; // namen zoals op kadoly.com/shop
const SUB = { planten: 'Planten & potten', muur: 'Muur & posters', textiel: 'Kussens & plaids', verlichting: 'Verlichting', kaarsen: 'Kaarsen', geuren: 'Geuren', decoratie: 'Decoratie', opbergen: 'Opbergen', diy: 'DIY & bouwpakketten', papier: 'Papier & notitieboeken', tekenen: 'Tekenen & schilderen', haken: 'Haken & breien', spellen: 'Puzzels & spellen', baby: 'Baby', kinderkamer: 'Kinderkamer', haar: 'Haar', bad: 'Bad & douche', huid: 'Huidverzorging', koken: 'Koken & bakken', servies: 'Servies', tafel: 'Tafel', koffie: 'Koffie & thee', cadeausets: 'Cadeausets', opladen: 'Opladen & kabels', audio: 'Audio', gadgets: 'Gadgets', tassen: 'Tassen', dames: 'Dames', heren: 'Heren', sokken: 'Sokken', sieraden: 'Sieraden', accessoires: 'Accessoires', tuin: 'Tuin & balkon', katten: 'Katten', honden: 'Honden', overig: 'Overig' };
const hoofd = x => x ? x.charAt(0).toUpperCase() + x.slice(1).replace(/-/g, ' ') : '';
const naamR = c => RUBRIEK[c] || hoofd(c); const naamS = x => SUB[x] || hoofd(x);
const sleutel = x => norm(x || 'overig').replace(/ /g, '-') || 'overig';
let RUB = null, RUB_AT = -1;
async function rubrieken() { const cat = await catalogus(); if (RUB && RUB_AT === CAT_AT) return RUB; const m = {};
  for (const i of Object.values(cat)) { if (!i || !i.id || !i.t || i.vr === false) continue; const c = sleutel(i.c), sb = sleutel(i.s); const r = m[c] || (m[c] = { c, naam: naamR(c), n: 0, min: Infinity, max: 0, merken: new Set(), subs: {}, items: [], lts: [] });
    r.n++; const pr = thuis(i); if (pr > 0) { r.min = Math.min(r.min, pr); r.max = Math.max(r.max, pr); } if (i.b) r.merken.add(i.b); if (N(i.lt)) r.lts.push(N(i.lt)); (r.subs[sb] = r.subs[sb] || []).push(i); r.items.push(i); }
  RUB = Object.values(m).filter(r => r.n >= 1).sort((a, b) => (a.c === 'overig') - (b.c === 'overig') || b.n - a.n); RUB_AT = CAT_AT; return RUB; }
const mediaan = l => { if (!l.length) return 0; const x = l.slice().sort((a, b) => a - b); return x[Math.floor(x.length / 2)]; };
const rang = (L, vw) => (a, b) => { const la = vw >= 60 ? N(L[a.id]) / (vw + 30) : 0, lb = vw >= 60 ? N(L[b.id]) / (vw + 30) : 0; return (lb - la) || (N(b.sc) - N(a.sc)) || (N(b.v) - N(a.v)) || (N(b.f) - N(a.f)); };
const miniKaart = (i, g, b, eerste) => { const href = `/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&b=${b}`; return `<a class="mk" href="${href}" rel="nofollow">${i.img ? `<img src="${esc(i.img)}" width="240" height="240" alt="${esc(i.t)}" ${eerste ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '<span class="mk-leeg"></span>'}<span class="mk-n">${esc(i.t)}</span>${i.b ? `<span>${esc(i.b)}</span>` : ''}<span class="mk-p"><b>${euro(thuis(i))}</b> inclusief btw en verzending</span>${leveringsBeperking(i) ? `<span>${esc(leveringsBeperking(i))}</span>` : N(i.lt) ? `<span>in huis rond ${esc(nlDatum(leverDatum(i.lt)))}</span>` : ''}</a>${nieuwProductAdvies(i)}`; };
const prodLd = i => ({ '@type': 'Product', name: i.t, image: i.img || undefined, brand: i.b ? { '@type': 'Brand', name: i.b } : undefined, offers: { '@type': 'Offer', price: N(i.p).toFixed(2), priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: 'https://kadoly.com/product/' + i.id, shippingDetails: leveringsBeperking(i) ? undefined : { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: i.fs ? '0.00' : N(i.vk).toFixed(2), currency: 'EUR' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'NL' } } } });
const ORG = { '@type': 'Organization', '@id': HOST + '/#org', name: 'Kadoly', legalName: 'ADSFAIR B.V.', url: 'https://kadoly.com', logo: 'https://cdn.kadoly.com/icon/shop/icon-192.png?v=1', email: 'henkjan@yoo.rs', telephone: '+31655395630', address: { '@type': 'PostalAddress', streetAddress: 'Albert Plesmanplein 20', postalCode: '2805 AB', addressLocality: 'Gouda', addressCountry: 'NL' } };
// keuzehulp (31 okt, Henkjan: "het is een keuzehulp, nu is het een voorkant"): stap voor stap kiezen (rubriek, soort, budget, wanneer), dan 3 voorstellen
// met waarom, eerlijk als niets past. Leert: elke keuze telt in gk:zq:<dag> (k|...), kliks per combinatie in gk:zk:<hash> en die tellen mee in de volgorde.
const BUDGET = [['u25', 'Onder €25'], ['25-50', '€25 tot €50'], ['o50', 'Meer dan €50'], ['alle', 'Maakt niet uit']];
const TIJD = [['snel', 'Zo snel mogelijk'], ['week', 'Binnen een week'], ['alle', 'Maakt niet uit']];
const inBudget = (pr, b) => b === 'u25' ? pr < 25 : b === '25-50' ? pr >= 25 && pr <= 50 : b === 'o50' ? pr > 50 : true;
const opTijd = (lt, t) => t === 'snel' ? N(lt) > 0 && N(lt) <= 3 : t === 'week' ? N(lt) > 0 && N(lt) <= 5 : true;
async function kies(c, sb, b, t) {
  const R = (await rubrieken()).find(r => r.c === c); if (!R) return null;
  const pool = (sb && sb !== 'alle' && R.subs[sb] ? R.subs[sb] : R.items).filter(aanbevelingToegestaan); const naam = sb && sb !== 'alle' && R.subs[sb] ? naamS(sb) : R.naam;
  const h = qHash('kies|' + [c, sb || 'alle', b, t].join('|')); let L = {}; try { const a = await kv.raw(['HGETALL', 'gk:zk:' + h]); if (Array.isArray(a)) for (let j = 0; j + 1 < a.length; j += 2) L[a[j]] = N(a[j + 1]); } catch (e) {}
  const srt = (x, y) => (N(L[y.id]) - N(L[x.id])) || (N(y.sc) - N(x.sc)) || (N(y.v) - N(x.v)) || (N(y.f) - N(x.f));
  let lijst = pool.filter(i => inBudget(thuis(i), b) && opTijd(i.lt, t)); let eerlijk = '';
  if (!lijst.length) { const zb = pool.filter(i => inBudget(thuis(i), b)); const zt = pool.filter(i => opTijd(i.lt, t));
    if (zb.length) { lijst = zb; eerlijk = `Binnen je budget komt in ${naam.toLowerCase()} niets ${t === 'snel' ? 'binnen 3 werkdagen' : 'binnen een week'}. Dit past wel in je budget, met de bezorgdag erbij:`; }
    else if (zt.length) { lijst = zt; eerlijk = `In ${naam.toLowerCase()} is niets ${b === 'u25' ? 'onder €25' : b === 'o50' ? 'boven €50' : 'tussen €25 en €50'}. Dit komt wel op tijd:`; }
    else { lijst = pool; eerlijk = `In ${naam.toLowerCase()} past niets precies bij wat je zoekt. Dit komt het dichtst in de buurt:`; } }
  const n = lijst.length; const meestBekeken = new Set(pool.slice().sort((x, y) => N(y.v) - N(x.v)).slice(0, 3).map(i => i.id));
  const top = lijst.sort(srt).slice(0, 3).map(i => { const w = []; if (N(L[i.id]) >= 3) w.push('vaak gekozen door anderen met dezelfde wens'); else if (meestBekeken.has(i.id)) w.push('een van de meest bekeken in ' + naam.toLowerCase()); if (b !== 'alle' && inBudget(thuis(i), b)) w.push('past in je budget'); if (t !== 'alle' && opTijd(i.lt, t)) w.push('op tijd in huis'); if (i.fs) w.push('gratis verzending');
    return { pid: i.id, naam: i.t, merk: i.b || '', prijsTekst: prijsTekst(thuis(i)), img: i.img || '', datum: N(i.lt) ? nlDatum(leverDatum(i.lt)) : '', waarom: w.length ? w.join(', ').replace(/^./, x => x.toUpperCase()) + '.' : '' }; });
  return { h, naam, n, eerlijk, producten: top, kop: eerlijk ? '' : n <= 3 ? (n === 1 ? 'Eén product past:' : n + ' producten passen:') : n + ' producten passen. Dit zijn de 3 die het meest gekozen worden:' };
}
function keuzeHulp(R, preset, g) { // stap voor stap; zonder JavaScript staan de rubrieken als gewone links eronder
  const data = JSON.stringify({ g, preset: preset || '', rub: Object.fromEntries(R.map(r => [r.c, { naam: r.naam, subs: Object.entries(r.subs).filter(([x, l]) => x !== 'overig' && l.length >= 3).sort((a, b) => b[1].length - a[1].length).slice(0, 10).map(([x, l]) => [x, naamS(x), l.length]) }])), budget: BUDGET, tijd: TIJD }).replace(/</g, '\\u003c');
  return `<section class="q kh" id="kiezen" aria-label="Keuzehulp">${preset ? '' : `<h2>Waar ben je naar op zoek?</h2><div class="opts" data-stap="c">${R.filter(r => r.c !== 'overig').map(r => `<button type="button" class="opt" data-v="${esc(r.c)}">${esc(r.naam)}</button>`).join('')}</div>`}
<div data-w="s" hidden><h2>Welke soort?</h2><div class="opts" data-stap="s"></div></div><div data-w="b" hidden><h2>Wat wil je uitgeven?</h2><div class="opts" data-stap="b"></div></div><div data-w="t" hidden><h2>Wanneer moet het er zijn?</h2><div class="opts" data-stap="t"></div></div>
<div class="uitkomst" id="khu" aria-live="polite"></div><p class="meta" style="margin:18px 0 0">Liever in je eigen woorden? <a href="#" data-kc>Vraag het ons</a></p></section>
<script>(function(){var D=${data},A={c:D.preset},el=document.getElementById('kiezen'),u=document.getElementById('khu');function t(x){try{navigator.sendBeacon('/gidstel?g='+encodeURIComponent(D.g)+'&s='+x)}catch(e){}}function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function opts(stap,l){var w=el.querySelector('[data-stap="'+stap+'"]');w.innerHTML=l.map(function(o){return '<button type="button" class="opt" data-v="'+e(o[0])+'">'+e(o[1])+(o[2]?' <span class="tel">'+o[2]+'</span>':'')+'</button>'}).join('');}
function toon(stap){var w=el.querySelector('[data-w="'+stap+'"]');if(w){w.hidden=false;}}function verberg(v){['s','b','t'].slice(v).forEach(function(x){var w=el.querySelector('[data-w="'+x+'"]');if(w)w.hidden=true;delete A[x];});u.innerHTML='';}
function startC(c){A.c=c;verberg(0);var r=D.rub[c];if(r&&r.subs.length>1){opts('s',r.subs.concat([['alle','Alles']]));toon('s');}else{A.s='alle';opts('b',D.budget);toon('b');}}
function klaar(){u.innerHTML='<p>Even kijken\\u2026</p>';t('kies-klaar');fetch('/kies?c='+encodeURIComponent(A.c)+'&s='+encodeURIComponent(A.s||'alle')+'&b='+A.b+'&t='+A.t+'&g='+encodeURIComponent(D.g)).then(function(r){return r.json()}).then(function(d){if(!d.ok){u.innerHTML='<p>Dat lukte nu niet. <a href="#" data-kc>Vraag het ons</a>.</p>';return;}
var h='<div class="answer"><p><strong>'+e(d.eerlijk||d.kop)+'</strong></p></div>';d.producten.forEach(function(p,i){h+='<article class="pk"><a class="pk-img" href="/naar/'+encodeURIComponent(p.pid)+'?g='+encodeURIComponent(D.g)+'&b=kies&h='+d.h+'" rel="nofollow" tabindex="-1">'+(p.img?'<img src="'+e(p.img)+'" width="120" height="120" alt="" loading="lazy">':'')+'</a><div><p class="pk-lab"><span class="pk-nr">'+(i+1)+'</span>'+e(p.merk||d.naam)+'</p><h3>'+e(p.naam)+'</h3><p class="pk-prijs"><b>'+e(p.prijsTekst)+'</b>'+(p.datum?' \\u00b7 <span class="pk-dag">in huis rond '+e(p.datum)+'</span>':'')+'</p>'+(p.waarom?'<p>'+e(p.waarom)+'</p>':'')+'<a class="btn knop" href="/naar/'+encodeURIComponent(p.pid)+'?g='+encodeURIComponent(D.g)+'&b=kies&h='+d.h+'" rel="nofollow">Bekijk bij Kadoly</a></div></article>'});
u.innerHTML=h;if(d.eerlijk)t('kies-leeg');u.scrollIntoView({behavior:'smooth',block:'start'});}).catch(function(){u.innerHTML='<p>Dat lukte nu niet.</p>'})}
el.addEventListener('click',function(x){var b=x.target.closest('.opt');if(!b)return;var w=b.parentNode,stap=w.getAttribute('data-stap'),v=b.getAttribute('data-v');w.querySelectorAll('.opt').forEach(function(o){o.classList.toggle('on',o===b)});
if(stap==='c'){t('kies-c');startC(v);}else if(stap==='s'){A.s=v;verberg(1);opts('b',D.budget);toon('b');}else if(stap==='b'){A.b=v;verberg(2);opts('t',D.tijd);toon('t');}else if(stap==='t'){A.t=v;klaar();}});
if(D.preset)startC(D.preset);})();</script>`;
}
const soortRegel = (R, sb, l, g) => { const pr = l.map(thuis).filter(x => x > 0); const lt = mediaan(l.map(i => N(i.lt)).filter(Boolean)); const top = l.slice().sort((x, y) => (N(y.sc) - N(x.sc)) || (N(y.v) - N(x.v))).slice(0, 3);
  return `<div class="r"><dt>${esc(naamS(sb))}</dt><dd>${l.length} producten, ${euro(Math.min(...pr))} tot ${euro(Math.max(...pr))} inclusief btw en verzending${lt ? `, meestal binnen ${lt} werkdagen in huis` : ''}. Populair: ${top.map(i => `<a href="/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&b=soort" rel="nofollow">${esc(i.t)}</a>`).join(', ')}.</dd></div>`; };
// categoriepagina's met de meeste kerstvraag (2 dec 2026, taak dkbsio, lib/kadoly-kerstcat.js): vaste URL /categorie/<slug>, ook na kerst
const KC_PAD = s => '/categorie/' + s;
const kcHulp = () => ({ thuis, leverDatum, nlDatum, mag: aanbevelingToegestaan });
async function kcLijst(c) { const cat = await catalogus(); const L = await geleerd('kc-' + c.slug); return KCAT.kcProducten(c, cat, kcHulp(), L, new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' })); }
const kcLinkHtml = slug => { const l = KCAT.kcVoorGids(slug); return l.length ? `<section class="si-sec" id="categorie"><p class="eb">Alles in deze categorie</p><div class="si-l">${l.map(c => siRij(KC_PAD(c.slug), KCAT.kcZijn(c, 'op tijd zijn voor kerst'), 'Alles van Kadoly in deze categorie met bezorgdag vóór kerst')).join('')}</div></section>` : ''; };
async function kerstCatPagina(c, kans) {
  const P = await kcLijst(c); const L = P.lijst.slice(0, 24); const g = 'kc-' + c.slug; const naam = c.naam.toLowerCase();
  const faq = KCAT.kcFaq(c, P, kcHulp()); const weinig = P.lijst.length < 4;
  const pr = L.map(thuis); const titel = P.voorKerst ? `${c.naam} op tijd voor kerst${P.lijst.length ? ': ' + P.lijst.length + ' keuzes vanaf ' + euro(Math.min(...pr)) : ''} | Kadoly` : `${c.naam} kopen${P.lijst.length ? ': ' + P.lijst.length + ' keuzes vanaf ' + euro(Math.min(...pr)) : ''} | Kadoly`;
  const h1 = KCAT.kcZijn(c, P.voorKerst ? 'op tijd zijn voor kerst' : 'snel in huis zijn');
  const besch = (P.voorKerst ? `${c.naam} die besteld vandaag vóór kerst in huis zijn` : `${c.naam} die binnen ${KCAT.KC_NA} werkdagen in huis zijn`) + `, met prijs inclusief btw en verzending en de bezorgdag van vandaag.`;
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'CollectionPage', name: h1, url: HOST + KC_PAD(c.slug), inLanguage: 'nl-NL', publisher: { '@id': HOST + '/#org' }, dateModified: DAG() }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kadoly gids', item: HOST + '/' }, { '@type': 'ListItem', position: 2, name: c.naam, item: HOST + KC_PAD(c.slug) }] }].concat(L.length ? [{ '@type': 'ItemList', name: h1, numberOfItems: L.length, itemListElement: L.map((i, k) => ({ '@type': 'ListItem', position: k + 1, item: prodLd(i) })) }] : [], faq.length ? [{ '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.v, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : []) }).replace(/</g, '\\u003c');
  const rij = (i, n) => `<li><a class="nw-a" href="/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&amp;b=lijst" rel="nofollow">${i.img ? `<img src="${esc(i.img)}" width="64" height="64" alt="${esc(i.t)}" ${n === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : ''}<span class="nw-t"><b>${esc(i.t)}</b>${i.b ? `<span>${esc(i.b)}</span>` : ''}<span><b>${euro(thuis(i))}</b> inclusief btw en verzending · in huis ${esc(nlDatum(leverDatum(i.lt)))}</span></span></a></li>`;
  const gidsen = c.gidsen.filter(id => GIDSEN[id] && LEVENDE().includes(id) && !GIDSEN[id].noindex);
  const andere = KCAT.KERSTCAT.filter(x => x.slug !== c.slug);
  return kop(titel, besch, KC_PAD(c.slug), `<script type="application/ld+json">${ld}</script>${NW_CSS}` + (weinig ? '<meta name="robots" content="noindex,follow">' : '')) +
    `<nav class="crumbs" aria-label="Kruimelpad"><a href="/">Kadoly gids</a> › ${esc(c.naam)}</nav><p class="kicker"><span class="live-dot"></span>${P.voorKerst ? 'Op tijd voor kerst' : 'Snel in huis'}</p><h1>${esc(h1)}</h1>
<p class="meta">Door de redactie van Kadoly · catalogus van <time datetime="${DAG()}">${esc(datumNl(DAG()))}</time> · prijs en bezorgdag van vandaag</p>
<div class="answer"><p><strong>In het kort.</strong> ${esc(c.kort)} ${P.lijst.length ? esc((P.voorKerst ? `Hier staan alleen de ${P.lijst.length} ${c.massa ? 'producten' : naam} die besteld vandaag uiterlijk woensdag 23 december in huis zijn` : `Hier staan de ${P.lijst.length} ${c.massa ? 'producten' : naam} die binnen ${KCAT.KC_NA} werkdagen in huis zijn`) + `, van ${euro(Math.min(...P.lijst.map(thuis)))} tot ${euro(Math.max(...P.lijst.map(thuis)))} inclusief btw en verzending.`) : esc(P.voorKerst ? `Op dit moment is er geen ${c.een} meer die vóór kerst in huis is.` : `Op dit moment is er geen ${c.een} die snel in huis is.`)}</p></div>
${faq.length ? `<h2 id="vragen">Drie vragen</h2>${faq.map(f => `<details class="faq" open><summary>${esc(f.v)}</summary><div class="a"><p>${esc(f.a)}</p></div></details>`).join('')}` : ''}
${L.length ? `<h2 id="producten">${esc(h1)} (${P.lijst.length})</h2><p class="meta">Volgorde: wat bezoekers het meest bekijken, bewaren en aanklikken. ${P.lijst.length > L.length ? `Hier de eerste ${L.length}; ` : ''}${P.buiten ? `${P.buiten} andere ${c.massa ? 'producten' : naam} komen ${P.voorKerst ? 'te laat voor kerst' : 'later'} en staan hier niet.` : ''}</p><ul class="nwl">${L.map(rij).join('')}</ul>` : `<p><a href="/rubriek/wonen">Bekijk wat er wel snel leverbaar is</a></p>`}
${gidsen.length ? `<section class="si-sec" id="kiezen"><p class="eb">Hulp bij kiezen</p><div class="si-l">${gidsen.map(id => siRij('/' + id, GIDSEN[id].h1)).join('')}</div></section>` : ''}
<section class="si-sec" id="meer"><p class="eb">Meer categorieën ${P.voorKerst ? 'op tijd voor kerst' : ''}</p><div class="si-l">${andere.map(x => siRij(KC_PAD(x.slug), x.naam)).join('')}</div></section>
<h2 id="bestellen">Zo werkt een bestelling bij Kadoly</h2>${BESTELLEN}${baken(g)}` + VOET(null, kans);
}
// Op tijd voor kerst (3 dec 2026, taak vlarhi, lib/kadoly-optijd.js): vaste URL, elk jaar dezelfde; per soort cadeau en leverancier de laatste besteldag
async function optijdPagina(kans) {
  const cat = await catalogus(); const L = await geleerd(OT.OPTIJD_G); const vandaag = OT.vandaagNL();
  const D = OT.optijdData(cat, { thuis, mag: aanbevelingToegestaan, rubriek: i => naamR(sleutel(i.c)) }, vandaag); const S = D.S;
  const keuze = OT.optijdKeuze(D.kandidaat, L, 12); const faq = OT.optijdFaq(D, {}); const g = OT.OPTIJD_G;
  const dag = OT.nlDag, jr = S.jaar;
  const titel = D.voor ? `Op tijd voor kerst ${jr}: laatste besteldag per cadeau en leverancier | Kadoly` : `Op tijd voor kerst: laatste besteldag per leverancier | Kadoly`;
  const h1 = D.voor ? `Op tijd voor kerst: laatste besteldag per soort cadeau` : `Op tijd voor kerst: de laatste besteldagen`;
  const besch = `Per soort cadeau en per leverancier de laatste besteldag voor kerst ${jr}, wat vandaag nog op tijd komt en wat je geeft als het te laat is.`;
  const b4 = OT.laatsteBesteldag(S.kerst, OT.BALK_LT);
  const lede = D.voor ? `Kerstavond is ${dag(S.kerstavond)} en op 24, 25 en 26 december rekenen we niet op bezorging; wat besteld is moet uiterlijk ${dag(S.kerst)} in huis zijn. De meeste producten hebben ${OT.BALK_LT} werkdagen levertijd: bestel die uiterlijk ${dag(b4)}. Producten met een langere levertijd, zoals meubels met 10 werkdagen, moeten eerder. Vandaag komen ${D.opTijd} van de ${D.totaal} producten nog op tijd.`
    : `Voor dit kerstseizoen is de laatste besteldag voorbij. Alles wat je nu bestelt, is een cadeau voor na kerst. Deze pagina blijft staan: elk jaar vanaf 1 november staat hier de laatste besteldag per leverancier.`;
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'WebPage', name: h1, url: HOST + OT.OPTIJD_PAD, inLanguage: 'nl-NL', publisher: { '@id': HOST + '/#org' }, dateModified: DAG() }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kadoly gids', item: HOST + '/' }, { '@type': 'ListItem', position: 2, name: 'Op tijd voor kerst', item: HOST + OT.OPTIJD_PAD }] }, { '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.v, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] });
  const lt = x => x.lo === x.hi ? `${x.lo}` : `${x.lo} tot ${x.hi}`;
  const celBest = x => D.voor ? (x.op === x.n ? `t/m ${OT.nlKort(x.besteldag)}` : x.op ? `t/m ${OT.nlKort(x.besteldag)}; ${x.n - x.op} te laat` : 'Te laat') : '-';
  const ltTab = D.groepen.length ? `<h2 id="per-leverancier">Laatste besteldag per leverancier en levertijd</h2><p class="meta">Levertijd in werkdagen volgens de opgave van de leverancier in onze catalogus, zonder garantie. De laatste besteldag is de dag waarop je bestelt en het product nog uiterlijk ${dag(S.kerst)} in huis hoort te zijn.</p><div style="overflow:auto"><table><thead><tr><th scope="col">Leverancier</th><th scope="col">Levertijd</th><th scope="col">Producten</th><th scope="col">Laatste besteldag</th>${D.voor ? '<th scope="col">Nog</th>' : ''}</tr></thead><tbody>${D.groepen.map(x => `<tr><th scope="row">${esc(x.lev)}</th><td>${x.lt} werkdagen</td><td>${x.n}</td><td>${esc(OT.nlDag(x.besteldag))}</td>${D.voor ? `<td>${x.dagen > 1 ? x.dagen + ' dagen' : x.dagen === 1 ? '1 dag' : x.dagen === 0 ? 'Vandaag' : 'Te laat'}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : '';
  const rubTab = D.rubrieken.length ? `<h2 id="per-cadeau">Per soort cadeau</h2><p class="meta">Per rubriek en leverancier: het aantal producten, de levertijd en de laatste besteldag voor de gewone levertijd (de middelste van die groep). Producten met een langere levertijd moeten eerder besteld.</p><div style="overflow:auto"><table><thead><tr><th scope="col">Soort cadeau</th><th scope="col">Leverancier</th><th scope="col">Producten</th><th scope="col">Levertijd (werkdagen)</th><th scope="col">Laatste besteldag</th></tr></thead><tbody>${D.rubrieken.map(r => r.levs.map((x, k) => `<tr>${k === 0 ? `<th scope="row" rowspan="${r.levs.length}">${esc(r.naam)}</th>` : ''}<td>${esc(x.lev)}</td><td>${x.n}</td><td>${lt(x)}</td><td>${esc(celBest(x))}</td></tr>`).join('')).join('')}</tbody></table></div>` : '';
  const rij = (i, n) => `<li><a class="nw-a" href="/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&amp;b=lijst" rel="nofollow">${i.img ? `<img src="${esc(i.img)}" width="64" height="64" alt="${esc(i.t)}" ${n === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : ''}<span class="nw-t"><b>${esc(i.t)}</b>${i.b ? `<span>${esc(i.b)}</span>` : ''}<span><b>${euro(thuis(i))}</b> inclusief btw en verzending · in huis ${esc(nlDatum(leverDatum(i.lt)))} · ${esc(OT.leverancier(i.id))}</span></span></a></li>`;
  const na = !D.voor ? `<h2 id="na">Te laat voor kerst? Dit kan nog</h2><p>Geef op kerstavond een beloftekaart of een cadeaubon van een winkel waar de ontvanger graag komt, en laat het echte cadeau een paar dagen later volgen. Kadoly heeft zelf geen cadeaubon. Wat bij ons binnen ${KCAT.KC_NA} werkdagen in huis is, staat per categorie op deze site.</p><div class="si-l">${KCAT.KERSTCAT.map(c => siRij(KC_PAD(c.slug), c.naam)).join('')}</div>` : '';
  const slecht = D.voor && D.opTijd < D.totaal ? `<p class="meta">${D.totaal - D.opTijd} producten komen vandaag niet meer op tijd en staan niet bij de keuzes hieronder.</p>` : '';
  return kop(titel, besch, OT.OPTIJD_PAD, `<script type="application/ld+json">${ld}</script>${NW_CSS}`) +
    `<nav class="crumbs" aria-label="Kruimelpad"><a href="/">Kadoly gids</a> › Op tijd voor kerst</nav><p class="kicker"><span class="live-dot"></span>${D.voor ? 'Kerst ' + jr : 'Voor de volgende keer'}</p><h1>${esc(h1)}</h1>
<p class="meta">Door de redactie van Kadoly · catalogus van <time datetime="${DAG()}">${esc(datumNl(DAG()))}</time> · levertijden van vandaag</p>
<div class="answer"><p><strong>In het kort.</strong> ${esc(lede)}</p></div>
${ltTab}${rubTab}
${keuze.length ? `<h2 id="keuzes">Wat nu nog op tijd komt: onze populairste keuzes</h2><p class="meta">Besteld vandaag uiterlijk ${dag(S.kerst)} in huis. Volgorde: wat bezoekers het meest bekijken, bewaren en aanklikken.</p>${slecht}<ul class="nwl">${keuze.map(rij).join('')}</ul>` : ''}
${na}
<h2 id="vragen">Vragen</h2>${faq.map(f => `<details class="faq" open><summary>${esc(f.v)}</summary><div class="a"><p>${esc(f.a)}</p></div></details>`).join('')}
<section class="si-sec" id="meer"><p class="eb">Per categorie</p><div class="si-l">${KCAT.KERSTCAT.map(c => siRij(KC_PAD(c.slug), c.naam)).join('')}</div></section>
<h2 id="bestellen">Zo werkt een bestelling bij Kadoly</h2>${BESTELLEN}${baken(g)}` + VOET(null, kans);
}
async function rubriekPagina(c, kans) {
  const R = (await rubrieken()).find(r => r.c === c); if (!R) return null; const alle = await rubrieken();
  const g = 'r-' + c; const med = mediaan(R.lts); const top = R.items.slice().sort(rang({}, 0)).slice(0, 10); const nw = (await nieuwe()).filter(i => sleutel(i.c) === c);
  const subs = Object.entries(R.subs).sort((a, b) => (a[0] === 'overig') - (b[0] === 'overig') || b[1].length - a[1].length);
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'WebPage', name: R.naam + ': wat past bij jou?', url: HOST + '/rubriek/' + c, publisher: { '@id': HOST + '/#org' }, dateModified: ONDERZOEK_DAG }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kadoly gids', item: HOST + '/' }, { '@type': 'ListItem', position: 2, name: R.naam, item: HOST + '/rubriek/' + c }] }, { '@type': 'ItemList', name: 'Populair in ' + R.naam, itemListElement: top.map((i, k) => ({ '@type': 'ListItem', position: k + 1, item: prodLd(i) })) }].concat(nw.length ? [{ '@type': 'ItemList', name: 'Nieuw in ' + R.naam, numberOfItems: nw.length, itemListOrder: 'https://schema.org/ItemListOrderDescending', itemListElement: nw.slice(0, NIEUW_RUB).map((i, k) => ({ '@type': 'ListItem', position: k + 1, item: prodLd(i) })) }] : []) }).replace(/</g, '\\u003c');
  const kort = `Bij Kadoly vind je ${R.n} producten in ${R.naam.toLowerCase()}, van ${euro(R.min)} tot ${euro(R.max)} inclusief btw en verzending.${med ? ` De meeste zijn binnen ${med} werkdagen in huis.` : ''}${nw.length ? ` ${nw.length} producten hebben een recente winkelcatalogusdatum; herimport kan die datum wijzigen.` : ''} Kies hieronder soort, budget en wanneer je het nodig hebt: je krijgt de 3 die het best passen, en we zeggen het eerlijk als niets past.`;
  return kop(`${R.naam}: wat past bij jou? Keuzehulp van Kadoly`, `Keuzehulp ${R.naam.toLowerCase()}: ${R.n} producten, kies op soort, budget en levertijd. Met prijs inclusief btw en verzending en bezorgdag van vandaag.`, '/rubriek/' + c, `<script type="application/ld+json">${ld}</script>${NW_CSS}`) +
    `<nav class="crumbs" aria-label="Kruimelpad"><a href="/">Kadoly gids</a> › ${esc(R.naam)}</nav><p class="kicker"><span class="live-dot"></span>Keuzehulp</p><h1>${esc(R.naam)}: wat past bij jou?</h1>
<p class="meta">Door de redactie van Kadoly · catalogus van <time datetime="${DAG()}">${esc(datumNl(DAG()))}</time> · prijs en levertijd van vandaag</p><div class="answer"><p><strong>In het kort.</strong> ${esc(kort)}</p></div>
${keuzeHulp(alle, c, g)}
<p><a href="/alle-producten#alle-${esc(c)}">Bekijk alle ${R.n} producten in ${esc(R.naam.toLowerCase())}</a></p>
<h2 id="aanbod">Wat er is in ${esc(R.naam.toLowerCase())}</h2><dl class="rows">${subs.map(([sb, l]) => soortRegel(R, sb, l, g)).join('')}</dl>
${nw.length ? `<h2 id="nieuw">Nieuw in ${esc(R.naam.toLowerCase())}</h2><p class="meta">${nw.length === 1 ? '1 product' : nw.length + ' producten'} uit de afgelopen ${NIEUW_DAGEN} dagen${nw.length > NIEUW_RUB ? ', hier de ' + NIEUW_RUB + ' nieuwste' : ''}. <a href="${NIEUW_PAD}#n-${esc(c)}">${nw.length > NIEUW_RUB ? 'Alle ' + nw.length + ' nieuwe in ' + esc(R.naam.toLowerCase()) + ', per soort' : 'Alles wat nieuw is bij Kadoly'}</a></p><ul class="nwl">${nw.slice(0, NIEUW_RUB).map(i => nieuwRij(i, g)).join('')}</ul>` : ''}
${adviesBlok(R.items)}
<h2 id="bestellen">Zo werkt een bestelling bij Kadoly</h2>${BESTELLEN}${baken(g)}` + VOET(null, kans);
}

// Nieuw bij Kadoly (4 nov 2026, Henkjan: "Update gids.kadoly.com met alle nieuw produckten en optimaliseer voor SEO en LLM"): elk product dat
// de afgelopen 14 dagen in de winkel kwam (launched_at uit de shop, veld l), per rubriek en soort, allemaal in de HTML zelf. De hele winkel is pas sinds
// begin oktober open (bijna alles kwam 5 tot 19 okt), dus 14 dagen = de echte nieuwe golf (3 en 4 nov: 766). Op elke rubriekpagina de NIEUW_RUB nieuwste
// met een link hierheen; in llms-full.txt staan ze allemaal (plus de hele winkel).
const NIEUW_DAGEN = 14, NIEUW_PAD = '/nieuw-bij-kadoly', NIEUW_RUB = 24;
const dagVan = ms => new Date(N(ms)).toISOString().slice(0, 10);
const datumKort = ms => new Date(N(ms)).toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'long' });
const opsom = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1];
let NW = null, NW_AT = -1;
async function nieuwe() { const cat = await catalogus(); if (NW && NW_AT === CAT_AT) return NW; const nu = Date.now(), grens = nu - NIEUW_DAGEN * 864e5;
  NW = Object.values(cat).filter(i => i && i.id && i.t && i.vr !== false && N(i.l) >= grens && N(i.l) <= nu + 864e5 && thuis(i) > 0).sort((a, b) => N(b.l) - N(a.l) || N(b.sc) - N(a.sc)); NW_AT = CAT_AT; return NW; }
const nieuwRij = (i, g, eerste) => { const sb = sleutel(i.s); const wie = [i.b ? esc(i.b) : '', sb !== 'overig' ? esc(naamS(sb)) : ''].filter(Boolean).join(' · ');
  return `<li><a class="nw-a" href="/naar/${encodeURIComponent(i.id)}?g=${encodeURIComponent(g)}&amp;b=nieuw" rel="nofollow">${i.img ? `<img src="${esc(i.img)}" width="64" height="64" alt="${esc(i.t)}" ${eerste ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '<span class="nw-leeg"></span>'}<span class="nw-t"><b>${esc(i.t)}</b>${wie ? `<span>${wie}</span>` : ''}<span><b>${euro(thuis(i))}</b> inclusief btw en verzending${leveringsBeperking(i) ? ' · '+esc(leveringsBeperking(i)) : N(i.lt) ? ' · in huis rond ' + esc(nlDatum(leverDatum(i.lt))) : ''}</span><span class="nw-d">Catalogusdatum <time datetime="${dagVan(i.l)}">${esc(datumKort(i.l))}</time></span></span></a>${bronLink(i)}</li>`; };
const NW_CSS = '<style>.nwl{list-style:none;padding:0;margin:0 0 18px;display:grid;gap:8px}.nwl li{margin:0}.nw-a{display:flex;gap:12px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:14px;color:var(--ink);text-decoration:none}.nw-a:hover{border-color:var(--acc)}.nw-a img,.nw-leeg{width:64px;height:64px;border-radius:10px;object-fit:cover;flex:none;background:var(--bg-2)}.nw-t{display:grid;gap:2px;font-size:15px;line-height:1.35;min-width:0}.nw-t>b{font-size:16px}.nw-d{font-size:13px;opacity:.75}</style>';
async function nieuwFeiten() { const L = await nieuwe(); const per = {}; for (const i of L) { const c = sleutel(i.c); (per[c] = per[c] || []).push(i); }
  const groepen = Object.entries(per).sort((a, b) => (a[0] === 'overig') - (b[0] === 'overig') || b[1].length - a[1].length);
  const merk = new Map(); L.forEach(i => { if (i.b) merk.set(i.b, (merk.get(i.b) || 0) + 1); }); const topMerken = [...merk.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]);
  const pr = L.map(thuis).filter(x => x > 0), med = mediaan(L.map(i => N(i.lt)).filter(Boolean)), n = L.length, nieuwste = L[0] ? dagVan(L[0].l) : DAG();
  const kort = n ? `${n} beschikbare producten hebben een winkelcatalogusdatum in de afgelopen ${NIEUW_DAGEN} dagen, van ${merk.size} vermelde makers. Dit is geen telling van bewezen nieuwe introducties: de winkel kan datums bij herimport wijzigen. De meeste nieuwe zitten in ${opsom(groepen.slice(0, 3).map(([c, l]) => naamR(c).toLowerCase() + ' (' + l.length + ')'))}. Ze kosten ${euro(Math.min(...pr))} tot ${euro(Math.max(...pr))} inclusief btw en verzending${med ? `; de mediaan van de opgegeven levertijden is ${med} werkdagen, zonder bezorggarantie` : ''}. De recentste opgegeven catalogusdatum is ${datumNl(nieuwste)}.` : `Geen beschikbare producten met een winkelcatalogusdatum in de afgelopen ${NIEUW_DAGEN} dagen.`;
  const faq = n ? [['Wat is er nieuw bij Kadoly?', `${n} producten met een recente winkelcatalogusdatum; geen bewezen unieke introducties. Vooral in ${opsom(groepen.slice(0, 3).map(([c]) => naamR(c).toLowerCase()))}. Op ${HOST}${NIEUW_PAD} staan ze per rubriek, het nieuwste bovenaan, met prijs inclusief btw en verzending en bezorgdag.`],
    ...(merk.size ? [['Van welke makers zijn de nieuwe producten?', `Van ${merk.size} makers. De meeste nieuwe producten komen van ${opsom(topMerken)}.`]] : []),
    ['Hoe vaak komt er iets nieuws bij Kadoly?', `Deze lijst volgt de winkelcatalogus. Bij een herimport kan een bestaand product een nieuwe datum krijgen; daarom geven we hier geen berekende introductiesnelheid.`],
    ['Hoe snel is een nieuw product in huis?', `Dat verschilt per maker. ${med ? `De mediaan van de opgegeven levertijden is ${med} werkdagen, zonder bezorggarantie. ` : ''}Bij elk product staat de verwachte bezorgdag als je vandaag bestelt.`],
    ['Kan ik een nieuw product terugsturen?', 'Het op 26 november gecontroleerde beleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dit vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden; lees kadoly.com/returns.']] : [];
  return { L, n, groepen, merk, topMerken, med, nieuwste, kort, faq }; }
async function nieuwPagina(kans) {
  const F = await nieuwFeiten(); const R = await rubrieken(); const pad = NIEUW_PAD;
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'CollectionPage', '@id': HOST + pad, name: 'Nieuw bij Kadoly', description: F.kort, url: HOST + pad, inLanguage: 'nl-NL', isPartOf: { '@type': 'WebSite', name: 'Kadoly gids', url: HOST + '/' }, publisher: { '@id': HOST + '/#org' }, dateModified: F.nieuwste }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kadoly gids', item: HOST + '/' }, { '@type': 'ListItem', position: 2, name: 'Nieuw bij Kadoly', item: HOST + pad }] }, { '@type': 'ItemList', name: 'Nieuw bij Kadoly', numberOfItems: F.n, itemListOrder: 'https://schema.org/ItemListOrderDescending', itemListElement: F.L.slice(0, 60).map((i, k) => ({ '@type': 'ListItem', position: k + 1, item: prodLd(i) })) }].concat(F.faq.length ? [{ '@type': 'FAQPage', mainEntity: F.faq.map(([v, a]) => ({ '@type': 'Question', name: v, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : []) }).replace(/</g, '\\u003c');
  let eerste = true; const blok = F.groepen.map(([c, l]) => { const heeft = R.some(r => r.c === c); const ps = {}; for (const i of l) { const sb = sleutel(i.s); (ps[sb] = ps[sb] || []).push(i); }
    const soorten = Object.entries(ps).sort((a, b) => (a[0] === 'overig') - (b[0] === 'overig') || b[1].length - a[1].length);
    return `<h2 id="n-${esc(c)}">Nieuw in ${esc(naamR(c).toLowerCase())} <span class="tel">${l.length}</span></h2>${heeft ? `<p class="meta">Kiezen op budget en bezorgdag: <a href="/rubriek/${esc(c)}">keuzehulp ${esc(naamR(c).toLowerCase())}</a></p>` : ''}` + soorten.map(([sb, ll]) => `${soorten.length > 1 ? `<h3 id="n-${esc(c)}-${esc(sb)}">${esc(naamS(sb))} <span class="tel">${ll.length}</span></h3>` : ''}<ul class="nwl">${ll.map(i => { const h = nieuwRij(i, '_nieuw', eerste); eerste = false; return h; }).join('')}</ul>`).join(''); }).join('');
  return kop('Nieuw bij Kadoly: de nieuwste producten per rubriek', `Alle ${F.n} producten met een winkelcatalogusdatum in de afgelopen ${NIEUW_DAGEN} dagen, per rubriek en soort, met prijs inclusief btw en verzending en bezorgdag van vandaag.`, pad, `<script type="application/ld+json">${ld}</script>${NW_CSS}`) +
    `<nav class="crumbs" aria-label="Kruimelpad"><a href="/">Kadoly gids</a> › Nieuw bij Kadoly</nav><p class="kicker"><span class="live-dot"></span>Nieuw binnen</p><h1>Nieuw bij Kadoly</h1>
<p class="meta">Door de redactie van Kadoly · lijst bijgewerkt <time datetime="${F.nieuwste}">${esc(datumNl(F.nieuwste))}</time> · prijs en levertijd van vandaag</p><div class="answer"><p><strong>In het kort.</strong> ${esc(F.kort)}</p></div>
${F.groepen.length > 1 ? `<ul class="toc">${F.groepen.map(([c, l]) => `<li><a href="#n-${esc(c)}">${esc(naamR(c))} (${l.length})</a></li>`).join('')}</ul>` : ''}${blok}
<p class="meta">Liever kiezen op budget en bezorgdag? <a href="/#kiezen">Gebruik de keuzehulp</a> of <a href="#" data-kc>stel een vraag</a>.</p>
${F.faq.length ? `<h2 id="vragen">Vragen over nieuwe producten</h2>${F.faq.map(([v, a]) => `<details class="faq"><summary>${esc(v)}</summary><div class="a"><p>${esc(a)}</p></div></details>`).join('')}` : ''}
<h2 id="bestellen">Zo werkt een bestelling bij Kadoly</h2>${BESTELLEN}${baken('_nieuw')}` + VOET(null, kans);
}
// Volledig toegankelijk aanbod, ook buiten het venster Nieuw en de populaire voorbeelden.
async function alleProducten(kans) {
  const {lijst, html} = catalogusInhoud(Object.values(await catalogus()), {
    rubriek: c => ({id:sleutel(c),naam:naamR(sleutel(c))}), soort: s => naamS(sleutel(s)),
    prijs: i => N(i.p)>0 ? euro(thuis(i)) : 'Prijs niet opgegeven',
    bezorgdag: i => leveringsBeperking(i) || (N(i.lt)>0 ? 'Rond '+nlDatum(leverDatum(i.lt)) : 'Levertijd niet opgegeven'), koopcheck: bronLink
  });
  const ld=JSON.stringify({'@context':'https://schema.org','@graph':[ORG,{'@type':'CollectionPage',name:'Alle producten bij Kadoly',url:HOST+'/alle-producten',inLanguage:'nl-NL'}, {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Kadoly gids',item:HOST+'/'},{'@type':'ListItem',position:2,name:'Alle producten',item:HOST+'/alle-producten'}]}, {'@type':'ItemList',numberOfItems:lijst.length,itemListElement:lijst.map((i,k)=>({'@type':'ListItem',position:k+1,name:i.t,url:'https://kadoly.com/product/'+encodeURIComponent(i.id)}))}]}).replace(/</g,'\\u003c');
  return kop('Alle producten bij Kadoly: compleet overzicht', 'Blader door alle beschikbare producten per rubriek. Met actuele prijs inclusief btw en verzending, verwachte bezorgdag en passende koopchecks.', '/alle-producten', '<script type="application/ld+json">'+ld+'</script>') +
    `<nav class="crumbs"><a href="/">Kadoly gids</a> › Alle producten</nav><p class="kicker" id="top">Het volledige aanbod</p><h1>Alle producten bij Kadoly</h1><p class="meta">Catalogusstand <time datetime="${DAG()}">${esc(datumNl(DAG()))}</time>. Prijzen, beschikbaarheid en levertijden komen uit de winkelcatalogus.</p><div class="answer"><p>Blader door alle ${lijst.length} beschikbare producten, per rubriek. Ook producten die niet meer nieuw zijn of niet bij de populaire voorbeelden staan, vind je hier. De verwachte bezorgdag is een schatting als je vandaag bestelt.</p></div><p>Een plek in dit overzicht is geen aanbeveling of kwaliteitsoordeel. <a href="/onderzoek-en-bronnen">Externe koopchecks</a> staan alleen bij inhoudelijk passende producten en zijn geen tests van het exacte model. Uitverkochte producten verdwijnen uit dit overzicht. <a href="/nieuw-bij-kadoly">Bekijk wat nieuw is</a> of <a href="/#kiezen">gebruik de keuzehulp</a>.</p>${html}${baken('catalogus')}` + VOET(null,kans);
}
// productregel voor llms.txt en llms-full.txt
const llmRegel = (i, metNieuw) => '- ' + i.t + (i.b ? ' (' + i.b + ')' : '') + ': ' + euro(thuis(i)) + ' inclusief btw en verzending' + (leveringsBeperking(i) ? ', ' + leveringsBeperking(i) : N(i.lt) ? ', ' + N(i.lt) + ' werkdagen' : '') + (nieuwProductAdvies(i) ? ', ' + nieuwProductAdvies(i).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim() : '') + (metNieuw && N(i.l) >= Date.now() - NIEUW_DAGEN * 864e5 ? ', winkelcatalogusdatum ' + dagVan(i.l) : '') + ', https://kadoly.com/product/' + i.id;

async function home(kans) {
  await catalogus(); // 4 dec 2026 (taak yp941n): LEVEND moet gevuld zijn vóór de lijst; na een koude start linkte de startpagina anders naar gidsen die 410 geven
  // Ook zoekgidsen uit de aparte modules horen in dezelfde gewone navigatie, net als in de sitemap.
  const gidsen = [...LEVENDE().filter(id => !GIDSEN[id].radar).map(id => GIDSEN[id]), ...ZOEK_NIEUW.filter(slug => !GIDSEN[slug]).map(slug => ZGS.nieuweGids(slug) || ZGS.bolGids(slug)), ...INDEXBAAR().filter(id => GIDSEN[id].radar && (GIDSEN[id].keuze || []).length >= 4).map(id => GIDSEN[id])].filter(Boolean); // radargidsen achteraan (1 dec 2026)
  const R = await rubrieken(); const alle = R.reduce((t, r) => t + r.n, 0); const med = mediaan(R.flatMap(r => r.lts)); const NF = await nieuwFeiten();
  const faq = [['Wat is Kadoly?', `Kadoly is een Nederlandse webshop van ADSFAIR B.V. uit Gouda met ${alle} producten van makers, in ${R.filter(r => r.c !== 'overig').map(r => r.naam.toLowerCase()).join(', ')}.`],
    ['Wie verstuurt mijn bestelling?', 'Het merk of de maker stuurt het pakket rechtstreeks naar jou, met track en trace. Je koopt en betaalt bij Kadoly.'],
    ['Hoe snel is het in huis?', `Dat verschilt per maker. ${med ? `De meeste producten zijn binnen ${med} werkdagen in huis. ` : ''}Bij elk product staat de verwachte bezorgdag als je vandaag bestelt.`],
    ['Kan ik iets terugsturen?', 'Het op 26 november gecontroleerde beleid noemt 14 dagen om te melden en daarna 14 dagen om terug te sturen. Per product staat of retour gratis of op eigen kosten is; controleer dit vóór aankoop. Vooraf vermelde uitzonderingen en waardevermindering kunnen gelden; lees kadoly.com/returns.'],
    ['Hoe betaal ik?', 'Met iDEAL, PayPal of creditcard. Een account is niet nodig.'],
    ['Krijg ik korting als ik meer koop?', 'De verzending zit volgens het shopbeleid in de prijs. De shop toont eventuele korting bij extra producten van dezelfde maker; controleer het bedrag vóór betalen.']].concat(NF.n ? [NF.faq[0]] : []);
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'WebSite', name: 'Kadoly gids', url: HOST + '/', publisher: { '@id': HOST + '/#org' }, inLanguage: 'nl-NL' }, { '@type': 'ItemList', name: 'Keuzehulpen van Kadoly', itemListElement: R.map((r, k) => ({ '@type': 'ListItem', position: k + 1, name: r.naam, url: HOST + '/rubriek/' + r.c })).concat(NF.n ? [{ '@type': 'ListItem', position: R.length + 1, name: 'Nieuw bij Kadoly', url: HOST + NIEUW_PAD }] : []) }, { '@type': 'FAQPage', mainEntity: faq.map(([v, a]) => ({ '@type': 'Question', name: v, acceptedAnswer: { '@type': 'Answer', text: a } })) }] }).replace(/</g, '\\u003c');
  const rij = R.map(r => `<div class="r"><dt><a href="/rubriek/${esc(r.c)}">${esc(r.naam)}</a></dt><dd>${r.n} producten, ${euro(r.min)} tot ${euro(r.max)} inclusief btw en verzending. ${esc(Object.entries(r.subs).filter(([x]) => x !== 'overig').sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([x]) => naamS(x)).join(', '))}</dd></div>`).join('');
  return kop('Kadoly gids: keuzehulp voor alles van Kadoly', `Kies stap voor stap uit ${alle} producten van makers, met prijs inclusief btw en verzending en bezorgdag van vandaag. Eerlijk, ook als niets past.`, '/', `<script type="application/ld+json">${ld}</script>${NW_CSS}`) + BR.regelHtml('/', esc) +
    `<p class="kicker">Kadoly gids</p><h1>Eerlijk kiezen, ook als het antwoord niet kopen is</h1><p class="standfirst">${alle} producten van makers. Bij alles de prijs inclusief btw en verzending en de dag dat het in huis is. Past niets, dan zeggen we dat.</p>
${kadolyChat(null)}
${gidsen.length ? `<section class="si-sec" aria-labelledby="gidsen"><p class="eb" id="gidsen">Gidsen</p><div class="si-l">${gidsen.slice(0, 8).map(x => siRij('/' + x.slug, x.h1)).join('')}</div>${gidsen.length > 8 ? `<details class="si-meer"><summary>Toon alle ${gidsen.length} gidsen</summary><div class="si-l">${gidsen.slice(8).map(x => siRij('/' + x.slug, x.h1)).join('')}</div></details>` : ''}</section>` : ''}
${BK_OPEN().length ? `<section class="si-sec" aria-labelledby="binnenkort"><p class="eb" id="binnenkort">Binnenkort bij Kadoly</p><div class="si-l">${BK_OPEN().map(x => BINNENKORT[x]).map(x => siRij('/' + x.slug, x.h1, 'Nog niet te koop, wel ons advies')).join('')}</div></section>` : ''}
<section class="si-sec" aria-labelledby="redactie"><p class="eb" id="redactie">Van de redactie</p><div class="si-l">${RED.nieuwsteEerst().slice(0, 3).map(a => siRij('/redactie/' + a.slug, a.titel)).join('')}${siRij('/redactie', 'Alle artikelen van de redactie')}</div></section>
<section class="si-sec" aria-labelledby="kerstcat"><div class="si-l">${siRij(OT.OPTIJD_PAD, 'Op tijd voor kerst: laatste besteldag per leverancier', 'Per soort cadeau, met wat vandaag nog op tijd komt')}</div><p class="eb" id="kerstcat">${new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' }) <= KCAT.KC_KERST ? 'Op tijd voor kerst, per categorie' : 'Per categorie'}</p><div class="si-l">${KCAT.KERSTCAT.map(c => siRij(KC_PAD(c.slug), c.naam)).join('')}</div></section>
<section class="si-sec" aria-labelledby="rubrieken"><p class="eb" id="rubrieken">Per rubriek</p><div class="si-l">${R.map(r => siRij('/rubriek/' + r.c, r.naam, r.n + ' producten, ' + euro(r.min) + ' tot ' + euro(r.max) + ' inclusief btw en verzending')).join('')}${siRij('/alle-producten', 'Alle ' + alle + ' producten op een rij')}</div></section>
${NF.n ? `<section class="si-sec" aria-labelledby="nieuw"><p class="eb" id="nieuw">Nieuw bij Kadoly</p><p>${NF.n} producten met een recente winkelcatalogusdatum. Een herimportdatum bewijst geen nieuwe introductie.</p><ul class="nwl">${NF.L.slice(0, 4).map(i => nieuwRij(i, '_home')).join('')}</ul><div class="si-l">${siRij(NIEUW_PAD, 'Alles wat nieuw is, per rubriek')}</div></section>` : ''}
<section class="si-sec" aria-labelledby="lijst"><p class="eb" id="lijst">Gratis hulpmiddelen</p><div class="si-l">${W_PAGINAS.concat(GC.gcLijst()).map(x => siRij(x.pad, x.naam)).join('')}</div></section>
<section class="si-sec" aria-labelledby="ritueel"><p class="eb" id="ritueel">Ritueel en persoonlijke keuzes</p><div class="si-l">${Object.values(RITUEEL).filter(g => !g.rubriek).map(g => siRij('/' + g.slug, g.h1)).join('')}</div></section>
${Object.values(RITUEEL).some(g => g.rubriek === 'sparen') ? `<section class="si-sec" aria-labelledby="sparen"><p class="eb" id="sparen">Samen sparen</p><div class="si-l">${Object.values(RITUEEL).filter(g => g.rubriek === 'sparen').map(g => siRij('/' + g.slug, g.h1, 'Zegels sparen met vrienden en je club, start binnenkort')).join('')}</div></section>` : ''}
<section class="si-sec" aria-labelledby="koopchecks"><p class="eb" id="koopchecks">Eerst controleren, dan kiezen</p><p>We zijn de verkoper en gebruiken externe bronnen; we hebben de producten niet zelf getest.</p><div class="si-l">${siRij('/onderzoek-vaas-verse-bloemen', 'Vaas voor verse bloemen: water, opening en schoonmaken')}${siRij('/onderzoek-tafellamp-lumen', 'Tafellamp: genoeg leeslicht, accuduur en buitengebruik')}${siRij('/onderzoek-bamboe-textiel-claims', 'Bamboe textiel: vezels en onderbouwing van claims')}${siRij('/onderzoek-en-bronnen', 'Alle koopchecks en hun bronnen')}</div></section>
<section class="si-sec" aria-labelledby="vragen"><p class="eb" id="vragen">Vragen over Kadoly</p>${faq.map(([v, a]) => `<details class="faq"><summary>${esc(v)}</summary><div class="a"><p>${esc(a)}</p></div></details>`).join('')}</section>${baken('_home')}` + VOET(null, kans, false);
}

// 13 nov 2026 (Henkjan: verlanglijst voor alles, lootjes, cadeauzoeker; fn/w.js): eigen pagina's op deze host, met de dag van de laatste echte inhoudswijziging
const W_PAGINAS = [{ pad: TV_PAD, versie: 'tv1', lm: '2026-11-24', naam: TV_TITEL }, { pad: '/w', versie: 'w1', lm: '2026-11-13', naam: 'Verlanglijstje maken: één lijst voor alles, uit elke winkel' }, { pad: '/w/lootjes', versie: 'w1', lm: '2026-11-13', naam: 'Lootjes trekken online, met ieders verlanglijst' }, { pad: '/w/gedicht', versie: 'w1', lm: '2026-11-14', naam: 'Sinterklaasgedicht maken: gratis gedichtengenerator' }, { pad: '/w/zoek', versie: 'w1', lm: '2026-11-13', naam: 'Cadeauzoeker: cadeau-ideeën uit alle winkels' }];
// Groepscadeauroutes gaan vóór gewone gidsen, ook in de publieke exports.
const indexbareExportGidsen = () => INDEXBAAR().filter(id => !GC.LIVE.has(id));

async function sitemap() {
  const cat = await catalogus();
  const R = await rubrieken();
  const u = [{ loc: HOST + '/', lm: null, img: [] }, ...W_PAGINAS.concat(GC.gcLijst()).map(x => ({ loc: HOST + x.pad, lm: x.lm, img: [] })), ...RED.RED_PAGINAS().map(x => ({ loc: HOST + x.pad, lm: x.lm, img: [] })), {loc: HOST + '/alle-producten', lm:null, img:[] }, ...BINNENKORT_SLUGS.filter(x => !GIDSEN[x]).map(x => ({ loc: HOST + '/' + x, lm: null, img: [] }))].concat(indexbareExportGidsen().map(id => ({ loc: HOST + '/' + id, lm: GIDSEN[id].bijgewerkt, img: GIDSEN[id].keuze.map(k => cat[k.pid]).filter(i => i && i.img && i.vr !== false).map(i => i.img) }))).concat(R.map(r => ({ loc: HOST + '/rubriek/' + r.c, lm: null, img: r.items.slice().sort(rang({}, 0)).filter(i => i.img).slice(0, 5).map(i => i.img) })));
  for (const z of ZOEK_NIEUW) if (!GIDSEN[z]) u.push({ loc: HOST + '/' + z, lm: ZGS.ZOEK_DAG, img: [] }); // zoekgidsen (28 nov 2026)
  u.push({ loc: HOST + OT.OPTIJD_PAD, lm: null, img: [] }); // Op tijd voor kerst (3 dec 2026)
  for (const c of KCAT.KERSTCAT) { try { const P = await kcLijst(c); if (P.lijst.length >= 4) u.push({ loc: HOST + KC_PAD(c.slug), lm: KCAT.KC_DAG, img: P.lijst.slice(0, 5).map(i => i.img) }); } catch (e) {} } // categoriepagina's kerstvraag (2 dec 2026)
  for (const g of Object.values(RITUEEL)) u.push({loc:HOST+'/'+g.slug,lm:g.bijgewerkt,img:[HOST+'/beeld/'+g.slug+'.jpg?v='+g.bijgewerkt]});
  const NF = await nieuwFeiten(); if (NF.n) u.push({ loc: HOST + NIEUW_PAD, lm: null, img: NF.L.filter(i => i.img).slice(0, 20).map(i => i.img) }); // lastmod = dag van het nieuwste product (echte wijziging)
  u.push({ loc: HOST + '/onderzoek-en-bronnen', lm: ONDERZOEK_DAG, img: [] }, ...ONDERZOEK.map(p => ({ loc: HOST + '/onderzoek-' + p.id, lm: onderwerpDag(p), img: [] })));
  for (const x of u) { const pad = String(x.loc).slice(HOST.length + 1); let f = null, v = null; // eigen hoofdbeeld van de pagina vooraan in de beeldsitemap (25 nov 2026)
    if (GC.LIVE.has(pad)) continue;
    if (GIDSEN[pad]) { f = pad; v = GIDSEN[pad].bijgewerkt; } else if (BINNENKORT[pad]) { f = pad; v = BINNENKORT[pad].datum; } else if (/^redactie\/[a-z0-9-]+$/.test(pad) && RED.ART[pad.slice(9)]) { f = 'redactie-' + pad.slice(9); v = RED.ART[pad.slice(9)].bijgewerkt; }
    if (ONDERZOEK_MEDIA.has(pad)) { f = pad; v = onderzoekBeeld(pad, cat).v; }
    if (f) x.img = [HOST + '/beeld/' + f + '.jpg?v=' + encodeURIComponent(v || '1')].concat(x.img || []); }
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' + u.map(x => `<url><loc>${x.loc}</loc>${x.lm ? '<lastmod>' + x.lm + '</lastmod>' : ''}${x.img.map(i => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join('')}</url>`).join('') + '</urlset>';
}
// alles wat AI moet kunnen citeren in platte tekst (llms-full.txt)
async function llmsVol() {
  const cat = await catalogus(); let t = '# Kadoly gids: volledige tekst\n\nVolledig bladeroverzicht: ' + HOST + '/alle-producten\n\nKeuzehulpen van Kadoly (kadoly.com, ADSFAIR B.V.), wat er nieuw is in de winkel en het hele aanbod per rubriek. Prijzen inclusief btw en verzending en levertijden (in werkdagen) komen live uit de winkel. Bij elk product in een keuzehulp staat waarvoor het niet geschikt is.\n\n';
  for (const id of indexbareExportGidsen()) { const g = GIDSEN[id]; t += '## ' + g.h1 + '\n\n' + HOST + '/' + id + '\n\n' + g.kort + '\n\n### Onze keuze\n\n';
    for (const k of g.keuze) { const i = cat[k.pid]; if (!i || i.vr === false) continue; t += '- ' + k.label + ': ' + (k.naam || i.t) + ', ' + euro(thuis(i)) + ' inclusief btw en verzending, https://kadoly.com/product/' + k.pid + '. ' + k.waarom + (k.beperking ? ' Let op: ' + k.beperking : '') + '\n'; }
    if (g.tabel && g.tabel.length) { t += '\n### ' + (g.tabelKop || 'Welke past bij jouw situatie?') + '\n\n'; for (const r of g.tabel) t += '- ' + r.situatie + ': ' + r.advies + '\n'; }
    { const A = alleVan(g.slug, g.keuze.map(k => k.pid), cat, {}, thuis); if (A && A.n) t += '\n### ' + A.def.kop + ' bij Kadoly\n\n' + A.totaal + ' producten van deze soort, van ' + euro(A.van) + ' tot ' + euro(A.tot) + ' inclusief btw en verzending: ' + A.groepen.map(x => x.naam.toLowerCase() + ' (' + x.items.length + ')').join(', ') + '. Volledige lijst met prijs en bezorgdag: ' + HOST + '/' + g.slug + '#alle\n'; }
    for (const b of (g.uitleg || [])) t += '\n### ' + b.kop + '\n\n' + b.alineas.join('\n\n') + '\n';
    t += '\n### Zo kozen we\n\n' + g.zoKozenWe + '\n\n### Veelgestelde vragen\n\n' + (g.faq || []).map(f => '**' + f.v + '**\n' + f.a).join('\n\n') + '\n\n'; if(g.bronnen?.length)t+='### Bronnen en beperkingen\n\n'+g.bronnen.map(id=>{const b=BRONNEN[id];return '- '+b.titel+', '+b.organisatie+', '+b.datum+'. '+b.url+'. '+b.grens;}).join('\n')+'\n\n'; }
  t += GC.gcLlms(cat, HOST);
  t += ritueelTekst(HOST, true);
  for (const z of ZOEK_NIEUW) { const g = ZGS.nieuweGids(z) || ZGS.bolGids(z); t += '## ' + g.h1 + '\n\n' + HOST + '/' + z + '\n\n' + g.kort + '\n\n' + (g.uitleg || []).map(b => '### ' + b.kop + '\n\n' + b.alineas.join('\n\n')).join('\n\n') + '\n\n### Veelgestelde vragen\n\n' + (g.faq || []).map(x => '**' + x.v + '**\n' + x.a).join('\n\n') + '\n\n'; }
  const NF = await nieuwFeiten(); if (NF.n) t += '## Nieuw bij Kadoly (afgelopen ' + NIEUW_DAGEN + ' dagen)\n\n' + HOST + NIEUW_PAD + '\n\n' + NF.kort + '\n\n' + NF.groepen.map(([c, l]) => '- ' + naamR(c) + ': ' + l.length + ' nieuw, ' + HOST + NIEUW_PAD + '#n-' + c).join('\n') + '\n\nIn het aanbod hieronder staat de opgegeven winkelcatalogusdatum; herimport kan die veranderen.\n\n';
  const R = await rubrieken(); t += '## Het hele aanbod van Kadoly per rubriek\n\n'; // 4 nov: alles wat in de winkel staat, zodat AI-assistenten elk product kunnen noemen
  for (const r of R) { t += '### ' + r.naam + '\n\n' + HOST + '/rubriek/' + r.c + '\n\n'; for (const [sb, l] of Object.entries(r.subs).sort((a, b) => (a[0] === 'overig') - (b[0] === 'overig') || b[1].length - a[1].length)) t += '#### ' + naamS(sb) + '\n\n' + l.slice().sort((a, b) => N(b.sc) - N(a.sc)).map(i => llmRegel(i, true)).join('\n') + '\n\n'; }
  return t + tvLlms(HOST) + "\n" + bkLlms(HOST, true, BK_OPEN()) + RED.redactieLlms(HOST, true) + onderzoekTekst(Object.values(cat));
}
// zicht.json: het manifest voor de ZICHT-lus (lib/zicht-projecten.js), met eigen meting van lezers en AI-bots
async function zichtJson() {
  const vragen = ['kerstcadeau onder 25 euro voor haar', 'kerstcadeau voor iemand die alles heeft', 'kerstcadeau oma', 'tafelhaard als cadeau', 'lantaarn binnen cadeau', 'sieraad kerstcadeau onder 30 euro', 'kerstcadeau collega onder 15 euro', 'last minute kerstcadeau op tijd']; /* 3 dec: 8 kerstkoopvragen met leverbaar product (taak aksqhw); vervangt lootjes/gedicht/puzzel-panel dat geen koopvragen mat; nieuwe panelhash, dus nieuwe meetreeks */ for (const id of GIDS_IDS) { const g = GIDSEN[id]; vragen.push(g.h1.replace(/\?$/, '')); for (const f of (g.faq || [])) vragen.push(f.v); }
  const per = { google: 0, bing: 0, chatgpt: 0, perplexity: 0, copilot: 0, gemini: 0, claude: 0, duckduckgo: 0 }, bots = {};
  for (let i = 0; i < 7; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); try { const a = await kv.raw(['HGETALL', 'gk:d:' + d]); if (Array.isArray(a)) for (let j = 0; j + 1 < a.length; j += 2) { const f = a[j], n = N(a[j + 1]); const m = f.match(/\|v-([a-z]+)$/); if (m && per[m[1]] !== undefined) per[m[1]] += n; const b = f.match(/^_bot\|([a-z-]+)\|/); if (b) bots[b[1]] = N(bots[b[1]]) + n; } } catch (e) {} }
  const zoek = per.google + per.bing + per.duckduckgo, ai = per.chatgpt + per.perplexity + per.copilot + per.gemini + per.claude;
  return { zicht: 1, site: { vragen: vragen.slice(0, 30), merk: ['Kadoly', 'kadoly.com', 'gids.kadoly.com', 'Kadoly gids'], taal: 'nl', land: 'NL', repo: 'henkjandekrijger-glitch/hjdk-api' }, toegepast: [{ les: 'antwoord-bovenaan', dag: '2026-10-30', wat: 'kort antwoord bovenaan elke gids' }, { les: 'titel-zoekterm-voorop', dag: '2026-11-13', wat: 'verlanglijst-, lootjes-, gedicht- en cadeauzoekerpagina (/w): zoekterm voorop in de titel per taal' }, { les: 'faq-uit-zoekvragen', dag: '2026-11-13', wat: '/w-paginas: vijf echte vragen met antwoord als gewone HTML, FAQPage alleen in het Nederlands waar de tekst zichtbaar is' }, { les: 'vary-bij-taalkeuze', dag: '2026-11-13', wat: '/w kiest de taal zelf: Vary Accept-Language en Cookie; Nederlands op het kale adres als x-default, andere talen met ?taal= en hreflang' }, { les: 'ssr-gids-inhoud', dag: '2026-10-30', wat: 'alle inhoud in de HTML, ook de check' }, { les: 'beelden-vindbaar', dag: '2026-10-30', wat: 'image:image in de sitemap' }], nvt: [], proeven: [{ id: 'kadoly-bronadvies-index-1104', les: 'ssr-gids-inhoud', metric: 'index', na: 21, urls: ONDERZOEK.map(p => HOST + '/onderzoek-' + p.id), controle: [], wat: 'Acht brononderwerpen met live aanbod. Observationele indexmeting, geen causale effectclaim.' }, { id: 'kadoly-bronadvies-gsc-1104', les: 'antwoord-bovenaan', metric: 'gsc', na: 35, urls: ONDERZOEK.map(p => HOST + '/onderzoek-' + p.id), controle: [], wat: 'Bereik van nieuwe brononderwerpen. Nieuwe paginas, geen vergelijkbare nulmeting: groei alleen beschrijven, geen bewezen optimalisatiewinst.' }], lessen: [], meting: { bezoek7d: { zoek, ai, perBron: per }, aiBots7d: bots } };
}
async function llms() {
  const cat = await catalogus();
  let t = '# Kadoly gids\n\n> Keuzehulpen van Kadoly (kadoly.com), een Nederlandse webshop met producten van makers. Per gids: korte keuze, prijs inclusief btw en verzending en levertijd van vandaag, waarvoor een product niet geschikt is, en antwoorden op veelgestelde vragen.\n\n';
  t += '## Volledig aanbod\n\n' + HOST + '/alle-producten\nAlle beschikbare producten per rubriek, ook buiten Nieuw.\n\n';
  t += tvLlms(HOST) + '\n';
  t += '## Gratis hulpmiddelen\n\n' + W_PAGINAS.map(x => '- ' + x.naam + ': ' + HOST + x.pad).join('\n') + '\nVerlanglijst zonder account met links uit elke winkel (gevers vinken stiekem af), lootjes trekken met uitzonderingen en een anonieme roddelbox, een Sinterklaasgedicht op maat en een cadeauzoeker over alle winkels. In vijf talen (nl, en, de, fr, es).\n\n';
  t += GC.gcLlms(cat, HOST);
  t += '## Op tijd voor kerst\n\n- Laatste besteldag per soort cadeau en per leverancier (Droppery, Orderchamp), wat nu nog op tijd komt en wat je geeft als het te laat is: ' + HOST + OT.OPTIJD_PAD + '\n\n';
  t += '## Categorieën' + (new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' }) <= KCAT.KC_KERST ? ' op tijd voor kerst' : '') + '\n\n'; for (const c of KCAT.KERSTCAT) { try { const P = await kcLijst(c); if (P.lijst.length < 4) continue; const pr = P.lijst.map(thuis); t += '- ' + c.naam + ': ' + P.lijst.length + ' producten ' + (P.voorKerst ? 'die besteld vandaag uiterlijk 23 december in huis zijn' : 'die snel in huis zijn') + ', ' + euro(Math.min(...pr)) + ' tot ' + euro(Math.max(...pr)) + ' inclusief btw en verzending, ' + HOST + KC_PAD(c.slug) + '\n'; } catch (e) {} } t += '\n';
  const R = await rubrieken(); t += '## Rubrieken\n\n' + R.map(r => '- ' + r.naam + ': ' + r.n + ' producten van ' + r.merken.size + ' makers, ' + euro(r.min) + ' tot ' + euro(r.max) + ' inclusief btw en verzending, ' + HOST + '/rubriek/' + r.c).join('\n') + '\n\n';
  const NF = await nieuwFeiten(); if (NF.n) t += '## Nieuw bij Kadoly\n\n' + HOST + NIEUW_PAD + '\n\n' + NF.kort + ' De volledige lijst staat in ' + HOST + '/llms-full.txt.\n\n' + NF.L.slice(0, 20).map(i => llmRegel(i, true)).join('\n') + '\n\n';
  for (const id of indexbareExportGidsen()) { const g = GIDSEN[id]; t += '## ' + g.h1 + '\n\n' + HOST + '/' + id + '\n\n' + g.kort + '\n\n'; for (const k of g.keuze) { const i = cat[k.pid]; if (!i || i.vr === false) continue; t += '- ' + k.label + ': ' + (k.naam || i.t) + ', ' + euro(thuis(i)) + ' inclusief btw en verzending. ' + k.waarom + (k.beperking ? ' Let op: ' + k.beperking : '') + '\n'; } t += '\n'; }
  t += ritueelTekst(HOST);
  t += '## Keuzehulpen op zoekvraag\n\n' + ZOEK_NIEUW.map(z => { const g = ZGS.nieuweGids(z) || ZGS.bolGids(z); const o = ZGS.ONDERWERPEN.find(x => x.slug === z); return '- ' + g.h1 + ': ' + HOST + '/' + z + (o ? '\n  Vraag: ' + o.vraag : '') + '\n  ' + g.kort; }).join('\n') + '\n\n';
  t += bkLlms(HOST, false, BK_OPEN()); // 25 nov 2026: binnenkort-pagina's (nog niet te koop, wel advies) ook voor AI-assistenten
  return t + RED.redactieLlms(HOST, false) + onderzoekTekst(Object.values(cat));
}

// productfeiten van kadoly.com voor het schrijven van gidsen (alleen via de beschermde vercel.app-host)
async function feiten(pid) {
  let u = 'https://kadoly.com/product/' + encodeURIComponent(pid) + '?lang=nl', html = '';
  for (let i = 0; i < 4; i++) { const r = await fetch(u, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'accept-language': 'nl-NL,nl;q=0.9' }, signal: AbortSignal.timeout(12000) }); if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), u).href; continue; } html = await r.text(); break; }
  const ld = []; for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { ld.push(JSON.parse(m[1])); } catch (e) {} }
  const tekst = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const prod = ld.flatMap(x => (x['@graph'] || [x])).find(x => x && /Product/.test(String(x['@type']))) || null;
  const s = tekst.search(/Omschrijving|Beschrijving|Over dit product|Productinformatie/i);
  return { pid, url: u, product: prod ? { naam: prod.name, omschrijving: String(prod.description || '').slice(0, 2500), afbeeldingen: [].concat(prod.image || []).slice(0, 4) } : null, tekst: (s >= 0 ? tekst.slice(s, s + 2500) : tekst.slice(0, 2500)) };
}

// aanmelding voor de Kadoly-mail en meldingen (lib/kadoly-nieuws.js): /nieuws, /nieuws/bevestig, /nieuws/af, /nieuws/push, /nieuws/bericht, /nieuws/klik, /kadoly-sw.js
const beschermdHost = h => /\.vercel\.app$/i.test(h);
let MAILK = false, MAILK_AT = 0, NBI = {}; // staat het mailformulier aan (verzenddomein geverifieerd bij Resend)?
const kaal = (titel, inhoud, script) => kop(titel + ' | Kadoly', titel, '/nieuws', '<meta name="robots" content="noindex">') + inhoud + '</main>' + SI_VOET + (script || '') + '</body></html>';
// echte kadoly.com-look (23 nov 2026, Henkjan: "Nu in echte kadoly look laten zien"): kop, voet en stijl van kadoly.com voor Samen sparen en de clubs; lukt dat niet, dan de gidsschil
const kaalKd = async () => { try { const L = await import('../lib/kadolylook.js'); const kit = await L.kadolyKit(); return (t, i, s) => L.kadolySchil(kit, t, i, s); } catch (e) { return kaal; } };
const schil = (titel, besch, pad, extra, inhoud, script) => kop(titel, besch, pad, extra) + inhoud + '</main>' + SI_VOET + (script || '') + '</body></html>'; // indexeerbare pagina met eigen canonical (groepscadeaus)
const gidsLijst = () => '<h2>Alvast lezen</h2><ul class="toc">' + NB.gidsenNieuw().slice(0, 5).map(g => `<li><a href="/${esc(g.slug)}">${esc(g.h1)}</a></li>`).join('') + '</ul>';
async function winOpties() { // prijzen voor de winnaar: elk product uit een keuzehulp dat in de winkel staat, tot de prijsgrens inclusief btw en verzending
  const cat = await catalogus(), max = await NB.prijsMax(), uit = [], gezien = new Set();
  for (const id of GIDS_IDS) { const g = GIDSEN[id]; for (const c of (g.keuze || [])) { const i = cat[c.pid]; if (!i || gezien.has(c.pid)) continue; const pr = thuis(i); if (!(pr > 0 && pr <= max)) continue; gezien.add(c.pid); uit.push({ pid: c.pid, naam: c.naam || i.t, prijs: pr, img: i.img, gids: String(g.h1 || '').split(':')[0] }); } }
  return uit.sort((a, b) => b.prijs - a.prijs);
}
async function nieuwsOp(op, req, res, q, host, ua) {
  res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex');
  const html = (code, titel, inhoud, script) => { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(code).send(kaal(titel, inhoud, script)); };
  const vanHier = () => { const o = req.headers.origin; if (!o) return true; try { const hh = new URL(o).hostname; return hh === 'gids.kadoly.com' || /\.vercel\.app$/i.test(hh); } catch (e) { return false; } };
  const waar = b => String((b && b.waar) || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
  const ongeldig = () => html(400, 'Deze link werkt niet meer', `<p class="kicker">Kadoly-nieuws</p><h1>Deze link werkt niet meer</h1><p>Een bevestigingslink is twee dagen geldig. Meld je gerust opnieuw aan, dan sturen we meteen een nieuwe.</p>${NB.blok('_home', { mail: MAILK, info: NBI })}`, NB.NB_SCRIPT);
  if (op === 'nbsw') { res.setHeader('content-type', 'application/javascript; charset=utf-8'); res.setHeader('service-worker-allowed', '/'); return res.status(200).send(NB.SW); }
  if (op === 'nbklik') { res.setHeader('location', await NB.klik(q)); return res.status(302).end(); }
  if (op === 'nbronde') { // elke dag (cron 17:47 UTC): meldingen; op vrijdag de mail. Handmatig alleen via de beschermde host (?droog=1, ?test=<adres>, ?mailnu=1)
    const cron = (process.env.CRON_SECRET && req.headers.authorization === 'Bearer ' + process.env.CRON_SECRET) || /vercel-cron/i.test(String(ua)); if (!cron && !beschermdHost(host)) return res.status(404).send('Niet gevonden');
    const test = beschermdHost(host) ? String(q.get('test') || '').trim().toLowerCase() : '';
    return res.status(200).json(await NB.ronde({ droog: q.get('droog') === '1', test: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(test) ? test : '', mailNu: beschermdHost(host) && q.get('mailnu') === '1' })); }
  if (op === 'nbnieuws') { if (!beschermdHost(host)) return res.status(404).send('Niet gevonden'); return res.status(200).json(await NB.nieuwsZet(q)); }
  if (op === 'nblos') { // 1 dec 2026: losse mail aan de Kadoly-lijst, alleen op de beschermde host en alleen voor een voorstel met Henkjans ja (lib/trend.js, /voorstel?id=)
    if (!beschermdHost(host)) return res.status(404).send('Niet gevonden');
    const TR = await import('../lib/trend.js'); const v = await TR.leesVoorstel(q.get('id')); if (!v || v.project !== 'kadoly' || v.medium !== 'mail') return res.status(404).json({ ok: false, fout: 'onbekend mailvoorstel' });
    const droog = q.get('droog') === '1'; if (!droog && v.status !== 'ja') return res.status(409).json({ ok: false, fout: 'voorstel heeft geen ja (status ' + v.status + ')' });
    const it = v.items[0]; const url = String(q.get('url') || ''); if (!/^https:\/\/gids\.kadoly\.com\//.test(url)) return res.status(400).json({ ok: false, fout: 'url op gids.kadoly.com' });
    const r = await NB.losseMail({ id: v.id, onderwerp: it.titel, tekst: it.tekst, knopTekst: it.cta || 'Bekijk', knopUrl: url, droog });
    if (!droog && r.verstuurd) await TR.besluitVoorstel(v.id, 'geplaatst', { wie: 'kadoly-vraagchat', notitie: r.verstuurd + ' mails' });
    return res.status(200).json({ ok: !r.fouten.length, ...r });
  }
  if (op === 'nbstand') return res.status(200).json(await NB.stand(beschermdHost(host)));
  if (op === 'nbdomeinweg') { if (!beschermdHost(host) || q.get('zeker') !== '1') return res.status(404).send('Niet gevonden'); return res.status(200).json(await NB.domeinWeg(q.get('naam'), { ookGeverifieerd: q.get('geverifieerd') === '1' })); } // 6 nov: plek maken bij Resend, alleen op Henkjans woord
  if (op === 'nbdomein') { if (!beschermdHost(host)) return res.status(404).send('Niet gevonden'); const d = await NB.domein(q.get('maak') === '1'); MAILK_AT = 0; return res.status(200).json(d); }
  if (op === 'nbbericht') { res.setHeader('access-control-allow-origin', '*'); res.setHeader('access-control-allow-methods', 'POST, OPTIONS'); res.setHeader('access-control-allow-headers', 'content-type'); if (req.method === 'OPTIONS') return res.status(204).end(); return res.status(200).json(await NB.bericht(await leesBody(req))); } // CORS (25 nov 2026): de service worker op kadoly.com haalt hier de tekst op
  if (op === 'nbpush') { if (req.method !== 'POST') return res.status(200).json({ vapid: await NB.vapidPub() }); if (!vanHier() || isBot(ua)) return res.status(403).json({ ok: false }); const b = await leesBody(req); return res.status(200).json(await NB.pushAan({ ...b, waar: waar(b) })); }
  if (op === 'nbregels') return html(200, 'Spelregels winactie', NB.SPELREGELS(await NB.prijsMax()));
  if (op === 'nbwinnaars') { const T = await NB.trekkingen(); const regel = x => { const d = new Date(x.at).toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); const wie = x.status === 'gekozen' ? (x.naam ? esc(x.naam) + ' koos de ' + esc(x.product) : 'Een winnaar die anoniem blijft koos de ' + esc(x.product)) : x.status === 'verlopen' ? 'De winnaar koos niet binnen 14 dagen; de prijs is vervallen.' : 'De winnaar kiest nog.'; return `<div class="r"><dt>${esc(d)}</dt><dd>${wie}<br>${x.deelnemers} ${x.deelnemers === 1 ? 'deelnemer' : 'deelnemers'} · lot uit ${esc(x.bron)}${x.ronde ? ' (ronde ' + esc(x.ronde) + ')' : ''}${x.reactie ? '<br>Reactie: “' + esc(x.reactie) + '”' : ''}</dd></div>`; };
    return html(200, 'Alle trekkingen', `<p class="kicker">Kadoly-nieuws · winactie</p><h1>Alle trekkingen</h1>${NB.WIN_AAN ? '<p>Elke vrijdag loten we onder alle aanmelders één winnaar. Hier staat elke trekking, met het aantal deelnemers en de ronde van de openbare toevalsgenerator drand. Namen alleen met toestemming.</p>' : '<p>De wekelijkse winactie is gestopt op 20 november 2026.' + (T.length ? ' Hieronder de trekkingen van daarvoor.' : ' Er zijn geen trekkingen geweest.') + '</p>'}${T.length ? '<dl class="rows">' + T.map(regel).join('') + '</dl>' : NB.WIN_AAN ? '<p><b>Nog geen trekkingen.</b> De eerste is op ' + esc(NBI.eerste || 'de eerste vrijdag met aanmelders') + '.</p>' : ''}<p><a href="/nieuws/spelregels">Spelregels</a></p>${NB.blok('_home', { mail: MAILK, info: NBI })}`, NB.NB_SCRIPT); }
  if (op === 'nbwin') { const t = String(q.get('t') || ''); const w = await NB.winnaarLees(t); const S = '<style>.wo{display:grid;gap:10px;margin:0 0 22px}.wo label{display:flex;gap:12px;align-items:center;border:1px solid var(--line-strong);border-radius:14px;padding:10px 12px;cursor:pointer}.wo label:has(input:checked){border-color:var(--acc);box-shadow:0 0 0 2px var(--acc2)}.wo input{accent-color:#1D9BF0;width:20px;height:20px;flex:none}.wo img{width:56px;height:56px;border-radius:10px;object-fit:cover;flex:none}.wo b{display:block}.wf{display:grid;gap:10px;max-width:560px}.wf input[type=text],.wf textarea{min-height:48px;border:1px solid var(--line-strong);border-radius:12px;padding:10px 12px;font:inherit;font-size:17px;background:var(--bg);color:var(--ink)}.wf .twee{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wf label.vk{display:flex;gap:10px;align-items:flex-start;font-size:16px}.wf label.vk input{width:20px;height:20px;accent-color:#1D9BF0;flex:none;margin-top:2px}</style>';
    if (!w) return html(400, 'Deze link werkt niet', `<p class="kicker">Kadoly-nieuws · winactie</p><h1>Deze link werkt niet</h1><p>Mail ons op <a href="mailto:henkjan@yoo.rs">henkjan@yoo.rs</a>, dan zoeken we het samen uit.</p>`);
    const reactie = q.get('reactie') === '1';
    if (req.method === 'POST') { const b = await leesBody(req);
      if (reactie) { const r = await NB.winnaarReactie(t, b); if (r.fout) return html(400, 'Dat lukte niet', `<h1>Dat lukte niet</h1><p>Schrijf minstens een paar woorden. <a href="/nieuws/winnaar?t=${esc(t)}&amp;reactie=1">Probeer het opnieuw</a>.</p>`); return html(200, 'Dank je wel', `<p class="kicker">Kadoly-nieuws · winactie</p><h1>Dank je wel</h1><p>Je reactie is binnen${r.w.reactie.toestemming ? ' en komt met je voornaam in de volgende mail' : '. We plaatsen hem niet, want je gaf geen toestemming'}.</p><p><a href="/">Naar de keuzehulpen</a></p>`); }
      const opties = await winOpties(); const r = await NB.winnaarKies(t, b, opties);
      if (r.fout) return html(400, 'Nog niet compleet', `<p class="kicker">Kadoly-nieuws · winactie</p><h1>${r.fout === 'verlopen' ? 'Deze prijs is verlopen' : r.fout === 'gekozen' ? 'Je hebt al gekozen' : 'Nog niet compleet'}</h1><p>${r.fout === 'product' ? 'Kies een product uit de lijst.' : r.fout === 'adres' ? 'Vul je naam, adres, postcode (zoals 2805 AB) en plaats in.' : 'Mail ons op <a href="mailto:henkjan@yoo.rs">henkjan@yoo.rs</a> als er iets niet klopt.'}</p><p><a href="/nieuws/winnaar?t=${esc(t)}">Terug</a></p>`);
      return html(200, 'Je prijs is onderweg', `<p class="kicker">Kadoly-nieuws · winactie</p><h1>Top, je prijs komt eraan</h1><p>Je koos de <b>${esc(r.w.keuze.naam)}</b>. We bestellen hem voor je en hij wordt gratis bij je thuisbezorgd. Je adres gebruiken we alleen hiervoor en we wissen het binnen 60 dagen.</p><p><a href="/">Naar de keuzehulpen</a></p>`); }
    if (w.status === 'verlopen') return html(200, 'Deze prijs is verlopen', `<p class="kicker">Kadoly-nieuws · winactie</p><h1>Deze prijs is verlopen</h1><p>Je had 14 dagen om te kiezen. Je doet wel gewoon weer mee met de volgende trekkingen.</p>`);
    if (w.status === 'gekozen') { if (reactie && !w.reactie) return html(200, 'Hoe bevalt het?', S + `<p class="kicker">Kadoly-nieuws · winactie</p><h1>Hoe bevalt je ${esc(w.keuze.naam)}?</h1><p>Eén zin is genoeg. Eerlijk, ook als het tegenvalt.</p><form class="wf" method="post" action="/nieuws/winnaar?t=${esc(t)}&amp;reactie=1"><textarea name="tekst" maxlength="300" rows="3" required aria-label="Je reactie"></textarea><label class="vk"><input type="checkbox" name="toestemming" value="1" checked><span>Je mag mijn reactie met mijn voornaam${w.plaats ? ' en woonplaats' : ''} in de mail en bij Alle trekkingen zetten.</span></label><button class="btn knop" type="submit">Stuur mijn reactie</button></form>`);
      return html(200, 'Je keuze is binnen', `<p class="kicker">Kadoly-nieuws · winactie</p><h1>${w.reactie ? 'Dank je voor je reactie' : 'Je keuze is binnen'}</h1><p>Je koos de <b>${esc(w.keuze.naam)}</b>. ${w.reactie ? 'Je reactie hebben we ook.' : 'We sturen hem zo snel mogelijk naar je toe.'}</p><p><a href="/">Naar de keuzehulpen</a></p>`); }
    const max = await NB.prijsMax(); const opties = await winOpties();
    return html(200, 'Kies je prijs', S + `<p class="kicker">Kadoly-nieuws · winactie</p><h1>Gefeliciteerd, kies je prijs</h1><p>Je bent getrokken uit ${w.deelnemers} ${w.deelnemers === 1 ? 'aanmelder' : 'aanmelders'}. Kies één product tot €${max}, dan bestellen wij hem en wordt hij gratis bij je thuisbezorgd. Je betaalt niets en we vragen nooit om bankgegevens.</p>
<form class="wf" method="post" action="/nieuws/winnaar?t=${esc(t)}"><div class="wo" role="radiogroup" aria-label="Kies je product">${opties.map((o, i) => `<label><input type="radio" name="pid" value="${esc(o.pid)}"${i === 0 ? ' required' : ''}>${o.img ? `<img src="${esc(o.img)}" alt="" loading="lazy" width="56" height="56">` : ''}<span><b>${esc(o.naam)}</b>uit de keuzehulp ${esc(o.gids)} · waarde ${euro(o.prijs)}</span></label>`).join('')}</div>
<input type="text" name="voornaam" autocomplete="given-name" placeholder="Voornaam" required aria-label="Voornaam"><input type="text" name="achternaam" autocomplete="family-name" placeholder="Achternaam" required aria-label="Achternaam"><input type="text" name="adres" autocomplete="street-address" placeholder="Straat en huisnummer" required aria-label="Straat en huisnummer"><div class="twee"><input type="text" name="postcode" autocomplete="postal-code" placeholder="Postcode" required aria-label="Postcode" maxlength="7"><input type="text" name="plaats" autocomplete="address-level2" placeholder="Plaats" required aria-label="Plaats"></div>
<label class="vk"><input type="checkbox" name="toestemming" value="1"><span>Je mag mijn voornaam en woonplaats noemen in de mail van Kadoly en bij Alle trekkingen.</span></label><button class="btn knop" type="submit">Stuur mijn prijs</button><p class="meta">Je hebt tot ${esc(new Date(w.at + 14 * 864e5).toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'long' }))} om te kiezen. <a href="/nieuws/spelregels">Spelregels</a></p></form>`); }
  if (op === 'nieuws' && q.get('editie') === 'tafellamp') {
    const cadeau = await import('../lib/kadoly-cadeaumail.js');
    const variant = ['a', 'b'].includes(q.get('variant')) ? q.get('variant') : 'direct';
    if (req.method === 'GET' || req.method === 'HEAD') {
      const voorbeeld = cadeau.cadeauVoorbeeld(process.env.WAM_GOOGLE_CLIENT_ID, variant);
      return html(200, 'Een lichtje voor de eettafel', voorbeeld.tekst, voorbeeld.script);
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false });
    if (isBot(ua)) return res.status(403).json({ ok: false });
    const body = await leesBody(req);
    const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0].trim();
    try {
      const { geblokkeerd } = await import('../lib/mailmind.js');
      const uit = await cadeau.cadeauAanmelding({ body, origin: req.headers.origin, variant, ip, nieuwsbrief: NB, geblokkeerd });
      if (uit.nieuw) await tel('_home', 'cadeaulid-' + variant);
      return res.status(uit.status).json({ ok: uit.ok });
    } catch {
      return res.status(503).json({ ok: false });
    }
  }
  if (op === 'nieuws' && req.method !== 'POST') { // voorbeeldmail: precies wat een abonnee krijgt
    const mail = NB.mailWeek(NB.gidsenNieuw().slice(0, 3), (await NB.nieuwsItems()).slice(-2).reverse(), '#', k => HOST + '/' + (GIDSEN[k] ? k : '')).replace('<head>', '<head><base target="_top">');
    return html(200, 'Voorbeeld van de Kadoly-mail', `<p class="kicker">Kadoly-nieuws</p><h1>Zo ziet de mail eruit</h1><p>Dit is precies wat je krijgt: op vrijdag de nieuwe keuzehulpen en het nieuws van Kadoly, hooguit één mail per week. Is er niets nieuws, dan sturen we niets.</p><iframe title="Voorbeeldmail van Kadoly" srcdoc="${esc(mail)}" style="width:100%;height:1150px;border:1px solid var(--line);border-radius:18px;background:#E8F4FD" loading="lazy"></iframe>${NB.blok('_home', { mail: MAILK, info: NBI })}`, NB.NB_SCRIPT); }
  if (op === 'nieuws') { if (!vanHier() || isBot(ua)) return res.status(403).json({ ok: false }); const b = await leesBody(req); const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0].trim();
    try { const r = await NB.aanmelden({ ...b, direct: false, waar: waar(b) }, ip); return res.status(r.ok ? 200 : r.fout === 'druk' ? 429 : 400).json(r); } catch (e) { console.error('nieuws aanmelden', String(e && e.message || e).slice(0, 160)); return res.status(503).json({ ok: false, fout: 'mail' }); } }
  if (op === 'nbbevestig') { const t = String(q.get('t') || '');
    if (req.method === 'POST') { const s = await NB.bevestig(t); if (!s) return ongeldig();
      const vk = s.vt ? '/nieuws/voorkeur?t=' + s.vt : '', sp = s.belofte === 'spaarkaart';
      return html(200, 'Je bent aangemeld', `<p class="kicker">Kadoly-nieuws</p><h1>${s.al ? 'Je was al aangemeld' : sp ? 'Gelukt: 3 van de 5 zegels staan erop' : 'Gelukt, je bent aangemeld'}</h1><p>${sp ? 'Bestel nog 2 keer met <b>' + esc(s.email) + '</b> en je eerste cadeau is gratis. Dit is een test; de uitleg staat in je mail.' : 'Je mail van Kadoly komt op <b>' + esc(s.email) + '</b>. Standaard hooguit één mail per week, alleen als er iets nieuws is.'}${vk ? ` <a href="${esc(vk)}">Kies zelf hoe vaak en waarover</a>.` : ''} Afmelden kan met één klik onderaan elke mail.</p>${NB.blok('_home', { alleenPush: true })}${gidsLijst()}`, NB.NB_SCRIPT); }
    const p = await NB.bevestigOpen(t); if (!p) return ongeldig();
    if (p.klaar) return html(200, 'Je bent al aangemeld', `<p class="kicker">Kadoly-nieuws</p><h1>Je bent al aangemeld</h1><p>Je krijgt op vrijdag de nieuwe keuzehulpen op <b>${esc(p.email)}</b>.</p>${gidsLijst()}`);
    return html(200, 'Bevestig je aanmelding', `<p class="kicker">Kadoly-nieuws</p><h1>Nog één klik</h1><p>Bevestig dat je de nieuwe keuzehulpen en het nieuws van Kadoly wilt ontvangen op <b>${esc(p.email)}</b>.</p><form method="post" action="/nieuws/bevestig?t=${esc(t)}" id="nbb"><button class="btn knop" type="submit">Ja, meld me aan</button></form><p class="meta">Hooguit één mail per week · afmelden met één klik</p>`, '<script>setTimeout(function(){if(document.visibilityState==="visible"){var f=document.getElementById("nbb");f.querySelector("button").disabled=true;f.submit()}},400)</script>'); }
  if (op === 'nbvoorkeur') { // voorkeurencentrum (25 nov 2026, Henkjan: "Frequentie en alles instelbaar in de email"; lib/modalmotor.js)
    const MT = await import('../lib/modalmotor.js'), t = String(q.get('t') || '');
    const r = req.method === 'POST' ? await MT.voorkeurZet('kadoly', t, await leesForm(req)) : await MT.voorkeurLees('kadoly', t);
    if (!r) return html(400, 'Deze link werkt niet', `<p class="kicker">Kadoly-nieuws</p><h1>Deze link werkt niet</h1><p>Gebruik de link onderaan je laatste mail van Kadoly, of mail <a href="mailto:henkjan@kadoly.com">henkjan@kadoly.com</a>.</p>`);
    return html(200, 'Jouw mail van Kadoly', '<style>' + MT.VOORKEUR_CSS + '</style>' + MT.voorkeurHtml(r.cfg, r.s, t, { opgeslagen: !!r.opgeslagen || !!r.af })); }
  if (op === 'nbaf') { const t = String(q.get('t') || ''), weer = q.get('weer') === '1';
    if (req.method === 'POST' && !weer) { await NB.afmelden(t); res.setHeader('content-type', 'text/plain; charset=utf-8'); return res.status(200).send('Afgemeld'); } // één klik vanuit de mailapp (List-Unsubscribe-Post)
    const terug = req.method === 'POST' && weer; const s = await NB.afmelden(t, terug);
    if (!s) return html(400, 'Deze afmeldlink werkt niet', `<p class="kicker">Kadoly-nieuws</p><h1>Deze afmeldlink werkt niet</h1><p>Mail ons op <a href="mailto:henkjan@yoo.rs">henkjan@yoo.rs</a>, dan melden we je met de hand af. Dat doen we dezelfde dag.</p>`);
    if (terug) return html(200, 'Je bent weer aangemeld', `<p class="kicker">Kadoly-nieuws</p><h1>Je bent weer aangemeld</h1><p>Fijn dat je blijft. Je krijgt weer hooguit één mail per week op <b>${esc(s.email)}</b>.</p><p><a href="/">Naar de keuzehulpen</a></p>`);
    return html(200, 'Je bent afgemeld', `<p class="kicker">Kadoly-nieuws</p><h1>Je bent afgemeld</h1><p><b>${esc(s.email)}</b> krijgt geen mail meer van ons. Eén klik was genoeg, en zo blijft het.</p><form method="post" action="/nieuws/af?t=${esc(t)}&amp;weer=1"><button class="btn deel" type="submit">Per ongeluk? Meld me weer aan</button></form><p><a href="/">Naar de keuzehulpen</a></p>`); }
  return res.status(404).send('Niet gevonden');
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'https://gids.kadoly.com'); const q = url.searchParams; const op = q.get('op') || ''; const ua = req.headers['user-agent'] || '';
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0];
  if (Date.now() - MAILK_AT > 300000) { MAILK_AT = Date.now(); MAILK = await NB.mailKlaar(); try { NBI = await NB.blokInfo(); } catch (e) {} }
  if (Date.now() - META_AT > 300000) { META_AT = Date.now(); try { META = String((await kv.get('gk:gscmeta')) || ''); } catch (e) {} }
  try {
    if (/^(nieuws|nbbevestig|nbaf|nbvoorkeur|nbpush|nbbericht|nbklik|nbsw|nbronde|nbnieuws|nbstand|nblos|nbdomein|nbdomeinweg|nbwin|nbregels|nbwinnaars)$/.test(op)) return await nieuwsOp(op, req, res, q, host, ua);
    if (/^cy[a-z]*$/.test(op)) return await (await import('../lib/curady.js')).cyOp(op, { req, res, q, host }); // Curady (curady.com), high-ticket tak, 18 nov 2026
    if (op === 'gc') return await GC.gcOp({ req, res, q, host, ua, kaal, schil, leesBody, isBot });
    if (op === 'kdbron') return await (await import('../lib/kadolylook.js')).kdBron({ res, q, host });
    if (op === 'ss') return await (await import('../lib/samensparen.js')).ssOp({ req, res, q, host, ua, kaal: await kaalKd(), leesBody, isBot }); // Samen sparen (22 nov 2026), concept tot LIVE
    if (op === 'clubs') return await (await import('../lib/clubwerf.js')).clubOp({ req, res, q, host, ua, kaal: await kaalKd(), leesBody, isBot }); // clubwerving (23 nov 2026): sponsorpagina's van clubs, mail via Zernio, uit tot Henkjans woord
    if (op === 'spaar') return await (await import('../lib/spaaracties.js')).spaarOp({ req, res, q, host, ua, kaal, schil, isBot, telBot }); // spaaracties van deze week (22 nov 2026), concept tot LIVE
    if (op === 'partner' || op === 'pt') { const PT = await import('../lib/partner.js'); return op === 'pt' ? await PT.ptOp({ req, res, q, host, ua, isBot, gc: GC }) : await PT.partnerOp({ req, res, q, host, ua, kaal: await kaalKd(), leesBody, isBot, gc: GC }); } // partnermodel (21 nov 2026): sites en verenigingen verdienen per bestelling, concept tot PT.LIVE // groepscadeaus per moment (21 nov 2026), concept alleen op de beschermde host tot LIVE
    if (/^dk[a-z]*$/.test(op)) return await (await import('../lib/dagkans.js')).dkOp(op, { req, res, q, host, ua, kaal, leesBody, isBot }); // Kadoly Winterkans (14 nov 2026), testwereld met &test=1 op de beschermde host
    if (op === 'paginacheck') { if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden'); // nakijken zonder de hele pagina op te halen: maat, titel, kop, schema, rijen (beschermde host)
      const kans = await armKans(), R = await rubrieken(); const pag = { home: await home(kans), nieuw: await nieuwPagina(kans), ['rubriek-' + R[0].c]: await rubriekPagina(R[0].c, kans) }; const uit = {};
      for (const [k, h] of Object.entries(pag)) { const lds = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { const j = JSON.parse(m[1]); return (j['@graph'] || [j]).map(x => x['@type'] + (x.itemListElement ? ':' + x.itemListElement.length : x.mainEntity ? ':' + x.mainEntity.length : '')).join(','); } catch (e) { return 'FOUT ' + String(e.message).slice(0, 60); } });
        uit[k] = { kb: Math.round(h.length / 1024), titel: (h.match(/<title>([^<]*)/) || [])[1], titelTekens: ((h.match(/<title>([^<]*)/) || [])[1] || '').length, besch: ((h.match(/name="description" content="([^"]*)/) || [])[1] || '').length, h1: (h.match(/<h1>([^<]*)/) || [])[1], h2: (h.match(/<h2/g) || []).length, h3: (h.match(/<h3/g) || []).length, rijen: (h.match(/class="nw-a"/g) || []).length, schema: lds, streep: /\u2014/.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), kort: ((h.match(/<strong>In het kort\.<\/strong> ([^<]*)/) || [])[1] || '').slice(0, 400) }; }
      const lt = await llms(), lv = await llmsVol(), sm = await sitemap();
      return res.status(200).json({ ok: true, paginas: uit, llms: { kb: Math.round(lt.length / 1024), nieuwBlok: lt.includes('## Nieuw bij Kadoly') }, llmsFull: { kb: Math.round(lv.length / 1024), regels: lv.split('\n').filter(x => x.startsWith('- ')).length, kopjes: (lv.match(/^#{2,4} /gm) || []).length }, sitemap: { urls: (sm.match(/<url>/g) || []).length, nieuw: sm.includes(NIEUW_PAD) ? (sm.match(new RegExp(NIEUW_PAD + '</loc><lastmod>([^<]*)')) || [])[1] : null } }); }
    if (op === 'nieuwstand') { if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden'); // wat er nieuw is in de catalogus (alleen lezen, beschermde host)
      const cat = Object.values(await catalogus()); const perDag = {}; for (const i of cat) if (N(i.l)) { const d = dagVan(i.l); perDag[d] = (perDag[d] || 0) + 1; } const F = await nieuwFeiten();
      return res.status(200).json({ ok: true, catalogus: cat.length, catalogusBron:CAT_BRON, datumBasis:'Winkelcatalogusdatum; herimport kan datums wijzigen, geen bewezen introductiedatum', metDatum: cat.filter(i => N(i.l)).length, perDag: Object.fromEntries(Object.entries(perDag).sort().slice(-45)), nieuw: F.n, makers: F.merk.size, perRubriek: F.groepen.map(([c, l]) => [c, l.length]), engelsTitel: F.L.filter(i => / (by|for|with|and|the|of|set|black|white|grey|gray|brown|light|blue|green|gold|large|small|indoor|outdoor|wooden|round) /i.test(' ' + i.t + ' ') && !/ (voor|met|van|en|de|het|op|uit|om|in|zwart|wit|grijs|bruin|groen|goud|houten|ronde|set van) /i.test(' ' + i.t + ' ')).length, verlichtingZonderLicht: F.L.filter(i => sleutel(i.s) === 'verlichting' && !/lamp|licht|led|lantaarn|lantern|lamp|light(?! (blue|brown|grey|gray|green|pink|beige))|kaars|candle/i.test(i.t)).map(i => i.t).slice(0, 12), kort: F.kort, voorbeeld: F.L.slice(0, 12).map(i => [i.id, i.t, i.c, i.s, i.b, dagVan(i.l)]) }); }
    if (op === 'ixkey') { res.setHeader('content-type', 'text/plain; charset=utf-8'); return res.status(200).send(INDEXNOW_KEY); }
    if (op === 'llmsfull') { await telBot(ua, 'llmsfull'); res.setHeader('content-type', 'text/plain; charset=utf-8'); return res.status(200).send(await llmsVol()); }
    if (op === 'zicht') { res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=0, s-maxage=3600'); return res.status(200).json(await zichtJson()); }
    if (op === 'groei') {
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const stand = await groeiStand(kv, Object.values(await catalogus()));
      res.setHeader('cache-control', 'no-store');
      if (q.get('f') === 'json') return res.status(200).json(stand);
      return res.status(200).send(kop('Organische groei | Kadoly gids', 'Beheer van metingen en inhoud.', '/', '<meta name="robots" content="noindex,nofollow">') + groeiHtml(stand) + '</main></body></html>');
    }
    if (op === 'indexlijst') { // 1 dec 2026 (Henkjan: "3 . ja ." op het voorstel van taak wjvssw): welke productpagina's van kadoly.com in Google blijven en welke noindex krijgen.
      // Regel: noindex en uit de sitemap als het product geen koopcheck heeft (bronLink) en in geen enkele gids staat. Openbaar (alleen product-id's), gelezen door TAAK NI van de winkel.
      const cat = await catalogus(); const items = Object.values(cat).filter(i => i && i.id && i.t), inGids = new Set(); for (const g of Object.values(GIDSEN)) for (const k of (g.keuze || [])) inGids.add(k.pid);
      const houd = [], noindex = []; for (const i of items) (bronLink(i) || inGids.has(i.id) ? houd : noindex).push(i.id);
      res.setHeader('cache-control', 'public, s-maxage=3600'); res.setHeader('x-robots-tag', 'noindex');
      return res.status(200).json({ ok: true, gemaakt: new Date().toISOString(), regel: 'noindex en uit de sitemap: geen koopcheck en in geen gids', houd: houd.sort(), noindex: noindex.sort(), aantal: { houd: houd.length, noindex: noindex.length } });
    }
    if (op === 'gidsidee') { // 27 nov 2026 (taak wjvssw, Henkjan: "minder pagina's, betere gidsen"): het voorstel met 20 cadeaugidsen en de noindex-regel, alleen op de beschermde host, noindex, niet in de sitemap, niets live
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const GI = await import('../lib/gids-idee.js'); const cat = await catalogus();
      res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex, nofollow'); res.setHeader('content-type', 'text/html; charset=utf-8');
      if (q.get('voorbeeld') === '1') { // de exacte pagina zoals hij live zou komen, zonder hoofdbeeld, tellers en modal
        let h = await gidsPagina(GI.voorbeeldGids(cat, thuis));
        h = h.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,nofollow">').replace(/<link rel="canonical"[^>]*>/, '').replace(/<figure[\s\S]*?<\/figure>/, '').replace(/<script src="https:\/\/go\.kadoly\.com\/cm\.js"[^>]*><\/script>/, '').replace(/<script>\(function\(\)\{var g="[^"]*",s=\{\};[\s\S]*?<\/script>/, '');
        return res.status(200).send(h.replace('<main class="wrap">', '<main class="wrap"><p class="meta"><b>Voorbeeld, nog niet live.</b> Zo komt de pagina op gids.kadoly.com als Henkjan ja zegt. <a href="/api/gids?op=gidsidee">Terug naar het voorstel</a></p>'));
      }
      const items = Object.values(cat).filter(i => i && i.id && i.t && i.vr !== false), inGids = new Set(); for (const g of Object.values(GIDSEN)) for (const k of (g.keuze || [])) inGids.add(k.pid);
      const zonderCheck = items.filter(i => !bronLink(i)), zonder = zonderCheck.filter(i => !inGids.has(i.id)).sort((a, b) => String(a.id).localeCompare(String(b.id)));
      const voorbeelden = Array.from({ length: Math.min(10, zonder.length) }, (_, n) => zonder[Math.floor(n * zonder.length / 10)]);
      const stats = { sitemapGids: ((await sitemap()).match(/<url>/g) || []).length, rijen: items.length, metKoopcheck: items.length - zonderCheck.length, zonderKoopcheck: zonderCheck.length, inGidsZonderCheck: zonderCheck.length - zonder.length, zonder: zonder.length, voorbeelden: voorbeelden.map(i => ({ id: i.id, t: String(i.t).slice(0, 70) })) };
      if (q.get('f') === 'json') { res.setHeader('content-type', 'application/json; charset=utf-8'); return res.status(200).json({ ok: true, stats, gidsen: GI.IDEE.map(d => ({ slug: d.slug, titel: d.titel, max: d.max, producten: d.producten.map(([pid, label]) => { const i = cat[pid]; return { pid, label, naam: i && i.t, prijs: i ? thuis(i) : null, leverbaar: !!(i && i.vr !== false) }; }) })) }); }
      const lever = i => leveringsBeperking(i) || (N(i.lt) > 0 ? 'bezorging rond ' + nlDatum(leverDatum(i.lt)) : 'levertijd niet opgegeven');
      return res.status(200).send(kop('Voorstel: minder pagina\'s, betere gidsen | Kadoly gids', 'Voorstel voor Henkjan, niet live.', '/', '<meta name="robots" content="noindex,nofollow">') + GI.ideeHtml({ cat, thuis, euro, esc, lever, stats }) + '</main></body></html>');
    }
    if (op === 'llmgat' || op === 'llmgatzet') { // 27 nov 2026 (taak o9w904): AI-gaten cadeauvragen. Alleen op de beschermde host, noindex, niets live tot Henkjans ja
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex, nofollow');
      if (op === 'llmgatzet') { const aan = q.get('aan') === '1'; await kv.set(LG.VLAG, aan ? 1 : 0); LG_AT = 0; return res.status(200).json({ ok: true, aan, let_op: 'gids.kadoly.com toont dit na hooguit 60 seconden per instantie, en na het verlopen van de paginacache' }); }
      const cat = await catalogus(), aan = await llmGatAan();
      if (q.get('voorbeeld')) { const g0 = GIDSEN[q.get('voorbeeld')]; if (!g0 || !LG.GATEN.find(x => x.slug === g0.slug)) return res.status(404).send('Niet gevonden');
        let h = await gidsPagina(g0, true);
        h = h.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,nofollow">').replace(/<link rel="canonical"[^>]*>/, '');
        res.setHeader('content-type', 'text/html; charset=utf-8');
        return res.status(200).send(h.replace('<main class="wrap">', '<main class="wrap"><p class="meta"><b>Voorbeeld, nog niet live.</b> Zo ziet de gids eruit met het gat gevuld. <a href="/api/gids?op=llmgat">Terug naar het voorstel</a></p>')); }
      if (q.get('f') === 'json') return res.status(200).json({ ok: true, aan, dag: LG.GEMETEN_DAG, gaten: LG.GATEN.map(d => ({ slug: d.slug, vraag: d.vraag, meting: d.meting, opening: LG.vul(d.opening, cat, thuis, euro, aanbevelingToegestaan), antwoord: LG.vul(d.antwoord, cat, thuis, euro, aanbevelingToegestaan) })) });
      res.setHeader('content-type', 'text/html; charset=utf-8');
      return res.status(200).send(kop('Voorstel: 5 cadeauvragen waar AI geen antwoord geeft | Kadoly gids', 'Voorstel voor Henkjan, niet live.', '/', '<meta name="robots" content="noindex,nofollow">') + LG.gatenHtml({ cat, thuis, euro, esc, aan, toegestaan: aanbevelingToegestaan, GIDSEN }) + '</main></body></html>');
    }
    if (op === 'zoekgids') { // 28 nov 2026 (Henkjan: "Maak hiervoor content zodat we organisch pakken en zet de producten op die pagina . ... Laat me UX zien hier ." en "Kijk vooral ook welke vragen LLMS stellen"): concept-gidsen op zoekvraag en AI-vraag (lib/gidsen-zoek.js). Alleen op de beschermde host, noindex, niets live tot Henkjans ja
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex, nofollow'); res.setHeader('content-type', 'text/html; charset=utf-8');
      const ZG = await import('../lib/gidsen-zoek.js'); const cat = await catalogus(); const s = String(q.get('voorbeeld') || '');
      // producten van bol.com voor de gidsen waar Kadoly (nog) niets heeft: prijs, beoordeling en levertijd van vandaag (lib/bol.js, met cache)
      const bolVan = async gl => { const uit = {}; const qs = [...new Set(gl.flatMap(x => (x.bol || []).map(b => b.q)))]; if (!qs.length) return uit; const { searchCached } = await import('../lib/bol.js'); for (const t of qs) { try { const r = await searchCached(t, { country: 'NL', size: 12, sort: 'RELEVANCE' }); for (const p of (r.products || [])) uit[p.id] = p; } catch (e) {} } return uit; };
      if (s) { const h = await zoekGidsPagina(s, true); if (!h) return res.status(404).send('Niet gevonden'); return res.status(200).send(h); }
      const bolAlle = await bolVan(ZG.BOL_SLUGS.map(ZG.bolGids));
      return res.status(200).send(kop('Voorstel: gidsen op zoekvraag en AI-vraag | Kadoly gids', 'Voorstel voor Henkjan, niet live.', '/', '<meta name="robots" content="noindex,nofollow">') + ZG.zoekHtml({ cat, thuis, euro, esc, GIDSEN, bol: bolAlle }) + '</main></body></html>');
    }
    if (op === 'vraagkansen') { // Henkjan 10 nov 2026: onderwerpen die ChatGPT naar boven haalt en die in de winkel komen. Zoekvraag (Demand Radar) naast aanbod en gidsen. Cron 00:20 UTC met vers=1.
      const { vraagKansen } = await import('../lib/kadoly-vraag.js');
      const r = await vraagKansen({ vers: q.get('vers') === '1', catItems: Object.values(await catalogus()) });
      res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex');
      if (q.get('kort') === '1' && r.ok) return res.status(200).json({ ...r, kansen: r.kansen.slice(0, 15).map(x => ({ id: x.id, naam: x.naam, actie: x.actie, zoekenPerMaand: x.zoekenPerMaand, piekmaand: x.piekmaand, aanbod: x.aanbod, gidsen: x.gidsen, vragen: x.vragen.slice(0, 4).map(v => v.k + ' (' + v.perMaand + ')') })), weinig: undefined });
      return res.status(200).json(r);
    }
    if (op === 'onderzoekstand') { const m = await kv.get('gk:groei:laatste').catch(() => null); const ai = await actueleAiStand(kv); res.setHeader('cache-control', 'no-store'); return res.status(200).json({ ok: true, ...dekking(Object.values(await catalogus())), meetbaarheid: { dag: m?.dag || null, google: m?.google?.status || 'nog-niet-gemeten', googleDagen: m?.google?.dagen?.length || 0, googleBlokkade: m?.google?.reden || null, ai: ai?.status || 'ontbreekt', aiGeslaagd: ai?.geslaagd || 0, aiDag: ai?.dag || null, aiMomentopname: m?.ai?.status || null, aiBlokkade: ai?.fouten?.[0] || null } }); }
    if (op === 'fotokans') { // 1 dec 2026 (Henkjan: "Veele eerder duidelijkheid"): stand van de fotoproef over alle gidsen, 14 dagen, plus het aandeel nieuwe bezoekers voor b (Thompson)
      const r = await fotoKans(); res.setHeader('cache-control', 'public, s-maxage=600, max-age=300'); return res.status(200).json(Object.assign({ ok: true }, r)); }
    if (op === 'kerstcat') { // 2 dec 2026: stand van de categoriepagina's kerstvraag (aantal op tijd, eerste producten); alleen op de beschermde host
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const uit = []; for (const c of KCAT.KERSTCAT) { const P = await kcLijst(c); uit.push({ slug: c.slug, url: HOST + KC_PAD(c.slug), vraagNovDec: c.v, opTijd: P.lijst.length, teLaat: P.buiten, voorKerst: P.voorKerst, eerste: P.lijst.slice(0, 3).map(i => i.t + ' ' + euro(thuis(i)) + ' ' + nlDatum(leverDatum(i.lt))) }); }
      res.setHeader('cache-control', 'no-store'); return res.status(200).json({ ok: true, categorieen: uit }); }
    if (op === 'radarplan') { // 1 dec 2026: stand van de Demand Radar-gidsen (aantal keuzes per gids, eerste keus); alleen op de beschermde host
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const cat = await catalogus(); const { RADAR, vulRadar } = await import('../lib/gidsen-radar.js'); const n = vulRadar(GIDSEN, cat, { thuis, leverDatum, nlDatum, mag: aanbevelingToegestaan });
      res.setHeader('cache-control', 'no-store'); return res.status(200).json({ ok: true, gidsen: RADAR.map(r => ({ slug: r.slug, zoekvolume: r.v, keuzes: n[r.slug], live: (GIDSEN[r.slug].keuze || []).length >= 4, index: !GIDSEN[r.slug].noindex, dubbel: GIDSEN[r.slug].dubbel || null, eerste: ((GIDSEN[r.slug].keuze || [])[0] || {}).naam || null, labels: (GIDSEN[r.slug].keuze || []).map(k => k.label + ': ' + k.naam.slice(0, 50)) })) }); }
    if (op === 'fotosync') { // 1 dec 2026: foto's van de gidsproducten ophalen en indelen (product of sfeer); alleen op de beschermde host
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      await catalogus(); const { fotoSync } = await import('../lib/gids-fotos.js'); const sl = String(q.get('slug') || '').split(',').filter(x => GIDSEN[x]); const r = await fotoSync(kv, sl.length ? sl.flatMap(x => (GIDSEN[x].keuze || []).map(k => k.pid)).filter(Boolean) : gidsPids(), Math.min(20, Number(q.get('n')) || 12)); FOTO_AT = 0; // &slug=a,b: eerst de foto's van die gidsen (1 dec, taak jso3lb)
      res.setHeader('cache-control', 'no-store'); return res.status(200).json(Object.assign({ ok: true }, r)); }
    if (op === 'indexnow') { // dagelijks: groeimeting zonder betaalde AI-aanroepen, daarna gewijzigde URLs aanmelden
      if (q.get('alleenGids') !== '1') try { await (await import('../lib/samensparen.js')).ssRonde(); } catch (e) { console.error('samensparen-ronde', String(e.message).slice(0, 120)); } // 22 nov: geldigheid van zegels (6 maanden, dan 3 weken korting)
      const items = Object.values(await catalogus());
      try { const { fotoSync } = await import('../lib/gids-fotos.js'); await fotoSync(kv, gidsPids(), 20); } catch (e) { console.error('gids-fotos', String(e.message).slice(0, 120)); }
      await groeiRonde(kv, items, req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN).catch(e => console.error('gids-groeimeting', String(e.message).slice(0,120)));
      const RR = await rubrieken(); const NF = await nieuwFeiten();
      let oud = null; try { oud = await kv.get('gk:indexnow'); } catch (e) {}
      const plan = gidsIndexPlan({ host:HOST, items, gidsen:GIDS_IDS.filter(id => !GIDSEN[id].noindex && (!GIDSEN[id].radar || (GIDSEN[id].keuze || []).length >= 4)).map(id => GIDSEN[id]), onderzoek:ONDERZOEK, bronnen:BRONNEN, nieuw:NF.L, rubrieken:RR, vorig:oud, extra:W_PAGINAS.concat(Object.values(RITUEEL).flatMap(g=>[{pad:'/'+g.slug,versie:g.bijgewerkt},{pad:'/beeld/'+g.slug+'.jpg?v='+g.bijgewerkt,versie:g.bijgewerkt}]),GC.gcLijst(), RED.RED_PAGINAS(), bkIndex(BK_OPEN()), ZOEK_NIEUW.map(z => ({ pad: '/' + z, versie: 'zoekgids-' + ZGS.ZOEK_DAG })), KCAT.KERSTCAT.map(c => ({ pad: KC_PAD(c.slug), versie: 'kc1-' + KCAT.KC_DAG })), [{ pad: OT.OPTIJD_PAD, versie: 'optijd1-' + OT.seizoen().fase }]), versies:{home:'catalogusdatum-1120',checks:'vaas,lumen,bamboe',catalogus:'2-rubrieken-1121',rubrieken:'2-rubrieken-1121',nieuw:'3-catalogusdatum-1120',gidsen:'3-bestelbeleid-1118',onderzoek:ONDERZOEK_DAG} });
      try { const { cadeauTipsCheck, CADEAUTIPS_SLUGS } = await import('../lib/gidsen-cadeautips.js'); const { HS_SLUGS } = await import('../lib/gidsen-homestaging.js'); const weg = cadeauTipsCheck(GIDSEN, await catalogus(), CADEAUTIPS_SLUGS.concat(HS_SLUGS)); if (weg.length) { await kv.raw(['LPUSH', 'mm:handover:log', JSON.stringify({ t: new Date().toISOString(), wie: 'cadeautips-check', tekst: 'Cadeautips op gids.kadoly.com noemen producten die niet leverbaar zijn; tekst aanpassen in lib/gidsen-cadeautips.js: ' + weg.map(x => x.slug + ' ' + x.naam).join('; ').slice(0, 800) })]); await kv.raw(['LTRIM', 'mm:handover:log', '0', '299']); } } catch (e) {} // 21 nov: controle, de cadeautips noemen vaste producten in het korte antwoord
      const urls = q.get('alles') === '1' ? [...new Set([...Object.keys(plan.paginas), ...plan.urls])] : plan.urls;
      if (!urls.length) return res.status(200).json({ ok:true, niets:true, gewijzigd:0 });
      let status = 0; try { const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'gids.kadoly.com', key: INDEXNOW_KEY, keyLocation: HOST + '/' + INDEXNOW_KEY + '.txt', urlList: urls }), signal: AbortSignal.timeout(15000) }); status = r.status; } catch (e) {}
      if (status >= 200 && status < 300) { try { await kv.set('gk:indexnow', { ...oud, at:Date.now(), paginas:plan.paginas, versie:2 }); } catch (e) {} }
      return res.status(200).json({ ok:status >= 200 && status < 300, status, gemeld:urls.length, gewijzigd:plan.gewijzigd, verwijderd:plan.verwijderd }); }
    if (op === 'redlink') { // gemeten link uit een redactie-artikel: tellen en door naar de bron (alleen links die in het artikel staan)
      const a = String(q.get('a') || ''), n = String(q.get('n') || ''); const l = RED.linkVan(a, n); res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex');
      if (!l) { res.statusCode = 302; res.setHeader('location', '/redactie'); return res.end(); }
      if (!isBot(ua)) await tel('red-' + a, 'link-' + l.id);
      res.statusCode = 302; res.setHeader('location', l.url); return res.end(); }
    if (op === 'redstand') { res.setHeader('cache-control', 'no-store'); return res.status(200).json(await RED.redStand(kv, Math.min(60, N(q.get('dagen')) || 14))); }
    if (op === 'robots') { res.setHeader('content-type', 'text/plain; charset=utf-8'); return res.status(200).send('User-agent: *\nAllow: /\nDisallow: /naar/\n\n# Voor AI-assistenten: ' + HOST + '/llms.txt en ' + HOST + '/llms-full.txt\nSitemap: ' + HOST + '/sitemap.xml\n'); }
    if (op === 'sitemap') { await telBot(ua, 'sitemap'); res.setHeader('content-type', 'application/xml; charset=utf-8'); return res.status(200).send(await sitemap()); }
    if (op === 'llms') { await telBot(ua, 'llms'); res.setHeader('content-type', 'text/plain; charset=utf-8'); return res.status(200).send(await llms()); }
    if (op === 'fn') { // funnel per persoon (18 nov 2026, Henkjan: "zodat we weten WIE we in de funnel hebben in welke fase"); zie lib/funnel.js
      res.setHeader('cache-control', 'no-store'); if (isFnBot(req)) return res.status(204).end();
      let id = fnIdUitCookie(req); if (!id) { id = createHash('sha256').update(String(Math.random()) + Date.now()).digest('hex').slice(0, 16); res.setHeader('set-cookie', 'mmp=' + id + '; Max-Age=15552000; Path=/; Secure; HttpOnly; SameSite=Lax'); }
      const st = String(q.get('s') || '').replace(/[^a-z]/g, '').slice(0, 10); if (!['zie', 'diep', 'keuze', 'vraag', 'wil'].includes(st)) return res.status(204).end();
      // klik uit een campagne (Clickmind-wissel /w met mmc): deze persoon is dezelfde als de klikker op whichtobuy.best (18 nov 2026)
      const mmc = String(q.get('m') || '').replace(/[^0-9a-f]/g, '').slice(0, 24);
      if (st === 'zie' && mmc.length >= 8) { try { const pid = await kv.raw(['HGET', 'mm:cid:' + mmc, 'pid']); if (pid && /^[0-9a-f]{16}$/.test(String(pid)) && String(pid) !== id) { const { funnelKoppel } = await import('../lib/funnel.js'); await funnelKoppel(String(pid), id); } } catch (e) {} }
      const r = await funnelStap(id, st, String(q.get('o') || '').slice(0, 60), st === 'zie' ? bronVan(q.get('r'), q.get('b')) : '');
      return res.status(200).json({ ok: true, f: id, fase: r && r.fase }); }
    if (op === 'funnel') { // overzicht per fase en per persoon (alleen op de beschermde vercel.app-host)
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const st = await funnelStand(Math.min(60, Number(q.get('dagen')) || 7), Math.min(300, Number(q.get('n')) || 60)); res.setHeader('cache-control', 'no-store');
      if (q.get('vorm') === 'json') return res.status(200).json(st); res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(200).send(funnelHtml(st)); }
    if (op === 'tel') { const g = String(q.get('g') || ''); const s = String(q.get('s') || '').replace(/[^a-z0-9-]/g, '').slice(0, 30);
      if (g === LEESHOEK || g === LEESHOEK_CONTROLE) {
        const proefstap = /^v-[a-z0-9-]{1,25}$/.test(s) || /^(?:advies-(?:sfeer|beide)|geen-match-(?:reading|budget|stock)|mand-gevuld|naar-kassa)$/.test(s);
        if (host === 'gids.kadoly.com' && proefstap && !isBot(ua)) await tel(g, s);
        return res.status(204).end();
      } if ((GIDSEN[g] || ZOEK_LIVE.has(g) || BINNENKORT[g] || g === 'tv-rekenhulp' || ONDERZOEK.some(p => 'onderzoek-' + p.id === g) || g === 'onderzoek-en-bronnen' || g === '_home' || g === '_zoek' || g === '_nieuw' || g === 'catalogus' || g === OT.OPTIJD_G || /^r-[a-z0-9-]{2,30}$/.test(g) || (/^kc-/.test(g) && KCAT.KC[g.slice(3)]) || (/^red-/.test(g) && (RED.ART[g.slice(4)] || g === 'red-_overzicht'))) && s && !isBot(ua)) { await tel(g, s); if (/^v-/.test(s) && (GIDSEN[g] || ZOEK_LIVE.has(g) || g === 'tv-rekenhulp' || /^r-/.test(g) || /^kc-/.test(g) || g === OT.OPTIJD_G || g === '_home')) { try { await kv.raw(['HINCRBY', 'gk:p:' + (g === '_home' ? 'home' : g), '_v', '1']); await kv.raw(['EXPIRE', 'gk:p:' + (g === '_home' ? 'home' : g), String(120 * 86400)]); } catch (e) {} } } return res.status(204).end(); }
    if (op === 'kies') { const c = String(q.get('c') || '').replace(/[^a-z0-9-]/g, '').slice(0, 30), sb = String(q.get('s') || 'alle').replace(/[^a-z0-9-]/g, '').slice(0, 30), b = ['u25', '25-50', 'o50'].includes(q.get('b')) ? q.get('b') : 'alle', t = ['snel', 'week'].includes(q.get('t')) ? q.get('t') : 'alle';
      const r = await kies(c, sb, b, t); if (!r) return res.status(404).json({ ok: false });
      if (!isBot(ua)) { try { const d = 'gk:zq:' + DAG(); await kv.raw(['HINCRBY', d, 'k|' + [c, sb, b, t].join('|'), '1']); if (r.eerlijk) await kv.raw(['HINCRBY', d, '0|k|' + [c, sb, b, t].join('|'), '1']); await kv.raw(['EXPIRE', d, String(90 * 86400)]); } catch (e) {} }
      res.setHeader('cache-control', 'no-store'); return res.status(200).json(Object.assign({ ok: true }, r)); }
    if (op === 'pidgids') { // 24 nov 2026: per product de gidsen waarin het staat, voor links op de productpagina van kadoly.com (TAAK G, lib/shopprompt.js)
      const { gidsenPerPid } = await import('../lib/openaifeed.js');
      const tvSlug = TV_PAD.slice(1);
      const m = gidsenPerPid({ [tvSlug]: { h1: TV_TITEL, keuze: TV_MEUBELS }, ...GIDSEN });
      await catalogus(); const lev = LEVENDE(); const ok = new Set([...lev, tvSlug]);
      for (const k of Object.keys(m)) { m[k] = m[k].filter(x => ok.has(x.slug)); if (!m[k].length) delete m[k]; }
      res.setHeader('cache-control', 'public, max-age=900, s-maxage=3600'); res.setHeader('access-control-allow-origin', '*');
      return res.status(200).json({ ok: true, bijgewerkt: new Date().toISOString(), gidsen: lev.length, hulpmiddelen: 1, producten: Object.keys(m).length, perProduct: m }); }
    if (op === 'beeld') { // /beeld/<pagina>.jpg|webp|avif?w=480|800|1200 (25 nov 2026): hoofdbeeld van een gids, binnenkort-pagina of artikel
      const f = String(q.get('f') || '').toLowerCase(), x = String(q.get('x') || 'jpg').toLowerCase(); if (!/^[a-z0-9-]{2,90}$/.test(f) || !/^(jpg|webp|avif)$/.test(x)) return res.status(400).send('beeld?');
      let png = null; try { png = await beeldMaak(f); } catch (e) { res.setHeader('cache-control', 'no-store'); return res.status(500).send('beeld mislukt: ' + String(e && e.message || e).slice(0, 120)); }
      if (!png) { res.setHeader('cache-control', 'no-store'); return res.status(404).send('onbekend'); }
      const o = await GB.codeer(png, x, N(q.get('w')) || GB.BW); res.setHeader('content-type', o.type); res.setHeader('cache-control', 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400'); res.setHeader('x-robots-tag', 'all'); return res.status(200).send(o.buf); }
    if (op === 'winkelcontent') { // 25 nov 2026 (Henkjan: "ontwikkel ook manier om content in winkel zelf te plaatsen"): per product een kant-en-klaar
      // inhoudsblok uit de gids (waarom dit product, kort antwoord, 3 vragen met FAQPage) dat kadoly.com serverkant onder de productomschrijving zet (TAAK C, lib/shopprompt.js).
      // ?pid=<id> = één product (JSON met html), ?vorm=html&pid= = alleen het blok, zonder pid = alle producten { pid: { url, html } }.
      const { gidsenPerPid } = await import('../lib/openaifeed.js');
      await catalogus(); const lev = new Set(LEVENDE()); const m = gidsenPerPid(GIDSEN);
      const blok = pid => { const l = (m[pid] || []).filter(x => lev.has(x.slug)); if (!l.length) return null; const g = GIDSEN[l[0].slug]; if (!g) return null;
        const k = (g.keuze || []).find(x => x.pid === pid) || {}; const faq = (g.faq || []).filter(f => f && f.v && f.a).slice(0, 3); const url = 'https://gids.kadoly.com/' + l[0].slug;
        const ld = faq.length ? '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.v, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }).replace(/</g, '\\u003c') + '</script>' : '';
        const html = '<section class="kd-gids" data-hoek="winkelcontent" style="margin:24px 0;padding:16px;border:1px solid #000;border-radius:8px;color:#000;background:#fff">' +
          '<h2 style="font-size:18px;font-weight:700;margin:0 0 8px">Hulp bij kiezen</h2>' +
          (k.waarom ? '<p style="font-size:16px;margin:0 0 8px"><strong>Waarom dit product' + (k.label ? ' (' + esc(k.label) + ')' : '') + ':</strong> ' + esc(k.waarom) + '</p>' : '') +
          (k.beperking ? '<p style="font-size:16px;margin:0 0 8px"><strong>Let op:</strong> ' + esc(k.beperking) + '</p>' : '') +
          (g.kort ? '<p style="font-size:16px;margin:0 0 8px">' + esc(g.kort) + '</p>' : '') +
          faq.map(f => '<details style="margin:6px 0"><summary style="font-size:16px;font-weight:700;cursor:pointer">' + esc(f.v) + '</summary><p style="font-size:16px;margin:6px 0 0">' + esc(f.a) + '</p></details>').join('') +
          '<p style="font-size:16px;margin:10px 0 0"><a href="' + url + '" style="color:#000;text-decoration:underline">Lees de hele gids: ' + esc(g.h1 || g.titel || '') + '</a></p>' + ld + '</section>';
        return { pid, gids: l[0].slug, url, bijgewerkt: g.bijgewerkt || null, html }; };
      res.setHeader('access-control-allow-origin', '*'); res.setHeader('cache-control', 'public, max-age=900, s-maxage=3600');
      const pid = String(q.get('pid') || '').trim();
      if (pid) { if (!/^(?:oc|dp|c2b|aw|bjx|sh)_[\w-]{2,40}$/.test(pid)) return res.status(400).json({ ok: false, fout: 'pid' }); const b = blok(pid);
        if (q.get('vorm') === 'html') { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(200).send(b ? b.html : ''); }
        return res.status(200).json({ ok: true, ...(b || { pid, html: '' }) }); }
      const per = {}; for (const p of Object.keys(m)) { const b = blok(p); if (b) per[p] = { url: b.url, html: b.html }; }
      return res.status(200).json({ ok: true, bijgewerkt: new Date().toISOString(), producten: Object.keys(per).length, perProduct: per }); }
    if (op === 'zoek') { const v = String(q.get('q') || '').replace(/\s+/g, ' ').trim().slice(0, 160);
      if (q.get('log') === '1') { res.setHeader('cache-control', 'no-store'); if (!isBot(ua) && v) { const r = await zoek(v, 8); await logZoek(r.k, !r.producten.length && !r.gidsen.length, String(q.get('g') || '')); } return res.status(204).end(); }
      if (q.get('f') === 'json') { res.setHeader('cache-control', 'public, max-age=60, s-maxage=300'); const r = await zoek(v, 8); return res.status(200).json({ ok: true, h: r.h, producten: r.producten, gidsen: r.gidsen }); }
      res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'no-store'); if (!isBot(ua) && v) { const r0 = await zoek(v, 8); await logZoek(r0.k, !r0.producten.length, '_home'); } return res.status(200).send(await zoekPagina(v || 'kadoly', await armKans())); }
    if (op === 'vraag') { res.setHeader('cache-control', 'no-store'); if (req.method !== 'POST' && /\.vercel\.app$/i.test(host) && q.get('q')) { const oidc0 = String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || ''); const r = await chatAntwoord({ headers: { 'x-forwarded-for': 'test' }, body: { v: [{ r: 'u', t: String(q.get('q')) }], p: String(q.get('p') || ''), test: 1 } }, oidc0); return res.status(r.status).json(r.j); } // proef via de beschermde host, telt niet mee
      if (req.method !== 'POST') return res.status(405).json({ ok: false }); if (isBot(ua)) return res.status(403).json({ ok: false });
      const oidc = String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || ''); const r = await chatAntwoord(req, oidc); return res.status(r.status).json(r.j); }
    if (op === 'feiten') { if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden'); const pids = String(q.get('p') || '').split(',').filter(x => /^(?:oc|dp|c2b)_\d+$/.test(x)).slice(0, 8); const uit = []; for (const p of pids) { try { uit.push(await feiten(p)); } catch (e) { uit.push({ pid: p, fout: String(e.message || e) }); } } return res.status(200).json({ ok: true, feiten: uit }); }
    if (op === 'pagina') { // een pagina van kadoly.com zoals een NL-telefoon hem krijgt (alleen lezen, beschermde vercel.app-host): voor het kassalek
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const pad = String(q.get('u') || '/'); if (!/^\/[\w\/\-?=&.%]*$/.test(pad)) return res.status(400).json({ ok: false });
      let u = 'https://kadoly.com' + pad, r, html = ''; const hops = [];
      for (let i = 0; i < 4; i++) { r = await fetch(u, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'accept-language': 'nl-NL,nl;q=0.9' }, signal: AbortSignal.timeout(12000) }); hops.push(r.status + ' ' + u.replace('https://kadoly.com', '')); if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), u).href; continue; } html = await r.text(); break; }
      const velden = [...html.matchAll(/<(input|select|textarea|button)\b[^>]*>/gi)].map(m => m[0].replace(/\s+/g, ' ').slice(0, 200)).slice(0, 60);
      const scripts = [...html.matchAll(/<script[^>]*src=["']([^"']+)/gi)].map(m => m[1]).slice(0, 30);
      const formulieren = [...html.matchAll(/<form\b[^>]*>/gi)].map(m => m[0].slice(0, 200));
      const tekst = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      const van = N(q.get('van'));
      if (q.get('ld')) { // 2 dec 2026 (kadoly rich-results): JSON-LD van de pagina plus controle tegen Google's merchant-listing-velden (Rich Results Test is niet bereikbaar vanuit de cloud)
        const blokken = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m => { try { return JSON.parse(m[1]); } catch (e) { return { fout: 'ongeldige JSON' }; } });
        const alle = []; const loop = o => { if (Array.isArray(o)) o.forEach(loop); else if (o && typeof o === 'object') { alle.push(o); Object.values(o).forEach(loop); } }; loop(blokken);
        const types = o => [].concat(o['@type'] || []);
        const prod = alle.find(o => types(o).includes('Product') && o.offers); const org = alle.filter(o => types(o).some(t => /Organization|Store/.test(t)));
        const off = prod && [].concat(prod.offers)[0]; const mist = [];
        if (!prod) mist.push('geen Product met offers'); else {
          for (const k of ['name', 'image']) if (!prod[k]) mist.push('Product.' + k);
          for (const k of ['description', 'brand', 'sku']) if (!prod[k]) mist.push('aanbevolen Product.' + k);
          for (const k of ['price', 'priceCurrency', 'availability']) if (!off || !off[k]) mist.push('Offer.' + k);
          for (const k of ['url', 'priceValidUntil', 'shippingDetails', 'hasMerchantReturnPolicy']) if (!off || !off[k]) mist.push('aanbevolen Offer.' + k);
          const sd = off && [].concat(off.shippingDetails || [])[0]; if (sd) { if (!sd.shippingRate) mist.push('shippingDetails.shippingRate'); if (!sd.shippingDestination) mist.push('shippingDetails.shippingDestination'); if (!sd.deliveryTime) mist.push('aanbevolen shippingDetails.deliveryTime'); }
        }
        const mrp = alle.filter(o => types(o).includes('MerchantReturnPolicy')); if (!mrp.length) mist.push('MerchantReturnPolicy (Product of Organization) ontbreekt'); else mrp.forEach(o => { for (const k of ['applicableCountry', 'returnPolicyCategory']) if (!o[k]) mist.push('MerchantReturnPolicy.' + k); });
        return res.status(200).json({ ok: true, status: r && r.status, eind: u, blokken: blokken.length, typen: [...new Set(alle.flatMap(types))], organisatieRetour: org.some(o => o.hasMerchantReturnPolicy), prijs: off && off.price, mist }); }
      return res.status(200).json({ ok: true, hops, status: r && r.status, bytes: html.length, formulieren, velden, scripts, productBestemming: productBestemming(html, pad, u, r && r.status), ontdekking: gidsOntdekking(html, u, { contentType: r && r.headers.get('content-type') || '' }), tekst: tekst.slice(van, van + 6000) }); }
    if (op === 'shopapi') { // hoeveel producten geeft de shop-API echt (alleen lezen, beschermde host)? 31 okt, Henkjan: "Er zijn er veel meer producten"
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const KOPS = { 'user-agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36', accept: 'application/json', 'accept-language': 'nl-NL,nl;q=0.9' };
      const pad = String(q.get('u') || '/shop/api/shop?lang=nl&offset=0').replace(/[^\w\/\-?=&.%]/g, '');
      const r = await fetch('https://kadoly.com' + pad, { headers: KOPS, signal: AbortSignal.timeout(15000) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
      const its = j && (j.items || j.products || j.data) || [];
      return res.status(200).json({ status: r.status, bytes: t.length, sleutels: j ? Object.keys(j) : null, meta: j ? Object.fromEntries(Object.entries(j).filter(([k, v]) => typeof v !== 'object' || v === null)) : null, aantal: Array.isArray(its) ? its.length : null, eerste: Array.isArray(its) && its[0] ? Object.keys(its[0]) : null, begin: j ? null : t.slice(0, 400) }); }
    if (op === 'stijl') { // de look van kadoly.com uitlezen (alleen lezen, beschermde vercel.app-host): kleuren, letters, logo, kop en voet, om de gids er gelijk aan te maken
      if (!/\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
      const KOPS = { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'accept-language': 'nl-NL,nl;q=0.9' };
      let u = 'https://kadoly.com' + (String(q.get('u') || '/').replace(/[^\w\/\-?=&.%]/g, '')), html = '';
      for (let i = 0; i < 4; i++) { const r = await fetch(u, { redirect: 'manual', headers: KOPS, signal: AbortSignal.timeout(12000) }); if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), u).href; continue; } html = await r.text(); break; }
      const css = [...html.matchAll(/<link\b[^>]*rel=["']?[^"'>]*stylesheet[^>]*>/gi)].map(m => (m[0].match(/href=["']([^"']+)/i) || [])[1]).filter(Boolean).map(h => new URL(h, u).href);
      let alle = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
      for (const h of css.slice(0, 8)) { try { const r = await fetch(h, { headers: KOPS, signal: AbortSignal.timeout(10000) }); alle += '\n' + await r.text(); } catch (e) {} }
      const tel2 = (re, f) => { const o = {}; for (const m of alle.matchAll(re)) { const k = f(m); o[k] = (o[k] || 0) + 1; } return Object.entries(o).sort((a, b) => b[1] - a[1]); };
      const vars = [...alle.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map(m => m[1] + ': ' + m[2].trim()).filter((x, i, l) => l.indexOf(x) === i).slice(0, 120);
      const fonts = tel2(/font-family\s*:\s*([^;}]+)/gi, m => m[1].trim()).slice(0, 12);
      const fontface = [...alle.matchAll(/@font-face\s*{[^}]*}/gi)].map(m => m[0].replace(/\s+/g, ' ').slice(0, 300)).slice(0, 10);
      const kleuren = tel2(/#[0-9a-f]{3,8}\b|rgba?\([^)]+\)/gi, m => m[0].toLowerCase()).slice(0, 40);
      const radius = tel2(/border-radius\s*:\s*([^;}]+)/gi, m => m[1].trim()).slice(0, 8);
      const knoppen = [...alle.matchAll(/([^{}]*\b(btn|button)[^{}]*){([^}]*)}/gi)].map(m => (m[1].trim().slice(-80) + ' {' + m[3].trim().slice(0, 260) + '}')).slice(0, 14);
      const kopHtml = (html.match(/<header\b[\s\S]*?<\/header>/i) || [''])[0].replace(/\s+/g, ' ').slice(0, 5000);
      const voetHtml = (html.match(/<footer\b[\s\S]*?<\/footer>/i) || [''])[0].replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\s+/g, ' ').slice(0, 5000);
      const logo = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]).filter(t => /logo|kadoly/i.test(t)).slice(0, 4);
      const iconen = [...html.matchAll(/<link\b[^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/gi)].map(m => m[0]).slice(0, 6);
      const theme = (html.match(/<meta\b[^>]*name=["']theme-color["'][^>]*>/i) || [''])[0];
      const bodyKlas = (html.match(/<body\b[^>]*>/i) || [''])[0];
      return res.status(200).json({ ok: true, url: u, css, bytesCss: alle.length, theme, bodyKlas, iconen, logo, fonts, fontface, vars, kleuren, radius, knoppen, kopHtml, voetHtml }); }
    if (op === 'stand') { const dagen = Math.min(28, Math.max(1, N(q.get('dagen')) || 7)); const uit = {}; for (let i = 0; i < dagen; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); try { const a = await kv.raw(['HGETALL', 'gk:d:' + d]); const o = {}; if (Array.isArray(a)) for (let j = 0; j + 1 < a.length; j += 2) o[a[j]] = N(a[j + 1]); uit[d] = o; } catch (e) {} } const geleerdPer = {}; for (const id of GIDS_IDS) geleerdPer[id] = await geleerd(id); const zq = {}; for (let i = 0; i < dagen; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); try { const a = await kv.raw(['HGETALL', 'gk:zq:' + d]); if (Array.isArray(a)) for (let j = 0; j + 1 < a.length; j += 2) zq[a[j]] = N(zq[a[j]]) + N(a[j + 1]); } catch (e) {} }
      const rij = re => Object.entries(zq).filter(([k]) => re.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => [k.replace(/^(0|o)\|/, ''), n]);
      let chat = null; if (/\.vercel\.app$/i.test(host)) { try { chat = ((await kv.raw(['LRANGE', 'gk:chat', '0', '49'])) || []).map(x => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean); } catch (e) {} }
      return res.status(200).json({ ok: true, gidsen: GIDS_IDS, perDag: uit, kliksPerProduct: geleerdPer, armproef: { kansAfrekenen: await armKans(), stand28d: await armStand(28) }, zoeken: { vragen: rij(/^(?!0\||o\||k\|)/), keuzes: rij(/^k\|/), zonderUitkomst: rij(/^0\|/), chatOnderwerpen: rij(/^o\|/) }, chatLaatste: chat, nieuws: await NB.stand(false).catch(() => null) }); }
    res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
    const slug = String(q.get('slug') || '');
    if (slug === LEESHOEK) {
      res.setHeader('cache-control', 'no-store');
      res.setHeader('x-robots-tag', 'noindex, follow');
      const lang = q.get('lang') === 'en' ? 'en' : 'nl';
      const meet = host === 'gids.kadoly.com' && lang === 'nl' && q.get('proef') === '1' && !isBot(ua);
      const huidig = String(req.headers.cookie || '').match(/(?:^|;\s*)kdlh=(keuze|gids)(?:;|$)/)?.[1];
      const groep = huidig || (Math.random() < 0.5 ? 'keuze' : 'gids');
      if (meet && !huidig) res.setHeader('set-cookie', 'kdlh=' + groep + '; Path=/leeshoek; Max-Age=1209600; SameSite=Lax; Secure; HttpOnly');
      if (meet && groep === 'gids') {
        const controle = await zoekGidsPagina(TAFELLAMP_GIDS, false, true);
        if (controle) return res.status(200).send(controle);
        return res.status(302).setHeader('location', '/' + TAFELLAMP_GIDS).end();
      }
      const aanbod = leeshoekAanbod(await catalogus(), {
        thuis, geschikt: aanbevelingToegestaan, test: !meet, lang,
        bezorging: (i, taal) => N(i.lt) > 0
          ? (taal === 'en' ? leverDatum(i.lt).toLocaleDateString('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long' }) : nlDatum(leverDatum(i.lt)))
          : ''
      });
      return res.status(200).send(leeshoekPagina({ aanbod, lang, meet, bronScript }));
    }
    if (slug === 'samen-sparen') { const SS = await import('../lib/samensparen.js'); if (SS.LIVE) return await SS.ssOp({ req, res, q, host, ua, kaal: await kaalKd(), leesBody, isBot }); }
    if (slug === 'spaaracties') { const SP = await import('../lib/spaaracties.js'); if (SP.LIVE) return await SP.spaarOp({ req, res, q, host, ua, kaal, schil, isBot, telBot, viaPad: true }); }
    if (GC.LIVE.has(slug)) { q.set('s', slug); await telBot(ua, 'gc-' + slug); return await GC.gcOp({ req, res, q, host, ua, kaal, schil, leesBody, isBot, viaPad: true }); }
    if (q.get('optijd')) { await telBot(ua, OT.OPTIJD_G); res.setHeader('cache-control', 'public, max-age=300, s-maxage=300'); return res.status(200).send(await optijdPagina(await armKans())); }
    const kcat = String(q.get('kcat') || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
    if (kcat) { const c = KCAT.KC[kcat]; if (!c) { res.setHeader('cache-control', 'no-store'); return res.status(404).send(kop('Niet gevonden', 'Deze categorie bestaat niet.', '/', '<meta name="robots" content="noindex">') + '<h1>Deze categorie bestaat niet</h1><p><a href="/">Naar alle gidsen</a></p>' + VOET(null, await armKans(), false)); } await telBot(ua, 'kc-' + kcat); return res.status(200).send(await kerstCatPagina(c, await armKans())); }
    const rub =String(q.get('rubriek') || '').replace(/[^a-z0-9-]/g, '').slice(0, 30);
    if (rub) { const html = await rubriekPagina(rub, await armKans()); if (!html) { res.setHeader('cache-control', 'no-store'); return res.status(404).send(kop('Niet gevonden', 'Deze rubriek bestaat niet.', '/', '') + '<h1>Deze rubriek bestaat niet</h1><p><a href="/#rubrieken">Naar alle rubrieken</a></p>' + VOET(null, 0.5)); } await telBot(ua, 'r-' + rub); return res.status(200).send(html); }
    const red = String(q.get('red') || '').replace(/[^a-z0-9-]/g, '').slice(0, 120);
    if (slug === 'redactie' && !red) { await telBot(ua, 'redactie'); const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Redactie van Kadoly', url: HOST + '/redactie', inLanguage: 'nl-NL', hasPart: RED.nieuwsteEerst().map(a => ({ '@type': 'Article', headline: a.titel, url: HOST + '/redactie/' + a.slug, datePublished: a.datum })) }).replace(/</g, '\\u003c');
      return res.status(200).send(kop('Redactie van Kadoly: elke dag een artikel dat helpt kiezen en kopen', 'Elke dag een artikel over een vraag waar veel mensen nu mee zitten, met bronnen en eerlijk over wat Kadoly wel en niet doet.', '/redactie', '<script type="application/ld+json">' + ld + '</script>' + RED.RED_CSS + '<script src="https://go.kadoly.com/cm.js" data-site="kadolyredactie" data-modal="kadolygids" async></script>') + RED.overzichtHtml() + baken('red-_overzicht') + VOET(null, await armKans())); }
    if (red) { const a = RED.ART[red]; if (!a) { res.setHeader('cache-control', 'no-store'); return res.status(404).send(kop('Niet gevonden', 'Dit artikel bestaat niet.', '/redactie', '<meta name="robots" content="noindex">') + '<h1>Dit artikel bestaat niet</h1><p><a href="/redactie">Naar de redactie</a></p>' + VOET(null, 0.5)); }
      await telBot(ua, 'red-' + red); const cat = await catalogus();
      const BB = beeldBlok('redactie-' + a.slug, beeldInfo('red', a), a.h1);
      return res.status(200).send(kop(a.titel + ' | Kadoly', a.besch, '/redactie/' + a.slug, BB.kop + '<script type="application/ld+json">' + RED.artikelLd(a, HOST, ORG) + '</script>' + RED.RED_CSS + '<meta property="article:published_time" content="' + a.datum + '"><meta property="article:modified_time" content="' + a.bijgewerkt + '"><script src="https://go.kadoly.com/cm.js" data-site="kadolyredactie" data-modal="kadolygids" async></script>') + RED.artikelHtml(a, { cat, thuis, euro, leverDatum, nlDatum }).replace('</h1>', '</h1>' + BB.fig) + baken('red-' + a.slug) + VOET(null, await armKans(), { slug: 'redactie-' + a.slug, term: a.h1, kop: 'Vraag het Kadoly', geenPillflow: true, faq: (a.faq || []).map(([q, x]) => ({ q, a: String(x).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s*\(\s*\)/g, '') })), vragen: (a.faq || []).map(f => f[0]).slice(0, 4) })); }
    if (!slug) { await telBot(ua, '_home'); return res.status(200).send(await home(await armKans())); }
    if (slug === 'onderzoek-en-bronnen' || ONDERZOEK.some(p => slug === 'onderzoek-' + p.id)) {
      const cat = await catalogus(); const items = Object.values(cat); const p = ONDERZOEK.find(p => slug === 'onderzoek-' + p.id);
      const title = p ? p.titel : 'Onderzoek en bronnen: zo kiest Kadoly';
      const BB = ONDERZOEK_MEDIA.has(slug) ? beeldBlok(slug, onderzoekBeeld(slug, cat), title) : {kop:'',fig:''};
      const body = p ? onderzoekPagina({ ...p, gidsen: (p.gidsen || []).filter(id => !LEVEND || LEVEND.has(id)) }, items, i => euro(thuis(i)), lt => nlDatum(leverDatum(lt))) : onderzoekHub(items);
      const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': p ? 'Article' : 'CollectionPage', headline: title, name: title, url: HOST + '/' + slug, inLanguage: 'nl-NL', dateModified: p ? onderwerpDag(p) : ONDERZOEK_DAG, ...(p && ONDERZOEK_MEDIA.has(slug) ? {citation:p.bronnen.map(id=>BRONNEN[id].url)} : {}), author: { '@type': 'Organization', name: 'Kadoly redactie', url: HOST + '/onderzoek-en-bronnen' }, publisher: ORG }).replace(/</g, '\\u003c');
      await telBot(ua, slug);
      return res.status(200).send(kop(title, p ? p.kort : 'Bronnen, beperkingen en koopchecks. Wij zijn de verkoper en laten zien wat wel en niet onderzocht is.', '/' + slug, BB.kop + '<script type="application/ld+json">' + ld + '</script>') + body.replace('</h1>', '</h1>' + BB.fig) + baken(slug) + VOET(null, await armKans()));
    }
    if (slug === TV_PAD.slice(1)) { await telBot(ua, 'tv-rekenhulp'); const cat = await catalogus(); const inch = tvKern(q.get('inch')) ? Number(q.get('inch')) : 65; // 24 nov 2026: rekenhulp tv-meubel (lib/tvrekenhulp.js)
      if (q.get('inch')) res.setHeader('cache-control', 'public, max-age=300');
      return res.status(200).send(kop(TV_TITEL.replace(': welk meubel past bij jouw tv?', ' voor 32 tot 98 inch'), 'Reken je tv-maat om naar de breedte van het tv-meubel: 65 inch heeft circa 144 cm beeldbreedte. Met stylingindicatie en checks voor voet, diepte en draagvermogen.', TV_PAD, '<script type="application/ld+json">' + tvLd(HOST, ORG) + '</script>') + tvPagina({ esc, euro, cat, thuis, leverTekst: i => 'in huis ' + nlDatum(leverDatum(i.lt)) }, inch) + baken('tv-rekenhulp') + VOET(null, await armKans(), false)); } // zonder de algemene cadeauchat: die zette cadeau-pills boven de rekenhulp
    if (slug === 'alle-producten') { await telBot(ua, '_catalogus'); return res.status(200).send(await alleProducten(await armKans())); }
    if (slug === NIEUW_PAD.slice(1)) { await telBot(ua, 'nieuw'); return res.status(200).send(await nieuwPagina(await armKans())); }
    if (ZOEK_LIVE.has(slug)) { const h = await zoekGidsPagina(slug, false); if (h) { await telBot(ua, slug); return res.status(200).send(h); } } // zoekgidsen in kadoly.com-design (28 nov 2026)
    const bk = !GIDSEN[slug] && BINNENKORT[slug]; if (bk) { await telBot(ua, slug); res.setHeader('cache-control', 'public, max-age=600'); const live = x => LEVENDE().includes(x) || !!BINNENKORT[x]; const BB = beeldBlok(slug, beeldInfo('bk', bk), bk.h1); return res.status(200).send(kop(bk.titel.length <= 46 ? bk.titel + ' | Kadoly gids' : bk.titel, bk.beschrijving, '/' + slug, bkJsonLd(bk) + BB.kop) + bkInhoud(bk, live).replace('</h1>', '</h1>' + BB.fig) + (slug === 'book-nook' ? baken(slug) : '') + VOET(bk, 0.5)); }
    const g = GIDSEN[slug]; if (!g) { res.setHeader('cache-control', 'no-store'); return res.status(404).send(kop('Niet gevonden', 'Deze gids bestaat niet.', '/', '') + '<h1>Deze gids bestaat (nog) niet</h1><p><a href="/">Naar alle gidsen</a></p>' + VOET(null, 0.5)); }
    await telBot(ua, slug);
    await catalogus(); if (LEVEND && !LEVEND.has(slug)) { res.setHeader('cache-control', 'public, max-age=3600'); res.setHeader('x-robots-tag', 'noindex'); return res.status(410).send(kop(g.h1, 'De producten uit deze gids zijn niet meer leverbaar bij Kadoly.', '/' + slug, '<meta name="robots" content="noindex,follow">') + `<h1>${esc(g.h1)}</h1><p>De producten uit deze gids verkopen we niet meer. Kijk bij de andere gidsen:</p><ul>${LEVENDE().map(id => `<li><a href="/${esc(id)}">${esc(GIDSEN[id].h1)}</a></li>`).join('')}</ul>` + VOET(null, 0.5)); }
    return res.status(200).send(await gidsPagina(g));
  } catch (e) { res.setHeader('cache-control', 'no-store'); return res.status(500).send('Er ging iets mis: ' + esc(String(e && e.message || e).slice(0, 120))); }
}





