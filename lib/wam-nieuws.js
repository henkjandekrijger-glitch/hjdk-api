// Read-only presentation of public Work publications; native case/FAQ data stays here.
export const WAM_NEWS_INDEX='https://todayin.email/e/redactie/wam/artikelen.json?limit=60';
const web=v=>{if(typeof v!=='string'||v.length>2000)return null;try{const u=new URL(v);return typeof v==='string'&&['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
const text=(v,max)=>typeof v==='string'&&v.trim()&&v.length<=max;
const instant=v=>typeof v==='string'&&/T/.test(v)&&Number.isFinite(Date.parse(v));
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function wamNieuwsRecords(value,{now=Date.now()}={}){
 if(!value||value.version!==1||value.edition!=='wam'||!Array.isArray(value.articles)||value.articles.length>60)return [];
 const seen=new Set(),stories=new Set(),out=[];
 for(const a of value.articles){
  if(!a||!/^[a-f0-9]{32}$/.test(a.id||'')||seen.has(a.id)||!text(a.storyKey,160)||stories.has(a.storyKey)||a.canonical!=='https://todayin.email/e/redactie/artikel/'+a.id||a.language!=='nl'||!['story','overview','numbers'].includes(a.product)||!text(a.title,300)||!text(a.answer,1500)||!instant(a.publishedAt)||Date.parse(a.publishedAt)>now)continue;
  const image=a.image,source=a.source;
  if(!image||!web(image.url)||!web(image.source)||!text(image.credit,200)||!text(image.license,180)||!text(image.alt,300)||!source||!web(source.url)||!text(source.publisher,200)||!instant(source.checkedAt)||Date.parse(source.checkedAt)>now)continue;
  seen.add(a.id);stories.add(a.storyKey);out.push({id:a.id,storyKey:a.storyKey,language:a.language,product:a.product,title:a.title,answer:a.answer,publishedAt:a.publishedAt,canonical:a.canonical,image:{url:image.url,source:image.source,credit:image.credit,license:image.license,alt:image.alt},source:{url:source.url,publisher:source.publisher,checkedAt:source.checkedAt}});
 }
 return out.sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
}
export async function leesWamNieuws({fetcher=fetch,now=Date.now()}={}){
 try{
  const r=await fetcher(WAM_NEWS_INDEX,{method:'GET',redirect:'error',headers:{accept:'application/json'},signal:AbortSignal.timeout(4500)});
  if(!r.ok||r.redirected||!/^application\/json\b/i.test(r.headers.get('content-type')||'')||Number(r.headers.get('content-length')||0)>300000)return {available:false,articles:[]};
  const body=await r.text();if(body.length>300000)return {available:false,articles:[]};
  const value=JSON.parse(body);if(value?.version!==1||value.edition!=='wam'||!Array.isArray(value.articles)||value.articles.length>60)return {available:false,articles:[]};
  return {available:true,articles:wamNieuwsRecords(value,{now})};
 }catch{return {available:false,articles:[]}}
}
export function wamNieuwsBlok(news){
 const articles=wamNieuwsRecords({version:1,edition:'wam',articles:news?.articles||[]});if(!articles.length)return '';
 const date=v=>new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(v));
 return '<section class="wam-news" aria-labelledby="wam-news-title"><h2 id="wam-news-title">Nieuws en uitleg</h2>'+articles.map(a=>'<article data-wam-news-id="'+e(a.id)+'"><p class="meta"><time datetime="'+e(a.publishedAt)+'">'+e(date(a.publishedAt))+'</time></p><h3><a href="'+e(a.canonical)+'">'+e(a.title)+'</a></h3><p>'+e(a.answer)+'</p><figure><a href="'+e(a.canonical)+'"><img src="'+e(a.image.url)+'" alt="'+e(a.image.alt)+'" loading="lazy" decoding="async" style="width:100%;height:auto;max-height:360px;object-fit:cover"></a><figcaption class="meta"><a href="'+e(a.image.source)+'" rel="noopener">'+e(a.image.credit)+'</a> · '+e(a.image.license)+'</figcaption></figure><p class="meta">Bron: <a href="'+e(a.source.url)+'" rel="noopener">'+e(a.source.publisher)+'</a></p></article>').join('')+'</section>';
}
