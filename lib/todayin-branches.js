// Branch demand uses the existing Mensmeter visit and qualifier. No extra identity, collector or model.
const PREFIX='mm:todayin:branches:',DAY=86400000;
const fields=['exposed','reading','engaged','discovery','followActions'];
const slug=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{1,69}$/.test(s);
const hash=raw=>Array.isArray(raw)?Object.fromEntries(Array.from({length:Math.floor(raw.length/2)},(_,i)=>[raw[i*2],raw[i*2+1]])):raw||{};
let cached=null,until=0,inflight=null;
export async function publicBranchCatalogue({now=Date.now(),fetcher=fetch}={}){
 if(cached&&now<until)return cached;if(inflight)return inflight;
 inflight=(async()=>{try{const r=await fetcher('https://todayin.email/edities/takken.json',{signal:AbortSignal.timeout(6000)});if(!r.ok)throw Error('catalogue');const j=await r.json();
  if(j.version!=='2026-12-05-organic-1'||!Array.isArray(j.branches)||j.branches.length>500)throw Error('catalogue');
  const rows=j.branches.filter(b=>slug(b.slug)&&b.url==='https://todayin.email/'+b.slug&&['nl','en'].includes(b.language)&&['place','topic'].includes(b.kind)&&Array.isArray(b.parents)&&b.parents.length<=32&&b.parents.every(slug)&&Array.isArray(b.articles)&&b.articles.length<=2000);
  cached={...j,branches:rows};until=now+60000;return cached;
 }catch{return {version:'2026-12-05-organic-1',branches:[],status:'unavailable'}}})();try{return await inflight}finally{inflight=null}
}
export function branchContext(catalogue,page,origin){
 try{const u=new URL(/^https?:\/\//.test(page)?page:'https://'+page),o=new URL(origin);if(u.origin!==o.origin||u.origin!=='https://todayin.email'||u.username||u.password)return {branches:[],collection:null};
  const collection=catalogue.branches.find(b=>u.pathname==='/'+b.slug);
  const branches=collection?[collection.slug]:catalogue.branches.filter(b=>b.articles.some(a=>{try{return new URL(a.url).origin===u.origin&&new URL(a.url).pathname===u.pathname}catch{return false}})).map(b=>b.slug).slice(0,5);
  return {branches,collection:collection?.slug||null};
 }catch{return {branches:[],collection:null}}
}
const contexts=new Map();
async function contextRead(path,{now=Date.now(),fetcher=fetch}={}){
 const old=contexts.get(path);if(old&&now<old.until)return old.value;
 try{const r=await fetcher('https://todayin.email/edities/'+path,{signal:AbortSignal.timeout(6000)});if(!r.ok)return null;const value=await r.json();if(value.version!=='2026-12-05-organic-1')return null;
  if(contexts.size>1000)contexts.delete(contexts.keys().next().value);contexts.set(path,{value,until:now+5*60000});return value;
 }catch{return null}
}
export async function resolveBranchContext({page,origin,content,now=Date.now(),catalogue,fetcher=fetch}={}){
 catalogue=catalogue||await publicBranchCatalogue({now,fetcher});let context=branchContext(catalogue,page,origin);
 if(context.branches.length)return {catalogue,context};
 try{const u=new URL(/^https?:\/\//.test(page)?page:'https://'+page);if(u.origin!==origin||origin!=='https://todayin.email')return {catalogue,context};
  let extra=[];
  if(/^\/[a-z0-9][a-z0-9-]{1,69}$/.test(u.pathname)){
   const value=await contextRead('tak-context.json?tak='+encodeURIComponent(u.pathname.slice(1)),{now,fetcher});if(value?.branch?.url===u.origin+u.pathname)extra=[value.branch];
  }else if(content?.read20===1&&content.depth50===1&&/^[a-f0-9]{32}$/.test(content.articleId||'')){
   const value=await contextRead('artikel-context.json?id='+content.articleId,{now,fetcher});if(value?.canonical===u.origin+u.pathname&&Array.isArray(value.branches))extra=value.branches;
  }
  extra=extra.filter(b=>slug(b.slug)&&b.url==='https://todayin.email/'+b.slug&&Array.isArray(b.parents)&&b.parents.every(slug)&&Array.isArray(b.articles));
  if(extra.length){catalogue={...catalogue,branches:[...catalogue.branches,...extra.filter(b=>!catalogue.branches.some(x=>x.slug===b.slug))]};context=branchContext(catalogue,page,origin);}
 }catch{}
 return {catalogue,context};
}
export const BRANCH_RECORD=String.raw`
if redis.call('HEXISTS',KEYS[1],'r')==0 then return 0 end
local qualified=tonumber(redis.call('HGET',KEYS[1],'mens') or '0');if qualified~=1 then qualified=0 end
local day=redis.call('HGET',KEYS[1],'ti:d');if not day then return 0 end
local k=ARGV[1]..day;local untilAt=tonumber(redis.call('HGET',KEYS[1],'ti:until') or ARGV[2]);local at=ARGV[3]
local metrics={'exposed','reading','engaged','discovery','followActions'}
for i=4,#ARGV,2 do
 local branch=ARGV[i];local flags=ARGV[i+1];local p=branch..'|'
 redis.call('HSETNX',k,p..'first',at);redis.call('HSET',k,p..'last',at)
 for m,metric in ipairs(metrics) do
  local vk='ti:branch:'..branch..':'..metric
  local seen=math.max(tonumber(redis.call('HGET',KEYS[1],vk..':seen') or '0'),tonumber(string.sub(flags,m,m)) or 0)
  local applied=seen*qualified;local delta=applied-tonumber(redis.call('HGET',KEYS[1],vk..':applied') or '0')
  if delta~=0 then redis.call('HINCRBY',k,p..metric,delta) end
  redis.call('HSET',KEYS[1],vk..':seen',seen,vk..':applied',applied)
 end
end
redis.call('EXPIREAT',k,untilAt)
return 1
`;
export async function recordBranchDemand(kv,{vid,page,origin,content,now=Date.now(),catalogue}={}){
 if(!/^[a-f0-9]{8,24}$/.test(vid||'')||content?.version!=='reading-v1'||content.test)return false;
 const resolved=await resolveBranchContext({page,origin,content,now,catalogue});catalogue=resolved.catalogue;const ctx=resolved.context,valid=new Set(catalogue.branches.map(b=>b.slug));
 const clicked=slug(content.branchClick)&&valid.has(content.branchClick)?content.branchClick:'';
 const ids=[...new Set([...ctx.branches,...(clicked?[clicked]:[])])];if(!ids.length)return false;
 const day=new Date(now-4*3600000).toISOString().slice(0,10),expires=Math.floor((Date.parse(day+'T04:00:00Z')+15*DAY)/1000);
 const args=[];for(const id of ids){const exposed=ctx.branches.includes(id)?1:0,collection=ctx.collection===id;args.push(id,[exposed,exposed&&!collection&&content.read20===1&&content.depth50===1?1:0,collection&&content.branchEngaged===1?1:0,clicked===id?1:0,collection&&content.branchFollow===1?1:0].join(''));}
 return Number(await kv.raw(['EVAL',BRANCH_RECORD,1,'mm:v:'+vid,PREFIX,String(expires),new Date(now).toISOString(),...args]))===1;
}
export async function readBranchDemand(kv,{now=Date.now(),catalogue}={}){
 const base={version:'2026-12-05-organic-1',source:'existing-mensmeter-qualified',checkedAt:new Date(now).toISOString(),windowDays:7,status:'missing',branches:[],definition:'Qualified page visits, not unique people. Reading needs 20 active visible seconds and 50% depth. Discovery clicks do not create subscriptions. Follow actions are voluntary MyWay saves, not confirmed email opt-ins. Return visitors and confirmed branch email opt-ins remain unknown.'};
 if(!kv?.raw)return base;
 const days=Array.from({length:7},(_,i)=>new Date(now-4*3600000-i*DAY).toISOString().slice(0,10));
 const rows=await Promise.all(days.map(async day=>{try{return {day,h:hash(await kv.raw(['HGETALL',PREFIX+day]))}}catch{return {day,h:{}}}}));
 if(!rows.some(r=>Object.keys(r.h).length))return base;
 catalogue=catalogue||await publicBranchCatalogue({now});
 const observedIds=[...new Set(rows.flatMap(r=>Object.keys(r.h).map(k=>k.split('|')[0]).filter(slug)))].filter(id=>!catalogue.branches.some(b=>b.slug===id)).slice(0,200);
 for(let i=0;i<observedIds.length;i+=4){const found=await Promise.all(observedIds.slice(i,i+4).map(id=>contextRead('tak-context.json?tak='+encodeURIComponent(id),{now})));for(const v of found)if(v?.branch&&slug(v.branch.slug)&&v.branch.url==='https://todayin.email/'+v.branch.slug)catalogue={...catalogue,branches:[...catalogue.branches,v.branch]};}
 const out=[];
 for(const b of catalogue.branches){
  const observed=rows.filter(r=>fields.some(f=>r.h[b.slug+'|'+f]!==undefined));if(!observed.length)continue;
  const n=field=>observed.reduce((sum,r)=>{const x=Number(r.h[b.slug+'|'+field]||0);return sum+(Number.isSafeInteger(x)&&x>=0?x:0)},0);
  out.push({slug:b.slug,name:b.name,kind:b.kind,language:b.language,url:b.url,parents:b.parents,supply:b.supply,observations:{status:'observed',checkedAt:base.checkedAt,qualifiedReading:n('reading'),engagedVisits:n('engaged'),discoveryClicks:n('discovery'),exposedVisits:n('exposed'),explicitRequests:n('followActions'),observedDays:observed.filter(r=>Number(r.h[b.slug+'|reading']||0)>0||Number(r.h[b.slug+'|engaged']||0)>0).length,returnVisitors:null,confirmedEmailOptins:null},evidenceURL:'https://hnkjn.me/?vorm=todayin'});
 }
 return {...base,status:out.length?'observed':'missing',branches:out};
}
