import { onoWerkstand, vergelijkOnowerk } from './ono-volgorde.js';
import { werkvolgorde, metVoorgangers } from './werkvolgorde.js';
import { leesDoeloPlannen } from './doelo-plan.js';
// Per-output forecasts and personal steering, using the existing project round and learning journal.
import { createHash, randomBytes } from 'node:crypto';
import { bewaarLeerfeit, leerUrl } from './doelo-geheugen.js';
const KEY='mm:outputregie:v1:', LOCK='mm:outputregie:slot:';
const text=(v,n=400)=>String(v??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
const pid=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,29}$/.test(v);
const iso=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d\d:\d\d)$/.test(v)&&Number.isFinite(Date.parse(v));
const number=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e12;
const parse=v=>typeof v==='string'?JSON.parse(v):v;
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0,20);
const retain=a=>a.length>24?[a[0],...a.slice(-23)]:a;
const end=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v+'T23:59:59-04:00':null;

export function schoonOutputVerwachting(x,doelversie,now=Date.now()){
 if(!x||!text(doelversie,100)||x.doelversie!==doelversie||!iso(x.meetmoment)||!text(x.eenheid,100)||!text(x.periode,120)||text(x.onderbouwing,600).length<20)return null;
 const waarde=x.waarde??null,laag=x.laag??null,hoog=x.hoog??null,bron=leerUrl(x.bron);
 if([waarde,laag,hoog].some(v=>v!==null&&!number(v))||waarde===null&&(laag!==null||hoog!==null)||laag!==null&&hoog!==null&&laag>hoog||waarde!==null&&(laag!==null&&waarde<laag||hoog!==null&&waarde>hoog))return null;
 let scenario;
 if(x.scenario!=null){
  const {van,naar,eenheid,als}=x.scenario;
  if(!number(van)||!number(naar)||!text(eenheid,80)||text(als,160).length<5||Date.parse(x.meetmoment)<=now)return null;
  scenario={van,naar,eenheid:text(eenheid,80),als:text(als,160)};
 }
 if(!bron)return null;
 return{waarde,laag,hoog,...(scenario?{scenario}:{}),eenheid:text(x.eenheid,100),periode:text(x.periode,120),doelversie,meetmoment:new Date(x.meetmoment).toISOString(),bron,onderbouwing:text(x.onderbouwing,600),samenvatting:text(x.samenvatting,120),voorwaarde:text(x.voorwaarde,400),status:waarde===null?'onbekend':'raming',t:new Date(now).toISOString()};
}
export function basisOutputVerwachting(o={}){
 return{waarde:null,laag:null,hoog:null,status:'onbekend',onderbouwing:text(o.verwacht||o.intentie||o.bijdrage||'Er is nog geen onderbouwde raming voor deze bijdrage.'),meetmoment:o.meetmoment||end(o.oordeel),eenheid:'',periode:'',doelversie:''};
}
export async function leesOutputRegie(kv,projecten){
 const out={};await Promise.all(projecten.map(async p=>{const h=await kv.raw(['HGETALL',KEY+p.id]),a=Array.isArray(h)?h:Object.entries(h||{}).flat();out[p.id]={};for(let i=0;i+1<a.length;i+=2)try{out[p.id][a[i]]=parse(a[i+1]);}catch{}}));return out;
}
// Henkjan 2 dec 2026 ("Ik moet makkelijk doel kunnen wijzigen"): na een doelwijziging blijft de laatste voorspelling zichtbaar tot de uitvoerder hem opnieuw tegen het nieuwe doel zet
function overgenomen(meta,o){const v=(meta.voorspellingen||[]).at(-1)||(o.verwachting&&o.verwachting.waarde!=null?o.verwachting:null);return v?{...v,vorigDoel:true}:null}
function maakItem(project,doel,ref,o,meta={}){
 const bronversie=hash([project,ref,doel?.versie,o.wat,o.eind||null,o.geleverd||o.t||null,o.status||'',o.toets||'',o.bijsturen||'',o.leervraag||'',o.wachtOp||[],...(o.begin?[o.begin]:[]),...(o.weekbijdrage?[o.weekbijdrage]:[]),o.beslisVoor||null,o.verliesBijUitstel||null,o.verlies||null,o.versterkt||null]);
 const voors=(meta.voorspellingen||[]).filter(x=>x.doelversie===doel?.versie),verwachting=voors.at(-1)||(o.verwachting?.doelversie===doel?.versie?o.verwachting:null)||overgenomen(meta,o)||basisOutputVerwachting(o);
 const evaluatie=(meta.evaluaties||[]).findLast(x=>x.voorspelling===verwachting.id)||null;
 // Keep the last observed checkpoint visible while a revised forecast awaits its own test.
 const vorigeEvaluatie=(meta.evaluaties||[]).findLast(e=>e.doelversie===doel?.versie&&e.eenheid===verwachting.eenheid&&e.voorspelling!==verwachting.id)||null;
 const sturing=meta.sturing||{wens:'doorgaan'};
 return{jaVanHenkjan:o.jaVanHenkjan||null,radar:o.radar||'',situatie:o.situatie||null,bouwtOp:o.bouwtOp||null,pauze:o.pauze||null,taakGestopt:o.taakGestopt||'',resultaat:o.resultaat?String(o.resultaat).slice(0,400):'',facilitair:o.facilitair||null,reactie:o.reactie||null,afgedaan:o.afgedaan||null,aantal:o.aantal??null,aantalGeleverd:o.aantalGeleverd??null,outputEenheid:o.eenheid||'',bronOordeel:o.uitkomst||null,beslisVoor:o.beslisVoor||null,verliesBijUitstel:o.verliesBijUitstel||'',verlies:o.verlies||null,werkMinuten:o.werkMinuten??null,jaNodig:o.jaNodig||'',versterkt:o.versterkt||'',directVrij:o.directVrij||[],volgende:o.volgende||null,stopAls:o.stopAls||'',vroegSignaal:o.vroegSignaal||'',contract:o.contract||null,binnen24:o.binnen24||null,meting24:o.meting24||null,besluiten:(o.besluiten||[]).slice(-10),geregistreerdOut:o.t||null,kritiekMoment:o.kritiekMoment||null,project,ref,versie:hash([bronversie,meta.versie||null]),metaVersie:meta.versie||null,bronversie,titel:o.titel||'',soort:o.soort||'output',weekbijdrage:o.weekbijdrage||'',wat:o.wat,status:meta.sturing?.wens==='gedaan'?'klaar':o.status||'geregistreerd',eigenaar:o.eigenaar||o.wie||'Bestaande projectuitvoerder',doelversie:doel?.versie||'',doelEenheid:doel?.eenheid||'',waarom:o.waarom||'',toets:o.toets||'',bijsturen:o.bijsturen||'',leervraag:o.leervraag||'',vraag:o.vraag||'',wachtOp:o.wachtOp||[],maaktVrij:o.maaktVrij||[],wachtniveau:o.wachtniveau||0,vervolgstappen:o.vervolgstappen||0,voorrangVia:o.voorrangVia||[],cyclus:o.cyclus||false,beperking:o.beperking||'',planMeetmoment:o.meetmoment||null,intentie:o.intentie||o.bijdrage||o.verwacht||'',planBegin:o.begin||null,les:o.les||null,taakId:o.taak||null,gestartOp:o.gestart||null,herhaal:meta.herhaal??o.herhaal??'',bezigSinds:o.bezig||null,startTaak:o.taak||null,gestartOp:o.gestart||null,gepland:o.eind||null,geregistreerd:o.geleverd||o.t||null,link:leerUrl(o.link||o.bewijs),verwachting,eersteVerwachting:voors[0]||null,evaluatie,vorigeEvaluatie,sturing,reacties:(meta.reacties||[]).slice(-5)};
}
function werkRang(x){
 if(['klaar','geregistreerd'].includes(x.status))return 8;
 if(['pauze','niet-doen'].includes(x.sturing?.wens))return 7;
 if(x.wachtniveau)return 5;
 if(x.sturing?.wens==='eerder'||x.voorrangVia?.length)return 0;
 if(x.vervolgstappen)return 1;
 return x.status==='bezig'?2:3;
}
export function koppelOutputRegie(d,state={},now=Date.now()){
 const vandaag=(d.sturing?.rijen||[]).filter(r=>r.regie?.dagplan?.dag&&r.regie.dagplan.doelversie===r.doel?.versie).map(r=>({...r.regie.dagplan,project:r.id}));
 const plans=[...new Map([...(d.weekOnOPlannen||[]),...vandaag].map(p=>[p.project+'|'+p.dag,p])).values()];
 const order=werkvolgorde([...(d.voorgangerPlannen||[]),...plans],state);
 const checks=[],calibratie={};for(const r of d.sturing?.rijen||[]){
  const p=d.projecten?.find(x=>x.id===r.id),meta=state[r.id]||{},plan=r.regie?.dagplan,items=[];
  for(const plan of plans.filter(p=>p.project===r.id&&p.doelversie===r.doel?.versie))for(const w of plan.werk||[])if(['output','lek','meting'].includes(w.soort)||order(r.id,plan.dag,w.id).vervolgstappen)items.push(maakItem(r.id,r.doel,'plan:'+plan.dag+':'+w.id,{...w,...order(r.id,plan.dag,w.id)},meta['plan:'+plan.dag+':'+w.id]));
  for(const o of (p?.output?.items||[]).filter(o=>!o.auto).slice(0,50))items.push(maakItem(r.id,r.doel,'output:'+o.id,o,meta['output:'+o.id]));
  // Henkjan 3 dec 2026 (Start sprong terug, "Staat al aan."): een actie buiten de eerste 50 kwam uit de oude kopie bij de voorspelling (status voorstel)
  // terwijl hij al geleverd en afgerond was. De levende actie gaat altijd voor; een oud voorstel zonder levende actie toont niet meer als spook.
  const levend=new Map((p?.output?.items||[]).map(o=>['output:'+o.id,o]));
  for(const [ref,m] of Object.entries(meta))if(m.bron?.doelversie===r.doel?.versie&&!items.some(x=>x.ref===ref)){const live=levend.get(ref);if(!live&&/^output:/.test(ref)&&m.bron.status==='voorstel')continue;items.push(maakItem(r.id,r.doel,ref,live?{...m.bron,...live}:m.bron,m));}
  const seen=new Set();const rows=items.filter(x=>!seen.has(x.ref)&&seen.add(x.ref));
  for(const [volgnr,x] of rows.entries()){x.planVolgorde=volgnr;x.werkRang=werkRang(x);x.volgorde=onoWerkstand(x,now);}
  rows.sort(vergelijkOnowerk);
  const dekking=new Map();
  const meetgroep=f=>JSON.stringify([f.doelversie,f.eenheid,f.periode]);
  for(const {verwachting:f,evaluatie:e} of rows){
   if(!Number.isFinite(f.laag)||!Number.isFinite(f.hoog)||!Number.isFinite(e?.waarde)||e.dekking!=='volledig'||e.toerekening==='onbekend')continue;
   const key=meetgroep(f), reeks=dekking.get(key)||{n:0,binnen:0};
   reeks.n++;if(e.waarde>=f.laag&&e.waarde<=f.hoog)reeks.binnen++;
   dekking.set(key,reeks);
  }
  for(const x of rows){
   const f=x.verwachting;
   if(Number.isFinite(f.laag)&&Number.isFinite(f.hoog))x.ramingDekking=dekking.get(meetgroep(f))||null;
  }
  r.output={...r.output,inzet:rows};
  for(const x of rows){const e=x.evaluatie,f=x.verwachting;if(e?.absoluteFout!=null){const key=JSON.stringify([r.id,f.eenheid,f.periode]),c=calibratie[key]||(calibratie[key]={project:r.id,eenheid:f.eenheid,periode:f.periode,n:0,totaleAbsoluteFout:0});c.n++;c.totaleAbsoluteFout+=e.absoluteFout;}}
  for(const x of rows){const f=x.verwachting,e=x.evaluatie,t=Date.parse(e?.waarde===null?e.volgendeToets:f.meetmoment);if(t&&t<=now&&(!e||e.waarde===null)&&!['niet-doen','verwijder','opruimen'].includes(x.sturing.wens))checks.push({project:r.id,ref:x.ref,wat:x.wat,doelversie:x.doelversie,voorspelling:f.id||null,meetmoment:e?.volgendeToets||f.meetmoment,status:f.id?'nameten':'raming-ontbreekt',bron:x.link||r.regie?.bron||''});}
  // A goal change never silently removes an old, still-open test.
  for(const [ref,m] of Object.entries(meta)){
   const previous=new Map();for(const f of m.voorspellingen||[])if(f.doelversie!==r.doel?.versie)previous.set(JSON.stringify([f.doelversie,f.eenheid,f.periode]),f);
   for(const f of previous.values()){
    const e=(m.evaluaties||[]).findLast(x=>x.voorspelling===f.id),due=e?.waarde===null?e.volgendeToets:f.meetmoment;
    if(due&&Date.parse(due)<=now&&(!e||e.waarde===null))checks.push({project:r.id,ref,wat:m.bron?.titel||m.bron?.wat||'Eerdere output toetsen',doelversie:f.doelversie,voorspelling:f.id,meetmoment:due,status:'nameten',oudeDoelversie:true,bron:f.bron});
   }
  }
 }
 const mensen=new Map();
 for(const r of d.sturing?.rijen||[])for(const x of r.output?.inzet||[])if(x.volgorde.lijst==='werk'){
  const naam=x.eigenaar.trim().toLowerCase();
  if(!mensen.has(naam))mensen.set(naam,[]);
  mensen.get(naam).push(x);
 }
 for(const werk of mensen.values()){
  werk.sort(vergelijkOnowerk);
  werk.forEach((x,i)=>{x.plekBijUitvoerder=i+1;if(i)x.eerstBijUitvoerder={project:werk[0].project,ref:werk[0].ref,titel:werk[0].titel||werk[0].wat};});
 }
 d.sturing.outputregie={teToetsen:checks.slice(0,100),totaalTeToetsen:checks.length,kalibratie:Object.values(calibratie).map(c=>({...c,gemiddeldeAbsoluteFout:c.totaleAbsoluteFout/c.n})),regel:'Per output vooraf verwachte extra bijdrage en toetsmoment. Oud werk krijgt geen achteraf verzonnen oorspronkelijke voorspelling. Ontbrekende dekking of toerekening blijft onbekend.'};return d;
}
async function source(kv,project,ref,cache=new Map()){
 let afspraak;try{afspraak=parse(await kv.raw(['HGET','mm:projectregie:afspraken:v1',project]));}catch{}
 if(!afspraak)return null;
 let o;if(/^plan:\d{4}-\d{2}-\d{2}:[a-z0-9-]{2,48}$/.test(ref)){
  const[,dag,id]=ref.split(':');
  if(!cache.has(dag))cache.set(dag,(async()=>{
   const current=await leesDoeloPlannen(kv,Date.parse(dag+'T12:00:00Z'));
   const plans=await metVoorgangers(kv,Object.entries(current).map(([id,p])=>({...p,project:id})));
   return {current,order:werkvolgorde(plans)};
  })());
  const {current,order}=await cache.get(dag),plan=current[project],w=plan?.werk?.find(w=>w.id===id);
  if(w&&plan.doelversie===afspraak.doelversie){const v=order(project,dag,id);if(['output','lek','meting'].includes(w.soort)||v.vervolgstappen)o={...w,...v}}
 }else if(/^output:[a-z0-9]{4,16}$/.test(ref)){o=((await kv.get('mm:dash:out:'+project))||[]).find(x=>x.id===ref.slice(7));}
 return o?{o,doelversie:afspraak.doelversie}:null;
}
// Refresh only the visible action cards. Source and steering are read through the same path as a write.
export async function leesOutputKaarten(kv, refs){
 if(!Array.isArray(refs)||refs.length>5||refs.some(x=>!pid(x?.project)||!/^(?:plan:\d{4}-\d{2}-\d{2}:[a-z0-9-]{2,48}|output:[a-z0-9]{4,16})$/.test(x.ref)))return {ok:false,fout:'Ongeldige kaartselectie.'};
 const cache=new Map();
 const kaarten=await Promise.all(refs.map(async({project,ref})=>{
  const [src,raw]=await Promise.all([source(kv,project,ref,cache),kv.raw(['HGET',KEY+project,ref])]);
  if(!src)return {project,ref,vervallen:true};
  return maakItem(project,{versie:src.doelversie},ref,src.o,parse(raw)||{});
 }));
 return {ok:true,kaarten};
}
async function locked(kv,project,fn){const token=randomBytes(12).toString('hex');if(!await kv.raw(['SET',LOCK+project,token,'NX','EX','20']))return{ok:false,fout:'Deze uitvoer wordt al bijgewerkt. Probeer opnieuw.'};try{return await fn();}finally{if(await kv.raw(['GET',LOCK+project])===token)await kv.raw(['DEL',LOCK+project]);}}
async function save(kv,project,ref,rec){if(!await kv.raw(['HGET',KEY+project,ref])&&Number(await kv.raw(['HLEN',KEY+project]))>=500)throw Error('Maximaal 500 outputdossiers per project; archiveer eerst oude dossiers.');rec.versie=hash(rec);await kv.raw(['HSET',KEY+project,ref,JSON.stringify(rec)]);await kv.raw(['EXPIRE',KEY+project,400*86400]);}

