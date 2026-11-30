// A timed plan is operational evidence, never a new target, budget, campaign or proof of delivery.
import { werkvolgorde, metVoorgangers } from './werkvolgorde.js';
import { createHash } from 'node:crypto';
import { bewaarLeerfeit, leerUrl } from './doelo-geheugen.js';

const PLAN = 'mm:doelo:plan:v1:', DAY = 86400000;
const kort = (x, n = 400) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const dagVan = now => new Date(now - 4 * 3600000).toISOString().slice(0, 10);
const iso = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(s) && Number.isFinite(Date.parse(s));
const datum = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && Number.isFinite(Date.parse(s)) && new Date(Date.parse(s)).toISOString().slice(0, 10) === s;
const optionalNumber = x => x == null ? null : typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 1e9 ? x : undefined;

export function schoonDagplan(x, now = Date.now()) {
  if (!x || !datum(x.dag) || !kort(x.doelversie,100) || !Array.isArray(x.werk) || x.werk.length > 16 || !x.werk.length) return null;
  const delta = Date.parse(x.dag) - Date.parse(dagVan(now)); if (delta < -DAY || delta > 14 * DAY) return null;
  const werk = [];
  for (const y of x.werk) {
    if (!y || !/^[a-z0-9-]{2,48}$/.test(y.id || '') || !['output','lek','meting','controle'].includes(y.soort) || kort(y.wat).length < 8 || !kort(y.eigenaar,100)) return null;
    const begin = y.begin == null ? null : iso(y.begin) ? new Date(y.begin).toISOString() : false;
    const eind = y.eind == null ? null : iso(y.eind) ? new Date(y.eind).toISOString() : false;
    if (begin === false || eind === false || (begin && dagVan(Date.parse(begin)) !== x.dag) || (eind && dagVan(Date.parse(eind)) !== x.dag) || (begin && eind && eind <= begin)) return null;
    const status = y.status || 'gepland', bewijs = y.bewijs ? leerUrl(y.bewijs) : '', geleverd = y.geleverd == null ? null : iso(y.geleverd) ? new Date(y.geleverd).toISOString() : false;
    if (!['gepland','bezig','klaar','geblokkeerd'].includes(status) || geleverd === false || (geleverd && Date.parse(geleverd) > now) || (status === 'klaar' && (!bewijs || !geleverd))) return null;
    const aantal = optionalNumber(y.aantal), werkMinuten = optionalNumber(y.werkMinuten), kosten = optionalNumber(y.kosten);
    if ([aantal,werkMinuten,kosten].includes(undefined) || (aantal != null && !kort(y.eenheid,60)) || (kosten != null && !/^[A-Z]{3}$/.test(y.munt || ''))) return null;
    if (y.meetmoment != null && !iso(y.meetmoment)) return null;
    if(y.beslisVoor!=null&&(!iso(y.beslisVoor)||!kort(y.verliesBijUitstel,260)))return null;
    if(y.verlies!=null&&(!Number.isFinite(y.verlies.waarde)||y.verlies.waarde<0||y.verlies.uren!==24||!kort(y.verlies.eenheid,100)||!kort(y.verliesBijUitstel,260)))return null;
    const besluit={};
    if(y.aantalGeleverd!=null){
      if(!Number.isFinite(y.aantalGeleverd)||y.aantalGeleverd<0||aantal==null||!bewijs)return null;
      besluit.aantalGeleverd=y.aantalGeleverd;
    }
    if(y.beslisVoor)besluit.beslisVoor=new Date(y.beslisVoor).toISOString();
    if(y.verliesBijUitstel)besluit.verliesBijUitstel=kort(y.verliesBijUitstel,260);
    if(y.verlies)besluit.verlies={waarde:y.verlies.waarde,uren:24,eenheid:kort(y.verlies.eenheid,100)};
    if(y.versterkt)besluit.versterkt=kort(y.versterkt,160);
    const voorwaarden=y.voorwaarden||[];
    if(!Array.isArray(voorwaarden)||voorwaarden.length>8||voorwaarden.some(v=>!v||!/^([a-z][a-z0-9-]{0,29})$/.test(v.project)||!datum(v.dag)||v.dag>x.dag||!/^([a-z0-9-]{2,48})$/.test(v.id)||!kort(v.titel,100)))return null;
    werk.push({ ...besluit, ...(y.weekbijdrage?{weekbijdrage:kort(y.weekbijdrage,260)}:{}), ...(voorwaarden.length?{voorwaarden:voorwaarden.map(v=>({project:v.project,dag:v.dag,id:v.id,titel:kort(v.titel,100)}))}:{}), id:y.id, soort:y.soort, wat:kort(y.wat), ...(y.titel?{titel:kort(y.titel,100)}:{}), ...(y.waarom?{waarom:kort(y.waarom,240)}:{}), ...(y.toets?{toets:kort(y.toets,180)}:{}), ...(y.bijsturen?{bijsturen:kort(y.bijsturen,240)}:{}), ...(y.leervraag?{leervraag:kort(y.leervraag,180)}:{}), ...(y.vraag?{vraag:kort(y.vraag,160)}:{}), eigenaar:kort(y.eigenaar,100), begin, eind, status, aantal, eenheid:kort(y.eenheid,60), werkMinuten, kosten, munt:kort(y.munt,3), bijdrage:kort(y.bijdrage,400), beperking:kort(y.beperking,300), bewijs, geleverd, meetmoment:y.meetmoment ? new Date(y.meetmoment).toISOString() : null, afhankelijkVan:Array.isArray(y.afhankelijkVan)?[...new Set(y.afhankelijkVan)].slice(0,8):[] });
  }
  const ids = new Set(werk.map(w => w.id)); if (ids.size !== werk.length || werk.some(w => w.afhankelijkVan.some(id => !ids.has(id) || id === w.id))) return null;
  const walk = (id,seen) => { if (seen.has(id)) return false; const next = new Set([...seen,id]);return werk.find(w => w.id === id).afhankelijkVan.every(dep => walk(dep,next)); };
  if (!werk.every(w => walk(w.id,new Set()))) return null;
  if (werk.some(w => ['bezig','klaar'].includes(w.status) && w.afhankelijkVan.some(id => werk.find(d => d.id===id).status!=='klaar'))) return null;
  if (werk.some(w => w.begin && w.afhankelijkVan.some(id => { const d=werk.find(x=>x.id===id);return d.eind && d.eind>w.begin; }))) return null;
  const capaciteitMinuten = optionalNumber(x.capaciteitMinuten); if (capaciteitMinuten === undefined) return null;
  return { dag:x.dag, doelversie:kort(x.doelversie,100), werk, capaciteitMinuten, toelichting:kort(x.toelichting,500), bron:leerUrl(x.bron), tijdzone:'America/Curacao' };
}
export async function zetDoeloPlan(kv, project, x, wie, now = Date.now()) {
  const plan = schoonDagplan(x,now); if (!plan || !plan.bron) return { ok:false, fout:'Dagplan vereist bron, doelversie en maximaal 16 concrete werkregels met eigenaar; tijden zijn ISO met tijdzone of expliciet onbekend. Klaar vereist bewijs en geleverde tijd.' };
  if(plan.werk.some(w=>w.voorwaarden?.length)){
    const others=await leesDoeloPlannen(kv,Date.parse(plan.dag+'T12:00:00Z'));
    const graph=werkvolgorde(await metVoorgangers(kv,[...Object.entries(others).filter(([id])=>id!==project).map(([id,p])=>({...p,project:id})),{...plan,project}]));
    if(plan.werk.some(w=>{const v=graph(project,plan.dag,w.id);return v.cyclus||v.wachtOp.length&&['bezig','klaar'].includes(w.status)}))return {ok:false,fout:'Een voorafgaande stap staat open of de volgorde vormt een kring.'};
  }
  const key = PLAN + plan.dag, old = await kv.raw(['HGET',key,project]);
  let vorig = null;try { vorig = typeof old === 'string' ? JSON.parse(old) : old; } catch {}
  if (x.verwachteVersie && vorig?.versie !== x.verwachteVersie) return { ok:false, fout:'Dit dagplan is intussen gewijzigd. Lees de actuele versie.' };
  const versie = createHash('sha256').update(JSON.stringify(plan)).digest('hex').slice(0,20);
  if (vorig && x.alleenNieuw && vorig.versie !== versie) return {ok:false,fout:'Er bestaat al een dagplan. Voeg de acties samen met de actuele versie.'};
  if (vorig?.versie === versie) return { ok:true, bestaand:true, versie };
  const item = {...plan,project,versie,wie:kort(wie,80),t:new Date(now).toISOString()};
  await kv.raw(['HSET',key,project,JSON.stringify(item)]);await kv.raw(['EXPIRE',key,90*86400]);
  const leeropslag = await bewaarLeerfeit(kv,project,'dagplan',{vorigeVersie:vorig?.versie||null,versie,dag:plan.dag,doelversie:plan.doelversie,bron:plan.bron,capaciteitMinuten:plan.capaciteitMinuten,werk:plan.werk.map(w=>({id:w.id,soort:w.soort,wat:w.wat.slice(0,80),eigenaar:w.eigenaar.slice(0,50),begin:w.begin,eind:w.eind,status:w.status,aantal:w.aantal,eenheid:w.eenheid.slice(0,30),werkMinuten:w.werkMinuten,kosten:w.kosten,munt:w.munt,geleverd:w.geleverd,bewijs:w.bewijs.slice(0,120)}))},wie,now);
  return { ok:true, bericht:'Dagplan opgeslagen. Geplande output is geen geleverde output; doel, budget en toestemming blijven staan.',versie,leeropslag };
}
export async function leesDoeloPlannen(kv, now = Date.now()) {
  const h = await kv.raw(['HGETALL',PLAN+dagVan(now)]), a=Array.isArray(h)?h:Object.entries(h||{}).flat(),out={};
  for(let i=0;i+1<a.length;i+=2)try{out[a[i]]=typeof a[i+1]==='string'?JSON.parse(a[i+1]):a[i+1]}catch{}
  return out;
}

