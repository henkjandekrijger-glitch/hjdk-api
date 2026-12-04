// Ingebouwd aanwijzen: alleen een expliciete klik/tik of een gesleept kader wordt chatcontext.
// Henkjan 3 dec 2026: "Moet gewoon windowtje zijn wat daarna in chat geschoten wordt": sleep een kader, het komt als plaatje met de tekst erin in het chatveld; daarna Hier, Claude of ChatGPT.
export const AANWIJS_CSS = `
.compose-content{flex:1 1 200px;min-width:0}.compose-tools{display:flex;align-items:center;gap:8px;flex-shrink:0}.composebox{flex-wrap:wrap}.composebox .aanwijsknop{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 12px;border:1px solid var(--ink);border-radius:24px;background:var(--bg);color:var(--ink);white-space:nowrap;flex-shrink:0}.composebox .aanwijsknop[aria-pressed=true]{background:var(--ink);color:var(--bg)}.aanwijsknop svg{width:20px;height:20px;flex-shrink:0}.composebox.heeft-context .compose-content{flex-basis:100%}.composebox.heeft-context .compose-tools{margin-left:auto}.aanwijs-context{display:flex;flex-wrap:wrap;gap:6px;max-width:100%;margin:2px 6px 6px 0}.aanwijs-context:empty{display:none}.aanwijs-ref{display:inline-flex;max-width:100%;align-items:stretch;border:1px solid var(--ink);border-radius:20px;background:var(--bg);font-size:14px;line-height:20px}.aanwijs-ref button{border:0;background:transparent;padding:4px 8px;min-height:32px;font:inherit;line-height:inherit}.aanwijs-ref .aanwijs-naam{display:inline-flex;align-items:center;gap:5px;text-align:left;overflow-wrap:anywhere;min-width:0}.aanwijs-ref svg{width:14px;height:14px;flex-shrink:0}.aanwijs-ref .aanwijs-los{border-left:1px solid var(--ink);min-width:32px;flex-shrink:0;border-radius:0 20px 20px 0}.aanwijs-ref button:focus-visible,.aanwijsknop:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.aanwijs-hint{margin:0 0 8px;font-size:14px}.aanwijs-aan .wrap :is(button,a,summary,p,li,td,th,h1,h2,h3,h4,label,img,.onoregel,.output-card){cursor:crosshair}.aanwijs-hover,.aanwijs-terug{outline:2px solid var(--ink)!important;outline-offset:3px;border-radius:4px}.aanwijs-selected{outline:2px solid var(--ink);outline-offset:3px}.aanwijs-berichtrefs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.aanwijs-berichtrefs button{font-size:14px;line-height:20px;min-height:32px;padding:2px 10px;border:1px solid var(--ink);border-radius:18px;background:var(--bg);text-align:left;overflow-wrap:anywhere;max-width:100%}.aanwijs-berichtrefs button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
@media(max-width:700px){.compose-content{flex-basis:100%}.compose-tools{margin-left:auto;max-width:100%;gap:4px}.composebox .aanwijsknop{font-size:16px;line-height:24px;padding:8px 10px}.aanwijs-ref button{min-height:44px}.aanwijs-ref .aanwijs-los{min-width:44px}.aanwijs-ref{max-width:100%}.aanwijs-hint{font-size:16px;line-height:24px}.aanwijs-berichtrefs button{min-height:44px}}
@media(max-width:380px){.composebox .aanwijsknop span{display:none}.composebox .aanwijsknop{width:44px;justify-content:center;padding:0}.aanwijs-ref{width:100%}.aanwijs-ref .aanwijs-naam{flex:1}}
.aanwijs-kader{position:fixed;z-index:9999;border:2px solid var(--ink);border-radius:6px;pointer-events:none}.aanwijs-aan .wrap{touch-action:none;user-select:none;-webkit-user-select:none}.aanwijs-duim{display:block;width:72px;height:44px;object-fit:cover;object-position:top left;border:1px solid var(--ink);border-radius:6px;background:var(--bg);flex-shrink:0}.aanwijs-ref.kader .aanwijs-naam{gap:8px;padding:4px 10px 4px 4px}.aanwijs-ref.kader{border-radius:12px}.aanwijs-ref.kader .aanwijs-los{border-radius:0 12px 12px 0}.aanwijs-naar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;width:100%;font-size:14px}.aanwijs-naar button{border:1px solid var(--ink);border-radius:18px;background:var(--bg);color:var(--ink);font:inherit;min-height:32px;padding:2px 12px}.aanwijs-naar button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.aanwijs-berichtrefs img{display:block;max-width:220px;max-height:140px;border:1px solid var(--ink);border-radius:6px;margin-bottom:4px}
@media(max-width:700px){.aanwijs-naar{font-size:16px}.aanwijs-naar button{min-height:44px}.aanwijs-duim{width:64px;height:40px}}
`;

