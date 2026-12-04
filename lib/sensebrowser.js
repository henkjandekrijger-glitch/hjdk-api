// Real browser observations are separate from cognitive judgments. Never infer UX from HTTP.
import {createHash} from 'node:crypto';
export const VERSION='2026-12-04.1';
export const HOST='hjdk-api-henq.vercel.app';
const PREFIX='mm:sensebrowser:';
const URL_BASE='https://'+HOST+'/api/mm/dashboard?sensebrowser=';
export const DEVICES=['mobiel','ipad','desktop'];
export const RULES={http:'Bereikbaarheid',render:'Zichtbare inhoud',layout:'Responsive breedte',identity:'Domein en canonical',cta:'Primaire actie',links:'Interne navigatie',reis:'Gebruikersreis',visueel:'Visuele regressie'};
export const BLOB_PREFIX='oversight/';
export const SENSE_CONTROLEUR='github-sensecheck (Claude op runner, onafhankelijk)';
const extras={
  wam:['https://wearemany.now/dossier/odido','https://wearemany.now/dossier/anp'],
  keuzehulpen:['https://whichtobuy.best/','https://kaufberater.best/'],
  curacao:['https://todayin.email/'],
  kadoly:['https://kadoly.com/','https://go.kadoly.com/'],
  sealed:['https://myway.chat/'],
  content:['https://lastingchange.works/'],
  nexy:['https://nexy.help/'],
  dashboard:['https://hnkjn.me/','https://'+HOST+'/dashboard?project=kadoly','https://'+HOST+'/dashboard?project=dashboard&regie=health'],
  youandai:['https://ai.todayin.email/'],
  aisentme:['https://aisent.me/'],
  demandradar:['https://demandradar-ivory.vercel.app/'],
};
const aliases={
  sealed:['sealedintent.com','myway.chat'],
  content:['lastingchange.works','stockingbooks.com','bookstuffers.com'],
  kadoly:['kadoly.com','go.kadoly.com','gids.kadoly.com'],
  dashboard:['hnkjn.me',HOST],
  curacao:['curacao.day','todayin.email'],
  youandai:['ai.todayin.email','youandai.now'],
  nexy:['nexy.now','nexy.help'],
  keuzehulpen:['keuzehulp.best','whichtobuy.best','kaufberater.best'],
};
const ctas={
  curacao:'abonner|subscribe|newsletter|nieuwsbrief',
  youandai:'abonner|subscribe|newsletter|nieuwsbrief',
  sealed:'verstuur|send|start|begin',
  kadoly:'winkel|shop|bestel|bekijk|cadeau',
  nexy:'download|app store|get started|start',
  aisentme:'start|check|analyse|scan|ranking',
};
const kort=(x,n=300)=>String(x??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
const zonderQuery=x=>{try{const u=new URL(String(x||''));u.search='';u.hash='';return u.href}catch{return ''}};
const hostOf=u=>u.hostname.toLowerCase().replace(/^www\./,'');
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,32);
// hnkjn.me must stay behind Vercel Authentication (Henkjan 28 nov 2026). Without a session
// the dashboard target is expected to end on vercel.com/login whose next= leads back via
// /sso-api to our own protected host. Only that exact chain counts as correct identity;
// any other vercel.com page, another host or a public dashboard stays a finding.
export function beveiligdeInlog(target,finalUrl){
  if(!target?.private)return false;
  try{
    const u=new URL(String(finalUrl||''));
    if(u.protocol!=='https:'||u.hostname!=='vercel.com'||u.pathname!=='/login')return false;
    const next=new URL(u.searchParams.get('next')||'','https://vercel.com');
    if(next.hostname!=='vercel.com'||next.pathname!=='/sso-api')return false;
    const terug=new URL(next.searchParams.get('url')||'');
    return terug.protocol==='https:'&&(terug.hostname===HOST||terug.hostname==='hnkjn.me')&&(target.hosts||[]).includes(terug.hostname);
  }catch{return false}
}
export function cleanUrl(s){
  try{
    const u=new URL(String(s||''));
    if(u.protocol!=='https:'||u.port||u.username||u.password||!u.hostname.includes('.')||/^(?:\d|\[)|(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(u.hostname))return '';
    if(/(?:\/|^)(?:logout|signout|delete|remove|checkout|pay|purchase|unsubscribe|unsubscribe-confirm)(?:\/|$)/i.test(u.pathname))return '';
    for(const k of [...u.searchParams.keys()]){
      if(!['vorm','op','project','regie','id'].includes(k)||!/^[-a-z0-9_.]{1,80}$/i.test(u.searchParams.get(k)))u.searchParams.delete(k);
    }
    u.hash='';
    return u.href.length<=350?u.href:'';
  }catch{return ''}
}
export function browserPlan(projects){
  return (projects||[]).filter(p=>p&&!p.archief&&/^[a-z0-9-]{2,40}$/.test(p.id)).map(p=>{
    const urls=[...new Set([p.site,...(extras[p.id]||[])].map(cleanUrl).filter(Boolean))].slice(0,6);
    return {project:p.id,targets:urls.map(url=>{
      const u=new URL(url),host=hostOf(u);
      const locked=host===HOST||host==='hnkjn.me';
      const thirdParty=/(?:^|\.)(amazon\.com|google\.com)$/.test(host);
      // Internal API text/JSON sources only get a reachability check.
      const api=u.pathname.startsWith('/api/')&&!(u.pathname==='/api/mm/dashboard'&&u.searchParams.get('vorm')==='distributie');
      return {url,hosts:[...new Set([host,...(aliases[p.id]||[])])],private:locked,skip:thirdParty?'Externe dienst met eigen inlog; geen gebruikerssessie gebruikt.':'',api,cta:!locked&&!api?ctas[p.id]||'':''};
    })};
  });
}
export async function planFromKV(kv){
  const {PROJECTEN}=await import('./dashboard.js');
  const ids=[...new Set([...PROJECTEN.map(p=>p.id),...((await kv.raw(['SMEMBERS','mm:dash:lijst']))||[])])];
  const values=await kv.mget(...ids.map(id=>'mm:dash:'+id));
  return browserPlan(ids.map((id,i)=>({...PROJECTEN.find(p=>p.id===id),...values[i],id})));
}
const slotKey=(url,device)=>digest(url+'|'+device);
const parse=s=>{try{return typeof s==='string'?JSON.parse(s):s}catch{return null}};
async function hashRows(kv,key){
  const raw=await kv.raw(['HGETALL',key])||[];
  const items=Array.isArray(raw)?raw.filter((_,i)=>i%2===1):Object.values(raw);
  return items.map(parse).filter(Boolean);
}
export function mergeObservation(old,row,now){
  const tests={...(old?.tests||{})},closed=[];
  for(const [rule,v] of Object.entries(row.tests)){
    const prev=tests[rule];
    if(prev?.status==='fout'&&v.status==='niet-getest'){
      tests[rule]={...prev,laatstePoging:now,hercontrole:v.bewijs};continue;
    }
    if(prev?.status==='fout'&&v.status==='ok'){
      closed.push({rule,eerste:prev.eerste||prev.t,hersteld:now,ms:Math.max(0,Date.parse(now)-Date.parse(prev.eerste||prev.t)),bewijs:prev.bewijs});
    }
    tests[rule]={...v,t:now,...(v.status==='fout'?{eerste:prev?.status==='fout'?prev.eerste||prev.t:now,beeld:row.beeld||prev?.beeld||''}:{})};
  }
  return {...row,tests,t:now,gesloten:[...(old?.gesloten||[]),...closed].slice(-30)};
}
function normalizedTests(input){
  if(!input||typeof input!=='object'||Array.isArray(input))return null;
  const tests={};
  for(const [rule,v] of Object.entries(input)){
    if(!Object.hasOwn(RULES,rule)||!['ok','fout','niet-getest','nvt'].includes(v?.status)||kort(v?.bewijs,500).length<8)return null;
    const prioriteit=v.status==='fout'&&['http','render','layout','identity','cta','reis'].includes(rule)?'kritiek':'hoog';
    tests[rule]={status:v.status,bewijs:kort(v.bewijs,500),prioriteit};
  }
  return Object.keys(tests).length?tests:null;
}
export async function saveBrowser(kv,plan,input,now=Date.now(),deps={}){
  const p=plan.find(x=>x.project===input?.project);
  if(!p||!Array.isArray(input.rows)||!input.rows.length||input.rows.length>18)return {ok:false,fout:'Ongeldig project of aantal observaties.'};
  const rows=[];
  for(const r of input.rows){
    const target=p.targets.find(t=>t.url===r.url),device=r.device,tests=normalizedTests(r.tests);
    if(!target||!DEVICES.includes(device)||!tests)return {ok:false,fout:'Onbekende bestemming, apparaat of ongeldige test.'};
    let screenshot='';
    if(!target.private&&!target.skip&&Object.values(tests).some(t=>t.status==='fout')&&typeof r.jpeg==='string'&&r.jpeg.length<=160000&&/^\/9j\/[A-Za-z0-9+/=]+$/.test(r.jpeg)){
      const buf=Buffer.from(r.jpeg,'base64');
      if(buf.length>64&&buf.readUInt16BE(buf.length-2)===0xffd9)screenshot=r.jpeg;
    }
    const jpg=x=>typeof x==='string'&&x.length<=200000&&/^\/9j\/[A-Za-z0-9+/=]+$/.test(x)?x:'';
    rows.push({url:target.url,device,tests,screenshot,basis:target.private||target.api||target.skip?'':jpg(r.basis),na:target.private||target.api||target.skip?'':jpg(r.na),commit:/^[a-f0-9]{7,40}$/.test(String(r.commit||''))?String(r.commit).slice(0,12):''});
  }
  const time=new Date(now).toISOString(),key=PREFIX+'rows:'+p.project;
  for(const r of rows){
    const field=slotKey(r.url,r.device);let stored=false;
    for(let i=0;i<4;i++){
      const raw=await kv.raw(['HGET',key,field]),prev=parse(raw);
      const anyNew=Object.entries(r.tests).some(([rule,v])=>v.status==='fout'&&(prev?.tests?.[rule]?.status!=='fout'||!prev.tests[rule].beeld||Date.parse(prev.tests[rule].t)<now-25*864e5));
      let beeld='';
      if(r.screenshot&&anyNew){
        const id=digest(r.screenshot);await kv.set(PREFIX+'beeld:'+id,r.screenshot,{ex:30*86400});beeld=URL_BASE+'beeld&id='+id;
      }
      if(i===0)try{await bewaarBeelden(kv,r,time,deps)}catch(e){await kv.set(PREFIX+'opslag',{t:time,ok:false,reden:kort('Opslaan mislukt: '+(e?.message||'onbekend'),160)}).catch(()=>null)}
      const next=mergeObservation(prev,{url:r.url,device:r.device,tests:r.tests,beeld:beeld||(r.tests.visueel?.status==='fout'&&r.naBeeld)||''},time);
      const result=await kv.raw(['EVAL',"local a=redis.call('HGET',KEYS[1],ARGV[1]); if (a or '')~=ARGV[2] then return 0 end; redis.call('HSET',KEYS[1],ARGV[1],ARGV[3]); return 1",1,key,field,raw||'',JSON.stringify(next)]);
      if(Number(result)===1){
        stored=true;
        // Regressiebibliotheek (lib/zse.js): nieuwe browserfout = regel + bevinding; automatisch hersteld = hertest.
        try{
          const Z=deps.zse===false?null:(deps.zse||await import('./zse.js'));
          let opn=null;
          if(Z)for(const [rule,v] of Object.entries(r.tests)){
            const b={project:p.project,check:'browser-'+rule,url:r.url,bewijs:RULES[rule]+' faalt op '+r.device+' (browsercontrole)',prioriteit:v.prioriteit,door:'oversight-browser',bron:'browser'};
            if(v.status==='fout')await Z.registreer(kv,{...b,bewijs:b.bewijs+': '+v.bewijs},now);
            // zse bewaart de url zonder query en per toestel: vergelijk zo (anders sloot een pagina met ?vorm= nooit). Ook sluiten als de vorige rij al ok werd zonder dat de bevinding dichtging.
            if(v.status==='ok'&&(prev?.tests?.[rule]?.status==='fout'||(opn??=(await Z.openVoor(kv,p.project,null)).filter(o=>o.bron==='browser')).some(o=>o.check==='browser-'+rule)))for(const o of (await Z.openVoor(kv,p.project,'browser-'+rule)).filter(o=>zonderQuery(o.url)===zonderQuery(r.url)&&String(o.bewijs||'').includes(' op '+r.device+' ')))await Z.hertest(kv,{voorval:o.id,door:'oversight-browser',status:'ok',url:r.url,bewijs:'Automatische browserhertest '+r.device+': '+v.bewijs},now);
          }
        }catch{}
        break}
    }
    if(!stored)return {ok:false,fout:'Gelijktijdige controle: probeer opnieuw.'};
  }
  const all=await hashRows(kv,key);
  const open=all.filter(r=>p.targets.some(t=>t.url===r.url)).flatMap(r=>Object.entries(r.tests||{}).filter(([,v])=>v.status==='fout').map(([rule,v])=>({url:r.url,device:r.device,rule,...v})));
  let task=await kv.get(PREFIX+'task:'+p.project).catch(()=>null);
  if(open.length){
    const lock=PREFIX+'tasklock:'+p.project+':'+time.slice(0,10);
    if(await kv.raw(['SET',lock,'1','NX','EX','86400'])){
      try{
        const T=deps.taken||await import('./taken.js');
        const list=await T.leesTaken(kv);
        if(!(list.taken||[]).some(t=>t.id===task&&['wacht','bezig','jij'].includes(t.status))){
          const details=open.slice(0,8).map(x=>RULES[x.rule]+' '+x.device+' '+x.url+' — '+x.bewijs).join(' | ');
          const u=await T.zetTaken(kv,{taak:{project:p.project,zwaarte:open.some(x=>x.prioriteit==='kritiek')?'zwaar':'gewoon',tekst:'Oversight: daadwerkelijk gemeten browserfouten. '+details.slice(0,1650)+'. Los de oorzaak op binnen bestaand mandaat, test in echte productie. Laat automatische browserhertest het bewijs leveren; een klaarmelding is geen oplossing. Controleer Health → Oversight voor alle bevindingen en screenshots.'}},'sensebrowser',now,{snel:true});
          if(!u?.ok||!u.taak)throw Error('Geen hersteltaak bevestigd');
          task=u.taak;await kv.set(PREFIX+'task:'+p.project,task);
        }
      }catch{await kv.raw(['DEL',lock]).catch(()=>null)}
    }
  }
  return {ok:true,project:p.project,rows:rows.length,open:open.length,taak:task||''};
}

// Duurzame screenshots (Oversight fase 2): privé Blob in de bestaande store, weinig objecten.
// basis/<slot>.jpg = laatste goedgekeurde beeld per pagina en apparaat (overschreven);
// deploy/<commit>/<slot>.jpg = beeld na een uitrol dat visueel afwijkt (bewijs, blijft staan).
// Metadata in KV mm:sensebrowser:basis (HASH slot -> {t,commit,url,device,bytes}). Lezen alleen via de beschermde host.
export const slotVan=(url,device)=>slotKey(url,device);
async function blobLib(deps){return deps.blob||await import('@vercel/blob')}
async function bewaarBeelden(kv,r,time,deps){
  if(!r.basis&&!r.na)return;
  if(!deps.blob&&!process.env.BLOB_READ_WRITE_TOKEN){await kv.set(PREFIX+'opslag',{t:time,ok:false,reden:'Geen Blob-opslag gekoppeld'});return}
  const B=await blobLib(deps),slot=slotKey(r.url,r.device);
  if(r.basis){
    await B.put(BLOB_PREFIX+'basis/'+slot+'.jpg',Buffer.from(r.basis,'base64'),{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'image/jpeg'});
    await kv.raw(['HSET',PREFIX+'basis',slot,JSON.stringify({t:time,commit:r.commit,url:r.url,device:r.device,bytes:Math.round(r.basis.length*3/4)})]);
  }
  if(r.na&&r.commit){
    await B.put(BLOB_PREFIX+'deploy/'+r.commit.slice(0,7)+'/'+slot+'.jpg',Buffer.from(r.na,'base64'),{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'image/jpeg'});
    r.naBeeld=URL_BASE+'opslag&pad=deploy/'+r.commit.slice(0,7)+'/'+slot;
  }
  await kv.set(PREFIX+'opslag',{t:time,ok:true});
}
export async function basisMeta(kv){
  const raw=await kv.raw(['HGETALL',PREFIX+'basis']).catch(()=>null)||[];
  const out={};if(Array.isArray(raw))for(let i=0;i<raw.length;i+=2)out[raw[i]]=parse(raw[i+1]);else for(const [k,v] of Object.entries(raw))out[k]=parse(v);
  return out;
}
// Uurlijkse snelle reiscontrole via het bestaande Vercel-uurslot (:05, oversight?voorspelcheck): geen nieuwe cron.
// Eén GitHub-dispatch per uur (KV-slot), de workflow zelf doet de read-only browserreis.
// Dit project heeft geen CRON_SECRET: Vercel-cron herken je dan alleen aan zijn agent (vercel-cron/1.0).
// Veilig hier omdat de uurcontrole alleen leest en via het kv-slot hooguit één read-only ronde per uur start.
export const uurCronAgent=req=>/^vercel-cron\//i.test(String(req?.headers?.['user-agent']||''));
// Vangnet vanuit het bestaande rooster (vulRooster): vanaf minuut 10 start dezelfde uurdispatch als de cron
// van :05 niet vuurde. Hetzelfde kv-slot voorkomt een tweede ronde in hetzelfde uur.
export async function uurVangnet(kv,now=Date.now(),deps={}){
  if(new Date(now).getUTCMinutes()<10)return {ok:true,wacht:true};
  if(await kv.raw(['EXISTS',PREFIX+'uurslot:'+new Date(now).toISOString().slice(0,13)]).catch(()=>0))return {ok:true,al:true};
  const r=await uurDispatch(kv,now,deps);
  if(r.ok&&!r.al){const u=await kv.get(PREFIX+'uur').catch(()=>null);if(u)await kv.set(PREFIX+'uur',{...u,via:'rooster'}).catch(()=>null)}
  return r;
}
export async function uurDispatch(kv,now=Date.now(),deps={}){
  const uur=new Date(now).toISOString().slice(0,13),t=deps.token??process.env.GITHUB_DISPATCH_TOKEN;
  if(!t){await kv.set(PREFIX+'uur',{t:new Date(now).toISOString(),ok:false,reden:'Geen GitHub-dispatch gekoppeld'});return {ok:false}}
  if(!await kv.raw(['SET',PREFIX+'uurslot:'+uur,'1','NX','EX','7200']))return {ok:true,al:true};
  let status=0;
  try{const r=await (deps.fetch||fetch)('https://api.github.com/repos/henkjandekrijger-glitch/hjdk-api/dispatches',{method:'POST',signal:AbortSignal.timeout(5000),headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'hnkjn-me'},body:JSON.stringify({event_type:'oversight-browser',client_payload:{uur}})});status=r.status}catch{}
  const ok=status===204;await kv.set(PREFIX+'uur',{t:new Date(now).toISOString(),ok,status});
  if(!ok)await kv.raw(['DEL',PREFIX+'uurslot:'+uur]).catch(()=>null);
  return {ok,status};
}
export async function readBrowser(kv,projects,now=Date.now()){
  const plans=browserPlan(projects),dag=new Date(now-4*3600e3).toISOString().slice(0,10);
  const per=await Promise.all(plans.map(async p=>{
    const all=await hashRows(kv,PREFIX+'rows:'+p.project).catch(()=>[]);
    const rows=[];
    for(const t of p.targets){
      for(const device of DEVICES){
        const row=all.find(x=>x.url===t.url&&x.device===device),fresh=!!row?.t&&new Date(Date.parse(row.t)-4*3600e3).toISOString().slice(0,10)===dag;
        const applicable=t.api?['http']:['http','render','layout','identity'];
        const getest=fresh&&applicable.every(k=>['ok','fout'].includes(row?.tests?.[k]?.status)&&!row?.tests?.[k]?.hercontrole);
        rows.push({url:t.url,device,t:row?.t||'',getest,tests:row?.tests||{},gesloten:row?.gesloten||[],reden:t.skip||(!row?'Nog geen browserbewijs.':!fresh?'Vandaag nog niet gecontroleerd.':'')});
      }
    }
    const issues=rows.flatMap(r=>Object.entries(r.tests).filter(([,v])=>v.status==='fout').map(([rule,v])=>({url:r.url,device:r.device,regel:RULES[rule],...v})));
    const task=await kv.get(PREFIX+'task:'+p.project).catch(()=>null);
    return {project:p.project,targets:p.targets.length,rows,compleet:rows.length>0&&rows.every(r=>r.getest),getest:rows.filter(r=>r.getest).length,verwacht:rows.length,issues,taak:task||'',laatste:rows.map(r=>r.t).sort().pop()||''};
  }));
  const issues=per.flatMap(p=>p.issues),gesloten=per.flatMap(p=>p.rows.flatMap(r=>r.gesloten)).filter(v=>Date.parse(v.hersteld)>=now-7*864e5);
  const [uur,opslag,basis]=await Promise.all([kv.get(PREFIX+'uur').catch(()=>null),kv.get(PREFIX+'opslag').catch(()=>null),basisMeta(kv).catch(()=>({}))]);
  const bv=Object.values(basis).filter(Boolean);
  return {uur:uur||null,opslag:opslag||null,basisBeelden:bv.length,basisLaatste:bv.map(b=>b.t).sort().pop()||'',dag,projecten:per,compleet:per.filter(p=>p.compleet).length,verwacht:per.reduce((s,p)=>s+p.verwacht,0),getest:per.reduce((s,p)=>s+p.getest,0),kritiek:issues.filter(x=>x.prioriteit==='kritiek').length,fouten:issues.length,hertests:gesloten.length,binnenUur:gesloten.filter(x=>x.ms<=3600e3).length,laatste:per.map(p=>p.laatste).sort().pop()||''};
}
export async function browserRoute(req,res,kv,mode,q,leesJson){
  res.setHeader('cache-control','private, no-store');res.setHeader('x-content-type-options','nosniff');res.setHeader('x-robots-tag','noindex, nofollow');
  if(req.method==='GET'&&mode==='versie')return res.status(200).json({ok:true,version:VERSION,commit:process.env.VERCEL_GIT_COMMIT_SHA||''});
  if(req.method==='GET'&&mode==='beeld'){
    const id=String(q('id')||'');
    if(!/^[a-f0-9]{32}$/.test(id))return res.status(404).end();
    const data=await kv.get(PREFIX+'beeld:'+id);
    if(!data)return res.status(404).end();
    res.setHeader('content-type','image/jpeg');return res.status(200).send(Buffer.from(data,'base64'));
  }
  if(req.method==='GET'&&(mode==='opslag'||mode==='basis')){
    const pad=mode==='basis'?'basis/'+String(q('slot')||''):String(q('pad')||'');
    if(!/^(?:basis\/[a-f0-9]{32}|deploy\/[a-f0-9]{7}\/[a-f0-9]{32})$/.test(pad))return res.status(404).end();
    if(mode==='basis'){const m=(await basisMeta(kv))[pad.slice(6)];if(!m)return res.status(404).end();res.setHeader('x-basis-t',m.t||'');res.setHeader('x-basis-commit',m.commit||'')}
    try{
      const {get}=await import('@vercel/blob');const r=await get(BLOB_PREFIX+pad+'.jpg',{access:'private'});
      if(!r?.stream)return res.status(404).end();
      const chunks=[];for await(const c of r.stream)chunks.push(Buffer.from(c));
      res.setHeader('content-type','image/jpeg');return res.status(200).send(Buffer.concat(chunks));
    }catch{return res.status(404).end()}
  }
  const plan=await planFromKV(kv);
  if(req.method==='GET'&&mode==='plan')return res.status(200).json({ok:true,version:VERSION,projecten:plan});
  if(req.method==='POST'&&mode==='sense'){
    // Dagelijkse cognitieve SenseCheck op de GitHub-runner (taak mvuicd fase 2d): een eigen Claude-controleur
    // beoordeelt de echte browserbeelden. Vaste controleursnaam, dus nooit gelijk aan de bouw- of herstelagent.
    const body=leesJson(req.body)||{},p=String(body.project||'');
    if(!plan.some(x=>x.project===p)&&p!=='dashboard')return res.status(400).json({ok:false,fout:'Onbekend project'});
    const S=await import('./sensecheck.js');
    const r=await S.zetSensecheck(kv,p,{checks:Array.isArray(body.checks)?body.checks.slice(0,12):[],controleur:SENSE_CONTROLEUR},SENSE_CONTROLEUR);
    return res.status(r.ok?200:400).json({ok:r.ok,project:p,fout:r.fout,meldingen:r.meldingen,compleet:r.stand?.compleet,ontbreekt:r.stand?.ontbreekt});
  }
  if(req.method==='POST'&&mode==='meld'){
    const body=leesJson(req.body);const r=await saveBrowser(kv,plan,body);
    return res.status(r.ok?200:400).json(r);
  }
  return res.status(405).json({ok:false});
}
