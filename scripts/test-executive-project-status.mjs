import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { EXECUTIVE_SCRIPT } from '../lib/executive-client.js';
import { capaciteit } from '../lib/capaciteit.js';

const booksNotice='Voorstellen worden gemaakt: Gat dichten: +$7.665. Ze verschijnen hier onder Voorstellen.';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const response=value=>({ok:true,status:200,redirected:false,headers:{get:()=> 'application/json'},json:async()=>value});

// Small DOM fixture; all selection handlers, writes, response handling and goal
// rendering run from the actual delivered client script. Timers never poll live APIs.
function client({search='?project=kdp',prepare=()=>{}}={}){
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
 const phases={};for(const f of ['Voorstel','Gestart','Bezig','Geleverd','Gemeten','Geleerd']){const n=new Element('button');n.textContent=f;n.setAttribute('data-fase-pill',f);phases[f]=n;doc.body.appendChild(n);}
 const regie={};for(const f of ['health','opgeruimd','kosten']){const n=new Element('button');n.textContent=f;n.setAttribute('data-regie-pill',f);regie[f]=n;nodes.regiepills.appendChild(n);}
 for(const p of [{id:'',naam:'Alles'},...projects]){const n=new Element('button');n.textContent=p.naam;n.setAttribute('data-project',p.id);nodes['project-list'].appendChild(n);}
 const row=(id,naam,waarde,eenheid,nu)=>({id,naam,rol:'project',doel:{waarde,eenheid,datum:'2026-12-31',tekst:`${waarde} ${eenheid}`,versie:'fixture'},nu:{waarde:nu,kwaliteit:'gemeten'},verwacht:{waarde:nu,onderbouwd:true},output:{inzet:[]}});
 const initial={csrf:'test-csrf',gemaakt:new Date().toISOString(),geheugen:{focus:'',detail:'kort',schoonNa:3,keuzes:0,patronen:[]},projecten:projects,vragen:[],schoon:[],geparkeerd:[],feedback:[],berichten:[],klaar:[],lopend:[],opdrachten:{},werk:{bezig:0,wacht:0},sturing:{rijen:[row('kdp','Boeken',10000,'USD nettowinst',2335),row('kadoly','Kadoly',15,'bevestigde organische aankopen per 7 dagen',0)]}};
 prepare(initial);
 nodes['exec-state'].textContent=JSON.stringify(initial);
 const send=new Element('button');send.className='send';nodes.compose.appendChild(send);
 const requests=[],pending=[];
 const fetch=async(url,o={})=>{
  let body=o.body?JSON.parse(o.body):null;const action=body?.doe?JSON.parse(body.doe):null;
  requests.push({url,action});
  if(String(url).includes('vorm=opdrachtstatus&ids='))return new Promise(resolve=>pending.push(value=>resolve(response(value))));
  if(o.method==='POST'&&action?.coach?.actie!=='ux')return new Promise(resolve=>pending.push(value=>resolve(response(value))));
  return response(o.method==='POST'?{ok:true}:initial);
 };
 const marker='pick();render();if(S.melding)say(S.melding);';
 assert.ok(EXECUTIVE_SCRIPT.includes(marker),'client initialization marker must exist');
 const script=EXECUTIVE_SCRIPT.replace(marker,'globalThis.clientTest={act:act,say:say};'+marker);
 const scope={document:doc,fetch,AbortSignal,Set,Map,Date,Error,Intl,URL,URLSearchParams,console,setTimeout:()=>1,clearTimeout(){},location:{search,href:'https://example.test/dashboard'+search,origin:'https://example.test'},history:{replaceState(){}},window:{setInterval(){},scrollTo(){},scrollBy(){},innerHeight:900}};
 vm.runInNewContext(script,scope);
 return{nodes,pills,phases,regie,requests,pending,act:scope.clientTest.act,say:scope.clientTest.say,button:label=>nodes.conversation.querySelectorAll('button').find(n=>typeof label==='string'?n.textContent===label:label.test(n.textContent))};
}

function assertKadoly(f){
 assert.equal(f.pills.kadoly.getAttribute('aria-pressed'),'true');
 assert.match(f.nodes.conversation.textContent,/15 bevestigde organische aankopen/);
 assert.doesNotMatch(f.nodes.conversation.textContent,/10\.000|10000|USD nettowinst/);
}

