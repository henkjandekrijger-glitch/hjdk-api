import { PROJECTEN } from './dashboard.js';
import { openDashboardSessie, dashboardKeuzeOk } from './dashboard-session.js';
import { zetTaken } from './taken.js';
import { dashboardHost, projectPage, projectMatch, projectOwner } from '../extensions/smart-screen/project.js';

const HOST = dashboardHost;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const prefix = 'mm:dash:scherm:';
const wachtrij = prefix + 'wachtrij';
const taakKey = 'mm:dash:taken';
const basis = 'https://' + HOST + '/api/mm/dashboard';
export const schermOpdracht = 'oplossen-en-publiceren';

export async function pakSchermtaak(kv,oud,nieuw,seconden) {
  const script=`
    local raw=redis.call('HGET',KEYS[1],ARGV[1])
    if not raw then return 0 end
    local v=cjson.decode(raw)
    if v.status~=ARGV[2] or (v.pakT or '')~=ARGV[3] or (v.hart or '')~=ARGV[4] or (v.nietVoor or '')~=ARGV[5] then return 0 end
    if not redis.call('SET',KEYS[2],ARGV[6],'NX','EX',ARGV[7]) then return 0 end
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[8])
    return 1`;
  return !!await kv.raw(['EVAL',script,2,taakKey,'mm:dash:taakslot:'+oud.id,oud.id,oud.status,oud.pakT || '',oud.hart || '',oud.nietVoor || '',nieuw.door,seconden,JSON.stringify(nieuw)]);
}

async function projecten(kv) {
  const ids = [...new Set([...PROJECTEN.map(p => p.id), ...await kv.raw(['SMEMBERS','mm:dash:lijst']) || []])];
  const standen = await kv.mget(...ids.map(id => 'mm:dash:' + id));
  const rows = ids.map((id,i) => {
    const p = {...PROJECTEN.find(p => p.id === id), ...standen[i]};
    return p.archief ? null : {id, naam: p.naam || id, site: p.site || ''};
  }).filter(Boolean);
  return rows.filter(p => projectOwner(p.id,rows) === p.id);
}

export function valideer(b) {
  if (!uuid.test(b.id) || typeof b.note !== 'string' || !b.note.trim() || b.note.trim().length > 2000) return null;
  let url;
  try { url = new URL(b.url); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 1400) return null;
  const melding={id:b.id,note:b.note.trim(),project:b.project,url:projectPage(url.href)};
  if(b.zonderBeeld===true)return b.jpeg==null ? melding : null;
  if (typeof b.jpeg !== 'string' || b.jpeg.length > 1200000 || !/^data:image\/jpeg;base64,\/[9]j\/[A-Za-z0-9+/=]+$/.test(b.jpeg)) return null;
  const image = Buffer.from(b.jpeg.split(',')[1], 'base64');
  if (image.length < 64 || image.readUInt16BE(image.length - 2) !== 0xffd9) return null;
  return {...melding,jpeg:b.jpeg};
}

// Store the evidence, decision and ordinary queue item together, even if Chrome retries after a timeout.
export async function bewaarSchermtaak(kv, x, besluit, capture, takenKey, besluitenKey) {
  const script = `
    local old=redis.call('HGET',KEYS[1],'taak')
    if old then return old end
    if redis.call('HEXISTS',KEYS[2],ARGV[1])==1 or redis.call('HEXISTS',KEYS[3],ARGV[3])==1 then
      return redis.error_reply('task id collision')
    end
    redis.call('HSET',KEYS[2],ARGV[1],ARGV[2])
    redis.call('HSET',KEYS[3],ARGV[3],ARGV[4])
    redis.call('HSET',KEYS[1],'taak',ARGV[1],'url',ARGV[6],'project',ARGV[7])
    if ARGV[5]~='' then redis.call('HSET',KEYS[1],'jpeg',ARGV[5]) end
    redis.call('ZADD',KEYS[4],ARGV[8],ARGV[1])
    return ARGV[1]`;
  const id = await kv.raw(['EVAL', script, 4, prefix + capture.id, takenKey, besluitenKey, wachtrij, x.id, JSON.stringify(x), besluit.id, JSON.stringify(besluit), capture.jpeg || '', capture.url,x.project,Date.parse(x.t)]);
  const project=id===x.id?x.project:await kv.raw(['HGET',prefix+capture.id,'project']);
  return ontvangst(capture.id,id,project);
}

const ontvangst=(id,taak,project)=>({ok:true,taak,project,status:'ontvangen',volg:basis+'?scherm=volg&id='+id});

