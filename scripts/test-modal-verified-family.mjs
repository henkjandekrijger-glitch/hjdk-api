// Isolate the learner from transports; test the actual module with only its three external I/O imports stubbed.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
let code=await readFile(new URL('../lib/modal.js',import.meta.url),'utf8');
code=code.replace("import { nieuwId, dag, laterAf } from './mensmeter.js';","const nieuwId=()=> '0'.repeat(12), dag=(i=0)=>new Date(Date.now()+i*864e5).toISOString().slice(0,10), laterAf=()=>{};").replace("import { soortPersoon, beta, uitkomst } from './wissel.js';","const soortPersoon=()=>'', beta=()=>.5, uitkomst=async()=>{};").replace("import { KEUZES as CHAT_KEUZES } from './kadolykeuzes.js';","const CHAT_KEUZES=[];");
const {checkModal,learningKey,modalUitkomst,modalTellers,modalStand,modalLeer,VERIFIED_OPTIN_FAMILY,VELDEN,EVENTS}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const since='2026-12-03T17:00:00.000Z',base={site:'ti-nederland',domeinen:['todayin.email'],uit:false,modus:'leer',catalogus:false,claude:false,armen:[{id:'geen',soort:'geen'},{id:'kort',soort:'email',doel:'eigen',titel:'Deze editie',knop:'Aanmelden'}]},old={...base,model:{arms:{}},leer:{'*':{kort:99}},momLeer:{exit:99}};
const next=checkModal({...base,metricFamily:VERIFIED_OPTIN_FAMILY,learningSince:since},old);assert.equal(next.ok,true);assert.equal(next.modal.model,undefined);assert.equal(next.modal.leer,undefined);assert.equal(next.modal.momLeer,undefined);assert.equal(next.modal.waarde.geverifieerd,100);for(const [k,v] of Object.entries(next.modal.waarde))if(k!=='geverifieerd')assert.equal(v,0);
assert(!EVENTS.includes('geverifieerd'));assert(VELDEN.includes('geverifieerd'));
const key=learningKey(next.modal),mid='a'.repeat(12),decision={modal:'ti-nederland',arm:'kort',mf:VERIFIED_OPTIN_FAMILY,mk:key,t:String(Date.now()),seg:'m-n'},calls=[];
const kv={raw:async a=>{calls.push(a);if(a[0]==='HGETALL')return decision;if(a[0]==='HSETNX')return 1;return 0;}};
assert.equal((await modalUitkomst(kv,mid,'geverifieerd')).ok,false);assert.equal(calls.filter(a=>a[0]==='HSETNX').length,0);
assert.equal((await modalUitkomst(kv,mid,'geverifieerd',true)).ok,true);assert(calls.some(a=>a[0]==='HINCRBY'&&a[1].endsWith(':'+key)&&a[2].endsWith('|geverifieerd')));
assert(modalTellers({...decision,mf:'',mk:''},mid,'bevestigd').every(c=>!c[1].endsWith(':'+key)));
decision.mf='';decision.mk='';calls.length=0;assert.equal((await modalUitkomst(kv,mid,'geverifieerd',true)).legacy,true);assert.equal(calls.filter(a=>a[0]==='HSETNX').length,0);
const learned={...next.modal,model:{arms:{kort:{mu:[]}},metricFamily:VERIFIED_OPTIN_FAMILY,learningSince:since},leer:{'*':{kort:80}}};assert(checkModal(learned,learned).modal.model);assert.equal(checkModal({...learned,learningSince:'2026-12-03T17:01:00Z'},learned).modal.model,undefined);
const requested=[];await modalStand({raw:async a=>{requested.push(a[1]);return null;}},next.modal,1);assert(requested.every(x=>x.endsWith(':'+key)));
// Legacy events cannot be borrowed by the verified family, even when their arm kinds match.
const today=new Date().toISOString().slice(0,10),legacy={...base,site:'legacy',taal:'nl'},defs=[next.modal,legacy];const rows=Array.from({length:35},(_,i)=>({mid:String(i).padStart(12,'0'),s:'legacy',a:'kort',ty:'email:eigen',x:Array(23).fill(0),t:Date.now()}));let stored;
const store={get:async k=>k==='mm:cmsites'?[]:defs.find(m=>'mm:modal:'+m.site===k),set:async(k,v)=>{if(k==='mm:modal:ti-nederland')stored=v;},raw:async a=>{if(a[0]==='SMEMBERS')return defs.map(m=>m.site);if(a[0]==='LLEN')return a[1].endsWith(today)?rows.length:0;if(a[0]==='LRANGE')return rows.map(r=>JSON.stringify(r));return [];}};
await modalLeer(store);assert(stored);assert.deepEqual(stored.model.pool,{});assert.equal(stored.model.metricFamily,VERIFIED_OPTIN_FAMILY);assert.equal(stored.momLeer,undefined);
console.log('Verified metric family: server trust, legacy isolation, counter epoch, reset, no legacy model/timing pool: ok');
