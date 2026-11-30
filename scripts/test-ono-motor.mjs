import test from 'node:test';
import assert from 'node:assert/strict';
import { onoWerkstand,vergelijkOnowerk } from '../lib/ono-volgorde.js';
import { werkvolgorde } from '../lib/werkvolgorde.js';
import { meetOnOProces,leesProcesToets } from '../lib/ono-procestoets.js';
import { maakOnOBord } from '../lib/ono-bord.js';
import { intakeContext,eerstePlan,planVoorOpdracht } from '../lib/opdrachtplan.js';

const now=Date.parse('2026-11-30T14:00:00Z'), dag='2026-11-30';
const werk=(id,extra={})=>({project:'kdp',ref:'plan:'+dag+':'+id,id,titel:id,wat:id,eigenaar:'Uitgever',status:'gepland',...extra});
const staat=items=>({gemaakt:new Date(now).toISOString(),sturing:{dag,rijen:[{id:'kdp',naam:'KDP',doel:{versie:'v1'},nu:{},regie:{},output:{inzet:items}}]}});

test('laatste voorwaarde en uitstel bepalen de uitvoerbare volgorde op elke horizon',()=>{
  const a=werk('omslag'),b=werk('binnenwerk'),c=werk('herindienen',{afhankelijkVan:[a.id,b.id]}),d=werk('advertentiebesluit',{beslisVoor:'2026-11-30T16:00:00Z',verliesBijUitstel:'Vandaag sluit het venster.'});
  const lijst=[a,b,c,d],volgorde=()=>werkvolgorde([{project:'kdp',dag,werk:lijst}]);
  const order=volgorde();
  for(const x of lijst){Object.assign(x,order('kdp',dag,x.id));x.volgorde=onoWerkstand(x,now);}
  assert.equal(a.directVrij.length,0);assert.equal(c.wachtOp.length,2);assert.equal(lijst.slice().sort(vergelijkOnowerk)[0].id,d.id);
  const s=staat(lijst),match=periode=>[...maakOnOBord(s,{project:'kdp',periode}).matchAll(/data-output-ref="([^"]+)"/g)].map(x=>x[1]);
  assert.deepEqual(match('dag'),match('vijfjaar'));assert.equal(match('week')[0],d.ref);
  Object.assign(a,{status:'klaar',bewijs:'https://example.org/a',geleverd:new Date(now).toISOString()});
  assert.deepEqual(volgorde()('kdp',dag,b.id).directVrij,['herindienen']);
  assert.equal(volgorde()('kdp',dag,c.id).wachtOp.length,1);
  Object.assign(b,{status:'klaar',bewijs:'https://example.org/b',geleverd:new Date(now).toISOString()});
  assert.deepEqual(volgorde()('kdp',dag,c.id).wachtOp,[]);
});
test('geleverd gaat naar evaluatie, nul wordt geleerd, onbekende meting blijft open',async()=>{
  const x=werk('route',{status:'klaar',verwachting:{meetmoment:'2026-11-30T13:00:00Z'},eersteVerwachting:{fase:'voor-levering',waarde:3,laag:1,hoog:4,eenheid:'bezoeken',periode:'dag',doelversie:'v1',t:'2026-11-29T13:00:00Z'}});
  const stand=()=>{x.volgorde=onoWerkstand(x,now);return staat([x,x]);};
  assert.equal(meetOnOProces(stand()).cijfers.toetsVerlopen,1);
  x.evaluatie={waarde:null,volgendeToets:'2026-12-01T14:00:00Z'};assert.equal(meetOnOProces(stand()).cijfers.toetsVerlopen,0);
  x.evaluatie={waarde:0,gezien:'2026-11-30T13:30:00Z',eenheid:'bezoeken',periode:'dag',doelversie:'v1',dekking:'volledig',toerekening:'direct',les:'Andere route toetsen.'};
  const m=meetOnOProces(stand());assert.equal(m.cijfers.afgerond,1);assert.equal(m.kalibratie[0].gemiddeldeFout,3);assert.equal(m.kalibratie[0].binnenBand,0);
  assert.match(maakOnOBord(stand(),{project:'kdp'}),/gemeten 0 bezoeken/);
  const p=await leesProcesToets({raw:async()=>[]},staat([x]),now);
  assert.equal(p.volgende,'2026-12-07T09:30:00-04:00');assert.equal(p.aanDeBeurt,false);
});
test('een specifieke bronopdracht behoudt het onderwerp bij intake en bij oude opgeslagen plannen',()=>{
  const command='Chek mail is iets met mom s word search los op .';
  const unrelated=werk('Maak de boekgids concreet en controleerbaar');
  const intake=intakeContext(command,'kdp',staat([unrelated]));
  assert.equal(intake.werk.length,0);assert.match(eerstePlan(intake).eerst,/mom’s word search/i);
  const oud={eerst:unrelated.titel,dagTot:dag,input:'Behoud mijn aanwijzing'};
  const actueel=planVoorOpdracht(command,oud);
  assert.match(actueel.eerst,/mom’s word search/i);assert.equal(actueel.dagTot,dag);assert.equal(actueel.input,oud.input);assert.equal(oud.eerst,unrelated.titel);
});
