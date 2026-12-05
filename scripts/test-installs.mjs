// OnO 30ay0i: installaties per afgesloten dag. Zonder netwerk of Redis: een Map als kv.
import test from 'node:test';
import assert from 'node:assert/strict';
import { zetInstalls, leesInstalls, controle, afgesloten, maakDag, installsTekst, soortBron } from '../lib/installs.js';

const kvMaak = () => { const h = new Map(); return { h, async raw(a) { if (a[0] === 'HGET') return h.get(a[2]) ?? null; if (a[0] === 'HSET') { h.set(a[2], a[3]); return 1; } if (a[0] === 'HGETALL') return [...h.entries()].flat(); throw new Error('onverwacht ' + a[0]); } }; };
const G = '2026-12-05T12:00:25.293Z';
// de echte AppsFlyer-cijfers van 22 nov t/m 5 dec (organic 22; paid en testbronnen met alleen tikken)
const dag = (d, n, extra = {}) => ({ dag: d, gehaald: G, perBron: { organic: { iphone: 0, android: n, tikken: 0 }, propellerads_int: { iphone: 0, android: 0, tikken: 9 }, test_setup: { iphone: 0, android: 0, tikken: 2 }, ...extra } });

test('betaalde en testbronnen tellen niet mee', () => {
  assert.equal(soortBron('pa'), 'betaald'); assert.equal(soortBron('propellerads_int'), 'betaald'); assert.equal(soortBron('test_setup'), 'test'); assert.equal(soortBron('my_media_source'), 'test'); assert.equal(soortBron('organic'), 'onbetaald'); assert.equal(soortBron('social_instagram'), 'onbetaald');
  const r = maakDag('2026-12-04', { organic: { iphone: 1, android: 2, tikken: 0 }, pa: { iphone: 0, android: 4, tikken: 5 }, test_setup: { iphone: 1, android: 0, tikken: 1 }, nexyhelp: { iphone: 0, android: 0, tikken: 30 } }, G);
  assert.equal(r.installs, 3); assert.equal(r.iphone, 1); assert.equal(r.android, 2); assert.equal(r.tikken, 30); assert.deepEqual(r.buiten, { betaald: 4, test: 1 }); assert.ok(!r.perBron.pa);
});
test('een dag telt pas als hij afgesloten is', () => {
  assert.equal(afgesloten('2026-12-04', G), true); assert.equal(afgesloten('2026-12-05', G), false); assert.equal(afgesloten('2026-12-04', '2026-12-05T05:59:00Z'), false); assert.equal(afgesloten('2026-12-04', ''), false);
});
test('zetten, nooit overschrijven, herziening ernaast, onbekend blijft onbekend', async () => {
  const kv = kvMaak();
  const u = await zetInstalls(kv, 'nexy', { dagen: [dag('2026-12-03', 5), dag('2026-12-05', 1)] }, 'test');
  assert.deepEqual(u.gezet, ['2026-12-03']); assert.equal(u.afgewezen[0].dag, '2026-12-05');
  assert.deepEqual((await zetInstalls(kv, 'nexy', { dagen: [dag('2026-12-03', 5)] })).bleef, ['2026-12-03']); // zelfde: niets
  const w = await zetInstalls(kv, 'nexy', { dagen: [dag('2026-12-03', 7)] }); assert.deepEqual(w.herzien, ['2026-12-03']);
  const st = await leesInstalls(kv, 'nexy', { nu: Date.parse('2026-12-06T08:00:00Z') });
  assert.equal(st.dagen.length, 1); assert.equal(st.dagen[0].installs, 5); assert.equal(st.dagen[0].herzieningen[0].installs, 7);
  assert.equal(st.dagen[0].perBron.propellerads_int, undefined); assert.equal(st.dagen[0].buiten.betaald, 0);
  assert.equal((await zetInstalls(kv, 'nexy', { dagen: [] })).ok, false); assert.equal((await zetInstalls(kv, 'nexy', { dagen: [{ dag: 'x' }] })).ok, false);
  // toestel per dag onbekend: geen nullen verzinnen
  const k2 = kvMaak(); await zetInstalls(k2, 'nexy', { dagen: [{ dag: '2026-12-02', gehaald: G, toestelPerDag: false, perBron: { organic: { installs: 3 } } }] });
  const r2 = (await leesInstalls(k2, 'nexy', { nu: Date.parse('2026-12-06T08:00:00Z') })).dagen[0]; assert.equal(r2.installs, 3); assert.equal(r2.iphone, undefined);
  assert.match(installsTekst('nexy', await leesInstalls(k2, 'nexy', { nu: Date.parse('2026-12-06T08:00:00Z') }), Date.parse('2026-12-06T08:00:00Z')), /toestel per dag onbekend/);
});
test('controle: laatste afgesloten dag aanwezig', () => {
  const nu = Date.parse('2026-12-06T09:00:00Z');
  assert.equal(controle([{ dag: '2026-12-05' }], nu).ok, true);
  assert.equal(controle([{ dag: '2026-12-04' }], nu).ok, false);
  assert.equal(controle([{ dag: '2026-12-04' }], Date.parse('2026-12-06T07:00:00Z')).ok, true); // ophaalronde nog niet geweest
  assert.equal(controle([], nu).ok, false);
});

import { dagenUitBron, haalUitBron } from '../lib/installs.js';
test('ophaling uit de bron: alleen afgesloten dagen, alleen volledig, dag zonder rij is gemeten nul, tweede keer niets nieuws', async () => {
  const bron = { ok: true, volledig: true, van: '2026-12-02', tot: '2026-12-05', bijgewerkt: G, fouten: [], detail: { '2026-12-02': { organic: { iphone: 0, android: 3, tikken: 0 }, nexyhelp: { iphone: 0, android: 0, tikken: 31 } }, '2026-12-04': { organic: { iphone: 0, android: 3, tikken: 0 }, propellerads_int: { iphone: 0, android: 0, tikken: 2 } }, '2026-12-05': { organic: { iphone: 0, android: 1, tikken: 0 } } } };
  const l = dagenUitBron(bron); assert.deepEqual(l.map(x => x.dag), ['2026-12-02', '2026-12-03', '2026-12-04']);
  assert.equal(dagenUitBron({ ...bron, volledig: false }).length, 0); assert.equal(dagenUitBron({ ...bron, ok: false }).length, 0);
  const kv = kvMaak(), haal = async () => ({ json: async () => bron });
  const u = await haalUitBron(kv, 'nexy', { haal }); assert.equal(u.ok, true); assert.deepEqual(u.gezet, ['2026-12-02', '2026-12-03', '2026-12-04']);
  const st = await leesInstalls(kv, 'nexy', { nu: Date.parse('2026-12-06T08:00:00Z') });
  assert.deepEqual(st.dagen.map(x => x.installs), [3, 0, 3]); assert.equal(st.dagen[0].tikken, 31); assert.equal(st.dagen[2].buiten.betaald, 0);
  const u2 = await haalUitBron(kv, 'nexy', { haal }); assert.deepEqual(u2.bleef, ['2026-12-02', '2026-12-03', '2026-12-04']); assert.equal(u2.gezet.length, 0);
  assert.equal((await haalUitBron(kv, 'nexy', { haal: async () => { throw new Error('weg'); } })).ok, false);
});
