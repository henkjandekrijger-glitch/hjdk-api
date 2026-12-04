// Clickmind Journey Learning. Projecteigen uitkomsten blijven intact.
// Alleen gelijke, unieke cohorten met een volledig observatievenster krijgen een conversieoordeel.
// De bestaande Clickmind-dagketen is aanvullende campagneobservatie, geen bewijs van een gebruikerscohort.
const P='mm:journey:v1:',DAY=86400000;
export const JOURNEY_KEYS=['aankomst','interesse','start','resultaat','terug'];
const INTERNAL=new Set(['clickmind','campagnes','video','dashboard','distributie','omzet','kosten','mailmind','mail','henri','administratie']);
export const ROUTES={
 kdp:['Boekpagina bereikt','Boek bekeken','Aankoop gestart','Boek gekocht','Opnieuw gekocht'],
 wam:['Dossier bezocht','Dossier gelezen','Ervaring of volgactie gestart','Ervaring gedeeld of abonnement','Teruggekeerd'],
 keuzehulpen:['Keuzehulp bezocht','Keuzehulp gelezen (20 s of halverwege)','Vraag of keuze gestart in de chat','Doorklik naar de winkel','Teruggekeerd'], // 4 dec 2026 (OnO t5qmi7): resultaat is een doorklik, geen aankoop (niet per persoon zichtbaar)
 curacao:['Artikel of gids bezocht','Verder gelezen','Aanmelding gestart','Abonnee of andere bevestigde doelactie','Teruggekeerd'],
 kadoly:['Zegelpagina bezocht','Pagina gelezen (20 s of halverwege)','Aanmelding gestart','Zegels vastgezet (aanmelding)','Teruggekeerd'], // 4 dec 2026 (OnO t5qmi7): eerste route is de spaarzegelpagina; een winkelcohort (afrekenen, aankoop) komt later erbij
 sealed:['Site bezocht','Vraag uitgewerkt','Bericht verstuurd','Werkelijk tweezijdig contact','Opnieuw gebruikt'],
 chirurgie:['Gids bezocht','Klinieken vergeleken','Keuzecheck gestart','Keuzecheck afgerond','Teruggekeerd'],
 nexy:['Site bezocht','Waarde bekeken','Store of webapp geopend','Geslaagde activatie','Teruggekeerd'],
 nexyplatform:['App geopend','Functie ontdekt','Activatie gestart','Geslaagde activatie','Teruggekeerd'],
 content:['Artikel bezocht','Boek of aanbod bekeken','Amazon-doorklik','Bevestigde affiliate-uitkomst','Teruggekeerd'],
 tk:['Site bezocht','Pagina gelezen (20 s of halverwege)','Aanmelding gestart','Aangemeld op de lijst','Teruggekeerd'],
 mylevel:['Site bezocht','Test gestart','Checkout gestart','Bevestigde aankoop','Teruggekeerd'],
 youandai:['Site bezocht','Artikel gelezen','Aanmelding gestart','Abonnee','Teruggekeerd'],
 aisentme:['Site bezocht','Ranking bekeken','Klantactie gestart','Betalende klant','Verlenging'],
 demandradar:['Site bezocht','Vraagkans bekeken','Klantactie gestart','Betalende klant','Verlenging'],
 adsfair:['Site bezocht','Inhoud bekeken','Contact gestart','Relevant contact','Teruggekeerd'],
 sharedby:['Site bezocht','AI-gesprek gestart','Delen gestart','Bijdrage gedeeld','Teruggekeerd'],
 todayin:['Editie bezocht','Artikel gelezen','Aanmelding gestart','Abonnee','Teruggekeerd'],
};
const DEFAULT=['Bezoek','Interesse','Primaire actie gestart','Bevestigde projectuitkomst','Teruggekeerd'];
const channels=['alle','organisch','betaald','mail','social','direct','overig'];
const devices=['alle','mobiel','tablet','desktop','onbekend'];
const txt=(x,n=300)=>String(x??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
const day=n=>new Date(n).toISOString().slice(0,10);
const parse=x=>{try{return typeof x==='string'?JSON.parse(x):x}catch{return null}};
function source(x){
 try{const u=new URL(String(x||''));if(u.protocol!=='https:'||u.username||u.password)return '';
 for(const k of [...u.searchParams.keys()])if(!['project','vorm','op','dag','dagen','journey','minds','s'].includes(k))u.searchParams.delete(k);u.hash='';return u.href.slice(0,400)}catch{return ''}
}
export function journeyPlan(projects){
 return (projects||[]).filter(p=>p?.id&&!p.archief).map(p=>({project:p.id,naam:p.naam||p.id,site:source(p.site),toepasselijk:!INTERNAL.has(p.id),reden:INTERNAL.has(p.id)?'Facilitaire of dossierfunctie; geen eigen commerciële bezoekersreis. Onderliggende projecten worden apart gemeten.':'',stappen:ROUTES[p.id]||DEFAULT}));
}
export function validateCohort(x,now=Date.now()){
 if(!x||!channels.includes(x.kanaal)||!devices.includes(x.apparaat)||![1,7,14].includes(x.venster)||!/^\d{4}-\d{2}-\d{2}$/.test(x.dag||''))return null;
 const begin=Date.parse(x.dag+'T00:00:00Z'),end=begin+x.venster*DAY;
 if(!Number.isFinite(begin)||day(begin)!==x.dag||begin>now||begin<now-60*DAY||end>now||x.uniek!==true||x.zelfdeCohort!==true)return null;
 const counts={};let vorige=null;
 for(const k of JOURNEY_KEYS){
  const n=x.telling?.[k]??null;
  if(n!==null&&(!Number.isSafeInteger(n)||n<0||n>1e9||(vorige!==null&&n>vorige)))return null;
  if(n!==null)vorige=n;
  counts[k]=n;
 }
 const bron=source(x.bron),bewijs=txt(x.bewijs,600);
 if(!bron||bewijs.length<20||counts.aankomst===null)return null;
 return {dag:x.dag,kanaal:x.kanaal,apparaat:x.apparaat,venster:x.venster,uniek:true,zelfdeCohort:true,telling:counts,bron,bewijs,t:new Date(now).toISOString()};
}
export function analyseCohort(c,stappen=DEFAULT){
 if(!c)return {compleet:false,status:'Meetgat',conversie:null,lek:null,stappen:[]};
 const t=c.telling,compleet=JOURNEY_KEYS.slice(0,4).every(k=>Number.isSafeInteger(t[k])),rates=[];
 for(let i=1;i<JOURNEY_KEYS.length;i++){
  const a=t[JOURNEY_KEYS[i-1]],b=t[JOURNEY_KEYS[i]];
  rates.push({van:stappen[i-1],naar:stappen[i],in:a,door:b,weg:a===null||b===null?null:a-b,pct:a>0&&b!==null?Math.round(1000*b/a)/10:null,beoordeel:a>=30&&b!==null});
 }
 const lek=compleet?rates.slice(0,3).filter(r=>r.beoordeel&&r.weg>0).sort((a,b)=>b.weg-a.weg)[0]||null:null;
 return {compleet,status:!compleet?'Meetgat':t.aankomst<30?'Te weinig waarnemingen':'Gemeten',conversie:compleet&&t.aankomst>0?Math.round(10000*t.resultaat/t.aankomst)/100:null,lek,stappen:rates};
}
export async function activeProjects(kv){
 const {PROJECTEN}=await import('./dashboard.js');
 const ids=[...new Set([...PROJECTEN.map(p=>p.id),...((await kv.raw(['SMEMBERS','mm:dash:lijst']))||[])])];
 const vals=await kv.mget(...ids.map(id=>'mm:dash:'+id));
 return ids.map((id,i)=>({...PROJECTEN.find(p=>p.id===id),...vals[i],id})).filter(p=>!p.archief);
}
export async function saveJourney(kv,project,input,now=Date.now(),projects=null){
 const plan=journeyPlan(projects||await activeProjects(kv)).find(x=>x.project===project&&x.toepasselijk);
 const c=validateCohort(input,now);
 if(!plan||!c)return {ok:false,fout:'Actief toepasselijk project en uniek gesloten cohort vereist (dag, kanaal, apparaat, 1/7/14d, telling, bron en bewijs). Ontbrekend = null.'};
 const k=P+project+':'+c.dag;const f=[c.kanaal,c.apparaat,c.venster].join('|');
 await kv.raw(['HSET',k,f,JSON.stringify(c)]);await kv.raw(['EXPIRE',k,String(65*86400)]);
 return {ok:true,project,cohort:c,analyse:analyseCohort(c,plan.stappen)};
}
async function hrows(kv,k){
 const h=await kv.raw(['HGETALL',k]);return (Array.isArray(h)?h.filter((_,i)=>i%2===1):Object.values(h||{})).map(parse).filter(Boolean);
}
export function paidLines(keten){
 return (keten?.lijnen||[]).filter(l=>l&&l.project&&Number.isFinite(l.kliks)).map(l=>({project:l.project,lijn:txt(l.lijn,70),kliks:l.kliks,bezoek:l.aankomstOnbekend?null:l.bezoek,mens:l.mens??null,actie:l.actie??null,uit:l.uit??null,meetgat:!!l.meetgat||!!l.aankomstOnbekend,observatie:txt(l.stap,180),tekort:l.tekort??null}));
}
export async function journeyRead(kv,stand,now=Date.now(),opts={}){
 const plan=journeyPlan(stand?.projecten||await activeProjects(kv));
 const paid=paidLines(stand?.projecten?.find(p=>p.id==='clickmind')?.keten);
 const latest=await kv.get(P+'laatste').catch(()=>null);
 // Normal dashboard load reads a single compact materialized snapshot; live refresh is an explicit operation.
 const cached=await kv.get(P+'samenvatting').catch(()=>null);
 let rows;
 if(!opts.vers&&cached?.projecten){
  const m=new Map(cached.projecten.map(x=>[x.project,x]));
  rows=plan.map(p=>({...p,...m.get(p.project),toepasselijk:p.toepasselijk,naam:p.naam,site:p.site,paid:paid.filter(x=>x.project===p.project).slice(0,5)}));
 }else{
  rows=await Promise.all(plan.map(async p=>{
   if(!p.toepasselijk)return {...p,status:'Niet van toepassing',compleet:false,cohort:null,paid:[]};
   const end=now-DAY,ds=Array.from({length:28},(_,i)=>day(end-i*DAY));
   let recent=[];for(let i=0;i<ds.length;i+=7){const got=await Promise.all(ds.slice(i,i+7).map(d=>hrows(kv,P+p.project+':'+d).catch(()=>[])));recent.push(...got.flat());if(recent.filter(x=>x.kanaal==='alle'&&x.apparaat==='alle'&&x.venster===7).some(x=>recent.some(y=>y.kanaal==='alle'&&y.apparaat==='alle'&&y.venster===7&&Date.parse(x.dag)-Date.parse(y.dag)>=7*DAY)))break}
   const completeAll=recent.filter(c=>c.kanaal==='alle'&&c.apparaat==='alle'&&c.venster===7).sort((a,b)=>b.dag.localeCompare(a.dag));
   const c=completeAll[0]||null,a=analyseCohort(c,p.stappen);
   const v=completeAll.find(x=>c&&Date.parse(c.dag)-Date.parse(x.dag)>=7*DAY&&analyseCohort(x,p.stappen).compleet);
   const prev=v?analyseCohort(v,p.stappen):null;
   const verandering=prev?.conversie>0&&a.conversie!==null?Math.round(1000*(a.conversie/prev.conversie-1))/10:null;
   const segmenten=recent.filter(x=>x.kanaal!=='alle'||x.apparaat!=='alle').sort((a,b)=>b.dag.localeCompare(a.dag)).slice(0,8).map(x=>({dag:x.dag,kanaal:x.kanaal,apparaat:x.apparaat,venster:x.venster,...analyseCohort(x,p.stappen)}));
   return {...p,...a,cohort:c,vorig:v?{dag:v.dag,conversie:prev.conversie}:null,verandering,segmenten,paid:paid.filter(x=>x.project===p.project).slice(0,5)};
  }));
  await kv.set(P+'samenvatting',{t:new Date(now).toISOString(),projecten:rows.map(({paid,...x})=>x)},{ex:2*86400});
 }
 // A measurement that was once complete must not stay green after it becomes stale.
 rows=rows.map(p=>p.toepasselijk?{...p,compleet:!!p.compleet&&!!p.cohort&&now-Date.parse(p.cohort.dag+'T00:00:00Z')<=15*DAY,status:p.cohort&&now-Date.parse(p.cohort.dag+'T00:00:00Z')>15*DAY?'Verouderd':p.status||'Meetgat'}:p);
 const ml=await kv.get('mm:lekketen:mylevel').catch(()=>null);
 if(ml?.ok&&ml.venster){const x=rows.find(p=>p.project==='mylevel');if(x)x.bestaandeKeten={bron:'MyLevel / Clickmind bestaande lekketen (eventtellingen, niet als uniek cohort gebruiken)',t:ml.bijgewerkt,venster:ml.venster,stappen:(ml.pa?.stappen||[]).map(r=>({van:r.van,naar:r.naar,in:r.in,door:r.door,oordeel:r.oordeel})),grootste:ml.pa?.grootste||null};}
 // Eigen dagcohort-meting (OnO t5qmi7, 4 dec 2026): welke projecten hem hebben, en de controlegroep zonder deze bouw
 let jm=null;try{jm=await import('./journey-meet.js')}catch{}
 const eigen=jm?Object.keys(jm.JR_ROUTES):[];
 rows=rows.map(p=>eigen.includes(p.project)?{...p,meting:{route:jm.JR_ROUTES[p.project].route,hosts:jm.JR_ROUTES[p.project].hosts,let:jm.JR_ROUTES[p.project].let}}:p);
 const applicable=rows.filter(p=>p.toepasselijk),compleet=applicable.filter(x=>x.compleet).length;
 return {ok:true,doel:{datum:'2026-12-17',dekking:100,relatieveVerbetering:20},t:new Date(now).toISOString(),laatste:latest,projecten:rows,bouw:{eigenMeting:eigen,controle:applicable.filter(x=>!eigen.includes(x.project)).map(x=>x.project),uitleg:'Controlegroep = de toepasselijke projecten zonder eigen dagcohort-meting; vergelijk dekking en cohortgrootte na het sluiten van de eerste cohorten (journey-stand toont ze).'},van:applicable.length,compleet,dekking:applicable.length?Math.round(1000*compleet/applicable.length)/10:null,lekken:applicable.filter(x=>x.lek&&x.compleet).length,paid:{bron:'Clickmind betaalde campagne-dagketen, top maximaal 20 lijnen; geen unieke cohorten',lijnen:paid}};
}
export async function journeyRonde(kv,stand,now=Date.now()){
 // Gesloten dagcohorten (7 dagen oud) uit de eigen meting melden voor de stand wordt gelezen (OnO t5qmi7, 4 dec 2026)
 let gesloten=[];try{const M=await import('./journey-meet.js');gesloten=(await M.jrSluit(kv,now)).gesloten}catch{}
 const j=await journeyRead(kv,stand,now,{vers:true});
 const prior=j.projecten.filter(x=>x.toepasselijk).sort((a,b)=>(b.lek?.weg||0)-(a.lek?.weg||0));
 const kandidaat=prior.find(x=>x.compleet&&x.lek)||prior.find(x=>!x.compleet&&x.paid?.some(l=>l.kliks>=50))||prior.find(x=>!x.compleet);
 const r={t:new Date(now).toISOString(),dag:day(now),dekking:j.dekking,compleet:j.compleet,van:j.van,lekken:j.lekken,gesloten:gesloten.map(g=>({project:g.project,dag:g.dag,mensen:g.mensen})),volgende:kandidaat?{project:kandidaat.project,actie:kandidaat.compleet?'Grootste lek onderzoeken; Oversight uitsluiten, dan toetsbaar experiment.':'Meetgat sluiten; bestaande bron en unieke cohortdefinitie verifiëren.',bewijs:kandidaat.lek||kandidaat.paid?.[0]||null}:null};
 await kv.set(P+'laatste',r);return r;
}