export function maakAanwijzen(opt) {
 const D=opt.document,knop=D.getElementById('aanwijsknop'),slot=D.getElementById('aanwijs-context'),invoer=D.getElementById('message'),form=D.getElementById('compose'),hint=D.getElementById('aanwijs-hint'),live=D.getElementById('aanwijs-status');
 if(!slot||!invoer||!form)return null; // Henkjan 4 dec 2026: de knop Aanwijzen is weg; tik op een blok werkt altijd (blokVan hieronder)
 const box=form.querySelector('.composebox'),max=8,gekozen=new Map(),nodes=new Map();
 let aan=false,hover=null,onderdrukTot=0,onderdrukDoel=null,tik=null,sleep=null,laad=null;
 const W=D.defaultView||(typeof window!=='undefined'?window:null);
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
  gekozen.forEach(s=>{if(s.type!=='kader')vind(s)?.classList.add('aanwijs-selected')});
 }
 function terug(s){
  const n=vind(s);if(!n&&s.type==='kader'&&s.y!=null&&W&&W.scrollTo){W.scrollTo({top:Math.max(0,s.y-80),behavior:'smooth'});return;}if(!n){meld('Dit onderdeel staat nu buiten beeld. Open '+(opt.projectNaam(s.project)||'het project')+' om het terug te vinden.');return;}
  n.scrollIntoView?.({block:'center',behavior:'smooth'});n.classList.add('aanwijs-terug');
  setTimeout(()=>n.classList.remove('aanwijs-terug'),1600);
 }
 function label(s){return({blok:'Blok',kader:'Kader',ono:'OnO',knop:'Knop',tekst:'Tekst',cijfer:'Cijfer',project:'Project',fase:'Fase',onderdeel:'Onderdeel'}[s.type]||'Onderdeel')+' · '+kort(s.titel,60)}
 function teken(){
  slot.replaceChildren();
  gekozen.forEach(s=>{
   const chip=D.createElement('span');chip.className='aanwijs-ref';
   const naam=D.createElement('button');naam.type='button';naam.className='aanwijs-naam';naam.textContent='↗ '+label(s);naam.setAttribute('aria-label','Terug naar '+label(s)+' · '+opt.projectNaam(s.project));naam.title=s.titel+' · '+opt.projectNaam(s.project);naam.onclick=()=>terug(s);
   const los=D.createElement('button');los.type='button';los.className='aanwijs-los';los.textContent='×';los.setAttribute('aria-label','Verwijder verwijzing naar '+s.titel);los.onclick=()=>{gekozen.delete(s.id);nodes.delete(s.id);teken();meld('Verwijzing verwijderd.');invoer.focus()};
   if(s.type==='kader'||s.beeld){chip.className='aanwijs-ref kader';naam.textContent='';if(s.beeld){const im=D.createElement('img');im.className='aanwijs-duim';im.alt='';im.src=s.beeld;naam.append(im)}const tx=D.createElement('span');const pn=opt.projectNaam(s.project)||'';tx.textContent=s.type!=='kader'?label(s):[pn,s.beeld||s.beeldMislukt?'':'plaatje wordt gemaakt',s.titel&&s.titel!==pn?kort(s.titel,60):''].filter(Boolean).join(' · ');naam.append(tx)}
   chip.append(naam,los);slot.append(chip);
  });
  if(opt.naarAi&&Array.from(gekozen.values()).some(s=>s.type==='kader'||s.beeld)){const rij=D.createElement('div');rij.className='aanwijs-naar';const t=D.createElement('span');t.textContent='Verstuur hier met ↑, of open in';rij.append(t);[['claude','Claude ↗'],['chatgpt','ChatGPT ↗']].forEach(([k,v])=>{const b=D.createElement('button');b.type='button';b.textContent=v;b.setAttribute('aria-label','Open in '+(k==='claude'?'Claude':'ChatGPT')+' met dit kader en de context');b.onclick=()=>opt.naarAi(k,selecties());rij.append(b)});slot.append(rij)}
  box?.classList.toggle('heeft-context',gekozen.size>0);markeer();
 }
 function hoverUit(){if(hover)hover.classList.remove('aanwijs-hover');hover=null;}
 function zetAan(value){
  aan=!!value;tik=null;if(knop)knop.setAttribute('aria-pressed',String(aan));D.body.classList.toggle('aanwijs-aan',aan);if(hint)hint.hidden=!aan;hoverUit();
  meld(aan?'Aanwijzen aan. Sleep een kader om wat je bedoelt, of tik op één onderdeel; Escape stopt aanwijzen.':'Aanwijzen gestopt. Je verwijzingen blijven in het chatveld.');
 }
 function voeg(s,n){
  if(gekozen.has(s.id)){gekozen.delete(s.id);nodes.delete(s.id)}
  else{if(gekozen.size>=max){meld('Je kunt maximaal acht onderdelen tegelijk bespreken. Verwijder eerst een verwijzing.');return;}gekozen.set(s.id,s);if(n)nodes.set(s.id,n)}
  teken();meld(gekozen.size+' verwijzing'+(gekozen.size===1?'':'en')+' in je chatveld. Typ je opdracht of wijs nog iets aan.');
 }
 if(knop)knop.onclick=()=>zetAan(!aan);
 D.addEventListener('pointerover',e=>{if(!aan)return;const n=doel(e);if(n===hover)return;hoverUit();if(n){hover=n;n.classList.add('aanwijs-hover')}},true);
 D.addEventListener('pointerout',e=>{if(aan&&hover&&!hover.contains(e.relatedTarget))hoverUit()},true);
 // Henkjan 3 dec 2026: slepen = kader (muis, vinger, pen); één tik zonder slepen = dat ene onderdeel, met een plaatje erbij.
 function vrijeplek(t){let n=t;if(n&&n.nodeType===3)n=n.parentElement;return !!(n&&n.closest&&n.closest('.wrap')&&!n.closest('#compose,#aanwijs-context,#aanwijsknop,.aanwijs-berichtrefs,#aanwijs-hint,#aanwijs-status'))}
 function rechthoek(x0,y0,x1,y1){const r={left:Math.min(x0,x1),top:Math.min(y0,y1),right:Math.max(x0,x1),bottom:Math.max(y0,y1)};r.width=r.right-r.left;r.height=r.bottom-r.top;return r}
 function laadLib(){if(W.htmlToImage)return Promise.resolve(W.htmlToImage);if(!laad)laad=new Promise((ok,nee)=>{const sc=D.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/dist/html-to-image.js';sc.async=true;sc.onload=()=>W.htmlToImage?ok(W.htmlToImage):nee(new Error('laden'));sc.onerror=()=>{laad=null;nee(new Error('laden'))};(D.head||D.body).appendChild(sc)});return laad}
 async function maakBeeld(r){
  const lib=await laadLib();hoverUit();
  const binnen=b=>b.left<=r.left+1&&b.top<=r.top+1&&b.right>=r.right-1&&b.bottom>=r.bottom-1;
  let anc=D.elementFromPoint(r.left+r.width/2,r.top+r.height/2);while(anc&&anc!==D.body&&!binnen(anc.getBoundingClientRect()))anc=anc.parentElement;if(!anc)anc=D.body;
  const r0=anc.getBoundingClientRect(),dpr=Math.min(2,W.devicePixelRatio||1),opp=r0.width*r0.height,pr=opp*dpr*dpr>16e6?Math.max(.5,Math.sqrt(16e6/opp)):dpr;
  const cv=await lib.toCanvas(anc,{pixelRatio:pr,backgroundColor:'#fff',filter:n=>!(n.classList&&n.classList.contains('aanwijs-kader'))&&n.id!=='compose'});
  const sc=Math.min(1,1400/(r.width*pr)),c=D.createElement('canvas');c.width=Math.max(1,Math.round(r.width*pr*sc));c.height=Math.max(1,Math.round(r.height*pr*sc));
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(cv,(r.left-r0.left)*pr,(r.top-r0.top)*pr,r.width*pr,r.height*pr,0,0,c.width,c.height);
  let q=.85,u=c.toDataURL('image/jpeg',q);while(u.length>1200000&&q>.3){q-=.15;u=c.toDataURL('image/jpeg',q)}return u;
 }
 function beeldVoor(s,r){
  if(!W||!D.elementFromPoint||!r||!(r.width>4&&r.height>4))return;
  const klaar=u=>{const g=gekozen.get(s.id);if(!g)return;if(u)g.beeld=u;else g.beeldMislukt=true;teken()};
  maakBeeld(r).then(klaar,()=>klaar(''));
 }
 function kies(n){
  const s=beschrijf(n);voeg(s,n);
  if(gekozen.has(s.id)&&!/^(knop|project|fase)$/.test(s.type)&&n.getBoundingClientRect){const b=n.getBoundingClientRect();beeldVoor(s,rechthoek(b.left-6,b.top-6,b.right+6,b.bottom+6))}
 }
 function voegKader(r){
  const kand=Array.from(D.querySelectorAll('p,li,td,th,h1,h2,h3,h4,label,summary,button,a,img,strong')).filter(n=>{if(!n.getBoundingClientRect||!vrijeplek(n))return false;const b=n.getBoundingClientRect();if(!b.width&&!b.height)return false;const cx=b.left+b.width/2,cy=b.top+b.height/2;return cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom});
  const top=kand.filter(n=>!kand.some(m=>m!==n&&m.contains(n))),regels=[];top.forEach(n=>{const t=tekst(n)||attr(n,'alt');if(t&&regels.indexOf(t)<0)regels.push(t)});
  const onos=[];kand.forEach(n=>{const o=onoBij(n);if(o&&!onos.some(x=>x.ref===o.ref))onos.push({ref:o.ref,project:o.bron?.project||o.project||''})});
  const een=onos.length===1?onos[0]:null,kop=kand.find(n=>/^(STRONG|H1|H2|H3|H4)$/.test(n.tagName)&&tekst(n)),eerste=top[0]||null;
  const project=een&&een.project||attr(eerste&&eerste.closest('[data-aanwijs-project]'),'data-aanwijs-project')||opt.getProject()||'dashboard';
  const s={type:'kader',titel:kort(kop?tekst(kop):(regels[0]||'Kader zonder tekst'),140),project:kort(project,80),ref:een?een.ref:'',pad:eerste?pad(eerste):'',tekst:kort(regels.join(' · '),1500),tag:'kader',y:Math.round(r.top+(W&&W.scrollY||0)),x:Math.round(r.left),b:Math.round(r.width),h:Math.round(r.height)};
  s.id=idVoor({...s,pad:s.pad+'|'+s.y+'|'+s.x+'|'+s.b+'|'+s.h});
  voeg(s,eerste);if(gekozen.has(s.id))beeldVoor(s,r);
  zetAan(false);meld('Kader staat in het chatveld. Typ je vraag en verstuur, of open het in Claude of ChatGPT.');
 }
 D.addEventListener('pointerdown',e=>{
  if(!aan||e.button>0)return;const n=doel(e);if(!n&&!vrijeplek(e.target))return;
  const touch=e.pointerType==='touch'||e.pointerType==='pen';sleep={n,x:e.clientX,y:e.clientY,id:e.pointerId,touch,kader:false,div:null};
  if(!touch){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 D.addEventListener('pointermove',e=>{
  if(!sleep||e.pointerId!==sleep.id)return;
  if(!sleep.kader&&Math.hypot(e.clientX-sleep.x,e.clientY-sleep.y)>8){sleep.kader=true;hoverUit();const d=D.createElement('div');d.className='aanwijs-kader';d.setAttribute('aria-hidden','true');D.body.append(d);sleep.div=d;}
  if(sleep.kader){e.preventDefault?.();const r=rechthoek(sleep.x,sleep.y,e.clientX,e.clientY);if(sleep.div&&sleep.div.style)Object.assign(sleep.div.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});}
 },{capture:true,passive:false});
 D.addEventListener('pointercancel',()=>{sleep?.div?.remove();sleep=null;},true);
 D.addEventListener('pointerup',e=>{
  if(!sleep||!aan||e.pointerId!==sleep.id)return;const t=sleep;sleep=null;t.div?.remove();
  if(t.kader){e.preventDefault();e.stopImmediatePropagation();onderdrukTot=Date.now()+800;onderdrukDoel='*';voegKader(rechthoek(t.x,t.y,e.clientX,e.clientY));return;}
  if(t.touch&&t.n){e.preventDefault();e.stopImmediatePropagation();onderdrukTot=Date.now()+1000;onderdrukDoel=t.n;kies(t.n);}
 },true);
 D.addEventListener('click',e=>{
  const n=doel(e);if(!n)return;
  if((n===onderdrukDoel||onderdrukDoel==='*')&&Date.now()<onderdrukTot&&e.detail!==0){onderdrukTot=0;onderdrukDoel=null;e.preventDefault();e.stopImmediatePropagation();return;}
  if(aan){e.preventDefault();e.stopImmediatePropagation();kies(n);}
 },true);
 // Henkjan 4 dec 2026: "Aanwijzen kan er ook uit ik moet gewoon op ieder blok kunnen klikken en dan stuur ik meteen dat hele blok de chat in."
 // Eén tik op een blok (kaart, rij, vraag, alinea) zet dat hele blok met plaatje in het chatveld; nog een tik haalt het eruit. Knoppen, links,
 // invoervelden en uitklapregels blijven gewoon werken, net als een rij die zelf iets doet bij een tik, en geselecteerde tekst.
 const BLOK='[data-output-ref],[data-ref],.actie,.item,.kaart,.stand-blok,.laagkaart,.wacht-vraag,.beslis,.onoregel,.kanaal,tr,li,.ai,.me,p,h2,h3';
 function blokVan(e){
  let n=e.target;if(n&&n.nodeType===3)n=n.parentElement;if(!n||!n.closest)return null;
  if(!n.closest('.wrap')||n.closest('#compose,#aanwijs-context,.aanwijs-berichtrefs,#aanwijs-hint,#aanwijs-status,dialog,.modal,script,style,[hidden]'))return null;
  if(n.closest('button,a,summary,input,select,textarea,label,[role=button],[contenteditable],[data-project-pill],[data-fase-pill]'))return null;
  const b=n.closest(BLOK);if(!b||b.closest('#compose'))return null;
  for(let x=n;x&&x!==b.parentElement;x=x.parentElement)if(typeof x.onclick==='function')return null;
  try{const sel=W&&W.getSelection&&W.getSelection();if(sel&&String(sel).trim().length>1)return null}catch(_){}
  return b;
 }
 function blokKies(b){
  const s=beschrijf(b);
  if(s.type!=='ono'){const kop=b.querySelector&&b.querySelector('strong,h1,h2,h3,h4,b');s.type='blok';s.titel=kort(kop&&tekst(kop)||tekst(b),140);s.id=idVoor(s)}
  s.tekst=kort(b.innerText||b.textContent,1500);voeg(s,b);
  if(gekozen.has(s.id)){if(b.getBoundingClientRect){const r=b.getBoundingClientRect();beeldVoor(s,rechthoek(r.left-4,r.top-4,r.right+4,r.bottom+4))}try{invoer.focus({preventScroll:true})}catch(_){invoer.focus()}}
 }
 D.addEventListener('click',e=>{if(aan||e.defaultPrevented||e.button>0)return;const b=blokVan(e);if(!b)return;blokKies(b)});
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
  list.forEach(s=>{const b=D.createElement('button');b.type='button';b.textContent='↗ '+label(s);if(s.beeld&&/^data:image\/jpeg;base64,/.test(s.beeld)){const im=D.createElement('img');im.alt='';im.src=s.beeld;b.insertBefore(im,b.firstChild)}b.title=s.titel+' · '+opt.projectNaam(s.project);b.onclick=()=>terug(s);wrap.append(b)});parent.insertBefore(wrap,parent.firstChild);
 }
 return{selecties,herstel,wis,addOno,berichtContext,stop:()=>zetAan(false)};
}
