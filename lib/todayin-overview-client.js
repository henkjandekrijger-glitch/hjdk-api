// Serialized into the existing authenticated hnkjn.me application. No separate site or timer.
export function todayinOverviewBlock(parent,helpers){
 const {S,D,el,rij,p,button,actions,link}=helpers;
 const W=window,state=W.__todayinOverview||(W.__todayinOverview={days:7,view:'network',edition:'curacao',data:null,loading:false,error:''});
 const box=el('section',null,'stand-blok todayin-overview');box.dataset.todayinOverview='1';parent.appendChild(box);
 const fmt=n=>typeof n==='number'?new Intl.NumberFormat('nl-NL').format(n):'Onbekend';
 const label={visits:'Gemeten bezoeken',organic:'Organisch',search:'Zoekverkeer',aiReferrals:'Herkenbare AI-verwijzingen',unknownOrigin:'Herkomst onbekend',read:'Artikel gelezen',confirmed:'Bevestigde inschrijvingen',return7d:'Terugkeer na 7 dagen',active30d:'Actieve lezers na 30 dagen'};
 async function load(){if(state.loading)return;state.loading=true;state.error='';draw();try{const r=await fetch('/api/mm/dashboard?vorm=todayin-overzicht&dagen='+state.days,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error('Bronnen tijdelijk niet beschikbaar');const j=await r.json();if(!j.ok)throw Error('Overzicht niet beschikbaar');state.data=j;state.fetched=Date.now();}catch(e){state.error=e.message;}finally{state.loading=false;if(box.isConnected)draw();}}
 function metric(n,m,key){rij(n,label[key],fmt(m?.value)+(m?.status==='partial'?' · gedeeltelijke meetdekking':'')+(m?.previous!=null?' · vorige periode '+fmt(m.previous)+(m.difference!==null?' · verschil '+(m.difference>0?'+':'')+fmt(m.difference):''):''));}
 function draw(){
  box.replaceChildren();box.appendChild(el('strong','Todayin · verkeer en lezers'));
  const controls=actions(box);for(const [id,title]of [['network','Netwerk'],['edition','Per editie'],['learning','Leren']]){const b=button(controls,title,()=>{state.view=id;draw()},state.view===id);b.setAttribute('aria-pressed',String(state.view===id));}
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
  }else{
   box.appendChild(el('strong','Wat de bronnen nu laten zien'));data.alerts.forEach(a=>p(box,a.text));box.appendChild(el('strong','Toepasbare lessen'));data.learning.lessons.forEach(l=>{const row=el('div',null,'actie');p(row,l.text);rij(row,'Bronproject',l.sourceProject);p(row,l.transfer||'Toepassing in een andere editie blijft een toets.');if(l.source)link(actions(row),'Bron van de les',l.source);box.appendChild(row)});data.learning.counterEvidence.forEach(l=>rij(box,'Tegenbewijs',l.text));p(box,data.learning.protocol);link(actions(box),'Bestaande Mailmind-opdracht',data.links.mailmind);
  }
  const details=el('details');details.appendChild(el('summary','Definities en bronstatus'));data.rules.forEach(t=>p(details,t));Object.entries(data.sources).forEach(([name,s])=>rij(details,name,s.status==='available'?'Gelezen op '+s.checkedAt:'Niet gelezen: '+s.reason));p(details,'Geen verkeersvolume, abonneevoorraad of groeieffect afleiden uit productie, modaalbeslissingen, crawleropvragingen of een ontbrekende meting.');box.appendChild(details);
  const aa=actions(box);button(aa,'Metingen verversen',load);link(aa,'Alle edities',data.links.catalog);
 }
 draw();if(!state.data||Date.now()-(state.fetched||0)>120000)load();
}
