// Search Console-leerlus voor keuzehulp.best, whichtobuy.best en kaufberater.best (dagelijks, cron 02:40 UTC, vóór de planners).
// 1) per pagina én per zoekvraag ophalen (28 dagen); 2) zoekvragen waarvoor we vertoond worden maar die nergens echt beantwoord worden -> hjdk:gsc:<site>.open
//    (kzmaak en wtbmaak zetten die vooraan in hun onderwerpenlijst); 3) pagina's met te lage CTR -> nieuwe titel + omschrijving (max 3 per site per dag, 21 dagen rust per pagina).
// Routes: /api/gsc?op=status (openbaar overzicht), op=whoami (welk Vercel-token, zonder het token zelf), op=dag (cron of token=HJDK_TOKEN), op=sites (token).
import { kv } from '../lib/db.js';
import { queryMatchesGuide } from '../lib/organic-policy.js';
import { nieuweProef } from '../lib/zicht.js';
import { SITES, SITEMAPS, claims, sites, propFor, rows, totals, pageRows, analyse, submitSitemap, sitemapInfo, ruis, inspect, token } from '../lib/gsc.js';
import { kwaliteitRonde } from '../lib/kwaliteit.js';
import { MARKETS, items as wtbItems, K as WK, claude, json, indexnow as wtbIndexnow } from '../lib/wtb.js';
import seed from '../data/kz.json' with { type: 'json' };
import { faqZonderDubbel } from '../lib/faq-dubbel.js';
import {sitemapTargets,inSiteScope} from '../lib/gsc-sitemap.js';

const KZ_INDEXNOW = '466971cbc1bbe43e6bb64a94465e4470';
const DAY = () => new Date().toISOString().slice(0, 10);
const isLive = it => !it.publishAt || String(it.publishAt) <= DAY();
async function kzItems() {
  const extra = []; try { const idx = (await kv.get('hjdk:kz:index')) || []; const vals = idx.length ? await kv.mget(...idx.map(s => 'hjdk:kz:' + s)) : []; vals.forEach(v => { if (v && v.slug) extra.push(v); }); } catch (e) {}
  const ov = {}; extra.forEach(v => { if (v.override) ov[v.slug] = v; }); const seen = {}; const out = [];
  seed.items.concat(extra.filter(v => !v.override)).forEach(i0 => { const it = ov[i0.slug] ? Object.assign({}, i0, ov[i0.slug]) : i0; if (!seen[it.slug] && isLive(it)) { seen[it.slug] = 1; out.push(it); } });
  return out;
}
async function log(e) { try { const l = (await kv.get('hjdk:gsc:log')) || []; l.unshift(Object.assign({ at: new Date().toISOString() }, e)); await kv.set('hjdk:gsc:log', l.slice(0, 200)); } catch (x) {} }

// nieuwe titel en omschrijving voor een pagina die wel getoond, maar niet aangeklikt wordt
async function herschrijf(lang, it, p, oidc) {
  const sys = `You write search result snippets (title tag + meta description) that get clicked. Language: ${lang === 'nl' ? 'Dutch (je-vorm)' : lang === 'de' ? 'German (du-Form)' : 'US English'}. The page is a buying guide that asks 3 questions and gives one product pick with today's price. Rules: title max 60 characters, starts with the words searchers actually use${lang === 'nl' ? ' (Dutch: begin with "Keuzehulp <producttype>:" unless the queries clearly use other first words, e.g. "beste ...")' : ''}, includes the year 2026 only if it helps, no clickbait, no ALL CAPS, no brand names unless in the queries. Description 120-155 characters: say what the reader gets (a clear pick in 3 questions, current prices, what to watch out for). Reply ONLY JSON {"seoTitle":"","metaDesc":""}.`;
  const user = JSON.stringify({ huidigeTitel: it.seoTitle || it.h1 || it.title, huidigeOmschrijving: it.metaDesc || it.kort || it.intro, zoekvragenWaarvoorGetoond: p.topQ, vertoningen: p.imp, kliks: p.clicks, gemiddeldePositie: p.pos });
  const r = await claude(sys, user, { fast: true, max: 300, oidc, fn: 'gsc-titel', cacheTtl: 14 * 86400, check: json }); const j = json(r.txt);
  const t = String(j.seoTitle || '').trim().slice(0, 70), d = String(j.metaDesc || '').trim().slice(0, 170);
  if (t.length < 15 || d.length < 60) throw new Error('herschrijving te kort'); return { seoTitle: t, metaDesc: d };
}
async function fixKz(it, nieuw, p) {
  const key = 'hjdk:kz:' + it.slug; const cur = await kv.get(key).catch(() => null);
  const hist = { dag: DAY(), oud: it.seoTitle || it.h1, imp: p.imp, clicks: p.clicks, pos: p.pos };
  if (cur && cur.slug && !cur.override) await kv.set(key, Object.assign(cur, nieuw, { updatedAt: DAY(), titleFixAt: DAY(), titleHist: [hist, ...(cur.titleHist || [])].slice(0, 5) }));
  else { await kv.set(key, Object.assign({}, cur || {}, { slug: it.slug, override: true }, nieuw, { updatedAt: DAY(), titleFixAt: DAY(), titleHist: [hist, ...((cur && cur.titleHist) || [])].slice(0, 5) })); const idx = (await kv.get('hjdk:kz:index')) || []; if (!idx.includes(it.slug)) { idx.push(it.slug); await kv.set('hjdk:kz:index', idx); } }
}
async function fixWtb(m, it, nieuw, p) {
  const key = WK.item(m.id, it.slug); const cur = (await kv.get(key)) || it;
  await kv.set(key, Object.assign(cur, nieuw, { updatedAt: DAY(), titleFixAt: DAY(), titleHist: [{ dag: DAY(), oud: cur.seoTitle || cur.h1, imp: p.imp, clicks: p.clicks, pos: p.pos }, ...(cur.titleHist || [])].slice(0, 5) }));
}

