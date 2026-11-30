import { nieuwsPagina } from './kranten-pagina.js';
import { createHash } from 'node:crypto';
import { maakAnalyse, openBron, redactie } from './kranten-lezen.js';
import { feedBeeld } from './kranten-bron.js';
import { krantenFotos } from './kranten-fotos.js';

import { geldigKanaal, kanaalVideos } from './kranten-youtube.js';
import { kv } from './db.js';
import { verhalen, onderwerpPills } from './kranten-verhalen.js';
import { openDashboardSessie, dashboardKeuzeOk } from './dashboard-session.js';
import { maakDeelLink, leesDeelLinks, verwijderDeelLink } from './kranten-delen.js';

const protectedHost = 'hjdk-api-henq.vercel.app';
const feeds = {
  ad: ['ad.nl','https://www.ad.nl/home/rss.xml','https://www.ad.nl/rss.xml'],
  vk: ['volkskrant.nl','https://www.volkskrant.nl/voorpagina/rss.xml','https://www.volkskrant.nl/voorpagina/rss'],
  tg: ['telegraaf.nl','https://www.telegraaf.nl/nieuws/rss','https://www.telegraaf.nl/rss'],
  nrc: ['nrc.nl','https://www.nrc.nl/rss/'],
  tr: ['trouw.nl','https://www.trouw.nl/voorpagina/rss.xml'],
  nyt: ['nytimes.com','https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'],
  yahoo: ['finance.yahoo.com','https://feeds.finance.yahoo.com/rss/2.0/headline?s=%5EGSPC,%5EIXIC,%5EDJI&region=US&lang=en-US','https://finance.yahoo.com/news/rssindex'],
  zh: ['zerohedge.com','https://cms.zerohedge.com/fullrss2.xml','https://feeds.feedburner.com/zerohedge/feed'],
  cnn: ['cnn.com','https://www.cnn.com/sitemap/news.xml'],
  guardian: ['theguardian.com','https://www.theguardian.com/international/rss'],
  cwnu: ['curacao.nu','https://www.curacao.nu/rss'],
  antdag: ['antilliaansdagblad.com','https://antilliaansdagblad.com/'],
  amigoe: ['amigoe.com'],
  par: ['parool.nl','https://www.parool.nl/voorpagina/rss.xml']
};
const cache = new Map();
const inflight = new Map();
const ttl = 10 * 60 * 1000;
const maxBytes = 2400000;
const digest = s => createHash('sha256').update(s).digest('hex').slice(0,24);
const entities = {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—',hellip:'…',eacute:'é',euml:'ë',iuml:'ï',auml:'ä',ouml:'ö'};
export function unescapeXml(s) {
  return String(s || '').replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(m,k) => {
    if (k[0] !== '#') return entities[k] ?? m;
    const n = k[1].toLowerCase() === 'x' ? parseInt(k.slice(2),16) : Number(k.slice(1));
    return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
  });
}
export function plain(s) {
  return unescapeXml(unescapeXml(String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')))
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<\/(?:p|div|li|h[1-6])\s*>|<br\s*\/?>/gi,'\n\n')
    .replace(/<[^>]*>/g,' ').replace(/[^\S\n]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
function field(s,k) {
  return s.match(new RegExp('<' + k + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + k + '>','i'))?.[1] || '';
}
function rows(xml,id,channel) {
  const result = new Map(), domain = feeds[id][0];
  for (const m of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const s = m[2];
    let url;
    try {
      url = new URL(plain(field(s,'link')) || unescapeXml(s.match(/<link\b[^>]*\bhref=["']([^"']+)/i)?.[1]));
      if (url.protocol !== 'https:' || (url.hostname !== domain && !url.hostname.endsWith('.'+domain) && !(channel==='index' && url.hostname==='news.google.com'))) continue;
      for (const key of [...url.searchParams.keys()]) if (/^utm_|^referrer$/.test(key)) url.searchParams.delete(key);
      url.hash='';
    } catch { continue; }
    const title = plain(field(s,'title')).replace(channel==='index' ? /\s+-\s+[^-]{2,35}$/ : /$^/,'').slice(0,350);
    if (!title || /^(untitled|zonder titel|naamloos|amigoe nieuws)$/i.test(title)) continue;
    let intro = plain(field(s,'description') || field(s,'summary')).slice(0,3200);
    if (channel==='index') intro='';
    const body = plain(field(s,'content:encoded') || field(s,'content')).slice(0,18000);
    const date = Date.parse(plain(field(s,'pubDate') || field(s,'published') || field(s,'dc:date')));
    const category = plain(field(s,'category')) || url.pathname.split('/').filter(Boolean)[0] || '';
    const key=digest(url.href);
    result.set(key,{id:key,source:id,title,url:url.href,intro,body:body===intro?'':body,beeld:feedBeeld(s,url.href),category:category.slice(0,65),date:Number.isFinite(date)?date:null});
    if (result.size>=45) break;
  }
  return [...result.values()];
}

async function fetchText(url,accept) {
  const response = await fetch(url, {signal:AbortSignal.timeout(4800), headers:{
    'Accept':accept,
    'User-Agent':'HnkjnReader/1.0 (+https://hnkjn.me/news)'
  }});
  if (!response.ok) throw Error('feed unavailable');
  const chunks = [];
  let length = 0;
  for await (const chunk of response.body) {
    length += chunk.byteLength;
    if (length > maxBytes) throw Error('feed too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}
async function xmlFrom(url) {
  const xml=await fetchText(url,'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9');
  if (/<urlset\b/i.test(xml) && /<news:news[>\s]/i.test(xml)) {
    const entries=[...xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)].map(m=>{
      const title=field(m[1],'news:title'),loc=field(m[1],'loc'),date=field(m[1],'news:publication_date');
      return {date:Date.parse(plain(date))||0,xml:'<item><title>'+title+'</title><link>'+loc+'</link><pubDate>'+date+'</pubDate></item>'};
    }).sort((a,b)=>b.date-a.date);
    return '<rss>'+entries.slice(0,55).map(x=>x.xml).join('')+'</rss>';
  }
  if (!/<(?:rss|feed)\b/i.test(xml) || !/<(?:item|entry)\b/i.test(xml)) throw Error('empty feed');
  return xml;
}

async function antilliaanseKoppen(){
  const home='https://antilliaansdagblad.com';
  const [front,archive]=await Promise.all([fetchText(home+'/','text/html'),fetchText(home+'/articlesearch','text/html').catch(()=>'')]);
  const dates=new Map();
  for(const [,row] of archive.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
    const cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>plain(m[1]));
    const d=cells[2]?.match(/^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2})$/);
    if(d)dates.set(cells[1],Date.parse(d[3]+'-'+d[2]+'-'+d[1]+'T'+d[4]+':'+d[5]+':00-04:00'));
  }
  const items=new Map();
  for(const m of front.matchAll(/<a\b([^>]*\bhref="(\/article\/[\da-f-]{36})"[^>]*)>([\s\S]*?)<\/a>/gi)){
    const title=plain(m[1].match(/\btitle="([^"]+)"/i)?.[1]);
    if(!title)continue;
    const url=home+m[2],id=digest(url);
    items.set(id,{id,source:'antdag',title,url,intro:'',body:'',category:'',date:dates.get(title)||null});
  }
  return [...items.values()];
}
function amigoeEditie(){
  const url='https://amigoe.com/kranten';
  return {id:digest(url),source:'amigoe',title:'Amigoe Curaçao/Bonaire',intro:'Open de digitale krant bij Amigoe.',category:'Digitale krant',url,body:'',date:null};
}
async function refresh(id) {
  const [domain,...urls] = feeds[id];
  const search = new URL('https://news.google.com/rss/search');
  const global=['cnn','nyt','yahoo','zh','guardian'].includes(id);
  search.search = new URLSearchParams({q:'site:' + domain + ' when:7d',hl:global?'en-US':'nl',gl:global?'US':'NL',ceid:global?'US:en':'NL:nl'});
  for (const url of [...urls,search.href]) {
    try {
      const channel=url===search.href?'index':'uitgever';
      const items=id==='antdag'&&channel==='uitgever'?await antilliaanseKoppen():rows(await xmlFrom(url),id,channel);
      if (!items.length || (['nyt','cnn','yahoo','zh'].includes(id) && !items.some(a=>a.date>Date.now()-7*86400000))) throw Error('no articles');
      const result = {source:id,channel,checked:Date.now(),items:id==='amigoe'?[...items,amigoeEditie()]:items};
      cache.set(id,result);
      // One rolling public archive per source. Redis sorted sets deduplicate article URLs atomically.
      try{const key='news:arch:'+id, hash='news:arch:data:'+id;
        const slender=items.map(a=>({...a,intro:a.intro.slice(0,950),body:a.body.slice(0,2000)}));
        await kv.raw(['ZADD',key,...slender.flatMap(a=>[String(a.date||Date.now()),a.id])]);
        await kv.raw(['HSET',hash,...slender.flatMap(a=>[a.id,JSON.stringify(a)])]);
        const overflow=await kv.raw(['ZRANGE',key,'0','-701']);
        if(overflow?.length){await kv.raw(['ZREM',key,...overflow]);await kv.raw(['HDEL',hash,...overflow])}
        await Promise.all([key,hash].map(k=>kv.raw(['EXPIRE',k,'2592000'])));
      }catch{}

      return result;
    } catch { /* Try the next published feed. */ }
  }
  if(id==='amigoe'){
    const result={source:id,channel:'digitale editie',checked:Date.now(),items:[amigoeEditie()]};
    cache.set(id,result);return result;
  }
  const old = cache.get(id);
  if (old && Date.now() - old.checked < 3*86400000) return {...old,stale:true};
  throw Error('no feed');
}
async function editie(id) {
    let result = cache.get(id);
    if (!result || Date.now() - result.checked > ttl) {
      if (!inflight.has(id)) inflight.set(id,refresh(id).finally(() => inflight.delete(id)));
      result = await inflight.get(id);
    }
  return result;
}
async function archiefArtikel(krant, artikel) {
  if (!/^[a-f0-9]{24}$/.test(artikel)) return null;
  const raw=await kv.raw(['HGET','news:arch:data:'+krant,artikel]).catch(()=>null);
  return raw ? JSON.parse(raw) : null;
}
export async function kranten(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Cache-Control','private, no-store');
  if ((req.headers.host || '').split(':')[0].toLowerCase() !== protectedHost) return res.status(404).end();
  const oidc=String(req.headers['x-vercel-oidc-token'] || '');
  if (req.method==='POST') {
    if (req.headers.origin!=='https://'+protectedHost || !/^application\/json/i.test(req.headers['content-type']||'')) return res.status(403).end();
    let data;try {data=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{return res.status(400).end();}
    if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).end();
    if (data.actie === 'deel' || data.actie === 'trek-deellink-in') {
      try {
        if (!(await dashboardKeuzeOk(kv, req, data))) return res.status(403).end();
        if (data.actie === 'deel') {
          const link = await maakDeelLink(kv, data);
          return link ? res.status(200).json(link) : res.status(400).json({error:'Controleer de volledige originele tekst en bevestig dat je die mag delen.'});
        }
        const ok = await verwijderDeelLink(kv, data.token);
        return ok ? res.status(200).json({ok:true}) : res.status(400).end();
      } catch {
        return res.status(503).json({error:'Delen is tijdelijk niet beschikbaar.'});
      }
    }
    if(data.actie==='kanaalvideos'){
      const keys=data.kanalen;if(!Array.isArray(keys)||!keys.length||keys.length>8||!keys.every(geldigKanaal))return res.status(400).end();
      return res.status(200).json(await kanaalVideos(keys));
    }
    if(data.actie==='onderwerpen'){
      if(typeof data.titel!=='string'||!data.titel.trim()||data.titel.length>400)return res.status(400).end();
      try{return res.status(200).json({onderwerpen:await onderwerpPills(data.titel,String(data.intro||'').slice(0,300),oidc)});}catch{return res.status(503).end();}
    }
    if(data.krant==='yt'&&data.soort==='video'&&typeof data.titel==='string'&&data.titel.length<=400&&typeof data.tekst==='string'&&data.tekst.length>=45&&data.tekst.length<=20000){
      try{return res.status(200).json(await redactie({title:data.titel},'youtube.com',data.tekst,'Beschrijving van de maker op YouTube',oidc,true));}catch{return res.status(503).end();}
    }
    if (!Object.hasOwn(feeds,data.krant) || typeof data.titel!=='string' || typeof data.tekst!=='string' || data.titel.length>400 || data.tekst.trim().length<45 || data.tekst.length>20000) return res.status(400).json({error:'Selecteer minstens 45 tekens uit het artikel.'});
    const basis=data.soort==='geplaktdeel'?'Eerste deel van je geplakte artikeltekst':data.soort==='geplakt'?'De door jou geplakte artikeltekst':data.soort==='browserdeel'?'Eerste deel van het artikel uit jouw browser':data.soort==='browser'?'Zichtbare artikeltekst uit jouw browser':data.soort==='editie'?'Brontekst uit jouw geopende editie':'Jouw selectie uit de krant';
    try { const j=await redactie({title:data.titel},feeds[data.krant][0],data.tekst,basis,oidc,true);return res.status(200).json(j); }
    catch (e) {console.warn('nieuwsmodel selectie',e.status||e.name);return res.status(503).json({error:'De analyse is tijdelijk niet beschikbaar.'});}
  }
  if (!['GET','HEAD'].includes(req.method)) { res.setHeader('Allow','GET, HEAD, POST'); return res.status(405).end(); }
  const params = new URL(req.url, 'https://' + protectedHost).searchParams;
  if ((params.get('deelsessie') ?? req.query?.deelsessie) === '1') {
    if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end();
    if (req.method === 'HEAD') return res.status(200).end();
    try {
      const { csrf } = await openDashboardSessie(kv, req, res);
      return res.status(200).json({ csrf });
    } catch {
      return res.status(503).json({error:'Delen is tijdelijk niet beschikbaar.'});
    }
  }
  if ((params.get('gedeeld') ?? req.query?.gedeeld) === '1') {
    if (req.method === 'HEAD') return res.status(200).end();
    const start = Number(params.get('start') ?? req.query?.start ?? 0);
    if (!Number.isSafeInteger(start) || start < 0 || start > Number.MAX_SAFE_INTEGER - 24) return res.status(400).end();
    try { return res.status(200).json(await leesDeelLinks(kv, start)); }
    catch { return res.status(503).json({error:'De gedeelde artikelen zijn tijdelijk niet beschikbaar.'}); }
  }
  const id = params.get('feed') ?? (typeof req.query?.feed === 'string' ? req.query.feed : null);
  const analyse = params.get('analyse') ?? (typeof req.query?.analyse === 'string' ? req.query.analyse : null);
  const saved=params.get('bewaard');
  if(saved!==null){
    const ids=[...new Set(saved.split(','))];
    if(ids.length>48||ids.some(k=>!/^[a-f0-9]{24}$/.test(k)))return res.status(400).end();
    const records=await Promise.all(Object.keys(feeds).map(k=>kv.raw(['HMGET','news:arch:data:'+k,...ids]).catch(()=>[])));
    return res.status(200).json({items:records.flat().filter(Boolean).map(v=>JSON.parse(v))});
  }
  const video=params.get('video') ?? req.query?.video;
  if(video!=null){
    if(typeof video!=='string'||!/^[-\w]{11}$/.test(video))return res.status(400).end();
    if(req.method==='HEAD')return res.status(200).end();
    try{
      const url='https://www.youtube.com/watch?v='+video;
      const [bron,metadata]=await Promise.all([openBron(url,'youtube.com'),fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(url),{signal:AbortSignal.timeout(4500)}).then(r=>r.ok?r.json():null).catch(()=>null)]);
      const title=String(metadata?.title||'YouTube-video'),desc=String(bron?.tekst||'');
      const cleaned=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
      if(desc.length<45||cleaned(desc)===cleaned(title)||/enjoy the videos and music|share your videos with friends|deel je video.s met vrienden/i.test(desc))return res.status(200).json({basis:'Alleen de videotitel',beperkt:true,kort:'',samenvatting:title,analyse:[]});
      const result=await redactie({title},'youtube.com',desc,'Openbare videobeschrijving van de maker',oidc);
      return res.status(200).json(result);
    }catch{return res.status(503).json({error:'De videobeschrijving is tijdelijk niet beschikbaar.'})}
  }
  if ((params.get('verhalen') ?? req.query?.verhalen)==='1') {
    if(req.method==='HEAD')return res.status(200).end();
    try{
      const collect=async()=>{const all=await Promise.allSettled(Object.keys(feeds).map(editie));return all.filter(r=>r.status==='fulfilled').map(r=>r.value)};
      const data=await verhalen(collect,oidc);res.setHeader('Cache-Control','private, max-age=300');return res.status(200).json({at:data.at,groups:data.groups});
    }catch{return res.status(503).json({error:'Verhalen tijdelijk niet bijgewerkt'});}
  }
  if (id === null) {
    res.setHeader('Content-Type','text/html; charset=utf-8');
    return req.method === 'HEAD' ? res.status(200).end() : res.status(200).send(nieuwsPagina);
  }
  if (!Object.hasOwn(feeds,id)) return res.status(400).json({error:'Onbekende krant'});
  if (req.method === 'HEAD') return res.status(200).end();
  const artikel = params.get('artikel') ?? req.query?.artikel;
  if (artikel != null) {
    if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end();
    if (typeof artikel !== 'string' || !/^[a-f0-9]{24}$/.test(artikel)) return res.status(400).end();
    try {
      const editieData=await editie(id).catch(()=>null);
      const item=editieData?.items.find(x=>x.id===artikel) || await archiefArtikel(id,artikel);
      if (!item) return res.status(404).end();
      const bron=await openBron(item.url,feeds[id][0]);
      const beelden=krantenFotos([...(bron?.beelden || []),bron?.beeld,item.beeld],item.url);
      res.setHeader('Cache-Control','private, max-age=300');
      return res.status(200).json({
        beeld:beelden[0] || null,
        beelden,
        tekst:bron?.volledig ? bron.tekst : item.body || item.intro || bron?.tekst || '',
        volledig:bron?.volledig === true
      });
    } catch {
      return res.status(503).end();
    }
  }
  try {
    const result=await editie(id);
    const older=params.get('ouder')??req.query?.ouder;
    if(older!=null){
      const cursor=Number(older);if(!Number.isFinite(cursor)||cursor<=0)return res.status(400).end();
      const ids=await kv.raw(['ZREVRANGEBYSCORE','news:arch:'+id,'('+Math.trunc(cursor),'-inf','LIMIT','0','75']).catch(()=>[]);
      const raw=ids?.length?await kv.raw(['HMGET','news:arch:data:'+id,...ids]).catch(()=>[]):[];
      return res.status(200).json({items:raw.filter(Boolean).map(v=>JSON.parse(v)),meer:ids.length===75});
    }
    const intro=params.get('intro') ?? req.query?.intro;
    if (intro) {
      const item=result.items.find(x=>x.id===intro);
      if (!item) return res.status(404).end();
      const bron=item.intro || item.body ? null : await openBron(item.url,feeds[id][0]);
      const kort=(item.intro || item.body || bron?.tekst || '').slice(0,650);
      res.setHeader('Cache-Control','private, max-age=900');
      return res.status(200).json({kort});
    }
    if (analyse !== null) {
      if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end();
      const item=result.items.find(x=>x.id===analyse)||await archiefArtikel(id,analyse);
      if (!item) return res.status(404).json({error:'Deze kop is uit de actuele feed verdwenen.'});
      try {
        const data = await maakAnalyse(item,feeds[id][0],oidc,params.get('volledig')==='1');
        res.setHeader('Cache-Control','private, max-age=900');
        return res.status(200).json(data);
      } catch (e) {console.warn('nieuwsmodel terugval',e.status||String(e.message).match(/\b[45]\d\d\b/)?.[0]||e.name);return res.status(503).json({error:'De analyse is tijdelijk niet beschikbaar.'}); }
    }
    res.setHeader('Cache-Control',result.stale ? 'private, max-age=60' : 'private, max-age=240');
    return res.status(200).json(result);
  } catch { return res.status(503).json({error:'Deze krant is tijdelijk niet bereikbaar.'}); }
}
