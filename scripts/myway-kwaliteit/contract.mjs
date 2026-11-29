import assert from 'node:assert/strict';
import {bedoelingHint} from '../../lib/myway-intentie.js';
import {intakeBij} from '../../lib/sealed-universeel.js';
import {feitenBij,keurVraag,telVraag,VRAAG_VERSIE} from '../../lib/sealed-vragen.js';
import {gwStap} from '../../lib/sealed-gw.js';

for(const vague of ['Maybe','Geen idee','Ich weiß nicht','I want to sell a bike and buy a new one','I am not looking for a supplier; I have spare capacity.']){
  assert.equal(bedoelingHint(vague),'');
}
const text='Ik wil een bericht doorgeven aan bezoekers van de fietsenstalling. De ingang is zaterdag verplaatst.';
assert.equal(bedoelingHint(text),'bericht');
const audience='bezoekers van de fietsenstalling';
const target={id:'ontvangers',label:'Ontvangers',groep:'inhoud',nodig:true,hard:true,vraag:'Voor wie is het bericht?',pills:['Leden','Gasten']};
const notice={usecase:'bericht-delen',naam:'Mededeling',bereik:'op-locatie',concreet:true,actor:audience,criteria:[target]};
function session(input){
  return {taal:'nl',stappen:[{wie:'bezoeker',zei:input}],kaart:{},feiten:{},gevraagd:[]};
}
let s=session(text);
intakeBij(s,{intake:notice},text);
feitenBij(s,text,{intake:notice});
assert.equal(s.intake.bereik,'open');
assert.equal(s.intake.criteria.regio,undefined);
assert.equal(s.feiten.ontvangers.bewijs,audience);
for(const [input,actor] of [['Alleen passanten mogen het bericht zien.',audience],['Ik wil niet dat bezoekers van de fietsenstalling dit zien.',audience]]){
  s=session(input);
  const plan={...notice,actor};intakeBij(s,{intake:plan},input);feitenBij(s,input,{intake:plan});
  assert.equal(s.feiten.ontvangers,undefined);
}
s=session('Ik wil per post een papieren brief versturen.');
intakeBij(s,{intake:{...notice,bereik:'bezorgen'}});
assert.ok(s.intake.criteria.regio.hard);
s=session('I want to use the room for research and development workshops.');
const task={id:'topic',label:'Workshop topic',groep:'werk',nodig:true,hard:true,vraag:'Which research and development topic should we cover?',pills:['Materials','Manufacturing']};
const email={id:'address',label:'Email address',groep:'eisen',nodig:true,hard:true,vraag:'What is your email address?',pills:['Enter it','Skip']};
intakeBij(s,{intake:{usecase:'workshop',bereik:'open',criteria:[task,email]}});
assert.ok(!s.intake.criteria.address);
let proposed={veld:'topic',vraag:task.vraag,pills:task.pills};
assert.equal(keurVraag(proposed,s,'en').vraag,task.vraag);
assert.equal(keurVraag({...proposed,vraag:email.vraag},s,'en').vraag,task.vraag);
const via=keurVraag({...proposed,vraag:'Would you like to receive a reply by email or in the chat?',pills:['By email','In the chat']},s,'en');
assert.ok(via.vraag.includes('reply'));
const readKeys=[];
let received;
const db={get:async()=>null,set:async k=>assert.ok(k.startsWith('gw:s:')),raw:async([op,key])=>{readKeys.push([op,key]);return [];},mget:async()=>[]};
const result=await gwStap(db,{proef:true,taal:'nl',tekst:text},{headers:{}},{universeel:true,ai:async o=>{
  received=JSON.parse(o.user);
  return {txt:JSON.stringify({intake:notice,kaart:{richting:'heeft'},klaar:true,feiten:[{veld:'doel',bewijs:text}]})};
}});
assert.equal(received.bedoeling_hint,'bericht');
assert.equal(result.klaar,true);
assert.equal(result.kwaliteit.bevestigd,false);
assert.ok(!readKeys.some(([op])=>op==='HINCRBY'||op==='EVAL'));
const writes=[];
await telVraag({raw:async cmd=>{writes.push(cmd);return 1;}},{id:'sample',versie:VRAAG_VERSIE},'antwoord');
assert.ok(writes.some(([op,key])=>op==='HINCRBY'&&key==='gw:qversie:'+VRAAG_VERSIE));
console.log('OK: ambiguity, literal audience, correction, physical mail, atomic choices, model hint, isolated trials and version telemetry.');
