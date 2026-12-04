import test from 'node:test';
import assert from 'node:assert/strict';
import {leesWamNieuws,wamNieuwsRecords,wamNieuwsBlok,WAM_NEWS_INDEX} from '../lib/wam-nieuws.js';
import {siteInhoud} from '../lib/wam-voorkant.js';
const now=Date.parse('2026-12-04T01:00:00Z');
const record=(n=1)=>({id:n.toString(16).padStart(32,'0'),storyKey:'fixture-'+n,product:'story',language:'nl',title:'Kop <script>fiction</script>',answer:'A public fixture answer.',publishedAt:'2026-12-03T23:30:00Z',canonical:'https://todayin.email/e/redactie/artikel/'+n.toString(16).padStart(32,'0'),image:{url:'https://example.invalid/photo',source:'https://example.invalid/license',credit:'Fixture photographer',license:'CC BY 4.0',alt:'Alt "quoted"'},source:{url:'https://example.invalid/source',publisher:'Official source',checkedAt:'2026-12-03T22:00:00Z'}});
const envelope=articles=>({version:1,edition:'wam',articles,nextOffset:null});
test('WAM reads a fixed bounded public index with GET, no secret, write or redirect',async()=>{
 const calls=[];const out=await leesWamNieuws({now,fetcher:async(url,options)=>{calls.push({url,options});return Response.json(envelope([record()]))}});
 assert.equal(out.available,true);assert.equal(out.articles.length,1);assert.match(siteInhoud('nl',[],{news:out}).body,/data-wam-news-id=/);assert.equal(calls.length,1);assert.equal(calls[0].url,WAM_NEWS_INDEX);assert.equal(calls[0].options.method,'GET');assert.equal(calls[0].options.redirect,'error');assert.deepEqual(calls[0].options.headers,{accept:'application/json'});
 assert.deepEqual(Object.keys(out.articles[0]).sort(),['id','storyKey','language','product','title','answer','publishedAt','canonical','image','source'].sort());
});
test('private owners, wrong language, future data, dossier, missing photo rights and changed canonical are rejected',()=>{
 const a=record();for(const delta of [{language:'en'},{product:'dossier'},{publishedAt:'2026-12-05T01:00:00Z'},{canonical:'https://evil.invalid/'+a.id},{image:{...a.image,license:''}},{source:{...a.source,url:'javascript:alert(1)'}}])assert.equal(wamNieuwsRecords(envelope([{...a,...delta}]),{now}).length,0);
 assert.equal(wamNieuwsRecords({...envelope([a]),edition:'curacao'},{now}).length,0);assert.equal(wamNieuwsRecords(envelope(Array(61).fill(a)),{now}).length,0);assert.equal(wamNieuwsRecords(envelope([a,a]),{now}).length,1);
});
test('read failures preserve the native case front without fabricated news',async()=>{
 for(const fetcher of [async()=>{throw Error('offline')},async()=>new Response('no',{status:503}),async()=>new Response('not-json',{headers:{'content-type':'application/json'}}),async()=>Response.json(envelope(Array(61).fill(record())))]){
  const out=await leesWamNieuws({fetcher,now});assert.equal(out.available,false);assert.equal(wamNieuwsBlok(out),'');
  const front=siteInhoud('nl',[],{news:out});assert.match(front.body,/dossier\/blendle/);assert.doesNotMatch(front.body,/wam-news-title/);
 }
});
test('native front keeps cases and routes, escapes metadata, displays local time and links one canonical',()=>{
 const a=record(),before=siteInhoud('nl'),after=siteInhoud('nl',[],{news:{available:true,articles:[a]}}),body=after.body;
 assert.equal(before.pad,after.pad);assert.equal(before.titel,after.titel);assert.match(body,/dossier\/blendle/);assert.match(body,/wam-news-title/);assert.match(body,/4 december 2026/);assert.match(body,/00:30/);assert.match(body,/&lt;script&gt;fiction&lt;\/script&gt;/);assert.match(body,/Alt &quot;quoted&quot;/);assert.match(body,/Fixture photographer/);assert.match(body,/CC BY 4.0/);assert.ok(body.includes(a.canonical));assert.doesNotMatch(body,/<script>fiction<\/script>/);
 assert.equal(siteInhoud('dossier/blendle',[],{news:{articles:[a]}}).body,siteInhoud('dossier/blendle').body);
});
