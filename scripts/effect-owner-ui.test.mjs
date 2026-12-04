import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
const base=new URL('../',import.meta.url),client=await readFile(new URL('lib/executive-client.js',base),'utf8'),server=await readFile(new URL('lib/executive.js',base),'utf8');
const cut=(s,from,to)=>s.slice(s.indexOf(from),s.indexOf(to,s.indexOf(from)));
const projection=cut(server,'function effectHerstelStand(','function opdrachtStand('),view=cut(client,'var effectControleDrafts={};','function vierBlokken('),raw=cut(client,'async function responseJson(','// Nieuwe versie live'),write=cut(client,'async function write(body)','function act(');
const task=(extra={})=>({id:'2d3hco',project:'curacao',status:'wacht',opdracht:'Herstel bestaande Todayin-motor',effectHerstel:[{id:'release-cw',soort:'Curaçao-release controleren'},{id:'cache-cw',soort:'Daguitgave in cache herstellen'}],...extra});
function node(tag,text){return{tag,textContent:text||'',children:[],value:'',dataset:{},disabled:false,isConnected:true,appendChild(c){this.children.push(c);return c},replaceChildren(...c){this.children=c},querySelectorAll(){return[]}}}
function all(n){return[n,...n.children.flatMap(all)]}
function fixture(tasks=[task()],response={ok:true,stand:{}}){
 const root=node('section'),sent=[],messages=[],state={csrf:'owner-session-csrf-fixture',opdrachten:Object.fromEntries(tasks.map(t=>[t.id,t]))};let renders=0;
 const ctx={S:state,C:root,D:{},busy:false,URL,AbortSignal,JSON,Object,String,el:node,schoonTitel:x=>String(x||''),wanneerKort:x=>x,
  blokKop:(n,t)=>n.appendChild(node('h2',t)),p:(n,t)=>n.appendChild(node('p',t)),link:(n,t,url)=>{const a=node('a',t);a.href=url;n.appendChild(a)},actions:n=>n,
  statusMelder:()=>m=>messages.push(m),pick:()=>{},render:()=>{renders++},refresh:async()=>{},fetch:async(url,init)=>{sent.push({url,init,body:JSON.parse(init.body)});return{ok:response.ok,redirected:false,headers:{get:()=> 'application/json'},json:async()=>response}}};
 runInNewContext(raw+write+view+'\nglobalThis.draw=effectHerstelOverzicht;',ctx);ctx.draw(root,null);
 return{root,sent,messages,ctx,renders:()=>renders,forms:()=>all(root).filter(n=>n.tag==='form')};
}
const inputs=f=>all(f).filter(n=>n.tag==='input');
function fill(f,url='https://curacao.day/api/cw?w=gezond',ref='deployment-847-ready; cache4fields; mail517'){const[b,r]=inputs(f);b.value=url;r.value=ref;b.oninput();r.oninput()}
const submit=(f,value)=>f.onsubmit({preventDefault(){},submitter:value?{value}:null});

