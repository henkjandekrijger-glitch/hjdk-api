// Regressietest koude start: node scripts/test-gids-koud.mjs (kopie van de render-opzet van test-gids-render.mjs).
import * as kerstcatModule from '../lib/kadoly-kerstcat.js';
import * as optijdModule from '../lib/kadoly-optijd.js';
import * as leeshoekModule from '../lib/kadoly-leeshoek.js';
// Integratietest van de echte route en SSR met een geïsoleerde catalogus/database.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as crypto from 'node:crypto';
import * as volledig from '../lib/gids-catalogus.js';
import * as indexnow from '../lib/gids-indexnow.js';
import * as bewijs from '../lib/gids-onderzoek.js';
import * as alle from '../lib/gidsen-alle.js';
import * as groei from '../lib/gids-groei.js';
import * as redactie from '../lib/kadoly-redactie.js';
import * as gidsen from '../lib/gidsen-kadoly.js';
import * as tvreken from '../lib/tvrekenhulp.js';
import * as openaifeed from '../lib/openaifeed.js';
import * as ontdekking from '../lib/gids-ontdekking.js';
import * as binnenkort from '../lib/binnenkort.js';
import * as gidsbeeld from '../lib/gidsbeeld.js';
import * as llmgat from '../lib/gids-llmgat.js';
const catalog=(fs.existsSync('catalog-audit.json') ? JSON.parse(fs.readFileSync('catalog-audit.json','utf8')) : ['Witte Phalaenopsis Orchidee', 'Bloempot wit', 'Tafellamp oplaadbaar', 'Bamboe sokken', 'Kaars rood', '3D houten puzzel', 'Vaas glas', 'Serviesset beige', ...Array.from({length:25},(_,i)=>'Glazen mok '+i)].map((t,i)=>({id:'oc_'+i,t,vr:true}))).map(i=>({...i,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0}));
for(const g of Object.values(gidsen.GIDSEN)) for(const k of g.keuze) if(k.pid&&!catalog.some(i=>i.id===k.pid)) catalog.push({id:k.pid,t:k.naam,vr:true,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0});
for(let k=0;k<140;k++)catalog.push({id:'oc_extra'+k,t:(k%2?'Mok':'Dinerbord')+' test '+k,vr:true,p:k+1,vk:3,c:'keuken',s:'servies',lt:3,l:Date.now()});
for(let k=0;k<140;k++)catalog.push({id:'oc_pot'+k,t:(k%2?'Bloempot voor binnen':'Plantenbak buiten')+' test '+k,vr:true,p:k+1,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_ring',t:'Metalen Paddenstoelring voor Plantenpotten',vr:true,p:20,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_4174005539848193',t:'Gevlochten Roze Bedbumper 2m Katoen voor Baby',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'oc_4174005507129345',t:'Grijze Baby Slaapzak met Fleece',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'dp_1019',t:'Yakiniku BBQ Kamado 22 inch XL',vr:true,p:1629,vk:0,lt:8,c:'wonen',s:'tuin',l:Date.now(),img:''});
// Koude start (4 dec 2026, taak yp941n): de startpagina mag een gids zonder leverbaar product niet linken, ook als het de eerste aanvraag na een koude start is.
const UIT=gidsen.GIDSEN['3d-houten-puzzel-volwassenen'];assert.ok(UIT,'gids bestaat');const uitPids=new Set(UIT.keuze.map(k=>k.pid));const anderePids=new Set(Object.entries(gidsen.GIDSEN).filter(([id])=>id!=='3d-houten-puzzel-volwassenen').flatMap(([,g])=>g.keuze.map(k=>k.pid)));for(const i of catalog)if(uitPids.has(i.id)&&!anderePids.has(i.id))i.vr=false;
const context=vm.createContext({console,URL,Buffer,Date,Set,Map,process:{env:{}},AbortSignal,fetch:()=>{throw Error('Geen externe requests in rendertest');}});
const synth=obj=>new vm.SyntheticModule(Object.keys(obj),function(){for(const [k,v]of Object.entries(obj))this.setExport(k,v);},{context});
const code=fs.readFileSync('fn/gids.js','utf8');
const kvCalls=[];
const kv={get:async k=>k==='hjdk:shop:cat'?{items:catalog}:null,set:async()=>{},raw:async cmd=>{kvCalls.push(cmd);return [];},mget:async(...keys)=>keys.map(()=>null)};
const nb=Object.fromEntries([...new Set([...code.matchAll(/NB\.([\w]+)/g)].map(m=>m[1]))].map(k=>[k,/^[A-Z_]+$/.test(k)?'':k==='blok'?()=>'':k==='mailKlaar'?async()=>false:k==='blokInfo'?async()=>({}):async()=>[]]));
const stubs={'../lib/kadoly-leeshoek.js':leeshoekModule,'../lib/kadoly-redactie.js':redactie,'../lib/kzux.js':{kzuxBlok:()=>''},'../lib/kadoly-kerstcat.js':kerstcatModule,'../lib/kadoly-optijd.js':optijdModule,'../lib/funnel.js':{funnelStap:async()=>null,funnelStand:async()=>({}),funnelHtml:()=>'',fnIdUitCookie:()=>null,isFnBot:()=>true,bronVan:()=>'',FN_JS:()=>''},'../lib/gidsen-alle.js':alle,'../lib/gids-indexnow.js':indexnow,'../lib/gids-catalogus.js':volledig,'../lib/db.js':{kv},'../lib/look.js':{lookNieuw:()=>''},'../lib/gidsen-kadoly.js':gidsen,'../lib/ai.js':{berichten:()=>{},HAIKU:'test'},'node:crypto':crypto,'../lib/kadoly-nieuws.js':nb,'../lib/gids-onderzoek.js':bewijs,'../lib/gids-groei.js':groei};
stubs['../lib/tvrekenhulp.js']=tvreken;
stubs['../lib/gids-ontdekking.js']=ontdekking;
stubs['../lib/binnenkort.js']=binnenkort;
stubs['../lib/gidsbeeld.js']=gidsbeeld;
stubs['../lib/gids-llmgat.js']=llmgat;
// Groepscadeaus horen niet bij deze SSR-proef; geen opslag, mail of betaalverkeer.
stubs['../lib/groepscadeau.js']={gcLijst:()=>[],gcLlms:()=>'',LIVE:new Set(),gcOp:()=>{throw Error('Geen groepscadeau-acties in gidstest');}};
const imports=[];
const module=new vm.SourceTextModule(code,{context,importModuleDynamically:async name=>{imports.push(name);if(name==='../lib/openaifeed.js'){const m=synth(openaifeed);await m.link(()=>{});await m.evaluate();return m;}throw Error('Geen externe modules in routeproef');}});await module.link(async name=>{if(!stubs[name])stubs[name]=await import(name);return synth(stubs[name]);});await module.evaluate();
async function render(query,host='gids.kadoly.com',opt={}){let body='',status=200;const headers={};const res={setHeader:(k,v)=>headers[k]=v,status(n){status=n;return this;},send(x){body=x;return this;},json(x){body=x;return this;},end(){return this;}};await module.namespace.default({url:'/api/gids?'+query,method:'GET',headers:{host,'user-agent':opt.ua||'render-test-bot'}},res);assert.equal(status,opt.status||200,typeof body==='string'?body.slice(0,200):JSON.stringify(body));if(typeof body==='string'&&body.includes('<html')){assert.equal((body.match(/<h1[ >]/g)||[]).length,1);for(const match of body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);}return {body,headers};}
// Eerste aanvraag na een koude start is de startpagina (LEVEND is dan nog niet gevuld).
const home=(await render('')).body;
assert.ok(!home.includes('href="/3d-houten-puzzel-volwassenen"'),'startpagina linkt niet naar een gids die 410 geeft');
assert.ok(home.includes('href="/sierpot-orchidee"')||home.includes('href="/lantaarn-voor-binnen"'),'andere gidsen blijven staan');
const gone=await render('slug=3d-houten-puzzel-volwassenen','gids.kadoly.com',{status:410});
assert.ok(typeof gone.body==='string'&&gone.body.includes('niet meer'),'gids zelf geeft 410');
// Alle interne gidslinks van de startpagina: geen enkele geeft 410 (zoekgidsen uit aparte modules geven in deze proef met nepcatalogus 404; alleen een 410 telt hier als fout).
let ok=0,overgeslagen=0;const fout=[];const hrefs=[...new Set([...home.matchAll(/<a[^>]* href="(\/[a-z0-9-]+)"/g)].map(m=>m[1]))];
for(const h of hrefs){const slug=h.slice(1);if(['redactie','op-tijd-voor-kerst','mij','nieuws','zoek','kies','vraag','partner','alle-producten','onderzoek-en-bronnen'].includes(slug)||slug.startsWith('categorie')||slug.startsWith('rubriek'))continue;try{await render('slug='+slug);ok++;}catch(e){if(/niet meer leverbaar|verkopen we niet meer/.test(String(e.message))){console.log('LINK GEEFT 410',slug);fout.push(slug);}else overgeslagen++;}}
assert.deepEqual(fout,[],'gidslinks op de startpagina geven geen fout');assert.ok(ok>=10,'minstens 10 gidslinks gecontroleerd op 200, overgeslagen: '+overgeslagen);
console.log('koude start: startpagina linkt alleen naar bestaande gidsen ('+hrefs.length+' links, '+ok+' op 200 getest, '+overgeslagen+' overgeslagen)');