test('een afgeronde Boeken-melding verdwijnt zodra Kadoly geselecteerd wordt',async()=>{
 const f=client(),work=f.act({actie:'voorstellen',project:'kdp'});
 f.pending.shift()({ok:true,bericht:booksNotice,stand:{}});await work;
 assert.equal(f.nodes.status.textContent,booksNotice);
 f.pills.kadoly.onclick();assertKadoly(f);assert.equal(f.nodes.status.textContent,'');
});

for(const failed of [false,true])test(`een laat Boeken-${failed?'foutbericht':'antwoord'} verschijnt niet boven Kadoly`,async()=>{
 const f=client(),work=f.act({actie:'voorstellen',project:'kdp'});
 f.pills.kadoly.onclick();assertKadoly(f);
 f.pending.shift()(failed?{ok:false,fout:'Boeken kon niet worden opgeslagen.'}:{ok:true,bericht:booksNotice,stand:{}});await work;
 assertKadoly(f);assert.equal(f.nodes.status.textContent,'');
});

for(const failed of [false,true])test(`dezelfde projectselectie behoudt het ${failed?'foutbericht':'antwoord'}`,async()=>{
 const f=client(),text=failed?'De Boeken-keuze kon niet worden opgeslagen.':booksNotice,work=f.act({actie:'voorstellen',project:'kdp'});
 f.pending.shift()(failed?{ok:false,fout:text}:{ok:true,bericht:text,stand:{}});await work;
 assert.equal(f.nodes.status.textContent,text);
});

test('Geleverd gebruikt de zichtbare projectpills voor de melding, ook als selected nog Boeken is',async()=>{
 const f=client();f.phases.Geleverd.onclick();
 const work=f.act({actie:'voorstellen',project:'kdp'});
 f.pills.kdp.onclick();f.pills.kadoly.onclick();assertKadoly(f);
 f.pending.shift()({ok:true,bericht:booksNotice,stand:{}});await work;
 assertKadoly(f);assert.equal(f.nodes.status.textContent,'');
});

for(const service of ['distributie','omzet'])test(`${service}: de tweede projectpill begrenst late meldingen`,async()=>{
 const f=client();f.pills[service].onclick();
 const work=f.act({actie:'voorstellen',project:'kdp'});
 f.pills.kadoly.onclick();
 assert.equal(f.pills[service].getAttribute('aria-pressed'),'true');assert.equal(f.pills.kadoly.getAttribute('aria-pressed'),'true');
 f.pending.shift()({ok:true,bericht:booksNotice,stand:{}});await work;
 assert.equal(f.nodes.status.textContent,'');
});

test('doel opslaan kan na een projectwissel geen tweede oude succesmelding plaatsen',async()=>{
 const f=client();f.button('Wijzig doel').onclick();
 f.nodes.conversation.querySelector('form.doelform').onsubmit({preventDefault(){}});
 assert.equal(f.requests.find(r=>r.action?.coach?.actie==='doel').action.coach.project,'kdp');
 f.pills.kadoly.onclick();f.pending.shift()({ok:true,bericht:'Boeken-doel gewijzigd.',stand:{}});await tick();
 assertKadoly(f);assert.equal(f.nodes.status.textContent,'');
});

test('voorstelknop kan na een projectwissel geen tweede oude foutmelding plaatsen',async()=>{
 const f=client();const button=f.button('Plan voor 100% maken');assert.ok(button);button.onclick(); // Henkjan 3 dec 2026: richtingpills weg, één knop in Stand
 assert.equal(f.requests.find(r=>r.action?.coach?.actie==='voorstellen').action.coach.project,'kdp');
 f.pills.kadoly.onclick();f.pending.shift()({ok:false,fout:'Boeken-voorstellen mislukten.'});await tick();
 assertKadoly(f);assert.equal(f.nodes.status.textContent,'');
});

test('een laat geladen Boeken-taaklink toont geen oude taak of fout na wisselen naar Kadoly',async()=>{
 for(const failed of [false,true]){
  const f=client({search:'?project=kdp&taak=book01'});
  assert.ok(f.requests.some(r=>String(r.url).includes('vorm=opdrachtstatus&ids=book01')));
  assert.equal(f.pending.length,1);
  f.pills.kadoly.onclick();assertKadoly(f);
  f.pending.shift()(failed?{ok:false,fout:'Boeken-taak kon niet worden opgehaald.'}:{ok:true,opdrachten:{book01:{id:'book01',project:'kdp',status:'klaar',vraag:'Oud Boeken-doel uit de taaklink',opdracht:'Oud Boeken-doel uit de taaklink',resultaat:'Boeken-taak uitgevoerd.'}}});
  await tick();
  assertKadoly(f);assert.doesNotMatch(f.nodes.conversation.textContent,/Oud Boeken-doel|Boeken-taak/);
  assert.equal(f.nodes.status.textContent,'');
 }
});

