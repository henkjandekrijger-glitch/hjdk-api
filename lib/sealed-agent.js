// Een agent kan op uitnodiging een voorstel doen voor elk type kaart, ook toekomstige producten.
// Een ontvangen voorstel is geen bevestigde match, levering, bestelling of betaalmandaat.
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { dialoogSignaal, geldigeMelding, eigenAntwoorden, dialoogForm, dialoogScript } from './sealed-dialoog.js';
import { weegOpties } from './sealed-voorstel.js';
import { telVraag } from './sealed-vragen.js';
import { verbergContact } from './sealed-contact.js';
import { afspraakVoor, delenVoor } from './myway-deelvoorstel.js';
import { liveActie, liveBlok, liveScript, persoonlijkGesprek } from './myway-livegesprek.js';
const hash=s=>createHash('sha256').update(String(s)).digest('hex');
const schoon=(s,n=500,veld='')=>verbergContact(s,n,veld).replace(/https?:\/\/\S+/gi,'[link]').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const AGENT_PROTOCOL={versie:1,doel:'Lees een voorwaardelijke vraag en dien een niet-bindend voorstel in, als persoon, bedrijf of agent. De afzender ontvangt een persoonlijke ervaringLink om het resultaat en de eigen regie te beoordelen.',endpoint:'https://sealedintent.com/?op=gwagent',method:'POST',acties:{lees:{actie:'lees',token:'uitnodigingstoken'},antwoord:{actie:'antwoord',token:'uitnodigingstoken',requestId:'unieke-id-van-dit-voorstel',actor:'agent',omschrijving:'Wat kan worden geleverd of geregeld?',aantal:1,prijs:0,munt:'EUR',leverdatum:'YYYY-MM-DD',voorwaarden:['Specificatie, garantie of voorwaarde'],antwoorden:{criterium_id:'Het eigen aanbod op dit criterium'}}},regel:'Alleen een expliciet gedeelde kaart is leesbaar. De eigenaar beslist zelf of een voorstel past. Dit protocol plaatst geen orders en voert geen betalingen uit.'};

// Voeg toe aan de bestaande JSON-lijst zonder andere gelijktijdige antwoorden te overschrijven.
const BEWAAR_REACTIE = `-- myway:bewaar-reactie
local eerder=redis.call('GET',KEYS[2])
if eerder then return eerder end
local oud=redis.call('GET',KEYS[1]) or '[]'
local n=#cjson.decode(oud)
if n>=30 then return false end
local nieuw=n==0 and ('['..ARGV[1]..']') or (string.sub(oud,1,-2)..','..ARGV[1]..']')
redis.call('SET',KEYS[1],nieuw,'EX',5184000)
redis.call('SET',KEYS[2],ARGV[2],'EX',604800)
return ARGV[2]`;

