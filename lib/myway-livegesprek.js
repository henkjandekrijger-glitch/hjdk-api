import {randomBytes} from 'node:crypto';
import {verbergContact} from './sealed-contact.js';
import {dialoogSignaal} from './sealed-dialoog.js';

const minuut=60000;
export const persoonlijkGesprek=rec=>/ontmoet|meet-someone|kennenlern|kennismak|persoonlijke kennismaking|\bdate\b/i.test([rec.usecase,rec.kaart?.soort].join(' '));
const anders=rol=>rol==='eigenaar'?'respondent':'eigenaar';
function toestand(state,rol,nu){
  const ander=anders(rol), hier=x=>!!state[x]?.aan && nu-state[x].aan<minuut;
  const ik=hier(rol), zij=hier(ander), samen=!state.stop && ik && zij && !!state[rol].ja && !!state[ander].ja;
  return {ok:true,ik,ander:zij,mijnJa:ik && !!state[rol].ja,samen,stop:!!state.stop,
    berichten:samen?(state.berichten || []).map(m=>({ik:m.rol===rol,tekst:m.tekst})):[]};
}
const schrijfLive="-- myway:livegesprek\nlocal old=redis.call('GET',KEYS[1]);local rev=''; if old then rev=cjson.decode(old).rev end; if rev~=ARGV[1] then return 0 end;redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]);return 1";
export async function liveActie(kv,rec,r,rol,b,nu=Date.now()){
  if(!persoonlijkGesprek(rec) || !rec.kwaliteit?.bevestigd || rec.status==='ingetrokken' || (rec.expires && Date.parse(rec.expires)<=nu) ||
     !['eigenaar','respondent'].includes(rol) || !['stand','aan','ping','ja','later','weg','bericht'].includes(b.doe))return {ok:false};
  const key='gw:livegesprek:'+rec.id+':'+r.id;
  const ttl=Math.min(86400,Math.ceil(((rec.expires?Date.parse(rec.expires):nu+86400000)-nu)/1000));
  for(let i=0;i<5;i++){
    const st=(await kv.get(key)) || {}, rev=st.rev||'';
    const t=toestand(st,rol,nu);
    if(b.doe==='stand')return t;
    if(st.stop)return ['bericht','ja','aan'].includes(b.doe)?{...t,ok:false}:t;
    const ander=anders(rol);
    // A new presence period requires fresh choices from both sides.
    if(!t.ik || !t.ander){if(st[rol])st[rol].ja=false;if(st[ander])st[ander].ja=false;}
    if(b.doe==='aan')st[rol]={aan:nu,ja:t.ik && t.ander && !!st[rol]?.ja};
    if(b.doe==='ping'){
      if(!t.ik)return toestand(st,rol,nu);
      st[rol].aan=nu;
    }
    if(b.doe==='weg'){delete st[rol];if(st[ander])st[ander].ja=false;}
    if(b.doe==='later'){st.stop=true;delete st.eigenaar;delete st.respondent;}
    if(b.doe==='ja'){if(!t.ik || !t.ander)return {ok:false};st[rol].ja=true;}
    if(b.doe==='bericht'){
      const tekst=verbergContact(b.tekst,700).trim(),mid=String(b.requestId || '');
      if(!t.samen || !tekst || !/^[a-zA-Z0-9_-]{8,64}$/.test(mid))return {ok:false};
      st.berichten ||= [];
      if(st.berichten.some(m=>m.rol===rol && m.mid===mid))return t;
      if(st.berichten.length>=100)return {ok:false};
      st.berichten.push({rol,mid,tekst});
    }
    const na=toestand(st,rol,nu);st.rev=randomBytes(10).toString('hex');
    if(!Number(await kv.raw(['EVAL',schrijfLive,1,key,rev,JSON.stringify(st),ttl])))continue;
    if(na.samen && !t.samen)await dialoogSignaal(kv,rec,r.at,r.id,'live_beiden_ja');
    if(b.doe==='bericht')await dialoogSignaal(kv,rec,r.at,r.id,'live_bericht_'+rol);
    return na;
  }
  return {ok:false};
}

