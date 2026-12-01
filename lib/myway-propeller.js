import { kiesAdvertentieIngang, lokaleThemas } from './myway-advertentie-ingang.js';
import { createHash,randomUUID } from 'node:crypto';
const queue='gw:myway:postback:pending';
const ids={localbrief:[12205961,27846537,27846544],'b2b-joint':[12205953,27846515,27846522],uk:[12205546,27845901,27845908],us:[12205549,27845911,27845918]};
// 1 dec 2026: LOW-kopieen van UK en US (user_activity kan niet op een lopende campagne worden gewijzigd)
const extra={uk:[12215375,27859734,27859741],us:[12215377,27859750,27859757]};
export function geldig(m,ad){
  const x=m==='localbrief' && String(ad?.campaign)==='12209496'?[12209496,27851478,27851485]:(extra[m]&&String(ad?.campaign)===String(extra[m][0])?extra[m]:ids[m]);return !!(x&&ad&&String(ad.campaign)===String(x[0])&&/^\d+$/.test(ad.creative)&&Number(ad.creative)>=x[1]&&Number(ad.creative)<=x[2]&&/^[A-Za-z0-9_-]{8,180}$/.test(ad.click));
}
// A visible page and actual chat turns are separate events. Store only hashed,
// short-lived deduplication keys, never an ad click ID in the hourly counters.
export async function lokaleStap(kv,ad,stap,land=''){
  if(!geldig('localbrief',ad) || !['zichtbaar','gestart','vervolg'].includes(stap))return false;
  const markt=({GB:'uk',US:'us'})[String(land).toUpperCase()] || 'onbekend';
  const click=createHash('sha256').update(ad.click).digest('hex');
  const uur=new Date().toISOString().slice(0,13);
  const toewijzing = ad.ingang && kiesAdvertentieIngang({...ad, localBusiness:true, utm:'propeller/localbrief'}, 'en', lokaleThemas);
  const groep = toewijzing && toewijzing.arm === ad.ingang ? ad.campaign+':'+ad.ingang+':' : '';
  // A stage belongs to the experiment only once the browser actually showed
  // this opening. A fast first answer can arrive before the visibility request.
  const lua = `-- myway:lokale-stap
local nieuw = redis.call('SET',KEYS[1],'1','NX','EX',604800)
if nieuw then
  for i=1,3 do redis.call('HINCRBY',KEYS[2],ARGV[i],1) end
  redis.call('EXPIRE',KEYS[2],1209600)
end
if ARGV[4] ~= '' then
  redis.call('HSETNX',KEYS[4],'groep',ARGV[4])
  if redis.call('HGET',KEYS[4],'groep') == ARGV[4] and redis.call('HSETNX',KEYS[4],ARGV[5],1) == 1 then
    redis.call('EXPIRE',KEYS[4],604800)
    if redis.call('HEXISTS',KEYS[4],'zichtbaar') == 1 then
      for _,stap in ipairs({'zichtbaar','gestart','vervolg'}) do
        if redis.call('HEXISTS',KEYS[4],stap) == 1 and redis.call('HSETNX',KEYS[4],'geteld:'..stap,1) == 1 then
          redis.call('HINCRBY',KEYS[3],ARGV[4]..stap,1)
        end
      end
      redis.call('EXPIRE',KEYS[3],2592000)
    end
  end
end
return nieuw and 1 or 0`;
  return !!Number(await kv.raw(['EVAL',lua,4,'gw:local:evt:'+stap+':'+click,'gw:goalo:hour:'+uur,
    'cm:myway:lokale-ingang:v1','gw:local:ingang:v1:'+click,'local:'+stap,'local:'+markt+':'+stap,
    'cm:'+ad.campaign+':'+ad.creative+':'+stap,groep,stap]));
}
export async function meldGebruik(kv,markt,ad){
  if(!geldig(markt,ad))return;
  const key=createHash('sha256').update(ad.click).digest('hex');
  const added=await kv.raw(['EVAL',"if redis.call('EXISTS',KEYS[1])==1 then return 0 end; redis.call('SET',KEYS[1],ARGV[1],'EX',604800); redis.call('ZADD',KEYS[2],ARGV[2],ARGV[3]); return 1",2,'gw:myway:pb:'+key,queue,JSON.stringify({click:ad.click,markt,campaign:ad.campaign,creative:ad.creative}),Date.now(),key]);
  if(Number(added))await verzend(kv,key);
}
async function verzend(kv,key){
  const record='gw:myway:pb:'+key, lock=record+':lock', owner=randomUUID();
  if(!await kv.raw(['SET',lock,owner,'NX','EX',30]))return;
  try {
    const ad=await kv.get(record);
    if(!ad||ad==='sent'){await kv.raw(['ZREM',queue,key]);return;}
    const {PB}=await import('./shopdirect.js');
    const r=await fetch(PB.pa.replace('{clickid}',encodeURIComponent(ad.click)),{signal:AbortSignal.timeout(3500),redirect:'error'});
    if(!r.ok){await kv.raw(['ZADD',queue,Date.now()+3600000,key]);return;}
    const day=new Date().toISOString().slice(0,10);
    await kv.raw(['EVAL',"redis.call('SET',KEYS[1],'sent','EX',604800);redis.call('ZREM',KEYS[2],ARGV[1]);redis.call('HINCRBY',KEYS[3],ARGV[2],1);redis.call('EXPIRE',KEYS[3],2592000);return 1",3,record,queue,'gw:myway:pb-ok:'+day,key,ad.campaign+':'+ad.creative]);
  }finally{await kv.raw(['EVAL',"if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0",1,lock,owner]);}
}
export async function herhaal(kv){
  const due=await kv.raw(['ZRANGEBYSCORE',queue,0,Date.now(),'LIMIT',0,20]);
  await Promise.allSettled((due||[]).map(key=>verzend(kv,key)));
}
