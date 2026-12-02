import test from 'node:test';
import assert from 'node:assert/strict';
import {bewaarOpdrachtplan,controleerPlan,eerstePlan,leesOpdrachtplannen,planBijBericht,stuurPlaninput} from '../lib/opdrachtplan.js';
function geheugen(){
 const values=new Map();
 // Lokale intakefixture: de nieuwe uitslaglookup mag geen echte ECB-fetch starten.
 return {get:async key=>key==='mm:dash:koers'?{dag:new Date().toISOString().slice(0,10),EUR:1.16}:null,raw:async ([cmd,key,...args])=>{
  if(cmd==='HMGET')return args.map(id=>values.get(key+id));
  const [id,value]=args;
  if(cmd==='HSETNX'&&values.has(key+id))return 0;
  if(cmd==='HSET'||cmd==='HSETNX'){values.set(key+id,value);return 1}
  throw Error(cmd);
 }};
}
test('Zonder bronbewijs blijft businessoutcome onbekend en krijgt de lokale dag een toetsbare broncontrole',async(t)=>{
 const vercel=process.env.VERCEL;delete process.env.VERCEL;
 t.after(()=>{if(vercel!==undefined)process.env.VERCEL=vercel});
 const kv=geheugen();
 const p=await planBijBericht(kv,'test01','Onderzoek het afhaakmoment','',{},Date.parse('2026-11-30T01:30:00Z'));
 assert.equal(p.dagTot,'2026-11-29');assert.equal(p.weekTot,'2026-12-05');
 for(const h of [p.dag,p.week]){assert.match(h.output,/\d/);assert.match(h.outcome,/onbekend/);assert.ok(h.basis);assert.doesNotMatch(h.outcome,/0[–-]1|verbetering|bevestigd effect/)}
 assert.match(p.dag.output,/teller, noemer, meetperiode en dekking/);
 assert.match(p.toets,/Vandaag.*Na 7 dagen.*behoud, herstel of stop/);
 assert.ok(p.eerst&&p.lekken.length&&p.toets);
 assert.ok(controleerPlan({...p,dag:{...p.dag,outcome:'onbekend'}}));
 assert.equal(controleerPlan({...p,dag:{...p.dag,output:'Een bron controleren'}}),null);
 assert.equal(controleerPlan({...p,dag:{...p.dag,basis:''}}),null);
 assert.equal(controleerPlan({...p,dag:{...p.dag,outcome:'Het wordt beter'}}),null);
});
test('Een bestaande bronraming houdt bandbreedte, eenheid en meerdaags venster zonder dag- of weekvermenigvuldiging',async(t)=>{
 const vercel=process.env.VERCEL;delete process.env.VERCEL;
 t.after(()=>{if(vercel!==undefined)process.env.VERCEL=vercel});
 const p=await planBijBericht(geheugen(),'test03','Volg de bestaande boekenproef','kdp',{sturing:{rijen:[{id:'kdp',naam:'KDP-boeken',output:{inzet:[{titel:'Volg de bestaande boekenproef',status:'bezig',verwachting:{waarde:0.4,laag:0,hoog:1,eenheid:'extra toegeschreven bestellingen',periode:'3 dagen',bron:'https://example.com/bron',onderbouwing:'De bestaande proef gebruikt een vergelijkbare advertentiecohort.',meetmoment:'2026-12-02T12:00:00Z'}}]}}]}},Date.parse('2026-11-30T12:00:00Z'));
 assert.match(p.dag.outcome,/onbekend/);
 assert.equal(p.week.outcome,'Bronraming: 0–1 extra toegeschreven bestellingen (3 dagen).');
 assert.match(p.dag.basis,/0–1 extra toegeschreven bestellingen \(3 dagen\)/);
 assert.match(p.toets,/oorspronkelijke toets: 2026-12-02T12:00:00Z/);
 assert.doesNotMatch(p.week.outcome,/2\.8|0–7|7 bestellingen/);
});
test('Een nulraming blijft nul en een raming buiten de week verhuist niet naar deze week',()=>{
 const werk=[{titel:'Volg de bestaande proef',waarde:0,laag:0,hoog:0,eenheid:'extra bestellingen',periode:'3 dagen',bron:'https://example.com/bron',onderbouwing:'De vergelijkbare broncohort levert nog geen extra bestellingen.',meetmoment:'2026-12-12T12:00:00Z'}];
 const p=eerstePlan({werk,vandaag:'2026-11-30',tot:'2026-12-06'});
 assert.match(p.dag.outcome,/onbekend/);assert.match(p.week.outcome,/onbekend/);
 assert.match(p.week.basis,/0–0 extra bestellingen \(3 dagen\)/);
 const later=eerstePlan({werk:[{...werk[0],periode:'week'}],vandaag:'2026-11-30',tot:'2026-12-06'});
 assert.match(later.week.outcome,/onbekend/);
 const day=eerstePlan({werk:[{...werk[0],periode:'dag',meetmoment:'2026-11-30T22:00:00Z'}],vandaag:'2026-11-30',tot:'2026-12-06'});
 assert.equal(day.dag.outcome,'Bronraming: 0–0 extra bestellingen (dag).');
});
test('Een los getal zonder brononderbouwing is geen businessvoorspelling',()=>{
 const p=eerstePlan({opdracht:'Verbeter de kooproute',werk:[{titel:'Controleer betalen',waarde:2,eenheid:'verkopen',periode:'dag'}]});
 assert.match(p.dag.outcome,/onbekend/);assert.match(p.week.outcome,/onbekend/);
 assert.match(p.dag.output,/1 controleerbaar leveringsbewijs/);
 assert.ok(controleerPlan(p));
});
test('Intake leest eenmaal maximaal drie echte lessen en bewaart aangereikt afzonderlijk van toegepast',async(t)=>{
 const vercel=process.env.VERCEL;delete process.env.VERCEL;
 t.after(()=>{if(vercel!==undefined)process.env.VERCEL=vercel});
 const kv=geheugen(),raw=kv.raw,now=Date.parse('2026-11-30T12:00:00Z'),day='2026-11-29',facts=new Map();let indexReads=0,sourceReads=0;
 const pointers=['a','b','c','d'].map((char,i)=>{
  const id=char.repeat(24),project='project-'+i;
  facts.set('mm:doelo:leren:v1:'+project+':'+day+id,{id,project,soort:'oordeel',t:'2026-11-29T18:00:00Z',context:{ref:'plan:2026-11-29:betaling',les:'Test de betaalroute vóór meer advertentieverkeer.',reden:'Dezelfde betaalcohort is gecontroleerd.',bron:'https://example.com/bron',gezien:'2026-11-29T18:00:00Z',waarde:2,eenheid:'extra aankopen',periode:'7 volle dagen',dekking:'volledig',toerekening:'experiment'}});
  return JSON.stringify({id,project,dag:day,tags:['betalen']});
 });
 kv.raw=async a=>{if(a[0]==='ZREVRANGE'){indexReads++;return pointers}if(a[0]==='HGET'){sourceReads++;return facts.get(a[1]+a[2])}return raw(a)};
 const p=await planBijBericht(kv,'test05','Onderzoek de betaalroute','kdp',{},now);
 assert.equal(indexReads,1);assert.equal(sourceReads,3);
 assert.equal(p.leercontext.status,'aangereikt');assert.equal(p.leercontext.gebruik,'niet-bevestigd');
 assert.deepEqual(p.leercontext.lessen,pointers.slice(0,3).map(x=>{const a=JSON.parse(x);return{id:a.id,bronproject:a.project}}));
 assert.match(p.dag.outcome,/onbekend/);assert.match(p.week.outcome,/onbekend/);
 assert.deepEqual((await leesOpdrachtplannen(kv,['test05'])).test05.leercontext,p.leercontext);
});
test('Een onbereikbare lesindex blokkeert het plan niet en wordt geen lege of toegepaste leerbron',async(t)=>{
 const vercel=process.env.VERCEL;delete process.env.VERCEL;
 t.after(()=>{if(vercel!==undefined)process.env.VERCEL=vercel});
 const p=await planBijBericht(geheugen(),'test06','Onderzoek de betaalroute','kdp',{},Date.parse('2026-11-30T12:00:00Z'));
 assert.equal(p.leercontext.status,'onbereikbaar');assert.equal(p.leercontext.gebruik,'niet-bevestigd');
 assert.deepEqual(p.leercontext.lessen,[]);assert.match(p.leercontext.reden,/niet bereikbaar/);
 assert.ok(controleerPlan(p));
});
test('Een broncontrole, een tweede aanvraag en persoonlijke input houden de oorspronkelijke voorspelling intact',async()=>{
 const kv=geheugen();
 const p=eerstePlan({radar:{aantal:91,volume:'2026-10',peildatum:'2026-11-20'},verbeterRadar:true});
 assert.match(p.analyse,/91/);assert.match(p.week.output,/72 uur/);
 assert.match(p.dag.outcome,/onbekend/);assert.match(p.week.outcome,/onbekend/);
 await bewaarOpdrachtplan(kv,'test02',p);
 await bewaarOpdrachtplan(kv,'test02',{...p,analyse:'Een later inzicht'});
 await stuurPlaninput(kv,'test02','Kijk eerst naar Nederland');
 const saved=(await leesOpdrachtplannen(kv,['test02'])).test02;
 assert.equal(saved.analyse,p.analyse);assert.equal(saved.input,'Kijk eerst naar Nederland');
});
test('Een opgeslagen oude cijfermatige nulversie wordt niet herschreven door de nieuwe intake',async(t)=>{
 const vercel=process.env.VERCEL;delete process.env.VERCEL;
 t.after(()=>{if(vercel!==undefined)process.env.VERCEL=vercel});
 const kv=geheugen(),old=eerstePlan({opdracht:'Oude opdracht',werk:[]});
 old.dag.outcome='Oorspronkelijke hypothese: 0–1 verbetering.';
 old.week.outcome='Oorspronkelijke hypothese: 0–1 ingreep.';
 const saved=await bewaarOpdrachtplan(kv,'test04',old,Date.parse('2026-11-29T12:00:00Z'));
 const reread=await planBijBericht(kv,'test04','Nieuwe tekst','',{},Date.parse('2026-11-30T12:00:00Z'));
 assert.deepEqual(reread,saved);
});
