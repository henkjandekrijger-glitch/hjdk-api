// Permanent execution agreements and comparable observations. No goals, budgets or permissions are granted here.
import { randomBytes } from 'node:crypto';
import { bewaarLeerfeit, LEERBEWAAR } from './doelo-geheugen.js';
import { leesWeekDagplannen, leesDoeloPlannen, zetDoeloPlan } from './doelo-plan.js';
export const AFSPRAKEN = 'mm:projectregie:afspraken:v1';
export const LAATSTE = 'mm:projectregie:laatste:v1';
const DAG = 'mm:projectregie:dag:v1:', SLOT = 'mm:projectregie:slot:', DAY = 86400000;
const soorten = ['outcome','output','nieuwe-adressen','organisch','zoek','mail-verzonden','mail-bezorgd','mail-opens','mail-kliks','mail-reacties','mail-bounces','mail-stops'];
const kort = (x,n=300) => String(x??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
const dagVan = n => new Date(n-4*3600000).toISOString().slice(0,10);
const datum = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
const tijd = x => typeof x==='string' && /^\d{4}-\d{2}-\d{2}T/.test(x) && Number.isFinite(Date.parse(x)) ? Date.parse(x) : null;
const fout = tekst => ({ok:false,fout:tekst});
function url(x){try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password&&String(x).length<=500?u.href:null}catch{return null}}
const parse = x => typeof x==='string'?JSON.parse(x):x;
async function hash(kv,key){const h=await kv.raw(['HGETALL',key]),a=Array.isArray(h)?h:Object.entries(h||{}).flat(),o={};for(let i=0;i+1<a.length;i+=2)try{o[a[i]]=parse(a[i+1])}catch{}return o}
export async function leesProjectRegie(kv,dag){
 const [afspraken,metingen,planbron]=await Promise.all([hash(kv,AFSPRAKEN),hash(kv,LAATSTE),dag?leesWeekDagplannen(kv,dag):leesDoeloPlannen(kv)]);
 return {afspraken,metingen,plannen:dag?planbron[dag]||{}:planbron,...(dag?{weekplannen:planbron}:{})};
}

