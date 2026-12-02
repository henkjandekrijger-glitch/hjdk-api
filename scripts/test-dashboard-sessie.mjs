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
function browser(extra={},reply,search){
 class El{constructor(tag='div'){this.tag=tag;this.style={};this.children=[];this.dataset={};this.value='';this.attrs={};this.textContent='';}appendChild(e){this.children.push(e);return e;}replaceChildren(){this.children=[];}setAttribute(k,v){this.attrs[k]=v;}focus(){}addEventListener(t,fn){this.handlers=this.handlers||{};this.handlers[t]=fn;}querySelectorAll(q){return this.children.flatMap(e=>[...(q==='button'&&e.tag==='button'?[e]:[]),...e.querySelectorAll(q)])}}
 const names=['conversation','status','message','compose','memory','project-picker','project-list','refresh','exec-state'];const nodes=Object.fromEntries(names.map(n=>[n,new El()])),caption=new El(),option=new El();option.dataset.project='';
 const nav=new El('button');nav.dataset.mode='gesprek';nodes['project-list'].querySelectorAll=()=>[option];nodes['exec-state'].textContent=JSON.stringify({csrf:'fixture-csrf',gemaakt:new Date().toISOString(),geheugen:{focus:'',detail:'kort',schoonNa:3,keuzes:0,patronen:[]},projecten:[],vragen:[],schoon:[],geparkeerd:[],feedback:[{titel:'Advies',tekst:'Advies'}],berichten:[],klaar:[],werk:{bezig:0,wacht:0},...extra});
 const doc={getElementById:id=>nodes[id],createElement:tag=>new El(tag),querySelector:()=>caption,querySelectorAll:q=>q==='[data-project]'?[option]:q==='[data-mode]'?[nav]:[],addEventListener(){}};
 const requests=[];const fetch=async(url,o={})=>{requests.push({url,o});return {ok:true,status:200,redirected:false,headers:{get:()=> 'application/json'},json:async()=>reply||({ok:true,bericht:'Staat in je lijst.'})}};
 vm.runInNewContext(EXECUTIVE_SCRIPT,{document:doc,fetch,AbortSignal,Set,Date,Error,Intl,URL,URLSearchParams,console,...(search?{location:{search}}:{})});return {nodes,requests,nav};
}
test('chatbericht gaat meteen met sessiebescherming naar de assistent',async()=>{
 const f=browser();f.nodes.message.value='Onderzoek de marge van dit boek';await f.nodes.compose.onsubmit({preventDefault(){}});
 assert.equal(f.requests.length,1);assert.equal(f.requests[0].o.method,'POST');const b=JSON.parse(f.requests[0].o.body);assert.equal(b.csrf,'fixture-csrf');assert.equal(b.praat.tekst,'Onderzoek de marge van dit boek');assert.equal(b.koppel,undefined);
 assert.ok(!EXECUTIVE_SCRIPT.includes('send-code')&&!EXECUTIVE_SCRIPT.includes('device-form'));
});
test('coach toont geen koppelvak; echte serverroute controleert sessie voor persoonlijke acties',async()=>{
 const d={gemaakt:new Date().toISOString(),vandaag:'2026-11-28',wacht:[],projecten:[],taken:{taken:[],accounts:{},weg:{},gewoon:[]}};const h=executiveHtml(d,{csrf:'a'.repeat(48)});
 assert.ok(!h.includes('Stuur code naar Telegram')&&!h.includes('id="device"'));assert.ok(h.includes('"csrf":"'+'a'.repeat(48)+'"'));
 const src=await fs.readFile(new URL('../fn/mm.js',import.meta.url),'utf8');assert.ok(src.indexOf('await DS.dashboardKeuzeOk(kv,req,fb)')<src.indexOf("await T.zetTaken(kv, b, 'Henkjan'"));assert.ok(!src.includes('await T.koppelVraag(kv)'));
});

