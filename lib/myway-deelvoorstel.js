const tekst = {
  nl:['Past dit voorstel bij je?', 'Gevraagd', 'Aangeboden', 'Nog open', 'Dit deel past', 'Dit tijdstip past', 'Keuze bewaard', 'Houd mijn oorspronkelijke vraag open', 'Lukt nu niet. Probeer het opnieuw.'],
  en:['Does this proposal work for you?', 'Requested', 'Offered', 'Still open', 'This part works for me', 'This time works for me', 'Choice saved', 'Keep my original request open', 'Could not save. Please try again.'],
  de:['Passt dieser Vorschlag für dich?', 'Gewünscht', 'Angeboten', 'Noch offen', 'Dieser Teil passt', 'Diese Zeit passt', 'Auswahl gespeichert', 'Meine ursprüngliche Anfrage offenlassen', 'Speichern fehlgeschlagen. Bitte erneut versuchen.'],
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kenmerk=(k,re)=> (k.criteria || []).find(c=>!c.onbekend && c.waarde && re.test((c.id || '')+' '+(c.label || '')));
const aantalRe=/\b(aantal|hoeveelheid|quantity|units|anzahl|menge)\b/i;
const tijdRe=/\b(tijdstip|gesprekstijd|afspraak|wanneer|meeting time|time slot|zeitpunkt|termin)\b/i;
export function afspraakVoor(rec) { return /ontmoet|date|gesprek|kennismak|meet(?:ing)?|kennenlern|gespräch/i.test([rec.usecase,rec.kaart.soort,rec.kaart.titel].join(' ')); }
function gevraagdAantal(k) {
  const waarde=String(k.aantal ?? kenmerk(k,aantalRe)?.waarde ?? '').trim();
  const m=waarde.match(/^(\d{1,9})(?:\s+(?:stuks?|eenheden|units?|pieces?|stück))?$/iu);
  if(m && Number(m[1])>0)return Number(m[1]);
  const str=String(k.object || '').trim();
  const product=str.match(/^(\d{1,9})\s+(?:bureaus|desks|schreibtische|stoelen|chairs|stühle|docks|pallets|palletten|paletten)\b/i);
  return product ? Number(product[1]) : null;
}
export function delenVoor(rec,r) {
  const delen=[], gewenst=gevraagdAantal(rec.kaart);
  if(gewenst && Number.isFinite(r.aantal) && r.aantal>0 && r.aantal<gewenst)
    delen.push({soort:'aantal',vraag:gewenst,aanbod:r.aantal,open:Math.round((gewenst-r.aantal)*1e6)/1e6});
  if(afspraakVoor(rec)){
    const c=kenmerk(rec.kaart,tijdRe);
    const vraag=String(c?.waarde || rec.kaart.wanneer || '').trim();
    const aanbod=String(r.tijdstip || (c && r.antwoorden?.[c.id]) || r.leverdatum || '').trim();
    if(vraag && aanbod && vraag.toLocaleLowerCase()!==aanbod.toLocaleLowerCase())delen.push({soort:'tijd',vraag,aanbod});
  }
  return delen;
}
export function deelvoorstelHtml(rec,taal,proef=false) {
  if (!rec.kwaliteit?.bevestigd || rec.status==='ingetrokken' || (rec.expires && Date.parse(rec.expires)<=Date.now())) return '';
  const t=tekst[taal] || tekst.en, inhoud=[];
  for(const r of rec.reacties || [])for(const d of delenVoor(rec,r)){
    const gekozen=rec.deelkeuze?.[d.soort]===r.id;
    inhoud.push(`<section class="kaart"><strong>${esc(r.omschrijving)}</strong><dl><dt>${t[1]}</dt><dd>${esc(d.vraag)}</dd><dt>${t[2]}</dt><dd>${esc(d.aanbod)}</dd>${d.soort==='aantal'?`<dt>${t[3]}</dt><dd>${esc(gekozen?d.open:d.vraag)}</dd>`:''}</dl>${gekozen?'<p>'+t[6]+'</p>':''}<button type="button" class="pill" data-keuze="${esc(r.id)}" data-soort="${d.soort}" data-actie="${gekozen?'open':'past'}">${gekozen?t[7]:t[d.soort==='aantal'?4:5]}</button></section>`);
  }
  if(!inhoud.length)return '';
  if(proef)return `<section id="deelbesluit"><h2>${t[0]}</h2>${inhoud.join('')}</section><script>document.getElementById('deelbesluit').onclick=function(e){const b=e.target.closest('[data-keuze]');if(!b)return;const u=new URL(location.href);u.searchParams.set('gekozen',b.dataset.actie==='past'?'1':'0');location.assign(u)};</script>`;
  return `<section id="deelbesluit"><h2>${t[0]}</h2>${inhoud.join('')}<p role="status"></p></section><script>(function(){var box=document.getElementById('deelbesluit');box.onclick=async function(e){var b=e.target.closest('[data-keuze]');if(!b||b.disabled)return;var knoppen=box.querySelectorAll('button');knoppen.forEach(k=>k.disabled=true);try{var q=new URLSearchParams(location.search),res=await fetch('/?op=gwagent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({actie:'deelbesluit',i:q.get('i'),s:q.get('s'),id:b.dataset.keuze,soort:b.dataset.soort,keuze:b.dataset.actie})});if(!(await res.json()).ok)throw Error();location.reload()}catch(err){box.querySelector('[role=status]').textContent=${JSON.stringify(t[8])};knoppen.forEach(k=>k.disabled=false)}}})();</script>`;
}