async function kaartVoor(kv,b){
  if(!/^[a-f0-9]{16}$/.test(String(b.i||'')))return null;
  const r=await kv.get('gw:k:'+b.i).catch(()=>null);
  return r&&r.sHash===hash(b.s)&&r.status!=='ingetrokken'&&(!r.expires||Date.parse(r.expires)>Date.now())?r:null;
}
async function uitnodigingVoor(kv,token){
  if(!/^[a-f0-9]{48}$/.test(String(token||'')))return null;
  const cap=await kv.get('gw:agent:'+hash(token)).catch(()=>null);if(!cap||Date.parse(cap.tot)<Date.now())return null;
  const kaart=await kv.get('gw:k:'+cap.i).catch(()=>null);
  if(!kaart||kaart.status==='ingetrokken'||(kaart.expires&&Date.parse(kaart.expires)<Date.now()))return null;
  return {cap,kaart};
}
function bewijsVoor(rec,id) {
  return createHmac('sha256',rec.sHash).update('myway-ervaring-v1:'+id).digest('hex');
}
function terugkoppeling(rec,id) {
  return 'https://sealedintent.com/?op=gwagentpagina#ervaring/'+rec.id+'/'+id+'/'+bewijsVoor(rec,id);
}
async function ervaring(kv,b) {
  if(!/^[a-f0-9]{16}$/.test(String(b.i||'')) || !/^[a-f0-9]{16}$/.test(String(b.id||'')))return {ok:false};
  const rec=await kv.get('gw:k:'+b.i);
  if(!rec || rec.status==='ingetrokken')return {ok:false};
  const rol=b.bewijs===bewijsVoor(rec,b.id)?'respondent':b.s && hash(b.s)===rec.sHash?'eigenaar':null;
  if(!rol)return {ok:false};
  const r=(await reacties(kv,rec.id)).find(x=>x.id===b.id && x.dialoog);
  if(!r)return {ok:false};
  if(b.actie==='live')return r.actor==='agent'?{ok:false}:liveActie(kv,rec,r,rol,b);
  if(b.actie==='ervaringformulier') {
    const eigen=await eigenAntwoorden(kv,r,rol,rec.proef);
    return {ok:true,html:(persoonlijkGesprek(rec) && r.actor!=='agent'?liveBlok(r.id,'en'):'')+dialoogForm(r.id,'en',eigen)};
  }
  if(!geldigeMelding(b.vraag,b.antwoord))return {ok:false};
  await dialoogSignaal(kv,rec,r.at,r.id,rol+'_'+b.vraag,b.antwoord);
  return {ok:true};
}