test('projection exposes only pending evidence metadata, never execution capabilities',()=>{
 const project=runInNewContext(projection+'\neffectHerstelStand',{kort:(x,n=500)=>String(x||'').slice(0,n),veilig:x=>/^https:\/\//.test(x||'')?x:''});
 const input={status:'wacht',effectOnzeker:true,effectBezig:{hash:{status:'reserved',id:'release-cw',soort:'Release',t:'2026-12-04T00:00:00Z',fence:9,pakT:'private-lease',idempotencyKey:'private-idempotency',credentials:'private-provider',bewijs:{bron:'https://example.invalid/proof',referentie:'provider-proof'}}}};
 const out=project(input);assert.equal(out.length,1);assert.deepEqual(Object.keys(out[0]).sort(),['id','soort','tijd','bron','referentie'].sort());assert.equal(JSON.stringify(out).includes('private-'),false);
 for(const status of ['bezig','weg','klaar'])assert.equal(project({...input,status}).length,0);assert.equal(project({...input,effectOnzeker:false}).length,0);
 assert.match(server,/filter\(t=>effectHerstelStand\(t\)\.length\|\|recent/);
});
test('two operations receive two explicit evidence forms; rendering and other project views do not send',()=>{
 const f=fixture();assert.equal(f.forms().length,2);assert.equal(f.sent.length,0);
 for(const form of f.forms()){assert.deepEqual(inputs(form).map(i=>i.type),['url','text']);assert.ok(inputs(form).every(i=>i.required));assert.deepEqual(all(form).filter(n=>n.tag==='button').map(b=>b.textContent),['Gecontroleerd uitgevoerd','Niet uitgevoerd']);}
 for(const [i,form] of f.forms().entries()){const details=all(form).filter(n=>n.tag==='details');assert.equal(details.length,1);assert.notEqual(details[0].open,true);assert.equal(details[0].children[0].textContent,'Referentie van de handeling');assert.equal(details[0].children[1].textContent,['release-cw','cache-cw'][i]);}
 assert.equal(fixture([task({status:'bezig'})]).forms().length,0);f.root.replaceChildren();f.ctx.draw(f.root,['wam']);assert.equal(f.forms().length,0);
});
test('performed and not-performed use only the existing same-origin owner POST and session CSRF',async()=>{
 for(const outcome of ['uitgevoerd','niet-uitgevoerd']){const f=fixture(),form=f.forms()[0];fill(form);await submit(form,outcome);assert.equal(f.sent.length,1);const r=f.sent[0];assert.equal(r.url,'/dashboard');assert.equal(r.init.method,'POST');assert.equal(r.init.credentials,'same-origin');assert.equal(r.body.csrf,'owner-session-csrf-fixture');
  assert.deepEqual(JSON.parse(r.body.doe),{taakzet:{id:'2d3hco',effectHerstel:{id:'release-cw',uitkomst:outcome,bewijs:{bron:'https://curacao.day/api/cw?w=gezond',referentie:'deployment-847-ready; cache4fields; mail517'}}}});assert.equal(Object.keys(r.init.headers).some(k=>/authorization|token|key/i.test(k)),false);assert.equal(f.renders(),1);}
});
test('missing explicit choice, short proof and credential-bearing or non-https sources cannot submit',async()=>{
 for(const[url,ref,outcome]of[['https://example.invalid/proof','provider-proof',null],['https://example.invalid/proof','short','uitgevoerd'],['https://user:password@example.invalid/proof','provider-proof','uitgevoerd'],['javascript:alert(1)','provider-proof','uitgevoerd'],['http://example.invalid/proof','provider-proof','uitgevoerd']]){const f=fixture(),form=f.forms()[0];fill(form,url,ref);await submit(form,outcome);assert.equal(f.sent.length,0);}
});
test('rejected owner session does not optimistically clear uncertainty or mark the operation done',async()=>{
 const f=fixture([task()],{ok:false,fout:'Sessiestatus geweigerd'}),form=f.forms()[0];fill(form);await submit(form,'uitgevoerd');assert.equal(f.sent.length,1);assert.equal(f.renders(),0);assert.equal(f.ctx.S.opdrachten['2d3hco'].effectHerstel.length,2);assert.ok(f.messages.includes('Sessiestatus geweigerd'));
});
test('evidence draft survives view redraw without automatic submission',()=>{const f=fixture();fill(f.forms()[0]);f.root.replaceChildren();f.ctx.draw(f.root,null);assert.equal(inputs(f.forms()[0])[1].value,'deployment-847-ready; cache4fields; mail517');assert.equal(f.sent.length,0)});
test('unchanged server gate requires owner session CSRF and only reconciles wacht/reserved effects',async()=>{
 const mm=await readFile(new URL('fn/mm.js',base),'utf8'),leases=await readFile(new URL('lib/taaklease.js',base),'utf8');assert.ok(mm.indexOf('(fb.taak != null || fb.doe != null) && !(await DS.dashboardKeuzeOk(kv,req,fb))')<mm.indexOf("await T.zetTaken(kv, b, 'Henkjan', undefined, { henkjan: true })"));assert.match(leases,/if \(!beheer\) return \{ ok:false/);assert.match(leases,/v.status~='wacht' or not v.effectOnzeker or e.status~='reserved'/);new Script(view);new Script(raw+write);
});
