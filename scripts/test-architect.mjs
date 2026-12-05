// Hefboomarchitect (Henkjan 5 dec 2026): kansrekening klopt en het pakket over alle projecten bevat de kans per doel en de methode. Zonder Redis.
import assert from 'node:assert/strict';
const A = await import('../lib/architect.js');
const ok = (a, b, eps = 0.002) => assert.ok(Math.abs(a - b) < eps, a + ' ~ ' + b);
ok(A.kansMinstens(1, 1), 1 - Math.exp(-1)); // P(N>=1) bij mu=1
ok(A.kansMinstens(3, 2), 1 - Math.exp(-2) * (1 + 2 + 2)); // 0,3233
assert.equal(A.kansMinstens(0, 0), 1); assert.equal(A.kansMinstens(5, 0), 0);
ok(A.kansMinstens(1000, 1000), 0.5, 0.02); ok(A.phi(0), 0.5, 1e-6); ok(A.phi(1.645), 0.95, 0.001);
const b = A.betaKans(3, 4); ok(b.m, 4 / 6); assert.ok(b.laag < b.m && b.m < b.hoog);
const kv = { get: async () => null, raw: async () => null };
const doel = { waarde: 1000, eenheid: 'bevestigde adressen', datum: '2026-12-31', versie: 'bestaand-x' };
const d = { projecten: [{ id: 'tk' }, { id: 'named' }, { id: 'clickmind' }], hefboom: { rij: [], perRef: { 'tk|output:a': { factor: 0.5 } } },
  sturing: { rijen: [{ id: 'tk', doel, nu: { waarde: 121, datum: '2026-12-05' }, output: { inzet: [{ ref: 'output:b', jaNodig: 'geld boven je grenzen', verwachting: { waarde: 2000, eenheid: 'bevestigde adressen', meetmoment: '2026-12-20T23:59:00-04:00' } }, { ref: 'output:a', verwachting: { waarde: 80, eenheid: 'bevestigde adressen', meetmoment: '2026-12-12T23:59:00-04:00' } }] } }, { id: 'named', doel: {} }] } };
const t = await A.architectContext(kv, d, Date.parse('2026-12-05T12:00:00Z'));
assert.match(t, /tk: doel 1000 bevestigde adressen op 2026-12-31 \(doelversie bestaand-x\)/); assert.match(t, /gat 879/); assert.match(t, /samen 40 verwacht \(gekalibreerd\): kans doel gehaald 0%/);
assert.match(t, /met Henkjans ja op 1 actie erbij 1440 verwacht: kans 100%/, 'wat zijn ja oplevert staat apart');
assert.match(t, /named: geen doel met getal en datum/); assert.doesNotMatch(t, /clickmind:/, 'facilitaire diensten tellen niet mee');
assert.match(t, /F\. METHODE/); assert.match(t, /Nog geen enkele route met een gevalideerde meting/);
const R = await import('../lib/rondes.js'), rr = (R.RONDES || []).filter(r => /^hefboomarchitect/.test(r.naam));
assert.deepEqual(rr.map(r => r.weekdag), [1, 4], 'maandag en donderdag'); assert.ok(rr.every(r => r.zwaarte === 'zwaar' && /vorm=architect/.test(r.opdracht)));
console.log('ok: hefboomarchitect');
process.exit(0);