// vervolgvragen beantwoorden op de pagina die al getoond wordt: nieuwe FAQ-items (eerlijk, algemeen, geen verzonnen productdata)
async function faqErbij(lang, it, vragen, oidc) {
  const sys = `You add FAQ entries to an existing buying-guide page. Language: ${lang === 'nl' ? 'Dutch (je-vorm)' : lang === 'de' ? 'German (du-Form)' : 'US English'}. People found this page on Google with the search queries given, but the page does not answer them yet. For each query that a buyer of this product type genuinely asks, write ONE FAQ entry: "q" = the question as a buyer would phrase it (natural, not keyword-stuffed), "a" = a direct, honest answer of 2-4 sentences that starts with the answer itself, gives typical ranges or rules of thumb where useful, and ends by tying back to choosing the right product. Never invent specific product specs, prices, test results or model numbers; if a query is about one specific model or needs data you do not have, answer generally (what to check) or skip it. Skip queries that are off-topic, not about buying/using this product, or would duplicate an existing FAQ. Reply ONLY JSON {"faq":[{"q":"","a":"","query":"the original search query"}]} with at most 2 entries.`;
  const user = JSON.stringify({ pagina: it.title || it.h1, kort: it.kort || it.intro, bestaandeFaq: (it.faq || []).map(f => f.q), zoekvragen: vragen.map(v => v.q) });
  const r = await claude(sys, user, { fast: true, max: 1800, oidc, fn: 'gsc-faq', cacheTtl: 14 * 86400, check: json }); let j; try { j = json(r.txt); } catch (e) { return []; } // afgekapt antwoord (airfryer 22 okt) overslaan, niet als fout
  const nieuw = (j.faq || []).filter(f => f && String(f.q || '').length > 8 && String(f.a || '').length > 60).map(f => ({ q: String(f.q).trim().slice(0, 160), a: String(f.a).trim().slice(0, 700), bron: 'search-console', query: String(f.query || '').slice(0, 120), dag: DAY() }));
  const bestaand = (it.faq || []).map(f => Array.isArray(f) ? { q: f[0] } : { q: f.q }); // geen vraag erbij die al (bijna) op de pagina staat
  return faqZonderDubbel([...bestaand, ...nieuw]).slice(bestaand.length).slice(0, 2);
}
async function saveFaq(m, it, nieuw) {
  if (m) { const key = WK.item(m.id, it.slug); const cur = (await kv.get(key)) || it; await kv.set(key, Object.assign(cur, { faq: [...(cur.faq || []), ...nieuw], updatedAt: DAY() })); return; }
  const key = 'hjdk:kz:' + it.slug; const cur = await kv.get(key).catch(() => null);
  if (cur && cur.slug && !cur.override) { await kv.set(key, Object.assign(cur, { faq: [...(cur.faq || []), ...nieuw], updatedAt: DAY() })); return; }
  const base = it.faq || []; await kv.set(key, Object.assign({}, cur || {}, { slug: it.slug, override: true, faq: [...((cur && cur.faq) || base), ...nieuw], updatedAt: DAY() }));
  const idx = (await kv.get('hjdk:kz:index')) || []; if (!idx.includes(it.slug)) { idx.push(it.slug); await kv.set('hjdk:kz:index', idx); }
}
const verhuisdPad = u => { try { return /cura(c|ç)ao|curazao/i.test(decodeURIComponent(new URL(u).pathname)); } catch (e) { return false; } };
// sitemap eens per dag opnieuw indienen, zodat Google nieuwe keuzehulpen sneller ophaalt
async function smap(id, prop, oidc, force) {
  try { if (!force && (await kv.get('hjdk:gsc:smap:' + id)) === DAY()) return { ok: true, al: 'vandaag ingediend' };
    const r = await submitSitemap(prop, SITEMAPS[id], oidc); if (r.ok) await kv.set('hjdk:gsc:smap:' + id, DAY(), { ex: 172800 }); return r;
  } catch (e) { return { ok: false, fout: String(e.message).slice(0, 160) }; }
}
// speerpunten: pagina's die we als eerste naar de top duwen (zoekvragen met 'keuzehulp' = onze domeinnaam, en pagina's dicht bij pagina 1);
// knooppunten: pagina's die al kliks of een topplek hebben en hun gezag via interne links doorgeven aan verwante keuzehulpen
function speerKies(rs, its) {
  const slugOf = u => { try { return new URL(u).pathname.replace(/^\/(keuzehulp\/)?/, '').replace(/\/$/, ''); } catch (e) { return ''; } };
  const ok = new Set(its.map(i => i.slug)); const P = {};
  rs.forEach(r => { const s = slugOf(r.page); if (!ok.has(s) || ruis(r.q) || !queryMatchesGuide(r.q, s)) return; const x = P[s] || (P[s] = { s, imp: 0, clicks: 0, posW: 0, kw: 0, near: 0, qs: [] }); x.imp += r.imp; x.clicks += r.clicks; x.posW += r.pos * r.imp; x.qs.push([r.q, r.imp]);
    if (/keuzehulp/i.test(r.q) && r.pos <= 40) x.kw += r.imp * (r.pos <= 25 ? 2 : 1); if (r.pos >= 4 && r.pos <= 20) x.near += r.imp; });
  const L = Object.values(P).map(x => Object.assign(x, { pos: x.posW / Math.max(1, x.imp) }));
  const hubs = L.filter(x => x.clicks > 0 || (x.imp >= 5 && x.pos <= 5)).sort((a, b) => b.clicks - a.clicks || a.pos - b.pos).map(x => x.s).slice(0, 6);
  let speer = L.filter(x => !hubs.includes(x.s) && (x.kw > 0 || x.near > 0)).sort((a, b) => (b.near > 0 ? 1 : 0) - (a.near > 0 ? 1 : 0) || b.near - a.near || b.kw - a.kw).map(x => x.s).slice(0, 3);
  if (!speer.length && ok.has('printer')) speer = ['printer'];
  const vragen = Object.fromEntries(speer.map(s => [s, (P[s] ? P[s].qs : []).sort((a, b) => b[1] - a[1]).map(q => q[0]).slice(0, 10)]));
  return { dag: DAY(), speer, hubs, vragen };
}
async function ronde(oidc) {
  const lijst = await sites(oidc); const out = { dag: DAY(), eigendommen: lijst, sites: {} };
  for (const [id, host] of Object.entries(SITES)) {
    const prop = propFor(lijst, host); if (!prop) { out.sites[id] = { host, fout: 'geen toegang in Search Console' }; continue; }
    out.sitemaps = out.sitemaps || {}; out.sitemaps[id] = await smap(id, prop, oidc);
    try {
      const m = id === 'kz' ? null : MARKETS[id]; const its = m ? await wtbItems(m) : await kzItems();
      const rs = await rows(prop, 28, oidc); const a = analyse(rs, its); const google = await totals(prop, 28, oidc).catch(() => null); if (id === 'kz') { try { const sp = speerKies(rs, its); await kv.set('hjdk:kz:speerpunt', sp); out.speerpunt = sp; } catch (e) {} }
      const running = ((await kv.get('zicht:exp:' + id).catch(() => null)) || []).filter(p => p.status === 'loopt' && p.metric === 'gsc');
      const protectedUrls = new Set(running.flatMap(p => [...(p.urls || []), ...(p.controle || [])]));
      const protectedSlug = slug => protectedUrls.has('https://' + host + '/' + slug);
      const fixes = []; const bySlug = Object.fromEntries(its.map(i => [i.slug, i]));
      // eerst de kansen (positie 4-20): titel die begint met de woorden van die zoekvraag, als die er nog niet in staan
      const perKans = {}; a.kansen.forEach(k => { (perKans[k.slug] = perKans[k.slug] || []).push(k); });
      for (const [slug, ks] of Object.entries(perKans).sort((x, y) => y[1].reduce((t, k) => t + k.imp, 0) - x[1].reduce((t, k) => t + k.imp, 0))) {
        if (fixes.length >= 3) break; if (protectedSlug(slug)) continue; const it = bySlug[slug]; if (!it) continue; if (it.titleFixAt && (Date.now() - Date.parse(it.titleFixAt)) < 21 * 864e5) continue;
        const titel = String(it.seoTitle || it.h1 || it.title || '').toLowerCase(); const q0 = ks[0].q.toLowerCase(); const mist = q0.split(/\s+/).filter(w => w.length > 3 && !titel.includes(w));
        if (!mist.length) continue; const p = { slug, imp: ks.reduce((t, k) => t + k.imp, 0), clicks: 0, pos: ks[0].pos, topQ: ks.map(k => k.q).slice(0, 6), ctr: 0 };
        try { const nieuw = await herschrijf(m ? m.lang : 'nl', it, p, oidc); if (m) await fixWtb(m, it, nieuw, p); else await fixKz(it, nieuw, p); fixes.push({ slug, waarom: 'positie ' + ks[0].pos + ' op "' + ks[0].q + '"', oud: it.seoTitle || it.h1, nieuw: nieuw.seoTitle }); }
        catch (e) { fixes.push({ slug, fout: String(e.message).slice(0, 100) }); }
      }
      // en meer interne links naar die pagina's (de sites zetten ze vooraan bij 'ook handig' binnen dezelfde categorie)
      try { await kv.set('hjdk:gsc:' + id + ':boost', [...new Set(a.kansen.map(k => k.slug))].slice(0, 12)); } catch (e) {}
      for (const p of a.laagCtr) {
        if (fixes.length >= 3) break; if (protectedSlug(p.slug)) continue; p.topQ = p.topQ.filter(q => queryMatchesGuide(q, p.slug)); if (!p.topQ.length) continue; const it = bySlug[p.slug]; if (!it) continue;
        if (it.titleFixAt && (Date.now() - Date.parse(it.titleFixAt)) < 21 * 864e5) continue;
        try { const nieuw = await herschrijf(m ? m.lang : 'nl', it, p, oidc); if (m) await fixWtb(m, it, nieuw, p); else await fixKz(it, nieuw, p); fixes.push({ slug: it.slug, oud: it.seoTitle || it.h1, nieuw: nieuw.seoTitle, imp: p.imp, ctr: Math.round(p.ctr * 1000) / 10 }); }
        catch (e) { fixes.push({ slug: it.slug, fout: String(e.message).slice(0, 100) }); }
      }
      // vervolgvragen -> FAQ op de bestaande pagina (max 4 pagina's per site per dag, max 2 vragen per pagina, elke zoekvraag één keer)
      const doneKey = 'hjdk:gsc:' + id + ':faqdone'; const done = new Set((await kv.get(doneKey).catch(() => null)) || []); const faqs = [];
      const perPage = {}; a.subvragen.filter(v => !done.has(v.slug + '|' + v.q.toLowerCase())).forEach(v => { (perPage[v.slug] = perPage[v.slug] || []).push(v); });
      for (const [slug, vs] of Object.entries(perPage).filter(([slug]) => !protectedSlug(slug) && !fixes.some(f => f.slug === slug && f.nieuw)).sort((x, y) => y[1].reduce((t, v) => t + v.imp, 0) - x[1].reduce((t, v) => t + v.imp, 0)).slice(0, 4)) {
        const it = bySlug[slug]; if (!it || protectedSlug(slug) || fixes.some(f => f.slug === slug && f.nieuw)) continue; const vragen = vs.slice(0, 5);
        try { const nieuw = await faqErbij(m ? m.lang : 'nl', it, vragen, oidc); if (nieuw.length) { await saveFaq(m, it, nieuw); faqs.push({ slug, vragen: nieuw.map(f => f.q), uit: vragen.map(v => v.q) }); } else faqs.push({ slug, overgeslagen: vragen.map(v => v.q) }); }
        catch (e) { faqs.push({ slug, fout: String(e.message).slice(0, 100) }); continue; }
        vragen.forEach(v => done.add(v.slug + '|' + v.q.toLowerCase()));
      }
      try { await kv.set(doneKey, [...done].slice(-2000)); } catch (e) {}
      const gewijzigd = new Set([...fixes.filter(f => f.nieuw), ...faqs.filter(f => f.vragen)].map(f => f.slug));
      const active = [...protectedUrls];
      const controlsFor = slug => { const it = bySlug[slug]; const scores = {};
        rs.forEach(r => { const s = new URL(r.page).pathname.replace(/^\/(keuzehulp\/)?/, '').replace(/\/$/, ''); scores[s] = (scores[s] || 0) + r.imp; });
        const n = scores[slug] || 0;
        return its.filter(x => x.slug !== slug && x.cat === it?.cat && !gewijzigd.has(x.slug) && !active.includes('https://' + host + '/' + x.slug) && (scores[x.slug] || 0) >= Math.max(2, n / 2) && scores[x.slug] <= n * 2).sort((a, b) => Math.abs(scores[a.slug] - n) - Math.abs(scores[b.slug] - n)).slice(0, 3).map(x => 'https://' + host + '/' + x.slug); };
      // ZICHT: elke wijziging wordt een proef die de lus over 21 dagen zelf beoordeelt (vertoningen tegen de hele site)
      for (const f of fixes.filter(f => f.nieuw)) { try { await nieuweProef({ site: id, les: 'titel-zoekterm-voorop', urls: ['https://' + host + '/' + f.slug], controle: controlsFor(f.slug), metric: 'gsc', wat: 'titel: ' + f.nieuw, van: 'gsc-ronde' }); } catch (e) {} }
      for (const f of faqs.filter(f => f.vragen)) { try { await nieuweProef({ site: id, les: 'faq-uit-zoekvragen', urls: ['https://' + host + '/' + f.slug], controle: controlsFor(f.slug), metric: 'gsc', wat: 'faq: ' + f.vragen.join(' | ').slice(0, 200), van: 'gsc-ronde' }); } catch (e) {} }
      const urls = [...new Set([...fixes.filter(f => f.nieuw), ...faqs.filter(f => f.vragen)].map(f => 'https://' + host + '/' + f.slug))];
      if (urls.length) { if (m) await wtbIndexnow(m, urls); else await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key: KZ_INDEXNOW, keyLocation: 'https://' + host + '/' + KZ_INDEXNOW + '.txt', urlList: urls }) }).catch(() => {}); }
      const res = { host, prop, dag: DAY(), periode: google && google.periode, totaalBasis: google ? 'Google-site-totaal zonder zoekvraagfilter (inclusief anonieme zoekvragen)' : 'Google-totaal niet beschikbaar; zoekvraagregels apart, niet als volledig totaal gebruiken', totaal: google ? { imp: google.imp, clicks: google.clicks, ctr: google.ctr, pos: google.pos } : null, zoekvraagTotaal: a.totaal, open: a.open, laagCtr: a.laagCtr.map(p => ({ slug: p.slug, imp: p.imp, clicks: p.clicks, pos: p.pos, topQ: p.topQ })), titelsVernieuwd: fixes, faqErbij: faqs, subvragen: a.subvragen.slice(0, 30), kansen: a.kansen.slice(0, 20) };
      // 13 nov 2026 (ZICHT-dagcontrole): de dagronde zet zelf ook het eigen deel (zonder verhuisde Curaçao-pagina's), anders bleef eigenImp in de stand leeg zolang niemand op=totalen opvroeg
      try { const pg = await pageRows(prop, 28, oidc); const e = { imp: 0, clicks: 0 }, v = { imp: 0, clicks: 0 }; pg.forEach(r => { const x = verhuisdPad(r.page) ? v : e; x.imp += r.imp; x.clicks += r.clicks; }); res.paginaImp = Object.fromEntries(pg.filter(r => r.imp > 0 && !verhuisdPad(r.page)).map(r => { let p = r.page; try { p = new URL(r.page).pathname; } catch (x) {} return [p, [r.imp, r.clicks]]; })); /* per pagina, voor de kern (fn/kz.js kernBereken) */ res.eigen ={ ...e, basis: 'paginatotalen zonder de naar curacao.day verhuisde Curaçao-pagina\'s' }; res.verhuisd = v; } catch (e) {}
      try { res.kwaliteit = await kwaliteitRonde(id, host, its, await pageRows(prop, 90, oidc), protectedUrls, { qrows: rs }); } catch (e) { res.kwaliteit = { fout: String(e.message).slice(0, 120) }; }
      await kv.set('hjdk:gsc:' + id, res); out.sites[id] = { host, totaal: res.totaal, open: a.open.length, laagCtr: a.laagCtr.length, titelsVernieuwd: fixes.length, kwaliteit: res.kwaliteit, faqErbij: faqs.reduce((t, f) => t + ((f.vragen || []).length), 0) };
    } catch (e) { out.sites[id] = { host, fout: String(e.message).slice(0, 200) }; }
  }
  try { out.gap = await gapRonde(oidc, false); } catch (e) { out.gap = { fout: String(e.message || e).slice(0, 120) }; }
  await log({ wat: 'ronde', sites: out.sites, sitemaps: out.sitemaps, speerpunt: out.speerpunt, gap: out.gap }); return out;
}

