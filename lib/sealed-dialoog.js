// Dezelfde reactie is de meeteenheid aan beide kanten. Dag is de UTC-dag waarop de uitnodiging of reactie ontstond.
const waarden = ['ja','deels','nee'];
const rollen = ['eigenaar','respondent'];
const vragen = ['resultaat','regie'];
const geldig = id => /^[a-f0-9]{16,64}$/.test(id);
export async function dialoogSignaal(kv, kaart, at, id, veld, waarde='1') {
  const tijd = Date.parse(at);
  if (!geldig(id) || !Number.isFinite(tijd) || Date.now()-tijd > 60*864e5) return;
  const key=(kaart.proef?'gw:proef:dialoog:v1:':'gw:dialoog:v1:')+new Date(tijd).toISOString().slice(0,10);
  // Vaste hashvelden: herladen/herhalen telt één keer. Rollen schrijven in afzonderlijke velden.
  await kv.raw(['HSET',key,id+'|'+veld,waarde]);
  await kv.raw(['EXPIRE',key,61*86400]);
}

export function geldigeMelding(vraag,antwoord) {
  return vragen.includes(vraag) && waarden.includes(antwoord);
}

export async function eigenAntwoorden(kv,r,rol,proef=false) {
  if (!r.dialoog || !rollen.includes(rol)) return {};
  const data=await kv.raw(['HMGET',(proef?'gw:proef:dialoog:v1:':'gw:dialoog:v1:')+r.at.slice(0,10),...vragen.map(v=>r.id+'|'+rol+'_'+v)]).catch(()=>null);
  return Object.fromEntries(vragen.map((v,i)=>[v,data?.[i]]).filter(([,w])=>waarden.includes(w)));
}

export async function dialoogStand(kv,dagen=7) {
  const dates=Array.from({length:dagen},(_,i)=>new Date(Date.now()-i*864e5).toISOString().slice(0,10));
  const hashes=await Promise.all(dates.map(d=>kv.raw(['HGETALL','gw:dialoog:v1:'+d])));
  const balans={dagen,van:dates.at(-1),tot:dates[0],uitnodigingen:0,geopend:0,metReactie:0,drempels:{onduidelijk:0,voorwaarden:0,past_niet:0},reacties:0,bekekenDoorEigenaar:0,vragen:{}};
  balans.kanalen={chat:{gekozen:0,reacties:0},mail:{gekozen:0,reacties:0},agent:{reacties:0}};
  const rows=new Map();
  for (const velden of hashes) {
    if (!Array.isArray(velden)) throw Error('Dialoogmeting niet beschikbaar');
    for(let i=0;i<velden.length;i+=2){
      const [id,veld]=velden[i].split('|');
      if(!rows.has(id))rows.set(id,{});
      rows.get(id)[veld]=velden[i+1];
    }
  }
  const antwoorden=[...rows.values()].filter(r=>r.reactie);
  for(const r of rows.values())if(r.uitnodiging){balans.uitnodigingen++;if(r.geopend)balans.geopend++;if(r.beantwoord)balans.metReactie++;for(const reden of Object.keys(balans.drempels))if(r['drempel_'+reden])balans.drempels[reden]++;}
  for(const row of rows.values()){
    for(const k of ['chat','mail'])if(row.uitnodiging && row['keuze_'+k])balans.kanalen[k].gekozen++;
    for(const k of ['chat','mail','agent'])if(row.reactie && row['ontvangen_'+k])balans.kanalen[k].reacties++;
  }
  balans.reacties=antwoorden.length;balans.bekekenDoorEigenaar=antwoorden.filter(r=>r.bekeken).length;
  balans.livechat={beideKozen:antwoorden.filter(r=>r.live_beiden_ja).length,beideSchreven:antwoorden.filter(r=>r.live_bericht_eigenaar && r.live_bericht_respondent).length};
  for(const vraag of vragen){
    const telling=()=>({ja:0,deels:0,nee:0,ontbreekt:0});
    const t={eigenaar:telling(),respondent:telling(),beidenGeantwoord:0,beidenJa:0,verschillend:0,eenzijdig:0,geenFeedback:0,aandeelBeidenJa:null};
    for(const r of antwoorden){
      const [a,b]=rollen.map(rol=>r[rol+'_'+vraag]);
      t.eigenaar[a||'ontbreekt']++;t.respondent[b||'ontbreekt']++;
      if(a && b){t.beidenGeantwoord++;if(a==='ja' && b==='ja')t.beidenJa++;if(a!==b)t.verschillend++;}
      else if(a || b)t.eenzijdig++;else t.geenFeedback++;
    }
    if(t.beidenGeantwoord)t.aandeelBeidenJa=t.beidenJa/t.beidenGeantwoord;
    balans.vragen[vraag]=t;
  }
  return balans;
}

