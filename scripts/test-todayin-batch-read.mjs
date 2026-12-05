import test from 'node:test';
import assert from 'node:assert/strict';
import {voerTodayinWerk} from '../lib/todayin-redactieregie.js';
test('batch review uses the same protected proxy and never admits owner controls',async()=>{
 let calls=0;
 const opts={env:{TODAYIN_NIGHT_KEY:'isolated-test-scoped-key'},fetcher:async(url,init)=>{
  calls++;assert.equal(url,'https://todayin.email/api/edition-worker');
  assert.deepEqual(JSON.parse(init.body),{action:'articles',articleIds:['a'.repeat(32)]});
  assert.equal(init.headers['x-todayin-night-key'],'isolated-test-scoped-key');
  return Response.json({ok:true,articles:[{id:'a'.repeat(32),article:null,public:false,code:'not-found'}]});
 }};
 const result=await voerTodayinWerk(null,{action:'articles',articleIds:['a'.repeat(32)]},opts);
 assert.equal(result.ok,true);assert.equal(calls,1);
 for(const input of [{action:'articles',articleIds:[]},{action:'articles',articleIds:['x']},{action:'articles',articleIds:Array(21).fill('b'.repeat(32))},{action:'articles',articleIds:['b'.repeat(32),'b'.repeat(32)]},{action:'articles',articleIds:['a'.repeat(32)],mode:'running'},{action:'control',mode:'running'}]){
  assert.equal((await voerTodayinWerk(null,input,opts)).ok,false);
 }
 assert.equal(calls,1);
});
