// Dagelijkse Amazon-rang per boek en markt (Henkjan 3 dec 2026, OnO j7rtt4): rang is een signaal, geen royalty; oordeel nooit op rang alleen.
// Opslag: kv mm:kdp:rang:<dag> = { "<boek>:<markt>": {rang, bron, t} }; 7-dagengemiddelde uit de laatste 7 dagen.
// Bronnen: (1) zet door een uitvoerder met Keepa (zet {"rang":{"boek","markt","rang"}}), (2) eigen ophaal van de Amazon-productpagina
// vanuit de cloud (haalRang, blokkeert Amazon de server dan blijft het null: onbekend, nooit 0). Draait in de ochtendronde van het dashboard.
export const RANG_BOEKEN = [
  { id: 'teens', naam: 'Teens', asin: 'B0DJQLBM75', markten: ['ca', 'com'] },
  { id: 'pitboss', naam: 'PIT BOSS', asin: 'B0BKRPL5JX', markten: ['com'] },
  { id: 'lc', naam: 'Lasting Change', asin: 'B0F1SM1L5J', markten: ['com'] },
  { id: 'apocrypha', naam: 'Apocrypha', asin: 'B09YTZ72KZ', markten: ['com'] },
  { id: 'adults', naam: 'Adults', asin: 'B0DJQS1K5Z', markten: ['com', 'ca'] },
  { id: 'bible', naam: 'Bible Color', asin: 'B0D2KZGWYJ', markten: ['com'] }
];
const KEY = 'mm:kdp:rang:';
const dagC = (t = Date.now()) => new Date(t - 4 * 3600e3).toISOString().slice(0, 10); // Curaçao
const dagenTerug = (dag, n) => new Date(Date.parse(dag + 'T12:00:00Z') - n * 86400e3).toISOString().slice(0, 10);

export function parseRang(html) { // "Best Sellers Rank: #7,565 in Books" (eerste getal = hoofdrang in Books)
  const s = String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\s+/g, ' ');
  const m = s.match(/Best Sellers? Rank[^#]{0,40}#\s?([\d.,]+)\s+in\s+Books/i) || s.match(/Best Sellers? Rank[^#]{0,40}#\s?([\d.,]+)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/[.,]/g, '')); return n > 0 ? n : null;
}
export async function haalRang(asin, markt) {
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 12000);
  try {
    const r = await fetch('https://www.amazon.' + markt + '/dp/' + asin, { signal: ac.signal, headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'accept-language': 'en-US,en;q=0.9' } });
    const h = await r.text(); return { rang: parseRang(h), status: r.status };
  } catch (e) { return { rang: null, fout: String(e?.message || e).slice(0, 80) }; } finally { clearTimeout(tm); }
}
export async function zetRang(kv, { boek, markt, rang, dag, bron = 'zet' }, nu = Date.now()) {
  const b = RANG_BOEKEN.find(x => x.id === boek); const n = Math.round(Number(rang));
  if (!b || !markt || !(n > 0)) return { ok: false, fout: 'boek (' + RANG_BOEKEN.map(x => x.id).join('|') + '), markt en rang > 0 nodig' };
  const d = dag || dagC(nu), sl = KEY + d; const rij = (await kv.get(sl).catch(() => null)) || {};
  rij[b.id + ':' + markt] = { rang: n, bron, t: new Date(nu).toISOString() };
  await kv.set(sl, rij); return { ok: true, dag: d, boek: b.id, markt, rang: n };
}
export async function rangRonde(kv, nu = Date.now()) { // haalt alleen wat vandaag nog ontbreekt
  const d = dagC(nu), rij = (await kv.get(KEY + d).catch(() => null)) || {}; const uit = { dag: d, gehaald: 0, ontbreekt: [] };
  for (const b of RANG_BOEKEN) for (const m of b.markten) {
    if (rij[b.id + ':' + m]) continue;
    const r = await haalRang(b.asin, m);
    if (r.rang) { await zetRang(kv, { boek: b.id, markt: m, rang: r.rang, bron: 'amazon-pagina' }, nu); uit.gehaald++; } else uit.ontbreekt.push(b.id + ':' + m + (r.status ? ' (' + r.status + ')' : ''));
  }
  await kv.set('mm:kdp:rang:laatste', { t: new Date(nu).toISOString(), ...uit }).catch(() => null); return uit;
}
export async function rangRondeVeilig(kv, nu) { try { return await rangRonde(kv, nu); } catch (e) { return { ok: false, fout: String(e?.message || e).slice(0, 120) }; } }
export async function leesRang(kv, nu = Date.now()) {
  const d = dagC(nu), dagen = []; for (let i = 0; i < 7; i++) dagen.push(dagenTerug(d, i));
  const data = await Promise.all(dagen.map(x => kv.get(KEY + x).catch(() => null)));
  const rijen = [];
  for (const b of RANG_BOEKEN) for (const m of b.markten) {
    const k = b.id + ':' + m, reeks = dagen.map((x, i) => ({ dag: x, rang: data[i]?.[k]?.rang ?? null }));
    const w = reeks.filter(r => r.rang), vandaag = reeks[0].rang, laatste = w[0] || null;
    rijen.push({ boek: b.id, naam: b.naam, markt: m, vandaag, laatste: laatste && { dag: laatste.dag, rang: laatste.rang }, gem7: w.length ? Math.round(w.reduce((a, r) => a + r.rang, 0) / w.length) : null, dagenGemeten: w.length, reeks });
  }
  return { dag: d, rijen, laatsteRonde: await kv.get('mm:kdp:rang:laatste').catch(() => null) };
}
export function rangTekst(s) {
  const f = n => n == null ? 'onbekend' : '#' + n.toLocaleString('en-US');
  return 'Amazon-rang per boek (signaal, geen royalty), ' + s.dag + '\n' + s.rijen.map(r => r.naam + ' ' + r.markt + ': vandaag ' + f(r.vandaag) + ' · 7-daags gemiddelde ' + f(r.gem7) + ' (' + r.dagenGemeten + ' van 7 dagen)' + (r.vandaag == null && r.laatste ? ' · laatst ' + r.laatste.dag + ' ' + f(r.laatste.rang) : '')).join('\n');
}
