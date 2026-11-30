import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {kiesAdvertentieIngang, lokaleThemas} from '../lib/myway-advertentie-ingang.js';
import {agentActie,lokaleAntwoordlink} from '../lib/sealed-agent.js';
import {gwKaart,gwStatusPagina,gwStap,gwPagina} from '../lib/sealed-gw.js';
import {lokaleStap} from '../lib/myway-propeller.js';
import {delenVoor} from '../lib/myway-deelvoorstel.js';

const rows=new Map(), hashes=new Map();
const kv={get:async k=>structuredClone(rows.get(k)),set:async(k,v)=>rows.set(k,structuredClone(v)),raw:async([op,script,...args])=>{
  if(op==='EVAL' && script.includes('myway:bewaar-reactie')){
    const [,key,once,item,id]=args;
    if(rows.has(once))return rows.get(once);
    rows.set(key,[...(rows.get(key)||[]),JSON.parse(item)]);rows.set(once,id);return id;
  }
  if(op==='EVAL' && script.includes('myway:deel-open')){
    const [,key,id]=args;if(!rows.has(key))return 1;
    if(rows.get(key)!==JSON.parse(id))return 0;rows.delete(key);return 1;
  }
  if(op==='EVAL' && script.includes('myway:lokale-stap')){
    const [,once,key,,,all,country]=args;if(rows.has(once))return 0;rows.set(once,1);
    for(const fld of [all,country])hashes.set(key+fld,(hashes.get(key+fld)||0)+1);return 1;
  }
  if(op==='SET'){if(!rows.has(script))rows.set(script,JSON.parse(args[0]));return 'OK';}
  if(op==='HMGET')return args.map(()=>null);
  if(['LRANGE','HGETALL'].includes(op))return [];
  if(['HSET','HINCRBY','EXPIRE','LPUSH','LTRIM'].includes(op))return 1;
  throw Error('Unexpected operation '+op);
}};
const secret='test private key', sHash=createHash('sha256').update(secret).digest('hex');
const id='10'.repeat(8), at=new Date().toISOString(), expires=new Date(Date.now()+5*86400000).toISOString();
const rec={id,status:'uitgezet',kwaliteit:{bevestigd:true,gereed:true},sHash,at,expires,kaart:{titel:'Delivery of desks',object:'12 desks',richting:'zoekt',criteria:[]}};
await kv.set('gw:k:'+id,rec);
const slot='ae'.repeat(16), url=(await lokaleAntwoordlink(kv,rec,slot)).link;
assert.equal((await lokaleAntwoordlink(kv,rec,slot)).link,url);
const token=url.split('#')[1], b={actie:'antwoord',token,requestId:'gmail-message-xyz',actor:'bedrijf',omschrijving:'Eight desks on Friday',aantal:8};
const reply=await agentActie(kv,b,{mailOntvangen:true});
assert.ok(reply.ok);assert.equal((await agentActie(kv,b,{mailOntvangen:true})).id,reply.id);
const kaart=()=>gwKaart(kv,id,secret);
assert.equal((await kaart()).reacties.length,1);assert.equal((await kaart()).reacties[0].kanaal,'mail');
const choice={actie:'deelbesluit',i:id,s:secret,id:reply.id,soort:'aantal',keuze:'past'};
assert.equal((await agentActie(kv,{...choice,s:'wrong'})).ok,false);
assert.equal((await agentActie(kv,{...choice,id:'00'.repeat(8)})).ok,false);
assert.match(gwStatusPagina('en',await kaart()),/Still open<\/dt><dd>12</);
assert.ok((await agentActie(kv,choice)).ok);assert.ok((await agentActie(kv,choice)).ok);
assert.match(gwStatusPagina('en',await kaart()),/Still open<\/dt><dd>4</);
assert.equal((await kaart()).kaart.object,'12 desks');
assert.ok((await agentActie(kv,{...choice,keuze:'open'})).ok);
assert.match(gwStatusPagina('en',await kaart()),/Still open<\/dt><dd>12</);
assert.deepEqual(delenVoor({...rec,kaart:{titel:'Budget is 12',object:'12–16 desks'}},{aantal:8}),[]);
const meeting={...rec,id:'20'.repeat(8),usecase:'ontmoeten',kaart:{titel:'A conversation',wanneer:'Tuesday 10:00 AM',criteria:[]}};
await kv.set('gw:k:'+meeting.id,meeting);
const second=await agentActie(kv,{actie:'uitnodiging',i:meeting.id,s:secret});
const mr=await agentActie(kv,{actie:'antwoord',actor:'persoon',token:second.token,requestId:'chat-meeting-example',omschrijving:'Wednesday afternoon works',tijdstip:'Wednesday 2:00 PM'});
assert.ok(mr.ok);assert.ok((await agentActie(kv,{...choice,i:meeting.id,id:mr.id,soort:'tijd'})).ok);
const result=await gwKaart(kv,meeting.id,secret);
assert.equal(result.reacties[0].kanaal,'chat');assert.equal(result.deelkeuze.tijd,mr.id);assert.equal(result.kaart.wanneer,'Tuesday 10:00 AM');
assert.match(gwStatusPagina('en',result),/Wednesday 2:00 PM/);
await kv.set('gw:k:'+meeting.id,{...meeting,status:'ingetrokken'});
assert.equal((await agentActie(kv,{...choice,i:meeting.id,id:mr.id,soort:'tijd'})).ok,false);
const ad={campaign:'12205961',creative:'27846537',click:'synthetic_abc123',localBusiness:true,utm:'propeller/localbrief'};
const req={headers:{'user-agent':'Mozilla/5.0','x-vercel-ip-country':'GB'}},view={actie:'lokale_landing',ctx:ad};
assert.ok((await gwStap(kv,{...view,proef:true},req)).ok);assert.equal(hashes.size,0);
await gwStap(kv,{...view,ctx:{...ad,creative:'555'}},req);assert.equal(hashes.size,0);
await gwStap(kv,view,req);await gwStap(kv,view,req);assert.equal([...hashes].find(([k])=>k.endsWith('local:zichtbaar'))[1],1);
assert.equal(await lokaleStap(kv,ad,'gestart','GB'),true);assert.equal(await lokaleStap(kv,ad,'gestart','GB'),false);
assert.equal(await lokaleStap(kv,ad,'vervolg','GB'),true);
assert.ok(![...rows.keys(),...hashes.keys()].join(' ').includes(ad.click));
const input={taal:'nl',proef:true,tekst:'Ik zoek twaalf bureaus voor mijn werkplaats.'};
const draft=await gwStap(kv,input,req,{universeel:true});
assert.equal(draft.concept.tekst,input.tekst);
const wijzig={...input,sid:draft.sid,conceptVan:draft.concept.versie,tekst:'Ik zoek vier stoelen voor mijn werkplaats.'};
const revised=await gwStap(kv,wijzig,req,{universeel:true});assert.ok(revised.ok);
assert.equal(revised.concept.tekst,wijzig.tekst);assert.equal(revised.herzienStappen.filter(x=>x.wie==='bezoeker').length,1);
assert.ok(!JSON.stringify(await kv.get('gw:s:'+draft.sid)).includes('twaalf bureaus'));
const back=await gwStap(kv,{actie:'hervat',sid:draft.sid},req);assert.equal(back.concept.tekst,wijzig.tekst);
assert.equal((await gwStap(kv,wijzig,req,{universeel:true})).ok,false);
// Only the shown question enters the transcript. Neither a click nor a preview
// contributes a visitor answer or campaign use. A typed correction can override the ad.
const preview = {...ad, creative:'27846542', click:'', proefArm:'advertentie', ingang:'advertentie'};
assert.equal(kiesAdvertentieIngang(preview,'en',lokaleThemas),null);
assert.equal(kiesAdvertentieIngang({...ad,utm:'direct'},'en',lokaleThemas),null);
assert.equal(kiesAdvertentieIngang({...ad,creative:'1'},'en',lokaleThemas),null);
assert.equal(kiesAdvertentieIngang(ad,'nl',lokaleThemas),null);
for (const [id,serie] of Object.entries(lokaleThemas)) {
  for (let i=0;i<8;i++) {
    const context={...ad,campaign:id,creative:String(serie.eerste+i)};
    assert.deepEqual(kiesAdvertentieIngang(context,'en',lokaleThemas),kiesAdvertentieIngang(context,'en',lokaleThemas));
    assert.equal(kiesAdvertentieIngang(context,'en',lokaleThemas,'advertentie').aanbod,i>=4);
  }
}
const groepen = Array.from({length:512},(_,i)=>kiesAdvertentieIngang({...ad,click:'example_click_'+i},'en',lokaleThemas).arm);
assert.ok(groepen.filter(x=>x==='advertentie').length>200 && groepen.filter(x=>x==='algemeen').length>200);
const qaQuery = new URLSearchParams({voor:'bedrijf',gebied:'local',proef:'1',campaignid:ad.campaign,creativeid:preview.creative,ingang:'advertentie'});
const eersteHtml = q => gwPagina('en',{zoek:q,open:['General choice']}).split('<script>')[0];
const eerste = eersteHtml(qaQuery);
assert.match(eerste,/<h1>When can you take on new work\?<\/h1>/);
assert.ok(eerste.includes('Next week') && eerste.includes('Something else') && !eerste.includes('General choice'));
qaQuery.set('ingang','algemeen');
assert.ok(eersteHtml(qaQuery).includes('<h1>What does your business need or supply?</h1>'));
assert.ok(eersteHtml(null).includes('General choice'));
const nBetaald = hashes.size;
const proefBeurt = (ctx, extra) => gwStap(kv,{taal:'en',proef:true,ctx,...extra},req,{universeel:true});
const keuzeCap = await proefBeurt(preview,{keuze:['Next week']});
assert.match(keuzeCap.vraag,/What work can you take on/);
const capS = await kv.get('gw:s:'+keuzeCap.sid);
assert.equal(capS.kaart.richting,'heeft');
assert.equal(capS.kaart.wanneer,'Next week');
let modelAanroepen = 0;
const actieveOpties = {universeel:true,ai:async()=>{modelAanroepen++;return {txt:'{}'}}};
const echtModelpad = await gwStap(kv,{taal:'en',proef:true,ctx:preview,keuze:['Next week']},req,actieveOpties);
assert.equal(modelAanroepen,0);assert.equal(echtModelpad.vraag,'What work can you take on?');
const losAantal = await gwStap(kv,{taal:'en',proef:true,ctx:{...preview,creative:'27846539'},tekst:'250'},req,actieveOpties);
assert.equal(modelAanroepen,0);assert.equal(losAantal.vraag,'What kind of packaging do you need printed?');
assert.match(losAantal.kaart.mits,/250/);
assert.deepEqual(capS.stappen.slice(0,2).map(x=>[x.wie,x.zei]),[['chat','When can you take on new work?'],['bezoeker','Next week']]);
const control = await proefBeurt({...preview,ingang:'algemeen',proefArm:'algemeen'},{keuze:['I need a supplier']});
assert.equal(control.vraag,'What do you need supplied?');
const omslag = await proefBeurt({...preview,andereStart:true},{keuze:['I need a supplier']});
assert.equal(omslag.vraag,'What do you need supplied?');
assert.equal((await kv.get('gw:s:'+omslag.sid)).stappen[0].wie,'bezoeker');
const vrij = await proefBeurt(preview,{tekst:'Actually we are buying desks for our office.'});
assert.equal(vrij.concept.tekst,'Actually we are buying desks for our office.');
assert.equal((await kv.get('gw:s:'+vrij.sid)).stappen.filter(x=>x.wie==='bezoeker').length,1);
assert.equal(hashes.size,nBetaald);
console.log('PASS all sixteen ad contexts, stable A/B split, neutral control, user correction and isolated previews.');
console.log('PASS private original card, email replay, alternative chat time, quantities 12/8/4, owner controls, expiry/revocation, local funnel deduplication and QA isolation.');
