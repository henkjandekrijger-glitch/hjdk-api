// Test van de 6 video's per dag (OnO b597ld, 3 dec 2026): vormen, marge 8, prijzen uit data, herverdeling, uitschieter.
import { vormPlan, vormVerdeling, uitschieters, VIDEO_REGEL } from '../lib/kadolyvideoplan.js';
import assert from 'node:assert/strict';
const mk = (id, t, c, s, p, mg, b) => ({ id, t, c, s, p, mg, b, img: 'x', vr: true, lt: 3, vk: 0, fs: true });
const items = [];
for (let k = 0; k < 4; k++) items.push(mk('s' + k, 'Gouden ketting ' + k, 'mode', 'sieraden', 20 + k, 9 + k, 'B' + k));
for (let k = 0; k < 30; k++) items.push(mk('c' + k, 'Cadeau ' + k, 'cadeaus', 'giftsets', 10 + k, 8 + (k % 3), 'M' + k));
items.push(mk('laag', 'Lage marge', 'cadeaus', 'x', 12, 6, 'Z'));
const dag = '2026-12-03', basis = { dag, trendPids: ['c0', 'c1', 'c2', 'c3'], vragen: ['cadeau voor vriendin onder 25 euro'] };
const plan = vormPlan(items, {}, basis);
assert.equal(plan.length, 6, 'zes per dag'); assert.ok(!plan.some(v => v.pids.includes('laag')), 'marge 8');
assert.deepEqual([...new Set(plan.map(v => v.soort))].sort(), ['onder30', 'sieraad', 'trend', 'zoekvraag']);
const alle = plan.flatMap(v => v.pids); assert.equal(new Set(alle).size, alle.length, 'geen product twee keer');
for (const v of plan) { assert.ok(/€/.test(v.tekst), 'prijs in tekst'); assert.ok(v.regels.length && v.fotos.length); }
const zv = plan.find(v => v.soort === 'zoekvraag'); assert.ok(zv.pids.length === 3 && zv.prijzen.every(x => x <= 25), 'budget uit de vraag');
// herverdeling
const nu = Date.parse('2026-12-03T06:00:00Z'), r = (haak, w, h = 30) => ({ haak, geplaatst: true, at: new Date(nu - h * 3600e3).toISOString(), weergaven: w, bezoeken: 1 });
const rijen = [r('sieraad', 100), r('sieraad', 120), r('onder30', 900), r('onder30', 1100), r('zoekvraag', 300), r('zoekvraag', 400), r('trend', 50), r('trend', 70)];
const vd = vormVerdeling(rijen, null, nu); assert.equal(vd.winnaar, 'onder30'); assert.equal(vd.zwakste, 'trend');
assert.ok(Object.values(vd.verdeling).reduce((a, b) => a + b, 0) <= VIDEO_REGEL.MAX_DAG && Object.values(vd.verdeling).every(x => x >= 1));
assert.ok(vd.verdeling.onder30 > VIDEO_REGEL.BASIS.onder30, 'winnaar krijgt meer'); assert.equal(vd.verdeling.trend, 1, 'zwakste hooguit 1 (minimum)');
assert.equal(vormVerdeling(rijen.slice(0, 2), null, nu).winnaar, null, 'te weinig data: niets verschuiven');
assert.equal(vormVerdeling([r('sieraad', 5, 2), r('sieraad', 5, 2), r('trend', 1, 2), r('trend', 1, 2)], null, nu).winnaar, null, 'video van 2 uur telt niet');
// uitschieter + varianten
const u = uitschieters([Object.assign(r('onder30', 6000, 20), { id: 'v1' }), Object.assign(r('trend', 4000, 20), { id: 'v2' })], [], nu); assert.equal(u.length, 1); assert.equal(u[0].id, 'v1');
assert.equal(uitschieters([Object.assign(r('onder30', 6000, 20), { id: 'v1' })], ['v1'], nu).length, 0);
const mv = vormPlan(items, {}, Object.assign({}, basis, { verdeling: { sieraad: 1, onder30: 1, zoekvraag: 1, trend: 1 }, uitschieters: u }));
assert.equal(mv.filter(v => v.variantVan === 'v1').length, 3, '3 varianten');
console.log('ok: ' + plan.map(v => v.soort).join(', ') + ' | verdeling ' + JSON.stringify(vd.verdeling));