function afspraakVan(x,wie,now){
 if(!x||!Array.isArray(x.dagoutput)||!x.dagoutput.length||x.dagoutput.length>5||!url(x.bron)||!kort(x.doelversie,100))return null;
 const dagoutput=x.dagoutput.map(y=>({wat:kort(y.wat,400),eigenaar:kort(y.eigenaar,100),...(typeof y.aantal==='number'&&Number.isFinite(y.aantal)&&y.aantal>0?{aantal:y.aantal,eenheid:kort(y.eenheid,80)}:{})}));
 if(dagoutput.some(y=>y.wat.length<15||!y.eigenaar||(y.aantal&&!y.eenheid)))return null;
 const horizonnen={};for(const k of ['dag','week','maand','kwartaal','jaar','vijfjaar']){const h=x.horizonnen?.[k];if(!h)continue;if(!['voorstel','bestaand-doel','scenario','onbekend','benodigd','uitvoering'].includes(h.type)||h.waarde!=null&&(typeof h.waarde!=='number'||!Number.isFinite(h.waarde)||h.waarde<0)||h.einddatum!=null&&!datum(h.einddatum))return null;const q=h.raming;if(q&&(![q.laag,q.verwacht,q.hoog].every(Number.isFinite)||q.laag>q.verwacht||q.verwacht>q.hoog||!url(q.bron)||!kort(q.onderbouwing,450)||!kort(q.zekerheid,100)||!h.einddatum||!kort(h.eenheid,100)))return null;horizonnen[k]={...(q?{raming:{laag:q.laag,verwacht:q.verwacht,hoog:q.hoog,bron:url(q.bron),onderbouwing:kort(q.onderbouwing,450),zekerheid:kort(q.zekerheid,100)}}:{}),...(h.output?{output:kort(h.output,320)}:{}),...(h.bijdrage?{bijdrage:kort(h.bijdrage,260)}:{}),type:h.type,waarde:h.waarde??null,eenheid:kort(h.eenheid,100),einddatum:h.einddatum||null,tekst:kort(h.tekst,400)};}
 return{doelversie:kort(x.doelversie,100),dagoutput,bron:url(x.bron),uitvoerder:kort(x.uitvoerder,150),...(Object.keys(horizonnen).length?{horizonnen}:{}),ritme:'dagelijks',mandaat:'Bestaande projecttoestemmingen en budgetgrenzen; geen nieuw mandaat.',wie:kort(wie,80),t:new Date(now).toISOString()};
}
function metingVan(x,now){
 if(!x||!soorten.includes(x.metriek)||!datum(x.dag)||x.dag>=dagVan(now)||!url(x.bron)||!kort(x.eenheid,100)||!kort(x.periode,80)||kort(x.definitie,600).length<20)return null;
 const gezien=tijd(x.gezien);if(gezien==null||gezien>now||x.dag>=dagVan(gezien)||!['volledig','onvolledig','onbekend'].includes(x.dekking))return null;
 if(x.waarde!==null&&(typeof x.waarde!=='number'||!Number.isFinite(x.waarde)||Math.abs(x.waarde)>1e12))return null;
 if(x.dekking==='onbekend'&&x.waarde!==null)return null;
 if(x.metriek!=='outcome'&&x.waarde!==null&&x.waarde<0)return null;
 const mail=x.metriek.startsWith('mail-'),cohort=kort(x.cohort,100),vensterUren=x.vensterUren;
 if(mail&&(!/^[a-zA-Z0-9 _.:/-]{3,100}$/.test(cohort)||![24,72,168].includes(vensterUren)||!['gefilterd','ongefilterd','onbekend'].includes(x.privacy)))return null;
 // A full 24h cohort for all mail sent on a day closes 24h after the end of that send day.
 if(mail&&x.dekking==='volledig'&&gezien<Date.parse(x.dag+'T00:00:00-04:00')+DAY+vensterUren*3600000)return null;
 if(x.metriek==='outcome'&&!kort(x.doelversie,100))return null;
 return{metriek:x.metriek,dag:x.dag,waarde:x.waarde,eenheid:kort(x.eenheid,100),periode:kort(x.periode,80),definitie:kort(x.definitie,600),bron:url(x.bron),gezien:new Date(gezien).toISOString(),dekking:x.dekking,...(x.metriek==='outcome'?{doelversie:kort(x.doelversie,100)}:{}),...(mail?{cohort,vensterUren,privacy:x.privacy}:{})};
}
export async function zetProjectRegie(kv,o,wie,now=Date.now()){
 const project=kort(o?.project,30);if(!/^[a-z][a-z0-9-]{0,29}$/.test(project)||!kort(wie,80)||!Number.isFinite(now))return fout('Project en echte afzender vereist.');
 if(o?.actie==='procestoets'){const {bewaarProcesToets}=await import('./ono-procestoets.js');return bewaarProcesToets(kv,o,wie,now);}
 if(o?.actie==='output'){const O=await import('./output-regie.js');return O.outputRegieActie(kv,project,o.output,wie,now);}
 if(!['afspraak','meting','dagplan','weekoutput','leren'].includes(o?.actie))return fout('Projectregie: afspraak, meting, dagplan, weekoutput, output of leren. Dit stelt geen nieuw doel vast.');
 const token=randomBytes(12).toString('hex');if(!await kv.raw(['SET',SLOT+project,token,'NX','EX','20']))return fout('De projectregie wordt al bijgewerkt. Probeer opnieuw.');
 try{
  if(o.actie==='leren')return await bewaarLeerfeit(kv,project,o.feit?.soort,o.feit?.context,wie,now);
  if(o.actie==='weekoutput'){
   const a=parse(await kv.raw(['HGET',AFSPRAKEN,project])), w=a?.horizonnen?.week;
   if(!w||a.doelversie!==o.doelversie||!datum(o.einddatum)||w.einddatum!==o.einddatum||!kort(o.output,320))return fout('Geef de geldende doelversie, weekafspraak en weekoutput.');
   if(o.verwachteOutput!==undefined&&(w.output||'')!==o.verwachteOutput)return fout('De weekoutput is intussen aangepast.');
   w.output=kort(o.output,320);if(o.bijdrage)w.bijdrage=kort(o.bijdrage,260);
   await kv.raw(['HSET',AFSPRAKEN,project,JSON.stringify(a)]);
   return {ok:true,bericht:'Weekoutput gekoppeld aan de bestaande weekafspraak.'};
  }
  if(o.actie==='dagplan'){
   const plan=o.dagplan||o.plan;
   let a;try{a=parse(await kv.raw(['HGET',AFSPRAKEN,project]))}catch{}
   if(!a||a.doelversie!==plan?.doelversie)return fout('Sluit het dagplan eerst aan op de actuele projectafspraak en doelversie.');
   return await zetDoeloPlan(kv,project,plan,wie,now);
  }
  if(o.actie==='afspraak'){
   const a=afspraakVan(o.afspraak,wie,now);if(!a)return fout('Afspraak: doelversie, concrete dagoutput met eigenaar en een bron-URL vereist.');
   const alle=await hash(kv,AFSPRAKEN);if(!alle[project]&&Object.keys(alle).length>=100)return fout('Maximaal honderd projectafspraken.');
   const oud=alle[project];if(oud?.doelversie===a.doelversie&&a.horizonnen)a.horizonnen={...oud.horizonnen,...a.horizonnen};if(oud?.doelversie===a.doelversie&&!a.horizonnen&&oud.horizonnen)a.horizonnen=oud.horizonnen;
   if(oud?.doelversie===a.doelversie&&oud.horizonnen?.week?.einddatum&&oud.horizonnen.week.einddatum===a.horizonnen?.week?.einddatum){for(const key of ['output','bijdrage'])if(!a.horizonnen.week[key]&&oud.horizonnen.week[key])a.horizonnen.week[key]=oud.horizonnen.week[key];}
   if(oud&&JSON.stringify({...oud,t:null,wie:null})===JSON.stringify({...a,t:null,wie:null}))return{ok:true,bestaand:true,bericht:'De vaste projectafspraak blijft gelden; geen nieuwe instructie nodig.'};
   await kv.raw(['HSET',AFSPRAKEN,project,JSON.stringify(a)]);const {t,...context}=a;const leeropslag=await bewaarLeerfeit(kv,project,'afspraak',context,wie,now);return{ok:true,leeropslag,bericht:'Vaste dagelijkse uitvoering opgeslagen. Doel, budget en toestemmingen blijven afzonderlijk bepaald.'};
  }
  const m=metingVan(o.meting,now);if(!m)return fout('Meting vereist: afgesloten dag, juiste eenheid/periode, bron, tijd, definitie en dekking. Mail vereist hetzelfde cohorttype en een volledig 24/72/168-uursvenster; privacyopens zijn geen echte lezers.');
  if(!await kv.raw(['HGET',AFSPRAKEN,project]))return fout('Leg eerst de vaste projectafspraak vast.');
  const field=project+'|'+m.metriek,key=DAG+m.dag;
  let opDag=null;try{opDag=parse(await kv.raw(['HGET',key,field]))}catch{}
  if(opDag&&tijd(opDag.gezien)>=tijd(m.gezien))return fout('Deze waarneming is niet nieuwer dan de opgeslagen dagmeting.');
  let oud=null;try{oud=parse(await kv.raw(['HGET',LAATSTE,field]))}catch{}
  const item={...m,project,wie:kort(wie,80),t:new Date(now).toISOString()};
  await kv.raw(['HSET',key,field,JSON.stringify(item)]);await kv.raw(['EXPIRE',key,400*86400]);
  if(!oud||m.dag>=oud.dag){const vorige=oud?(m.dag===oud.dag?oud.vorige:(({vorige,...v})=>v)(oud)):null;await kv.raw(['HSET',LAATSTE,field,JSON.stringify({...item,...(vorige?{vorige}:{})})]);}
  const leeropslag=await bewaarLeerfeit(kv,project,'meting',m,wie,now);
  return{ok:true,leeropslag,bericht:'Dagmeting vastgelegd. Vergelijking bewaart ook een daling; eerdere prognoses wijzigen niet.'};
 }finally{if(await kv.raw(['GET',SLOT+project])===token)await kv.raw(['DEL',SLOT+project]);}
}