async function koppelVervolg(kv,project,ref,e,wie,now){
 const v=e.vervolg;
 if(!v||v.besluit!=='bijsturen'||v.ref)return null;
 const {leesTaken,zetTaken}=await import('./taken.js');
 const stand=await leesTaken(kv,now);
 const bestaand=(stand.taken||[]).find(t=>t.project===project&&['wacht','bezig','jij'].includes(t.status)&&t.tekst.trim().toLowerCase()===v.actie.toLowerCase());
 if(bestaand)return {ok:true,taak:bestaand.id,bestaand:true};
 return zetTaken(kv,{taak:{project,tekst:v.actie}},wie,now,{onoVervolg:{ref,voorspelling:e.voorspelling}});
}
// Nachtelijke opruimcheck (Henkjan 2 dec 2026: "opruim check voor ONOs die nergens op slaan snachts" en "Doorvoeren"): omkeerbaar opruimen met reden en soort per actie.
// De actie verdwijnt uit de lijsten (wens opruimen) en start niet meer vanzelf (opgeruimd op het outputitem). Terug met zetTerug.
export async function ruimOp(kv,project,lijst,wie,now=Date.now()){
 if(!pid(project)||!Array.isArray(lijst)||!lijst.length)return{ok:false,fout:'Opruimen: project en een lijst met ref, reden en soort.'};
 return locked(kv,project,async()=>{const t=new Date(now).toISOString(),refs=[];
  for(const x of lijst.slice(0,50)){const ref=text(x.ref,120);if(!ref)continue;const rec=parse(await kv.raw(['HGET',KEY+project,ref]))||{};if(['opruimen','verwijder'].includes(rec.sturing?.wens)||rec.sturing?.status==='teruggezet')continue;rec.sturing={wens:'opruimen',t,door:text(wie,80),status:'toegepast',reden:text(x.reden,300),soort:text(x.soort,40)};await save(kv,project,ref,rec);refs.push(ref);}
  const ids=new Set(refs.map(r=>(/^output:([a-z0-9]{4,16})$/.exec(r)||[])[1]).filter(Boolean));
  if(ids.size){const l=(await kv.get('mm:dash:out:'+project).catch(()=>null))||[];let v=false;for(const it of l)if(ids.has(it.id)&&!it.opgeruimd){it.opgeruimd={t,reden:text(lijst.find(x=>x.ref==='output:'+it.id)?.reden,300)};v=true}if(v)await kv.set('mm:dash:out:'+project,l);}
  return{ok:true,refs};});
}
// Terugzetten (Regie → Opgeruimd): precies terug zoals hij was; de nacht laat hem daarna met rust (status teruggezet)
export async function zetTerug(kv,project,ref,wie,now=Date.now(),status='teruggezet'){ // status hersteld: de zinpoort zet zelf terug wat hij niet meer zou opruimen; teruggezet: Henkjan, de nacht laat hem daarna met rust
 ref=text(ref,120);if(!pid(project)||!ref)return{ok:false,fout:'Kies een opgeruimde actie.'};
 return locked(kv,project,async()=>{const rec=parse(await kv.raw(['HGET',KEY+project,ref]))||{};if(rec.sturing?.wens!=='opruimen')return{ok:true,bericht:'Staat al terug.'};
  rec.sturing={wens:'doorgaan',t:new Date(now).toISOString(),door:text(wie,80),status:status==='hersteld'?'hersteld':'teruggezet',vorig:{reden:rec.sturing.reden||'',soort:rec.sturing.soort||'',t:rec.sturing.t||''}};await save(kv,project,ref,rec);
  const oid=(/^output:([a-z0-9]{4,16})$/.exec(ref)||[])[1];if(oid){const l=(await kv.get('mm:dash:out:'+project).catch(()=>null))||[],it=l.find(x=>x.id===oid);if(it&&it.opgeruimd){delete it.opgeruimd;it.teruggezet=new Date(now).toISOString();await kv.set('mm:dash:out:'+project,l)}}
  return{ok:true,bericht:'Teruggezet: de actie staat er weer zoals hij was.'};});
}
export async function outputRegieActie(kv,project,x,wie,now=Date.now()){
 if(x?.actie==='opruimen'){
  // Henkjan 1 dec 2026: "Ruim op ... de rest vd onos gooien we er dan uit." Omkeerbaar (mandaat A): haalt OnO's uit het overzicht zonder iets te stoppen; terug met wens doorgaan.
  const refs=[...new Set((Array.isArray(x.refs)?x.refs:[]).map(r=>text(r,120)).filter(Boolean))].slice(0,300),reden=text(x.reden,300);
  if(!pid(project)||!text(wie,80)||!refs.length||reden.length<10)return{ok:false,fout:'Opruimen: project, refs (lijst, max 300), reden (min 10 tekens) en echte afzender.'};
  return locked(kv,project,async()=>{const t=new Date(now).toISOString();for(const ref of refs){const rec=parse(await kv.raw(['HGET',KEY+project,ref]))||{};rec.sturing={wens:'opruimen',t,door:text(wie,80),status:'toegepast',reden};await save(kv,project,ref,rec);}
   return{ok:true,opgeruimd:refs.length,bericht:refs.length+' OnO\'s uit het overzicht gehaald; niets gestopt. Terug: wens doorgaan per ref.'};});
 }
 if(!pid(project)||!text(wie,80)||!['voorspel','evalueer','uitvoering'].includes(x?.actie))return{ok:false,fout:'Outputregie: voorspel, evalueer of uitvoering met project, bestaande ref en echte afzender.'};
 return locked(kv,project,async()=>{
  let rec=parse(await kv.raw(['HGET',KEY+project,x.ref]))||{};
  const live=await source(kv,project,x.ref),src=live||(x.actie==='evalueer'&&rec.bron?{o:rec.bron,doelversie:rec.bron.doelversie}:null);if(!src)return{ok:false,fout:'Deze output of doelversie bestaat niet meer.'};
  rec.bron={...src.o,doelversie:src.doelversie};
  if(x.verwachteVersie&&x.verwachteVersie!==rec.versie)return{ok:false,fout:'De verwachting is intussen gewijzigd. Lees de actuele stand.'};
  let item,soort,herhaald=false;
  if(x.actie==='voorspel'){
   const v=schoonOutputVerwachting(x.verwachting,src.doelversie,now);if(!v)return{ok:false,fout:'Verwachting: huidige doelversie, extra bijdrage of null, eenheid/periode, bron, onderbouwing en meetmoment met tijdzone vereist.'};
   if(v.waarde!==null&&Date.parse(v.meetmoment)<=now)return{ok:false,fout:'Een nieuwe getalsmatige voorspelling moet een toekomstig meetmoment hebben; geen voorspelling achteraf.'};
   const comparable=({t,id,waarom,...rest})=>JSON.stringify(rest);const list=rec.voorspellingen||[];
   if(list.length&&comparable(list.at(-1))===comparable({...v,fase:src.o.status==='klaar'||src.o.t?'na-levering':'voor-levering'}))return{ok:true,bestaand:true,voorspelling:list.at(-1).id};
   if(list.length&&!text(x.waarom,300))return{ok:false,fout:'Geef de reden voor de nieuwe versie; de oorspronkelijke verwachting blijft staan.'};
   item={...v,id:randomBytes(10).toString('hex'),fase:src.o.status==='klaar'||src.o.t?'na-levering':'voor-levering',waarom:text(x.waarom,300)};
   rec.voorspellingen=retain([...list,item]);soort='voorspelling';
  }else if(x.actie==='uitvoering'){
   if(!['toegepast','geblokkeerd'].includes(x.status)||!leerUrl(x.bewijs)||text(x.reden,400).length<20)return{ok:false,fout:'Bevestig de actuele opdracht of reactie met toegepast/geblokkeerd, bewijs en reden.'};
   const ack={status:x.status,bewijs:leerUrl(x.bewijs),reden:text(x.reden,400),bevestigd:new Date(now).toISOString(),wie:text(wie,80)};
   if(x.reactieT){const reactie=(rec.reacties||[]).find(c=>c.t===x.reactieT&&c.wens==='commentaar');if(!reactie)return{ok:false,fout:'Deze reactie bestaat niet.'};Object.assign(reactie,{antwoord:ack});item={ref:x.ref,reactieT:x.reactieT,...ack};}
   else{if(!rec.sturing||x.opdrachtT!==rec.sturing.t)return{ok:false,fout:'De persoonlijke opdracht is intussen gewijzigd.'};rec.sturing={...rec.sturing,...ack};item={ref:x.ref,...rec.sturing};}soort='uitvoering';
  }else{
   const f=(rec.voorspellingen||[]).find(v=>v.id===x.voorspelling),v=x.resultaat;
   if(!f||!v||Date.parse(f.meetmoment)>now||!iso(v.gezien)||Date.parse(v.gezien)>now||Date.parse(v.gezien)<Date.parse(f.meetmoment)||v.doelversie!==f.doelversie||v.eenheid!==f.eenheid||v.periode!==f.periode||!leerUrl(v.bron)||text(v.reden,600).length<20||!text(v.les,600)||!['volledig','onvolledig','onbekend'].includes(v.dekking)||!['direct','experiment','onbekend'].includes(v.toerekening))return{ok:false,fout:'Evalueer na het meetmoment met dezelfde doelversie/eenheid/periode, bron, dekking, toerekening, reden en les.'};
   if(v.waarde!==null&&(!number(v.waarde)||v.dekking!=='volledig'||v.toerekening==='onbekend'))return{ok:false,fout:'Zonder volledige dekking en aantoonbare toerekening is de extra outcome onbekend, niet nul of de totale projectgroei.'};
   if(v.waarde!==null&&text(v.bewijsToerekening,600).length<30)return{ok:false,fout:'Leg uit hoe de extra bijdrage aan precies deze output is toegerekend; alleen voor/na is onvoldoende.'};
   if(v.waarde===null&&(!iso(v.volgendeToets)||Date.parse(v.volgendeToets)<=now))return{ok:false,fout:'Een open effect vereist een volgend meetmoment in de toekomst.'};
   let scenarioMeting;
   if(v.scenarioMeting!=null){
    const z=v.scenarioMeting;
    if(!f.scenario||!number(z.waarde)||typeof z.voorwaardeVervuld!=='boolean'||!leerUrl(z.bron))return {ok:false,fout:'Toets het vastgelegde scenario met gemeten stand, bron en of de voorwaarde vervuld is.'};
    scenarioMeting={waarde:z.waarde,voorwaardeVervuld:z.voorwaardeVervuld,bron:leerUrl(z.bron)};
   }
   const fout=v.waarde!==null&&f.waarde!==null?v.waarde-f.waarde:null,eerste=(rec.voorspellingen||[]).find(q=>q.waarde!==null&&q.doelversie===f.doelversie&&q.eenheid===f.eenheid&&q.periode===f.periode);
   item={voorspelling:f.id,...(scenarioMeting?{scenarioMeting}:{}),waarde:v.waarde,eenheid:v.eenheid,doelversie:v.doelversie,periode:v.periode,bron:leerUrl(v.bron),gezien:v.gezien,dekking:v.dekking,toerekening:v.toerekening,bewijsToerekening:text(v.bewijsToerekening,600),reden:text(v.reden,600),les:text(v.les,600),volgendeToets:iso(v.volgendeToets)?v.volgendeToets:null,fout,absoluteFout:fout===null?null:Math.abs(fout),eersteFout:v.waarde!==null&&eerste?v.waarde-eerste.waarde:null,binnenBand:v.waarde!==null&&f.laag!==null&&f.hoog!==null?v.waarde>=f.laag&&v.waarde<=f.hoog:null};
   if(v.vervolg!=null){
    const z=v.vervolg;
    if(!['doorgaan','bijsturen','meten','stoppen'].includes(z?.besluit)||text(z.actie,400).length<12)return {ok:false,fout:'Geef het besluit en de concrete vervolgactie.'};
    if(z.ref&&(!/^plan:\d{4}-\d\d-\d\d:[a-z0-9-]{2,48}$/.test(z.ref)||!await source(kv,project,z.ref)))return {ok:false,fout:'De genoemde vervolg-OnO bestaat niet binnen dit project.'};
    item.vervolg={besluit:z.besluit,actie:text(z.actie,400),...(z.ref?{ref:z.ref}:{})};
   }
   const last=(rec.evaluaties||[]).at(-1);
   if(last?.inhoud===hash(item)){
    herhaald=true;
    const vervolg=await koppelVervolg(kv,project,x.ref,last,wie,now);
    if(vervolg?.ok===false)return vervolg;
    if(vervolg?.taak&&!last.vervolg.taak){last.vervolg.taak=vervolg.taak;await save(kv,project,x.ref,rec);}
    if(!last.leerHerstel)return {ok:true,bestaand:true,versie:rec.versie};
    item=last;
   }else{
   item={...item,inhoud:hash(item),id:randomBytes(10).toString('hex'),t:new Date(now).toISOString()};
   rec.evaluaties=retain([...(rec.evaluaties||[]),item]);}soort='oordeel';
  }
  const feiten={ref:x.ref,...item};
  if(soort==='oordeel'){
    item.leerHerstel=true;
    delete feiten.leerHerstel;
    if(feiten.vervolg){feiten.vervolg={...feiten.vervolg};delete feiten.vervolg.taak;}
  }
  await save(kv,project,x.ref,rec);const leeropslag=await bewaarLeerfeit(kv,project,soort,feiten,wie,now);
  let gedeeldeLes;
  if(soort==='oordeel'){const {indexeerOnOLes}=await import('./ono-leren.js');gedeeldeLes=await indexeerOnOLes(kv,{project,leeropslag},now);
    const vervolg=await koppelVervolg(kv,project,x.ref,item,wie,now);
    if(vervolg?.ok===false)return vervolg;
    if(vervolg?.taak)item.vervolg.taak=vervolg.taak;
    item.leerHerstel=!(leeropslag?.ok&&gedeeldeLes?.ok);await save(kv,project,x.ref,rec);
  }
  return{ok:true,...(herhaald?{bestaand:true}:{}),versie:rec.versie,voorspelling:item.voorspelling||item.id,leeropslag,...(gedeeldeLes?{gedeeldeLes}:{}),bericht:x.actie==='voorspel'?'Verwachting opgeslagen. Dit is een raming, geen vastgesteld doel.':x.actie==='uitvoering'?'Uitvoerstatus met bewijs opgeslagen.':'Nameting en les opgeslagen; eerdere verwachtingen blijven staan.'};
 });
}

