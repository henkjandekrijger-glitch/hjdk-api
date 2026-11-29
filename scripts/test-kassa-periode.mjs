import test from 'node:test';
import assert from 'node:assert/strict';
import { kassaPeriode } from '../lib/kassa-periode.js';
import fs from 'node:fs';
import vm from 'node:vm';
const nu = Date.parse('2026-11-29T17:46:00Z');
test('oude verlopen bestellingen verdwijnen uit de gekozen zeven dagen', () => {
  const r = kassaPeriode([{ created_at:'2026-11-10T19:00:00Z',status:'expired' },{ created_at:'2026-11-25T07:27:54Z',status:'paid' },{ created_at:'2026-11-29T16:52:25Z',status:'paid' }],7,nu);
  assert.equal(r.orders.length,2); assert.equal(r.selectie.buitenPeriode,1);
  assert.equal(r.periode.van,'2026-11-23T00:00:00.000Z');
});
test('UTC-grens en de huidige open dag hebben dezelfde afbakening als dagtellers', () => {
  const at=['2026-11-22T23:59:59Z','2026-11-23T00:00:00Z','2026-11-29T17:46:00Z','2026-11-29T17:46:01Z'];
  assert.deepEqual(kassaPeriode(at.map(created_at=>({created_at})),7,nu).orders.map(x=>x.created_at),at.slice(1,3));
});
test('betaaldatum vervangt geen ontbrekende aanmaaktijd of verandert de cohort niet', () => {
  const r=kassaPeriode([{created_at:'2026-11-01T12:00:00Z',paid_at:'2026-11-29T12:00:00Z'},{paid_at:'2026-11-29T12:00:00Z'},{created_at:'ongeldig'},{}],7,nu);
  assert.equal(r.orders.length,0);assert.equal(r.selectie.onbekendeDatum,3);assert.equal(r.selectie.buitenPeriode,1);
});
test('tijdzone-offsets worden op dezelfde UTC-aanmaaktijd geselecteerd', () => {
  assert.equal(kassaPeriode([{created_at:'2026-11-22T20:00:00-04:00'}],7,nu).orders.length,1);
});
test('een groter venster kan historie lezen; bestaande ordervelden blijven intact', () => {
  const old={created_at:'2026-11-10T12:00:00Z',status:'expired',hj:'test'};
  assert.equal(kassaPeriode([old],28,nu).orders[0],old);
  assert.equal(kassaPeriode([old],1,nu).orders.length,0);
});
test('afkappen en onbekende tijd blijven expliciet', () => {
  assert.equal(kassaPeriode(Array.from({length:201},()=>({created_at:'2026-11-29T12:00:00Z'})),7,nu).selectie.afgekapt,true);
  assert.throws(()=>kassaPeriode([],7,NaN));
});
test('de echte kassalek-route past de selectie toe vóór telling en herkomstlookup', async () => {
  const src=fs.readFileSync(new URL('../fn/shop.js',import.meta.url),'utf8');
  const code=src.slice(src.indexOf("    if (op === 'kassalek')"),src.indexOf("    if (op === 'whlead')"));
  const orders=[{created_at:'2026-11-10T19:00:00Z',status:'expired',payment_method:'paypal'},
    {created_at:'2026-11-25T07:27:54Z',status:'paid',amount:69.95,payment_method:'ideal'},
    {created_at:'2026-11-29T16:52:25Z',status:'paid',amount:75.6,payment_method:'ideal'}];
  let result,lookups=0; class Clock extends Date { static now(){return nu;} }
  const context={op:'kassalek',req:{headers:{host:'hjdk-api-henq.vercel.app'}},url:new URL('https://hjdk-api-henq.vercel.app/api/shop?op=kassalek&dagen=7'),
    Date:Clock,kassaPeriode,GEDRAG:{},SHOP:'https://kadoly.com',shopKop:()=>({}),AbortSignal,fetch:async()=>({ok:true,json:async()=>({orders})}),
    dagTotaal:async()=>({}),num:x=>Number(x)||0,kv:{get:async()=>null},K:{rec:x=>x},
    gebruikerVan:()=>({}),cmZoek:async()=>'',bronVan:async()=>{lookups++;return {bron:'onbekend'};},
    res:{setHeader(){},status(n){assert.equal(n,200);return this;},json(x){result=x;return x;}}};
  await vm.runInNewContext('(async()=>{'+code+'})()',context);
  assert.equal(result.bestellingen.totaal,2);
  assert.equal(result.bestellingen.perNet.geen.verlopen,0);
  assert.equal(result.orderselectie.buitenPeriode,1);
  assert.equal(result.periode.van,'2026-11-23T00:00:00.000Z');
  assert.equal(lookups,2);
});
