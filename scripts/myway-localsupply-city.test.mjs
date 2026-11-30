import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localSupplyCity } from '../lib/myway-localsupply-city.js';

const accepted = [
 ['Cambridge, UK','Cambridge, UK'],['delivered to Cambridge, UK','Cambridge, UK'],
 ['Delivery to Cambridge, England','Cambridge, UK'],
 ['Cambridge, Cambridgeshire, United Kingdom','Cambridge, UK'],
 ['Ann Arbor, Michigan','Ann Arbor, Michigan'],
 ['delivered to Ann Arbor, Michigan, US','Ann Arbor, Michigan'],
 ['Ann Arbor, MI, USA','Ann Arbor, Michigan']
];
const rejected = ['', 'Cambridge', 'Cambridge, Massachusetts, US', 'Ann Arbor',
 'Cambridge, UK or Ann Arbor, Michigan','Outside Cambridge, UK',
 'Not Cambridge, UK','Ann Arbor, Michigan unless unavailable','London, UK'];
for (const [input,expected] of accepted) assert.equal(localSupplyCity(input),expected,input);
for (const input of rejected) assert.equal(localSupplyCity(input),'',input);

// Run the actual production eligibility loop with fake private records and mailboxes.
const code=readFileSync(new URL('../fn/sealed.js',import.meta.url),'utf8');
const start=code.indexOf("    const ids=await kv.raw",code.indexOf("if(op==='localsupply')"));
const end=code.indexOf("    if(q.has('slot'))",start);
assert(start>0&&end>start);
const run=new Function('kv','localSupplyCity','return (async()=>{'+code.slice(start,end)+'return eligible;})()');
const base={status:'uitgezet',kaart:{richting:'zoekt',waar:'delivered to Cambridge, UK'},
 kwaliteit:{bevestigd:true,gereed:true},expires:'2099-01-01T00:00:00Z'};
const records=[
 {...base,id:'cambridge'},
 {...base,id:'annarbor',kaart:{richting:'zoekt',waar:'delivered to Ann Arbor, Michigan, US'}},
 {...base,id:'qa',proef:true},
 {...base,id:'draft',status:'concept'},
 {...base,id:'unconfirmed',kwaliteit:{bevestigd:false,gereed:true}},
 {...base,id:'incomplete',kwaliteit:{bevestigd:true,gereed:false}},
 {...base,id:'expired',expires:'2020-01-01T00:00:00Z'},
 {...base,id:'nomail'},
 {...base,id:'missingplace',kaart:{richting:'zoekt'},businessCity:'Cambridge, UK'},
 {...base,id:'ambiguous',kaart:{richting:'zoekt',waar:'Cambridge'},businessCity:'Cambridge, UK'},
 {...base,id:'corrected',kaart:{richting:'zoekt',waar:'London, UK'},businessCity:'Cambridge, UK'},
 {...base,id:'offer',kaart:{richting:'biedt',waar:'Cambridge, UK'}}
];
const kv={raw:async()=>records.map(r=>r.id),mget:async()=>records,
 get:async k=>k.startsWith('gw:km:')?(k.endsWith('nomail')?null:{mail:'fixture@example.test'}):[]};
const eligible=await run(kv,localSupplyCity);
assert.deepEqual(eligible.map(r=>[r.id,r.city]),[['cambridge','Cambridge, UK'],['annarbor','Ann Arbor, Michigan']]);
console.log('PASS: 16 place cases; real eligibility loop admits 2 valid records and excludes 10 unsafe/incomplete records.');
