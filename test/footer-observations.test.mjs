import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {FOOTER_EVENTS,FOOTER_OBSERVATION_TTL,footerObservationContext,recordFooterObservation} from '../lib/footer-observations.js';
import {FOOTER_VERSION} from '../lib/project-footer.js';
class MemoryKV {
 constructor(){this.hashes=new Map();this.calls=[];}
 async raw(c){this.calls.push(c);const [op,key,field,value]=c;const hash=this.hashes.get(key)||{};
  if(op==='HGETALL')return Object.entries(hash).flat();
  if(op==='HSETNX'){if(Object.hasOwn(hash,field))return 0;hash[field]=String(value);this.hashes.set(key,hash);return 1;}
  if(op==='HINCRBY'){hash[field]=(Number(hash[field])||0)+Number(value);this.hashes.set(key,hash);return hash[field];}
  if(op==='EXPIRE')return 1;
  throw new Error('Unexpected '+op);
 }
}
const base={cid:'1234abcd',click:{pid:'existing-click',t:'1'},bron:'todayin.email',pagina:'/e/redactie/nederland',footerVersion:FOOTER_VERSION,soort:'footer_view',now:Date.parse('2026-12-03T19:00:00Z')};

test('context uses exact public whitelist, current release and observational events',()=>{
 assert.deepEqual(footerObservationContext(base),{projectId:'nederland',version:FOOTER_VERSION,event:'footer_view'});
 assert.equal(footerObservationContext({...base,pagina:'/e/t-energie'}).projectId,'energie');
 assert.equal(footerObservationContext({...base,bron:'www.curacao.day',pagina:'/de/agenda'}).projectId,'curacao');
 for(const change of [{bron:'not-ours.example'},{bron:'todayin.email:443'},{pagina:'//evil.example/'},{pagina:'/dashboard'},{pagina:'/checkout/order'},{pagina:'/surgery'},{pagina:'/private?email=someone@example.com'},{pagina:'/account/name'},{pagina:'/user/abcdef1234567890'},{footerVersion:'old-or-arbitrary'},{soort:'koop'}])assert.equal(footerObservationContext({...base,...change}),null,JSON.stringify(change));
});

test('known clicks get bounded daily counters and no raw path or identifier in aggregate',async()=>{
 const kv=new MemoryKV();const r=await recordFooterObservation(kv,base);
 assert.equal(r.ok,true);assert.equal(r.observatie,true);assert.equal(r.mensbewijs,'unknown');assert.equal(r.gekwalificeerdeUitkomst,'unknown');
 const daily=kv.hashes.get('mm:footer:2026-12-03');assert.equal(daily[`nederland|${FOOTER_VERSION}|footer_view|unknown`],1);
 assert.doesNotMatch(JSON.stringify(daily),/1234abcd|existing-click|redactie|email|pagina/);
 assert.ok(kv.calls.some(c=>c[0]==='EXPIRE'&&c[1]==='mm:footer:2026-12-03'&&c[2]===FOOTER_OBSERVATION_TTL));
 assert.equal(FOOTER_OBSERVATION_TTL,60*86400);
 assert.ok(kv.calls.every(c=>/^mm:(?:cid:1234abcd|footer:2026-12-03)$/.test(c[1])));
});

test('dedupe is per click, project, release and event rather than a global footer flag',async()=>{
 const kv=new MemoryKV();await recordFooterObservation(kv,base);
 assert.equal((await recordFooterObservation(kv,base)).dubbel,true);
 await recordFooterObservation(kv,{...base,pagina:'/e/redactie/amsterdam'});
 await recordFooterObservation(kv,{...base,soort:'footer_project'});
 const hash=kv.hashes.get('mm:footer:2026-12-03');assert.equal(Object.keys(hash).length,3);assert.ok(Object.values(hash).every(v=>v===1));
 assert.equal((await recordFooterObservation(kv,{...base,now:Date.parse('2026-12-04T19:00:00Z')})).dubbel,true);
});

