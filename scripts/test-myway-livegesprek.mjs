import assert from 'node:assert/strict';
import {createHash,createHmac} from 'node:crypto';
import {agentActie} from '../lib/sealed-agent.js';
import {gwKaart,gwStatusPagina} from '../lib/sealed-gw.js';
import {dialoogStand} from '../lib/sealed-dialoog.js';
const realNow=Date.now;let now=realNow();
const store=new Map(), hashes=new Map();
const kv={get:async k=>structuredClone(store.get(k)),raw:async([op,key,...args])=>{
  if(op==='EVAL'&&key.includes('myway:livegesprek')){const [,k,rev,json]=args;if((store.get(k)?.rev||'')!==rev)return 0;store.set(k,JSON.parse(json));return 1;}
  if(op==='HSET'){const h=hashes.get(key)||new Map();h.set(args[0],args[1]);hashes.set(key,h);return 1;}
  if(op==='HGETALL')return [...(hashes.get(key)||[])].flat();
  if(op==='HMGET')return args.map(k=>hashes.get(key)?.get(k)||null);
  if(op==='EXPIRE')return 1;
  throw Error(op);
}};
function situatie(n,soort){
  const i=n.toString(16).padStart(16,'0'),id=(n+20).toString(16).padStart(16,'0'),s='private-test-'+n;
  const sHash=createHash('sha256').update(s).digest('hex'),bewijs=createHmac('sha256',sHash).update('myway-ervaring-v1:'+id).digest('hex');
  const at=new Date(now).toISOString(),rec={id:i,sHash,at,expires:new Date(now+86400000).toISOString(),status:'uitgezet',kwaliteit:{bevestigd:true},usecase:'ontmoeten',kaart:{soort,titel:'Private test',criteria:[]}};
  store.set('gw:k:'+i,rec);store.set('gw:reacties:'+i,[{id,at,actor:'persoon',dialoog:1,omschrijving:'Ik heb gereageerd'}]);
  const doe=(who,actie,fields={})=>agentActie(kv,{actie:'live',doe:actie,id,i,...(who==='owner'?{s}:{bewijs}),...fields});
  return {i,id,s,bewijs,doe};
}
try{
  Date.now=()=>now;
  for(const [n,soort] of [[1,'Date'],[2,'Gewoon een gesprek']]){
    const {doe,i,s}=situatie(n,soort);
    assert.equal((await doe('owner','stand')).ander,false);
    await doe('owner','aan');assert.equal((await doe('owner','ja')).ok,false);
    await doe('receiver','aan');assert.equal((await doe('owner','ja')).samen,false);
    assert.equal((await doe('receiver','ja')).samen,true);
    const stuur={requestId:'same-test-message',tekst:'Past straks ook?'};
    await Promise.all([doe('receiver','bericht',stuur),doe('receiver','bericht',stuur)]);
    assert.deepEqual((await doe('owner','stand')).berichten,[{ik:false,tekst:stuur.tekst}]);
    await doe('owner','bericht',{tekst:'Ja, dat past.',requestId:'other-test-message'});
    const replies=(await doe('receiver','stand')).berichten;assert.equal(replies.length,2);assert.equal(replies[1].ik,false);
    assert.match(gwStatusPagina('nl',await gwKaart(kv,i,s)),/Nu samen chatten/);
  }
  const offline=situatie(3,'Date');await offline.doe('owner','aan');await offline.doe('receiver','aan');await offline.doe('owner','ja');
  now+=61000;assert.equal((await offline.doe('receiver','stand')).ander,false);
  assert.equal((await offline.doe('receiver','ja')).ok,false);await offline.doe('owner','aan');await offline.doe('receiver','aan');
  assert.equal((await offline.doe('receiver','ja')).samen,false);
  const decline=situatie(4,'Gewoon een gesprek');await decline.doe('owner','aan');await decline.doe('receiver','aan');await decline.doe('receiver','later');
  assert.equal((await decline.doe('owner','ja')).samen,false);assert.equal((await decline.doe('owner','stand')).stop,true);
  assert.equal((await decline.doe('receiver','stand',{bewijs:'incorrect'})).ok,false);
  assert.equal((await decline.doe('receiver','stand',{i:offline.i})).ok,false);
  assert.equal((await decline.doe('owner','bericht',{tekst:'hidden',requestId:'declined-123'})).berichten.length,0);
  now+=86400000;assert.equal((await decline.doe('owner','stand')).ok,false);
  console.log('PASS 4/4: two online people choose a date or an ordinary chat, expired presence requires new choices, declining prevents a live room. Double messages, wrong credentials and expired cases checked.');
}finally{Date.now=realNow}
