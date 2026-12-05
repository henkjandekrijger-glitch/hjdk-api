import {recordTodayinReading,readTodayinReading} from './todayin-reading.js';
import {recordBranchDemand,readBranchDemand,publicBranchCatalogue,branchContext,resolveBranchContext} from './todayin-branches.js';
import {readFileSync} from 'node:fs';
// Aggregate only data already received by Mensmeter. No collector, raw export, identifier or cookie.
const DAY=86400000,OFFSET=4*3600000,PREFIX='mm:todayin:traffic:';
const EDITIONS=new Set(['curacao','youandai','wam',...JSON.parse(readFileSync(new URL('../data/todayin-capture-profiles.json',import.meta.url),'utf8')).map(p=>p.id)]);
const ORIGINS=['paid','search','ai','social','referral','unknown'];
export const trafficDay=now=>new Date(now-OFFSET).toISOString().slice(0,10);
const host=u=>u.hostname.toLowerCase().replace(/^www\./,'');
export function trafficEdition(page,requestOrigin){
 try{
  if(typeof page!=='string'||page.length>2048||!page)return null;
  const u=new URL(/^https?:\/\//i.test(page)?page:'https://'+page),origin=new URL(requestOrigin);
  if(u.protocol!=='https:'||origin.protocol!=='https:'||u.username||u.password||u.port||origin.port||host(u)!==host(origin))return null;
  if(host(u)==='curacao.day')return 'curacao';
  if(host(u)==='youandai.now')return 'youandai';
  if(host(u)==='wearemany.now')return 'wam';
  if(host(u)!=='todayin.email')return null;
  const parts=u.pathname.toLowerCase().split('/').filter(Boolean);
  const id=parts[0]==='e'&&parts[1]==='redactie'?parts[2]:parts[0]==='e'&&parts[1]==='t-rotterdam'?'rotterdam':parts[0]==='e'&&parts[1]==='t-energie'?'energie':parts[0];
  return EDITIONS.has(id)?id:null;
 }catch{return null}
}
export function trafficOrigin(net,ref){
 if(['propeller','mondiad','richads','mgid','clickadu','google-ads','google-shopping'].includes(net))return 'paid';
 let h='';try{h=host(new URL(/^https?:\/\//i.test(ref)?ref:'https://'+ref))}catch{}
 if(/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|copilot\.microsoft\.com|gemini\.google\.com)$/.test(h))return 'ai';
 if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|search\.brave\.com|startpage\.com)$/.test(h))return 'search';
 if(/(^|\.)(facebook\.com|instagram\.com|linkedin\.com|reddit\.com|tiktok\.com|pinterest\.com|t\.co|x\.com|twitter\.com|whatsapp\.com|telegram\.org)$/.test(h))return 'social';
 if(h&&!['todayin.email','curacao.day','youandai.now','wearemany.now'].includes(h))return 'referral';
 return 'unknown';
}
// Reuse the existing three-day visit hash without changing its TTL. Qualifier corrections use its current stored verdict.
// Both beacons, retries and concurrent responses update one counter exactly once, in the first observed Curaçao day.
export const TRAFFIC_RECORD=`
if redis.call('HEXISTS',KEYS[1],'r')==0 then return 0 end
local e=redis.call('HGET',KEYS[1],'ti:e')
local d=redis.call('HGET',KEYS[1],'ti:d')
if e and e~=ARGV[1] then return 0 end
local first=not e
if first then
 e=ARGV[1]; d=ARGV[2]
 redis.call('HSET',KEYS[1],'ti:e',e,'ti:d',d,'ti:o',ARGV[3],'ti:q',0,'ti:until',ARGV[5])
end
local k=ARGV[6]..d
local p=e..'|'
if first then redis.call('HINCRBY',k,p..'received',1) end
local q=tonumber(redis.call('HGET',KEYS[1],'mens') or '0')
if q~=1 then q=0 end
local previous=tonumber(redis.call('HGET',KEYS[1],'ti:q') or '0')
if q~=previous then
 redis.call('HINCRBY',k,p..'qualified',q-previous)
 redis.call('HINCRBY',k,p..(redis.call('HGET',KEYS[1],'ti:o') or 'unknown'),q-previous)
 redis.call('HSET',KEYS[1],'ti:q',q)
end
redis.call('HSETNX',k,p..'qualified',0)
redis.call('HSETNX',k,p..'first',ARGV[4])
redis.call('HSET',k,p..'last',ARGV[4])
redis.call('EXPIREAT',k,redis.call('HGET',KEYS[1],'ti:until'))
return first and 1 or 2`;
export async function recordTodayinTraffic(kv,{vid,page,origin,net,ref,content,now=Date.now()}={}){
 if(!/^[a-f0-9]{8,24}$/.test(String(vid||'')))return false;
 let edition=trafficEdition(page,origin),catalogue;
 if(!edition&&origin==='https://todayin.email'){const resolved=await resolveBranchContext({page,origin,content,now});catalogue=resolved.catalogue;if(resolved.context.collection)edition='branch-'+resolved.context.collection;}
 if(!edition)return false;
 const day=trafficDay(now),expires=Math.floor((Date.parse(day+'T04:00:00Z')+15*DAY)/1000);
 const recorded=Number(await kv.raw(['EVAL',TRAFFIC_RECORD,1,'mm:v:'+vid,edition,day,trafficOrigin(net,ref),new Date(now).toISOString(),expires,PREFIX]))>0;
 if(recorded&&content)await recordTodayinReading(kv,{vid,edition,page,origin,content,now});
 if(recorded&&content)await recordBranchDemand(kv,{vid,page,origin,content,now,catalogue});
 return recorded;
}
export async function readTodayinTraffic(kv,{now=Date.now()}={}){
 const day=trafficDay(now),raw=await kv.raw(['HGETALL',PREFIX+day]);
 const h=Array.isArray(raw)?Object.fromEntries(Array.from({length:Math.floor(raw.length/2)},(_,i)=>[raw[i*2],raw[i*2+1]])):raw||{};
 const n=value=>value!==undefined&&value!==null&&Number.isFinite(Number(value))&&Number(value)>=0?Number(value):null;
 const reading=await readTodayinReading(kv,day);
 const editions=[...EDITIONS].filter(id=>n(h[id+'|received'])>0&&n(h[id+'|qualified'])!==null).map(id=>({id,reading:reading[id]||null,received:n(h[id+'|received']),qualified:n(h[id+'|qualified']),firstObservedAt:h[id+'|first'],lastObservedAt:h[id+'|last'],origins:Object.fromEntries(ORIGINS.map(k=>[k,n(h[id+'|'+k])??0]))}));
 return {day,checkedAt:new Date(now).toISOString(),status:editions.length?'observed-partial':'missing',editions,branchGrowth:await readBranchDemand(kv,{now}),definition:'Vandaag ontvangen bezoeken binnen de bestaande Mensmeter. Kwalificatie: bestaand browseroordeel score 60+, geen unieke mensen of volledig verkeersbereik. Een bezoek telt eenmaal bij zijn eerste waargenomen editie en dag.',scope:'Alleen al ontvangen metingen met overeenkomende pagina- en verzoekherkomst. Geen historische aanvulling. Ontbrekende edities blijven onbekend; niet optellen bij de native Curaçao-meting.'};
}

