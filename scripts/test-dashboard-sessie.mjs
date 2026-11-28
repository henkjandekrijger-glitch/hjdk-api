import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs/promises';
import { openDashboardSessie, leesDashboardSessie, dashboardKeuzeOk, metDashboardCsrf } from '../lib/dashboard-session.js';
import { executiveHtml } from '../lib/executive-ui.js';
import { EXECUTIVE_SCRIPT } from '../lib/executive-client.js';
const host='hjdk-api-henq.vercel.app',nu=Date.now();
function fixture(){const m=new Map(),headers={};return{kv:{get:async k=>m.get(k)??null,set:async(k,v)=>m.set(k,v)},req:{method:'GET',headers:{host}},res:{setHeader(k,v){headers[k]=v},getHeader(k){return headers[k]}},headers,m};}
async function sessie(){const f=fixture();f.s=await openDashboardSessie(f.kv,f.req,f.res,nu);f.cookie=f.headers['set-cookie'].split(';')[0];return f;}
const post=(cookie,extra={})=>({method:'POST',headers:{host,origin:'https://'+host,cookie,'sec-fetch-site':'same-origin',...extra}});
test('bestaande login opent de pagina zonder Telegram of extra gebruikershandeling',async()=>{
 const f=await sessie();assert.match(f.cookie,/^__Host-hnkjn-session=[a-f0-9]{64}$/);assert.match(f.headers['set-cookie'],/HttpOnly; Secure; SameSite=Strict/);
 assert.equal((await openDashboardSessie(f.kv,{...f.req,headers:{host,cookie:f.cookie}},f.res,nu+1000)).csrf,f.s.csrf);assert.equal(f.m.size,1);
 assert.equal(await dashboardKeuzeOk(f.kv,post(f.cookie),{csrf:f.s.csrf},nu+1000),true);
});
test('GET, API-sleutel, ontbrekende of verkeerde sessie zijn geen persoonlijke keuze',async()=>{
 const f=await sessie();
 for(const req of [f.req,post(''),post('__Host-hnkjn-session='+'f'.repeat(64)),post('',{authorization:'Bearer fixture-token'})])assert.equal(await dashboardKeuzeOk(f.kv,req,{csrf:f.s.csrf},nu),false);
 assert.equal(await dashboardKeuzeOk(f.kv,post(f.cookie),{csrf:'verkeerd'},nu),false);
 assert.equal(await dashboardKeuzeOk(f.kv,post(f.cookie),{},nu),false);
});
test('andere oorsprong en openbare domeinen kunnen geen browserkeuze bevestigen',async()=>{
 const f=await sessie();for(const extra of [{origin:'https://ander.invalid'},{origin:''},{'sec-fetch-site':'cross-site'},{host:'hnkjn.me',origin:'https://hnkjn.me'}])assert.equal(await dashboardKeuzeOk(f.kv,post(f.cookie,extra),{csrf:f.s.csrf},nu),false);
 await assert.rejects(openDashboardSessie(f.kv,{method:'GET',headers:{host:'hnkjn.me'}},f.res,nu),/beschermde pagina/);
});
test('verlopen sessie weigert wijzigingen en cookie overschrijft geen andere instellingen',async()=>{
 const f=fixture();f.headers['set-cookie']='dashai=browser';f.s=await openDashboardSessie(f.kv,f.req,f.res,nu);
 assert.equal(f.headers['set-cookie'].length,2);const cookie=f.headers['set-cookie'][1].split(';')[0];assert.equal(await leesDashboardSessie(f.kv,{headers:{host,cookie}},nu+31*86400000),null);
});
test('volledige lijst krijgt dezelfde bescherming op gewone POST-formulieren',()=>{
 const x=metDashboardCsrf('<form method="post"><button>Ja</button></form><form method="get"></form>','a'.repeat(48));assert.equal((x.match(/name="csrf"/g)||[]).length,1);assert.ok(x.includes('value="'+'a'.repeat(48)+'"'));
});
function browser(){
 class El{constructor(){this.children=[];this.dataset={};this.value='';this.attrs={};this.textContent='';}appendChild(e){this.children.push(e);return e;}replaceChildren(){this.children=[];}setAttribute(k,v){this.attrs[k]=v;}focus(){}querySelectorAll(){return [];}}
 const names=['conversation','status','message','compose','memory','project-picker','project-list','refresh','exec-state'];const nodes=Object.fromEntries(names.map(n=>[n,new El()])),caption=new El(),option=new El();option.dataset.project='';
 nodes['project-list'].querySelectorAll=()=>[option];nodes['exec-state'].textContent=JSON.stringify({csrf:'fixture-csrf',gemaakt:new Date().toISOString(),geheugen:{focus:'',detail:'kort',schoonNa:3,keuzes:0,patronen:[]},projecten:[],vragen:[],schoon:[],geparkeerd:[],feedback:[{titel:'Advies',tekst:'Advies'}],berichten:[],klaar:[],werk:{bezig:0,wacht:0}});
 const doc={getElementById:id=>nodes[id],createElement:()=>new El(),querySelector:()=>caption,querySelectorAll:q=>q==='[data-project]'?[option]:[],addEventListener(){}};
 const requests=[];const fetch=async(url,o={})=>{requests.push({url,o});return {ok:true,status:200,redirected:false,headers:{get:()=> 'application/json'},json:async()=>({ok:true,bericht:'Staat in je lijst.'})}};
 vm.runInNewContext(EXECUTIVE_SCRIPT,{document:doc,fetch,AbortSignal,Set,Date,Error,Intl,URL,console});return {nodes,requests};
}
test('chatopdracht gaat meteen met sessiebescherming naar de server',async()=>{
 const f=browser();f.nodes.message.value='Onderzoek de marge van dit boek';await f.nodes.compose.onsubmit({preventDefault(){}});
 assert.equal(f.requests.length,1);assert.equal(f.requests[0].o.method,'POST');const b=JSON.parse(f.requests[0].o.body);assert.equal(b.csrf,'fixture-csrf');assert.equal(JSON.parse(b.doe).coach.actie,'bericht');assert.equal(b.koppel,undefined);
 assert.ok(!EXECUTIVE_SCRIPT.includes('send-code')&&!EXECUTIVE_SCRIPT.includes('device-form'));
});
test('coach toont geen koppelvak; echte serverroute controleert sessie voor persoonlijke acties',async()=>{
 const d={gemaakt:new Date().toISOString(),vandaag:'2026-11-28',wacht:[],projecten:[],taken:{taken:[],accounts:{},weg:{},gewoon:[]}};const h=executiveHtml(d,{csrf:'a'.repeat(48)});
 assert.ok(!h.includes('Stuur code naar Telegram')&&!h.includes('id="device"'));assert.ok(h.includes('"csrf":"'+'a'.repeat(48)+'"'));
 const src=await fs.readFile(new URL('../fn/mm.js',import.meta.url),'utf8');assert.ok(src.indexOf('await DS.dashboardKeuzeOk(kv,req,fb)')<src.indexOf("await T.zetTaken(kv, b, 'Henkjan'"));assert.ok(!src.includes('await T.koppelVraag(kv)'));
});
