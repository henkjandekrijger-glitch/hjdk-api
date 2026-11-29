import { createHash,randomUUID } from 'node:crypto';
import { PB } from './shopdirect.js';
const queue='gw:myway:postback:pending';
const ids={localbrief:[12205961,27846537,27846544],'b2b-joint':[12205953,27846515,27846522],uk:[12205546,27845901,27845908],us:[12205549,27845911,27845918]};
export function geldig(m,ad){
  const x=ids[m];return !!(x&&ad&&String(ad.campaign)===String(x[0])&&/^\d+$/.test(ad.creative)&&Number(ad.creative)>=x[1]&&Number(ad.creative)<=x[2]&&/^[A-Za-z0-9_-]{8,180}$/.test(ad.click));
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
