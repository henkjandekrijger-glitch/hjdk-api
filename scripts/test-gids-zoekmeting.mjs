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
import * as radar from '../lib/gidsen-radar.js';
import { shopGidsHtml } from '../lib/gids-shop.js';
const catalog=(fs.existsSync('catalog-audit.json') ? JSON.parse(fs.readFileSync('catalog-audit.json','utf8')) : ['Witte Phalaenopsis Orchidee', 'Bloempot wit', 'Tafellamp oplaadbaar', 'Bamboe sokken', 'Kaars rood', '3D houten puzzel', 'Vaas glas', 'Serviesset beige', ...Array.from({length:25},(_,i)=>'Glazen mok '+i)].map((t,i)=>({id:'oc_'+i,t,vr:true}))).map(i=>({...i,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0}));
for(const g of Object.values(gidsen.GIDSEN)) for(const k of g.keuze) if(k.pid&&!catalog.some(i=>i.id===k.pid)) catalog.push({id:k.pid,t:k.naam,vr:true,p:20,vk:4.95,c:'wonen',s:'decoratie',lt:3,l:Date.now(),img:'',sc:0});
for(let k=0;k<140;k++)catalog.push({id:'oc_extra'+k,t:(k%2?'Mok':'Dinerbord')+' test '+k,vr:true,p:k+1,vk:3,c:'keuken',s:'servies',lt:3,l:Date.now()});
for(let k=0;k<140;k++)catalog.push({id:'oc_pot'+k,t:(k%2?'Bloempot voor binnen':'Plantenbak buiten')+' test '+k,vr:true,p:k+1,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_ring',t:'Metalen Paddenstoelring voor Plantenpotten',vr:true,p:20,vk:3,c:'wonen',s:'planten',lt:3,l:Date.now()});
catalog.push({id:'oc_4174005539848193',t:'Gevlochten Roze Bedbumper 2m Katoen voor Baby',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'oc_4174005507129345',t:'Grijze Baby Slaapzak met Fleece',vr:true,p:20,vk:4.95,lt:8,c:'kids',s:'baby',l:Date.now()+60000,img:''});
catalog.push({id:'dp_1019',t:'Yakiniku BBQ Kamado 22 inch XL',vr:true,p:1629,vk:0,lt:8,c:'wonen',s:'tuin',l:Date.now(),img:''});
// Vier duidelijk verschillende, leverbare kussens plus een uitverkochte kandidaat.
for (const [id,t,p] of [['oc_990000001','Katoenen Sierkussen Blauw 40x40',29],['oc_990000002','Linnen Kussenhoes Naturel 50x50',35],['oc_990000003','Velours Sierkussen Groen Rond',42],['oc_990000004','Wollen Sierkussen Rood 60x40',55]]) catalog.push({id,t,p,vk:4.95,vr:true,c:'wonen',s:'sierkussens',lt:3,l:Date.now(),img:'https://example.test/'+id+'.jpg'});
for(const t of ['Hondenkussen voor sofa','Kattenkussen voor vensterbank','Kussen met kat','Katkussen zacht','Sierkussen voor katten','Kussenhoes kattenmand'])catalog.push({id:'oc_99888'+catalog.length,t,p:30,vk:4.95,vr:true,c:'wonen',s:'sierkussens',lt:3,l:Date.now(),img:'https://example.test/dier.jpg'});
catalog.push({id:'oc_990000005',t:'Sierkussen Uitverkocht Geel',p:30,vk:4.95,vr:false,c:'wonen',s:'sierkussens',lt:3,l:Date.now(),img:'https://example.test/uit.jpg'});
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
stubs['../lib/gidsen-zoek.js']=zoek;
stubs['../lib/gids-ritueel.js']=ritueel;
// Op tijd voor kerst (taak vlarhi) hoort niet bij deze SSR-proef; fn/gids.js importeert de module alleen als namespace.
stubs['../lib/kadoly-optijd.js']={OPTIJD_G:'optijd'};
const imports=[];
const renderFouten=[];
context.console={...console,error:(...args)=>{renderFouten.push(args.join(' '));}};
const module=new vm.SourceTextModule(code,{context,importModuleDynamically:async name=>{imports.push(name);if(name==='../lib/gidsen-radar.js'||name==='../lib/gidsen-alle.js'||name==='../lib/openaifeed.js'||name==='../lib/gids-shop.js'){const m=synth(name==='../lib/gidsen-radar.js'?radar:name==='../lib/gidsen-alle.js'?alle:name==='../lib/gids-shop.js'?{shopGidsHtml}:openaifeed);await m.link(()=>{});await m.evaluate();return m;}throw Error('Geen externe modules in routeproef');}});await module.link(name=>{assert.ok(stubs[name],name);return synth(stubs[name]);});await module.evaluate();
async function render(query,host='gids.kadoly.com',opt={}){let body='',status=200;const headers={};const res={setHeader:(k,v)=>headers[k]=v,status(n){status=n;return this;},send(x){body=x;return this;},json(x){body=x;return this;},end(){return this;}};await module.namespace.default({url:'/api/gids?'+query,method:'GET',headers:{host,'user-agent':opt.ua||'render-test-bot',cookie:opt.cookie||''}},res);assert.equal(status,opt.status||200,typeof body==='string'?body.slice(0,200):JSON.stringify(body));if(typeof body==='string'&&body.includes('<html')){assert.equal((body.match(/<h1[ >]/g)||[]).length,1);for(const match of body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);}return {body,headers};}

// De server-HTML bevat alle zoekgidsen in de bestaande uitklaplijst, ook zonder JavaScript.
const homeHtml=(await render('')).body;
const section=homeHtml.match(/<section[^>]*aria-labelledby="gidsen"[^>]*>([\s\S]*?)<\/section>/)?.[1];
assert.ok(section, 'bestaande Gidsenlijst aanwezig');
const homeLinks=ontdekking.gidsOntdekking(section,'https://gids.kadoly.com/').gidsLinks;
for(const slug of [...zoek.NIEUW_SLUGS,...zoek.BOL_SLUGS]) {
  const found=homeLinks.filter(x=>x.url==='https://gids.kadoly.com/'+slug);
  assert.equal(found.length,1,slug+' één gewone homepagelink');
  assert.equal(found[0].volgbaar,true,slug+' volgbaar');
  assert.equal(found[0].tekst,(zoek.nieuweGids(slug)||zoek.bolGids(slug)).h1+' →',slug+' beschrijvende titel');
}
const legacy=gidsen.GIDS_IDS.filter(id=>gidsen.GIDSEN[id].keuze.some(k=>catalog.some(i=>i.id===k.pid&&i.vr!==false)));
assert.deepEqual(homeLinks.slice(0,8).map(x=>new URL(x.url).pathname),legacy.slice(0,8).map(id=>'/'+gidsen.GIDSEN[id].slug),'eerste acht gidsen ongewijzigd');
assert.equal(new Set(homeLinks.map(x=>x.url)).size,homeLinks.length,'geen dubbele gidslinks');
assert.ok(section.includes('Toon alle '+homeLinks.length+' gidsen'),'teller omvat alle gidslinks');
assert.ok(section.includes('<details class="si-meer">'),'bestaande rustige uitklapvorm blijft');
assert.ok(!/<meta[^>]+(?:name="robots"[^>]+content="[^"]*noindex|content="[^"]*noindex[^>]+name="robots")/i.test(homeHtml),'homepage indexeerbaar');
console.log('ok homepage: tien nieuwe gidslinks, titels, volgorde, telling en uitklapvorm; echte SSR');