// Gap-pagina's (lib/gappagina.js, taak t6ekbc 2 dec 2026): elke week bij deze dagronde een nieuwe AI-meting uit Demand Radar (kv kz:gap:meting)
// en de opschoonlijst opnieuw (kv kz:gap:opschoon). forceer = nu, ook binnen de week. Voert geen 301 of 410 uit.
async function gapRonde(oidc, forceer) {
  if (!forceer && await kv.get('kz:gap:week').catch(() => null)) return { overgeslagen: 'deze week al ververst' };
  const G = await import('../lib/gappagina.js'); let m = null, metingFout = null;
  try { m = await G.haalMeting(); await kv.set('kz:gap:meting', m); } catch (e) { metingFout = String(e.message || e).slice(0, 120); m = await G.meting(); }
  const gaten = G.gatenLijst(m); const l = await sites(oidc); const uit = { at: new Date().toISOString(), metingDag: m.dag, metingFout, gaten, sites: [] };
  for (const [id, host] of Object.entries(SITES)) { const prop = propFor(l, host);
    try { const mk = id === 'kz' ? null : MARKETS[id]; const its = mk ? await wtbItems(mk) : await kzItems(); const kw = (await kv.get('hjdk:kw:' + id).catch(() => null)) || {};
      const rs = prop ? await pageRows(prop, 90, oidc).catch(() => null) : null; const s0 = G.opschoonSite(id, host, its, rs, gaten, { dun: kw.dun || {} });
      try { const eind = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10), begin = new Date(Date.now() - 92 * 864e5).toISOString().slice(0, 10); // dekking: op welke dagen gaf Search Console echt data
        const r = await fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(prop) + '/searchAnalytics/query', { method: 'POST', headers: { authorization: 'Bearer ' + await token(oidc), 'content-type': 'application/json' }, body: JSON.stringify({ startDate: begin, endDate: eind, dimensions: ['date'], rowLimit: 200 }) });
        const dg = ((await r.json().catch(() => ({}))).rows || []).filter(x => x.impressions > 0).map(x => x.keys[0]).sort(); s0.dekking = { periode: begin + ' t/m ' + eind, vanaf: dg[0] || null, dagenMetData: dg.length }; } catch (e) {}
      uit.sites.push(s0); }
    catch (e) { uit.sites.push({ site: id, host, fout: String(e.message || e).slice(0, 120), telling: {}, rijen: [] }); } }
  await kv.set('kz:gap:opschoon', uit); await kv.set('kz:gap:week', uit.at, { ex: 7 * 86400 });
  return { gaten: gaten.length, metingFout, telling: uit.sites.map(s => s.site + ' ' + JSON.stringify(s.telling)) };
}

