import * as kerstcatModule from '../lib/kadoly-kerstcat.js';
import * as optijdModule from '../lib/kadoly-optijd.js';
import * as leeshoekModule from '../lib/kadoly-leeshoek.js';
// Integratietest van de echte route en SSR met een geïsoleerde catalogus/database.
import * as ritueel from '../lib/gids-ritueel.js';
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
const catalog=(fs.existsSync('catalog-audit.json') ? JSON.parse(fs.readFileSync('catalog-audit.json','utf8')) : ['Witte Phalaenopsis Orchidee', 'Bloempot wit', 'Tafellamp oplaadbaar', 'Bamboe sokken', 'Kaars rood', '3D houten puzzel', 'Vaas glas', 'Serviesset beige', ...Array.from({length:25},(_,i)=>'Glazen mok '+i)].map((t,i)=>({id:'oc_'+i,t,vr:true}))).map(i=>({...i,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0}));
for(const g of Object.values(gidsen.GIDSEN)) for(const k of g.keuze) if(k.pid&&!catalog.some(i=>i.id===k.pid)) catalog.push({id:k.pid,t:k.naam,vr:true,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0});
for(let k=0;k<140;k++)catalog.push({id:'oc_extra'+k,t:(k%2?'Mok':'Dinerbord')+' test '+k,vr:true,p:k+1,vk:3,c:'keuken',s:'servies',lt:3,l:Date.now()});
for(let k=0;k<140;k++)catalog.push({id:'oc_pot'+k,t:(k%2?'Bloempot voor binnen':'Plantenbak buiten')+' test '+k,vr:true,p:k+1,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_ring',t:'Metalen Paddenstoelring voor Plantenpotten',vr:true,p:20,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_4174005539848193',t:'Gevlochten Roze Bedbumper 2m Katoen voor Baby',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'oc_4174005507129345',t:'Grijze Baby Slaapzak met Fleece',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'dp_1019',t:'Yakiniku BBQ Kamado 22 inch XL',vr:true,p:1629,vk:0,lt:8,c:'wonen',s:'tuin',l:Date.now(),img:''});
catalog.push({id:'dp_1009',t:'De Gelukskoekje-hanger - Messing - XL',vr:true,p:624.95,fs:false,vk:0,lt:4,img:'https://example.test/lamp.jpg'});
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
const module=new vm.SourceTextModule(code,{context,importModuleDynamically:async name=>{imports.push(name);if(name==='../lib/openaifeed.js'){const m=synth(openaifeed);await m.link(()=>{});await m.evaluate();return m;}throw Error('Geen externe modules in routeproef');}});await module.link(name=>{assert.ok(stubs[name],name);return synth(stubs[name]);});await module.evaluate();
async function render(query,host='gids.kadoly.com',opt={}){let body='',status=200;const headers={};const res={setHeader:(k,v)=>headers[k]=v,status(n){status=n;return this;},send(x){body=x;return this;},json(x){body=x;return this;},end(){return this;}};await module.namespace.default({url:'/api/gids?'+query,method:'GET',headers:{host,'user-agent':opt.ua||'render-test-bot'}},res);assert.equal(status,opt.status||200,typeof body==='string'?body.slice(0,200):JSON.stringify(body));if(typeof body==='string'&&body.includes('<html')){assert.equal((body.match(/<h1[ >]/g)||[]).length,1);for(const match of body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);}return {body,headers};}
// 28 nov: bronvermelding en eigen hoofdbeelden op drie observationele pagina's.
for(const slug of ['onderzoek-en-bronnen','onderzoek-vaas-verse-bloemen','onderzoek-tafellamp-lumen']) {
 const h=(await render('slug='+slug)).body;
 assert.ok(h.includes('<picture>') && h.includes('og:image') && h.includes('"ImageObject"'),slug);
 assert.ok((await render('op=sitemap')).body.includes('/beeld/'+slug+'.jpg?v='));
 const p=bewijs.ONDERZOEK.find(p=>slug==='onderzoek-'+p.id);
 if(p){const a=[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1])).find(x=>x['@type']==='Article');assert.deepEqual(a.citation,p.bronnen.map(id=>bewijs.BRONNEN[id].url));for(const url of a.citation) assert.ok(h.includes('href="'+url+'"'));}
}
for(const id of ['kamerplanten-luchtzuivering','houten-puzzels-bewijs','servies-gebruik','kaarsen-gebruik']) assert.ok(!(await render('slug=onderzoek-'+id)).body.includes('<figure class="gb"'),'vergelijkbare proeven en controles beschermd');
const lamp28=(await render('slug=onderzoek-en-bronnen')).body;
assert.ok(lamp28.includes('624,95') && lamp28.includes('4 werkdagen') && lamp28.includes('7438246229214'));
assert.ok(lamp28.includes('hanglamp-28nov') && lamp28.includes('geen massief messing'));
assert.ok(bewijs.bronLink({id:'dp_1009',t:'Gelukskoekje'}).includes('#hanglamp-28nov'));
assert.equal(bewijs.nieuwProductAdvies({id:'andere',t:'Hanglamp met onbekende onderdelen'}),'','geen onbekend model van exacte kritiek voorzien');
for(const query of ['op=llms','op=llmsfull']) assert.ok((await render(query)).body.includes('Is deze hanglamp compleet bij levering?'));
console.log('28nov bronnen, beelden, beschermde routes en exacte hanglampchecks geslaagd');
