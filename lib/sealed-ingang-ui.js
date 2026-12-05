// Dezelfde sobere chat, met correcties, expliciete kaartcontrole en hulp in het gesprek.
import { kiesAdvertentieIngang, lokaleThemas } from './myway-advertentie-ingang.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const Q = {
  nl: { lead: 'Zeg wat je zoekt of aanbiedt; wij leggen het verzegeld voor aan passende partijen.', vb: 'Voorbeeld: "Ik verkoop mijn installatiebedrijf (40 mensen) en wil een opvolger die het personeel behoudt."', concept: 'Controleer je kaart', klopt: 'Ja, zo klopt het', wijzig: 'Iets aanpassen', wijzigPh: 'Wat moet er anders of wat ontbreekt?', onbekend: 'Nog af te stemmen', onvolledig: 'Dit is nog te breed om een passende partij te kiezen. Vul aan waar het concreet over gaat en wat je wilt bereiken.', hulp: 'Hulp van Henkjan', hulpWacht: 'Je hulpvraag staat klaar voor Henkjan. Zijn antwoord verschijnt hier als hij heeft meegekeken. Je kunt intussen verder.', hulpBeantwoord: 'Henkjan', hielp: 'Helpt dit?', ja: 'Ja', nee: 'Nee', bedankt: 'Dank je, dit telt mee.', waarom: 'Waarom deze vraag?', nieuw: 'Nieuw gesprek', proef: 'Proefgesprek: telt apart en benadert niemand.', kies: 'Kies één of meer antwoorden, daarna Klaar.', veld: { werk: 'Werkzaamheden', inhoud: 'Producten', situatie: 'Situatie', doel: 'Gewenst resultaat', onderwerp: 'Onderwerp', omvang: 'Omvang', regio: 'Regio', termijn: 'Termijn', budget: 'Budget', eisen: 'Eisen', uitsluitingen: 'Uitsluitingen', fase: 'Fase' } },
  en: { lead: 'Say what you are looking for or offering; we put it, sealed, in front of matching parties.', vb: 'Example: "I am selling my installation company (40 staff) and want a successor who keeps the team."', concept: 'Check your card', klopt: 'Yes, this is right', wijzig: 'Change something', wijzigPh: 'What should change or is missing?', onbekend: 'Still to be agreed', onvolledig: 'This is still too broad to choose a suitable party. Add what this is about and what you want to achieve.', hulp: 'Ask Henkjan for help', hulpWacht: 'Your question is ready for Henkjan. His reply will appear here after he has reviewed it. You can continue meanwhile.', hulpBeantwoord: 'Henkjan', hielp: 'Does this help?', ja: 'Yes', nee: 'No', bedankt: 'Thank you, this counts.', waarom: 'Why this question?', nieuw: 'New conversation', proef: 'Test conversation: counted separately and contacts nobody.', kies: 'Choose one or more answers, then Done.', veld: { werk: 'Services', inhoud: 'Products', situatie: 'Situation', doel: 'Desired result', onderwerp: 'Subject', omvang: 'Scale', regio: 'Region', termijn: 'Timing', budget: 'Budget', eisen: 'Requirements', uitsluitingen: 'Exclusions', fase: 'Stage' } },
  de: { lead: 'Sagen Sie, was Sie suchen oder anbieten; wir legen es versiegelt passenden Parteien vor.', vb: 'Beispiel: "Ich verkaufe meinen Installationsbetrieb (40 Mitarbeiter) und suche einen Nachfolger, der das Team behält."', concept: 'Prüfen Sie Ihre Karte', klopt: 'Ja, das stimmt so', wijzig: 'Etwas ändern', wijzigPh: 'Was soll anders sein oder fehlt?', onbekend: 'Noch abzustimmen', onvolledig: 'Das ist noch zu allgemein. Ergänzen Sie, worum es konkret geht und was Sie erreichen wollen.', hulp: 'Henkjan um Hilfe bitten', hulpWacht: 'Ihre Frage liegt für Henkjan bereit. Seine Antwort erscheint hier, nachdem er sie geprüft hat. Sie können inzwischen fortfahren.', hulpBeantwoord: 'Henkjan', hielp: 'Hilft das?', ja: 'Ja', nee: 'Nein', bedankt: 'Danke, das zählt mit.', waarom: 'Warum diese Frage?', nieuw: 'Neues Gespräch', proef: 'Testgespräch: zählt getrennt und kontaktiert niemanden.', kies: 'Eine oder mehrere Antworten wählen, dann Fertig.', veld: { werk: 'Leistungen', inhoud: 'Produkte', situatie: 'Situation', doel: 'Gewünschtes Ergebnis', onderwerp: 'Thema', omvang: 'Umfang', regio: 'Region', termijn: 'Zeitpunkt', budget: 'Budget', eisen: 'Anforderungen', uitsluitingen: 'Ausschlüsse', fase: 'Stand' } }
};

