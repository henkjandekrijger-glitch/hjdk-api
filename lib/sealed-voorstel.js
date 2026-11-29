import { dialoogForm } from './sealed-dialoog.js';
// Alleen een bevestigd criterium en een antwoord van de aanbieder kunnen overeenkomen.
// Ongelijke formuleringen blijven ter beoordeling. Een prijs is een opgegeven totaalprijs.
const norm = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ');
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const taalTekst = {
  nl: {title:'Jouw voorstellen',first:'Bekijk dit voorstel eerst',only:'Je hebt één voorstel',open:'Welk voorstel past bij jou?',tie:'Deze voorstellen liggen gelijk',none:'Geen van deze past voor jou',why:'Komt overeen volgens de aanbieder',check:'Nog te controleren',terms:'Voorwaarden van de aanbieder',rest:'Bekijk alle voorstellen',change:'Wat weegt voor jou het zwaarst?',auto:'Mijn opgegeven wensen',price:'Laagste totaalprijs',date:'Vroegste leverdatum',pause:'Geen van deze past',byPrice:'Laagste opgegeven totaalprijs bij dezelfde hoeveelheid',byDate:'Vroegste opgegeven leverdatum',missing:'Er is nog te weinig vergelijkbare informatie voor één voorkeur.',same:'Je voorkeur geeft meerdere voorstellen dezelfde plaats.',own:'Jouw wens',offer:'Aanbod',unknown:'Niet opgegeven',qty:'Aantal',total:'Totaalprijs',delivery:'Leverdatum',error:'Opslaan is mislukt. Probeer opnieuw.',basis:'Op basis van je opgegeven wensen en de ontvangen voorstellen.'},
  en: {title:'Your proposals',first:'Start with this proposal',only:'You have one proposal',open:'Which proposal fits you?',tie:'These proposals are tied',none:'None of these works for you',why:'Matches according to the provider',check:'Still to check',terms:'Provider terms',rest:'View all proposals',change:'What matters most to you?',auto:'My stated preferences',price:'Lowest total price',date:'Earliest delivery',pause:'None of these works',byPrice:'Lowest quoted total for the same quantity',byDate:'Earliest quoted delivery date',missing:'There is too little comparable information to favour one proposal.',same:'Your preference gives several proposals equal standing.',own:'Your request',offer:'Offer',unknown:'Not provided',qty:'Quantity',total:'Total price',delivery:'Delivery date',error:'Could not save. Please try again.',basis:'Based on your preferences and the proposals received.'},
  de: {title:'Deine Vorschläge',first:'Schau dir diesen Vorschlag zuerst an',only:'Du hast einen Vorschlag',open:'Welcher Vorschlag passt zu dir?',tie:'Diese Vorschläge liegen gleichauf',none:'Keiner dieser Vorschläge passt für dich',why:'Laut Anbieter passend',check:'Noch zu prüfen',terms:'Bedingungen des Anbieters',rest:'Alle Vorschläge ansehen',change:'Was ist dir am wichtigsten?',auto:'Meine angegebenen Wünsche',price:'Niedrigster Gesamtpreis',date:'Frühester Liefertermin',pause:'Keiner passt',byPrice:'Niedrigster angegebener Gesamtpreis bei gleicher Menge',byDate:'Frühester angegebener Liefertermin',missing:'Für eine eindeutige Empfehlung fehlen vergleichbare Angaben.',same:'Nach deiner Priorität liegen mehrere Vorschläge gleichauf.',own:'Dein Wunsch',offer:'Angebot',unknown:'Nicht angegeben',qty:'Menge',total:'Gesamtpreis',delivery:'Liefertermin',error:'Speichern fehlgeschlagen. Bitte erneut versuchen.',basis:'Auf Basis deiner Wünsche und der eingegangenen Vorschläge.'}
};

export function weegOpties(kaart, lijst) {
  const opties = ['auto'];
  if (lijst.length > 1 && lijst.every(r => Number.isFinite(r.prijs) && r.munt && r.munt === lijst[0].munt && r.aantal != null && r.aantal === lijst[0].aantal)) opties.push('price');
  if (lijst.length > 1 && lijst.every(r => /^\d{4}-\d\d-\d\d$/.test(r.leverdatum || ''))) opties.push('date');
  for (const c of kaart.criteria || []) if (c.waarde && !c.onbekend && !c.hard) opties.push('c:' + c.id);
  return [...opties, 'pause'];
}

