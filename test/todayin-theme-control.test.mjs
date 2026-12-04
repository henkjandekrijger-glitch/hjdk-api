import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../lib/todayin-redactieregie.js',import.meta.url),'utf8');
const T=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const ids=['startups-nl','startups','film-en-tv','film-and-tv'];
const base=mode=>({ok:true,control:{mode,version:4,day:'2026-12-04',configuration:{editionIds:['curacao','nederland','journalism'],storiesPerEdition:16,curacao:{local:8,visitor:8},extras:['overview','dossier','numbers']},editions:['curacao','nederland','journalism']},catalogue:ids.map(id=>({id,state:'candidate'}))});
function options(status){const sent=[];return {sent,henkjan:true,env:{TODAYIN_NIGHT_KEY:'a'.repeat(32)},fetcher:async(url,o)=>{const body=JSON.parse(o.body);sent.push(body);return {ok:true,status:200,json:async()=>body.action==='status'?status:{...status,control:{...status.control,version:5,mode:body.mode,configuration:body.configuration,editions:body.configuration.editionIds}}}}};}
test('a worker cannot expand owner scope',async()=>{const o=options(base('running'));o.henkjan=false;assert.equal((await T.stuurTodayinNacht({wens:'uitbreiden',versie:4},o)).code,'owner-required');assert.equal(o.sent.length,0)});
test('expansion preserves existing editions, targets and a manual pause',async()=>{const o=options(base('paused'));const r=await T.stuurTodayinNacht({wens:'uitbreiden',versie:4},o);assert.equal(r.ok,true);const c=o.sent[1];assert.equal(c.mode,'paused');assert.deepEqual(c.configuration.editionIds,['curacao','nederland','journalism',...ids]);assert.equal(c.configuration.storiesPerEdition,16);assert.deepEqual(c.configuration.curacao,{local:8,visitor:8});assert.deepEqual(c.configuration.extras,['overview','dossier','numbers'])});
test('a stale version does not write control',async()=>{const o=options(base('running'));const r=await T.stuurTodayinNacht({wens:'uitbreiden',versie:3},o);assert.equal(r.code,'changed');assert.equal(o.sent.length,1)});
test('an absent theme blocks expansion without starting anything',async()=>{const s=base('running');s.catalogue.pop();const o=options(s);assert.equal((await T.stuurTodayinNacht({wens:'uitbreiden',versie:4},o)).code,'themes-not-ready');assert.equal(o.sent.length,1)});

test('the owner expansion follows the approved server profiles without a second per-edition config',async()=>{
 const next=['muziek','music','music-uk','wetenschap','science-us','science-uk','marketing','top2000','kerst','verzekeringen'];
 const status={...base('paused'),approvedExpansionIds:next,catalogue:next.map(id=>({id,state:'candidate'}))},o=options(status);
 const result=await T.stuurTodayinNacht({wens:'uitbreiden',versie:4},o);
 assert.equal(result.ok,true);assert.equal(o.sent[1].mode,'paused');
 assert.deepEqual(o.sent[1].configuration.editionIds,['curacao','nederland','journalism',...next]);
 assert.deepEqual(result.todayinNight.approvedExpansionIds,next);
});
test('unregistered and duplicate server profiles fail closed before a control write',async()=>{
 for(const next of [['science-us','science-us'],['unknown'],['bad/id']]){
  const o=options({...base('running'),approvedExpansionIds:next});
  assert.equal((await T.stuurTodayinNacht({wens:'uitbreiden',versie:4},o)).ok,false);
  assert.equal(o.sent.length,1);
 }
});

test('all 112 jobs remain visible after expansion beyond the old hundred-job display ceiling',()=>{const s=base('running');s.night={jobs:Array.from({length:112},(_,i)=>({id:'job-'+i,edition:'music-uk',maxArticles:16,accepted:0,articleIds:[]}))};assert.equal(T.todayinNachtStand(s).night.jobs.length,112);});
