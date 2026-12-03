import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { EXECUTIVE_SCRIPT } from '../lib/executive-client.js';
const response=value=>({ok:true,status:200,redirected:false,headers:{get:()=> 'application/json'},json:async()=>value});
// Independent copy of the established client DOM fixture. There are deliberately
// NO initial phase buttons: the delivered client must mount them inside its card.
function client({search='?project=kdp',prepare=()=>{},delayInstructions=false}={}){
 class Element {
  constructor(tag='div'){this.tag=tag;this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.style={};this.dataset={};this.attrs={};this.value='';this._text='';this._html='';this.handlers={};this.className='';this.classList={
   contains:k=>this.className.split(/\s+/).includes(k),
   add:(...ks)=>{this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),...ks])].join(' ');},
   remove:(...ks)=>{this.className=this.className.split(/\s+/).filter(k=>!ks.includes(k)).join(' ');},
   toggle:(k,on)=>{on=on===undefined?!this.classList.contains(k):on;this.classList[on?'add':'remove'](k);return on;}
  };}
  set textContent(t){this._text=String(t??'');this.replaceChildren();}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
  set innerHTML(t){this._html=String(t);this._text='';this.replaceChildren();}
  get innerHTML(){return this._html;}
  appendChild(n){n.remove();n.parentNode=this;this.children.push(n);return n;}
  append(...ns){ns.forEach(n=>this.appendChild(typeof n==='string'?textNode(n):n));}
  replaceChildren(...ns){this.children.forEach(n=>n.parentNode=null);this.children=[];ns.forEach(n=>this.appendChild(n));}
  insertBefore(n,b){if(!b)return this.appendChild(n);n.remove();n.parentNode=this;this.children.splice(this.children.indexOf(b),0,n);return n;}
  remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;}}
  setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]=String(v);}
  getAttribute(k){return this.attrs[k]??null;}
  addEventListener(k,f){(this.handlers[k]??=[]).push(f);}
  click(){if(!this.disabled&&this.onclick)this.onclick({target:this});}
  focus(){doc.activeElement=this;}
  scrollIntoView(){}
  contains(n){return n===this||this.children.some(c=>c.contains(n));}
  get isConnected(){return doc.body.contains(this);}
  get firstChild(){return this.children[0]||null;}
  get nextSibling(){return this.parentNode?.children[this.parentNode.children.indexOf(this)+1]||null;}
  get parentElement(){return this.parentNode;}
  matches(q){
   const tag=/^[a-z][a-z0-9-]*/i.exec(q)?.[0];if(tag&&tag!==this.tag)return false;
   const id=/#([\w-]+)/.exec(q)?.[1];if(id&&this.id!==id)return false;
   for(const [,cl] of q.matchAll(/\.([\w-]+)/g))if(!this.classList.contains(cl))return false;
   for(const [,name,val] of q.matchAll(/\[([\w-]+)(?:=["']?([^\]"']*)["']?)?\]/g)){
    const actual=name.startsWith('data-')?this.dataset[name.slice(5).replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]:this.attrs[name];
    if(actual===undefined||(val!==undefined&&actual!==val))return false;
   }
   return true;
  }
  querySelectorAll(q){
   const parts=q.split(/\s+/),last=parts.pop();
   return descendants(this).filter(n=>n.matches(last)&&parts.every((part,i)=>{let p=n.parentNode;while(p&&!p.matches(part))p=p.parentNode;return!!p;}));
  }
  querySelector(q){return this.querySelectorAll(q)[0]||null;}
  closest(q){for(let n=this;n;n=n.parentNode)if(n.matches(q))return n;return null;}
 }
 const descendants=n=>n.children.flatMap(c=>[c,...descendants(c)]);
 const textNode=t=>{const n=new Element('#text');n.textContent=t;return n;};
 const names=['conversation','status','message','compose','project-picker','project-list','refresh','exec-state','chat-target','kiesknop','regiepills'];
 const nodes=Object.fromEntries(names.map(id=>{const n=new Element(id==='compose'?'form':'div');n.id=id;return[id,n];}));
 const doc={body:new Element('body'),hidden:false,activeElement:null,getElementById:id=>nodes[id]||null,createElement:tag=>new Element(tag),createTextNode:textNode,querySelector:q=>doc.body.querySelector(q),querySelectorAll:q=>doc.body.querySelectorAll(q),addEventListener(){}};
 Object.values(nodes).forEach(n=>doc.body.appendChild(n));
 nodes['project-picker'].appendChild(new Element('span'));
 const projects=[{id:'kdp',naam:'Boeken',rol:'project',onderdelen:[{id:'kdp',naam:'KDP'},{id:'content',naam:'LastingChange'}]},{id:'kadoly',naam:'Kadoly',rol:'project'},{id:'distributie',naam:'Distributie',rol:'facilitair'},{id:'omzet',naam:'Omzet',rol:'facilitair'},{id:'dashboard',naam:'Regie',rol:'facilitair'}];
 const pills={};for(const p of [...projects,{id:'__archief',naam:'Archief'}]){const n=new Element('button');n.textContent=p.naam;n.setAttribute('data-project-pill',p.id);pills[p.id]=n;doc.body.appendChild(n);}

 const regie={};for(const f of ['health','opgeruimd','kosten','instructies']){const n=new Element('button');n.textContent=f;n.setAttribute('data-regie-pill',f);regie[f]=n;nodes.regiepills.appendChild(n);}
 for(const p of [{id:'',naam:'Alles'},...projects]){const n=new Element('button');n.textContent=p.naam;n.setAttribute('data-project',p.id);nodes['project-list'].appendChild(n);}
 const row=(id,naam,waarde,eenheid,nu)=>({id,naam,rol:'project',doel:{waarde,eenheid,datum:'2026-12-31',tekst:`${waarde} ${eenheid}`,versie:'fixture'},nu:{waarde:nu,kwaliteit:'gemeten'},verwacht:{waarde:nu,onderbouwd:true},output:{inzet:[]}});
 const initial={csrf:'test-csrf',gemaakt:new Date().toISOString(),geheugen:{focus:'',detail:'kort',schoonNa:3,keuzes:0,patronen:[]},projecten:projects,vragen:[],schoon:[],geparkeerd:[],feedback:[],berichten:[],klaar:[],lopend:[],opdrachten:{},werk:{bezig:0,wacht:0},sturing:{rijen:[row('kdp','Boeken',10000,'USD nettowinst',2335),row('kadoly','Kadoly',15,'bevestigde organische aankopen per 7 dagen',0)]}};
 prepare(initial);
 nodes['exec-state'].textContent=JSON.stringify(initial);
 const send=new Element('button');send.className='send';nodes.compose.appendChild(send);
 const requests=[],pending=[],instructionRequests=[];
 const fetch=async(url,o={})=>{
  let body=o.body?JSON.parse(o.body):null;const action=body?.doe?JSON.parse(body.doe):null;
  requests.push({url,action});
  if(delayInstructions&&String(url).includes('vorm=instructies'))return new Promise((resolve,reject)=>instructionRequests.push({url,resolve:value=>resolve(response(value)),fail:()=>resolve({...response({}),ok:false,status:503}),reject}));
  if(String(url).includes('vorm=opdrachtstatus&ids='))return new Promise(resolve=>pending.push(value=>resolve(response(value))));
  if(o.method==='POST'&&action?.coach?.actie!=='ux')return new Promise(resolve=>pending.push(value=>resolve(response(value))));
  return response(o.method==='POST'?{ok:true}:initial);
 };
 const marker='pick();render();if(S.melding)say(S.melding);';
 assert.ok(EXECUTIVE_SCRIPT.includes(marker),'client initialization marker must exist');
 const script=EXECUTIVE_SCRIPT.replace(marker,'globalThis.clientTest={act:act,say:say,render:render,getState:()=>S,getSelected:()=>selected};'+marker);
 const scope={document:doc,fetch,AbortSignal,Set,Map,Date,Error,Intl,URL,URLSearchParams,console,setTimeout:()=>1,clearTimeout(){},location:{search,href:'https://example.test/dashboard'+search,origin:'https://example.test'},history:{replaceState(){}},window:{setInterval(){},scrollTo(){},scrollBy(){},innerHeight:900}};
 vm.runInNewContext(script,scope);
 return{nodes,pills,regie,requests,pending,instructionRequests,render:scope.clientTest.render,getState:scope.clientTest.getState,getSelected:scope.clientTest.getSelected,act:scope.clientTest.act,say:scope.clientTest.say,button:label=>nodes.conversation.querySelectorAll('button').find(n=>typeof label==='string'?n.textContent===label:label.test(n.textContent))};
}

