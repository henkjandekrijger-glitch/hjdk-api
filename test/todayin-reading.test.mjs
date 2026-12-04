import test from 'node:test';
import assert from 'node:assert/strict';
import Redis from 'ioredis-mock';
import {readingPayload,recordTodayinReading,readTodayinReading} from '../lib/todayin-reading.js';
import {recordTodayinTraffic} from '../lib/todayin-traffic.js';
const now=Date.parse('2026-12-04T21:40:00Z'),vid='1234567890abcdef',page='todayin.email/rotterdam/nieuws/echte-bron-2026-12-04',origin='https://todayin.email';
const content={version:'reading-v1',language:'nl',family:'real-source-family',read20:1,depth50:1,depth90:1,feedSeen:1,nextClick:1,next:'/rotterdam/nieuws/volgend-2026-12-04?private=ignored'};
const args={vid,page,origin,edition:'rotterdam',content,now};
test('payload keeps only public article context, strips queries and rejects cross-origin or private routes',()=>{
 const p=readingPayload(content,args);assert.equal(p.next,'/rotterdam/nieuws/volgend-2026-12-04');assert.equal(p.article.length,20);
 assert.equal(readingPayload({...content,test:true},args),null);
 assert.equal(readingPayload(content,{...args,origin:'https://other.invalid'}),null);
 assert.equal(readingPayload(content,{...args,page:'todayin.email/login/private-person'}),null);
 assert.equal(readingPayload({...content,next:'https://other.invalid/nieuws/private'},args).flags.nextClick,0);
 assert.equal(readingPayload({...content,depth50:0},args).flags.read20,0);
});
test('existing visit verdict gates reading and retries never inflate per-visit observations',async()=>{
 const redis=new Redis();const kv={raw:([op,...params])=>redis[op.toLowerCase()](...params)};
 await redis.flushall();await redis.hset('mm:v:'+vid,'r',1,'mens',0);
 for(let i=0;i<2;i++)await recordTodayinTraffic(kv,args);
 let rows=await readTodayinReading(kv,'2026-12-04');assert.equal(rows.rotterdam.received,1);assert.equal(rows.rotterdam.metrics.eligible,0);
 await redis.hset('mm:v:'+vid,'mens',1);
 for(let i=0;i<3;i++)await recordTodayinTraffic(kv,args);
 rows=await readTodayinReading(kv,'2026-12-04');assert.equal(rows.rotterdam.received,1);assert.equal(rows.rotterdam.metrics.eligible,1);assert.equal(rows.rotterdam.metrics.read20,1);assert.equal(rows.rotterdam.metrics.nextClick,1);assert.equal(rows.rotterdam.articles[0].family,'real-source-family');
 await redis.hset('mm:v:'+vid,'mens',0);await recordTodayinTraffic(kv,args);
 rows=await readTodayinReading(kv,'2026-12-04');assert.equal(rows.rotterdam.metrics.read20,0);assert.equal(rows.rotterdam.metrics.nextClick,0);
 redis.disconnect();
});
test('content telemetry cannot invent an arrival or change the first observed edition',async()=>{
 const redis=new Redis(),kv={raw:([op,...params])=>redis[op.toLowerCase()](...params)};
 await redis.flushall();assert.equal(await recordTodayinReading(kv,args),false);assert.deepEqual(await readTodayinReading(kv,'2026-12-04'),{});
 await redis.hset('mm:v:'+vid,'r',1,'mens',1);
 await recordTodayinTraffic(kv,{...args,content:undefined});
 assert.equal(await recordTodayinReading(kv,{...args,edition:'amsterdam'}),false);
 assert.deepEqual(await readTodayinReading(kv,'2026-12-04'),{});redis.disconnect();
});
