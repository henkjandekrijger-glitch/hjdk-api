import assert from 'node:assert/strict';
import { confirmTodayinOptin,validateCaptureReceipt,captureConfigDrafts,CAPTURE_EDITIONS } from '../lib/todayin-capture.js';
const now=Date.parse('2026-12-03T18:00:00Z'),receipt='a'.repeat(48),eventId='b'.repeat(32),mid='c'.repeat(12);
const base={ok:true,site:'ti-nederland',edition:'nederland',lang:'nl',eventId,event:'requested',verifiedBy:'stored',cohortAt:'2026-12-03T16:00:00Z',mid,arm:'kort'};
function setup(value=base){const seen=new Set(),counts=new Map(),outcomes=new Set(),requests=[];const kv={raw:async a=>{if(a[0]==='HGETALL')return ['modal','ti-nederland','arm','kort'];if(a[0]==='EVAL'){const key=a[3];if(seen.has(key))return 0;seen.add(key);counts.set(a[4]+'|'+a[9],(counts.get(a[4]+'|'+a[9])||0)+1);return 1}throw Error(a[0])}};return {kv,counts,requests,outcomes,fetcher:async(url,opt)=>{requests.push([url,opt]);return new Response(JSON.stringify(value))},modalUitkomst:async(k,m,e,verified)=>{outcomes.add(m+'|'+e+'|'+verified);return {ok:true}}};}
let x=setup();let call=()=>confirmTodayinOptin({...x,method:'POST',body:{receipt},now});
assert.equal((await call()).status,200);assert.equal((await call()).body.dubbel,true);assert.equal(x.counts.size,1);assert.equal(x.outcomes.has(mid+'|aanmelding|false'),true);
assert.equal(x.requests[0][0],'https://todayin.email/api/ti?captureReceipt='+receipt);assert.equal(x.requests[0][1].redirect,'error');
x=setup({...base,event:'confirmed',verifiedBy:'email-token',confirmedAt:'2026-12-03T17:00:00Z'});call=()=>confirmTodayinOptin({...x,method:'POST',body:{receipt},now});
assert.equal((await call()).body.attributed,true);assert.equal((await call()).body.dubbel,true);assert.equal(x.outcomes.has(mid+'|geverifieerd|true'),true);
x=setup({...base,mid:'',arm:''});assert.equal((await confirmTodayinOptin({...x,method:'POST',body:{receipt},now})).body.attributed,false);assert.equal(x.outcomes.size,0);
x=setup();x.kv.raw=async()=>['modal','ti-amsterdam','arm','kort'];assert.equal((await confirmTodayinOptin({...x,method:'POST',body:{receipt},now})).status,404);
for(const bad of [{site:'ti-amsterdam'},{verifiedBy:'pixel'},{event:'confirmed'},{cohortAt:'2027-01-01T00:00:00Z'},{email:'private@example.org'}])assert.equal(validateCaptureReceipt({...base,...bad},now),null);
assert.equal((await confirmTodayinOptin({...setup(),method:'GET',body:{receipt},now})).status,405);
assert.equal((await confirmTodayinOptin({...setup(),method:'POST',body:{receipt,email:'x@y.z'},now})).status,400);
assert.equal((await confirmTodayinOptin({...setup(),method:'POST',body:{receipt,provider:'https://evil.example'},now})).status,400);
assert.equal(CAPTURE_EDITIONS.length,7);assert.equal(captureConfigDrafts().length,4);for(const d of captureConfigDrafts()){assert.equal(d.controle,.1);assert.equal(d.waarde.aanmelding,0);assert.equal(d.waarde.bevestigd,0);assert.equal(d.waarde.geverifieerd,100);assert.equal(d.claude,false);assert(d.armen.some(a=>a.soort==='geen'));}
console.log('Todayin receipt validation, exact origin, edition/arm binding, idempotency, confirmation-only reward and 7-edition drafts: ok');
