import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogusItems,catalogusInhoud,normaliseerGidsProduct} from '../lib/gids-catalogus.js';
const options={rubriek:c=>({id:c||'overig',naam:c||'Overig'}),soort:s=>s||'Overig',prijs:()=> '€20,00',bezorgdag:()=> 'Niet opgegeven',koopcheck:()=> ''};
test('compleet aanbod bewaart oude en c2b-producten; geen dubbele of uitverkochte regels',()=>{
 const items=[{id:'oc_1',t:'Oud product',c:'keuken',l:1},{id:'c2b_2',t:'Ander product',c:'wonen'},{id:'oc_1',t:'Oud product bijgewerkt',c:'keuken'},{id:'oc_3',t:'Uitverkocht',vr:false}];
 assert.equal(catalogusItems(items).length,2);const r=catalogusInhoud(items,options);assert.equal((r.html.match(/<tr id="product-/g)||[]).length,2);assert.ok(r.html.includes('/naar/c2b_2'));assert.ok(r.html.includes('Oud product bijgewerkt'));assert.ok(!r.html.includes('Uitverkocht'));assert.deepEqual(r.lijst.map(i=>i.id),[...r.html.matchAll(/<tr id="product-([^"]+)/g)].map(m=>m[1]));assert.ok(r.html.includes('Nog geen externe koopcheck'));
});
test('inhoud blijft compleet boven 2000 items en HTML ontsnapt invoer',()=>{
 const list=Array.from({length:4081},(_,n)=>({id:'oc_'+n,t:n===0?'<script>voorbeeld</script>':'Product '+n,c:'keuken'}));
 const r=catalogusInhoud(list,options);assert.equal(r.lijst.length,4081);assert.equal((r.html.match(/<tr id="product-/g)||[]).length,4081);assert.ok(r.html.includes('&lt;script&gt;'));assert.ok(!r.html.includes('<script>voorbeeld'));
 assert.ok(Buffer.byteLength(r.html)<4_000_000);
});

test('de zes gecontroleerde lampen staan eenmaal onder verlichting met hun catalogusvelden', () => {
 const varianten = [
  ['dp_3088', 'Torin 1 Wit'], ['dp_2864', 'Kido K1 Zwart'], ['dp_3069', 'Fit 1 Zwart/Grafiet'],
  ['dp_2417', 'Halo 2 Zwart'], ['dp_2457', 'ZEN 3 WIT'], ['dp_1790', 'Idee 4 Zwart'],
 ];
 const bron = varianten.map(([id, t]) => ({id, t, b:'Emibig', c:'wonen', s:id==='dp_2864'?'muur':'overig', p:73, lt:4, vr:true}));
 const items = bron.map(normaliseerGidsProduct);
 for (const [k, item] of items.entries()) {
  assert.deepEqual(item, {...bron[k], s:'verlichting', bronRubriek:{c:'wonen', s:bron[k].s}});
  assert.equal(normaliseerGidsProduct(item), item);
 }
 const ongecontroleerd = {id:'dp_9999', t:'Fit 9', c:'wonen', s:'overig'};
 assert.equal(normaliseerGidsProduct(ongecontroleerd), ongecontroleerd);
 const resultaat = catalogusInhoud([...items, ...items], options);
 assert.equal(resultaat.lijst.length, varianten.length);
 assert.equal((resultaat.html.match(/· verlichting/g)||[]).length, varianten.length);
});