export async function lokaleAntwoordlink(kv,rec,slot){
  if(!/^[a-f0-9]{32}$/.test(slot) || rec.proef || rec.status!=='uitgezet' || !rec.kwaliteit?.bevestigd || Date.parse(rec.expires)<=Date.now())return null;
  const token=createHmac('sha256',rec.sHash).update('local-mail-v1:'+rec.id+':'+slot).digest('hex').slice(0,48);
  const key='gw:agent:'+hash(token);
  let cap=await kv.get(key);
  if(!cap){
    cap={i:rec.id,at:new Date().toISOString(),tot:rec.expires,mail:true};
    await kv.raw(['SET',key,JSON.stringify(cap),'NX','EX',Math.max(1,Math.ceil((Date.parse(rec.expires)-Date.now())/1000))]);
    cap=await kv.get(key);
  }
  await dialoogSignaal(kv,rec,cap.at,hash(token),'uitnodiging');
  return {link:'https://sealedintent.com/?op=gwagentpagina#'+token,tot:cap.tot};
}
export async function agentActie(kv,b,{mailOntvangen=false}={}){
  if(b.actie==='ervaring' || b.actie==='ervaringformulier' || b.actie==='live')return ervaring(kv,b);
  if(b.actie==='deelbesluit'){
    const rec=await kaartVoor(kv,b);
    if(!rec?.kwaliteit?.bevestigd || !['aantal','tijd'].includes(b.soort) || !['past','open'].includes(b.keuze))return {ok:false};
    const voorstel=(await reacties(kv,rec.id)).find(r=>r.id===b.id);
    if(!voorstel || !delenVoor(rec,voorstel).some(d=>d.soort===b.soort))return {ok:false};
    const key='gw:deel:'+rec.id+':'+b.soort;
    if(b.keuze==='past')await kv.set(key,voorstel.id,{ex:60*86400});
    else {
      const vrij=await kv.raw(['EVAL',"-- myway:deel-open\nlocal v=redis.call('GET',KEYS[1]); if not v then return 1 end; if v~=ARGV[1] then return 0 end; return redis.call('DEL',KEYS[1])",1,key,JSON.stringify(voorstel.id)]);
      if(!vrij)return {ok:false};
    }
    await dialoogSignaal(kv,rec,voorstel.at,voorstel.id,'deel_'+b.soort+'_'+b.keuze);
    return {ok:true};
  }
  if(b.actie==='weging'){
    const rec=await kaartVoor(kv,b);
    if(!rec || !rec.kwaliteit?.bevestigd)return {ok:false};
    const lijst=await reacties(kv,rec.id);
    if(!lijst.length || !weegOpties(rec.kaart,lijst).includes(b.voorkeur))return {ok:false};
    await kv.set('gw:weging:'+rec.id,b.voorkeur,{ex:60*86400});
    return {ok:true};
  }
  if(b.actie==='uitnodiging'){
    const r=await kaartVoor(kv,b);if(!r||!r.kwaliteit?.bevestigd)return{ok:false,fout:'kaart niet gevonden of nog niet bevestigd'};
    const token=randomBytes(24).toString('hex'),tot=new Date(Math.min(Date.now()+7*864e5,r.expires?Date.parse(r.expires):Infinity)).toISOString();
    const at=new Date().toISOString();
    await kv.set('gw:agent:'+hash(token),{i:r.id,tot,at},{ex:7*86400});
    await dialoogSignaal(kv,r,at,hash(token),'uitnodiging');
    return{ok:true,link:'https://sealedintent.com/?op=gwagentpagina#'+token,endpoint:AGENT_PROTOCOL.endpoint,token,tot};
  }
  const x=await uitnodigingVoor(kv,b.token);if(!x)return{ok:false,fout:'uitnodiging verlopen of niet geldig'};
  if(b.actie==='kanaal'){
    if(!['chat','mail'].includes(b.kanaal)||!x.cap.at||b.kanaal==='mail'&&!x.cap.mail)return {ok:false};
    await dialoogSignaal(kv,x.kaart,x.cap.at,hash(b.token),'keuze_'+b.kanaal);
    return {ok:true};
  }
  if(b.actie==='drempel'){
    if(!x.cap.at || !['onduidelijk','voorwaarden','past_niet'].includes(b.reden))return {ok:false};
    await dialoogSignaal(kv,x.kaart,x.cap.at,hash(b.token),'drempel_'+b.reden);
    return {ok:true};
  }
  if(b.actie==='lees'){
    const k=x.kaart.kaart;
    if(x.cap.at)await dialoogSignaal(kv,x.kaart,x.cap.at,hash(b.token),'geopend');
    return{ok:true,mailMogelijk:!!x.cap.mail,tot:x.cap.tot,afspraak:afspraakVoor(x.kaart),vraag:{titel:k.titel,richting:k.richting,object:k.object||'',zoekt:k.zoekt||'',biedt:k.biedt||'',waar:k.waar||'',wanneer:k.wanneer||'',budget:k.budget||'',mits:k.mits||'',niet:k.niet||'',criteria:k.criteria||[]},protocol:AGENT_PROTOCOL};
  }
  if(b.actie!=='antwoord')return{ok:false,fout:'onbekende actie'};
  const rid=String(b.requestId||'');if(!/^[a-zA-Z0-9_-]{6,64}$/.test(rid))return{ok:false,fout:'geef een unieke requestId (6 tot 64 letters, cijfers of streepjes)'};
  const once='gw:agent:once:'+hash(b.token+':'+rid);
  const klaar = async (id,opnieuw) => {
    const reactie=(await reacties(kv,x.kaart.id)).find(r=>r.id===id);
    if(!reactie)return {ok:false,fout:'voorstel niet gevonden'};
    if(reactie.dialoog){
      await dialoogSignaal(kv,x.kaart,reactie.at,id,'reactie');
      if(reactie.kanaal)await dialoogSignaal(kv,x.kaart,reactie.at,id,'ontvangen_'+reactie.kanaal);
      if(x.cap.at)await dialoogSignaal(kv,x.kaart,x.cap.at,hash(b.token),'beantwoord');
    }
    return {ok:true,id,status:'te_beoordelen',opnieuw,liveMogelijk:persoonlijkGesprek(x.kaart) && reactie.actor!=='agent',ervaringLink:reactie.dialoog && (!opnieuw || (reactie.ervaringHash && typeof b.ervaringCode==='string' && hash(b.ervaringCode)===reactie.ervaringHash))?terugkoppeling(x.kaart,id):undefined,regel:'Voorstel ontvangen. De eigenaar beoordeelt het; er is geen bestelling of betaling uitgevoerd.'};
  };
  const eerder=await kv.get(once);if(eerder)return klaar(eerder,true);
  const omschrijving=schoon(b.omschrijving);if(omschrijving.length<5)return{ok:false,fout:'beschrijf wat wordt aangeboden'};
  const aantal=b.aantal==null||b.aantal===''?null:Number(b.aantal),prijs=b.prijs==null||b.prijs===''?null:Number(b.prijs),munt=String(b.munt||'').toUpperCase();
  if((aantal!=null&&(!Number.isFinite(aantal)||aantal<=0||aantal>1e9))||(prijs!=null&&(!Number.isFinite(prijs)||prijs<0||prijs>1e12))||(prijs!=null&&!/^[A-Z]{3}$/.test(munt)))return{ok:false,fout:'aantal, prijs of munt klopt niet'};
  let leverdatum=String(b.leverdatum||'');if(leverdatum){if(!/^\d{4}-\d{2}-\d{2}$/.test(leverdatum)||Number.isNaN(Date.parse(leverdatum))||new Date(leverdatum).toISOString().slice(0,10)!==leverdatum||leverdatum<new Date().toISOString().slice(0,10))return{ok:false,fout:'geef een geldige huidige of toekomstige leverdatum'};}
  const lijst=await kv.get('gw:reacties:'+x.kaart.id).catch(()=>[])||[];
  if(lijst.length>=30)return{ok:false,fout:'voldoende voorstellen ontvangen; laat de eigenaar eerst beoordelen'};
  const ids=new Set((x.kaart.kaart.criteria||[]).map(c=>c.id)),antwoorden={};for(const [id,v]of Object.entries(b.antwoorden||{}))if(ids.has(id))antwoorden[id]=schoon(v,300,id);
  const r={dialoog:1,tijdstip:afspraakVoor(x.kaart)?schoon(b.tijdstip||'',120):'',kanaal:mailOntvangen?'mail':b.actor==='agent'?'agent':'chat',ervaringHash:/^[a-f0-9]{32}$/.test(b.ervaringCode||'')?hash(b.ervaringCode):undefined,id:randomBytes(8).toString('hex'),at:new Date().toISOString(),actor:['persoon','bedrijf','agent'].includes(b.actor)?b.actor:'agent',omschrijving,aantal,prijs,munt:prijs==null?'':munt,leverdatum,voorwaarden:(Array.isArray(b.voorwaarden)?b.voorwaarden:[]).slice(0,10).map(x=>schoon(x,300)),antwoorden,status:'te_beoordelen',mandaat:'niet geverifieerd'};
  const opgeslagen=await kv.raw(['EVAL',BEWAAR_REACTIE,2,'gw:reacties:'+x.kaart.id,once,JSON.stringify(r),r.id]);
  if(!opgeslagen)return {ok:false,fout:'voldoende voorstellen ontvangen'};
  if(opgeslagen!==r.id)return klaar(opgeslagen,true);
  if(!x.kaart.proef){const sid=await kv.get('gw:kaart-sessie:'+x.kaart.id).catch(()=>null),s=sid?await kv.get('gw:s:'+sid).catch(()=>null):null;for(const sp of s?.spoor||[])await telVraag(kv,sp,'voorstel_ontvangen');}
  return klaar(r.id,false);
}

