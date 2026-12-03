import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {PUBLIC_PROJECTS,publicProjectCatalog,projectForUrl} from '../lib/public-projects.js';
import {renderProjectFooter,renderProjectsPage,projectPublicUrl,FOOTER_VERSION} from '../lib/project-footer.js';
import {decorateProjectHtml,decorateProjectResponse} from '../lib/project-footer-response.js';
import home from '../fn/home.js';
const count=(html,re)=>(html.match(re)||[]).length;
const response=()=>({statusCode:200,headers:{},setHeader(k,v){this.headers[k.toLowerCase()]=v;},getHeader(k){return this.headers[k.toLowerCase()];},removeHeader(k){delete this.headers[k.toLowerCase()];},status(v){this.statusCode=v;return this;},send(body){this.body=body;return this;},json(body){this.body=body;return this;}});

test('public whitelist has the 28 verified destinations and no private registry fields',()=>{
 assert.equal(PUBLIC_PROJECTS.length,28);
 const ids=new Set(PUBLIC_PROJECTS.map(p=>p.id));assert.equal(ids.size,28);
 for(const p of PUBLIC_PROJECTS){assert.match(p.url,/^https:\/\//);assert.ok(p.related.length>=2&&p.related.length<=4,p.id);assert.ok(p.related.every(id=>ids.has(id)&&id!==p.id),p.id);}
 const json=JSON.stringify(publicProjectCatalog());assert.doesNotMatch(json,/vercelProject|deploymentId|repo|cost|dashboard|chirurgie|surgery|sharedby|goonfree/i);
 assert.equal(projectForUrl('https://todayin.email/e/redactie/nederland/a').id,'nederland');
 assert.equal(projectForUrl('https://stockingbooks.com/lasting-change/refund').id,'lastingchange');
 assert.equal(projectForUrl('https://keuzehulp.best/chirurgie/nl'),null);
 assert.equal(projectForUrl('https://todayin.email/surgery'),null);
 assert.equal(projectForUrl('https://hnkjn.me/dashboard'),null);
 assert.equal(PUBLIC_PROJECTS.find(p=>p.id==='amsterdam').name,'Todayin Amsterdam');
 assert.doesNotMatch(renderProjectFooter({projectId:'todayin',lang:'en'}),/Amsterdam Today/);
 assert.doesNotMatch(json,/benchmarked|peermark/i);
 assert.equal(projectForUrl('https://benchmarked.today/'),null);
});

test('all projects render the same SSR footer with honest empty-content exceptions',()=>{
 for(const p of PUBLIC_PROJECTS){
  const html=renderProjectFooter({projectId:p.id,lang:p.languages[0]});
  assert.equal(count(html,/<footer\b/g),1,p.id);assert.match(html,new RegExp(`data-project-footer="${p.id}"`));
  assert.match(html,new RegExp(`data-footer-version="${FOOTER_VERSION}"`));
  assert.match(html,/data-cm-zicht="footer_view"/);assert.match(html,/https:\/\/adsfair\.xyz\/projecten/);
  assert.match(html,/© \d{4}/);assert.doesNotMatch(html,/<script\b|localStorage|document\.cookie|empty|fallback|chirurgie|surgery/i);
  if(p.ownLinksGap)assert.doesNotMatch(html,/data-footer-own/);else assert.match(html,/data-footer-own/);
 }
});

test('footer keeps native language routes and uses seven-language chrome',()=>{
 const de=renderProjectFooter({projectId:'curacao',lang:'de'});
 assert.match(de,/https:\/\/curacao\.day\/de\/agenda/);assert.match(de,/Veranstaltungen/);
 assert.doesNotMatch(de.split('class="pf-languages"')[0],/https:\/\/curacao\.day\/en(?:\/|"|#)/);
 const fr=renderProjectFooter({projectId:'named',lang:'fr'});assert.match(fr,/Tous les projets/);assert.match(fr,/https:\/\/named\.now\/fr/);
 const it=renderProjectFooter({projectId:'named',lang:'it'});assert.match(it,/Tutti i progetti/);
 assert.ok(de.indexOf('pf-identity')<de.indexOf('data-footer-own'));assert.ok(de.indexOf('data-footer-own')<de.indexOf('data-footer-related'));
 assert.match(de,/@media\(max-width:600px\).*grid-template-columns:1fr/);
});

test('only verified localized home routes are generated; unsupported locales use the English home',()=>{
 const ai=PUBLIC_PROJECTS.find(p=>p.id==='youandai'),sent=PUBLIC_PROJECTS.find(p=>p.id==='aisentme');
 assert.deepEqual(ai.languages,['en','nl','de']);assert.deepEqual(sent.languages,['en','nl']);
 assert.equal(projectPublicUrl(ai,'es'),'https://youandai.now/en');assert.equal(projectPublicUrl(ai,'pt'),'https://youandai.now/en');
 assert.equal(projectPublicUrl(sent,'de'),'https://aisent.me/en');
 const es=renderProjectFooter({projectId:'youandai',lang:'es'});
 assert.doesNotMatch(es,/https:\/\/youandai\.now\/(?:es|pt)(?:\/|")/);
 const named=renderProjectFooter({projectId:'named',lang:'de'});
 assert.doesNotMatch(named,/https:\/\/aisent\.me\/de(?:\/|")/);
});

test('native legal links, contact and text survive and unsafe destinations are omitted',()=>{
 const html=renderProjectFooter({projectId:'wam',contact:{href:'https://wearemany.now/chat#henkjan',label:'Contact WAM'},privacy:{href:'https://wearemany.now/privacy',label:'Privacy WAM'},disclaimer:['Independent & careful.','<b>Publisher notice</b>'],legalLinks:[{href:'https://wearemany.now/voorwaarden',label:'Voorwaarden'},{href:'javascript:alert(1)',label:'Bad'},{href:'https://todayin.email/surgery',label:'Retired'}]});
 assert.match(html,/Contact WAM/);assert.match(html,/Privacy WAM/);assert.match(html,/Independent &amp; careful/);assert.match(html,/&lt;b&gt;Publisher notice/);assert.doesNotMatch(html,/javascript:|>Retired</);
});

test('central decorator preserves article footer, native notices, links and scripts',()=>{
 const before='<!doctype html><html lang="nl"><head><link rel="canonical" href="https://wearemany.now/dossiers"></head><body><main><article><footer>Article source</footer></article></main><footer><p>© 2026 WAM · Native Publisher B.V. · KvK 12345678</p><nav><a href="/privacy">Privacy WAM</a><a href="/chat#henkjan">Contact WAM</a></nav></footer><script src="/existing-consent.js"></script></body></html>';
 const after=decorateProjectHtml(before,{url:'/dossiers',host:'wearemany.now'});
 assert.match(after,/<footer>Article source<\/footer>/);assert.equal(count(after,/data-project-footer=/g),1);assert.match(after,/Native Publisher B.V. · KvK 12345678/);assert.match(after,/Privacy WAM/);assert.match(after,/Contact WAM/);assert.match(after,/<script src="\/existing-consent.js"><\/script>/);
 assert.equal(decorateProjectHtml(after,{url:'/dossiers',host:'wearemany.now'}),after);
 for(const url of ['/dashboard','/api/admin','/checkout/123','/chirurgie/nl'])assert.equal(decorateProjectHtml(before,{url,host:'wearemany.now'}),before,url);
 assert.equal(decorateProjectHtml(before,{url:'/dossiers',host:'unlisted.example'}),before);
 const noindex=before.replace('<head>','<head><meta name="robots" content="noindex,nofollow">');
 assert.equal(decorateProjectHtml(noindex,{url:'/api/wam?op=beheer',host:'wearemany.now'}),noindex);
});

test('response adapter changes public HTML only and clears obsolete body metadata',()=>{
 const req={method:'GET',url:'/privacy',headers:{host:'wearemany.now'}};
 const res=response();res.setHeader('content-type','text/html');res.setHeader('content-length','3');res.setHeader('etag','old');decorateProjectResponse(req,res);
 res.send('<html lang="nl"><head><link rel="canonical" href="https://wearemany.now/privacy"></head><body><main>Privacy</main></body></html>');
 assert.match(res.body,/data-project-footer="wam"/);assert.equal(res.getHeader('content-length'),undefined);assert.equal(res.getHeader('etag'),undefined);
 const json=response();json.setHeader('content-type','application/json');decorateProjectResponse(req,json);json.send('{"ok":true}');assert.equal(json.body,'{"ok":true}');
 const post=response();const original=post.send;decorateProjectResponse({...req,method:'POST'},post);assert.equal(post.send,original);
});

test('public projects page and JSON routes stay in the existing home handler',async()=>{
 for(const lang of ['nl','en','de','fr','it','es','pt']){const html=renderProjectsPage({lang});assert.match(html,new RegExp(`<html lang="${lang}"`));assert.equal(count(html,/data-public-project=/g),28);assert.doesNotMatch(html,/<script\b|surgery|chirurgie|dashboard/i);}
 const html=response();await home({url:'/api/home?op=projecten&lang=de',headers:{host:'hnkjn.me'}},html);assert.equal(html.statusCode,200);assert.match(html.body,/Unsere öffentlichen Projekte/);
 const json=response();await home({url:'/api/home?op=projectcatalogus',headers:{host:'hnkjn.me'}},json);assert.equal(json.body.projects.length,28);assert.equal(json.body.footerVersion,FOOTER_VERSION);
});

test('router generator matches generated router with the complete existing handler list',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'project-footer-router-'));
 try{
  for(const d of ['scripts','fn','api'])fs.mkdirSync(path.join(tmp,d));fs.mkdirSync(path.join(tmp,'api/hjdk'));
  const router=fs.readFileSync(new URL('../api/[hjdkfn].js',import.meta.url),'utf8');
  for(const [,name] of router.matchAll(/import\('\.\.\/fn\/([a-z0-9-]+)\.js'\)/g))fs.writeFileSync(path.join(tmp,'fn',name+'.js'),'');
  fs.copyFileSync(new URL('../scripts/router-maak.mjs',import.meta.url),path.join(tmp,'scripts/router-maak.mjs'));fs.writeFileSync(path.join(tmp,'api/[hjdkfn].js'),router);
  execFileSync(process.execPath,[path.join(tmp,'scripts/router-maak.mjs'),'--check']);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
