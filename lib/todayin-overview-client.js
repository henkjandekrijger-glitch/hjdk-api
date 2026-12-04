// Serialized into the existing authenticated hnkjn.me application. No separate site or timer.
export function todayinOverviewBlock(parent,helpers){
 const {S,D,el,rij,p,button,actions,link,act}=helpers;
 const W=window,state=W.__todayinOverview||(W.__todayinOverview={days:7,view:'network',edition:'curacao',data:null,loading:false,error:''});
 const box=el('section',null,'stand-blok todayin-overview');box.dataset.todayinOverview='1';parent.appendChild(box);
 const fmt=n=>typeof n==='number'?new Intl.NumberFormat('nl-NL').format(n):'Onbekend';
 const label={visits:'Gemeten bezoeken',organic:'Organisch',search:'Zoekverkeer',aiReferrals:'Herkenbare AI-verwijzingen',unknownOrigin:'Herkomst onbekend',read:'Artikel gelezen',confirmed:'Bevestigde inschrijvingen',return7d:'Terugkeer na 7 dagen',active30d:'Actieve lezers na 30 dagen'};
 async function load(){if(state.loading)return;state.loading=true;state.error='';draw();try{const r=await fetch('/api/mm/dashboard?vorm=todayin-overzicht&dagen='+state.days,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error('Bronnen tijdelijk niet beschikbaar');const j=await r.json();if(!j.ok)throw Error('Overzicht niet beschikbaar');state.data=j;state.fetched=Date.now();}catch(e){state.error=e.message;}finally{state.loading=false;if(box.isConnected)draw();}}
 function metric(n,m,key){rij(n,label[key],fmt(m?.value)+(m?.status==='partial'?' · gedeeltelijke meetdekking':'')+(m?.previous!=null?' · vorige periode '+fmt(m.previous)+(m.difference!==null?' · verschil '+(m.difference>0?'+':'')+fmt(m.difference):''):''));}
 function draw(){
  box.replaceChildren();box.appendChild(el('strong','Todayin · verkeer en lezers'));
  const controls=actions(box);for(const [id,title]of [['network','Netwerk'],['edition','Per editie'],['learning','Leren'],['matrix','Matrix']]){const b=button(controls,title,()=>{state.view=id;draw()},state.view===id);b.setAttribute('aria-pressed',String(state.view===id));}
  const period=el('label','Periode '),select=el('select');select.setAttribute('aria-label','Volledige dagen');[7,14,28].forEach(n=>{const o=el('option',n+' volledige dagen');o.value=n;select.appendChild(o)});select.value=state.days;select.disabled=state.loading;select.onchange=()=>{state.days=Number(select.value);state.data=null;load()};period.appendChild(select);controls.appendChild(period);
  if(state.error)p(box,state.error);if(state.loading)p(box,'Bronnen ophalen…');const data=state.data;
  if(!data){if(!state.loading)button(actions(box),'Opnieuw ophalen',load);return;}
  p(box,data.window.dates[0]+' t/m '+data.window.dates[data.window.dates.length-1]+' · Curaçaose kalender · bijgewerkt '+new Date(data.checkedAt).toLocaleString('nl-NL',{timeZone:'America/Curacao'}));
  if(state.view==='network'){
   ['visits','read','confirmed','return7d'].forEach(k=>{const m=data.totals[k];metric(box,m,k);if(m?.covered<data.editions.length)p(box,'Vergelijkbare dekking '+m.covered+' van '+m.of+' edities'+(m.measuredSubtotal!==null?' · gemeten deel '+fmt(m.measuredSubtotal):'')+'.');});
   const list=el('div');data.editions.forEach(e=>{const row=el('div',null,'actie');const b=button(actions(row),e.name,()=>{state.edition=e.id;state.view='edition';draw()},false);b.setAttribute('aria-label','Bekijk '+e.name);rij(row,'Bezoeken',fmt(e.metrics.visits.value));rij(row,'Lezen · bevestiging · terugkeer',fmt(e.metrics.read.value)+' · '+fmt(e.metrics.confirmed.value)+' · '+fmt(e.metrics.return7d.value));list.appendChild(row)});box.appendChild(list);
   p(box,'Unieke netwerkpersonen: onbekend. Bezoeken per domein zijn geen ontdubbelde personen.');
  }else if(state.view==='edition'){
   const l=el('label','Editie '),s=el('select');s.setAttribute('aria-label','Todayin-editie');data.editions.forEach(e=>{const o=el('option',e.name);o.value=e.id;s.appendChild(o)});s.value=state.edition;s.onchange=()=>{state.edition=s.value;draw()};l.appendChild(s);box.appendChild(l);
   const e=data.editions.find(e=>e.id===state.edition)||data.editions[0];if(e){box.appendChild(el('strong',e.name));Object.keys(label).forEach(k=>metric(box,e.metrics[k],k));p(box,'Editiekosten: '+e.costs.reason);const details=el('details');details.appendChild(el('summary','Meetdekking en bron'));e.capture.missing.forEach(t=>p(details,t));p(details,e.capture.definition);if(e.capture.available)p(details,'Serverbevestigingen in eigen startcohorten: '+fmt(e.capture.cohortConfirmed)+'; geen actieve abonneevoorraad of netwerkconversie.');Object.entries(e.metrics).filter(([,m])=>m.source).forEach(([k,m])=>{p(details,label[k]+': '+m.coveredDays+' van '+m.ofDays+' dagen · '+m.definition);link(actions(details),'Open bron',m.source)});box.appendChild(details);link(actions(box),'Lees '+e.name,e.url);}
  }else if(state.view==='matrix'){
   const m=data.matrix;if(!m){p(box,'Het bronkader is nog niet opgehaald. Ververs de metingen.');}
   else{
    box.appendChild(el('strong','Startups en Film, TV & Series · Nederlands en Engels'));
    p(box,'Redactioneel voorstel · '+m.version+'. De brononderbouwde matrix geeft plaatsingsadvies; publicatie houdt de bestaande controlepoort.');
    m.themes.forEach(t=>{rij(box,t.name,t.mission);p(box,t.editions.map(id=>'todayin.email/'+id).join(' · '))});
    const lab=el('label','Koppeling met '),choice=el('select');choice.setAttribute('aria-label','Editie in de matrix');m.routes.forEach((r,i)=>{const o=el('option',r.edition);o.value=String(i);choice.appendChild(o)});choice.value=String(state.matrixRow||0);choice.onchange=()=>{state.matrixRow=Number(choice.value);draw()};lab.appendChild(choice);box.appendChild(lab);
    const r=m.routes[state.matrixRow||0]||m.routes[0];rij(box,'Startups',r.startups);rij(box,'Film, TV & Series',r.film);
    const demand=el('details');demand.appendChild(el('summary','Wat DemandRadar werkelijk onderbouwt'));m.demand.forEach(d=>{rij(demand,d.topic,d.text);link(actions(demand),'Bron controleren',d.url)});box.appendChild(demand);
    const rules=el('details');rules.appendChild(el('summary','Plaatsen, ontdubbelen en leren'));m.rules.forEach(t=>p(rules,t));box.appendChild(rules);
    const n=S.todayinNight,c=n?.control,ids=['startups-nl','startups','film-en-tv','film-and-tv'];
    if(n?.ok&&c&&ids.every(id=>c.editions.includes(id)))p(box,'Vier thema-ingangen in de bestaande productieopdracht. Kandidaten zijn nog geen openbare edities.');
    else if(n?.ok&&c&&act)button(actions(box),'Thema’s in bestaande redactie opnemen',()=>act({actie:'todayin',wens:'uitbreiden',versie:c.version}),true);
    else p(box,'Ververs eerst de bestaande redactiestand om de thema-inrichting te bevestigen.');
    const previewLabel=el('label','Concepteditie '),previewChoice=el('select');previewChoice.setAttribute('aria-label','Concepteditie');
    for(const [id,title]of [['startups-nl','Startups NL'],['startups','Startups EN'],['film-en-tv','Film, TV & Series NL'],['film-and-tv','Film, TV & Series EN']]){const o=el('option',title);o.value=id;previewChoice.appendChild(o)}
    previewChoice.value=state.previewEdition||'startups-nl';previewChoice.onchange=()=>{state.previewEdition=previewChoice.value;state.preview=null;state.previewError='';draw()};previewChoice.disabled=!!state.previewLoading;previewLabel.appendChild(previewChoice);box.appendChild(previewLabel);
    const previewButton=button(actions(box),'Bekijk concepten',async()=>{if(state.previewLoading)return;state.previewLoading=true;state.previewError='';draw();try{const r=await fetch('/api/mm/dashboard?vorm=todayin-concepten&editie='+encodeURIComponent(state.previewEdition||'startups-nl'),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000)});const j=await r.json();if(!r.ok||!j.ok)throw Error('De concepten zijn tijdelijk niet bereikbaar.');state.preview=j;}catch(e){state.previewError=e.message;}finally{state.previewLoading=false;if(box.isConnected)draw();}});previewButton.disabled=!!state.previewLoading;
    if(state.previewLoading)p(box,'Opgeslagen verhalen ophalen…');if(state.previewError)p(box,state.previewError);
    if(state.preview){const result=state.preview;p(box,result.accepted+' van '+result.target+' oorspronkelijke verhalen opgeslagen; hieronder maximaal de eerste drie. Opslag is geen openbare publicatie.');if(!result.articles.length)p(box,'Voor deze ingang zijn nog geen leesbare concepten bevestigd.');result.articles.forEach(a=>{const d=el('details');d.appendChild(el('summary',a.title));p(d,a.public?'Openbaar opgeslagen verhaal':'Concept · nog niet openbaar');p(d,a.answer);if(a.image){const img=el('img');img.src=a.image.url;img.alt=a.image.alt||'';img.loading='lazy';img.style.maxWidth='100%';img.style.height='auto';d.appendChild(img);p(d,(a.image.alt||'')+' · '+a.image.credit+' · '+a.image.license);link(actions(d),'Fotobron',a.image.source);}a.body.forEach(t=>p(d,t));a.sources.forEach(s=>link(actions(d),s.publisher,s.url));box.appendChild(d)});}
   }
  }else{
   box.appendChild(el('strong','Wat de bronnen nu laten zien'));data.alerts.forEach(a=>p(box,a.text));box.appendChild(el('strong','Toepasbare lessen'));data.learning.lessons.forEach(l=>{const row=el('div',null,'actie');p(row,l.text);rij(row,'Bronproject',l.sourceProject);p(row,l.transfer||'Toepassing in een andere editie blijft een toets.');if(l.source)link(actions(row),'Bron van de les',l.source);box.appendChild(row)});data.learning.counterEvidence.forEach(l=>rij(box,'Tegenbewijs',l.text));p(box,data.learning.protocol);link(actions(box),'Bestaande Mailmind-opdracht',data.links.mailmind);
  }
  const details=el('details');details.appendChild(el('summary','Definities en bronstatus'));data.rules.forEach(t=>p(details,t));Object.entries(data.sources).forEach(([name,s])=>rij(details,name,s.status==='available'?'Gelezen op '+s.checkedAt:'Niet gelezen: '+s.reason));p(details,'Geen verkeersvolume, abonneevoorraad of groeieffect afleiden uit productie, modaalbeslissingen, crawleropvragingen of een ontbrekende meting.');box.appendChild(details);
  const aa=actions(box);button(aa,'Metingen verversen',load);link(aa,'Alle edities',data.links.catalog);
 }
 draw();if(!state.data||Date.now()-(state.fetched||0)>120000)load();
}
