// Server receipts for the existing Todayin subscription flow. No address, new key, mail or model call.
import { createHash } from 'node:crypto';
export const CAPTURE_EDITIONS = Object.freeze([
 {id:'startups-nl',name:'Todayin Startups NL',url:'https://todayin.email/startups-nl',zone:'Europe/Amsterdam',lang:'nl',sites:['ti-startups-nl']},
 {id:'startups',name:'Todayin Startups',url:'https://todayin.email/startups',zone:'America/New_York',lang:'en',sites:['ti-startups']},
 {id:'film-en-tv',name:'Todayin Film, TV & Series',url:'https://todayin.email/film-en-tv',zone:'Europe/Amsterdam',lang:'nl',sites:['ti-film-en-tv']},
 {id:'film-and-tv',name:'Todayin Film, TV & Series EN',url:'https://todayin.email/film-and-tv',zone:'America/New_York',lang:'en',sites:['ti-film-and-tv']},
 {id:'curacao',name:'Today in Curaçao',url:'https://curacao.day/nl',zone:'America/Curacao',sites:['cw-nl','cw-en','cw-es','cw-pt','cw-de']},
 {id:'rotterdam',name:'Rotterdam Today',url:'https://todayin.email/rotterdam',zone:'Europe/Amsterdam',sites:['ti-rotterdam']},
 {id:'youandai',name:'You and AI',url:'https://youandai.now/nl',zone:'Europe/Amsterdam',sites:['ai-nl','ai-en','ai-de']},
 {id:'energie',name:'Energie en Jij',url:'https://todayin.email/energie',zone:'Europe/Amsterdam',sites:['ti-energie']},
 {id:'wam',name:'We Are Many',url:'https://wearemany.now/nl',zone:'Europe/Amsterdam',sites:['wmn']},
 {id:'new-york',name:'Todayin New York',url:'https://todayin.email/e/redactie/new-york',zone:'America/New_York',lang:'en',sites:['ti-new-york']},
 {id:'nederland',name:'Today in Nederland',url:'https://todayin.email/e/redactie/nederland',zone:'Europe/Amsterdam',sites:['ti-nederland']},
 {id:'amsterdam',name:'Todayin Amsterdam',url:'https://todayin.email/e/redactie/amsterdam',zone:'Europe/Amsterdam',sites:['ti-amsterdam']}
]);
const RECEIPT_SITES = Object.freeze({'ti-startups-nl':'startups-nl','ti-startups':'startups','ti-film-en-tv':'film-en-tv','ti-film-and-tv':'film-and-tv','ti-new-york':'new-york','ti-nederland':'nederland','ti-amsterdam':'amsterdam','ti-rotterdam':'rotterdam','ti-energie':'energie','cw-nl':'curacao','cw-en':'curacao','cw-es':'curacao','cw-pt':'curacao','cw-de':'curacao','ai-nl':'youandai','ai-en':'youandai','ai-de':'youandai','wmn':'wam'});
const PROVIDERS=Object.freeze({todayin:{prefix:'https://todayin.email/api/ti?captureReceipt=',editions:['nederland','amsterdam','rotterdam','energie','new-york','startups-nl','startups','film-en-tv','film-and-tv']},curacao:{prefix:'https://curacao.day/api/cw?w=captureReceipt&receipt=',editions:['curacao']}});
const TTL=180*86400, DAY=864e5, result=(status,body)=>({status,body});
const fields=value=>Array.isArray(value)?Object.fromEntries(Array.from({length:Math.floor(value.length/2)},(_,i)=>[String(value[i*2]),value[i*2+1]])):(value||{});
const validTime=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)&&Number.isFinite(Date.parse(value));
const localDay=(time,zone)=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(time));
export function validateCaptureReceipt(value,now=Date.now()){
 if(!value||Object.keys(value).some(k=>!['ok','site','edition','lang','mid','arm','event','eventId','cohortAt','confirmedAt','stoppedAt','verifiedBy','readerShare'].includes(k))||value.ok!==true||!RECEIPT_SITES[value.site]||RECEIPT_SITES[value.site]!==value.edition||!['nl','en','es','pt','de'].includes(value.lang)||! /^[a-f0-9]{32,64}$/.test(value.eventId||''))return null;
 if(value.readerShare!==undefined&&(value.readerShare!==true||value.site!=='ti-nederland'))return null;
 const proof={requested:'stored',confirmed:['email-token','google-verified'],stopped:'unsubscribe'}[value.event];
 if(!proof||!(Array.isArray(proof)?proof.includes(value.verifiedBy):proof===value.verifiedBy))return null;
 const mid=String(value.mid||''),arm=String(value.arm||'');
 if(mid&&(!/^[a-f0-9]{12}$/.test(mid)||! /^[a-z0-9-]{1,20}$/.test(arm)))return null;
 if(!validTime(value.cohortAt)||Date.parse(value.cohortAt)>now+300000||now-Date.parse(value.cohortAt)>TTL*1000)return null;
 const at=value.event==='confirmed'?value.confirmedAt:value.event==='stopped'?value.stoppedAt:value.cohortAt;
 if(!validTime(at)||Date.parse(at)<Date.parse(value.cohortAt)||Date.parse(at)>now+300000||now-Date.parse(at)>TTL*1000)return null;
 if(value.site.startsWith('ti-')&&value.lang!==(['ti-new-york','ti-startups','ti-film-and-tv'].includes(value.site)?'en':'nl')||value.site.startsWith('cw-')&&value.site!=='cw-'+value.lang||value.site.startsWith('ai-')&&value.site!=='ai-'+value.lang)return null;
 return {site:value.site,edition:value.edition,lang:value.lang,event:value.event,eventId:value.eventId,cohortAt:new Date(value.cohortAt).toISOString(),occurredAt:new Date(at).toISOString(),verifiedBy:value.verifiedBy,mid,arm,...(value.readerShare===true?{readerShare:true}:{})};
}
const RECORD=`local previous=redis.call('GET',KEYS[1]); if previous then return 0 end
redis.call('SET',KEYS[1],ARGV[1],'EX',ARGV[2]);
redis.call('HINCRBY',KEYS[2],ARGV[3],1); redis.call('EXPIRE',KEYS[2],ARGV[2]);
redis.call('HINCRBY',KEYS[3],ARGV[3],1); redis.call('EXPIRE',KEYS[3],ARGV[2]);
if ARGV[4]~='' then redis.call('HINCRBY',KEYS[2],ARGV[4],1); redis.call('HINCRBY',KEYS[3],ARGV[4],1) end
if ARGV[5]~='' then redis.call('HINCRBY',KEYS[2],ARGV[5],1); redis.call('HINCRBY',KEYS[3],ARGV[5],1) end
return 1`;
export async function confirmTodayinOptin({kv,modalUitkomst,method,body,fetcher=fetch,now=Date.now()}={}){
 if(method!=='POST')return result(405,{ok:false,fout:'POST'});
 if(!body||Object.keys(body).some(k=>!['receipt','provider'].includes(k))||!PROVIDERS[body.provider||'todayin']||! /^[a-f0-9]{48}$/.test(body.receipt||''))return result(400,{ok:false,fout:'serverreceipt vereist'});
 let event;
 try{
  // Fixed HTTPS origin/path, no user URL and no redirects: the provider proves the server transition.
  const response=await fetcher(PROVIDERS[body.provider||'todayin'].prefix+body.receipt,{redirect:'error',headers:{accept:'application/json'},signal:AbortSignal.timeout(5000)});
  if(!response.ok)return result(response.status===404?404:503,{ok:false,fout:'receipt niet beschikbaar'});
  const text=await response.text();if(text.length>8192)return result(400,{ok:false,fout:'ongeldig receipt'});
  event=validateCaptureReceipt(JSON.parse(text),now);if(!event||!PROVIDERS[body.provider||'todayin'].editions.includes(event.edition))return result(400,{ok:false,fout:'receipt niet geverifieerd'});
 }catch{return result(503,{ok:false,fout:'receiptcontrole tijdelijk niet beschikbaar'});}
 return recordCaptureEvent({kv,modalUitkomst,event,now});
}
export async function recordCaptureEvent({kv,modalUitkomst,event,now=Date.now()}={}){
 const {occurredAt,...raw}=event||{};
 const checked=validateCaptureReceipt({...raw,ok:true,...(event?.event==='confirmed'?{confirmedAt:occurredAt||event.confirmedAt}:event?.event==='stopped'?{stoppedAt:occurredAt||event.stoppedAt}:{})},now);
 // Direct internal callers use the same normalized event, never a browser assertion.
 if(!checked)return result(400,{ok:false,fout:'ongeldig serverevent'});
 event=checked;
 try{
  if(event.mid){const decision=fields(await kv.raw(['HGETALL','mm:cid:'+event.mid]));if(decision.modal!==event.site||decision.arm!==event.arm)return result(404,{ok:false,fout:'beslissing hoort niet bij deze editie'});}
  const edition=CAPTURE_EDITIONS.find(e=>e.id===event.edition),cohort=localDay(event.cohortAt,edition.zone),day=localDay(event.occurredAt,edition.zone),base=event.edition+'|'+event.lang+'|'+event.event;
  const id=createHash('sha256').update(event.site+'|'+event.eventId+'|'+event.event).digest('hex');
  const fresh=Number(await kv.raw(['EVAL',RECORD,3,'mm:ticapture:event:'+id,'mm:ticapture:cohort:'+cohort,'mm:ticapture:day:'+day,JSON.stringify(event),TTL,base,event.mid?base+'|attributed':'',event.readerShare?base+'|reader-share':'']));
  // Requested is measurement only. These configs assign zero reward to unverified submissions.
  if(event.mid&&event.event!=='stopped'){
   const outcome=await modalUitkomst(kv,event.mid,event.event==='confirmed'?'geverifieerd':'aanmelding',event.event==='confirmed');
   if(!outcome?.ok)return result(503,{ok:false,fout:'learner nog niet bevestigd'});
  }
  return result(200,{ok:true,site:event.site,event:event.event,attributed:!!event.mid,...(!fresh?{dubbel:true}:{})});
 }catch{return result(503,{ok:false,fout:'capturemeting tijdelijk niet beschikbaar'});}
}
function readerShareCounts(values){
 const entries=Object.entries(values).filter(([key])=>key.startsWith('nederland|nl|')&&key.endsWith('|reader-share'));
 if(!entries.length)return null;
 return Object.fromEntries(['requested','confirmed','stopped'].map(event=>[event,Number(values['nederland|nl|'+event+'|reader-share']||0)]));
}
export async function captureStand(kv,days=14,now=Date.now()){
 const count=Math.max(1,Math.min(60,Number(days)||14)),dates=Array.from({length:count+1},(_,i)=>new Date(now+DAY-i*DAY).toISOString().slice(0,10));
 const histories=await Promise.all(dates.map(async day=>({day,values:fields(await kv.raw(['HGETALL','mm:ticapture:cohort:'+day]))})));
 return CAPTURE_EDITIONS.map(e=>({edition:e.id,...(e.id==='nederland'?{readerShareMeasurement:'reader-share-v1'}:{}),available:histories.some(h=>Object.keys(h.values).some(k=>k.startsWith(e.id+'|'))),cohorts:histories.map(h=>({day:h.day,...(e.id==='nederland'?{readerShare:readerShareCounts(h.values)}:{}),requested:Object.entries(h.values).filter(([k])=>k.startsWith(e.id+'|')&&k.endsWith('|requested')).reduce((n,[,v])=>n+Number(v||0),0),confirmed:Object.entries(h.values).filter(([k])=>k.startsWith(e.id+'|')&&k.endsWith('|confirmed')).reduce((n,[,v])=>n+Number(v||0),0),stopped:Object.entries(h.values).filter(([k])=>k.startsWith(e.id+'|')&&k.endsWith('|stopped')).reduce((n,[,v])=>n+Number(v||0),0),confirmedAttributed:Object.entries(h.values).filter(([k])=>k.startsWith(e.id+'|')&&k.endsWith('|confirmed|attributed')).reduce((n,[,v])=>n+Number(v||0),0)})).filter(h=>h.requested||h.confirmed||h.stopped),definition:'Server receipts since capture integration; missing historical coverage is unknown. Counts are not an organic conversion rate or active subscriber inventory.'}));
}
export function captureConfigDrafts(){
 const drafts=CAPTURE_EDITIONS.filter(e=>e.sites[0].startsWith('ti-')).map(e=>({site:e.sites[0],project:'todayin',metricFamily:'todayin-verified-optin-v1',domeinen:['todayin.email'],taal:e.lang||'nl',uit:false,modus:'leer',controle:.1,verken:.1,cap:72,minSec:20,claude:false,catalogus:false,zoekRustig:true,vormen:['hoek','onder','blok'],nooit:['/api','/afmelden','/unsubscribe','/login','/admin'],waarde:{hoofd:0,klik:0,veld:0,typ:0,echt:0,actie:0,aanmelding:0,bevestigd:0,geverifieerd:100,mailopen:0,mailklik:0},instructies:'Alleen '+e.name+'. Dagelijks meten en één relevante factor toetsen. Betrouwbare serverbevestiging is de beloning; aanvraag, pixelopen en onbekende aantallen zijn dat niet. Behoud controlegroep. Pas gedeelde lessen aan deze editie aan; geen nieuw publiek, mail of modelroute.',armen:[{id:'geen',soort:'geen',gewicht:1,wie:'alle'},{id:'kort',soort:'email',gewicht:1,moment:'leer',vorm:'leer',nee:'Nu niet',doel:'eigen',lijst:e.sites[0],wie:'nieuw',titel:e.name+' in je ochtend',tekst:'Ontvang nieuws en praktische uitleg uit deze editie.',knop:'Stuur mij de ochtendmail',klein:'Gratis. Je kiest alleen deze editie. Afmelden kan altijd.',dank:'Controleer je inbox om je aanmelding te bevestigen.'},{id:'inhoud',soort:'email',gewicht:1,moment:'leer',vorm:'leer',nee:'Nu niet',doel:'eigen',lijst:e.sites[0],wie:'nieuw',titel:'Wat wil jij weten?',tekst:'Ontvang het belangrijkste van '+e.name+' in één korte ochtendmail.',knop:'Volg deze editie',klein:'Alleen '+e.name+'. Gratis; altijd afmelden.',dank:'Controleer je inbox om je aanmelding te bevestigen.'}]}));
 return drafts.map(d=>d.taal==='en'?{...d,armen:[d.armen[0],{...d.armen[1],nee:'Not now',titel:(CAPTURE_EDITIONS.find(e=>e.sites.includes(d.site))?.name||'Todayin')+' in your inbox',tekst:'News and practical reporting from this edition.',knop:'Send me the morning email',klein:'Free. Only the edition you choose. Unsubscribe anytime.',dank:'Check your inbox to confirm your subscription.'},{...d.armen[2],nee:'Not now',titel:'What do you want to know?',tekst:'Get the most important stories from this edition in one morning email.',knop:'Follow this edition',klein:'Only this edition. Free; unsubscribe anytime.',dank:'Check your inbox to confirm your subscription.'}]}:d);
}