const woorden={
  nl:['Nu samen chatten','Ik ben nu beschikbaar','Wachten tot de ander ook beschikbaar is.','De ander is nu beschikbaar.','Open de livechat','Wachten op de keuze van de ander.','Liever bij mijn gewone reactie blijven','Livechat gesloten. Je gewone antwoord blijft bij de vraag.','Jouw bericht','Verstuur','Niet meer beschikbaar','Livechat geopend','Opnieuw proberen'],
  en:['Chat together now','I am available now','Waiting for the other person to be available.','The other person is available now.','Open live chat','Waiting for the other person to choose.','Keep my original reply','Live chat closed. Your original reply stays with the question.','Your message','Send','Go offline','Live chat open','Try again'],
  de:['Jetzt zusammen chatten','Ich bin jetzt verfügbar','Warten auf die andere Person.','Die andere Person ist jetzt verfügbar.','Livechat öffnen','Warten auf die Entscheidung der anderen Person.','Bei meiner Antwort bleiben','Livechat geschlossen. Deine Antwort bleibt bei der Frage.','Deine Nachricht','Senden','Offline gehen','Livechat geöffnet','Erneut versuchen'],
};
export function liveBlok(id,lang='en',onderwerp=''){
  if(!/^[a-f0-9]{16}$/.test(id))return '';
  const t=woorden[lang]||woorden.en;
  const label=String(onderwerp).slice(0,160).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  return `<section class="kaart" data-live="${id}"><h3>${t[0]}</h3>${label?'<p>'+label+'</p>':''}<p data-stand role="status"></p><div data-berichten role="log"></div><button class="pill" data-doe="aan" type="button">${t[1]}</button> <button class="pill" data-doe="ja" type="button" hidden>${t[4]}</button> <button class="pill" data-doe="later" type="button" hidden>${t[6]}</button><form hidden><label>${t[8]}<input maxlength="700" required autocomplete="off"></label><button type="submit" class="pill">${t[9]}</button></form><button data-doe="weg" class="textbtn" type="button" hidden>${t[10]}</button></section>`;
}
export function liveScript(lang='en'){
  return `<style>[data-live] [hidden]{display:none!important}[data-live]{overflow-wrap:anywhere}[data-live] input{max-width:100%}</style><script>(function(){const t=${JSON.stringify(woorden[lang]||woorden.en)},q=new URLSearchParams(location.search),f=location.hash.slice(1).split('/');function bind(box){if(box.dataset.klaar)return;box.dataset.klaar='1';let me=false,bezig=false,mid='',laatste='',cache='';
  const auth=f[0]==='ervaring'?{i:f[1],bewijs:f[3]}:{i:q.get('i'),s:q.get('s')};
  const post=b=>fetch('/?op=gwagent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...auth,id:box.dataset.live,actie:'live',...b})}).then(r=>r.json());
  const form=box.querySelector('form'),input=form.querySelector('input'),label=box.querySelector('[data-stand]');
  function show(v){me=v.ik;label.textContent=v.stop?t[7]:v.samen?t[11]:v.mijnJa?t[5]:v.ander?t[3]:v.ik?t[2]:'';
    box.querySelector('[data-doe=aan]').hidden=v.stop||v.ik;box.querySelector('[data-doe=ja]').hidden=v.stop||!v.ik||!v.ander||v.mijnJa;
    box.querySelector('[data-doe=later]').hidden=v.stop||!v.ik||!v.ander||v.samen;box.querySelector('[data-doe=weg]').hidden=v.stop||!v.ik;form.hidden=!v.samen;
    const lijst=box.querySelector('[data-berichten]'), nieuw=JSON.stringify(v.berichten);if(nieuw!==cache){cache=nieuw;lijst.replaceChildren();v.berichten.forEach(m=>{const p=document.createElement('p');p.className=m.ik?'me':'ai';p.textContent=m.tekst;lijst.append(p)})}}
  async function actie(b){if(bezig)return;bezig=true;try{const v=await post(b);if(!v.ok)throw Error();show(v);if(b.doe==='bericht'){input.value='';mid='';laatste=''}}catch{label.textContent=t[12]}finally{bezig=false}}
  box.addEventListener('click',e=>{const b=e.target.closest('[data-doe]');if(b)actie({doe:b.dataset.doe})});
  form.onsubmit=e=>{e.preventDefault();const zin=input.value.trim();if(!zin)return;if(zin!==laatste||!mid){laatste=zin;mid=crypto.randomUUID()}actie({doe:'bericht',tekst:zin,requestId:mid})};
  actie({doe:'stand'});const timer=setInterval(()=>{if(!box.isConnected)return clearInterval(timer);if(!document.hidden)actie({doe:me?'ping':'stand'})},10000);
  document.addEventListener('visibilitychange',()=>{if(me&&document.hidden)actie({doe:'weg'})});}
  const scan=()=>document.querySelectorAll('[data-live]').forEach(bind);scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})})();</script>`;
}
