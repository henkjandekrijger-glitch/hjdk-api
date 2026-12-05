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
import * as zoek from '../lib/gidsen-zoek.js';
import * as ritueel from '../lib/gids-ritueel.js';
import * as shop from '../lib/gids-shop.js';
const catalog=(fs.existsSync('catalog-audit.json') ? JSON.parse(fs.readFileSync('catalog-audit.json','utf8')) : ['Witte Phalaenopsis Orchidee', 'Bloempot wit', 'Tafellamp oplaadbaar', 'Bamboe sokken', 'Kaars rood', '3D houten puzzel', 'Vaas glas', 'Serviesset beige', ...Array.from({length:25},(_,i)=>'Glazen mok '+i)].map((t,i)=>({id:'oc_'+i,t,vr:true}))).map(i=>({...i,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0}));
for(const g of Object.values(gidsen.GIDSEN)) for(const k of g.keuze) if(k.pid&&!catalog.some(i=>i.id===k.pid)) catalog.push({id:k.pid,t:k.naam,vr:true,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0});
for(let k=0;k<140;k++)catalog.push({id:'oc_extra'+k,t:(k%2?'Mok':'Dinerbord')+' test '+k,vr:true,p:k+1,vk:3,c:'keuken',s:'servies',lt:3,l:Date.now()});
for(let k=0;k<140;k++)catalog.push({id:'oc_pot'+k,t:(k%2?'Bloempot voor binnen':'Plantenbak buiten')+' test '+k,vr:true,p:k+1,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_ring',t:'Metalen Paddenstoelring voor Plantenpotten',vr:true,p:20,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_4174005539848193',t:'Gevlochten Roze Bedbumper 2m Katoen voor Baby',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'oc_4174005507129345',t:'Grijze Baby Slaapzak met Fleece',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'dp_1019',t:'Yakiniku BBQ Kamado 22 inch XL',vr:true,p:1629,vk:0,lt:8,c:'wonen',s:'tuin',l:Date.now(),img:''});
catalog.push({id:'dp_1009',t:'De Gelukskoekje-hanger - Messing - XL',vr:true,p:624.95,fs:false,vk:0,lt:4,img:'https://example.test/lamp.jpg'});
catalog.push({id:'oc_4251974389186561', t:'Rozenkwarts', p:82.95, vr:true});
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
stubs['../lib/gidsen-zoek.js']=zoek;
// Groepscadeaus horen niet bij deze SSR-proef; geen opslag, mail of betaalverkeer.
stubs['../lib/groepscadeau.js']={gcLijst:()=>[],gcLlms:()=>'',LIVE:new Set(),gcOp:()=>{throw Error('Geen groepscadeau-acties in gidstest');}};
stubs['../lib/gids-ritueel.js']=ritueel;
const imports=[];
const module=new vm.SourceTextModule(code,{context,importModuleDynamically:async name=>{imports.push(name);if(name==='../lib/bol.js'){const products=Object.values(ritueel.RITUEEL).flatMap(g=>g.bolKeuzes||[]).map(p=>({id:p.id,price:29.95,image:'https://media.s-bol.com/example.jpg',url:'https://www.bol.com/nl/nl/p/'+p.id+'/'}));const m=synth({searchCached:async()=>({products})});await m.link(()=>{});await m.evaluate();return m;}if(name==='../lib/openaifeed.js'||name==='../lib/gids-shop.js'){const m=synth(name==='../lib/gids-shop.js'?shop:openaifeed);await m.link(()=>{});await m.evaluate();return m;}throw Error('Geen externe modules in routeproef');}});await module.link(name=>{assert.ok(stubs[name],name);return synth(stubs[name]);});await module.evaluate();
async function render(query,host='gids.kadoly.com',opt={}){let body='',status=200;const headers={};const res={setHeader:(k,v)=>headers[k]=v,status(n){status=n;return this;},send(x){body=x;return this;},json(x){body=x;return this;},end(){return this;}};await module.namespace.default({url:'/api/gids?'+query,method:'GET',headers:{host,'user-agent':opt.ua||'render-test-bot'}},res);assert.equal(status,opt.status||200,typeof body==='string'?body.slice(0,200):JSON.stringify(body));if(typeof body==='string'&&body.includes('<html')){assert.equal((body.match(/<h1[ >]/g)||[]).length,1);for(const match of body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);}return {body,headers};}

for(const g of Object.values(ritueel.RITUEEL)){
 const {body}=await render('slug='+g.slug);
 assert.ok(body.includes(g.h1) && body.includes('Welke keuze past bij jou?'));
 assert.ok(body.includes('rel="canonical" href="https://gids.kadoly.com/'+g.slug+'"'));
 assert.ok((g.cta ? body.includes(g.cta.tekst) && body.includes('href="'+g.cta.href+'"') && !body.includes('Onze eerste keus') : body.includes('Onze eerste keus')) && !body.includes('<figure class="gb"') && body.includes('Bronnen en beperkingen'));
 if(g.rubriek==='sparen') assert.ok(!body.includes('/klankschaal-kiezen') && body.includes('Wanneer start samen sparen bij Kadoly?') && body.includes('"@type":"FAQPage"'));
 assert.equal(body.includes('Nu kopen'), Boolean(g.producten));
 assert.equal(body.includes('https://partner.bol.com/click'), Boolean(g.bolKeuzes));
 if(g.bolKeuzes) assert.ok(body.includes('https://media.s-bol.com/example.jpg') && body.includes('Bekijk bij bol.com'));
 for(const b of g.bronnen.filter(b=>!b[1].includes('&')))assert.ok(body.includes(b[1]));
 for(const op of ['sitemap','llms','llmsfull'])
  assert.ok((await render('op='+op)).body.includes('https://gids.kadoly.com/'+g.slug));
}
const home=(await render('')).body; assert.ok(home.includes('id="sparen"') && home.includes('/samen-sparen-voor-gratis-producten'));
console.log('Ritueel en samen sparen: echte gidspagina’s, ook zonder voorraad, met bronnen, sitemap en beide LLM-exporten.');
