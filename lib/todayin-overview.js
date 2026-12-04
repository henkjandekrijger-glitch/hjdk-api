// Private Todayin read model. Existing sources retain ownership; no new producer, scheduler or model call.
import { readTodayinTraffic } from './todayin-traffic.js';
import { todayinOptin } from './todayin-optin.js';
import { leesOnOLessen } from './ono-leren.js';
const DAY=86400000,OFFSET=4*3600000,VERSION=3;
const CATALOG='https://todayin.email/edities/catalogus.json';
const TRAFFIC='https://curacao.day/api/cw?w=organisch';
const safe=v=>String(v||'').replace(/[\u0000-\u001f]/g,' ').slice(0,600);
const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
const sum=rows=>rows.reduce((s,n)=>s+n,0);
const deadline=async(promise,ms=12000)=>{let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('source-timeout')),ms)})])}finally{clearTimeout(timer)}};
export function overviewWindow(days=7,now=Date.now()){
 if(![7,14,28].includes(Number(days)))throw Error('window');
 days=Number(days);const local=new Date(now-OFFSET).toISOString().slice(0,10),until=Date.parse(local+'T04:00:00Z'),from=until-days*DAY;
 return {days,from:new Date(from).toISOString(),until:new Date(until).toISOString(),timeZone:'America/Curacao',dates:Array.from({length:days},(_,i)=>new Date(from+i*DAY-OFFSET).toISOString().slice(0,10)),definition:'Volledige Curaçaose kalenderdagen; dezelfde absolute grenzen voor het netwerk.'};
}
export function sumMetric(editions,key){
 const metrics=editions.map(e=>e.metrics[key]),known=metrics.filter(m=>m?.status==='measured'&&number(m.value)!==null);
 return {value:known.length===editions.length&&editions.length?sum(known.map(m=>m.value)):null,measuredSubtotal:known.length?sum(known.map(m=>m.value)):null,covered:known.length,of:editions.length,status:known.length===editions.length&&editions.length?'measured':known.length?'partial':'missing',unit:metrics.find(m=>m?.unit)?.unit||'personen'};
}
export function nativeTraffic(raw,window){
 const byDay=new Map((raw?.dagen||[]).map(d=>[d.dag,d])),rows=window.dates.map(d=>byDay.get(d));
 const covered=rows.filter(d=>d?.mensen?.bronnen===true&&number(d.mensen.bezoek)!==null),complete=covered.length===window.days;
 const fields={visits:'bezoek',organic:'organisch',search:'zoek',aiReferrals:'ai',unknownOrigin:'direct'};
 return Object.fromEntries(Object.entries(fields).map(([id,k])=>{const values=covered.map(d=>number(d.mensen[k])),valid=values.filter(v=>v!==null);return [id,{value:complete&&valid.length===window.days?sum(valid):null,measuredSubtotal:valid.length?sum(valid):null,status:complete&&valid.length===window.days?'measured':valid.length?'partial':'missing',coveredDays:valid.length,ofDays:window.days,unit:'bezoeken',definition:'Bestaande native kwalificatie: tik, scroll of 3 seconden zichtbaar; geen unieke netwerkpersonen.',source:TRAFFIC+'&dagen='+Math.min(28,window.days*2+1),scope:'curacao.day native bron; geen onbewezen ontdubbeling met gidsen of andere domeinen.'}];}));
}
export function normalizeOverview({catalog,traffic,currentTraffic,optin,lessons,window,checkedAt,sourceStates={}}){
 const seen=new Set(),active=(catalog?.editions||[]).filter(e=>['existing','active'].includes(e.state)&&typeof e.id==='string'&&!seen.has(e.id)&&seen.add(e.id));
 const missing=(why,unit='personen')=>({value:null,status:'missing',unit,reason:why});
 const editions=active.map(e=>{
  const c=optin?.merken?.find(m=>m.id===e.id),receipt=c?.serverCapture;
  const cohortCount=receipt?.available?sum((receipt.cohorts||[]).map(r=>Number(r.confirmed)||0)):null;
  const metrics={visits:missing('Geen vergelijkbare verkeersbron aangesloten.','bezoeken'),organic:missing('Geen vergelijkbare bronverdeling.','bezoeken'),search:missing('Geen vergelijkbare bronverdeling.','bezoeken'),aiReferrals:missing('Geen vergelijkbare verwijzingsmeting.','bezoeken'),unknownOrigin:missing('Geen vergelijkbare bronverdeling.','bezoeken'),read:missing('Leescriterium en cohort nog niet uniform gekoppeld.'),confirmed:missing('Geen serverbevestiging binnen een vergelijkbaar absoluut tijdvenster aangetoond.'),return7d:missing('Geen gesloten vergelijkbare 7-daagse cohort.'),active30d:missing('Geen rijpe vergelijkbare 30-daagse cohort.')};
  if(e.id==='curacao'&&traffic?.dagen)Object.assign(metrics,nativeTraffic(traffic,window));
  if(e.id==='curacao'&&traffic?.dagen){const previous=nativeTraffic(traffic,overviewWindow(window.days,Date.parse(window.from)));for(const k of Object.keys(previous)){metrics[k].previous=previous[k].value;metrics[k].difference=metrics[k].value!==null&&previous[k].value!==null?metrics[k].value-previous[k].value:null;}}
  const observed=currentTraffic?.editions?.find(t=>t.id===e.id);
  return {todayTraffic:observed?{...observed,status:'observed-partial'}:{received:null,qualified:null,status:'missing'},id:e.id,name:safe(e.name||e.id).replace(/^Today\s*in\s+/i,'Todayin '),url:e.url,language:e.lang||'nl',state:e.state,metrics,capture:{observedAt:optin?.at||null,available:!!receipt?.available,cohortConfirmed:cohortCount,cohorts:receipt?.available?(receipt.cohorts||[]).map(x=>({day:x.day,requested:number(x.requested),confirmed:number(x.confirmed),stopped:number(x.stopped)})):[],definition:'Startcohorten volgens eigen lokale bronkalender; niet optellen bij netwerkconversie en geen actieve abonneevoorraad.',missing:(c?.ontbreekt||['Geen editiegebonden opt-inbron aangetroffen.']).map(safe)},costs:{value:null,status:'unallocated',reason:'Bestaande kosten blijven bij bronproject en valuta; toerekening aan deze editie is nog niet bewezen.'}};
 });
 const totals=Object.fromEntries(['visits','organic','search','aiReferrals','unknownOrigin','read','confirmed','return7d','active30d'].map(key=>[key,sumMetric(editions,key)]));
 // People are not additive across domains; never manufacture a network identity.
 totals.uniquePeople={value:null,status:'unsupported',reason:'Unieke personen per domein kunnen zonder toegestane gezamenlijke identiteit niet worden opgeteld.'};
 const alerts=[];
 if(!active.length)alerts.push({type:'source',text:'Actueel editieregister niet beschikbaar; actieve edities worden niet gegokt.'});
 const cw=editions.find(e=>e.id==='curacao'),v=cw?.metrics.visits.value,d=cw?.metrics.unknownOrigin.value;
 if(v>0&&d!==null)alerts.push({type:'attribution',edition:'curacao',text:'Curaçao: '+d+' van '+v+' gemeten bezoeken zonder herkenbare herkomst. Oorzaak en aandeel werkelijk organisch verkeer nog toetsen.'});
 if(optin&&optin.dekking?.edities!==optin.merken?.length)alerts.push({type:'definition',text:'Oude dekkingstelling en aantal opt-inrijen verschillen; dit overzicht telt het actuele openbare register.'});
 const noProof=editions.filter(e=>!e.capture.available);
 if(noProof.length)alerts.push({type:'capture',text:noProof.length+' van '+editions.length+' edities zonder serverreceipt in de geraadpleegde opt-inbron. Bestaande abonnees zijn daarmee niet als nul gemeten.'});
 const observed=editions.filter(e=>e.todayTraffic.received!==null),currentDayTraffic={day:currentTraffic?.day||null,checkedAt:currentTraffic?.checkedAt||checkedAt,status:observed.length?'partial':'missing',covered:observed.length,of:editions.length,receivedSubtotal:observed.length?sum(observed.map(e=>e.todayTraffic.received)):null,qualifiedSubtotal:observed.length?sum(observed.map(e=>e.todayTraffic.qualified)):null,definition:currentTraffic?.definition||'Bestaande Mensmeter-uitsplitsing nog niet waargenomen.',scope:currentTraffic?.scope||'Geen volledige verkeersdekking aangetoond.'};
 return {ok:true,version:VERSION,checkedAt,window,editions,totals,currentDayTraffic,sources:sourceStates,alerts,learning:{lessons:(lessons?.lessen||[]).slice(0,3).map(l=>({id:l.id,sourceProject:l.bronproject,text:safe(l.les),reason:safe(l.reden),source:l.bron,coverage:l.dekking,transfer:l.overdracht})),counterEvidence:(lessons?.uitslagen||[]).filter(l=>l.uitslag==='mis').slice(0,2).map(l=>({project:l.bronproject,text:safe(l.waarom),ref:l.output})),protocol:'Verwachting en nulmeting vóór ingreep; bron, teller/noemer, doelgroep, variant, meetvenster, onzekerheid en tegenbewijs bij dezelfde bestaande actie bewaren. Lessen elders eerst toetsen.'},rules:['Onbekend is geen nul.','Zelfde absolute tijdvenster en definitie voor consolidatie.','Bezoeken, unieke personen, abonnees en lidmaatschappen afzonderlijk.','AI-crawlers, AI-vermeldingen en AI-verwijzingen afzonderlijk.','Geen autonome campagne, verzending, taak of budgetwijziging door dit overzicht.'],links:{catalog:'https://todayin.email/edities',mailmind:'https://hnkjn.me/dashboard?project=mailmind',learning:'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=onolessen&project=curacao&onderwerp=verkeer%20meetdekking%20conversie'}};
}
export async function readTodayinOverview(kv,{days=7,now=Date.now(),fetcher=fetch,optinReader=todayinOptin,lessonReader=leesOnOLessen,trafficReader=readTodayinTraffic}={}){
 const window=overviewWindow(days,now),cacheKey='mm:todayin:overview:v'+VERSION+':'+days;
 const cached=await kv.get(cacheKey).catch(()=>null);if(cached?.window?.until===window.until&&now-Date.parse(cached.checkedAt)<120000)return {...cached,cache:true};
 const http=async url=>{const r=await fetcher(url,{signal:AbortSignal.timeout(10000),redirect:'error',headers:{accept:'application/json'}});if(!r.ok)throw Error('http-'+r.status);return r.json()};
 const readers={catalog:()=>http(CATALOG),matrix:()=>http('https://todayin.email/edities/matrix.json'),traffic:()=>http(TRAFFIC+'&dagen='+Math.min(28,Number(days)*2+1)),currentTraffic:()=>trafficReader(kv,{now}),optin:()=>optinReader(kv,{dagen:Number(days)}),lessons:()=>lessonReader(kv,{project:'curacao',onderwerp:'Todayin verkeer meetdekking conversie retentie'})};
 const checkedAt=new Date(now).toISOString(),values={},sourceStates={};
 await Promise.all(Object.entries(readers).map(async([name,read])=>{try{values[name]=await deadline(read());sourceStates[name]={status:'available',checkedAt};}catch(e){values[name]=null;sourceStates[name]={status:'error',checkedAt,reason:safe(e.message)};}}));
 const result={...normalizeOverview({...values,window,checkedAt,sourceStates}),matrix:values.matrix?.version?values.matrix:null};
 await kv.set(cacheKey,result,{ex:120}).catch(()=>null);return result;
}
