// Vaste regel naar het besteldagartikel (OnO zx3fot): wie krijgt hem, wanneer, en loopt de link via Clickmind.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as BR from '../lib/kadoly-besteldag-regel.js';
import { GIDSEN } from '../lib/gidsen-kadoly.js';
import { ART } from '../lib/kadoly-redactie.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAG = '2026-12-05';

test('precies 20 verschillende gidsen, en elke bestaat echt', () => {
  assert.equal(BR.TOP20.length, 20);
  assert.equal(new Set(BR.TOP20).size, 20);
  for (const s of BR.TOP20) assert.ok(GIDSEN[s], 'gids bestaat niet: ' + s);
});

test('het artikel waar de regel naar wijst bestaat', () => {
  assert.ok(ART[BR.ARTIKEL_PAD.replace('/redactie/', '')]);
});

test('elke gids uit de top 20 en de home krijgen de regel, andere pagina\'s niet', () => {
  for (const s of BR.TOP20) assert.ok(BR.regelHtml('/' + s, esc, DAG).includes('class="bd-regel"'), s);
  assert.ok(BR.regelHtml('/', esc, DAG).includes('data-regel="gids-besteldag-home"'));
  for (const p of ['/redactie', '/zoek', '/nieuws', '/kerstcadeau', '/categorie/kettingen', BR.ARTIKEL_PAD, '/op-tijd-voor-kerst', '']) assert.equal(BR.regelHtml(p, esc, DAG), '', p);
});

test('de gidsen hebben het label van de gidsen, de home het label van de home', () => {
  assert.equal(BR.regelPlaatsing('/kaarsen-cadeau', DAG).label, 'gids-besteldag-regel');
  assert.equal(BR.regelPlaatsing('/', DAG).label, 'gids-besteldag-home');
});

test('de link loopt via Clickmind (korte link op go.kadoly.com) en geeft geen kale artikellink', () => {
  for (const p of ['/', '/' + BR.TOP20[0]]) {
    const h = BR.regelHtml(p, esc, DAG);
    assert.match(h, /href="https:\/\/go\.kadoly\.com\/o\/[a-z0-9]{5}"/);
    assert.ok(!h.includes('/redactie/laatste-besteldag'), 'kale artikellink');
  }
  assert.notEqual(BR.KORT[BR.LABEL_GIDS], BR.KORT[BR.LABEL_HOME]);
});

test('alleen van 1 tot en met 23 december', () => {
  assert.equal(BR.regelActief('2026-11-30'), false);
  assert.equal(BR.regelActief('2026-12-01'), true);
  assert.equal(BR.regelActief('2026-12-23'), true);
  assert.equal(BR.regelActief('2026-12-24'), false);
  assert.equal(BR.regelActief('2027-01-10'), false);
  assert.equal(BR.regelHtml('/', esc, '2026-12-24'), '');
});

test('de tekst: één zin plus link, geen gedachtestreepjes, geen pop-up, alleen artikelfeiten', () => {
  const h = BR.regelHtml('/', esc, DAG);
  assert.ok(!/[–—]/.test(h) && !/ - /.test(BR.REGEL_TEKST + BR.REGEL_LINK));
  assert.ok(!/modal|popup|position:fixed|position:sticky/i.test(h));
  assert.equal((h.match(/<a /g) || []).length, 1);
  assert.match(BR.REGEL_TEKST, /25 en 26 december/);
  // het artikel zegt dit zelf, met dezelfde bronnen
  const kort = ART['laatste-besteldag-kerst-2026-op-tijd-onder-de-boom'].kort;
  assert.match(kort, /25 en zaterdag 26 december bezorgen PostNL en DHL niet/);
});

test('fn/gids.js gebruikt het gedeelde onderdeel op de gidspagina, de shopgids en de home, niet in kop()', () => {
  const src = readFileSync(new URL('../fn/gids.js', import.meta.url), 'utf8');
  assert.match(src, /BR\.regelHtml\('\/' \+ g\.slug, esc\)/);
  assert.match(src, /BR\.regelHtml\('\/', esc\)/);
  assert.match(src, /regel: voorbeeld \|\| leeshoekControle \? '' : BR\.regelHtml\('\/' \+ s, esc\)/);
});

// 18 van de 20 gidsen komen uit het shopformaat (zoekGidsPagina, lib/gids-shop.js): daar moet de regel ook staan, vóór het kruimelpad
test('het shopformaat toont de regel direct boven het kruimelpad', async () => {
  const { shopGidsHtml } = await import('../lib/gids-shop.js');
  const g = GIDSEN['kaarsen-cadeau'];
  const items = (g.keuze || []).slice(0, 3).map((k, i) => ({ soort: 'k', id: k.pid, naam: 'Product ' + i, titel: 'Product', label: 'Keuze', waarom: 'Waarom', specs: [], prijs: 19.95, img: '', merk: 'Merk', lt: 3 }));
  const ctx = { esc, euro: v => '€' + Number(v).toFixed(2), leverDatum: () => new Date('2026-12-10T12:00:00Z'), nlDatum: () => 'donderdag 10 december', items, alle: [], bronnenHtml: () => '', media: '', datum: '5 december 2026', bovenaan: '', alleKop: '', alleZoek: 'kaarsen', chatHtml: '', voorbeeld: '' };
  const met = shopGidsHtml(g, { ...ctx, regel: BR.regelHtml('/kaarsen-cadeau', esc, DAG) });
  assert.ok(met.indexOf('class="bd-regel"') > 0 && met.indexOf('class="bd-regel"') < met.indexOf('class="crumb"'));
  assert.equal((met.match(/class="bd-regel"/g) || []).length, 1);
  assert.ok(!shopGidsHtml(g, { ...ctx, regel: BR.regelHtml('/niet-in-de-lijst', esc, DAG) }).includes('bd-regel'));
});
