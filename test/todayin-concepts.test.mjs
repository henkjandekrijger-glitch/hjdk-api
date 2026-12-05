import test from 'node:test';
import assert from 'node:assert/strict';
import {readTodayinConcepts} from '../lib/todayin-concepts.js';
const ctx={run:readTodayinConcepts};
const id='a'.repeat(32),status={ok:true,control:{day:'2026-12-04'},night:{jobs:[{id:'2026-12-04:startups-nl',edition:'startups-nl',accepted:6,maxArticles:16,articleIds:[id,id]}]}};
test('only requested theme scope, bounded real records and no worker secrets',async()=>{let calls=0;const r=await ctx.run({}, {edition:'startups-nl',readStatus:async()=>status,readArticle:async()=>{calls++;return {ok:true,public:false,lease:'secret-fixture',article:{id,homeEdition:'startups-nl',title:'Real stored title',body:['Full stored body'],prompt:'private-fixture',sources:[],image:null}}}});assert.equal(calls,1);assert.equal(r.accepted,6);assert.equal(r.articles[0].public,false);assert.equal(r.articles[0].title,'Real stored title');assert.equal(JSON.stringify(r).includes('secret-fixture'),false);assert.equal(JSON.stringify(r).includes('private-fixture'),false)});
test('unsupported scopes perform no source read',async()=>{assert.equal((await ctx.run({}, {edition:'other',readStatus:async()=>{throw Error('must not read')}})).error,'edition')});
test('empty job is no invented article and source errors remain visible',async()=>{const r=await ctx.run({}, {edition:'film-en-tv',readStatus:async()=>status});assert.equal(r.articles.length,0);assert.equal(r.state,'not-yet-stored');assert.equal((await ctx.run({}, {edition:'film-en-tv',readStatus:async()=>({ok:false})})).error,'source-unavailable')});

test('new bilingual podcast and criminology profiles reuse the same bounded preview without new per-edition code',async()=>{
 for(const edition of ['podcasts-nl','podcasts','criminologie','criminology']){
  const r=await ctx.run({}, {edition,readStatus:async()=>({ok:true,night:{jobs:[{id:'2026-12-05:'+edition,edition,accepted:1,maxArticles:16,articleIds:[id]}]}}),readArticle:async()=>({ok:true,public:false,article:{id,homeEdition:edition,title:'Actual stored research or episode',body:['Full stored text'],sources:[]}})});
  assert.equal(r.ok,true);assert.equal(r.articles.length,1);assert.equal(r.target,16);assert.equal(r.articles[0].public,false);
 }
});