const phases=['Voorstel','Bezig','Ligt stil','Geleverd','Gemeten','Geleerd']; // Henkjan 3 dec 2026: wat op jou wacht of vastzit is Ligt stil, niet Bezig // Henkjan 3 dec 2026: Gestart vervalt, een startsein is meteen Bezig
const now=new Date().toISOString();
const output=(project,id,status,extra={})=>({project,ref:'output:'+id,titel:'Actie '+id,wat:'Controleer en lever '+id,status,werkMinuten:10,facilitair:['clickmind'],verwachting:{waarde:2,eenheid:project==='kdp'?'USD nettowinst':'verkopen',meetmoment:'2026-12-20T12:00:00Z'},...extra});
function data(s){
 const book=s.sturing.rijen.find(r=>r.id==='kdp');
 book.output.inzet=[
  output('kdp','voorstel','voorstel'),
  output('kdp','gestart','gepland'),
  output('kdp','bezig','bezig'),
  output('kdp','geleverd','klaar'),
  output('kdp','gemeten','klaar',{evaluatie:{waarde:null,gezien:now}}),
  output('kdp','geleerd','klaar',{evaluatie:{waarde:0,gezien:now,les:'Geen extra verkoop, dit is een getoetst nuleffect.'}}),
  output('kdp','verborgen','bezig',{afgedaan:{reden:'test'}}),
  ...['verwijder','opruimen','niet-doen'].map((w,i)=>output('kdp','verborgen-'+i,'voorstel',{sturing:{wens:w}})),
 ];
 s.sturing.rijen.push({id:'content',naam:'LastingChange',rol:'project',output:{inzet:[output('content','deelvoorstel','voorstel'),output('content','deelgestart','gepland')]}});
 const other=s.sturing.rijen.find(r=>r.id==='kadoly');other.output.inzet=[output('kadoly','ander-voorstel','voorstel'),output('kadoly','ander-bezig','bezig')];
}
const fixture=()=>client({prepare:data});
const phase=(f,name)=>f.nodes.conversation.querySelectorAll('[data-fase-pill]').find(n=>n.dataset.fasePill===name);
function count(f,name){const b=phase(f,name);assert.ok(b,'ontbrekende fase '+name);const span=b.querySelector('[data-fase-count]')||b.querySelector('span');return Number((span?.textContent||b.textContent).match(/\d+/)?.[0]);}
function visibleTitles(f){return f.nodes.conversation.querySelectorAll('[data-ref]').map(n=>n.querySelector('.titel')?.textContent||n.textContent).filter(Boolean);}

