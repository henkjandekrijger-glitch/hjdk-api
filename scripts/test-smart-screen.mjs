import assert from 'node:assert/strict';
import test from 'node:test';
import { projectPage, projectMatch } from '../extensions/smart-screen/project.js';
import { schermOplevering } from '../lib/schermtaak.js';

const h='https://hjdk-api-henq.vercel.app';
const projects=Object.entries({
  dashboard:h+'/dashboard',wam:'https://wearemany.now',curacao:'https://curacao.day',
  kadoly:'https://gids.kadoly.com',keuzehulpen:'https://keuzehulp.best',chirurgie:'https://keuzehulp.best/chirurgie/nl',
  content:'https://stockingbooks.com',sealed:'https://sealedintent.com',youandai:'https://youandai.now',
  mail:h+'/api/post?op=stand',mailmind:h+'/api/post?op=mailmind',nexy:'https://nexy.now',
  nexyplatform:'https://nexy.now',goonfree:'https://play.google.com/store/apps/details?id=com.GoonFree.StopGooning',
}).map(([id,site])=>({id,site}));

test('routes use the active project, specific path and recognised query selectors',()=>{
  const cases=[
    [projectPage(h+'/dashboard?project=wam&token=private','curacao'),'curacao'],
    [projectPage(h+'/dashboard?project=wam',''),'dashboard'],
    [h+'/api/mm/dashboard?project=kadoly','kadoly'],['https://hnkjn.me/c/wam','wam'],
    ['https://myway.chat/nl/start','sealed'],['https://lastingchange.works/books','content'],
    ['https://kadoly.com/product/x','kadoly'],['https://ai.todayin.email/nl/lees','youandai'],
    ['https://keuzehulp.best/chirurgie/nl','keuzehulpen'],['https://whichtobuy.best/surgery','keuzehulpen'],
    [h+'/api/post?op=stand','mail'],[h+'/api/post?op=mailmind','mailmind'],[h+'/api/post',''],
    ['https://nexy.now/api/redactie','nexy'],['https://nexy.now',''],
    ['https://play.google.com/store/apps/details?id=com.GoonFree.StopGooning','goonfree'],
    ['https://play.google.com/store/apps/details?id=other.app',''],
    ['https://not-wearemany.now?project=wam',''],['https://example.com?project=wam',''],
  ];
  for(const [url,id] of cases)assert.equal(projectMatch(url,projects).project,id,url);
  assert.deepEqual(projectMatch('https://nexy.now',projects).kandidaten,['nexy','nexyplatform']);
  assert.equal(projectPage('https://curacao.day/x?token=private#mail'),'https://curacao.day/x');
  assert.equal(projectPage(h+'/dashboard?token=private&project=wam#private'),h+'/dashboard?project=wam');
  assert.throws(()=>projectPage('https://user:secret@wearemany.now'));
});

test('a live receipt requires the current lease, a project-owned production URL and its registered output',async()=>{
  const link='https://wearemany.now/nl', time='2026-11-29T13:00:00Z';
  const kv={raw:async()=>[],mget:async(...keys)=>keys.map(()=>null),get:async()=>[{id:'abc123',link,t:time}]};
  const task={status:'bezig',project:'wam',pakT:time,t:time};
  const proof={omgeving:'productie',versie:'dpl_test123',controle:'Op de dossierpagina opent de nieuwe knop het aanmeldformulier.'};
  const fields={pakT:time,output:'abc123',link,bewijs:proof};
  assert.deepEqual(await schermOplevering(kv,task,fields),proof);
  for(const patch of [{pakT:'verouderd'},{link:'https://vreemd.example/'},{output:'ander'},{bewijs:{...proof,omgeving:'preview'}},{bewijs:{}}]){
    assert.ok((await schermOplevering(kv,task,{...fields,...patch})).fout);
  }
});
