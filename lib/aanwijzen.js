// Ingebouwd aanwijzen: alleen een expliciete klik/tik wordt chatcontext.
export const AANWIJS_CSS = `
.compose-content{flex:1 1 200px;min-width:0}.compose-tools{display:flex;align-items:center;gap:8px;flex-shrink:0}.composebox{flex-wrap:wrap}.composebox .aanwijsknop{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 12px;border:1px solid var(--ink);border-radius:24px;background:var(--bg);color:var(--ink);white-space:nowrap;flex-shrink:0}.composebox .aanwijsknop[aria-pressed=true]{background:var(--ink);color:var(--bg)}.aanwijsknop svg{width:20px;height:20px;flex-shrink:0}.composebox.heeft-context .compose-content{flex-basis:100%}.composebox.heeft-context .compose-tools{margin-left:auto}.aanwijs-context{display:flex;flex-wrap:wrap;gap:6px;max-width:100%;margin:2px 6px 6px 0}.aanwijs-context:empty{display:none}.aanwijs-ref{display:inline-flex;max-width:100%;align-items:stretch;border:1px solid var(--ink);border-radius:20px;background:var(--bg);font-size:14px;line-height:20px}.aanwijs-ref button{border:0;background:transparent;padding:4px 8px;min-height:32px;font:inherit;line-height:inherit}.aanwijs-ref .aanwijs-naam{display:inline-flex;align-items:center;gap:5px;text-align:left;overflow-wrap:anywhere;min-width:0}.aanwijs-ref svg{width:14px;height:14px;flex-shrink:0}.aanwijs-ref .aanwijs-los{border-left:1px solid var(--ink);min-width:32px;flex-shrink:0;border-radius:0 20px 20px 0}.aanwijs-ref button:focus-visible,.aanwijsknop:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.aanwijs-hint{margin:0 0 8px;font-size:14px}.aanwijs-aan .wrap :is(button,a,summary,p,li,td,th,h1,h2,h3,h4,label,img,.onoregel,.output-card){cursor:crosshair}.aanwijs-hover,.aanwijs-terug{outline:2px solid var(--ink)!important;outline-offset:3px;border-radius:4px}.aanwijs-selected{outline:1px solid var(--ink);outline-offset:3px}.aanwijs-berichtrefs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.aanwijs-berichtrefs button{font-size:14px;line-height:20px;min-height:32px;padding:2px 10px;border:1px solid var(--ink);border-radius:18px;background:var(--bg);text-align:left;overflow-wrap:anywhere;max-width:100%}.aanwijs-berichtrefs button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
@media(max-width:700px){.compose-content{flex-basis:100%}.compose-tools{margin-left:auto;max-width:100%;gap:4px}.composebox .aanwijsknop{font-size:16px;line-height:24px;padding:8px 10px}.aanwijs-ref button{min-height:44px}.aanwijs-ref .aanwijs-los{min-width:44px}.aanwijs-ref{max-width:100%}.aanwijs-hint{font-size:16px;line-height:24px}.aanwijs-berichtrefs button{min-height:44px}}
@media(max-width:380px){.composebox .aanwijsknop span{display:none}.composebox .aanwijsknop{width:44px;justify-content:center;padding:0}.aanwijs-ref{width:100%}.aanwijs-ref .aanwijs-naam{flex:1}}
`;