// De nieuwe radargidsen worden echt geladen, niet stil door catch overgeslagen.
const radarHtml=(await render('slug=sierkussen')).body;
assert.ok(imports.includes('../lib/gidsen-radar.js'),'echte radarmodule geladen');
assert.deepEqual(renderFouten,[],'geen stil ingeslikte radar-/renderfouten');
const koopLinks=[...radarHtml.matchAll(/href="([^"]*\/naar\/[^"]*)"/g)].map(m=>new URL(m[1].replace(/&amp;/g,'&'),'https://gids.kadoly.com'));
assert.ok(koopLinks.length>=4,'radargids heeft productuitgangen');
for(const link of koopLinks){
 assert.equal(link.searchParams.get('g'),'sierkussen','concrete gidsbron blijft behouden');
 assert.ok(['p','k'].includes(link.searchParams.get('a')),'details- of kooparm expliciet');
 assert.notEqual(link.pathname,'/naar/oc_990000005','uitverkochte kandidaat niet koopbaar getoond');
 assert.ok(!link.pathname.startsWith('/naar/oc_99888'),'dierenkussens blijven uitgesloten');
}
for(const id of ['oc_990000001','oc_990000002','oc_990000003','oc_990000004'])assert.ok(koopLinks.some(u=>u.pathname==='/naar/'+id&&u.searchParams.get('a')==='k'),id+' heeft directe koopuitgang');
assert.ok(radarHtml.includes('rel="canonical" href="https://gids.kadoly.com/sierkussen"'),'canonical bij echte radargids');
console.log('ok radargids: echte module, vier leverbare keuzes, broncode, kooparmen en uitverkochtfilter; geen live events');