export async function reacties(kv,id){return await kv.get('gw:reacties:'+id).catch(()=>[])||[];}
export function reactiesHtml(lijst,lang='nl'){return lijst.length?'<h2>Ontvangen voorstellen</h2>'+lijst.map(r=>`<section class="kaart"><div class="bar">${esc(r.actor==='agent'?'Voorstel van een agent':'Ontvangen voorstel')}</div><dl><div class="row"><dt>Voorstel</dt><dd>${esc(r.omschrijving)}</dd></div>${r.aantal!=null?`<div class="row"><dt>Aantal</dt><dd>${esc(r.aantal)}</dd></div>`:''}${r.prijs!=null?`<div class="row"><dt>Prijs</dt><dd>${esc(r.munt+' '+r.prijs)}</dd></div>`:''}${r.leverdatum?`<div class="row"><dt>Leverdatum</dt><dd>${esc(r.leverdatum)}</dd></div>`:''}${(r.voorwaarden||[]).map(v=>`<div class="row"><dt>Voorwaarde</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p class="rule">Nog te beoordelen. Dit is geen bevestigde levering of bestelling.</p>${r.dialoog ? dialoogForm(r.id,lang,r.eigenFeedback) : ''}</section>`).join(''):'';}

export function agentPagina(){return`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Respond to an invitation | MyWay Direct</title><style>*{box-sizing:border-box}body{font:17px/1.55 Inter,-apple-system,sans-serif;color:#111;background:#fff;margin:0}main{max-width:680px;margin:auto;padding:24px 20px}h1{font-size:32px;line-height:1.1}input,textarea,select,button{font:inherit;padding:12px;border:1px solid #111;border-radius:12px}input,textarea{display:block;width:100%;margin:6px 0 14px}button{background:#111;color:#fff;cursor:pointer;min-height:44px}dt{font-weight:bold}dd{margin:0 0 12px}pre{white-space:pre-wrap;word-break:break-word}[hidden]{display:none!important}label{display:block}section{border-top:1px solid #ddd;padding-top:16px}</style></head><body><main><h1 id="heading">A proposal on these conditions</h1><p id="intro">This invitation can be answered by a person, company or agent. A proposal is not an order or payment authorisation.</p><p id="status" role="status">Loading the request…</p><dl id="vraag"></dl><div id="ervaring"></div><details id="drempel" hidden><summary>Something makes it difficult to reply?</summary><div><button type="button" data-reden="onduidelijk">The request is unclear</button><button type="button" data-reden="voorwaarden">I need more details</button><button type="button" data-reden="past_niet">It does not fit</button></div><p role="status"></p></details><div id="channels" hidden><p>You can ask a question, suggest different terms or decline. Each side chooses whether to continue.</p><button id="inchat" type="button">Reply here</button> <button id="inmail" type="button">Reply by email</button></div><form id="form" hidden><label>Responding as<select id="actor"><option value="bedrijf">Company</option><option value="agent">Agent</option><option value="persoon">Person</option></select></label><label>What can you provide?<textarea id="omschrijving" required></textarea></label><label>Quantity (optional)<input id="aantal" type="number" min="0.00001" step="any"></label><label>Total price (optional)<input id="prijs" type="number" min="0" step="any"></label><label>Currency<input id="munt" value="EUR" maxlength="3"></label><label>Available or delivered on (optional)<input id="leverdatum" type="date"></label><label id="tijd-keuze" hidden>What time would work for you? (optional)<input id="tijdstip" maxlength="120"></label><div id="criteria"></div><label>Conditions, one per line<textarea id="voorwaarden"></textarea></label><button>Submit proposal</button></form><details><summary>For an agent</summary><p>Use the API with the invitation token from the part after # in this URL. POST action lees to read the request or antwoord to submit. The public protocol is at <a href="/?op=gwagent">gwagent</a>.</p></details></main><script>(function(){const $=i=>document.getElementById(i),token=location.hash.slice(1),api='/?op=gwagent',post=async b=>(await fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,...b})})).json();const ervaringDeel=location.hash.slice(1).split('/');
if(ervaringDeel[0]==='ervaring'){
  $('heading').textContent='Your experience';$('intro').textContent='Your feedback is optional. You can update it later using this private link.';
  document.querySelector('main > details:last-of-type').hidden=true;
  post({actie:'ervaringformulier',i:ervaringDeel[1],id:ervaringDeel[2],bewijs:ervaringDeel[3]}).then(j=>{if(!j.ok)throw Error();$('ervaring').innerHTML=j.html;$('ervaring').querySelector('details').open=true;$('status').textContent=''}).catch(()=>$('status').textContent='This feedback link is unavailable.');
  return;
}
const antwoorden=new Map();const row=(k,v)=>{if(!v)return;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('vraag').append(dt,dd)};post({actie:'lees'}).then(j=>{if(!j.ok)throw Error();const message=new URLSearchParams(location.search).get('reply')==='1';if(j.afspraak)$('actor').value='persoon';$('tijd-keuze').hidden=!j.afspraak;if(message){$('heading').textContent='Reply to this message';$('intro').textContent='Read the message and write a reply for its author.';$('actor').value='persoon';for(const id of ['actor','aantal','prijs','munt','leverdatum','voorwaarden'])$(id).parentElement.hidden=true;$('omschrijving').parentElement.firstChild.textContent='Your reply';$('form').querySelector('button').textContent='Send reply';}for(const k of ['titel','zoekt','biedt','waar','wanneer','budget','mits','niet'])row(({titel:'Subject',zoekt:'Request',biedt:'Message',waar:'Where',wanneer:'When',budget:'Budget',mits:'Conditions',niet:'Exclusions'})[k],j.vraag[k]);(j.vraag.criteria||[]).forEach(c=>{row(c.label,c.waarde||(c.onbekend?'Still open':''));if(message||!c.waarde)return;const label=document.createElement('label'),input=document.createElement('input');label.textContent=c.label+' — your offer';input.maxLength=300;label.append(input);$('criteria').append(label);antwoorden.set(c.id,input)});$('status').textContent=message?'Your reply will appear on the author’s private card.':'Read the request and provide your own conditions.';$('channels').hidden=false;$('inmail').hidden=!j.mailMogelijk;$('inchat').onclick=()=>{post({actie:'kanaal',kanaal:'chat'}).catch(()=>{});$('form').hidden=false;$('status').textContent='Your response goes to the buyer’s private request.';$('omschrijving').focus()};$('inmail').onclick=()=>{post({actie:'kanaal',kanaal:'mail'}).catch(()=>{});$('form').hidden=true;$('status').textContent='Reply directly to the MyWay email that brought you here. Your reply stays with this request.'};$('drempel').hidden=false}).catch(()=>$('status').textContent='This invitation is invalid or has expired.');$('drempel').onclick=async e=>{const btn=e.target.closest('[data-reden]');if(!btn)return;btn.disabled=true;const p=$('drempel').querySelector('p');try{const j=await post({actie:'drempel',reden:btn.dataset.reden});if(!j.ok)throw Error();p.textContent='Thanks for the feedback.'}catch{p.textContent='Could not save. Please try again.';btn.disabled=false}};
const eigenCode=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');let rid='web-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);$('form').onsubmit=async e=>{e.preventDefault();const b=$('form').querySelector('button');b.disabled=true;try{const j=await post({actie:'antwoord',requestId:rid,ervaringCode:eigenCode,antwoorden:Object.fromEntries([...antwoorden].map(([id,input])=>[id,input.value.trim()]).filter(([,value])=>value)),actor:$('actor').value,omschrijving:$('omschrijving').value,aantal:$('aantal').value,prijs:$('prijs').value,munt:$('munt').value,leverdatum:$('leverdatum').value,tijdstip:$('tijdstip').value,voorwaarden:$('voorwaarden').value.split(String.fromCharCode(10)).filter(Boolean)});if(!j.ok){$('status').textContent=j.fout||'Please check your proposal.';return}$('status').textContent=new URLSearchParams(location.search).get('reply')==='1'?'Reply received.':'Proposal received. The owner will review it. No order or payment has been made.';$('form').hidden=true;$('channels').hidden=true;$('drempel').hidden=true;if(j.ervaringLink){const a=document.createElement('a');a.href=j.ervaringLink;a.textContent=j.liveMogelijk?'Open private chat or leave feedback':'Rate this exchange now or later';$('ervaring').append(a)}}catch(e){$('status').textContent='Could not send. Your text is still here.'}finally{b.disabled=false}}})()</script>${dialoogScript('en')}${liveScript('en')}</body></html>`;}
