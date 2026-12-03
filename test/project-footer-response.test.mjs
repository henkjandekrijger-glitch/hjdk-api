import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
import {decorateProjectHtml,decorateProjectResponse} from '../lib/project-footer-response.js';
const html=(host='stockingbooks.com',path='/')=>`<!doctype html><html lang="en"><head><link rel="canonical" href="https://${host}${path}"></head><body><main>Public content</main><footer><p>© 2026 Native Publisher B.V. · KvK 12345678</p></footer></body></html>`;
const request=(host='stockingbooks.com',url='/')=>({method:'GET',headers:{host},url});
const count=s=>(String(s).match(/data-project-footer=/g)||[]).length;
function response(){return {statusCode:200,headers:{'content-type':'text/html; charset=utf-8','content-length':'3',etag:'old'},getHeader(k){return this.headers[k.toLowerCase()];},setHeader(k,v){this.headers[k.toLowerCase()]=v;},removeHeader(k){delete this.headers[k.toLowerCase()];},end(...args){this.args=args;return this;}};}

test('native end-only responses receive the footer and retain callback arguments',()=>{
 const res=response(),callback=()=>{};decorateProjectResponse(request(),res);res.end(html(),'utf8',callback);
 assert.equal(count(res.args[0]),1);assert.equal(res.args[1],'utf8');assert.equal(res.args[2],callback);assert.equal(res.getHeader('content-length'),undefined);assert.equal(res.getHeader('etag'),undefined);
});
test('UTF-8 Buffer and Uint8Array HTML is decorated without corrupting binary response types',()=>{
 for(const body of [Buffer.from(html()),new Uint8Array(Buffer.from(html()))]){
  const res=response();decorateProjectResponse(request(),res);res.end(body);assert.ok(Buffer.isBuffer(res.args[0]));assert.equal(count(res.args[0].toString('utf8')),1);
 }
});
test('send calling end internally is idempotent and wrapping twice is harmless',()=>{
 const res=response();res.send=function(body){return this.end(body);};decorateProjectResponse(request(),res);const wrapped=res.end;decorateProjectResponse(request(),res);assert.equal(res.end,wrapped);res.send(html());assert.equal(count(res.args[0]),1);assert.equal((res.args[0].match(/Native Publisher/g)||[]).length,1);
});
test('binary, compressed, already-streaming and noindex responses remain byte-for-byte unchanged',()=>{
 for(const [headers,flags] of [[{'content-type':'image/png'},{}],[{'content-encoding':'gzip'},{}],[{}, {headersSent:true}],[{'x-robots-tag':'noindex, nofollow'},{}]]){
  const body=Buffer.from(html()),res=Object.assign(response(),flags);Object.assign(res.headers,headers);decorateProjectResponse(request(),res);res.end(body);assert.equal(res.args[0],body);
 }
});
test('the verified Nexy Help proxy is accepted only at its existing public/tool routes',()=>{
 for(const url of ['/nexyhelp','/nexyhelp/compare','/api/keuze-tools?tool=nexy&p=compare']){
  const out=decorateProjectHtml(html('nexy.help','/compare'),{host:'keuzehulp.best',url});assert.match(out,/data-project-footer="nexy-help"/);
 }
 for(const url of ['/','/api/keuze-tools?tool=other','/dashboard','/nexyhelp-dashboard'])assert.equal(count(decorateProjectHtml(html('nexy.help','/compare'),{host:'keuzehulp.best',url})),0);
 assert.equal(count(decorateProjectHtml(html('stockingbooks.com'),{host:'keuzehulp.best',url:'/nexyhelp'})),0);
 assert.equal(count(decorateProjectHtml(html('nexy.help'),{host:'not-public.example',url:'/nexyhelp'})),0);
});
test('a real Node HTTP end-only response reaches the browser with one footer and correct bytes',async()=>{
 const server=http.createServer((req,res)=>{
  decorateProjectResponse(request(),res);res.statusCode=200;res.setHeader('content-type','text/html; charset=utf-8');res.setHeader('content-length',Buffer.byteLength(html()));res.end(Buffer.from(html()));
 });server.listen(0,'127.0.0.1');await once(server,'listening');
 try{const response=await fetch('http://127.0.0.1:'+server.address().port+'/');assert.equal(response.status,200);const body=await response.text();assert.equal(count(body),1);assert.match(body,/Native Publisher B.V./);assert.match(body,/https:\/\/adsfair\.xyz\/projecten/);assert.equal(response.headers.get('content-length'),null);}
 finally{server.closeAllConnections();server.close();await once(server,'close');}
});