const row=()=>({id:'kdp',naam:'KDP-boeken',doel:{status:'bestaand',waarde:10000,eenheid:'USD nettowinst december',datum:'2026-12-31',tekst:'10000 USD nettowinst in december',versie:'bestaand-v1'},nu:{waarde:null,label:'Kosten ontbreken',kwaliteit:'onbekend'},verwacht:{waarde:null,onderbouwd:false,reden:'Kostendekking onvolledig'},tekort:null,status:'meting-nodig',actie:{soort:'measure',label:'Herstel dit cijfer',prompt:'Controleer alle advertenties en overige kosten'},output:{gemaakt:21,beoordeeld:0}});
const children=n=>n.children.flatMap(x=>[x,...children(x)]);
const find=(f,text)=>children(f.nodes.conversation).find(x=>x.textContent===text);
function withRow(r){return{sturing:{rijen:[r]},projecten:[{id:r.id,naam:r.naam}],klaar:[]}}
test('een cijferactie opent concrete projectinformatie en stuurt de juiste meetopdracht',async()=>{
 const f=browser(withRow(row()),undefined,'?project=kdp&regieview=vandaag');assert.ok(f.nodes.conversation.innerHTML.includes('10.000'));assert.ok(f.nodes.conversation.innerHTML.includes('<strong>onbekend</strong>'));assert.ok(f.nodes.conversation.innerHTML.includes('Kosten ontbreken'));
 await f.nodes.conversation.handlers.click({target:{closest:q=>q==='[data-doelo-action]'?{dataset:{doeloAction:'meting'}}:null}});const b=JSON.parse(JSON.parse(f.requests[0].o.body).doe);
 assert.equal(b.coach.project,'kdp');assert.equal(b.coach.actie,'bericht');assert.match(b.coach.tekst,/bestaand-v1/);assert.match(b.coach.tekst,/Herstel de outcome-meting/);
});
test('vaststellen met bezwaren vereist ook in de interface een expliciete eigen keuze',async()=>{
 const r=row();r.voorstel={waarde:10000,eenheid:r.doel.eenheid,datum:r.doel.datum,tekst:r.doel.tekst,versie:'c'.repeat(20),reviews:['strategie','uitvoering','data'].map((rol,i)=>({rol,agent:'agent-'+i,wie:'agent-'+i,onafhankelijk:true,oordeel:i===0?'aanpassen':'akkoord',toelichting:'Echte broncontrole met bezwaar'}))};
 r.actie={soort:'review',label:'Bekijk het doelvoorstel'};const f=browser(withRow(r),{ok:false,fout:'Ververs voor een actuele keuze'},'?project=kdp&regieview=vandaag');await f.nodes.conversation.handlers.click({target:{closest:q=>q==='[data-doelo-action]'?{dataset:{doeloAction:'meting'}}:null}});
 let b=find(f,'Stel deze outcome vast');assert.equal(b.disabled,true);const checkbox=children(f.nodes.conversation).find(x=>x.type==='checkbox');assert.ok(checkbox);
 checkbox.checked=true;checkbox.onchange();assert.equal(b.disabled,false);await b.onclick();
 const out=JSON.parse(JSON.parse(f.requests[0].o.body).doe).outcome;assert.equal(out.risicoAanvaard,true);assert.equal(out.versie,r.voorstel.versie);assert.equal(out.project,'kdp');
});
test('ingebedde tekst met hoekhaken blijft dezelfde tekst en breekt de JSON niet',()=>{
 const d={gemaakt:new Date().toISOString(),vandaag:'2026-11-28',wacht:[],projecten:[{id:'x',naam:'Een <voorbeeld>',doel:'</script><b>Geen HTML</b>'}],taken:{taken:[],accounts:{},weg:{},gewoon:[]}};
 const h=executiveHtml(d);const state=JSON.parse(h.match(/<script id="exec-state" type="application\/json">([\s\S]*?)<\/script>/)[1]);assert.equal(state.projecten[0].naam,'Een <voorbeeld>');assert.equal(state.projecten[0].doel,'</script><b>Geen HTML</b>');
});

test('de directe projectafspraaklink opent de juiste selectie zonder schermtaakparameter',()=>{
 const f=browser(withRow(row()),undefined,'?regieview=afspraak&project=kdp');assert.ok(find(f,'Eén keer afspreken. Dagelijks beter sturen.'));assert.ok(find(f,'KDP-boeken'));assert.ok(find(f,'Laat afspraak of dagplan aanscherpen'));assert.equal(f.requests.length,0);
});


test('automatisch opgestelde opdrachten worden kort getoond met volledige tekst achter Details',()=>{
 const tekst='Outcome-regie kdp. '+ 'Technische opdracht en bronversie. '.repeat(25),f=browser({berichten:[{rol:'jij',project:'kdp',tekst,t:new Date().toISOString()},{rol:'coach',project:'kdp',tekst:'Oud bericht van gisteren',t:'2026-11-30T12:00:00Z'}],projecten:[{id:'kdp',naam:'KDP-boeken'}]});
 f.nav.onclick();const message=f.nodes.conversation.children.find(x=>x.className==='me');
 assert.equal(message.children[0].textContent,'Opdracht voor KDP-boeken');
 const detail=message.children.find(x=>x.tag==='details');assert.equal(detail.children[0].textContent,'Details');assert.equal(detail.children[1].textContent,tekst);
 assert.ok(!JSON.stringify(f.nodes.conversation.children.map(x=>x.textContent)).includes('Oud bericht'),'chat start leeg: oude berichten niet tonen');
});
