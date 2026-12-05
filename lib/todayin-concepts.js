// Private preview of real stored articles in the existing newsroom. Read-only; no lease, prompt or personal data.
import {leesTodayinNacht,voerTodayinWerk} from './todayin-redactieregie.js';
import {readFileSync} from 'node:fs';
const THEMES=new Set(JSON.parse(readFileSync(new URL('../data/todayin-capture-profiles.json',import.meta.url),'utf8')).map(p=>p.id));
const https=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
export async function readTodayinConcepts(kv,{edition,readStatus=leesTodayinNacht,readArticle=id=>voerTodayinWerk(kv,{action:'article',articleId:id}),now=Date.now()}={}){
 if(!THEMES.has(edition))return {ok:false,error:'edition'};
 const status=await readStatus();if(!status?.ok)return {ok:false,error:'source-unavailable'};
 const job=status.night?.jobs?.filter(j=>j.edition===edition&&j.id.endsWith(':'+edition)).sort((a,b)=>b.id.localeCompare(a.id))[0];
 if(!job)return {ok:true,edition,accepted:0,target:16,articles:[],checkedAt:new Date(now).toISOString(),state:'not-yet-stored'};
 const ids=[...new Set(job.articleIds||[])].filter(id=>/^[a-f0-9]{32}$/.test(id)).slice(0,3);
 const rows=await Promise.all(ids.map(async id=>{try{return await readArticle(id)}catch{return null}}));
 const articles=rows.filter(r=>r?.ok&&r.article?.homeEdition===edition&&ids.includes(r.article.id)).map(r=>{
  const a=r.article;return {id:a.id,title:a.title,answer:a.answer,body:Array.isArray(a.body)?a.body:[],language:a.language,publishedAt:a.publishedAt,public:r.public===true,sources:(a.sources||[]).filter(s=>https(s.url)).map(s=>({url:https(s.url),publisher:s.publisher,checkedAt:s.checkedAt})),image:a.image&&https(a.image.url)&&https(a.image.source)?{url:https(a.image.url),source:https(a.image.source),alt:a.image.alt,credit:a.image.credit,license:a.image.license}:null};
 });
 return {ok:true,edition,accepted:job.accepted,target:job.maxArticles,articles,checkedAt:new Date(now).toISOString(),state:articles.length?'stored-preview':ids.length?'source-unavailable':'not-yet-stored'};
}