// De echte tellerroute, met alleen een lokale fake-KV. Geen live signalen of netwerkverkeer.
for (const slug of [...zoek.NIEUW_SLUGS, ...zoek.BOL_SLUGS, ...Object.keys(zoek.SCHERP)]) {
  kvCalls.length=0;
  for(const event of ['v-pinterest','koop','bol','details']) await render('op=tel&g='+slug+'&s='+event,'gids.kadoly.com',{ua:'Mozilla/5.0',status:204});
  for(const event of ['v-pinterest','koop','bol','details']) assert.ok(kvCalls.some(c=>c[0]==='HINCRBY'&&c[1].startsWith('gk:d:')&&c[2]===slug+'|'+event),slug+' '+event);
  assert.ok(kvCalls.some(c=>c[0]==='HINCRBY'&&c[1]==='gk:p:'+slug&&c[2]==='_v'),slug+' pagina-event');
}
kvCalls.length=0;
for(const [slug,ua] of [['herenhorloge','Googlebot'],['onbekend-bestaat-niet','Mozilla/5.0']]) await render('op=tel&g='+slug+'&s=v-pinterest','gids.kadoly.com',{ua,status:204});
assert.equal(kvCalls.length,0,'bots en onbekende slugs blijven uitgesloten');
// Het echte browser-script uit het kooptemplate levert een bron-event en de juiste kliksoort.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const html=shopGidsHtml({...zoek.bolGids('herenhorloge'),slug:'herenhorloge'}, {esc,euro:x=>'EUR '+x,leverDatum:()=>new Date(),nlDatum:()=>'',items:[],alle:[]});
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('sendBeacon'));
let clicked;const events=[];
vm.runInNewContext(script,{URL,location:{href:'https://gids.kadoly.com/herenhorloge?utm_source=pinterest'},document:{referrer:'',addEventListener:(_,cb)=>clicked=cb},navigator:{sendBeacon:u=>events.push(new URL(u,'https://gids.kadoly.com').searchParams.get('s'))}});
assert.deepEqual(events,['v-pinterest']);
for(const href of ['https://partner.bol.com/click/click?p=2','https://gids.kadoly.com/naar/oc_1?a=k','https://gids.kadoly.com/naar/oc_1?a=p']) clicked({target:{closest:()=>({getAttribute:()=>href})}});
assert.deepEqual(events,['v-pinterest','bol','koop','details']);
console.log('ok 14 zoekgidsen: tellerroute, bron-event, koop/bol/details en botfilter; geen live writes');


// Leeshoek: vaste proefarm voert naar de keuzehulp of de bestaande gids, met aparte Clickmind-bronnen.
const proefBezoek = { ua: 'Mozilla/5.0', cookie: 'kdlh=keuze' };
const leeshoek = await render('slug=leeshoek&proef=1', 'gids.kadoly.com', proefBezoek);
assert.match(leeshoek.body, /Licht voor je leeshoek/);
assert.match(leeshoek.body, /g=leeshoek&b=leeshoek&a=k/);
assert.equal(leeshoek.headers['cache-control'], 'no-store');
const controle = await render('slug=leeshoek&proef=1', 'gids.kadoly.com', { ...proefBezoek, cookie: 'kdlh=gids' });
assert.match(controle.body, /g=leeshoek-controle&(?:amp;)?b=/);
assert.doesNotMatch(controle.body, /\/leeshoek\?proef=1/);
const gast = await render('slug=leeshoek&lang=en');
assert.match(gast.body, /Light for your reading nook/);
assert.match(gast.body, /"meet":false/);
assert.match(gast.body, /checkout\/oc_\d+\?lang=en/);
const ingang = await render('slug=oplaadbare-tafellamp');
assert.match(ingang.body, /\/leeshoek\?proef=1/);
kvCalls.length = 0;
for (const [g, s, ua] of [['leeshoek', 'mand-gevuld', 'Mozilla/5.0'], ['leeshoek-controle', 'v-pinterest', 'Mozilla/5.0'], ['leeshoek', 'koop', 'Mozilla/5.0'], ['leeshoek', 'advies-beide', 'Googlebot']]) {
  await render('op=tel&g=' + g + '&s=' + s, 'gids.kadoly.com', { ua, status: 204 });
}
assert.deepEqual(kvCalls.filter(c => c[0] === 'HINCRBY').map(c => c[2]), ['leeshoek|mand-gevuld', 'leeshoek-controle|v-pinterest']);
console.log('ok leeshoek: winkelroute, beide proefarmen, bron en mandje, Engelstalige rondleiding buiten de telling');
