import assert from 'node:assert';
import { benchmarkPlan, titelMetZoekterm } from '../lib/benchmarkplan.js';
const cat = [{ id: 'a', t: 'Gouden Oorbellen met Parel', mg: 12, lt: 2 }, { id: 'b', t: 'Ketting met hanger goud', mg: 9 }, { id: 'c', t: 'Lamp', mg: 20 }, { id: 'd', t: 'Vaas', mg: 7 }, { id: 'e', t: 'Tafel', mg: 8.5 }];
const prijs = { a: { prijs: 30, benchmark: 27 }, b: { prijs: 30, benchmark: 20 }, c: { prijs: 50, benchmark: 40 }, d: { prijs: 30, benchmark: 25 }, e: { prijs: 30, benchmark: 29 }, 'a-1': { prijs: 1, benchmark: 1 } };
const p = benchmarkPlan({ prijs, cat });
assert.deepStrictEqual(p.prijzen.map(x => x.id), ['a', 'c', 'e']); // b zakt onder 6 marge; d heeft marge < 8
assert.strictEqual(titelMetZoekterm('Gouden Oorbellen met Parel').titel, 'Gouden Oorbellen met Parel');
assert.strictEqual(titelMetZoekterm('Parel Gouden Oorbellen').titel, 'Oorbellen Parel Gouden');
assert.strictEqual(titelMetZoekterm('Lamp').wijzigt, false);
console.log('ok', p.aantal);
