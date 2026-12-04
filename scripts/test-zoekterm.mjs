// Test lib/zoekterm.js (OnO ivzsia): normaliseren, aanbod per term, overzicht van termen zonder resultaat, controle van de synoniemenlijst.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { norm, leesLijst, aanbod, regelVoor, overzicht, regelsControle } from '../lib/zoekterm.js';
const syn = JSON.parse(readFileSync(new URL('../kadoly/zoeksynoniemen.json', import.meta.url), 'utf8'));
assert.equal(norm('  Kookboekrek!! '), 'kookboekrek');
assert.equal(norm('Café  Crème'), 'cafe creme');
const l = leesLijst({ items: [{ term: 'Noodpakket', count: 3, results: 0 }, { term: 'kaarsen', count: 9, results: 14 }, { q: 'adventskalender', n: 5 }, { term: '' }] });
assert.equal(l.length, 3); assert.equal(l[0].t, 'noodpakket'); assert.equal(l[1].r, 14); assert.equal(l[2].r, null);
assert.deepEqual(leesLijst([{ term: 'x y', count: 1, results: 0 }])[0], { t: 'x y', n: 1, r: 0 });
assert.deepEqual(leesLijst(null), []);
const items = [
  { id: 'a', t: 'Vilt Kerstboom Adventskalender Groen', vr: false },
  { id: 'b', t: 'Rustieke Metalen Kroon Teelichthouder voor Advent Decor', vr: true },
  { id: 'c', t: 'Geurkaars Vanille', b: 'Soeji', c: 'Kaarsen', vr: true },
];
assert.equal(aanbod(items, 'adventskalender').alle, 0, 'uitverkocht telt niet');
assert.equal(aanbod(items, 'advent').alle, 1);
assert.equal(aanbod(items, 'kaarsen').alle, 1, 'categorie telt mee');
assert.equal(aanbod(items, 'kookboekrek').deel, 0);
assert.equal(aanbod(items, 'a').alle, 0, 'te korte woorden tellen niet');
assert.equal(regelVoor(syn, 'Kookboekenrek').term, 'kookboekrek');
assert.equal(regelVoor(syn, 'tuinstoel'), null);
const lNeg = leesLijst([{ term: 'henkjan', count: 3, results: 0 }, { term: 'scheerspullen', count: 2, results: 0 }]);
const oNeg = overzicht(lNeg, [{ id: 's', t: 'Bamboe Scheerset', vr: true }], syn);
assert.deepEqual(oNeg.nul.map(r => r.term), ['scheerspullen'], 'testterm telt niet als gat');
assert.equal(oNeg.nul[0].gedekt, true);
const o = overzicht(l, items, syn);
assert.equal(o.termen, 3); assert.equal(o.zoekacties, 17);
const nul = o.nul.map(r => r.term);
assert.deepEqual(nul.sort(), ['adventskalender', 'noodpakket'], 'resultaten 0 of onbekend zonder aanbod');
assert.equal(o.zoekactiesZonderResultaat, 8); assert.equal(o.aandeelZonderResultaat, 47.1);
assert.equal(o.nul.find(r => r.term === 'noodpakket').aanbodGat, true);
assert.equal(o.nul.find(r => r.term === 'adventskalender').gedekt, true, 'synoniem zoek geeft dekking');
assert.equal(o.nul.find(r => r.term === 'noodpakket').gedekt, false, 'zonder zoek, link of categorie geen dekking');
const c = regelsControle(syn, items);
assert.equal(c.find(r => r.term === 'adventskalender').werkt, true);
assert.equal(c.find(r => r.term === 'kookboekrek').werkt, false, 'synoniem zonder aanbod werkt niet');
assert.equal(overzicht(null, items, syn).termen, 0);
console.log('test-zoekterm ok');
