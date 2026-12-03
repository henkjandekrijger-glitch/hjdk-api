// Todayin x Gevonden (Henkjan 2 dec 2026: "Kijk ook naar todayin wat ik daar aan het uitrollen ben en maak een combinatie met GEVONDEN.
// Dit moet gaan samen werken met elkaar", taak usk58f). Geen nieuwe cron of producer: de bestaande Todayin-redactieronde
// (lib/todayin-redactieregie.js stap 10) leest dit en plaatst de links; meten loopt via de bestaande hitteller (/api/hjdk/stats/hits).
// 1) koppels(): per editie de gap-pagina's over hetzelfde onderwerp of dezelfde stad (editieVan uit lib/gappagina.js) met de link
//    die de editie in een passend artikel zet (utm_source=todayin&utm_campaign=<editie>).
// 2) lezersvragen: geaggregeerde vragen uit de Todayin-modal (alleen tekst en aantal, geen adres of naam) in kv tg:vragen; de ronde meet
//    hooguit 2 per keer met Demand Radar /api/check (kost geld, nooit in een lus) en zet de uitslag; een bevestigd gat wordt een gap-kandidaat
//    ("Gap komt", zelfde stramien als Keuzehulp komt op curacao.day).
// 3) stand(): per editie bezoeken op de gekoppelde gap-pagina's, binnen vanuit de editie (tg-in-<editie>) en door naar de editie
//    (tg-clk-<editie>-editie). Tellers: c:<sleutel> in kv, zelfde opslag als /api/hjdk/stats.
import { kv } from './db.js';
import { GAP_PAGINAS, editieVan, eigenaarHost } from './gappagina.js';

export const EDITIE_IDS = ['curacao', 'rotterdam', 'energie', 'youandai', 'wam'];
export const sleutels = e => ({ pv: 'tg-pv-' + e, in: 'tg-in-' + e, door: 'tg-clk-' + e + '-editie' });
// link vanaf de gap-pagina naar de editie (meetbaar aan de editiekant) en vanaf de editie naar de gap-pagina
export const naarEditie = (e, slug) => e.url + (e.url.includes('?') ? '&' : '?') + 'utm_source=gevonden&utm_medium=gap&utm_campaign=' + e.id + '&utm_content=' + encodeURIComponent(String(slug || '').slice(0, 60));
export const naarGap = (p, e) => 'https://' + p.host + '/' + p.slug + '?utm_source=todayin&utm_medium=editie&utm_campaign=' + e;

export function koppels(paginas = (GAP_PAGINAS.paginas || [])) {
  const uit = {};
  for (const p of paginas) { const e = editieVan(p); if (!e) continue;
    (uit[e.id] = uit[e.id] || { editie: e.id, naam: e.naam, url: e.url, paginas: [] }).paginas.push({ onderwerp: p.term, vraag: p.vraag, taal: p.taal, live: !!p.live, pagina: 'https://' + p.host + '/' + p.slug, link: naarGap(p, e.id) }); }
  return EDITIE_IDS.map(id => uit[id]).filter(Boolean);
}

// ---------- lezersvragen ----------
const KEY = 'tg:vragen';
// alles wat naar een persoon kan wijzen eruit: adressen, telefoonnummers, links, lange cijferreeksen; dan kort en heel
export function schoonVraag(q) {
  let s = String(q || '').replace(/\S+@\S+/g, ' ').replace(/https?:\/\/\S+/gi, ' ').replace(/\+?\d[\d\s().-]{6,}\d/g, ' ').replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (s.length > 200) s = s.slice(0, 200).replace(/\s+\S*$/, '');
  return s.length >= 8 ? s : '';
}
const sleutelVraag = (e, q) => e + '|' + q.toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim();
async function lees() { try { const v = await kv.get(KEY); if (v && Array.isArray(v.items)) return v; } catch (e) {} return { items: [] }; }

// body: { editie, taal, vragen: [{ q, n }] } of [{ editie, taal, q, n }]
export async function zetVragen(body, nu = new Date().toISOString()) {
  const rijen = Array.isArray(body) ? body : (body && Array.isArray(body.vragen) ? body.vragen.map(v => Object.assign({ editie: body.editie, taal: body.taal }, v)) : []);
  const L = await lees(); const idx = new Map(L.items.map((x, i) => [sleutelVraag(x.editie, x.q), i])); let nieuw = 0, bij = 0, weg = 0;
  for (const r of rijen.slice(0, 100)) { const e = String(r.editie || ''); const q = schoonVraag(r.q || r.vraag); const n = Math.max(1, Math.min(10000, Math.round(Number(r.n) || 1)));
    if (!EDITIE_IDS.includes(e) || !q) { weg++; continue; } const k = sleutelVraag(e, q);
    if (idx.has(k)) { const x = L.items[idx.get(k)]; x.n += n; x.laatst = nu; bij++; }
    else { idx.set(k, L.items.length); L.items.push({ editie: e, taal: String(r.taal || '').slice(0, 5) || null, q, n, eerst: nu, laatst: nu, status: 'nieuw' }); nieuw++; } }
  L.items.sort((a, b) => b.n - a.n); L.items = L.items.slice(0, 400); L.bijgewerkt = nu;
  if (nieuw || bij) await kv.set(KEY, L);
  return { ok: true, nieuw, bij, geweigerd: weg, totaal: L.items.length };
}