export function maakAanwijzen(opt) {
 const D=opt.document,knop=D.getElementById('aanwijsknop'),slot=D.getElementById('aanwijs-context'),invoer=D.getElementById('message'),form=D.getElementById('compose'),hint=D.getElementById('aanwijs-hint'),live=D.getElementById('aanwijs-status');
 if(!knop||!slot||!invoer||!form)return null;
 const box=form.querySelector('.composebox'),max=8,gekozen=new Map(),nodes=new Map();
 let aan=false,hover=null,onderdrukTot=0,onderdrukDoel=null,tik=null;
 const kort=(v,n)=>String(v||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
 const tekst=n=>kort(n&&(n.innerText||n.textContent),600);
 const attr=(n,k)=>n&&n.getAttribute&&n.getAttribute(k)||'';
 const meld=t=>{if(live)live.textContent=t};
 const escape=v=>String(v).replace(/[^a-zA-Z0-9_-]/g,c=>'\\'+c.codePointAt(0).toString(16)+' ');
 function pad(n){
  if(n.id)return '#'+escape(n.id);
  const delen=[];for(let e=n;e&&e!==D.body&&delen.length<7;e=e.parentElement){
   if(e.id){delen.unshift('#'+escape(e.id));break;}
   const tag=String(e.tagName||'div').toLowerCase(),pe=e.parentElement;
   const peers=pe?Array.from(pe.children).filter(s=>s.tagName===e.tagName):[];
   delen.unshift(tag+(peers.length>1?':nth-of-type('+(peers.indexOf(e)+1)+')':''));
  }return kort(delen.join(' > '),500);
 }
 function idVoor(s){
  const key=s.type+'|'+s.project+'|'+s.ref+'|'+(s.type==='ono'?'':s.pad+'|'+s.titel);
  let h=2166136261;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);
  return 'aanwijs-'+(h>>>0).toString(36);
 }
 function bronOno(ref,project){
  const matches=[];for(const r of opt.getState().sturing?.rijen||[])for(const x of r.output?.inzet||[]){
   if(x.ref===ref&&(!project||(x.project||r.id)===project))matches.push({...x,project:x.project||r.id});
  }return matches.length===1?matches[0]:null;
 }
 function onoBij(n){
  const row=n.closest('[data-output-ref],[data-ref]');if(!row)return null;
  const ref=attr(row,'data-output-ref')||attr(row,'data-ref');
  if(!/^output:/.test(ref))return null;
  const project=attr(row,'data-output-project')||attr(row,'data-project');
  return {row,ref,project,bron:bronOno(ref,project)};
 }
 function doel(e){
  let n=e.target;if(n&&n.nodeType===3)n=n.parentElement;if(!n||!n.closest)return null;
  if(!n.closest('.wrap')||n.closest('#aanwijs-context,#aanwijsknop,.aanwijs-berichtrefs,#aanwijs-hint,#aanwijs-status'))return null;
  if(n.closest('script,style,input[type=password],input[type=hidden],[hidden]'))return null;
  if(n===invoer||n.closest('.compose-content'))return null;
  const control=n.closest('button,a,summary,input,select,textarea,[role=button]');
  if(control)return control;
  const o=onoBij(n);if(o)return o.row;
  return n.closest('p,li,td,th,h1,h2,h3,h4,label,img,.doelbalk,.minibalk,.doellegenda,.project-stand,.panel,.output-card');
 }
 function beschrijf(n){
  const o=onoBij(n),tag=String(n.tagName||'div').toLowerCase();
  const project=o?.bron?.project||o?.project||attr(n,'data-project-pill')||attr(n.closest('[data-aanwijs-project]'),'data-aanwijs-project')||opt.getProject()||'dashboard';
  const control=/^(button|a|summary|input|select|textarea)$/.test(tag)||attr(n,'role')==='button';
  let type=o&&!control?'ono':control?'knop':/^(td|th)$/.test(tag)?'cijfer':'tekst';
  if(attr(n,'data-project-pill'))type='project';if(attr(n,'data-fase-pill'))type='fase';
  const grafiek=n.classList.contains('doelbalk')||n.classList.contains('minibalk');if(grafiek)type='onderdeel';
  const titel=kort(type==='ono'?(o.bron?.titel||o.bron?.wat||tekst(n)):tekst(n)||attr(n,'aria-label')||n.title||n.alt||(grafiek?'Voortgang naar doel':tag),140);
  const s={type,titel,project:kort(project,80),ref:o?.ref||'',pad:pad(n),tekst:tekst(o?.row||n)||(grafiek?tekst(n.closest('[data-aanwijs-project]')):''),tag};s.id=idVoor(s);return s;
 }
 function vind(s){
  let n=nodes.get(s.id);if(n&&D.body.contains(n))return n;
  if(s.type==='ono'&&s.ref){n=Array.from(D.querySelectorAll('[data-ref],[data-output-ref]')).find(e=>(attr(e,'data-ref')||attr(e,'data-output-ref'))===s.ref&&(!s.project||!onoBij(e)?.project||onoBij(e)?.project===s.project));if(n)return n;}
  try{n=D.querySelector(s.pad);}catch(_){}
  if(n){const nu=beschrijf(n);if(nu.type===s.type&&nu.ref===s.ref&&nu.project===s.project&&nu.titel===s.titel)return n;}
  return null;
 }
 function markeer(){
  D.querySelectorAll('.aanwijs-selected').forEach(n=>n.classList.remove('aanwijs-selected'));
  gekozen.forEach(s=>vind(s)?.classList.add('aanwijs-selected'));
 }
 function terug(s){
  const n=vind(s);if(!n){meld('Dit onderdeel staat nu buiten beeld. Open '+(opt.projectNaam(s.project)||'het project')+' om het terug te vinden.');return;}
  n.scrollIntoView?.({block:'center',behavior:'smooth'});n.classList.add('aanwijs-terug');
  setTimeout(()=>n.classList.remove('aanwijs-terug'),1600);
 }
 function label(s){return({ono:'OnO',knop:'Knop',tekst:'Tekst',cijfer:'Cijfer',project:'Project',fase:'Fase',onderdeel:'Onderdeel'}[s.type]||'Onderdeel')+' · '+kort(s.titel,60)}
 function teken(){
  slot.replaceChildren();
  gekozen.forEach(s=>{
   const chip=D.createElement('span');chip.className='aanwijs-ref';
   const naam=D.createElement('button');naam.type='button';naam.className='aanwijs-naam';naam.textContent='↗ '+label(s);naam.setAttribute('aria-label','Terug naar '+label(s)+' · '+opt.projectNaam(s.project));naam.title=s.titel+' · '+opt.projectNaam(s.project);naam.onclick=()=>terug(s);
   const los=D.createElement('button');los.type='button';los.className='aanwijs-los';los.textContent='×';los.setAttribute('aria-label','Verwijder verwijzing naar '+s.titel);los.onclick=()=>{gekozen.delete(s.id);nodes.delete(s.id);teken();meld('Verwijzing verwijderd.');invoer.focus()};
   chip.append(naam,los);slot.append(chip);
  });
  box?.classList.toggle('heeft-context',gekozen.size>0);markeer();
 }
 function hoverUit(){if(hover)hover.classList.remove('aanwijs-hover');hover=null;}
 function zetAan(value){
  aan=!!value;tik=null;knop.setAttribute('aria-pressed',String(aan));D.body.classList.toggle('aanwijs-aan',aan);if(hint)hint.hidden=!aan;hoverUit();
  meld(aan?'Aanwijzen aan. Klik of tik op een onderdeel; Escape stopt aanwijzen.':'Aanwijzen gestopt. Je verwijzingen blijven in het chatveld.');
 }
 function voeg(s,n){
  if(gekozen.has(s.id)){gekozen.delete(s.id);nodes.delete(s.id)}
  else{if(gekozen.size>=max){meld('Je kunt maximaal acht onderdelen tegelijk bespreken. Verwijder eerst een verwijzing.');return;}gekozen.set(s.id,s);if(n)nodes.set(s.id,n)}
  teken();meld(gekozen.size+' verwijzing'+(gekozen.size===1?'':'en')+' in je chatveld. Typ je opdracht of wijs nog iets aan.');
 }
 knop.onclick=()=>zetAan(!aan);
 D.addEventListener('pointerover',e=>{if(!aan)return;const n=doel(e);if(n===hover)return;hoverUit();if(n){hover=n;n.classList.add('aanwijs-hover')}},true);
 D.addEventListener('pointerout',e=>{if(aan&&hover&&!hover.contains(e.relatedTarget))hoverUit()},true);
 D.addEventListener('pointerdown',e=>{
  if(!aan||e.button>0)return;const n=doel(e);if(!n)return;
  if(e.pointerType==='touch'||e.pointerType==='pen'){tik={n,x:e.clientX,y:e.clientY,id:e.pointerId};return;}
  e.preventDefault();e.stopImmediatePropagation();onderdrukTot=Date.now()+1000;onderdrukDoel=n;voeg(beschrijf(n),n);
 },true);
 D.addEventListener('pointermove',e=>{if(tik&&e.pointerId===tik.id&&Math.hypot(e.clientX-tik.x,e.clientY-tik.y)>8)tik=null;},{capture:true,passive:true});
 D.addEventListener('pointercancel',()=>{tik=null;},true);
 D.addEventListener('pointerup',e=>{
  if(!tik||!aan||e.pointerId!==tik.id)return;const t=tik;tik=null;
  if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>8)return;
  e.preventDefault();e.stopImmediatePropagation();onderdrukTot=Date.now()+1000;onderdrukDoel=t.n;voeg(beschrijf(t.n),t.n);
 },true);
 D.addEventListener('click',e=>{
  const n=doel(e);if(!n)return;
  if(n===onderdrukDoel&&Date.now()<onderdrukTot&&e.detail!==0){onderdrukTot=0;onderdrukDoel=null;e.preventDefault();e.stopImmediatePropagation();return;}
  if(aan){e.preventDefault();e.stopImmediatePropagation();voeg(beschrijf(n),n);}
 },true);
 D.addEventListener('keydown',e=>{if(e.key==='Escape'&&aan){e.preventDefault();zetAan(false);invoer.focus()}},true);
 invoer.addEventListener('focus',()=>{if(aan)zetAan(false)});
 if(typeof MutationObserver!=='undefined')new MutationObserver(markeer).observe(D.body,{subtree:true,childList:true});
 function selecties(){return Array.from(gekozen.values()).map(s=>({...s}));}
 function herstel(list){for(const s of list||[])if(s&&s.id&&gekozen.size<max)gekozen.set(s.id,{...s});teken()}
 function wis(){gekozen.clear();nodes.clear();zetAan(false);teken();meld('Verwijzingen meegestuurd met je bericht.')}
 function addOno(x){
  if(!x||!x.ref)return;const n=Array.from(D.querySelectorAll('[data-ref],[data-output-ref]')).find(e=>(attr(e,'data-ref')||attr(e,'data-output-ref'))===x.ref);
  const s={type:'ono',titel:kort(x.titel||x.wat,140),project:x.project||opt.getProject(),ref:x.ref,pad:n?pad(n):'',tekst:kort(x.wat||x.titel,600),tag:n?String(n.tagName).toLowerCase():'div'};s.id=idVoor(s);
  if(gekozen.has(s.id))return;if(gekozen.size>=max){meld('Verwijder eerst een verwijzing; er staan al acht onderdelen klaar.');return;}
  gekozen.set(s.id,s);if(n)nodes.set(s.id,n);zetAan(false);teken();
 }
 function berichtContext(parent,list){
  if(!list?.length)return;const wrap=D.createElement('div');wrap.className='aanwijs-berichtrefs';wrap.setAttribute('aria-label','Verwijzingen bij dit bericht');
  list.forEach(s=>{const b=D.createElement('button');b.type='button';b.textContent='↗ '+label(s);b.title=s.titel+' · '+opt.projectNaam(s.project);b.onclick=()=>terug(s);wrap.append(b)});parent.insertBefore(wrap,parent.firstChild);
 }
 return{selecties,herstel,wis,addOno,berichtContext,stop:()=>zetAan(false)};
}
