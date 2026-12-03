import test from 'node:test';
import assert from 'node:assert/strict';
import { bronVanTouch, groepVanNet, kassaMeld, kassaLees, verderWinnaar, verlopenZonderMens } from '../lib/kassa-bron.js';
import { GEDRAG, SOORTEN_DIRECT } from '../lib/shopdirect.js';
function fakeKv() {
  const kv = {}, sets = {}, hs = {};
  return {
    async get(k) { return kv[k] ?? null; },
    async set(k, v) { kv[k] = v; },
    async raw(c) {
      const [op, k, a, b] = c;
      if (op === 'SADD') { sets[k] = sets[k] || new Set(); if (sets[k].has(a)) return 0; sets[k].add(a); return 1; }
      if (op === 'EXPIRE') return 1;
      if (op === 'HINCRBY') { hs[k] = hs[k] || {}; hs[k][a] = (hs[k][a] || 0) + Number(b); return hs[k][a]; }
      if (op === 'HGETALL') return Object.entries(hs[k] || {}).flat();
      return null;
    },
  };
}
test('bron en groep per herkomst', () => {
  assert.deepEqual(bronVanTouch({ r: 'www.google.com' }), { groep: 'organisch', bron: 'google' });
  assert.equal(bronVanTouch({ srsltid: 'x' }).bron, 'google-shopping');
  assert.equal(bronVanTouch({ utm_medium: 'gids' }).bron, 'gids');
  assert.equal(bronVanTouch({ utm_medium: 'mail' }).bron, 'mail');
  assert.equal(bronVanTouch({}).bron, 'direct');
  assert.equal(bronVanTouch({ ttclid: 'a' }).groep, 'social');
  assert.equal(bronVanTouch({ utm_source: 'propellerads', hj: 'x' }).groep, 'push');
  assert.equal(bronVanTouch({ gclid: 'a' }).groep, 'betaald');
  assert.equal(groepVanNet('pa'), 'push');
  assert.equal(groepVanNet('x', 'og'), 'organisch');
  assert.equal(groepVanNet('x', 'oig'), 'social');
  assert.equal(groepVanNet('tt'), 'social');
});
test('kassa telt een bezoeker eenmaal per dag en stap, en splitst per bron en arm', async () => {
  const kv = fakeKv(); const nu = new Date('2026-12-03T12:00:00Z');
  await kv.set('cmv:' + 'a'.repeat(16), { lt: { r: 'google.nl' } });
  await kv.set('cmv:' + 'b'.repeat(16), { lt: { utm_source: 'mondiad', hj: 'q' } });
  for (let i = 0; i < 3; i++) await kassaMeld(kv, 'a'.repeat(16), 'kassa', 'a', nu);
  await kassaMeld(kv, 'b'.repeat(16), 'kassa', 'b', nu);
  await kassaMeld(kv, 'a'.repeat(16), 'betaal', 'a', nu);
  const r = await kassaLees(kv, 7, nu);
  assert.equal(r.groepen.organisch.kassa, 1);
  assert.equal(r.groepen.push.kassa, 1);
  assert.equal(r.groepen.organisch.betaal, 1);
  assert.equal(r.verder.venster.a.kassa, 1);
  assert.equal(r.verder.venster.b.kassa, 1);
  assert.equal(r.verder.standaard, null);
});
test('Verder-winnaar pas na 100 echte kassabezoekers per arm', async () => {
  assert.equal(verderWinnaar({ kassa: 99, betaal: 50 }, { kassa: 200, betaal: 10 }).winnaar, null);
  assert.equal(verderWinnaar({ kassa: 100, betaal: 20 }, { kassa: 100, betaal: 30 }).winnaar, 'b');
  assert.equal(verderWinnaar({ kassa: 100, betaal: 30 }, { kassa: 100, betaal: 20 }).winnaar, 'a');
  const kv = fakeKv(); const nu = new Date('2026-12-03T12:00:00Z');
  await kv.raw(['HINCRBY', 'cmk:pv', '2026-12-03|a|kassa', '100']);
  await kv.raw(['HINCRBY', 'cmk:pv', '2026-12-03|b|kassa', '100']);
  await kv.raw(['HINCRBY', 'cmk:pv', '2026-12-03|b|betaal', '40']);
  await kv.raw(['HINCRBY', 'cmk:pv', '2026-12-03|a|betaal', '10']);
  const r = await kassaLees(kv, 7, nu);
  assert.equal(r.verder.standaard, 'b');
  assert.equal((await kv.get('cmk:verder:winnaar')).arm, 'b');
});
test('verlopen PayPal van push zonder echt mens telt niet; met echt mens of andere bron wel', () => {
  const o = { status: 'expired', methode: 'paypal', net: 'pa', stappen: ['geladen'] };
  assert.equal(verlopenZonderMens(o), true);
  assert.equal(verlopenZonderMens({ ...o, stappen: ['echt'] }), false);
  assert.equal(verlopenZonderMens({ ...o, net: 'x' }), false);
  assert.equal(verlopenZonderMens({ ...o, methode: 'ideal' }), false);
  assert.equal(verlopenZonderMens({ ...o, status: 'paid' }), false);
});
test('kassalander-landing botst niet meer met weg na 20 s', () => {
  assert.ok(!Object.values(GEDRAG).includes('kn'));
  assert.ok(SOORTEN_DIRECT.includes('dkn'));
  assert.equal(GEDRAG.kweglang, 'kl');
});
