import {kv} from './db.js';
import {createHash} from 'node:crypto';
const cache=new Map(), jobs=new Map();
const channelId=/^UC[a-zA-Z0-9_-]{22}$/;
const handle=/^@[\p{L}\p{M}\p{N}._·-]{1,90}$/u;
export function geldigKanaal(s){return typeof s==='string'&&(channelId.test(s)||handle.test(s))}
const entity=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&amp;/g,'&').trim();
const value=(s,t)=>entity(s.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+t+'>','i'))?.[1]);
async function get(url,limit){const r=await fetch(url,{signal:AbortSignal.timeout(6500),headers:{'accept-language':'en-US,en;q=0.7'}});if(!r.ok)throw Error('bron');const chunks=[];let size=0;for await(const part of r.body){size+=part.length;if(size>limit)break;chunks.push(part)}return Buffer.concat(chunks).toString('utf8')}
async function idFor(key){
  if(channelId.test(key))return key;
  const cacheKey='news:y-id:'+createHash('sha256').update(key).digest('hex').slice(0,24);
  const old=await kv.get(cacheKey).catch(()=>null);if(channelId.test(old))return old;
  const html=await get('https://www.youtube.com/@'+encodeURIComponent(key.slice(1)),3300000);
  const id=html.match(/(?:itemprop=["']channelId["'][^>]*content=["']|feeds\/videos\.xml\?channel_id=|<link[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/www\.youtube\.com\/channel\/)(UC[\w-]{22})/)?.[1]||html.match(/"externalId"\s*:\s*"(UC[\w-]{22})"/)?.[1];
  if(!channelId.test(id))throw Error('kanaal');await kv.set(cacheKey,id,{ex:30*86400}).catch(()=>{});return id;
}
async function videos(key){
  const id=await idFor(key), ck='news:y-feed:'+id,saved=await kv.get(ck).catch(()=>null);
  if(saved?.at>Date.now()-1200000)return saved.items;
  const xml=await get('https://www.youtube.com/feeds/videos.xml?channel_id='+id,1000000);
  const items=[...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([,e])=>{
    const vid=value(e,'yt:videoId');return {id:'yt-'+vid,source:'yt',channel:value(e,'name').slice(0,100),url:'https://www.youtube.com/watch?v='+vid,title:value(e,'title').slice(0,350),date:Date.parse(value(e,'published'))||null,intro:value(e,'media:description').slice(0,1800),category:'Video',body:''};
  }).filter(a=>/^yt-[-\w]{11}$/.test(a.id)&&a.title).slice(0,8);
  if(!items.length)return saved?.items||[];
  await kv.set(ck,{at:Date.now(),items},{ex:86400}).catch(()=>{});return items;
}
function perKanaal(key){const hit=cache.get(key);if(hit&&hit.until>Date.now())return hit.items;
  if(!jobs.has(key))jobs.set(key,videos(key).then(items=>{if(cache.size>600)cache.delete(cache.keys().next().value);cache.set(key,{until:Date.now()+1200000,items});return items}).finally(()=>jobs.delete(key)));return jobs.get(key)}
export async function kanaalVideos(keys){
  const all=await Promise.allSettled([...new Set(keys)].map(perKanaal));
  return {items:all.flatMap(r=>r.status==='fulfilled'?r.value:[]).sort((a,b)=>(b.date||0)-(a.date||0)),gelukt:all.filter(r=>r.status==='fulfilled'&&r.value.length).length};
}