// MyWay schone chat (myway.chat/?op=myway; Henkjan 3 dec 2026: "Dit moet hele cleane interface zijn chatveld met daaronder aantal placeholder
// lerende pills", "maak het hnkjn.me looks zonder allerlei clutter en optimaal lerend"). Zelfde intake en leren als /<taal>/start (op=gw),
// alleen: woordmerk, chatveld, daaronder de lerende startpills (lib/sealed-gw.js mwPills), geen plaats, kop, uitleg of voorbeeld.
// hnkjn.me-stijl: één lettertype, 16px voor alles, alleen #000 en #fff, dunne zwarte lijnen, geen grijs, schaduw of transparantie.
const SCHOON_PH = { nl: 'Waarmee kan ik je helpen?', en: 'What can I help you with?', de: 'Wobei kann ich helfen?' };
const SCHOON_GIDS = { nl: 'Lees ook', en: 'See also', de: 'Siehe auch' }; // geen 'keuzehulp' meer (Henkjan 3 dec 2026: uitfaseren)
const SCHOON_CSS = `<style>:root{--ink:#000;--bg:#fff;--line:#000;--ok:#000}@media (prefers-color-scheme:dark){:root{--ink:#fff;--bg:#000;--line:#fff;--ok:#fff}}
body{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
.wrap{max-width:640px;padding:24px 16px 64px}
#app h1{font-size:16px;font-weight:700;line-height:1.5;letter-spacing:0;margin:0 0 40px}
#log{margin:0}.ai{font-size:16px;line-height:1.5;margin:0 0 16px;border:0;padding:0}.me{font-size:16px;font-weight:700;margin:0 0 16px auto}
.typ{display:flex;gap:8px;margin:0 0 16px}.typ input,.typ textarea{flex:1 1 auto;width:auto;min-width:0;font-size:16px;border:1px solid var(--ink);border-radius:999px;padding:14px 20px;min-height:52px}
.cta{flex:0 0 auto;font-size:16px;font-weight:700;border-radius:999px;min-height:52px;padding:0 20px}.cta.ghost{box-shadow:none;border:1px solid var(--ink)}
.pills,.btns{gap:8px;margin:0 0 24px}.pill{font-size:16px;border:1px solid var(--ink);padding:10px 16px;text-decoration:none;display:inline-flex;align-items:center}
.sub,#helpstatus,#meeruitleg{font-size:16px}.textbtn{font-size:16px}
.kaart,.net,.denk,#proef{border:1px solid var(--ink)}.row{border-bottom:1px solid var(--ink)}.kaart .rule{border-top:1px solid var(--ink)}
.assist{border-top:0;margin-top:24px;padding-top:0}button:disabled,.pill:disabled{opacity:1}input::placeholder,textarea::placeholder{color:var(--ink);opacity:1}</style>
`;
// In de browser: waarde per startpill terug naar de server (op=mwpil) en, bij getypte tekst, een passende onafhankelijke keuzehulp uit de MyWay-boom als link-pill.
const SCHOON_JS = String.raw`
const mwOp=location.pathname.startsWith('/api/sealed')?'/api/sealed?op=':'/?op=',PK='mwpil_'+D.taal;let mwPil=null;try{mwPil=JSON.parse(sessionStorage.getItem(PK)||'null')}catch(e){}
function mwPost(op,o){if(proef)return;try{const d=JSON.stringify(o);if(!(navigator.sendBeacon&&navigator.sendBeacon(mwOp+op,new Blob([d],{type:'application/json'}))))fetch(mwOp+op,{method:'POST',headers:{'content-type':'application/json'},body:d,keepalive:true})}catch(e){}}
function mwWaarde(w){if(!mwPil||w<=mwPil.w)return;const oud=mwPil.w;mwPil.w=w;try{sessionStorage.setItem(PK,JSON.stringify(mwPil))}catch(e){}mwPost('mwpil',{taal:D.taal,l:mwPil.l,w,oud})}
const mwNorm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),mwStop=new Set('the and for with best beste black friday under from that this what which where how need want looking buy kopen koop iets something een het voor met van mijn your you are have heb zoek ich und der die das fur helpt help welke waarom wanneer hoeveel zoeken nodig graag kosten prijs price goedkoop goede about would could should there their someone iemand advies vinden find cheap waar wat hoe kan ik wil ben bent heeft hebben moet maken doen'.split(' ')),mwVu={};
function mwGidsen(q){const w=mwNorm(q).split(' ').filter(x=>x.length>2&&!mwStop.has(x)&&!/^\d+$/.test(x));if(!w.length)return[];return (D.gidsen||[]).map(g=>{const l=' '+mwNorm(g[0])+' ',t=' '+mwNorm(g[1])+' ';let a=0,b=0;w.forEach(x=>{const k=' '+x.slice(0,Math.max(4,x.length-2));if(l.indexOf(k)>=0)a++;else if(x.length>=5&&t.indexOf(k)>=0)b++});return (a||b)?[2*a+b,g]:null}).filter(Boolean).sort((a,b)=>b[0]-a[0]).filter((x,i,r)=>x[0]>=r[0][0]).map(x=>x[1]).filter(g=>!mwVu[g[3]]).slice(0,2)}
let mwBed=false;const mwStap=stap;stap=function(keuze,tekst,cv){const B=D.bedrijfTak;if(B&&!sid&&!bezig&&!tekst&&Array.isArray(keuze)&&keuze.length===1&&keuze[0]===B.l){mwBedrijf(B);return}return mwStap(keuze,tekst,cv)};
function mwBedrijf(B){mwBed=true;mwPil={l:B.l,w:0};mwWaarde(1);log.append(el('div','me',B.l));log.append(el('div','ai',B.vraag));pills.replaceChildren();const a=el('a','pill',B.named[0]);a.href=B.named[1];a.dataset.anders='1';a.onclick=()=>{mwWaarde(6);mwPost('mwtik',{id:'named:open'})};pills.append(a);B.routes.forEach(r=>{const b=el('button','pill',r);b.type='button';pills.append(b)});$('nieuw').hidden=false}
const mwZet=zet;zet=async function(o){const eerste=!sid&&!o.actie;const r=await mwZet(o);try{
 if(eerste&&mwBed){mwWaarde(r&&r.klaar?6:3)}
 else if(eerste){const k=Array.isArray(o.keuze)&&o.keuze.length===1&&D.open.includes(o.keuze[0])?o.keuze[0]:'';mwPil=k?{l:k,w:0}:null;try{if(mwPil)sessionStorage.setItem(PK,JSON.stringify(mwPil));else sessionStorage.removeItem(PK)}catch(e){}mwWaarde(r&&r.klaar?6:1)}
 else if(r&&r.ok){if(o.actie==='kies')mwWaarde(20);else if(o.actie==='controle')mwWaarde(10);else if(r.klaar)mwWaarde(6);else if(!o.actie)mwWaarde(3)}
 if(o.tekst&&!o.actie){const h=mwGidsen(o.tekst);if(h.length)setTimeout(()=>{const w=el('div','pills');h.forEach(g=>{mwVu[g[3]]=1;const a=el('a','pill',D.gidsKop+': '+g[0]);a.href=g[2];a.target='_blank';a.rel='noopener';a.onclick=()=>mwPost('mwtik',{id:g[3]+':open'});w.append(a)});log.append(w)},0)}
}catch(e){}return r};
// Vraag uit een antwoordpagina (myway.chat/<taal>/<slug>, ?vraag=): meteen als eerste bericht versturen.
const mwV=new URLSearchParams(location.search).get('vraag');if(mwV&&mwV.trim()&&!sid)setTimeout(()=>stap([],mwV.trim().slice(0,300)),30);
`;
export function ingangPagina(taal, { t, open, plaats, head, zoek = null, growthScript = '', schoon = false, gidsen = null, bedrijfTak = null }) {
  if (schoon) t = { ...t, typ: SCHOON_PH[taal] || SCHOON_PH.en };
  const q={...(Q[taal]||Q.nl),diep:({nl:'Verder scherp maken',en:'Clarify further',de:'Weiter klären'})[taal],diepZin:({nl:'Help me de ontbrekende voorwaarden verder scherp te maken.',en:'Help me clarify the remaining conditions.',de:'Helfen Sie mir, die offenen Bedingungen zu klären.'})[taal]};
  const proef = zoek?.get('proef') === '1';
  const zakelijk = zoek?.get('voor') === 'bedrijf';
  const bedrijf = !zakelijk ? null : taal === 'nl' ? {
    titel:'Wat zoekt of levert je bedrijf?', lead:'Maak een inkoopvraag of aanbod met precies de voorwaarden die ertoe doen.',
    pills:['Ik zoek een leverancier','Ik heb productiecapaciteit','Ik zoek een specialist','Ik lever producten of diensten']
  } : {
    titel:'What does your business need or supply?', lead:'Build a buying brief or supplier offer with the terms that matter.',
    pills:['I need a supplier','I have spare capacity','I need a specialist','I supply products or services']
  };
  const bron = zakelijk && {
    localBusiness:zoek.get('gebied')==='local', campaign:zoek.get('campaignid'), creative:zoek.get('creativeid'),
    click:zoek.get('clickid'), utm:[zoek.get('utm_source'),zoek.get('utm_campaign')].filter(Boolean).join('/')
  };
  const ingang = bron ? kiesAdvertentieIngang(bron, taal, lokaleThemas, proef ? zoek.get('ingang') : '') : null;
  const specifiek = ingang?.arm === 'advertentie' ? {
    titel:ingang.vraag.vraag, pills:ingang.vraag.pills,
    lead:ingang.aanbod ? 'Build a private offer you can edit before sharing.' : 'Build a private request you can edit before sharing.'
  } : null;
  const begin = specifiek || bedrijf || {titel:t.titel, lead:q.lead, vb:q.vb, pills:open};
  const info = {nl:{plakPh:'Plak of typ je bericht',origineel:'Je oorspronkelijke bericht',delen:'Deel met passende ontvangers',prive:'Alleen privé bewaren',ontvang:'Toon passende berichten op mijn statuskaart',keuze:'Kies zelf wat er met je bericht gebeurt. Er gaat geen mail of publicatie uit; alleen wie zelf koos voor updates ziet het op zijn privé-statuskaart.',gedeeld:'Je bericht is bewaard en gedeeld met § passende ontvangers.',geenOntvanger:'Je bericht is bewaard. Er is nog geen passende ontvanger; komt er een met een passende ontvangstkeuze, dan ziet die het op zijn statuskaart.',privé:'Je bericht is privé bewaard en wordt met niemand gedeeld.',updates:'Je updatewens staat. Passende berichten verschijnen op je privé-statuskaart.',waarom:'Waarom passend'},
 en:{plakPh:'Paste or type your message',origineel:'Your original message',delen:'Share with matching recipients',prive:'Keep it private',ontvang:'Show matching messages on my status card',keuze:'You choose what happens to your message. Nothing is emailed or published; only people who chose to receive updates see it on their private status card.',gedeeld:'Your message is saved and shared with § matching recipients.',geenOntvanger:'Your message is saved. There is no matching recipient yet; when one with a matching opt-in appears, they will see it on their status card.',privé:'Your message is saved privately and not shared with anyone.',updates:'Your update request is saved. Matching messages will appear on your private status card.',waarom:'Why it matches'},
 de:{plakPh:'Nachricht einfügen oder schreiben',origineel:'Ihre ursprüngliche Nachricht',delen:'Mit passenden Empfängern teilen',prive:'Nur privat speichern',ontvang:'Passende Nachrichten auf meiner Statuskarte zeigen',keuze:'Sie entscheiden, was mit Ihrer Nachricht passiert. Es wird nichts gemailt oder veröffentlicht; nur wer Updates gewählt hat, sieht sie auf seiner privaten Statuskarte.',gedeeld:'Ihre Nachricht ist gespeichert und mit § passenden Empfängern geteilt.',geenOntvanger:'Ihre Nachricht ist gespeichert. Noch gibt es keinen passenden Empfänger; sobald einer mit passender Auswahl dazukommt, sieht er sie auf seiner Statuskarte.',privé:'Ihre Nachricht ist privat gespeichert und wird mit niemandem geteilt.',updates:'Ihr Update-Wunsch ist gespeichert. Passende Nachrichten erscheinen auf Ihrer privaten Statuskarte.',waarom:'Warum passend'}}[taal];
  const data = { info, taal, t, q, open:begin.pills, bedrijf, arm:ingang?.arm, specifiek, uitzet: t.uitzet('§'), borg: t.borgUitleg('§'), beide: t.beide('§'), net: t.net(2), schoon, bedrijfTak: schoon ? bedrijfTak : null, gidsen: schoon ? (gidsen || []) : null, gidsKop: SCHOON_GIDS[taal] || SCHOON_GIDS.en };
  const localCityLinks = taal === 'en' ? '<a hidden id="localbrief-cambridge" class="textbtn" href="/en/start?voor=bedrijf&amp;gebied=local&amp;utm_source=myway&amp;utm_campaign=local-buyers&amp;city=cambridge-uk">Request a quote in Cambridge, UK</a><a hidden id="localbrief-ann-arbor" class="textbtn" href="/en/start?voor=bedrijf&amp;gebied=local&amp;utm_source=myway&amp;utm_campaign=local-buyers&amp;city=ann-arbor-mi">Request a quote in Ann Arbor, MI</a>' : '';
  return head + `<style>[hidden]{display:none!important}.sub{font-size:15px;margin:4px 0 10px}.textbtn{border:0;background:transparent;padding:8px 0;min-height:44px;text-decoration:underline;cursor:pointer}.assist{display:flex;gap:20px;flex-wrap:wrap;border-top:1px solid var(--line);margin-top:18px;padding-top:8px}.feedback{display:flex;align-items:center;gap:16px}.feedback button{border:0;background:transparent;text-decoration:underline;min-height:44px;padding:4px}details.sub summary{cursor:pointer;min-height:32px}button:disabled{opacity:.6;cursor:wait}#helpstatus{white-space:pre-wrap}#proef{border:1px solid var(--ink);padding:8px 12px;border-radius:10px}input[type=email]{width:100%}
.wrap{max-width:800px;padding-inline:clamp(20px,5vw,40px)}
#log{margin-top:28px}.ai{border:0;padding:0;font-size:clamp(20px,3vw,26px);line-height:1.35;margin:22px 0;overflow-wrap:anywhere}
.me,.denk,.ctx,#proef{border-radius:999px}.me{padding:10px 22px;overflow-wrap:anywhere}
.pills,.btns{gap:12px;margin:20px 0 26px}.pill{padding:10px 18px}
.typ{gap:12px}.assist{margin-top:32px}.assist:has(button:not([hidden])){padding-top:14px}.assist:not(:has(button:not([hidden]),a:not([hidden]))){display:none}
#proef{width:fit-content}</style>
${schoon ? SCHOON_CSS + `<main id="app" class="mw"><h1>MyWay</h1><p id="proef" class="sub"${proef ? '':' hidden'}>${proef ? esc(q.proef) : ''}</p><div id="log" aria-live="polite"></div><form class="typ" id="typ"><input id="tekst" type="text" autocomplete="off" placeholder="${esc(t.typ)}" aria-label="${esc(t.typ)}"><button class="cta" id="stuur" type="submit">${esc(t.stuur)}</button></form><div class="pills" id="pills">${begin.pills.map(p=>`<button type="button" class="pill" aria-pressed="false">${esc(p)}</button>`).join('')}</div><p id="meeruitleg" class="sub" hidden></p><div id="eind"></div><div class="assist"><div hidden><a id="localbrief-entry" href="#"></a><a id="invite" href="#"></a></div>${localCityLinks}<button id="help" class="textbtn" type="button" hidden>${esc(Q[taal]?.hulp || Q.nl.hulp)}</button><button id="nieuw" class="textbtn" type="button" hidden>${esc(Q[taal]?.nieuw || Q.nl.nieuw)}</button></div><p id="helpstatus" class="sub" role="status"></p></main></div>` : `<main id="app">${plaats ? `<span class="ctx">${esc(plaats)} · ${esc(t.ongeveer)}</span>` : ''}<h1>${esc(begin.titel)}</h1><p>${esc(begin.lead)}</p>${begin.vb ? `<p class="sub" id="voorbeeld">${esc(begin.vb)}</p>` : ''}
<p id="proef" class="sub"${proef ? '':' hidden'}>${proef ? esc(q.proef) : ''}</p>
<div id="log" aria-live="polite"></div><div class="pills" id="pills">${begin.pills.map(p=>`<button type="button" class="pill" aria-pressed="false">${esc(p)}</button>`).join('')}${specifiek?'<button type="button" class="pill" data-anders="1">Something else</button>':''}</div><p id="meeruitleg" class="sub" hidden></p>
<form class="typ" id="typ"><input id="tekst" type="text" autocomplete="off" placeholder="${esc(t.typ)}" aria-label="${esc(t.typ)}"><button class="cta" id="stuur" type="submit">${esc(t.stuur)}</button></form><div id="eind"></div>
<div class="assist"><a hidden id="localbrief-entry" class="textbtn" href="/en/start?voor=bedrijf&amp;gebied=local&amp;utm_source=myway&amp;utm_campaign=local-buyers">Buying for a business in Cambridge, UK or Ann Arbor? Start a local request.</a>${localCityLinks}<a id="invite" class="textbtn" hidden href="mailto:?subject=MyWay&amp;body=${encodeURIComponent('https://sealedintent.com/'+taal+'/start?utm_source=referral&utm_campaign=myway-invite')}">${esc(({nl:'Nodig iemand uit voor MyWay',en:'Invite someone to try MyWay',de:'Jemanden zu MyWay einladen'})[taal])}</a><button id="help" class="textbtn" type="button" hidden>${esc(Q[taal]?.hulp || Q.nl.hulp)}</button><button id="nieuw" class="textbtn" type="button" hidden>${esc(Q[taal]?.nieuw || Q.nl.nieuw)}</button></div><p id="helpstatus" class="sub" role="status"></p></main></div>`}
<script>` + 'const D=' + JSON.stringify(data).replace(/</g, '\u003c') + ';' + String.raw`
(function(){const T=D.t,Q=D.q,$=i=>document.getElementById(i),log=$('log'),pills=$('pills');
const proef=new URLSearchParams(location.search).get('proef')==='1',key='gw2_'+D.taal+(new URLSearchParams(location.search).get('voor')==='bedrijf'?'_b2b':''),api=location.pathname.startsWith('/api/sealed')?'/api/sealed?op=gw':'/?op=gw';let sid='',meer=false,bezig=false,huidig=null,bevestigd=false,poller=null,hulpNr=0;
try{if(!proef)sid=sessionStorage.getItem(key)||''}catch(e){}if(proef){$('proef').hidden=false;$('proef').textContent=Q.proef}
function el(tag,cls,tekst){const x=document.createElement(tag);if(cls)x.className=cls;if(tekst!=null)x.textContent=tekst;return x}
function knop(parent,tekst,fn,cls='cta ghost'){const b=el('button',cls,tekst);b.type='button';b.onclick=fn;parent.append(b);return b}
const arm=sid?'':D.arm||'';let andereStart=false;
function ctx(){let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch(e){}const q=new URLSearchParams(location.search);return{ingang:arm,andereStart,proefArm:proef?q.get('ingang')||'':'',intakeArm:proef?q.get('blindevlek')||'':'',cityHint:q.get('city')||'',localBusiness:q.get('voor')==='bedrijf'&&q.get('gebied')==='local',creative:q.get('creativeid')||'',campaign:q.get('campaignid')||'',zone:q.get('zoneid')||'',click:q.get('clickid')||'',tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'',lang:navigator.language||'',ref,utm:[q.get('utm_source'),q.get('utm_campaign')].filter(Boolean).join('/')}}
async function zet(o){const r=await fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sid,taal:D.taal,...o})});if(!r.ok)throw Error(T.fout);const j=await r.json();return j}
function bewaarSid(){if(proef)return;try{if(sid)sessionStorage.setItem(key,sid);else sessionStorage.removeItem(key)}catch(e){}}
${schoon ? SCHOON_JS : ''}
const lokaleBron=ctx();
if(!proef && lokaleBron.utm==='propeller/localbrief' && lokaleBron.localBusiness && lokaleBron.click && !navigator.webdriver){
  const zichtbaar=()=>{if(document.visibilityState!=='visible')return;document.removeEventListener('visibilitychange',zichtbaar);zet({actie:'lokale_landing',ctx:lokaleBron}).catch(()=>{});};
  document.addEventListener('visibilitychange',zichtbaar);requestAnimationFrame(zichtbaar);
}
function wachten(aan){bezig=aan;$('stuur').disabled=aan;$('help').disabled=aan;pills.querySelectorAll('button').forEach(b=>b.disabled=aan)}
function toonPills(lijst,m){pills.replaceChildren();meer=!!m;$('meeruitleg').hidden=!meer;$('meeruitleg').textContent=meer?Q.kies:'';(lijst||[]).forEach(p=>{const b=el('button','pill',p);b.type='button';b.setAttribute('aria-pressed','false');pills.append(b)});if(lijst===D.open && arm==='advertentie' && !andereStart){
 const anders=knop(pills,'Something else',()=>{andereStart=true;zakelijkeStart();$('tekst').focus()},'pill');
 anders.dataset.anders='1';
}if(meer){const b=knop(pills,T.klaarKnop,()=>{const v=[...pills.querySelectorAll('.pill[aria-pressed=true]')].map(b=>b.textContent);if(v.length)stap(v,'')});b.id='meerklaar'}}
pills.addEventListener('click',e=>{const b=e.target.closest('.pill');if(!b||bezig||b.dataset.anders)return;if(meer)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');else stap([b.textContent],'')});
$('typ').onsubmit=e=>{e.preventDefault();const tekst=$('tekst').value.trim();if(tekst&&!bezig)stap([],tekst)};
function bericht(r){const tekst=[r.vraag ? '' : r.zeg,r.let_op,r.vraag].filter(Boolean).join('\n\n');if(tekst)log.append(el('div','ai',tekst));}
function toonOpener(r){
  document.getElementById('eigen-opener')?.remove();
  if(!r.opener)return;
  const labels={nl:['Je openingszin','Kopieer zin','Gekopieerd'],en:['Your opening line','Copy line','Copied'],de:['Dein Gesprächseinstieg','Satz kopieren','Kopiert']}[D.taal];
  const box=el('div','kaart');box.id='eigen-opener';
  const line=el('p',null,r.opener),copy=el('button','pill',labels[1]);copy.type='button';
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(line.textContent);copy.textContent=labels[2];await zet({actie:'openergebruik',signaal:'gekopieerd'})}catch{const range=document.createRange();range.selectNodeContents(line);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)}};
  box.append(el('strong',null,labels[0]),line,copy);const last=log.lastElementChild;if(last)log.insertBefore(box,last);else log.append(box);
  const observe=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observe.disconnect();zet({actie:'openergebruik',signaal:'zichtbaar'}).catch(()=>{})}});observe.observe(box);
}
function toonConcept(r){
  const oud=$('vroeg-concept');
  if(oud && r.concept && oud.dataset.versie===r.concept.versie)return;
  if(oud){const bediening=oud.querySelector('[data-edit]');if(bediening)bediening.hidden=true;oud.removeAttribute('id')}
  if(!r.concept)return;
  const verzen=log.querySelectorAll('.me'),laatste=verzen[verzen.length-1];if(!laatste)return;
  const w={nl:['Je concept','Bewerk','Bewaar wijziging','Annuleer'],en:['Your draft','Edit','Save change','Cancel'],de:['Dein Entwurf','Bearbeiten','Änderung speichern','Abbrechen']}[D.taal];
  const box=el('div','kaart'),regel=el('p',null,r.concept.tekst),acties=el('div','btns'),invoer=el('textarea');box.id='vroeg-concept';box.dataset.versie=r.concept.versie;acties.dataset.edit='1';
  invoer.rows=3;invoer.maxLength=4000;invoer.value=r.concept.tekst;invoer.style.cssText='box-sizing:border-box;width:100%;padding:12px;font:inherit';invoer.setAttribute('aria-label',w[0]);invoer.hidden=true;
  const edit=knop(acties,w[1],()=>{invoer.hidden=false;regel.hidden=true;edit.hidden=true;opslaan.hidden=false;annuleer.hidden=false;invoer.focus()},'pill');
  const opslaan=knop(acties,w[2],()=>{const zin=invoer.value.trim();if(zin)stap([],zin,r.concept.versie)},'pill');
  const annuleer=knop(acties,w[3],()=>{invoer.value=r.concept.tekst;invoer.hidden=true;regel.hidden=false;edit.hidden=false;opslaan.hidden=true;annuleer.hidden=true},'textbtn');
  opslaan.hidden=true;annuleer.hidden=true;box.append(el('strong',null,w[0]),regel,invoer,acties);laatste.replaceWith(box);
  if('IntersectionObserver' in window){const seen=new IntersectionObserver(g=>{if(g.some(e=>e.isIntersecting)){seen.disconnect();zet({actie:'conceptgezien',versie:r.concept.versie}).catch(()=>{})}});seen.observe(box)}
}
function pasToe(r){$('localbrief-entry').hidden=true;for(const id of ['localbrief-cambridge','localbrief-ann-arbor']){const cityLink=$(id);if(cityLink)cityLink.hidden=true;}$('invite').hidden=proef || !r.klaar;if(r.labels)Object.assign(Q.veld,r.labels);huidig=r;sid=r.sid;bewaarSid();toonOpener(r);toonConcept(r);$('help').hidden=false;$('nieuw').hidden=false;$('eind').replaceChildren();if(r.klaar){pills.replaceChildren();$('meeruitleg').hidden=true;$('typ').hidden=true;kaart()}else{$('typ').hidden=false;plakVeld(!!r.plak);toonPills(r.pills,r.meer);if(r.plak)$('tekst').focus()}}
function plakVeld(aan){$('typ').style.flexWrap=aan?'wrap':'';$('stuur').style.alignSelf=aan?'flex-start':'';const oud=$('tekst'),isVak=oud.tagName==='TEXTAREA';if(aan===isVak){oud.placeholder=aan?D.info.plakPh:T.typ;return}const nw=document.createElement(aan?'textarea':'input');nw.id='tekst';if(aan){nw.rows=5;nw.maxLength=4000;nw.style.cssText='box-sizing:border-box;width:100%;padding:12px;font:inherit;border-radius:20px';nw.placeholder=D.info.plakPh}else{nw.type='text';nw.autocomplete='off';nw.placeholder=T.typ}nw.setAttribute('aria-label',aan?D.info.plakPh:T.typ);nw.value=oud.value;oud.replaceWith(nw)}
async function stap(keuze,tekst,conceptVan){if(bezig)return;wachten(true);const me=el('div','me',keuze.concat(tekst?[tekst]:[]).join(', '));log.append(me);const d=el('div','denk',T.denk+' …');log.append(d);const vorige=huidig;$('eind').replaceChildren();pills.replaceChildren();
try{const LP=window.__LP,lpT=!sid&&LP&&LP.vraag?(LP.vraag+(tekst?' '+tekst:'')):tekst,lpC=ctx();if(LP&&LP.k){lpC.ref='myway.chat/'+LP.k;if(!lpC.utm)lpC.utm='antwoord/'+LP.k}const r=await zet({keuze,tekst:lpT,conceptVan,ctx:lpC,open:sid?[]:D.open,proef});if(!r.ok)throw Error();$('tekst').value='';bevestigd=false;if(r.herzienStappen){log.replaceChildren();r.herzienStappen.slice(0,-1).forEach(x=>log.append(el('div',x.wie==='bezoeker'?'me':'ai',x.zei)))}bericht(r);pasToe(r);(document.getElementById('vroeg-concept')||log.lastElementChild)?.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){me.remove();log.append(el('div','ai',T.fout));if(vorige){if(conceptVan){toonPills(vorige.pills,vorige.meer)}else pasToe(vorige)}else toonPills(D.open,false);if(tekst&&!conceptVan)$('tekst').value=tekst}finally{d.remove();wachten(false)}}
function rij(dl,k,v){if(!v)return;const r=el('div','row');r.append(el('dt',null,k),el('dd',null,v));dl.append(r)}
function wijzigen(){if(bezig)return;bevestigd=false;$('eind').replaceChildren();$('typ').hidden=false;$('tekst').placeholder=Q.wijzigPh;$('tekst').focus()}
function kaart(){const e=$('eind'),k=huidig.kaart||{},q=huidig.kwaliteit||{};e.replaceChildren();const c=el('div','kaart'),bar=el('div','bar');bar.append(el('span',null,bevestigd?T.kaart:Q.concept),el('span',null,T.anoniem));c.append(bar);const dl=el('dl');rij(dl,Q.veld.situatie,k.situatie);rij(dl,Q.veld.doel,k.doel);['zoekt','biedt','waar','wanneer','budget','mits','niet'].forEach(f=>{if(!(huidig.info&&f==='biedt'))rij(dl,T.rijen[f],k[f])});if(Array.isArray(k.criteria))k.criteria.forEach(c=>rij(dl,c.label,c.waarde||(c.onbekend?Q.onbekend:'')));if(k.partijen&&k.partijen.length&&!huidig.info)rij(dl,T.rijen.partijen,k.partijen.join(', '));if(q.onbekend&&q.onbekend.length)rij(dl,Q.onbekend,q.onbekend.map(x=>Q.veld[x]||x).join(', '));if(q.mist&&q.mist.length)rij(dl,Q.onbekend,q.mist.map(x=>Q.veld[x]||x).join(', '));if(huidig.info&&huidig.info.origineel&&huidig.info.soort==='delen'){const o=el('div','sub');o.style.padding='12px 16px 0';o.append(el('strong',null,D.info.origineel));const p=el('p',null,huidig.info.origineel);p.style.whiteSpace='pre-wrap';o.append(p);c.append(o)}c.append(dl,el('div','rule',T.regel));e.append(c);
if(!bevestigd){const bs=el('div','btns');if(q.gereed)knop(bs,Q.klopt,async()=>{if(bezig)return;wachten(true);try{const r=await zet({actie:'controle'});if(!r.ok)throw Error();bevestigd=true;kaart()}catch(e){log.append(el('div','ai',T.fout))}finally{wachten(false)}},'cta');else e.append(el('p',null,Q.onvolledig));if(!q.gereed)knop(bs,Q.diep,async()=>{if(bezig)return;wachten(true);try{const r=await zet({actie:'verdiep'});if(!r.ok)throw Error();wachten(false);$('typ').hidden=false;await stap([],Q.diepZin)}catch(e){log.append(el('div','ai',T.fout));wachten(false)}},'cta');knop(bs,Q.wijzig,wijzigen);e.append(bs);return}
knop(e,Q.wijzig,wijzigen,'textbtn');if(huidig.bedrijf){const v=el('div','ai',D.beide.replace('§',huidig.bedrijf)),bs=el('div','btns');e.append(v,bs);[T.ja,T.nee].forEach((x,i)=>knop(bs,x,async()=>{try{const j=await zet({actie:'beide',ja:i===0});if(!j.ok)throw Error();v.remove();bs.remove()}catch(e){log.append(el('div','ai',T.fout))}}))}
if(huidig.info){const I=D.info,upd=huidig.info.soort==='updates';e.append(el('p',null,I.keuze));const bs=el('div','btns');e.append(bs);const u=knop(bs,upd?I.ontvang:I.delen,()=>kiesInfo('uitzetten'),'cta'),s=knop(bs,I.prive,()=>kiesInfo('staan'));
async function kiesInfo(w){u.disabled=s.disabled=true;try{const r=await zet({actie:'kies',keuze:w});if(!r.ok)throw Error();e.replaceChildren();const n=(r.info&&r.info.geleverd)||0;e.append(el('div','ai',w!=='uitzetten'?I.privé:upd?I.updates:n?I.gedeeld.replace('§',n):I.geenOntvanger));if(r.info&&r.info.redenen&&r.info.redenen.length&&w==='uitzetten')e.append(el('p','sub',I.waarom+': '+r.info.redenen.join(' | ')));const a=el('a',null,T.statusLink);a.href=r.link;e.append(a,el('p',null,T.bewaar));$('help').hidden=true;sid='';bewaarSid();if(poller)clearInterval(poller)}catch(x){log.append(el('div','ai',T.fout));u.disabled=s.disabled=false}}
return}
e.append(el('p',null,T.mail));const m=el('input','site');m.type='email';m.autocomplete='email';m.placeholder=T.mailPh;m.setAttribute('aria-label',T.mail);e.append(m,el('p','sub',T.mailUitleg));const bs=el('div','btns');e.append(bs);const u=knop(bs,huidig.borg?D.uitzet.replace('§',huidig.borg):T.uitzetH,()=>kies('uitzetten'),'cta'),s=knop(bs,T.staan,()=>kies('staan'));if(huidig.borg)e.append(el('p','sub',D.borg.replace('§',huidig.borg)));
async function kies(w){u.disabled=s.disabled=true;try{const r=await zet({actie:'kies',keuze:w,mail:m.value.trim()});if(!r.ok)throw Error();e.replaceChildren();if(r.netwerk>0)e.append(el('div','net',D.net.replace(/^2/,r.netwerk)));e.append(el('div','ai',w==='uitzetten'?T.klaarUitzet:T.klaarStaan));if(!proef)uitnodigen(e,r.link);const a=el('a',null,T.statusLink);a.href=r.link;e.append(a,el('p',null,T.bewaar));$('help').hidden=true;sid='';bewaarSid();if(poller)clearInterval(poller)}catch(e){log.append(el('div','ai',T.fout));u.disabled=s.disabled=false}}}
function uitnodigen(parent,beheerlink){
  const copy={nl:['Nodig iemand uit om te reageren','Kopieer de reactielink','Link gekopieerd'],en:['Invite someone to reply','Copy reply link','Link copied'],de:['Zur Antwort einladen','Antwortlink kopieren','Link kopiert']}[D.taal];
  const btn=knop(parent,copy[0],async()=>{
    btn.disabled=true;
    try {
      const bron=new URL(beheerlink,location.origin);
      const res=await fetch('/?op=gwagent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({actie:'uitnodiging',i:bron.searchParams.get('i'),s:bron.searchParams.get('s')})});
      const data=await res.json();if(!res.ok||!data.ok)throw Error();
      const delen=new URL(data.link);delen.searchParams.set('reply','1');
      const link=el('input','site');link.readOnly=true;link.value=delen.href;link.setAttribute('aria-label',copy[1]);parent.append(link);
      btn.textContent=copy[1];btn.onclick=async()=>{try{await navigator.clipboard.writeText(link.value);btn.textContent=copy[2]}catch{link.focus();link.select()}};
    }catch{parent.append(el('p','sub',T.fout))}finally{btn.disabled=false}
  },'cta');
}
function hulpToon(h){if(!h)return;if(h.status==='wacht')$('helpstatus').textContent=Q.hulpWacht;if(h.antwoord&&h.nr>hulpNr){hulpNr=h.nr;log.append(el('div','ai',Q.hulpBeantwoord+':\n'+h.antwoord));$('helpstatus').textContent=''}if(h.status==='afgerond'&&poller){clearInterval(poller);poller=null}}
function poll(){if(poller)return;poller=setInterval(async()=>{if(document.visibilityState!=='visible'||!sid)return;try{const r=await zet({actie:'hulpstand'});if(r.ok)hulpToon(r.hulp)}catch(e){}},15000)}
$('help').onclick=async()=>{if(!sid||bezig)return;try{const r=await zet({actie:'hulp'});if(!r.ok)throw Error();hulpToon(r.hulp);poll()}catch(e){$('helpstatus').textContent=T.fout}};
$('nieuw').onclick=()=>{sid='';bewaarSid();location.reload()};
function toonLokaleOproep(){
  if(D.taal!=='en'||sid||proef||bezig||new URLSearchParams(location.search).get('gebied')==='local')return;
  const link=$('localbrief-entry'),nu=Date.now();
  const begin=Date.parse('2026-11-30T04:00:00Z'),cambridge=Date.parse('2026-11-30T09:00:00Z'),annArbor=Date.parse('2026-11-30T14:00:00Z'),eind=Date.parse('2026-12-01T04:00:00Z');
  const basis='/en/start?voor=bedrijf&gebied=local&utm_source=myway&utm_campaign=local-buyers';
  const cityLinks=[$('localbrief-cambridge'),$('localbrief-ann-arbor')].filter(Boolean);
  if(nu>=eind&&cityLinks.length){
    for(const cityLink of cityLinks)cityLink.hidden=false;
    return;
  }
  let stad='',naam='';
  link.hidden=false;
  if(nu>=begin&&nu<eind){
    const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
    const amerika=zone.startsWith('America/')||zone.startsWith('US/');
    if(nu<cambridge||(nu<annArbor&&amerika))link.hidden=true;
    else if(zone==='Europe/London'||nu<annArbor){stad='cambridge-uk';naam='Cambridge, UK';}
    else if(['America/Detroit','America/New_York','US/Eastern','US/Michigan'].includes(zone)){stad='ann-arbor-mi';naam='Ann Arbor, Michigan';}
  }
  link.href=basis+(stad?'&city='+stad:'');
  link.textContent=naam?'Need a quote for delivery in '+naam+'? Write your request.':'Buying for a business in Cambridge, UK or Ann Arbor? Start a local request.';
  const volgende=[begin,cambridge,annArbor,eind].find(t=>t>nu);
  if(volgende&&volgende-nu<86400000)setTimeout(toonLokaleOproep,volgende-nu+50);
}
toonLokaleOproep();
function zakelijkeStart(){
 const opening=arm==='advertentie' && !andereStart ? D.specifiek : D.bedrijf;
 document.querySelector('h1').textContent=opening.titel;
 document.querySelector('#app h1 + p').textContent=opening.lead;
 D.open=opening.pills;
 toonPills(D.open,false);
}
if(D.bedrijf)zakelijkeStart();
if(sid){wachten(true);zet({actie:'hervat'}).then(r=>{if(!r.ok)throw Error();(r.stappen||[]).forEach(x=>{const z=el('div',x.wie==='bezoeker'?'me':'ai',(x.wie==='Henkjan'?'Henkjan: ':'')+x.zei);log.append(z)});bevestigd=!!r.bevestigd;if(r.bewaard){$('pills').replaceChildren();$('typ').hidden=true;const a=el('a',null,T.statusLink);a.href=r.bewaard;$('eind').append(a)}else pasToe(r);if(r.hulp){hulpNr=r.hulp.nr||0;hulpToon(r.hulp);poll()}}).catch(()=>{sid='';bewaarSid();toonPills(D.open,false)}).finally(()=>wachten(false))}
})();` + '</script>' + growthScript + '</body></html>';
}

