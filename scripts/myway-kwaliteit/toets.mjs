// Usage: node scripts/myway-kwaliteit/toets.mjs [path-to-engine-root] [train|dev|test|all]
// The dialogue engine, normalizer, evidence checks, cards and pill ordering are real.
// Only the external model proposal and persistence are replaced in these replay tests.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
import {situaties} from './corpus.mjs';
import {nieuweOnderwerpen} from './nieuwe-onderwerpen.mjs';

const {gwStap} = await import(pathToFileURL(resolve(process.argv[2] || '.', 'lib/sealed-gw.js')));
const split = process.argv[3] || 'all';
const verify = process.argv.includes('--verify');
const output = process.argv[4]==='--verify' ? null : process.argv[4];
const vers=process.argv.includes('--nieuwe');
const cases = [...(vers?situaties({families:nieuweOnderwerpen,count:100}):situaties())];
const checksums = {train:'8381559966832084fe2cad23b1ec7dcea2d392314402841e4fad08b5f276173d',dev:'85cb04001ee46ed7108cac6602a5f173c96e2d2af005bb5b1877798d11a75574',test:'26fe38f021c166ce8a80c0ee6d7066fa17171cce4d6670c0a715c5e8ce7ea7d3'};
for(const [key,sha] of Object.entries(vers?{}:checksums)){
  assert.equal(createHash('sha256').update(JSON.stringify(cases.filter(c=>c.split===key))).digest('hex'),sha);
}
assert.equal(new Set(cases.map(c=>c.text)).size,vers?1000:10000);
if(vers)assert.equal(cases.filter(c=>c.split==='test').length,200);
const openers={
  vraag:{nl:'Ik zoek een leverancier',en:'I need a supplier'},
  aanbod:{nl:'Ik lever producten of diensten',en:'I supply products or services'},
  bericht:{nl:'Een bericht versturen',en:'Send a message',de:'Eine Nachricht senden'},
  ontmoeten:{nl:'Iemand ontmoeten',en:'Meet someone',de:'Jemanden kennenlernen'}
};
const norm=s=>String(s||'').normalize('NFKC').trim().toLowerCase();
const stats={}, records=[];
const req={headers:{'x-vercel-ip-city':'Cambridge','x-vercel-ip-country':'GB'}};
function tally(group, row){
  const s=stats[group] ||= {cases:0,turns:0,next:0,evidence:0,followup:0,full:0,corrections:0,correctionsKept:0,openers:0};
  s.cases++; s.turns+=row.turns; s.next+=Number(row.next); s.evidence+=Number(row.evidence);
  s.followup+=Number(row.followup); s.full+=Number(row.next && row.evidence && row.followup); s.openers+=Number(row.startedWithPill);
  if(row.corrected){s.corrections++;s.correctionsKept+=Number(row.correctedOK);}
}
for(const [i,c] of cases.entries()){
  if(split!=='all' && c.split!==split)continue;
  const mem=new Map(), writes=[];
  const kv={
    get:async k=>structuredClone(mem.get(k)),set:async(k,v)=>{writes.push(k);mem.set(k,structuredClone(v));},
    raw:async ([op])=>{assert.ok(['HGETALL','HMGET','LRANGE'].includes(op),'unexpected external side effect: '+op);return [];},
    mget:async()=>[]
  };
  const options={ai:async()=>({txt:JSON.stringify(c.proposal)}),universeel:true};
  const body={taal:c.lang,proef:true,ctx:{cityHint:'cambridge-uk',localBusiness:c.role==='vraag'||c.role==='aanbod'}};
  let sid,turns=0;
  const opener=i%3===1 ? openers[c.role]?.[c.lang] : null;
  if(opener){
    const r=await gwStap(kv,{...body,keuze:[opener]},req,options);assert.ok(r.ok);sid=r.sid;turns++;
  }
  const r=await gwStap(kv,{...body,sid,tekst:c.text},req,options);assert.ok(r.ok);turns++;
  const state=mem.get('gw:s:'+r.sid);
  const applies=c.mode!=='complete';
  const expected=new Set(c.target.pills.map(norm));
  const next=applies ? !r.klaar && state.veld===c.target.id && c.validQuestions.includes(r.vraag) &&
    r.pills.length>=2 && r.pills.every(p=>expected.has(norm(p))) : r.klaar && r.kwaliteit.gereed;
  const evidence=state.feiten[c.anchor.id]?.waarde===c.anchorValue;
  let followup=!applies && r.klaar,corrected=false,correctedOK=false;
  if(!r.klaar){
    const freeValue=state.veld===c.target.id ? c.target.pills[i%c.target.pills.length] : c.anchorValue;
    const answer=r.pills.length ? r.pills[i%r.pills.length] : freeValue;
    const newFacts=[];
    if(expected.has(norm(answer)))newFacts.push({veld:c.target.id,bewijs:answer});
    if(c.correct)newFacts.push({veld:c.anchor.id,bewijs:c.newAnchor});
    const completion={...c.proposal,vraag:'',pills:[],klaar:true,feiten:newFacts,onbekend:[]};
    const typed=!r.pills.length||i%2===0||c.correct;
    const reply=typed?{tekst:[answer,c.extraReply].filter(Boolean).join('. ')}:{keuze:[answer]};
    const then=await gwStap(kv,{...body,sid:r.sid,...reply},req,{...options,ai:async()=>({txt:JSON.stringify(completion)})});
    turns++;assert.ok(then.ok);
    const after=mem.get('gw:s:'+r.sid);
    corrected=c.correct;correctedOK=after.feiten[c.anchor.id]?.waarde===c.newAnchor;
    followup=after.feiten[c.target.id]?.waarde===answer && then.klaar && then.kwaliteit.gereed && (!corrected||correctedOK);
  }
  assert.ok(writes.every(k=>k==='gw:s:'+r.sid),'synthetic traffic escaped its session');
  const row={id:c.id,family:c.family,split:c.split,mode:c.mode,lang:c.lang,turns,startedWithPill:!!opener,
    next,evidence,followup,corrected,correctedOK,text:c.text,question:r.vraag,pills:r.pills,field:state.veld,ready:r.klaar};
  if(output)records.push(row);
  for(const group of ['total',c.split,'mode:'+c.mode,'lang:'+c.lang,'role:'+c.role])tally(group,row);
}
if(output)writeFileSync(output,records.map(row=>JSON.stringify(row)).join('\n')+'\n');
console.log(JSON.stringify(stats,null,2));


if(verify){
  assert.ok(stats.total.full>=0.8*stats.total.cases,'correct follow-up and evidence below acceptance floor');
  for(const name of ['single','either']) {
    const s=stats['mode:'+name];
    assert.ok(s.full>=0.98*s.cases,'regression on valid '+name+' questions');
  }
  assert.equal(stats.total.evidence,stats.total.cases,'explicit user facts lost');
  assert.equal(stats.total.correctionsKept,stats.total.corrections,'visitor correction lost');
}
