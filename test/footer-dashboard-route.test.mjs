import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../fn/mm.js',import.meta.url),'utf8');
const dashboard=source.indexOf("if (op === 'dashboard')");
const route=source.indexOf("      if (q('vorm') === 'footer')",dashboard);
const gate=source.lastIndexOf("      if (!beschermd(req)) return res.status(403).send('alleen via de beschermde vercel.app-host');",route);
const stop=source.indexOf("      const D = await import('../lib/dashboard.js'); res.setHeader('cache-control', 'no-store');",route);
function fixture(allowed,query){
 const calls=[],headers={},res={statusCode:200,status(v){this.statusCode=v;return this;},setHeader(k,v){headers[k]=v;},send(body){this.body=body;return this;},json(body){this.body=body;return this;}};
 const F={readFooterMonitor:async kv=>{calls.push(['read',kv]);return {checkedAt:'actual-stored-proof'};},footerRound:async(kv,options)=>{calls.push(['run',kv,options]);return {ok:true,checked:true};}};
 const context=vm.createContext({F,req:{method:'GET'},res,kv:'existing-kv',q:k=>query[k],beschermd:()=>allowed});
 vm.runInContext('(async()=>{'+source.slice(gate,stop).replace("await import('../lib/footer-monitor.js')",'globalThis.F')+'})()',context);
 return {calls,headers,res,context};
}
test('new footer route is behind the unchanged existing protected-host gate',async()=>{
 assert.ok(dashboard>=0&&gate>dashboard&&route>gate&&stop>route);
 for(const query of [{vorm:'footer'},{vorm:'footer',nu:'1',hertest:'1'}]){
  const f=fixture(false,query);await new Promise(r=>setImmediate(r));assert.equal(f.res.statusCode,403);assert.equal(f.calls.length,0);
 }
});
test('default and hertest-only requests read stored evidence without running a round',async()=>{
 for(const query of [{vorm:'footer'},{vorm:'footer',hertest:'1'}]){
  const f=fixture(true,query);await new Promise(r=>setImmediate(r));assert.equal(f.res.statusCode,200);assert.equal(f.calls.length,1);assert.equal(f.calls[0][0],'read');assert.equal(f.res.body.report.checkedAt,'actual-stored-proof');assert.equal(f.headers['cache-control'],'private, no-store');assert.equal(f.headers['x-robots-tag'],'noindex, nofollow');
 }
});
test('only explicit nu=1 runs the bounded existing round, with force only for hertest=1',async()=>{
 for(const force of [false,true]){
  const f=fixture(true,{vorm:'footer',nu:'1',...(force?{hertest:'1'}:{})});await new Promise(r=>setImmediate(r));assert.equal(f.calls.length,1);assert.equal(f.calls[0][0],'run');assert.equal(f.calls[0][1],'existing-kv');assert.equal(f.calls[0][2].force,force);assert.equal(f.res.body.ok,true);
 }
});
test('the existing allowlist records only the two explicitly approved new aliases',()=>{
 const list=JSON.parse(fs.readFileSync(new URL('../data/hnkjn-routes.json',import.meta.url),'utf8'));
 const old=['/news','/','/ai','/tekst','/verder','/c/:id([a-z0-9-]{2,30})','/dashboard','/ono','/:project([a-z0-9-]{2,20})','/:pad((?!news/gedeeld/).*)','/news/gedeeld/:token'];
 assert.deepEqual(list.routes.filter(x=>!old.includes(x)),['/projecten','/projecten/catalogus.json']);
 assert.match(list.uitleg,/expliciet akkoord/);assert.match(list.uitleg,/3 dec 2026/);assert.match(list.uitleg,/adsfair\.xyz\/projecten/);
});