test('Alles bewaart de volledige lange doeltekst, waarden en reden voor een onbekende verwachting',()=>{
 const eenheid='bevestigde organische aankopen per 7 volledige Curaçaose dagen via aanbevelingen van bestaande klanten';
 const f=client({search:'',prepare:s=>{
  const kadoly=s.sturing.rijen.find(r=>r.id==='kadoly');
  kadoly.doel.eenheid=eenheid;
  kadoly.nu.waarde=null;
 }});
 const table=f.nodes.conversation.querySelector('table.doelentabel');assert.ok(table);
 assert.deepEqual(table.querySelectorAll('thead th').map(n=>n.textContent),['Project','Doel','Nu','Verwacht']);
 const rows=table.querySelectorAll('tbody tr');assert.equal(rows.length,2);
 assert.deepEqual(rows[0].children.map(n=>n.textContent),['Boeken','10.000 USD nettowinst op 31 dec','2.335','2.335 · 23%']);
 assert.deepEqual(rows[1].children.map(n=>n.textContent),['Kadoly','15 '+eenheid+' op 31 dec','onbekend','onbekend, nog niet gemeten']);
 assert.deepEqual(rows[1].querySelectorAll('td').map(n=>n.getAttribute('data-label')),['Doel','Nu','Verwacht']);
});

test('een doelrij op Alles opent het bijbehorende project en behoudt het eigen doel',()=>{
 const f=client({search:''});
 const table=f.nodes.conversation.querySelector('table.doelentabel');assert.ok(table);
 const kadoly=table.querySelectorAll('tbody tr').find(n=>n.children[0].textContent==='Kadoly');assert.ok(kadoly);
 kadoly.click();
 assertKadoly(f);
 assert.equal(f.pills.kdp.getAttribute('aria-pressed'),'false');
 assert.equal(f.nodes.conversation.querySelector('table.doelentabel'),null);
});


function metAccountstatus(s){
 const now=Date.now(),iso=new Date(now).toISOString();
 s.capaciteit=capaciteit({accounts:{
  'worker|claude-1':{t:iso,status:'quota',cooldownTot:new Date(now+3600000).toISOString(),laatsteFout:'Gebruiksquotum bereikt',capabilities:['dashboard'],capacity:1},
  'worker|chatgpt':{t:iso,status:'ready',capabilities:['dashboard'],capacity:1}
 },taken:[{id:'status-fixture',project:'dashboard',tekst:'Herstel dezelfde centrale opdracht',status:'bezig',door:'chatgpt',overgenomen:'claude-1',leaseTot:new Date(now+900000).toISOString(),laatsteFout:'Gebruiksquotum bereikt'}]},now);
}
const gerenderdeHtml=f=>f.nodes.conversation.querySelectorAll('div').map(n=>n.innerHTML).join('');

test('Regie Kosten toont de echte accountstatus, oorzaak en toegewezen failover',()=>{
 const f=client({search:'?project=dashboard&regie=kosten',prepare:metAccountstatus});
 const html=gerenderdeHtml(f);
 assert.equal(f.regie.kosten.getAttribute('aria-pressed'),'true');
 assert.match(html,/Uitvoering · wie doet het werk/);
 assert.match(html,/Quota bereikt/);
 assert.match(html,/Laatste fout: Gebruiksquotum bereikt/);
 assert.match(html,/Toegewezen aan chatgpt/);
 assert.match(html,/overgenomen van claude-1/);
 assert.match(html,/claim geldig tot/);
 f.pills.kadoly.onclick();
 assertKadoly(f);
 assert.doesNotMatch(gerenderdeHtml(f),/Uitvoering · wie doet het werk|Gebruiksquotum bereikt/);
});

test('Accountstatus verschijnt alleen onder Regie Kosten en kan via de bestaande subpill worden geopend',()=>{
 const f=client({search:'?project=dashboard&regie=health',prepare:metAccountstatus});
 assert.doesNotMatch(gerenderdeHtml(f),/Uitvoering · wie doet het werk/);
 f.regie.kosten.onclick();
 assert.match(gerenderdeHtml(f),/Uitvoering · wie doet het werk/);
 f.regie.health.onclick();
 assert.doesNotMatch(gerenderdeHtml(f),/Uitvoering · wie doet het werk/);
});
