// Permanent lifetime archive, independent of Clickmind's rolling day reports.
import { put, get } from '@vercel/blob';
import { gzipSync, gunzipSync } from 'node:zlib';
import { randomUUID } from 'node:crypto';
import { kv } from './db.js';
import { projectVan } from './waarde.js';

const KEY = 'cm:propeller:archived:v1';
const path = key => 'clickmind/propeller-archief/' + key + '.json.gz';
const sections = ['campaign','campaign_id','banner_id','rates','include','exclude','date_time','country_id','os_id','browser_id','zone_id','product_id','hour','device_id','mobile_isp_id','os_version_id','os_type_id','language_id','connection_id','user_activity','zone_type','is_broker','request_var_id'];
const source = async query => {
  const response = await fetch((process.env.PA_LUS_URL || 'https://propellerads-mcp.vercel.app')+'/api/statistiek', {
    method:'POST', headers:{'content-type':'application/json','x-shop-sleutel':process.env.SHOP_SLEUTEL},
    body:JSON.stringify({archivedExport:true,...query}), signal:AbortSignal.timeout(48000), cache:'no-store'
  });
  const j = await response.json();
  if (!j.ok || j.data === undefined) throw new Error((j.status || response.status)+' '+String(j.fout || 'export nog niet beschikbaar').slice(0,350));
  return j.data;
};
async function save(key, value) {
  await put(path(key),gzipSync(Buffer.from(JSON.stringify(value))),{access:'private',allowOverwrite:true,addRandomSuffix:false,contentType:'application/gzip'});
}
async function read(key) {
  const r = await get(path(key),{access:'private',useCache:false});
  if (!r?.stream) return null;
  return JSON.parse(gunzipSync(Buffer.from(await new Response(r.stream).arrayBuffer())).toString());
}
function items(data) {
  const rows = data.items ?? data.data ?? data.result ?? data;
  if (!Array.isArray(rows)) throw new Error('Onbekende lijstvorm: '+Object.keys(data).join(','));
  return rows;
}
function more(data, rows, page, size) {
  if (Number(data.total_pages)>0) return page < Number(data.total_pages);
  if (data.next_page_url || data.next_page) return true;
  return rows.length >= size;
}
const goon = new Set(['10753651','10409483','10409479','10405294','10405286','10405284']);
export async function status() {
  const s = await kv.get(KEY);
  if (!s) return {status:'nog niet gestart'};
  const {ids,...rest} = s;
  return {...rest,campagnes:ids.length};
}
export async function data(id,section,page) {
  if (!/^\d+$/.test(id) || !sections.includes(section) || !/^\d+$/.test(page)) return null;
  return read(id+'/'+section+'/'+page);
}
export async function run() {
  const lock = randomUUID();
  if (!await kv.raw(['SET',KEY+':lock',lock,'NX','EX','285'])) return {bezig:true};
  let s;
  try {
    s = await kv.get(KEY) || {fase:'inventaris',pagina:1,ids:[],index:0,sectie:0,deelpagina:1,opgeslagen:0,einde:new Date().toISOString().slice(0,10)};
    // Older checkpoints can resume without discarding archived pages.
    if (s.fase==='campagnes' && !s.bulkKlaar) {s.fase='totalen';s.batch=0;s.bulkPagina=1;}
    const start=Date.now();
    while (Date.now()-start<95000 && s.fase!=='klaar') {
      if (s.fase==='inventaris') {
        const j=await source({part:'inventory',page:s.pagina});
        const rows=items(j);
        if(rows.some(x=>!/^\d+$/.test(String(x.id)))) throw new Error('Campagne-ID ontbreekt');
        await save('inventaris/'+s.pagina,j);
        const before=s.ids.length;
        s.ids=[...new Set([...s.ids,...rows.map(x=>String(x.id))])];
        if(rows.length && before===s.ids.length) throw new Error('Inventarispagina herhaald');
        if(more(j,rows,s.pagina,100)) s.pagina++;
        else {s.ids.sort((a,b)=>Number(goon.has(b))-Number(goon.has(a)));s.fase=s.ids.length?'totalen':'klaar';s.batch=0;s.bulkPagina=1;}
      } else if (s.fase==='totalen' || s.fase==='banners') {
        const ids=s.ids.slice(s.batch,s.batch+50), page=s.bulkPagina;
        const part=s.fase==='totalen'?'totals':'banners';
        const j=await source({ids,part,page,end:s.einde});
        const rows=items(j);
        await save('bulk/'+part+'/'+s.batch+'/'+page,j);
        if(part==='totals') {
          for(const row of rows) {
            const id=String(row.campaign_id);
            if(!ids.includes(id)) throw new Error('Onverwacht campagne-ID '+id);
            const b={id,naam:row.campaign_name||'',project:goon.has(id)?'goonfree':projectVan(row.campaign_name||''),vert:Number(row.impressions),kliks:Number(row.clicks),kosten:Number(row.spent),conversies:row.conversions??null};
            await kv.set(KEY+':cijfers:'+id,b);
            await kv.raw(['ZADD',KEY+':bereik',String(b.vert),id]);
          }
        }
        if(more(j,rows,page,1000)) s.bulkPagina++;
        else {s.bulkPagina=1;s.batch+=ids.length;}
        if(s.batch>=s.ids.length) {s.batch=0;if(part==='totals')s.fase='banners';else {s.fase='campagnes';s.bulkKlaar=true;}}
        s.opgeslagen++;
      } else {
        const id=s.ids[s.index], part=sections[s.sectie], page=s.deelpagina;
        let j;
        try {j=await source({id,part,page,end:s.einde});}
        catch(e) {
          if(!/^(403|404|410) /.test(String(e.message))) throw e;
          j={onbeschikbaar:true,reden:String(e.message)};
          await kv.raw(['SADD',KEY+':ontbreekt',id+'/'+part]);
        }
        await save(id+'/'+part+'/'+page,j);
        const stats=!j.onbeschikbaar && !['campaign','rates','include','exclude'].includes(part);
        if(part==='campaign' && !j.onbeschikbaar) {
          const c=j.result || j;
          await kv.set(KEY+':info:'+id,{id,naam:c.name||c.title||'',project:goon.has(id)||/goonfree/i.test(c.target_url||'')?'goonfree':projectVan(c.name||c.title||'')});
        }
        if(part==='campaign_id' && !j.onbeschikbaar && page===1){
          const m=items(j)[0]; if(m && Number(m.impressions)>0) {
            const info=await kv.get(KEY+':info:'+id);
            const benchmark={...info,vert:Number(m.impressions),kliks:Number(m.clicks),kosten:Number(m.spent),conversies:m.conversions??null};
            await kv.set(KEY+':cijfers:'+id,benchmark);
            await kv.raw(['ZADD',KEY+':bereik',String(benchmark.vert),id]);
          }
        }
        if(stats && more(j,items(j),page,1000)) s.deelpagina++;
        else {s.deelpagina=1;s.sectie++;if(s.sectie===sections.length){s.sectie=0;s.index++;if(s.index===s.ids.length)s.fase='klaar';}}
        s.opgeslagen++;
      }
      s.fout=null;s.bij=new Date().toISOString();await kv.set(KEY,s);
    }
    return await status();
  } catch(e) {
    if(s){s.fout=String(e.message||e).slice(0,450);await kv.set(KEY,s);}
    return {ok:false,...await status()};
  } finally {await kv.raw(['EVAL',"if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end",'1',KEY+':lock',lock]);}
}
export async function benchmarks(){
  const ids=await kv.raw(['ZREVRANGE',KEY+':bereik','0','9']);
  return ids?.length ? (await kv.mget(...ids.map(id=>KEY+':cijfers:'+id))).filter(Boolean) : [];
}
