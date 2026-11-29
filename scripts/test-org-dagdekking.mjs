// Test de echte bestaande orgStand-functie met lokale KV-antwoorden; geen live signalen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source = fs.readFileSync(new URL('../fn/shop.js', import.meta.url), 'utf8');
const fn = source.slice(source.indexOf('async function orgStand('), source.indexOf('function orgRegels('));
class Clock extends Date { constructor(...args) { super(...(args.length ? args : ['2026-11-29T09:43:00Z'])); } static now() { return Date.parse('2026-11-29T09:43:00Z'); } }
const stand = vm.runInNewContext('(' + fn + ')', { Date: Clock, KAN_ORG: {} });
const kv = raw => ({ raw: async a => a[0] === 'SMEMBERS' ? [] : raw(a[1]), mget: async () => [] });
test('lege gelezen dagen onderscheiden van mislukte reads', async () => {
  const r = await stand(kv(k => { if (k.endsWith('27')) throw Error('offline'); return k.endsWith('28') ? ['fb|uit', '3'] : []; }), 3);
  assert.equal(r.dagdekking['2026-11-29'].leeg, true);
  assert.equal(r.dagdekking['2026-11-29'].afgesloten, false);
  assert.equal(r.dagdekking['2026-11-28'].status, 'gelezen');
  assert.equal(r.dagdekking['2026-11-28'].afgesloten, true);
  assert.equal(r.dagen['2026-11-28']['fb|uit'], 3);
  assert.equal(r.dagdekking['2026-11-27'].status, 'onbekend');
  assert.equal(Object.hasOwn(r.dagen, '2026-11-27'), false);
  assert.equal(r.tijdzone, 'UTC');
});
test('fouten worden geen lege of nul-gemeten dag', async () => {
  for (const bad of [null, {}, ['fb|uit'], ['fb|uit', 'geen getal'], ['fb|uit', '-1']]) {
    const r = await stand(kv(() => bad), 1);
    assert.equal(r.dagdekking['2026-11-29'].status, 'onbekend');
    assert.equal(Object.keys(r.dagen).length, 0);
  }
});
test('nul-events blijven geldig en een week geeft exact zeven daglabels', async () => {
  const r = await stand(kv(() => ['pin|uit', '0']), 7);
  assert.equal(Object.keys(r.dagdekking).length, 7);
  assert.equal(r.dagen['2026-11-28']['pin|uit'], 0);
  assert.equal(r.dagdekking['2026-11-28'].status, 'gelezen');
  assert.equal(r.kanalen && Object.keys(r.kanalen).length, 0);
});
