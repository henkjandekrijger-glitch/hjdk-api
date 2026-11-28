import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { koppelVraag, koppelCode, koppelStand, toestelOk } from '../lib/taken.js';
import { EXECUTIVE_SCRIPT } from '../lib/executive-client.js';
const now=Date.now();
function memory(){const m=new Map(),h=new Map();return {m,h,get:async k=>m.get(k)??null,set:async(k,v)=>m.set(k,v),raw:async a=>{
 if(a[0]==='GET')return m.get(a[1])??null;
 if(a[0]==='SET'){if(a.includes('NX')&&m.has(a[1]))return null;m.set(a[1],a[2]);return 'OK';}
 if(a[0]==='DEL')return m.delete(a[1]);
 if(a[0]==='HSET'){h.set(a[1]+'|'+a[2],a[3]);return 1;}
 if(a[0]==='HGET')return h.get(a[1]+'|'+a[2])??null;throw Error(a[0]);
}};}
test('mislukte bezorging laat geen geldige code of valse wachttijd achter',async()=>{
 const kv=memory();assert.equal((await koppelVraag(kv,async()=>false,now)).ok,false);assert.equal(kv.m.has('mm:dash:koppel'),false);assert.equal(kv.m.has('mm:dash:koppel:rem'),false);
 assert.equal((await koppelVraag(kv,async()=>true,now)).ok,true);
});
test('code verloopt echt na vijftien minuten en een foute poging verlengt niet',async()=>{
 const kv=memory();let text='';await koppelVraag(kv,async t=>(text=t,true),now);const code=text.match(/[0-9]{6}/)[0];
 assert.equal((await koppelCode(kv,'000000','test',now+14*60000)).ok,false);assert.equal((await koppelCode(kv,code,'test',now+16*60000)).ok,false);
});
test('status bevestigt alleen een echt bewaarde koppeling en toont nooit de code',async()=>{
 const kv=memory();let text='';await koppelVraag(kv,async t=>(text=t,true),now);const code=text.match(/[0-9]{6}/)[0],before=await koppelStand(kv,'',false,now);
 assert.equal(before.aangevraagd,true);assert.equal(before.toestel,false);assert.ok(!JSON.stringify(before).includes(code));
 const x=await koppelCode(kv,code,'test',now+1000);assert.ok(x.ok);assert.equal((await koppelStand(kv,x.id,false,now+1000)).toestel,true);assert.equal(await toestelOk(kv,'f'.repeat(36)),false);
 assert.equal((await koppelCode(kv,code,'test',now+2000)).ok,false);
});
test('de productieroute kiest de directe persoonlijke verbinding, niet de uurbundel',async()=>{
 const old={fetch:globalThis.fetch,key:process.env.MELD_SLEUTEL,url:process.env.MELD_URL};
 process.env.MELD_SLEUTEL='fixture-secret';process.env.MELD_URL='https://relay.invalid';
 const calls=[];globalThis.fetch=async(url,o)=>{calls.push({url,body:JSON.parse(o.body)});return {ok:true,json:async()=>({ok:true,verstuurd:true,direct:true})}};
 try{const x=await koppelVraag(memory(),undefined,now);assert.equal(x.ok,true);assert.equal(calls[0].body.soort,'toestelcode');assert.match(calls[0].body.code,/^[0-9]{6}$/);assert.ok(!('tekst'in calls[0].body));
 globalThis.fetch=async()=>({ok:true,json:async()=>({ok:true,wacht:1,verstuurd:0})});assert.equal((await koppelVraag(memory(),undefined,now)).ok,false);
 }finally{globalThis.fetch=old.fetch;for(const [name,value]of [['MELD_SLEUTEL',old.key],['MELD_URL',old.url]])if(value===undefined)delete process.env[name];else process.env[name]=value;}
});

function browser({html=false,cookie=true}={}){
 class El{constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.value='';this.hidden=false;this.disabled=false;this.attrs={};this.textContent='';}appendChild(e){this.children.push(e);return e;}replaceChildren(){this.children=[];}setAttribute(k,v){this.attrs[k]=v;}focus(){}scrollIntoView(){}querySelectorAll(){return [];}querySelector(){return null;}}
 const names=['conversation','status','message','compose','device','device-status','device-login','device-form','device-code','confirm-device','send-code','memory','project-picker','project-list','refresh','close-device','exec-state'];
 const nodes=Object.fromEntries(names.map(n=>[n,new El()])),caption=new El(),option=new El('button');option.dataset.project='';
 nodes['project-list'].querySelectorAll=()=>[option];nodes['project-list'].querySelector=()=>option;nodes['project-list'].firstElementChild=option;
 nodes['exec-state'].textContent=JSON.stringify({gemaakt:new Date().toISOString(),geheugen:{focus:'',detail:'kort',schoonNa:3,keuzes:0,patronen:[]},projecten:[],vragen:[],schoon:[],geparkeerd:[],feedback:[{titel:'Voorbeeld',tekst:'Voorbeeld'}],berichten:[],klaar:[],werk:{bezig:0,wacht:0},toestel:false});
 const doc={getElementById:id=>nodes[id],createElement:t=>new El(t),querySelector:()=>caption,querySelectorAll:q=>q==='[data-project]'?[option]:[],addEventListener(){}};
 const requests=[];const fetch=async(url,o={})=>{requests.push({url,o});return {ok:true,status:200,redirected:html,headers:{get:()=>html?'text/html':'application/json'},json:async()=>url.includes('vorm=toestel')?{ok:true,toestel:cookie,gereed:true}:{ok:true}}};
 vm.runInNewContext(EXECUTIVE_SCRIPT,{document:doc,fetch,AbortSignal,Set,Date,Error,Intl,URL,console});return {nodes,requests};
}
test('codebezorging geeft de terugmelding in het zichtbare koppelvak',async()=>{
 const b=browser();await b.nodes['send-code'].onclick.call(b.nodes['send-code']);assert.match(b.nodes['device-status'].textContent,/naar jouw Telegram gestuurd/);assert.equal(b.nodes['device-form'].hidden,false);assert.equal(b.nodes['send-code'].disabled,false);
});
test('HTML van de inlogpagina wordt een begrijpelijke sessiemelding',async()=>{
 const b=browser({html:true});await b.nodes['send-code'].onclick.call(b.nodes['send-code']);assert.match(b.nodes['device-status'].textContent,/inlogsessie is verlopen/);assert.equal(b.nodes['device-login'].hidden,false);
});
test('een geaccepteerde code geldt pas als gekoppeld als de cookie terugkomt',async()=>{
 const b=browser({cookie:false});b.nodes['device-code'].value='123456';await b.nodes['device-form'].onsubmit({preventDefault(){}});assert.match(b.nodes['device-status'].textContent,/niet bewaard/);assert.equal(b.nodes['device-code'].value,'123456');
 const good=browser();good.nodes['device-code'].value='123456';await good.nodes['device-form'].onsubmit({preventDefault(){}});assert.equal(good.nodes['device'].hidden,true);assert.equal(good.nodes['device-code'].value,'');assert.ok(good.requests.some(x=>x.url.includes('vorm=toestel')));
});