export default async function handler(req, res) {
  const t0 = Date.now();
  const url = new URL(req.url, 'http://x'); const op = url.searchParams.get('op') || 'status'; res.setHeader('cache-control', 'no-store');
  const oidc = String(req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '');
  const isCron = /vercel-cron/i.test(String(req.headers['user-agent'] || '')); const isToken = !!process.env.HJDK_TOKEN && url.searchParams.get('token') === process.env.HJDK_TOKEN;
  try {
    if (op === 'merchantzet') { // schrijven in Merchant Center Yoors, alleen via de beschermde host: wat=autofeed_uit | autofeed_aan | levertijd (&vmin&vmax&omin&omax)
      if (!/vercel\.app$/.test(String(req.headers.host || ''))) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const M = await import('../lib/merchant.js'); const { token } = await import('../lib/gsc.js'); const tk = await token(oidc, 'https://www.googleapis.com/auth/content'); const acc = '5875752564'; const wat = url.searchParams.get('wat'); const n = (k, d) => Number(url.searchParams.get(k)) || d;
      const uit = wat === 'autofeed_uit' ? await M.autofeed(tk, acc, false) : wat === 'autofeed_aan' ? await M.autofeed(tk, acc, true) : wat === 'levertijd' ? await M.levertijd(tk, acc, { minVerwerking: n('vmin', 1), maxVerwerking: n('vmax', 2), minOnderweg: n('omin', 3), maxOnderweg: n('omax', 4) }) : { fout: 'wat=autofeed_uit|autofeed_aan|levertijd' };
      return res.status(200).json({ wat, uit });
    }
    if (op === 'mcdata') { // 4 dec 2026 (OnO jgfp7o, Kadoly gratis vermeldingen op orde): vorm=lijst (standaard: GTIN/identifier_exists per merk en alle id's bij meldingen), vorm=retour (beleid lezen), vorm=retourzet&json=<beleid> (droge run; &uitvoeren=1 schrijft, idempotent). Alleen beschermde host.
      if (!/vercel\.app$/.test(String(req.headers.host || ''))) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const M = await import('../lib/merchant.js'); const { token } = await import('../lib/gsc.js'); const tk = await token(oidc, 'https://www.googleapis.com/auth/content'); const acc = url.searchParams.get('account') || '5876502305'; const vorm = url.searchParams.get('vorm') || 'lijst';
      if (vorm === 'retour') return res.status(200).json(await M.retourLees(tk, acc));
      if (vorm === 'retourzet') { let g = null; try { g = JSON.parse(url.searchParams.get('json') || ''); } catch (e) {} return res.status(200).json(await M.retourZet(tk, acc, g, { uitvoeren: url.searchParams.get('uitvoeren') === '1' })); }
      return res.status(200).json(await M.productData(tk, acc));
    }
    if (op === 'mclabels') { // 22 nov 2026: labelbron in Merchant Center Kadoly maken, koppelen en ophalen (&proef=1 alleen kijken), of &id=<offerId> de labels van één product teruglezen
      if (!/vercel\.app$/.test(String(req.headers.host || ''))) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const M = await import('../lib/merchant.js'); const { token } = await import('../lib/gsc.js'); const tk = await token(oidc, 'https://www.googleapis.com/auth/content'); const acc = url.searchParams.get('account') || '5876502305';
      const id = url.searchParams.get('id'); if (id) return res.status(200).json(await M.productLabels(tk, acc, id));
      if (url.searchParams.get('bron') === 'identifiers') return res.status(200).json(await M.labelBron(tk, acc, { proef: url.searchParams.get('proef') === '1', naam: 'Kadoly identifiers', uri: 'https://keuzehulp.best/api/shop/gmcident.csv', voorop: false })); // 4 dec 2026 (OnO jgfp7o): identifier_exists=no voor eigen en merkloze producten zonder GTIN (fn/shop.js op=gmcident.csv), na de hoofdfeed: de hoofdfeed gaat voor
      if (url.searchParams.get('bron') === 'titels') return res.status(200).json(await M.labelBron(tk, acc, { proef: url.searchParams.get('proef') === '1', naam: 'Kadoly titels', uri: 'https://keuzehulp.best/api/shop/gmctitels.csv', voorop: true })); // 28 nov 2026: titelproef gratis vermeldingen (lib/gmctitel.js); vóór de hoofdfeed, want de hoofdfeed heeft al een titel
      return res.status(200).json(await M.labelBron(tk, acc, { proef: url.searchParams.get('proef') === '1' }));
    }
    if (op === 'yoorsinhoud') { // 8 nov 2026 (Henkjan: "kijk welke content bij Yoors organisch goed werkte"): beste pagina's en zoekvragen van yoo.rs uit Search Console, 16 maanden
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const l = await sites(oidc); const prop = propFor(l, 'yoo.rs'); if (!prop) return res.status(200).json({ ok: false, fout: 'geen toegang tot yoo.rs' });
      const dagen = Math.min(480, Number(url.searchParams.get('dagen')) || 480);
      const [pag, rij] = await Promise.all([pageRows(prop, dagen, oidc), rows(prop, dagen, oidc).catch(() => [])]);
      const top = pag.sort((a, b) => b.clicks - a.clicks).slice(0, 60).map(p => ({ ...p, ctr: Math.round(p.ctr * 1000) / 10, pos: Math.round(p.pos * 10) / 10, vragen: rij.filter(x => x.page === p.page).sort((a, b) => b.clicks - a.clicks).slice(0, 4).map(x => `${x.q} (${x.clicks})`) }));
      return res.status(200).json({ ok: true, eigendom: prop, dagen, paginas: pag.length, kliks: pag.reduce((a, x) => a + x.clicks, 0), top });
    }
    if (op === 'curgevonden') { // alleen het gevonden-deel van de dagronde, met de hand (beschermde host of token)
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken && !isCron) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const l = await sites(oidc); const prop = propFor(l, 'curacao.day'); if (!prop) return res.status(200).json({ ok: false, fout: 'geen toegang tot curacao.day' });
      const GV = await import('../lib/curgevonden.js'), C = await import('../lib/cur.js'); return res.status(200).json({ ok: true, ...(await GV.gscRonde(pageRows, prop, oidc, { GIDS_PAD: C.GIDS_PAD, ONDERWERPEN: C.ONDERWERPEN })) });
    }
    if (op === 'ytzoek') { // 14 nov 2026 (Henkjan: "dus van dingen die gebeuren op een dag meteen pics bij plaatsen" en "Loop met met door"): YouTube-video's van vandaag rond Curaçao voor 'In beeld' bij evenementen (todayin spel/leerlus/taak-beeld.md); zelfde serviceaccount, YouTube Data API v3 moet aan staan in project hjdk-seo. Beschermde host of token.
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken && !isCron) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      res.setHeader('cache-control', 'no-store'); const qq = String(url.searchParams.get('q') || '').slice(0, 120), na = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('na') || '') ? url.searchParams.get('na') : new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 10);
      try {
        const at = await token(oidc, 'https://www.googleapis.com/auth/youtube.readonly');
        const p = new URLSearchParams({ part: 'snippet', type: 'video', order: 'date', maxResults: '15', location: '12.17,-68.99', locationRadius: '45km', publishedAfter: na + 'T04:00:00Z', ...(qq ? { q: qq } : {}) });
        const r = await fetch('https://www.googleapis.com/youtube/v3/search?' + p, { headers: { authorization: 'Bearer ' + at } }); const j = await r.json().catch(() => ({}));
        if (!r.ok) return res.status(200).json({ ok: false, status: r.status, fout: (j.error && (j.error.message || j.error.status)) || 'fout', reden: j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason });
        return res.status(200).json({ ok: true, na, q: qq, videos: (j.items || []).map(x => ({ id: x.id && x.id.videoId, url: 'https://www.youtube.com/watch?v=' + (x.id && x.id.videoId), titel: x.snippet.title, kanaal: x.snippet.channelTitle, om: x.snippet.publishedAt, live: x.snippet.liveBroadcastContent })) });
      } catch (e) { return res.status(200).json({ ok: false, fout: String(e.message || e).slice(0, 200) }); }
    }
    if (op === 'ytvandaag') { // 14 nov 2026 (Henkjan: "Ik wil dat je plaats maakt voor die vids en paar keer per dag wisselt ."): openbaar voor het blok Vandaag op video op curacao.day (todayin bzz/lib/cwvideo.js). Vaste zoekvraag, alleen het huidige blok van 4 uur (s=<dag>-<0..5>), CDN-cache, zodat het quotum veilig is.
      const nuL = new Date(Date.now() - 4 * 36e5), dagL = nuL.toISOString().slice(0, 10), slot = dagL + '-' + Math.floor(nuL.getUTCHours() / 4);
      if (url.searchParams.get('s') !== slot) { res.setHeader('cache-control', 'no-store'); return res.status(400).json({ ok: false, fout: 'alleen het huidige blok', s: slot }); }
      res.setHeader('cache-control', 'public, s-maxage=14400, stale-while-revalidate=3600');
      globalThis.__ytv = globalThis.__ytv || {}; if (globalThis.__ytv[slot]) return res.status(200).json(globalThis.__ytv[slot]);
      // redactie: dit blok is beeld van de dag, geen nieuws; politiek, misdaad, ongelukken, volksliederen en games laten we weg
      const WEG = /warn|waarschuw|advert[eê]n|politi|minist|electi|verkiez|elecci|elei[cç]|crime|crimin|murder|moord|asesin|assassin|shoot|schiet|tiroteo|accident|ongeluk|acidente|death|dood|muert|morte|funeral|begrafenis|hino|himno|anthem|volkslied|gamer|gaming|minecraft|roblox|fortnite|gta\b|nsfw|sexy|bikini/i;
      try {
        const at = await token(oidc, 'https://www.googleapis.com/auth/youtube.readonly'), H = { authorization: 'Bearer ' + at };
        const zoek = async na => { const p = new URLSearchParams({ part: 'snippet', type: 'video', order: 'date', maxResults: '30', location: '12.17,-68.99', locationRadius: '45km', publishedAfter: na + 'T04:00:00Z', safeSearch: 'strict', videoEmbeddable: 'true', q: 'curacao|curaçao|willemstad|korsou|curazao' }); const r = await fetch('https://www.googleapis.com/youtube/v3/search?' + p, { headers: H }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status); return j.items || []; };
        let it = (await zoek(dagL)).filter(x => x.id && x.id.videoId && x.snippet && x.snippet.liveBroadcastContent !== 'upcoming');
        let van = dagL; if (it.length < 6) { van = new Date(Date.now() - 28 * 36e5).toISOString().slice(0, 10); it = (await zoek(van)).filter(x => x.id && x.id.videoId && x.snippet && x.snippet.liveBroadcastContent !== 'upcoming'); }
        const ids = [...new Set(it.map(x => x.id.videoId))].slice(0, 50), det = {};
        if (ids.length) { const r = await fetch('https://www.googleapis.com/youtube/v3/videos?' + new URLSearchParams({ part: 'contentDetails,statistics,status', id: ids.join(',') }), { headers: H }); const j = await r.json().catch(() => ({})); for (const v of j.items || []) det[v.id] = v; }
        const sec = d => { const m = String(d || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
        const ont = s => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        const videos = it.map(x => { const d = det[x.id.videoId] || {}, st = d.statistics || {}; return { id: x.id.videoId, titel: ont(x.snippet.title), kanaal: ont(x.snippet.channelTitle), kanaalId: x.snippet.channelId, om: x.snippet.publishedAt, duur: sec(d.contentDetails && d.contentDetails.duration), kijkers: +st.viewCount || 0, likes: +st.likeCount || 0, ok: !d.status || (d.status.embeddable !== false && d.status.privacyStatus === 'public') }; })
          .filter(v => v.ok && v.duur >= 8 && !WEG.test(v.titel + ' ' + v.kanaal))
          .map(v => ({ ...v, score: Math.round(100 * (Math.log10(1 + v.kijkers) + 2 * Math.log10(1 + v.likes) + (v.duur >= 30 ? .5 : 0))) / 100 }))
          .sort((a, b) => b.score - a.score);
        const uit = { ok: true, s: slot, van, n: videos.length, videos };
        globalThis.__ytv = { [slot]: uit }; return res.status(200).json(uit);
      } catch (e) { res.setHeader('cache-control', 'public, s-maxage=600'); return res.status(200).json({ ok: false, s: slot, fout: String(e.message || e).slice(0, 200), videos: [] }); }
    }
    if (op === 'curvind') { // 14 nov 2026 (Henkjan: "En zorg dat ze iedere dag beter gevonden worden met de nacht lus voor bedrijfs keuzehulpen ."): vindbaarheid van bedrijfspagina's en keuzehulpen, titelproef en kansen (lib/curvind.js); beschermde host of token
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken && !isCron) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const l = await sites(oidc); const prop = propFor(l, 'curacao.day'); if (!prop) return res.status(200).json({ ok: false, fout: 'geen toegang tot curacao.day' });
      const V = await import('../lib/curvind.js'), C = await import('../lib/cur.js'); res.setHeader('cache-control', 'no-store');
      return res.status(200).json({ ok: true, ...(await V.curVind({ pageRows, rows, prop, oidc, GIDS_PAD: C.GIDS_PAD, ONDERWERPEN: C.ONDERWERPEN })) });
    }
    if (op === 'curinhoud') { // 8 nov 2026 contentlus curacao.day (Henkjan: "maak een optimalisatie content lus voor de hele site dagelijks ... onderhoud van alle content . Wekelijks"): pagina's en zoekvragen uit Search Console, standaard 28 dagen; alleen via de beschermde host of token
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const l = await sites(oidc); const prop = propFor(l, 'curacao.day'); if (!prop) return res.status(200).json({ ok: false, fout: 'geen toegang tot curacao.day' });
      const dagen = Math.min(90, Number(url.searchParams.get('dagen')) || 28), r1 = x => Math.round(x * 1000) / 10, r2 = x => Math.round(x * 10) / 10;
      const [pag, rij] = await Promise.all([pageRows(prop, dagen, oidc).catch(() => []), rows(prop, dagen, oidc).catch(() => [])]);
      const paginas = pag.sort((a, b) => b.imp - a.imp).slice(0, 120).map(p => ({ page: p.page, clicks: p.clicks, imp: p.imp, ctr: r1(p.ctr), pos: r2(p.pos) }));
      const vragen = rij.sort((a, b) => b.imp - a.imp).slice(0, 300).map(x => ({ q: x.q, page: x.page, clicks: x.clicks, imp: x.imp, ctr: r1(x.ctr), pos: r2(x.pos) }));
      // kansen: veel vertoningen en weinig kliks (titel en description beter), of zoekvragen waar we op pagina 2+ staan (eigen antwoordpagina)
      const titel = paginas.filter(p => p.imp >= 30 && p.ctr < 2).slice(0, 20), dieper = vragen.filter(x => x.imp >= 5 && x.pos > 10).slice(0, 40);
      // per soort adres (15 nov 2026, snoeien van dunne paginasoorten): eerste deel na de taal, met de 5 talen van dezelfde soort samen
      const SOORTNAAM = { featured: 'uitgelicht', uitgelicht: 'uitgelicht', destacados: 'uitgelicht', destaques: 'uitgelicht', empfohlen: 'uitgelicht', businesses: 'bedrijven', bedrijven: 'bedrijven', empresas: 'bedrijven', firmen: 'bedrijven', neighborhoods: 'wijken', wijken: 'wijken', barrios: 'wijken', bairros: 'wijken', viertel: 'wijken' };
      const typen = {}; for (const p of pag) { let d; try { d = new URL(p.page).pathname.split('/').filter(Boolean); } catch (e) { continue; } let k = d.length < 2 ? '(voorpagina)' : /^\d{4}-\d\d-\d\d$/.test(d[1]) ? '(dagpagina)' : (SOORTNAAM[d[1]] || d[1]) + (d.length > 2 ? '/*' : ''); const o = typen[k] = typen[k] || { vertoningen: 0, kliks: 0, paginas: 0 }; o.vertoningen += p.imp; o.kliks += p.clicks; o.paginas++; }
      const per_type = Object.fromEntries(Object.entries(typen).sort((a, b) => b[1].vertoningen - a[1].vertoningen));
      return res.status(200).json({ ok: true, eigendom: prop, dagen, kliks: pag.reduce((a, x) => a + x.clicks, 0), vertoningen: pag.reduce((a, x) => a + x.imp, 0), per_type, paginas, vragen, kansen: { titel, dieper } });
    }
    if (op === 'yoors') { // Yoors Shop in Search Console (Henkjan 20 okt "Nu ook bing voor console"): eigendom zoeken en sitemaps indienen
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const l = await sites(oidc); const prop = propFor(l, 'yoo.rs');
      if (!prop) return res.status(200).json({ ok: false, fout: 'serviceaccount heeft geen toegang tot yoo.rs in Search Console', eigendommen: l, oplossing: 'Search Console > yoo.rs > Instellingen > Gebruikers en rechten > Gebruiker toevoegen: seo-leerlus@hjdk-seo.iam.gserviceaccount.com (Volledig)' });
      const maps = ['https://keuzehulp.best/api/shop/sitemap', 'https://yoo.rs/sitemap/xml/sitemap-image-index.xml']; const uit = {};
      for (const m of maps) uit[m] = await submitSitemap(prop, m, oidc);
      return res.status(200).json({ ok: true, eigendom: prop, sitemaps: uit });
    }
    if (op === 'todayingap') { // Todayin x Gevonden (taak usk58f, lib/todayin-gevonden.js): stand en links per editie lezen (vorm=tekst|json);
      // POST lezersvragen (geaggregeerd, alleen tekst en aantal) met de team-sleutel (x-hjdk-token of Bearer, zoals handoverzet); &temeten=1 geeft de volgende 2 om te meten;
      // uitslag van Demand Radar: &uitslag=<JSON {editie,q,level,zonderKeus,pick,pagina}> (beschermde host of token). Schrijven via beschermde host of sleutel.
      const TG = await import('../lib/todayin-gevonden.js');
      const bearer = String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''); const given = [req.headers['x-hjdk-token'], bearer].filter(Boolean);
      const sleutel = given.some(g => [process.env.ZICHT_TOKEN, process.env.GADS_TOKEN, process.env.HJDK_TOKEN].filter(Boolean).includes(g));
      const beschermd = /\.vercel\.app$/i.test(String(req.headers.host || '')) || isToken || sleutel;
      if (req.method === 'POST') { if (!sleutel && !isToken) return res.status(401).json({ ok: false, fout: 'sleutel' });
        let body = req.body; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
        return res.status(200).json(await TG.zetVragen(body)); }
      if (!beschermd) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde vercel.app-host' });
      if (url.searchParams.get('uitslag')) { let u = null; try { u = JSON.parse(url.searchParams.get('uitslag')); } catch (e) {} return res.status(u ? 200 : 400).json(u ? await TG.zetUitslag(u) : { ok: false, fout: 'uitslag is geen JSON' }); }
      if (url.searchParams.get('temeten') === '1') return res.status(200).json({ ok: true, teMeten: await TG.teMeten(2), regel: 'hooguit 2 keer /api/check per ronde, nooit in een lus' });
      const S = await TG.stand(); if (url.searchParams.get('vorm') === 'json') return res.status(200).json(Object.assign({ ok: true }, S));
      res.setHeader('content-type', 'text/plain; charset=utf-8'); return res.status(200).send(TG.standTekst(S));
    }
    if (op === 'gapopschoon') { // opschoonlijst keuzehulpen en AI-gaten (lib/gappagina.js, taak t6ekbc 2 dec 2026): lezen als pagina (vorm=html) of JSON; &nu=1 maakt hem opnieuw. Alleen via de beschermde host. Voert niets uit.
      if (!/\.vercel\.app$/i.test(String(req.headers.host || '')) && !isToken && !isCron) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde vercel.app-host' });
      res.setHeader('cache-control', 'no-store'); let ronde0 = null; if (url.searchParams.get('nu') === '1') ronde0 = await gapRonde(oidc, true);
      const L = await kv.get('kz:gap:opschoon').catch(() => null); const G = await import('../lib/gappagina.js');
      if (url.searchParams.get('vorm') === 'html') { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.status(200).send(L ? G.opschoonHtml(L, await G.uitvoering().catch(() => null)) : '<!doctype html><meta charset="utf-8"><p>Nog geen lijst. Maak hem met &amp;nu=1.</p>'); }
      return res.status(200).json({ ok: !!L, ronde: ronde0, lijst: L ? Object.assign({}, L, { sites: L.sites.map(s => Object.assign({}, s, url.searchParams.get('rijen') === '1' ? {} : { rijen: undefined })) }) : null });
    }
    if (op === 'gapuitvoer') { // opschoonlijst uitvoeren (Henkjan 2 dec 2026: "NU realiseren", taak piyogr): bevriest de huidige lijst als uitvoering in kv kz:gap:uitgevoerd
      // (gap-pagina's krijgen hun blokken, 301 naar de gap-pagina, de 410-kandidaten op noindex en uit de sitemap; niets weg). &terug=1 zet alles terug. Alleen via de beschermde host.
      if (!/\.vercel\.app$/i.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde vercel.app-host' });
      if (url.searchParams.get('terug') === '1') { const oud = await kv.get('kz:gap:uitgevoerd').catch(() => null); if (oud) await kv.set('kz:gap:uitgevoerd:terug', oud); await kv.del(['kz:gap:uitgevoerd']); return res.status(200).json({ ok: true, terug: true, was: oud && oud.telling }); }
      const L = await kv.get('kz:gap:opschoon').catch(() => null); if (!L) return res.status(200).json({ ok: false, fout: 'geen opschoonlijst; maak hem met op=gapopschoon&nu=1' });
      const G = await import('../lib/gappagina.js'); const U = G.maakUitvoering(L); if (url.searchParams.get('proef') !== '1') await kv.set('kz:gap:uitgevoerd', U);
      return res.status(200).json({ ok: true, proef: url.searchParams.get('proef') === '1', telling: U.telling, gaten: U.gaten.map(g => g.url), nieuw: U.nieuw, r301: U.r301 });
    }
    if (op === 'paginas') { // 27 nov 2026 (Henkjan: "kijk ook naar airfryer en batterijen en chirurgie want daar was verkeer"): vertoningen en kliks per pagina per week over hoogstens 180 dagen, gefilterd op een stukje van het adres; alleen lezen, alleen via de beschermde host
      if (!/\.vercel\.app$/i.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde vercel.app-host' });
      const host = String(url.searchParams.get('host') || 'keuzehulp.best').replace(/[^a-z0-9.-]/gi, ''); const q = String(url.searchParams.get('q') || '').slice(0, 60); const dagen = Math.min(180, Math.max(14, Number(url.searchParams.get('dagen')) || 120));
      const l = await sites(oidc); const prop = propFor(l, host); if (!prop) return res.status(200).json({ ok: false, fout: 'geen toegang tot ' + host });
      const eind = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10), begin = new Date(Date.now() - (dagen + 2) * 864e5).toISOString().slice(0, 10);
      const body = { startDate: begin, endDate: eind, dimensions: ['page', 'date'], rowLimit: 25000, ...(q ? { dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'contains', expression: q }] }] } : {}) };
      const r = await fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(prop) + '/searchAnalytics/query', { method: 'POST', headers: { authorization: 'Bearer ' + await token(oidc), 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({})); if (!r.ok) return res.status(200).json({ ok: false, fout: 'Search Console ' + r.status });
      const wk = d => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); };
      const per = {}; for (const x of (j.rows || [])) { const [pg, d] = x.keys; const p0 = per[pg] = per[pg] || { imp: 0, clicks: 0, weken: {} }; p0.imp += x.impressions; p0.clicks += x.clicks; const w = p0.weken[wk(d)] = p0.weken[wk(d)] || [0, 0]; w[0] += x.impressions; w[1] += x.clicks; }
      const paginas = Object.entries(per).map(([page, v]) => ({ page, imp: v.imp, clicks: v.clicks, weken: Object.fromEntries(Object.entries(v.weken).sort()) })).sort((a, b) => b.imp - a.imp).slice(0, 60);
      return res.status(200).json({ ok: true, host, prop, q, periode: { begin, eind }, uitleg: 'weken: maandag van de week -> [vertoningen, kliks]', paginas });
    }
    if (op === 'surgery') { // Surgery verhuisde 18 nov 2026: canonieke sitemap indienen bij sc-domain:keuzehulp.best en alleen /chirurgie rapporteren
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const l = await sites(oidc); const prop = propFor(l, 'keuzehulp.best'); if (!prop) return res.status(200).json({ ok: false, fout: 'geen toegang tot keuzehulp.best', eigendommen: l });
      const m = 'https://keuzehulp.best/chirurgie/sitemap.xml', ingediend = await submitSitemap(prop, m, oidc), info = await sitemapInfo(prop, oidc).catch(e => ({ fout: String(e.message || e) }));
      return res.status(200).json({ ok: true, eigendom: prop, scope: 'https://keuzehulp.best/chirurgie', sitemap: m, ingediend, info });
    }
    if (op === 'eigenaar') { // 27 nov 2026 (Henkjan: "Moet wel toegang hebben"): zijn eigen Google-account als eigenaar bij de domeinen die het serviceaccount verifieerde, zodat hij en Claude in zijn Chrome Search Console kunnen gebruiken (URL-inspectie, indexering aanvragen). Zonder &doe=1 alleen kijken.
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const { token } = await import('../lib/gsc.js'); const tv = await token(oidc, 'https://www.googleapis.com/auth/siteverification'); const SV = 'https://www.googleapis.com/siteVerification/v1/';
      const wie = String(url.searchParams.get('wie') || 'henkjandekrijger@gmail.com').toLowerCase(); if (!/^[a-z0-9._%+-]+@(gmail\.com|adsfair\.xyz|yoo\.rs)$/.test(wie)) return res.status(400).json({ ok: false, fout: 'alleen eigen adressen' });
      const doel = String(url.searchParams.get('sites') || 'keuzehulp.best,whichtobuy.best,kaufberater.best').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
      const l = await fetch(SV + 'webResource', { headers: { authorization: 'Bearer ' + tv } }); const lj = await l.json().catch(() => ({})); const items = lj.items || [];
      const uit = {}; for (const d of doel) { const it = items.find(i => i.site && (i.site.identifier === d || i.site.identifier === 'https://' + d + '/' || i.site.identifier === 'https://www.' + d + '/'));
        if (!it) { uit[d] = { gevonden: false }; continue; } const ow = Array.from(new Set([...(it.owners || []), wie]));
        if (url.searchParams.get('doe') !== '1') { uit[d] = { gevonden: true, id: it.site.identifier, eigenaren: (it.owners || []).length, alEigenaar: (it.owners || []).includes(wie) }; continue; }
        const u = await fetch(SV + 'webResource/' + encodeURIComponent(it.id), { method: 'PUT', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: it.site, owners: ow }) }); const uj = await u.json().catch(() => ({})); uit[d] = { status: u.status, alEigenaar: (uj.owners || []).includes(wie), fout: u.ok ? null : uj }; }
      return res.status(200).json({ ok: l.ok, wie, resultaat: uit, alle: items.map(i => i.site && i.site.identifier) }); }
    if (op === 'verifieer') { // 30 okt (Henkjan: "optimaliseer extreem voor SEO en LLM en Google shopping"): kadoly.com als domein in Search Console via een DNS-TXT, daarna Merchant Center-website claimen. Stap 1 zonder &doe=1: geeft de TXT-regel. Stap 2 met &doe=1: verifieert en voegt sc-domain toe.
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const site = String(url.searchParams.get('site') || '').toLowerCase(); if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(site)) return res.status(400).json({ ok: false, fout: 'site=domein' });
      const { token } = await import('../lib/gsc.js'); const tv = await token(oidc, 'https://www.googleapis.com/auth/siteverification');
      const SV = 'https://www.googleapis.com/siteVerification/v1/';
      if (url.searchParams.get('methode') === 'META' && (site === 'curacao.day' || site === 'kadoly.com' || site === 'wearemany.now' || (site === 'gids.kadoly.com' && url.searchParams.get('doe') === '1'))) { // 27 nov 2026 (Henkjan: Search Console zelf): wearemany.now via de meta-tag die lib/wam-dossier.js uit kv wmn:gscmeta op de voorkant zet, zonder DNS-wijziging // 13 nov: ook kadoly.com (meta-tag in de kop van de shop), voor Search Console en de Merchant Center-claim (gratis productvermeldingen) // 8 nov 2026 (Henkjan: "curacao.day toevoegen in Google Search Console ... en daar de sitemap indienen"): DNS-wijziging liep niet, dus eigendom via de meta-tag die bzz/api/cw.js in de kop zet; Henkjan wordt mede-eigenaar zodat hij het in zijn eigen Search Console ziet. 13 nov: ook gids.kadoly.com (meta-tag uit fn/gids.js), zodat indexering aangevraagd kan worden
        const HOME = 'https://' + site + '/', SITE = { type: 'SITE', identifier: HOME };
        if (url.searchParams.get('doe') !== '1') { const r = await fetch(SV + 'token', { method: 'POST', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: SITE, verificationMethod: 'META' }) }); const j = await r.json().catch(() => ({})); const m = String(j.token || '').match(/content="([^"]+)"/); if (r.ok && m && site === 'wearemany.now') { const { kv } = await import('../lib/db.js'); await kv.set('wmn:gscmeta', m[1]); } return res.status(r.ok ? 200 : 502).json({ ok: r.ok && !!m, meta: m ? m[1] : null, fout: r.ok ? null : j, volgende: site === 'wearemany.now' ? 'meta-tag staat binnen 2 minuten op de voorkant, daarna &doe=1' : 'zet de meta-tag op curacao.day, daarna &doe=1' }); }
        const r = await fetch(SV + 'webResource?verificationMethod=META', { method: 'POST', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: SITE }) }); const j = await r.json().catch(() => ({}));
        let eig = null, sc = null; if (r.ok) {
          try { const ow = Array.from(new Set([...(j.owners || []), 'henkjandekrijger@gmail.com'])); const u = await fetch(SV + 'webResource/' + encodeURIComponent(j.id), { method: 'PUT', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: SITE, owners: ow }) }); const uj = await u.json().catch(() => ({})); eig = { status: u.status, eigenaren: uj.owners || null }; } catch (e) { eig = { fout: String(e.message || e) }; }
          try { const tw = await token(oidc, 'https://www.googleapis.com/auth/webmasters'); const a = await fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(HOME), { method: 'PUT', headers: { authorization: 'Bearer ' + tw } }); sc = { status: a.status, sitemaps: {} };
            for (const f of (site === 'curacao.day' ? ['sitemap.xml', 'gids-en.xml', 'gids-nl.xml', 'gids-de.xml', 'gids-es.xml', 'gids-pt.xml'] : ['sitemap.xml'])) sc.sitemaps[f] = await submitSitemap(HOME, HOME + f, oidc); } catch (e) { sc = { fout: String(e.message || e) }; } }
        if (r.ok && site === 'kadoly.com') { try { const tc = await token(oidc, 'https://www.googleapis.com/auth/content'); const M = 'https://merchantapi.googleapis.com/accounts/v1/accounts/5875752564/homepage'; const cl = await fetch(M + ':claim', { method: 'POST', headers: { authorization: 'Bearer ' + tc, 'content-type': 'application/json' }, body: JSON.stringify({ overwrite: true }) }); sc = Object.assign(sc || {}, { merchantClaim: cl.status }); } catch (e) { sc = Object.assign(sc || {}, { merchantClaim: String(e.message || e) }); } }
        return res.status(r.ok ? 200 : 502).json({ ok: r.ok, geverifieerd: r.ok ? { id: j.id, site: j.site } : null, eigenaren: eig, searchConsole: sc, fout: r.ok ? null : j }); }
      if (url.searchParams.get('methode') === 'META' && site === 'gids.kadoly.com') { // eigen site op Vercel: verifieren met een meta-tag die fn/gids.js zelf plaatst (geen DNS nodig)
        const SITE = { type: 'SITE', identifier: 'https://gids.kadoly.com/' }; const { kv } = await import('../lib/db.js');
        if (url.searchParams.get('doe') !== '1') { const r = await fetch(SV + 'token', { method: 'POST', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: SITE, verificationMethod: 'META' }) }); const j = await r.json().catch(() => ({})); const m = String(j.token || '').match(/content="([^"]+)"/); if (r.ok && m) await kv.set('gk:gscmeta', m[1]); return res.status(r.ok ? 200 : 502).json({ ok: r.ok && !!m, meta: !!m, fout: r.ok ? null : j, volgende: 'na 5 minuten &doe=1' }); }
        const r = await fetch(SV + 'webResource?verificationMethod=META', { method: 'POST', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: SITE }) }); const j = await r.json().catch(() => ({}));
        let sc = null; if (r.ok) { try { const tw = await token(oidc, 'https://www.googleapis.com/auth/webmasters'); const a = await fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent('https://gids.kadoly.com/'), { method: 'PUT', headers: { authorization: 'Bearer ' + tw } }); sc = { status: a.status }; const sm = await fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent('https://gids.kadoly.com/') + '/sitemaps/' + encodeURIComponent('https://gids.kadoly.com/sitemap.xml'), { method: 'PUT', headers: { authorization: 'Bearer ' + tw } }); sc.sitemap = sm.status; } catch (e) { sc = { fout: String(e.message || e) }; } }
        return res.status(r.ok ? 200 : 502).json({ ok: r.ok, geverifieerd: r.ok ? j : null, searchConsole: sc, fout: r.ok ? null : j }); }
      if (url.searchParams.get('doe') !== '1') { const r = await fetch(SV + 'token', { method: 'POST', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: { type: 'INET_DOMAIN', identifier: site }, verificationMethod: 'DNS_TXT' }) }); const j = await r.json().catch(() => ({})); return res.status(r.ok ? 200 : 502).json({ ok: r.ok, dns: r.ok ? { naam: site, type: 'TXT', waarde: j.token } : null, fout: r.ok ? null : j }); }
      const r = await fetch(SV + 'webResource?verificationMethod=DNS_TXT', { method: 'POST', headers: { authorization: 'Bearer ' + tv, 'content-type': 'application/json' }, body: JSON.stringify({ site: { type: 'INET_DOMAIN', identifier: site } }) }); const j = await r.json().catch(() => ({}));
      let sc = null; if (r.ok) { try { const tw = await token(oidc, 'https://www.googleapis.com/auth/webmasters'); const a = await fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent('sc-domain:' + site), { method: 'PUT', headers: { authorization: 'Bearer ' + tw } }); sc = { status: a.status }; if (url.searchParams.get('sitemap') === '1') sc.sitemap = await submitSitemap('sc-domain:' + site, 'https://' + site + '/sitemap.xml', oidc).catch(e => String(e.message || e).slice(0, 120)); } catch (e) { sc = { fout: String(e.message || e) }; } }
      return res.status(r.ok ? 200 : 502).json({ ok: r.ok, geverifieerd: r.ok ? j : null, searchConsole: sc, fout: r.ok ? null : j }); }
    if (op === 'merchantnieuw') { // 30 okt (Henkjan: "Nee is nieuwe GMC id maak" en "Kun je op deze manier ook niet GMC ... via dev console?"): nieuw Merchant Center-account voor Kadoly via de Merchant API.
      // Zonder &doe=1 alleen lezen: het aanvraagschema uit de discovery, het oude account 5875752564 en zijn gebruikers. Met &doe=1&email=<admin>: accounts:createAndConfigure, beheerd door 5875752564 (accountManagement).
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const { token } = await import('../lib/gsc.js'); const tc = await token(oidc, 'https://www.googleapis.com/auth/content'); const H = { authorization: 'Bearer ' + tc, 'content-type': 'application/json' }; const B = 'https://merchantapi.googleapis.com/accounts/v1/';
      const haalJ = async (u, o) => { const r = await fetch(u, Object.assign({ headers: H }, o || {})); return { status: r.status, j: await r.json().catch(() => ({})) }; };
      if (url.searchParams.get('doe') !== '1') {
        const d = await fetch('https://merchantapi.googleapis.com/$discovery/rest?version=accounts_v1').then(r => r.json()).catch(() => ({})); const sc = (d && d.schemas) || {};
        const toon = n => sc[n] ? { beschrijving: sc[n].description, velden: Object.fromEntries(Object.entries(sc[n].properties || {}).map(([k, v]) => [k, String(v.description || '').slice(0, 600)])) } : null;
        const [acc, users, rel, svc] = await Promise.all([haalJ(B + 'accounts/5875752564'), haalJ(B + 'accounts/5875752564/users'), haalJ(B + 'accounts/5875752564/relationships'), haalJ(B + 'accounts/5875752564/services')]);
        return res.status(200).json({ ok: true, schema: { CreateAndConfigureAccountRequest: toon('CreateAndConfigureAccountRequest'), AddUser: toon('AddUser'), AddAccountService: toon('AddAccountService'), Account: toon('Account') }, oudAccount: acc, gebruikers: users.status === 200 ? (users.j.users || []).map(u => ({ email: (u.name || '').split('/').pop(), rechten: u.accessRights, staat: u.state })) : users, relaties: rel, diensten: svc });
      }
      const email = String(url.searchParams.get('email') || '').trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) return res.status(400).json({ ok: false, fout: 'email=<admin>' });
      const body = { account: { accountName: 'Kadoly', adultContent: false, languageCode: 'nl', timeZone: { id: 'Europe/Amsterdam' } }, user: [{ userId: email, user: { accessRights: ['ADMIN'] } }], service: [{ accountManagement: {}, provider: 'providers/5875752564' }] };
      const r = await haalJ(B + 'accounts:createAndConfigure', { method: 'POST', body: JSON.stringify(body) });
      if (r.status === 200 && r.j && r.j.name) { try { const { kv } = await import('../lib/db.js'); await kv.set('hjdk:gmc:kadoly', { naam: r.j.name, at: Date.now(), admin: email }); } catch (e) {} }
      return res.status(200).json({ ok: r.status === 200, verzonden: body, antwoord: r });
    }
    if (op === 'merchanthome') { // Merchant Center-website van yoo.rs naar kadoly.com zetten en claimen (30 okt; Henkjan: "Google shopping inderdaad")
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const { token } = await import('../lib/gsc.js'); const tc = await token(oidc, 'https://www.googleapis.com/auth/content'); const acc = url.searchParams.get('account') || '5875752564'; const uri = url.searchParams.get('uri') || 'https://kadoly.com';
      const M = 'https://merchantapi.googleapis.com/accounts/v1/accounts/' + acc + '/homepage';
      const zet = await fetch(M + '?updateMask=uri', { method: 'PATCH', headers: { authorization: 'Bearer ' + tc, 'content-type': 'application/json' }, body: JSON.stringify({ uri }) }); const zj = await zet.json().catch(() => ({}));
      const claim = await fetch(M + ':claim', { method: 'POST', headers: { authorization: 'Bearer ' + tc, 'content-type': 'application/json' }, body: JSON.stringify({ overwrite: true }) }); const cj = await claim.json().catch(() => ({}));
      return res.status(200).json({ ok: zet.ok && claim.ok, zet: { status: zet.status, j: zj }, claim: { status: claim.status, j: cj } }); }
    if (op === 'mcdiag') { // 23 nov 2026 (Henkjan: "Ja onderzoek en optimaliseer totaal ."): waarom Kadoly bijna niet in de gratis vermeldingen staat. Status per kanaal, prijs tegen Google-benchmark, prijsadvies, feedvelden.
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const M = await import('../lib/merchant.js'); const { token } = await import('../lib/gsc.js'); const { kv } = await import('../lib/db.js'); const tk = await token(oidc, 'https://www.googleapis.com/auth/content'); const acc = url.searchParams.get('account') || '5876502305';
      const [kanaal, prijs, prest, feed] = await Promise.all([M.kanaalStatus(tk, acc).catch(e => ({ fout: e.message })), M.prijsAdvies(tk, acc).catch(e => ({ fout: e.message, producten: {} })), M.prestaties(tk, acc, 28).catch(e => ({ fout: e.message, producten: {} })),
        (async () => { try { const r = await fetch('https://cdn.kadoly.com/uploads/feeds/google-shopping-nl.xml', { signal: AbortSignal.timeout(25000) }); const x = await r.text(); const items = x.split('<item>').slice(1); const tags = {}; const waarden = { identifier_exists: {}, condition: {}, excluded_destination: {}, availability: {} };
          for (const it of items) { for (const t of new Set((it.match(/<g:([a-z_0-9]+)/g) || []).map(s => s.slice(3)))) tags[t] = (tags[t] || 0) + 1; for (const w of Object.keys(waarden)) for (const m of it.matchAll(new RegExp('<g:' + w + '>(?:<!\\[CDATA\\[)?([^<\\]]*)', 'g'))) waarden[w][m[1]] = (waarden[w][m[1]] || 0) + 1; }
          const lengte = items.map(it => ((it.match(/<g:title>(?:<!\[CDATA\[)?([^<\]]*)/) || [])[1] || '').length); return { items: items.length, tags, waarden, titelGem: Math.round(lengte.reduce((a, b) => a + b, 0) / (lengte.length || 1)), voorbeeld: (items[0] || '').replace(/\s+/g, ' ').slice(0, 1500) }; } catch (e) { return { fout: e.message }; } })()]);
      const pp = Object.entries(prijs.producten || {}); if (pp.length) await kv.set('hjdk:shop:mcprijs', { at: Date.now(), p: prijs.producten }, { ex: 3 * 86400 }).catch(() => {});
      const metB = pp.filter(([, o]) => o.benchmark && o.prijs); const duur = metB.filter(([, o]) => o.prijs > o.benchmark * 1.02), goedk = metB.filter(([, o]) => o.prijs <= o.benchmark);
      const som = Object.values(prest.producten || {}).reduce((a, o) => (a.gk += o.gk, a.gv += o.gv, a.bk += o.bk, a.bv += o.bv, a), { gk: 0, gv: 0, bk: 0, bv: 0 });
      return res.status(200).json({ ok: true, kanaal, prestaties28: { fout: prest.fout || null, ...som }, prijs: { fout: [prijs.foutBenchmark, prijs.foutAdvies].filter(Boolean), metBenchmark: metB.length, duurderDanMarkt: duur.length, goedkoperOfGelijk: goedk.length,
        gemiddeldBovenMarktPct: duur.length ? Math.round(duur.reduce((a, [, o]) => a + (o.prijs / o.benchmark - 1), 0) / duur.length * 100) : null, voorbeeldenDuur: duur.sort((a, b) => (b[1].prijs / b[1].benchmark) - (a[1].prijs / a[1].benchmark)).slice(0, 12).map(([id, o]) => ({ id, titel: String(o.titel || '').slice(0, 50), prijs: o.prijs, markt: o.benchmark })),
        advies: pp.filter(([, o]) => o.advies).sort((a, b) => (b[1].meerConv || 0) - (a[1].meerConv || 0)).slice(0, 15).map(([id, o]) => ({ id, titel: String(o.titel || '').slice(0, 50), prijs: o.prijs, advies: o.advies, meerKliks: o.meerKliks, meerConv: o.meerConv, effect: o.effect })), metAdvies: pp.filter(([, o]) => o.advies).length }, feed });
    }
    if (op === 'merchant') { // Merchant Center Yoors (Henkjan 20 okt: "Check merchant center of ik die kan verbeteren"): account- en productmeldingen via de Merchant API, zelfde serviceaccount als Search Console
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const { merchantStand } = await import('../lib/merchant.js'); const { token } = await import('../lib/gsc.js'); return res.status(200).json(await merchantStand(await token(oidc, 'https://www.googleapis.com/auth/content'), url.searchParams.get('account') || '5876502305', { dev: url.searchParams.get('dev') || '' }));
    }
    if (op === 'radar') { // 14 nov 2026 (Henkjan: "voer door"): Demand Radar leest de zoekvragen van alle eigen sites als gratis Google-bron.
      // Alleen voor het Vercel-project demand_radar (ondertekend OIDC-token, geen gedeeld geheim). 2 × 14 dagen per land, 12 uur bewaard.
      const { verifyVercelOidc } = await import('../lib/oidcverify.js'), { queryCountryRows } = await import('../lib/gsc.js');
      try { await verifyVercelOidc(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''), { owner: 'henq', projects: ['demand_radar'] }); }
      catch (e) { return res.status(401).json({ ok: false, fout: 'alleen voor demand_radar (' + String(e.message).slice(0, 60) + ')' }); }
      const ck = 'hjdk:gsc:radar', c0 = await kv.get(ck).catch(() => null);
      if (c0 && c0.t > Date.now() - 12 * 3600e3 && !url.searchParams.get('vers')) return res.status(200).json(c0);
      const list = await sites(oidc), out = { ok: true, t: Date.now(), sites: [] };
      for (const prop of list.slice(0, 25)) {
        try {
          const [nu, voor] = await Promise.all([queryCountryRows(prop, 3, 16, oidc), queryCountryRows(prop, 17, 30, oidc)]);
          const prev = new Map(voor.map(r => [r[0] + '|' + r[1], r[2]]));
          const rows = nu.map(r => [r[0], r[1], r[2], prev.get(r[0] + '|' + r[1]) || 0, r[3], r[4]]).filter(r => r[2] >= 5 || r[3] >= 5).sort((a, b) => b[2] - a[2]).slice(0, 500);
          out.sites.push({ prop, rows });
        } catch (e) { out.sites.push({ prop, fout: String(e.message).slice(0, 120) }); }
      }
      await kv.set(ck, out, { ex: 86400 }).catch(() => {});
      return res.status(200).json(out);
    }
    if (op === 'whoami') { const c = claims(oidc); let google = null; try { const l = await sites(oidc); google = { ok: true, eigendommen: l.length, sites: Object.fromEntries(Object.entries(SITES).map(([k, h]) => [h, !!propFor(l, h)])) }; } catch (e) { google = { ok: false, fout: String(e.message).slice(0, 200) }; } return res.status(200).json({ ok: !!c, iss: c && c.iss, aud: c && c.aud, sub: c && c.sub, google }); }
    if (op === 'kwaliteit') { // kwaliteitsronde los draaien (gratis: Search Console-paginatotalen + bewaarde indexstatus), alleen via de beschermde host of token; lezen: op=kwaliteit&lees=1
      if (url.searchParams.get('lees') === '1') { const v = await kv.mget('hjdk:kw:kz', 'hjdk:kw:us', 'hjdk:kw:de'); return res.status(200).json({ ok: true, kz: v[0], us: v[1], de: v[2] }); }
      if (!/vercel\.app$/.test(String(req.headers.host || '')) && !isToken && !isCron) return res.status(403).json({ ok: false, fout: 'alleen via de beschermde host' });
      const l = await sites(oidc); const out = {};
      for (const [id, host] of Object.entries(SITES)) { const prop = propFor(l, host); if (!prop) { out[id] = { fout: 'geen toegang' }; continue; }
        try { const m = id === 'kz' ? null : MARKETS[id]; const its = m ? await wtbItems(m) : await kzItems(); const running = ((await kv.get('zicht:exp:' + id).catch(() => null)) || []).filter(p => p.status === 'loopt'); const prot = new Set(running.flatMap(p => [...(p.urls || []), ...(p.controle || [])]));
          out[id] = await kwaliteitRonde(id, host, its, await pageRows(prop, 90, oidc), prot, { qrows: await rows(prop, 28, oidc).catch(() => []), proef: url.searchParams.get('proef') === '1', kijk: url.searchParams.get('kijk') || '' }); } catch (e) { out[id] = { fout: String(e.message).slice(0, 160) }; } }
      return res.status(200).json({ ok: true, sites: out }); }
    if (op === 'totalen') {
      const lijst = await sites(oidc); const out = {};
      const syncTotal = async (id, total) => { const key = 'hjdk:gsc:' + id; const current = await kv.get(key).catch(() => null); if (current && (!current.periode || current.periode.endDate <= total.periode.endDate)) await kv.set(key, { ...current, zoekvraagTotaal: current.zoekvraagTotaal || (!current.periode ? current.totaal : null), periode: total.periode, totaal: { imp: total.imp, clicks: total.clicks, ctr: total.ctr, pos: total.pos }, totaalBasis: 'Google-site-totaal zonder zoekvraagfilter (inclusief anonieme zoekvragen)', totaalGecontroleerdOp: total.at, eigen: total.eigen || current.eigen || null, verhuisd: total.verhuisd || current.verhuisd || null }); };
      for (const [id, host] of Object.entries(SITES)) { const key = 'hjdk:gsc:totalen:' + id; const cache = await kv.get(key).catch(() => null);
        if (cache && cache.eigen && Date.now() - cache.at < 6 * 3600e3) { await syncTotal(id, cache); out[id] = cache; continue; }
        const prop = propFor(lijst, host); if (!prop) { out[id] = { fout: 'geen toegang' }; continue; }
        try { const total = { at: Date.now(), dag: DAY(), host, ...await totals(prop, 28, oidc) };
          // 12 nov 2026 (ZICHT-dagcontrole): de Curaçao-pagina's zijn naar curacao.day verhuisd (308), maar tellen nog mee in het Google-totaal van deze domeinen; apart houden zodat de lus op de eigen keuzehulp-pagina's oordeelt
          try { const pg = await pageRows(prop, 28, oidc); const e = { imp: 0, clicks: 0 }, v = { imp: 0, clicks: 0 }; pg.forEach(r => { const x = verhuisdPad(r.page) ? v : e; x.imp += r.imp; x.clicks += r.clicks; }); total.eigen = { ...e, basis: 'paginatotalen zonder de naar curacao.day verhuisde Curaçao-pagina\'s' }; total.verhuisd = v; } catch (e) {}
          await kv.set(key, total); await syncTotal(id, total); out[id] = total; } catch (e) { out[id] = { fout: String(e.message).slice(0, 160) }; }
      }
      return res.status(200).json({ ok: true, sites: out, basis: 'Google Search Console site-totaal zonder zoekvraagfilter; definitieve gegevens, laatste twee dagen ontbreken.' });
    }
    if (op === 'status') { const v = await kv.mget('hjdk:gsc:kz', 'hjdk:gsc:us', 'hjdk:gsc:de', 'hjdk:gsc:log', 'hjdk:kz:speerpunt'); return res.status(200).json({ ok: true, speerpunt: v[4], keuzehulp: v[0], whichtobuy: v[1], kaufberater: v[2], log: (v[3] || []).slice(0, 20) }); }
    if (op === 'sitemaps') { // openbaar: indienen (hooguit eens per dag per site) + wat Google ervan heeft gelezen
      const l = await sites(oidc); const out = {}; for (const [id, host] of Object.entries(SITES)) { const prop = propFor(l, host); if (!prop) { out[host] = { fout: 'geen toegang' }; continue; } out[host] = { indienen: await smap(id, prop, oidc), google: await sitemapInfo(prop, oidc).catch(e => String(e.message).slice(0, 120)) }; }
      return res.status(200).json({ ok: true, sitemaps: out }); }
    if (op === 'index') { // openbaar: welke pagina's uit de sitemap staan echt in Google; elke ronde de langst niet gecontroleerde eerst, resultaten per URL bewaard
      // 17 okt 2026: ook voor alle andere ZICHT-projecten (lib/zicht.js PROJECT_SITES); site=volgende = de site met Search Console-toegang die het langst niet is bekeken
      let id = url.searchParams.get('site'); let ZS = {}; if (!SITES[id]) { try { ZS = await (await import('../lib/zicht.js')).sites(); } catch (e) {} }
      if (id === 'volgende') { const l0 = await sites(oidc); const kand = Object.values(ZS).filter(x => !SITES[x.id] && propFor(l0, x.host));
        if (!kand.length) return res.status(200).json({ ok: true, niets: 'geen ander project met Search Console-toegang (serviceaccount seo-leerlus@hjdk-seo.iam.gserviceaccount.com toevoegen)' });
        const at = await Promise.all(kand.map(x => kv.get('hjdk:gsc:index:' + x.id).then(v => (v && v.at) || 0).catch(() => 0))); id = kand[at.indexOf(Math.min(...at))].id; }
      if (!SITES[id] && !ZS[id]) id = 'kz'; const host = SITES[id] || ZS[id].host; const ck = 'hjdk:gsc:index:' + id; const mk = ck + ':map';
      const c0 = await kv.get(ck).catch(() => null); if (c0 && c0.inSitemap > 0 && Date.now() - c0.at < 6 * 3600e3 && !isToken && !isCron) return res.status(200).json(Object.assign({ ok: true, uitCache: true }, c0, { alles: undefined }));
      const l = await sites(oidc); const prop = propFor(l, host); if (!prop) return res.status(200).json({ ok: false, fout: 'geen toegang tot ' + host });
      const project={...(ZS[id]||{}),host,sitemap:SITEMAPS[id]||ZS[id]?.sitemap};
      let urls; if(project.sitemap){try{urls=(await sitemapTargets(project)).urls;}catch(e){return res.status(200).json({ok:false,site:id,measurement:'unavailable',fout:String(e.message||e).slice(0,180),previous_preserved:true,previous:c0?{dag:c0.dag,inSitemap:c0.inSitemap,bekeken:c0.bekeken,geindexeerd:c0.geindexeerd}:null});}}
      else { const tech = await kv.get('zicht:tech:' + id).catch(() => null); urls = (tech && tech.sitemapVoorbeeld) || [];
        if (!urls.length) { const xml = await (await fetch('https://' + host + '/sitemap.xml')).text().catch(() => ''); urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim()).filter(u => !/\.xml($|\?)/.test(u)); } }
      // pagina's van lopende ZICHT-proeven (getest en controle) altijd meenemen en eerst bekijken, zodat de proef te beoordelen is
      // 14 nov 2026: bij de eigen sites (kz/us/de) alleen proefpagina's die nog in de sitemap staan. Naar curacao.day verhuisde adressen
      // (308) bleven via oude proeven meegeteld als 'onbekend bij Google' en blies inSitemap op (keuzehulp.best 521 i.p.v. de echte sitemap).
      urls=urls.filter(u=>inSiteScope(u,project));if(!urls.length)return res.status(200).json({ok:false,site:id,measurement:'unavailable',fout:'no project URLs resolved',previous_preserved:true});
      const inMap = project.sitemap && urls.length ? new Set(urls) : null; const nSitemap = urls.length;
      const proefUrls = ((await kv.get('zicht:exp:' + id).catch(() => null)) || []).filter(p => p.status === 'loopt' && p.metric === 'index').flatMap(p => [...(p.urls || []), ...(p.controle || [])]).filter(u => /^https?:\/\//.test(u) && (!inMap || inMap.has(u))).slice(0, 300);
      urls = [...new Set([...proefUrls, ...urls])]; const isProef = new Set(proefUrls);
      const map = (await kv.get(mk).catch(() => null)) || {}; const dag = new Date().toISOString().slice(0, 10);
      // volgorde: nooit bekeken, dan geïndexeerd maar 7+ dagen niet nagekeken, dan niet geïndexeerd en langst geleden, dan geïndexeerd en langst geleden
      // 19 nov 2026 (dagcontrole): geïndexeerde pagina's kwamen achteraan en werden bij 514 URL's en de tijdsgrens wekenlang niet nagekeken;
      // 'in Google' bleef 117 terwijl Google ze al uit de index had gehaald (sitemap naar 161: in één ronde alles bekeken, 14 in plaats van 109).
      const oud7 = d => !d || (Date.parse(dag) - Date.parse(d)) >= 7 * 864e5;
      const todo = urls.slice().sort((x, y) => { const a = map[x], b = map[y]; const ka = !a ? 0 : a.v === 'PASS' ? (oud7(a.d) ? 1 : 3) : 2, kb = !b ? 0 : b.v === 'PASS' ? (oud7(b.d) ? 1 : 3) : 2; const pa = isProef.has(x) && (!a || a.d !== dag) ? 0 : 1, pb = isProef.has(y) && (!b || b.d !== dag) ? 0 : 1; return pa - pb || ka - kb || String((a || {}).d || '').localeCompare(String((b || {}).d || '')); });
      const priority=new Set(url.searchParams.getAll('url').filter(u=>urls.includes(u)));todo.sort((a,b)=>Number(priority.has(b))-Number(priority.has(a)));const max=Math.max(1,Math.min(todo.length,Number(url.searchParams.get('n'))||todo.length));const selected=todo.slice(0,max);
      let n = 0; for (let i = 0; i < selected.length; i += 8) { const part = await Promise.all(selected.slice(i, i + 8).map(u => inspect(prop, u, oidc))); part.forEach(x => { if (!x.fout) { const vr = map[x.url]; const uit = vr && vr.v === 'PASS' && x.verdict !== 'PASS' ? dag : (x.verdict !== 'PASS' && vr && vr.uit) || null; map[x.url] = { uit, v: x.verdict, s: x.staat, c: x.gecrawld, d: dag, canoniek: x.canoniek, opgegevenCanoniek: x.opgegevenCanoniek, robots: x.robots, indexToegestaan: x.indexToegestaan, opgehaald: x.opgehaald }; n++; } }); if (Date.now() - t0 > 200e3) break; }
      Object.keys(map).forEach(u => { if (!urls.includes(u)) delete map[u]; }); await kv.set(mk, map).catch(() => {});
      const alles = urls.filter(u => map[u]).map(u => ({ url: u, verdict: map[u].v, staat: map[u].s, gecrawld: map[u].c, dag: map[u].d, canoniek: map[u].canoniek, opgegevenCanoniek: map[u].opgegevenCanoniek, robots: map[u].robots, indexToegestaan: map[u].indexToegestaan, opgehaald: map[u].opgehaald }));
      const per = {}; alles.forEach(x => { const k = x.staat || x.verdict || 'onbekend'; per[k] = (per[k] || 0) + 1; });
      const res0 = { at: Date.now(), dag, site: host, inSitemap: inMap ? nSitemap : urls.length, bekeken: alles.length, vandaagBekeken: n, geindexeerd: alles.filter(x => x.verdict === 'PASS').length, perStaat: per, ouderDan7Dagen: alles.filter(x => oud7(x.dag)).length, uitGoogleGevallen: urls.filter(u => map[u] && map[u].uit).map(u => ({ url: u, sinds: map[u].uit })).slice(0, 100), nietGeindexeerd: alles.filter(x => x.verdict !== 'PASS').slice(0, 150).map(x => ({ url: x.url, staat: x.staat, gecrawld: x.gecrawld, canoniek: x.canoniek, robots: x.robots, indexToegestaan: x.indexToegestaan, opgehaald: x.opgehaald })), alles };
      await kv.set(ck, res0).catch(() => {}); const hist = (await kv.get(ck + ':hist').catch(() => null)) || []; const h1 = { dag, inSitemap: res0.inSitemap, bekeken: res0.bekeken, geindexeerd: res0.geindexeerd }; await kv.set(ck + ':hist', [h1, ...hist.filter(x => x.dag !== dag)].slice(0, 90)).catch(() => {});
      return res.status(200).json(Object.assign({ ok: true }, res0, { alles: undefined, historie: [h1, ...hist.filter(x => x.dag !== dag)].slice(0, 14) }));
    }
    if (op === 'dag' && !isCron && !isToken) { // zonder token: hooguit eens per 2 uur (alleen lezen + max 3 titels per site)
      const last = await kv.get('hjdk:gsc:lastrun').catch(() => 0); if (last && Date.now() - last < 2 * 3600e3) return res.status(429).json({ ok: false, fout: 'laatste ronde was minder dan 2 uur geleden', status: '/api/gsc?op=status' });
      await kv.set('hjdk:gsc:lastrun', Date.now()); return res.status(200).json(Object.assign({ ok: true }, await ronde(oidc)));
    }
    if (!isCron && !isToken) return res.status(401).json({ error: 'alleen cron of token' });
    if (op === 'sites') return res.status(200).json({ ok: true, sites: await sites(oidc) });
    if (op === 'dag') { await kv.set('hjdk:gsc:lastrun', Date.now()); const r = await ronde(oidc); let gevonden = null; try { const l = await sites(oidc), prop = propFor(l, 'curacao.day'); if (prop) { const GV = await import('../lib/curgevonden.js'), C = await import('../lib/cur.js'); gevonden = await GV.gscRonde(pageRows, prop, oidc, { GIDS_PAD: C.GIDS_PAD, ONDERWERPEN: C.ONDERWERPEN }); } } catch (e) { gevonden = { fout: String(e.message || e).slice(0, 120) }; } return res.status(200).json(Object.assign({ ok: true, gevonden }, r)); } // gevonden per bedrijf (lib/curgevonden.js, 14 nov 2026)
    return res.status(400).json({ error: 'onbekende op' });
  } catch (e) { await log({ wat: op, fout: String(e.message).slice(0, 300) }); return res.status(500).json({ ok: false, fout: String(e.message).slice(0, 300) }); }
}