const taal = {
 nl:['Hoe ging deze uitwisseling voor jou?','Heeft dit contact je opgeleverd wat je wilde?','Kon je aangeven wat voor jou belangrijk was?','Ja','Deels','Nee','Bewaard','Opslaan is mislukt. Probeer opnieuw.'],
 en:['How did this exchange work for you?','Did this exchange give you what you wanted?','Could you say what mattered to you?','Yes','Partly','No','Saved','Could not save. Please try again.'],
 de:['Wie war dieser Austausch für dich?','Hat dir dieser Austausch gebracht, was du wolltest?','Konntest du sagen, was dir wichtig war?','Ja','Teilweise','Nein','Gespeichert','Speichern fehlgeschlagen. Bitte erneut versuchen.']
};
export function dialoogForm(id,lang='nl',antwoorden={}) {
  if (!geldig(id)) return '';
  const t=taal[lang]||taal.en;
  return '<details data-dialoog="'+id+'"><summary>'+t[0]+'</summary>'+vragen.map((vraag,i)=>
    '<fieldset><legend>'+t[i+1]+'</legend><div class="pills">'+waarden.map((v,n)=>'<button class="pill" type="button" data-vraag="'+vraag+'" data-antwoord="'+v+'" aria-pressed="'+(antwoorden[vraag]===v)+'">'+t[n+3]+'</button>').join('')+'</div></fieldset>').join('')+'<p role="status"></p></details>';
}

// Zelfde formulier op de privékaart en de persoonlijke terugkoppellink.
export function dialoogScript(lang) {
  const t=taal[lang]||taal.en;
  return `<script>(function(){document.addEventListener('click',async e=>{
    const b=e.target.closest('button[data-antwoord]');if(!b)return;
    const form=b.closest('[data-dialoog]'),q=new URLSearchParams(location.search),f=location.hash.slice(1).split('/');
    const auth=f[0]==='ervaring'?{i:f[1],bewijs:f[3]}:{i:q.get('i'),s:q.get('s')};
    const groep=[...document.querySelectorAll('details[data-dialoog]')].filter(x=>x.dataset.dialoog===form.dataset.dialoog).flatMap(x=>[...x.querySelectorAll('button[data-vraag]')]).filter(x=>x.dataset.vraag===b.dataset.vraag);
    groep.forEach(x=>x.disabled=true);
    try{const r=await fetch('/?op=gwagent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...auth,actie:'ervaring',id:form.dataset.dialoog,vraag:b.dataset.vraag,antwoord:b.dataset.antwoord})});
      if(!r.ok||!(await r.json()).ok)throw Error();
      groep.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.antwoord===b.dataset.antwoord)));
      form.querySelector('[role=status]').textContent=${JSON.stringify(t[6])};
    }catch{form.querySelector('[role=status]').textContent=${JSON.stringify(t[7])}}finally{groep.forEach(x=>x.disabled=false)}
  })})()</script>`;
}

export function balansHtml(b){
  const kop='Hoe de uitwisseling voor beide kanten uitpakt';
  const rij=(naam,t)=>'<tr><th scope="row">'+naam+'</th><td>'+t.ja+'</td><td>'+t.deels+'</td><td>'+t.nee+'</td><td>'+t.ontbreekt+'</td></tr>';
  return '<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>MyWay · Dialoog</title><style>body{max-width:46rem;margin:auto;padding:24px 18px;font:17px/1.55 system-ui;color:#181818}section{border-top:1px solid #ddd;margin-top:24px}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:6px;border-bottom:1px solid #ddd}h1,h2{line-height:1.15}</style><main><h1>'+kop+'</h1><p>'+b.van+' – '+b.tot+' (UTC)</p><p>'+b.uitnodigingen+' uitnodigingslinks gemaakt · '+b.geopend+' opgevraagd · '+b.metReactie+' met een reactie.</p><p>'+b.reacties+' ontvangen reacties · '+b.bekekenDoorEigenaar+' met de privékaart opgevraagd.</p><p>Gemelde redenen om te twijfelen · vraag onduidelijk '+b.drempels.onduidelijk+' · details nodig '+b.drempels.voorwaarden+' · past niet '+b.drempels.past_niet+'.</p>'+
  Object.entries(b.vragen).map(([q,t])=>'<section><h2>'+(q==='regie'?'Kon ieder zeggen wat belangrijk was?':'Heeft het opgeleverd wat ieder wilde?')+'</h2><p><strong>'+(t.beidenGeantwoord?t.beidenJa+' van '+t.beidenGeantwoord+' door beiden beoordeelde reacties kregen twee keer ja.':'Nog geen reactie is door beide partijen beoordeeld.')+'</strong></p><table><thead><tr><th>Partij</th><th>Ja</th><th>Deels</th><th>Nee</th><th>Open</th></tr></thead><tbody>'+rij('Kaartmaker',t.eigenaar)+rij('Reagerende partij',t.respondent)+'</tbody></table><p>'+t.verschillend+' verschillend beoordeeld · '+t.eenzijdig+' van één kant beoordeeld · '+t.geenFeedback+' zonder beoordeling.</p></section>').join('')+'<p>Elke reactie telt één keer. Een oordeel is vrijwillig en kan veranderen. Een uitnodiging telt vanaf het aanmaken, een reactie vanaf ontvangst. Proefgesprekken zijn uitgesloten.</p></main></html>';
}
