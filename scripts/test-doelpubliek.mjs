import assert from 'node:assert/strict';
import {test} from 'node:test';
import {groepen, controleVooruit, vensters} from '../lib/doelpubliek.js';
import {bezoekRijen,koppelCampagnelijnen,leesPubliek,FOTO,feit,curacaoRijen} from '../lib/doelbron.js';
import {doelPagina} from '../lib/doelpagina.js';
const nu = Date.parse('2026-12-10T14:00:00Z');
const w = vensters(nu);
const rij = (zone,dag,n,y,extra={}) => ({site:'x.nl',net:'propeller',doel:'aanmelding',camp:'77',zone,dag,n,y,...extra});
const rows = [rij('1',w.leerVan,100,35),rij('2',w.leerVan,500,10),rij('1',w.toetsVan,100,25),rij('2',w.toetsVan,500,10)];
test('selecteert vooraf en toetst tegen andere plekken in dezelfde context',()=>{
  const [g]=groepen(rows,{nu}); assert.deepEqual(g.bronfilter.include_zones,['1']); assert.equal(g.lift,12.5);
  const later = [...rows,rij('99',w.toetsTot,100,100),rij('99',w.toetsTot,100,100,{camp:'78'})];
  const c=groepen(later,{nu}).find(x=>x.campagne==='77');assert.deepEqual(c.selectie.map(x=>x.zone),['1']);assert.equal(c.bronfilter,null);
});
test('kleine aantallen, dubbelzinnige data en uitgesloten plekken leveren geen filter',()=>{
  assert.equal(groepen(rows,{nu,geblokkeerd:new Set(['propeller|1'])})[0].bronfilter,null);
  assert.equal(groepen([rij('1',w.toetsVan,3,6)],{nu}).length,0);
  assert.equal(groepen(rows.map(r=>({...r,net:'mondiad'})),{nu})[0].bronfilter,null);
  assert.equal(groepen(rows.map(r=>({...r,y:1})),{nu})[0].status,'onvoldoende_bewijs');
});
test('telt een uitkomst eenmaal, op de laatste voorafgaande landing, met vaste termijn',()=>{
  const b=(vid,site,t0)=>({vid,site,t0,mmc:'aabbccdd',camp:'1',zone:'2',net:'propeller'});
  const bezoek=new Map([['11111111',b('11111111','kadoly.com',nu-2000)],['22222222',b('22222222','kadoly.com',nu-1000)],['33333333',b('33333333','x.nl',nu-500)]]);
  const f=[['c:aabbccdd|koop',nu],['v:22222222|koop',nu],['v:22222222|abonnee',nu+2*86400000],['v:11111111|reactie',nu-3000]];
  const r=bezoekRijen(bezoek,f,new Map([['11111111',nu]]));
  assert.equal(r.find(x=>x.doel==='koop').y,1);assert.equal(r.find(x=>x.doel==='aanmelding').y,1);
  assert.equal(r.filter(x=>x.doel==='reactie'||x.doel==='abonnee').reduce((s,x)=>s+x.y,0),0);
});
test('verbindt uitsluitend klonen met dezelfde markt, aanbod, formaat en toestelsegment',()=>{
  const c=(camp,f)=>({camp,naam:'TODAYIN CURACAO NL | In-Page | '+f+' | kopie'});
  const r=koppelCampagnelijnen([rij('1',w.leerVan,10,1),rij('2',w.toetsTot,10,1,{camp:'8'}),rij('3',w.toetsTot,10,1,{camp:'9'})],[c('77','mobiel'),c('8','mobiel'),c('9','desktop')]);
  assert.equal(r[0].camp,'8');assert.deepEqual(r[0].broncampagnes,['8','77']);assert.notEqual(r[1].lijn,r[2].lijn);
});
test('eerder vastgezette lijst kan later slechter blijken',()=>{
  const c=controleVooruit([rij('1',w.toetsTot,200,0),rij('2',w.toetsTot,300,90)],['1'],w.toetsVan,w.toetsTot);
  assert.equal(c.oordeel,'slechter');assert.equal(c.overige.uitkomsten,90);
});
test('API trekt verouderde of nieuw geblokkeerde groep in',async()=>{
  const kv={get:async k=>k===FOTO?{t:nu,groepen:groepen(rows,{nu}),periode:w}:{zones:['1']}};
  const r=await leesPubliek(kv,{site:'x.nl',doel:'aanmelding'},nu);assert.equal(r.groepen[0].ingetrokken,true);assert.equal(r.groepen[0].bronfilter,null);
  assert.match(doelPagina(r),/inmiddels geblokkeerd/);
  assert.equal((await leesPubliek({get:async k=>k===FOTO?{t:nu-7*3600000,groepen:groepen(rows,{nu}),periode:w}:{}},{site:'x.nl',doel:'aanmelding'},nu)).groepen[0].bronfilter,null);
});
test('alleen eigen bevestigingen met herkomst; geen contactgegevens of tussendoelen',async()=>{
  const calls=[],kv={raw:async c=>calls.push(c)};
  assert.equal(await feit(kv,{vid:'jan@example.com',doel:'koop',t:nu}),false);
  assert.equal(await feit(kv,{cid:'aabbccdd',doel:'checkout',t:nu}),false);
  assert.equal(await feit(kv,{vid:'deadbeef',doel:'abonnee',t:nu}),true);
  assert.match(calls[0].join(' '),/HSETNX/); assert.match(calls[0].join(' '),/v:deadbeef\|abonnee/);
  assert.equal(curacaoRijen({dagen:[{dag:w.leerVan,rijen:[{net:'propeller',camp:'7',zone:'4',v:90,s:7,k:50}]}]})[0].y,7);
});