// The dashboard reads the calendar week in one Redis round trip, including today's plan.
export async function leesWeekDagplannen(kv, dag) {
  if (!datum(dag)) return {};
  const t=Date.parse(dag), maandag=t-((new Date(t).getUTCDay()+6)%7)*DAY;
  const dagen=Array.from({length:7},(_,i)=>new Date(maandag+i*DAY).toISOString().slice(0,10));
  let hashes;
  try { hashes=await kv.raw(['EVAL',"local a={} for i,k in ipairs(KEYS) do a[i]=redis.call('HGETALL',k) end return a",String(dagen.length),...dagen.map(d=>PLAN+d)]); } catch {}
  if (!Array.isArray(hashes)||hashes.length!==dagen.length) {
    const apart=await Promise.all(dagen.map(d=>leesDoeloPlannen(kv,Date.parse(d+'T12:00:00Z'))));
    return Object.fromEntries(dagen.map((d,i)=>[d,apart[i]]));
  }
  return Object.fromEntries(dagen.map((d,i)=>{
    const a=Array.isArray(hashes[i])?hashes[i]:Object.entries(hashes[i]||{}).flat(), out={};
    for(let j=0;j+1<a.length;j+=2)try{out[a[j]]=typeof a[j+1]==='string'?JSON.parse(a[j+1]):a[j+1]}catch{}
    return [d,out];
  }));
}
