import assert from 'node:assert/strict';
import { classificeer, contactRegister, contactHtml, contactTekst } from '../lib/sealed-contactbewijs.js';
const nu = new Date().toISOString(), dag = nu.slice(0, 10);
const store = new Map(), hashes = new Map();
const kv = {
  get: async k => structuredClone(store.get(k)), mget: async (...ks) => ks.map(k => structuredClone(store.get(k)) ?? null),
  raw: async ([op, key, ...a]) => {
    if (op === 'LRANGE') return store.get(key) || [];
    if (op === 'HMGET') return a.map(f => hashes.get(key)?.get(f) ?? null);
    throw Error(op);
  },
};
const id = n => n.toString(16).padStart(16, '0');
const rec = (n, extra = {}) => ({ id: id(n), at: nu, status: 'uitgezet', kaart: { richting: 'zoekt', titel: 'Kaart <' + n + '>' }, ...extra });
store.set('gw:lijst', [id(1), id(2), id(3), id(4), id(5), id(6)]);
for (const n of [1, 2, 3, 4, 6]) store.set('gw:k:' + id(n), rec(n));
store.set('gw:k:' + id(5), rec(5, { proef: true }));
store.set('gw:k:' + id(6), rec(6, { at: '2020-01-01T00:00:00.000Z' }));
const r = (n, actor) => ({ id: id(100 + n), at: nu, actor, kanaal: 'chat', dialoog: 1 });
store.set('gw:reacties:' + id(1), [r(1, 'persoon')]);
store.set('gw:reacties:' + id(2), [r(2, 'bedrijf')]);
store.set('gw:reacties:' + id(3), [r(3, 'agent')]);
const h = new Map([[id(101) + '|reactie', '1'], [id(101) + '|bekeken', '1'], [id(101) + '|eigenaar_resultaat', 'ja'], [id(102) + '|reactie', '1'], [id(102) + '|bekeken', '1']]);
hashes.set('gw:dialoog:v1:' + dag, h);
const c = await contactRegister(kv, { dagen: 14 });
assert.equal(c.gesprekken, 4, 'proef en oude kaart tellen niet');
assert.deepEqual(c.telling, { tweezijdig: 1, tweede_kant: 1, alleen_agent: 1, geen_reactie: 1 });
assert.equal(c.uniekeTweezijdigeContacten, 1);
assert.equal(c.reactiesVanMensen, 2);
const rij2 = c.rijen.find(x => x.id === id(2));
assert.equal(rij2.bewijs[0].bekeken, true); assert.deepEqual(rij2.bewijs[0].eigenaarTerug, []);
// Live: alleen de respondent schreef is niet tweezijdig; beide wel.
assert.equal(classificeer(rec(9), [r(9, 'persoon')], { [id(109)]: { live_bericht_respondent: '1' } }).stand, 'tweede_kant');
assert.equal(classificeer(rec(9), [r(9, 'persoon')], { [id(109)]: { live_bericht_respondent: '1', live_bericht_eigenaar: '1' } }).stand, 'tweezijdig');
// Een ongeldige beoordelingswaarde telt niet.
assert.equal(classificeer(rec(9), [r(9, 'persoon')], { [id(109)]: { eigenaar_resultaat: 'x' } }).stand, 'tweede_kant');
const html = contactHtml(c);
assert.match(html, /Unieke tweezijdige contacten<\/dt><dd>1/); assert.ok(!html.includes('Kaart <1>')); assert.ok(html.includes('Kaart &lt;1&gt;'));
assert.match(contactTekst(c), /1 tweezijdig, 1 alleen tweede kant, 1 alleen agent, 1 zonder reactie/);
const leeg = await contactRegister({ get: async () => null, mget: async () => [], raw: async () => [] });
assert.equal(leeg.gesprekken, 0); assert.match(contactHtml(leeg), /Geen bewaarde gesprekken/);
console.log('test-sealed-contactbewijs: ALLES OK');
