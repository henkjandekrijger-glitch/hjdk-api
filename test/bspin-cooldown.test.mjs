import test from 'node:test';
import assert from 'node:assert/strict';
import { boekenInAfkoeling, pinPlan, pinLijst, pinProviderbewijs, KADOLY_ACCOUNT, HAKEN } from '../lib/bspin.js';
const nu = Date.parse('2026-11-26T12:00:00Z');
const alles = [...new Set(HAKEN.flatMap(h => h.boeken))];
const a = 'B0B5KV79N1';
test('een leeg kandidatenveld valt nooit terug op uitgesloten boeken', () => {
  assert.deepEqual(pinPlan({}, { gisteren: alles, nu, rnd: () => 0 }), []);
});
test('dezelfde ASIN verschijnt niet via twee haken in dezelfde batch', () => {
  const pins = pinPlan({ 'lc-jaar': { klik: 100 }, 'lc-66': { klik: 100 }, 'lc-stappen': { klik: 100 } }, { aantal: 8, nu, rnd: () => 0 });
  assert.ok(pins.length > 0);
  assert.equal(new Set(pins.map(p => p.a)).size, pins.length);
});
test('ook een product van 13 dagen geleden blijft uitgesloten', () => {
  const log = [{ a, t: '2026-11-13T12:00:00Z' }];
  assert.ok(boekenInAfkoeling(log, nu).has(a));
  assert.ok(!pinPlan({ 'enoch-wat': { klik: 99999 } }, { log, nu, rnd: () => 0 }).some(p => p.a === a));
});
test('exact 14 dagen oud is weer beschikbaar; één milliseconde jonger niet', () => {
  assert.ok(!boekenInAfkoeling([{ a, t: '2026-11-12T12:00:00Z' }], nu).has(a));
  assert.ok(boekenInAfkoeling([{ a, t: '2026-11-12T12:00:00.001Z' }], nu).has(a));
});
test('ongeldige of toekomstige registratietijd geeft geen vrije capaciteit', () => {
  for (const t of [null, '', 'onbekend', '2026-12-01T12:00:00Z']) assert.ok(boekenInAfkoeling([{ a, t }], nu).has(a));
});
test('één recente registratie houdt een product tegen ondanks oudere registratie', () => {
  assert.ok(boekenInAfkoeling([{ a, t: '2026-10-01T00:00:00Z' }, { a, t: '2026-11-25T00:00:00Z' }], nu).has(a));
});
test('alle geregistreerde producten in cooldown betekent een kleiner of leeg plan', () => {
  assert.deepEqual(pinPlan({}, { log: alles.map(a => ({ a, t: '2026-11-25T00:00:00Z' })), nu, aantal: 8, rnd: () => 0 }), []);
});
test('plan behoudt accountbestemmingen, UTM en maximaal twee pins per bord', () => {
  const pins = pinPlan({}, { aantal: 8, nu, rnd: () => 0 });
  const perBord = {};
  for (const p of pins) { assert.ok(/^https:\/\/(stockingbooks.com)\//.test(p.link)); assert.equal(new URL(p.link).searchParams.get('utm_content'), p.id); assert.ok(p.id.startsWith('20261126-')); perBord[p.bord] = (perBord[p.bord] || 0) + 1; }
  assert.ok(Object.values(perBord).every(n => n <= 2));
});
test('ongeldige historie of meettijd wordt geweigerd', () => {
  assert.throws(() => boekenInAfkoeling({}, nu), /ongeldige/);
  assert.throws(() => boekenInAfkoeling([], NaN), /ongeldige/);
});

import { readFileSync } from 'node:fs';
const handlerSource = readFileSync(new URL('../fn/bs.js', import.meta.url), 'utf8');
const route = handlerSource.slice(handlerSource.indexOf("  if (op === 'pinplan' || op === 'pinstand')"), handlerSource.indexOf("  if (op === 'pinlog' || op === 'pinuitkomst')"));
const runRoute = new Function('kv','op','stuur','res','q','PIN_ACCOUNT','HAKEN','pinPlan', 'return (async () => {' + route + '})()');
const respond = (res,status,type,body) => ({ status, body: JSON.parse(body) });
test('bestaand pinplan-eindpunt geeft 503 als historie niet leesbaar is', async () => {
  let called = false;
  const kv = { get: async key => { if (key === 'bs:pinlog') throw Error('offline'); return {}; } };
  const r = await runRoute(kv,'pinplan',respond,{},new URLSearchParams(),'account',HAKEN,() => { called = true; });
  assert.equal(r.status,503); assert.equal(called,false); assert.equal(r.body.ok,false);
});
test('bestaand pinplan-eindpunt geeft 503 voor corrupte historie', async () => {
  for (const missing of [null, {}]) {
    const kv = { get: async () => missing };
    const r = await runRoute(kv,'pinplan',respond,{},new URLSearchParams(),'account',HAKEN,() => assert.fail('geen kandidaten'));
    assert.equal(r.status,503);
  }
});
test('route geeft de volledige gedeelde historie aan de selectie en reserveert niets', async () => {
  const history = [{ a, t:'2026-11-13T12:00:00Z' }];
  const kv = { get: async key => key === 'bs:pinlog' ? history : {} };
  let passed;
  const r = await runRoute(kv,'pinplan',respond,{},new URLSearchParams('n=3'),'account',HAKEN,(stand,opts) => { passed=opts; return []; });
  assert.equal(r.status,200); assert.deepEqual(passed.log,history); assert.equal(passed.aantal,3);
  assert.equal(r.body.controle.afkoeldagen,14); assert.equal(r.body.controle.reservering,false);
});
test('schakelaar: vlag uit = plan zoals nu, vlag aan = geen boekpins meer naar het Kadoly-account', async () => {
  assert.ok(pinPlan({}, { nu, rnd: () => 0 }).length > 0);
  assert.deepEqual(pinPlan({}, { nu, rnd: () => 0, uit: false }), pinPlan({}, { nu, rnd: () => 0 }));
  assert.deepEqual(pinPlan({}, { nu, rnd: () => 0, uit: true }), []);
  const kv = { get: async key => key === 'bs:pinuit' ? { t: 'x' } : key === 'bs:pinlog' ? [] : {} };
  const r = await runRoute(kv, 'pinplan', respond, {}, new URLSearchParams(), 'account', HAKEN, (s, o) => pinPlan(s, o));
  assert.deepEqual(r.body.pins, []); assert.equal(r.body.boekpinsUit, true);
  const kv2 = { get: async key => key === 'bs:pinlog' ? [] : {} };
  const r2 = await runRoute(kv2, 'pinplan', respond, {}, new URLSearchParams(), 'account', HAKEN, (s, o) => pinPlan(s, o));
  assert.equal(r2.body.boekpinsUit, false); assert.ok(r2.body.pins.length > 0);
});

test('pinlogboek bewijst geen publicatie, ook niet met een Zernio-ID of een oude datum', () => {
 const log = [{id:'oud',post:'p-oud',a:'B0DNQDHQ7X',haak:'we-ruzie',t:'2026-11-01T10:00:00Z'}, {id:'gepland',post:'p-nieuw',a:'B0DNQDHQ7X',haak:'we-ruzie',t:'2026-12-04T05:41:00Z'}];
 const r=pinLijst(log);
 assert.equal(r.length,2);
 for(const x of r){assert.match(x.status,/^onbekend/);assert.equal(x.statusBron,'alleen pinlogboek');}
 const provider=pinLijst(log,{'p-oud':'published','p-nieuw':'scheduled'});
 assert.equal(provider.find(x=>x.id==='oud').status,'published');
 assert.equal(provider.find(x=>x.id==='gepland').status,'scheduled');
 assert.ok(provider.every(x=>x.statusBron==='aangeleverde providerstatus'));
 // Eigen boekenaccount sinds 4 dec 2026: regels met acc van @stockingbooks horen niet in de Kadoly-lijst.
 assert.equal(pinLijst([{id:'sb',haak:HAKEN[0].id,a:HAKEN[0].boeken[0],acc:'6b12d08096f4275e42744f6a',t:'2026-12-05T12:00:00Z'}]).length,0);
 assert.equal(log[0].id,'oud');assert.equal(Object.hasOwn(log[0],'status'),false);
});

const statusRoute = handlerSource.slice(handlerSource.indexOf("  if (op === 'pinlog' || op === 'pinuitkomst')"), handlerSource.indexOf('  // Schakelaar boekpins'));
const runStatus = new Function('kv','op','stuur','res','q','req','beschermd','pinProviderbewijs','haakVan','vind','PIN_ACCOUNT', 'return (async () => {' + statusRoute + '})()');
const receiptPin = () => ({ id:'test', post:'post-1', a:'B0DNQDHQ7X', haak:'we-ruzie', t:'2026-12-04T05:41:00Z', m:{klik:4,saves:2,imp:70} });
const receipt = (extra={}) => ({ id:'test', post:'post-1', acc:KADOLY_ACCOUNT, status:'published', gezien:'2026-12-04T17:40:00.000Z', url:'https://www.pinterest.com/pin/123456789/', ...extra });
function statusDb(conflict=false) {
 const db={ 'bs:pinlog':JSON.stringify([receiptPin(),{id:'other',post:'post-2'}]), 'bs:pinstand':{ 'we-ruzie':{klik:4,saves:2,imp:70} } };
 return {db, get:async k=>structuredClone(typeof db[k]==='string'?JSON.parse(db[k]):db[k]), set:async(k,v)=>{db[k]=JSON.stringify(v);}, raw:async a=>{
  if(a[0]==='GET') return db[a[1]];
  if(a[0]==='EVAL'){if(conflict||db[a[3]]!==a[4]) return 0; db[a[3]]=a[5]; return 1;}
  assert.fail('onverwachte schrijfopdracht');
 }};
}
const saveStatus = (kv, data=receipt(), allowed=true) => runStatus(kv,'pinuitkomst',respond,{},new URLSearchParams(data),{},()=>allowed,pinProviderbewijs,()=>true,()=>true,'new-account');
test('providerbewijs bewaart cijfers, andere pins en pinstand; herhaling is idempotent', async()=>{
 const kv=statusDb(), before=structuredClone(kv.db['bs:pinstand']);
 const r=await saveStatus(kv); assert.equal(r.status,200);
 const log=JSON.parse(kv.db['bs:pinlog']); assert.deepEqual(log[0].m,receiptPin().m); assert.deepEqual(log[1],{id:'other',post:'post-2'}); assert.deepEqual(kv.db['bs:pinstand'],before);
 const p=pinLijst(log).find(p=>p.id==='test'); assert.equal(p.status,'published'); assert.equal(p.statusGezien,receipt().gezien); assert.equal(p.publicatieLink,receipt().url); assert.match(p.statusBron,/gedateerde waarneming/);
 const repeat=await saveStatus(kv); assert.equal(repeat.body.ongewijzigd,true);
});
test('bescherming en gelijktijdige schrijver: geen stille overschrijving',async()=>{
 const kv=statusDb(); assert.equal((await saveStatus(kv,receipt(),false)).status,403);
 assert.equal((await saveStatus(statusDb(true))).status,409);
 assert.equal(JSON.parse(kv.db['bs:pinlog'])[0].provider,undefined);
});
test('verkeerde identiteit, link, status of meettijd worden geweigerd',async()=>{
 const pin=receiptPin(), now=Date.parse('2026-12-04T18:00:00Z');
 for(const extra of [{post:'ander'},{acc:'new-account'},{url:'https://evil.example/pin/1/'},{status:'scheduled'},{status:'unknown'},{gezien:'geen-datum'},{gezien:'2026-12-04T19:00:00Z'}]) assert.throws(()=>pinProviderbewijs(pin,receipt(extra),now));
 pin.provider=pinProviderbewijs(pin,receipt(),now);
 assert.throws(()=>pinProviderbewijs(pin,receipt({gezien:'2026-12-04T17:39:00Z'}),now));
 const planned=pinProviderbewijs(receiptPin(),receipt({status:'scheduled',url:''}),now); assert.equal(planned.status,'scheduled'); assert.equal(planned.url,'');
});
test('nieuwere waarneming bewaart de eerdere status als historie',async()=>{
 const kv=statusDb(); await saveStatus(kv,receipt({status:'scheduled',url:''}));
 await saveStatus(kv,receipt({gezien:'2026-12-04T17:41:00.000Z'}));
 const p=JSON.parse(kv.db['bs:pinlog'])[0]; assert.equal(p.provider.status,'published'); assert.equal(p.providerHistorie[0].status,'scheduled');
});
test('bestaande cijferuitkomst blijft werken zonder statusveld',async()=>{
 const kv=statusDb();const r=await saveStatus(kv,{id:'test',klik:'5',saves:'3',imp:'80'});
 assert.equal(r.status,200);assert.deepEqual(JSON.parse(kv.db['bs:pinlog'])[0].m,{klik:5,saves:3,imp:80});
});
