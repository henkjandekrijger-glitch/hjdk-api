import test from 'node:test';
import assert from 'node:assert/strict';
import {bewaarOpdrachtplan,controleerPlan,eerstePlan,leesOpdrachtplannen,planBijBericht,stuurPlaninput} from '../lib/opdrachtplan.js';
function geheugen(){
 const values=new Map();
 return {raw:async ([cmd,key,...args])=>{
  if(cmd==='HMGET')return args.map(id=>values.get(key+id));
  const [id,value]=args;
  if(cmd==='HSETNX'&&values.has(key+id))return 0;
  if(cmd==='HSET'||cmd==='HSETNX'){values.set(key+id,value);return 1}
  throw Error(cmd);
 }};
}
test('Invoer bevat twee cijfermatige ramingen voor de lokale dag en de komende zeven dagen',async(t)=>{
 const vercel=process.env.VERCEL;delete process.env.VERCEL;
 t.after(()=>{if(vercel!==undefined)process.env.VERCEL=vercel});
 const kv=geheugen();
 const p=await planBijBericht(kv,'test01','Onderzoek het afhaakmoment','',{},Date.parse('2026-11-30T01:30:00Z'));
 assert.equal(p.dagTot,'2026-11-29');assert.equal(p.weekTot,'2026-12-05');
 for(const h of [p.dag,p.week]){assert.match(h.output,/\d/);assert.match(h.outcome,/\d/);assert.ok(h.basis)}
 assert.ok(p.eerst&&p.lekken.length&&p.toets);
 assert.equal(controleerPlan({...p,dag:{...p.dag,outcome:'onbekend'}}),null);
});
test('Een broncontrole, een tweede aanvraag en persoonlijke input houden de oorspronkelijke voorspelling intact',async()=>{
 const kv=geheugen();
 const p=eerstePlan({radar:{aantal:91,volume:'2026-10',peildatum:'2026-11-20'},verbeterRadar:true});
 assert.match(p.analyse,/91/);assert.match(p.week.output,/72 uur/);
 await bewaarOpdrachtplan(kv,'test02',p);
 await bewaarOpdrachtplan(kv,'test02',{...p,analyse:'Een later inzicht'});
 await stuurPlaninput(kv,'test02','Kijk eerst naar Nederland');
 const saved=(await leesOpdrachtplannen(kv,['test02'])).test02;
 assert.equal(saved.analyse,p.analyse);assert.equal(saved.input,'Kijk eerst naar Nederland');
});
