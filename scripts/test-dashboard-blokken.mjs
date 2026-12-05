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

// Henkjan 3 dec 2026 ("schoon het op", ontwerp https://claude.ai/artifact/214jcPjvGA1xo93ciGou3h, "Alles doorvoeren"):
// elk scherm heeft de vaste blokken Stand, Jij, Loopt, Klaar. Elke OnO is dezelfde kaart volgens de definitie (Henkjan 3 dec 2026: "Waar zijn dan de progressies van wat bezig is ? ... Volgens mij weet je helemaal niet meer de definitie van een ONO"):
// titel, fase · soort met Verwijder, Bouwt op, Voorspelling, Hefboom, Output met voortgang, Evaluatie met balk; na de meting ook Geleerd.
const now=new Date().toISOString();
const output=(project,id,status,extra={})=>({project,ref:'output:'+id,titel:'Actie '+id,wat:'Controleer en lever '+id,status,werkMinuten:10,facilitair:['clickmind'],verwachting:{waarde:2,eenheid:project==='kdp'?'USD nettowinst':'verkopen',meetmoment:'2026-12-20T12:00:00Z'},...extra});
function data(s){
 const book=s.sturing.rijen.find(r=>r.id==='kdp');
 book.output.inzet=[
  output('kdp','voorstel','voorstel',{jaNodig:'geld boven de grenzen',les:{tekst:'Kerstads verdienden 3 dollar per dollar bij een laag bod',van:'kdp/abc123'}}),
  output('kdp','gestart','gepland'),
  output('kdp','bezig','bezig'),
  output('kdp','gemeten','klaar',{evaluatie:{waarde:null,gezien:now}}),
  output('kdp','geleerd','klaar',{evaluatie:{waarde:0,gezien:now,les:'Geen extra verkoop, dit is een getoetst nuleffect.'}}),
  output('kdp','verborgen','bezig',{afgedaan:{reden:'test'}}),
  ...['verwijder','opruimen','niet-doen'].map((w,i)=>output('kdp','verborgen-'+i,'voorstel',{sturing:{wens:w}})),
 ];
 s.sturing.rijen.push({id:'content',naam:'LastingChange',rol:'project',output:{inzet:[output('content','deelgestart','gepland')]}});
 const other=s.sturing.rijen.find(r=>r.id==='kadoly');other.output.inzet=[output('kadoly','ander-bezig','bezig')];
}
const fixture=()=>client({prepare:data});
const koppen=f=>f.nodes.conversation.querySelectorAll('h2.blokkop').map(n=>n.textContent.split(' · ')[0]);
// 'Wacht op een uitvoerder' is een dichte regel (4 dec 2026); voor de kaarttests klappen we hem open
const items=f=>{for(const d of f.nodes.conversation.querySelectorAll('details'))if(/^Wacht op een uitvoerder/.test(d.querySelector('summary')?.textContent||'')&&!d.open){d.open=true;(d.handlers?.toggle||[]).forEach(h=>h({target:d}))}return f.nodes.conversation.querySelectorAll('div.actie').filter(n=>n.getAttribute('data-ref'))};
const labels=n=>n.querySelector('.actie-rijen').children.filter(c=>c.tag==='strong').map(c=>c.textContent);

test('een project toont de vaste blokken in vaste volgorde, zonder faseknoppen',()=>{
 const f=fixture();assert.deepEqual(koppen(f),['Stand','Jij','Wij','Klaar']);
 assert.equal(f.nodes.conversation.querySelectorAll('[data-fase-pill]').length,0);
 assert.ok(!f.nodes.conversation.textContent.includes('verborgen'));assert.ok(!f.nodes.conversation.textContent.includes('ander-'));
});

// OPRUIM (Henkjan 4 dec 2026: "Ik vind er nog steeds te veel niets zeggends op staan"): op de kaart titel, Levert op en Stand; de rest achter Meer
const meer=n=>{const d=n.querySelector('details.meer');d.open=true;(d.handlers.toggle||[]).forEach(f=>f({target:d}));return d;};
// Henkjan 5 dec 2026: "Niet met pijltjes werken . Gewoon 1 duidelijke zin wat de leverage zal zijn", "Weg is een raar wordt . Doe gewoon Nee.",
// "Als ik ga door zeg ... compleet gemonitord tot bereikt is .laat dat ook zien die ux als in progress . In zelfde scherm"
const zinnen=n=>n.children.filter(c=>c.tag==='p'&&!c.classList?.contains('titel')).map(c=>c.textContent);
test('elke OnO is één kaart: één zin wat hij oplevert, één zin waar hij staat; achter Meer Bouwt op, Hefboom, Output en Evaluatie; na de meting Gemeten en Geleerd',()=>{
 const f=fixture(),l=items(f);assert.ok(l.length>=2);
 for(const n of l){assert.match(zinnen(n)[0],/^(Levert op|Gemeten): /);assert.deepEqual(labels(meer(n)).filter(x=>['Bouwt op','Hefboom','Output','Evaluatie'].includes(x)),['Bouwt op','Hefboom','Output','Evaluatie']);}
 const geleerd=l.find(n=>n.getAttribute('data-ref')==='output:geleerd');assert.match(geleerd.textContent,/Gemeten: 0 USD nettowinst \(voorspeld 2\)/);assert.match(geleerd.textContent,/Geleerd: .*getoetst nuleffect/);
 const voorstel=l.find(n=>n.getAttribute('data-ref')==='output:voorstel');assert.match(zinnen(voorstel)[0],/^Levert op: \+2 USD nettowinst, gemeten/);assert.match(voorstel.textContent,/Wacht op jou/);assert.match(meer(voorstel).textContent,/Kerstads verdienden/);
 assert.equal(f.nodes.conversation.querySelectorAll('details').filter(d=>!d.classList?.contains('meer')).length,0,'geen dichte regels met pijltjes');
});

