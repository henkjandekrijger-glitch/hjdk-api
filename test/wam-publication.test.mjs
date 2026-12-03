import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const source=fs.readFileSync(new URL('../lib/wam-actualiteit.js',import.meta.url),'utf8');
const baseline=fs.readFileSync(new URL('../data/wam/publication-times.json',import.meta.url),'utf8');
function app(){const context=vm.createContext({createHash,Date,URL,JSON,fs:{readFileSync:u=>String(u).includes('publication-times')?baseline:'{"paginas":{}}'}});vm.runInContext(source.replace(/^import .*?;\n/gm,'').replaceAll('import.meta.url',"'file:///fixture/lib/wam-actualiteit.js'").replace(/\bexport\s+(?=(?:async\s+)?(?:function|const|let|class))/g,'')+'\nglobalThis.app={bevestigPublicatie,leesPublicaties,publicatieInhoudHash,publicatieDataHtml};',context);return context.app;}
function db(){const rows=new Map(),csrf='c'.repeat(48),tokenKey='wmn:r:csrf:'+createHash('sha256').update(csrf).digest('hex');return {csrf,rows,get:async k=>k===tokenKey?1:null,raw:async args=>{if(args[0]==='HGETALL')return [...rows].flat();if(args[0]==='EVAL'){const id=args[4],record=args[5];if(rows.has(id))return JSON.stringify({created:false,publication:JSON.parse(rows.get(id))});rows.set(id,record);return JSON.stringify({created:true,publication:JSON.parse(record)});}throw Error('unexpected command');}};}
test('existing protected editorial approval stores a server clock exactly once, preserving first-live history',async()=>{
 const a=app(),store=db(),dossier={id:'hosters',titel:'Hosters: gecontroleerde inhoud',publicatie:'2026-11-24'},input={csrf:store.csrf,path:'/dossier/hosters',contentHash:a.publicatieInhoudHash(dossier),approved:true,materialChange:true},options={beschermd:true,dossiers:[dossier],now:()=>Date.parse('2026-12-04T10:00:00Z')};
 const first=await a.bevestigPublicatie(store,input,options),retry=await a.bevestigPublicatie(store,input,{...options,now:()=>Date.parse('2026-12-04T11:00:00Z')});
 assert.equal(first.ok,true);assert.equal(first.created,true);assert.equal(first.publication.kind,'updated');assert.equal(first.publication.publishedAt,'2026-12-04T10:00:00.000Z');assert.equal(first.publication.originalPublicationDay,'2026-11-24');assert.equal(retry.created,false);assert.equal(retry.publication.publishedAt,first.publication.publishedAt);assert.equal(store.rows.size,1);
 const list=await a.leesPublicaties(store);assert.equal(list.find(x=>x.path==='/dossier/hosters'&&x.kind==='published').publishedAt,'2026-11-24T12:36:23.544Z');assert.ok(a.publicatieDataHtml(list).includes('2026-12-04T10:00:00.000Z'));
});
test('public callers, CSRF failures, unchecked content, checks without a change and caller-written clocks are rejected',async()=>{
 const a=app(),store=db(),dossier={id:'nieuw',titel:'Een nieuw brongecontroleerd dossier',publicatie:'2026-12-04'},valid={csrf:store.csrf,path:'/dossier/nieuw',contentHash:a.publicatieInhoudHash(dossier),approved:true,materialChange:true},options={beschermd:true,dossiers:[dossier],now:()=>Date.parse('2026-12-04T10:00:00Z')};
 assert.equal((await a.bevestigPublicatie(store,valid,{...options,beschermd:false})).ok,false);
 for(const patch of [{csrf:''},{approved:false},{materialChange:false},{contentHash:'0'.repeat(64)},{path:'/private'},{publishedAt:'2000-01-01T00:00:00Z'},{approvedAt:'2000-01-01T00:00:00Z'}])assert.equal((await a.bevestigPublicatie(store,{...valid,...patch},options)).ok,false);
 assert.equal(store.rows.size,0);const first=await a.bevestigPublicatie(store,valid,options);assert.equal(first.publication.kind,'published');
});
test('the public read/render contract emits canonical stored timestamps without creating a publication on visit',async()=>{
 const a=app(),store=db(),list=await a.leesPublicaties(store);assert.equal(list.length,9);assert.equal(store.rows.size,0);const html=a.publicatieDataHtml(list);assert.ok(html.includes('id="wam-publication-data"'));assert.ok(html.includes('2026-12-03T12:26:53.031Z'));assert.ok(!html.includes('Date.now'));
});