test('all five phases mount within the selected project card directly below its title',()=>{
 const f=fixture(),nav=f.nodes.conversation.querySelector('nav[aria-label="Werkfases"]');assert.ok(nav,'Werkfases must be mounted dynamically');
 const card=nav.parentNode;assert.ok(card.classList.contains('project-stand'));assert.equal(card.children[0].tag,'strong');assert.equal(card.children[1],nav);
 assert.deepEqual(nav.querySelectorAll('[data-fase-pill]').map(n=>n.dataset.fasePill),phases);
 for(const name of phases){const b=phase(f,name);assert.equal(b.getAttribute('aria-pressed'),'false');assert.notEqual(b.disabled,true);}
 assert.equal(f.nodes['kieslijst']?.querySelectorAll('[data-fase-pill]').length||0,0,'no duplicate global phase row');
});

test('counts use exactly the visible grouped-project inventory, excluding deleted or hidden work',()=>{
 const f=fixture();assert.deepEqual(phases.map(name=>count(f,name)),[2,0,3,1,1,1]);
 for(const name of phases){phase(f,name).click();const wanted=count(f,name);const titles=visibleTitles(f);
  assert.equal(phase(f,name).getAttribute('aria-pressed'),'true');
  assert.equal(titles.length,wanted,'count must match rendered phase rows for '+name);
  assert.ok(titles.every(t=>!t.includes('verborgen')&&!t.includes('ander-')));
 }
});

