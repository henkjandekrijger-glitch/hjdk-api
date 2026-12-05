import { maakAanwijzen } from './aanwijzen.js';
import { doelOordeel, kalenderExtern } from './doel-oordeel.js';
import { onoWerkstand, vergelijkOnowerk } from './ono-volgorde.js';
import { maakDoeloHtml } from './doelo-view.js';
import { maakOnOBord, onoRaming } from './ono-bord.js';
import { maakVandaag } from './regie-vandaag.js';
import { kanalenKaartHtml } from './kanalen-kaart.js';
import { verkeerOverzichtHtml } from './verkeer-overzicht.js';
import { capaciteitHtml } from './capaciteit.js';
import { capacityMeasurementHtml, capacityMeasurementPayload } from './capacity-measurement-form.js';
import { renderInstructies } from './instructies-weergave.js';
import { bezigStand } from './bezig.js';
import { todayinOverviewBlock } from './todayin-overview-client.js';
export const EXECUTIVE_SCRIPT = 'var capacityMeasurementHtml='+capacityMeasurementHtml.toString()+';var capacityMeasurementPayload='+capacityMeasurementPayload.toString()+';var todayinOverviewBlock='+todayinOverviewBlock.toString()+';var bezigStand='+bezigStand.toString()+';var renderInstructies='+renderInstructies.toString()+';var maakAanwijzen='+maakAanwijzen.toString()+';var doelOordeel='+doelOordeel.toString()+';var kalenderExtern='+kalenderExtern.toString()+';var onoWerkstand='+onoWerkstand.toString()+';var vergelijkOnowerk='+vergelijkOnowerk.toString()+';var maakDoeloHtml=' + maakDoeloHtml.toString() + ';var doeloHtml=maakDoeloHtml;var onoRaming='+onoRaming.toString()+';var maakVandaag='+maakVandaag.toString()+';var kanalenKaartHtml='+kanalenKaartHtml.toString()+';var verkeerOverzichtHtml='+verkeerOverzichtHtml.toString()+';var capaciteitHtml='+capaciteitHtml.toString()+';var maakOnOBord='+maakOnOBord.toString()+';(' + executiveMain.toString() + ')();';

function executiveMain(){
'use strict';
var chatStart=Date.now()-60000;
var query=typeof location==='undefined'?null:new URLSearchParams(location.search);
var S=JSON.parse(document.getElementById('exec-state').textContent),D=document,C=D.getElementById('conversation'),status=D.getElementById('status'),mode=query&&['afspraak','tijdlijn','facilitair','gesprek','vandaag'].includes(query.get('regieview'))?query.get('regieview'):'gesprek',selected=query&&query.get('project')||S.geheugen.focus||'',skip=new Set(),busy=false,reply='',antwoordOp=null,zichtbareVraag=null,itemStatus={},doeloDraft={outputFactor:1,lekFactor:1},uxSeen=new Set(),outputDrafts={};
var onoPeriode=query?.get('periode')||'', openVoorstel=null;
function el(t,v,c){var n=D.createElement(t);if(v!=null)n.textContent=v;if(c)n.className=c;return n}
function p(n,t,c){if(t)n.appendChild(el('p',t,c))}
function actions(n){var a=el('div',null,'actions');n.appendChild(a);return a}
// Henkjan 3 dec 2026: "pills met hele verhalen erin?": een pill is hooguit 3 tot 4 woorden (26 tekens) op een woordgrens, nooit een zin; de volle tekst staat in de tooltip en gaat bij een tik mee
function pillLabel(t){t=String(t==null?'':t).replace(/\s+/g,' ').trim();if(t.length===24&&/[A-Za-zÀ-ÿ]$/.test(t)&&t.lastIndexOf(' ')>6)t=t.slice(0,t.lastIndexOf(' '));if(t.length<=26)return t;var k=t.split(/[.:;(–]/)[0].trim();if(k.length>=3&&k.length<=26)return k;var d=k.length>=3?k:t;d=d.slice(0,27);var i=d.lastIndexOf(' ');d=i>6?d.slice(0,i):d.slice(0,26);for(var z=0;z<4&&/\s(de|het|een|en|of|op|in|je|jouw|van|voor|met|naar|te|aan|om|bij|dan)$/i.test(d);z++)d=d.replace(/\s+\S+$/,'');return d.replace(/[,]$/,'')+' …'}
function button(n,t,f,yes){var lab=pillLabel(t),b=el('button',lab,yes?'choice primary':'choice');b.type='button';if(lab!==String(t||'').trim())b.title=String(t);b.onclick=f;n.appendChild(b);return b}
function link(n,t,url){if(!/^https:\/\//.test(url||''))return;var a=el('a',t,'choice');a.href=url;a.target='_blank';a.rel='noopener';n.appendChild(a)}
function bubble(t,who,beeld,selecties){var b=el('div',null,who==='jij'?'me':'ai');var m=/\s*\|\s*Screenshot:\s*(https:\/\/\S+)\s*$/.exec(t||'');if(m){t=t.slice(0,m.index);beeld=beeld||m[1]}if(t&&t!=='Zie screenshot.')p(b,t);if(beeld)toonBeeld(b,beeld);if(selecties&&aanwijs)aanwijs.berichtContext(b,selecties);C.appendChild(b);return b}
// Henkjan 2 dec 2026: "Als ik screen shot stuur dan deze meteen laten zien en niet met een link"
function toonBeeld(b,u){if(!/^(?:data:image\/jpeg;base64,|https:\/\/hjdk-api-henq\.vercel\.app\/api\/mm\/dashboard\?vorm=beeld&id=[a-f0-9]+$)/.test(u||''))return;var i=D.createElement('img');i.src=u.replace(/^https:\/\/hjdk-api-henq\.vercel\.app/,'');i.alt='Jouw screenshot';i.className='chatbeeld';i.loading='lazy';b.appendChild(i)}
function section(t,v){var b=el('div',null,'ai');if(t)b.appendChild(el('h2',t));p(b,v);C.appendChild(b);return b}
function project(id){return S.projecten.find(function(p){return p.id===id})}
function kortW(x,n){x=String(x||'').replace(/\s+/g,' ').trim();if(x.length<=n)return x;var c=x.slice(0,n),i=c.lastIndexOf(' ');return (i>n*0.6?c.slice(0,i):c)+'…'}
var WIE={'claude-1':'Claude 1','claude-2':'Claude 2',chatgpt:'ChatGPT',codex:'Codex',chat:'Chat'};
function uur(t){var n=Date.parse(t||'');return Number.isFinite(n)?new Date(n).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit',timeZone:'America/Curacao'}):''}
// Henkjan 1 dec 2026: "Als ik naar project ga moet ik meteen exacte status zien"
// Henkjan 1 dec 2026: "Als ik naar project ga moet ik meteen exacte status zien" en "Onleesbare BLOB": korte regels, één zin per regel
function heel(x,n){return kortW(String(x||'').replace(/\s+/g,' ').trim(),n||240)} // hele tekst, niet alleen de eerste zin (de aanbeveling stond vaak in zin twee)
function eersteZin(x,n){x=String(x||'').replace(/\s+/g,' ').trim().replace(/^([A-ZÀ-Ý]{4,})(:|\s)/,function(_,w,t){return w[0]+w.slice(1).toLowerCase()+t});var m=x.match(/^.{12,}?[.;](\s|$)/);return kortW(m?m[0].replace(/[.;]\s*$/,''):x,n||90)}
function groep(id){var pr=project(id);return pr&&pr.onderdelen?pr.onderdelen.map(function(o){return o.id}):[id]}
function rij(n,k,t){if(!t)return;var q=el('p');q.appendChild(el('strong',k));q.appendChild(el('span',' '+t));n.appendChild(q)}
// Henkjan 3 dec 2026: werkfases met aantallen onder de projecttitel; één fase tegelijk en nogmaals kiezen geeft het projectoverzicht.
function kaartPill(x){return x==='distributie'||x==='omzet'} // ook nodig in pick() (stond alleen lokaal in de pillklik)
var FASEN=['Voorstel','Bezig','Ligt stil','Geleverd','Gemeten','Geleerd'],faseSel=new Set(),projSel=new Set(),herOpen='';
// Henkjan 3 dec 2026: "start vervalt en bezig moet harde progressie hebben" (voorbeeld https://claude.ai/artifact/C9gw774DCoY1tvECutYiv1):
// een startsein is meteen Bezig; de stand komt uit de taak erachter (bezigStand in lib/bezig.js). Klaar = Geleverd, eigen controles van rondes zonder
// voorspelde bijdrage aan het doel zijn geen fase (Controle) en staan niet onder Bezig.
function bz(x){var n=Date.now();if(!x._bz||n-x._bzT>30000){x._bz=bezigStand(x,n);x._bzT=n}return x._bz}
// Henkjan 3 dec 2026: "Dit staat onder bezig maar is niet bezig": wat op jou wacht, vastzit of stilviel is de fase Ligt stil, niet Bezig.
function faseVan(x){
 var e=x.evaluatie;
 if(e)return e.waarde!=null?'Geleerd':'Gemeten';
 if(x.status==='voorstel'&&!x.startTaak&&!x.gestartOp&&!x.bezigSinds)return 'Voorstel';
 if(['klaar','geregistreerd'].indexOf(x.status)>=0)return 'Geleverd';
 var b=bz(x);if(b.groep==='geleverd')return 'Geleverd';if(b.groep==='controle')return 'Controle';
 if(['jou','vast','stil'].indexOf(b.groep)>=0)return 'Ligt stil';
 return 'Bezig';
}
function onoZichtbaar(x){return !x.afgedaan&&!x.pauze&&!(x.sturing&&['verwijder','opruimen','niet-doen'].indexOf(x.sturing.wens)>=0)}
// Henkjan 2 dec 2026: "als ik reageer op iets dan moet dat item reageren met nieuwe status": de reactie en de nieuwe stand staan bij het item zelf
function reactieRegel(w,x){w.setAttribute&&w.setAttribute('data-ref',x.ref||'');w.setAttribute&&w.setAttribute('data-project',x.project||'');var live=itemStatus[x.ref],r=x.reactie;if(!live&&!(r&&r.tekst))return;var p0=el('p',null,'itemstatus');p0.appendChild(el('strong','Nu '));p0.appendChild(el('span',live?live.tekst:('Jouw reactie '+(hhmm(r.t)||'')+': '+kort1(r.tekst,120)+' · '+(r.status||'genoteerd'))));w.appendChild(p0)}
function dagKort(t){var d=Date.parse(t);if(!d)return'';return new Date(d).toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short',timeZone:'America/Curacao'})}
// Henkjan 2 dec 2026: "Maak duidelijker format en tekst": vaste opbouw per actie. Titel vet; één regel fase · project · voorspelling · werk · wanneer;
// één regel Les; daaronder rustige witte pills (Start, Herhaal, Verwijder). Bedragen als $120, maanden voluit, geen codes.
// In een samengevoegd project (Boeken = KDP + LastingChange) heeft elke actie de naam van zijn eigen onderdeel.
function onderdeelNaam(x,r){var o=r&&(r.onderdelen||[]).find(function(d){return d.id===x.project});var pr=project(x.project);return String((o&&o.naam)||(r&&r.id===x.project&&r.naam)||(pr&&pr.naam)||x.project||'').split(' · ')[0]}
function waardeTekst(w,eh,plus){var MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'],e=String(eh||'').replace(/(\d{4})-(\d{2})/,function(a,y,m){return MND[Number(m)-1]}),geldig=/^\$/.test(e),n=Math.round(Number(w)*10)/10;
 if(!geldig&&!/%/.test(e)){var h=Math.round(Number(w));if(Number(w)!==0&&h===0)return (plus?'+':'')+'minder dan 1 '+e;n=h} // Henkjan 2 dec 2026: "1.8 kan niet": aantallen altijd heel
 return (plus&&n>0?'+':'')+(geldig?(n<0?'-$':'$')+number(Math.abs(n))+' '+e.replace(/^\$\s*/,''):number(n)+' '+e)}
// Henkjan 2 dec 2026: "Die les moet dus zwaar gerresearched zijn in de LLMS beschikbaar EN die toetsen we dus met eigen ervaring. na output en bewezen outcome."
// Per les drie regels: Les, Onderzoek (met bronnen in een modal) en Eigen toets (bevestigd of weerlegd na meting van elke OnO die de les toepaste).
function lesSleutel(t){return String(t||'').toLowerCase().replace(/[^a-z0-9À-ɏ]+/g,' ').trim().slice(0,80)}
function kortZin(t,n){t=String(t||'');return t.length>n?t.slice(0,n-3).replace(/\s+\S*$/,'')+'…':t}
// Henkjan 3 dec 2026: "Moet duidelijk zijn welke klus niet nummers maar duidelijke omschrijving": een klaargezette Claude-chat begint met wat er gedaan wordt,
// zodat ook de titel van die chat het zegt; het taaknummer staat alleen nog in de link en in de melding.
// Henkjan 4 dec 2026: "Zorg dat altijd alles naar work of cowork of desktop apps geschoten wordt want die kan veel meer afhandelen dan browser . Als maar duidelijk is in de chat wat het precies voor taak is dan kan ik ook makkelijker vinden ."
// Een klaargezette Claude-chat opent in de Claude-desktopapp (claude://); lukt dat niet binnen 3 seconden en blijft deze pagina vooraan, dan alsnog in de browser. Op de telefoon gewoon de link (die opent de app).
function opTelefoon(){try{return /iPhone|iPad|Android/i.test(navigator.userAgent)||(window.innerWidth||1000)<700}catch(e){return false}}
function openUrl(u,a,b){u=String(u||'');var w=typeof window!=='undefined'?window:null;if(!w)return null;
 if(!/^https:\/\/claude\.ai\/(new|chat\/|project\/)/.test(u)||opTelefoon()||!w.location)return w.open(u,a||'_blank',b||'noopener');
 var weg=false,f=function(){weg=true};try{w.addEventListener('blur',f)}catch(e){}
 try{w.location.href='claude://'+u.slice(8)}catch(e){weg=false}
 setTimeout(function(){try{w.removeEventListener('blur',f)}catch(e){}if(!weg&&!(typeof D!=='undefined'&&D.hidden)&&(!D.hasFocus||D.hasFocus()))w.open(u,'_blank','noopener')},3000);return null}
function klusPrompt(items,url){var l=items.filter(function(k){return k&&k.titel}),een=l.length===1,alleen=l.every(function(k){return k.naam===l[0].naam})?l[0].naam:'';
 var t=l.slice(0,4).map(function(k){return (!alleen&&k.naam?k.naam+': ':'')+kortZin(mens(String(k.titel).replace(/^(Blokkade|Lek|Nieuw|Opschalen|Proef):\s*/i,'').split(/:\s/)[0]),60)}).join('; ')+(l.length>4?' en nog '+(l.length-4)+(l.length-4===1?' klus':' klussen'):'');
 return (alleen?alleen+': ':'')+t.replace(/…$/,'')+'. Doe '+(een?'deze klus':'deze '+l.length+' klussen')+' van hnkjn.me in mijn eigen ingelogde Chrome met Claude in Chrome'+(een?'':', een voor een')+'. Lees de opdracht op '+url+' (Vercel-tool web_fetch_vercel_url). Noem in deze chat elke klus bij zijn omschrijving, nooit bij een nummer. Wachtwoorden, betalingen, voorwaarden accepteren en definitieve verzendknoppen doe ik zelf: vraag het me hier. Meld elke klus klaar zoals de opdracht zegt.'}
// Henkjan 2 dec 2026: "Zorg dat bij iedere ONO altijd facilitair wordt ingezet hier zou dus bij staan via clickmind en campagnes": elke actie zegt welke facilitaire diensten hij inzet
var FAC={clickmind:'Clickmind',campagnes:'campagnes',mailmind:'Mailmind',videomind:'Videomind',distributie:'distributie',zicht:'ZICHT',demandradar:'DemandRadar'},FAC_UITLEG={clickmind:'meet de hele gebruikersreis en leert welke stap uitkomsten kost of oplevert',campagnes:'betaald verkeer binnen de geldgrenzen, gemeten via Clickmind',mailmind:'abonnees én gerichte mails, replies en aantoonbare projecttoepassing',videomind:'video maken en plaatsen, lerend per video',distributie:'organisch posten op de kanalen via Zernio',zicht:'vindbaar in Google en AI-assistenten',demandradar:'bestaande vraag en zoektermen'};
function facilitairVan(x){var e=(x&&x.facilitair||[]).filter(function(k){return FAC[k]});if(e.length)return{l:e,afgeleid:false};var t=(String(x.titel||'')+' '+String(x.wat||'')+' '+String(x.intentie||'')).toLowerCase(),l=[];
 if(/advert|campagne|\bads?\b|propeller|budget|\bcpc\b|betaald verkeer/.test(t))l.push('campagnes');
 if(/video|clip|reel|short|youtube/.test(t))l.push('videomind');
 if(/\bmail|nieuwsbrief|opvolg/.test(t))l.push('mailmind');
 if(/\bpost|social|instagram|linkedin|pinterest|facebook|tiktok|organisch|kanaal|kanalen|\bdelen|clip/.test(t)&&!/tiktok ads/.test(t))l.push('distributie');
 if(/seo|vindba|zoekmachine|ai-assistent|chatgpt|perplexity|\bllm|keuzehulp|google zoek/.test(t))l.push('zicht');
 if(/zoekterm|vraagsignal|\btrend|demand ?radar/.test(t))l.push('demandradar');
 if(l.length||/link|pagina|landing|knop|aanmeld|klik|site|conversie|modal|winkel|shop/.test(t))l.unshift('clickmind');
 return{l:l.filter(function(k,i){return l.indexOf(k)===i}),afgeleid:true}}
function inzetTekst(x){var f=facilitairVan(x),n=f.l.map(function(k){return FAC[k]});if(!n.length)return 'facilitaire inzet nog kiezen';return 'via '+(n.length>1?n.slice(0,-1).join(', ')+' en '+n[n.length-1]:n[0])}
function situatieOk(x){var s0=x&&x.situatie;return !!(s0&&String(s0.intern||'').length>=60&&String(s0.extern||'').length>=60&&(s0.bronnen||[]).length>=1)}
function startKlaar(x){var mis=[],mm=(x.verwachting||{}).meetmoment||x.planMeetmoment;if(mm&&x.planBegin&&Date.parse(x.planBegin)>Date.parse(mm))mis.push('start ligt na de meting');if(!lesOnderzocht(x.les))mis.push('les onderzoeken');if(!situatieOk(x))mis.push('situatie binnen en buiten in beeld');if(!(x.facilitair||[]).length)mis.push('inzet kiezen');if(!x.werkMinuten)mis.push('werk schatten');return mis}
function lesOnderzocht(l){return !!(l&&String(l.onderzoek||'').length>=60&&(l.bronnen||[]).length>=2)}
function lesRegels(w,x,f){
 var l=x.les;if(!l||!l.tekst)return false;
 var regel=function(kop,tekst){var q=el('p');q.appendChild(el('strong',kop+' '));q.appendChild(el('span',tekst));w.appendChild(q);return q};
 regel('Les',kortZin(l.tekst,170));
 var br=(l.bronnen||[]).filter(function(b){return /^https:\/\//.test(b)});
 if(l.onderzoek){var q=regel('Onderzoek',kortZin(l.onderzoek,150)+' ');var a=el('button',br.length+(br.length===1?' bron':' bronnen'),'linkknop');a.type='button';a.onclick=function(){modal('Onderzoek bij de les',l.tekst+'\n\n'+l.onderzoek);var m=D.getElementById('hnk-modal');if(!m)return;m.appendChild(el('strong','Bronnen'));br.forEach(function(b){var pa=el('p'),ln=el('a',b.replace(/^https:\/\/(www\.)?/,'').slice(0,90));ln.href=b;ln.target='_blank';ln.rel='noopener';pa.appendChild(ln);m.appendChild(pa)});var t=(S.lesToets&&S.lesToets.per||{})[l.k||lesSleutel(l.tekst)];if(t&&t.laatst&&t.laatst.length){m.appendChild(el('strong','Eigen toets'));t.laatst.forEach(function(y){p(m,dagKort(y.dag)+' · '+y.uitslag+' · '+y.wat+(y.waarom?' · '+y.waarom:''))})}};q.appendChild(a)}
 else regel('Onderzoek',f==='Voorstel'?'wordt nu gedaan, met minstens twee bronnen; start pas daarna vanzelf':'ontbreekt nog');
 var t=(S.lesToets&&S.lesToets.per||{})[l.k||lesSleutel(l.tekst)],bron=S.lesToets&&S.lesToets.bron&&S.lesToets.bron[l.van],dl=[];
 if(t&&(t.bevestigd||t.weerlegd))dl.push('bevestigd '+t.bevestigd+'× · weerlegd '+t.weerlegd+'×');
 else dl.push('nog niet getoetst');
 if(t&&t.lopend)dl.push(t.lopend+' lopend');
 if(t&&t.zonderMeting)dl.push(t.zonderMeting+' zonder meting');
 if(t&&t.onduidelijk)dl.push(t.onduidelijk+' onduidelijk');
 if(bron==='raak'||bron==='mis')dl.push('herkomst was '+bron);
 if(f==='Voorstel'&&!(t&&(t.bevestigd||t.weerlegd)))dl.push('dit voorstel toetst hem');
 regel('Eigen toets',dl.join(' · '));
 return true}
// Henkjan 2 dec 2026: "Ik heb hier meer context of UX nodig om te kunnen beoordelen": elk voorstel zegt in vaste regels wat er gebeurt, waar (met de echte pagina in een modal), waarom, hoe de voorspelling berekend is en wanneer we meten.
function eenheidWoord(eh,w){var e=String(eh||'').replace(/^\$\s*/,'').replace(/\s*\b(per|in)\b.*$/i,'').trim().toLowerCase();if(/^\$|winst|omzet|royalty|usd/i.test(eh||''))return '';if(Math.round(Math.abs(Number(w)))!==1)return e;var E={aankopen:'aankoop',verkopen:'verkoop',klanten:'klant',aanmeldingen:'aanmelding',bezoekers:'bezoeker',adressen:'adres',abonnees:'abonnee',leads:'lead',kliks:'klik',klikken:'klik',reacties:'reactie',boeken:'boek',betalende:'betalende'};var d=e.split(' '),l=d.pop();d.push(E[l]||l);return d.join(' ')}
function paginaVan(x){var t=[x.link,x.wat,x.intentie,x.les&&x.les.tekst].filter(Boolean).join(' '),m=/https:\/\/[^\s)"'<>,;]+/.exec(t)||/\b([a-z0-9-]+\.)+(com|nl|best|me|works|day|now|today|chat|media|xyz|email|help|cards|ai)(\/[^\s)"'<>,;]*)?/i.exec(t);if(!m)return '';var u=m[0].replace(/[.)]+$/,'');return /^https:\/\//.test(u)?u:'https://'+u}
function contextRegels(w,x,kort){
 var q=x.verwachting||{},regel=function(kop,tekst){if(!tekst)return null;var r=el('p');r.appendChild(el('strong',kop+' '));r.appendChild(el('span',tekst));w.appendChild(r);return r};
 var wat=String(x.wat||'').trim(),titel=String(x.titel||'').trim();if(wat&&wat!==titel)regel('Wat',kortZin(wat,kort?200:1500));
 var pg=paginaVan(x);if(pg){var r=regel('Waar',pg.replace(/^https:\/\/(www\.)?/,'').slice(0,70)+' ');var b=el('button','Bekijk pagina','linkknop');b.type='button';b.onclick=function(){modal(schoonTitel(x.titel||x.wat,70),'Zo ziet de pagina er nu uit. Het voorstel verandert: '+kortZin(wat||titel,220),pg)};r.appendChild(b)}
 regel('Waarom',kortZin(x.intentie||x.waarom||'',kort?180:600));
 var fv=facilitairVan(x);regel('Inzet',fv.l.length?fv.l.map(function(k){return FAC[k]+' ('+FAC_UITLEG[k]+')'}).join(' · ')+(fv.afgeleid?' · afgeleid uit de omschrijving, de uitvoerder bevestigt':''):'nog kiezen: Clickmind, campagnes, Mailmind, Videomind, distributie, ZICHT of DemandRadar');
 var si=x.situatie;if(si){regel('Binnen',kortZin(si.intern,kort?200:700));var rb=regel('Buiten',kortZin(si.extern,kort?200:700)+' ');if(rb)(si.bronnen||[]).forEach(function(u,i){var a0=el('a','bron '+(i+1));a0.href=u;a0.target='_blank';a0.rel='noopener';rb.appendChild(a0);rb.appendChild(D.createTextNode(' '))})}else if(faseVan(x)==='Voorstel')regel('Situatie','nog niet in beeld; de uitvoerder brengt binnen en buiten in kaart voordat dit start');
 if(q.waarde!=null&&q.onderbouwing)regel('Berekening',kortZin(q.onderbouwing,kort?200:600));
 var mm=q.meetmoment||x.planMeetmoment;if(mm)regel('Meten',dagKort(mm)+(q.eenheid?' · op '+String(q.eenheid).replace(/^\$\s*/,''):'')+(q.periode?' · '+kortZin(q.periode,60):''));
}
function contextModal(x){modal(schoonTitel(x.titel||x.wat,80),'');var m=D.getElementById('hnk-modal');if(!m)return;var box=el('div');contextRegels(box,x,false);lesRegels(box,x,faseVan(x));m.appendChild(box);var pg=paginaVan(x);if(pg&&blokkeertVenster(pg)){var al=el('a','Open '+pg.replace(/^https:\/\/(www\.)?/,'').slice(0,60)+' in een nieuw tabblad ↗');al.href=pg;al.target='_blank';al.rel='noopener';var pal=el('p');pal.appendChild(al);m.appendChild(pal)}else if(pg){var f=D.createElement('iframe');f.src=pg;f.title='Pagina';f.className='hnk-modal-frame';f.setAttribute('loading','lazy');m.appendChild(f);var a=el('a','Laadt de pagina niet? Open hem los ↗');a.href=pg;a.target='_blank';a.rel='noopener';var pa=el('p');pa.appendChild(a);m.appendChild(pa)}}
// Radar per project (Henkjan 2 dec 2026: "een soort radar ... regressie progressie test die iedere dag draait" en "Self healing is het inderdaad"): vier lagen, vondsten met wat erachter wacht en wat er al mee gebeurt.
var RADAR_LAAG={werkt:'Werkt het',stroomt:'Stroomt het',meten:'Meten we het',werk:'Draait ons werk',klopt:'Klopt ons werk'};
// Henkjan 2 dec 2026: "Gebeurt . Maar wacht op jou ? Snap ik niet .": de regel Stand zegt in gewone taal wat er nu gebeurt en waarom;
// kan het alleen in zijn ingelogde browser, dan zegt de kaart dat met de reden en staat er Nu doen (Claude doet het in zijn eigen Chrome).
function radarGebeurt(v){if(v.taakStatus==='klaar')return 'Opgelost'+(v.taakResultaat?': '+kortZin(v.taakResultaat,120):'');if(v.taakStatus==='bezig')return v.nono?'Wordt nu opgelost door een uitvoerder.':'Een uitvoerder maakt er nu een actie met voorspelling van.';if(v.taakStatus==='wacht')return v.nono?'Staat klaar, een uitvoerder pakt het zo op.':'Wordt een actie met voorspelling, een uitvoerder pakt het zo op.';if(v.taakStatus==='jij')return 'Wacht op jou: alleen jouw ingelogde browser kan hierbij.';return v.gebeurt?String(v.gebeurt).replace(/^./,function(c){return c.toUpperCase()}):''}
// Henkjan 3 dec 2026: "Als iets niet gezond is moet ik precies zien waarom en voorstel ONO om gezond te maken moet compleet klaar staan":
// Waarom = de gemeten getallen (bewijs van de radar); daaronder het voorstel dat het gezond maakt (gekoppeld met radar = vondst-id), of bij een NoNo het herstel met zijn stand.
function gezondMaken(w,v,pid){
 if(v.bewijs&&v.bewijs.length){var wq=el('p');wq.appendChild(el('strong','Waarom '));wq.appendChild(el('span',mens(v.tekst&&!/^Bijvoorbeeld/.test(v.tekst)?kortZin(String(v.tekst).replace(/\s*\((?=[A-Z0-9]*\d)[A-Z0-9]{10,}\)/g,''),160):'')));w.appendChild(wq);var ul=el('ul',null,'bewijs');v.bewijs.forEach(function(b0){ul.appendChild(el('li',mens(String(b0))))});w.appendChild(ul)}
 if(v.soort==='opschalen'&&!v.taak)return;
 var gek=onoItems(null).filter(function(o){return o.x.radar===v.id&&o.x.project===pid}).map(function(o){return o.x}).sort(function(a,b){return String(b.geregistreerd||'').localeCompare(String(a.geregistreerd||''))})[0];
 if(gek){var h=el('p');h.appendChild(el('strong',faseVan(gek)==='Voorstel'?'Voorstel om gezond te maken':'Actie die het gezond maakt'));w.appendChild(h);onoRegel(w,gek,'');return}
 var hs0=v.nono||v.laag!=='stroomt',t=el('p');t.appendChild(el('strong',hs0?'Herstel ':'Voorstel '));t.appendChild(el('span',mens(hs0?(v.herstel||'De uitvoerder lost het meteen op en meldt het met de live link.'):(v.taak?'wordt nu compleet gemaakt (voorspelling, les met onderzoek, situatie, inzet); het staat hier zodra het klaar is en start vanzelf binnen je mandaat.':(v.herstel||'wordt bij de volgende controle gemaakt.')))));w.appendChild(t)}
function radarVondst(n,v,pid,pnaam){var w=el('div',null,'rood'),q=el('p');q.appendChild(el('span',radarLabel(v),'radarsoort'+(vondstKleur(v)>=4?' zwart':''))); // Henkjan 2 dec 2026: "Ik blijf blokkade zien maar zonder actie nodig": het label zegt wat er is, blokkade alleen als er echt iets vastzitq.appendChild(el('strong',(pnaam?pnaam+' · ':'')+kortZin(v.titel,90)));w.appendChild(q);
 if(v.tekst&&!(v.bewijs&&v.bewijs.length))w.appendChild(el('p',kortZin(mens(String(v.tekst).replace(/\s*\((?=[A-Z0-9]*\d)[A-Z0-9]{10,}\)/g,'')),200)));
 var r=function(k,t){if(!t)return;var x=el('p');x.appendChild(el('strong',k+' '));x.appendChild(el('span',t));w.appendChild(x)};
 r('Erachter',v.erachter);gezondMaken(w,v,pid);r('Stand',radarGebeurt(v));
 // Henkjan 2 dec 2026: "Ik weet nu niet wat ik moet doen .": bij Wacht op jou staan de stappen er letterlijk, de technische reden alleen achter Waarom
 if(v.taakStatus==='jij'&&v.taak){var jd=el('p');jd.appendChild(el('strong','Jij doet '));jd.appendChild(el('span','1) Tik Nu doen. 2) Druk in de chat die opent op versturen. Claude doet het daarna in je eigen Chrome en zet het hier op opgelost.'));w.appendChild(jd);if(v.taakReden){var dt=el('details'),sm=el('summary','Waarom');dt.appendChild(sm);dt.appendChild(el('p',mens(String(v.taakReden).replace(/^[^:]{0,40}:\s*/,''))));w.appendChild(dt)}}
 var k=el('div',null,'onoknoppen');
 if(v.taakStatus==='jij'&&v.taak){var nd=el('button','Nu doen','klein aan');nd.type='button';nd.onclick=function(){openUrl('https://claude.ai/new?q='+encodeURIComponent(klusPrompt([{titel:v.titel||v.tekst,naam:pnaam||naamVan(pid)}],'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=klussen&taken='+v.taak)),'_blank','noopener');nd.textContent='✓ Claude doet het';nd.disabled=true};k.appendChild(nd)}
 if(v.url||v.taakLink){var bk=el('button',v.taakLink?'Bekijk resultaat':'Bekijk pagina','klein');bk.type='button';bk.onclick=function(){modal(kortZin(v.titel,70),v.tekst||'',v.taakLink||v.url)};k.appendChild(bk)}
 if(k.childNodes.length)w.appendChild(k);n.appendChild(w)}
// De radar draait 's ochtends; een meting die daarna binnenkwam maakt de check 'Meting van het doel' alsnog in orde (geen tegenspraak met de stand)
function radarActueel(c,s){if(c.id!=='m:doelmaat'||c.ok)return c;var row=findRow(s.project),nd=row&&row.nu&&row.nu.datum;var v=new Date(Date.now()-4*3600000-3*864e5).toISOString().slice(0,10);return nd&&nd>=v?Object.assign({},c,{ok:true,tekst:'gemeten '+nd}):c}
function radarBlok(n,ids){
 // Henkjan 2 dec 2026 ("Ik blijf blokkaade zien maar zonder actie nodig . ?"): een kaart alleen bij oranje of rood (stil langer dan een dag, meting mist, kapot of jij nodig);
 // wat vanzelf goedkomt staat lichtgroen onder Regie → Health, hier één regel
 var st=(ids||[]).filter(function(x,i,a){return a.indexOf(x)===i}).map(function(id){return S.radar&&S.radar[id]}).filter(Boolean);if(!st.length)return;
 var t=st.map(function(s){return s.t}).sort().pop(),g=gezondheid(ids),zwaar=[],licht=0,kans=0;st.forEach(function(s){(s.vondsten||[]).forEach(function(v){if(v.genegeerd||v.taakStatus==='klaar')return;if(v.soort==='opschalen'){kans++;return}if(vondstKleur(v)>=3)zwaar.push({v:v,s:s});else licht++})});
 var pill=selected==='dashboard'&&regieSub?'dashboard':(selected||'');
 if(!zwaar.length&&!(selected==='dashboard'&&regieSub))return; // stuurscherm 3 dec 2026: Health alleen als iets aandacht vraagt; alles staat onder Regie → Health
 var r0=el('p');r0.appendChild(hdot(g.k));r0.appendChild(el('strong','Health '));r0.appendChild(el('span',(dagKort(t)===dagKort(new Date().toISOString())?'vandaag ':dagKort(t)+' ')+(hhmm(t)||'')+' · '+(g.k<=1&&!licht?'alles in orde':(zwaar.length?zwaar.length+(zwaar.length===1?' punt vraagt aandacht':' punten vragen aandacht'):'')+(zwaar.length&&licht?' · ':'')+(licht?licht+(licht===1?' punt lost zichzelf op':' punten lossen zichzelf op'):'')+(!zwaar.length&&!licht&&g.k>1?mens(kortZin(g.zin,90)):''))+(kans?' · '+kans+(kans===1?' kans':' kansen'):'')));
 r0.appendChild(D.createTextNode(' · '));var bk=el('button','Bekijk','linkknop');bk.type='button';bk.onclick=function(){naarHealth(pill)};r0.appendChild(bk);n.appendChild(r0);
 var meer=st.length>1;zwaar.forEach(function(o){radarVondst(n,o.v,o.s.project,meer?naamVan(o.s.project):'')})}
function radarAlles(n){
 // Henkjan 2 dec 2026: onder Alles alleen wat aandacht vraagt (oranje en rood), de rest in één regel; alles staat onder Regie → Health
 var pills=healthPills().filter(function(o){return o.g.k>0});if(!pills.length)return;var zwaar=pills.filter(function(o){return o.g.k>=3}),rest=pills.length-zwaar.length,cs=controleStand();
 sectie(n,'Health');var p0=el('p');p0.appendChild(hdot(cs.ok?1:4));p0.appendChild(el('span',cs.zin));n.appendChild(p0);
 if(zwaar.length){var bl=el('div',null,'stand-blok');zwaar.forEach(function(o){var x=el('div',null,'radarlaag'),h=el('strong');h.appendChild(hdot(o.g.k));h.appendChild(D.createTextNode(o.p.naam));x.appendChild(h);x.appendChild(el('span',mens(kortZin(o.g.zin,140))+(o.g.gebeurt?' → '+o.g.gebeurt:'')));x.style.cursor='pointer';x.onclick=function(){naarHealth(o.p.id)};bl.appendChild(x)});n.appendChild(bl)}
 var a=el('p');if(rest)a.appendChild(el('span',rest+(rest===1?' project is gezond of lost het zelf op · ':' projecten zijn gezond of lossen het zelf op · ')));var lk=el('button','Bekijk Health','linkknop');lk.type='button';lk.onclick=function(){naarHealth('')};a.appendChild(lk);n.appendChild(a)}
// Regie → Health (Henkjan 2 dec 2026: "bij health zie ik de pills groen worden of minder groen of oranje of rood als er iets niet gezond is bij dat project";
// ontwerp https://claude.ai/artifact/Ri6LdTtgn4RZStNNqrHni1, "Ja doen we . Doorvoeren ."). Vier kleuren per project uit de radar en de opruimcheck:
// 1 groen alles werkt · 2 lichtgroen iets kleins, lost zichzelf op · 3 oranje ligt langer dan een dag stil of meting mist · 4 rood kapot of alleen jij kunt het oplossen.
var HKLEUR={1:'Alles werkt, meting bij',2:'Iets kleins, lost zichzelf op',3:'Ligt langer dan een dag stil of meting mist',4:'Kapot of alleen jij kunt het oplossen'};
var REGIE_SUB={health:'Health',opgeruimd:'Opgeruimd',instructies:'Instructies'};
function naamVan(id){var pr=project(id);if(pr)return pr.naam;var n='';(S.projecten||[]).forEach(function(p){(p.onderdelen||[]).forEach(function(o){if(o.id===id)n=o.naam})});var r=findRow(id);return n||(r&&r.naam)||id}
function vondstKleur(v){if(v.genegeerd||v.taakStatus==='klaar'||v.soort==='opschalen')return 1;
 if(v.taakStatus==='jij'||(v.laag==='werkt'&&v.soort==='blokkade')||(v.laag==='stroomt'&&v.soort==='blokkade'))return 4;
 var oud=!!(v.taakT&&Date.now()-Date.parse(v.taakT)>864e5);
 if(v.laag==='meten'||v.soort==='lek'||(v.taakStatus==='wacht'&&oud)||/lukte niet/.test(v.gebeurt||'')||(!v.taakStatus&&!v.alleenZien&&/taak/.test(v.gebeurt||'')&&!/loopt al/.test(v.gebeurt||'')))return 3;
 return 2}
function checkKleur(c){if(c.ok!==false)return 1;if(c.laag==='werkt')return 4;if(c.laag==='meten')return 3;return 2}
function senseProject(id){return (S.sensecheck&&S.sensecheck.projecten||[]).find(function(p){return p.project===id})}
function senseKleur(ids){if(!S.sensecheck)return Object.prototype.hasOwnProperty.call(S,'sensecheck')?3:0;var k=1;(ids||[]).forEach(function(id){var v=senseProject(id);if(!v||v.ontbreekt||v.fout)k=Math.max(k,v&&v.kritiek?4:3);var b=(S.sensecheck.browser&&S.sensecheck.browser.projecten||[]).find(function(x){return x.project===id});if(!b||!b.compleet||b.issues.length)k=Math.max(k,b&&b.issues.some(function(i){return i.prioriteit==='kritiek'})?4:3)});return k}
function browserPanel(n,pid,d){var b=d.browser,sec=el('div',null,'laagkaart');sec.appendChild(el('strong','Live browsercontrole · Zero Stupid Errors'));
 if(!b){p(sec,'Nog geen browserbewijs. Niet groen.');n.appendChild(sec);return}
 var lijst=(b.projecten||[]).filter(function(x){return !pid||groep(pid).indexOf(x.project)>=0});
 var a=lijst.reduce(function(z,x){z.getest+=x.getest;z.verwacht+=x.verwacht;z.issues+=x.issues.length;z.kritiek+=x.issues.filter(function(i){return i.prioriteit==='kritiek'}).length;return z},{getest:0,verwacht:0,issues:0,kritiek:0});
 p(sec,lijst.filter(function(x){return x.compleet}).length+' / '+lijst.length+' projecten · '+a.getest+' / '+a.verwacht+' pagina-apparaatchecks vandaag · '+a.kritiek+' kritieke fouten · '+a.issues+' open.');
 p(sec,'Doel: 100% dekking, 0 kritieke fouten, binnen 1 uur aantoonbaar hersteld. Laatste meting: '+(b.laatste?dagKort(b.laatste)+' '+hhmm(b.laatste):'nog geen')+' · '+b.hertests+' geslaagde automatische hertests in 7 dagen, '+b.binnenUur+' binnen een uur.');
 p(sec,'Uurlijkse reiscontrole: '+(b.uur?(b.uur.ok?'gestart ':'niet gestart ')+dagKort(b.uur.t)+' '+hhmm(b.uur.t)+(b.uur.ok?'':' ('+(b.uur.reden||'fout '+(b.uur.status||'onbekend'))+')'):'nog niet gestart')+' · Basisbeelden voor visuele regressie: '+(b.basisBeelden||0)+(b.basisLaatste?' (laatst '+dagKort(b.basisLaatste)+' '+hhmm(b.basisLaatste)+')':'')+(b.opslag&&b.opslag.ok===false?' · opslag mislukt: '+b.opslag.reden:'')+'.');
 lijst.forEach(function(x){var det=el('details'),head=el('summary');head.appendChild(hdot(x.issues.some(function(i){return i.prioriteit==='kritiek'})?4:x.compleet&&!x.issues.length?1:3));head.appendChild(D.createTextNode(naamVan(x.project)+' · '+x.getest+'/'+x.verwacht+' · '+x.issues.length+' fouten'));det.appendChild(head);
 if(!x.targets)p(det,'Geen site geregistreerd: niet getest.');
 x.issues.forEach(function(i){var r=el('p');r.appendChild(el('strong',i.regel+' · '+i.device+' · '+i.prioriteit));r.appendChild(D.createTextNode(' — '+i.bewijs+' · sinds '+dagKort(i.eerste||i.t)+' '+hhmm(i.eerste||i.t)));var a=el('a',' Bekijk pagina');a.href=i.url;a.target='_blank';a.rel='noopener noreferrer';r.appendChild(a);if(i.beeld){var im=el('a',' Screenshot');im.href=i.beeld;im.target='_blank';im.rel='noopener noreferrer';r.appendChild(im)}det.appendChild(r)});
 x.rows.forEach(function(r){if(r.getest)return;p(det,r.device+' · '+r.url+' · '+(r.reden||'Controlebewijs ontbreekt of hertest nodig.'))});
 if(x.taak)p(det,'Hersteltaak '+x.taak+' · sluit alleen na hercontrole.');var l=el('a','Projectchat');l.href='/api/mm/verder?chat='+encodeURIComponent(x.project);det.appendChild(l);sec.appendChild(det)});
 n.appendChild(sec)}
function journeyBlok(n,ids){var j=S.journeyLearning;if(!j)return;
 var all=ids.indexOf('clickmind')>=0,ls=(j.projecten||[]).filter(function(x){return x.toepasselijk&&(all||ids.indexOf(x.project)>=0)});if(!ls.length)return;
 var b=el('details',null,'laagkaart'),h=el('summary','Journey Learning · '+ls.filter(function(x){return x.compleet}).length+'/'+ls.length+' meetbare reizen');b.appendChild(h);
 p(b,'Doel 17 december: 100% meetdekking en +20% relatieve conversieverbetering bij vergelijkbare cohorten. Streefwaarden, geen garantie.');
 if(j.laatste&&j.laatste.volgende)rij(b,'Volgende stap',naamVan(j.laatste.volgende.project)+' · '+j.laatste.volgende.actie);
 ls.forEach(function(x){var q=el('p');q.appendChild(el('strong',x.naam+' · '+(x.status||'Meetgat')));if(x.compleet&&x.conversie!=null)q.appendChild(D.createTextNode(' · '+x.conversie+'% resultaat uit hetzelfde cohort'));if(x.compleet&&x.lek)q.appendChild(D.createTextNode(' · '+x.lek.van+' → '+x.lek.naar+': '+x.lek.weg+' uitval'));b.appendChild(q);
 if(x.cohort&&x.cohort.telling){var t=x.cohort.telling;p(b,x.stappen.map(function(k,i){return k+' '+(t[['aankomst','interesse','start','resultaat','terug'][i]]==null?'?':t[['aankomst','interesse','start','resultaat','terug'][i]])}).join(' → '));}
 (x.paid||[]).slice(0,2).forEach(function(y){p(b,'Betaald · '+y.lijn+' · '+y.kliks+' kliks · '+(y.meetgat?'Meetgat · ':'')+y.observatie)});if(x.bestaandeKeten&&x.bestaandeKeten.grootste){var g=x.bestaandeKeten.grootste;p(b,'Bestaande MyLevel-lekketen · '+g.van+' → '+g.naar+' · '+g.door+'/'+g.in+' · '+g.oordeel+' (events, geen uniek cohort)')}
 });var a=el('a','Bekijk volledige meting');a.href='/api/mm/dashboard?minds=journey';b.appendChild(a);n.appendChild(b)}
function contactBlok(n){var m=S.mailContacten,b=el('div',null,'laagkaart');b.appendChild(el('strong','Mailmind · twee stromen'));p(b,'Abonnees: opvang, welkom, waarde leveren, terugkeer en reacties. Bestaande Mailmind-automatisering blijft actief.');p(b,'Projectcontact: concrete vraag → verstuurd → geverifieerde reply → aantoonbaar toegepast.');
 if(m){p(b,m.concept+' concepten · '+m.verstuurd+' verstuurd · '+m.antwoord+' replies · '+m.toegepast+' toegepast · '+m.wachtOpToepassing+' wacht op gebruik.');p(b,'Laatste replycontrole: '+(m.laatste?dagKort(m.laatste.t)+' '+hhmm(m.laatste.t):'nog niet'))}
 var a=el('a','Open projectcontacten');a.href='/api/mm/dashboard?minds=contacten';b.appendChild(a);n.appendChild(b)}
function zsePanel(box,pid,z){if(!z){p(box,'Zero Stupid Errors: stand niet beschikbaar, geen groen oordeel.');return}var ids=pid?groep(pid):null,inP=function(x){return !ids||ids.indexOf(x)>=0};
 var w=el('div',null,'laagkaart');w.appendChild(el('strong','Zero Stupid Errors'));var bd=z.bewijsdekking||{};
 p(w,'Bewijs vandaag '+(bd.totaal==null?'onbekend':bd.totaal+'%')+' · kritiek open '+z.kritiekOpen+' · oplostijd '+(z.oplostijdMediaanUur==null?'nog niet gemeten':z.oplostijdMediaanUur+' uur')+' · onafhankelijk hertest '+z.geverifieerd30d+' (30 dagen)');
 var bu=z.browserUur;p(w,'Uurcontrole in de browser: '+(bu?(bu.ok?'laatst gestart '+dagKort(bu.t)+' '+hhmm(bu.t):'niet gestart '+dagKort(bu.t)+' '+hhmm(bu.t)+(bu.reden?' · '+bu.reden:'')):'nog niet gestart')+' · bewaarde beelden '+(z.basisBeelden==null?'onbekend':z.basisBeelden));
 var gat=(z.eersteRun||[]).filter(function(e){return !e.gedekt&&inP(e.project)}),mw=function(e){var m=e.mist||[],r=[];if(m.indexOf('sensecheck')>=0)r.push('controle door een uitvoerder ontbreekt');if(m.indexOf('browser')>=0)r.push('browsercontrole ontbreekt');if(m.indexOf('geen-pagina')>=0)r.push('geen eigen pagina om te testen');if((e.domeinenZonderBewijs||[]).length)r.push(e.domeinenZonderBewijs.length+' sites zonder bewijs');return r.length?' ('+r.join(', ')+')':''};
 if(gat.length){var dg=el('details');dg.appendChild(el('summary','Nog geen volledige eerste controle: '+gat.length+' projecten'));gat.forEach(function(e){p(dg,naamVan(e.project)+mw(e))});w.appendChild(dg)}else p(w,'Elk project heeft een eerste controle gehad.');
 var open=(z.openLijst||[]).filter(function(v){return inP(v.project)});if(open.length){var det=el('details');det.appendChild(el('summary',open.length+' open bevindingen · blijven open tot een andere uitvoerder hertest'));open.forEach(function(v){var r=el('p');r.appendChild(el('strong',naamVan(v.project)+(v.prioriteit==='kritiek'?' · kritiek':'')));r.appendChild(D.createTextNode(' — '+String(v.bewijs||'').slice(0,220)+(v.hersteldDoor?' · hersteld, wacht op hertest':'')));if(v.url){var a=el('a',' Bekijk pagina');a.href=v.url;a.target='_blank';a.rel='noopener noreferrer';r.appendChild(a)}det.appendChild(r)});w.appendChild(det)}
 var rg=(z.regelLijst||[]);if(rg.length){var dr=el('details');dr.appendChild(el('summary',rg.length+' regressieregels · elke fout en klacht wordt een test voor vergelijkbare projecten'));rg.slice(0,30).forEach(function(g){p(dr,String(g.voorbeeld||'').slice(0,160)+' · gezien bij '+(g.projecten||[]).map(naamVan).join(', '))});w.appendChild(dr)}
 box.appendChild(w)}
function sensePanel(n,pid){var d=S.sensecheck,box=el('div',null,'laagkaart');box.appendChild(el('strong','Oversight · SenseCheck'));
 if(!d){p(box,'Controlebewijs nog niet beschikbaar. Geen groen oordeel.');n.appendChild(box);return}
 try{zsePanel(box,pid,d.zse)}catch(e){p(box,'Zero Stupid Errors: weergave mislukt, geen groen oordeel.')}
 browserPanel(box,pid,d);
 var lijst=(d.projecten||[]).filter(function(x){return !pid||groep(pid).indexOf(x.project)>=0});
 var compleet=lijst.filter(function(x){return x.compleet}).length,crit=lijst.reduce(function(a,x){return a+x.kritiek},0),fout=lijst.reduce(function(a,x){return a+x.fout},0);
 p(box,compleet+' van '+lijst.length+' projecten volledig gecontroleerd vandaag · '+crit+' kritiek · '+fout+' open fouten');
 p(box,'Dagelijks 04:17 · onafhankelijke browsercontrole · geen bewijs = niet getest.');
 lijst.forEach(function(x){var det=el('details'),kop=el('summary');kop.appendChild(hdot(x.kritiek?4:x.fout||x.ontbreekt?3:1));kop.appendChild(D.createTextNode(naamVan(x.project)+' · '+(x.fout?x.fout+' open fouten · ':'')+(x.ontbreekt?x.ontbreekt+' niet getest':'controlebewijs compleet')));det.appendChild(kop);
 (x.checks||[]).forEach(function(c){var r=el('p');r.appendChild(el('strong',c.naam+' · '+({'ok':'In orde','fout':'Fout','niet-getest':'Niet getest','nvt':'Niet van toepassing'}[c.status]||c.status)));r.appendChild(D.createTextNode(' — '+String(c.bewijs||'')+(c.vers===false?' · vandaag nog niet hertest':'') ));if(c.status==='fout'){r.appendChild(D.createTextNode(' · Impact: '+(c.impact||'')+' · Herstel: '+(c.herstel||'')))}if(c.url){var a=el('a',' Bekijk pagina');a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';r.appendChild(a)}if(c.beeld){var im=el('a',' Bewijs');im.href=c.beeld;im.target='_blank';im.rel='noopener noreferrer';r.appendChild(im)}det.appendChild(r)});
 if(x.taak)p(det,'Herstelopdracht '+x.taak+' · fout blijft open tot onafhankelijke hertest.');var a=el('a','Open projectchat');a.href='/api/mm/verder?chat='+encodeURIComponent(x.project);det.appendChild(a);box.appendChild(det)});n.appendChild(box)}
function gezondheid(ids){var st=(ids||[]).map(function(i){return S.radar&&S.radar[i]}).filter(Boolean);if(!st.length)return{k:senseKleur(ids)>1?senseKleur(ids):0,zin:'Nog niet volledig gecontroleerd',gebeurt:'',kans:'',st:[]};
 var k=1,zin='',geb='',kans='',meer=st.length>1;
 st.forEach(function(s){var neg={},pre=meer?naamVan(s.project)+': ':'';(s.vondsten||[]).forEach(function(v){if(v.genegeerd)neg[v.id]=1});
  if(Date.now()-Date.parse(s.t)>36*3600000&&k<3){k=3;zin=pre+'controle niet gedraaid sinds '+dagKort(s.t);geb='De controle draait vanochtend opnieuw.'}
  (s.vondsten||[]).forEach(function(v){if(v.genegeerd||v.taakStatus==='klaar')return;if(v.soort==='opschalen'){kans=kans||mens(kortZin(v.titel,80))+(v.erachter?' ('+v.erachter+')':'');return}var c=vondstKleur(v);if(c>k||(c===k&&!zin)){k=c;zin=pre+mens(kortZin(v.titel,140));geb=radarGebeurt(v)}});
  (s.checks||[]).forEach(function(c0){if(neg[c0.id])return;var c=radarActueel(c0,s),kl=checkKleur(c);if(kl>k||(kl===k&&kl>1&&!zin)){k=kl;zin=pre+c.naam+': '+c.tekst;geb=''}})});
 var sk=senseKleur(ids);if(sk>k){k=sk;zin=sk===4?'Oversight: kritieke fout':'Oversight: fout of controlebewijs ontbreekt';geb='Bekijk SenseCheck'} return{k:k,zin:zin,gebeurt:geb,kans:kans,st:st}}
function hdot(k){return el('span',null,'hdot'+(k?' hk'+k:''))}
function radarLabel(v){if(v.laag==='werkt')return v.soort==='blokkade'?'Kapot':'Werkt niet goed';if(v.laag==='meten')return 'Meting mist';if(v.laag==='werk')return 'Loopt achter';if(v.laag==='klopt')return 'Klopt niet';return v.soort==='blokkade'?'Blokkade':v.soort==='opschalen'?'Kans':'Lek'}
function healthPills(){return (S.projecten||[]).filter(function(p){return p.rol==='project'||p.rol==='facilitair'}).map(function(p){return{p:p,g:gezondheid(groep(p.id))}}).sort(function(a,c){return (c.g.k||-1)-(a.g.k||-1)})}
function controleStand(){var l=S.radarLaatst,st=Object.keys(S.radar||{}).map(function(i){return S.radar[i]});
 if(!l&&st.length){l={ok:true,t:st.map(function(s){return s.t}).sort().pop(),projecten:st.length,checks:0,inOrde:0,vondsten:0};st.forEach(function(s){l.checks+=s.tel.tot;l.inOrde+=s.tel.ok;l.vondsten+=s.tel.vondsten})}
 if(!l)return{ok:false,zin:'Nog niet gedraaid. De eerste controle draait om 08:17.'};
 if(l.ok===false)return{ok:false,zin:'Mislukt · '+dagKort(l.t)+' '+hhmm(l.t)+' · '+mens(kortZin(l.fout||'onbekende fout',120))+' · draait opnieuw om 09:00'};
 if(Date.now()-Date.parse(l.t)>30*3600000)return{ok:false,zin:'Niet gedraaid sinds '+dagKort(l.t)+' '+hhmm(l.t)+' · draait opnieuw om 09:00'};
 return{ok:true,zin:'Gelukt · '+dagKort(l.t)+' '+hhmm(l.t)+' · '+l.projecten+' onderdelen · '+l.checks+' checks · '+l.inOrde+' in orde · '+l.vondsten+(l.vondsten===1?' vondst':' vondsten')}}
function opruimStand(){var o=S.opruimLaatst;if(!o)return{ok:true,zin:'Elke nacht 03:17 · de eerste ronde draait vannacht'};if(o.ok===false)return{ok:false,zin:'Mislukt · '+dagKort(o.t)+' '+hhmm(o.t)+' · '+mens(kortZin(o.fout||'onbekende fout',120))};
 return{ok:true,zin:'Elke nacht 03:17 · '+dagKort(o.t)+' '+hhmm(o.t)+' · '+o.opgeruimd+(o.opgeruimd===1?' actie':' acties')+' opgeruimd'+(o.loopt?' · '+o.loopt+(o.loopt===1?' klopt niet maar loopt nog':' kloppen niet maar lopen nog'):'')}}
function volgendeTijd(h,m){var n=Date.now(),t=new Date(n);t.setUTCHours(h+4,m,0,0);if(t.getTime()<=n)t=new Date(t.getTime()+864e5);return dagKort(t.toISOString())+' '+hhmm(t.toISOString())}
function naarHealth(pid){selected='dashboard';regieSub='health';distProject=pid||'';if(faseSel.clear)faseSel.clear();projSel=new Set();mode='gesprek';pick();render();try{window.scrollTo(0,0)}catch(_){}}
function hregel(n,k,label,tekst,knop,fn){var x=el('p');if(k!=null)x.appendChild(hdot(k));x.appendChild(el('strong',label+' '));x.appendChild(el('span',tekst));if(knop){x.appendChild(D.createTextNode(' · '));var b=el('button',knop,'linkknop');b.type='button';b.onclick=fn;x.appendChild(b)}n.appendChild(x);return x}
function healthKaart(pid){var b=el('section',null,'task-receipt project-stand');if(pid){healthDetail(b,pid);C.appendChild(b);return}
 b.appendChild(el('strong','Health'));var bl=el('div',null,'stand-blok'),cs=controleStand(),os=opruimStand();
 hregel(bl,cs.ok?1:4,'Controle',cs.zin);hregel(bl,os.ok?1:4,'Opruimen',os.zin,(S.opgeruimd||[]).length?'Bekijk opgeruimd':'',function(){regieSub='opgeruimd';distProject='';pick();render()});
 hregel(bl,null,'Volgende','opruimen '+volgendeTijd(3,17)+' · controle '+volgendeTijd(8,17));
 var lg=el('p',null,'hlegenda');[1,2,3,4].forEach(function(k){var s=el('span');s.appendChild(hdot(k));s.appendChild(D.createTextNode(HKLEUR[k]));lg.appendChild(s)});bl.appendChild(lg);b.appendChild(bl);sensePanel(b,'');
 var tab=el('table',null,'healthtabel'),h=el('tr');['Project','Stand','Wat er gebeurt'].forEach(function(c){h.appendChild(el('th',c))});tab.appendChild(h);
 healthPills().forEach(function(o){var g=o.g,tr=el('tr'),td=el('td');td.appendChild(hdot(g.k));td.appendChild(D.createTextNode(o.p.naam));tr.appendChild(td);
  tr.appendChild(el('td',g.k===1?'Alles in orde'+(g.kans?' · Kans: '+g.kans:''):mens(g.zin||'')+(g.kans?' · Kans: '+g.kans:'')));tr.appendChild(el('td',g.gebeurt||(g.k>1?'Tik voor waarom en herstel':'—')));
  tr.style.cursor='pointer';tr.onclick=function(){distProject=o.p.id;pick();render();try{window.scrollTo(0,0)}catch(_){}};tab.appendChild(tr)});
 var sc=el('div',null,'dist-scroll');sc.appendChild(tab);b.appendChild(sc);b.appendChild(el('p','Tik een project voor wat er per controle speelt.'));C.appendChild(b)}
var HLAAG={werkt:'Werkt het',stroomt:'Stroomt het',meten:'Meten we het',werk:'Draait ons werk',klopt:'Klopt ons werk'};
function healthDetail(b,pid){var ids=groep(pid),g=gezondheid(ids),kop=el('strong');kop.appendChild(hdot(g.k));kop.appendChild(D.createTextNode('Health · '+naamVan(pid)));b.appendChild(kop);sensePanel(b,pid);
 if(!g.st.length){p(b,'Dit project is nog niet gecontroleerd. De controle draait om 08:17.');return}
 var t=g.st.map(function(s){return s.t}).sort().pop(),os=S.opruimLaatst;p(b,'Gecontroleerd '+dagKort(t)+' '+hhmm(t)+(os&&os.ok!==false?' · opgeruimd '+dagKort(os.t)+' '+hhmm(os.t):''));
 Object.keys(HLAAG).forEach(function(l){var cs=[],vs=[],neg={};g.st.forEach(function(s){(s.vondsten||[]).forEach(function(v){if(v.genegeerd){neg[s.project+'|'+v.id]=1;return}if(v.laag===l&&v.taakStatus!=='klaar')vs.push({v:v,s:s})});(s.checks||[]).forEach(function(c){if(c.laag===l&&!neg[s.project+'|'+c.id])cs.push({c:radarActueel(c,s),s:s})})});
  if(!cs.length&&!vs.length&&l!=='klopt')return;
  var k=1;cs.forEach(function(o){k=Math.max(k,checkKleur(o.c))});vs.forEach(function(o){k=Math.max(k,vondstKleur(o.v))});
  var w=el('div',null,'laagkaart'),h=el('p'),hs=el('strong');hs.appendChild(hdot(cs.length||vs.length?k:0));hs.appendChild(D.createTextNode(HLAAG[l]));h.appendChild(hs);w.appendChild(h);
  var meer=ids.length>1,fout=cs.filter(function(o){return o.c.ok===false});
  if(!fout.length&&!vs.length)p(w,l==='klopt'&&!cs.length?'De opruimcheck draait vannacht om 03:17.':cs.map(function(o){return o.c}).filter(function(c){return c.id==='k:opruim'}).map(function(c){return mens(c.tekst)}).filter(function(x,i,a){return a.indexOf(x)===i}).join(' · ')||'In orde ('+cs.length+(cs.length===1?' check)':' checks)'));
  fout.forEach(function(o){if(vs.some(function(x){return x.v.id===o.c.id&&x.s.project===o.s.project}))return;p(w,(meer?naamVan(o.s.project)+' · ':'')+mens(o.c.naam+': '+o.c.tekst))});
  vs.forEach(function(o){var v=o.v,q=el('p');q.appendChild(el('span',radarLabel(v),'radarsoort'+(vondstKleur(v)>=4?' zwart':'')));q.appendChild(el('strong',(meer?naamVan(o.s.project)+' · ':'')+mens(kortZin(v.titel,120))));w.appendChild(q);
   if(v.erachter){var e=el('p');e.appendChild(el('strong','Erachter '));e.appendChild(el('span',mens(v.erachter)));w.appendChild(e)}
   gezondMaken(w,v,o.s.project);
   var sg=radarGebeurt(v);if(sg){var s0=el('p');s0.appendChild(el('strong','Stand '));s0.appendChild(el('span',sg));w.appendChild(s0)}
   if(v.taakStatus==='jij'&&v.taak){var a=el('div',null,'onoknoppen'),nd=el('button','Nu doen','klein aan');nd.type='button';nd.onclick=function(){openUrl('https://claude.ai/new?q='+encodeURIComponent(klusPrompt([{titel:v.titel||v.tekst,naam:naamVan(o.s.project)}],'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=klussen&taken='+v.taak)),'_blank','noopener');nd.textContent='✓ Claude doet het';nd.disabled=true};a.appendChild(nd);w.appendChild(a)}});
  if(l==='klopt'){var nOp=(S.opgeruimd||[]).filter(function(x){return ids.indexOf(x.project)>=0}).length;if(nOp){var a2=el('div',null,'onoknoppen'),bk=el('button','Bekijk opgeruimd ('+nOp+')','klein');bk.type='button';bk.onclick=function(){regieSub='opgeruimd';pick();render()};a2.appendChild(bk);w.appendChild(a2)}}
  b.appendChild(w)})}
var OPRUIM_SOORT={dubbel:'Dubbel','start-na-meting':'Start na de meting','kan-niet-starten':'Kan niet starten',verlopen:'Verlopen'};
function opgeruimdKaart(pid){var b=el('section',null,'task-receipt project-stand'),ids=pid?groep(pid):null,l=(S.opgeruimd||[]).filter(function(x){return !ids||ids.indexOf(x.project)>=0});
 b.appendChild(el('strong','Opgeruimd'+(pid?' · '+naamVan(pid):'')+' · laatste 30 dagen · '+l.length+(l.length===1?' actie':' acties')));
 p(b,'Niets is echt weg. Met Terugzetten staat de actie er weer zoals hij was, en de nacht laat hem daarna met rust.');
 if(!l.length){p(b,S.opruimLaatst?'Hier is niets opgeruimd.':'Nog niets opgeruimd. De eerste ronde draait vannacht om 03:17.');C.appendChild(b);return}
 var pills=(S.projecten||[]).filter(function(p0){return p0.rol==='project'||p0.rol==='facilitair'}),gezien={};
 pills.forEach(function(p0){var g=groep(p0.id),deel=l.filter(function(x){return g.indexOf(x.project)>=0&&!gezien[x.ref+'|'+x.project]});if(!deel.length)return;deel.forEach(function(x){gezien[x.ref+'|'+x.project]=1});
  if(!pid)b.appendChild(el('p',p0.naam+' · '+deel.length,'kopje'));
  deel.forEach(function(x){var w=el('div',null,'item'),t=el('p');t.appendChild(el('strong',schoonTitel(x.titel,100)));w.appendChild(t);
   p(w,(x.soort&&OPRUIM_SOORT[x.soort]&&String(x.reden||'').indexOf(OPRUIM_SOORT[x.soort])!==0?OPRUIM_SOORT[x.soort]+': ':'')+mens(x.reden||'Opgeruimd')+' · '+dagKort(x.t)+' '+hhmm(x.t)+(x.door==='nachtronde'?' door de nachtronde':x.door?' door '+x.door:''));
   var a=el('div',null,'onoknoppen'),tb=el('button','Terugzetten','klein');tb.type='button';tb.onclick=function(){tb.disabled=true;tb.textContent='✓ Teruggezet';S.opgeruimd=(S.opgeruimd||[]).filter(function(y){return !(y.ref===x.ref&&y.project===x.project)});act({actie:'terugzetten',project:x.project,ref:x.ref}).then(function(){setTimeout(function(){render()},600)})};a.appendChild(tb);w.appendChild(a);b.appendChild(w)})});
 C.appendChild(b)}
var instructieView={week:'',data:null,pending:false,request:0,panel:null,content:null};
function instructieLaden(week){
 var v=instructieView,id=++v.request;v.week=week||'';v.pending=true;
 v.content.replaceChildren(el('p','Je instructies worden opgehaald…'));
 var opts={credentials:'same-origin',cache:'no-store'};
 if(typeof AbortSignal!=='undefined'&&AbortSignal.timeout)opts.signal=AbortSignal.timeout(20000);
 return fetch('/api/mm/dashboard?vorm=instructies&json=1'+(v.week?'&week='+encodeURIComponent(v.week):''),opts).then(function(r){if(!r.ok)throw Error('laden');return r.json()}).then(function(data){
  if(id!==v.request)return;
  if(!data||data.ok===false||!Array.isArray(data.lijst))throw Error('ongeldige instructies');
  v.data=data;v.pending=false;
  renderInstructies(D,v.content,data,{projectNaam:naamVan,onWeek:instructieLaden,onRetry:function(){return instructieLaden(v.week)}});
 }).catch(function(){if(id!==v.request)return;v.pending=false;renderInstructies(D,v.content,{}, {error:true,onRetry:function(){return instructieLaden(v.week)}})});
}
function instructiesKaart(){
 var v=instructieView;
 if(!v.panel){v.panel=el('section',null,'task-receipt project-stand');v.content=el('div',null,'instructies');v.panel.appendChild(v.content)}
 C.appendChild(v.panel);
 if(!v.data&&!v.pending)instructieLaden(v.week);
}
function onderdeelKaart(id){var b=el('section',null,'task-receipt project-stand'),rw=findRow('dashboard'),od=((rw&&rw.onderdelen)||[]).find(function(o){return o.id===id})||{};b.appendChild(el('strong',naamVan(id)));
 if(id==='kosten'&&S.capaciteit){var capaciteitBlok=el('div');capaciteitBlok.innerHTML=capaciteitHtml(S.capaciteit)+capacityMeasurementHtml(S.capaciteit.capacityEngine);b.appendChild(capaciteitBlok)}
 if(od.doel&&od.doel.waarde!=null)rij(b,'Doel',number(od.doel.waarde)+' '+(od.doel.eenheid||'')+(od.doel.datum?' op '+deadline(od.doel.datum):''));
 radarBlok(b,[id]);
 var vr=(S.vragen||[]).filter(function(q){return q.project===id});if(vr.length)wachtBlok(b,vr,[]);
 bezigBlok(b,[id]);klaarBlok(b,[id]);
 var l=[];(S.sturing&&S.sturing.rijen||[]).forEach(function(r){(r.output&&r.output.inzet||[]).forEach(function(x){if(x.project===id&&onoZichtbaar(x))l.push(x)})});
 sectie(b,'Wat we doen',l.length);if(!l.length)p(b,'Er staan geen acties.');l.slice(0,12).forEach(function(x){onoRegel(b,x,'')});
 C.appendChild(b)}
// Henkjan 4 dec 2026: "Laten we op hnkjn.me een ingang maken die meteen prompt inschiet als we iets wijzigen aan hnkjn.me zelf . Zodat dat altijd consistent blijft ."
// Regie → hnkjn.me wijzigen: zijn wens gaat met het hele regelboek (CLAUDE.md, ?vorm=bouwprompt) als opdracht naar een Claude-chat in de desktopapp; één bouwer.
function wijzigKaart(){var sec=el('section',null,'task-receipt project-stand');sec.appendChild(el('strong','hnkjn.me wijzigen'));
 p(sec,'Schrijf wat je anders wilt aan hnkjn.me. Je wens gaat met alle regels naar een Claude-chat, zodat hnkjn.me overal hetzelfde blijft werken.');
 var f=el('form',null,'doelveld'),t=el('textarea');t.rows=3;t.style.cssText='width:100%;box-sizing:border-box;border:1px solid #000;border-radius:16px;padding:12px;font:inherit;color:#000;background:#fff';t.maxLength=1500;t.setAttribute('aria-label','Wat wil je anders aan hnkjn.me?');f.appendChild(t);var melding=el('p');
 var a=el('div',null,'actions gelijk'),go=el('button','Start','choice primary');go.type='submit';a.appendChild(go);var r=el('button','Bekijk de regels','klein');r.type='button';r.onclick=function(){modal('Regels van hnkjn.me','','/api/mm/dashboard?vorm=bouwprompt')};a.appendChild(r);f.appendChild(a);f.appendChild(melding);
 f.onsubmit=async function(e){e.preventDefault();var w=String(t.value||'').trim();if(w.length<4){melding.textContent='Schrijf eerst wat je anders wilt.';return}go.disabled=true;melding.textContent='Wordt klaargezet…';
  try{var x=await raw({doe:JSON.stringify({coach:{actie:'bouwwens',tekst:w}})});if(!x||!x.ok)throw x;openUrl(x.link);t.value='';melding.textContent='Claude-chat geopend met je wens en alle regels. Druk daar op versturen.'}catch(err){melding.textContent=(err&&err.fout)||'Niet gelukt; probeer opnieuw.'}go.disabled=false};
 sec.appendChild(f);C.appendChild(sec);return sec}
function regieKaart(){if(regieSub==='wijzig')return wijzigKaart();if(regieSub==='health')return healthKaart(distProject);if(regieSub==='opgeruimd')return opgeruimdKaart(distProject);if(regieSub==='instructies')return instructiesKaart();return onderdeelKaart(regieSub)}
// Seizoen en momentum (Henkjan 2 dec 2026: "maak voor boeken aparte calculatie op basis van eerdere jaren. Zodat we momentum max meepakken maar niet adverteren als toch al verkoopt"):
// verwachting uit eerdere jaren per boek, het momentum dat vorig jaar wel en nu niet verkoopt, en per boek wat de ads doen.
function seizoenBlok(n,ids){
 var z=null;(ids||[]).some(function(id){z=S.seizoen&&S.seizoen[id];return !!z});if(!z||!z.per)return;
 var usd=function(x){return x==null?'onbekend':'$'+number(Math.round(x))},MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'],mnd=MND[Number(String(z.maand).slice(5,7))-1]||'december';
 // UX-audit 2 dec 2026: één regel royalty als toelichting onder de stand (geen tweede 'verwacht'), de rest achter een uitklapregel
 var p1=el('p');p1.appendChild(el('strong','Seizoen '));p1.appendChild(el('span','royalty '+mnd+' volgens eerdere jaren '+usd(z.verwacht)+' ('+usd(z.laag)+' tot '+usd(z.hoog)+') · vorig jaar '+usd(z.vorigJaarDec)));n.appendChild(p1);
 var hoofdN=n;n=el('details');n.appendChild(el('summary','Per boek, momentum en advertenties'));hoofdN.appendChild(n);
 var t=el('table',null,'geldtabel'),kop=el('tr');['Boek','November nu','Factor','Verwacht','Vorig jaar'].forEach(function(k){kop.appendChild(el('th',k))});t.appendChild(kop);
 z.per.slice(0,7).forEach(function(p){var tr=el('tr');tr.appendChild(el('th',p.boek));tr.appendChild(el('td',usd(p.novNu)));tr.appendChild(el('td','×'+String(p.factor).replace('.',',')));tr.appendChild(el('td',usd(p.verwacht)));tr.appendChild(el('td',usd(p.vorigDec)));t.appendChild(tr)});
 n.appendChild(t);
 var gat=z.per.filter(function(p){return p.momentumGat>=200}).sort(function(a,c){return c.momentumGat-a.momentumGat});
 if(gat.length){var p2=el('p');p2.appendChild(el('strong','Momentum dat ontbreekt '));p2.appendChild(el('span',usd(z.momentumGat)+' verkocht vorig jaar wel en nu niet: '+gat.slice(0,3).map(function(p){return p.boek+' '+usd(p.momentumGat)+(p.janFactor!=null&&p.janFactor>=0.8?' (ook januari: vorig seizoen ×'+String(p.janFactor).replace('.',',')+')':'')}).join(' · ')));n.appendChild(p2)}
 var ad=z.per.filter(function(p){return p.advies});
 if(ad.length){var p3=el('p');p3.appendChild(el('strong','Ads, laatste 30 dagen '));p3.appendChild(el('span',usd(z.ads30&&z.ads30.kosten)+' voor '+number(z.ads30&&z.ads30.aankopen||0)+' kopers'));n.appendChild(p3);
  ad.sort(function(a,c){return (c.advies.kosten||0)-(a.advies.kosten||0)}).slice(0,6).forEach(function(p){var a=p.advies,w=el('p');w.appendChild(el('strong',p.boek+' · '+({verdient:'ads verdienen',rang:'rang beschermen','geen-kopers':'ads uit',claimt:'verkoopt toch al','alleen-ads':'alleen via ads, verlies',twijfel:'verlies naast eigen verkoop',vanzelf:'verkoopt vanzelf'}[a.soort]||a.soort)+' '));
   w.appendChild(el('span',(a.kosten?usd(a.kosten)+' ads · '+a.aankopen+' kopers · '+(a.aandeel!=null?Math.round(a.aandeel)+'% van de verkopen · ':'')+'royalty uit ads '+usd(a.royaltyUitAds)+'. ':'')+a.tekst));n.appendChild(w);
   if(a.campagnes&&a.campagnes.length){var b=el('button','Per campagne','linkknop');b.type='button';b.onclick=function(){modal(p.boek+' · campagnes, laatste 30 dagen',a.campagnes.map(function(c){return c.naam+' · '+usd(c.kosten)+' · '+c.aankopen+' kopers · '+c.oordeel}).join('\n'))};w.appendChild(D.createTextNode(' '));w.appendChild(b)}})}
 n.appendChild(el('p','Alleen maandtotalen uit eerdere jaren: hoe december binnen de maand verloopt staat er niet in. Elke ochtend opnieuw berekend.'))}
// Bezig met harde voortgang: vier stappen Opgepakt · Gedaan · Live · Gemeten met tijden, en één stand (Werkt nu, Wacht op jou, Vast, Stilgevallen, Gepland).
var BZ_GROEP={werkt:'Werkt nu',opgepakt:'Wordt opgepakt',jou:'Wacht op jou',vast:'Vast',stil:'Stilgevallen',gepland:'Gepland'};
function wkTijd(t){try{return new Intl.DateTimeFormat('nl-NL',{timeZone:'America/Curacao',weekday:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(t))}catch(_){return''}}
function bezigKaart(w,x,b,projNaam,vs){
 var bk=b.balk||{},rij=el('div',null,'bezigstappen');
 [['Opgepakt',bk.opgepakt?1:0,bk.opgepakt?wkTijd(bk.opgepakt):''],['Gedaan',bk.gedaan||0,bk.gedaanTekst||''],['Live',bk.live?1:0,''],['Gemeten',0,bk.meet?dagKort(bk.meet):'']].forEach(function(s0){
  var d=el('div',null,'bezigstap'),c=el('i');if(s0[1]>=1)c.className='vol';else if(s0[1]>0)c.style.background='linear-gradient(90deg,#000 '+Math.round(s0[1]*100)+'%,#fff '+Math.round(s0[1]*100)+'%)';
  d.appendChild(c);d.appendChild(el(s0[1]>=1?'strong':'span',s0[0]));if(s0[2])d.appendChild(el('span',s0[2]));rij.appendChild(d)});
 w.appendChild(rij);
 var st=el('p');st.appendChild(el('strong',(BZ_GROEP[b.groep]||'Stand')+' '));st.appendChild(el('span',mens(b.zin)));w.appendChild(st);
 var vp=el('p');vp.appendChild(el('strong','Voorspeld '));vp.appendChild(el('span',mens([vs,projNaam,inzetTekst(x)].filter(Boolean).join(' · '))));w.appendChild(vp);
 var bo=x.bouwtOp;if(bo&&((bo.lessen||[]).length||(bo.uitslagen||[]).length)){var bp=el('p');bp.appendChild(el('strong','Bouwt op '));bp.appendChild(el('span',bouwtOpZin(bo)));w.appendChild(bp)}
}
// Henkjan 3 dec 2026: "iedere nieuwe ONO moet profiteren van geleerde van alle ono s": bij elke actie staat waarop hij bouwt
function bouwtOpZin(bo){var n=(bo.lessen||[]).length,u=(bo.uitslagen||[]).length,pr=(bo.projecten||[]).map(function(id){var q=project(id);return q?q.naam:id}).filter(Boolean),d=[];
 if(n)d.push(n+(n===1?' les':' lessen'));if(u)d.push(u+' gemeten '+(u===1?'actie':'acties'));
 return d.join(' en ')+(pr.length?' uit '+pr.slice(0,3).join(', '):'')+((bo.uitvoering||[]).length?' · let op: '+bo.uitvoering.map(function(y){return y.wat.charAt(0).toLowerCase()+y.wat.slice(1)}).join(', '):'')}
function onoRegel(n,x,projNaam){
 var f=faseVan(x),v=x.verwachting||{},e=x.evaluatie,m=v.meetmoment||x.planMeetmoment,nu=Date.now(),heeftV=v.waarde!=null;
 var marge=v.laag!=null&&v.hoog!=null?' ('+waardeTekst(v.laag,'$'===String(v.eenheid||'')[0]?'$':'',false).trim()+' tot '+waardeTekst(v.hoog,'$'===String(v.eenheid||'')[0]?'$':'',false).trim()+')':'';
 var vs=heeftV?waardeTekst(v.waarde,v.eenheid,true)+marge:'voorspelling wordt gemaakt';
 var wanneer=function(t){return (dagKort(t)===dagKort(new Date().toISOString())?'vandaag ':dagKort(t)+' ')+(hhmm(t)||'')};
 var stand=f==='Voorstel'?(x.jaNodig&&!startKlaar(x).length?x.werkMinuten+' min werk · wacht op jouw Start ('+x.jaNodig+')':!startKlaar(x).length?x.werkMinuten+' min werk · start nu vanzelf':'wordt herzien: '+startKlaar(x).join(', ')):f==='Gestart'||f==='Bezig'||f==='Geleverd'?(m&&Date.parse(m)<=nu?'meten is nu aan de beurt':m?'meten '+dagKort(m):''):f==='Gemeten'?'gemeten, nog geen eindoordeel'+(e&&e.volgendeToets?' · opnieuw '+dagKort(e.volgendeToets):''):(e&&e.fout!=null?(e.fout>=0?'raak':'onder voorspelling')+' · werkelijk '+waardeTekst(e.waarde,v.eenheid,false):'');
 if(f==='Bezig'){var t=(S.lopend||[]).find(function(y){return String(y.opdracht||'').indexOf(String(x.ref||'').replace(/^output:/,''))>=0&&y.status==='bezig'});if(t&&t.stap)stand='nu: '+eersteZin(t.stap.tekst,50)+(m?' · meten '+dagKort(m):'')}
 if(f==='Gemeten'||f==='Geleerd')vs='voorspeld '+(heeftV?waardeTekst(v.waarde,v.eenheid,true)+marge:'onbekend');
 var w=el('div',null,'onoregel');w.appendChild(el('p',null,'titel')).appendChild(el('strong',schoonTitel(x.titel||x.wat,80)));reactieRegel(w,x);
 if(f==='Bezig'||f==='Ligt stil')bezigKaart(w,x,bz(x),projNaam,vs);else w.appendChild(el('p',mens([f,projNaam,vs,inzetTekst(x),stand].filter(Boolean).join(' · '))));
 if(f==='Geleerd'&&e&&e.les){var lp=el('p');lp.appendChild(el('strong','Geleerd '));lp.appendChild(el('span',mens(kortZin(e.les,170))));w.appendChild(lp)} // UX-audit 2 dec 2026: Les, Onderzoek en Eigen toets staan onder Details
 var r=el('div',null,'onoknoppen');
 if(f==='Voorstel'){var st=el('button','Start','klein');st.type='button';st.title='Nu starten, niet wachten';st.onclick=function(){startOno(x)};r.appendChild(st)}
 var det=el('button','Details','klein');det.type='button';det.title='Wat, waar, waarom, berekening, meten en de les';det.onclick=function(){contextModal(x)};r.appendChild(det);if(/^output:/.test(String(x.ref||''))){var rg=el('button','Reageer','klein');rg.type='button';rg.onclick=function(){onoContext=x;reply='';updateOnoContext();var m=D.getElementById('message');if(m)m.focus();say('Typ je reactie op: '+schoonTitel(x.titel||x.wat,70))};r.appendChild(rg)}
 var her=el('button',x.herhaal?'Herhaal: '+x.herhaal:'Herhaal','klein');her.type='button';her.title='Herhalen instellen';her.onclick=function(){herOpen=herOpen===x.ref?'':x.ref;render()};r.appendChild(her);
 // Henkjan 2 dec 2026: "Ik moet met 1 klik kunnen verwijderen en dat is echt verwijderen en alles stoppen ... in iedere fase": weg uit alle lijsten, gekoppelde taken dicht, uitvoerder stopt alles wat eraan hangt.
 var weg=el('button','Weg','klein');weg.type='button';weg.title='Weg, alles wat eraan hangt stopt, en de poort leert ervan';weg.onclick=function(){verwijderOno(x)};r.appendChild(weg);
 if(x.link&&(f==='Geleverd'||f==='Gemeten'||f==='Geleerd')){var bk=el('button','Bekijk resultaat','klein');bk.type='button';bk.onclick=function(){modal(schoonTitel(x.titel||x.wat,90),x.intentie||'',x.link)};r.appendChild(bk)}
 w.appendChild(r);
 if(herOpen===x.ref){var hp=el('div',null,'herpills');['Eenmalig','Dagelijks','Wekelijks','Maandelijks'].forEach(function(k){var rit=k==='Eenmalig'?'':k.toLowerCase();var b=button(hp,k,function(){var meld=statusMelder();x.herhaal=rit;herOpen='';render();raw({doe:JSON.stringify({coach:{actie:'herhaal',project:x.project,ref:x.ref,ritme:rit}})}).then(function(u){meld(u.bericht||'')}).catch(function(e){meld(e.fout||'Niet opgeslagen; probeer opnieuw.')})},(x.herhaal||'')===rit)});w.appendChild(hp)}
  n.appendChild(w);return w;
}
// Henkjan 2 dec 2026: "Ik moet ook meteen kunnen activeren van voorstel": één tik, de taak staat er meteen en de oppakker start.
// Henkjan 3 dec 2026: "Als ik op start klik gebeurt er niets": de tik zet de actie meteen op Gestart (weg uit Voorstellen, onder Bezig in beeld); bij een fout komt hij terug
function startOno(x){var meld=statusMelder(),wb=x.planBegin,wg=x.gestartOp,wt=x.startTaak,wk=x.tk,nuI=new Date().toISOString();x.planBegin=new Date(Date.now()-1000).toISOString();x.gestartOp=nuI;x.startTaak=x.startTaak||'start';x.tk={s:'wacht',a:nuI};x.jaVanHenkjan=x.jaVanHenkjan||nuI;x._bz=null;render(); // meteen onder Bezig als Wordt opgepakt, niet als Taak is weg
 if(typeof startVoortgang==='function')startVoortgang(schoonTitel(x.titel||x.wat,70),'gestart, een uitvoerder pakt het binnen een minuut op',x.project);meld('Bezig: '+schoonTitel(x.titel||x.wat,60)+'. Een uitvoerder pakt het binnen een minuut op.');
 raw({doe:JSON.stringify({coach:{actie:'start',project:x.project,ref:x.ref}})}).then(function(u){var b=u.bericht||'Gestart.';meld(b);if(u.taak)x.startTaak=u.taak;toonItemStatus(x.ref,b);refresh().catch(function(){})}).catch(function(e){x.planBegin=wb;x.gestartOp=wg;x.startTaak=wt;x.tk=wk;x._bz=null;var f=(e&&e.fout)||'Starten lukte niet; probeer opnieuw.';render();toonItemStatus(x.ref,f);meld(f)}); // Henkjan 3 dec 2026: na Start blijft de actie onder Bezig, of komt terug met de reden erbij; nooit stil terugspringen
}
function hefboom(x,r){var v=(x.verwachting||{}),g=r&&r.doel;if(v.waarde==null||!g||!g.waarde||v.eenheid!==g.eenheid)return -1;return (Number(v.waarde)/g.waarde)/((Number(x.werkMinuten)||120)/60)}
function stopOno(x){var meld=statusMelder(),was=x.sturing;x.sturing={wens:'niet-doen'};render();raw({doe:JSON.stringify({coach:{actie:'output',project:x.project,ref:x.ref,versie:x.versie,wens:'niet-doen'}})}).then(function(u){meld(u.bericht||'Gestopt: de uitvoerder zet het stil.')}).catch(function(e){x.sturing=was;render();meld((e&&e.fout)||'Stoppen lukte niet; probeer opnieuw.')})}
function verwijderOno(x,tweede,meld){
 meld=meld||statusMelder();
 var was=x.sturing;x.sturing={wens:'verwijder'};render();
 raw({doe:JSON.stringify({coach:{actie:'output',project:x.project,ref:x.ref,versie:x.versie,wens:'verwijder'}})}).then(function(u){meld(u.bericht||'Weg. Wat eraan hing stopt, en zoiets komt niet meer terug.')}).catch(function(e){
  if(e&&e.vernieuw&&!tweede){refresh().then(function(){var r=onoItems(null).find(function(o){return o.x.ref===x.ref&&o.x.project===x.project});if(r)verwijderOno(r.x,true,meld)}).catch(function(){});return}
  x.sturing=was;render();meld((e&&e.fout)||'Verwijderen lukte niet; probeer opnieuw.')});
}
function onoItems(ids){var uit=[];(S.sturing&&S.sturing.rijen||[]).forEach(function(r){if(ids&&ids.indexOf(r.id)<0)return;(r.output&&r.output.inzet||[]).forEach(function(x){if(onoZichtbaar(x))uit.push({x:x,r:r})})});return uit}
// "Als ik aantal OnO's heb aangeklikt met verplichte voorspelling heb ik met marge een stap naar mijn doel gemaakt. Dit moet ik dus zien. EN moet later blijken of dat echt zo was."
// Henkjan 2 dec 2026 (voorbeeld https://claude.ai/artifact/MJq4HnwgLrusyja1qfTAzb, "Ok voer door"): halen we het doel, en wat brengen de voorstellen?
// doelStand rekent één keer voor een project: geboekt/gemeten, tempo tot de einddatum, gestarte acties en de gekozen voorstellen, allemaal in de eenheid van het doel.
function ehKern(e){return String(e||'').toLowerCase().replace(/\b(extra|meer|nieuwe)\b/g,'').replace(/\bper\s+(\d+\s+)?(dag|dagen|week|weken|maand)\b/g,'').replace(/\bin\s+(\d{4}-\d{2}|januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)\b/g,'').replace(/[^a-z0-9$%]+/g,' ').trim()}
function ehGelijk(a,b){var x=ehKern(a),y=ehKern(b);return !!x&&!!y&&(x===y||x.indexOf(y)===0||y.indexOf(x)===0)} // "aankopen" en "aankopen per 7 dagen" tellen als dezelfde eenheid
var voorstelAan=new Set(); // voorstellen die Henkjan koos (alleen deze pagina); standaard is niets gekozen (UX-audit 2 dec 2026)
function doelStand(r){
 var g=r&&r.doel;if(!g||g.waarde==null)return null;var eh=g.eenheid||'',eind=g.datum?Date.parse(g.datum+'T23:59:59-04:00'):Infinity,nuMs=Date.now(),z={r:r,g:g,eh:eh,v:0,lo:0,hi:0,k:0,vv:0,vlo:0,vhi:0,vk:0,voorstellen:[]};
 (r.output&&r.output.inzet||[]).forEach(function(x){var f=faseVan(x),q=x.verwachting||{};if(!onoZichtbaar(x)||q.waarde==null||!ehGelijk(q.eenheid,eh)||x.soort==='blokkade'||(Date.parse(q.meetmoment)||Infinity)>eind)return;var w=Number(q.waarde)||0,l=Number(q.laag!=null?q.laag:q.waarde)||0,h=Number(q.hoog!=null?q.hoog:q.waarde)||0;
  if(['Bezig','Geleverd','Ligt stil'].indexOf(f)>=0){z.v+=w;z.lo+=l;z.hi+=h;z.k++;if(f==='Ligt stil')z.ks=(z.ks||0)+1}else if(f==='Voorstel'&&voorstelAan.has(x.ref)){z.vv+=w;z.vlo+=l;z.vhi+=h;z.vk++}});
 z.dg=g.datum?Math.max(0,Math.ceil((eind-nuMs)/864e5)):null;var vandaag=new Date(nuMs-4*3600000).toISOString().slice(0,10);
 var MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];z.dk=function(d){return Number(d.slice(8))+' '+MND[Number(d.slice(5,7))-1].slice(0,3)};
 var mm=/(\d{4})-(\d{2})/.exec(eh),geld=/^\$|usd|winst|omzet|royalty/i.test(eh);z.geld=geld;
 z.ehTekst=eh.replace(/^\$\s*/,'').replace(/(\d{4})-(\d{2})/,function(a,y,m){return MND[Number(m)-1]});
 z.fmt=function(x){return geld&&/^\$/.test(eh)?(x<0?'-$':'$')+number(Math.round(Math.abs(x))):/%/.test(eh)?number(Math.round(x*10)/10):number(Math.round(x))}; // aantallen altijd heel
 z.nu=r.nu&&typeof r.nu.waarde==='number'?r.nu.waarde:null;z.tempo=null;z.tempoDagen=0;z.basis=null;z.nuTekst='';z.tempoTekst='';
 var O=geld&&S.omzet&&S.omzet[r.id];
 if(O){var winst=/winst|saldo/i.test(eh),waarde=function(x){return winst?x[0]-x[1]:x[0]},dagen=Object.keys(O).filter(function(d){return d<vandaag}).sort(),laatst=dagen.length?dagen[dagen.length-1]:'',rec=dagen.slice(-7);z.tempoDagen=rec.length;
  if(rec.length)z.tempo=rec.reduce(function(a,d){return a+waarde(O[d])},0)/rec.length;
  var start=mm?mm[1]+'-'+mm[2]+'-01':null;
  if(start&&z.tempo!=null){var geboekt=0,ontbreekt=0;for(var t=Date.parse(start+'T12:00:00Z');t<Date.parse(vandaag+'T12:00:00Z');t+=864e5){var d=new Date(t).toISOString().slice(0,10);if(O[d])geboekt+=waarde(O[d]);else ontbreekt++}
   if(O[vandaag])geboekt+=waarde(O[vandaag]);z.nu=geboekt;z.basis=geboekt+z.tempo*(ontbreekt+(z.dg||0));z.tempoEind=z.basis;
   z.nuTekst=z.fmt(geboekt)+' geboekt in '+MND[Number(mm[2])-1]+(ontbreekt?'':(O[vandaag]?'':' · bijgewerkt t/m '+z.dk(laatst)))}
  if(z.tempo!=null)z.tempoTekst=z.fmt(z.tempo)+' '+(winst?'winst':'omzet')+' per dag'+(z.basis!=null?' → '+z.fmt(z.basis)+' op '+z.dk(g.datum):'')+(z.tempoDagen<3?' · nog onzeker, '+z.tempoDagen+(z.tempoDagen===1?' dag':' dagen')+' gemeten':'')}
 // UX-audit 2 dec 2026: een meting ouder dan 2 dagen geeft geen 'doel gehaald'; dan is het onbekend
 var nd=r.nu&&r.nu.datum?String(r.nu.datum).slice(0,10):'';if(!geld&&z.nu!=null&&/^\d{4}-\d{2}-\d{2}$/.test(nd)&&nuMs-Date.parse(nd+'T23:59:59-04:00')>2*864e5)z.oud=nd;
 if(!z.nuTekst)z.nuTekst=z.nu!=null?z.fmt(z.nu)+' gemeten'+(nd?' op '+z.dk(nd):'')+(z.oud?' · te oud, de meting wordt hersteld':''):'nog niet gemeten';
 if(z.basis==null)z.basis=z.nu;z.metLopend=z.basis!=null?z.basis+z.v:null;z.verw=z.metLopend!=null?z.metLopend+z.vv:null;
 var heel=!geld&&!/%/.test(eh);if(heel&&z.verw!=null)z.verw=Math.round(z.verw); // aantallen heel, ook in het percentage
 z.pct=z.verw!=null&&g.waarde>0?Math.round(z.verw/g.waarde*100):null;z.gat=z.verw!=null?Math.max(0,g.waarde-z.verw):null;z.gatLopend=z.metLopend!=null?Math.max(0,g.waarde-z.metLopend):null;
 return z;
}
// Henkjan 2 dec 2026: "Ik moet makkelijk doel kunnen wijzigen." Eén tik op Wijzig doel: getal, eenheid, datum en omschrijving, Opslaan. Typen in de chat kan ook.
function doelKnop(n,r){var b=el('button',r&&r.doel&&r.doel.waarde!=null?'Wijzig doel':'Doel zetten','klein');b.type='button';b.onclick=function(){doelForm(n,r,b)};var a=el('div',null,'onoknoppen');a.appendChild(b);n.appendChild(a)}
function doelForm(n,r,knop){if(n.querySelector&&n.querySelector('.doelform'))return;var g=(r&&r.doel)||{},f=el('form',null,'doelform stand-blok'),veld=function(label,type,waarde,naam){var l=el('label',null,'doelveld');l.appendChild(el('strong',label+' '));var i=D.createElement('input');i.type=type;i.name=naam;i.value=waarde==null?'':String(waarde);if(type==='number'){i.min='0';i.step='any'}l.appendChild(i);f.appendChild(l);return i};
 var tekst=String(g.tekst||'').replace(/\s*\(op [^)]*\)\s*$/,'');
 var iw=veld('Getal','number',g.waarde,'waarde'),ie=veld('Eenheid','text',g.eenheid||'','eenheid'),idt=veld('Datum','date',g.datum||'','datum'),it=veld('Omschrijving','text',tekst,'tekst');
 // Henkjan 2 dec 2026: meteen feedback op het doel terwijl je typt, op basis van wat loopt, hoe vaak acties uitkwamen, de radar, het seizoen en wat buiten speelt
 var fb=el('div',null,'doelfeedback');f.appendChild(fb);var tik=0,toon=function(){clearTimeout(tik);tik=setTimeout(function(){fb.innerHTML='';var w=Number(String(iw.value).replace(',','.'));if(!(w>0))return;doelFeedback(fb,r,{waarde:w,eenheid:ie.value.trim()||g.eenheid,datum:idt.value||g.datum},{neem:function(x){iw.value=String(x);toon()}})},150)};
 [iw,ie,idt].forEach(function(i){i.oninput=toon;i.onchange=toon});toon();
 var a=el('div',null,'onoknoppen'),op=el('button','Opslaan','klein aan');op.type='submit';a.appendChild(op);var an=el('button','Annuleer','klein');an.type='button';an.onclick=function(){f.remove()};a.appendChild(an);f.appendChild(a);
 f.onsubmit=function(e){e.preventDefault();var meld=statusMelder(),pid=r&&r.id||selected;op.disabled=true;act({actie:'doel',project:pid,waarde:iw.value,eenheid:ie.value.trim(),datum:idt.value,tekst:it.value.trim()}).then(function(x){if(x&&x.ok!==false){f.remove();meld(x.bericht||'Doel gewijzigd.')}else op.disabled=false})};
 if(knop&&knop.parentNode)knop.parentNode.parentNode.insertBefore(f,knop.parentNode.nextSibling);else n.appendChild(f);iw.focus()}
// Doelfeedback (Henkjan 2 dec 2026: "feedback op doel op basis van geleerde ONOS" + "neem totale context die bekend is goed mee . En ook alle andere externe variablen relevant").
function doelFeedback(n,r,nieuw,opt){opt=opt||{};var g0=r&&r.doel||{},nd={waarde:nieuw&&nieuw.waarde!=null?nieuw.waarde:g0.waarde,eenheid:nieuw&&nieuw.eenheid||g0.eenheid||'',datum:nieuw&&nieuw.datum||g0.datum||''};
 var r2={};for(var k in r)r2[k]=r[k];r2.doel={};for(var k2 in g0)r2.doel[k2]=g0[k2];r2.doel.waarde=nd.waarde;r2.doel.eenheid=nd.eenheid;r2.doel.datum=nd.datum;
 var z=doelStand(r2);if(!z)return null;var eh=z.eh,tr=S.treffers||{},pt=tr.per&&tr.per[r.id]||{raak:0,mis:0},kans=(pt.raak+pt.mis)>=5?{raak:pt.raak,mis:pt.mis,bron:'project'}:tr.alle?{raak:tr.alle.raak,mis:tr.alle.mis,bron:'alle'}:null;
 var inz=(r.output&&r.output.inzet||[]).filter(function(x){var q=x.verwachting||{};return onoZichtbaar(x)&&q.waarde!=null&&ehGelijk(q.eenheid,eh)&&x.soort!=='blokkade'}),vs=inz.filter(function(x){return faseVan(x)==='Voorstel'}),basisL=vs.length?vs:inz;
 var gem=basisL.length?{w:basisL.reduce(function(a,x){return a+Number(x.verwachting.waarde)||0},0)/basisL.length,min:basisL.reduce(function(a,x){return a+(Number(x.werkMinuten)||120)},0)/basisL.length,n:basisL.length}:null;
 var o=doelOordeel({doel:Number(nd.waarde),dg:z.dg,basis:z.basis,v:z.v,lo:z.lo,hi:z.hi,k:z.k,kans:kans,gem:gem,heel:!z.geld&&!/%/.test(eh),fmt:z.fmt});
 var box=el('div',null,'stand-blok doeloordeel');var kop=el('p',null,'oordeel');kop.appendChild(el('strong',o.kop));box.appendChild(kop);
 if(o.verwacht!=null&&nd.waarde>0){var schaal=Math.max(nd.waarde,o.verwacht||0)||1,b=el('div',null,'doelbalk'),seg=function(c,van,tot){if(tot<=van)return;var s0=el('span',null,c);s0.style.left=Math.max(0,van/schaal*100)+'%';s0.style.width=Math.max(0.6,(tot-van)/schaal*100)+'%';b.appendChild(s0)};
  seg('b1',0,Math.max(0,o.realistisch));seg('b3',Math.max(0,o.realistisch),o.verwacht);var lijn=el('i',null,'doellijn');lijn.style.left=Math.min(100,nd.waarde/schaal*100)+'%';b.appendChild(lijn);box.appendChild(b);
  var lg=el('div',null,'doellegenda');[['b1','realistisch '+z.fmt(o.realistisch)],['b3','als alles uitkomt '+z.fmt(o.verwacht)],['lijn','doel '+z.fmt(nd.waarde)]].forEach(function(x){var s1=el('span');s1.appendChild(el('i',null,x[0]));s1.appendChild(D.createTextNode(x[1]));lg.appendChild(s1)});box.appendChild(lg)}
 rij(box,'Nu',z.nuTekst+(z.tempoTekst?' · '+z.tempoTekst:''));
 o.regels.forEach(function(x){rij(box,x[0],x[1])});
 // Binnen: radar, wat op Henkjan wacht, meting
 var binnen=[],rd=S.radar&&S.radar[r.id],open=rd?(rd.vondsten||[]).filter(function(v){return !v.genegeerd&&v.taakStatus!=='klaar'}):[];
 if(rd)binnen.push(open.length?'radar: '+open.length+(open.length===1?' open punt: ':' open punten: ')+open.slice(0,2).map(function(v){return kortZin(v.titel,60)}).join(' · '):'radar: alles in orde');
 var wq=(S.vragen||[]).filter(function(q){return q.project===r.id}).length;if(wq)binnen.push(wq+(wq===1?' vraag wacht':' vragen wachten')+' op jou');
 if(z.oud)binnen.push('meting is van '+mens(z.oud)+', te oud om zeker te zijn');
 if(binnen.length)rij(box,'Binnen',mens(binnen.join(' · ')));
 // Buiten: kalender in de periode, seizoen uit eerdere jaren, en wat uitvoerders over de situatie buiten vonden
 var vandaag=new Date(Date.now()-4*3600000).toISOString().slice(0,10),kal=nd.datum?kalenderExtern(vandaag,nd.datum):[];
 var sz=S.seizoen&&S.seizoen[r.id],ex=(S.extern&&S.extern[r.id])||[];
 var bu=el('div');kal.forEach(function(e){var q=el('p');q.appendChild(el('strong',dagKort(e.dag+'T12:00:00Z')+' '));q.appendChild(el('span',e.tekst));bu.appendChild(q)});
 if(sz&&sz.verwacht!=null){var q2=el('p');q2.appendChild(el('strong','Eerdere jaren '));q2.appendChild(el('span','royalty deze maand ongeveer $'+number(Math.round(sz.verwacht))+(sz.vorigJaarDec!=null?' · vorig jaar december $'+number(Math.round(sz.vorigJaarDec)):'')));bu.appendChild(q2)}
 ex.forEach(function(x){var q3=el('p');q3.appendChild(el('span',mens(kortZin(x.tekst,200))+' '));(x.bronnen||[]).forEach(function(u,i){var a0=el('a','bron '+(i+1));a0.href=u;a0.target='_blank';a0.rel='noopener';q3.appendChild(a0);q3.appendChild(D.createTextNode(' '))});bu.appendChild(q3)});
 if(!ex.length)bu.appendChild(el('p','Eigen onderzoek naar wat buiten speelt komt mee met de volgende voorstellen.'));
 var bk=el('p');bk.appendChild(el('strong','Buiten'));box.appendChild(bk);box.appendChild(bu);
 // Lessen: wat bij dit project geleerd is, met hoe vaak het bij ons klopte
 var ls=[],gz={};(r.output&&r.output.inzet||[]).forEach(function(x){var l=x.les;if(!l||!l.tekst||gz[l.k||l.tekst])return;gz[l.k||l.tekst]=1;var t=S.lesToets&&S.lesToets.per&&S.lesToets.per[l.k]||{};ls.push({t:l.tekst,b:t.bevestigd||0,w:t.weerlegd||0})});
 ls.sort(function(a,c){return (c.b-c.w)-(a.b-a.w)||c.b-a.b});
 if(ls.length)rij(box,'Lessen',mens(ls.slice(0,2).map(function(l){return kortZin(l.t,110)+(l.b||l.w?' (klopte '+l.b+'×, niet '+l.w+'×)':' (nog niet getoetst)')}).join(' · ')));
 var k3=el('div',null,'onoknoppen'),pl=function(t,fn,aan){var b0=el('button',t,'klein'+(aan?' aan':''));b0.type='button';b0.onclick=fn;k3.appendChild(b0)};
 if(o.advies!=null&&opt.neem)pl('Neem '+z.fmt(o.advies)+' (realistisch)',function(){opt.neem(o.advies)},o.oordeel==='Onwaarschijnlijk');
 if(opt.terug&&opt.oud&&opt.oud.waarde!=null&&opt.oud.waarde!==nd.waarde)pl('Zet terug naar '+z.fmt(opt.oud.waarde),function(){opt.terug(opt.oud)});
 if(opt.houd)pl('Houd '+z.fmt(nd.waarde),function(){opt.houd()},o.oordeel!=='Onwaarschijnlijk');
 if(k3.childNodes.length)box.appendChild(k3);
 n.appendChild(box);return o}
function stapNaarDoel(n,r,naam){
 var z=doelStand(r);if(!z)return;var scope=el('div');scope.setAttribute('data-aanwijs-project',r.id);n.appendChild(scope);n=scope;var g=z.g,fmt=z.fmt;
 var kop=el('p',null,'oordeel');kop.appendChild(el('strong',(naam&&naam!=='Stand'?naam+' · ':'')+(z.oud?'Onbekend of het doel gehaald wordt: niet gemeten sinds '+mens(z.oud):z.verw==null?'Nog niet te zeggen of het doel gehaald wordt':z.verw>=g.waarde?'Doel gehaald met wat loopt: verwacht '+fmt(z.verw)+' van '+fmt(g.waarde)+' ('+z.pct+'%)':'Doel nog niet gehaald: verwacht '+fmt(z.verw)+' van '+fmt(g.waarde)+' ('+z.pct+'%)')));n.appendChild(kop);
 if(z.verw!=null&&(z.k||z.vk))n.appendChild(el('p','Met tempo, gestarte acties'+(z.vk?' en gekozen voorstellen':'')+'. Marge '+fmt(z.basis+z.lo+z.vlo)+' tot '+fmt(z.basis+z.hi+z.vhi)+'.'));
 if(z.verw!=null&&g.waarde>0){var b=el('div',null,'doelbalk'),seg=function(c,van,tot){if(tot<=van)return;var s=el('span',null,c);s.style.left=Math.min(100,van/g.waarde*100)+'%';s.style.width=Math.max(0.6,Math.min(100,tot/g.waarde*100)-Math.min(100,van/g.waarde*100))+'%';b.appendChild(s)};
  var nu=Math.max(0,z.nu||0);seg('b1',0,nu);seg('b2',nu,z.basis);seg('b3',z.basis,z.metLopend);seg('b4',z.metLopend,z.verw);n.appendChild(b);
  var lg=el('div',null,'doellegenda');[['b1',z.geld?'geboekt':'gemeten',nu>0],['b2','tempo tot '+(g.datum?z.dk(g.datum):'einde'),z.basis>nu],['b3','gestarte acties',z.v>0],['b4','gekozen voorstellen',z.vv>0]].filter(function(x){return x[2]}).forEach(function(x){var s=el('span');s.appendChild(el('i',null,x[0]));s.appendChild(D.createTextNode(x[1]));lg.appendChild(s)});n.appendChild(lg)}
 var dl=el('div',null,'stand-blok');
 rij(dl,'Doel',fmt(g.waarde)+' '+z.ehTekst+(g.datum?' · nog '+z.dg+(z.dg===1?' dag':' dagen'):''));doelKnop(dl,r);
 rij(dl,'Nu',z.nuTekst);
 if(z.tempoTekst)rij(dl,'Tempo',z.tempoTekst);
 rij(dl,'Bezig',z.k?(z.k-(z.ks||0))+((z.k-(z.ks||0))===1?' actie':' acties')+(z.ks?' · '+z.ks+' ligt stil':'')+' · samen +'+fmt(z.v)+' ('+fmt(z.lo)+' tot '+fmt(z.hi)+')':'nog geen actie met voorspelling bezig');
 if(z.vk)rij(dl,'Gekozen',z.vk+(z.vk===1?' voorstel':' voorstellen')+' · +'+fmt(z.vv)+' ('+fmt(z.vlo)+' tot '+fmt(z.vhi)+')');
 rij(dl,'Nog nodig',z.gat==null?'onbekend tot er een meting is':z.gat>0?fmt(z.gat)+' extra'+(z.dg?(!z.geld&&z.gat/Math.max(1,z.dg)<1?' · ongeveer 1 per '+Math.round(Math.max(1,z.dg)/z.gat)+' dagen':' · '+fmt(z.gat/Math.max(1,z.dg))+' per dag'):''):'niets, doel wordt gehaald');
 n.appendChild(dl);return z;
}
// Voorstellen met wat elk bijdraagt aan het doel van zijn eigen project; kiezen rekent de balk meteen mee.
// Henkjan 2 dec 2026: "Ik moet hier knop hebben welke voorstellen ik wil generen pills dus . Maak ze intelligent ."
// Pills uit wat we van dit project weten: het gat tot het doel, seizoen en ads per boek, de kalender, de radar, bevestigde lessen en facilitaire diensten die nog niet ingezet zijn.
var voorstelGevraagd={};
function voorstelRichtingen(r){
 var z=doelStand(r),uit=[],ids=[r.id].concat((r.onderdelen||[]).map(function(d){return d.id})),voeg=function(label,ctx,uitleg){label=kortZin(label,40);if(uit.length<7&&!uit.some(function(x){return x.label===label}))uit.push({label:label,ctx:ctx,uitleg:uitleg||''})};
 // Henkjan 2 dec 2026: "Ik snap sinterklaas en kerst buttons niet": elke keuze zegt in één regel wat je krijgt; Sinterklaas alleen bij projecten voor Nederland en Curaçao
 var NL=['kadoly','keuzehulpen','taniakross','curacao','shop','chirurgie'],nl=ids.some(function(id){return NL.indexOf(id)>=0});
 var LIJST=LIJST_P; // projecten met een eigen lijst aanmeldingen of abonnees
 if(z&&z.gat>0)voeg('Gat dichten: +'+z.fmt(z.gat),'Nog nodig '+z.fmt(z.gat)+' '+z.ehTekst+' tot '+(z.g.datum||'de doeldatum')+'; kom met voorstellen die samen minstens de helft daarvan dichten.','3 voorstellen die samen zoveel mogelijk van de '+z.fmt(z.gat)+' tot je doel binnenhalen');
 ids.forEach(function(id){var sz=S.seizoen&&S.seizoen[id];if(!sz||!sz.per)return;
  var gat=sz.per.filter(function(p){return p.momentumGat>=100}).sort(function(a,c){return c.momentumGat-a.momentumGat})[0];if(gat)voeg('Momentum terug: '+gat.boek,gat.boek+' verkocht vorig jaar $'+Math.round(gat.momentumGat)+' meer in deze periode dan nu; win dat terug (organisch, prijs, ads alleen met winst).',gat.boek+' verdiende vorig jaar in deze weken $'+Math.round(gat.momentumGat).toLocaleString('nl-NL')+' meer; 3 voorstellen om dat terug te halen');
  var ad=sz.per.filter(function(p){return p.advies}).map(function(p){return p.advies.soort});
  if(ad.indexOf('alleen-ads')>=0||ad.indexOf('twijfel')>=0||ad.indexOf('geen-kopers')>=0)voeg('Ads met verlies stoppen','Seizoenkaart: campagnes die verlies maken of geen kopers brengen; stop of verlaag ze en zet het geld waar het winst maakt.','3 voorstellen om advertenties die meer kosten dan ze opbrengen te stoppen of te verlagen');
  if(ad.indexOf('rang')>=0)voeg('Rang beschermen tot 20 dec','Seizoenkaart: boeken waarvan de rang in de piek beschermd moet worden; alleen tot 20 december, binnen de grenzen.','3 voorstellen om je best lopende boeken hoog in Amazon te houden tijdens de kerstpiek');
  if(ad.indexOf('verdient')>=0)voeg('Winstgevende ads opschalen','Seizoenkaart: campagnes die winst maken; schaal op binnen de grenzen van mandaat B.','3 voorstellen om advertenties die winst maken groter te zetten, binnen je grenzen')});
 var vandaag=new Date(Date.now()-4*3600000).toISOString().slice(0,10);(z&&z.g.datum?kalenderExtern(vandaag,z.g.datum):[]).filter(function(e){return nl||!/sinterklaas/i.test(e.tekst)}).slice(0,2).forEach(function(e){var k=/kerst|18 tot 20 dec/i.test(e.tekst),sk=/sinterklaas/i.test(e.tekst),jan=/januari/i.test(e.tekst);voeg(k?'Kerstverkoop tot 20 dec':sk?'Sinterklaasverkoop tot 5 dec':jan?'Goede voornemens januari':kortZin(e.tekst,30),e.tekst+' ('+e.dag+').',k?'3 voorstellen die nu verkopen als kerstcadeau, zodat het vóór kerst binnen is':sk?'3 voorstellen die nog vóór pakjesavond op 5 december verkopen':jan?'3 voorstellen die inspelen op goede voornemens begin januari':'3 voorstellen rond '+mens(e.tekst))});
 ids.forEach(function(id){var rd=S.radar&&S.radar[id];(rd&&rd.vondsten||[]).filter(function(v){return !v.genegeerd&&v.taakStatus!=='klaar'}).slice(0,1).forEach(function(v){voeg(/meting|gemeten/i.test(v.titel)?'Achterstand in metingen wegwerken':'Lek uit de radar dichten','Radar: '+mens(v.titel)+'.',/meting|gemeten/i.test(v.titel)?'Eerst de cijfers bijwerken die achterlopen, zodat we weten wat werkt':'3 voorstellen om op te lossen wat de dagelijkse controle vond: '+mens(v.titel))})});
 var best=null;(r.output&&r.output.inzet||[]).forEach(function(x){var l=x.les,t=l&&S.lesToets&&S.lesToets.per&&S.lesToets.per[l.k];if(t&&t.bevestigd>t.weerlegd&&(!best||t.bevestigd>best.b))best={t:l.tekst,b:t.bevestigd}});if(best)voeg('Herhaal wat werkte','Bevestigde les ('+best.b+'×): '+best.t,'3 voorstellen die een aanpak herhalen die hier al '+best.b+' keer werkte');
 var gebruikt={};(r.output&&r.output.inzet||[]).forEach(function(x){if(onoZichtbaar(x)&&faseVan(x)!=='Voorstel')facilitairVan(x).l.forEach(function(k){gebruikt[k]=1})});
 [['zicht','Gevonden in Google en AI','3 voorstellen om gevonden te worden in Google en in antwoorden van AI-assistenten'],['videomind','Video die verkoopt','3 voorstellen met korte video\'s die naar een aankoop leiden'],['mailmind','Mail aan eigen lijst','3 voorstellen om de mensen die zich al aanmeldden te mailen'],['distributie','Organisch op de kanalen','3 voorstellen om gratis te posten op de kanalen die al klaarstaan'],['demandradar','Vraag die er al is','3 voorstellen op zoekvragen waar mensen nu al naar zoeken']].forEach(function(f){if(f[0]==='mailmind'&&!ids.some(function(id){return LIJST.indexOf(id)>=0}))return; // Henkjan 2 dec 2026: "Bij boeken . Een onzin statement": mail aan eigen lijst alleen bij een project dat echt een eigen lijst heeft
  if(!gebruikt[f[0]])voeg(f[1],'Nog niet ingezet bij dit project: '+FAC[f[0]]+' ('+FAC_UITLEG[f[0]]+'). Zet die in voor het doel.',f[2]+' (nog niet ingezet hier)')});
 return uit.slice(0,7)}
// Henkjan 2 dec 2026: "Ik snap sinterklaas en kerst buttons niet" en "Een geklikt maar wat gebeurt er dan ?": per keuze één regel wat je krijgt,
// en na een tik staat direct onder de keuzes wat er gebeurt: 3 voorstellen worden gemaakt, met de live stand van die opdracht; klaar = ze staan bovenaan onder Voorstellen.
// Henkjan 2 dec 2026 ("Ik wil niet hele tijd klikken wat moet ik doen ?"): de richtingen staan achter één dichte uitklapregel; voorstellen maken en starten gaat vanzelf.
function voorstelPills(n0,r){if(!r||!r.id)return;var rs=voorstelRichtingen(r);if(!rs.length)return;
 var n=el('details',null,'zelfrichting'),sm=el('summary');sm.appendChild(el('strong','Zelf richting geven'));n.appendChild(sm);if(rs.some(function(x){return voorstelGevraagd[r.id+'|'+x.label]}))n.open=true;n0.appendChild(n);
 p(n,'Hoeft niet: hnkjn.me maakt elke dag om 05:37 en 13:37 zelf voorstellen en start ze meteen. Wil je toch een richting, tik er een: een uitvoerder maakt er 3 voorstellen bij en start ze.');
 var lijst=el('div',null,'voorstelkeuzes'),stat=el('div',null,'voorstelstatus');
 var toonStat=function(){stat.innerHTML='';rs.forEach(function(x){var g=voorstelGevraagd[r.id+'|'+x.label];if(!g)return;var t=(g.taak&&S.opdrachten&&S.opdrachten[g.taak])||{id:g.taak||'',status:'wacht',opdracht:'Voorstellen: '+x.label};
  if(g.taak){var k=opdrachtKaart(Object.assign({},t,{opdracht:'3 voorstellen: '+x.label}),true);stat.appendChild(k)}else item(stat,'3 voorstellen: '+x.label,'Worden nu gemaakt. Ze komen bovenaan onder Voorstellen te staan.')})};
 rs.forEach(function(x){var kop='Maak NU 3 voorstellen voor project '+r.id+' in de richting die Henkjan koos op hnkjn.me: "'+x.label+'"',lo=Object.values(S.opdrachten||{}).find(function(t){return t&&['wacht','bezig'].indexOf(t.status)>=0&&String(t.vraag||t.opdracht||'').indexOf(kop)===0});if(lo&&!voorstelGevraagd[r.id+'|'+x.label])voorstelGevraagd[r.id+'|'+x.label]={t:Date.parse(lo.aangemaakt||'')||Date.now(),taak:lo.id}}); // loopt al (ook na verversen): pill staat op ✓ met de stand eronder
 rs.forEach(function(x){var key=r.id+'|'+x.label,rij=el('div',null,'voorstelkeuze'),b=el('button',voorstelGevraagd[key]?'✓ '+x.label:x.label,'klein'+(voorstelGevraagd[key]?' aan':''));b.type='button';if(voorstelGevraagd[key])b.disabled=true;
  b.onclick=function(){var meld=statusMelder();voorstelGevraagd[key]={t:Date.now()};b.textContent='✓ '+x.label;b.className='klein aan';b.disabled=true;toonStat();act({actie:'voorstellen',project:r.id,richting:x.label,context:x.ctx}).then(function(y){if(y&&y.ok!==false){voorstelGevraagd[key]={t:Date.now(),taak:y.taak||''};if(y.taak){S.opdrachten=S.opdrachten||{};S.opdrachten[y.taak]=S.opdrachten[y.taak]||{id:y.taak,status:'wacht',opdracht:'3 voorstellen: '+x.label,aangemaakt:new Date().toISOString()}}toonStat();startVoortgang('3 voorstellen: '+x.label,'worden gemaakt',r.id)}else{delete voorstelGevraagd[key];b.textContent=x.label;b.className='klein';b.disabled=false;toonStat();meld((y&&y.fout)||'Lukte niet, probeer opnieuw.')}})};
  rij.appendChild(b);if(x.uitleg)rij.appendChild(el('span',mens(x.uitleg),'uitleg'));lijst.appendChild(rij)});
 n.appendChild(lijst);n.appendChild(stat);toonStat();p(n,'Of typ in de chat wat voor voorstellen je wilt.')}
/* Henkjan 2 dec 2026: "Als dit ergens staat moet je ook kunnen vragen om een 100% ONO of een set voor 100% ONOS !" */
function honderdPills(n,r,z,allesW){var ctx='Doel '+z.fmt(z.g.waarde)+(z.g.datum?' op '+z.g.datum:'')+'; met wat loopt verwacht '+z.fmt(z.metLopend)+'; nog nodig '+z.fmt(z.gatLopend)+'; de open voorstellen dichten samen '+Math.round(allesW/z.gatLopend*100)+'%.';
 var opties=[{label:'Eén actie voor 100%',vorm:'een100',kop:'Maak NU 1 voorstel voor project '+r.id+' dat alleen al het hele gat dicht'},{label:'Set voor 100%',vorm:'set100',kop:'Maak NU een set voorstellen voor project '+r.id+' die samen het hele gat dichten'}];
 var rij=el('div',null,'onoknoppen'),stat=el('div',null,'voorstelstatus');
 var toon=function(){stat.innerHTML='';opties.forEach(function(x){var g=voorstelGevraagd[r.id+'|'+x.vorm];if(!g)return;var t=(g.taak&&S.opdrachten&&S.opdrachten[g.taak])||{id:g.taak||'',status:'wacht',opdracht:x.label};if(g.taak)stat.appendChild(opdrachtKaart(Object.assign({},t,{opdracht:x.label}),true));else item(stat,x.label,'Wordt nu gemaakt. Komt bovenaan onder Voorstellen.')})};
 opties.forEach(function(x){var key=r.id+'|'+x.vorm,lo=Object.values(S.opdrachten||{}).find(function(t){return t&&['wacht','bezig'].indexOf(t.status)>=0&&String(t.vraag||t.opdracht||'').indexOf(x.kop)===0});if(lo&&!voorstelGevraagd[key])voorstelGevraagd[key]={t:Date.now(),taak:lo.id};
  var b=el('button',voorstelGevraagd[key]?'✓ '+x.label:x.label,'klein'+(voorstelGevraagd[key]?' aan':''));b.type='button';if(voorstelGevraagd[key])b.disabled=true;
  b.onclick=function(){var meld=statusMelder();voorstelGevraagd[key]={t:Date.now()};b.textContent='✓ '+x.label;b.className='klein aan';b.disabled=true;toon();act({actie:'voorstellen',project:r.id,richting:x.label,vorm:x.vorm,context:ctx}).then(function(y){if(y&&y.ok!==false){voorstelGevraagd[key]={t:Date.now(),taak:y.taak||''};if(y.taak){S.opdrachten=S.opdrachten||{};S.opdrachten[y.taak]=S.opdrachten[y.taak]||{id:y.taak,status:'wacht',opdracht:x.label,aangemaakt:new Date().toISOString()}}toon();startVoortgang(x.label,'wordt gemaakt',r.id)}else{delete voorstelGevraagd[key];b.textContent=x.label;b.className='klein';b.disabled=false;toon();meld((y&&y.fout)||'Lukte niet, probeer opnieuw.')}})};
  rij.appendChild(b)});n.appendChild(rij);n.appendChild(stat);toon()}
// Stuurscherm (Henkjan 3 dec 2026, voorbeeld https://claude.ai/artifact/KDowSxbJUYxvAztoUUo6E9: "Ik wil gewoon besturen. Voorstellen goedkeuren of wijzigen
// waarvan ik meteen de impact leverage op doel kan zien" en "voer stuurscherm door"). Elk voorstel met voorspelling is een kaart: +effect in de eenheid van het doel,
// % van het gat dat nog open is na wat loopt, de doelbalk met dat effect erop, en Ja (start), Anders (reageer in de chat) en Nee (weg). Op volgorde van % van het gat.
// Voorstellen zonder voorspelling komen niet bij hem: één regel, met Laat ze voorspellen. Dichten alle voorstellen samen minder dan een derde: Grotere zet nodig.
function beslisZ(o,st){if(!(o.r.id in st))st[o.r.id]=doelStand(o.r);return st[o.r.id]}
function beslisPct(o,st){var z=beslisZ(o,st),q=o.x.verwachting||{};if(!z||q.waarde==null||!(Number(q.waarde)>0)||!ehGelijk(q.eenheid,z.eh)||o.x.soort==='blokkade')return null;if(z.g.datum&&q.meetmoment&&Date.parse(q.meetmoment)>Date.parse(z.g.datum+'T23:59:59-04:00'))return null; // geen effect op dit doel vóór de doeldatum: komt niet bij hem
var gat=z.gatLopend;if(gat==null)gat=z.g.waarde;return gat>0?Number(q.waarde)/gat*100:0}
function pctTekst(v){return v>=10||v===0?Math.round(v)+'%':v>=1?(Math.round(v*10)/10).toString().replace('.',',')+'%':'minder dan 1%'}
function miniBalk(z,extra){var g=z.g;if(!(g.waarde>0))return null;var b=el('div',null,'doelbalk klein'),pc=function(x){return Math.max(0,Math.min(100,x/g.waarde*100))},seg=function(c,van,tot){if(tot<=van)return;var s0=el('span',null,c);s0.style.left=pc(van)+'%';s0.style.width=Math.max(0.8,pc(tot)-pc(van))+'%';b.appendChild(s0)};
 var nu=Math.max(0,z.nu||0),basis=z.basis!=null?z.basis:nu,ml=z.metLopend!=null?z.metLopend:basis;seg('b1',0,nu);seg('b2',nu,basis);seg('b3',basis,ml);if(extra>0)seg('bp',ml,ml+extra);return b}
function beslisKaart(n,o,st,metProject){var x=o.x,z=beslisZ(o,st),q=x.verwachting||{},pc=beslisPct(o,st),w=el('div',null,'beslis'),mis0=startKlaar(x);
 w.appendChild(el('p',null,'titel')).appendChild(el('strong',schoonTitel(x.titel||x.wat,90)));
 var top=el('p',null,'beslistop');if(metProject){top.appendChild(el('span',onderdeelNaam(x,o.r),'tag'));top.appendChild(D.createTextNode(' '))}
 top.appendChild(el('span',x.jaNodig&&!mis0.length?'Jouw ja nodig: '+mens(x.jaNodig):!mis0.length?'Start vanzelf als je niets zegt':'Wordt nog aangevuld: '+mis0.join(', ')));w.appendChild(top);
 reactieRegel(w,x);
 var ew=eenheidWoord(q.eenheid||z.eh,q.waarde),im=el('p',null,'impact');im.appendChild(el('b','+'+z.fmt(q.waarde)+(ew?' '+ew:''),'plus'));im.appendChild(el('span',z.gatLopend===0?'doel wordt al gehaald met wat loopt':pctTekst(pc)+' van het gat','pct'));w.appendChild(im);
 var mb=miniBalk(z,Number(q.waarde)||0);if(mb)w.appendChild(mb);
 var meta=[];if(q.laag!=null&&q.hoog!=null)meta.push('marge '+z.fmt(q.laag)+' tot '+z.fmt(q.hoog));if(x.werkMinuten)meta.push(x.werkMinuten+' min werk');if(q.meetmoment)meta.push('meting '+dagKort(q.meetmoment));meta.push(inzetTekst(x));w.appendChild(el('p',mens(meta.join(' · '))));
 if(x.bouwtOp&&((x.bouwtOp.lessen||[]).length||(x.bouwtOp.uitslagen||[]).length||(x.bouwtOp.uitvoering||[]).length)){var bo0=el('p');bo0.appendChild(el('strong','Bouwt op '));bo0.appendChild(el('span',bouwtOpZin(x.bouwtOp)));w.appendChild(bo0)}
 var k=el('div',null,'onoknoppen'),pill=function(t,fn,aan){var b0=el('button',t,'klein'+(aan?' aan':''));b0.type='button';b0.onclick=fn;k.appendChild(b0)};
 pill('Ja',function(){startOno(x)},true);
 pill('Anders',function(){onoContext=x;reply='';if(typeof updateOnoContext==='function')updateOnoContext();var m=D.getElementById('message');if(m)m.focus();say('Typ wat anders moet aan: '+schoonTitel(x.titel||x.wat,70))});
 pill('Nee',function(){verwijderOno(x)});
 pill('Details',function(){contextModal(x)});
 w.appendChild(k);n.appendChild(w)}
function voorstellenBlok(n,items,hoofd,alles){
 var l=items.filter(function(o){return faseVan(o.x)==='Voorstel'&&onoZichtbaar(o.x)}),st={};
 var met=l.filter(function(o){return beslisPct(o,st)!=null}),zonder=l.filter(function(o){return beslisPct(o,st)==null});
 met.sort(function(a,c){return beslisPct(c,st)-beslisPct(a,st)||(Number(a.x.werkMinuten)||120)-(Number(c.x.werkMinuten)||120)});
 var proj={};items.forEach(function(o){proj[o.r.id]=1});var meer=Object.keys(proj).length>1||items.some(function(o){return (o.r.onderdelen||[]).length>1});
 sectie(n,'Beslis',met.length||null);
 if(met.length){p(n,'Op hefboom: hoeveel van het gat naar je doel een voorstel dicht. Ja start meteen, Anders zeg je in de chat, Nee haalt het weg.');
  var max=alles?6:5;met.slice(0,max).forEach(function(o){beslisKaart(n,o,st,meer)});
  if(met.length>max){var md=el('details');md.appendChild(el('summary','Toon alle '+met.length));met.slice(max).forEach(function(o){beslisKaart(md,o,st,meer)});n.appendChild(md)}}
 else p(n,'Geen voorstel met voorspelling wacht op je.');
 // Grotere zet nodig: per project met een doel waarvan alle open voorstellen samen minder dan een derde van het gat dichten
 var rows=hoofd?[hoofd]:Object.keys(proj).map(findRow).filter(function(r){return r&&r.doel&&r.doel.waarde!=null}),groot=[];
 rows.forEach(function(r){var z=doelStand(r);if(!z||z.oud||!(z.gatLopend>0)||z.metLopend==null)return;var som=met.filter(function(o){return o.r.id===r.id}).reduce(function(a,o){return a+Number(o.x.verwachting.waarde)},0);if(som<z.gatLopend/3)groot.push({r:r,z:z,som:som})});
 if(groot.length){sectie(n,'Grotere zet nodig');groot.slice(0,alles?4:1).forEach(function(o){var w=el('div',null,'beslis'),z=o.z,nm=rijNaam(o.r.id);
  w.appendChild(el('p',null,'titel')).appendChild(el('strong',(alles?nm+': a':'A')+'lles wat loopt en klaarligt brengt '+(alles?'het':nm)+' op ongeveer '+z.fmt(z.metLopend+o.som)+' van '+z.fmt(z.g.waarde)+'.'));
  w.appendChild(el('p',(o.som?'De voorstellen dichten samen '+pctTekst(o.som/z.gatLopend*100)+' van het gat.':'Er ligt geen voorstel dat het gat dicht.')+' Vraag een grotere zet of zet het doel anders.'));
  var mb=miniBalk(z,o.som);if(mb)w.appendChild(mb);honderdPills(w,o.r,z,o.som);if(!alles)doelKnop(w,o.r);n.appendChild(w)})}
 // Zonder voorspelling komt het niet bij hem (Henkjan 3 dec 2026); één regel met de knop om ze alsnog te laten voorspellen
 if(zonder.length){var zp={};zonder.forEach(function(o){zp[o.r.id]=(zp[o.r.id]||0)+1});var d=el('details',null,'zonder'),sm=el('summary');sm.appendChild(el('strong',zonder.length+(zonder.length===1?' voorstel zonder effect op je doel komt':' voorstellen zonder effect op je doel komen')+' niet bij jou'));d.appendChild(sm);
  p(d,'Ze hebben geen voorspelling in het getal van je doel, voorspellen niets, of meten pas na de doeldatum. Dan kun je niet zien wat een ja oplevert; ze gaan eerst terug om te voorspellen.');
  var ul=el('ul',null,'stand-lijst');zonder.slice(0,12).forEach(function(o){ul.appendChild(el('li',(meer?onderdeelNaam(o.x,o.r)+' · ':'')+schoonTitel(o.x.titel||o.x.wat,70)))});d.appendChild(ul);
  var k=el('div',null,'onoknoppen'),stat=el('div',null,'voorstelstatus');Object.keys(zp).forEach(function(pid){var key=pid+'|voorspel',b0=el('button',(voorstelGevraagd[key]?'✓ ':'')+'Laat '+(Object.keys(zp).length>1?naamVan(pid)+' ':'')+'voorspellen','klein'+(voorstelGevraagd[key]?' aan':''));b0.type='button';if(voorstelGevraagd[key])b0.disabled=true;
   b0.onclick=function(){var meld=statusMelder();voorstelGevraagd[key]={t:Date.now()};b0.disabled=true;b0.className='klein aan';b0.textContent='✓ '+b0.textContent;act({actie:'voorstellen',project:pid,richting:'Voorspel de open voorstellen',vorm:'voorspel'}).then(function(y){if(y&&y.ok!==false){voorstelGevraagd[key].taak=y.taak||'';item(stat,'Voorspellen: '+naamVan(pid),'Een uitvoerder maakt de voorspellingen; daarna staan ze hier onder Beslis.');startVoortgang('Voorspellen: '+naamVan(pid),'wordt gedaan',pid)}else{delete voorstelGevraagd[key];b0.disabled=false;b0.className='klein';b0.textContent='Laat voorspellen';meld((y&&y.fout)||'Lukte niet, probeer opnieuw.')}})};k.appendChild(b0)});
  d.appendChild(k);d.appendChild(stat);n.appendChild(d)}
 if(hoofd)voorstelPills(n,hoofd);
 return met.length}
// Vraagt aandacht (stuurscherm): alleen wat stilstaat. Gestarte taken die al een half uur op een uitvoerder wachten, met wie er nu kan werken.
// Henkjan 3 dec 2026: "weet niet wat er gebeurd is": bij wachten staat erbij wie het kan oppakken, in gewone taal.
function wieOppakt(){var u=(S.capaciteit&&S.capaciteit.uitvoerders||[]).filter(function(x){return ['chat','gateway'].indexOf(x.id)<0});if(!u.length)return '';var g=u.filter(function(x){return x.vrij||x.bezig||/^Gezond/.test(x.status||'')}).map(function(x){return x.naam.replace(/\s*\(.*\)$/,'')});if(!g.length)return 'nu werkt geen enkele uitvoerder';if(g.length===1&&/chatgpt/i.test(g[0]))return 'alleen ChatGPT werkt nu en die pakt elk half uur één taak; Claude staat stil';return g.join(' en ')+(g.length>1?' werken':' werkt')+' nu'}
function uitvoerdersZin(){var u=S.capaciteit&&S.capaciteit.uitvoerders||[];if(!u.length)return '';return u.filter(function(x){return x.id!=='chat'}).map(function(x){var nm=x.naam.replace(/\s*\(.*\)$/,''),lt=/laatst (\d{1,2}:\d{2})/.exec(x.status||'');return nm+' '+(x.vrij?'is vrij':x.bezig?'is bezig':lt?'stil sinds '+lt[1]:/niet gestart|nooit/i.test(x.status||'')?'staat uit':'stil')}).join(' · ')}
// Henkjan 3 dec 2026: "Wat moet ik met stilstaande taken?": taken in de rij zijn werk van de uitvoerders, niet van hem. Ze staan als één rustige regel onder Bezig (rijRegel), nooit onder Vraagt aandacht.
function rijTaken(ids){var nu=Date.now();return Object.values(S.opdrachten||{}).filter(function(t){return t&&t.status==='wacht'&&(!ids||ids.indexOf(t.project)>=0)&&!(Date.parse(t.nietVoor||0)>nu)&&nu-(Date.parse(t.tijd||t.aangemaakt||'')||nu)>30*60000&&schoonTitel(t.opdracht||t.vraag)})}
function rijRegel(b,ids){var n=rijTaken(ids).length;if(!n)return;b.appendChild(el('p',n+(n===1?' taak staat':' taken staan')+' langer dan een half uur in de rij · '+(wieWerkt()||'de uitvoerders pakken ze op')+' · jij hoeft niets te doen','rijregel'))}
function wieWerkt(){var u=((S.capaciteit&&S.capaciteit.uitvoerders)||[]).filter(function(x){return x.id!=='chat'&&(x.vrij||x.bezig)&&!/gateway/i.test(x.naam||'')}).map(function(x){return String(x.naam||'').replace(/\s*\(.*\)$/,'')}).filter(Boolean);if(!u.length)return '';return (u.length>1?u.slice(0,-1).join(', ')+' en '+u[u.length-1]+' werken':u[0]+' werkt')+' ze af'}
function aandachtBlok(b,ids){return 0} // Henkjan 3 dec 2026: wachtende taken vragen niets van hem; ze staan onder Bezig met rijRegel
// Geleerd (stuurscherm): de laatste uitkomsten met hun les, raak of mis
function geleerdBlok(b,ids){var l=onoItems(ids).map(function(o){return o.x}).filter(function(x){return faseVan(x)==='Geleerd'||faseVan(x)==='Gemeten'}).sort(function(x,y){return String((y.evaluatie||{}).gezien||y.geregistreerd||'').localeCompare(String((x.evaluatie||{}).gezien||x.geregistreerd||''))}).slice(0,3);
 if(!l.length)return;sectie(b,'Geleerd');l.forEach(function(x){var e=x.evaluatie||{},u=e.uitslag||((x.oordeelNu||{}).uitslag),w=el('div',null,'onoregel'),t=el('p');t.appendChild(el('strong',schoonTitel(x.titel||x.wat,80)));w.appendChild(t);
  var r0=[];if(u==='raak')r0.push('Uitgekomen');else if(u==='mis')r0.push('Niet uitgekomen');if(e.waarom||(x.oordeelNu||{}).waarom)r0.push(mens(kortZin(e.waarom||x.oordeelNu.waarom,140)));if(r0.length)w.appendChild(el('p',r0.join(': ')));if(x.les&&x.les.tekst)rij(w,'Les',mens(kortZin(x.les.tekst,160)));b.appendChild(w)})}
// Kop op Alles: welk project vandaag de meeste hefboom heeft, en waar alles wat klaarligt te weinig dicht
function rijNaam(id){var r=findRow(id),n=r&&r.naam||naamVan(id);return String(n).split(' · ').pop()}
function stuurKop(b){var items=onoItems(null).filter(function(o){return faseVan(o.x)==='Voorstel'&&onoZichtbaar(o.x)}),st={},per={};items.forEach(function(o){var v=beslisPct(o,st),z=beslisZ(o,st);if(v==null||!z||!(z.gatLopend>0)||z.oud)return;per[o.r.id]=(per[o.r.id]||0)+v});
 var ks=Object.keys(per).sort(function(a,c){return per[c]-per[a]});var kop=el('p',null,'oordeel');
 if(!ks.length){kop.appendChild(el('strong','Geen voorstel met voorspelling wacht op je'));b.appendChild(kop);return}
 kop.appendChild(el('strong',rijNaam(ks[0])+' heeft vandaag de meeste hefboom'));b.appendChild(kop);
 var laag=ks.filter(function(id){return per[id]<33}).map(function(id){return rijNaam(id)+' '+pctTekst(per[id])});
 b.appendChild(el('p','De voorstellen daar dichten samen '+pctTekst(Math.min(100,per[ks[0]]))+' van het gat.'+(laag.length?' Te weinig bij '+laag.slice(0,3).join(', ')+': daar is een grotere zet nodig.':'')))}

function faseItems(ids){
 var seen=new Set();return onoItems(ids).filter(function(o){var ref=o.x.ref||o.x.id;if(!ref)return true;var key=(o.x.project||o.r.id)+'|'+ref;if(seen.has(key))return false;seen.add(key);return true});
}
function kiesFase(f){
 var uit=faseSel.has(f);faseSel.clear();if(!uit)faseSel.add(f);
 projSel=new Set(selected?[selected]:[]);mode='gesprek';herOpen='';pick();render();
}
function werkfases(b,ids){
 var nav=el('nav',null,'pills werkfases'),items=faseItems(ids);nav.setAttribute('aria-label','Werkfases');
 FASEN.forEach(function(f){var count=items.filter(function(o){return faseVan(o.x)===f}).length,k=el('button',null,'pill');k.type='button';k.setAttribute('data-fase-pill',f);k.setAttribute('aria-pressed',String(faseSel.has(f)));k.setAttribute('aria-label',f+' · '+count+' '+(count===1?'actie':'acties'));k.appendChild(el('span',f));var n=el('span',String(count),'fase-aantal');n.setAttribute('data-fase-count','');k.appendChild(n);k.onclick=function(){kiesFase(f)};nav.appendChild(k)});
 b.appendChild(nav);
}
// Bezig toont alleen wat echt loopt: Werkt nu en Wordt opgepakt; Start later, Gepauzeerd en de controles van rondes ingeklapt.
// Wat op Henkjan wacht, vastzit of stilviel staat onder Ligt stil (stilOverzicht), met per actie waarom en wat het vlottrekt.
function bezigOverzicht(b,l,ctrl,pn){
 var g={werkt:[],opgepakt:[],gepland:[]};l.forEach(function(o){var k=bz(o.x).groep;(g[k]||g.opgepakt).push(o)});
 var nu=g.werkt.length+g.opgepakt.length,som=el('div',null,'bezigsom');som.appendChild(el('strong','Bezig '+nu+' · '+(g.werkt.length?g.werkt.length+' aan het werk':'nu werkt niemand eraan')+(g.opgepakt.length?' · '+g.opgepakt.length+' '+(g.opgepakt.length===1?'wordt':'worden')+' opgepakt':'')));
 var st=faseItems(selected?groep(selected):null).filter(function(o){return faseVan(o.x)==='Ligt stil'}).length;
 if(st){var sp=el('p');sp.appendChild(D.createTextNode(st+(st===1?' actie ligt':' acties liggen')+' stil en staan onder Ligt stil. '));var sl=el('button','Bekijk','klein');sl.type='button';sl.onclick=function(){kiesFase('Ligt stil')};sp.appendChild(sl);som.appendChild(sp)}
 b.appendChild(som);
 if(!nu){p(b,'Er wordt nu aan geen enkele actie gewerkt.');}
 ['werkt','opgepakt'].forEach(function(k){if(!g[k].length)return;sectie(b,BZ_GROEP[k],g[k].length);g[k].forEach(function(o){onoRegel(b,o.x,pn(o))})});
 if(g.gepland.length){var gd=el('details');gd.appendChild(el('summary','Start later ('+g.gepland.length+')'));g.gepland.forEach(function(o){onoRegel(gd,o.x,pn(o))});b.appendChild(gd)}
 var pz=[];(S.sturing&&S.sturing.rijen||[]).forEach(function(r){if(selected&&groep(selected).indexOf(r.id)<0)return;(r.output&&r.output.inzet||[]).forEach(function(x){if(x.pauze&&!x.afgedaan)pz.push({x:x,r:r})})});
 if(pz.length){var pd=el('details');pd.appendChild(el('summary','Gepauzeerd ('+pz.length+')'));pz.forEach(function(o){var rw=el('div',null,'onoregel');rw.appendChild(el('p',null,'titel')).appendChild(el('strong',schoonTitel(o.x.titel||o.x.wat,80)));rw.appendChild(el('p',mens((o.x.pauze.reden||'Gepauzeerd')+(o.x.pauze.t?' · sinds '+dagKort(o.x.pauze.t):''))));var kn=el('div',null,'onoknoppen'),hv=el('button','Hervat','klein');hv.type='button';hv.onclick=function(){var meld=statusMelder();o.x.pauze=null;render();raw({doe:JSON.stringify({coach:{actie:'hervat',project:o.x.project||o.r.id,ref:o.x.ref}})}).then(function(u){meld(u.bericht||'Hervat.');refresh().catch(function(){})}).catch(function(e){meld(e.fout||'Niet gelukt; probeer opnieuw.')})};kn.appendChild(hv);rw.appendChild(kn);pd.appendChild(rw)});b.appendChild(pd)}
 if(ctrl.length){var cd=el('details');cd.appendChild(el('summary','Controles van de rondes, zonder eigen bijdrage aan het doel ('+ctrl.length+')'));var ul=el('ul',null,'stand-lijst');ctrl.forEach(function(o){ul.appendChild(el('li',schoonTitel(o.x.titel||o.x.wat,90)+' · '+mens(bz(o.x).zin)))});cd.appendChild(ul);b.appendChild(cd)}
}
function stilOverzicht(b,l,pn){
 var g={jou:[],vast:[],stil:[]};l.forEach(function(o){var k=bz(o.x).groep;(g[k]||g.stil).push(o)});
 var som=el('div',null,'bezigsom');som.appendChild(el('strong','Ligt stil '+l.length+(g.jou.length?' · '+g.jou.length+' wacht op jou':'')+(g.vast.length?' · '+g.vast.length+' vast':'')+(g.stil.length?' · '+g.stil.length+' stilgevallen':'')));
 som.appendChild(el('p','Hier wordt nu niet aan gewerkt. Per actie staat waarom en wat hem vlottrekt.'));b.appendChild(som);
 if(!l.length){p(b,'Er ligt niets stil.');button(actions(b),'Toon projectoverzicht',function(){kiesFase('Ligt stil')})}
 ['jou','vast','stil'].forEach(function(k){if(!g[k].length)return;sectie(b,BZ_GROEP[k],g[k].length);
  if(k==='jou'){var br=g.jou.filter(function(o){return bz(o.x).browser&&o.x.startTaak});if(br.length){var ids=br.map(function(o){return o.x.startTaak}),pr=klusPrompt(br.map(function(o){return {titel:o.x.titel||o.x.wat,naam:onderdeelNaam(o.x,o.r)}}),'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=klussen&taken='+ids.join(','));var kb=el('div',null,'bezigsom');kb.appendChild(el('p',br.length+(br.length===1?' klus vraagt':' klussen vragen')+' jouw ingelogde browser. Tik Nu doen: Claude doet '+(br.length===1?'hem':'ze')+' in jouw Chrome.'));var nd=el('button','Nu doen','klein aan');nd.type='button';nd.onclick=function(){openUrl('https://claude.ai/new?q='+encodeURIComponent(pr),'_blank','noopener')};kb.appendChild(nd);b.appendChild(kb)}}
  g[k].forEach(function(o){onoRegel(b,o.x,pn(o))})});
}
function onoOverzicht(){
 var b=el('section',null,'task-receipt project-stand'),pr=project(selected),ids=selected?groep(selected):null,f=Array.from(faseSel)[0];
 if(selected)b.setAttribute('data-aanwijs-project',selected);
 b.appendChild(el('strong',pr?pr.naam:selected||'Alles'));werkfases(b,ids);
 var l=faseItems(ids).filter(function(o){return faseVan(o.x)===f}),pn=function(o){return !selected||groep(selected).length>1?onderdeelNaam(o.x,o.r):''};
 if(f==='Bezig'){bezigOverzicht(b,l,faseItems(ids).filter(function(o){return faseVan(o.x)==='Controle'}),pn);C.appendChild(b);return}
 if(f==='Ligt stil'){stilOverzicht(b,l,pn);C.appendChild(b);return}
 p(b,f+' · '+l.length+' '+(l.length===1?'actie':'acties'));
 if(!l.length){p(b,'Nog geen acties in deze fase.');button(actions(b),'Toon projectoverzicht',function(){kiesFase(f)});}
 l.forEach(function(o){onoRegel(b,o.x,pn(o))});
 C.appendChild(b);
}
function bundelVoor(q,ids,naam){var kl=(q.klussen||[]).filter(function(k){return ids.indexOf(k.project)>=0});if(!kl.length)return null;if(kl.length===(q.klussen||[]).length&&!naam)return q;
 var n=kl.length===1?'1 klus':kl.length+' klussen',prompt=klusPrompt(kl.map(function(k){return {titel:k.titel,naam:naam||k.naam||naamVan(k.project)}}),'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=klussen&taken='+kl.map(function(k){return k.taak}).join(',')),link='https://claude.ai/new?q='+encodeURIComponent(prompt);
 return Object.assign({},q,{key:q.key+'|'+ids.join(','),klussen:kl,naam:naam||q.naam,vraag:'Laat Claude '+n+(naam?' voor '+naam:'')+' doen die jouw ingelogde Chrome nodig hebben',doel:(naam||'Dit project')+' gaat weer door: '+kl.slice(0,3).map(function(k){return k.titel}).join(' · '),waarom:'Alleen jouw ingelogde Chrome kan dit; Claude doet het daar voor je.',oplevert:n+' gaan door zonder dat jij ze een voor een opent.',bijJa:n+' gaan door zonder dat jij ze een voor een opent.',link:link,doeLink:link})}
function todayinNachtBlok(b){
 if(selected!=='curacao')return;
 var n=S.todayinNight,box=el('div',null,'stand-blok todayin-night');box.dataset.todayinNight='1';
 sectie(box,'Nachtredactie');
 var visie=actions(box);link(visie,'Visie / masterprompt','https://github.com/henkjandekrijger-glitch/todayin/blob/main/docs/todayin-masterprompt.md');
 if(!n||!n.ok){
  rij(box,'Stand','Niet verbonden');p(box,n&&n.fout||'De uitvoerstand is nog niet opgehaald.');
 }else{
  var ctl=n.control||{},jobs=n.night&&n.night.jobs||[],worker=n.worker||{},aantal=jobs.reduce(function(sum,j){return sum+(Number(j.accepted)||0)},0),max=jobs.reduce(function(sum,j){return sum+(Number(j.maxArticles)||0)},0)||ctl.maxArticles||0;
  var actief=worker.state==='active',af=jobs.length>0&&jobs.every(function(j){return ['done','completed','complete'].includes(j.state)}),blok=jobs.find(function(j){return ['blocked','needs-review','insufficient-sources','failed','reconcile'].includes(j.state)});
  var stand=ctl.expired?'Nachtvenster afgelopen':ctl.mode==='paused'?'Gepauzeerd':af?'Deze nachtopdracht is afgerond':blok?'Controle nodig':actief?'Bezig':'Aan · wacht op de bestaande uitvoerronde';
  rij(box,'Stand',stand);rij(box,'Voortgang',aantal+' artikelen opgeslagen in deze wachtrij. De bestaande redacties houden hun eigen productietelling.');
  var detail=el('details'),sm=el('summary','Voortgang per editie');detail.appendChild(sm);var per={};jobs.forEach(function(j){var g=per[j.edition]||(per[j.edition]={verhalen:0,extra:0,eigen:false});if(j.state==='reserved-producer')g.eigen=true;if(j.kind==='extra')g.extra+=Number(j.accepted)||0;else g.verhalen+=Number(j.accepted)||0});Object.keys(per).forEach(function(id){var g=per[id];rij(detail,id,g.eigen?'Bestaande redactie · afzonderlijke productiebron':g.verhalen+' verhalen en '+g.extra+' aanvullende producten opgeslagen')});box.appendChild(detail);
  rij(box,'Uitvoering vannacht',ctl.execution==='chatgpt-cloud'?'ChatGPT cloud':'Nog niet bevestigd');
  p(box,'Minimaal 16 volwaardige verhalen per actieve editie; Curaçao 8 Local + 8 Visitor. Ochtendoverzicht, dossier en cijferverhaal apart. Vertalingen tellen niet als nieuwe verhalen. De bestaande eigenaars en kwaliteitscontrole blijven gelden.');
  if(blok&&blok.note)p(box,blok.note);
  var eind=ctl.expiresAt||ctl.windowEndsAt;
  if(!eind&&ctl.mode==='running')rij(box,'Tot','Handmatig pauzeren');
  if(eind)rij(box,'Tot',new Date(eind).toLocaleString('nl-NL',{timeZone:'America/Curacao',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' Curaçao');
  if(worker.lastSeenAt)rij(box,'Laatste uitvoercontact',new Date(worker.lastSeenAt).toLocaleString('nl-NL',{timeZone:'America/Curacao',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' Curaçao');
  var kn=actions(box);
  if(ctl.mode==='running')button(kn,'Pauzeren',function(){act({actie:'todayin',wens:'pauze',versie:ctl.version})});
  else button(kn,n.night?'Hervatten':'Starten',function(){act({actie:'todayin',wens:n.night?'hervat':'start',versie:ctl.version})},true);
 }
 var aa=actions(box);button(aa,'Stand verversen',async function(){
  if(busy)return;var meld=statusMelder();busy=true;this.disabled=true;
  try{var r=await fetch('/api/mm/dashboard?vorm=todayin',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(8000)});S.todayinNight=await responseJson(r);render();meld('Actuele nachtstand opgehaald.');}
  catch(e){S.todayinNight={ok:false,verbonden:false,fout:e.fout||'De nachtstand kon niet worden opgehaald.'};render();meld(S.todayinNight.fout);}
  finally{busy=false;this.disabled=false;}
 });
 link(aa,'Bekijk de edities','https://todayin.email/e/redactie');
 p(box,'Dit overzicht bestuurt de bestaande cloudronde. Een ingeschakelde stand of hartslag bewijst geen productie; openbare artikelen en gecontroleerde levering worden afzonderlijk vastgelegd.');
 b.appendChild(box);
}
function projectStatus(){
 if(selected==='omzet'){C.appendChild(omzetKaart(distProject?groep(distProject):null));return} // Omzet is een kaart, geen project: geen leeg projectoverzicht erboven
 // Henkjan 3 dec 2026 ("schoon het op", "Alles doorvoeren"): elk project heeft dezelfde vier blokken Stand, Jij, Loopt, Klaar (vierBlokken); geen faseknoppen,
 // seizoen-, radar-, minds-, voorstel- of geleerd-blokken meer: de les staat bij elke actie zelf, wat jij moet doen staat onder Jij.
 var r=findRow(selected),pr=project(selected),b=el('section',null,'task-receipt project-stand'),ids=groep(selected);b.setAttribute('data-aanwijs-project',selected);
 if(selected==='distributie'){var m=blokItems(ids);if(m.vragen.length){blokKop(b,'Jij',m.vragen.length);m.vragen.forEach(function(q){vraagItem(b,q)})}C.appendChild(b);distributieKaart();return}
 if(selected==='curacao')todayinOverviewBlock(b,{S:S,D:D,el:el,rij:rij,p:p,button:button,actions:actions,link:link,act:act});
 todayinNachtBlok(b);
 if(selected==='mailmind')contactBlok(b);
 vierBlokken(b,ids,r,pr);
 C.appendChild(b);
}
// Henkjan 3 dec 2026 ("Ik denk dat hnkjn.me teveel iteraties heeft gehad schoon het op", ontwerp https://claude.ai/artifact/214jcPjvGA1xo93ciGou3h, "Alles doorvoeren"):
// "er moet geen irrelevant wooord of anderzins staan . En altijd is status exact duidelijk op welk scherm dan ook net als controls ... En alles is totaal consistent".
// Elk scherm: Stand, Jij, Loopt, Klaar. Elk item: titel, Bouwt op (meteen vooraan: "Iedere ono is compounding op een eerdere ono"), Voorspelling, Stand; na de meting Uitkomst en Geleerd.
// Vaste woorden voor de stand: Wacht op jou, Werkt nu, Wacht op een uitvoerder, Vast, Live, Gemeten. Vaste knoppen: Start, Niet doen, Aanpassen, Nu doen, Bekijk.
function uitkomstWoord(u){return u==='raak'?'uitgekomen':u==='mis'?'niet uitgekomen':u==='onduidelijk'?'onduidelijk':''}
function zonderCode(t){return String(t||'').replace(/\s*\((?:[a-z-]+\/)?[a-z0-9]{6}(?:\s+(?:raak|mis|onduidelijk))?\)/gi,'').replace(/\b[a-z-]+\/[a-z0-9]{6}\b/gi,'').replace(/\s{2,}/g,' ').trim()}
function bouwtOpRegel(x){
 var l=x.les,b=x.bouwtOp,pn=function(id){return id==='extern'?'Buiten ons':id?naamVan(String(id).split('/')[0]):''};
 if(l&&l.tekst){var t=(S.lesToets&&S.lesToets.per||{})[l.k||lesSleutel(l.tekst)],toets=t&&(t.bevestigd||t.weerlegd)?[t.bevestigd?t.bevestigd+'× uitgekomen':'',t.weerlegd?t.weerlegd+'× niet uitgekomen':''].filter(Boolean).join(', '):'nog niet getoetst';var n=pn(l.van);return (n?n+': ':'')+kortZin(zonderCode(mens(l.tekst)),150)+' · '+toets}
 var e=b&&(b.lessen||[])[0];if(e&&e.les)return (e.project?naamVan(e.project)+': ':'')+kortZin(zonderCode(mens(e.les)),150)+' · '+(uitkomstWoord(e.uitkomst)||'nog niet getoetst');
 var u=b&&(b.uitslagen||[])[0];if(u&&u.wat)return (u.project?naamVan(u.project)+': ':'')+kortZin(zonderCode(mens(u.les||u.wat)),150)+' · '+(uitkomstWoord(u.uitslag)||'nog niet getoetst');
 return 'nog geen eerdere les'}
function voorspelRegel(x){var q=x.verwachting||{},mm=q.meetmoment||x.planMeetmoment,f=faseVan(x);if(q.waarde==null)return ['Geleverd','Gemeten','Geleerd'].indexOf(f)>=0?'geen voorspelling gemaakt':x.soort==='blokkade'?'haalt een blokkade weg · voorspelling wordt gemaakt':'wordt gemaakt';
 var getal=function(v){var t=waardeTekst(v,q.eenheid),m=/^[-+]?\$?[\d.,]+/.exec(t.replace(/^minder dan 1.*/,'0'));return m?m[0]:t},marge=q.laag!=null&&q.hoog!=null&&(Number(q.laag)!==Number(q.waarde)||Number(q.hoog)!==Number(q.waarde))?' ('+getal(q.laag)+' tot '+getal(q.hoog)+')':'';
 return waardeTekst(q.waarde,q.eenheid,true).replace(/^\+minder/,'minder')+marge+(mm?' · gemeten '+dagKort(mm):'')}
function wanneerKort(t){if(!Date.parse(t||''))return '';return (dagKort(t)===dagKort(new Date().toISOString())?'':dagKort(t)+' ')+hhmm(t)}
function standRegel(x){var f=faseVan(x);if(x.project&&pauzeVan(x.project)&&['Voorstel','Bezig','Ligt stil'].indexOf(f)>=0)return 'Op pauze: niemand werkt hieraan tot jij Hervat tikt';
 if(f==='Voorstel')return x.jaNodig?'Wacht op jou: jouw ja ('+mens(x.jaNodig)+')':startKlaar(x).length?'Wacht op een uitvoerder: wordt eerst aangevuld':'Wacht op een uitvoerder: start vanzelf';
 if(f==='Geleverd')return 'Live'+(x.geregistreerd?' sinds '+wanneerKort(x.geregistreerd):'');
 if(f==='Gemeten'||f==='Geleerd'){var g=(x.evaluatie||{}).gezien;return 'Gemeten'+(g?' '+dagKort(g):'')}
 var b=bz(x),t=x.tk||{};
 if(b.groep==='werkt')return 'Werkt nu · '+mens(b.zin);
 if(b.groep==='opgepakt')return 'Wacht op een uitvoerder'+(t.a?' sinds '+wanneerKort(t.a):'');
 if(b.groep==='gepland')return 'Wacht op een uitvoerder: '+mens(b.zin).replace(/^Start\b/,'start');
 if(b.groep==='jou')return 'Wacht op jou: '+(b.browser?'Claude doet het in jouw browser, jij drukt op versturen':mens(b.zin));
 if(b.groep==='vast')return 'Vast: '+mens(b.zin);
 var z=mens(b.zin);if(/^Geen uitvoerder gekoppeld/i.test(z))return 'Wacht op een uitvoerder: start vanzelf opnieuw'+(/meetdatum voorbij/.test(z)?' · meetdatum voorbij':'');if(/^Taak is weg/i.test(z))return 'Wacht op een uitvoerder: start vanzelf opnieuw';return /^Wacht/.test(z)?z:'Wacht op een uitvoerder: '+z.charAt(0).toLowerCase()+z.slice(1)}
function uitkomstRegel(x){var e=x.evaluatie||{},q=x.verwachting||{},w=e.werkelijk!=null?e.werkelijk:e.waarde;if(w==null)return '';var u=uitkomstWoord(e.uitslag||(x.oordeelNu||{}).uitslag);return waardeTekst(w,q.eenheid||'',true)+(u?' · '+u:'')}
// 24-UURSKLOK (Henkjan 4 dec 2026: "Ik vind 48 uur lang . 24 doen . Klok is wel heel slim dan hebben we aftikkende klok"): telt af naar het volgende besluit of de meting (lib/uitkomst.js)
function tweeC(n){return (n<10?'0':'')+n}
function klokDuur(ms){var s=Math.floor(Math.abs(ms)/1000),d=Math.floor(s/86400);s-=d*86400;var h=Math.floor(s/3600);s-=h*3600;var m=Math.floor(s/60);s-=m*60;return d>=2?d+' dagen '+tweeC(h)+':'+tweeC(m):tweeC(h+24*d)+':'+tweeC(m)+':'+tweeC(s)} // tot 48 uur in uren:minuten:seconden, daarna dagen
function klokTekst(k,nu){var v=Date.parse(k.tot)-nu,wt=k.wat==='Besluit'?'Volgende check':k.wat;if(v>0)return wt+' over '+klokDuur(v);return wt+' '+klokDuur(v)+' te laat'+((k.wat==='Meting'||k.wat==='Eerste meting')&&k.mislukt?': telt als mislukt':'')}
var klokTimer=null;function klokStart(){if(klokTimer||typeof setInterval!=='function'||typeof document==='undefined'||!document.querySelectorAll)return;klokTimer=setInterval(function(){var l=document.querySelectorAll('.klokt'),nu=Date.now();for(var i=0;i<l.length;i++){var e=l[i],k={tot:e.getAttribute('data-tot'),wat:e.getAttribute('data-wat'),mislukt:!!e.getAttribute('data-mislukt')},tx=klokTekst(k,nu);if(e.textContent!==tx)e.textContent=tx;var laat=Date.parse(k.tot)<=nu;if(e.classList&&laat!==e.classList.contains('laat'))e.classList.toggle('laat',laat)}},1000)}
function klokEl(x){var k=x&&x.klok;if(!k||!k.tot)return '';var mis=k.wat==='Eerste meting'?!!x.teLaat24:!!x.teLaat,g=el('span'),s=el('span',klokTekst({tot:k.tot,wat:k.wat,mislukt:mis},Date.now()),'klokt'+(Date.parse(k.tot)<=Date.now()?' laat':''));s.setAttribute('data-tot',k.tot);s.setAttribute('data-wat',k.wat);if(mis)s.setAttribute('data-mislukt','1');g.appendChild(s);if(k.vorig)g.appendChild(el('span',' · vorig besluit: '+k.vorig));klokStart();return g}
var MEETBRON={clickmind:'Clickmind',kasboek:'kasboek',winkel:'de winkel zelf',mailmind:'Mailmind',zoek:'Search Console',platform:'het platform zelf',lijst:'de lijst zelf'};
function contractRegel(x){var c=x&&x.contract;return c&&c.meetbron?'Gemeten in '+(MEETBRON[c.meetbron]||c.meetbron)+(c.weg?': '+kortZin(mens(c.weg),130):''):''}
function poortRegel(x){var m=x&&x.meetTelt,m24=x&&x.meetTelt24,z24=m24?(m24.telt?'Meting na 24 uur telt als uitkomst':'Meting na 24 uur telt niet: '+kortZin(mens(m24.reden),120)):(x&&x.teLaat24?'Geen meting 24 uur na de start: telt als mislukt':'');if(!m)return x&&x.teLaat?'Geen meting 24 uur na de meetdatum: telt als mislukt':z24;return (m.telt?'Telt als uitkomst':'Telt niet als uitkomst: '+kortZin(mens(m.reden),150))+(z24?' · '+z24:'')}
// Henkjan 5 dec 2026: "24 uur . Elke nieuwe actie levert binnen 24 uur een meting op, desnoods van een klein stuk van het werk": één zin op de kaart
function regel24(x){var q=x&&x.verwachting||{},eh=q.eenheid?' '+mens(q.eenheid):(x&&x.doelEenheid?' '+mens(x.doelEenheid):''),m=x&&x.meting24,b=x&&x.binnen24;if(m&&m.waarde!=null)return 'Na 24 uur gemeten: '+number(m.waarde)+eh+(b&&b.waarde?' (voorspeld '+number(b.waarde)+')':'')+'.';if(b&&b.waarde)return 'Na 24 uur meten we: verwacht '+number(b.waarde)+eh+'.';return ''}
function besluitRegel(x){var l=(x&&x.besluiten||[]).slice(-3);return l.length?l.map(function(b){return b.keuze+' ('+(wanneerKort(b.t)||'')+'): '+kortZin(mens(b.reden),80)}).join(' · '):''}
function terugblikZin(t){if(!t||(!(t.winnaars||[]).length&&!(t.verliezers||[]).length))return '';var a=[];if((t.winnaars||[]).length)a.push('wint: '+t.winnaars.map(function(w){return naamVan(w.project).split(' · ')[0]+', '+kortZin(mens(w.titel),45)}).join(' en '));if((t.verliezers||[]).length)a.push('verliest: '+t.verliezers.map(function(w){return naamVan(w.project).split(' · ')[0]+', '+kortZin(mens(w.titel),45)}).join(' en '));return 'Terugblik na 5 metingen per route: '+a.join('; ')+'.'}
// RANGTOETS (Henkjan 5 dec 2026: "Heb je nu een methode om de grootste hefbomen bewezen te vinden ?", "Ja bouw"): klopt de volgorde van de rij met wat echt gemeten werd
function rangZin(r){if(!r)return '';if(r.oordeel==='te weinig')return 'Klopt de volgorde? Dat weten we na '+r.nodig+' gemeten acties'+(r.n?', nu '+r.n+' van de '+r.nodig:'')+'. Elke actie wordt 24 uur na de start gemeten.';var meer=r.keer!=null?Math.round((r.keer-1)*100):null;if(r.oordeel==='klopt')return 'De volgorde klopt: wat bovenaan stond leverde per uur werk '+(meer!=null?meer+'% meer op dan de rest':'op, de rest niets')+' ('+r.n+' metingen).';return 'De volgorde klopt nog niet: wat bovenaan stond leverde per uur werk niet meer op dan de rest ('+r.n+' metingen). Daarom zoeken nu 2 van de 5 plekken naar betere wegen.'}
// WIJ (Henkjan 5 dec 2026: "Alleen maar woorden brei", "er is gewoon capaciteit . En die vindt je gewoon"): drie vaste zinnen. Wie werkt eraan of wie het oppakt,
// wat er nog te doen is en wat dat oplevert, wat live staat en wat dat oplevert. Nooit "niemand": wie vrij is, staat erbij.
function wijZinnen(b,m,ids,r,toon,wachtA,plankA,pl){var K=r&&r.kans,z0=r&&r.doel&&r.doel.waarde!=null?doelStand(r):null,som=function(v){return z0&&v>0?'+'+z0.fmt(v)+' '+z0.ehTekst:''};
 var nW=wachtA.length+plankA.length+(pl.n||0)+m.taken.filter(function(t){return t.status==='wacht'}).length,nLive=m.live.length,naam=r?String(naamVan(r.id)).split(' · ')[0]:'je projecten';
 var U=((S.capaciteit&&S.capaciteit.uitvoerders)||[]).filter(function(u){return u&&WIE_NAAM[u.id]||u&&u.id==='chrome'}),nm=function(u){return u.id==='chrome'?'Claude in je Chrome':(WIE_NAAM[u.id]||u.naam||u.id)},vrij=U.filter(function(u){return u.vrij||u.vrijAantal>0}),lijst=function(l){return l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1]};
 if(toon.length)p(b,'Nu bezig: '+toon.length+(toon.length===1?' klus':' klussen')+', hierboven.');
 else if(nW)p(b,'Het volgende werk start vanzelf, binnen het uur.');
 if(nW){var sw=K&&K.som?som(K.som.werk.v):'';p(b,'Nog te doen'+(r?' voor '+naam:'')+': '+nW+(nW===1?' klus':' klussen')+(sw?', samen '+sw+' verwacht':'')+'.')}
 if(nLive){var sl=K&&K.som?som(K.som.live.v):'';p(b,'Live: '+nLive+(nLive===1?' actie staat':' acties staan')+' buiten en '+(nLive===1?'wordt':'worden')+' gemeten'+(sl?', samen '+sl+' verwacht':'')+'. Elke 24 uur kijken we of '+(nLive===1?'hij blijft':'ze blijven')+', worden bijgesteld of stoppen.')}
 if(!toon.length&&!nW&&!nLive&&!m.gevolgd.length)p(b,'Er staat nu geen werk klaar.')}
function liveRegel(b,l,meer){if(!l||!l.length)return;l=l.slice().sort(function(a,c){return Date.parse(a.x.klok.tot)-Date.parse(c.x.klok.tot)});var k=l[0].x.klok,nNu=l.filter(function(o){return Date.parse(o.x.klok.tot)<=Date.now()}).length,d=el('details'),sm=el('summary'),vulL=false;sm.appendChild(el('span','Live, klok loopt: '+l.length+(nNu?' · '+nNu+(nNu===1?' wacht':' wachten')+' op een besluit':'')+' · eerste: '));var s=el('span',klokTekst({tot:k.tot,wat:k.wat,mislukt:!!l[0].x.teLaat},Date.now()),'klokt'+(Date.parse(k.tot)<=Date.now()?' laat':''));s.setAttribute('data-tot',k.tot);s.setAttribute('data-wat',k.wat);if(l[0].x.teLaat)s.setAttribute('data-mislukt','1');sm.appendChild(s);d.appendChild(sm);var vul=function(){if(vulL)return;vulL=true;l.forEach(function(o){actieItem(d,o.x,'klaar',meer)})};if(d.addEventListener)d.addEventListener('toggle',function(){if(d.open)vul()});else vul();b.appendChild(d);klokStart()}
function actieRijen(w,rijen){var g=el('div',null,'actie-rijen');rijen.forEach(function(r){if(!r[1])return;g.appendChild(el('strong',r[0]));if(typeof r[1]==='string')g.appendChild(el('span',r[1]));else{var c=el('span');c.appendChild(r[1]);g.appendChild(c)}});w.appendChild(g)}
function actieKnop(a,tekst,fn,primair){var b=el('button',tekst,'klein'+(primair?' aan':''));b.type='button';b.onclick=fn;a.appendChild(b);return b}
function aanpassen(x){onoContext=x;reply='';if(typeof updateOnoContext==='function')updateOnoContext();var m=D.getElementById('message');if(m)m.focus();say('Typ wat er anders moet aan: '+schoonTitel(x.titel||x.wat,70))}
function nuDoenActie(x){var pr=klusPrompt([{titel:x.titel||x.wat,naam:naamVan(x.project)}],'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=klussen&taken='+(x.startTaak||''));openUrl('https://claude.ai/new?q='+encodeURIComponent(pr),'_blank','noopener')}
// OnO-kaart volgens de definitie (Henkjan 1 dec 2026, de zes OnO-regels; 3 dec: "Waar zijn dan de progressies van wat bezig is ?"):
// titel met fase, soort en Verwijder; Bouwt op (regel 6); Voorspelling met horizon (regels 1 en 2); Hefboom (regel 4); Output met voortgang; Evaluatie met balk tot de uitkomst zichtbaar is (regel 5).
function onoSoort(x){var s=String(x.soort||'').toLowerCase();if(/^(blokkade|lek|opschalen|nieuw)$/.test(s))return s;var t=String((x.titel||'')+' '+(x.wat||'')+' '+(x.intentie||'')).toLowerCase(); // regel 6: eerste ja telt
 if(/blokkade|toegang regelen|koppeling|aanvraag|aanmeld|inlog/.test(t))return 'blokkade';if(/herstel|repar|\blek|kapot|stuk\b|koopbaar|verkoopbaar|zakte|gezakt|bijna niets|staat nu op|terughalen|bleeder/.test(t))return 'lek';
 if(/opschal|naar \$\d|winnaars?\b|winnende|uitbreid|meer budget|verdubbel|groter/.test(t))return 'opschalen';return 'nieuw'}
function horizonTekst(x){var r=findRow(x.project),g=r&&r.doel;if(!g||!(g.waarde>0))return '';var eh=String(g.eenheid||''),m=/(\d{4})-(\d{2})/.exec(eh),MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
 var dg=g.datum?Math.round((Date.parse(g.datum+'T23:59:59-04:00')-Date.now())/864e5):null,h=m?'maanddoel':dg!=null&&dg<=1?'dagdoel':dg!=null&&dg<=7?'weekdoel':dg!=null&&dg<=31?'maanddoel':'jaardoel';
 return 'voor het '+h} // het doel zelf staat al in Stand: hier alleen aan welke horizon het bijdraagt (regel 2)
// MAAKT DE VOLGENDE GROTER (Henkjan 4 dec 2026): hoe deze actie de volgende op zijn route groter maakt, en hoe vaak dat eerder uitkwam
var VOLGENDE_TEKST={opent:'Opent de volgende',zeker:'Maakt de volgende zekerder',sneller:'Maakt de volgende sneller',goedkoper:'Maakt de volgende goedkoper',doorloop:'Blijft lopen zonder nieuw werk'};
function volgendeRegel(x){var v=x&&x.volgende;if(!v||!VOLGENDE_TEKST[v.soort])return '';var u=S.hefboom&&S.hefboom.uitkomst&&S.hefboom.uitkomst[v.soort];return VOLGENDE_TEKST[v.soort]+': '+kortZin(mens(v.zin),150)+(u&&u.n?' · kwam '+u.gehouden+' van '+u.n+' keer uit':'')}
function pctH(h){var q=h*100;return q>=10?Math.round(q)+'%':q>=1?String(Math.round(q*10)/10).replace('.',',')+'%':q>0?'minder dan 1%':'niets'}
// alleen als beide weken gemeten zijn: anders valt er niets te vergelijken (geen nul-regels)
function groeiZin(g){if(!g||g.deze==null||g.vorige==null||(!g.deze&&!g.vorige))return '';return (g.deze>g.vorige?'De hefboom groeit':g.deze<g.vorige?'De hefboom krimpt':'De hefboom blijft gelijk')+': deze week '+pctH(g.deze)+' van wat nog nodig is per uur werk, vorige week '+pctH(g.vorige)+'.'}
function hefboomRegel(x){var hz=S.hefboom&&S.hefboom.per&&S.hefboom.per[(x.project||'')+'|'+x.ref];if(hz)return hz; // HEFBOOMMOTOR: plek in de rij, ketting en kalibratie van de server (lib/hefboom.js)
 var q=x.verwachting||{};if(q.waarde==null)return x.soort==='blokkade'?'waarde = wat erachter wacht; volgt met de voorspelling':'volgt zodra de voorspelling er is';
 var r=findRow(x.project),pct=r?beslisPct({x:x,r:r},{}):null,min=Number(x.werkMinuten)||0,u=min?(min<90?min+' min':(Math.round(min/6)/10).toString().replace('.',',')+' uur'):'';
 var vt=waardeTekst(q.waarde,q.eenheid,true).replace(/^\+minder/,'minder'),gm=/^[-+]?\$?[\d.,]+/.exec(vt);return (gm?gm[0]:vt)+(u?' voor '+u+' werk':'')+(pct!=null?' · '+pctTekst(pct)+' van wat nog nodig is':'')}
// Output: vier stappen Opgepakt · Gedaan (stap x van y) · Live · Gemeten, met tijden, en eronder de stand in vaste woorden
function spoor(stappen){var rij=el('div',null,'bezigstappen');stappen.forEach(function(s0){var d=el('div',null,'bezigstap'),c=el('i');if(s0[1]>=1)c.className='vol';else if(s0[1]>0)c.style.background='linear-gradient(90deg,#000 '+Math.round(s0[1]*100)+'%,#fff '+Math.round(s0[1]*100)+'%)';
 d.appendChild(c);d.appendChild(el(s0[1]>=1?'strong':'span',s0[0]));if(s0[2])d.appendChild(el('span',s0[2]));rij.appendChild(d)});return rij}
function outputBlok(x){var f=faseVan(x),q=x.verwachting||{},mm=q.meetmoment||x.planMeetmoment,w=el('div',null,'outputblok'),st;
 if(f==='Voorstel')st=[['Opgepakt',0,''],['Gedaan',0,''],['Live',0,''],['Gemeten',0,mm?dagKort(mm):'']];
 else if(f==='Bezig'||f==='Ligt stil'){var bk=bz(x).balk||{};st=[['Opgepakt',bk.opgepakt?1:0,bk.opgepakt?wanneerKort(bk.opgepakt):''],['Gedaan',bk.gedaan||0,bk.gedaanTekst?(bk.gedaanTekst==='klaar'?'klaar':'stap '+bk.gedaanTekst):''],['Live',bk.live?1:0,''],['Gemeten',0,mm?dagKort(mm):'']]}
 else{var g=(x.evaluatie||{}).gezien,gem=f==='Gemeten'||f==='Geleerd';st=[['Opgepakt',1,''],['Gedaan',1,'klaar'],['Live',1,x.geregistreerd?wanneerKort(x.geregistreerd):''],['Gemeten',gem?1:0,gem&&g?dagKort(g):mm?dagKort(mm):'']]}
 w.appendChild(spoor(st));w.appendChild(el('span',itemStatus[x.ref]?itemStatus[x.ref].tekst:standRegel(x),'outputstand'));return w}
// Evaluatie: een balk die pas vol raakt als de uitkomst zichtbaar is; tot dan zegt hij wanneer
function evaluatieBlok(x){var q=x.verwachting||{},e=x.evaluatie||{},mm=q.meetmoment||x.planMeetmoment,w=el('div',null,'evalblok'),bl=el('div',null,'evalbalk'),vul=el('span'),werk=e.werkelijk!=null?e.werkelijk:e.waarde;
 if(werk==null){vul.style.width='0';bl.appendChild(vul);w.appendChild(bl);w.appendChild(el('span',q.waarde==null?'zichtbaar zodra er een voorspelling en meting is':mm?(Date.parse(mm)<=Date.now()?'meten is nu aan de beurt':'uitkomst zichtbaar op '+dagKort(mm)):'meetdatum volgt'));return w}
 var vw=Number(q.waarde),pc=vw>0?Math.max(0,Math.min(100,Number(werk)/vw*100)):(Number(werk)>0?100:0);vul.style.width=pc+'%';bl.appendChild(vul);w.appendChild(bl);
 var u=uitkomstWoord(e.uitslag||(x.oordeelNu||{}).uitslag);w.appendChild(el('span','gemeten '+waardeTekst(werk,q.eenheid||'',true)+(q.waarde!=null?' van voorspeld '+waardeTekst(q.waarde,q.eenheid||'',true):'')+(u?' · '+u:'')));return w}
function herhaalKnop(a,x){var her=actieKnop(a,x.herhaal?'Herhaal: '+x.herhaal:'Herhaal',function(){herOpen=herOpen===x.ref?'':x.ref;render()});her.title='Herhalen instellen';return her}
function herhaalPills(w,x){if(herOpen!==x.ref)return;var hp=el('div',null,'herpills');['Eenmalig','Dagelijks','Wekelijks','Maandelijks'].forEach(function(k){var rit=k==='Eenmalig'?'':k.toLowerCase();button(hp,k,function(){var meld=statusMelder();x.herhaal=rit;herOpen='';render();raw({doe:JSON.stringify({coach:{actie:'herhaal',project:x.project,ref:x.ref,ritme:rit}})}).then(function(u){meld(u.bericht||'')}).catch(function(e){meld(e.fout||'Niet opgeslagen; probeer opnieuw.')})},(x.herhaal||'')===rit)});w.appendChild(hp)}
// Eén OnO, overal dezelfde kaart. soort: jij (wacht op jouw ja of browser), loopt, klaar
var hoofdNaam='';
function actieItem(n,x,soort,metProject){var f=faseVan(x),gemeten=f==='Gemeten'||f==='Geleerd',e=x.evaluatie||{},gestart=f!=='Voorstel'&&!!(x.jaVanHenkjan||x.gestartOp||x.startTaak||x.taakId),w=el('div',null,'actie kaart'+(gestart&&!gemeten?' gevolgd':'')),isOut=/^output:/.test(String(x.ref||''));w.setAttribute('data-ref',x.ref||'');w.setAttribute('data-project',x.project||'');
 var pn=naamVan(x.project).split(' · ')[0];w.appendChild(el('p',null,'titel')).appendChild(el('strong',(metProject&&pn!==hoofdNaam?pn+': ':'')+schoonTitel(x.titel||x.wat,120)));
 // HENKJAN 5 DEC 2026 ("Niet met pijltjes werken . Gewoon 1 duidelijke zin wat de leverage zal zijn", "Als ik ga door zeg ... compleet gemonitord tot bereikt is .laat dat ook zien die ux als in progress . In zelfde scherm"):
 // één zin wat hij oplevert, na de start op dezelfde kaart de stappen tot de meting, één zin waar hij staat, en de knop die nu iets doet
 var st=itemStatus[x.ref]?itemStatus[x.ref].tekst:standRegel(x),vr=voorspelRegel(x),q=x.verwachting||{};
 if(gemeten&&e.waarde!=null)p(w,'Gemeten: '+number(e.waarde)+(q.eenheid?' '+mens(q.eenheid):'')+(q.waarde!=null?' (voorspeld '+number(q.waarde)+')':'')+'.');else if(vr)p(w,'Levert op: '+String(vr).replace(' · gemeten ',', gemeten ')+'.');
 if(gestart){var tk=(x.startTaak&&S.opdrachten&&S.opdrachten[x.startTaak])||(x.taakId&&S.opdrachten&&S.opdrachten[x.taakId])||null,live=x.status==='geregistreerd'||f==='Geleverd'||gemeten,werkt=live||(tk&&['bezig','klaar'].indexOf(tk.status)>=0),door=tk&&tk.door?(WIE_NAAM[tk.door]||tk.door):'';
  w.appendChild(spoor([[x.jaVanHenkjan?'Jouw ja':'Gestart',1,wanneerKort(x.jaVanHenkjan||x.gestartOp)||''],['Werkt',werkt?1:0,door],['Live',live?1:0,live&&x.geregistreerd?wanneerKort(x.geregistreerd):''],['Gemeten',gemeten?1:0,q.meetmoment?dagKort(q.meetmoment):'']]))}
 if(!gemeten){var r24=regel24(x);if(r24)p(w,r24)}
 if(!gemeten&&st)p(w,eersteZin(mens(st),150)+'.');
 var ke=klokEl(x);if(ke){var kp=el('p');kp.appendChild(ke);w.appendChild(kp)}
 if(gemeten&&e.les)p(w,'Geleerd: '+kortZin(mens(e.les),170));
 var a=el('div',null,'onoknoppen'),b=f==='Bezig'||f==='Ligt stil'?bz(x):{};
 if(f==='Voorstel'&&(soort==='jij'||x.jaNodig))actieKnop(a,'Ja, ga door',function(){startOno(x)},true);
 if(b.groep==='jou'&&b.browser)actieKnop(a,'Nu doen',function(){nuDoenActie(x)},true);
 // Henkjan 4 dec 2026: "Totaal onduidelijk": vraagt het vastzittende werk zijn ja (geld, campagne, publiek, mail), dan is de knop Ja, ga door; heeft hij zelf iets gedaan, dan Gedaan
 else if(soort==='jij'&&(b.groep==='jou'||b.groep==='vast')){var jaNu=/\b(budget|advertentie|campagne|betaal|geld|\$|publiek|mail naar|verstuur|akkoord|goedkeur|jouw ja|toestemming)/i.test(String(st||''));actieKnop(a,jaNu?'Ja, ga door':'Gedaan',function(){var meld=statusMelder();raw({doe:JSON.stringify({coach:{actie:'output',project:x.project,ref:x.ref,versie:x.versie,wens:'commentaar',tekst:jaNu?'Henkjan: ja, akkoord. Ga door met deze stap, binnen de geldgrenzen.':'Henkjan: gedaan, ga verder met de volgende stap.'}})}).then(function(u){meld(u.bericht||(jaNu?'Doorgegeven: je ja is binnen, de uitvoerder gaat door.':'Doorgegeven: de uitvoerder gaat verder.'))}).catch(function(e){meld((e&&e.fout)||'Niet doorgegeven; probeer opnieuw.')})},true);}
 if((f==='Geleverd'||gemeten)&&(x.link||x.resultaat))actieKnop(a,'Bekijk',function(){var lk=paginaLink(x.link)?x.link:'';if(lk&&blokkeertVenster(lk)){openUrl(lk,'_blank','noopener');return}modal(schoonTitel(x.titel||x.wat,80),x.resultaat||'',lk)});
 if(isOut||/^plan:/.test(String(x.ref||''))){if(f==='Voorstel'||soort==='jij'){var vw=actieKnop(a,'Nee',function(){verwijderOno(x)});vw.title='Nee: dit niet, wat eraan hangt stopt, en zoiets komt niet meer terug'}else if(!gemeten&&gestart)actieKnop(a,'Stop',function(){stopOno(x)})} // Henkjan 5 dec 2026: "Weg is een raar wordt . Doe gewoon Nee." 
 if(a.children.length)w.appendChild(a);
 var meer=el('details',null,'meer'),vulM=false;meer.appendChild(el('summary','Meer'));meer.addEventListener('toggle',function(){if(!meer.open||vulM)return;vulM=true;
  var kop=el('div',null,'actiekop');kop.appendChild(el('span',(f==='Controle'?'Bezig':f)+' · '+onoSoort(x),'fase'));meer.appendChild(kop);
  actieRijen(meer,[['Bouwt op',bouwtOpRegel(x)],['Hefboom',hefboomRegel(x)],['Volgende',volgendeRegel(x)],['Stopt als',x.stopAls?kortZin(mens(x.stopAls),150):''],['Vroeg signaal',x.vroegSignaal?kortZin(mens(x.vroegSignaal),150):''],['Meetbron',contractRegel(x)],['Besluiten',besluitRegel(x)],['Output',outputBlok(x)],['Evaluatie',evaluatieBlok(x)],['Poort',poortRegel(x)]]);
  var a2=el('div',null,'onoknoppen');if(isOut&&!gemeten)actieKnop(a2,'Aanpassen',function(){aanpassen(x)});if(isOut)herhaalKnop(a2,x);if(a2.children.length)meer.appendChild(a2);herhaalPills(meer,x)});
 w.appendChild(meer);n.appendChild(w);return w}
// Een opdracht of NoNo zonder eigen voorspelling: titel met wat het is, en dezelfde voortgang
function taakItem(n,t,metProject){var w=el('div',null,'actie'),kop=el('div',null,'actiekop');w.appendChild(el('p',null,'titel')).appendChild(el('strong',(metProject&&t.project?naamVan(t.project).split(' · ')[0]+': ':'')+schoonTitel(t.opdracht||t.vraag,80)));kop.appendChild(el('span',t.nono?'NoNo · gewoon doen':'Opdracht','fase'));w.appendChild(kop);
 var dl=/(\d+)\s*van\s*(\d+)/.exec(String(t.deel||'')),gd=t.status==='klaar'?1:dl?Math.min(0.9,Number(dl[1])/Math.max(1,Number(dl[2]))):0,bz0=t.status==='bezig'||t.status==='klaar';
 var s=t.status==='bezig'?'Werkt nu'+(t.door?' · '+(WIE_NAAM[t.door]||t.door):'')+(t.deel?' · stap '+t.deel:'')+(t.klaarRond?' · klaar rond '+hhmm(t.klaarRond):''):t.status==='klaar'?'Klaar':'Wacht op een uitvoerder'+(t.tijd?' sinds '+wanneerKort(t.tijd):'');
 var ob=el('div',null,'outputblok');ob.appendChild(spoor([['Opgepakt',bz0?1:0,bz0&&(t.start||t.tijd)?wanneerKort(t.start||t.tijd):''],['Gedaan',gd,dl?'stap '+dl[1]+' van '+dl[2]:''],['Klaar',t.status==='klaar'?1:0,'']]));ob.appendChild(el('span',s,'outputstand'));
 actieRijen(w,[['Output',ob]]);n.appendChild(w);return w}
var WIE_NAAM={'claude-1':'Claude 1','claude-2':'Claude 2',chatgpt:'ChatGPT',github:'Claude via GitHub',codex:'Codex'};
function blokKop(b,kop,n){var h=el('h2',null,'blokkop');h.appendChild(el('strong',kop));if(n!=null)h.appendChild(el('span',' · '+n));b.appendChild(h);return h}
// Stand van één project: één zin, de balk, Doel · Nu · Verwacht · Nog nodig, en de twee knoppen die hier iets doen
function standKaart(b,r,pr){var z=r&&r.doel&&r.doel.waarde!=null?doelStand(r):null,w=el('div',null,'actie kaart');w.setAttribute('data-aanwijs-project',(r&&r.id)||selected);
 if(!z){w.appendChild(el('p',null,'titel')).appendChild(el('strong','Nog geen doel'));var ik0=S.intake&&r&&S.intake[r.id];if(ik0)w.appendChild(el('p',ik0,'intakezin'));doelKnop(w,r||{id:selected});b.appendChild(w);return null}
 var g=z.g,fmt=z.fmt,K=r&&r.kans;if(K&&K.dagen!=null){z.verw=Math.max(0,K.verwacht);z.basis=z.nu!=null?Math.max(0,z.nu):0;z.metLopend=Math.max(z.basis,z.verw);z.gat=Math.max(0,g.waarde-K.verwachtJa);z.gatLopend=Math.max(0,g.waarde-K.verwacht);z.k=0} // Henkjan 5 dec 2026: "Haalt het doel: verwacht 17 van 15 ... Slaat helemaal nergens op"
 var kop=z.oud?'Onbekend of het doel gehaald wordt: niet gemeten sinds '+mens(z.oud):z.verw==null?'Nog niet te zeggen of het doel gehaald wordt':(K&&K.dagen===0?'Doeldatum is voorbij':(K&&K.kans!=null?K.kans>=0.5:z.verw>=g.waarde)?'Haalt het doel':'Haalt het doel niet')+': verwacht '+fmt(z.verw)+' van '+fmt(g.waarde)+(K&&K.nJa&&K.muJa>0?'. Met jouw ja op '+K.nJa+(K.nJa===1?' actie':' acties')+': '+fmt(Math.max(0,K.verwachtJa)):'');
 w.appendChild(el('p',null,'titel')).appendChild(el('strong',kop));
 var mb=miniBalk(z,0);if(mb)w.appendChild(mb);
 if(pr&&pr.inputmaat){var ipm=el('p',null,'inputmaat');ipm.appendChild(el('strong','Stuurt op '));ipm.appendChild(el('span',mens(pr.inputmaat)));w.appendChild(ipm)} // INPUTMAAT (lib/uitkomst.js): het getal dat wij zelf bewegen
 var ik=S.intake&&r&&S.intake[r.id];if(ik)w.appendChild(el('p',ik,'intakezin')); // INTAKE-POORT: wat nog ontbreekt; de intaketaak loopt vanzelf
 actieRijen(w,[['Doel',fmt(g.waarde)+' '+z.ehTekst+(g.datum?' · nog '+z.dg+(z.dg===1?' dag':' dagen'):'')],['Nu',z.nuTekst],['Verwacht',z.verw!=null?fmt(z.verw)+(K&&K.kans!=null?' · kans '+Math.round(K.kans*100)+'%':z.k?' ('+fmt(z.basis+z.lo)+' tot '+fmt(z.basis+z.hi)+')':''):'onbekend'],['Nog nodig',z.gat==null?'onbekend tot er een meting is':z.gat>0?fmt(z.gat)+(z.dg?(!z.geld&&z.gat/Math.max(1,z.dg)<1?' · ongeveer 1 per '+Math.round(Math.max(1,z.dg)/z.gat)+' dagen':' · '+fmt(z.gat/Math.max(1,z.dg))+' per dag'):''):'niets']]);
 doelKnop(w,r);var kn=w.querySelector('.onoknoppen');
 if(z.gatLopend>0&&kn){var key=r.id+'|set100',kopT='Maak NU een set voorstellen voor project '+r.id+' die samen het hele gat dichten',lo=Object.values(S.opdrachten||{}).find(function(t){return t&&['wacht','bezig'].indexOf(t.status)>=0&&String(t.vraag||t.opdracht||'').indexOf(kopT)===0});if(lo&&!voorstelGevraagd[key])voorstelGevraagd[key]={t:Date.now(),taak:lo.id};
  var planLabel=lo||voorstelGevraagd[key]?'Plan voor 100%':'Plan voor 100% maken';
  if(lo||voorstelGevraagd[key])planOverzicht(w,r,z,lo); // Henkjan 5 dec 2026: "Als iik plan maken klik wil ik plan zien niet een kryptiesch iets", "Dit hoef ik niet te weten vind gewoon capaciteit en laat wat relevants weten"
  var pb=actieKnop(kn,planLabel,function(){var meld=statusMelder();voorstelGevraagd[key]={t:Date.now()};pb.textContent='Plan voor 100%';pb.disabled=true;render();act({actie:'voorstellen',project:r.id,richting:'Set voor 100%',vorm:'set100',context:'Doel '+fmt(g.waarde)+(g.datum?' op '+g.datum:'')+'; met wat loopt verwacht '+fmt(z.metLopend)+'; nog nodig '+fmt(z.gatLopend)+'.'}).then(function(y){if(y&&y.taak)voorstelGevraagd[key].taak=y.taak;meld('Het plan staat hieronder.');render()}).catch(function(e){delete voorstelGevraagd[key];pb.textContent='Plan voor 100% maken';pb.disabled=false;meld((e&&e.fout)||'Lukte niet; probeer opnieuw.')})});if(voorstelGevraagd[key])pb.disabled=true}
 b.appendChild(w);return z}
// Een vraag aan Henkjan in hetzelfde formaat als een actie: titel, Bouwt op (waarom deze keuze), Voorspelling (wat het oplevert), Stand, keuzes
// PLAN VOOR 100%: meteen zichtbaar wat het plan is, op volgorde van wat het oplevert, met wat er na alles nog ontbreekt
function planOverzicht(w,r,z,lo){var g=z.g,K=r.kans||{},eind=Date.parse(String(g.datum||'')+'T23:59:59-04:00'),l=[];
 ((r.output&&r.output.inzet)||[]).forEach(function(x){var q=x.verwachting||{},v=Number(q.waarde),m=Date.parse(q.meetmoment||'');if(!(v>0)||(q.eenheid&&!ehGelijk(q.eenheid,z.eh))||(isFinite(m)&&isFinite(eind)&&m>eind)||x.afgedaan||x.weg||(x.evaluatie&&x.evaluatie.waarde!=null)||(x.sturing&&['niet-doen','verwijder','opruimen'].indexOf(x.sturing.wens)>=0))return;
  l.push({v:v,t:schoonTitel(x.titel||x.wat,90),s:!x.taakId&&x.jaNodig?'wacht op jouw ja':x.status==='geregistreerd'?'live':x.taakId||x.startTaak?'loopt':'start vanzelf'})});
 l.sort(function(a,c){return c.v-a.v});var d=el('div',null,'plan');d.appendChild(el('p',null,'titel')).appendChild(el('strong','Plan voor '+z.fmt(g.waarde)+' '+z.ehTekst+(g.datum?' op '+dagKort(String(g.datum).slice(0,10)+'T12:00:00'):'')));
 l.slice(0,8).forEach(function(o){var rij=el('p',null,'planrij');rij.appendChild(el('strong','+'+z.fmt(o.v)+' '));rij.appendChild(el('span',o.t+' · '+o.s));d.appendChild(rij)});
 if(l.length>8)p(d,'En nog '+(l.length-8)+' kleinere acties.');
 var tot=K.verwachtJa!=null?Math.max(0,K.verwachtJa):z.verw,rest=Math.max(0,g.waarde-(tot||0));
 if(tot!=null)p(d,'Met alles hierboven: verwacht '+z.fmt(tot)+' van '+z.fmt(g.waarde)+'. Voorspellingen zijn gecorrigeerd voor hoe vaak ze eerder uitkwamen.');
 p(d,rest>0?'Er ontbreken dan nog '+z.fmt(rest)+'. Daarvoor maken we nu nieuwe acties; ze komen in dit plan zodra ze klaar zijn.':'Daarmee wordt het doel gehaald.');
 w.appendChild(d)}
function vraagItem(n,q){var w=el('div',null,'actie kaart'),a=el('div',null,'onoknoppen'),doe=q.doeLink||(q.soort==='handeling'?q.link:''),vraag=String(q.vraag||'').replace(/^Laat Claude dit in jouw Chrome doen:\s*/,'');
 var keuzes=(q.keuzes||[]).filter(function(k){return !/^(later|morgen|straks|volgende|gedaan)$/i.test(String(k).trim())});if((doe||q.kind==='bundel')&&keuzes.indexOf('Nu doen')<0)keuzes.unshift('Nu doen'); // Gedaan komt pas na Nu doen
 var echte=keuzes.filter(function(k){return !/^(nu doen|gedaan)$/i.test(k)}),openVraag=/^(welk|welke|wat|wie|hoe|waar|wanneer|hoeveel)\b/i.test(vraag)&&!echte.length&&!doe&&q.kind!=='bundel';if(!keuzes.length&&!openVraag)keuzes=['Ja','Nee'];
 var aanb=(doe||q.kind==='bundel')&&!echte.length?'Nu doen':aanbevolenVan(q,keuzes),rest=openVraag?[]:keuzes.filter(function(k){return k!==aanb});
 var titel=(selected?'':(q.naam?q.naam+': ':''))+watZin(vraag,140);w.appendChild(el('p',null,'titel')).appendChild(el('strong',titel));
 var bouwt=q.waarom?zinKort(mens(q.waarom),150):'',voor=q.doel&&/\d/.test(q.doel)?zinKort(mens(q.doel),150):''; // alleen een echte voorspelling, met een getal
 var sinds=q.nuDoen?Date.parse(q.nuDoen):0,lang=sinds&&Date.now()-sinds>2*36e5;
 var stand=sinds?(lang?'Is het gelukt? Claude meldde nog niet dat het klaar is':'Werkt nu: Claude doet het in jouw browser, sinds '+uurVan(q.nuDoen)):q.zelf?'Wacht op jou: dit doe je zelf, Claude mag hier niet in':q.kind==='bundel'||doe?'Wacht op jou: Claude doet '+(q.kind==='bundel'?'ze':'het')+' in jouw browser, jij drukt op versturen':openVraag?'Wacht op jou: typ je antwoord in de chat':'Wacht op jou: jouw keuze';
 if(sinds||q.zelf){keuzes=sinds?['Gedaan','Lukt niet']:['Gedaan'].concat(keuzes.filter(function(k){return !/^(nu doen|gedaan)$/i.test(k)}));aanb='Gedaan';rest=keuzes.slice(1);echte=[];openVraag=false}
 var lv=q.bijJa||q.oplevert?zinKort(mens(q.bijJa||q.oplevert),150):voor;if(lv)p(w,'Levert op: '+String(lv).replace(/\.$/,'')+'.');if(stand)p(w,String(stand).replace(/\.$/,'')+'.'); // Henkjan 5 dec 2026: één zin wat Ja oplevert en één zin waar hij staat, net als elke actiekaart
 function kies(k){pillTel(k);if(k==='Nu doen'){var u=doe||q.toon||q.link;if(u){openUrl(u,'_blank','noopener');startVoortgang(schoonTitel(vraag,90),'Nu doen in je Chrome',q.project);if(q.kind!=='bundel'&&q.key){q.nuDoen=new Date().toISOString();act({actie:'nudoen',key:q.key}).catch(function(){})}w.innerHTML='';item(w,schoonTitel(vraag,90),q.kind==='bundel'?'Werkt nu: Claude doet ze in jouw browser':'Werkt nu: Claude doet het in jouw browser','Gedaan',q.kind==='bundel'?null:function(){kies('Gedaan')});return}}
  var t=schoonTitel(vraag,90);startVoortgang(t,k,q.project);w.innerHTML='';item(w,t,'Jouw keuze: '+k+' · wordt nu uitgevoerd');
  (q.antwoord?write({antwoord:Object.assign({},q.antwoord,{tekst:k})}):act({actie:'antwoord',key:q.key,tekst:k})).then(function(x){if(x&&x.ok!==false){markeerBeantwoord(q.key);return}w.innerHTML='';item(w,t,'Niet opgeslagen: je keuze '+k+' kwam niet aan. Tik opnieuw.',k,function(){kies(k)})})}
 if(!openVraag)actieKnop(a,pillLabel(aanb),function(){kies(aanb)},true);
 rest.forEach(function(k){actieKnop(a,pillLabel(k),function(){kies(k)})});
 if(q.toon&&!openVraag)actieKnop(a,'Bekijk',function(){modal(schoonTitel(vraag,90),'',q.toon)});
 if(!openVraag&&!q.antwoord&&!doe&&q.kind!=='bundel')actieKnop(a,'Aanpassen',function(){antwoordOp={key:q.key,project:q.project,titel:schoonTitel(vraag,90),kaart:w,wijzig:true};say('Typ in de chat wat er anders moet aan: '+schoonTitel(vraag,70));var m=D.getElementById('message');if(m)m.focus()});
 if(openVraag)zichtbareVraag={key:q.key,project:q.project,vraag:vraag,keuzes:echte,kaart:w,titel:schoonTitel(vraag,90)};
 if(a.children.length)w.appendChild(a);
 var vol=vraag.length>140||(q.klussen&&q.klussen.length)||bouwt;if(vol){var d=el('details');d.appendChild(el('summary','Meer'));if(bouwt)p(d,'Waarom: '+bouwt);if(vraag.length>140)p(d,vraag);if(q.klussen&&q.klussen.length)q.klussen.forEach(function(k){p(d,(k.naam?k.naam+': ':'')+mens(k.titel))});w.appendChild(d)}
 n.appendChild(w);return w}
// Wat bij een set projecten in welk blok hoort
function blokItems(ids){var alInVr={};(S.vragen||[]).forEach(function(q){if(q.taak)alInVr[q.taak]=1;(q.klussen||[]).forEach(function(k){alInVr[k.taak]=1})});
 var jij=[],loopt=[],klaar=[],geleverd=[],live=[],gevolgd=[],nu=Date.now();
 var gezien={};onoItems(ids).forEach(function(o){var x=o.x,f=faseVan(x),k=(x.project||o.r.id)+'|'+x.ref;if(gezien[k]||x.afgerond||f==='Controle')return;gezien[k]=1; // dezelfde actie staat maar één keer
  if(x.jaVanHenkjan&&f!=='Voorstel'&&f!=='Gemeten'&&f!=='Geleerd'&&!x.afgedaan&&!(x.sturing&&['niet-doen','verwijder','opruimen'].indexOf(x.sturing.wens)>=0))return gevolgd.push(o); // Henkjan 5 dec 2026: na zijn ja blijft de kaart staan en volgt hij de stappen tot de meting
  if(f==='Voorstel'){if(x.jaNodig&&x.verwachting&&x.verwachting.waarde!=null)jij.push(o);else if(!startKlaar(x).length)loopt.push(o);return}
  if(f==='Bezig')return loopt.push(o);
  if(f==='Ligt stil'){var b=bz(x);if(b.groep==='jou'||(b.groep==='vast'&&/\b(jou|jouw|jij|Henkjan)\b/i.test(b.zin||''))){if(!(x.startTaak&&alInVr[x.startTaak]))jij.push(o)}else loopt.push(o);return} // OPRUIM: wat op jou vastzit is een beslissing onder Jij, geen lange Vast-tekst onder Loopt
  if(x.klok&&x.klok.tot)return live.push(o); // 24-UURSKLOK (lib/uitkomst.js): live acties met hun klok, onder Loopt
  var t=Date.parse(f==='Geleverd'?x.geregistreerd:(x.evaluatie||{}).gezien||x.geregistreerd)||0;if(nu-t<864e5)(f==='Geleverd'||!(x.evaluatie&&x.evaluatie.waarde!=null)?geleverd:klaar).push(o)}); // Klaar = gemeten in de laatste 24 uur; opgeleverd zonder meting is nog geen resultaat (Henkjan 4 dec 2026: "Staan nu nog veel dingen in die nergens op slaan"; regel: output is nooit een resultaat)
 var startTaken={};onoItems(ids).forEach(function(o){if(o.x.startTaak)startTaken[o.x.startTaak]=1});
 var taken=Object.values(S.opdrachten||{}).filter(function(t){return t&&(!ids||ids.indexOf(t.project)>=0)&&(t.status==='bezig'||t.status==='wacht')&&t.regie!=='outputsturing'&&!startTaken[t.id]&&!alInVr[t.id]&&schoonTitel(t.opdracht||t.vraag)}).sort(function(x,y){return String(y.tijd||'').localeCompare(String(x.tijd||''))});
 var vr=(S.vragen||[]).filter(function(q){return q&&!beantwoordRecent(q.key)&&(!ids||ids.indexOf(q.project)>=0||q.kind==='bundel')}).map(function(q){return q.kind==='bundel'&&ids?bundelVoor(q,ids,ids.length===1?naamVan(ids[0]):''):q}).filter(Boolean);
 vr.sort(function(a,b){var ha=a.hefboom!=null?Number(a.hefboom):-1,hb=b.hefboom!=null?Number(b.hefboom):-1;return hb-ha});
 klaar.sort(function(a,c){return String((c.x.evaluatie||{}).gezien||c.x.geregistreerd||'').localeCompare(String((a.x.evaluatie||{}).gezien||a.x.geregistreerd||''))});
 loopt.sort(function(a,c){var o={werkt:0,opgepakt:1,gepland:2,stil:3,vast:4};return (o[bz(a.x).groep]||0)-(o[bz(c.x).groep]||0)});
 jij.sort(function(a,c){var st={};return (beslisPct(c,st)||0)-(beslisPct(a,st)||0)});
 return {jij:jij,vragen:vr,loopt:loopt,taken:taken,klaar:klaar,geleverd:geleverd,live:live,gevolgd:gevolgd}}
// Henkjan 4 dec 2026 ("Compu wordt traag als ik meerdere claude tabs open heb"): de rest achter Toon alle wordt pas getekend als je hem openklapt, zodat een open tabblad van hnkjn.me minder geheugen vraagt.
function lijstMetMeer(b,l,teken,max,kop){max=max||5;l.slice(0,max).forEach(function(o){teken(o)});if(l.length>max){var d=el('details'),klaar=false;d.appendChild(el('summary',kop||('Toon alle '+l.length)));var vul=function(){if(klaar)return;klaar=true;l.slice(max).forEach(function(o){teken(o,d)})};if(d.addEventListener)d.addEventListener('toggle',function(){if(d.open)vul()});else vul();b.appendChild(d)}}
// De vier blokken voor een project of voor Alles (ids null)
var effectControleDrafts={};
function effectControleBron(value){try{var u=new URL(String(value||'').trim());return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch(_){return ''}}
function effectHerstelOverzicht(b,ids){
 var taken=Object.values(S.opdrachten||{}).filter(function(t){return t&&t.status==='wacht'&&(!ids||ids.indexOf(t.project)>=0)&&t.effectHerstel&&t.effectHerstel.length});
 if(!taken.length)return;
 blokKop(b,'Controleer eerdere uitvoering');
 p(b,'Deze handelingen kunnen al uitgevoerd zijn. Controleer de bron en leg de uitkomst vast voordat een uitvoerder verdergaat.');
 taken.forEach(function(t){t.effectHerstel.forEach(function(e){
  var f=el('form',null,'effect-herstel stand-blok'),key=t.id+'|'+e.id,draft=effectControleDrafts[key]||{bron:e.bron||'',referentie:e.referentie||''};
  f.appendChild(el('strong',schoonTitel(t.opdracht||t.vraag,120)));
  p(f,e.soort+(e.tijd?' · '+wanneerKort(e.tijd):''));
  var handeling=el('details');handeling.appendChild(el('summary','Referentie van de handeling'));p(handeling,e.id);f.appendChild(handeling);
  function veld(label,type,value,max){var l=el('label',null,'doelveld');l.appendChild(el('strong',label));var i=el('input');i.type=type;i.value=value;i.required=true;i.maxLength=max;l.appendChild(i);f.appendChild(l);return i}
  var bron=veld('Bronlink','url',draft.bron,1800),referentie=veld('Bewijsreferentie','text',draft.referentie,500),preview=el('p'),melding=el('p');
  function bewaar(){effectControleDrafts[key]={bron:bron.value,referentie:referentie.value};preview.replaceChildren();var url=effectControleBron(bron.value);if(url)link(preview,'Open bron',url)}
  bron.oninput=bewaar;referentie.oninput=bewaar;bewaar();f.appendChild(preview);f.appendChild(melding);
  var a=el('div',null,'actions gelijk');[['Gecontroleerd uitgevoerd','uitgevoerd'],['Niet uitgevoerd','niet-uitgevoerd']].forEach(function(k){var kn=el('button',k[0],'klein');kn.type='submit';kn.value=k[1];a.appendChild(kn)});f.appendChild(a);
  f.onsubmit=async function(event){event.preventDefault();var uitkomst=event.submitter&&event.submitter.value,url=effectControleBron(bron.value),ref=String(referentie.value||'').trim();
   if(['uitgevoerd','niet-uitgevoerd'].indexOf(uitkomst)<0||!url||ref.length<8){melding.textContent='Controleer de bron en vul een bewijsreferentie van minstens 8 tekens in. Gebruik een https-link zonder inloggegevens.';return}
   await write({taakzet:{id:t.id,effectHerstel:{id:e.id,uitkomst:uitkomst,bewijs:{bron:url,referentie:ref}}}});
  };
  b.appendChild(f);
 })});
}
// Henkjan 4 dec 2026: "Named hoeft nu niets te gebeuren ik werk daar nog aan . Dus moet een soort pauze knop zijn op hnkjn.me of pauze status ."
// Op pauze = uitvoerders, rondes, radar en voorstellen doen niets voor dat project tot hij Hervat tikt; niets wordt weggegooid, lopende campagnes blijven zoals ze zijn.
function pNaam(id){var n='';(S.projecten||[]).forEach(function(q){(q.onderdelen||[]).forEach(function(o){if(o.id===id)n=o.naam})});return String(n||naamVan(id)).split(' · ')[0]}
function pauzeVan(id){var p=project(id);if(p&&p.pauze)return p.pauze;var hit=null;(S.projecten||[]).forEach(function(q){(q.onderdelen||[]).forEach(function(o){if(o.id===id&&o.pauze)hit=o.pauze})});return hit}
function zetPauze(id,aan){var meld=statusMelder();act({actie:'projectpauze',project:id,aan:aan,reden:aan?'Henkjan werkt er zelf aan':''}).then(function(u){meld(pNaam(id)+(aan?' staat op pauze.':' loopt weer.'));refresh()}).catch(function(e){meld((e&&e.fout)||'Dat lukte niet; probeer opnieuw.')})}
function pauzeBlok(b,ids){(ids||[]).forEach(function(id){var p=pauzeVan(id);if(!p)return;var w=el('div',null,'actie kaart');w.appendChild(el('p',null,'titel')).appendChild(el('strong',pNaam(id)+' staat op pauze'));
 actieRijen(w,[['Sinds',(wanneerKort(p.t)||'nu')+(p.reden?' · '+mens(p.reden):'')],['Stand','Niemand werkt hieraan tot jij Hervat tikt. Lopende campagnes blijven zoals ze zijn.']]);
 var a=el('div',null,'onoknoppen');actieKnop(a,'Hervat',function(){zetPauze(id,false)},true);w.appendChild(a);b.appendChild(w)})}
function pauzeKnop(n,ids){var kn=n.querySelector('.onoknoppen');if(!kn){kn=el('div',null,'onoknoppen');n.appendChild(kn)}var vrij=(ids||[]).filter(function(id){return !pauzeVan(id)});if(!vrij.length)return;
 var k=actieKnop(kn,'Pauzeer',function(){if(vrij.length===1){zetPauze(vrij[0],true);return}if(n.querySelector('.pauzekeus'))return;var r=el('div',null,'onoknoppen pauzekeus');r.appendChild(el('span','Welk onderdeel? ','fase'));vrij.forEach(function(id){actieKnop(r,pNaam(id),function(){zetPauze(id,true)})});n.appendChild(r)})}
// RUST (Henkjan 4 dec 2026): wat op de plank ligt en welke toegang ontbreekt (plank uit executiveData)
function plankVan(ids){var n=0,t={};Object.keys(S.plank||{}).forEach(function(pid){if(ids&&ids.indexOf(pid)<0)return;var x=S.plank[pid]||{};n+=x.n||0;Object.keys(x.toegang||{}).forEach(function(k){t[k]=(t[k]||0)+x.toegang[k]})});return{n:n,toegang:t}}
function toegangItem(b,pl){var ks=Object.keys(pl.toegang).sort(function(x,y){return pl.toegang[y]-pl.toegang[x]});if(!ks.length)return;var w=el('div',null,'actie');w.appendChild(el('p',null,'titel')).appendChild(el('strong','Toegang nodig'));var top=ks.slice(0,3).map(function(k){return k+(pl.toegang[k]>1?' ('+pl.toegang[k]+' klussen)':'')}).join(', ');p(w,'Geen uitvoerder kan bij '+top+(ks.length>3?' en nog '+(ks.length-3)+' andere':'')+'. Geef een uitvoerder toegang, of zeg in de chat dat het niet hoeft.');b.appendChild(w)}
function vierBlokken(b,ids,r,pr){var alles=!ids,m=blokItems(ids),meer=alles||ids.length>1;hoofdNaam=alles?'':String((pr&&pr.naam)||naamVan(ids[0])).split(' · ')[0];
 if(!alles)pauzeBlok(b,ids); // op pauze staat bovenaan, vóór de Stand
 if(!alles&&pr&&pr.rol!=='facilitair'){blokKop(b,'Stand');standKaart(b,r,pr);var sk=b.children[b.children.length-1];if(sk&&sk.classList&&sk.classList.contains('kaart'))pauzeKnop(sk,ids)}else if(alles){blokKop(b,'Stand');doelTabel(b)}
 // Henkjan 4 dec 2026: "Ik wil dat helemaal niet meer zien": nakijken van een onzekere stap doet een uitvoerder (nakijkTaken in lib/taken.js); het formulier staat niet meer op zijn scherm.
 var pl=plankVan(ids),tg=!alles&&Object.keys(pl.toegang).length?1:0;
 // Henkjan 4 dec 2026 ("alle ONOS helemaal ingevuld ... duidelijk wat het gaat opleveren en dus kunnen we ranken"): een vraag zonder wat Ja oplevert en zonder hefboom staat niet tussen de rest; termijnen, geld en zelf doen wel
 var compleet=function(q){return q.deadline||q.kind==='budget'||q.zelf||q.nuDoen||(q.hefboom!=null&&(q.bijJa||q.oplevert))},vrC=m.vragen.filter(compleet),vrN=m.vragen.filter(function(q){return !compleet(q)});
 var nJij=vrC.length+m.jij.length+tg;if(nJij){blokKop(b,'Jij',nJij+(nJij===1?' wacht op jou':' wachten op jou'));if(tg)toegangItem(b,pl);var urgent=function(q){return q.deadline||q.kind==='budget'},vw0=function(o){var v=o.x&&o.x.verwachting&&o.x.verwachting.waarde;return v!=null&&isFinite(v)?Number(v):-1},jl=vrC.filter(urgent).map(function(q){return {q:q}}).concat(m.jij.slice().sort(function(a,c){return vw0(c)-vw0(a)})).concat(vrC.filter(function(q){return !urgent(q)}).map(function(q){return {q:q}}));/* Henkjan 5 dec 2026: grootste hefboom bovenaan; alleen wat een termijn of geld heeft gaat voor */
jl.forEach(function(o){if(o.q)vraagItem(b,o.q);else actieItem(b,o.x,'jij',meer)});/* Henkjan 5 dec 2026: Niet met pijltjes werken: alles wat op jou wacht staat open */}
 // RUST (Henkjan 4 dec 2026, koos "Rust doorvoeren"): per project hooguit 3 dingen die lopen; voorstellen en werk op de plank staan niet in de lijst (focusRonde in lib/taken.js)
 var opPlank=function(o){return faseVan(o.x)==='Voorstel'||bz(o.x).groep==='gepland'},werktNu=function(o){return /^Werkt nu/.test(String(standRegel(o.x)||''))},lopendA=m.loopt.filter(function(o){return !opPlank(o)&&werktNu(o)}),wachtA=m.loopt.filter(function(o){return !opPlank(o)&&!werktNu(o)}),plankA=m.loopt.filter(opPlank); // Henkjan 4 dec 2026: "Totaal onduidelijk wat hier ah gebeuren is !!": Loopt is alleen wat nu werkt
 var ll=m.taken.filter(function(t){return t.status==='bezig'}).map(function(t){return {t:t}}).concat(lopendA.map(function(o){return {o:o}})),FOC=3,telP={},toon=alles?ll.filter(function(i){var pid=i.t?i.t.project:(i.o.x.project||(i.o.r||{}).id);telP[pid]=(telP[pid]||0)+1;return telP[pid]<=FOC}):ll.slice(0,FOC*(ids?ids.length:1));plankA=plankA.concat(ll.filter(function(i){return i.o&&toon.indexOf(i)<0}).map(function(i){return i.o}));
 var nPl=pl.n+plankA.length,nL=toon.length;blokKop(b,'Wij');m.gevolgd.forEach(function(o){actieItem(b,o.x,'loopt',meer)});
 if(alles){var w=lopendA.filter(function(o){return bz(o.x).groep==='werkt'}).length+m.taken.filter(function(t){return t.status==='bezig'}).length;wijZinnen(b,m,null,null,toon,wachtA,plankA,pl);
  // HEFBOOMMOTOR (Henkjan 4 dec 2026, koos "Top 5 over alles"): de vijf met de hoogste ketting-hefboom over alle projecten, daarna één regel met wat volgt
  var H=S.hefboom;if(H&&H.rij&&H.rij.length){var vind=function(i){var u=null;(S.sturing&&S.sturing.rijen||[]).forEach(function(r){(r.output&&r.output.inzet||[]).forEach(function(x){if(!u&&x.ref===i.ref&&(x.project||r.id)===i.project)u=x})});return u};
   var top=[];H.rij.forEach(function(i){if(top.length>=(H.max||5)||(i.wachtOp&&i.wachtOp.length))return;var x=vind(i);if(x)top.push({i:i,x:x})}); // Henkjan 4 dec 2026: "Ik wil die max hefbomen in werking zien": de echte top 5, ook wat op jouw Start of handeling wacht, met de ene tik die hem in werking zet
   b.appendChild(el('p',null,'titel')).appendChild(el('strong','Hoogste hefboom nu · '+(H.lopend||0)+' van '+(H.max||5)+' lopen'));
   var gz=groeiZin(H.groei);if(gz)p(b,gz);var tbz=terugblikZin(H.terugblik);if(tbz)p(b,tbz);var rgz=rangZin(H.rangtoets);if(rgz)p(b,rgz);
   top.forEach(function(t){var hij=faseVan(t.x)==='Voorstel'||['vast','jou'].indexOf(bz(t.x).groep)>=0;actieItem(b,t.x,hij?'jij':'loopt',true)}); // wat op jou wacht krijgt hier zijn Start, Nu doen of Ja, ga door
   var inTop={};top.forEach(function(t){inTop[t.i.ref]=1});var volg=H.rij.filter(function(i){return !inTop[i.ref]&&!i.lopend}).slice(0,3);if(volg.length)p(b,'Daarna in de rij: '+volg.map(function(i){return naamVan(i.project)+': '+kortZin(mens(i.titel),50)}).join(' · '))}}
 else{toon.forEach(function(i){if(i.o)actieItem(b,i.o.x,'loopt',meer);else taakItem(b,i.t,meer)});wijZinnen(b,m,ids,r,toon,wachtA,plankA,pl);

  }

 var kl=(S.klaar||[]).filter(function(x){return (!ids||ids.indexOf(x.project)>=0)&&!x.gesloten&&schoonTitel(x.vraag)&&!/^(Dicht na Henkjans check|Geen verwijder-, pauze-)/i.test(x.antwoord||'')&&Date.now()-Date.parse(x.klaarT||x.t||0)<864e5}),tk={};m.klaar.forEach(function(o){if(o.x.startTaak)tk[o.x.startTaak]=1});kl=kl.filter(function(x){return !tk[x.id]});
 var plans=kl.filter(function(t){return t.gemaakt}),rest=kl.filter(function(t){return !t.gemaakt}),nK=m.klaar.length+rest.length+(plans.length?1:0),nG=(m.geleverd||[]).length;if(!nK)nG=0; // OPRUIM: niets gemeten = geen blok Klaar
 // Henkjan 5 dec 2026 ("Alleen maar woorden brei . NIKS is DUIDELIJK"): per regel één zin wat het opleverde; een plan maken is werk, geen resultaat, en staat als één zin
 if(nK){blokKop(b,'Klaar',nK+' in 24 uur');m.klaar.forEach(function(o){actieItem(b,o.x,'klaar',meer)});
  rest.forEach(function(t){var w=el('div',null,'klaarzin'),z=el('p');z.appendChild(el('strong',(meer&&t.project?naamVan(t.project).split(' · ')[0]+': ':'')+schoonTitel(t.vraag,120)));z.appendChild(el('span',': '+(t.antwoord?eersteZin(mens(String(t.antwoord).replace(/^Antwoord:\s*/i,'')),220):'klaar')+'.'));w.appendChild(z);var a=el('div',null,'onoknoppen');actieKnop(a,'Bekijk',function(){naarResultaat(t)});w.appendChild(a);b.appendChild(w)});
  if(plans.length){var gm=[].concat.apply([],plans.map(function(t){return t.gemaakt||[]})),zr=r&&r.doel&&r.doel.waarde!=null?doelStand(r):null,sm=0;gm.forEach(function(o){if(zr&&o.waarde!=null&&(!o.eenheid||ehGelijk(o.eenheid,zr.eh)))sm+=Number(o.waarde)||0});
   p(b,(plans.length===1?'Plan gemaakt':'Plannen gemaakt')+(meer&&!r?' voor '+plans.map(function(t){return naamVan(t.project).split(' · ')[0]}).filter(function(v,i,l){return l.indexOf(v)===i}).join(', '):'')+': '+gm.length+(gm.length===1?' nieuwe actie':' nieuwe acties')+(sm>0&&zr?', samen +'+zr.fmt(sm)+' '+zr.ehTekst+' verwacht':'')+'. Ze staan bij Jij of starten vanzelf.')}
  if(nG)p(b,nG+(nG===1?' actie is opgeleverd':' acties zijn opgeleverd')+'; de meting volgt.')}
}
// Henkjan 1 dec 2026: "als ik naar distributie ga wordt ik weer terug naar chat gestuurd. Dus kan overzicht niet zien": het kanalenoverzicht staat in het ene scherm.
function distributieKaart(){
 // Henkjan 4 dec 2026 ("Ja" op het nieuwe distributie-overzicht): wat werkt en het laatste verkeer uit Clickmind, per uur bijgewerkt; totaal en per project, met Activeer bij wat niet actief is
 if(S.verkeerOverzicht&&typeof verkeerOverzichtHtml==='function'){var vk=el('section',null,'task-receipt project-stand'),vkKies='';if(distProject){var vkg=groep(distProject).filter(function(i){return S.verkeerOverzicht.p&&S.verkeerOverzicht.p[i]});vkKies=vkg[0]||distProject}vk.innerHTML=verkeerOverzichtHtml(S.verkeerOverzicht,vkKies);
  var vkAct=function(b){b.onclick=function(){var meld=statusMelder(),pid=b.dataset.kanaalProject,kid=b.dataset.vkActiveer;b.disabled=true;b.textContent='Wordt gestart';raw({doe:JSON.stringify({coach:{actie:'activeer',project:pid,kanaal:kid}})}).then(function(x){b.textContent='Gestart';meld(x.bericht||'Gestart: een uitvoerder pakt het op.')}).catch(function(e){b.disabled=false;b.textContent='Nu doen';meld(e.fout||'Niet gestart; probeer opnieuw.')})}};
  var vkUit=function(b,uit){b.onclick=function(){var meld=statusMelder(),pid=b.dataset.kanaalProject,kid=uit?b.dataset.kanaalUit:b.dataset.kanaalTerug;b.disabled=true;raw({doe:JSON.stringify({coach:{actie:'kanaal',project:pid,kanaal:kid,uit:uit}})}).then(function(x){meld(x.bericht||'');b.textContent=uit?'Uitgezet':'Teruggezet'}).catch(function(e){b.disabled=false;meld(e.fout||'Niet opgeslagen; probeer opnieuw.')})}};
  if(vk.querySelectorAll){vk.querySelectorAll('[data-vk-activeer]').forEach(vkAct);vk.querySelectorAll('[data-kanaal-uit]').forEach(function(b){vkUit(b,true)});vk.querySelectorAll('[data-kanaal-terug]').forEach(function(b){vkUit(b,false)});
   vk.querySelectorAll('[data-vk-spring]').forEach(function(b){b.onclick=function(){var t=vk.querySelector('#'+b.dataset.vkSpring);if(t&&t.scrollIntoView)t.scrollIntoView()}});
   vk.querySelectorAll('[data-vk-project]').forEach(function(r){var ga=function(){distProject=r.dataset.vkProject;pick();render();try{window.scrollTo(0,0)}catch(_){}};r.onclick=ga;r.onkeydown=function(e){if(e.key==='Enter')ga()}})}
  C.appendChild(vk);return}
 if(S.kanalenKaart&&typeof kanalenKaartHtml==='function'){var kk=el('section',null,'task-receipt project-stand');kk.innerHTML=kanalenKaartHtml(S.kanalenKaart,null,distProject?groep(distProject):'',true);
  // Henkjan 2 dec 2026: kanaal met één tik uitzetten (Niet gebruiken), terug met één tik; meteen zichtbaar, opslaan op de achtergrond
  var kanaalTik=function(b,uit){b.onclick=function(){var meld=statusMelder(),pid=b.dataset.kanaalProject,kid=uit?b.dataset.kanaalUit:b.dataset.kanaalTerug,pk=(S.kanalenKaart.p||[]).find(function(x){return x.id===pid}),c=pk&&pk.c[kid];if(c){if(uit){c[4]=c[0];c[0]='x'}else{c[0]=c[4]||'i'}}render();raw({doe:JSON.stringify({coach:{actie:'kanaal',project:pid,kanaal:kid,uit:uit}})}).then(function(x){meld(x.bericht||'')}).catch(function(e){meld(e.fout||'Niet opgeslagen; probeer opnieuw.')})}};
  if(kk.querySelectorAll){kk.querySelectorAll('[data-kanaal-uit]').forEach(function(b){kanaalTik(b,true)});kk.querySelectorAll('[data-kanaal-terug]').forEach(function(b){kanaalTik(b,false)})}
  C.appendChild(kk)} // Henkjan 2 dec 2026: project kiezen met de tweede pill bovenaan, geen dubbele pills
 // Henkjan 1 dec 2026: "Doe archiveren niet in pill maar kan ik in chat zeggen": typ archiveer in de chat van het project.
}
// Henkjan 1 dec 2026: "Knoppen weg, één scherm": zonder project wat vandaag over alle projecten speelt en op jou wacht, daarna de chat.
// Henkjan 1 dec 2026: "maak ux zodat ik door heen kan klikken en de juiste keuze pills kan klikken geef voldoende opties met aanbevolen.
// Bij aanbevolen zijn alle learnings meegenomen." Eén vraag tegelijk (x van n), pills met de aanbevolen keuze voorop, plus Later en Volgende.
var wachtIdx={};
function aanbevolenVan(q,keuzes){
 if(q.aanbevolen&&keuzes.indexOf(q.aanbevolen)>=0)return q.aanbevolen; // advies van de uitvoerder, gebouwd op de lessen
 var adv=String(q.advies||'').toLowerCase();
 for(var i=0;i<keuzes.length;i++){var k=keuzes[i].toLowerCase();if(k.length>1&&new RegExp('(^|[^a-z])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)').test(adv))return keuzes[i]}
 if(keuzes.indexOf('Nu doen')>=0)return 'Nu doen';
 return pillVolgorde(keuzes)[0]; // wat je zelf het vaakst koos
}
// UX-audit 2 dec 2026: nooit midden in een zin afkappen; een lange zin eindigt op een zinsdeel
function zinKort(x,n){x=String(x||'').replace(/\s+/g,' ').trim();if(x.length<=n*1.4)return x;var c=x.slice(0,n),i=Math.max(c.lastIndexOf('; '),c.lastIndexOf(': '),c.lastIndexOf(', '));return i>n*0.5?c.slice(0,i)+'.':kort1(x,n)}
// Henkjan 3 dec 2026: Wat stopte midden in een zin ("...zonder gids? Let op"): alleen de eerste hele zin, de rest staat achter Meer
function watZin(x,n){var t=schoonTitel(x,400),m=/^(.{20,}?[.?!])(\s|$)/.exec(t);return m&&m[1].length<=n?m[1]:schoonTitel(x,n)}
function kort1(x,n){x=String(x||'').replace(/\s+/g,' ').trim();if(x.length<=n)return x;var c=x.slice(0,n),i=c.lastIndexOf(' ');return (i>n*0.6?c.slice(0,i):c).replace(/[,;:]$/,'')+'…'}
function wachtBlok(b,vr,jij){
 // Henkjan 1 dec 2026: "Prioriteer op max leverage": hoogste hefboom eerst, daarna vragen die hun doel noemen, de rest achteraan.
 vr=vr.slice().sort(function(a,b){var ha=a.hefboom!=null?Number(a.hefboom):-1,hb=b.hefboom!=null?Number(b.hefboom):-1;if(hb!==ha)return hb-ha;return (b.doel?1:0)-(a.doel?1:0)});
 var n=vr.length+jij.length;if(!n){sectie(b,'Jouw volgende stap');p(b,'Niets. Alles loopt zonder jou.');return}var sleutel=selected||'__alles',i=(wachtIdx[sleutel]||0)%n;wachtIdx[sleutel]=i;
 sectie(b,'Jouw volgende stap'+(n>1?' · '+(i+1)+' van '+n:'')); // Henkjan 2 dec 2026: één ding tegelijk, duidelijk wat hij nu doet
 var w=el('div',null,'wacht-vraag'),a=el('div',null,'actions gelijk'),volgende=function(){wachtIdx[sleutel]=i+1;render()};
 if(i>=vr.length){var x=jij[i-vr.length];var wt=el('p');wt.appendChild(el('strong','Wat '));wt.appendChild(el('span',schoonTitel(x.opdracht,100)));w.appendChild(wt);if(x.vraag&&x.vraag!==x.opdracht)p(w,eersteZin(x.vraag,160));button(a,'Volgende',volgende);w.appendChild(a);b.appendChild(w);return}
 var q=vr[i],doe=q.doeLink||(q.soort==='handeling'?q.link:'');
 // Henkjan 1 dec 2026: "Onleesbaar verhaal over wat ik moet doen dat moet ook een protocol achtige opzet worden die mij minst cognitief belast."
 // Vast stramien: Wat (één regel) · Jij doet (hooguit 3 korte stappen) · Levert op (één zin) · pills. De rest staat achter Meer.
 var vraag=q.vraag.replace(/^Laat Claude dit in jouw Chrome doen:\s*/,'');
 var keuzes=(q.keuzes||[]).filter(function(k){return !/^(later|morgen|straks)$/i.test(String(k).trim())});if(doe&&keuzes.indexOf('Nu doen')<0)keuzes.unshift('Nu doen'); // UX-audit 2 dec 2026: geen Later- of Morgen-pill
 var echte=keuzes.filter(function(k){return !/^(nu doen|gedaan)$/i.test(k)}),openVraag=/^(welk|welke|wat|wie|hoe|waar|wanneer|hoeveel)\b/i.test(String(q.vraag||'').replace(/^Laat Claude dit in jouw Chrome doen:\s*/,''))&&!echte.length;
 if(!keuzes.length&&!openVraag)keuzes=['Ja','Nee'];
 // Een handeling begint altijd met Nu doen; Gedaan komt pas daarna (Henkjan 2 dec 2026: Gedaan als zwarte pill vóór het werk was onbegrijpelijk).
 var aanb=doe&&!echte.length?'Nu doen':aanbevolenVan(q,keuzes),rest=openVraag?[]:keuzes.filter(function(k){return k!==aanb});
 var adv=q.advies&&!/^Klik op de link/i.test(q.advies)?q.advies:'';
 var zin1=function(x){x=String(x||'').replace(/\s+/g,' ').trim();var m=x.match(/^.{8,}?[.?!](?=\s|$)/);return m?m[0]:x};
 var genummerd=adv&&/(^|\s)[1-3][.)]\s/.test(adv)?adv.split(/\s*(?:^|\s)[1-9][.)]\s+/).map(function(x){return x.trim()}).filter(Boolean):null;
 var stappen=openVraag?null:q.kind==='bundel'?['Tik Nu doen: er opent een chat met alle klussen.','Druk daar op versturen; Claude doet ze een voor een.']:doe&&!echte.length?['Tik Nu doen: Claude doet het in je eigen Chrome.','Tik Gedaan als het af is.']:genummerd?genummerd.filter(function(x){return !/^(ik|we|wij|daarna|de uitvoerder|claude (maakt|zet|bouwt|doet daarna))\b/i.test(x)}).slice(0,3).map(function(x){return kort1(mens(zin1(x)),90)}):null;if(stappen&&!stappen.length)stappen=null; // Jij doet: alleen wat Henkjan zelf doet
 var wat=el('p');wat.appendChild(el('strong','Wat '));wat.appendChild(el('span',(selected?'':(q.naam?q.naam+' · ':''))+watZin(vraag,160)));w.appendChild(wat);
 // Henkjan 1 dec 2026: "communiceer in impact op bepaalde outcome of doel en dan weet ik wat ik aan klik": Waarom staat direct onder Wat.
 var generiek=function(x){return /^De taak wordt uitgevoerd/i.test(String(x||''))},wr=q.doel||'';if(wr){var wl=el('p');wl.appendChild(el('strong','Waarom '));wl.appendChild(el('span',zinKort(mens(zin1(wr)),140)));w.appendChild(wl)}
 if(stappen){var jd=el('p');jd.appendChild(el('strong','Jij doet'));w.appendChild(jd);var ol=el('ol',null,'stand-lijst');stappen.forEach(function(x){ol.appendChild(el('li',x))});w.appendChild(ol)}
 var op=q.doel?((!generiek(q.bijJa)&&q.bijJa)||(!generiek(q.oplevert)&&q.oplevert)||''):'';if(op){var lo=el('p');lo.appendChild(el('strong','Levert op '));lo.appendChild(el('span',zinKort(mens(zin1(op)),120)));w.appendChild(lo)}
 var meer=[q.klussen&&q.klussen.length?'De klussen: '+q.klussen.map(function(k){return (k.naam?k.naam+': ':'')+mens(k.titel)}).join(' · '):'',zin1(vraag)!==vraag||vraag.length>100?vraag:'',q.waarom?'Waarom: '+q.waarom:'',adv&&!doe&&!genummerd?'Advies: '+adv:'',q.bijNee?'Zonder keuze: '+q.bijNee:''].filter(Boolean);
 if(meer.length){var d=el('details');d.appendChild(el('summary','Meer'));meer.forEach(function(x){p(d,x)});w.appendChild(d)}
 function kies(k){pillTel(k);if(k==='Nu doen'){var u=doe||q.toon||q.link;if(u){openUrl(u,'_blank','noopener');startVoortgang(schoonTitel(vraag,90),'Nu doen in je Chrome',q.project);w.innerHTML='';if(q.kind==='bundel'){item(w,schoonTitel(vraag,90),'Claude doet ze nu in je Chrome · elke klus verdwijnt hier zodra hij klaar is');a.remove&&a.remove();return}item(w,schoonTitel(vraag,90),'Claude doet het nu in je Chrome · tik Gedaan als het af is','Gedaan',function(){kies('Gedaan')});a.remove&&a.remove();return}}
  var titelQ=schoonTitel(vraag,90);startVoortgang(titelQ,k,q.project);
  w.innerHTML='';item(w,titelQ,'Jouw keuze: '+k+' · wordt nu uitgevoerd');a.remove&&a.remove(); // kaart verdwijnt meteen, vervangen door wat je in gang zette
  (q.antwoord?write({antwoord:Object.assign({},q.antwoord,{tekst:k})}):act({actie:'antwoord',key:q.key,tekst:k})).then(function(){wachtIdx[sleutel]=i})}
 zichtbareVraag={key:q.key,project:q.project,vraag:vraag,keuzes:echte,kaart:w,titel:schoonTitel(vraag,90)};if(openVraag){var hint=el('p');hint.appendChild(el('strong','Antwoord '));hint.appendChild(el('span','typ het in de chat hieronder.'));w.appendChild(hint)} /* Henkjan 2 dec 2026: "Antwoord typen weg en werkt niet. Bekijk slaat nergens op. Helemaal geen knoppen nodig": wat hij in de chat typt is het antwoord */ else button(a,aanb,function(){kies(aanb)},true); // Henkjan 1 dec 2026: "Kan gewoon nu doen heten": de aanbevolen keuze is de zwarte pill, zonder extra woord
 rest.forEach(function(k){button(a,k,function(){kies(k)})});
 if(q.toon&&!openVraag)button(a,'Bekijk',function(){modal(schoonTitel(vraag,90),'',q.toon)});
 // Henkjan 2 dec 2026: "Ik moet kunnen reageren op het voorstel en dan meteen afronden. Of weer een voorstel krijgen ... Maar moet kunnen wijzigen": Wijzig, typ wat anders moet, kies Afronden of Nieuw voorstel.
 if(!openVraag&&!q.antwoord)button(a,'Wijzig',function(){antwoordOp={key:q.key,project:q.project,titel:schoonTitel(vraag,90),kaart:w,sleutel:sleutel,i:i,wijzig:true};var h=w.querySelector('.wijzighint')||el('p',null,'wijzighint');h.innerHTML='';h.appendChild(el('strong','Wijzig '));h.appendChild(el('span','typ in de chat wat er anders moet; daarna kies je Afronden of Nieuw voorstel.'));w.insertBefore(h,a);var m=D.getElementById('message');if(m)m.focus()});
 // Henkjan 2 dec 2026: "MORGEN kan overal weg . is een onzin pill ."
 if(n>1)button(a,'Volgende',volgende);
 w.appendChild(a);b.appendChild(w);
}
// Henkjan 1 dec 2026: "Niet duidelijk waar en wanneer ik dan resultaat zie." Je opdrachten staan in het overzicht met hun stand en het resultaat.
function bezigBlok(b,ids){
 var alle=Object.values(S.opdrachten||{}).filter(function(t){return t&&(!ids||ids.indexOf(t.project)>=0)&&(t.status==='bezig'||t.status==='wacht')&&t.regie!=='outputsturing'&&schoonTitel(t.opdracht||t.vraag)}).sort(function(x,y){return String(y.tijd||'').localeCompare(String(x.tijd||''))});
 // UX-audit 2 dec 2026: wat pas later mag staat onder Gepland, niet onder Bezig
 var gepland=alle.filter(function(t){return t.status==='wacht'&&Date.parse(t.nietVoor||0)>Date.now()}).sort(function(x,y){return Date.parse(x.nietVoor)-Date.parse(y.nietVoor)}),l=alle.filter(function(t){return gepland.indexOf(t)<0});
 var g=gestart.filter(function(x){return Date.now()-x.t<10*60000&&(!ids||!x.project||ids.indexOf(x.project)>=0)});
 sectie(b,'Bezig',l.length+g.length);if(!l.length&&!g.length)p(b,'Er loopt nu niets.');rijRegel(b,ids);
 g.forEach(function(x){item(b,x.titel,(x.keuze?'Jouw keuze: '+x.keuze+' · ':'')+'gestart '+hhmm(x.t)+' · wordt nu opgepakt')});
 l.slice(0,5).forEach(function(t){b.appendChild(opdrachtKaart(t))});
 if(l.length>5){var md=el('details');md.appendChild(el('summary','Toon alle '+l.length));l.slice(5).forEach(function(t){md.appendChild(opdrachtKaart(t))});b.appendChild(md)}
 if(gepland.length){var gd=el('details');gd.appendChild(el('summary','Gepland ('+gepland.length+')'));gepland.forEach(function(t){gd.appendChild(opdrachtKaart(t))});b.appendChild(gd)}
}
// Henkjan 3 dec 2026: "Dit is weer totaal onoverzichtelijk": Klaar toont alleen echte resultaten (geleverde acties en klare opdrachten). Gestopte, gepauzeerde en opgeruimde acties staan per reden in één ingeklapte regel.
function redenKort(r){r=String(r||'').replace(/\s+/g,' ').trim();var m=r.match(/^([^:]{0,70}):\s*(.+)$/),kop=m?m[1]:'',rest=m?m[2]:r;if(/opgeruimd|opruim/i.test(kop))return 'opgeruimd, '+kort1(rest.replace(/^controle zonder/i,'zonder'),70);if(/henkjan/i.test(kop))return 'jouw besluit: '+kort1(rest,70);return kort1(r,80)}
function klaarBlok(b,ids){
 var l=(S.klaar||[]).filter(function(x){return (!ids||ids.indexOf(x.project)>=0)&&!x.gesloten&&schoonTitel(x.vraag)&&!/^(Dicht na Henkjans check|Geen verwijder-, pauze-)/i.test(x.antwoord||'')}).slice(0,8),af=[],gl=[]; // UX-audit 2 dec 2026: alleen wat jij merkt, geen huishoudwerk
 (S.sturing&&S.sturing.rijen||[]).forEach(function(r){if(ids&&ids.indexOf(r.id)<0)return;(r.output&&r.output.inzet||[]).forEach(function(x){if(x.afgedaan){if(Date.now()-Date.parse(x.afgedaan.t)<864e5)af.push({x:x,r:r})}else if(!x.pauze&&faseVan(x)==='Geleverd'&&(x.resultaat||x.link)&&Date.now()-Date.parse(x.geregistreerd||0)<864e5)gl.push({x:x,r:r})})});
 var tk=gl.map(function(o){return o.x.startTaak}).filter(Boolean);l=l.filter(function(x){return tk.indexOf(x.id)<0});
 var n=l.length+gl.length;sectie(b,'Klaar, laatste 24 uur',n);
 if(!n&&!af.length){p(b,'Nog niets afgerond.');return}
 if(!n)p(b,'Geen nieuw resultaat.');
 gl.sort(function(a,c){return String(c.x.geregistreerd).localeCompare(String(a.x.geregistreerd))}).forEach(function(o){var pr=project(o.r.id),x=o.x,lk=paginaLink(x.link)?x.link:'';item(b,schoonTitel(x.titel||x.wat,80),'Geleverd '+(hhmm(x.geregistreerd)||'')+(!ids&&pr?' · '+pr.naam:'')+(x.resultaat?' · '+eersteZin(x.resultaat,110):''),'Bekijk resultaat',function(){modal(schoonTitel(x.titel||x.wat,80),x.resultaat||'',lk)})});
 l.forEach(function(x){var pr=project(x.project);item(b,schoonTitel(x.vraag),(uurVan(x.klaarT)?'Klaar '+uurVan(x.klaarT):'Klaar')+(!ids&&pr?' · '+pr.naam:'')+(x.antwoord?' · '+eersteZin(x.antwoord,110):''),'Bekijk resultaat',function(){naarResultaat(x)})});
 var gr={},volg=[];af.forEach(function(o){var k=redenKort(o.x.afgedaan.reden);if(!gr[k]){gr[k]=[];volg.push(k)}gr[k].push(o)});
 volg.forEach(function(k){var g=gr[k],d=el('details',null,'klaargroep');d.appendChild(el('summary',(g.length===1?'1 actie':g.length+' acties')+' gestopt · '+k));g.forEach(function(o){var pr=project(o.r.id);d.appendChild(el('p',schoonTitel(o.x.titel||o.x.wat,80)+(!ids&&pr?' · '+pr.naam:'')))});b.appendChild(d)});
}
function opdrachtenBlok(b,ids,zonderKlaar){
 var l=Object.values(S.opdrachten||{}).filter(function(t){return t&&(!ids||ids.indexOf(t.project)>=0)&&!(zonderKlaar&&(t.status==='klaar'||t.status==='weg'))}).sort(function(x,y){return String(y.tijd||'').localeCompare(String(x.tijd||''))}).slice(0,5);
 if(!l.length)return;b.appendChild(el('strong','Jouw opdrachten'));
 l.forEach(function(t){b.appendChild(opdrachtKaart(t))});
}
// Henkjan 1 dec 2026: "ik moet wel progressie zien wanneer dat af zou zijn. Of indicatie. of net als claude doet wat dingen voorbij zien komen live waar aan gewerkt wordt"
// Per lopende opdracht: stap x van y, klaar rond <tijd>, en de laatste stappen live (elke 4 s bijgewerkt door volgOpdrachten).
function hhmm(t){try{return new Intl.DateTimeFormat('nl-NL',{timeZone:'America/Curacao',hour:'2-digit',minute:'2-digit'}).format(new Date(t))}catch(_){return''}}
// Henkjan 2 dec 2026: "Dit moet veel beter want ik snap het niet en resultaat gewoon in chat tonen": het resultaat staat in de chat als leesbaar antwoord
// (kopjes Antwoord, Bewezen, Gok, Wat we nu doen op eigen regels, punten als lijst); Bekijk resultaat alleen naar een pagina die een mens kan lezen, nooit ruwe data.
function paginaLink(u){u=String(u||'');if(!/^https:\/\/|^\//.test(u))return false;if(/^https:\/\/(?:www\.)?hnkjn\.me\/?(?:[?#]|$)/.test(u)||/^(?:https:\/\/[^\/]+)?\/dashboard\/?(?:[?#]|$)/.test(u))return false;if(/\/api\/[^#]*[?&](?:op|vorm|format|json|dagen|ids)=/.test(u)&&!/[?&]vorm=(?:bij|tekst)\b/.test(u))return false;return !/\.(?:json|csv|txt)(?:[?#]|$)/.test(u)}
function resultaatBlok(b,tekst){
 var x=String(tekst||'').split('\n').map(function(r){return mens(r)}).join('\n').replace(/\boc_\d{6,}\b/g,'').replace(/\s*\((?:\s*[a-z0-9]{6}\s*,?){2,}\)/g,'').replace(/\b(?:lib|fn|api|scripts|kdp|kadoly|data)\/[\w.\/<>-]+\.(?:js|mjs|json|md)\b/g,'').replace(/\(\s*\)/g,'').replace(/[ \t]{2,}/g,' ');
 var KOP=/(?:^|\s|\n)(?=(?:ANTWOORD|BEWEZEN|GOK|GOKKEN|ONBEKEND|HERKOMST|Antwoord|Bewezen|Gok|Herkomst|Gevonden|Wat we nu doen|Wat ik deed|Wat nu|Levert op|Voorstellen|Volgende stap|Advies|Meten|Jij doet|Les|Probleem|Risico|Kans|Kosten)\s*:)/;
 var delen=x.split(/\n{2,}/).map(function(al){return al.split(KOP)}).reduce(function(a,b0){return a.concat(b0)},[]);
 delen.forEach(function(d){d=d.trim();if(!d)return;var m=d.match(/^([A-Za-zÀ-ÿ ]{3,22}):\s*([\s\S]*)$/),kop=m?m[1].trim():'',rest=m?m[2]:d;
  if(kop){var h=el('p');h.appendChild(el('strong',kop.charAt(0).toUpperCase()+kop.slice(1).toLowerCase()));b.appendChild(h)}
  var punten=rest.split(/\n|;\s+/).map(function(r){return r.replace(/^\s*[-•*]\s+/,'').trim()}).filter(Boolean);
  if(punten.length>1){var ul=el('ul',null,'stand-lijst');punten.forEach(function(r){var li=el('li');linkTekst(li,r.charAt(0).toUpperCase()+r.slice(1));ul.appendChild(li)});b.appendChild(ul)}
  else if(punten.length){var q=el('p');linkTekst(q,punten[0]);b.appendChild(q)}});
}
function opdrachtKaart(t,vol){
 var nu=Date.now(),delen=[];
 var stil=t.status==='bezig'&&Date.parse(t.hart||0)&&nu-Date.parse(t.hart)>20*60000;
 if(stil)delen.push('Ligt stil sinds '+hhmm(t.hart)+' · een ander account neemt het over');
 else if(t.status==='bezig'){delen.push('Bezig'+(t.door?' · '+t.door:''));if(t.deel)delen.push('stap '+t.deel);
  if(t.klaarRond){var kr=Date.parse(t.klaarRond);delen.push(kr>nu?'klaar rond '+hhmm(kr)+' (nog '+Math.max(1,Math.round((kr-nu)/60000))+' min)':'loopt uit, gepland '+hhmm(kr))}
  else if(t.start)delen.push('sinds '+hhmm(t.start));
  var laatste=(t.stappen||[]).slice(-1)[0];if(laatste)delen.push('nu: '+eersteZin(laatste.tekst,50));}
 else if(t.status==='wacht'){var nv=Date.parse(t.nietVoor||0),gm=Date.parse(t.aangemaakt||t.tijd||0); // UX-audit 2 dec 2026: echte status, nooit 'start binnen een minuut' als dat niet zo is
  if(nv>nu)delen.push('Gepland · '+dagKort(t.nietVoor)+' '+hhmm(t.nietVoor));else if(gm&&nu-gm>15*60000){var wk=wieOppakt();delen.push('Nog niet opgepakt sinds '+(dagKort(new Date(gm).toISOString())===dagKort(new Date(nu).toISOString())?hhmm(gm):dagKort(new Date(gm).toISOString())+' '+hhmm(gm))+(wk?' · '+wk:''))}else delen.push('Wordt nu opgepakt')}
 else delen.push(t.status==='klaar'?'Klaar'+(t.tijd?' '+hhmm(t.tijd):''):t.status==='jij'?'Wacht op jou':'Gestopt');
 var klaarVol=vol&&t.status==='klaar'&&t.resultaat,pg=paginaLink(t.link);
 var w=item({appendChild:function(){}},schoonTitel(t.opdracht||t.vraag),delen.join(' · '),!klaarVol&&(pg||(t.status==='klaar'&&t.resultaat))?'Bekijk resultaat':'',function(){modal(schoonTitel(t.opdracht||t.vraag),t.resultaat||'',pg?t.link:'')});
 if(klaarVol&&w.insertBefore){var r=el('div',null,'resultaat');resultaatBlok(r,t.resultaat);var acts=w.querySelector&&w.querySelector('.actions');if(acts)w.insertBefore(r,acts);else w.appendChild(r);if(pg){var a=el('div',null,'actions');button(a,'Bekijk pagina',function(){modal(schoonTitel(t.opdracht||t.vraag),'',t.link)});w.appendChild(a)}}
 if(w.setAttribute){w.setAttribute('data-opdr',t.id);if(vol)w.setAttribute('data-vol','1')}return w;
}
var volgtOpdr=false;
async function volgOpdrachten(){
 if(volgtOpdr||(typeof D!=='undefined'&&D.hidden)||mode!=='gesprek'||!C.querySelectorAll)return;
 var nodes=Array.from(C.querySelectorAll('[data-opdr]')),ids=nodes.map(function(n){return n.getAttribute('data-opdr')}).filter(function(id){var t=(S.opdrachten||{})[id];return t&&['wacht','bezig'].indexOf(t.status)>=0});
 if(!ids.length)return;volgtOpdr=true;
 try{var r=await fetch('/api/mm/dashboard?vorm=opdrachtstatus&ids='+encodeURIComponent(ids.join(',')),{credentials:'same-origin',cache:'no-store'});var u=(await responseJson(r)).opdrachten||{};
  S.opdrachten=Object.assign(S.opdrachten||{},u);var klaar=false;
  nodes.forEach(function(n){var id=n.getAttribute('data-opdr'),t=u[id];if(!t||!n.isConnected)return;if(t.status==='klaar')klaar=true;n.replaceWith(opdrachtKaart(t,n.getAttribute('data-vol')==='1'))});
  if(klaar)refresh().catch(function(){});
 }catch(_){}finally{volgtOpdr=false}
}
if(typeof window!=='undefined'&&window.setInterval)window.setInterval(function(){volgOpdrachten()},4000);
// Henkjan 1 dec 2026: "ik wil een bericht als het af is dus er moet op hnkjn.me een soort digest staan van net afgerond onder Alles en dan kan ik klikken naar resultaat".
function uurVan(t){try{return new Intl.DateTimeFormat('nl-NL',{timeZone:'America/Curacao',hour:'2-digit',minute:'2-digit'}).format(new Date(t))}catch(_){return''}}
function naarResultaat(x){modal(schoonTitel(x.vraag),x.antwoord||'',x.link||'')}
function afgerondBlok(b){
 var l=(S.klaar||[]).slice(0,8);if(!l.length)return;b.appendChild(el('strong','Net afgerond ('+l.length+')'));
 l.forEach(function(x){var w=el('div',null,'wacht-vraag'),pr=project(x.project);
  p(w,(uurVan(x.klaarT)?uurVan(x.klaarT)+' · ':'')+(pr?pr.naam+' · ':'')+eersteZin(schoonOpdr(x.vraag),90));
  if(x.antwoord)p(w,'Resultaat: '+eersteZin(x.antwoord,200));
  var a=el('div',null,'actions');button(a,'Bekijk resultaat',function(){naarResultaat(x)});w.appendChild(a);b.appendChild(w)});
}
var gezienKlaar=null;
function meldKlaar(){var l=S.klaar||[],ids=l.map(function(x){return x.id});if(gezienKlaar===null){gezienKlaar=ids;return}
 l.filter(function(x){return gezienKlaar.indexOf(x.id)<0}).forEach(function(x){var pr=project(x.project),titel='Klaar'+(pr?' · '+pr.naam:''),tekst=eersteZin(schoonOpdr(x.vraag),80)+(x.antwoord?' · '+eersteZin(x.antwoord,100):'');
  try{if(typeof Notification!=='undefined'&&Notification.permission==='granted'){var n=new Notification(titel,{body:tekst,tag:'klaar-'+x.id});n.onclick=function(){window.focus();naarResultaat(x)}}}catch(_){}});
 gezienKlaar=ids}
// Henkjan 2 dec 2026: "Ik moet kunnen zien op hnkjn.me dat e mail minds ed mee werken als relevant": per project in één regel welke Minds en diensten meewerken en aan hoeveel acties;
// open je de regel, dan per dienst wat hij hier doet, en wat relevant is maar nog niet meedoet staat erbij.
var LIJST_P=['tk','taniakross','curacao','youandai','wam','kadoly','rotterdam','energie'];
function mindsBlok(n,ids){var tel={},act=0;ids.forEach(function(id){var r=findRow(id);(r&&r.output&&r.output.inzet||[]).forEach(function(x){if(!onoZichtbaar(x)||x.afgerond)return;var f=faseVan(x);if(f==='Gemeten'||f==='Geleerd')return;act++;facilitairVan(x).l.forEach(function(k){tel[k]=(tel[k]||0)+1})})});
 if(!act)return;var relevant={clickmind:1,zicht:1,distributie:1,mailmind:ids.some(function(id){return LIJST_P.indexOf(id)>=0})?1:0};
 var keys=Object.keys(FAC).filter(function(k){return tel[k]||relevant[k]}).sort(function(a,c){return (tel[c]||0)-(tel[a]||0)});if(!keys.length)return;
 var NM=function(k){var v=FAC[k];return v.charAt(0).toUpperCase()+v.slice(1)};
 var d=el('details',null,'minds'),sm=el('summary');sm.appendChild(el('strong','Minds en diensten '));var aan=keys.filter(function(k){return tel[k]});sm.appendChild(el('span',(aan.length?aan.map(function(k){return NM(k)+' '+tel[k]}).join(' · '):'nog niets ingezet')+(keys.length>aan.length?' · '+(keys.length-aan.length)+' kan helpen':'')));d.appendChild(sm);
 keys.forEach(function(k){var q=el('p');q.appendChild(el('strong',NM(k)+' '));q.appendChild(el('span',FAC_UITLEG[k]+' · '+(tel[k]?'werkt mee aan '+tel[k]+(tel[k]===1?' actie':' acties'):'kan hier helpen, nog niet ingezet')));d.appendChild(q)});
 n.appendChild(d)}
// Henkjan koos 2 dec 2026 "Doelentabel op Alles": bovenaan Alles per project het doel, nu, verwacht en of het gehaald wordt; een tik op een rij opent dat project.
function doelTabel(n){var rijen=[];(S.projecten||[]).filter(function(p){return p.rol==='project'}).forEach(function(p){groep(p.id).forEach(function(id){var r=findRow(id);if(!r||!r.doel||r.doel.waarde==null)return;var z=doelStand(r);if(z)rijen.push({p:p,id:id,naam:(project(id)||{}).naam||r.naam||id,z:z})})});
 if(!rijen.length)return;var w=el('div',null,'stand-blok'); // Henkjan 3 dec 2026: staat onder de kop Stand, geen tweede kop
 var labels=['Project','Doel','Nu','Verwacht'],t=el('table',null,'geldtabel doelentabel'),head=el('thead'),body=el('tbody'),h=el('tr');t.setAttribute('aria-label','Doelen per project');labels.forEach(function(c){var th=el('th',c);th.setAttribute('scope','col');h.appendChild(th)});head.appendChild(h);t.appendChild(head);t.appendChild(body);
 rijen.forEach(function(o){var z=o.z,g=z.g,tr=el('tr');tr.style.cursor='pointer';tr.onclick=function(){var b=D.querySelector('[data-project-pill="'+o.p.id+'"]');if(b)b.click()};
  var st=pauzeVan(o.id)?'op pauze':z.oud||z.verw==null?'onbekend'+(z.oud?', meting te oud':', nog niet gemeten'):z.pct>=100?z.fmt(z.verw)+' · gehaald met wat loopt':z.fmt(z.verw)+' · '+z.pct+'%';
  [o.naam,z.fmt(g.waarde)+' '+z.ehTekst+(g.datum?' op '+z.dk(g.datum):''),z.nu!=null?z.fmt(z.nu):'onbekend',st].forEach(function(c,i){var td=el(i===0?'th':'td',mens(String(c)).replace(/\S{19,}/g,function(w){return w.replace(/([A-Za-z])\.(?=[A-Za-z])/g,'$1.\u200b')})); /* alleen een heel lang adres mag na de punt breken; een naam of woord blijft heel */ if(i===0)td.setAttribute('scope','row');else td.setAttribute('data-label',labels[i]);tr.appendChild(td)});body.appendChild(tr)});
 var sc=el('div',null,'doelscroll');sc.appendChild(t);w.appendChild(sc);n.appendChild(w)}
function alleStatus(){ // Henkjan 3 dec 2026: Alles heeft dezelfde vier blokken als een project: Stand (per project een regel), Jij, Loopt, Klaar
 var b=el('section',null,'task-receipt project-stand');vierBlokken(b,null,null,null);C.appendChild(b);
}
function schoonOpdr(t){return String(t||'').replace(/^(?:OnO-OPDRACHT|NONO|HERSTEL) VAN HENKJAN VIA HNKJN\.ME(?:\s*\([^)]*\))?:\s*"?/,'').replace(/"\.\s*(?:Eerst indelen|Werkwijze|Dit is een)[\s\S]*$/,'').replace(/\s*\|\s*Screenshot:\s*\S+/,'')}
// Henkjan 2 dec 2026: "totaal onoverzichtelijk ... ongeorganiseerde brabbeltaal, niet consistent of in een vast formaat": elke titel gaat door dezelfde schoonmaak (geen codes, data, namen of haakjes met herkomst), één zin, hooguit 70 tekens.
// UX-audit 2 dec 2026 (Henkjan: "Niet onos of cryptische taak namen noemen"): één taalfilter voor alles wat op het scherm komt.
// Geen codes, interne woorden, paden of datums in code; een datum wordt "vr 27 nov".
var MAANDEN=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'],DAGEN=['zo','ma','di','wo','do','vr','za'];
function datumMens(y,m,d,hh,mi){var t=new Date(Date.UTC(+y,+m-1,+d,hh!=null?+hh:16,mi!=null?+mi:0));if(isNaN(t))return y+'-'+m+'-'+d;var wd=new Date(Date.UTC(+y,+m-1,+d)).getUTCDay();return DAGEN[wd]+' '+(+d)+' '+MAANDEN[+m-1]+(+y!==new Date().getFullYear()?' '+y:'')+(hh!=null?' '+hhmm(t.toISOString()):'')}
function mens(x){x=String(x==null?'':x);if(!x)return x;
 x=x.replace(/^\s*(?:Voer\s+(?:OnO\s+)?uit\s*(?:\([^)]*\))?\s*:\s*)/i,'').replace(/^\s*Radar\s*\(NoNo[^)]*\)\s*:\s*/i,'Herstel: ').replace(/^\s*Goalo\s+/i,'');
 x=x.replace(/\b(?:OnO|NoNo)\s+(?:output:)?[a-z0-9]{5,8}\s*[·:]\s*/gi,'').replace(/\b(?:output|plan):[a-z0-9:-]{4,40}\b/gi,'').replace(/^\s*[A-Za-z]?[a-z0-9]{5,7}\s+·\s+/,function(m){return /\d/.test(m)?'':m});
 x=x.replace(/\b(?:Lees\s+)?(?:\/api\/mm\/)?dashboard\?\S+/gi,'').replace(/\s*\((?:repo|taak|output|chat)\b[^)]*\)?…?/gi,'').replace(/\brepo\s+[\w.\/-]+/gi,'').replace(/\b(?:taak|output-id|output)\s+[a-z0-9]{6}\b/gi,'');
 x=x.replace(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?Z/g,function(_,y,m,d,h,mi){var t=Date.parse(y+'-'+m+'-'+d+'T'+h+':'+mi+':00Z');return dagKort(new Date(t).toISOString())+' '+hhmm(new Date(t).toISOString())}).replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,function(_,y,m,d){return datumMens(y,m,d)});
 x=x.replace(/\b[a-z][a-z0-9]{2,}\d{2}-2[01]\b/g,'de partnercode').replace(/\s*·\s*·\s*/g,' · ').replace(/^\s*[·:,-]\s*/,'').replace(/['’]\s+voor\b/,' voor').replace(/\s{2,}/g,' ').trim();
 return x}
function schoonTitel(t,n){var vm=/^\s*Maak NU 3 voorstellen voor project [^ ]+ in de richting[^"]*"([^"]+)"/.exec(String(t||''));if(vm)return '3 voorstellen: '+mens(vm[1]);var pr0=/^\s*Merge pull request #?(\d+)\b/i.exec(String(t||''));if(pr0)return 'Codewijziging '+pr0[1]+' samenvoegen';
 var x=mens(schoonOpdr(t)).replace(/^\s*\d{1,2}\s+[a-z]{3}\s+\d{1,2}[:.]\d{2}\s+[A-Za-zÀ-ÿ]+\s*:\s*/i,'').replace(/^\s*(?:VANDAAG|NU|DRINGEND)\b[^:]{0,70}:\s*/,'').replace(/^\s*(?:NoNo|OnO)\s*(?:\([^)]*\))?\s*:\s*/i,'').replace(/^\s*(?:Laat Claude dit in jouw Chrome doen|Stil akkoord[^:]*?op|Geen account kan deze taak doen[^:]*):\s*/i,'').replace(/^\s*Henkjan[^:"]{0,60}:\s*/i,'').replace(/\s*\((?:[^()]*\b(?:Henkjan|taak|nov|dec|okt|jan|20\d\d)\b[^()]*)\)/gi,'').replace(/\b(?:OnO|NoNo)('s|\s+s)?\b\s*([a-z0-9]{6}\s*:)?/gi,'').replace(/[“”"]/g,'').replace(/\s+/g,' ').trim();x=x.charAt(0).toUpperCase()+x.slice(1);var lim=n||70,dp=x.indexOf(': ');if(x.length>lim&&dp>=12&&dp<=lim)x=x.slice(0,dp); // Henkjan 2 dec 2026 (titels afgekapt): te lang en een dubbele punt vroeg? dan alleen het deel ervoor, heel
 return eersteZin(x,lim)}
function sectie(b,kop,n){var h=el('strong',kop+(n!=null?' ('+n+')':''));b.appendChild(h);return h}
// Eén vast formaat per regel: titel vet, daaronder één statusregel, hooguit één knop.
// Henkjan 2 dec 2026: "Bekijk resultaat is altijd in modal": resultaat en pagina in een venster op hnkjn.me zelf, sluiten brengt je terug waar je was.
// Henkjan 2 dec 2026: "Werkt niet je kunt ook gewoon naar Insta of ander kanaal sturen in nieuwe tab": sites die zich niet in een venster laten tonen (sociale kanalen, Amazon, Google) openen in een nieuw tabblad.
function blokkeertVenster(u){return /^https?:\/\/([a-z0-9-]+\.)*(instagram\.com|facebook\.com|fb\.com|fb\.me|tiktok\.com|x\.com|twitter\.com|linkedin\.com|youtube\.com|youtu\.be|pinterest\.[a-z.]+|pin\.it|threads\.net|reddit\.com|bsky\.app|amazon\.[a-z.]+|amzn\.to|google\.[a-z.]+|bol\.com|whatsapp\.com|wa\.me|t\.me|telegram\.org|medium\.com|quora\.com|tumblr\.com|github\.com|vercel\.com|claude\.ai|chatgpt\.com)(\/|$|\?)/i.test(String(u||''))}
function modal(titel,tekst,url){
 if(blokkeertVenster(url)){var w=openUrl(url,'_blank','noopener');if(w)return}
 var o=D.getElementById('hnk-modal');if(o)o.remove();
 var m=D.createElement('div');m.id='hnk-modal';m.className='hnk-modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
 var k=el('div',null,'hnk-modal-kop');k.appendChild(el('strong',titel||'Resultaat'));var x=el('button','Sluiten','choice');x.type='button';x.onclick=function(){m.remove()};k.appendChild(x);m.appendChild(k);
 if(tekst)resultaatBlok(m,tekst);
 if(paginaLink(url)){var f=D.createElement('iframe');f.src=String(url).replace(/^https:\/\/hjdk-api-henq\.vercel\.app/,'');f.title=titel||'Resultaat';f.className='hnk-modal-frame';f.setAttribute('loading','lazy');m.appendChild(f);
  var a=el('a','Laadt de pagina niet? Open hem los ↗');a.href=url;a.target='_blank';a.rel='noopener';var pa=el('p');pa.appendChild(a);m.appendChild(pa)}
 D.body.appendChild(m);D.addEventListener('keydown',function esc(e){if(e.key==='Escape'){m.remove();D.removeEventListener('keydown',esc)}});
}
// Henkjan 2 dec 2026: "als ik klik dingen verdwijnen en worden vervangen door de progressie die ik in gang heb gezet": wat je startte staat meteen onder Bezig.
var gestart=[];
function startVoortgang(titel,keuze,proj){gestart.unshift({titel:titel,keuze:keuze,project:proj||'',t:Date.now()});gestart=gestart.slice(0,8)} // Henkjan 2 dec 2026: "Nexy geselecteerd maar staat ook AMZ ads tussen": alleen tonen bij het eigen project
function item(b,titel,status,knop,fn){var w=el('div',null,'item');var t=el('p');t.appendChild(el('strong',mens(titel)));w.appendChild(t);if(status)p(w,mens(status));if(knop){var a=el('div',null,'actions');button(a,knop,fn);w.appendChild(a)}b.appendChild(w);return w}
var pushKlaar=false;try{pushKlaar=localStorage.getItem('hnkjn:push')==='1'}catch(_){}
// Henkjan 1 dec 2026: "chat staat er meteen onder": meldingen aanzetten is een link onder het chatveld, geen knop tussen stand en chat.
function pushKan(){return !(pushKlaar||typeof navigator==='undefined'||!('serviceWorker' in navigator)||typeof window==='undefined'||!('PushManager' in window)||!('Notification' in window))}
function pushAanbod(){}
async function pushAan(){var meld=statusMelder(),b={remove:function(){}};{
  try{if(await Notification.requestPermission()!=='granted'){meld('Meldingen staan uit in je browser. Zet ze aan bij de site-instellingen.');return}
   var reg=await navigator.serviceWorker.register('/api/mm/dashboard?vorm=sw',{scope:'/'});await navigator.serviceWorker.ready;
   var k=await (await fetch('/api/mm/dashboard?vorm=pushsleutel',{credentials:'same-origin'})).json(),bin=atob(String(k.sleutel).replace(/-/g,'+').replace(/_/g,'/')),u8=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
   var sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8});
   var x=await raw({doe:JSON.stringify({coach:{actie:'push',sub:sub.toJSON()}})});pushKlaar=true;try{localStorage.setItem('hnkjn:push','1')}catch(_){}b.remove();meld(x.bericht||'Meldingen staan aan.')}
  catch(e){meld(e.fout||'Meldingen aanzetten lukte niet op dit toestel. Op iPhone: zet hnkjn.me eerst op je beginscherm.')}
 }
}
// Meldingen horen bij de zichtbare projectselectie, ook bij fasefilters en gecombineerde pills.
var statusContext=null;
function statusScope(){return JSON.stringify([mode==='archief',faseSel.size?Array.from(projSel).sort():[selected||''],faseSel.size?'':distProject||'',!faseSel.size&&selected==='dashboard'?regieSub||'':''])}
function statusBijSelectie(){var scope=statusScope();if(statusContext!==scope){status.textContent='';statusContext=scope}return scope}
function say(t,origin){var scope=statusBijSelectie();if(origin!==undefined&&origin!==scope)return;status.textContent=t||''}
function statusMelder(){var origin=statusScope();return function(t){say(t,origin)}}
// Omzet (Henkjan 2 dec 2026: "klik op project EN Omzet zie ik omzet - kosten per dag maand etc; geen pill dan overall" en "Dit doe je natuurlijk ook met pills keuze dag week maand jaar")
var omzetPeriode='week';
// Henkjan 2 dec 2026: "Totaal onoverzichtelijk zorg nou eens voor goede UX met nauwkeurigheid": één kaart, vaste opbouw.
// Periodepills; drie getallen (omzet, kosten, saldo) met de vorige periode ernaast; één tabel per project met rechts uitgelijnde bedragen,
// per project uit te klappen naar waaraan de kosten gingen en waar de omzet vandaan kwam; tot welke dag het kasboek bijgewerkt is.
var GELDNAAM={kdp:'KDP-boeken',content:'LastingChange',shop:'Yoors Shop',campagnes:'Campagnes algemeen',wam:'We Are Many',demandradar:'DemandRadar',keuzehulpen:'Keuzehulpen',adsfair:'AdsFair',tk:'taniakross.media',mylevel:'MyLevel',nexy:'Nexy',curacao:'Curaçao Day',youandai:'You and AI',kadoly:'Kadoly',sealed:'MyWay',sharedby:'sharedby.ai',aisentme:'Named',dashboard:'hnkjn.me'};
function geldNaam(k){var r=findRow(k);return GELDNAAM[k]||(r&&r.naam?String(r.naam).split(' · ')[0]:'')||((project(k)||{}).naam)||k}
function postNaam(n){return String(n||'overig').replace(/\s*\(uurwacht\)/i,'').replace(/_/g,' ').replace(/\s+/g,' ').trim().replace(/^./,function(c){return c.toUpperCase()})}
function omzetKaart(ids){var O=(S.omzet||{}),sec=el('section',null,'task-receipt project-stand omzetkaart');sec.appendChild(el('strong','Omzet · '+(distProject?((project(distProject)||{}).naam||distProject):'alle projecten')));
 var pa=el('div',null,'actions gelijk');[['dag','Dag'],['week','Week'],['maand','Maand'],['jaar','Jaar']].forEach(function(q){button(pa,q[1],function(){omzetPeriode=q[0];render()},omzetPeriode===q[0])});sec.appendChild(pa);
 var keys=Object.keys(O).filter(function(k){return !ids||ids.indexOf(k)>=0});if(!keys.length){sec.appendChild(el('p','Nog niets geboekt voor dit project.'));return sec}
 var iso=function(o){return new Date(Date.now()-o*864e5).toISOString().slice(0,10)},jaar=iso(0).slice(0,4);
 var usd=function(n){return (n<0?'-':'')+'$'+(Math.round(Math.abs(n)*100)/100).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2})};
 var tussen=function(a,b){return function(d){return d>=iso(b)&&d<=iso(a)}};
 var P={dag:[['Vandaag tot nu',function(d){return d===iso(0)}],['Gisteren',function(d){return d===iso(1)}]],
  week:[['Laatste 7 dagen',tussen(0,6)],['7 dagen daarvoor',tussen(7,13)]],
  maand:[['Laatste 30 dagen',tussen(0,29)],['30 dagen daarvoor',tussen(30,59)]],
  jaar:[['Dit jaar',function(d){return d.slice(0,4)===jaar}],['Laatste 365 dagen',tussen(0,364)]]}[omzetPeriode];
 var som=function(ks,fn){var t=[0,0];ks.forEach(function(k){Object.keys(O[k]).forEach(function(d){if(fn(d)){t[0]+=O[k][d][0];t[1]+=O[k][d][1]}})});return t};
 var nu=som(keys,P[0][1]),voor=som(keys,P[1][1]);
 // 1. Drie getallen, vorige periode ernaast
 var blok=el('div',null,'stand-blok');
 [['Omzet',nu[0],voor[0]],['Kosten',nu[1],voor[1]],['Saldo',nu[0]-nu[1],voor[0]-voor[1]]].forEach(function(x){var q=el('p');q.appendChild(el('strong',x[0]+' '));q.appendChild(el('span',usd(x[1])+' · '+P[1][0].toLowerCase()+' '+usd(x[2])));blok.appendChild(q)});
 var laatst=keys.map(function(k){return Object.keys(O[k]).filter(function(d){return O[k][d][0]>0}).sort().pop()||''}).filter(Boolean).sort().pop();
 if(laatst){var q=el('p');q.appendChild(el('strong','Bijgewerkt '));q.appendChild(el('span','omzet geboekt t/m '+Number(laatst.slice(8))+' '+['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'][Number(laatst.slice(5,7))-1]+(laatst<iso(1)?' · loopt achter, wordt nu opgehaald':'')));blok.appendChild(q)}
 sec.appendChild(el('p',P[0][0])).className='kopje';sec.appendChild(blok);
 // 2. Per project, uit te klappen naar posten
 var rijen=keys.map(function(k){return{k:k,t:som([k],P[0][1])}}).filter(function(x){return x.t[0]||x.t[1]}).sort(function(a,b){return (b.t[0]-b.t[1])-(a.t[0]-a.t[1])});
 if(!rijen.length){sec.appendChild(el('p','Niets geboekt in deze periode.'));return sec}
 var tab=el('table',null,'geldtabel'),kop=el('tr');['Project','Omzet','Kosten','Saldo'].forEach(function(c){kop.appendChild(el('th',c))});tab.appendChild(kop);
 rijen.forEach(function(x){
  var r=el('tr',null,'proj');var th=el('th');var b=el('button',geldNaam(x.k),'linkknop');b.type='button';th.appendChild(b);r.appendChild(th);[x.t[0],x.t[1],x.t[0]-x.t[1]].forEach(function(v){r.appendChild(el('td',usd(v)))});tab.appendChild(r);
  var posten={k:{},o:{}};Object.keys(O[x.k]).forEach(function(d){if(!P[0][1](d))return;var y=O[x.k][d],pp=y[2]||{k:y[1]?{'zonder post':y[1]}:{},o:y[0]?{'zonder post':y[0]}:{}};['k','o'].forEach(function(s2){Object.keys(pp[s2]||{}).forEach(function(n){var nm=postNaam(n);posten[s2][nm]=(posten[s2][nm]||0)+Number(pp[s2][n]||0)})})});
  var sub=[];Object.keys(posten.o).forEach(function(n){if(posten.o[n]>0)sub.push(['omzet',n,posten.o[n]])});Object.keys(posten.k).forEach(function(n){if(posten.k[n]>0)sub.push(['kosten',n,posten.k[n]])});
  sub.sort(function(a,c){return (a[0]==='omzet'?0:1)-(c[0]==='omzet'?0:1)||c[2]-a[2]});
  var subRijen=sub.map(function(z){var sr=el('tr',null,'post');sr.hidden=rijen.length>1;sr.appendChild(el('th',z[1]));sr.appendChild(el('td',z[0]==='omzet'?usd(z[2]):''));sr.appendChild(el('td',z[0]==='kosten'?usd(z[2]):''));sr.appendChild(el('td',''));tab.appendChild(sr);return sr});
  b.onclick=function(){subRijen.forEach(function(sr){sr.hidden=!sr.hidden})};if(!sub.length)b.disabled=true;
 });
 if(rijen.length>1){var tr=el('tr',null,'totaal');tr.appendChild(el('th','Totaal'));[nu[0],nu[1],nu[0]-nu[1]].forEach(function(v){tr.appendChild(el('td',usd(v)))});tab.appendChild(tr)}
 var sc=el('div',null,'dist-scroll');sc.appendChild(tab);sec.appendChild(sc);
 sec.appendChild(el('p',(rijen.length>1?'Tik een project voor waaraan de kosten gingen en waar de omzet vandaan kwam. ':'')+'Alleen dollars; geschatte waarde telt niet mee.'));
 return sec}
// UX-audit 2 dec 2026: op de telefoon één knop met de projectnaam; een tik opent de lijst met projecten, Distributie, Omzet, Archief en fases
function kiesLabel(){var k=D.getElementById('kiesknop');if(!k)return;var pr=selected&&project(selected),n=mode==='archief'?'Archief':pr?pr.naam:'Alles';if(projSel.size>1)n=projSel.size+' projecten';if(selected==='dashboard'&&regieSub){var rb=D.querySelector('[data-regie-pill="'+regieSub+'"]');n+=' · '+(rb?rb.textContent:regieSub);if(distProject)n+=' · '+naamVan(distProject)}if(faseSel.size)n+=' · '+Array.from(faseSel).join(', ');k.textContent=n+' ▾';k.setAttribute('aria-expanded',String(D.body.classList.contains('kies-open')))}
(function(){var k=D.getElementById('kiesknop');if(k)k.onclick=function(){D.body.classList.toggle('kies-open');kiesLabel()}})();
function kiesDicht(){if(D.body.classList.contains('kies-open')){D.body.classList.remove('kies-open');kiesLabel()}}
function regieKleur(){var rp=D.getElementById('regiepills');if(rp)rp.hidden=selected!=='dashboard'||mode==='archief'||faseSel.size>0;D.querySelectorAll('[data-regie-pill]').forEach(function(b){b.setAttribute('aria-pressed',String(selected==='dashboard'&&b.dataset.regiePill===regieSub))});
 var hv=selected==='dashboard'&&regieSub==='health'&&!faseSel.size;D.querySelectorAll('[data-project-pill]').forEach(function(b){b.classList.remove('hk1','hk2','hk3','hk4');var id=b.dataset.projectPill;if(!hv||id==='dashboard'||id==='__archief')return;var g=gezondheid(groep(id));if(g.k)b.classList.add('hk'+g.k);b.title=g.k?HKLEUR[g.k]+(g.zin&&g.k>1?': '+g.zin:''):''})} // Henkjan 2 dec 2026: bij Health kleuren de projectpills
function pick(){statusBijSelectie();kiesLabel();D.querySelectorAll('[data-project-pill]').forEach(function(b){b.setAttribute('aria-pressed',String(mode==='archief'?b.dataset.projectPill==='__archief':faseSel.size?projSel.has(b.dataset.projectPill):b.dataset.projectPill===selected||((kaartPill(selected)||(selected==='dashboard'&&regieSub))&&!!distProject&&b.dataset.projectPill===distProject)))});regieKleur();D.querySelectorAll('[data-fase-pill]').forEach(function(b){b.setAttribute('aria-pressed',String(faseSel.has(b.dataset.fasePill)))});var pr=project(selected);D.querySelector('#project-picker span').textContent=pr?pr.naam+(pr.rol==='facilitair'?' · Facilitair':''):'Alles';D.querySelectorAll('[data-project]').forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.project===selected))})}
function list(){return(mode==='schoon'?S.schoon:mode==='park'?S.geparkeerd:S.vragen).filter(function(q){return(!selected||q.project===selected)&&!skip.has(q.key)})}
function details(b,q){var x=el('details');x.appendChild(el('summary','Wat betekent deze keuze?'));p(x,q.bijJa?'Bij ja: '+q.bijJa:'');p(x,q.bijNee?'Bij nee: '+q.bijNee:'');p(x,q.reden);if(q.stilT)p(x,'Je bestaande afspraak voor stil akkoord staat op '+new Date(q.stilT).toLocaleString('nl-NL',{timeZone:'America/Curacao'})+'. Parkeren onderbreekt dit.');b.appendChild(x)}
function pillTel(k){try{var m=JSON.parse(localStorage.getItem('hnkjn:pills')||'{}');m[k]=(m[k]||0)+1;localStorage.setItem('hnkjn:pills',JSON.stringify(m))}catch(_){}}
function pillVolgorde(ks){var m={};try{m=JSON.parse(localStorage.getItem('hnkjn:pills')||'{}')}catch(_){}return (ks||[]).map(function(k,i){return[k,i]}).sort(function(x,y){return((m[y[0]]||0)-(m[x[0]]||0))||x[1]-y[1]}).map(function(x){return x[0]})}
function question(q,clean){
 var b=section();b.appendChild(el('span',q.naam,'tag'));b.appendChild(el('h2',q.vraag));
 p(b,clean?q.opruimReden:q.advies?'Mijn advies: '+q.advies:'Hier staat nog geen onderbouwd advies bij. Laat me eerst de opties uitzoeken.','advice');
 if(clean)p(b,'Mijn voorstel: parkeer dit een week, tenzij je het nu wilt afronden. Het blijft terug te vinden.');
 var a=actions(b);
 if(clean){button(a,'Parkeer een week',function(){act({actie:'parkeer',key:q.key,uren:168})},true);button(a,'Nu beslissen',function(){mode='beslis';skip.delete(q.key);render(q)})}
 else if(!q.advies&&q.soort!=='handeling'&&['chat','taak'].includes(q.kind)){button(a,'Laat advies voorbereiden',function(){act({actie:'bericht',project:q.project,tekst:'Werk dit open beslispunt uit met onderbouwd advies, gevolgen van ja en nee, kosten/waarde en een te bekijken voorbeeld. Beslispunt: '+q.vraag})},true)}
 else pillVolgorde(q.keuzes).forEach(function(k){button(a,k,function(){pillTel(k);q.antwoord?write({antwoord:Object.assign({},q.antwoord,{tekst:k})}):act({actie:'antwoord',key:q.key,tekst:k})})});
 // Pills even groot op één rij, de vaakst gekozen eerst (Henkjan 1 dec 2026: "aanklikbare pill die steeds beter wordt ... pills zijn lelijk want niet even groot"). Zelf antwoorden kan altijd in het chatveld.
 a.classList.add('gelijk');link(a,'Bekijk voorstel',q.toon);
 button(a,'Andere vraag',function(){skip.add(q.key);render()});
 if(S.geheugen.detail==='uitgebreid'||q.bijJa||q.bijNee||q.stilT)details(b,q);
 p(C,list().length+' '+(clean?'opruimvoorstellen':'vragen')+' in deze selectie. We doen er één tegelijk.','count');
}
function steeringRows(){return (S.sturing&&S.sturing.rijen||[]).filter(function(r){return !selected||r.id===selected})}
function number(v){return typeof v==='number'&&Number.isFinite(v)?new Intl.NumberFormat('nl-NL',{maximumFractionDigits:2}).format(v):'Onbekend'}
function deadline(v){if(!v||!Number.isFinite(Date.parse(v)))return'Datum ontbreekt';return new Date(v+'T12:00:00-04:00').toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Curacao'})}
function goalValue(r){return r.doel&&typeof r.doel.waarde==='number'?number(r.doel.waarde):'Nog kiezen'}
function currentValue(r){if(r.nu&&r.nu.kwaliteit==='nog-niet-begonnen')return'Start nog';return r.nu&&r.nu.waarde!=null?number(r.nu.waarde):'Onbekend'}
function findRow(id){return(S.sturing&&S.sturing.rijen||[]).find(function(r){return r.id===id})}
function showProject(r){selected=r.id;pick();mode='project';render()}
function metrics(parent,r){
 var dl=el('dl',null,'numbers');
 [['Doel',goalValue(r)],['Nu',currentValue(r)],['Verwacht',number(r.verwacht&&r.verwacht.waarde)],['Tekort',number(r.tekort)]].forEach(function(x){var d=el('div');d.appendChild(el('dt',x[0]));d.appendChild(el('dd',x[1]));dl.appendChild(d)});parent.appendChild(dl);
}
function meaning(parent,r){
 var x=el('details');x.appendChild(el('summary','Bron, meetlat en verwachting'));
 p(x,r.doel&&r.doel.tekst);p(x,'Meetlat: '+(r.doel&&r.doel.eenheid||'nog niet vastgesteld')+'. Einddatum: '+deadline(r.doel&&r.doel.datum)+'.');
 p(x,'Gemeten: '+(r.nu&&r.nu.label||'De actuele meting ontbreekt.')+(r.nu&&r.nu.datum?' · '+r.nu.datum:''));
 p(x,r.nu&&r.nu.bron?'Bron: '+r.nu.bron:'');if(r.nu&&/^https:/.test(r.nu.bron||''))link(actions(x),'Open de meetbron',r.nu.bron);p(x,r.verwacht&&r.verwacht.reden||'Er is nog geen onderbouwde verwachting op de einddatum.');
 if(r.verwacht&&r.verwacht.onderbouwd){p(x,'Scenario: '+number(r.verwacht.laag)+' tot '+number(r.verwacht.hoog)+'. Model: '+(r.verwacht.model||'niet vermeld')+'.');p(x,'Haalkans: '+(typeof r.verwacht.kans==='number'?number(100*r.verwacht.kans)+'%':'nog niet gekalibreerd')+'.');}
 parent.appendChild(x);
}
function queueSteering(r,kind){
 var instructions={afspraak:'Werk de vaste projectafspraak en concrete dagoutput met eigenaar uit vanuit het bestaande doel en plan. Bewaar via projectregie met dezelfde doelversie. Lees het protocol, gebruik de bestaande projectrondes en mandaten. Sluit dagelijkse bronmetingen aan; bij achterstand zelf herstel uitvoeren binnen mandaat. Vraag geen herhaalde instructie en stel geen nieuw doel namens Henkjan vast.',review:'Maak één meetbaar outcomevoorstel. Laat strategie, uitvoering en datacontrole eerst onafhankelijk beoordelen; bewaar hun verschillen. Registreer voorstel en echte rolreviews via outcome-acties. Laat het vaststellen aan Henkjan.',forecast:'Onderbouw de verwachting voor de bestaande doeldatum. Controleer eenheid, periode, bronnen, volledige meetdekking en vertraging. Gebruik geen verzonnen kans of lineaire groei uit één meetpunt. Leg een dagelijks toetsbare voorspelling vast.',fix:'Kies de belangrijkste bewezen beperking. Lever één concrete outputwijziging of lekreparatie met hypothese, verwacht effect, kosten, bron, terugdraaigrens en nameting. Verander het doel of budget niet.',measure:'Herstel de outcome-meting. Toon bron, tijdvenster, teller/noemer en meetdekking; sluit tests, eigen gebruik en bots uit waar dat bij het doel hoort. Ontbrekend is geen nul.'};
 var text='Outcome-regie '+r.id+'. '+(r.actie&&r.actie.prompt||'').slice(0,160)+' '+(instructions[kind]||r.actie&&r.actie.prompt||instructions.measure)+' Lees eerst https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=sturing&project='+r.id+' en de projectstand. Doelversie: '+(r.doel&&r.doel.versie||'nog niet vastgesteld')+'.';
 return act({actie:'bericht',project:r.id,tekst:text.slice(0,800)});
}
function rowAction(parent,r){
 var a=actions(parent),kind=r.actie&&r.actie.soort||'measure';
 button(a,r.actie&&r.actie.label||'Maak de meting bruikbaar',function(){showProject(r)},true);
}
var outputMessages=new Map(),readingOutput=false,writeRevision=0;
function outputKey(x){return x.project+'|'+x.ref}
function cardRef(card){return {project:card.dataset.outputProject,ref:card.dataset.outputRef}}
function cardNotice(card){
 const m=outputMessages.get(outputKey(cardRef(card)));
 const feedback=card.querySelector('.output-feedback');if(!feedback)return;
 feedback.textContent=m?.text||'';
 card.setAttribute('aria-busy',String(!!m?.pending));
 card.querySelectorAll('button').forEach(b=>{
   b.disabled=!!m?.pending;
   b.dataset.saving=String(!!m?.pending&&b.dataset.outputAction===m.wish);
 });
}
function prepareCard(card){
 const draft=outputDrafts[outputKey(cardRef(card))];
 if(draft){if(card.querySelector('.ono-rij'))card.querySelector('.ono-rij').open=true;card.querySelector('form').hidden=false;card.querySelector('textarea').value=draft.tekst}
 cardNotice(card);
}
function intakeView(box,plan){
 box.appendChild(el('h3','Analyse en plan'));
 p(box,plan.analyse);
 const list=el('ul');for(const leak of plan.lekken)list.appendChild(el('li',leak));box.appendChild(list);
 box.appendChild(el('strong','Eerst'));p(box,plan.eerst);
 for(const [field,label,until] of [['dag','Vandaag',plan.dagTot],['week','Komende 7 dagen',plan.weekTot]]){
  const h=plan[field],part=el('div',null,'intake-period');part.appendChild(el('h4',label+(until?' · t/m '+until.slice(8,10)+'-'+until.slice(5,7):'')));
  for(const [heading,value] of [['Geplande output',h.output],['Verwachte outcome',h.outcome]]){const row=el('p');row.appendChild(el('strong',heading+' · '));row.appendChild(el('span',value));part.appendChild(row)}
  const more=el('details');more.appendChild(el('summary','Onderbouwing'));p(more,h.basis);part.appendChild(more);box.appendChild(part);
 }
 box.appendChild(el('strong','Zo meten we het'));p(box,plan.toets);
 if(plan.keuze){box.appendChild(el('strong','Jouw beslissing'));p(box,plan.keuze)}
 if(/^[a-z0-9]{4,16}$/.test(plan.vervolgTaak||'')){
  const next=el('a','Volg de eerstvolgende uitvoeringsstap','choice');
  next.href='/dashboard?regieview=gesprek&taak='+plan.vervolgTaak;actions(box).appendChild(next);
 }
}
function showReceipt(parent,t,question){
 const box=el('section',null,'task-receipt');box.dataset.taskReceipt=t.id;box.dataset.taskStatus=t.status;

 // Henkjan 1 dec 2026 ("Dit hoef ik niet te zien"): bij wacht en bezig alleen de live stappen; dat er gewerkt wordt zie je aan de verstuurknop.
 if((t.status==='wacht'||t.status==='bezig')&&t.fix){ // Henkjan 2 dec 2026: bug of UX-irritatie is geen OnO: geen plan, gewoon oplossen
  box.appendChild(el('strong','NoNo · ik doe het meteen'));p(box,t.status==='bezig'?'Bezig met zoeken en herstellen. Je krijgt hier de live link zodra het klaar is.':'Wordt binnen een minuut opgepakt.');
  const a=el('div',null,'actions gelijk');button(a,'Stop',function(){var meld=statusMelder();write({weg:[t.id]}).then(function(){meld('Gestopt.');t.status='weg'})});box.appendChild(a);
 }
 else if((t.status==='wacht'||t.status==='bezig')&&t.plan){ // Henkjan 1 dec 2026: "Als ik intyp dan wordt er bijna altijd een ONO van gemaakt en die wil ik zien en op kunnen reageren met intelligente pills."
  const zin=x=>{x=String(x||'').replace(/\s+/g,' ').trim();const m=x.match(/^.{20,180}?[.!?](\s|$)/);return m?m[0].trim():x.slice(0,180)};
  box.appendChild(el('strong','Wat ik ga doen'));if(t.plan.eerst)p(box,zin(t.plan.eerst));
  if(t.plan.dag&&t.plan.dag.outcome)p(box,'Verwacht vandaag · '+zin(t.plan.dag.outcome));if(t.plan.week&&t.plan.week.outcome)p(box,'Verwacht deze week · '+zin(t.plan.week.outcome));if(t.plan.toets)p(box,'Meten · '+zin(t.plan.toets));
  const a=el('div',null,'actions gelijk'),stuur=function(tekst){var meld=statusMelder();raw({doe:JSON.stringify({coach:{actie:'bericht',tekst:tekst,project:t.project||selected,bij:t.id}})}).then(function(){meld('Doorgegeven aan de uitvoerder.')})};
  const keuzes=[['Ga door',''],['Groter aanpakken','Maak deze actie groter: hogere voorspelde outcome, zelfde mandaat.'],['Sneller','Lever dit sneller op: eerste resultaat vandaag.'],['Andere aanpak','Kies een andere aanpak met meer hefboom en leg uit waarom.'],['Eerder meten','Meet eerder: zet het eerste meetmoment binnen 24 uur.']];
  keuzes.forEach(function(k,i){button(a,k[0],function(){pillTel(k[0]);if(k[1])stuur(k[1]);else say('Gaat door.')},i===0)});
  button(a,'Stop',function(){var meld=statusMelder();write({weg:[t.id]}).then(function(){meld('Gestopt.');t.status='weg'})});
  box.appendChild(a);
 }
 if(t.status==='wacht'||t.status==='bezig'){(t.stappen||[]).slice(-4).forEach(function(s){p(box,uur(s.t)+' · '+s.tekst)});(t.aanwijzingen||[]).forEach(function(a){p(box,'Jouw aanwijzing · '+a.tekst+(a.gelezen?' · gelezen':''))});if(!(t.stappen||[]).length&&!(t.aanwijzingen||[]).length&&!t.plan&&!t.fix)box.hidden=true;box.dataset.taskQuestion=question||'';parent.appendChild(box);return box}
 const title={jij:'Jouw beslissing nodig',klaar:'Klaar',weg:'Gestopt'};
 box.appendChild(el('strong',(title[t.status]||'Opdracht')+(t.door?' · '+t.door:'')));
 if(t.status==='klaar'||t.status==='jij'||t.status==='weg'){if(t.resultaat)resultaatBlok(box,t.resultaat);else p(box,'De uitvoerder heeft de status bijgewerkt.');if(paginaLink(t.link))button(actions(box),'Bekijk pagina',function(){modal(schoonTitel(t.opdracht||t.vraag),'',t.link)})}
 else{
  const plan=/\b(plan|traject|strategie|oeno)\b/i.test(question);
  const check=/\b(onderzoek|zoek|check|controleer|waarom)\b/i.test(question);
  const deliver=plan?'Je krijgt een plan met de eerste actie, de verwachte opbrengst en het meetmoment.':check?'Je krijgt de bevinding, het bewijs en de eerstvolgende actie.':'Je krijgt hier het resultaat of de concrete beslissing die nodig is.';
  p(box,t.status==='bezig'?'De uitvoerder heeft deze opdracht opgepakt.':t.account?t.account+' krijgt deze opdracht bij de volgende controle.':'De eerst beschikbare uitvoerder met toegang kan deze opdracht oppakken.');
  if(!t.plan)p(box,deliver);if(t.nietVoor)p(box,'Kan starten vanaf '+new Date(t.nietVoor).toLocaleString('nl-NL',{timeZone:'America/Curacao'}));
  if(!t.door&&t.status==='wacht')p(box,'De starttijd is nog niet bevestigd.');
 }
 (t.stappen||[]).slice(-4).forEach(function(s){p(box,uur(s.t)+' · '+s.tekst)}); // live voortgang
 (t.aanwijzingen||[]).forEach(function(a){p(box,'Jouw aanwijzing · '+a.tekst+(a.gelezen?' · gelezen':' · nog niet gelezen'));if(a.beeld){var im=el('img');im.src=a.beeld;im.alt='Screenshot bij je aanwijzing';im.className='chat-beeld';box.appendChild(im)}});
 if(t.voortgang){p(box,'Gecontroleerd · '+t.voortgang.bevinding);p(box,'Volgende stap · '+t.voortgang.volgende);link(actions(box),'Bekijk het bewijs',t.voortgang.bron)}
 else if(t.plan&&['bezig','wacht'].includes(t.status))p(box,'Eerst · '+t.plan.eerst);
 if(t.plan){ // Henkjan 1 dec 2026: "Onos op volgorde kan weg en de rest moet ik meteen zien niet uitklappen maar korte tekst"
  const zin=x=>{x=String(x||'').replace(/\s+/g,' ').trim();const m=x.match(/^.{20,220}?[.!?](\s|$)/);return m?m[0].trim():x};
  if(t.plan.dag?.outcome)p(box,'Verwacht vandaag · '+zin(t.plan.dag.outcome));
  if(t.plan.week?.outcome)p(box,'Verwacht deze week · '+zin(t.plan.week.outcome));
  if(t.plan.toets)p(box,'Meten · '+zin(t.plan.toets));
 }
 if(t.plan?.input)p(box,'Jouw laatste aanwijzing · '+t.plan.input);
 box.dataset.taskQuestion=question||'';parent.appendChild(box);return box;
}
let readingTasks=false,kaartOffset=0;
async function followTasks(){
 const boxes=Array.from(C.querySelectorAll('[data-task-receipt]')).filter(b=>!['klaar','weg'].includes(b.dataset.taskStatus)).slice(-8);
 if(D.hidden||readingTasks||!boxes.length)return;readingTasks=true;
 try{
  const ids=boxes.map(b=>b.dataset.taskReceipt);
  const r=await fetch('/api/mm/dashboard?vorm=opdrachtstatus&ids='+encodeURIComponent(ids.join(',')),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
  const updates=(await responseJson(r)).opdrachten;S.opdrachten=Object.assign(S.opdrachten||{},updates);
  for(const b of boxes){const t=updates[b.dataset.taskReceipt];if(!t||!b.isConnected||b.querySelector('textarea'))continue;const tmp=el('div');showReceipt(tmp,t,b.dataset.taskQuestion);if(tmp.firstChild.textContent!==b.textContent){if(b.querySelector('details[open]')&&tmp.firstChild.querySelector('details'))tmp.firstChild.querySelector('details').open=true;b.replaceWith(tmp.firstChild)}}
 }catch{}finally{readingTasks=false}
}
function showDoelo(){
 C.innerHTML=maakOnOBord(S,{project:selected,mode:mode,periode:onoPeriode});
 C.querySelectorAll('.output-card[data-output-ref]').forEach(prepareCard);
}
function openOnoVoorstel(trigger){
 if(openVoorstel?.isConnected)return;
 const r=findRow(selected);if(!r)return;
 const period=C.querySelector('.ono-bord')?.dataset.periode||'week', dag=S.sturing.dag;
 const kind=trigger.dataset.ono, ref=trigger.dataset.bronref, baseline=onoRaming(r,dag,period), trial=!ref&&baseline.model==='activatieproef';
 const title={meer:'Meer output',beter:'Betere output',eigen:'Eigen instructie'}[kind];
 const dialog=el('dialog',null,'ono-dialoog'),form=el('form'),heading=el('h2',title);
 heading.id='ono-voorstel-titel';dialog.setAttribute('aria-labelledby',heading.id);dialog.append(heading,form);
 const group=el('fieldset'),legend=el('legend'),compare=el('div',null,'ono-vergelijk'),hint=el('p'),label=el('label'),field=el('textarea'),feedback=el('p');
 const now=Date.parse(S.gemaakt)||Date.now();
 const work=(r.output?.inzet||[])
   .filter(x=>!['klaar','geregistreerd'].includes(x.status))
   .map(x=>({...x,volgorde:x.volgorde||onoWerkstand(x,now)}))
   .sort(vergelijkOnowerk);
 const dagNaam=new Date(dag+'T12:00:00-04:00').toLocaleDateString('nl-NL',{day:'numeric',month:'long',timeZone:'America/Curacao'});
 const voorstel=item=>{
  const onderwerp=String(item.titel||item.wat).slice(0,115);
  const geblokkeerd=['Geblokkeerd','Oplossing in de maak'].includes(item.volgorde.label)||item.wachtOp?.length;
  if(geblokkeerd)return {
   output:'Lever een overzicht van de ontbrekende voorwaarden voor ‘'+onderwerp+'’, met per voorwaarde één eigenaar en vervolgstap.',
   toets:'Controleer per voorwaarde of bewijs beschikbaar is en welke OnO daarna kan starten.'
  };
  if(/last(?:ing)? change.*short/i.test(onderwerp)&&kind==='meer')return {
   output:'Lever één extra bekijkbare Lasting Change-Short voor hetzelfde boek.',
   toets:'Speel de Short af en test de meetlink. Tel na publicatie de Amazon-uitkliks per Short.'
  };
  if(/for men us/i.test(onderwerp)&&kind==='meer')return {
   output:'Voeg aan het 24-uursrapport één uitsplitsing van kosten, verkopen en ROAS per zoekterm toe.',
   toets:'Sluit de kosten aan op het campagnetotaal en geef per zoekterm met voldoende data een bodadvies.'
  };
  if(item.soort==='meting'&&kind==='meer')return {
   output:'Lever voor ‘'+onderwerp+'’ één extra controlemeting bij dezelfde bron en periode.',
   toets:'Leg vast waar de cijfers overeenkomen en verklaar eventuele afwijkingen.'
  };
  if(kind==='meer')return {
   output:'Lever één extra zelfstandig bruikbare versie, deeloplevering of meting voor ‘'+onderwerp+'’. Leg naast de huidige planning vast wat erbij komt.',
   toets:'Controleer dat de extra levering bruikbaar is, apart aantoonbaar is en voldoet aan het bestaande klaarcriterium.'
  };
  return {
   output:'Verbeter één concreet onderdeel van ‘'+onderwerp+'’ en lever een versie met een korte vóór-en-na-vergelijking.',
   toets:'Leg vooraf één meetbaar kwaliteitscriterium vast en toets beide versies op dezelfde manier.'
  };
 };
 const toName=x=>x.titel||x.wat, choices=trial&&kind==='meer'?
   (period==='dag'?[['plus5','2 extra starters vandaag'],['plus10','4 extra starters vandaag']]:[['plus5','5 extra starters deze week'],['plus10','10 extra starters deze week']]):
   trial&&kind==='beter'?[['kaart','Een Nexy-kaart maken en delen'],['anders','Test één ander zelfstandig haalbaar eindpunt']]:
   kind==='eigen'?[]:work.filter(x=>!ref||x.ref===ref).map(x=>[x.ref,toName(x)]);
 let selectedChoice=ref&&choices.length===1?ref:'';
 const options=choices.map(([value,title])=>{
  const option=el('button',null,'ono-optie');
  option.type='button';
  option.append(el('strong',title));
  const item=trial?null:work.find(x=>x.ref===value);
  if(item?.volgorde.lijst==='wacht')option.append(el('span',item.volgorde.label));
  option.onclick=()=>{selectedChoice=value;update()};
  group.appendChild(option);
  return option;
 });
 legend.textContent=trial&&kind==='meer'?'Hoeveel extra mensen wil je laten starten?':trial&&kind==='beter'?'Welke handeling moet iemand zelfstandig kunnen afronden?':'Kies een OnO · uitvoeringsvolgorde';
 if(ref&&choices.length)heading.append(el('span',choices[0][1],'ono-ondertitel'));
 else if(options.length){group.prepend(legend);form.appendChild(group)}
 else if(kind!=='eigen')p(form,'Er is geen open OnO beschikbaar voor deze wijziging.');
 const normalLabel=kind==='eigen'?'Wat wil je de uitvoerder meegeven?':'Toelichting (optioneel)';
 label.append(D.createTextNode(normalLabel),field);field.rows=3;field.maxLength=270;
 const extra=el('details');extra.append(el('summary','Toelichting toevoegen'),label);
 form.append(compare,kind==='eigen'?label:extra,hint,feedback);
 compare.setAttribute('aria-live','polite');feedback.setAttribute('role','status');
 hint.textContent='De uitvoerder toetst dit voorstel.';
 const bar=actions(form);bar.classList.add('ono-voorstel-footer');const send=el('button',kind==='eigen'?'Stuur instructie':'Stuur dit OnO-voorstel','choice primary');send.type='submit';bar.appendChild(send);const cancel=button(bar,'Annuleren',()=>dialog.close());
 function keuze(){return selectedChoice}
 function inhoud(){return choices.find(c=>c[0]===keuze())?.[1]||''}
 function reeks(f){return f.waarden.map(v=>Number.isFinite(v)?v.toLocaleString('nl-NL'):'open').join(' / ')}
 function update(){
  const future=onoRaming(r,dag,period,keuze());
  const need=kind==='eigen';
  const ready=kind==='eigen'||Boolean(keuze());
  options.forEach((option,i)=>option.setAttribute('aria-pressed',String(choices[i][0]===keuze())));
  label.hidden=!ready;extra.hidden=!ready;field.required=ready&&need;
  compare.hidden=!ready;hint.hidden=!ready;send.hidden=!ready;
  if(!ready)return;
  label.firstChild.textContent=keuze()==='anders'?'Welke eindhandeling moet de gebruiker kunnen afronden?':normalLabel;
  compare.replaceChildren();compare.appendChild(el('strong','Gekozen voorstel'));
  if(trial&&kind!=='eigen'){
   p(compare,'Huidig rekenvoorbeeld · '+baseline.starters+' starters → '+reeks(baseline)+' activaties.');
   p(compare,'Met je voorstel · '+future.starters+' starters → '+reeks(future)+' activaties.');
   p(compare,kind==='beter'?'De uitvoerder zoekt de grootste drempel bij dit eindpunt en test één verbetering. Alleen het gunstige scenario rekent met 60% afronding.':'Volgorde van de cijfers · ongunstig, verwacht en gunstig. De extra starters moeten nog worden gevonden.');
  }else{
   const gekozen=work.find(x=>x.ref===keuze());
   if(gekozen){
    const draft=voorstel(gekozen);
    const blocked=['Geblokkeerd','Oplossing in de maak'].includes(gekozen.volgorde.label)||gekozen.wachtOp?.length;
    p(compare,'Output · '+(blocked?'Breng de ontbrekende voorwaarden in kaart.':draft.output));
    p(compare,'Outcome · '+(blocked?'Duidelijk wat nodig is om verder te gaan.':'Raming vóór uitvoering.'));
    const meet=gekozen.verwachting?.meetmoment||gekozen.planMeetmoment;
    if(meet&&Date.parse(meet)>now)p(compare,'Meetmoment · '+new Date(meet).toLocaleString('nl-NL',{timeZone:'America/Curacao',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));
    const details=el('details');details.append(el('summary','Onderbouwing en toets'));
    p(details,draft.toets);
    p(details,gekozen.volgorde.reden);
    p(details,'Na de meting vergelijken we voorspelling en resultaat.');
    compare.append(details);
   }
  }
 }
 field.oninput=()=>{field.setCustomValidity('');update()};
 form.onsubmit=async e=>{
  e.preventDefault();if(send.disabled||send.hidden)return;
  if(field.required&&!field.value.trim()){field.setCustomValidity('Vul je instructie in.');field.reportValidity();return}
  const v=keuze(),spec=inhoud(),input=field.hidden||label.hidden?'':field.value.trim();
  const future=onoRaming(r,dag,period,v),scope=period;
  const workRef=!trial&&v?work.find(x=>x.ref===v):null;
  const draft=workRef?voorstel(workRef):null;
  const change=draft?'Output voor '+dag+': '+draft.output+' Toets: '+draft.toets:(trial&&kind==='beter'?'Verbeter de route naar het eindpunt '+(v==='anders'?'dat je als uitvoerder kiest en vooraf vastlegt':spec)+' en test één drempel.':
   trial&&kind==='meer'?'Organiseer '+future.starters+' onafhankelijke starters voor de proef ('+spec+').':
   input);
  const note='Plan bijsturen · '+title+' · '+scope+' '+dag+'. '+change+' '+
   (trial&&kind!=='eigen'?'Rekenvoorbeeld ongunstig/verwacht/gunstig: '+reeks(baseline)+' → '+reeks(future)+' activaties. ':'')+
   'Start met een vastgelegde voorspelling voor dag/week, bron, bandbreedte en meetmoment. Bij weinig data eerst een meetproef met eigen voorspelling. Schrijf één korte regel: levering → extra outcome · meetmoment. Zet bron en toets in details. Leg daarna gemeten, verschil, les en volgende actie vast.'+(kind!=='eigen'&&input?' Toelichting: '+input:'');
  send.disabled=true;cancel.disabled=true;feedback.textContent='Verzoek wordt opgeslagen…';
  try{
   const x=await raw({doe:JSON.stringify({coach:{actie:'bericht',project:r.id,doelversie:r.doel?.versie,tekst:note,bijsturing:{bron:'ono-bord',soort:kind,periode:scope,dag,keuze:v,output:workRef?.ref||null,voor:baseline.waarden,na:trial&&kind!=='eigen'?future.waarden:null}}})},60000);
   if(!x.taak)throw Error('De uitvoerder heeft nog geen ontvangst bevestigd.');
   if(x.stand)S=Object.assign(S,x.stand);
   dialog.close();selected=r.id;mode='gesprek';pick();render();
   const receipt=C.querySelector('[data-task-receipt="'+x.taak+'"]')||showReceipt(C,S.opdrachten?.[x.taak]||{id:x.taak,status:'wacht',plan:x.plan},note);
   receipt.tabIndex=-1;receipt.focus();say(x.bericht||'Je verzoek is ontvangen.');
  }catch(error){send.disabled=false;cancel.disabled=false;feedback.textContent=error.fout||error.message||'Opslaan lukte niet. Probeer opnieuw.'}
 };
 dialog.addEventListener('cancel',e=>{if(send.disabled)e.preventDefault()});
 dialog.addEventListener('close',()=>{openVoorstel=null;dialog.remove();if(trigger.isConnected)trigger.focus()},{once:true});
 D.body.appendChild(dialog);openVoorstel=dialog;update();dialog.showModal();
}
function visibleCard(item){
 return Array.from(C.querySelectorAll('.output-card')).find(c=>c.dataset.outputProject===item.project&&c.dataset.outputRef===item.ref);
}
function updateCard(item){
 const row=findRow(item.project),old=row?.output?.inzet?.find(x=>x.ref===item.ref);
 if(!old)return;
 const vorigeGroep=old.volgorde?.lijst;
 Object.assign(old,item,{doelEenheid:item.doelEenheid||old.doelEenheid,voorrangVia:item.werkRang==null?old.voorrangVia:item.voorrangVia});
 old.volgorde=onoWerkstand(old,Date.now());
 const card=visibleCard(item);
 if(!card)return;
 if(vorigeGroep&&vorigeGroep!==old.volgorde.lijst&&card.closest('.ono-bord')){showDoelo();return}
 const active=D.activeElement,focusAction=card.contains(active)&&active.dataset.outputAction;
 const detailsOpen=card.querySelector('details')?.open;
 const template=D.createElement('template');
 template.innerHTML=doeloHtml(S,{kaart:old,compact:!!card.closest('.ono-bord'),nummer:parseInt(card.querySelector('.ono-rang')?.textContent)||null,naam:card.querySelector('.output-project')?.textContent||'',nu:new Date().toISOString()});
 const replacement=template.content.firstElementChild;
 card.replaceWith(replacement);prepareCard(replacement);
 if(detailsOpen&&replacement.querySelector('details'))replacement.querySelector('details').open=true;
 if(focusAction)replacement.querySelector('[data-output-action="'+focusAction+'"]')?.focus({preventScroll:true});
}
async function readOutput(cards){
 const url=new URL('/api/mm/dashboard',location.origin);
 url.searchParams.set('vorm','outputstatus');
 url.searchParams.set('kaarten',JSON.stringify(cards));
 const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
 return (await responseJson(r)).kaarten;
}
async function followOutput(){
 if(D.hidden||readingOutput||busy)return;
 const candidates=Array.from(C.querySelectorAll('.output-card[data-output-ref]')).filter(card=>
   !outputDrafts[outputKey(cardRef(card))]&&!outputMessages.get(outputKey(cardRef(card)))?.pending);
 if(!candidates.length)return;
 const offset=kaartOffset%candidates.length, cards=candidates.slice(offset).concat(candidates.slice(0,offset)).slice(0,5);
 kaartOffset=(offset+cards.length)%candidates.length;
 const revision=writeRevision;
 readingOutput=true;
 try{
   const items=await readOutput(cards.map(cardRef));
   if(revision!==writeRevision||busy)return;
   for(const item of items){
     const card=visibleCard(item),key=outputKey(item);
     if(!card||outputDrafts[key]||outputMessages.get(key)?.pending)continue;
     if(item.vervallen){await refresh();break}
     outputMessages.delete(key);
     updateCard(item);
   }
 }catch{
   if(revision===writeRevision)for(const card of cards){
     if(card.isConnected&&!outputMessages.get(outputKey(cardRef(card)))?.pending)
       card.querySelector('.output-feedback').textContent='Laatste stand getoond. Opnieuw ophalen over een minuut.';
   }
 }finally{readingOutput=false}
}
async function sendOutput(card,wish,tekst){
 const ref=cardRef(card),key=outputKey(ref);
 if(outputMessages.get(key)?.pending)return;
 writeRevision++;
 const wording={eerder:'Voorrang',pauze:'Pauze','niet-doen':'Niet doen',doorgaan:'Hervatten',commentaar:'Commentaar',verwijder:'Verwijderen'};
 outputMessages.set(key,{pending:true,wish,text:wording[wish]+' wordt opgeslagen…'});
 cardNotice(card);
 try{
   const result=await raw({doe:JSON.stringify({coach:{actie:'output',...ref,versie:card.dataset.outputVersion,wens:wish,tekst}})});
   outputMessages.delete(key);
   if(wish==='commentaar')delete outputDrafts[key];
   if(result.kaart){
     updateCard(result.kaart);
     if(wish!=='commentaar')await refresh().catch(()=>{});
   }
   else if(result.stand){S=Object.assign(S,result.stand);pick();render()}
   else await refresh();
 }catch(e){
   const message=e.fout||'Opslag niet bevestigd. Controleer de stand en probeer opnieuw.';
   outputMessages.set(key,{text:message});
   const current=visibleCard(ref);
   if(current)cardNotice(current);
   if(e.vernieuw||!e.fout){
     try{const [item]=await readOutput([ref]);if(item.vervallen)await refresh();else updateCard(item)}catch{}
   }
 }finally{
   writeRevision++;
   if(outputMessages.get(key)?.pending)outputMessages.delete(key);
   const current=visibleCard(ref);
   if(current)cardNotice(current);
 }
}
function overview(){showDoelo()}
function rememberUx(kind,context){
 var meld=statusMelder(),learningProject=selected||'dashboard';context=Object.assign({geselecteerdProject:selected||null},context);var key=JSON.stringify([learningProject,kind,context]);if(uxSeen.has(key))return;uxSeen.add(key);
 raw({doe:JSON.stringify({coach:{actie:'ux',project:learningProject,soort:kind,context:context}})}).catch(function(){uxSeen.delete(key);meld('Je scherm werkt; deze leerwaarneming is nog niet opgeslagen.')});
}
function reviewView(parent,r){
 var q=r.voorstel,a;
 if(!q){p(parent,r.doel&&r.doel.waarde!=null?'Dit is de bestaande uitkomst. De dagelijkse uitvoering loopt door. Alleen bij een andere gewenste uitkomst maken we een nieuw voorstel.':'Er staat nog geen voorstel klaar. We leggen eerst één resultaat, meetlat en einddatum vast.');a=actions(parent);button(a,r.doel&&r.doel.waarde!=null?'Werk een gewijzigd doelvoorstel uit':'Laat een outcome voorstellen',function(){queueSteering(r,'review')},true);return}
 p(parent,'Voorstel: '+number(q.waarde)+' '+q.eenheid+' op '+deadline(q.datum)+'.');p(parent,q.tekst);if(q.meetcontract){var c=q.meetcontract,d=el('details');d.appendChild(el('summary','Wat telt precies mee?'));p(d,c.definitie);p(d,'Periode: '+c.periode+' · '+c.tijdzone);p(d,'Uitgesloten: '+c.uitsluitingen);p(d,'Bron: '+c.bron);parent.appendChild(d)}
 var reviews=q.reviews||q.beoordelingen||[];
 reviews.forEach(function(v){var d=el('details');d.appendChild(el('summary',(v.rol||'Rol')+' · '+(v.oordeel||'Nog niet beoordeeld')));p(d,v.toelichting);p(d,v.wie?'Beoordeeld door '+v.wie:'');parent.appendChild(d)});
 p(parent,reviews.length+' vastgelegde rolbeoordelingen. Overeenstemming is geen bewijs dat we de uitkomst halen.');
 var roles=new Set(reviews.filter(function(v){return v.onafhankelijk}).map(function(v){return v.rol})),people=new Set(reviews.filter(function(v){return v.onafhankelijk}).map(function(v){return v.agent||v.wie}));
 var enough=['strategie','uitvoering','data'].every(function(r){return roles.has(r)})&&people.size>=3,objections=reviews.some(function(v){return v.oordeel==='aanpassen'||v.oordeel==='afwijzen'}),ack=null;
 if(enough&&objections){var l=el('label',null,'risk-choice');ack=el('input');ack.type='checkbox';l.appendChild(ack);l.appendChild(el('span','Ik heb de bezwaren gelezen en kies dit doel.'));parent.appendChild(l)}
 a=actions(parent);var set=button(a,'Stel deze outcome vast',function(){write({outcome:{actie:'vaststellen',project:r.id,versie:q.versie,risicoAanvaard:!!(ack&&ack.checked)}})},true);set.disabled=!enough||objections;
 if(ack)ack.onchange=function(){set.disabled=!ack.checked};
 if(!enough)p(parent,'Eerst drie verschillende rollen laten beoordelen. Hun advies helpt jou kiezen.');
 button(a,'Laat voorstel aanscherpen',function(){queueSteering(r,'review')});
}
function projectView(r){showDoelo()}
function steeringActions(){
 var rows=steeringRows();section('Wat moet er gebeuren?','Ik laat per project zien welke stap nu het werk vrijmaakt. Een opdracht gaat naar je uitvoerders.');
 rows.filter(function(r){return r.doel&&r.doel.waarde!=null||r.voorstel||r.nu&&r.nu.waarde!=null&&r.doel&&r.doel.eenheid}).forEach(function(r){var b=section(r.naam,r.actie&&r.actie.prompt||'Maak doel en meting concreet.');button(actions(b),r.actie&&r.actie.label||'Bekijk de benodigde stap',function(){showProject(r)},true)});
}
function goalsView(){
 section('Eerst de uitkomst, dan het werk','Voorstel → onafhankelijke rolreviews → jouw besluit → output → dagelijkse voorspelling → bijsturen. Een bestaand doel verandert niet vanzelf.');
 steeringRows().forEach(function(r){if(!selected&&r.doel&&r.doel.waarde!=null&&!r.voorstel)return;var b=section(r.naam);if(r.doel&&r.doel.waarde!=null)p(b,'Bestaand doel: '+goalValue(r)+' '+r.doel.eenheid+' · '+deadline(r.doel.datum)+'.');reviewView(b,r)});
 if(!selected)button(actions(C),'Bekijk een bestaand doel',function(){mode='vandaag';render()});
}

function agreementView(r,parent,brief){
 var g=r.regie||{ontbreekt:['vaste dagoutput en meetbron'],dagoutput:[],metingen:[]},b=parent||section(r.naam);
 p(b,g.compleet?'Deze afspraak loopt dagelijks door.':'Nog aan te scherpen: '+g.ontbreekt.join(', ')+'.','meta');
 if(!brief){p(b,'Gewenst: '+goalValue(r)+' '+(r.doel.eenheid||'meetlat nog kiezen')+' · '+deadline(r.doel.datum));
  (g.dagoutput||[]).forEach(function(x){p(b,(x.aantal?number(x.aantal)+' '+x.eenheid+': ':'')+x.wat+' · '+x.eigenaar)});
  if(!(g.dagoutput||[]).length)p(b,'De dagelijkse levering wordt uit het bestaande projectplan uitgewerkt.');
  if(g.uitvoerder)p(b,'Regie: '+g.uitvoerder,'meta');
  if(g.gepland&&g.gepland.length){p(b,'Vandaag gepland:');g.gepland.forEach(function(t){p(b,t)})}
  (g.metingen||[]).forEach(function(m){var names={'outcome':'Resultaat','output':'Geleverd','nieuwe-adressen':'Nieuwe bevestigde adressen','organisch':'Organisch bezoek','zoek':'Zoekbezoek','mail-verzonden':'Verzonden mails','mail-bezorgd':'Bezorgde mails','mail-opens':'Gemeten unieke opens','mail-kliks':'Mailkliks','mail-reacties':'Mailreacties','mail-bounces':'Bounces','mail-stops':'Afmeldingen'};var x=el('details');x.appendChild(el('summary',(names[m.metriek]||m.metriek)+': '+number(m.nu)+(m.vergelijkbaar?' · '+(m.verschil>0?'+':'')+number(m.verschil):' · nog niet vergelijkbaar')));p(x,m.dag+' · '+m.eenheid+' · '+m.periode);if(m.vorigeDag)p(x,'Vorige meting '+m.vorigeDag+': '+number(m.vorige));p(x,'Dekking: '+m.dekking+(m.oud?' · bron verouderd':''));if(m.label)p(x,m.label+'. Privacyfilter: '+m.privacy);if(m.slechter)p(x,'Herstel nodig: toets de oorzaak, pas het werk of het lek aan en meet opnieuw. Het doel blijft staan.');link(actions(x),'Open de bron',m.bron);b.appendChild(x)});
  if(g.metingen&&g.metingen.some(function(m){return m.metriek==='mail-opens'||m.metriek==='mail-bezorgd'}))p(b,'Gemeten openratio: '+(g.mailOpenratio&&g.mailOpenratio.waarde!=null?number(g.mailOpenratio.waarde)+'%':'Onbekend')+'. Unieke gemeten opens gedeeld door bezorgde mails van hetzelfde cohort.','meta');
  if(!(g.metingen||[]).length)p(b,'De dagelijkse bronmeting wordt aangesloten. Ontbrekend blijft onbekend.','meta');
  p(b,'Bij achterstand: concrete herstelactie, eigenaar en meetmoment. Doelwijzigingen komen bij jou; gewone uitvoering loopt door.','meta');
 }
 var a=actions(b);button(a,brief?'Bekijk afspraak':'Laat aanscherpen',function(){if(brief){selected=r.id;pick();mode='afspraak';render()}else queueSteering(r,'afspraak')},true);
 if(!brief)button(a,r.voorstel?'Bekijk doelvoorstel en reviews':'Bespreek de gewenste uitkomst',function(){selected=r.id;pick();mode='doelen';render()});
 return b;
}
function agreements(){
 section('Eén keer afspreken. Dagelijks beter sturen.','Gewenste uitkomst en einddatum → dagelijkse levering met eigenaar → resultaat meten → het grootste lek herstellen → het geleerde toepassen.');
 steeringRows().forEach(function(r){agreementView(r,null,!selected)});
}

const onoPanel=D.getElementById('ono-chat-panel'),onoOpen=D.getElementById('ono-chat-open');
let onoScope='',onoQuery='',onoExpanded='',onoContext=null;
const aanwijs=maakAanwijzen({document:D,getState:()=>S,getProject:()=>selected,projectNaam:id=>project(id)?.naam||id,naarAi:function(waar,sel){naarAi(waar,sel)}});
function toggleOnoPanel(open){
 onoPanel.hidden=!open;
 D.body.classList.toggle('ono-chat-visible',open);
 onoOpen?.setAttribute('aria-expanded',String(open));
 if(open){renderOnoPanel();onoPanel.querySelector('input').focus()}else onoOpen?.focus();
}
function renderOnoPanel(){
 if(!onoPanel||onoPanel.hidden)return;
 const head=el('div',null,'ono-chat-head');head.append(el('h2','OnO’s'));
 button(head,'Sluiten',()=>toggleOnoPanel(false));
 const filters=actions(head);
 for(const [key,label] of [['project','Dit project'],['all','Alle projecten'],['meet','Metingen']]){
  if(key==='project'&&!selected)continue;
  const b=button(filters,label,()=>{onoScope=key;renderOnoPanel();onoPanel.querySelector('[data-scope='+key+']')?.focus()});
  b.dataset.scope=key;b.setAttribute('aria-pressed',String(key===(onoScope|| (selected?'project':'all'))));
 }
 const search=el('input'),list=el('div',null,'ono-werklijst');
 search.type='search';search.placeholder='Zoek een project of OnO';search.setAttribute('aria-label',search.placeholder);search.value=onoQuery;
 const draw=()=>{
  list.replaceChildren();
  const now=Date.parse(S.gemaakt)||Date.now(),scope=onoScope||(selected?'project':'all');
  const query=onoQuery.trim().toLocaleLowerCase('nl');
  const meet=x=>x.evaluatie?.volgendeToets||x.verwachting?.meetmoment||x.planMeetmoment;
  const time=x=>Date.parse(meet(x))||Infinity;
  const rows=(S.sturing?.rijen||[]).flatMap(r=>(r.output?.inzet||[]).map(x=>({...x,project:r.id,naam:r.naam,volgorde:x.volgorde||onoWerkstand(x,now)})))
   .filter(x=>(scope!=='project'||x.project===selected)&&(scope!=='meet'||!Number.isFinite(x.evaluatie?.waarde)&&Number.isFinite(time(x)))&&
    (x.naam+' '+(x.titel||x.wat)+' '+(x.verwachting?.eenheid||'')).toLocaleLowerCase('nl').includes(query))
   .sort((a,b)=>(scope==='meet'?(time(a)-time(b)):0)||vergelijkOnowerk(a,b));
  if(!rows.length)p(list,'Geen OnO’s in deze selectie.');
  for(const x of rows){
   const item=el('div'),key=x.project+'|'+x.ref;
   item.innerHTML=maakDoeloHtml(S,{kaart:x,compact:true,snapshot:true,nu:S.gemaakt});
   const detail=item.querySelector('details'),summary=detail.querySelector('summary');
   if(scope!=='project')summary.querySelector('.ono-rijtitel').prepend(x.naam+' · ');
   if(scope==='meet')p(detail.querySelector('.ono-inhoud'),'Meetmoment · '+new Date(meet(x)).toLocaleString('nl-NL',{timeZone:'America/Curacao'}));
   detail.open=onoExpanded===key;
   detail.addEventListener('toggle',()=>{if(detail.open){onoExpanded=key;list.querySelectorAll('.ono-rij[open]').forEach(other=>{if(other!==detail)other.open=false})}else if(onoExpanded===key)onoExpanded=''});
   const tools=actions(detail.querySelector('.ono-inhoud'));
   button(tools,'Bespreek in deze chat',()=>{onoContext=x;reply='';updateOnoContext();if(matchMedia('(max-width:760px)').matches)toggleOnoPanel(false);D.getElementById('message').focus()},true);
   for(const [label,value] of [['Waarom deze eerst?',x.volgorde.reden],['Waarop is dit voorspeld?',x.verwachting?.onderbouwing],['Wat leren we hiervan?',x.evaluatie?.les]]){
    if(value)button(tools,label,()=>{const answer=el('p',value);answer.setAttribute('role','status');tools.nextElementSibling?.remove();tools.after(answer)});
   }
   list.appendChild(item);
  }
 };
 search.addEventListener('input',()=>{onoQuery=search.value;draw()});
 onoPanel.replaceChildren(head,search,list);draw();
}
function updateOnoContext(){
 if(aanwijs){if(onoContext){aanwijs.addOno(onoContext);onoContext=null}return;}
 const slot=D.getElementById('ono-chat-context');if(!slot)return;
 slot.replaceChildren();
 if(onoContext){var pn=project(onoContext.project);slot.append(D.createTextNode('Je reageert op: '+schoonTitel(onoContext.titel||onoContext.wat,70)+(pn?' ('+pn.naam+')':'')+' '));button(slot,'Loskoppelen',()=>{onoContext=null;updateOnoContext();D.getElementById('message').focus()})}
}
if(onoOpen&&onoPanel){
 onoOpen.onclick=()=>{if(onoPanel.hidden&&mode!=='gesprek'){mode='gesprek';render()}toggleOnoPanel(onoPanel.hidden)};
 D.addEventListener('keydown',e=>{if(e.key==='Escape'&&!onoPanel.hidden&&!openVoorstel?.open)toggleOnoPanel(false)});
}

function render(force){
 statusBijSelectie();
 D.body?.classList?.toggle('chat-active',mode==='gesprek');
 var hh=D.getElementById('compose-hint');if(hh)hh.hidden=mode!=='gesprek';
 const target=D.getElementById('chat-target');if(target)target.textContent='Chat · '+(project(selected)?.naam||'Alle projecten');
 renderOnoPanel();
 try{if(typeof history!=='undefined'&&typeof location!=='undefined'){var u=new URL(location.href);if(onoPeriode)u.searchParams.set('periode',onoPeriode);else u.searchParams.delete('periode');if(selected)u.searchParams.set('project',selected);else u.searchParams.delete('project');if(selected==='dashboard'&&regieSub)u.searchParams.set('regie',regieSub);else u.searchParams.delete('regie');if(['afspraak','tijdlijn','facilitair','gesprek'].includes(mode))u.searchParams.set('regieview',mode);else u.searchParams.delete('regieview');history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch{}
 C.replaceChildren();D.querySelectorAll('[data-mode][aria-pressed]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.mode===mode||(mode==='project'&&b.dataset.mode==='vandaag')))});
 if(mode==='afspraak'){agreements();return}
 if(mode==='archief'){ // Henkjan 1 dec 2026: gearchiveerde projecten staan stil, niets is weg; terugzetten met één klik
  var arch=S.archief||[];if(!arch.length){p(C,'Er staat niets in het archief.','notice');return}
  arch.forEach(function(a){var b=section(a.naam,'Staat stil'+(a.sinds?' sinds '+a.sinds:'')+'. Doelen, historie en taken zijn bewaard.');button(actions(b),'Terugzetten',function(){act({actie:'archief',project:a.id,aan:false}).then(function(x){if(x)location.href='/dashboard?project='+encodeURIComponent(a.id)+'&regieview=gesprek'})},true)});return;
 }
 if(mode==='geheugen'){
  var b=section('Zo leer ik van jou',S.leren);p(b,'Onthouden keuzes: '+S.geheugen.keuzes+'. Je kunt de voorkeuren hieronder bijstellen.');
  var a=actions(b);button(a,'Houd het kort',function(){act({actie:'detail',waarde:'kort'})},S.geheugen.detail==='kort');button(a,'Meer onderbouwing',function(){act({actie:'detail',waarde:'uitgebreid'})});
  var f=section('Waar geef ik voorrang aan?','Kies bovenaan een project en zeg of dat je focus is. Dit wijzigt geen projectdoel.');
  button(actions(f),selected?'Geef '+(project(selected)?.naam||selected)+' voorrang':'Kijk naar alle projecten',function(){act({actie:'focus',project:selected})},true);
  var g=section('Wanneer zal ik opruimen voorstellen?','Nu na '+S.geheugen.schoonNa+' dagen zonder besluit. Alleen een voorstel; jij kiest.'),ag=actions(g);
  [3,7,14].forEach(function(n){button(ag,'Na '+n+' dagen',function(){act({actie:'schoonritme',dagen:n})},n===S.geheugen.schoonNa)});
  S.geheugen.patronen.forEach(function(x){section('Een patroon om te bespreken',x.tekst)});return;
 }
 if(mode==='gesprek'){
  // Henkjan 1 dec 2026: "Volgende keer als ik chat start weer helemaal clean ... Hier alleen project selectie en chatveld."
  // Henkjan 1 dec 2026: leeg zonder project; met project meteen de exacte stand en het doorlopende gesprek van dat project
  if(faseSel.size)onoOverzicht();else if(selected==='dashboard'&&regieSub)regieKaart();else if(selected)projectStatus();else alleStatus();
  var msgs=S.berichten.filter(function(x){return !x.dagrapport&&!x.aanwijzing&&(!selected||groep(selected).includes(x.project))&&(toonHistorie?Date.parse(x.t)>=Date.now()-30*864e5:Date.parse(x.t)>=chatStart)}); // Henkjan 1 dec 2026: lege chat met exacte status; geschiedenis alleen als hij erom vraagt
  if(toonHistorie)p(C,msgs.length?'Je gesprek van de laatste 30 dagen:':'Geen eerdere berichten in de laatste 30 dagen.','notice');
  msgs.slice(-12).forEach(function(x){
   const t=S.opdrachten?.[x.taak];
   if(t&&x.rol==='coach'&&msgs.some(m=>m.rol==='jij'&&m.taak===x.taak))return;
   if(t&&x.rol==='jij'){bubble(x.tekst,'jij',x.beeld,x.selecties);const receipt=showReceipt(C,t,x.tekst);if(t.status==='klaar')button(actions(receipt),'Reageren',function(){reply=x.taak;selected=x.project||'';pick();D.getElementById('message').focus()});return}
   var generated=/^Outcome-regie ([a-z0-9-]+)\./.exec(x.tekst),long=!!generated||x.tekst.length>400,b=bubble(generated?'Opdracht voor '+(project(generated[1])?.naam||generated[1]):long?x.tekst.slice(0,160)+'…':x.tekst,x.rol,x.beeld,x.selecties);if(long){var d=el('details');d.appendChild(el('summary','Details'));p(d,x.tekst);b.appendChild(d)}if(x.rol==='coach'&&x.klaar&&x.taak)button(actions(b),'Reageren',function(){reply=x.taak;selected=x.project||'';pick();D.getElementById('message').focus()})});
  // Henkjan 2 dec 2026: "Na switchen naar ander project zit ik nog steeds in TK chat": elk project heeft zijn eigen gesprek; terug naar het project brengt het terug
  gesprek.forEach(function(g,i){var sl=selected||'';if((g.project||'')!==sl&&groep(sl).indexOf(g.project||'')<0&&!(g.ook!=null&&g.ook===sl))return;if(g.rol==='jij'){if(!g.pill)bubble(g.tekst,'jij',null,g.selecties);return}var b=bubble('','ai');if(b.setAttribute)b.setAttribute('data-praat',String(i));vulAi(b,g)});
  pushAanbod();hint();return;
 }
 if(mode==='voortgang'){
  section('Dit loopt bij je uitvoerders',S.werk.bezig+' in uitvoering, '+S.werk.wacht+' in de wachtrij. Een opdracht in de rij is nog geen afgerond resultaat.');
  var done=S.klaar.filter(function(x){return!selected||x.project===selected});
  done.forEach(function(x){var b=section(x.naam,x.antwoord);details(b,{reden:'Je vraag: '+x.vraag});var a=actions(b);link(a,'Bekijk resultaat',x.link);button(a,'Vraag hierover verder',function(){reply=x.id;selected=x.project||'';pick();D.getElementById('message').placeholder='';D.getElementById('message').focus();say('Je vervolg gaat met de vorige vraag en het vorige antwoord mee.')})});
  if(!done.length)p(C,'Nog geen afgerond resultaat in deze selectie.','notice');return;
 }
 if(mode==='park'){
  section('Geparkeerd, niet vergeten','Ik schrap niets omdat je er geen aandacht aan gaf. Op de terugkomdatum vraag ik wat je ermee wilt.');
  list().slice(0,8).forEach(function(q){var b=section(q.naam,q.vraag);p(b,'Terugkommoment: '+new Date(q.parkeer.tot).toLocaleDateString('nl-NL',{timeZone:'America/Curacao'}));button(actions(b),'Pak weer op',function(){act({actie:'hervat',key:q.key})},true)});
  if(!list().length)p(C,'Er staan hier nog geen geparkeerde vragen.','notice');return;
 }
 if(mode==='vandaag'||mode==='tijdlijn'||mode==='facilitair'){overview();return;}
 if(mode==='project'){var row=findRow(selected);if(row)projectView(row);else overview();return;}
 if(mode==='doelen'){goalsView();return;}
 if(mode==='model'){var b=section('Van doel naar resultaat','We stellen één meetbare uitkomst vast. Daarna leveren we werk, leggen iedere dag een verwachting vast en pakken de belangrijkste aantoonbare beperking aan.');p(b,'Outcome = output − lekken is de denkrichting. Rekenen kan alleen met dezelfde eenheid: nieuwe betalende klanten min verloren klanten is netto klantgroei. Posts min fouten is geen omzet.');button(actions(b),'Bekijk mijn cijfers',function(){mode='vandaag';render()},true);return;}
 if(mode==='sturen'){steeringActions();return;}
 if(mode==='schoon')section('Minder open eindjes','Ik stel voor wat kan wachten. We bewaren het en laten deadlines apart staan.');
 var q=force||list()[0];if(q)question(q,mode==='schoon');else{section(mode==='schoon'?'Nu niets om op te ruimen':'Voor deze selectie ben je bij','De volledige lijst en geparkeerde vragen zijn hieronder te openen.');button(actions(C),'Kijk naar alle projecten',function(){selected='';skip.clear();pick();render()})}
}
async function responseJson(r){
 var type=r.headers.get('content-type')||'';
 if(r.redirected||!type.includes('application/json'))throw{fout:'Je inlogsessie is verlopen. Open het dashboard opnieuw en probeer daarna nog eens.',inloggen:true};
 var x;try{x=await r.json()}catch{throw{fout:'De server gaf geen leesbaar antwoord. Je keuze is niet bevestigd.'}}
 if(!r.ok||!x.ok)throw Object.assign(x,{fout:x.fout||x.f||'De aanvraag is niet gelukt.'});return x;
}
async function raw(data,timeout=20000){
 var r=await fetch('/dashboard',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','accept':'application/json'},body:JSON.stringify(Object.assign({format:'json',csrf:S.csrf},data)),signal:AbortSignal.timeout(timeout)});
 return responseJson(r);
}
// Nieuwe versie live (Henkjan 3 dec 2026: "Is het doorgevoerd ik zie het nog niet ?"): staat er een nieuwere uitrol dan de geopende pagina, dan laadt de pagina zichzelf opnieuw zodra hij niet aan het typen is
function nieuweVersie(stand){var mijn=S&&S.bouw,live=stand&&stand.bouw;if(!mijn||!live||mijn===live)return false;var m=D.getElementById('message');if(m&&m.value.trim())return false;try{if(aanwijs&&aanwijs.selecties().length)return false}catch(_){}if([...outputMessages.values()].some(function(x){return x.pending}))return false;if(gesprek.some(function(g){return g.rol==='ai'&&!g.klaar}))return false;bewaarGesprek();try{location.reload()}catch(e){return false}return true}
async function refresh(){var revision=writeRevision;if([...outputMessages.values()].some(x=>x.pending))return;var r=await fetch('/api/mm/dashboard?vorm=coach',{credentials:'same-origin'});if(!r.ok)throw Error('De stand kon niet worden opgehaald.');const stand=await r.json();if(nieuweVersie(stand))return;if(revision===writeRevision){S=Object.assign(S,stand);meldKlaar();pick();render()}}
// Henkjan 4 dec 2026: "Ik heb ja geklikt en komt dan toch weer terug": een keuze valt nooit meer stil weg als er al iets wordt opgeslagen; hij wacht zijn beurt af
var schrijfRij=Promise.resolve(),inRij=0;
function write(body){inRij++;var u=inRij===1?write1(body):schrijfRij.then(function(){return write1(body)});schrijfRij=u.then(function(){},function(){}).then(function(){inRij--});return u}
var BEANTW={};try{BEANTW=JSON.parse(sessionStorage.getItem('hnkjn:beantwoord')||'{}')}catch(_){}
function markeerBeantwoord(k){if(!k)return;BEANTW[k]=Date.now();try{sessionStorage.setItem('hnkjn:beantwoord',JSON.stringify(BEANTW))}catch(_){}}
function beantwoordRecent(k){return !!(k&&BEANTW[k]&&Date.now()-BEANTW[k]<15*6e4)}
async function write1(body){
 writeRevision++; // een verversing die al onderweg was, zet de oude stand niet meer terug
 var meld=statusMelder();busy=true;meld('Je keuze wordt opgeslagen…');var before=Array.from(C.querySelectorAll('button')).map(function(b){return[b,b.disabled]});before.forEach(function(x){x[0].disabled=true});
 try{var x=await raw({doe:JSON.stringify(body)});if(x.stand){S=Object.assign(S,x.stand);pick();render()}else if(x.todayinNight){S.todayinNight=x.todayinNight;render()}else await refresh();meld(x.bericht||'Opgeslagen. De uitvoerder krijgt je keuze.');return x}
 catch(e){meld(e.fout||e.message||'Opslaan lukte niet. Je keuze is niet bevestigd.');if(e.inloggen)link(actions(C),'Open het dashboard opnieuw','https://hjdk-api-henq.vercel.app/dashboard');else if(e.vernieuw)try{await refresh()}catch{}return null}
 finally{busy=false;before.forEach(function(x){if(x[0].isConnected!==false)x[0].disabled=x[1]})}
}
function act(o){return write({coach:o})}
function local(text){
 if(/^(?:toon |open |laat )?(?:mijn )?(?:geschiedenis|historie|eerdere berichten|vorige berichten)(?: zien)?[?.!]?$/i.test(text.trim())){toonHistorie=true;mode='gesprek';render();return true}
 if(/^(?:toon |open )?(?:details|werklijst|kaarten|alle acties)[?.!]?$/i.test(text.trim())){mode='vandaag';render();return true}
 if(/^(?:zet )?(?:meldingen|melding|berichten|notificaties)(?: aan| aanzetten)?[?.!]?$/i.test(text.trim())){bubble(text,'jij');if(typeof Notification==='undefined'){say('Meldingen kunnen niet op dit toestel. Op iPhone: zet hnkjn.me eerst op je beginscherm.')}else pushAan();return true}
 if(selected&&/^(?:archiveer|archiveren)(?: (?:dit|het))?(?: project)?[.!]?$/i.test(text.trim())){act({actie:'archief',project:selected,aan:true}).then(function(x){if(x)location.href='/dashboard?regieview=gesprek'});return true}
 var t=text.toLowerCase(),named=selected?project(selected):S.projecten.find(function(p){return t.includes(p.naam.toLowerCase())||new RegExp('\\b'+p.id+'\\b').test(t)});
 if(/\bdoelo\b|\bgoalo\b|projectafspraak|vaste.*(aanpak|afspraak)|dagoutput|dagplan|een.*keer.*instellen/.test(t)){if(named)selected=named.id;pick();mode='afspraak';render();return true}
 if(/cijfers|kengetal|verwacht|prognose|op koers|tekort/.test(t)){if(named)selected=named.id;pick();mode='vandaag';render();return true}
 if(/outcome|doel.*(vast|toets|bespreek)|voorstel/.test(t)){if(named)selected=named.id;pick();mode='doelen';render();return true}
 if(/opruim|opschoon|te veel|veel open/.test(t)){mode='schoon';render();return true}
 if(/onthoud|voorkeur|leer.*gedrag|train|minder detail|korter|meer detail|klopt niet|bedoel/.test(t)){mode='geheugen';render();bubble(text,'jij');return true}
 if(/wat raad|wat.*(eerst|nu doen|belangrijk)|focus|hefboom|executive/.test(t)&&!named){mode='sturen';render();return true}
 if(named&&/stand|status|hoe staat|wat.*(gebeur|doen|beslis|op mij)|waar.*(staan|gebleven)/.test(t)&&findRow(named.id)){showProject(findRow(named.id));return true}
 if(named&&/stand|status|hoe staat|wat.*(gebeur|doen|beslis|op mij)|waar.*(staan|gebleven)/.test(t)){C.replaceChildren();bubble(text,'jij');var b=section(named.naam,named.stand||'De actuele stand ontbreekt nog.');p(b,named.doel?'Doel: '+named.doel:'');if(named.nu!==null)p(b,'Gemeten: '+named.nu+' '+named.eenheid+'. '+named.gemeten);p(b,named.volgende?'Volgende: '+named.volgende:'');button(actions(b),'Laat mijn keuzes zien',function(){selected=named.id;pick();mode='beslis';render()},true);return true}
 if(/wat.*(wacht|beslis)|neem me mee/.test(t)){mode='beslis';render();return true}return false;
}
var pendingBeeld='',nieuweOpdracht=false,toonHistorie=false;
function lopendeTaak(){if(reply||!selected)return null;return (S.lopend||[]).find(function(x){return groep(selected).includes(x.project)&&x.van&&['wacht','bezig'].includes(x.status)&&Date.now()-Date.parse(x.tijd)<3*36e5&&Date.parse(x.tijd)>=chatStart})||null} // alleen een opdracht uit dit gesprek krijgt je volgende bericht als aanwijzing
function linkKnop(t,f){var a=el('button',t,'linkknop');a.type='button';a.onclick=f;return a}
function hint(){try{hint0()}catch(_){}}
// Henkjan 1 dec 2026: "ONDER chat staat niets." Geen regel onder het chatveld; een toegevoegd screenshot zie je aan het ingedrukte beeldicoon.
function hint0(){
 var h=D.getElementById('compose-hint');if(h)h.hidden=true;ikonen();
 var bk=D.getElementById('beeldknop');if(bk){bk.setAttribute('aria-pressed',pendingBeeld?'true':'false');bk.title=pendingBeeld?'Screenshot toegevoegd · tik om weg te halen':'Screenshot toevoegen'}
}
// Henkjan 1 dec 2026: "Moet gewoon werken als ik insleep of met icoontje net als spraak icoontje": beeld- en microfoonicoon in het chatveld.
var ikonenKlaar=false,spraak=null;
function ikonen(){if(ikonenKlaar)return;var bk=D.getElementById('beeldknop'),sk=D.getElementById('spraakknop'),m=D.getElementById('message');if(!bk||!m)return;ikonenKlaar=true;
 bk.onclick=function(){if(pendingBeeld){pendingBeeld='';hint();return}var f=el('input');f.type='file';f.accept='image/*';f.onchange=function(){if(f.files&&f.files[0])zetBeeld(f.files[0])};f.click()};
 var SR=typeof window!=='undefined'&&(window.SpeechRecognition||window.webkitSpeechRecognition);if(!SR||!sk)return;sk.hidden=false;
 sk.onclick=function(){if(spraak){spraak.stop();return}
  var r=new SR(),begin=m.value?m.value.replace(/\s*$/,' '):'';r.lang='nl-NL';r.interimResults=true;r.continuous=true;
  r.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;m.value=begin+t;m.dispatchEvent(new Event('input'))};
  r.onend=function(){spraak=null;sk.setAttribute('aria-pressed','false');m.focus();m.dispatchEvent(new Event('input'))};r.onerror=function(e){if(e&&e.error==='not-allowed')say('De microfoon staat uit voor deze site. Zet hem aan bij de site-instellingen.')};
  spraak=r;sk.setAttribute('aria-pressed','true');r.start()}}
function zetBeeld(file){
 if(!file||!/^image\//.test(file.type||''))return;say('Screenshot wordt klaargezet…');
 var img=new Image();img.onload=function(){var m=1600,sc=Math.min(1,m/Math.max(img.width,img.height)),c=D.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);var q=.82,u=c.toDataURL('image/jpeg',q);while(u.length>1300000&&q>.3){q-=.15;u=c.toDataURL('image/jpeg',q)}URL.revokeObjectURL(img.src);pendingBeeld=u;hint();say('Screenshot staat klaar; hij gaat mee met je volgende bericht.')};
 img.onerror=function(){say('Deze afbeelding kon niet worden gelezen.')};img.src=URL.createObjectURL(file);
}
(function(){var m=D.getElementById('message'),f=D.getElementById('compose');if(!m||!f)return;
 m.addEventListener('paste',function(e){var it=Array.from((e.clipboardData&&e.clipboardData.items)||[]).find(function(i){return/^image\//.test(i.type)});if(it){e.preventDefault();zetBeeld(it.getAsFile())}});
 f.addEventListener('dragover',function(e){e.preventDefault()});
 f.addEventListener('drop',function(e){var x=Array.from((e.dataTransfer&&e.dataTransfer.files)||[]).find(function(i){return/^image\//.test(i.type)});if(x){e.preventDefault();zetBeeld(x)}});
})();
// De assistent (Henkjan 2 dec 2026: "ik wil met hnkjn.me kunnen praten als een gewone AI assistent die dus alles weet van mn projecten en die dus meteen reageert als even iets op moet zoeken geen probleem maar dan indicatie en progressie").
// Antwoord komt woord voor woord binnen (lib/assistent.js); zoekstappen staan er live boven; doorgegeven werk verschijnt als opdrachtkaart met voortgang.
// Henkjan 4 dec 2026 ("de chat eronder is nog steeds niet soepel"): na een uitrol laadt de pagina zichzelf opnieuw (nieuweVersie); het gesprek bleef alleen in het geheugen en was dan weg.
// Nu bewaart dit tabblad het gesprek (sessionStorage, alleen dit tabblad, zonder plaatjes) en zet het na het herladen terug. Een nieuw tabblad begint nog steeds leeg.
function bewaarGesprek(){try{sessionStorage.setItem('hnkjn:gesprek',JSON.stringify(gesprek.filter(function(g){return g.rol==='jij'||g.klaar}).slice(-40).map(function(g){var c=Object.assign({},g);if(c.selecties)c.selecties=c.selecties.map(function(x){var y=Object.assign({},x);delete y.beeld;return y});return c})))}catch(_){}}
function leesGesprek(){try{var l=JSON.parse(sessionStorage.getItem('hnkjn:gesprek')||'[]');return Array.isArray(l)?l:[]}catch(_){return[]}}
var gesprek=leesGesprek(),distProject='',regieSub=(query&&['health','opgeruimd','instructies','wijzig','administratie','kosten','adsfair','henri'].indexOf(query.get('regie'))>=0&&query.get('project')==='dashboard')?query.get('regie'):''; // Regie-subpills (Henkjan 2 dec 2026)
// Henkjan 4 dec 2026: hnkjn.me/<project-id> opent zijn overzicht (/dashboard?project=<id>), niet de AI-tekst. Een onderdeel (administratie, wam, content ...) opent het project waar het onder valt (Regie-onderdelen met hun eigen subpill), een archief-id het archief en een onbekend id het overzicht van alles.
(function(){var s=selected;if(!s||s==='mailmind'||project(s))return;var h=(S.projecten||[]).find(function(x){return(x.onderdelen||[]).some(function(o){return o.id===s})});
 if(h){if(h.id==='dashboard'&&['kosten','adsfair','henri','administratie'].indexOf(s)>=0)regieSub=s;selected=h.id;return}
 if((S.archief||[]).some(function(a){return a.id===s})){mode='archief';selected='';return}
 selected=''})();
function linkTekst(parent,t){var re=/https?:\/\/[^\s)]+/g,i=0,m;while((m=re.exec(t))){if(m.index>i)parent.appendChild(D.createTextNode(t.slice(i,m.index)));var a=el('a',m[0].replace(/^https?:\/\/(www\.)?/,'').slice(0,60));a.href=m[0];a.target='_blank';a.rel='noopener';parent.appendChild(a);i=m.index+m[0].length}if(i<t.length)parent.appendChild(D.createTextNode(t.slice(i)))}
function stapTekst(x){x=mens(x);(S.projecten||[]).forEach(function(p){if(p.id&&p.id.length<=12&&p.naam&&p.naam!==p.id)x=x.replace(new RegExp('(^|\\s)'+p.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=\\s|$|[.,;:])','g'),'$1'+p.naam)});return x}
// UX 2 dec 2026 ("UX zakt weg"): nieuwe tekst blijft altijd boven het chatveld in beeld
function inBeeld(el0){if(!el0||!el0.getBoundingClientRect)return;var c=D.getElementById('compose'),top=c&&c.getBoundingClientRect?c.getBoundingClientRect().top:window.innerHeight,b=el0.getBoundingClientRect().bottom;if(b>top-8)window.scrollBy(0,b-top+16)}
function vulAi(b,g){
 while(b.firstChild)b.removeChild(b.firstChild);
 if(g.stappen.length){if(g.klaar){var d=el('details');d.appendChild(el('summary','Opgezocht ('+g.stappen.length+')'));var u=el('ul',null,'stand-lijst');g.stappen.forEach(function(x){u.appendChild(el('li',stapTekst(x)))});d.appendChild(u);b.appendChild(d)}else{var ul=el('ul',null,'stand-lijst');g.stappen.slice(-3).forEach(function(x,i,a){ul.appendChild(el('li',stapTekst(x)+(i===a.length-1&&!g.tekst?' …':'')))});b.appendChild(ul)}}
 // Henkjan 2 dec 2026: "Output van chat moet vele malen cleaner": geen sterretjes of markdown-tekens, lijstjes als lijst, keuzes als pills.
 var tekst=String(g.tekst||'').replace(/\*\*|__|^#+\s*/gm,''),keuzes=null;
 tekst=tekst.replace(/\n?\s*Keuzes:\s*(.+)\s*$/i,function(_,k){keuzes=k.split('|').map(function(x){return x.trim()}).filter(Boolean).slice(0,4);return ''});
 tekst.split(/\n{2,}/).forEach(function(al){if(!al.trim())return;var regels=al.split('\n').filter(function(r){return r.trim()});
  if(regels.every(function(r){return /^\s*[-•*]\s+/.test(r)})){var ul=el('ul',null,'stand-lijst');regels.forEach(function(r){var li=el('li');linkTekst(li,r.replace(/^\s*[-•*]\s+/,''));ul.appendChild(li)});b.appendChild(ul);return}
  var q=el('p');regels.forEach(function(r,i){if(i)q.appendChild(el('br'));linkTekst(q,r.replace(/^\s*[-•*]\s+/,''))});b.appendChild(q)});
 // Henkjan 2 dec 2026: "Die duizend is too much gewoon inklikken en dan respons IN de pill met vinkje is prima": een gekozen pill blijft staan met een vinkje, geen eigen tekstballon
 if(keuzes&&keuzes.length&&g.klaar){var ka=el('div',null,'actions gelijk');if(g.gekozen){var gb=el('button','✓ '+pillLabel(g.gekozen),'choice primary gekozen');gb.type='button';gb.disabled=true;ka.appendChild(gb)}else keuzes.forEach(function(k,i){button(ka,k,function(){g.gekozen=k;vulAi(b,g);praatMet(k,null,{pill:true})},i===0)});b.appendChild(ka)}
 if(!g.tekst&&!g.stappen.length&&!g.klaar)p(b,'Denkt na …');
 if(g.fout)p(b,g.fout);
 g.taken.forEach(function(id){var t=(S.opdrachten||{})[id]||{id:id,status:'wacht',opdracht:g.vraag};b.appendChild(opdrachtKaart(t,true))});
 // Doel gezet in de chat: meteen het oordeel eronder, met Neem realistisch, Zet terug of Houd (Henkjan 2 dec 2026)
 if(g.doel&&g.klaar){var rd0=findRow(g.doel.project);if(rd0&&rd0.doel&&rd0.doel.waarde!=null){var zet=function(d){g.doel.klaar=true;act({actie:'doel',project:g.doel.project,waarde:d.waarde,eenheid:d.eenheid,datum:d.datum,tekst:d.tekst||''}).then(function(){refresh().catch(function(){})})};
  doelFeedback(b,rd0,null,g.doel.klaar?{}:{neem:function(x){var d=rd0.doel;var t0=String(d.tekst||'').replace(/\s*\(op [^)]*\)\s*$/,'');zet({waarde:x,eenheid:d.eenheid,datum:d.datum,tekst:/^[\d.,]+\s/.test(t0)?t0.replace(/^[\d.,]+/,String(x)):''})},oud:g.doel.oud,terug:function(d){zet(d)},houd:function(){g.doel.klaar=true;render()}})}}
}
// Wat Henkjan voor zich ziet: de actie waarop hij Reageer tikte en de open vraag in beeld (Henkjan 2 dec 2026)
function focusVoor(){var f={};var sel=aanwijs?.selecties()||[];if(sel.length){f.selecties=sel;var ono=sel.find(x=>x.type==='ono'&&/^output:/.test(x.ref));if(ono)f.actie={project:ono.project,ref:ono.ref,titel:ono.titel,wat:ono.tekst};}if(onoContext&&/^output:/.test(String(onoContext.ref||'')))f.actie={project:onoContext.project,ref:onoContext.ref,titel:schoonTitel(onoContext.titel||onoContext.wat,140),wat:String(onoContext.wat||'').slice(0,400),fase:faseVan(onoContext)};
 if(zichtbareVraag&&zichtbareVraag.kaart&&D.body.contains(zichtbareVraag.kaart))f.vraag={key:zichtbareVraag.key,project:zichtbareVraag.project,vraag:String(zichtbareVraag.vraag||'').slice(0,400),keuzes:zichtbareVraag.keuzes||[]};return f}
function toonItemStatus(ref,tekst){itemStatus[ref]={tekst:tekst,t:Date.now()};D.querySelectorAll('[data-ref="'+ref+'"]').forEach(function(w){var p0=w.querySelector('.itemstatus')||el('p',null,'itemstatus');p0.innerHTML='';p0.appendChild(el('strong','Nu '));p0.appendChild(el('span',tekst));var t0=w.querySelector('.titel');if(t0&&t0.nextSibling)w.insertBefore(p0,t0.nextSibling);else w.appendChild(p0)})}
// Henkjan 3 dec 2026: "ik kan voor iets kleins doorgaan maar moet ook optie hebben naar claude of chatgpt in te schieten met context erbij": het kader gaat met de context naar een nieuw gesprek.
// Claude leest kader, vraag en stand via een link op hnkjn.me (web_fetch_vercel_url); ChatGPT kan die host niet lezen en krijgt de tekst voluit. Het plaatje gaat op het klembord om te plakken.
function pngVan(u){return new Promise(function(ok,nee){var im=new Image();im.onload=function(){var c=D.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);c.toBlob(function(b){b?ok(b):nee(new Error('png'))},'image/png')};im.onerror=nee;im.src=u})}
function naarAi(waar,sel){
 var inp=D.getElementById('message'),vraag=(inp&&inp.value||'').trim(),id=(Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-6)).replace(/[^a-z0-9]/g,'').slice(0,12);
 var pj=(sel.find(function(x){return x.project})||{}).project||selected||'dashboard',pr=project(pj),naam=pr?pr.naam:pj,r=findRow(pj),doel=r&&r.doel&&r.doel.tekst?String(r.doel.tekst).replace(/\s*\(op [^)]*\)\s*$/,''):'';
 var lijst=sel.map(function(x,i){return (sel.length>1?'Kader '+(i+1)+': ':'')+x.titel+(x.tekst&&x.tekst!==x.titel?'\n'+String(x.tekst).slice(0,waar==='chatgpt'?1200:300):'')}).join('\n\n');
 var link='https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=aanwijs&id='+id,b0=(sel.find(function(x){return x.beeld})||{}).beeld||'';
 var tekst=waar==='claude'
  ?'hnkjn.me · '+naam+'\nIk wijs dit aan:\n'+lijst.slice(0,700)+'\n\nMijn vraag: '+(vraag||'Wat moet hier gebeuren?')+'\n\nKader, plaatje en de stand van '+naam+': '+link+' (lees met web_fetch_vercel_url). Zet je uitkomst terug op hnkjn.me, project '+pj+'.'
  :'Over mijn project '+naam+(doel?' (doel: '+doel+')':'')+'.\nIk wijs dit aan op mijn dashboard:\n'+lijst+'\n\nMijn vraag: '+(vraag||'Wat moet hier gebeuren?')+(b0?'\n\nHet plaatje van wat ik aanwijs plak ik hieronder.':'');
 raw({doe:JSON.stringify({coach:{actie:'aanwijs',id:id,project:pj,naar:waar,vraag:vraag.slice(0,800),kaders:sel.map(function(x){return{titel:x.titel,tekst:x.tekst,ref:x.ref,type:x.type}}),beeld:b0}})},30000).catch(function(){});
 var klem=false;if(b0&&typeof navigator!=='undefined'&&navigator.clipboard&&navigator.clipboard.write&&typeof ClipboardItem!=='undefined'){try{navigator.clipboard.write([new ClipboardItem({'image/png':pngVan(b0)})]).catch(function(){});klem=true}catch(_){}}
 openUrl((waar==='claude'?'https://claude.ai/new?q=':'https://chatgpt.com/?q=')+encodeURIComponent(tekst),'_blank','noopener');
 if(inp){inp.value='';inp.style.height='auto'}aanwijs?.wis();
 say('Geopend in '+(waar==='claude'?'Claude':'ChatGPT')+' met je kader en de context.'+(klem?' Het plaatje staat op je klembord: plak het met ⌘V.':''));
}
function zonderBeeld(f){if(!f)return{};var c=Object.assign({},f);if(c.selecties)c.selecties=c.selecties.map(function(x){var y=Object.assign({},x);delete y.beeld;delete y.beeldMislukt;return y});return c}
async function praatMet(text,focus,opt){
 var pj=selected||'',g={rol:'ai',tekst:'',stappen:[],taken:[],klaar:false,vraag:text,project:pj},hist=gesprek.filter(function(x){return x.tekst&&(x.project||'')===pj}).slice(-10).map(function(x){return{rol:x.rol,tekst:x.tekst}});
 gesprek.push({rol:'jij',tekst:text,pill:!!(opt&&opt.pill),project:pj,selecties:focus?.selecties||[]});gesprek.push(g);var idx=gesprek.length-1;
 var zoek=function(){return C.querySelector?C.querySelector('[data-praat="'+idx+'"]'):b},teken=function(){var b=zoek();if(b)vulAi(b,g)};
 var b=bubble('','ai');if(b.setAttribute)b.setAttribute('data-praat',String(idx));vulAi(b,g);b.scrollIntoView?.({block:'end'});
 try{
  var r=await fetch('/dashboard',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','accept':'application/x-ndjson'},body:JSON.stringify({format:'json',csrf:S.csrf,praat:{tekst:text,project:pj,geschiedenis:hist,focus:zonderBeeld(focus),beelden:((focus&&focus.selecties)||[]).map(function(x){return x.beeld}).filter(function(u){return /^data:image\/jpeg;base64,/.test(u||'')}).slice(0,3)}})});
  if(!r.ok||!r.body){var j=await r.json().catch(function(){return{}});throw{fout:j.fout||'Het antwoord kon niet worden opgehaald.'}}
  var beurt=null,verwerk=function(e){
    if(e.soort==='beurt')beurt=e;else if(e.soort==='tekst')g.tekst+=e.tekst;else if(e.soort==='stap')g.stappen.push(e.tekst);else if(e.soort==='alinea'){if(g.tekst&&!/\n\n$/.test(g.tekst))g.tekst+='\n\n'}
    else if(e.soort==='opdracht'){if(g.taken.indexOf(e.taak)<0)g.taken.push(e.taak);if(e.project&&e.project!==pj&&groep(pj).indexOf(e.project)<0){var gj=gesprek[idx-1];[g,gj].forEach(function(y){if(y){y.ook=y.project;y.project=e.project}})} /* Henkjan 2 dec 2026 ("klopt niet bij onderwerp"): het bericht verhuist naar het project waar het over gaat; hier blijft het staan tot je van project wisselt */S.opdrachten=S.opdrachten||{};if(!S.opdrachten[e.taak])S.opdrachten[e.taak]={id:e.taak,status:'wacht',opdracht:text,tijd:new Date().toISOString()}}
    else if(e.soort==='item'){toonItemStatus(e.ref,e.status);g.bijgewerkt=true}
    else if(e.soort==='doel'){g.bijgewerkt=true;var rOud=findRow(e.project);g.doel={project:e.project,oud:rOud&&rOud.doel?{waarde:rOud.doel.waarde,eenheid:rOud.doel.eenheid,datum:rOud.doel.datum,tekst:String(rOud.doel.tekst||'').replace(/\s*\(op [^)]*\)\s*$/,'')}:null}}
    else if(e.soort==='vraag'){if(zichtbareVraag&&zichtbareVraag.key===e.key&&zichtbareVraag.kaart){var zk=zichtbareVraag.kaart;zk.innerHTML='';item(zk,zichtbareVraag.titel,e.status);startVoortgang(zichtbareVraag.titel,'jouw antwoord',zichtbareVraag.project);zichtbareVraag=null}g.bijgewerkt=true}
    else if(e.soort==='fout')g.fout=e.tekst;else if(e.soort==='klaar')g.klaar=true};
  var rd=r.body.getReader(),dec=new TextDecoder(),buf='',laatst=0;
  for(;;){var x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});var i;
   while((i=buf.indexOf('\n'))>=0){var line=buf.slice(0,i);buf=buf.slice(i+1);if(!line.trim())continue;var e;try{e=JSON.parse(line)}catch(_){continue}
    verwerk(e)}
   if(Date.now()-laatst>60){laatst=Date.now();teken();inBeeld(zoek())}}
  /* Henkjan 2 dec 2026: chat op zijn eigen Claude-account; duurt het langer dan de verbinding, dan leest de pagina verder */
  for(var tot=Date.now()+600000;beurt&&!g.klaar&&!g.fout&&Date.now()<tot;){await new Promise(function(z){setTimeout(z,2000)});var jb=await fetch('/api/mm/dashboard?vorm=chatbeurt&json=1&id='+encodeURIComponent(beurt.id)+'&van='+beurt.van,{credentials:'same-origin'}).then(function(q){return q.json()}).catch(function(){return null});if(!jb||!jb.ok)continue;(jb.events||[]).forEach(function(e){verwerk(e)});beurt.van+= (jb.events||[]).length;if(jb.status==='gestopt'&&!g.klaar){g.fout='Het antwoord bleef uit. Probeer het nog een keer.'}teken();inBeeld(zoek())}
 }catch(err){g.fout=(err&&err.fout)||'Het antwoord kon niet worden opgehaald. Probeer het nog een keer.'}
 g.klaar=true;teken();inBeeld(zoek());bewaarGesprek();if(g.taken.length||g.bijgewerkt)refresh().catch(function(){});return g;
}
D.getElementById('compose').onsubmit=async function(e){

 e.preventDefault();var input=D.getElementById('message'),text=input.value.trim(),heeftSelectie=!!aanwijs?.selecties().length;if(!text&&heeftSelectie&&!pendingBeeld)text='Wat moet hier gebeuren?';if(!text&&!pendingBeeld)return;if(!heeftSelectie&&!onoContext&&!reply&&/^(?:toon |open |laat )?(?:mijn )?(?:geschiedenis|historie|eerdere berichten|vorige berichten)(?: zien)?[?.!]?$/i.test(text)&&local(text)){input.value='';return}if(!heeftSelectie&&!onoContext&&!reply&&/^(?:(?:open|toon|bekijk) )?(?:cijfers|prognose|dagplan|outcome|projectafspraak|focus|voorkeur|opruimen|meer detail|minder detail|wat wacht op mij|details|werklijst|kaarten|alle acties|archiveer(?: (?:dit|het))?(?: project)?|archiveren(?: (?:dit|het))?(?: project)?)[?.!]?$/i.test(text)&&local(text)){input.value='';return}if(busy)return;
 var meld=statusMelder();busy=true;const send=D.querySelector('#compose .send');send.disabled=true;meld('');
 if(antwoordOp&&antwoordOp.wijzig&&!heeftSelectie&&!onoContext&&!reply&&!pendingBeeld&&D.body.contains(antwoordOp.kaart)){var aw=antwoordOp;antwoordOp=null;input.value='';input.style.height='auto';busy=false;send.disabled=false;
  aw.kaart.innerHTML='';item(aw.kaart,aw.titel,'Jouw wijziging: '+text.slice(0,160));var ka=actions(aw.kaart);
  var stuur=function(soort,label){ka.remove&&ka.remove();aw.kaart.innerHTML='';item(aw.kaart,aw.titel,'Jouw wijziging: '+text.slice(0,120)+' · '+label);startVoortgang(aw.titel,label,aw.project);act({actie:'antwoord',key:aw.key,tekst:(soort==='af'?'Wijzig en rond af: ':'Wijzig, nieuw voorstel: ')+text})};
  button(ka,'Afronden',function(){stuur('af','wordt doorgevoerd en afgerond')},true);button(ka,'Nieuw voorstel',function(){stuur('nieuw','nieuwe versie komt hier terug')});input.focus();return}
 /* Henkjan 2 dec 2026: "Het moet werken als gewone AI assistent chat": een open vraag kaapt het chatveld niet meer; de assistent ziet de vraag en beslist of je bericht er een antwoord op is */
 if(!reply&&!pendingBeeld){var fc=focusVoor();input.value='';input.style.height='auto';bubble(text,'jij',null,fc.selecties).scrollIntoView?.({block:'end'});aanwijs?.wis();if(onoContext){onoContext=null;if(typeof updateOnoContext==='function')updateOnoContext()}try{var antwoord=await praatMet(text,fc);if(antwoord?.fout&&!antwoord.tekst&&!antwoord.taken.length&&!antwoord.bijgewerkt){if(!input.value)input.value=text;aanwijs?.herstel(fc.selecties)}}finally{busy=false;send.disabled=false;input.focus()}return}
 // Henkjan 1 dec 2026: "meteen tekst weghalen en de ono teruggeven": veld meteen leeg, bericht meteen zichtbaar, daarna snel volgen
 input.value='';input.style.height='auto';var fc=focusVoor();var direct=bubble(text,'jij',pendingBeeld,fc.selecties);if(direct.classList)direct.classList.add('direct');direct.scrollIntoView?.({block:'end'});snelVolgen();
 try{var lt=nieuweOpdracht||onoContext||heeftSelectie?null:lopendeTaak();var x=await raw({doe:JSON.stringify({coach:{actie:'bericht',focus:fc,tekst:onoContext&&!reply?('OnO '+onoContext.ref+' · '+String(onoContext.titel||onoContext.wat).slice(0,120)+' '+text).slice(0,800):text,project:reply?selected:onoContext?.project||selected,vervolg:reply,...(lt?{bij:lt.id}:{}),...(pendingBeeld?{beeld:pendingBeeld}:{})}})},60000);pendingBeeld='';nieuweOpdracht=false;aanwijs?.wis();
  if(x.aanwijzing){input.value='';input.style.height='auto';mode='gesprek';try{await refresh()}catch(_){}render();C.querySelector('[data-task-receipt="'+x.taak+'"]')?.scrollIntoView?.({block:'start'});meld(x.bericht);return}
  if(x.stand)S=Object.assign(S,x.stand);if(x.taak){mode='gesprek';direct.remove?.();if(S.berichten.some(m=>m.taak===x.taak&&m.rol==='jij'))render();else{showReceipt(C,S.opdrachten?.[x.taak]||{id:x.taak,status:'wacht',plan:x.plan,fix:x.fix},text);refresh().then(function(){C.querySelector('[data-task-receipt="'+x.taak+'"]')?.scrollIntoView?.({block:'start'})}).catch(function(){})}C.querySelector('[data-task-receipt="'+x.taak+'"]')?.scrollIntoView?.({block:'start'})}else bubble(x.bericht);if(!input.value)input.value='';reply='';input.placeholder='';input.focus();meld(x.taak?(x.fix?'Ik los het meteen op. De stappen verschijnen hier.':'Opgepakt. Het plan en de stappen verschijnen hier zodra ze er zijn.'):'')}
 catch(x){direct.remove?.();if(!input.value)input.value=text;meld(x.fout||'Je vraag kon niet worden opgeslagen.')}finally{busy=false;send.disabled=false}
};
D.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){mode=b.dataset.mode;if(mode==='facilitair'){selected='';pick()}skip.clear();say('');render();if(mode==='gesprek')D.getElementById('message').focus();rememberUx('weergave',{weergave:mode})}});
D.querySelectorAll('[data-project-pill]').forEach(function(b){b.onclick=function(){var id=b.dataset.projectPill;kiesDicht();faseSel.clear();projSel=new Set();gesprek.forEach(function(x){delete x.ook});if(id==='__archief'){mode='archief';distProject='';pick();render();return}
 // Henkjan 2 dec 2026: Regie → Health of Opgeruimd plus een projectpill toont dat project; nog een tik op dezelfde pill = alle projecten
 if(selected==='dashboard'&&(regieSub==='health'||regieSub==='opgeruimd')&&id!=='dashboard'&&!faseSel.size){distProject=distProject===id?'':id;mode='gesprek';pick();render();try{window.scrollTo(0,0)}catch(_){}return}
 // Henkjan 2 dec 2026: twee pills tegelijk: Distributie plus een project toont de distributie van dat project (volgorde maakt niet uit)
 var zaak=function(x){var pr=project(x);return !!pr&&pr.rol!=='facilitair'&&x!=='distributie'&&x!=='omzet'};var kaartPill=function(x){return x==='distributie'||x==='omzet'};
 if(kaartPill(selected)&&mode!=='archief'&&zaak(id)){distProject=distProject===id?'':id;mode='gesprek';pick();render();return}
 if(kaartPill(id)&&selected!==id&&zaak(selected)){distProject=selected;selected=id;regieSub='';toonHistorie=false;onoContext=null;updateOnoContext();mode='gesprek';reply='';skip.clear();pick();render();return}
 if(kaartPill(id)&&selected===id&&distProject){distProject='';pick();render();return}
 distProject='';regieSub='';
 selected=(id===selected&&mode!=='archief')?'':id;toonHistorie=false;onoContext=null; // geen Alles-pill meer (Henkjan 1 dec 2026): tik op de gekozen pill = terug naar het overzicht van alles
 updateOnoContext();onoScope='';onoPeriode='';mode='gesprek'; // één scherm: overzicht met chat eronder (Henkjan 1 dec 2026)
 reply='';skip.clear();doeloDraft={outputFactor:1,lekFactor:1};pick();render();rememberUx('projectkeuze',{weergave:mode})}});
D.querySelectorAll('[data-regie-pill]').forEach(function(b){b.onclick=function(){var k=b.dataset.regiePill;kiesDicht();regieSub=regieSub===k?'':k;distProject='';selected='dashboard';if(faseSel.clear)faseSel.clear();projSel=new Set();mode='gesprek';pick();render();try{window.scrollTo(0,0)}catch(_){}}}); // Henkjan 2 dec 2026: "als ik regie aanklik krijg ik administratie . health en misschien nog wat meer pills"
D.querySelectorAll('[data-fase-pill]').forEach(function(b){b.onclick=function(){kiesFase(b.dataset.fasePill)}});
var memBtn=D.getElementById('memory');if(memBtn)memBtn.onclick=function(){mode='geheugen';render()};
var picker=D.getElementById('project-picker'),box=D.getElementById('project-list'),typed='',typedAt=0;
function close(){box.hidden=true;picker.setAttribute('aria-expanded','false')}
function openPicker(){box.hidden=false;picker.setAttribute('aria-expanded','true');(box.querySelector('[aria-selected=true]')||box.querySelector('button')).focus()}
picker.onclick=function(){if(box.hidden)openPicker();else close()};
picker.onkeydown=function(e){if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();openPicker();if(e.key==='End')Array.from(box.querySelectorAll('button')).at(-1).focus();if(e.key==='Home')box.querySelector('button').focus()}if(e.key==='Escape')close()};
box.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(b.dataset.link){close();openUrl(b.dataset.link,'_blank','noopener');return}selected=b.dataset.project;faseSel.clear();projSel=new Set();onoContext=null;updateOnoContext();onoScope='';onoPeriode='';if(mode==='facilitair'&&selected)mode='project';reply='';skip.clear();doeloDraft={outputFactor:1,lekFactor:1};close();pick();picker.focus();render();rememberUx('projectkeuze',{weergave:mode})}});
box.onkeydown=function(e){var opts=Array.from(box.querySelectorAll('button')),i=opts.indexOf(D.activeElement);if(e.key==='Escape'){e.preventDefault();close();picker.focus()}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();opts[(i+(e.key==='ArrowDown'?1:opts.length-1))%opts.length].focus()}if(e.key==='Home'||e.key==='End'){e.preventDefault();opts[e.key==='Home'?0:opts.length-1].focus()}if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key!==' '){typed=Date.now()-typedAt>700?e.key:typed+e.key;typedAt=Date.now();var found=opts.find(function(x){return x.textContent.trim().toLocaleLowerCase('nl').startsWith(typed.toLocaleLowerCase('nl'))});if(found){e.preventDefault();found.focus()}}};
box.onfocusout=function(e){if(!box.contains(e.relatedTarget)&&e.relatedTarget!==picker)close()};
D.addEventListener('click',function(e){if(!e.target.closest('.picker'))close()});
C.addEventListener('click',async function(e){
 const rijKnop=e.target.closest('[data-rij-control]');if(rijKnop){const card=rijKnop.closest('.output-card'),paneel=card.querySelector('.ono-rij');paneel.open=true;(card.querySelector('[data-output-action]')||paneel.querySelector('summary'))?.focus();return}
 const periodButton=e.target.closest('[data-ono-periode]');if(periodButton){onoPeriode=periodButton.dataset.onoPeriode;render();C.querySelector('[data-ono-periode="'+onoPeriode+'"]')?.focus();return}
 const steer=e.target.closest('[data-ono]');if(steer){if(steer.dataset.ono==='vragen'){mode='beslis';render();return}openOnoVoorstel(steer);return}
 var outputButton=e.target.closest('[data-output-action]');if(outputButton){var card=outputButton.closest('.output-card'),form=card.querySelector('form'),key=card.dataset.outputProject+'|'+card.dataset.outputRef,wens=outputButton.dataset.outputAction;if(wens==='commentaar'){if(card.querySelector('.ono-rij'))card.querySelector('.ono-rij').open=true;form.hidden=false;outputDrafts[key]={tekst:form.querySelector('textarea').value};form.querySelector('textarea').focus();return}if(wens==='sluiten'){form.hidden=true;delete outputDrafts[key];return}if(outputButton.getAttribute('aria-pressed')==='true')return;return sendOutput(card,wens)}
 var vAnt=e.target.closest('[data-vandaag-antwoord]');if(vAnt){act({actie:'antwoord',key:vAnt.dataset.key,tekst:vAnt.dataset.vandaagAntwoord});return}
 var vLater=e.target.closest('[data-vandaag-later]');if(vLater){act({actie:'parkeer',key:vLater.dataset.vandaagLater,uren:24});return}
 var choice=e.target.closest('[data-doelo-project]');if(choice){selected=choice.dataset.doeloProject;onoPeriode='';mode='project';doeloDraft={outputFactor:1,lekFactor:1};pick();render();rememberUx('projectkeuze',{weergave:'doelo'});return}
 var b=e.target.closest('[data-doelo-action]');if(!b)return;var kind=b.dataset.doeloAction,r=findRow(selected);if(!r)return;
 if(b.dataset.tempoWerk){
  const kind=b.dataset.tempoWerk,box=b.closest('.tempo-control');
  box.querySelector('.tempo-feedback').textContent='Je tempokeuze wordt opgeslagen…';
  const result=await act({actie:'tempo',project:r.id,doelversie:r.doel.versie,werk:kind,factor:Number(b.dataset.tempoFactor)});
  const panel=C.querySelector('[data-tempo-panel="'+kind+'"]');
  if(panel)panel.querySelector('.tempo-feedback').textContent=result?'Je keuze is ontvangen.':status.textContent;
  return;
 }
 if(kind==='output'||kind==='lekken'){var key=kind==='output'?'outputFactor':'lekFactor';doeloDraft[key]=doeloDraft[key]===2?1:2;render();C.querySelector('[data-doelo-action="'+kind+'"]').focus();rememberUx('bijsturing-proef',{doelversie:r.doel.versie,planVersie:r.regie?.dagplan?.versie||null,outputFactor:doeloDraft.outputFactor,lekFactor:doeloDraft.lekFactor});return}
 if(kind==='doelen'){mode='doelen';render();return}
 if(kind==='meting'){if(r.voorstel&&r.actie?.soort==='review'){mode='doelen';render();return}return await queueSteering(r,r.actie?.soort||'forecast');}
 if(kind==='plannen'){
  act({actie:'bericht',project:r.id,doelversie:r.doel.versie,tekst:('Plan de bestaande uitvoering voor '+r.naam+'. Gebruik projectregie actie dagplan met de huidige doelversie, echte start/eindtijden in Curaçao, eigenaar, output of lek, afhankelijkheden, benodigde capaciteit/kosten, verwachte resultaatbijdrage en volgend meetmoment. Onbekende tijden blijven onbekend. Bestaande rondes en mandaten behouden; geen dubbele taak, cron of campagne. Lees het centrale sturing-protocol. Doelversie '+r.doel.versie+'.').slice(0,800)});return;
 }
 if(kind==='bijsturen')act({actie:'bericht',project:r.id,doelversie:r.doel.versie,bijsturing:{...doeloDraft,planVersie:r.regie?.dagplan?.versie||null},tekst:('Bijsturing voor '+r.naam+': '+(doeloDraft.outputFactor===2?'output verdubbelen; ':'')+(doeloDraft.lekFactor===2?'doorlooptijd van het relevante lekherstel halveren; ':'')+'maak dit binnen bestaande rondes concreet en uitvoerbaar. Behoud outcome '+r.doel.waarde+' '+r.doel.eenheid+' op '+r.doel.datum+'. Toets eerst bewijs, capaciteit, afhankelijkheden en bestaande budgetruimte; vraag alleen een echte nieuwe bevoegdheid of afweging. Geen automatische budgetverhoging of nieuwe campagne. Bewaar oude verwachting en plan, voorgestelde inzet, kosten/tijd, bewijs en nameting via projectregie. Doelversie '+r.doel.versie+'.').slice(0,800)});
});
C.addEventListener('input',function(e){var card=e.target.closest('.output-card');if(card&&e.target.tagName==='TEXTAREA')outputDrafts[card.dataset.outputProject+'|'+card.dataset.outputRef]={tekst:e.target.value}});
C.addEventListener('submit',async function(e){var measurement=e.target.closest('[data-capacity-measurement]');if(!measurement)return;e.preventDefault();try{await write1({voorraad:capacityMeasurementPayload(new FormData(measurement),S.capaciteit?.capacityEngine)});}catch(err){statusMelder()(err.message||'De gebruiksmeting kon niet worden opgeslagen.')}});
C.addEventListener('submit',async function(e){var form=e.target.closest('.output-comment');if(!form)return;e.preventDefault();var card=form.closest('.output-card'),tekst=form.querySelector('textarea').value.trim();if(tekst)await sendOutput(card,'commentaar',tekst)});
let readingTempo=false;
async function followTempo(){
 const project=selected,prior=S.geheugen.tempo?.[project];
 if(D.hidden||busy||readingTempo||!prior||prior.uitvoering?.status==='klaar'||!C.querySelector('[data-tempo-panel]'))return;
 readingTempo=true;
 try{
  const r=await fetch('/api/mm/dashboard?vorm=tempostatus&project='+encodeURIComponent(project),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
  const t=(await responseJson(r)).tempo;
  if(project!==selected||busy||S.geheugen.tempo?.[project]!==prior||!t||JSON.stringify(t)===JSON.stringify(prior))return;
  S.geheugen.tempo[project]=t;
  for(const panel of C.querySelectorAll('[data-tempo-panel]'))panel.outerHTML=doeloHtml(S,{project,tempoPanel:panel.dataset.tempoPanel});
 }catch{}finally{readingTempo=false}
}
if(typeof window!=='undefined')window.setInterval(()=>Promise.all([followOutput(),followTempo(),followTasks()]),60000);
// Live voortgang (Henkjan 1 dec 2026): lopende opdrachten in de chat elke 8 seconden bijwerken, de projectstand elke 30 seconden
// Snel volgen na versturen: 90 s lang elke 1,5 s de opdracht lezen, daarna elke 8 s (Henkjan 1 dec 2026: "ik wil meteen resultaat zien")
var snelTot=0;function snelVolgen(){snelTot=Date.now()+90000}
if(typeof window!=='undefined'){window.setInterval(()=>{if(mode==='gesprek'&&Date.now()<snelTot)followTasks()},1500);window.setInterval(()=>{if(mode==='gesprek'&&Date.now()>=snelTot)followTasks()},8000);window.setInterval(()=>{if(mode==='gesprek'&&!busy&&!D.hidden&&!(D.activeElement&&D.activeElement.id==='message'&&D.activeElement.value))refresh().catch(()=>0)},30000)}
var refBtn=D.getElementById('refresh');if(refBtn)refBtn.onclick=async function(){var meld=statusMelder();meld('Ik haal de actuele stand op…');try{await refresh();if(selected==='dashboard'&&regieSub==='instructies')await instructieLaden(instructieView.week);meld('Bijgewerkt.')}catch(e){meld(e.message)}};
D.getElementById('message').addEventListener('input',function(){this.style.height='auto';this.style.height=Math.min(120,this.scrollHeight)+'px'});
// Henkjan 1 dec 2026: "Zorg dat Chatbalk werkt on enter net als bij claude" en "ik zie als chat aan het werk is in de enterknop en dat ik ook kan stoppen".
D.getElementById('message').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();var f=D.getElementById('compose');if(f&&typeof f.requestSubmit==='function')f.requestSubmit();else if(f&&f.onsubmit)f.onsubmit({preventDefault:function(){}})}});
// alleen een opdracht die in dit gesprek gegeven is (2 dec 2026: op een verse pagina stond de stopknop al, door elke taak die net een hartslag gaf; een tik had die gestopt)
function werkendeTaak(){var ids={};gesprek.forEach(function(g){(g.taken||[]).forEach(function(id){ids[id]=1});if(g.taak)ids[g.taak]=1});return Object.values(S.opdrachten||{}).find(function(t){return t&&(ids[t.id]||Date.parse(t.aangemaakt||0)>=chatStart)&&['wacht','bezig'].indexOf(t.status)>=0&&(!selected||groep(selected).indexOf(t.project)>=0)})||null}
function verstuurKnop(){var k=D.querySelector('.composebox .send');if(!k||!k.setAttribute)return;var t=werkendeTaak(),m=D.getElementById('message'),leeg=!m||!m.value.trim();var bx=m&&m.closest&&m.closest('.composebox');if(bx&&bx.classList)bx.classList.toggle('typt',!!(m&&m.value)&&!spraak);
 if(t&&leeg){k.textContent='■';k.setAttribute('aria-label','Stop de opdracht');k.title='Bezig · tik om te stoppen';k.dataset.stop=t.id;if(k.classList)k.classList.add('werkt')}else{k.textContent='↑';k.setAttribute('aria-label','Verstuur');k.title='Verstuur';if(k.dataset)delete k.dataset.stop;if(k.classList)k.classList.remove('werkt')}}
(function(){var k=D.querySelector('.composebox .send'),m=D.getElementById('message');if(!k||!k.addEventListener)return;
 k.addEventListener('click',function(e){if(k.dataset&&k.dataset.stop){e.preventDefault();var meld=statusMelder(),id=k.dataset.stop;write({weg:[id]}).then(function(){meld('Gestopt.');if(S.opdrachten&&S.opdrachten[id])S.opdrachten[id].status='weg';verstuurKnop()})}});
 // Henkjan 2 dec 2026: "zet alleen cursor erin en als ik start met typen verdwijnt opname icoontje": geen voorbeeldtekst, cursor staat erin, microfoon weg zodra er tekst staat (behalve tijdens inspreken).
 if(m&&m.addEventListener){m.addEventListener('input',verstuurKnop);try{m.focus({preventScroll:true})}catch(e){}}
 if(typeof window!=='undefined'&&window.setInterval)window.setInterval(verstuurKnop,2000);verstuurKnop()})();
D.addEventListener('visibilitychange',function(){if(!D.hidden&&Date.now()-Date.parse(S.gemaakt)>300000){var meld=statusMelder();refresh().catch(function(){meld('De stand kon niet worden bijgewerkt. Probeer Stand bijwerken.')})}});
pick();render();if(S.melding)say(S.melding);
const target=query?.get('taak');
if(mode==='gesprek'&&/^[a-z0-9]{4,16}$/.test(target||'')){
 const targetScope=statusScope();
 const scroll=box=>box?.scrollIntoView?.({block:'start'});
 const old=C.querySelector('[data-task-receipt="'+target+'"]');
 if(old)scroll(old);else fetch('/api/mm/dashboard?vorm=opdrachtstatus&ids='+target,{credentials:'same-origin'}).then(responseJson).then(x=>{
  if(mode!=='gesprek'||statusScope()!==targetScope)return;
  const task=x.opdrachten?.[target];if(!task)return;
  bubble(task.vraag,'jij');const box=showReceipt(C,task,task.vraag);
  if(task.status==='klaar')button(actions(box),'Reageren',function(){reply=target;D.getElementById('message').focus()});scroll(box);
 }).catch(()=>say('Deze opdracht kon niet worden opgehaald.',targetScope));
}
}
