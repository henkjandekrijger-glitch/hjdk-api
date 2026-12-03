// Test van de MyWay-keuzechat (lib/myway-keuze.js). node scripts/test-myway-keuze.mjs [--net]
// --net: elke link in de boom moet HTTP 200 geven (zonder --net alleen de vorm).
import assert from 'node:assert/strict';
import { BOOM, knopen, eindpunten, boomVoor, mywayPagina, mywayGapBlok, taalVan, MYWAY_LIVE } from '../lib/myway-keuze.js';

const alle = knopen(), idLijst = alle.map(x => x.id);
assert.equal(new Set(idLijst).size, idLijst.length, 'elke id één keer');
for (const x of alle) assert.match(x.id, /^[a-z]+$/, 'id alleen kleine letters: ' + x.id);
assert.deepEqual(BOOM.k.map(x => x.l.nl), ['Iets kopen', 'Iemand inhuren', 'Advies of een expert', 'Klanten vinden', 'Werk of personeel']);
for (const e of eindpunten()) for (const t of ['nl', 'en']) if (e.u[t]) { assert.match(e.u[t], /^https:\/\/[a-z.]+\//, e.id); assert.ok(e.l[t], 'label bij link ' + e.id + ' ' + t); }
for (const t of ['nl', 'en']) {
  const b = boomVoor(t);
  assert.equal(b.k.length, 5, 'vijf startpills ' + t);
  (function loop(n) { if (n.k) { assert.ok(n.k.length, 'lege tussenstap ' + n.id); n.k.forEach(loop); } else assert.ok(n.u, 'eindpunt zonder link ' + n.id); })(b);
}
// volgorde leert: meest gekozen eerst, iets anders blijft achteraan
const tel = { werk: 9, personeel: 50 };
assert.equal(boomVoor('nl', tel).k[0].id, 'werk');
const werk = boomVoor('nl', tel).k[0]; assert.equal(werk.k[werk.k.length - 1].id, 'personeel');
// bestaande routes blijven bereikbaar als eindpunt
const urls = eindpunten().flatMap(e => [e.u.nl, e.u.en]).filter(Boolean);
for (const r of ['https://myway.chat/nl/bedrijf-verkopen', 'https://myway.chat/en/sell-my-business', 'https://myway.chat/nl/start', 'https://named.now/'])
  assert.ok(urls.includes(r), 'route ontbreekt: ' + r);
for (const u of urls) assert.ok(!/headhunter|outplacement|commissaris|open-to-work|non-executive/.test(u), 'loopbaanpagina stuurt door: ' + u);
// taal
const req = al => ({ headers: { 'accept-language': al } }), q = new URLSearchParams();
assert.equal(taalVan(req('nl-NL,nl;q=0.9,en;q=0.8'), q), 'nl'); assert.equal(taalVan(req('en-US,en;q=0.9,nl;q=0.5'), q), 'en'); assert.equal(taalVan(req('de-DE'), q), 'en'); assert.equal(taalVan(req('en'), new URLSearchParams('taal=nl')), 'nl');
// pagina
for (const t of ['nl', 'en']) { const h = mywayPagina(t); assert.match(h, /noindex/); assert.ok(!/(grey|gray|#[1-9a-e]{3}\b)/i.test(h.match(/<style>[\s\S]*?<\/style>/)[0]), 'geen grijs'); }
// gap-blok alleen in preview zolang MYWAY_LIVE uit staat
const d = { taal: 'de', term: 'Führerschein', vraag: 'x' };
assert.equal(mywayGapBlok(d, {}), MYWAY_LIVE ? mywayGapBlok(d, {}) : '');
assert.match(mywayGapBlok(d, { noindex: true }), /Ich suche: Führerschein/);
assert.match(mywayGapBlok(d, { noindex: true }), /named\.now\/de/);

if (process.argv.includes('--net')) {
  let fout = 0;
  for (const u of [...new Set(urls)]) { const r = await fetch(u, { redirect: 'manual' }).catch(e => ({ status: String(e.message) })); if (r.status !== 200) { fout++; console.log('FOUT', r.status, u); } }
  assert.equal(fout, 0, 'kapotte links');
}
console.log('ok', eindpunten().length, 'eindpunten,', urls.length, 'links');