function vergelijking(m,doel,dag){
 const a=m.vorige,match=a&&a.dekking==='volledig'&&m.dekking==='volledig'&&a.waarde!=null&&m.waarde!=null&&a.eenheid===m.eenheid&&a.periode===m.periode&&a.definitie===m.definitie&&Date.parse(m.dag)-Date.parse(a.dag)===DAY&&(!m.metriek.startsWith('mail-')||(a.cohort===m.cohort&&a.vensterUren===m.vensterUren&&a.privacy===m.privacy))&&(m.metriek!=='outcome'||(a.doelversie===doel.versie&&m.doelversie===doel.versie&&m.eenheid===doel.eenheid));
 const verwachtRecent=m.metriek.startsWith('mail-')?Math.ceil(m.vensterUren/24)+1:1;
 const oud=Date.parse(dag)-Date.parse(m.dag)>verwachtRecent*DAY;
 const vergelijkbaar=!!match&&!oud,verschil=vergelijkbaar?Math.round((m.waarde-a.waarde)*100)/100:null;
 const omlaag=['mail-bounces','mail-stops'].includes(m.metriek)||(m.metriek==='outcome'&&doel.richting==='omlaag'),slechter=verschil!=null&&(omlaag?verschil>0:verschil<0);
 return{metriek:m.metriek,dag:m.dag,vorigeDag:a?.dag||null,nu:m.waarde,vorige:a?.waarde??null,eenheid:m.eenheid,periode:m.periode,bron:m.bron,dekking:m.dekking,vergelijkbaar,verschil,slechter,oud,...(m.metriek.startsWith('mail-')?{cohort:m.cohort,vensterUren:m.vensterUren,privacy:m.privacy,label:m.metriek==='mail-opens'?'Gemeten unieke opens; geen bewezen lezers':m.metriek}:{})};
}
export function koppelProjectRegie(d,state={afspraken:{},metingen:{}}){
 const s=d.sturing;if(!s)return d;
 for(const r of s.rijen){
  const a=state.afspraken?.[r.id],ontbreekt=[];
  if(r.doel.waarde==null||!r.doel.eenheid)ontbreekt.push('één meetbare uitkomst');if(!r.doel.datum)ontbreekt.push('einddatum');
  if(!a)ontbreekt.push('dagoutput en verantwoordelijke');else if(a.doelversie!==r.doel.versie)ontbreekt.push('dagoutput opnieuw aansluiten op de gewijzigde doelversie');
  if(state.onbereikbaar)ontbreekt.push('bereikbare regiebron');
  const metingen=Object.values(state.metingen||{}).filter(m=>m.project===r.id).map(m=>vergelijking(m,r.doel,s.dag)),dalingen=metingen.filter(m=>m.slechter),onvergelijkbaar=metingen.filter(m=>!m.vergelijkbaar);
  const opens=metingen.find(m=>m.metriek==='mail-opens'),bezorgd=metingen.find(m=>m.metriek==='mail-bezorgd');
  const ratioOk=opens&&bezorgd&&opens.dekking==='volledig'&&bezorgd.dekking==='volledig'&&!opens.oud&&!bezorgd.oud&&opens.dag===bezorgd.dag&&opens.cohort===bezorgd.cohort&&opens.vensterUren===bezorgd.vensterUren&&opens.nu!=null&&bezorgd.nu>0&&opens.nu<=bezorgd.nu;
  const mailOpenratio={waarde:ratioOk?Math.round(10000*opens.nu/bezorgd.nu)/100:null,label:'Unieke gemeten opens / bezorgde mails; geen bewezen lezers',reden:ratioOk?'Zelfde gesloten verzendcohort en meetvenster.':'Vergelijkbare bezorging en unieke opens op gelijke leeftijd ontbreken of zijn inconsistent.'};
  const gepland=(d.projecten.find(p=>p.id===r.id)?.plan||[]).filter(p=>!p.klaar&&p.d===s.dag).slice(0,5).map(p=>p.t);
  const plan=state.plannen?.[r.id],dagplan=plan?.dag===s.dag&&plan.doelversie===r.doel.versie?plan:null;
  const weekwerk=Object.entries(state.weekplannen||{}).flatMap(([dag,perProject])=>{
    const plan=perProject[r.id];if(!plan||plan.dag!==dag||plan.doelversie!==r.doel.versie)return [];
    return (plan.werk||[]).map(w=>({dag,id:w.id,titel:w.titel||w.wat,bijdrage:w.bijdrage||'',status:w.status}));
  });
  r.regie={eenmalig:true,compleet:!ontbreekt.length,ontbreekt,dagoutput:a?.dagoutput||[],horizonnen:a?.horizonnen||{},bron:a?.bron||'',uitvoerder:a?.uitvoerder||'Dagelijkse outcome-regie',gepland,dagplan,weekwerk,planAfwijking:!!plan&&!dagplan,leerbeleid:LEERBEWAAR,metingen,mailOpenratio,dalingen:dalingen.length,meetgaten:onvergelijkbaar.length,signaal:dalingen.length?'Bijsturen: resultaat verslechterd':ontbreekt.length?'Projectafspraak aanvullen':!metingen.length?'Dagmeting aansluiten':onvergelijkbaar.length?'Meetvergelijking aanvullen':'Dagelijkse regie actief',regel:'Doel blijft staan. Bij achterstand output, distributie of een bewezen lek aanpassen binnen bestaand mandaat. Werkelijke dalingen nooit wegschrijven.'};
 }
 s.projectregie={afspraken:s.rijen.filter(r=>r.regie.compleet).length,aanvullen:s.rijen.filter(r=>!r.regie.compleet).length,metDagmeting:s.rijen.filter(r=>r.regie.metingen.length).length,dalingen:s.rijen.reduce((n,r)=>n+r.regie.dalingen,0),uitleg:'Vaste afspraken lopen door zonder herhaalde instructie. Ontbrekende meetdekking is een actie, geen nul.'};return d;
}
