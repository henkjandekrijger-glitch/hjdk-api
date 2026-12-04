import test from 'node:test';
import assert from 'node:assert/strict';
import {CAPTURE_EDITIONS,validateCaptureReceipt,captureConfigDrafts,confirmTodayinOptin} from '../lib/todayin-capture.js';
const now=Date.parse('2026-12-04T22:35:00Z');
test('all configured editorial receipts retain exact edition, language and trusted-provider binding',async()=>{
 for(const p of CAPTURE_EDITIONS.filter(e=>e.sites[0].startsWith('ti-'))){
  const event={ok:true,site:p.sites[0],edition:p.id,lang:p.lang,mid:'',arm:'',event:'confirmed',eventId:'a'.repeat(32),cohortAt:'2026-12-04T22:00:00Z',confirmedAt:'2026-12-04T22:20:00Z',stoppedAt:null,verifiedBy:'email-token'};
  assert.ok(validateCaptureReceipt(event,now));assert.equal(validateCaptureReceipt({...event,lang:p.lang==='en'?'nl':'en'},now),null);assert.equal(validateCaptureReceipt({...event,verifiedBy:'browser'},now),null);assert.equal(validateCaptureReceipt({...event,email:'fixture@example.invalid'},now),null);
  const calls=[],writes=[];const r=await confirmTodayinOptin({kv:{raw:async args=>(writes.push(args),1)},method:'POST',body:{receipt:'b'.repeat(48)},now,fetcher:async(url,options)=>(calls.push({url,options}),{ok:true,text:async()=>JSON.stringify(event)}),modalUitkomst:async()=>{throw Error('No invented decision')}});
  assert.equal(r.status,200);assert.equal(r.body.site,p.sites[0]);assert.equal(calls[0].url,'https://todayin.email/api/ti?captureReceipt='+'b'.repeat(48));assert.equal(calls[0].options.redirect,'error');assert.equal(writes.filter(a=>a[0]==='EVAL').length,1);
 }
 const draft=captureConfigDrafts().find(d=>d.site==='ti-music-uk');assert.equal(draft.taal,'en');assert.equal(draft.claude,false);assert.equal(draft.waarde.aanmelding,0);assert.equal(draft.waarde.geverifieerd,100);
});