// Alleen ondubbelzinnige maxima vergelijken: zelfde munt en expliciet totaal of per stuk.
function prijsgrens(c) {
  if (!/(budget|prijs|price|preis|kosten|cost)/i.test(c.id+' '+c.label)) return null;
  const waarde = norm(c.waarde).toLowerCase();
  const delen = waarde.match(/^(?:(?:max(?:imum|imaal|imal)?\.?|at most|up to|hoogstens|höchstens|bis zu)\s+|(?:tot|totaal maximaal)\s+)(?:(€|eur|euro|usd|gbp)\s*)?(\d+(?:[.,]\d{1,2})?)\s*(€|eur|euro|usd|gbp)?\s+(totaal|in totaal|total|in total|insgesamt|gesamt|per stuk|per unit|each|pro stück)[.!]?$/iu);
  if (!delen || !!delen[1] === !!delen[3]) return null;
  const munt = (delen[1] || delen[3]).toUpperCase();
  return {munt:munt==='€'||munt==='EURO'?'EUR':munt, cent:Math.round(Number(delen[2].replace(',','.'))*100), perStuk:/^(per|each|pro)/.test(delen[4])};
}

export function beoordeel(kaart, lijst, keuze = 'auto') {
  const focus = weegOpties(kaart,lijst).includes(keuze) ? keuze : 'auto';
  const criteria = (kaart.criteria || []).filter(c => c.waarde || c.hard);
  if (kaart.budget && !criteria.some(c=>norm(c.waarde)===norm(kaart.budget))) criteria.push({id:'budget',label:'Budget',waarde:kaart.budget,nodig:true});
  const rijen = lijst.map(r => {
    const past = [], open = [], teDuur = [];
    for (const c of criteria) {
      const aanbod = r.antwoorden?.[c.id];
      const grens = prijsgrens(c);
      if (grens) {
        if (r.munt !== grens.munt || !Number.isFinite(r.prijs) || (grens.perStuk && !(r.aantal>0))) open.push(c);
        else if (Math.round(r.prijs*100) > grens.cent*(grens.perStuk?r.aantal:1)) teDuur.push(c);
        else past.push(c);
        continue;
      }
      const gelijk = !c.onbekend && !!norm(c.waarde) && norm(c.waarde) === norm(aanbod);
      (gelijk ? past : open).push(c);
    }
    return {r,past,open,teDuur};
  });
  const basis = {focus,rijen,top:null,status:'open',reden:null};
  if (focus === 'pause') return {...basis,status:'none'};
  if (rijen.length === 1) return {...basis,status:'only',top:rijen[0]};
  // Een onbeantwoorde harde eis kan nooit worden gecompenseerd door prijs of snelheid.
  const vandaag = new Date().toISOString().slice(0,10);
  const kandidaten = rijen.filter(x => !x.teDuur.length && (!x.r.leverdatum || x.r.leverdatum >= vandaag) && !x.open.some(c=>(c.hard ?? c.nodig) || prijsgrens(c)));
  if (!kandidaten.length) return basis;
  let beste = kandidaten, reden = null;
  if (focus === 'price' || focus === 'date') {
    const veld = focus === 'price' ? 'prijs' : 'leverdatum';
    const min = kandidaten.reduce((v,x)=>x.r[veld] < v ? x.r[veld] : v, kandidaten[0].r[veld]);
    beste = kandidaten.filter(x=>x.r[veld]===min);
    // Beschrijf de laagste prijs / vroegste datum alleen binnen de vergeleken set.
    if (beste.length < kandidaten.length && kandidaten.length === rijen.length) reden = focus === 'price' ? 'byPrice' : 'byDate';
  } else if (focus.startsWith('c:')) {
    beste = kandidaten.filter(x=>x.past.some(c=>'c:'+c.id===focus));
    if (!beste.length) return basis;
  }
  // Alleen een strikt betere dekking van dezelfde wensen doorbreekt een gelijkstand.
  // Bij botsende voordelen bepaalt de eigenaar welke wens voorrang krijgt.
  const over = beste.filter(x => !beste.some(y => y.past.length > x.past.length && x.past.every(c=>y.past.includes(c))));
  if (over.length !== 1) {
    const gelijk = over.length > 1 && over.every(x=>x.past.length === over[0].past.length && x.past.every(c=>over[0].past.includes(c)));
    return {...basis,status:gelijk && (over[0].past.length || focus!=='auto') ? 'tie' : 'open'};
  }
  const top = over[0];
  if (!top.past.length && !reden) return basis;
  return {...basis,status:'first',top,reden};
}