// volgende vragen om te meten: hoogste aantal eerst, nog niet gemeten
export async function teMeten(n = 2) { const L = await lees(); return L.items.filter(x => x.status === 'nieuw').slice(0, Math.min(5, n)).map(x => ({ editie: x.editie, taal: x.taal, q: x.q, n: x.n, check: 'https://demandradar-ivory.vercel.app/api/check?q=' + encodeURIComponent(x.q) + '&m=' + (x.taal === 'nl' ? 'NL' : x.taal === 'de' ? 'DE' : 'US') })); }

// uitslag van Demand Radar: { editie, q, level: open|generic|unclear|taken|misread, zonderKeus (aantal andere AI's zonder eerste keus), pick }
export async function zetUitslag(u, nu = new Date().toISOString()) {
  const L = await lees(); const q = schoonVraag(u && u.q); const x = L.items.find(i => sleutelVraag(i.editie, i.q) === sleutelVraag(String(u && u.editie || ''), q));
  if (!x) return { ok: false, fout: 'vraag niet gevonden' };
  const level = String(u.level || ''); if (!['open', 'generic', 'unclear', 'taken', 'misread'].includes(level)) return { ok: false, fout: 'level: open, generic, unclear, taken of misread' };
  const zk = Number(u.zonderKeus); const gat = ['open', 'generic', 'unclear'].includes(level) && zk >= 2; // zelfde regel als bevestigd() in lib/gappagina.js
  x.status = gat ? 'gat' : 'geen-gat'; x.uitslag = { level, zonderKeus: isFinite(zk) ? zk : null, pick: u.pick ? String(u.pick).slice(0, 80) : null, dag: nu.slice(0, 10) };
  if (gat) x.gapUrl = 'https://' + eigenaarHost({ zoekterm: x.q, cc: x.taal === 'nl' ? 'NL' : x.taal === 'de' ? 'DE' : 'US' }) + '/' + x.q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  if (u.pagina && /^https:\/\//.test(u.pagina)) { x.status = 'pagina'; x.gapUrl = String(u.pagina).slice(0, 200); }
  L.bijgewerkt = nu; await kv.set(KEY, L); return { ok: true, vraag: x };
}

// ---------- stand ----------
export async function stand() {
  const K = koppels(); const ids = K.map(k => k.editie); const keys = ids.flatMap(e => Object.values(sleutels(e)).map(s => 'c:' + s));
  let vals = []; try { vals = keys.length ? await kv.mget(...keys) : []; } catch (e) { vals = keys.map(() => null); }
  const val = k => { const i = keys.indexOf('c:' + k); return i < 0 || vals[i] == null ? 0 : Number(vals[i]) || 0; };
  const L = await lees(); const per = e => L.items.filter(x => x.editie === e);
  const edities = K.map(k => { const s = sleutels(k.editie); const v = per(k.editie);
    return { editie: k.editie, naam: k.naam, gapPaginas: k.paginas.length, live: k.paginas.filter(p => p.live).length, bezoekenGap: val(s.pv), binnenVanEditie: val(s.in), doorNaarEditie: val(s.door), lezersvragen: v.length, gaten: v.filter(x => x.status === 'gat' || x.status === 'pagina').length, paginas: k.paginas }; });
  return { bijgewerkt: new Date().toISOString(), meet: 'tellers sinds 3 dec 2026 (eerder niet gemeten = onbekend); binnenVanEditie telt alleen bezoeken met utm_source=todayin', edities, vragen: L.items.slice(0, 40), gapKomt: L.items.filter(x => x.status === 'gat') };
}

export function standTekst(S) {
  const r = ['TODAYIN x GEVONDEN · ' + S.bijgewerkt.slice(0, 16).replace('T', ' ') + ' UTC', S.meet, ''];
  for (const e of S.edities) { r.push(e.naam + ': ' + e.gapPaginas + ' gap-pagina\'s (' + e.live + ' live) · bezoeken ' + e.bezoekenGap + ' · binnen vanuit editie ' + e.binnenVanEditie + ' · door naar editie ' + e.doorNaarEditie + ' · lezersvragen ' + e.lezersvragen + ' (gat ' + e.gaten + ')');
    for (const p of e.paginas) r.push('  - ' + p.onderwerp + ': ' + p.link); }
  if (S.gapKomt.length) { r.push('', 'GAP KOMT (bevestigd gat uit lezersvragen)'); for (const x of S.gapKomt) r.push('- [' + x.editie + '] ' + x.q + ' → ' + x.gapUrl); }
  return r.join('\n');
}
