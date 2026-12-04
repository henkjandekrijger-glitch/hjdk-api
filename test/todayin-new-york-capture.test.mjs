import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const code=fs.readFileSync(new URL('../lib/todayin-capture.js',import.meta.url),'utf8');
const c=vm.createContext({URL,Intl,Date,Map,Set,createHash,AbortSignal});
vm.runInContext(code.replace(/^import .*?;[^\n]*\n/gm,'').replace(/\bexport\s+(?=(?:async\s+)?(?:function|const|let|class))/g,'')+'\nglobalThis.out={CAPTURE_EDITIONS,validateCaptureReceipt,confirmTodayinOptin,captureStand,captureConfigDrafts};',c);
const x=c.out,now=Date.parse('2026-12-04T00:30:00Z');
const event={ok:true,site:'ti-new-york',edition:'new-york',lang:'en',mid:'',arm:'',event:'confirmed',eventId:'a'.repeat(32),cohortAt:'2026-12-04T00:00:00Z',confirmedAt:'2026-12-04T00:20:00Z',stoppedAt:null,verifiedBy:'email-token'};
test('NY English receipt is accepted; forged language, site, browser confirmation and personal data are rejected',()=>{
 assert.ok(x.validateCaptureReceipt(event,now));for(const diff of [{lang:'nl'},{site:'ti-amsterdam'},{verifiedBy:'browser'},{email:'fixture@example.invalid'}])assert.equal(x.validateCaptureReceipt({...event,...diff},now),null);
 assert.ok(x.validateCaptureReceipt({...event,site:'ti-amsterdam',edition:'amsterdam',lang:'nl'},now));
});
test('consumer reads its fixed provider receipt, records only server proof and uses the New York cohort day',async()=>{
 const calls=[],writes=[];const kv={raw:async args=>{writes.push(args);return 1;}};
 const fetcher=async(url,options)=>{calls.push({url,options});return{ok:true,text:async()=>JSON.stringify(event)};};
 const r=await x.confirmTodayinOptin({kv,modalUitkomst:async()=>{throw Error('unattributed receipt must not invent a decision')},method:'POST',body:{receipt:'b'.repeat(48)},fetcher,now});
 assert.equal(r.status,200);assert.equal(r.body.site,'ti-new-york');assert.equal(r.body.attributed,false);assert.equal(calls[0].url,'https://todayin.email/api/ti?captureReceipt='+'b'.repeat(48));assert.equal(calls[0].options.redirect,'error');
 const lua=writes.find(a=>a[0]==='EVAL');assert.ok(lua);assert.equal(lua[4],'mm:ticapture:cohort:2026-12-03');assert.equal(lua[5],'mm:ticapture:day:2026-12-03');assert.equal(lua[8],'new-york|en|confirmed');
});
test('negative validation performs no fetch or data write; a request is never a confirmed opt-in',async()=>{
 const deny=()=>{throw Error('no effect allowed')};for(const input of [{method:'GET',body:{}},{method:'POST',body:{receipt:'bad'}},{method:'POST',body:{receipt:'b'.repeat(48),event:'confirmed'}}]){const r=await x.confirmTodayinOptin({...input,kv:{raw:deny},fetcher:deny,now});assert.ok([400,405].includes(r.status));}
 const requested=x.validateCaptureReceipt({...event,event:'requested',confirmedAt:null,verifiedBy:'stored'},now);assert.equal(requested.event,'requested');assert.equal(requested.verifiedBy,'stored');
});
test('NY metric config is English, leaves older edition configs and exposes unknown coverage honestly',async()=>{
 const drafts=x.captureConfigDrafts(),ny=drafts.find(d=>d.site==='ti-new-york');assert.equal(ny.taal,'en');assert.equal(ny.claude,false);assert.equal(ny.waarde.aanmelding,0);assert.equal(ny.waarde.geverifieerd,100);assert.match(ny.armen[1].dank,/confirm your subscription/);assert.equal(drafts.find(d=>d.site==='ti-amsterdam').taal,'nl');
 const rows=await x.captureStand({raw:async()=>[]},1,now);const row=rows.find(r=>r.edition==='new-york');assert.equal(row.available,false);assert.equal(row.cohorts.length,0);assert.match(row.definition,/not an organic conversion rate or active subscriber inventory/);
});

test('new themes keep language and site binding without trusting browser confirmation',()=>{
 for(const [edition,lang]of [['startups-nl','nl'],['startups','en'],['film-en-tv','nl'],['film-and-tv','en']]){
  const e={...event,edition,site:'ti-'+edition,lang};assert.ok(x.validateCaptureReceipt(e,now));assert.equal(x.validateCaptureReceipt({...e,lang:lang==='nl'?'en':'nl'},now),null);assert.equal(x.validateCaptureReceipt({...e,verifiedBy:'browser'},now),null);
  const draft=x.captureConfigDrafts().find(d=>d.site===e.site);assert.equal(draft.taal,lang);assert.equal(draft.claude,false);assert.equal(draft.waarde.aanmelding,0);assert.equal(draft.waarde.geverifieerd,100);
 }
});
