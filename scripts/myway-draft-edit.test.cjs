const assert=require('node:assert/strict'),fs=require('node:fs');
const code=fs.readFileSync(process.argv[2],'utf8'),start=code.indexOf('  if (s.klaar) {'),end=code.indexOf('  const c = b.ctx',start);assert(start>=0&&end>start);
const run=new Function('s','MAX_VRAGEN','telVraag','kv','return(async()=>{'+code.slice(start,end)+'})()');
(async()=>{
for(const proef of [true,false]){const facts={ontvanger:{waarde:'Buren in Julianadorp'},geldigheid:{waarde:'5 december 2026'}};const s={klaar:true,veld:'ontvanger',n:3,proef,feiten:facts,pillSpoor:[1],spoor:[{id:'q'}]};let events=0;await run(s,6,async()=>events++,{});assert.equal(s.veld,'');assert.equal(s.klaar,false);assert.equal(s.bevestigd,false);assert.deepEqual(s.feiten,facts);assert.equal(events,proef?0:1);}
const awaiting={klaar:false,veld:'geldigheid',n:2,proef:true};await run(awaiting,6,()=>{},{});assert.equal(awaiting.veld,'geldigheid');
console.log('PASS: correcting a completed draft clears stale answer field, preserves facts, keeps QA out of counters; genuine pending answers retain their field.');
})().catch(e=>{console.error(e);process.exit(1)});