// The ordinary project workers and the fallback claim the very same task and lease.
async function volgende(kv, nu=Date.now()) {
  const ids=await kv.raw(['ZRANGE',wachtrij,0,-1]);
  if(!ids.length)return null;
  const rows=await kv.raw(['HMGET',taakKey,...ids]);
  const stale=[];
  let first=null;
  for(const [i,raw] of rows.entries()){
    const x=raw && JSON.parse(raw);
    if(!x || x.status==='klaar'){stale.push(ids[i]);continue;}
    if(first || (x.account && x.account!=='chatgpt') || x.niet?.includes('chatgpt') || Date.parse(x.nietVoor)>nu)continue;
    if(x.status==='wacht' || (x.status==='bezig' && nu >= (Date.parse(x.leaseTot) || Date.parse(x.hart || x.pakT)+15*60000)))first=x.id;
  }
  if(stale.length)await kv.raw(['ZREM',wachtrij,...stale]);
  return first;
}

// A worker checks the requested behaviour on production. Tie that report to this
// claim and to a real output registered for this project at the same live URL.
export async function schermOplevering(kv,x,o) {
  if(x.status!=='bezig' || !x.pakT || o.pakT!==x.pakT)return {fout:'Haal de actuele claim met pakT op voor deze schermtaak.'};
  const b=o.bewijs || {}, controle=String(b.controle || '').trim(), versie=String(b.versie || '').trim();
  let u;
  try{u=new URL(o.link);}catch{return {fout:'Geef de productie-URL van de geteste wijziging.'};}
  if(u.protocol!=='https:' || u.username || u.password || u.href.length>300 || u.searchParams.has('scherm') || u.searchParams.has('zet'))return {fout:'Geef de productie-URL van de wijziging.'};
  if(b.omgeving!=='productie' || controle.length<12 || controle.length>500 || versie.length<4 || versie.length>160)return {fout:'Leg de productieversie en de uitkomst van de functionele controle vast in bewijs.versie en bewijs.controle, met bewijs.omgeving=productie.'};
  const rows=await projecten(kv);
  const match=projectMatch(u.href,rows);
  if(match.project!==x.project && !match.kandidaten?.includes(x.project))return {fout:'De productielink hoort niet bij het project van deze schermtaak.'};
  const outputs=await kv.get('mm:dash:out:'+x.project);
  const item=Array.isArray(outputs) && outputs.find(v=>v.id===o.output && v.link===o.link && Date.parse(v.t)>=Date.parse(x.t));
  if(!item)return {fout:'Registreer eerst de output bij dit project met dezelfde productielink.'};
  return {omgeving:'productie',versie,controle};
}

export async function sluitSchermtaak(kv,x,vorige) {
  // Compare the exact version read by the worker before releasing the claim.
  const script=`
    local raw=redis.call('HGET',KEYS[1],ARGV[1])
    if not raw then return 0 end
    local v=cjson.decode(raw)
    if v.status~='bezig' or v.pakT~=ARGV[2] or v.door~=ARGV[3] then return 0 end
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[4])
    redis.call('HSET',KEYS[3],'live',ARGV[5])
    redis.call('EXPIRE',KEYS[3],7776000)
    redis.call('ZREM',KEYS[4],ARGV[1])
    if redis.call('GET',KEYS[2])==ARGV[3] then redis.call('DEL',KEYS[2]) end
    return 1`;
  const receipt={taak:x.id,project:x.project,status:'live',link:x.link,resultaat:x.resultaat,bewijs:x.bewijs,t:x.klaarT};
  return !!await kv.raw(['EVAL',script,4,taakKey,'mm:dash:taakslot:'+x.id,prefix+x.scherm.id,wachtrij,x.id,vorige,x.door,JSON.stringify(x),JSON.stringify(receipt)]);
}

// The common lease CAS already committed completion. A retry may repair this
// receipt, but can never publish a receipt for a different claim.
export async function registreerSchermReceipt(kv,x) {
  const receipt={taak:x.id,project:x.project,status:'live',link:x.link,resultaat:x.resultaat,bewijs:x.bewijs,t:x.klaarT};
  const script=`
    local raw=redis.call('HGET',KEYS[1],ARGV[1]); if not raw then return 0 end
    local v=cjson.decode(raw)
    if v.status~='klaar' or v.pakT~=ARGV[2] or tonumber(v.fence or 0)~=tonumber(ARGV[3]) then return 0 end
    redis.call('HSET',KEYS[2],'live',ARGV[4]); redis.call('EXPIRE',KEYS[2],7776000)
    redis.call('ZREM',KEYS[3],ARGV[1]); return 1`;
  return !!await kv.raw(['EVAL',script,3,taakKey,prefix+x.scherm.id,wachtrij,x.id,x.pakT,x.fence || 0,JSON.stringify(receipt)]);
}

const html = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function volg(kv,id) {
  const [taak,live]=await kv.raw(['HMGET',prefix+id,'taak','live']);
  if(!taak)return null;
  if(live)return JSON.parse(live);
  const raw=await kv.raw(['HGET',taakKey,taak]);
  if(!raw)return {taak,status:'gearchiveerd'};
  const x=JSON.parse(raw);
  return {taak,project:x.project,status:x.status,reden:x.reden || x.vraag || '', ...(x.status==='klaar'?{resultaat:x.resultaat,link:x.link}: {})};
}

