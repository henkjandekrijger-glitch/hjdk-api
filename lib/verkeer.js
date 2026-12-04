// Verkeer per project en kanaal uit Clickmind (Henkjan 4 dec 2026: "Ik wil nu alle distributie kanalen checken en meteen hnkjn.me heel goed
// overzicht ermee maken zodat ik altijd meteen zie welke werkt en wat de laatste traffic was die ervan kwam ... Ik kijk per project en totaal
// overzicht ." en "Overal doorvoeren . niet alleen degene die ik aan gaf .").
// - Elke meting van de mensmeter (lib/mensmeter.js bewaar) telt ook per project (uit de pagina of het doel van de klik) en kanaal (uit net en zone):
//   mm:pk:<dag> hash "<project>|<kanaal>|n" bezoeken, "|j" in de browser gemeten, "|m" echte mensen, "|b" servers of headless (40 dagen);
//   mm:pk:laatst hash "<project>|<kanaal>|v" laatste bezoek en "|m" laatste echte mens (ISO).
// - Terugvullen van oude dagen uit de ruwe regels (rawp = paginabezoeken, raw = kliks via /go): terugvullen(kv, dag).
// - verkeerStand geeft per project en kanaal 14 dagen, vandaag en de laatste tijden; de pagina rekent daarmee de groepen
//   Werkt (minstens één echt mens), Alleen bots, Geen verkeer, Meting klopt niet en Niet actief.
const N = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const DAG = 864e5;
export const DAG_KEY = d => 'mm:pk:' + d;
export const LAATST_KEY = 'mm:pk:laatst';
export const STAND_KEY = 'mm:pk:stand';
const TTL = 40 * 86400;

// Kanalen die alleen uit verkeer blijken (niet op de kanalenkaart): naam voor op het scherm.
export const VERKEER_NAMEN = Object.freeze({ ai: 'ChatGPT en andere AI', zoek: 'Google en Bing zoeken', shopping: 'Google Shopping (gratis)', mastodon: 'Mastodon', clickadu: 'Clickadu', onbekend: 'Herkomst onbekend' });

const NET_KANAAL = [
  [/^(propeller|propellerads|pa)$/, 'propeller'], [/^mondiad$/, 'mondiad'], [/^mgid$/, 'mgid'], [/^richads$/, 'richads'], [/^clickadu$/, 'clickadu'],
  [/^(gads|google-ads|adwords|gclid)$/, 'gads'], [/^(bing-ads|msads|microsoft-ads)$/, 'bing'], [/^(meta-ads|fb-ads|facebook-ads)$/, 'meta'], [/^(tiktok-ads|ttads)$/, 'tiktok-ads'], [/^pinterest-ads$/, 'pinterest-ads'], [/^amazon-ads$/, 'amazon-ads'],
  [/^(google-shopping|shopping|shoplus|merchant)/, 'shopping'], [/^(google|bing|duckduckgo|ecosia|yahoo|search|zoek)(\.[a-z.]+)?$/, 'zoek'],
  [/^(chatgpt|perplexity|gemini|copilot|claude|openai|you\.com|phind)/, 'ai'],
  [/^(pinterest|pin|pinterestkadolyshopbordboeken)$/, 'pinterest'], [/^(instagram|ig|insta)$/, 'instagram'], [/^(facebook|fb|meta|m\.facebook\.com)$/, 'facebook'],
  [/^(x|twitter|t\.co|twitterhenkjan)$/, 'x'], [/^bluesky$/, 'bluesky'], [/^mastodon$/, 'mastodon'], [/^threads(-bio)?$/, 'threads'], [/^linkedin$/, 'linkedin'],
  [/^telegram$/, 'telegram'], [/^whatsapp$/, 'whatsapp'], [/^(youtube|yt)$/, 'youtube'], [/^tiktok$/, 'tiktok'],
  [/^(mail|email|lijst|nieuwsbrief|newsletter|kadoly-mail|mailmind|resend)$/, 'mail'], [/^(reddit|quora|tripadvisor|forum)/, 'forums'],
  [/^(onbekend|-|)$/, 'onbekend']
];
export function kanaalVanNet(net, zone = '') {
  const n = String(net || '').toLowerCase().trim(), z = String(zone || '').toLowerCase().trim();
  for (const [r, k] of NET_KANAAL) if (r.test(n)) { if (k === 'onbekend' && z && z !== '-' && !/^\d+$/.test(z)) { const kz = kanaalVanNet(z); if (kz !== 'site' && kz !== 'onbekend') return kz; } return k; }
  if (n === 'anders' && z) { const kz = kanaalVanNet(z); if (kz !== 'site') return kz; }
  return 'site'; // eigen links: artikel, gids, welkom, delen, eigen sites
}

