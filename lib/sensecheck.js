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
    let v=null;try{v=await kv.get(PREFIX+id)}catch{}
    return sensecheckProject(id,v,nu);
  }));
  return {dag:datum(nu),projecten,compleet:projecten.filter(p=>p.compleet).length,kritiek:projecten.reduce((s,p)=>s+p.kritiek,0),fouten:projecten.reduce((s,p)=>s+p.fout,0)};
}
export async function zetSensecheck(kv, project, rapport, wie='', nu=Date.now(), deps={}) {
  if(!/^[a-z0-9-]{2,40}$/.test(project)||!rapport||!Array.isArray(rapport.checks)||!rapport.checks.length||rapport.checks.length>Object.keys(SENSE_CHECKS).length)
    return {ok:false,fout:'SenseCheck: project en 1-12 unieke checks vereist.'};
  const controleur=kort(rapport.controleur||wie,80);
  if(!controleur)return {ok:false,fout:'Geef de echte controleur/uitvoerder.'};
  const key=PREFIX+project, t=new Date(nu).toISOString();
  const oud=await kv.get(key)||{checks:{}}, checks={...oud.checks}, gezien=new Set(), fouten=[];
  // Valideer de hele melding vóór schrijven of taken maken.
  for(const c of rapport.checks) {
    const id=String(c?.id||''), status=String(c?.status||''), bewijs=kort(c?.bewijs,1200), url=urlVeilig(c?.url), beeld=urlVeilig(c?.beeld);
    if(!Object.hasOwn(SENSE_CHECKS,id)||gezien.has(id)||!STATUS.includes(status)||bewijs.length<8)
      return {ok:false,fout:'Onbekende/dubbele check, status of bewijs ontbreekt: '+id};
    gezien.add(id);
    if(['ok','fout'].includes(status)&&!url)return {ok:false,fout:'Een uitgevoerde check vereist de gecontroleerde HTTPS-URL: '+id};
    const vorig=checks[id];
    if(vorig?.status==='fout'&&status!=='fout'){
      // Geen wegpoetsen via niet-getest/n.v.t.; voor sluiting expliciete hertest door een andere controleur.
      if(status!=='ok'||c.hertest!==true||controleur===vorig.controleur){
        fouten.push(id+': open fout blijft staan; onafhankelijke hertest met bewijs vereist.');continue;
      }
    }
    const prioriteit=c.prioriteit==='kritiek'?'kritiek':c.prioriteit==='laag'?'laag':'hoog';
    const impact=kort(c.impact,300), herstel=kort(c.herstel,500);
    if(status==='fout'&&(!impact||!herstel))return {ok:false,fout:'Een fout vereist impact en herstelvoorstel: '+id};
    checks[id]={status,bewijs,url,beeld,prioriteit,impact,herstel,t,controleur,
      ...(status==='fout'?{eerste:vorig?.status==='fout'?vorig.eerste||vorig.t:t}:{}),
      ...(vorig?.status==='fout'&&status==='ok'?{hertest:true,vorigeFout:vorig.bewijs,hersteldOp:t}:{}),
    };
  }
  const stand={project,t,controleur,checks,taak:oud.taak||''};
  await kv.set(key,stand);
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
          if(u?.ok&&u.taak){stand.taak=u.taak;await kv.set(key,stand);}
          else fouten.push('Hersteltaak niet aangemaakt: '+kort(u?.fout,120));
        }
      }catch(e){fouten.push('Hersteltaak niet bevestigd: '+kort(e?.message,120))}
    }
  }
  return {ok:true,project,stand:sensecheckProject(project,stand,nu),meldingen:fouten};
}