test('existing u:echt proof is labeled explicitly and never promoted to a lead',async()=>{
 const kv=new MemoryKV();const r=await recordFooterObservation(kv,{...base,click:{pid:'existing-click','u:echt':'1'}});
 assert.equal(r.mensbewijs,'echt');assert.equal(r.gekwalificeerdeUitkomst,'unknown');
 assert.equal(kv.hashes.get('mm:footer:2026-12-03')[`nederland|${FOOTER_VERSION}|footer_view|echt`],1);
 assert.equal(FOOTER_EVENTS.includes('aanmelding'),false);assert.equal(FOOTER_EVENTS.includes('koop'),false);
});

test('unknown clicks or invalid/private contexts write nothing',async()=>{
 for(const change of [{click:null},{cid:'not-a-click'},{pagina:'/api/mm/dashboard'},{bron:'private.example'},{footerVersion:'arbitrary'}]){
  const kv=new MemoryKV();assert.equal((await recordFooterObservation(kv,{...base,...change})).ok,false);assert.equal(kv.calls.length,0);
 }
});

test('wissel routes footer events before global dedupe, shop learning and postbacks',async()=>{
 const source=fs.readFileSync(new URL('../lib/wissel.js',import.meta.url),'utf8');
 const start=source.indexOf('export async function uitkomst('),end=source.indexOf('\n//',start+40);
 // Only evaluate the real function's prefix up to the existing global dedupe;
 // every non-footer path is deliberately trapped rather than emulated here.
 const stop=source.indexOf('  // eenmaal per klik en soort',start);
 const fn=source.slice(start,stop).replace('export async function','async function')+"\nthrow new Error('non-footer branch reached');\n}";
 let called=0;const context=vm.createContext({FOOTER_EVENTS,UITKOMSTEN:['echt','actie','aanmelding','koop'],LAADSOORTEN:FOOTER_EVENTS,paren:h=>Array.isArray(h)?Array.from({length:h.length/2},(_,i)=>[h[2*i],h[2*i+1]]):Object.entries(h||{}),recordFooterObservation:async(kv,params)=>{called++;return recordFooterObservation(kv,params);}});
 vm.runInContext(fn+'\nthis.run=uitkomst;',context);
 const kv=new MemoryKV();kv.hashes.set('mm:cid:'+base.cid,{pid:'existing-click',shop:'native-shop','u:echt':'1'});
 const r=await context.run(kv,base);assert.equal(r.ok,true);assert.equal(called,1);
 assert.ok(kv.calls.every(c=>!/^mm:(?:zu|p|w|cu):/.test(c[1])));assert.equal(kv.hashes.get('mm:cid:'+base.cid)['u:footer_view'],undefined);
});

test('existing CM client adds only path and release for footer observations',()=>{
 const source=fs.readFileSync(new URL('../fn/mm.js',import.meta.url),'utf8');
 const start=source.indexOf('var gehad={};W.mmUitkomst=function'),stop=source.indexOf('W.mmKlikId=c;',start);
 const calls=[];const foot={getAttribute:()=>FOOTER_VERSION};
 const context=vm.createContext({W:{},D:{querySelector:()=>foot},c:base.cid,location:{host:base.bron,pathname:base.pagina,search:'?private=not-sent',hash:'#not-sent'},navigator:{sendBeacon:(url,body)=>{calls.push({url,body});return true;}},fetch(){throw new Error('unexpected fallback');},Blob:class {constructor(parts){this.text=parts.join('');}}});
 vm.runInContext(source.slice(start,stop),context);context.W.mmUitkomst('footer_view');context.W.mmUitkomst('echt');
 assert.equal(calls.length,2);const footer=JSON.parse(calls[0].body.text||calls[0].body),normal=JSON.parse(calls[1].body.text||calls[1].body);
 assert.equal(footer.pagina,base.pagina);assert.equal(footer.footerVersion,FOOTER_VERSION);assert.equal(normal.pagina,undefined);assert.equal(normal.footerVersion,undefined);
 assert.doesNotMatch(JSON.stringify(footer),/private=|not-sent|search|hash/);
});
