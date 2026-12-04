// Meldt de oordelen van de dagelijkse Claude-SenseCheck op de runner (taak mvuicd fase 2d) via de beschermde
// route ?sensebrowser=sense. Leest alleen SENSE_DIR/<project>/sensecheck.json; geen AI, geen andere netwerkadressen.
import fs from 'node:fs';
import path from 'node:path';
const DIR=process.env.SENSE_DIR||'',SECRET=process.env.VERCEL_BYPASS||'';
const API='https://hjdk-api-henq.vercel.app/api/mm/dashboard?sensebrowser=sense';
const IDS=['logica','ux','mobiel','ipad','desktop','werking','identiteit','conversie','inhoud','consistentie','compleet','regressie'];
export function schoon(r){
  if(!r||!Array.isArray(r.checks))return null;
  const gezien=new Set(),checks=[];
  for(const c of r.checks){
    const id=String(c?.id||'');if(!IDS.includes(id)||gezien.has(id))continue;gezien.add(id);
    let status=['ok','fout','niet-getest','nvt'].includes(c.status)?c.status:'niet-getest';
    const url=/^https:\/\//.test(String(c.url||''))?String(c.url):'';
    let bewijs=String(c.bewijs||'').slice(0,1200);
    // Zonder URL of bewijs geen ok/fout: eerlijk niet-getest in plaats van een geweigerde melding.
    if((status==='ok'||status==='fout')&&(!url||bewijs.length<8)){status='niet-getest';bewijs=(bewijs||'Geen bruikbaar bewijs')+' (zonder geteste URL of bewijs: niet-getest).'}
    if(status==='fout'&&(!c.impact||!c.herstel)){status='niet-getest';bewijs+=' (fout zonder impact of herstel: niet-getest).'}
    if(bewijs.length<8)bewijs='Geen bewijs beschikbaar op de runner.';
    checks.push({id,status,url,bewijs,...(status==='fout'?{prioriteit:['kritiek','hoog','laag'].includes(c.prioriteit)?c.prioriteit:'hoog',impact:String(c.impact).slice(0,300),herstel:String(c.herstel).slice(0,500)}:{}),...(c.hertest===true&&status==='ok'?{hertest:true}:{})});
  }
  return checks.length?{checks}:null;
}
async function main(){
  if(!DIR||!fs.existsSync(DIR)){console.log('Geen SenseCheck-map; niets te melden.');return}
  let ok=0,fout=0,leeg=0;
  for(const p of fs.readdirSync(DIR).filter(d=>/^[a-z0-9-]{2,40}$/.test(d)).sort()){
    const f=path.join(DIR,p,'sensecheck.json');
    if(!fs.existsSync(f)){leeg++;console.log(p+': geen oordeel van de controleur.');continue}
    let r=null;try{r=schoon(JSON.parse(fs.readFileSync(f,'utf8')))}catch{}
    if(!r){fout++;console.log(p+': oordeel onleesbaar.');continue}
    try{
      const res=await fetch(API,{method:'POST',headers:{'content-type':'application/json','x-vercel-protection-bypass':SECRET},body:JSON.stringify({project:p,...r}),redirect:'error',signal:AbortSignal.timeout(45000)});
      const j=await res.json().catch(()=>({}));
      if(res.ok&&j.ok){ok++;console.log(p+': gemeld, '+r.checks.length+' checks, nog ontbrekend '+j.ontbreekt+(j.meldingen?.length?' · '+j.meldingen.join(' | ').slice(0,200):''))}
      else{fout++;console.log(p+': geweigerd ('+res.status+') '+String(j.fout||'').slice(0,160))}
    }catch(e){fout++;console.log(p+': melden mislukt '+String(e.message||'').slice(0,80))}
  }
  console.log('SenseCheck runner: '+ok+' projecten gemeld, '+fout+' fouten, '+leeg+' zonder oordeel.');
  if(!ok||fout)process.exitCode=1;
}
if(import.meta.url===`file://${process.argv[1]}`)main();
