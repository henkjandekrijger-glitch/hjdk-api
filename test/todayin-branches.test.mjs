import test from 'node:test';
import assert from 'node:assert/strict';
import Redis from 'ioredis-mock';
import {branchContext,recordBranchDemand,readBranchDemand} from '../lib/todayin-branches.js';
const now=Date.parse('2026-12-05T13:00:00Z'),origin='https://todayin.email';
const article=origin+'/science-us/nieuws/princeton-source-2026-12-04';
const catalogue={branches:[{slug:'princeton',name:'Princeton',kind:'place',language:'en',url:origin+'/princeton',parents:['science-us'],supply:{primaryVerified:true,storyFamilies:1},articles:[{url:article}]}]};
test('a topic click cannot forge a local relation or a confirmed subscriber',()=>{
 assert.deepEqual(branchContext(catalogue,origin+'/princeton',origin),{branches:['princeton'],collection:'princeton'});
 assert.deepEqual(branchContext(catalogue,article,origin),{branches:['princeton'],collection:null});
 for(const [page,o]of [[origin+'/invented',origin],[article,'https://evil.example'],['https://evil.example/princeton',origin]])assert.deepEqual(branchContext(catalogue,page,o),{branches:[],collection:null});
});
test('existing qualified visits count once, reclassification retracts them, and clicks alone are discovery',async()=>{
 const redis=new Redis();await redis.flushall();const kv={raw:([name,...args])=>redis[name.toLowerCase()](...args)},vid='a'.repeat(16);
 await redis.hset('mm:v:'+vid,'r',1,'mens',1,'ti:e','science-us','ti:d','2026-12-05','ti:until',Math.floor((now+86400000)/1000));
 const input={vid,page:article,origin,now,catalogue,content:{version:'reading-v1',read20:1,depth50:1,branchClick:'princeton',branchFollow:1}};
 await recordBranchDemand(kv,input);await recordBranchDemand(kv,input);
 let d=await readBranchDemand(kv,{now,catalogue}),b=d.branches[0];assert.equal(b.observations.qualifiedReading,1);assert.equal(b.observations.explicitRequests,0);assert.equal(b.observations.discoveryClicks,1);assert.equal(b.observations.confirmedEmailOptins,null);assert.equal(b.observations.returnVisitors,null);
 await redis.hset('mm:v:'+vid,'mens',0);await recordBranchDemand(kv,input);d=await readBranchDemand(kv,{now,catalogue});assert.equal(d.branches[0].observations.qualifiedReading,0);
 redis.disconnect();
});
test('only an explicit MyWay save on the real collection is a follow action; absent data stays missing',async()=>{
 const redis=new Redis();await redis.flushall();const kv={raw:([name,...args])=>redis[name.toLowerCase()](...args)};
 assert.equal((await readBranchDemand(kv,{now,catalogue})).status,'missing');
 const vid='b'.repeat(16);await redis.hset('mm:v:'+vid,'r',1,'mens',1,'ti:d','2026-12-05','ti:until',Math.floor((now+86400000)/1000));
 await recordBranchDemand(kv,{vid,page:origin+'/princeton',origin,now,catalogue,content:{version:'reading-v1',branchEngaged:1,branchFollow:1}});
 const d=await readBranchDemand(kv,{now,catalogue}),b=d.branches[0];assert.equal(b.observations.engagedVisits,1);assert.equal(b.observations.explicitRequests,1);assert.equal(b.observations.qualifiedReading,0);assert.equal(b.observations.confirmedEmailOptins,null);
 redis.disconnect();
});
