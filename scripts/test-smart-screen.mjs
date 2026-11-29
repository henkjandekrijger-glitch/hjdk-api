import assert from 'node:assert/strict';
import test from 'node:test';
import { projectPage, projectMatch } from '../extensions/smart-screen/project.js';
import { schermOplevering, valideer } from '../lib/schermtaak.js';
import { bindDictation } from '../extensions/smart-screen/dictation.js';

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

test('a note-only task is explicit, keeps all 2,000 characters and has no image',()=>{
  const fields={id:'04a3f26e-4be4-4450-90ee-70912af5c0ef',project:'wam',url:'https://wearemany.now/nl',note:'x'.repeat(2000)};
  const note=valideer({...fields,zonderBeeld:true});
  assert.equal(note.note,fields.note);
  assert.equal('jpeg' in note,false);
  assert.equal(valideer(fields),null);
  assert.equal(valideer({...fields,zonderBeeld:true,note:'  '}),null);
  assert.equal(valideer({...fields,zonderBeeld:true,note:fields.note+'x'}),null);
  assert.equal(valideer({...fields,zonderBeeld:true,jpeg:'geen beeld'}),null);
});

test('dictation keeps typed edits, inserts each final result once and waits for the last words',()=>{
  const doc=new EventTarget(), win=new EventTarget(), field=new EventTarget(), button=new EventTarget();
  const status={}, preview={}, label={}, states=[];
  doc.defaultView=win;field.ownerDocument=doc;win.Event=Event;
  let recognizer;
  win.webkitSpeechRecognition=class {
    start(){recognizer=this;}
    stop(){}
    abort(){}
  };
  button.querySelector=()=>label;
  button.setAttribute=()=>{};
  field.value='Maak de';
  field.selectionStart=field.selectionEnd=field.value.length;
  field.setRangeText=(words,start,end)=>{
    field.value=field.value.slice(0,start)+words+field.value.slice(end);
    field.selectionStart=field.selectionEnd=start+words.length;
  };
  const speech=bindDictation({field,button,status,preview,onActive:value=>states.push(value)});
  assert.equal(recognizer,undefined);
  button.dispatchEvent(new Event('click'));
  assert.equal(recognizer.lang,'nl-NL');
  const result=(transcript,isFinal)=>Object.assign([{transcript}],{isFinal});
  const tell=(...results)=>recognizer.onresult({results});
  tell(result('knob',false));
  assert.equal(field.value,'Maak de');assert.equal(preview.textContent,'knob');
  tell(result('knop',true),result('gro',false));
  field.setRangeText(' hier',field.value.length,field.value.length);
  tell(result('knop',true),result('groter',false));
  assert.equal(field.value,'Maak de knop hier');
  speech.stop();
  assert.deepEqual(states,[true]);
  tell(result('knop',true),result('groter.',true));
  recognizer.onend();
  assert.equal(field.value,'Maak de knop hier groter.');
  assert.deepEqual(states,[true,false]);
  const first=recognizer;
  button.dispatchEvent(new Event('click'));
  first.onresult({results:[result('oud resultaat',true),result('oud',true),result('ook oud',true)]});
  recognizer.onerror({error:'not-allowed'});
  assert.match(status.textContent,/microfoon/);
  assert.equal(field.value,'Maak de knop hier groter.');
  assert.deepEqual(states,[true,false,true,false]);
});
