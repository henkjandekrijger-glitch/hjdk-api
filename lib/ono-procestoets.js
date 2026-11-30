import { leerUrl } from './doelo-geheugen.js';

const sleutel='mm:projectregie:ono-procestoets:v1';
const eerste='2026-12-07';
const week=7*86400000;
const lees=x=>typeof x==='string'?JSON.parse(x):x;
const kort=v=>typeof v==='string'?v.trim().slice(0,440):'';

export function meetOnOProces(d) {
  const cijfers={actief:0,wacht:0,inEvaluatie:0,metToets:0,toetsVerlopen:0,afgerond:0,metLes:0,vergelijkbareRamingen:0};
  const groepen=new Map(), gezien=new Set(), nu=Date.parse(d.gemaakt);
  for(const r of d.sturing.rijen)for(const x of r.output?.inzet||[]){
    const sleutel=r.id+'|'+x.ref;
    if(gezien.has(sleutel))continue;
    gezien.add(sleutel);
    const fase=x.volgorde;
    if(!fase)continue;
    if(fase.lijst==='werk')cijfers.actief++;
    if(fase.lijst==='wacht')cijfers.wacht++;
    if(fase.lijst==='evaluatie'){
      cijfers.inEvaluatie++;
      if(fase.toets){cijfers.metToets++;if(Date.parse(fase.toets)<=nu)cijfers.toetsVerlopen++;}
    }
    const e=x.evaluatie,f=x.eersteVerwachting;
    if(fase.lijst==='geleerd'){cijfers.afgerond++;if(e?.les)cijfers.metLes++;}
    if(!Number.isFinite(e?.waarde)||e.dekking!=='volledig'||!['experiment','direct'].includes(e.toerekening)||!Number.isFinite(f?.waarde)||f.fase!=='voor-levering'||f.eenheid!==e.eenheid||f.periode!==e.periode||f.doelversie!==e.doelversie||Date.parse(f.t)>=Date.parse(e.gezien))continue;
    const k=JSON.stringify([r.id,f.doelversie,f.eenheid,f.periode]);
    const g=groepen.get(k)||{project:r.id,doelversie:f.doelversie,eenheid:f.eenheid,periode:f.periode,n:0,somFout:0,metBand:0,binnenBand:0,totaleBreedte:0};
    g.n++;g.somFout+=Math.abs(e.waarde-f.waarde);
    if(Number.isFinite(f.laag)&&Number.isFinite(f.hoog)){g.metBand++;g.binnenBand+=Number(e.waarde>=f.laag&&e.waarde<=f.hoog);g.totaleBreedte+=f.hoog-f.laag;}
    groepen.set(k,g);cijfers.vergelijkbareRamingen++;
  }
  return {cijfers,kalibratie:[...groepen.values()].map(g=>({...g,gemiddeldeFout:g.somFout/g.n})),bronVolledig:!d.sturing.outputregie?.onbereikbaar};
}

export async function leesProcesToets(kv,d,now=Date.now()){
  const gemeten=meetOnOProces(d);
  let historie;
  try{
    const raw=await kv.raw(['HGETALL',sleutel]);
    historie=(Array.isArray(raw)?raw.filter((_,i)=>i%2):Object.values(raw||{})).map(lees).filter(x=>x?.datum).sort((a,b)=>b.datum.localeCompare(a.datum));
  }catch{return {...gemeten,onbereikbaar:true,volgende:null};}
  const nulmeting=historie.find(x=>x.soort==='nulmeting')||null;
  const laatste=historie.find(x=>x.soort==='week')||null;
  let datum=eerste;
  if(laatste){
    const lokaal=new Date(Date.parse(laatste.gemeten)-4*3600000);
    const weekdag=(lokaal.getUTCDay()+6)%7;
    datum=new Date(Date.parse(lokaal.toISOString().slice(0,10))-weekdag*86400000+week).toISOString().slice(0,10);
  }
  const volgende=datum+'T09:30:00-04:00';
  return {...gemeten,nulmeting,laatste,vorige:historie.filter(x=>x.soort==='week')[1]||null,volgende,aanDeBeurt:now>=Date.parse(volgende)};
}

export async function bewaarProcesToets(kv,o,wie,now=Date.now()){
  if(o.project!=='dashboard'||!['nulmeting','week'].includes(o.soort)||!kort(o.bevinding)||!kort(o.vervolg)||!leerUrl(o.bron))return {ok:false,fout:'Geef de bevinding, het concrete vervolg en de meetbron voor de procestoets.'};
  const {dashData}=await import('./dashboard.js');
  const d=await dashData(kv,{alleenLezen:true}),p=d.sturing.onoProces;
  if(!p||p.onbereikbaar||!p.bronVolledig)return {ok:false,fout:'De procestoets mist een betrouwbare bronstand.'};
  const veld=o.soort==='nulmeting'?'nulmeting':String(o.datum||'');
  if(o.soort==='week'&&(!/^\d{4}-\d\d-\d\d$/.test(veld)||veld!==p.volgende.slice(0,10)||!p.aanDeBeurt)){
    const bestaand=/^\d{4}-\d\d-\d\d$/.test(veld)&&await kv.raw(['HGET',sleutel,veld]);
    return bestaand?{ok:true,bestaand:true,toets:lees(bestaand)}:{ok:false,fout:'Gebruik de open toetsdatum uit sturing.onoProces.volgende zodra die aan de beurt is.'};
  }
  const datum=o.soort==='nulmeting'?new Date(now-4*3600000).toISOString().slice(0,10):veld;
  const toets={datum,soort:o.soort,gemeten:d.gemaakt,wie,bevinding:kort(o.bevinding),vervolg:kort(o.vervolg),bron:leerUrl(o.bron),cijfers:p.cijfers,kalibratie:p.kalibratie};
  const nieuw=Number(await kv.raw(['HSETNX',sleutel,veld,JSON.stringify(toets)]))===1;
  if(nieuw&&o.soort==='week'){
    const keys=await kv.raw(['HKEYS',sleutel]);
    const oud=(keys||[]).filter(k=>k!=='nulmeting'&&Date.parse(k)<Date.parse(datum)-52*week);
    if(oud.length)await kv.raw(['HDEL',sleutel,...oud]);
  }
  return {ok:true,bestaand:!nieuw,toets:nieuw?toets:lees(await kv.raw(['HGET',sleutel,veld]))};
}
