// Explicit opt-in smoke cohort. Only the trial endpoint, with isolated sessions and no outreach.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const cases=JSON.parse(readFileSync(new URL('./live-cases.json',import.meta.url)));
if(!process.argv.includes('--live'))throw Error('Use --live to run the 24 trial model requests.');
let next=0;
async function worker(){
  while(next<cases.length){
    const [id,taal,tekst]=cases[next++];
    const response=await fetch('https://sealedintent.com/?op=gw',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({proef:true,taal,tekst,keuze:[]}),signal:AbortSignal.timeout(65000)
    });
    assert.ok(response.ok,id+' returned '+response.status);
    const r=await response.json();
    assert.ok(r.ok,id+' did not produce a turn');
    console.log(JSON.stringify({id,taal,tekst,versie:r.versie,ai:r.ai,klaar:r.klaar,vraag:r.vraag,pills:r.pills}));
  }
}
await Promise.all([worker(),worker(),worker()]);
