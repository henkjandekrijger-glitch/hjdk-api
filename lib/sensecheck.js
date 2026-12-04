// Oversight / SenseCheck: onafhankelijke, aantoonbare gebruikscontrole per actief project.
// Een status 'klaar' van de hersteltaak is geen bewijs dat een fout is opgelost.
export const SENSE_CHECKS = {
  logica:'Common sense', ux:'UX en duidelijkheid', mobiel:'Mobiel (390 × 844)',
  ipad:'iPad (768 × 1024)', desktop:'Desktop (1440 × 900)', werking:'Knoppen, links en gebruikersreis',
  identiteit:'Domein, merk, canonical en metadata', conversie:'Primaire actie zichtbaar en bereikbaar',
  inhoud:'Inhoud en duplicaten', consistentie:'Consistentie tussen onderdelen',
  compleet:'Afgeronde productie', regressie:'Eerdere fouten en nieuwe wijzigingen',
};
const STATUS = ['ok','fout','niet-getest','nvt'];
const PREFIX = 'mm:sensecheck:';
const HOST = 'https://hjdk-api-henq.vercel.app';
const kort = (x,n=400) => String(x??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
const datum = n => new Date(n-4*3600e3).toISOString().slice(0,10);
const urlVeilig = s => {
  try {
    const u = new URL(String(s||''));
    if(u.protocol!=='https:'||u.username||u.password) return '';
    for(const k of [...u.searchParams.keys()]) if(/token|key|secret|bypass|password|signature|session|auth|code/i.test(k)) u.searchParams.delete(k);
    return u.href.slice(0,500);
  } catch { return ''; }
};
export function sensecheckProject(project, vorige, nu=Date.now()) {
  const checks=Object.entries(SENSE_CHECKS).map(([id,naam])=>{
    const v=vorige?.checks?.[id];
    if(!v)return {id,naam,status:'niet-getest',bewijs:'Nog geen controlebewijs ontvangen.'};
    // Open fouten blijven zichtbaar ook als de volgende ronde ze niet kon hertesten.
    if(v.status==='fout')return {...v,id,naam,vers:!!v.t&&datum(Date.parse(v.t))===datum(nu)};
    if(!v.t||datum(Date.parse(v.t))!==datum(nu))return {...v,id,naam,status:'niet-getest',bewijs:'Vandaag nog niet gecontroleerd. Laatste bewijs: '+v.bewijs};
    return {...v,id,naam};
  });
  const fout=checks.filter(c=>c.status==='fout').length;
  const kritiek=checks.filter(c=>c.status==='fout'&&c.prioriteit==='kritiek').length;
  const ontbreekt=checks.filter(c=>c.status==='niet-getest'||c.vers===false).length;
  return {project,checks,fout,kritiek,ontbreekt,compleet:ontbreekt===0,t:vorige?.t||'',taak:vorige?.taak||'',controleur:vorige?.controleur||''};
}
export async function leesSensecheck(kv, ids, nu=Date.now()) {
  const projecten=await Promise.all([...new Set(ids||[])].map(async id=>{
    let v=null;try{v=await leesStand(kv,id)}catch{}
    return sensecheckProject(id,v,nu);
  }));
  return {dag:datum(nu),projecten,compleet:projecten.filter(p=>p.compleet).length,kritiek:projecten.reduce((s,p)=>s+p.kritiek,0),fouten:projecten.reduce((s,p)=>s+p.fout,0)};
}
// Per check een eigen hashveld (mm:sensecheck:h:<project>) met compare-and-set, zodat gelijktijdige
// rapporten elkaar niet overschrijven (fase 2, taak mvuicd). Het oude blob blijft leesbaar als basis.
const CAS="local a=redis.call('HGET',KEYS[1],ARGV[1]); if (a or '')~=ARGV[2] then return 0 end; redis.call('HSET',KEYS[1],ARGV[1],ARGV[3]); return 1";
const pj=s=>{try{return typeof s==='string'?JSON.parse(s):s}catch{return null}};
async function hashChecks(kv,project){const raw=await kv.raw(['HGETALL',PREFIX+'h:'+project]).catch(()=>null)||[];const o={};if(Array.isArray(raw)){for(let i=0;i+1<raw.length;i+=2){const v=pj(raw[i+1]);if(v)o[raw[i]]=v}}else for(const [k,v] of Object.entries(raw)){const x=pj(v);if(x)o[k]=x}return o}
async function leesStand(kv,project){const oud=await kv.get(PREFIX+project).catch(()=>null),h=await hashChecks(kv,project);if(!oud&&!Object.keys(h).length)return null;return {...(oud||{}),checks:{...(oud?.checks||{}),...h}}}
function volgende(vorig,c,controleur,t){
  const status=String(c.status),url=urlVeilig(c?.url),beeld=urlVeilig(c?.beeld),bewijs=kort(c?.bewijs,1200);
  if(vorig?.status==='fout'&&status!=='fout'&&(status!=='ok'||c.hertest!==true||controleur===vorig.controleur))return null;
  const prioriteit=c.prioriteit==='kritiek'?'kritiek':c.prioriteit==='laag'?'laag':'hoog';
  return {status,bewijs,url,beeld,prioriteit,impact:kort(c.impact,300),herstel:kort(c.herstel,500),t,controleur,
    ...(status==='fout'?{eerste:vorig?.status==='fout'?vorig.eerste||vorig.t:t}:{}),
    ...(vorig?.status==='fout'&&status==='ok'?{hertest:true,vorigeFout:vorig.bewijs,hersteldOp:t}:{})};
}
export async function zetSensecheck(kv, project, rapport, wie='', nu=Date.now(), deps={}) {
  if(!/^[a-z0-9-]{2,40}$/.test(project)||!rapport||!Array.isArray(rapport.checks)||!rapport.checks.length||rapport.checks.length>Object.keys(SENSE_CHECKS).length)
    return {ok:false,fout:'SenseCheck: project en 1-12 unieke checks vereist.'};
  const controleur=kort(rapport.controleur||wie,80);
  if(!controleur)return {ok:false,fout:'Geef de echte controleur/uitvoerder.'};
  const key=PREFIX+project, t=new Date(nu).toISOString();
  const oud=await leesStand(kv,project)||{checks:{}}, checks={...oud.checks}, gezien=new Set(), fouten=[];
  // Valideer de hele melding vóór schrijven of taken maken.
  for(const c of rapport.checks) {
    const id=String(c?.id||''), status=String(c?.status||''), bewijs=kort(c?.bewijs,1200), url=urlVeilig(c?.url);
    if(!Object.hasOwn(SENSE_CHECKS,id)||gezien.has(id)||!STATUS.includes(status)||bewijs.length<8)
      return {ok:false,fout:'Onbekende/dubbele check, status of bewijs ontbreekt: '+id};
    gezien.add(id);
    if(['ok','fout'].includes(status)&&!url)return {ok:false,fout:'Een uitgevoerde check vereist de gecontroleerde HTTPS-URL: '+id};
    if(status==='fout'&&(!kort(c.impact,300)||!kort(c.herstel,500)))return {ok:false,fout:'Een fout vereist impact en herstelvoorstel: '+id};
  }
  const H=PREFIX+'h:'+project, Z=deps.zse===false?null:(deps.zse||await import('./zse.js').catch(()=>null));
  for(const c of rapport.checks){
    const id=String(c.id);let klaar=false;
    for(let i=0;i<6&&!klaar;i++){
      const raw=await kv.raw(['HGET',H,id]);const vorig=pj(raw)||oud.checks?.[id];
      const nxt=volgende(vorig,c,controleur,t);
      if(!nxt){fouten.push(id+': open fout blijft staan; onafhankelijke hertest met bewijs vereist.');checks[id]=vorig;klaar=true;break}
      if(Number(await kv.raw(['EVAL',CAS,1,H,id,raw||'',JSON.stringify(nxt)]))===1){checks[id]=nxt;klaar=true}
    }
    if(!klaar){fouten.push(id+': gelijktijdige melding, niet opgeslagen; meld opnieuw.');continue}
    // Regressiebibliotheek (lib/zse.js): elke bevestigde fout wordt een regel + eigen bevinding; een
    // onafhankelijke hertest sluit de open bevindingen van deze check.
    if(Z)try{
      const v=checks[id];
      if(v?.status==='fout'&&v.controleur===controleur&&v.t===t)await Z.registreer(kv,{project,check:id,url:v.url,bewijs:v.bewijs,prioriteit:v.prioriteit,herstel:v.herstel,door:controleur,bron:'sensecheck'},nu);
      if(v?.hertest&&v.hersteldOp===t)for(const b of await Z.openVoor(kv,project,id))await Z.hertest(kv,{voorval:b.id,door:controleur,status:'ok',url:v.url,bewijs:v.bewijs},nu);
    }catch(e){fouten.push('Regressiebibliotheek: '+kort(e?.message,100))}
  }
  const stand={project,t,controleur,checks,taak:oud.taak||''};
  // Meta apart; checks staan in het hashveld en worden hier niet teruggeschreven.
  await kv.set(key,{project,t,controleur,checks:(await kv.get(key).catch(()=>null))?.checks||{},taak:stand.taak});
  const open=Object.entries(checks).filter(([,c])=>c.status==='fout');
  if(open.length){
    // Eén taak per project zolang er nog een herstelopdracht loopt.
    // Atomic slot beperkt dubbele opdrachten door gelijktijdige auditmeldingen.
    const slot=PREFIX+'taakslot:'+project;
    if(await kv.raw(['SET',slot,'1','NX','EX','120'])){
      try{
        const T=deps.taken||await import('./taken.js');
        const lijst=await T.leesTaken(kv);
        const bestaand=(lijst.taken||[]).find(x=>x.id===stand.taak&&['wacht','bezig','jij'].includes(x.status));
        if(!bestaand){
          const tekst='Oversight/SenseCheck: herstel bewezen fouten op productie. Project '+project+'. '+open.map(([id,c])=>SENSE_CHECKS[id]+' ['+c.prioriteit+'] '+c.url+' — '+c.bewijs+'; impact: '+c.impact+'; herstel: '+c.herstel).join(' | ').slice(0,1600)+'. Gebruik bestaande mandaten; geen wijzigingen aan geld/gegevens zonder toestemming. Test alle betrokken apparaten en laat een andere controleur de SenseCheck per check met hertest:true en bewijs melden. Een klaarmelding sluit geen fout. Kijk voor alle open bevindingen in Regie → Health.';
          const u=await T.zetTaken(kv,{taak:{project,tekst,zwaarte:open.some(([,c])=>c.prioriteit==='kritiek')?'zwaar':'gewoon'}},'sensecheck',nu,{snel:true});
          if(u?.ok&&u.taak){stand.taak=u.taak;const m=await kv.get(key).catch(()=>null)||{};await kv.set(key,{...m,taak:u.taak});}
          else fouten.push('Hersteltaak niet aangemaakt: '+kort(u?.fout,120));
        }
      }catch(e){fouten.push('Hersteltaak niet bevestigd: '+kort(e?.message,120))}
    }
  }
  return {ok:true,project,stand:sensecheckProject(project,stand,nu),meldingen:fouten};
}