const HOST_PROJECT = [
  [/(^|\.)kadoly\.com$/, 'kadoly'], [/(^|\.)taniakross\.media$/, 'tk'], [/(^|\.)(curacao\.day|todayin\.email)$/, 'curacao'], [/(^|\.)wearemany\.now$/, 'wam'],
  [/(^|\.)youandai\.now$/, 'youandai'], [/(^|\.)(stockingbooks\.com|lastingchange\.works|bookstuffers\.com)$/, 'content'], [/(^|\.)mylevel\.today$/, 'mylevel'],
  [/(^|\.)(myway\.chat|sealedintent\.com)$/, 'sealed'], [/(^|\.)(named\.now|outname\.now)$/, 'aisentme'], [/(^|\.)goonfree\.app$/, 'goonfree'], [/(^|\.)nexy\.(now|works)$/, 'nexy']
];
export function projectVanPagina(pg) {
  let s = String(pg || '').trim().toLowerCase().replace(/^https?:\/\//, '');
  const host = s.split(/[/?#]/)[0].replace(/^www\./, '').replace(/:\d+$/, ''), pad = s.slice(host.length);
  if (!host) return 'overig';
  if (/(^|\.)(keuzehulp\.best|whichtobuy\.best|kaufberater\.best)$/.test(host)) return /surgery|chirurgie/.test(pad) ? 'chirurgie' : 'keuzehulpen';
  for (const [r, p] of HOST_PROJECT) if (r.test(host)) return p;
  return 'overig';
}

// Redis-commando's voor één meting (aangeroepen vanuit bewaar in lib/mensmeter.js). v = { D, pg, net, zone, nieuw, js, bot, mens, t }
export function telCmds({ D, pg, net, zone, nieuw = false, js = false, bot = false, mens = 0, t = new Date().toISOString() }) {
  if (!nieuw && !N(mens)) return [];
  const f = projectVanPagina(pg) + '|' + kanaalVanNet(net, zone) + '|', k = DAG_KEY(D), c = [];
  if (nieuw) { c.push(['HINCRBY', k, f + 'n', 1], ['HSET', LAATST_KEY, f + 'v', t]); if (js) c.push(['HINCRBY', k, f + 'j', 1]); if (bot) c.push(['HINCRBY', k, f + 'b', 1]); }
  if (N(mens)) c.push(['HINCRBY', k, f + 'm', N(mens)], ['HSET', LAATST_KEY, f + 'm', t]);
  c.push(['EXPIRE', k, String(TTL)]);
  return c;
}

const paren = h => { if (!h) return []; if (Array.isArray(h)) { const o = []; for (let i = 0; i + 1 < h.length; i += 2) o.push([String(h[i]), h[i + 1]]); return o; } return Object.entries(h); };
const dagVan = (nu, o = 0) => new Date(nu - o * DAG).toISOString().slice(0, 10);

// Stand: per project en kanaal [n14, j14, m14, b14, nVandaag, mVandaag, laatsteBezoek, laatsteMens] plus de dagen waarover geteld is.
export async function verkeerStand(kv, { dagen = 14, nu = Date.now(), vers = false } = {}) {
  if (!vers) { const c = await Promise.resolve(kv.get(STAND_KEY)).catch(() => null); if (c && c.t && nu - Date.parse(c.t) < 5 * 6e4) return c; }
  const D = Array.from({ length: dagen }, (_, i) => dagVan(nu, i));
  const hs = await Promise.all(D.map(d => Promise.resolve(kv.raw(['HGETALL', DAG_KEY(d)])).catch(() => null)));
  const p = {}, metData = new Set();
  hs.forEach((h, i) => { for (const [f, v] of paren(h)) {
    const [pr, ka, veld] = f.split('|'); if (!pr || !ka || !veld) continue; metData.add(D[i]);
    const r = ((p[pr] = p[pr] || {})[ka] = p[pr][ka] || [0, 0, 0, 0, 0, 0, '', '']);
    const j = { n: 0, j: 1, m: 2, b: 3 }[veld]; if (j == null) continue; r[j] += N(v);
    if (i === 0 && veld === 'n') r[4] += N(v); if (i === 0 && veld === 'm') r[5] += N(v);
  } });
  for (const [f, v] of paren(await Promise.resolve(kv.raw(['HGETALL', LAATST_KEY])).catch(() => null))) {
    const [pr, ka, veld] = f.split('|'), r = p[pr]?.[ka]; if (!r) continue; if (veld === 'v') r[6] = String(v); if (veld === 'm') r[7] = String(v);
  }
  const uit = { t: new Date(nu).toISOString(), dagen, gemeten: [...metData].sort(), p };
  await Promise.resolve(kv.set(STAND_KEY, uit, { ex: 600 })).catch(() => {});
  return uit;
}

// Terugvullen van één dag uit de ruwe regels (paginabezoeken en /go-kliks). Overschrijft de dagtellers van die dag; laatste tijden alleen als ze nieuwer zijn.
export async function terugvullen(kv, dag, { lees } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dag || ''))) return { ok: false, fout: 'dag: JJJJ-MM-DD' };
  lees = lees || (async (soort, van, n) => (await import('./ruwarchief.js')).leesRuwBereik(kv, soort, dag, van, n));
  const tel = {}, laatst = {}, vids = new Map();
  const zet = (f, veld, n) => { tel[f + veld] = N(tel[f + veld]) + n; };
  const tijd = (f, veld, t) => { if (t && (!laatst[f + veld] || t > laatst[f + veld])) laatst[f + veld] = t; };
  const ruw = x => { if (typeof x !== 'string') return x; try { return JSON.parse(x); } catch (e) { return null; } };
  for (const soort of ['rawp', 'raw']) {
    let van = 0;
    for (let ronde = 0; ronde < 200; ronde++) {
      const r = await lees(soort, van, 2000), rijen = r?.rijen || []; if (!rijen.length) break;
      for (const x0 of rijen) {
        const x = ruw(x0); if (!x) continue;
        const t = new Date(N(x.t) || Date.parse(x.t) || 0).toISOString();
        if (soort === 'rawp' && (x.ty === 'p' || x.vid)) {
          const vid = String(x.vid || ''); if (!vid) continue;
          const pg = x.pg || x.c?.pg || '', v = vids.get(vid) || { f: projectVanPagina(pg) + '|' + kanaalVanNet(x.net, x.zone) + '|', m: 0, b: 0, t, mt: '' };
          if (N(x.mens)) { v.m = 1; if (!v.mt || t < v.mt) v.mt = t; }
          if (x.vlag && (x.vlag.dc || x.vlag.hl || x.vlag.em)) v.b = 1; if (x.dc === true) v.b = 1;
          if (t > v.t) v.t = t; vids.set(vid, v);
        } else if (soort === 'raw' && x.ty === 'go') {
          if (x.nieuw === false && x.rep) continue;
          const host = x.kop?.host || '', pg = x.doel && !/amazon\.|amzn\.to/i.test(String(x.doel)) ? x.doel : host;
          const f = projectVanPagina(pg) + '|' + kanaalVanNet(x.net, x.zone) + '|';
          zet(f, 'n', 1); if (x.ip?.dc === true) zet(f, 'b', 1); tijd(f, 'v', t);
        }
      }
      van += rijen.length; if (r.totaal != null && van >= N(r.totaal)) break;
    }
  }
  for (const v of vids.values()) { zet(v.f, 'n', 1); zet(v.f, 'j', 1); if (v.b) zet(v.f, 'b', 1); tijd(v.f, 'v', v.t); if (v.m) { zet(v.f, 'm', 1); tijd(v.f, 'm', v.mt); } }
  const k = DAG_KEY(dag), velden = Object.entries(tel).flatMap(([f, n]) => [f, String(n)]);
  await kv.raw(['DEL', k]);
  if (velden.length) { await kv.raw(['HSET', k, ...velden]); await kv.raw(['EXPIRE', k, String(TTL)]); }
  const oud = Object.fromEntries(paren(await Promise.resolve(kv.raw(['HGETALL', LAATST_KEY])).catch(() => null)));
  const nieuw = Object.entries(laatst).filter(([f, t]) => !oud[f] || t > oud[f]).flatMap(([f, t]) => [f, t]);
  if (nieuw.length) await kv.raw(['HSET', LAATST_KEY, ...nieuw]);
  await Promise.resolve(kv.raw(['DEL', STAND_KEY])).catch(() => {});
  return { ok: true, dag, velden: velden.length / 2, bezoekers: vids.size };
}
