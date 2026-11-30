import test from 'node:test';
import assert from 'node:assert/strict';
import { bewaarLeerfeit } from '../lib/doelo-geheugen.js';
import { indexeerOnOLes, leesOnOLessen, ONO_LEERINDEX, ONO_LEERGRENZEN } from '../lib/ono-leren.js';

const NOW = Date.parse('2026-11-29T18:00:00Z');
function memory() {
  const h = new Map(), z = new Map(), calls = [];
  const H = k => h.get(k) || (h.set(k, new Map()), h.get(k));
  const Z = k => z.get(k) || (z.set(k, new Map()), z.get(k));
  return { h, z, calls, async raw(a) {
    calls.push(a); const [cmd, k, f, v] = a;
    if (cmd === 'HGET') return H(k).get(f) || null;
    if (cmd === 'HLEN') return H(k).size;
    if (cmd === 'HSETNX') { if (H(k).has(f)) return 0; H(k).set(f, v); return 1; }
    if (cmd === 'HINCRBY') { const n = Number(H(k).get(f) || 0) + Number(v); H(k).set(f, n); return n; }
    if (cmd === 'EXPIRE') return 1;
    if (cmd === 'ZADD') { const fresh = !Z(k).has(v); Z(k).set(v, Number(f)); return Number(fresh); }
    const ordered = () => [...Z(k)].sort((a, b) => a[1] - b[1]);
    if (cmd === 'ZREMRANGEBYSCORE') { for (const [id, score] of ordered()) if (score <= Number(v)) Z(k).delete(id); return 1; }
    if (cmd === 'ZREMRANGEBYRANK') { const list = ordered(), end = Number(v) < 0 ? list.length + Number(v) : Number(v); if (end >= 0) for (const [id] of list.slice(Number(f), end + 1)) Z(k).delete(id); return 1; }
    if (cmd === 'ZREVRANGE') return ordered().reverse().slice(Number(f), Number(v) + 1).map(([id]) => id);
    throw Error(cmd);
  }};
}
async function seed(kv, project, value, change = {}, now = NOW) {
  const context = { ref: 'plan:2026-11-29:betaling', waarde: value, eenheid: 'extra aankopen', periode: '7 volle dagen',
    bron: 'https://example.org/source?token=secret', gezien: new Date(now).toISOString(), dekking: 'volledig', toerekening: 'experiment',
    reden: 'Dezelfde checkout-cohort en gecontroleerde toerekening zijn vergeleken.', les: 'Test de betaalroute vóór meer advertentieverkeer.', fout: value === null ? null : value - 2, ...change };
  const leeropslag = await bewaarLeerfeit(kv, project, 'oordeel', context, 'agent', now);
  const result = await indexeerOnOLes(kv, { project, leeropslag }, now);
  return { leeropslag, result };
}
test('een bestaande nameting wordt alleen geïndexeerd; opslag blijft in het projectjournal', async () => {
  const kv = memory(), { leeropslag, result } = await seed(kv, 'kadoly', 2);
  assert.ok(result.ok);
  assert.equal(kv.z.get(ONO_LEERINDEX).size, 1);
  assert.equal(kv.h.get('mm:doelo:leren:v1:kadoly:2026-11-29').size, 1);
  const pointer = [...kv.z.get(ONO_LEERINDEX).keys()][0];
  assert.ok(!pointer.includes('betaalroute') && !pointer.includes('secret') && pointer.includes(leeropslag.id));
  const shared = await leesOnOLessen(kv, { project: 'mylevel', onderwerp: 'Herstel checkout en meet extra aankopen' }, NOW);
  assert.equal(shared.lessen[0].bronproject, 'kadoly');
  assert.equal(shared.lessen[0].waarde, 2);
  assert.match(shared.lessen[0].overdracht, /Hypothese/);
  assert.ok(!shared.lessen[0].bron.includes('secret'));
});
test('positief, nul, schade en onzeker blijven apart; geen winnaar door onbekende dekking', async () => {
  const cases = [[2, {}, 'positief'], [0, {}, 'nul'], [-1, {}, 'negatief'], [null, {}, 'onbekend'], [5, { dekking: 'onbekend' }, 'onbekend']];
  for (const [value, change, expected] of cases) {
    const kv = memory(); await seed(kv, 'kadoly', value, change);
    const lesson = (await leesOnOLessen(kv, { project: 'mylevel', onderwerp: 'Checkout en aankopen verbeteren' }, NOW)).lessen[0];
    assert.equal(lesson.uitkomst, expected); assert.equal(lesson.waarde, expected === 'onbekend' ? null : value);
  }
});
test('relevante lessen komen uit meerdere projecten, maximaal drie, andere onderwerpen vallen weg', async () => {
  const kv = memory();
  for (let i = 0; i < 5; i++) await seed(kv, 'project-' + i, i, {}, NOW + i);
  await seed(kv, 'redactie', 1, { eenheid: 'dossiers', reden: 'Feitencontrole vergeleken.', les: 'Controleer redactionele bronnen vóór publicatie.' }, NOW + 10);
  const result = await leesOnOLessen(kv, { project: 'mylevel', onderwerp: 'Betaalroute en checkout testen' }, NOW + 20);
  assert.equal(result.lessen.length, 3); assert.ok(result.lessen.every(x => x.bronproject !== 'redactie'));
  assert.equal(new Set(result.lessen.map(x => x.bronproject)).size, 3);
  assert.equal((await leesOnOLessen(kv, { project: 'mylevel', onderwerp: 'Zonder vergelijkbare context' }, NOW + 20)).lessen.length, 0);
});
test('geen verwijzing of les claimen als bron of index ontbreekt', async () => {
  const kv = memory();
  assert.equal((await indexeerOnOLes(kv, { project: 'kadoly', leeropslag: { ok: true, id: 'a'.repeat(24) } }, NOW)).ok, false);
  await seed(kv, 'kadoly', 0); kv.h.get('mm:doelo:leren:v1:kadoly:2026-11-29').clear();
  assert.equal((await leesOnOLessen(kv, { project: 'mylevel', onderwerp: 'Checkout' }, NOW)).lessen.length, 0);
  const broken = { raw: async () => { throw Error('offline'); } };
  assert.equal((await leesOnOLessen(broken, { project: 'mylevel', onderwerp: 'Checkout' }, NOW)).ok, false);
  assert.equal((await indexeerOnOLes(broken, { project: 'kadoly', leeropslag: { ok: true, id: 'a'.repeat(24) } }, NOW)).ok, false);
});
test('nieuwere correctie vervangt oude uitkomst vóór relevantiesortering; andere proeven blijven apart', async () => {
  for (const revised of [0, -2, null]) {
    const kv = memory(), firstForecast = 'a'.repeat(20), separateForecast = 'b'.repeat(20);
    await seed(kv, 'kadoly', 5, { voorspelling: firstForecast, les: 'Checkout-betaling en advertentiecampagne leverden extra aankopen op.' }, NOW);
    await seed(kv, 'kadoly', revised, { voorspelling: firstForecast, les: 'De checkout-nameting is gecorrigeerd.', reden: 'Een fout in de bron is hersteld.' }, NOW + 1);
    await seed(kv, 'kadoly', 1, { voorspelling: separateForecast, les: 'De checkout-nameting is gecorrigeerd.', reden: 'Een onafhankelijke proef is nu gesloten.' }, NOW + 2);
    const result = await leesOnOLessen(kv, { project: 'mylevel', onderwerp: 'Checkout-betaling en advertentiecampagne' }, NOW + 3);
    const corrected = result.lessen.filter(x => x.voorspelling === firstForecast);
    assert.equal(corrected.length, 1); assert.equal(corrected[0].waarde, revised);
    assert.equal(corrected[0].uitkomst, revised === null ? 'onbekend' : revised === 0 ? 'nul' : 'negatief');
    assert.equal(result.lessen.filter(x => x.voorspelling === separateForecast).length, 1);
    assert.ok(result.lessen.every(x => x.waarde !== 5));
    assert.equal(kv.h.get('mm:doelo:leren:v1:kadoly:2026-11-29').size, 3, 'tegenbewijs blijft in de bronhistorie');
  }
});
test('index is begrensd, idempotent en vervalt gelijk met de journalbron', async () => {
  const kv = memory();
  for (let i = 0; i < ONO_LEERGRENZEN.verwijzingen + 4; i++) await seed(kv, i % 2 ? 'kadoly' : 'mylevel', i, {}, NOW + i);
  assert.equal(kv.z.get(ONO_LEERINDEX).size, ONO_LEERGRENZEN.verwijzingen);
  const before = kv.z.get(ONO_LEERINDEX).size;
  await seed(kv, 'kadoly', 259, {}, NOW + 259);
  assert.equal(kv.z.get(ONO_LEERINDEX).size, before);
  assert.ok(kv.calls.some(a => a[0] === 'EXPIRE' && a[1] === ONO_LEERINDEX && a[2] === 90 * 86400));
});