export async function schermRoute(req, res, kv, mode, url) {
  const origin = 'https://' + HOST;
  res.setHeader('cache-control','private, no-store');
  res.setHeader('x-content-type-options','nosniff');
  res.setHeader('x-robots-tag','noindex, nofollow');
  if (req.headers.host !== HOST || (req.headers['x-forwarded-host'] || HOST) !== HOST) return res.status(403).end();
  if (mode === 'koppel' && req.method === 'GET') {
    const s = await openDashboardSessie(kv,req,res);
    res.setHeader('content-type','text/html; charset=utf-8');
    return res.status(200).send('<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="scherm-sessie" content="'+s.csrf+'"><title>Smart Screen · hnkjn.me</title><main style="max-width:38rem;margin:12vh auto;padding:1rem;font:18px/1.5 system-ui"><h1>Smart Screen is verbonden</h1><p>Ga terug naar je selectie. Je kunt de taak nu versturen.</p></main></html>');
  }
  if (mode === 'projecten' && req.method === 'GET') return res.status(200).json({versie:'1.2.0',projecten:await projecten(kv)});
  if (mode === 'herken' && req.method === 'GET') {
    let page;
    try { page=projectPage(url.searchParams.get('pagina')); } catch { return res.status(400).json({fout:'Ongeldig pagina-adres.'}); }
    return res.status(200).json(projectMatch(page,await projecten(kv)));
  }
  if (mode === 'volgende' && req.method === 'GET') return res.status(200).json({taak:await volgende(kv)});
  if (mode === 'volg' && req.method === 'GET' && uuid.test(url.searchParams.get('id'))) {
    const state=await volg(kv,url.searchParams.get('id'));
    if(!state)return res.status(404).end();
    if(url.searchParams.get('vorm')==='json')return res.status(200).json(state);
    const label=({wacht:'In de wachtrij',bezig:'Wordt opgelost',jij:'Wacht op jouw antwoord',live:'Live gecontroleerd',weg:'Weggehaald',klaar:'Afgerond',gearchiveerd:'Gearchiveerd'})[state.status] || 'Ontvangen';
    const refresh=['wacht','bezig'].includes(state.status)?'<meta http-equiv="refresh" content="45">':'';
    const link=state.link?.startsWith('https://')?'<p><a href="'+html(state.link)+'">Open het resultaat</a></p>':'';
    res.setHeader('content-type','text/html; charset=utf-8');
    return res.status(200).send('<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+refresh+'<title>Smart Screen · '+html(label)+'</title><main style="max-width:36rem;margin:12vh auto;padding:1rem;font:18px/1.5 system-ui"><p>Smart Screen · '+html(state.project)+' · '+html(state.taak)+'</p><h1>'+html(label)+'</h1><p>'+html(state.resultaat || state.reden)+'</p><p>'+html(state.bewijs?.controle)+'</p>'+link+'<a href="/dashboard?project='+encodeURIComponent(state.project || '')+'">Open project</a></main></html>');
  }
  if (mode === 'beeld' && req.method === 'GET' && uuid.test(url.searchParams.get('id'))) {
    const img = await kv.raw(['HGET',prefix+url.searchParams.get('id'),'jpeg']);
    if (!img) return res.status(404).end();
    res.setHeader('content-type','image/jpeg');
    return res.status(200).send(Buffer.from(img.split(',')[1],'base64'));
  }
  if (mode !== 'taak' || req.method !== 'POST') return res.status(405).end();
  const b = req.body;
  if (!b || typeof b !== 'object' || !(await dashboardKeuzeOk(kv,req,b))) return res.status(403).json({ok:false,fout:'Log opnieuw in op je dashboard.'});
  const cap = valideer(b);
  if (!cap) return res.status(400).json({ok:false,fout:'Controleer je opdracht, het pagina-adres en een eventuele uitsnede.'});
  const [eerder,eerderProject]=await kv.raw(['HMGET',prefix+cap.id,'taak','project']);
  if(eerder)return res.status(200).json(ontvangst(cap.id,eerder,eerderProject));
  const rows=await projecten(kv), match=projectMatch(cap.url,rows), choice=projectOwner(cap.project,rows);
  if(b.keuze==='herkend' && choice!==match.project)return res.status(409).json({ok:false,fout:'Het project is gewijzigd. Klik op Opnieuw verbinden en controleer het project.'});
  cap.project=choice || (!cap.project && match.project);
  if(!cap.project)return res.status(400).json({ok:false,fout:'Kies het juiste project.'});
  cap.opdracht=schermOpdracht;
  const beeld = cap.jpeg ? ' | Uitsnede met markering: ' + origin + '/api/mm/dashboard?scherm=beeld&id=' + cap.id : '';
  const tekst = cap.note + beeld + ' | Pagina: ' + cap.url;
  const result = await zetTaken(kv,{taak:{tekst,project:cap.project}},'Henkjan',Date.now(),{henkjan:true,scherm:cap});
  return res.status(result.ok ? 200 : 400).json(result);
}