test('phase selection is single-select and clicking its selected button returns to the project overview',()=>{
 const f=fixture();phase(f,'Bezig').click();assert.equal(phase(f,'Bezig').getAttribute('aria-pressed'),'true');
 phase(f,'Geleverd').click();assert.equal(phase(f,'Geleverd').getAttribute('aria-pressed'),'true');assert.equal(phase(f,'Bezig').getAttribute('aria-pressed'),'false');
 phase(f,'Geleverd').click();for(const name of phases)assert.equal(phase(f,name).getAttribute('aria-pressed'),'false');
 assert.equal(f.getSelected(),'kdp');assert.match(f.nodes.conversation.textContent,/Boeken/);
});

test('switching project while a phase is active changes project rather than entering the former multi-project filter',()=>{
 const f=fixture();phase(f,'Bezig').click();f.pills.kadoly.click();assert.equal(f.getSelected(),'kadoly');
 assert.equal(f.pills.kadoly.getAttribute('aria-pressed'),'true');assert.equal(f.pills.kdp.getAttribute('aria-pressed'),'false');
 assert.deepEqual(phases.map(name=>count(f,name)),[1,0,1,0,0,0]);
 const selected=phases.filter(name=>phase(f,name).getAttribute('aria-pressed')==='true');assert.ok(selected.length<=1);
 phase(f,'Geleverd').click();assert.equal(count(f,'Geleverd'),0);assert.notEqual(phase(f,'Geleverd').disabled,true);
 assert.match(f.nodes.conversation.textContent,/geen|niets/i);assert.equal(phase(f,'Geleverd').getAttribute('aria-pressed'),'true');
 assert.ok(!visibleTitles(f).length);for(const name of phases)assert.ok(phase(f,name),'empty state keeps '+name+' available');
 phase(f,'Geleverd').click();assert.equal(phase(f,'Geleverd').getAttribute('aria-pressed'),'false');
});

test('count refresh reflects new phase status, including a measured zero as learned',()=>{
 const f=fixture();phase(f,'Ligt stil').click();const row=f.getState().sturing.rijen.find(r=>r.id==='kdp');
 const act=row.output.inzet.find(x=>x.ref==='output:bezig');act.status='klaar';act.evaluatie={waarde:0,gezien:now};f.render();
 assert.equal(count(f,'Ligt stil'),2);assert.equal(count(f,'Bezig'),0);assert.equal(count(f,'Geleerd'),2);assert.equal(phase(f,'Ligt stil').getAttribute('aria-pressed'),'true');
 assert.equal(visibleTitles(f).length,2); // gestarte acties zonder werkende taak staan onder Ligt stil, niet onder Bezig (Henkjan 3 dec 2026: "Dit staat onder bezig maar is niet bezig")
 phase(f,'Gemeten').click();assert.equal(visibleTitles(f).length,count(f,'Gemeten'));
});

for(const sub of ['health','instructies','opgeruimd'])test('Regie → '+sub+' shows its own content without a work-phase filter',()=>{
 const f=fixture();phase(f,'Bezig').click();f.pills.dashboard.click();f.regie[sub].click();
 assert.equal(f.nodes.conversation.querySelectorAll('[data-fase-pill]').length,0);
 if(sub==='instructies')assert.ok(f.requests.some(r=>String(r.url).includes('vorm=instructies')));
});

test('duplicate copies of the same project/ref count once, while an equal ref in another project stays distinct',()=>{
 const f=client({prepare:s=>{data(s);const kdp=s.sturing.rijen.find(r=>r.id==='kdp'),part=s.sturing.rijen.find(r=>r.id==='content'),original=kdp.output.inzet[0];
  kdp.output.inzet.push({...original});part.output.inzet.push({...original},{...original,project:'content'});
 }});
 assert.equal(count(f,'Voorstel'),3);phase(f,'Voorstel').click();
 const shown=f.nodes.conversation.querySelectorAll('[data-ref]');assert.equal(shown.length,3);
 const keys=shown.map(n=>n.getAttribute('data-project')+'|'+n.getAttribute('data-ref'));assert.equal(new Set(keys).size,3);
});