export async function stuurOutput(kv,o,wie,now=Date.now(),opt={}){
 if(opt.henkjan!==true)return{ok:false,fout:'Alleen Henkjan stuurt output vanuit zijn ingelogde dashboard.'};
 if(!pid(o.project)||!['eerder','pauze','niet-doen','doorgaan','commentaar','verwijder','gedaan'].includes(o.wens))return{ok:false,fout:'Onbekende outputkeuze.'};
 return locked(kv,o.project,async()=>{
  const src=await source(kv,o.project,o.ref);if(!src)return{ok:false,fout:'Deze output is veranderd. Haal de actuele stand op.',vernieuw:true};
  const rec=parse(await kv.raw(['HGET',KEY+o.project,o.ref]))||{},current=maakItem(o.project,{versie:src.doelversie},o.ref,src.o,rec);
  if(o.versie!==current.versie)return{ok:false,fout:'De output is intussen gewijzigd. Bekijk de actuele kaart.',vernieuw:true};
  if(['klaar','geregistreerd'].includes(current.status)&&!['commentaar','verwijder','gedaan'].includes(o.wens))return{ok:false,fout:'Dit werk is al geleverd. Geef commentaar om het vervolg te bespreken.'};
  const comment=text(o.tekst,650);if(o.wens==='commentaar'&&comment.length<3)return{ok:false,fout:'Typ je reactie.'};
  rec.bron={...src.o,doelversie:src.doelversie};
  if(o.wens!=='commentaar')rec.sturing={wens:o.wens,t:new Date(now).toISOString(),door:'Henkjan',status:'opdracht-opgeslagen'};
  rec.reacties=[...(rec.reacties||[]),{wens:o.wens,tekst:comment,t:new Date(now).toISOString()}].slice(-20);
  await save(kv,o.project,o.ref,rec);
  // Henkjan 1 dec 2026: "Zorg dat ik ONO s makkelijk kan verwijderen met 1 klik . En dan stop je ook echt alles wat ermee samenhangt."
  let gesloten=[];
  if(o.wens==='verwijder'){
   // ZINPOORT (Henkjan 4 dec 2026): Onzin getikt = voorbeeld voor de poort; lijkt een nieuwe actie hierop, dan ruimt de opruimronde hem op (lib/opruim.js)
   try{await kv.raw(['LPUSH','mm:onzin',JSON.stringify({t:new Date(now).toISOString(),project:o.project,titel:text(src.o?.titel||src.o?.wat||rec.titel||'',160)})]);await kv.raw(['LTRIM','mm:onzin','0','199'])}catch{}
   const oid=/^output:([a-z0-9]{4,16})$/.exec(String(o.ref||''));if(oid){const l=(await kv.get('mm:dash:out:'+o.project).catch(()=>null))||[],it=l.find(x=>x.id===oid[1]);if(it&&!it.weg){it.weg=new Date(now).toISOString();await kv.set('mm:dash:out:'+o.project,l)}} // voorstel start dan nooit meer vanzelf
   const raw=await kv.raw(['HGETALL','mm:dash:taken']).catch(()=>[]),a=Array.isArray(raw)?raw:Object.entries(raw||{}).flat(),vervolg=rec.evaluatie?.vervolg?.taak||src.o?.evaluatie?.vervolg?.taak||'';
   for(let i=0;i+1<a.length;i+=2){const t=parse(a[i+1]);if(!t||t.project!==o.project||!['wacht','bezig','jij'].includes(t.status)||t.regie==='outputsturing')continue;
    if(t.id===vervolg||String(t.tekst||'').includes(o.ref)||t.ref===o.ref){t.status='weg';t.reden='OnO '+o.ref+' verwijderd door Henkjan';t.wegT=new Date(now).toISOString();await kv.raw(['HSET','mm:dash:taken',t.id,JSON.stringify(t)]);gesloten.push(t.id);}}
  }
  // AL GEDAAN (Henkjan 4 dec 2026: "Allang gedaan : Pauzeer de 10 Pinterest-campagnes ..."): de actie staat als klaar, wat eraan hing stopt; geen les voor de zinpoort en geen nieuwe opdracht
  if(o.wens==='gedaan'){
   const oid=/^output:([a-z0-9]{4,16})$/.exec(String(o.ref||''));if(oid){const l=(await kv.get('mm:dash:out:'+o.project).catch(()=>null))||[],it=l.find(x=>x.id===oid[1]);if(it&&it.status!=='klaar'){it.status='klaar';it.klaarVia='henkjan';it.geleverd=it.geleverd||new Date(now).toISOString();await kv.set('mm:dash:out:'+o.project,l)}}
   const raw=await kv.raw(['HGETALL','mm:dash:taken']).catch(()=>[]),a=Array.isArray(raw)?raw:Object.entries(raw||{}).flat(),gs=[];
   for(let i=0;i+1<a.length;i+=2){const t=parse(a[i+1]);if(!t||t.project!==o.project||!['wacht','bezig','jij','later'].includes(t.status)||t.regie==='outputsturing')continue;if(String(t.tekst||'').includes(o.ref)||t.ref===o.ref){t.status='klaar';t.klaarVia='henkjan';t.reden='Henkjan: al gedaan';t.klaarT=new Date(now).toISOString();await kv.raw(['HSET','mm:dash:taken',t.id,JSON.stringify(t)]);gs.push(t.id)}}
   return{ok:true,geenStand:true,kaart:maakItem(o.project,{versie:src.doelversie},o.ref,src.o,rec),status:'gedaan',bericht:'Staat als gedaan.'+(gs.length?' '+gs.length+(gs.length===1?' taak die eraan hing is':' taken die eraan hingen zijn')+' gesloten.':'')};
  }
  // One shared instruction task per project; no new production round or campaign.
  const {leesTaken,zetTaken}=await import('./taken.js'),stand=await leesTaken(kv,now),open=stand.taken.find(t=>t.project===o.project&&t.regie==='outputsturing'&&['wacht','bezig','jij'].includes(t.status));
  const instruction='Henkjans outputbesturing: lees dashboard?vorm=outputregie&project='+o.project+'. Pas de bestaande uitvoering per ref aan: eerder/pauze/niet-doen/doorgaan/verwijder en reacties. Bij verwijder: stop ALLES wat met die OnO samenhangt (campagne of advertentie pauzeren, mailstroom stoppen, ronde of geplande taak uitzetten, vervolgwerk en nameting schrappen), draai terug waar dat kan zonder schade, en meld per onderdeel wat gestopt is. Lees ook de projectoverdracht. Alleen deze levering; doelen, veiligheids- en budgetbewaking blijven. Bevestig wat echt gewijzigd is. Geen dubbele productie, nieuwe campagne of extra mandaat.';
  let taak;if(open){taak=open.id;await kv.raw(['HSET','mm:dash:taken',taak,JSON.stringify({...open,tekst:instruction})]);}else{const u=await zetTaken(kv,{taak:{tekst:instruction,project:o.project}},wie,now,opt);if(!u.ok)return u;taak=u.taak;const t=parse(await kv.raw(['HGET','mm:dash:taken',taak]));await kv.raw(['HSET','mm:dash:taken',taak,JSON.stringify({...t,regie:'outputsturing'})]);}
  const leeropslag=await bewaarLeerfeit(kv,o.project,'keuze',{ref:o.ref,wens:o.wens,tekst:comment,taak,status:'opdracht-opgeslagen'},wie,now);
  return{ok:true,geenStand:true,kaart:maakItem(o.project,{versie:src.doelversie},o.ref,src.o,rec),taak,leeropslag,status:'opdracht-opgeslagen',bericht:o.wens==='verwijder'?'Weg. '+(gesloten.length?gesloten.length+' taken die eraan hingen zijn gestopt. ':'')+'Zoiets komt niet meer terug.':o.wens==='commentaar'?'Reactie opgeslagen.':o.wens==='eerder'?'Voorrang aangevraagd.':o.wens==='doorgaan'?'Hervatten aangevraagd.':o.wens==='pauze'?'Pauze aangevraagd.':'Niet doen doorgegeven.'};
 });
}
// Henkjan 2 dec 2026: "Sommige ONOs zijn repeterend dat moet eenvoudig instelbaar zijn in chat of met pills": ritme per OnO (leeg = eenmalig).
export async function zetHerhaal(kv,project,ref,ritme,now=Date.now()){
 if(!pid(project)||!/^(?:output:[a-z0-9]{4,16}|plan:\d{4}-\d{2}-\d{2}:[a-z0-9-]{2,48})$/.test(String(ref||'')))return{ok:false,fout:'Kies een actie.'};
 const r=['dagelijks','wekelijks','maandelijks'].includes(ritme)?ritme:'';
 return locked(kv,project,async()=>{const rec=parse(await kv.raw(['HGET',KEY+project,ref]))||{};rec.herhaal=r;rec.herhaalT=new Date(now).toISOString();await save(kv,project,ref,rec);return{ok:true,herhaal:r,bericht:r?'Herhaalt '+r+'. Na elke meting begint hij opnieuw, met de les erin.':'Eenmalig: hij herhaalt niet meer.'}});
}
