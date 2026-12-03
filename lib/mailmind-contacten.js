// Mailmind Projectcontact: een gerichte vraag, aantoonbare reply, concrete projecttoepassing.
// Geen massamail, geen stilzwijgende toestemming en geen automatische inschrijving van ontvangers.
import {createHash} from 'node:crypto';
import {openDashboardSessie,dashboardKeuzeOk,metDashboardCsrf} from './dashboard-session.js';
import {activeProjects} from './journey-learning.js';
const KEY='mlm:projectcontact:v1',LAST=KEY+':laatste',BASE='/api/mm/dashboard?minds=contacten';
const TYPES=['foto','bron','artikelvraag','correctie','expert','partner','klantvraag','overig'];
const REASONS=['gevraagd','bestaande-relatie','toestemming','rolrelevant-gecontroleerd'];
const text=(x,n=400)=>String(x??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
const bodyText=x=>String(x??'').replace(/\r\n/g,'\n').replace(/[\u0000-\u0008\u000b-\u001f]/g,'').trim().slice(0,5000);
const address=x=>String(x||'').trim().toLowerCase();
const validEmail=x=>/^[a-z0-9._%+-]{1,64}@[a-z0-9.-]{3,190}\.[a-z]{2,24}$/i.test(x)&&!/^no-?reply@|^mailer-daemon@/.test(x);
const parse=x=>{try{return typeof x==='string'?JSON.parse(x):x}catch{return null}};
const hash=x=>createHash('sha256').update(x).digest('hex').slice(0,24);
const safeId=x=>/^[a-z0-9_-]{1,220}$/i.test(String(x||''))?String(x):'';
const safeUrl=x=>{try{const u=new URL(String(x||''));if(u.protocol!=='https:'||u.username||u.password)return '';for(const k of [...u.searchParams.keys()])if(!['op','project','vorm','id','minds'].includes(k))u.searchParams.delete(k);u.hash='';return u.href.slice(0,400)}catch{return ''}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nowIso=n=>new Date(n).toISOString();
const mask=m=>m?m.replace(/^(.).*(@.*)$/,'$1…$2'):'';
export function validateContact(x,ids){
 if(!x||!ids.includes(x.project)||!TYPES.includes(x.soort)||!REASONS.includes(x.grond))return null;
 const aan=address(x.aan),bron=safeUrl(x.bron),context=safeUrl(x.context),doel=text(x.doel,300),relevantie=text(x.relevantie,500),onderwerp=text(x.onderwerp,140),tekst=bodyText(x.tekst);
 if(!validEmail(aan)||!bron||!context||doel.length<15||relevantie.length<30||onderwerp.length<5||tekst.length<50||!tekst.includes('?'))return null;
 if(x.soort==='foto'&&(!/toestemming|permission|consent|license|licen[cs]e|gebruik|use/i.test(tekst)||!/credit|naamsvermelding|attribution|vermelding|licen[cs]e|voorwaarden|terms/i.test(tekst)))return null;
 const rol=text(x.rol,80),taal=text(x.taal,8)||'nl',variant=text(x.variant,30)||'a';
 return {project:x.project,soort:x.soort,grond:x.grond,aan,bron,context,doel,relevantie,onderwerp,tekst,rol,taal,variant};
}
async function rows(kv){
 const h=await kv.raw(['HGETALL',KEY]);return (Array.isArray(h)?h.filter((_,i)=>i%2===1):Object.values(h||{})).map(parse).filter(Boolean).sort((a,b)=>String(b.t).localeCompare(String(a.t)));
}
async function raw(kv,id){return await kv.raw(['HGET',KEY,id])}
async function cas(kv,id,old,next){
 return Number(await kv.raw(['EVAL',"local a=redis.call('HGET',KEYS[1],ARGV[1]); if (a or '')~=ARGV[2] then return 0 end; redis.call('HSET',KEYS[1],ARGV[1],ARGV[3]); return 1",1,KEY,id,old||'',JSON.stringify(next)]))===1;
}
export async function addContact(kv,x,now=Date.now(),projects=null){
 const v=validateContact(x,(projects||await activeProjects(kv)).map(p=>p.id));
 if(!v)return {ok:false,fout:'Geef actief project, soort, geverifieerd relevant adres en bron, context, doel, grond, relevantie, specifieke vraag en volledig concept. Foto: vraag expliciet om toestemming en voorwaarden/credit.'};
 const id=hash([v.project,v.soort,v.aan,v.context,v.doel.toLowerCase()].join('|'));
 const c={...v,id,t:nowIso(now),status:'concept',replies:[],revision:hash(JSON.stringify(v))};
 const gemaakt=Number(await kv.raw(['HSETNX',KEY,id,JSON.stringify(c)]))===1;
 const r=gemaakt?c:parse(await raw(kv,id));
 return {ok:true,id,status:r?.status||'onbekend',bestaand:!gemaakt,link:BASE+'&id='+id};
}
export async function sendContact(kv,id,revision,now=Date.now(),deps={}){
 const old=await raw(kv,id),c=parse(old);
 if(!c||c.status!=='concept'||c.revision!==revision)return {ok:false,fout:'Concept ontbreekt, is gewijzigd of is al in behandeling. Niet opnieuw verzenden.'};
 const M=deps.mail||await import('./mailmind.js');
 const p=await M.poort({aan:c.aan});if(!p.ok)return {ok:false,fout:'Mailmind-poort: '+text(p.fout,100)};
 if(!await M.mxOk(c.aan))return {ok:false,fout:'Het maildomein is niet bereikbaar. Controleer het adres.'};
 const sending={...c,status:'versturen',goedgekeurd:nowIso(now)};
 if(!await cas(kv,id,old,sending))return {ok:false,fout:'Een andere verzending is al gestart.'};
 const snapshot=JSON.stringify(sending);
 try{
  // Register before send: Postlus learns per recipient role, goal and variant.
  const P=deps.post||await import('./postlus.js');
  const log=await P.meld({project:c.project,doel:c.doel,aan:c.aan,soort:'anders',taal:c.taal,onderwerp:c.onderwerp,variant:c.variant,wie:'mailmind-projectcontact',prive:true});
  if(!log?.ok){await cas(kv,id,snapshot,{...sending,status:'concept',fout:'POST-lusregistratie mislukt'});return {ok:false,fout:'Mail niet verstuurd; POST-lusregistratie mislukt.'}}
  const z=await M.verstuurGmail({aan:c.aan,onderwerp:c.onderwerp,tekst:c.tekst,metadata:{project:c.project,soort:'projectcontact',contact:id}});
  // Never retry automatically after an uncertain provider response.
  if(!z.ok){await cas(kv,id,snapshot,{...sending,status:'onzeker',postId:log.id,fout:'Verzending niet bevestigd. Controleer mailbox vóór een nieuwe poging.'});return {ok:false,fout:'Verzending niet bevestigd; controleer Verzonden. Geen automatische retry.'}}
  const next={...sending,status:'verstuurd',verstuurd:nowIso(now),providerId:safeId(z.id),postId:log.id};
  if(!await cas(kv,id,snapshot,next))return {ok:false,fout:'Verzending bevestigd maar register gewijzigd. Controleer Verzonden.'};
  await P.uitkomst({id:log.id,uitkomst:'verstuurd'}).catch(()=>{});
  return {ok:true,id,status:'verstuurd',threadKoppeling:next.providerId?'wacht':'provider-ID ontbreekt'};
 }catch{
  await cas(kv,id,snapshot,{...sending,status:'onzeker',fout:'Onzekere verzending; controleer Verzonden.'}).catch(()=>{});
  return {ok:false,fout:'Verzending onzeker. Geen automatische retry.'};
 }
}
const from=m=>address((String(m?.from?.email||m?.from?.address||m?.from||m?.sender||'').match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)||[])[0]);
const thread=m=>String(m?.threadId||m?.thread_id||m?.conversationId||m?.conversation_id||m?.thread?.id||'');
const providerId=m=>safeId(m?.id||m?._id||m?.messageId);
function header(m,k){
 const h=m?.headers||m?.payload?.headers||{};
 if(Array.isArray(h))return String(h.find(v=>String(v.name||v.key||'').toLowerCase()===k)?.value||'');
 const n=Object.keys(h).find(x=>x.toLowerCase()===k);return n?String(h[n]||''):'';
}
const mid=m=>String(header(m,'message-id')||m?.internetMessageId||m?.internet_message_id||'').trim();
const auto=m=>/^(auto|automatic reply|out of office|afwezig|automatisch antwoord|abwesenheit)/i.test(String(m?.subject||''))||/^(auto-replied|auto-generated)$/i.test(header(m,'auto-submitted'));
const when=m=>{const x=m?.date??m?.receivedAt??m?.sentAt??m?.createdAt??m?.internalDate;return typeof x==='number'?x<1e12?x*1000:x:/^\d{13}$/.test(String(x||''))?Number(x):Date.parse(x||'')};
export function exactReply(c,sent,m){
 if(!m||!sent||from(m)!==c.aan||!providerId(m)||providerId(m)===providerId(sent)||!Number.isFinite(when(m))||when(m)<=Date.parse(c.verstuurd)||auto(m))return false;
 const a=thread(sent),b=thread(m),im=mid(sent),reply=header(m,'in-reply-to');
 return !!((a&&b&&a===b)||(im&&reply&&reply.trim()===im));
}
const explicitStop=t=>/\b(?:unsubscribe|do not contact|do not email|stop emailing|afmelden|uitschrijven|geen (?:mail|mails|e-mails) meer|niet meer mailen)\b/i.test(t);
async function updateContact(kv,c,next){
 const r=await raw(kv,c.id);const v=parse(r);
 if(!v||v.status==='toegepast'||v.revision!==c.revision)return false;
 return cas(kv,c.id,r,{...v,...next});
}
export async function contactRonde(kv,now=Date.now(),deps={}){
 const M=deps.mail||await import('./mailmind.js'),all=await rows(kv);
 const active=all.filter(x=>['verstuurd','antwoord'].includes(x.status)&&Date.parse(x.verstuurd)>now-30*864e5).sort((a,b)=>String(a.gecheckt||'').localeCompare(String(b.gecheckt||''))).slice(0,8);
 const r={t:nowIso(now),bekeken:0,antwoorden:0,stop:0,fouten:0,zonderKoppeling:0,taken:0};
 if(!active.length){await kv.set(LAST,r);return r}
 const acc=await M.zAccount();
 if(!acc){r.fouten=active.length;r.fout='Mailbox niet gekoppeld';await kv.set(LAST,r);return r}
 const get=async id=>{if(!safeId(id))return null;const z=await M.zApi('/email/messages/'+encodeURIComponent(id)+'?accountId='+encodeURIComponent(acc)+'&clean=true');return z.ok?(z.j.message||z.j.data||z.j):null};
 for(const c of active){
  r.bekeken++;
  try{
   const sent=await get(c.providerId);
   if(!sent||(!thread(sent)&&!mid(sent))){r.zonderKoppeling++;await updateContact(kv,c,{gecheckt:r.t,koppeling:'Geen exact threadbewijs; handmatige Gmail-koppeling nodig.'});continue}
   const z=await M.zApi('/email/messages?accountId='+encodeURIComponent(acc)+'&after='+encodeURIComponent(c.verstuurd)+'&limit=40&searchQueryNative='+encodeURIComponent('from:'+c.aan));
   if(!z.ok)throw Error('Mailbox niet bereikbaar');
   const oldIds=new Set((c.replies||[]).map(x=>x.id)),newReplies=[];
   for(const m of M.lijstVan(z.j).slice(0,40)){
    const id=providerId(m);if(!id||oldIds.has(id))continue;
    const full=await get(id);if(!full)continue;
    const reply={...m,...full,headers:full.headers||m.headers};
    if(!exactReply(c,sent,reply))continue;
    const t=bodyText(full.clean?.text||full.text||m.text||m.snippet||'').split(/\n(?:On .{5,120} wrote:|Op .{5,120} schreef|-----Original Message-----)/)[0].slice(0,2500);
    if(!t.trim())continue;
    newReplies.push({id,t:nowIso(when(reply)),tekst:t,soort:explicitStop(t)?'stop':'antwoord'});
   }
   if(!newReplies.length){await updateContact(kv,c,{gecheckt:r.t,koppeling:'Exacte draad gevonden; nog geen nieuwe reply.'});continue}
   const stop=newReplies.some(x=>x.soort==='stop');
   const next={replies:[...(c.replies||[]),...newReplies].slice(-20),gecheckt:r.t,koppeling:'Exacte draad en afzender geverifieerd',status:stop?'stop':'antwoord'};
   if(stop)await M.blokkeer(c.aan);
   if(!await updateContact(kv,c,next))continue;
   r.antwoorden+=newReplies.filter(x=>x.soort==='antwoord').length;if(stop)r.stop++;
   if(!stop){
    const T=deps.taken||await import('./taken.js');
    const lock=KEY+':reply:'+c.id+':'+newReplies.at(-1).id;
    if(await kv.raw(['SET',lock,'1','NX','EX',String(30*86400)])){
     const u=await T.zetTaken(kv,{taak:{project:c.project,tekst:'Mailmind: nieuwe geverifieerde reply op '+c.soort+'-vraag. Lees het private dossier https://hjdk-api-henq.vercel.app'+BASE+'&id='+c.id+'. Beoordeel wat bruikbaar is voor '+c.project+'. Verifieer feiten en bij foto expliciete rechten en voorwaarden; geen toestemming afleiden uit stilte of een vage ja. Gebruik de reply concreet in het project, registreer bewijs, les en resultaat via minds=contact-gebruik. Geen nieuwe verzending zonder bestaande toestemming.',zwaarte:'gewoon'}},'mailmind-projectcontact',now,{snel:true});
     if(u?.ok&&u.taak)r.taken++;else await kv.raw(['DEL',lock]);
    }
   }
  }catch{r.fouten++}
 }
 await kv.set(LAST,r);return r;
}
export async function applyContact(kv,x,now=Date.now()){
 const id=String(x?.id||''),old=await raw(kv,id),c=parse(old),bewijs=safeUrl(x?.bewijs),gebruik=text(x?.gebruik,800),les=text(x?.les,350);
 if(!c||!['antwoord','toegepast'].includes(c.status)||!c.replies?.some(v=>v.id===x.reply&&v.soort==='antwoord')||!bewijs||gebruik.length<30||les.length<15)return {ok:false,fout:'Een geverifieerde reply, concrete projecttoepassing, bewijslink en les zijn vereist.'};
 if(c.soort==='foto'&&(x.rechtenBevestigd!==true||text(x.voorwaarden,500).length<20))return {ok:false,fout:'Foto: leg expliciete rechten, gebruiksvoorwaarden en credit vast. Een reply alleen is geen licentie.'};
 const next={...c,status:'toegepast',toegepast:nowIso(now),gebruik,bewijs,les,gebruikteReply:x.reply,...(c.soort==='foto'?{rechtenBevestigd:true,voorwaarden:text(x.voorwaarden,500)}:{})};
 return await cas(kv,id,old,next)?{ok:true,id,status:next.status}:{ok:false,fout:'Dossier gewijzigd; lees opnieuw.'};
}
export async function contactOverview(kv,now=Date.now(),full=false){
 const l=await rows(kv),cohort=l.filter(c=>c.verstuurd&&now-Date.parse(c.verstuurd)>=72*3600e3&&now-Date.parse(c.verstuurd)<=30*864e5);
 const count=cs=>({concept:cs.filter(c=>c.status==='concept').length,verstuurd:cs.filter(c=>c.verstuurd).length,antwoord:cs.filter(c=>c.replies?.some(x=>x.soort==='antwoord')).length,toegepast:cs.filter(c=>c.status==='toegepast').length,stop:cs.filter(c=>c.status==='stop').length,onzeker:cs.filter(c=>['onzeker','versturen'].includes(c.status)).length});
 const groups={};for(const c of cohort){const k=c.soort+'|'+(c.rol||'onbekend')+'|'+c.variant;(groups[k]||=[]).push(c)}
 const leren=Object.entries(groups).map(([k,cs])=>({groep:k,...count(cs),voldoende:cs.length>=30}));
 return {ok:true,...count(l),wachtOpToepassing:l.filter(c=>c.status==='antwoord').length,cohort72u:count(cohort),leren,laatste:await kv.get(LAST).catch(()=>null),...(full?{contacten:l.map(c=>({...c,aan:mask(c.aan)}))}:{})};
}
function htmlPage(s,l,id,csrf){
 const c=l.find(x=>x.id===id),line=(label,v)=>'<p><b>'+esc(label)+'</b> '+esc(v)+'</p>';
 const head='<a href="/dashboard?project=mailmind">Mailmind</a> · <a href="'+BASE+'">Projectcontacten</a>';
 let inner='<h1>Projectcontacten</h1><p>Een concrete vraag aan de juiste persoon. Antwoord is pas outcome nadat het aantoonbaar voor het project is gebruikt.</p>'+line('Stand',s.concept+' concept · '+s.verstuurd+' verstuurd · '+s.antwoord+' reply · '+s.toegepast+' toegepast')+line('Laatste replycontrole',s.laatste?.t||'nog niet');
 if(c){
  inner+='<hr><h2>'+esc(c.onderwerp)+'</h2>'+line('Project',c.project+' · '+c.soort+' · '+c.status)+line('Aan',c.aan)+line('Doel',c.doel)+line('Relevantie',c.relevantie)+line('Grond',c.grond)+'<p><a href="'+esc(c.bron)+'">Bron contact</a> · <a href="'+esc(c.context)+'">Projectcontext</a></p><pre>'+esc(c.tekst)+'</pre>';
  if(c.status==='concept')inner+='<form method="post" action="/api/mm/dashboard?minds=contact-verstuur"><input type="hidden" name="id" value="'+esc(c.id)+'"><input type="hidden" name="revision" value="'+esc(c.revision)+'"><button>Verstuur dit bericht</button></form>';
  inner+=line('Draad',c.koppeling||'nog geen replybewijs')+(c.replies||[]).map(r=>'<details><summary>'+esc(r.soort+' · '+r.t)+'</summary><pre>'+esc(r.tekst)+'</pre></details>').join('')+(c.gebruik?line('Gebruikt',c.gebruik)+'<p><a href="'+esc(c.bewijs)+'">Bewijs project</a></p>':'');
 }else{
  inner+='<hr>'+(!l.length?'<p>Nog geen nieuwe gerichte contactdossiers. Bestaande abonnementen en POST-lus blijven apart actief.</p>':l.slice(0,100).map(c=>'<p><a href="'+BASE+'&id='+esc(c.id)+'">'+esc(c.project+' · '+c.soort+' · '+c.onderwerp)+'</a> · '+esc(c.status)+'</p>').join(''));
 }
 return metDashboardCsrf('<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Mailmind · Projectcontact</title><style>body{margin:0;color:#111;background:#fff;font:16px/1.5 system-ui}main{max-width:760px;margin:auto;padding:24px}a{color:inherit;text-underline-offset:3px}h1{font-size:24px}h2{font-size:18px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;border:1px solid #ccc;padding:16px;border-radius:12px}button{background:#111;color:#fff;padding:12px 18px;border:0;border-radius:22px;font:inherit;cursor:pointer}hr{border:0;border-top:1px solid #ddd}p{overflow-wrap:anywhere}</style><main>'+head+inner+'</main></html>',csrf);
}
export async function contactRoute(req,res,kv,mode,q,leesJson){
 if(mode==='contacten'&&req.method==='GET'){
  const s=await contactOverview(kv,Date.now(),q('vorm')==='json');
  if(q('vorm')==='json')return res.status(200).json(s);
  const session=await openDashboardSessie(kv,req,res);
  res.setHeader('content-type','text/html; charset=utf-8');return res.status(200).send(htmlPage(s,await rows(kv),String(q('id')||''),session.csrf));
 }
 if(req.method!=='POST')return res.status(405).json({ok:false});
 let b=leesJson(req.body);if(!b&&(typeof req.body==='string'||Buffer.isBuffer(req.body)))b=Object.fromEntries(new URLSearchParams(String(req.body)));
 if(!b)return res.status(400).json({ok:false,fout:'JSON-body vereist'});
 if(mode==='contact-concept'){const r=await addContact(kv,b);return res.status(r.ok?200:400).json(r)}
 if(mode==='contact-gebruik'){const r=await applyContact(kv,b);return res.status(r.ok?200:400).json(r)}
 if(mode==='contact-verstuur'){
  if(!await dashboardKeuzeOk(kv,req,b))return res.status(403).json({ok:false,fout:'Open het exacte concept en geef zelf akkoord op de beschermde pagina.'});
  const r=await sendContact(kv,String(b.id||''),String(b.revision||''));
  if(r.ok){res.statusCode=303;res.setHeader('location',BASE+'&id='+encodeURIComponent(r.id));return res.end()}
  return res.status(409).json(r);
 }
 return res.status(404).json({ok:false});
}
