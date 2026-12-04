// Content/UX observations on the existing Mensmeter visit, with its existing human verdict.
// No new visitor ID, endpoint, cookie, IP, fingerprint or model call.
import {createHash} from 'node:crypto';
const PREFIX='mm:todayin:reading:',VERSION='reading-v1';
const METRICS=['eligible','read20','depth50','depth90','feedSeen','nextClick'];
export function readingPayload(value,{edition,page,origin}={}){
 if(!value||value.version!==VERSION||value.test||!edition)return null;
 try{
  const u=new URL(/^https?:\/\//.test(page)?page:'https://'+page),o=new URL(origin);
  if(u.origin!==o.origin||u.protocol!=='https:'||u.username||u.password||u.pathname.length>260)return null;
  const path=u.pathname;
  if(!/\/(?:nieuws|wereld|artikel|article|dossier|dossiers)\//.test(path)||/\/(?:api|bevestigen|afmelden|login)\//.test(path))return null;
  const article=createHash('sha256').update(u.origin+path).digest('hex').slice(0,20);
  let next='';
  if(value.next){const n=new URL(value.next,u.origin);if(n.origin===u.origin&&!n.username&&!n.password&&/\/(?:nieuws|wereld|artikel|article|dossier|dossiers)\//.test(n.pathname)&&n.pathname.length<=260)next=n.pathname;}
  const flags=Object.fromEntries(METRICS.map(k=>[k,value[k]===1?1:0]));
  flags.eligible=1;flags.read20=flags.read20&&flags.depth50?1:0;flags.depth90=flags.depth50&&flags.depth90?1:0;flags.nextClick=next&&flags.nextClick?1:0;
  return {version:VERSION,edition,article,path,language:/^(nl|en|de|es|pt)$/.test(value.language)?value.language:'unknown',family:/^[a-z0-9][a-z0-9:-]{1,159}$/.test(value.family||'')?value.family:'',next,flags};
 }catch{return null}
}
export const READING_RECORD=String.raw`
if redis.call('HEXISTS',KEYS[1],'r')==0 then return 0 end
if redis.call('HGET',KEYS[1],'ti:e')~=ARGV[1] then return 0 end
local day=redis.call('HGET',KEYS[1],'ti:d'); if not day then return 0 end
local previous=redis.call('HGET',KEYS[1],'ti:reading-article')
if previous and previous~=ARGV[2] then return 0 end
local k=ARGV[9]..day; local base=ARGV[1]..'|'; local p=base..ARGV[2]..'|'
if not previous then
 redis.call('HINCRBY',k,base..'received',1)
 redis.call('HSET',k,p..'path',ARGV[3],p..'language',ARGV[4],p..'family',ARGV[5],p..'version',ARGV[6])
 redis.call('HSET',KEYS[1],'ti:reading-article',ARGV[2])
end
local qualified=tonumber(redis.call('HGET',KEYS[1],'mens') or '0'); if qualified~=1 then qualified=0 end
local metrics={'eligible','read20','depth50','depth90','feedSeen','nextClick'}
for i,metric in ipairs(metrics) do
 local oldSeen=tonumber(redis.call('HGET',KEYS[1],'ti:reading-seen:'..metric) or '0')
 local seen=math.max(tonumber(string.sub(ARGV[8],i,i)) or 0,oldSeen)
 local applied=seen*qualified
 local delta=applied-tonumber(redis.call('HGET',KEYS[1],'ti:reading-applied:'..metric) or '0')
 if delta~=0 then redis.call('HINCRBY',k,base..metric,delta); redis.call('HINCRBY',k,p..metric,delta) end
 redis.call('HSET',KEYS[1],'ti:reading-seen:'..metric,seen,'ti:reading-applied:'..metric,applied)
end
if ARGV[7]~='' and string.sub(ARGV[8],6,6)=='1' then redis.call('HSET',k,p..'next',ARGV[7]) end
redis.call('HSETNX',k,base..'first',ARGV[10]);redis.call('HSET',k,base..'last',ARGV[10])
redis.call('EXPIREAT',k,redis.call('HGET',KEYS[1],'ti:until'))
return 1
`;
export async function recordTodayinReading(kv,{vid,edition,page,origin,content,now=Date.now()}={}){
 if(!/^[a-f0-9]{8,24}$/.test(String(vid||'')))return false;
 const record=readingPayload(content,{edition,page,origin});if(!record)return false;
 return Number(await kv.raw(['EVAL',READING_RECORD,1,'mm:v:'+vid,edition,record.article,record.path,record.language,record.family,record.version,record.next,METRICS.map(k=>record.flags[k]).join(''),PREFIX,new Date(now).toISOString()]))===1;
}
export async function readTodayinReading(kv,day){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return {};
 const raw=await kv.raw(['HGETALL',PREFIX+day]),h=Array.isArray(raw)?Object.fromEntries(Array.from({length:Math.floor(raw.length/2)},(_,i)=>[raw[i*2],raw[i*2+1]])):raw||{};
 const out={};
 for(const [key,value]of Object.entries(h)){
  const [edition,part,field]=key.split('|');if(part==='received')out[edition]={version:VERSION,received:Number(value),metrics:Object.fromEntries(METRICS.map(m=>[m,Number(h[edition+'|'+m]||0)])),first:h[edition+'|first'],last:h[edition+'|last'],day,articles:[],definition:'Per bestaand Mensmeter-gekwalificeerd paginabezoek, geen unieke mensen. read20 vereist 20 actieve zichtbare seconden én 50% van het artikel; vervolgfeed en volgende-artikelklik apart. Alleen nieuwe instrumentatie, geen historische aanvulling.'};
 }
 for(const key of Object.keys(h)){const [edition,id,field]=key.split('|');if(field==='path'&&out[edition])out[edition].articles.push({id,path:h[key],language:h[edition+'|'+id+'|language'],family:h[edition+'|'+id+'|family'],metrics:Object.fromEntries(METRICS.map(m=>[m,Number(h[edition+'|'+id+'|'+m]||0)]))});}
 return out;
}
