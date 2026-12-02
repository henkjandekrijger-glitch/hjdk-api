// Eigen titel en omschrijving voor de producten met de meeste echte bezoekers (2 dec 2026, OnO sgu3tr, Kadoly).
// Waarom: met de leverancierstekst kiest Google vaak één winkel om te tonen; een eigen omschrijving hielp Fleet Feet naar pagina 1 (Practical Ecommerce).
// Hoe: de top 100 op echte mensen (Clickmind-tellers c:sh-p-<pid>-dm en -lm) in batches van 20; de teksten staan in data/kadoly-producttekst.json
// (alleen feiten uit de productgegevens van de feed: maat, materiaal, levertijd; niets verzonnen). De winkel haalt ze op met /api/shop?op=producttekst.
// Nulmeting per product (echte mensen, mandje, koop) staat in kv hjdk:shop:ptnul zodra een batch start; de meting erna vergelijkt tegen dat getal.
import T from '../data/kadoly-producttekst.json' with { type: 'json' };
export const batches = () => T.batches || {};
export const teksten = () => { const o = {}; for (const [b, l] of Object.entries(batches())) for (const [pid, t] of Object.entries(l)) o[pid] = Object.assign({ batch: b }, t); return o; };
const VERBODEN = /[—–!€]|\bgratis\b|\bkorting\b|\bbeste\b|\bnu\b/i;
export function tekstOk(t) {
  if (!t || !t.titel || !t.omschrijving) return 'titel of omschrijving ontbreekt';
  if (t.titel.length < 12 || t.titel.length > 110) return 'titel te kort of te lang';
  if (t.omschrijving.length < 80 || t.omschrijving.length > 700) return 'omschrijving te kort of te lang';
  if (VERBODEN.test(t.titel + ' ' + t.omschrijving)) return 'verboden teken of woord';
  return null;
}
// feed van de winkel: per product alle g:-velden
export function feedItems(xml) {
  const uit = {};
  for (const m of String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const o = {};
    for (const f of m[1].matchAll(/<g:([a-z_]+)>\s*(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?\s*<\/g:\1>/g)) if (!(f[1] in o)) o[f[1]] = f[2].trim().slice(0, 1200);
    if (o.id) uit[o.id] = o;
  }
  return uit;
}
