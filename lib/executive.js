import {projectRol,FACILITAIRE_DIENSTEN} from './projectrollen.js';
// Centrale coach: actuele feiten direct, expliciete keuzes onthouden, uitzoekwerk in de bestaande rij.
import crypto from 'node:crypto';
import { beslisPrioriteit } from './regie.js';
import { COACH_KEY, vraagSleutel, isGeparkeerd } from './executive-key.js';
import { maakSturing } from './outcome-regie.js';
import { lesToetsen } from './output.js';
import { taakKort } from './bezig.js';
import { benodigdeCapabilities, kanOoit, accountStatus, geschikteAccounts, WORKERS } from './taaklease.js';
import { hefboomTekst } from './hefboom.js';
import { intakeAlles, intakeZin } from './intake.js';
import { metUitkomst } from './uitkomst.js';
import { doelKans } from './architect.js';
const metKans=(st,per,nu)=>st&&st.rijen?{...st,rijen:st.rijen.map(r=>{try{return {...r,kans:doelKans(r,per||{},nu)}}catch{return r}})}:st; // één eerlijke verwachting per doel (Henkjan 5 dec 2026)
import { leesChatFocus } from './chat-selecties.js';
export { COACH_KEY, vraagSleutel, isGeparkeerd } from './executive-key.js';
const CHATS='mm:dash:chats', LOCK='mm:dash:coachslot';
const kort=(v,n=500)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n);
const kortR=(v,n=3000)=>String(v??'').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim().slice(0,n); // resultaat met regels, heel (Henkjan 2 dec 2026)
const ms=v=>{const n=Date.parse(String(v||''));return Number.isFinite(n)?n:null};
const veilig=s=>/^https:\/\/[^\s"<>]+$/.test(String(s||''))?String(s):'';
const norm=s=>kort(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const nieuw=()=>({focus:'',detail:'kort',schoonNa:3,parkeer:{},project:{},tempo:{},events:[],berichten:[]});
export async function leesCoach(kv,strikt=false){const p=strikt?await kv.get(COACH_KEY):await kv.get(COACH_KEY).catch(()=>null);return p&&typeof p==='object'?{...nieuw(),...p,parkeer:p.parkeer||{},project:p.project||{},events:p.events||[],berichten:p.berichten||[]}:nieuw()}
export async function coachRapport(kv,o,wie,nu=Date.now()){
 const tekst=kort(o?.tekst,1800),dag=new Date(nu-4*3600000).toISOString().slice(0,10),bron=veilig(o?.bron),project=kort(o?.project,30);
 const punten=Array.isArray(o?.punten)?o.punten.slice(0,3).map(x=>({titel:kort(x.titel,80),tekst:kort(x.tekst,160),status:kort(x.status,40),project:kort(x.project,30)})).filter(x=>x.titel&&x.tekst):[];
 if(tekst.length<20||o?.dag!==dag||!bron||!/^[a-z0-9-]*$/.test(project)||!kort(wie,80))return{ok:false,fout:'Coachrapport: geef actuele Curaçaose dag, onderbouwde tekst, bron-URL en echte afzender. Dit is uitsluitend feedback, geen opdracht of goedkeuring.'};
 const token=crypto.randomBytes(12).toString('hex');if(!await kv.raw(['SET',LOCK,token,'NX','EX','20']))return{ok:false,fout:'Het gesprek wordt al bijgewerkt. Probeer opnieuw.'};
 try{const p=await leesCoach(kv,true),item={rol:'coach',tekst,project,dag,dagrapport:true,...(punten.length?{punten}:{}),link:bron,wie:kort(wie,80),t:new Date(nu).toISOString()};
 const old=p.berichten.find(x=>x.dagrapport&&x.dag===dag&&x.project===project&&x.wie===item.wie&&x.tekst===tekst&&JSON.stringify(x.punten||[])===JSON.stringify(punten));if(old)return{ok:true,bestaand:true,bericht:'Dit coachrapport staat al in het gesprek.'};
 p.berichten.push(item);p.berichten=p.berichten.slice(-120);await kv.set(COACH_KEY,p);return{ok:true,bericht:'Dagelijkse coaching toegevoegd aan het centrale gesprek; geen doel, voorkeur of toestemming gewijzigd.'};
 }finally{if(await kv.raw(['GET',LOCK])===token)await kv.raw(['DEL',LOCK]);}
}
async function hash(kv,key){const h=await kv.raw(['HGETALL',key]).catch(()=>[]),a=Array.isArray(h)?h:Object.entries(h||{}).flat(),r={};for(let i=0;i+1<a.length;i+=2)try{r[a[i]]=JSON.parse(a[i+1])}catch{}return r}
function vragenVan(d,p,nu){
 const dag=new Date(nu-4*3600000).toISOString().slice(0,10),namen=Object.fromEntries((d.projecten||[]).map(x=>[x.id,x.naam]));
 const rij=(d.wacht||[]).map(x=>({...x,kind:'chat',project:x.id,vraag:x.tekst}))
 .concat((d.taken?.taken||[]).filter(x=>x.status==='jij'&&(!x.vanaf||x.vanaf<=dag)).map(x=>({...x,kind:'taak',taak:x.id,vraag:x.vraag||x.tekst})));
 for(const g of d.vol?.camp?.regels||[])if(!d.taken?.weg?.['regel|'+g.sleutel+'|'+g.sluit]&&ms(g.sluit)!=null&&ms(g.sluit)-nu<2*86400000)rij.push({kind:'budget',project:'campagnes',taak:g.sleutel,sluit:g.sluit,soort:'ja',vraag:'De testregel van '+g.sleutel+' loopt af.',advies:'Verleng alleen als de werkelijke resultaten dat rechtvaardigen. Zonder verlenging sluit de regel.',bijJa:'De bestaande testuitzondering blijft tien dagen open; bestaande budgetgrenzen blijven gelden. Vandaag geboekt: '+(Number.isFinite(g.kosten)?'$'+g.kosten.toFixed(2):'kosten onbekend')+'.',bijNee:'De testuitzondering sluit en de campagnes stoppen volgens de bestaande budgetregel.',keuzes:['Verleng 10 dagen','Laat sluiten']});
 for(const g of d.taken?.gewoon||[])if(g.status==='voorstel')rij.push({kind:'gewoonte',project:g.project||'',taak:g.id,t:g.voorstelT||g.t,vraag:'Zal ik '+g.wat+' voortaan zelf laten doen?',advies:'Je vroeg dit '+(g.recent||0)+' keer. Je bestaande grenzen blijven gelden.',bijJa:'Jij hoeft dit niet meer zelf te vragen: je vroeg het '+(g.recent||0)+' keer.',hefboom:g.recent||0,keuzes:['Ja','Nee']}); // Henkjan 4 dec 2026: elke vraag zegt wat Ja oplevert; hier: zijn eigen herhaalde vragen
 const seen=new Set();
 return rij.map(q=>{const key=vraagSleutel(q),park=p.parkeer[key],leeftijd=ms(q.vraagT||q.t)==null?null:Math.max(0,Math.floor((nu-ms(q.vraagT||q.t))/86400000)),r=beslisPrioriteit(q,d),hard=q.uiterlijk||q.sluit||'';
 // Henkjan 1 dec 2026: "Er zijn geen links. En het moet een pill zijn nu activeren oid en dan opent een chat op plek waar ik die taak kan doen." Elke handeling krijgt een klaargezette Claude-chat die het in zijn ingelogde Chrome doet.
 const nuDoen=(q.keuzes||[]).some(k=>/^nu doen$/i.test(k)); // Henkjan 2 dec 2026 "Werkt niet de knop": een vraag met de keuze Nu doen krijgt altijd een klaargezette chat
 const chatLink=(q.kind==='taak'&&q.taak)||q.soort==='handeling'||nuDoen||/^Geen account kan deze taak doen/.test(q.vraag||'')?'https://claude.ai/new?q='+encodeURIComponent((q.naam||q.project||'hnkjn.me')+': '+kort(String(q.vraag||q.tekst||'').replace(/^Laat Claude dit in jouw Chrome doen:\s*/,'').replace(/^(Stil akkoord|Geen account kan deze taak doen)[^:]*:\s*/i,''),70)+'. '+(q.taak?'Voer deze klus van hnkjn.me uit (alleen voor de melding: taak '+q.taak+')':'Doe deze handeling voor hnkjn.me')+': '+kort(q.tekst||q.vraag,500)+(q.advies?' Stappen: '+kort(q.advies,300):'')+(veilig(q.toon)?' Begin op '+veilig(q.toon)+' .':'')+' Doe het nu met Claude in Chrome, in mijn eigen ingelogde Chrome: open zelf de juiste site (bijvoorbeeld KDP, Zernio, Meta of Google) en zet alles klaar; wachtwoorden, betalingen en definitieve verzendknoppen doe ik zelf. Lees eerst https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=bij&project='+(q.project||'dashboard')+' . Meld daarna klaar'+(q.taak?' met https://hjdk-api-henq.vercel.app/api/mm/dashboard?zet={"taakzet":{"id":"'+q.taak+'","klaar":true,"resultaat":"<wat je deed>"}}':' in de stand van het project.')):'';
 const geenAccount=/^Geen account kan deze taak doen/.test(q.vraag||'');
 // Henkjan 4 dec 2026 ("Ik klik aan ... maar status verandert niet . Die loop moet sluiten !!"): waar Claude niet mag (Amazon: alleen via de Ads API; sleutels en betalen blijven bij Henkjan) doet hij het zelf
 const zelf=/(^|\/\/|\.)(amazon\.|amzn\.)|settings\/secrets|\/billing|\/payment/i.test(String(q.toon||q.link||''))||/\b(amazon ads|advertising\.amazon|inlogcode|token|sleutel|wachtwoord)\b/i.test(String(q.vraag||q.tekst||''));
 return{key,kind:q.kind,project:q.project,...(q.kind==='taak'&&q.taak?{taak:q.taak}:{}),naam:namen[q.project]||q.project||'Organisatie',vraag:geenAccount?'Laat Claude dit in jouw Chrome doen: '+kort(q.tekst||'',300):kort(q.vraag,600),advies:geenAccount?'Klik op de link. Er opent een Claude-chat met de opdracht al ingevuld. Druk op versturen; Claude doet het in jouw ingelogde Chrome en zet de taak zelf op klaar.':kort(q.advies),link:veilig(q.toon)||((q.soort==='handeling'||geenAccount)?chatLink:''),doeLink:zelf?'':(q.soort==='handeling'||geenAccount||nuDoen||(q.keuzes||[]).some(k=>/^gedaan$/i.test(k)))?chatLink:'',zelf,nuDoen:(q.nuDoen&&q.nuDoen.t)||'',oplevert:kort(q.bijJa||(geenAccount?'De taak wordt uitgevoerd en het werk dat erop wacht gaat door: '+kort(q.tekst||'',160):''),300),bijJa:kort(q.bijJa,350),bijNee:kort(q.bijNee,350),toon:veilig(q.toon),soort:q.soort||'',stilT:q.stilT||'',deadline:hard,aanbevolen:String(q.aanbevolen||'').slice(0,40),waarom:kort(q.waarom,220),doel:kort(q.doel,160),hefboom:q.hefboom??null,keuzes:q.keuzes?.length?q.keuzes.slice(0,4):q.soort==='handeling'?['Gedaan']:['Ja','Nee'],leeftijd,parkeer:park||null,reden:r.reden,score:r.score+(p.focus&&p.focus===q.project?120:0),...(q.kind==='budget'?{antwoord:{testregel:q.taak,sluit:q.sluit}}:q.kind==='gewoonte'?{antwoord:{gewoonte:q.taak}}:{})}
 }).filter(q=>!seen.has(q.key)&&seen.add(q.key));
}
// Meteen oppakken (Henkjan 1 dec 2026, koos GitHub Action op zijn eigen Claude): elk nieuw bericht start .github/workflows/oppakker.yml.
export async function ghDispatch(taak,project,model){const t=process.env.GITHUB_DISPATCH_TOKEN;if(!t||typeof fetch!=='function')return false;
 try{const r=await fetch('https://api.github.com/repos/henkjandekrijger-glitch/hjdk-api/dispatches',{method:'POST',signal:AbortSignal.timeout(4000),headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'hnkjn-me'},body:JSON.stringify({event_type:'opdracht',client_payload:{taak:String(taak),project:String(project||''),model:model||'sonnet'}})});return r.status===204}catch(e){return false}}
// Henkjan 3 dec 2026: "weet niet wat er gebeurd is": opdrachten die hnkjn.me zelf maakt heten naar wat ze doen, zonder "Maak NU" of projectcode.
const OPDR_NAAM=[[/^Maak NU een set voorstellen voor project \S+ die samen het hele gat dichten[\s\S]*/,'Set voorstellen maken die samen het hele gat dichten'],[/^Maak NU 1 voorstel voor project \S+ dat alleen al het hele gat dicht[\s\S]*/,'Eén voorstel maken dat het hele gat dicht'],[/^Maak NU 3 voorstellen voor project \S+ in de richting die Henkjan koos op hnkjn\.me: "([^"]+)"[\s\S]*/,'3 voorstellen maken: $1'],[/^Maak NU een voorspelling voor de open voorstellen van project \S+[\s\S]*/,'Voorspelling maken voor de open voorstellen']];
const schoneOpdracht=x=>{const m=/^OnO-OPDRACHT VAN HENKJAN VIA HNKJN\.ME: "([\s\S]*?)"\. Werkwijze/.exec(String(x||''));let t=m?m[1]:String(x||'');for(const [r,v] of OPDR_NAAM)if(r.test(t)){t=t.replace(r,v);break}return kort(t,300)};
// Owner reconciliation needs only the pending operation and its evidence fields.
// Never expose lease tokens, fences, provider credentials or idempotency keys.
function effectHerstelStand(t){
 if(t?.status!=='wacht'||t.effectOnzeker!==true)return [];
 return Object.values(t.effectBezig||{}).filter(e=>e?.status==='reserved'&&/^[a-zA-Z0-9:._/-]{1,160}$/.test(e.id||'')).map(e=>({id:e.id,soort:kort(e.soort||'Eerdere externe handeling',160),tijd:e.t||'',bron:veilig(e.bewijs?.bron),referentie:kort(e.bewijs?.referentie,500)}));
}
// Henkjan 4 dec 2026: "niet duidelijk wanneer plan": waarom het plan wacht en wanneer het opgepakt wordt, uit de echte stand van de uitvoerders
const WIE_UIT={'claude-1':'Claude 1','claude-2':'Claude 2',chatgpt:'ChatGPT',codex:'Codex',github:'Claude via GitHub',chrome:'Claude in je Chrome'};
const lijstZin=l=>l.length<2?(l[0]||''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
const curT=(iso,opt)=>{try{return new Intl.DateTimeFormat('nl-NL',{timeZone:'America/Curacao',...opt}).format(new Date(iso))}catch{return ''}};
export function wachtZin(t,acc={},taken=[],nu=Date.now()){
 const g=new Set(geschikteAccounts(t,acc,taken,nu).map(v=>v.id||v.account)),st=WORKERS.map(id=>accountStatus(acc,id,taken,nu)),delen=[];
 const quota=st.filter(s=>s.status==='quota'&&s.cooldownTot);
 if(quota.length)delen.push(lijstZin(quota.map(s=>WIE_UIT[s.id]))+(quota.length>1?' zitten':' zit')+' aan de limiet tot '+curT(quota[0].cooldownTot,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));
 const vol=st.filter(s=>s.status==='ready'&&s.bezig>=s.capacity&&!g.has(s.id));if(vol.length)delen.push(lijstZin(vol.map(s=>WIE_UIT[s.id]))+(vol.length>1?' zijn':' is')+' bezig');
 const kan=st.filter(s=>g.has(s.id));
 if(kan.length)delen.push(lijstZin(kan.map(s=>WIE_UIT[s.id]))+(kan.length>1?' pakken':' pakt')+' het bij de volgende ronde'+(kan[0].laatsteControle?' (vorige ronde '+curT(kan[0].laatsteControle,{hour:'2-digit',minute:'2-digit'})+')':''));
 else delen.push('geen andere uitvoerder kan het nu');
 return delen.join('; ')+'.';
}
// de stand van alle uitvoerders in één zin (voor 'Wacht op een uitvoerder')
export function uitvoerderZin(acc={},taken=[],nu=Date.now()){
 const st=WORKERS.map(id=>accountStatus(acc,id,taken,nu)),delen=[],quota=st.filter(s=>s.status==='quota'&&s.cooldownTot),vol=st.filter(s=>s.status==='ready'&&s.bezig>=s.capacity),vrij=st.filter(s=>s.eligible);
 if(quota.length)delen.push(lijstZin(quota.map(s=>WIE_UIT[s.id]))+(quota.length>1?' zitten':' zit')+' aan de limiet tot '+curT(quota[0].cooldownTot,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));
 if(vol.length)delen.push(lijstZin(vol.map(s=>WIE_UIT[s.id]))+(vol.length>1?' zijn':' is')+' bezig');
 delen.push(vrij.length?lijstZin(vrij.map(s=>WIE_UIT[s.id]))+(vrij.length>1?' pakken':' pakt')+' werk bij de volgende ronde'+(vrij[0].laatsteControle?' (vorige ronde '+curT(vrij[0].laatsteControle,{hour:'2-digit',minute:'2-digit'})+')':''):'geen uitvoerder is nu vrij');
 return 'Waarom het wacht: '+delen.join('; ')+'.';
}
// Henkjan 4 dec 2026: "Totaal onduidelijk wat hier ah gebeuren is !!": een afgerond plan laat zien welke voorstellen het maakte
function planGemaakt(d,x){const van=Date.parse(x.pakT||x.t||0)-6e4,tot=Date.parse(x.klaarT||0)+15*6e4,r=(d.sturing?.rijen||[]).find(y=>y.id===x.project);if(!r||!van||!tot)return[];
 return (r.output?.inzet||[]).filter(o=>{const g=Date.parse(o.geregistreerd||0);return g>=van&&g<=tot}).slice(0,8).map(o=>({ref:o.ref,titel:kort(o.titel||o.wat,90),waarde:o.verwachting?.waarde??null,eenheid:o.verwachting?.eenheid||'',status:o.status||''}))}
function opdrachtStand(t,plan,d){
 if(!t)return null;
 const who={'claude-1':'Claude 1','claude-2':'Claude 2',chatgpt:'ChatGPT',github:'Claude (GitHub)'},mdl={opus:'Opus',sonnet:'Sonnet',haiku:'Haiku'};
 return {id:t.id,project:t.project||'',voortgang:t.voortgang||null,vraag:kort(t.tekst,800),status:t.status,...(d&&t.status==='wacht'&&/^Maak NU een set voorstellen/.test(String(t.tekst||''))?(()=>{try{return{wacht:wachtZin(t,d.taken?.accounts||{},d.taken?.taken||[],Date.now())}}catch{return{}}})():{}),...(effectHerstelStand(t).length?{effectHerstel:effectHerstelStand(t)}:{}),...(plan?{plan}:{}),door:(who[t.door]||'')+(t.door&&mdl[t.model]?' · '+mdl[t.model]:''),account:who[t.account]||'',model:mdl[t.model]||'',tijd:t.klaarT||t.hart||t.pakT||t.t,
  ...(t.fix?{fix:true}:{}),resultaat:kortR(t.resultaat||t.vraag||t.reden||'',3000),link:veilig(t.link),deel:t.deel||'',klaarRond:t.klaarRond||'',start:t.pakT||'',nietVoor:t.nietVoor||null,aangemaakt:t.t||'',hart:t.hart||t.pakT||'',...(t.regie?{regie:t.regie}:{}),stappen:(t.stappen||[]).slice(-6),aanwijzingen:(t.aanwijzingen||[]).map(a=>({t:a.t,tekst:kort(a.tekst,400),gelezen:!!a.gelezen,...(a.beeld?{beeld:a.beeld}:{})})),opdracht:schoneOpdracht(t.tekst)};
}
export async function leesOpdrachtStatus(kv,ids){
 if(!Array.isArray(ids)||ids.length>8||ids.some(id=>typeof id!=='string'||!/^[a-z0-9]{4,16}$/.test(id)))return {ok:false,fout:'Ongeldige opdracht.'};
 const {leesOpdrachtplannen}=await import('./opdrachtplan.js');
 const plannen=await leesOpdrachtplannen(kv,ids);
 const items=await Promise.all([...new Set(ids)].map(async id=>{const raw=await kv.raw(['HGET','mm:dash:taken',id]);return opdrachtStand(typeof raw==='string'?JSON.parse(raw):raw,plannen[id])}));
 return {ok:true,opdrachten:Object.fromEntries(items.filter(Boolean).map(t=>[t.id,t]))};
}
function tempoMetTaak(request,task){
 return {...request,uitvoering:task?{status:task.status,door:task.door||'',resultaat:kort(task.resultaat||task.vraag||'',240),link:veilig(task.link)}:null};
}
export async function leesTempoStatus(kv,project){
 if(!/^[a-z][a-z0-9-]{0,29}$/.test(project))return {ok:false,fout:'Ongeldig project.'};
 const request=(await kv.get(COACH_KEY))?.tempo?.[project];
 if(!request)return {ok:true,tempo:null};
 const raw=await kv.raw(['HGET','mm:dash:taken',request.taak]),task=typeof raw==='string'?JSON.parse(raw):raw;
 return {ok:true,tempo:tempoMetTaak(request,task?.project===project?task:null)};
}
// Todayin (Henkjan 1 dec 2026: "Curacao etc is 1 media groei motor . met wam today in etc . Noem dat allemaal Todayin"):
// curacao, wam en youandai staan als één project Todayin in de keuzelijst en op Vandaag. Elke OnO houdt zijn eigen project en doel; outcomes worden niet opgeteld.
export const TODAYIN=['curacao','wam','youandai'];
// Keuzehulpen (Henkjan 1 dec 2026: "Deze keuzehulp is niet apart project komt gewoon onder keuzehulpen project"): chirurgie staat onder Keuzehulpen; eigen doel, OnO's en historie blijven bij chirurgie, outcomes niet optellen. Geen nieuwe route.
// Sharedby vervalt als eigen product (Henkjan 2 dec 2026): hangt onder Keuzehulpen als ervaringen op keuzehulpen; eigen doel, OnO's en historie blijven bij sharedby.
export const KEUZEHULPEN=['keuzehulpen','chirurgie','sharedby'];
// Gevonden (Henkjan 1 dec 2026: "zet ze allemaal onder gevonden en maak het een geheel, ze kunnen hun eigen gezicht houden"): Named (aisentme), MyWay (sealed), keuzehulpen (met sharedby als ervaringen, sinds 2 dec 2026 geen eigen plek) (met chirurgie) en DemandRadar zijn één pill Gevonden; eigen doelen, OnO's, historie en geld blijven per id, outcomes niet optellen.
export const GEVONDEN=['aisentme','sealed','keuzehulpen','chirurgie','sharedby','demandradar'];
// Nexy (Henkjan 1 dec 2026: "Nexy wordt 1 project gewoon Nexy. Doel is bekend."): nexy (distributie, doel 50 doorkliks) en nexyplatform (kosten, AWS 70%) zijn één project Nexy; doel, OnO's, historie en geld blijven bij de eigen id.
export const NEXY=['nexy','nexyplatform'];
// Facilitair geconsolideerd (Henkjan 1 dec 2026: "Kijk naar alle facilitair en kijk hoe we consolideren. Campagne s bij clickmind bijv ?", koos alle drie):
// Clickmind = alles betaald en alle klikken; Distributie = alles organisch (kanalen, Zernio, Videomind, ZICHT); Regie = hnkjn.me, kosten/capaciteit, leerlus, instructies.
// Boeken (Henkjan 1 dec 2026: "consolideren onder boeken"): KDP-boeken en LastingChange (content en Associates) zijn één pill Boeken; eigen doelen blijven.
export const BOEKEN=['kdp','content'];
// Minds (Henkjan 1 dec 2026: "En alle minds ook consolideren ? In een pill ? Maar apart opereren ?"): Clickmind (met campagnes), Mailmind en Videomind in één pill Minds; elk blijft een eigen motor met eigen id, rondes, doel en historie.
// Adsfair (Henkjan 1 dec 2026: "Adsfair komt onder regie . hnkjn.me dus ."): adsfair valt onder Regie.
export const MINDS=['clickmind','campagnes','mailmind','video'],REGIE=['dashboard','kosten','adsfair','henri','administratie']; // Henkjan 1 dec 2026: "Henri komt ook bij regie net als Administratie"
const SAMEN=[{hoofd:'curacao',naam:'Todayin',ids:TODAYIN},{hoofd:'nexy',naam:'Nexy',ids:NEXY},{hoofd:'keuzehulpen',naam:'Keuzehulpen',ids:KEUZEHULPEN},{hoofd:'aisentme',naam:'Gevonden',ids:GEVONDEN},{hoofd:'clickmind',naam:'Minds',ids:MINDS},{hoofd:'dashboard',naam:'Regie',ids:REGIE},{hoofd:'kdp',naam:'Boeken',ids:BOEKEN}];
function samenVoeg(st,{hoofd:hid,naam,ids}){
 const naamVan=id=>(st.projecten||[]).find(p=>p.id===id)?.naam||id;
 const projecten=(st.projecten||[]).filter(p=>p.id===hid||!ids.includes(p.id)).map(p=>p.id===hid?{...p,naam,onderdelen:ids.filter(id=>(st.projecten||[]).some(p=>p.id===id)).map(id=>({id,naam:naamVan(id),pauze:(st.projecten||[]).find(p=>p.id===id)?.pauze||null}))}:p);
 let sturing=st.sturing;
 if(sturing?.rijen){
  const delen=sturing.rijen.filter(r=>ids.includes(r.id)),hoofd=delen.find(r=>r.id===hid);
  if(hoofd){
   const inzet=delen.flatMap(r=>(r.output?.inzet||[]));
   const samen={...hoofd,naam,onderdelen:delen.map(r=>({id:r.id,naam:r.naam,doel:r.doel||null})),output:hoofd.output?{...hoofd.output,inzet}:hoofd.output};
   sturing={...sturing,rijen:sturing.rijen.filter(r=>!ids.includes(r.id)||r.id===hid).map(r=>r.id===hid?samen:r)};
  }
 }
 const vragen=(st.vragen||[]).map(q=>ids.includes(q.project)?{...q,projectNaam:naam}:q);
 return {...st,projecten,sturing,vragen};
}
// Omzet (Henkjan 2 dec 2026): per project per dag [omzet, kosten] in USD uit het kasboek, laatste 62 dagen
function omzetReeks(r){if(!r)return null;const v=new Date(Date.now()-366*864e5).toISOString().slice(0,10),o={};for(const[id,dagen]of Object.entries(r)){for(const[dag,x]of Object.entries(dagen))if(dag>=v&&(x.opbrengst||x.kosten)){(o[id]||(o[id]={}))[dag]=x.posten?[x.opbrengst||0,x.kosten||0,x.posten]:[x.opbrengst||0,x.kosten||0]}}return o}
// Doelfeedback (Henkjan 2 dec 2026: "feedback op doel op basis van geleerde ONOS", "neem totale context die bekend is goed mee . En ook alle andere externe variablen relevant"):
// per project hoe vaak nagemeten acties uitkwamen, en wat uitvoerders over de situatie buiten vonden (uit de situatie bij hun voorstellen).
function doelContext(projecten){const per={},alle={raak:0,mis:0},extern={};for(const p of projecten||[]){const t=per[p.id]={raak:0,mis:0},ex=[];for(const it of p.items||[]){if(it.auto)continue;const u=it.oordeelNu?.uitslag;if(u==='raak'){t.raak++;alle.raak++}else if(u==='mis'){t.mis++;alle.mis++}if(!it.weg&&!it.afgedaan&&it.situatie?.extern)ex.push({t:it.situatie.t||it.t||'',tekst:String(it.situatie.extern).slice(0,400),bronnen:(it.situatie.bronnen||[]).slice(0,3)})}
 ex.sort((a,b)=>String(b.t).localeCompare(String(a.t)));const gezien=new Set();extern[p.id]=ex.filter(x=>{const k=x.tekst.slice(0,60).toLowerCase();if(gezien.has(k))return false;gezien.add(k);return true}).slice(0,3)}
 return{treffers:{per,alle},extern}}
function todayinSamen(st){return SAMEN.reduce(samenVoeg,st);}

// Opschonen (Henkjan 2 dec 2026, koos "Opschonen"): klussen die alleen Claude met jouw toegang kan doen (in jouw Chrome) staan niet meer als losse vragen,
// maar als één bundel met één tik Nu doen: een klaargezette Claude-chat doet ze een voor een en zet elk zelf op klaar.
function claudeBundel(alle){const isKlus=q=>q.kind==='taak'&&q.taak&&!q.parkeer&&(/^Laat Claude dit in jouw Chrome doen/.test(q.vraag||'')||(q.soort==='handeling'&&/^Laat (Claude|het)\b/i.test(q.vraag||'')));
 const kl=alle.filter(isKlus).sort((a,b)=>(Number(b.hefboom)||0)-(Number(a.hefboom)||0)||(b.score||0)-(a.score||0));if(kl.length<2)return alle; // belangrijkste eerst
 const titel=q=>kort(String(q.vraag||'').replace(/^Laat Claude dit in jouw Chrome doen:\s*/,'').replace(/^(Stil akkoord|Geen account kan deze taak doen)[^:]*:\s*/i,''),70);

 // Henkjan 3 dec 2026: "Moet duidelijk zijn welke klus niet nummers maar duidelijke omschrijving": de chat begint met wat er gedaan wordt (ook de chattitel)
 const oms=kl.slice(0,4).map(q=>(q.naam||q.project||'')+': '+kort(titel(q).replace(/^(Blokkade|Lek|Nieuw|Opschalen|Proef):\s*/i,'').split(/:\s/)[0],60)).join('; ')+(kl.length>4?' en nog '+(kl.length-4)+' klussen':'');
 const prompt=oms+'. Doe deze '+kl.length+' klussen van hnkjn.me in mijn eigen ingelogde Chrome met Claude in Chrome, een voor een, de belangrijkste eerst. Lees de opdracht op https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=klussen (Vercel-tool web_fetch_vercel_url). Noem in deze chat elke klus bij zijn omschrijving, nooit bij een nummer. Wachtwoorden, betalingen en definitieve verzendknoppen doe ik zelf: vraag het me hier. Meld elke klus klaar zoals de opdracht zegt.';
 const link='https://claude.ai/new?q='+encodeURIComponent(prompt);
 const b={key:'bundel|claude',kind:'bundel',project:'',naam:'Alle projecten',vraag:'Laat Claude '+kl.length+' klussen doen die jouw ingelogde Chrome nodig hebben',advies:'1) Tik Nu doen. 2) Druk in de chat die opent op versturen. Claude doet ze een voor een en zet elk zelf op klaar.',link,doeLink:link,oplevert:kl.length+' klussen gaan door zonder dat jij ze een voor een opent.',bijJa:kl.length+' klussen gaan door zonder dat jij ze een voor een opent.',bijNee:'Ze blijven liggen tot een chat met Claude in Chrome ze oppakt.',toon:'',soort:'handeling',stilT:'',deadline:'',aanbevolen:'Nu doen',waarom:'Eén tik in plaats van '+kl.length+' losse vragen; de uitvoerders missen alleen jouw ingelogde Chrome.',doel:'Werk in '+[...new Set(kl.map(q=>q.naam))].slice(0,6).join(', ')+' gaat weer door',hefboom:Math.max(...kl.map(q=>Number(q.hefboom)||0))||null,keuzes:['Nu doen'],leeftijd:Math.max(...kl.map(q=>q.leeftijd||0)),parkeer:null,reden:'',score:Math.max(...kl.map(q=>q.score||0))+1,klussen:kl.slice(0,80).map(q=>({taak:q.taak,project:q.project,naam:q.naam,titel:titel(q)}))};
 return alle.filter(q=>!isKlus(q)).concat([b]);}
// Henkjan 3 dec 2026 ("bezig moet harde progressie hebben"): elke gestarte actie krijgt de compacte stand van zijn taak mee (lib/bezig.js taakKort),
// zodat hnkjn.me per actie Werkt nu, Wacht op jou, Vast of Stilgevallen kan tonen met de balk Opgepakt · Gedaan · Live · Gemeten.
function metTaakStand(st,taken){if(!st?.rijen||!taken?.taken)return st;const per=new Map(taken.taken.map(t=>[t.id,t]));
 return{...st,rijen:st.rijen.map(r=>!r.output?.inzet?r:{...r,output:{...r.output,inzet:r.output.inzet.map(x=>{const id=x.startTaak||'';if(!id)return x;const t=per.get(id);return{...x,tk:taakKort(t),...(!t&&x.taakGestopt===id?{tkWeg:true}:{})}})}})}}
export function executiveData(d,profiel=d.coach||nieuw()){
 const nu=ms(d.gemaakt)??Date.now(),p={...nieuw(),...profiel},alle=claudeBundel(vragenVan(d,p,nu)),actiefAlle=alle.filter(q=>!q.parkeer).sort((a,b)=>b.score-a.score),perProject={},actief=actiefAlle.filter(q=>{const k=TODAYIN.includes(q.project)?'curacao':GEVONDEN.includes(q.project)?'aisentme':KEUZEHULPEN.includes(q.project)?'keuzehulpen':NEXY.includes(q.project)?'nexy':(q.project||'-');perProject[k]=(perProject[k]||0)+1;return perProject[k]<=2})/* Henkjan 1 dec 2026: max 2 vragen per project; de rest blijft bewaard en schuift door */,geparkeerd=alle.filter(q=>q.parkeer);
 const vergelijk=s=>norm(s).replace(/\b\d+\b/g,'').replace(/\b(vandaag|morgen|november|nov|december|dec)\b/g,'').replace(/\s+/g,' ').trim();
 const schoon=actief.filter(q=>!q.deadline&&q.soort!=='handeling'&&['chat','taak'].includes(q.kind)).map(q=>{const dubbel=actief.find(x=>x.key!==q.key&&x.project===q.project&&vergelijk(x.vraag)===vergelijk(q.vraag)&&(x.leeftijd??0)<(q.leeftijd??0));return{...q,opruimReden:dubbel?'Lijkt op een nieuwere vraag in dit project.':(q.leeftijd??0)>=p.schoonNa?'Staat '+q.leeftijd+' dagen open. Wil je dit nog aandacht geven?':''}}).filter(q=>q.opruimReden).sort((a,b)=>(b.leeftijd||0)-(a.leeftijd||0)).slice(0,5);
 const projecten=(d.projecten||[]).map(x=>({id:x.id,naam:x.naam,...projectRol(x.id),doel:kort(x.doel,350),nu:x.nu??null,eenheid:kort(x.eenheid,100),gemeten:kort(x.gemeten,220),stand:kort(x.chats?.find(c=>!c.klaar)?.waar||x.chats?.[0]?.waar,400),volgende:kort(x.chats?.find(c=>!c.klaar)?.volgende||x.open?.[0]?.t,300),vragen:actief.filter(q=>q.project===x.id).length,pauze:x.pauze||null,inputmaat:kort(x.inputmaat?.tekst,140)}));
 const eigenWerk=(d.taken?.taken||[]).filter(x=>x.status==='wacht'||x.status==='bezig'),klaar=(d.taken?.taken||[]).filter(x=>x.status==='klaar'&&!x.gesloten&&x.regie!=='outputsturing'&&nu-(ms(x.klaarT||x.t)??0)<864e5).sort((a,b)=>(b.bron==='henkjan')-(a.bron==='henkjan')||String(b.klaarT).localeCompare(String(a.klaarT))).slice(0,8).map(x=>({id:x.id,project:x.project,naam:projecten.find(p=>p.id===x.project)?.naam||x.project,van:x.bron==='henkjan',klaarT:x.klaarT||x.t,vraag:kort(schoneOpdracht(x.tekst),300),antwoord:kortR(x.resultaat),link:veilig(x.link),...(/^Maak NU (een set voorstellen|1 voorstel|3 voorstellen)/.test(String(x.tekst||''))?{gemaakt:planGemaakt(d,x)}:{})}));/* Henkjan 1 dec 2026: digest Net afgerond onder Alles, klikken naar resultaat */
 const recent=new Set((p.berichten||[]).slice(-80).map(m=>m.taak).filter(Boolean));
 const lopendAlle=(d.taken?.taken||[]).filter(t=>['wacht','bezig','jij'].includes(t.status)&&(t.bron==='henkjan'||t.rooster||t.status==='bezig')).sort((a,b)=>String(b.hart||b.pakT||b.t).localeCompare(String(a.hart||a.pakT||a.t)));
 const lopend=lopendAlle.map(t=>({id:t.id,project:t.project||'',status:t.status,door:t.door||'',van:t.bron==='henkjan',opdracht:schoneOpdracht(t.tekst),stap:(t.stappen||[]).slice(-1)[0]||null,tijd:t.hart||t.pakT||t.t})).slice(0,60);
 const opdrachten=Object.fromEntries((d.taken?.taken||[]).filter(t=>effectHerstelStand(t).length||recent.has(t.id)||(t.bron==='henkjan'&&['wacht','bezig','jij'].includes(t.status))||(/^Maak NU een set voorstellen voor project /.test(String(t.tekst||''))&&['wacht','bezig'].includes(t.status))).map(t=>[t.id,opdrachtStand(t,d.opdrachtplannen?.[t.id],d)])); // OPRUIM: het plan voor 100% blijft zichtbaar tot het klaar is
 const tempo=Object.fromEntries(Object.entries(p.tempo||{}).map(([project,request])=>{
  const task=(d.taken?.taken||[]).find(t=>t.id===request.taak&&t.project===project);
  return [project,tempoMetTaak(request,task)];
 }));
 const kdp=projecten.find(x=>x.id==='kdp'),geld=(d.geld?.perMunt||[]).flatMap(m=>(m.projecten||[]).map(x=>({...x,munt:m.munt}))),verdienend=geld.filter(x=>x.opbrengst>0).sort((a,b)=>b.opbrengst-a.opbrengst),dekking=d.output?.tot;
 const feedback=[
 {titel:'Geef richting, laat uitvoeren',tekst:eigenWerk.length+' opdrachten staan bij de uitvoerders. Mijn advies: beslis alleen wat het werk vrijmaakt. Begin met één keuze; daarna laat ik de volgende zien.'},
 ...(kdp?.doel?[{titel:'Koppel werk aan een meetbare uitkomst',tekst:'KDP heeft dit doel: '+kdp.doel+' Laat nieuwe ideeën concurreren op verwachte bijdrage aan zo’n uitkomst, inclusief tijd en kosten.'}]:[]),
 ...(verdienend.length?[{titel:'Begin bij aantoonbare opbrengst',tekst:verdienend[0].naam+': '+new Intl.NumberFormat('nl-NL',{style:'currency',currency:verdienend[0].munt}).format(verdienend[0].opbrengst)+' opbrengst en '+new Intl.NumberFormat('nl-NL',{style:'currency',currency:verdienend[0].munt}).format(verdienend[0].kosten)+' kosten geboekt in zeven dagen. Dit is geen volledige winstcontrole. Toets eerst een verbetering van de marge of verkoop in een route die al opbrengst toont.'}]:[]),
 ...(dekking?[{titel:'Vraag bewijs na het maken',tekst:(dekking.raak+dekking.mis)+' van '+dekking.gemaakt+' wijzigingen zijn beoordeeld; '+dekking.open+' staan nog open, vaak met een latere beoordelingsdatum. Laat proeven op hun afgesproken datum toetsen voordat je een winnaar opschaalt.'}]:[]),
 {titel:'Maak ruimte om af te maken',tekst:schoon.length?schoon.length+' oude vragen komen in aanmerking om samen te parkeren. Ze blijven terug te vinden; niets wordt automatisch geschrapt.':'Ik stel opruimen voor zodra vragen '+p.schoonNa+' dagen blijven liggen. Een deadline of persoonlijke handeling behandel ik apart.'}];
 const patronen=Object.entries(p.project).filter(([,v])=>(v.later||0)>=3).map(([id,v])=>({project:id,tekst:'Je zette werk voor '+(projecten.find(x=>x.id===id)?.naam||id)+' '+v.later+' keer op later. Wil je de focus bijstellen?'}));
 const geldStand=(d.geld?.perMunt||[]).map(m=>({munt:m.munt,totaal:m.totaal,dagen:(m.dagen||[]).slice(0,1),projecten:(m.projecten||[]).map(x=>({id:x.id,naam:x.naam,kosten:x.kosten,opbrengst:x.opbrengst,saldo:x.saldo}))}));
 let lesToets=null;try{lesToets=lesToetsen(d.output?.projecten||[])}catch{}
 const takenById=new Map((d.taken?.taken||[]).map(x=>[x.id,x])),radar={};for(const[id,st]of Object.entries(d.radar||{}))radar[id]={...st,vondsten:(st.vondsten||[]).map(v=>{const t=v.taak&&takenById.get(v.taak);return t?{...v,taakStatus:t.status,taakT:t.t||'',taakResultaat:String(t.resultaat||'').slice(0,200),taakReden:t.status==='jij'?String(t.reden||t.resultaat||'').replace(/\s+/g,' ').slice(0,200):'',taakLink:t.link||''}:v})};
 // Regie → Opgeruimd (Henkjan 2 dec 2026: "daar staan dan per project alle opgeruimde ONOs"): laatste 30 dagen, met reden en Terugzetten
 const opgeruimd=[];for(const r of d.sturing?.rijen||[])for(const x of r.output?.inzet||[])if(x.sturing?.wens==='opruimen'&&Date.parse(x.sturing.t||0)>nu-30*864e5)opgeruimd.push({project:x.project||r.id,ref:x.ref,titel:String(x.titel||x.wat||'').replace(/\s+/g,' ').slice(0,140),reden:String(x.sturing.reden||'').slice(0,300),soort:x.sturing.soort||'',t:x.sturing.t||'',door:x.sturing.door||''});
 opgeruimd.sort((a,b)=>String(b.t).localeCompare(String(a.t)));
 let dc={treffers:null,extern:{}};try{dc=doelContext(d.output?.projecten||[])}catch{}
 // RUST (Henkjan 4 dec 2026): per project wat op de plank ligt en welke toegang ontbreekt, in gewone woorden (focusRonde in lib/taken.js)
 const toegangNaam=c=>{const m=/^repo:(?:[^/]+\/)?(.+)$/.exec(c);if(m)return 'code van '+({mylevel:'MyLevel',taniakross:'de Tania Kross-site','simpele-site':'de Tania Kross-site',nexy:'Nexy',demandradar:'DemandRadar','propellerads-mcp':'de PropellerAds-koppeling','sharedby-codebase':'sharedby','goonfree-app':'GoonFree',todayin:'Todayin','project:curacao':'Curaçao Day','project:kadoly':'Kadoly','project:demandradar':'DemandRadar','checkout/netwerk':'het netwerk'}[m[1]]||m[1]);return ({'connector:zernio':'Zernio','google-ads':'Google Ads',paddle:'Paddle','shopify-admin':'Shopify','ai-gateway-credit':'AI-tegoed','kadoly-winkel':'de Kadoly-winkel','browser:app-store-connect':'App Store Connect'}[c])||c.replace(/^connector:/,'')};
 const plank={};for(const t of (d.taken?.taken||[]))if(t.status==='later'){const p=(plank[t.project||'dashboard']||={n:0,toegang:{}});p.n++;if(t.plankReden==='toegang'){const eigen=benodigdeCapabilities(t).filter(c=>!/^(dashboard|browser(:publiek)?)$/.test(c)),acc=d.taken?.accounts||{},alleT=d.taken?.taken||[];const mist=eigen.filter(c=>!kanOoit({capabilities:[c]},acc,alleT,nu));for(const n of new Set((mist.length?mist:eigen.slice(0,1)).map(toegangNaam))){p.toegang[n]=(p.toegang[n]||0)+1}}}
 // HEFBOOMMOTOR (lib/hefboom.js): de rij over alle projecten, per actie de zin voor de regel Hefboom
 let hefboom=null;try{if(d.hefboom){hefboom={lopend:d.hefboom.lopend,max:d.hefboom.max,groei:d.hefboom.groei||null,uitkomst:d.hefboom.volgendeUitkomst||null,terugblik:d.hefboom.terugblik||null,rangtoets:d.hefboom.rangtoets||null,verkenPlekken:d.hefboom.verkenPlekken||1,geweigerd:d.hefboom.geweigerd||{},rij:d.hefboom.rij.slice(0,12).map(i=>({project:i.project,ref:i.ref,titel:i.titel,lopend:i.lopend,wachtOp:i.wachtOp})),per:Object.fromEntries(d.hefboom.rij.map(i=>[i.project+'|'+i.ref,hefboomTekst?hefboomTekst(i):'']))}}}catch{}
 // INTAKE-POORT (Henkjan 4 dec 2026, "Ja"): per project één zin wat nog ontbreekt om goed in hnkjn.me te staan
 const intake={};try{for(const [id,{mis}] of Object.entries(intakeAlles(d,Date.now())))intake[id]=intakeZin(mis)}catch{}
 let uitvoerders='';try{uitvoerders=uitvoerderZin(d.taken?.accounts||{},d.taken?.taken||[],Date.now())}catch{}
 return todayinSamen({hefboom,intake,uitvoerders,plank,bouw:String(process.env.VERCEL_GIT_COMMIT_SHA||'').slice(0,12),todayinNight:d.todayinNight||null,seizoen:d.seizoen||{},radar,sensecheck:d.sensecheck||null,journeyLearning:d.journeyLearning||null,mailContacten:d.mailContacten||null,radarLaatst:d.radarLaatst||null,opruimLaatst:d.opruimLaatst||null,opgeruimd:opgeruimd.slice(0,300),lesToets,treffers:dc.treffers,extern:dc.extern,omzet:omzetReeks(d.vol?.reeks),gemaakt:d.gemaakt,kanalenKaart:d.kanalenKaart||null,verkeerOverzicht:d.verkeerOverzicht||null,capaciteit:d.capaciteit||null,geld:geldStand,opdrachten,sturing:metKans(metUitkomst(metTaakStand(d.sturing?{...d.sturing,rijen:d.sturing.rijen.map(r=>({...r,...projectRol(r.id)}))}:maakSturing(d),d.taken),nu),d.hefboom?.perRef,nu),facilitaireDiensten:FACILITAIRE_DIENSTEN,dag:new Intl.DateTimeFormat('nl-NL',{timeZone:'America/Curacao',weekday:'long',day:'numeric',month:'long'}).format(new Date(nu)),groet:Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Curacao',hour:'numeric',hourCycle:'h23'}).format(new Date(nu)))<12?'Goedemorgen, Henkjan.':'Goedemiddag, Henkjan.',vragen:actief,geparkeerd,lopend,archief:(d.archief||[]).map(a=>({id:a.id,naam:a.naam,sinds:a.sinds||''})),schoon,urgent:actief.filter(q=>q.deadline||(q.stilT&&ms(q.stilT)-nu<86400000)).length,feedback,projecten,klaar,werk:{wacht:eigenWerk.filter(x=>x.status==='wacht').length,bezig:eigenWerk.filter(x=>x.status==='bezig').length},geheugen:{focus:p.focus,detail:p.detail,schoonNa:p.schoonNa,keuzes:p.events.length,patronen,tempo},berichten:p.berichten.slice(-80),leren:'Ik onthoud je expliciete keuzes, uitstel en correcties. Stilte is geen afwijzing. Dit verandert je doelen of mandaten niet.'});
}
async function vindVraag(kv,key,nu){
 const{leesTaken}=await import('./taken.js'),s=await leesTaken(kv,nu),c=await hash(kv,CHATS);
 for(const x of s.taken)if(x.status==='jij'){const q={...x,kind:'taak',project:x.project,taak:x.id,vraag:x.vraag||x.tekst};if(vraagSleutel(q)===key)return q}
 for(const[k,v]of Object.entries(c)){if(v.klaar||!Array.isArray(v.wacht))continue;const i=k.indexOf('|');if(i<1)continue;for(const w of v.wacht){const q={...(v.meta?.[w]||{}),kind:'chat',project:k.slice(0,i),chat:k.slice(i+1),vraag:w};if(vraagSleutel(q)===key)return q}}
 return null;
}
export async function coachActie(kv,o,wie,nu=Date.now(),opt={}){
 if(opt.henkjan!==true)return{ok:false,fout:'Alleen Henkjan kan zijn coach vanuit zijn ingelogde dashboard sturen.'};
 if(o.actie==='todayin'){const N=await import('./todayin-redactieregie.js');return N.stuurTodayinNacht(o,{...opt,nu});}
 if(o.actie==='output'){const O=await import('./output-regie.js');return O.stuurOutput(kv,o,wie,nu,opt);}
 if(o.actie==='planinput'){const {stuurPlaninput}=await import('./opdrachtplan.js');return stuurPlaninput(kv,o.id,o.tekst)}
 if(o.actie==='ux'){
  const project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30),soort=String(o.soort||'');
  if(!project||!['projectkeuze','weergave','bijsturing-proef'].includes(soort))return{ok:false,fout:'Onbekende UX-waarneming.'};
  const {bewaarLeerfeit}=await import('./doelo-geheugen.js');const leeropslag=await bewaarLeerfeit(kv,project,'ux',{soort,context:o.context||{}},wie,nu);
  return{ok:leeropslag.ok,geenStand:true,leeropslag,...(!leeropslag.ok?{fout:leeropslag.fout}:{}),bericht:'UX-keuze opgeslagen; geen doel, voorkeur, budget of uitvoering gewijzigd.'};
 }
 const token=crypto.randomBytes(12).toString('hex'),slot=await kv.raw(['SET',LOCK,token,'NX','EX','20']).catch(()=>null);
 if(!slot)return{ok:false,fout:'Je vorige keuze wordt nog opgeslagen. Probeer het zo nog eens.'};
 try{
  const p=await leesCoach(kv,true),{zetTaken}=await import('./taken.js');let bericht='',resultaat=null,project='';const actie=String(o.actie||'');
  if(actie==='focus'){project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);p.focus=project;bericht=project?'Ik geef dit project voorrang bij niet-dringende keuzes. Je andere doelen blijven staan.':'Ik kijk weer naar alle projecten.'}
  else if(actie==='detail'){p.detail=o.waarde==='uitgebreid'?'uitgebreid':'kort';bericht=p.detail==='kort'?'Ik houd mijn advies kort. Details kun je altijd openklappen.':'Ik geef je meer onderbouwing bij mijn advies.'}
  else if(actie==='schoonritme'){p.schoonNa=Math.max(2,Math.min(14,Number(o.dagen)||3));bericht='Na '+p.schoonNa+' dagen stel ik voor om aandacht vragend werk samen op te ruimen. Ik schrap niets zelf.'}
  else if(['parkeer','hervat','antwoord'].includes(actie)){
   const q=await vindVraag(kv,String(o.key||''),nu);if(!q)return{ok:false,fout:'Deze vraag is inmiddels veranderd of afgehandeld. Ik haal de actuele stand op.',vernieuw:true};project=q.project;const key=vraagSleutel(q);
   if(actie==='parkeer'){
    const uren=Math.max(1,Math.min(24*30,Number(o.uren)||24)),tot=nu+uren*3600000,hard=q.uiterlijk?ms(/^\d{4}-\d{2}-\d{2}$/.test(q.uiterlijk)?q.uiterlijk+'T23:59:59-04:00':q.uiterlijk):null;
    if(hard!=null&&hard<=tot)return{ok:false,fout:'Dit gaat voorbij de bekende deadline. Beslis nu of kies een korter uitstel.'};
    p.parkeer[key]={t:new Date(nu).toISOString(),tot:new Date(tot).toISOString(),project,vraag:kort(q.vraag,350)};bericht='Geparkeerd. Bij je terugkomst vraag ik of dit nog nodig is. Tot je het weer oppakt, volgt hieruit geen stil akkoord.';
   }else if(actie==='hervat'){
    delete p.parkeer[key];
    if(q.soort==='stil'){if(q.kind==='taak'){const a=await hash(kv,'mm:dash:taken'),x=a[q.taak];if(x){x.stilT=new Date(nu+86400000).toISOString();await kv.raw(['HSET','mm:dash:taken',x.id,JSON.stringify(x)])}}else{const a=await hash(kv,CHATS),k=q.project+'|'+q.chat,x=a[k];if(x?.meta?.[q.vraag]){x.meta[q.vraag].stilT=new Date(nu+86400000).toISOString();await kv.raw(['HSET',CHATS,k,JSON.stringify(x)])}}}
    bericht='Deze vraag staat weer klaar. Bekijk het voorstel en beslis wanneer je er klaar voor bent.';
   }else{
    const tekst=kort(o.tekst);if(tekst.length<2)return{ok:false,fout:'Geef je antwoord in een paar woorden.'};
    resultaat=await zetTaken(kv,{antwoord:q.kind==='taak'?{id:q.taak,tekst}:{project:q.project,chat:q.chat,vraag:q.vraag,tekst}},wie,nu,opt);
    if(!resultaat.ok)return resultaat;delete p.parkeer[key];bericht=/^nee\b/i.test(tekst)?'Je nee is opgeslagen.':'Je antwoord is opgeslagen. De uitvoerder krijgt de vervolgstap; uitvoering is nog niet afgerond.';
   }
  }else if(actie==='tempo'){
   project=String(o.project||'');if(!/^[a-z][a-z0-9-]{0,29}$/.test(project)||!['output','lek'].includes(o.werk)||![0.5,1,2].includes(o.factor))return{ok:false,fout:'Kies een project en een geldig werktempo.'};
   let afspraak;try{const a=await kv.raw(['HGET','mm:projectregie:afspraken:v1',project]);afspraak=typeof a==='string'?JSON.parse(a):a}catch{}
   if(!afspraak||afspraak.doelversie!==o.doelversie)return{ok:false,fout:'De projectafspraak is veranderd. Werk eerst de stand bij.',vernieuw:true};
   p.tempo=p.tempo||{};const vorig=p.tempo[project]||{},wens={outputFactor:vorig.doelversie===o.doelversie?(vorig.outputFactor||1):1,lekFactor:vorig.doelversie===o.doelversie?(vorig.lekFactor||1):1};wens[o.werk==='output'?'outputFactor':'lekFactor']=o.factor;
   const tekst='Pas de inzet voor '+project+' aan: output '+wens.outputFactor+'×, tempo lekherstel '+wens.lekFactor+'×. Dit is Henkjans tempokeuze voor doelversie '+o.doelversie+'. Behoud de outcome, bestaande rondes, budgetten en stopcontroles. Toets capaciteit/kosten en de beperkende stap, pas daarna concrete aantallen/volgorde/tijden in projectregie.dagplan aan en meld bewijs van uitvoering. Minder tempo pauzeert nooit veiligheids- of budgetbewaking. Geen nieuwe campagne, mailtoestemming of gegarandeerde resultaatvermenigvuldiging.';
   const stand=await (await import('./taken.js')).leesTaken(kv,nu),open=stand.taken.find(x=>x.project===project&&x.regie==='tempo'&&['wacht','bezig','jij'].includes(x.status));
   if(open){open.tekst=tekst;open.bijsturing={...wens,doelversie:o.doelversie,t:new Date(nu).toISOString()};await kv.raw(['HSET','mm:dash:taken',open.id,JSON.stringify(open)]);resultaat={ok:true,taak:open.id};}
   else{resultaat=await zetTaken(kv,{taak:{tekst,project}},wie,nu,opt);if(!resultaat.ok)return resultaat;const a=await kv.raw(['HGET','mm:dash:taken',resultaat.taak]),x=typeof a==='string'?JSON.parse(a):a;x.regie='tempo';x.bijsturing={...wens,doelversie:o.doelversie};await kv.raw(['HSET','mm:dash:taken',x.id,JSON.stringify(x)]);}
   p.tempo[project]={...wens,wijzigingen:{...(vorig.doelversie===o.doelversie?vorig.wijzigingen:{}),[o.werk]:new Date(nu).toISOString()},taak:resultaat.taak,doelversie:o.doelversie,t:new Date(nu).toISOString(),status:'aangevraagd'};
   bericht='Gewenst tempo opgeslagen. De uitvoerder toetst capaciteit en past de inzet aan binnen je bestaande budget. Dit is nog geen geleverd werk.';
  }else if(actie==='bericht'){
   let tekst=kort(o.tekst,800);if(tekst.length<2&&!o.beeld)return{ok:false,fout:'Typ je vraag of opdracht.'};if(!tekst)tekst='Zie screenshot.';project=String(o.project||p.focus||'').replace(/[^a-z0-9-]/g,'').slice(0,30)||'dashboard';
   const {selecties}=await leesChatFocus(kv,o.focus&&typeof o.focus==='object'?o.focus:{selecties:o.selecties});
   const berichtOpt=selecties.length?{...opt,chatSelecties:selecties}:opt;
   // Screenshot geplakt of gesleept in de chat (Henkjan 1 dec 2026): JPEG bewaren (30 dagen) en de link bij de opdracht zetten
   let beeld='';if(o.beeld){const b=String(o.beeld);if(b.length>1400000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(b))return{ok:false,fout:'De screenshot kon niet worden gelezen. Plak hem opnieuw.'};const id=crypto.randomBytes(8).toString('hex');await kv.raw(['SET','mm:dash:beeld:'+id,b,'EX',String(30*86400)]);beeld='https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=beeld&id='+id}
   // Tussendoor bijsturen (Henkjan 1 dec 2026, zoals in een Claude-chat): een bericht bij een lopende opdracht gaat als aanwijzing naar die taak, geen nieuwe taak
   if(o.bij){const T=await import('./taken.js'),stand=await T.leesTaken(kv,nu),x=stand.taken.find(y=>y.id===String(o.bij)&&['wacht','bezig','jij'].includes(y.status));
    if(x){x.aanwijzingen=(x.aanwijzingen||[]).concat([{t:new Date(nu).toISOString(),tekst,...(beeld?{beeld}:{}),...(selecties.length?{selecties}:{})}]).slice(-20);await kv.raw(['HSET','mm:dash:taken',x.id,JSON.stringify(x)]);
     await T.zetTaken(kv,{instructie:{tekst,project:x.project||project,chat:'hnkjn.me aanwijzing'}},wie,nu).catch(()=>null);
     bericht=x.status==='bezig'?'Aanwijzing doorgegeven aan '+({'claude-1':'Claude 1','claude-2':'Claude 2',chatgpt:'ChatGPT'}[x.door]||'de uitvoerder')+'; hij leest hem bij zijn volgende stap.':'Aanwijzing toegevoegd; de uitvoerder krijgt hem mee bij het oppakken.';
     p.berichten.push({rol:'jij',tekst,project:x.project||project,taak:x.id,aanwijzing:true,...(beeld?{beeld}:{}),...(selecties.length?{selecties}:{}),t:new Date(nu).toISOString()});p.berichten=p.berichten.slice(-120);resultaat={ok:true,taak:x.id,aanwijzing:true};project=x.project||project;
     p.events.push({actie,project,t:new Date(nu).toISOString()});p.events=p.events.slice(-120);p.bijgewerkt=new Date(nu).toISOString();await kv.set(COACH_KEY,p);
     return{ok:true,bericht,taak:x.id,aanwijzing:true};}
   }
   const schoon=tekst; // wat Henkjan typte, zonder link: zo staat het in de chat, de screenshot als beeld erbij
   if(beeld)tekst=kort(tekst+' | Screenshot: '+beeld,1000);
   // Henkjan 2 dec 2026: "als iets geen ono is zoals UX irritatie of bug gewoon meteen oplossen": een screenshot, bug of UX-irritatie wordt een herstel, geen OnO met plan en voorspelling
   const fix=o.soort==='nono'||(o.soort!=='ono'&&(!!beeld||/\b(weghalen|haal .{1,40} weg|verplaats|groter|kleiner|lettertype|letter|kleur|pills?|icoon|icoontje|typfout|spelfout|opruimen|bug|fout|foutmelding|werkt niet|doet het niet|kapot|is stuk|irritant|irritatie|ux|knop|veld|scherm|overlapt|overlap|verdwijnt|valt weg|te groot|te klein|onleesbaar|lelijk|hangt|laadt niet|niet zichtbaar|klopt niet)\b/i.test(schoon)));
   // Henkjan 1 dec 2026: chat op hnkjn.me staat altijd in OnO-stand: elk bericht wordt een OnO met voorspelling, gerankt op hefboom en uitgevoerd binnen mandaat. Zonder project = hnkjn.me zelf (project dashboard).
   const onoTekst='OnO-OPDRACHT VAN HENKJAN VIA HNKJN.ME: "'+tekst+'". Eerst indelen (Henkjan 2 dec 2026: OnO of NoNo): is dit iets wat gewoon meteen moet gebeuren zonder eigen meetbare outcome (bug, UX, kleine wijziging, opruimen, instelling), dan is het een NoNo: zet bij je eerste stap "nono":true, maak geen OnO, geen plan en geen voorspelling en doe het meteen. Anders: Werkwijze (zes OnO-regels, '+'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=onoprotocol): 0) Lees eerst hooguit 3 lessen: https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=onolessen&project='+project+' en noem in je voorspelling welke je toepast. 0b) Breng de situatie binnen en buiten in beeld en zet facilitair in (werkwijze c1: "situatie" en "facilitair" bij elk voorstel). 1) Formuleer dit als OnO: concrete output, soort (blokkade/lek/opschalen/nieuw), voorspelling met getal, eenheid en toekomstig meetmoment. 2) Registreer hem in project '+project+' (outputregie actie voorspel) zodat hij op hnkjn.me staat. 3) Rank op hefboom tegen de open OnO\'s van dit project. 4) Binnen mandaat en bovenaan: voer meteen uit; anders zet hem in de rij en meld waarom. Titel in gewone taal: zonder het woord OnO en zonder codes. 5) Meld in deze taak in gewone taal wat je deed, wat het oplevert en de link. Gaat het bericht over hoe hnkjn.me eruitziet of werkt (overzicht boven de chat, kanalenoverzicht, pills, kopjes, wat weg of erbij moet): dat is werk aan hnkjn.me zelf en geldt voor alle projecten gelijk; maak er GEEN OnO van en registreer niets (Henkjan 2 dec 2026: \"Als echt geen ono dan geen ono van maken bijv ux wijziging voor hnkjn.me gewoon doorvoeren meteen\"), sla stap 0 tot 3 over en voer meteen door: pas henkjandekrijger-glitch/hjdk-api aan (lib/executive-client.js projectStatus voor het overzicht, lib/kanalen-kaart.js, lib/executive-ui.js), test, push, zet de wens als regel in CLAUDE.md en meld klaar met de live link (taakzet link) en een vraag met pills Houden (aanbevolen), Terugdraaien en Aanpassen, zodat hij het resultaat ziet en meteen kan kiezen. Vraagt hij dit project te archiveren: zet {"project":"'+project+'","archief":true} (alles stil, niets weg).'+(project==='dashboard'?' Gaat het over hnkjn.me zelf: pas de code in henkjandekrijger-glitch/hjdk-api aan (lib/executive-ui.js, lib/regie-vandaag.js e.d.), test, push en geef de live link.':'');
   if(o.bijsturing?.bron==='ono-bord'&&o.doelversie){
    const a=await kv.raw(['HGET','mm:projectregie:afspraken:v1',project]),afspraak=typeof a==='string'?JSON.parse(a):a;
    if(afspraak&&afspraak.doelversie!==o.doelversie)return{ok:false,vernieuw:true,fout:'Het doel is intussen gewijzigd. Sluit het voorstel en werk de stand bij.'};
   }
   if(!o.vervolg){const T=await import('./taken.js'),stand=await T.leesTaken(kv,nu),bestaand=stand.taken.find(x=>['wacht','bezig','jij'].includes(x.status)&&x.project===project&&(x.tekst===tekst||x.tekst===onoTekst));if(bestaand)return{ok:true,taak:bestaand.id,bericht:'Deze opdracht staat al bij je uitvoerders. Ik maak geen dubbele taak.'}}
   const fixTekst='NONO VAN HENKJAN VIA HNKJN.ME (geen OnO, gewoon meteen doen): "'+tekst+'". Dit is een NoNo: een bug, UX-irritatie of -wens, of iets wat gewoon moet gebeuren zonder eigen meetbare outcome'+(beeld?' (bekijk eerst de screenshot op de link)':'')+'. Henkjan 2 dec 2026: "als iets geen ono is zoals UX irritatie of bug gewoon meteen oplossen". Maak GEEN OnO, GEEN plan (geen taakzet plan) en GEEN voorspelling. Blijkt het toch werk dat een projectdoel moet laten bewegen, zet dan bij je eerste stap "nono":false en werk als OnO. Zoek de oorzaak en los het meteen op: gaat het om hnkjn.me, pas henkjandekrijger-glitch/hjdk-api aan (lib/executive-client.js, lib/executive-ui.js, lib/executive.js e.d.), draai de tests, push en controleer live; gaat het om een ander project, los het daar op binnen mandaat. Meld elke stap met deel en klaarMin, en meld klaar met in één zin wat er mis was en wat je deed, plus de live link (taakzet link). Is een UX-keuze echt een smaakvraag, voer de beste versie door en zet een vraag met pills Houden (aanbevolen), Terugdraaien en Aanpassen. Zet een nieuwe vaste wens als regel in CLAUDE.md.';
   resultaat=o.vervolg?await zetTaken(kv,{vervolg:{id:kort(o.vervolg,20),tekst}},wie,nu,berichtOpt):await zetTaken(kv,{taak:{tekst:fix?fixTekst:onoTekst,project}},wie,nu,berichtOpt);if(!resultaat.ok)return resultaat;
   if(fix&&resultaat.taak&&!o.vervolg){const a=await kv.raw(['HGET','mm:dash:taken',resultaat.taak]),x=typeof a==='string'?JSON.parse(a):a;if(x){x.fix=true;await kv.raw(['HSET','mm:dash:taken',x.id,JSON.stringify(x)])}resultaat.fix=true}
   if(resultaat.taak){const T0=await import('./taken.js');await ghDispatch(resultaat.taak,project,T0.kiesModel({tekst:fix?fixTekst:onoTekst}))}
   bericht=fix?'Ik los het meteen op.':'Ontvangen.';
  p.berichten.push({rol:'jij',tekst:schoon,project,taak:resultaat.taak||'',...(beeld?{beeld}:{}),...(selecties.length?{selecties}:{}),t:new Date(nu).toISOString()},{rol:'coach',tekst:bericht,project,taak:resultaat.taak||'',t:new Date(nu).toISOString()});p.berichten=p.berichten.slice(-120);
  }else if(actie==='doel'){ // Henkjan 2 dec 2026: "Ik moet makkelijk doel kunnen wijzigen."
   const R=await import('./outcome-regie.js');const u=await R.wijzigDoel(kv,o,nu,opt);if(!u.ok)return u;project=String(o.project||'');bericht=u.bericht;
  }else if(actie==='herhaal'){ // Henkjan 2 dec 2026: herhalen instellen met pills (Eenmalig, Dagelijks, Wekelijks, Maandelijks)
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const R=await import('./output-regie.js');const u=await R.zetHerhaal(kv,project,String(o.ref||''),String(o.ritme||''),nu);if(!u.ok)return u;bericht=u.bericht;
  }else if(actie==='voorstellen'){ // Henkjan 2 dec 2026: "Ik moet hier knop hebben welke voorstellen ik wil generen pills dus . Maak ze intelligent ."
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const richting=kort(o.richting,80),ctx=kort(o.context,600);if(!project||!richting)return{ok:false,fout:'Kies een richting.'};
   // Henkjan 2 dec 2026: "Als dit ergens staat moet je ook kunnen vragen om een 100% ONO of een set voor 100% ONOS !"
   // Stuurscherm (Henkjan 3 dec 2026): voorstellen zonder voorspelling komen niet bij hem; één tik laat ze alsnog voorspellen
   if(o.vorm==='voorspel'){const T0=await import('./taken.js');const kop0='Maak NU een voorspelling voor de open voorstellen van project '+project+' die er geen hebben';const st1=await T0.leesTaken(kv,nu).catch(()=>({taken:[]}));const al1=(st1.taken||[]).find(t=>['wacht','bezig'].includes(t.status)&&String(t.tekst||'').startsWith(kop0));
    if(al1){resultaat={taak:al1.id};bericht='Loopt al: de voorspellingen worden gemaakt.'}else{const u1=await T0.zetTaken(kv,{taak:{tekst:kop0+' (Henkjan vroeg op hnkjn.me: "Laat voorspellen"). Lees de voorstellen met vorm=bij&project='+project+'. Geef elk een eerlijke voorspelling in de eenheid van het doel, met marge, meetdatum vóór de doeldatum en onderbouwing (outputregie actie voorspel), en lees eerst hooguit 3 lessen (vorm=onolessen). Kan een voorstel niet eerlijk voorspeld worden of helpt het het doel niet, verwijder het dan met reden. Maak geen nieuwe voorstellen. Meld klaar met hoeveel er voorspeld en hoeveel verwijderd zijn en de link https://hnkjn.me .',project,van:'henkjan'}},'Henkjan',nu);if(!u1.ok)return u1;try{if(u1.taak)await ghDispatch(u1.taak,project,T0.kiesModel({tekst:kop0+' voorspelling'}))}catch{}resultaat={taak:u1.taak};bericht='De voorspellingen worden gemaakt. Daarna staan de voorstellen onder Beslis.'}
   }else{
   const vorm=o.vorm==='een100'||o.vorm==='set100'?o.vorm:'',honderd=vorm?(vorm==='een100'?'Maak NU 1 voorstel voor project '+project+' dat alleen al het hele gat dicht':'Maak NU een set voorstellen voor project '+project+' die samen het hele gat dichten')+' (Henkjan vroeg op hnkjn.me: "'+richting+'"). '+(ctx?'Stand: '+ctx+' ':'')+'Lees eerst de hele hefboomcontext: https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=hefboomcontext&project='+project+' (doel en gat, knelpunt, echte mensen per kanaal, geld, alles wat hier en elders gemeten is, de rij, wat vastzit, wat Henkjan zei, de grenzen en de formule). Volg de werkwijze onderaan: minstens 10 kandidaten, reken voor elk de hefboom uit, kies de set met de hoogste hefboom (Henkjan 4 dec 2026: "We moeten echt met alle context die we hebben vinden wat max leverage is voor project"). De voorspelling blijft eerlijk: haalt het binnen de mandaten en geldgrenzen geen 100%, maak dan het grootste wat wel kan, zeg in de onderbouwing hoeveel procent dat dicht en wat er extra nodig is (geld boven de grenzen, mail naar mensen of nieuw publiek = jaNodig, wacht op zijn Start). ':'';
   const T=await import('./taken.js');const tekst=(honderd||'Maak NU 3 voorstellen voor project '+project+' in de richting die Henkjan koos op hnkjn.me: "'+richting+'". '+(ctx?'Context: '+ctx+' ':'')+'Lees eerst de hele hefboomcontext (https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=hefboomcontext&project='+project+') en reken voor elke kandidaat de hefboom uit zoals daar staat. ')+'Volg de ronde ono-voorstellen stap 2 (https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=ronde&naam=ono-voorstellen): situatie binnen en buiten met bron, les met onderzoek en 2 bronnen, facilitair, werkMinuten en een voorspelling in de eenheid van het doel met marge en meetdatum vóór de doeldatum. Grootste hefboom eerst, binnen de mandaten. Geen dubbel met open voorstellen. Meld klaar met de titels en de link https://hnkjn.me .';
   const kop=honderd?honderd.slice(0,honderd.indexOf(' (Henkjan vroeg')):'Maak NU 3 voorstellen voor project '+project+' in de richting die Henkjan koos op hnkjn.me: "'+richting+'"',st0=await T.leesTaken(kv,nu).catch(()=>({taken:[]})),al=(st0.taken||[]).find(t=>['wacht','bezig'].includes(t.status)&&String(t.tekst||'').startsWith(kop)); // dezelfde richting loopt al: geen tweede opdracht
   if(al){resultaat={taak:al.id};bericht='Loopt al: '+richting+'. De voorstellen verschijnen hier onder Voorstellen.'}else{
   const u=await T.zetTaken(kv,{taak:{tekst,project,van:'henkjan'}},'Henkjan',nu);if(!u.ok)return u;try{if(u.taak)await ghDispatch(u.taak,project,T.kiesModel({tekst}))}catch{}resultaat={taak:u.taak};bericht='Voorstellen worden gemaakt: '+richting+'. Ze verschijnen hier onder Voorstellen.'}
   }
  }else if(actie==='aanwijs'){ // Henkjan 3 dec 2026: een aangewezen kader gaat met context naar Claude of ChatGPT; Claude leest het via ?vorm=aanwijs&id=
   const id=String(o.id||'');if(!/^[a-z0-9]{8,16}$/.test(id))return{ok:false,fout:'Geen geldig kader.'};
   const schoon=(x,n)=>String(x||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
   const beeld=typeof o.beeld==='string'&&o.beeld.length<1600000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.beeld)?o.beeld:'';
   const kaders=(Array.isArray(o.kaders)?o.kaders:[]).slice(0,8).map(k=>({titel:schoon(k&&k.titel,140),tekst:schoon(k&&k.tekst,1500),ref:/^(output:[a-z0-9]{4,16}|plan:\d{4}-\d{2}-\d{2}:[a-z0-9-]{2,48})$/.test(String(k&&k.ref||''))?k.ref:'',type:schoon(k&&k.type,20)}));
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,40)||'dashboard';
   await kv.set('mm:aanwijs:'+id,{id,t:new Date(nu).toISOString(),project,naar:o.naar==='chatgpt'?'chatgpt':'claude',vraag:schoon(o.vraag,800),kaders,beeld},{ex:7*86400});
   resultaat={id};bericht='Kader klaargezet.';
  }else if(actie==='pauze'||actie==='hervat'){ // Henkjan 3 dec 2026: acties even op pauze en met één tik weer terug
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const m=/^output:([a-z0-9]{4,16})$/.exec(String(o.ref||''));if(!project||!m)return{ok:false,fout:'Kies een actie.'};
   const O=await import('./output.js');const u=await O.zetOutput(kv,project,{id:m[1],pauze:actie==='pauze'?'Gepauzeerd door Henkjan':false},'Henkjan');if(!u.ok)return u;
   if(actie==='hervat'){const s2=await O.startVoorstellen(kv,{project,id:m[1],wie:'Henkjan'}).catch(()=>null);bericht=s2?.gestart?.length?'Weer bezig. Een uitvoerder pakt het binnen een minuut op.':'Weer terug in de lijst.'}else bericht='Gepauzeerd. Alles wat eraan hing is gestopt.';
  }else if(actie==='start'){ // Henkjan 2 dec 2026: "Ik moet ook meteen kunnen activeren van voorstel": Start nu maakt er direct een taak van en start de oppakker
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const m=/^output:([a-z0-9]{4,16})$/.exec(String(o.ref||''));if(!project||!m)return{ok:false,fout:'Kies een voorstel.'};
   const O=await import('./output.js');const u=await O.startDoorHenkjan(kv,project,m[1],nu);if(!u.ok)return u;resultaat={gestart:!!u.gestart,loopt:!!u.loopt,taak:u.taak||null};bericht=u.bericht; // Henkjan 3 dec 2026: nooit meer "Staat al aan." zonder dat er iets loopt
  }else if(actie==='terugzetten'){ // Regie → Opgeruimd: één tik zet een door de nacht opgeruimde actie terug (Henkjan 2 dec 2026)
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const R=await import('./output-regie.js');const u=await R.zetTerug(kv,project,String(o.ref||''),'Henkjan',nu);if(!u.ok)return u;bericht=u.bericht;
  }else if(actie==='radar'){ // Henkjan 2 dec 2026 (radar, self-healing): "Geen actie nodig" zet een vondst 14 dagen stil; de radar leert dat het geen probleem is
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,40);const check=String(o.check||'').slice(0,120);if(!project||!check)return{ok:false,fout:'Kies een vondst.'};
   const R=await import('./radar.js'),u=await R.zetRadar(kv,{project,negeer:check,dagen:14},'Henkjan',nu);if(!u.ok)return u;
   const st=await kv.get('mm:radar:stand:'+project).catch(()=>null);if(st){const v=(st.vondsten||[]).find(x=>x.id===check);if(v){v.genegeerd=new Date(nu+14*864e5).toISOString();v.gebeurt='genegeerd tot '+v.genegeerd.slice(0,10)}await kv.set('mm:radar:stand:'+project,st)}
   bericht='Genoteerd: geen actie nodig. De radar laat dit 14 dagen met rust.';
  }else if(actie==='kanaal'){ // Henkjan 2 dec 2026: "Ik moet een kanaal heel makkelijk kunnen elimineren is soort van archiveren als niet gebruikt"
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const kanaal=String(o.kanaal||'').replace(/[^a-z0-9-]/g,'').slice(0,30);if(!project||!kanaal)return{ok:false,fout:'Kies een kanaal.'};
   const K=await import('./kanalen-kaart.js'),aan=o.uit!==false,sleutel=project+'|'+kanaal,lijst=(await kv.get(K.UIT_KEY).catch(()=>null))||{};
   if(aan)lijst[sleutel]={t:new Date(nu).toISOString()};else delete lijst[sleutel];await kv.set(K.UIT_KEY,lijst);
   const kaart=await kv.get(K.KAART_KEY).catch(()=>null),pk=kaart?.p?.find(x=>x.id===project),c=pk?.c?.[kanaal];
   if(c){if(aan&&c[0]!=='x'){c[4]=c[0];c[0]='x'}else if(!aan&&c[0]==='x'){c[0]=c[4]||'i';c.length=4}await kv.set(K.KAART_KEY,kaart,{ex:10*86400}).catch(()=>{})}
   const naamK=(kaart?.k||[]).find(x=>x[0]===kanaal)?.[1]||kanaal;
   bericht=aan?naamK+' staat uit voor '+(pk?.naam||project)+'. Er wordt niets meer op geplaatst en er komt geen vraag meer over.':naamK+' doet weer mee voor '+(pk?.naam||project)+'.';
  }else if(actie==='activeer'){ // Henkjan 4 dec 2026 ("Ja" op het nieuwe distributie-overzicht): Nu doen bij Activeer maakt van één niet-actief kanaal één taak, nooit dubbel
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const kanaal=String(o.kanaal||'').replace(/[^a-z0-9-]/g,'').slice(0,30);if(!project||!kanaal)return{ok:false,fout:'Kies een kanaal.'};
   const K=await import('./kanalen-kaart.js'),T=await import('./taken.js'),kaart=await kv.get(K.KAART_KEY).catch(()=>null),pk=kaart?.p?.find(x=>x.id===project),c=pk?.c?.[kanaal];
   if(!pk||!c)return{ok:false,fout:'Dit kanaal staat niet op de kaart van dit project.'};
   const naamK=(kaart.k||[]).find(x=>x[0]===kanaal)?.[1]||kanaal,betaald=((kaart.k||[]).find(x=>x[0]===kanaal)||[])[2]==='betaald',kop='Activeer '+naamK+' voor '+pk.naam;
   const stand=await T.leesTaken(kv,nu),bestaand=stand.taken.find(x=>['wacht','bezig','later'].includes(x.status)&&String(x.tekst||'').startsWith(kop));
   if(bestaand){resultaat={taak:bestaand.id,bestaand:true};bericht=naamK+' voor '+pk.naam+' wordt al opgepakt.'}
   else{
    const tekst=kop+' (Henkjan tikte Nu doen bij Activeer in het distributie-overzicht, '+new Date(nu).toISOString().slice(0,16).replace('T',' ')+' UTC). Stand nu: '+(c[1]||'nog niet ingericht')+'. Doe: zet dit kanaal voor dit project aan zoals op de kanalenkaart staat (account maken of koppelen, eerste stuk voor dit kanaal gemaakt met meetlink en paspoort, plaatsen via Zernio of de eigen route), en meet na 7 dagen met Clickmind hoeveel echte mensen het brengt. Maak er een volledige actie van met voorspelling (minstens 1 echte mens, met meetdatum). '+(betaald?'Betaald: hoogstens $10 per dag per campagne en nooit boven de geldgrenzen; betalen en betaalmethode blijven bij Henkjan, vraag zijn ja waar dat nodig is. ':'')+'Geen mail naar mensen en geen nieuw publiek zonder zijn ja. Meld klaar met wat er nu staat en waar het te zien is.';
    resultaat=await T.zetTaken(kv,{taak:{tekst,project:'distributie',zwaarte:'gewoon'}},wie,nu,opt);
    bericht=naamK+' voor '+pk.naam+' is gestart: een uitvoerder pakt het op en meldt het hier.';
   }
  }else if(actie==='archief'){ // Henkjan 1 dec 2026: "na klik een project archiveren ... Er wordt niets weggegooid maar alles wordt stil gezet"
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);const aan=o.aan!==false;if(!project)return{ok:false,fout:'Kies eerst een project.'};
   const D=await import('./dashboard.js'),T=await import('./taken.js');await D.zetDash(kv,{project,archief:aan},'Henkjan');
   const stand=await T.leesTaken(kv,nu),nuIso=new Date(nu).toISOString();let n=0;
   for(const x of stand.taken.filter(y=>y.project===project)){
    if(aan&&['wacht','bezig'].includes(x.status)){Object.assign(x,{was:x.status,status:'stil',stilT:nuIso,door:x.status==='bezig'?x.door:''});await kv.raw(['HSET','mm:dash:taken',x.id,JSON.stringify(x)]);n++}
    else if(!aan&&x.status==='stil'){Object.assign(x,{status:'wacht',door:''});delete x.stilT;await kv.raw(['HSET','mm:dash:taken',x.id,JSON.stringify(x)]);n++}
   }
   const tekst=aan?'Henkjan heeft project '+project+' gearchiveerd ('+nuIso.slice(0,16).replace('T',' ')+' UTC, zijn klik op hnkjn.me): zet ALLES stil wat voor dit project draait (campagnes pauzeren, mailstromen en rondes stoppen, geplande taken uit, vervolgwerk parkeren). Verwijder niets en wijzig geen doelen of historie. Meld per onderdeel wat nu stilstaat en hoe het terug aan kan.':'Henkjan haalde project '+project+' terug uit het archief ('+nuIso.slice(0,16).replace('T',' ')+' UTC, zijn klik op hnkjn.me): zet weer aan wat bij het archiveren is stilgezet (zie het resultaat van de archiveertaak in het werklog), binnen de bestaande geldgrenzen en mandaten. Meld per onderdeel wat weer loopt.';
   resultaat=await T.zetTaken(kv,{taak:{tekst,project,zwaarte:'licht'}},wie,nu,opt);
   bericht=aan?project+' staat in het archief. '+n+' open taken staan stil; een uitvoerder zet nu ook campagnes, mail en rondes stil. Er is niets weggegooid.':project+' is terug. '+n+' taken lopen weer; een uitvoerder zet weer aan wat stil stond.';
  }else if(actie==='projectpauze'){ // Henkjan 4 dec 2026: "Named hoeft nu niets te gebeuren ik werk daar nog aan . Dus moet een soort pauze knop zijn op hnkjn.me of pauze status ."
   project=String(o.project||'').replace(/[^a-z0-9-]/g,'').slice(0,30);if(!project)return{ok:false,fout:'Kies eerst een project.'};
   const T=await import('./taken.js');const u=await T.zetTaken(kv,{projectpauze:{project,aan:o.aan!==false,reden:kort(o.reden,200)}},'Henkjan',nu,opt);if(!u.ok)return u;bericht=u.projectpauze?.bericht||'';
  }else if(actie==='nudoen'){ // Henkjan 4 dec 2026: "Die loop moet sluiten !!": Nu doen staat meteen en blijvend op Werkt nu; klaar via de chat of zijn Gedaan
   const q=await vindVraag(kv,String(o.key||''),nu);if(!q)return{ok:false,fout:'Deze vraag is inmiddels veranderd of afgehandeld. Ik haal de actuele stand op.',vernieuw:true};project=q.project;
   if(q.kind==='taak'&&q.taak){const r0=await kv.raw(['HGET','mm:dash:taken',q.taak]);let x=null;try{x=r0?JSON.parse(r0):null}catch{}if(x&&x.status==='jij'){x.nuDoen={t:new Date(nu).toISOString(),door:'Henkjan'};await kv.raw(['HSET','mm:dash:taken',x.id,JSON.stringify(x)])}}
   bericht='Werkt nu. Zodra de klus klaar is gemeld, verdwijnt hij hier vanzelf.';
  }else if(actie==='bouwwens'){ // Henkjan 4 dec 2026: "een ingang ... die meteen prompt inschiet als we iets wijzigen aan hnkjn.me zelf . Zodat dat altijd consistent blijft ."
   const wens=kort(o.tekst,1500);if(wens.length<4)return{ok:false,fout:'Schrijf eerst wat je anders wilt.'};const id=crypto.randomBytes(5).toString('hex');
   await kv.set('mm:bouwwens:'+id,{id,t:new Date(nu).toISOString(),wens},{ex:7*86400});
   import('./taken.js').then(T=>T.zetTaken(kv,{instructie:{tekst:wens,project:'dashboard',chat:'hnkjn.me wijzigen'}},'Henkjan',nu)).catch(()=>{});
   const q='hnkjn.me wijzigen: '+kort(wens,70)+'. Lees eerst de wens en alle bouwregels op https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=bouwprompt&id='+id+' (met web_fetch_vercel_url) en volg ze precies.';
   return{ok:true,id,link:'https://claude.ai/new?q='+encodeURIComponent(q),bericht:'Claude-chat met je wens en alle regels staat klaar.'};
  }else if(actie==='push'){const P=await import('./dashpush.js');const u=await P.abonneer(kv,o.sub,nu);if(!u.ok)return u;bericht=u.bericht;
  }else return{ok:false,fout:'Onbekende coachactie.'};
  p.events.push({actie,project,t:new Date(nu).toISOString(),...(o.key?{key:kort(o.key,30)}:{})});p.events=p.events.slice(-120);
  if(project){const s=p.project[project]||{keuzes:0,later:0};s.keuzes++;if(actie==='parkeer')s.later++;p.project[project]=s}
  p.bijgewerkt=new Date(nu).toISOString();await kv.set(COACH_KEY,p);
  const {bewaarLeerfeit}=await import('./doelo-geheugen.js');const leeropslag=await bewaarLeerfeit(kv,project||'dashboard','keuze',{actie,doelversie:o.doelversie||null,bijsturing:o.bijsturing||((actie==='tempo')?{werk:o.werk,factor:o.factor}:null),tekst:o.tekst||o.waarde||null,key:o.key||null,taak:resultaat?.taak||null,uitkomst:bericht},wie,nu);
  // Meteen uitvoering (Henkjan 1 dec 2026: "ik wil meteen uitvoering zien dat deze meteen aan de gang gaat"): de pagina opent direct een Claude-chat die de taak nu uitvoert in zijn eigen Chrome.
  const start=actie==='bericht'&&resultaat?.taak?'https://claude.ai/new?q='+encodeURIComponent(kort(o.tekst,70)+'. Voer deze opdracht van hnkjn.me nu uit (project '+(project||'dashboard')+'; alleen voor de melding: taak '+resultaat.taak+'), met Claude in Chrome in mijn eigen ingelogde Chrome waar nodig. Opdracht van Henkjan: "'+kort(o.tekst,600)+'". Werk volgens de zes OnO-regels (https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=onoprotocol) en lees eerst https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=start . Pak hem eerst met https://hjdk-api-henq.vercel.app/api/mm/dashboard?zet={"pak":{"account":"chat","id":"'+resultaat.taak+'","max":1}}&wie=chat en daarna klaar met https://hjdk-api-henq.vercel.app/api/mm/dashboard?zet={"taakzet":{"id":"'+resultaat.taak+'","klaar":true,"resultaat":"<wat je deed>","link":"https://..."}}'):'';
  return{ok:true,bericht,leeropslag,...(resultaat?.taak?{taak:resultaat.taak}:{}),...(resultaat?.loopt?{loopt:true}:{}),...(resultaat?.gestart?{gestart:true}:{}),...(resultaat?.fix?{fix:true}:{}),...(start?{start}:{})};
 }finally{try{if((await kv.raw(['GET',LOCK]))===token)await kv.raw(['DEL',LOCK])}catch{}}
}
export async function coachResultaat(kv,taak,nu=Date.now()){
 const token=crypto.randomBytes(12).toString('hex');if(!(await kv.raw(['SET',LOCK,token,'NX','EX','20'])))return false;
 try{const p=await leesCoach(kv,true);if(!p.berichten.some(x=>x.rol==='jij'&&x.taak===taak.id))return false;
 const al=p.berichten.find(x=>x.klaar&&x.taak===taak.id);if(al){if(al.tekst===kortR(taak.resultaat))return false;al.tekst=kortR(taak.resultaat);al.link=veilig(taak.link);await kv.set(COACH_KEY,p);return true}
 p.berichten.push({rol:'coach',tekst:kortR(taak.resultaat),project:taak.project||'',taak:taak.id,klaar:true,link:veilig(taak.link),t:new Date(nu).toISOString()});p.berichten=p.berichten.slice(-120);await kv.set(COACH_KEY,p);return true
 }finally{if((await kv.raw(['GET',LOCK]))===token)await kv.raw(['DEL',LOCK])}
}