test('project picker, phase, Regie, and service cards never carry a stale phase filter across views',()=>{
 const f=fixture();phase(f,'Bezig').click();
 f.nodes['project-list'].querySelectorAll('button').find(n=>n.dataset.project==='kadoly').click();
 assert.equal(f.getSelected(),'kadoly');for(const name of phases)assert.equal(phase(f,name).getAttribute('aria-pressed'),'false');
 phase(f,'Geleverd').click();f.pills.dashboard.click();f.regie.instructies.click();
 assert.equal(f.nodes.conversation.querySelectorAll('[data-fase-pill]').length,0);
 f.pills.omzet.click();assert.equal(f.getSelected(),'omzet');assert.equal(f.nodes.conversation.querySelectorAll('[data-fase-pill]').length,0);
 f.pills.dashboard.click();assert.equal(f.getSelected(),'dashboard');assert.equal(f.nodes.conversation.querySelectorAll('[data-fase-pill]').length,0);
 f.pills.kadoly.click();assert.equal(f.getSelected(),'kadoly');for(const name of phases)assert.equal(phase(f,name).getAttribute('aria-pressed'),'false');
});

const tick=()=>new Promise(resolve=>setImmediate(resolve));
const instructionData=(title,week='2026-11-30')=>({schemaVersie:2,week,aantal:1,projecten:[['kdp',1]],klaar:0,open:0,onbekend:1,
 lijst:[{id:'one',t:week+'T14:00:00Z',project:'kdp',tekst:title,rawTekst:title,bronstatus:'eigenwoorden',eigenwoorden:true}],
 leerkaarten:[{id:'one',t:week+'T14:00:00Z',project:'kdp',titel:title,citaat:title,les:{tekst:'Een lokale testles.'}}],
});

test('instruction loading retries a rejected request and renders the real JSON renderer after recovery',async()=>{
 const f=client({search:'?project=dashboard&regie=instructies',prepare:data,delayInstructions:true});
 assert.equal(f.instructionRequests.length,1);assert.match(f.instructionRequests[0].url,/json=1/);
 f.instructionRequests[0].fail();await tick();
 const retry=f.button('Opnieuw proberen');assert.ok(retry);assert.match(f.nodes.conversation.textContent,/niet.*geladen/);
 retry.click();assert.equal(f.instructionRequests.length,2);
 f.instructionRequests[1].resolve(instructionData('Herstelde leerkaart'));await tick();
 assert.match(f.nodes.conversation.textContent,/Herstelde leerkaart/);assert.equal(f.nodes.conversation.querySelectorAll('[data-fase-pill]').length,0);
});

test('instruction panels preserve the local project filter and open details during parent re-render and return visits',async()=>{
 const f=client({search:'?project=dashboard&regie=instructies',prepare:data,delayInstructions:true});
 f.instructionRequests[0].resolve(instructionData('Bewaarde leerkaart'));await tick();
 const panel=f.nodes.conversation.children[0],filter=panel.querySelector('select');filter.value='kdp';filter.onchange();
 const details=panel.querySelector('details.instructie-bronnen');details.open=true;
 f.render();assert.equal(f.nodes.conversation.children[0],panel);assert.equal(filter.value,'kdp');assert.equal(details.open,true);
 f.pills.kadoly.click();f.pills.dashboard.click();f.regie.instructies.click();
 assert.equal(f.nodes.conversation.children[0],panel);assert.equal(filter.value,'kdp');assert.equal(details.open,true);
 assert.equal(f.instructionRequests.length,1,'returning to cached instructions must not refetch or erase UI choices');
});

test('a late instruction response cannot replace a newer week response',async()=>{
 const f=client({search:'?project=dashboard&regie=instructies',prepare:data,delayInstructions:true});
 f.instructionRequests[0].resolve(instructionData('Huidige week'));await tick();
 f.button('Vorige week').click();assert.equal(f.instructionRequests.length,2);assert.match(f.instructionRequests[1].url,/week=2026-11-23/);
 const refresh=f.nodes.refresh.onclick();await tick();assert.equal(f.instructionRequests.length,3);
 f.instructionRequests[2].resolve(instructionData('Nieuwste vorigeweekkaart','2026-11-23'));await refresh;await tick();
 assert.match(f.nodes.conversation.textContent,/Nieuwste vorigeweekkaart/);
 f.instructionRequests[1].resolve(instructionData('Verouderde respons','2026-11-30'));await tick();
 assert.match(f.nodes.conversation.textContent,/Nieuwste vorigeweekkaart/);assert.doesNotMatch(f.nodes.conversation.textContent,/Verouderde respons/);
});