export function voorstelHtml(kaart,lijst,keuze,taal,actief=true, demo=false) {
  if (!lijst.length) return '';
  const t=taalTekst[taal] || taalTekst.nl, b=beoordeel(kaart,lijst,keuze);
  const opties=weegOpties(kaart,lijst);
  const getal = new Intl.NumberFormat(taalTekst[taal] ? taal : 'nl', {maximumFractionDigits: 6});
  const bedrag = r => r.munt+' '+getal.format(r.prijs);
  const rijen = x => {
    const {r,past,open,teDuur}=x;
    const regel=(k,v)=>v==null||v===''?'':'<div class="row"><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
    return '<section class="kaart"><h3>'+esc(r.omschrijving)+'</h3><dl>'+regel(t.total,r.prijs!=null?bedrag(r):'')+regel(t.qty,r.aantal)+regel(t.delivery,r.leverdatum)+
      past.map(c=>regel(t.why,c.label+' · '+c.waarde)).join('')+
      teDuur.map(c=>regel(({nl:'Boven je maximum',en:'Above your limit',de:'Über deinem Höchstpreis'})[taal] || t.check,c.waarde)).join('')+
      open.map(c=>regel(t.check,c.label+' · '+t.own+' — '+(c.waarde||t.unknown)+' · '+t.offer+' — '+(r.antwoorden?.[c.id]||t.unknown))).join('')+
      (r.voorwaarden || []).map(v=>regel(t.terms,v)).join('')+'</dl>'+(r.dialoog&&!demo?dialoogForm(r.id,taal,r.eigenFeedback):'')+'</section>';
  };
  const alternatief=b.rijen.length > 1 || !b.top ? b.rijen : [];
  const label=k=>k.startsWith('c:')?(kaart.criteria || []).find(c=>'c:'+c.id===k)?.label:t[k];
  const knop = k => demo
    ? '<a class="pill" href="?proef=voorstellen&amp;weeg='+encodeURIComponent(k)+'"'+(k===b.focus?' aria-current="true"':'')+'>'+esc(label(k))+'</a>'
    : '<button type="button" class="pill" data-weeg="'+esc(k)+'" aria-pressed="'+(k===b.focus)+'">'+esc(label(k))+'</button>';
  let afweging='';
  if (opties.includes('price') && opties.includes('date') && b.focus!=='pause') {
    const min = Math.min(...lijst.map(r=>r.prijs)), datum = lijst.map(r=>r.leverdatum).sort()[0];
    const goedkoop = lijst.filter(r=>r.prijs===min).sort((a,b)=>a.leverdatum.localeCompare(b.leverdatum))[0];
    const snel = lijst.filter(r=>r.leverdatum===datum).sort((a,b)=>a.prijs-b.prijs)[0];
    if (goedkoop.prijs < snel.prijs && snel.leverdatum < goedkoop.leverdatum) {
      const vergelijking = (tekst,r) => '<div class="row"><dt>'+esc(tekst)+'</dt><dd>'+esc(bedrag(r)+' · '+r.leverdatum)+'</dd></div>';
      afweging = '<dl>'+vergelijking(t.price,goedkoop)+vergelijking(t.date,snel)+'</dl>';
    }
  }
  const actie=actief?'<details'+(opties.length<=5||!b.top&&b.focus!=='pause'?' open':'')+'><summary>'+esc(t.change)+'</summary><div class="pills" id="weegkeuzes">'+opties.map(knop).join('')+'</div><p id="weegfout" role="status"></p></details>':'';
  return '<section><h2>'+esc(t[b.status])+'</h2><p>'+esc(t[b.reden || (b.status==='open'?'missing':b.status==='tie'?'same':'basis')])+'</p>'+ (b.top?rijen(b.top):'')+afweging+actie+
    (alternatief.length?'<details><summary>'+esc(t.rest)+' ('+alternatief.length+')</summary>'+alternatief.map(rijen).join('')+'</details>':'')+'</section>'+
    (actief&&!demo?`<script>(function(){const root=document.getElementById('weegkeuzes');if(!root)return;root.onclick=async function(e){const b=e.target.closest('[data-weeg]');if(!b||b.disabled)return;const buttons=root.querySelectorAll('button');buttons.forEach(x=>x.disabled=true);try{const q=new URLSearchParams(location.search);const r=await fetch('/?op=gwagent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({actie:'weging',i:q.get('i'),s:q.get('s'),voorkeur:b.dataset.weeg})});if(!r.ok||!(await r.json()).ok)throw Error();location.reload()}catch{document.getElementById('weegfout').textContent=${JSON.stringify(t.error)};buttons.forEach(x=>x.disabled=false)}}})()</script>`:'');
}
