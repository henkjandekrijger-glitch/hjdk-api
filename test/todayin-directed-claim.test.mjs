import test from 'node:test';
import assert from 'node:assert/strict';
import {voerTodayinWerk} from '../lib/todayin-redactieregie.js';
const options=fetcher=>({env:{TODAYIN_NIGHT_KEY:'isolated-test-key-not-a-production-credential'},fetcher});
test('directed claim forwards only the selection to the existing protected worker',async()=>{
 let request;const fetcher=async(url,init)=>{request={url,init};return Response.json({ok:true,job:null})};
 assert.equal((await voerTodayinWerk(null,{action:'claim',day:'2026-12-05',editionIds:['criminologie']},options(fetcher))).ok,true);
 assert.equal(request.url,'https://todayin.email/api/edition-worker');assert.equal(request.init.redirect,'error');
 assert.deepEqual(JSON.parse(request.init.body),{action:'claim',day:'2026-12-05',editionIds:['criminologie']});
});
test('invalid selectors and control fields never reach the worker',async()=>{
 let calls=0;const fetcher=async()=>{calls++;return Response.json({ok:true})};
 for(const editionIds of [[],['criminologie','criminologie'],['../../control'],[null],'criminologie'])assert.equal((await voerTodayinWerk(null,{action:'claim',editionIds},options(fetcher))).ok,false);
 for(const extra of [{configuration:{}},{budgetUSD:10},{mode:'running'}])assert.equal((await voerTodayinWerk(null,{action:'claim',editionIds:['criminologie'],...extra},options(fetcher))).ok,false);
 assert.equal(calls,0);
});
