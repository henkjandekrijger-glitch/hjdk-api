import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../lib/zicht.js',import.meta.url),'utf8');
function fixture(stored={}){
 const calls=[];const kv={get:async k=>{calls.push(['get',k]);return stored;},set:async(...a)=>calls.push(['set',...a])};
 const context=vm.createContext({kv});
 const declarations=src.slice(src.indexOf('export const DAY'),src.indexOf('export async function log')).replace(/\bexport\s+/g,'');
 const functions=src.slice(src.indexOf('export async function sites()'),src.indexOf('// ---------- kennisbank')).replace(/\bexport\s+/g,'');
 vm.runInContext(declarations+functions+'\nthis.api={sites,zetSite,isRetiredZichtSite};',context);return {api:context.api,calls};
}
test('Benchmarked has no default entry and stored ID/host variants cannot reactivate it',async()=>{
 const f=fixture({benchmarked:{id:'benchmarked',host:'benchmarked.today'},peermark:{id:'peermark',host:'other.example'},oldAlias:{id:'oldAlias',host:'www.benchmarked.today'},retiredIdAlias:{id:'peermark',host:'other.example'},actual:{id:'actual',host:'actual.example'}});
 const sites=await f.api.sites();for(const id of ['benchmarked','peermark','oldAlias','retiredIdAlias'])assert.equal(sites[id],undefined,id);
 assert.equal(sites.actual.host,'actual.example');assert.ok(sites.kz);assert.ok(sites.wam);assert.equal(f.calls.filter(c=>c[0]==='set').length,0);
 assert.doesNotMatch(src,/P2\('benchmarked'/);
});
test('registration rejects retired identifiers and hosts before database writes',async()=>{
 for(const x of [{id:'benchmarked',host:'other.example'},{id:'peermark',host:'other.example'},{id:'new-alias',host:'https://WWW.BENCHMARKED.TODAY/path'}]){
  const f=fixture();await assert.rejects(f.api.zetSite(x),/uitgefaseerd/);assert.equal(f.calls.length,0);
 }
});
test('ordinary registration remains available and does not alter historical records',async()=>{
 const stored={oldHistory:{id:'oldHistory',host:'existing.example'}},f=fixture(stored);
 const row=await f.api.zetSite({id:'actual',host:'actual.example'});assert.equal(row.host,'actual.example');assert.equal(stored.oldHistory.host,'existing.example');assert.equal(f.calls.filter(c=>c[0]==='set').length,1);
});