test('wat op jou wacht heeft Ja, ga door en Nee; achter Meer fase en soort en de voortgang in vier stappen',()=>{
 const f=fixture();
 for(const n of items(f)){const k=n.querySelector('.onoknoppen');if(n.getAttribute('data-ref')==='output:voorstel')assert.deepEqual(k.querySelectorAll('button').map(b=>b.textContent),['Ja, ga door','Nee']);
  const m=meer(n);assert.match(m.querySelector('.fase').textContent,/^(Voorstel|Bezig|Ligt stil|Geleverd|Gemeten|Geleerd) · (blokkade|lek|opschalen|nieuw)$/);
  assert.equal(m.querySelectorAll('.bezigstap').length,4);}
});

test('Ja, ga door stuurt het startsein en dezelfde kaart blijft staan met zijn stappen tot de meting; Aanpassen en Herhaal achter Meer',()=>{
 const f=fixture(),kaart=items(f).find(n=>n.getAttribute('data-ref')==='output:voorstel');
 assert.ok(kaart.classList.contains('kaart'));
 assert.deepEqual(meer(kaart).querySelector('.onoknoppen').querySelectorAll('button').map(b=>b.textContent),['Aanpassen','Herhaal']);
 kaart.querySelector('.onoknoppen').querySelectorAll('button')[0].click();
 assert.ok(f.requests.some(r=>r.action?.coach?.actie==='start'&&r.action.coach.ref==='output:voorstel'));
 const na=items(f).find(n=>n.getAttribute('data-ref')==='output:voorstel');assert.ok(na,'de kaart blijft staan');assert.ok(na.classList.contains('gevolgd'));
 const stappen=na.children.find(c=>c.classList?.contains('bezigstappen'));assert.ok(stappen);assert.equal(stappen.children.length,4);assert.match(stappen.textContent,/Jouw ja/);
 assert.deepEqual(na.querySelector('.onoknoppen').querySelectorAll('button').map(b=>b.textContent),['Stop']);
});

// Henkjan 5 dec 2026: "24 uur . Elke nieuwe actie levert binnen 24 uur een meting op, desnoods van een klein stuk van het werk": één zin op de kaart en de klok telt af naar de eerste meting
test('een gestarte actie zegt wat we na 24 uur meten, de klok telt af naar de eerste meting, en daarna staat de meting na 24 uur op de kaart',()=>{
 const tot=new Date(Date.now()+5*36e5).toISOString();
 const f=client({prepare:s=>{data(s);s.sturing.rijen.find(r=>r.id==='kdp').output.inzet.push(
  output('kdp','snel24','voorstel',{gestartOp:new Date(Date.now()-19*36e5).toISOString(),jaVanHenkjan:new Date(Date.now()-19*36e5).toISOString(),taakId:'t24',binnen24:{waarde:1,wat:'Eerste advertentie loopt en telt verkopen'},klok:{wat:'Eerste meting',tot}}),
  output('kdp','gemeten24','voorstel',{gestartOp:new Date(Date.now()-30*36e5).toISOString(),jaVanHenkjan:new Date(Date.now()-30*36e5).toISOString(),taakId:'t25',binnen24:{waarde:1,wat:'Eerste advertentie loopt en telt verkopen'},meting24:{waarde:0,eenheid:'USD nettowinst',bron:'https://kdp.amazon.com',dekking:'volledig',toerekening:'direct',reden:'Geteld in het rapport',t:new Date().toISOString()}}))}});
 const a=items(f).find(n=>n.getAttribute('data-ref')==='output:snel24'),b=items(f).find(n=>n.getAttribute('data-ref')==='output:gemeten24');
 assert.ok(zinnen(a).includes('Na 24 uur meten we: verwacht 1 USD nettowinst.'),zinnen(a).join(' | '));assert.match(a.textContent,/Eerste meting over 0[45]:\d\d:\d\d/);
 assert.ok(zinnen(b).includes('Na 24 uur gemeten: 0 USD nettowinst (voorspeld 1).'),zinnen(b).join(' | '));
});

test('Wij zegt in zinnen wat er nog te doen is, zonder pijltjes en nooit niemand',()=>{
 const f=fixture(),t=f.nodes.conversation.textContent;assert.match(t,/Nog te doen voor Boeken: \d+ klussen/);assert.ok(!/niemand/i.test(t));assert.ok(!/Op de plank: \d/.test(t));
});

test('de stand onder Output gebruikt alleen de vaste woorden; Evaluatie zegt wanneer de uitkomst zichtbaar is',()=>{
 const f=fixture(),vast=/^(Wacht op jou|Werkt nu|Wacht op een uitvoerder|Vast|Live|Gemeten|Klaar)/;
 for(const n of items(f))assert.match(meer(n).querySelector('.outputstand').textContent,vast);
 const voorstel=items(f).find(n=>n.getAttribute('data-ref')==='output:voorstel');assert.match(meer(voorstel).querySelector('.evalblok').textContent,/uitkomst zichtbaar op|meten is nu aan de beurt/);
});

// Henkjan 4 dec 2026: hnkjn.me/<project-id> opent /dashboard?project=<id>; een onderdeel opent zijn project, een onbekend id het overzicht van alles.
const regieOnderdelen=s=>{s.projecten.find(p=>p.id==='dashboard').onderdelen=[{id:'dashboard',naam:'Regie'},{id:'administratie',naam:'Administratie'},{id:'kosten',naam:'Kosten'}];s.archief=[{id:'oudproject',naam:'Oud'}];};
test('overzichtslink: een project opent zijn overzicht, een onderdeel zijn project, een onbekend id het overzicht van alles',()=>{
 assert.equal(client({search:'?project=kadoly',prepare:data}).getSelected(),'kadoly');
 assert.equal(client({search:'?project=content',prepare:data}).getSelected(),'kdp');
 const a=client({search:'?project=administratie',prepare:s=>{data(s);regieOnderdelen(s)}});assert.equal(a.getSelected(),'dashboard');assert.equal(a.pills.dashboard.attrs['aria-pressed'],'true');
 const x=client({search:'?project=bestaatniet',prepare:data});assert.equal(x.getSelected(),'');assert.equal(koppen(x)[0],'Stand');
 const o=client({search:'?project=oudproject',prepare:s=>{data(s);regieOnderdelen(s)}});assert.equal(o.getSelected(),'');assert.equal(o.pills.__archief.attrs['aria-pressed'],'true');
});

test('Alles heeft dezelfde blokken, met de doelentabel als Stand',()=>{
 const f=client({search:'',prepare:data});const k=koppen(f);assert.equal(k[0],'Stand');assert.ok(k.includes('Wij'));
 assert.ok(f.nodes.conversation.querySelector('table.doelentabel'));
});

for(const sub of ['health','instructies','opgeruimd'])test('Regie → '+sub+' toont zijn eigen inhoud',()=>{
 const f=fixture();f.pills.dashboard.click();f.regie[sub].click();
 assert.equal(f.nodes.conversation.querySelectorAll('[data-fase-pill]').length,0);
 if(sub==='instructies')assert.ok(f.requests.some(r=>String(r.url).includes('vorm=instructies')));
});

test('dubbele kopieën van dezelfde actie staan één keer',()=>{
 const f=client({prepare:s=>{data(s);const kdp=s.sturing.rijen.find(r=>r.id==='kdp');kdp.output.inzet.push({...kdp.output.inzet[2]});}});
 const refs=items(f).map(n=>n.getAttribute('data-project')+'|'+n.getAttribute('data-ref'));assert.equal(new Set(refs).size,refs.length);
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

// Henkjan 4 dec 2026: "Named hoeft nu niets te gebeuren ik werk daar nog aan . Dus moet een soort pauze knop zijn op hnkjn.me of pauze status ."
test('pauze: Pauzeer in de Stand zet het project op pauze; op pauze staat een kaart met Hervat en elke open actie zegt Op pauze',()=>{
 const f=fixture();const knop=f.button('Pauzeer');assert.ok(knop,'Pauzeer staat in de Stand');knop.click();
 const keus=f.nodes.conversation.querySelector('.pauzekeus');if(keus)keus.querySelectorAll('button')[0].click();
 assert.ok(f.requests.some(r=>r.action?.coach?.actie==='projectpauze'&&r.action.coach.aan===true));
 const g=client({prepare:s=>{data(s);(s.projecten||[]).forEach(p=>{if(p.id==='kdp')p.pauze={t:now,reden:'Henkjan werkt er zelf aan'};(p.onderdelen||[]).forEach(o=>{if(o.id==='kdp')o.pauze={t:now,reden:'Henkjan werkt er zelf aan'}})})}});
 assert.match(g.nodes.conversation.textContent,/staat op pauze/);assert.ok(!g.button('Pauzeer')||g.nodes.conversation.querySelector('.pauzekeus')==null);
 const open=items(g).filter(n=>/^(Voorstel|Bezig|Ligt stil)/.test(meer(n).querySelector('.fase')?.textContent||'')&&n.getAttribute('data-ref').startsWith('output:')&&!/deelgestart/.test(n.getAttribute('data-ref')));
 assert.ok(open.length>=1);open.forEach(n=>assert.match(meer(n).querySelector('.outputstand').textContent,/^Op pauze/));
 g.button('Hervat').click();assert.ok(g.requests.some(r=>r.action?.coach?.actie==='projectpauze'&&r.action.coach.aan===false));
});
