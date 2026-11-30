import { krantenStijl } from './kranten-stijl.js';
import { krantenFotos } from './kranten-fotos.js';

export const nieuwsPagina=String.raw`<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>Mijn kranten · Hnkjn</title>
<style>
${krantenStijl}
.head,.bar,.foot,.dialogfoot,.actions,.pref-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.head{margin-bottom:22px;padding-bottom:12px;border-bottom:1px solid var(--ink)}
.navigation{margin:12px 0 20px}
#savedList,#sharedList,#list{list-style:none;padding:0;margin:20px 0 0}
.settings-close,.vote,.topic-vote{display:inline-grid;place-items:center;width:44px;height:44px;flex:none;border:1px solid var(--ink);border-radius:50%}
.vote[aria-pressed=true],.topic-vote[aria-pressed=true]{background:var(--ink);color:var(--paper)}
svg{display:block;width:20px;height:20px;flex:none}
.search{display:flex;align-items:center;gap:10px;border:1px solid var(--ink);border-radius:28px;padding:0 16px}
.search input{width:100%;height:48px;border:0;outline:0;background:transparent}
.search:focus-within{outline:2px solid var(--ink);outline-offset:3px}
.search input:focus-visible{outline:none}
.reading-tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,220px);gap:8px}
.paper-picker{min-height:48px;width:100%;border:1px solid var(--ink);border-radius:24px;padding:8px 14px;background:var(--paper);color:var(--ink);font:inherit}
#interests,#focusbar,#fresh,#versions{margin-top:12px}
#pillList,.extra-filters,#versions,#focusbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.extra-filters{margin-top:8px}
.filter-pill,.sourcechoice,.filter-more{max-width:100%;overflow-wrap:anywhere}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:4px 16px;padding:16px 0;border-bottom:1px solid var(--ink)}
.row:first-child{border-top:1px solid var(--ink)}
.row>div:first-child{display:contents}
.row .title,.row .deck{grid-column:1/-1;text-align:left;overflow-wrap:anywhere}
.row .meta{grid-column:1;align-self:center;overflow-wrap:anywhere}
.row .actions{grid-column:2;gap:8px}
#empty,#savedEmpty,#sharedStatus:not(:empty){padding:18px 0}
#feedEnd{min-height:1px}
.foot{min-height:48px;flex-wrap:wrap;margin-top:12px}
.und,#retryAna,.settings-link{text-decoration:underline;text-underline-offset:4px}
dialog{color:var(--ink);width:min(752px,calc(100% - 32px));max-height:calc(100dvh - 48px);margin:auto;padding:0;border:1px solid var(--ink);border-radius:16px;background:var(--paper);overflow:hidden}
dialog[open]{display:flex;flex-direction:column}
dialog::backdrop{background:var(--paper)}
html:has(dialog[open]){overflow:hidden;scrollbar-gutter:stable}
.bar,.dialogfoot{flex:none;padding:12px 20px}
.bar{border-bottom:1px solid var(--ink);flex-wrap:wrap}
.dialogfoot{border-top:1px solid var(--ink);flex-wrap:wrap}
.scroll{padding:18px 20px;min-height:0;overflow:auto;overscroll-behavior:contain}
.scroll h2{margin:2px 0 8px}
.scroll h3{margin:16px 0 4px}
.analysis-part{margin:10px 0 14px}
.basis,.scroll details{margin-top:12px}
.readertext{white-space:pre-line;overflow-wrap:anywhere}
.back,.original,.settings-link,summary{min-height:44px;display:inline-flex;align-items:center;cursor:pointer}
details>summary{display:list-item;padding:8px 0}
#readerTitle{font-weight:700;overflow-wrap:anywhere}
.reader-original{margin:20px 0 26px}
.reader-original figure{margin:0 0 20px}
.reader-original img{display:block;width:100%;max-height:440px;object-fit:contain}
.reader-original figcaption{margin-top:8px}
.readertext{line-height:1.75}
.readertext p+p{margin-top:16px}
#sourceScope{font-weight:600;margin-bottom:8px}
#sourceNotice:not([hidden]){margin-top:12px}
.source-entry{margin-top:12px}
#originalForm{display:grid;gap:12px;margin-top:12px}
#originalForm label{display:grid;gap:5px}
#originalForm .choice{justify-self:start}
.share-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:8px;max-height:370px;overflow:auto;margin:8px 0}
.share-gallery figure{margin:0}
.share-gallery img{display:block;width:100%;max-height:240px;object-fit:contain}
.share-gallery figcaption{margin-top:4px}
.reader-analysis{border-top:1px solid var(--ink);padding-top:18px}
.scroll .reader-analysis h3{margin-top:0}
#summary:empty,.basis:empty{display:none}
.prefs-content>details{border-bottom:1px solid var(--ink);padding:4px 0 10px}
.prefs-content details[open]>summary{margin-bottom:4px}
.pref-row{padding:2px 0}
.pref-row .actions{gap:4px}
.sources{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:6px 16px;margin:8px 0}
.sources label{display:flex;align-items:center;gap:7px}
input[type=range]{display:block;width:100%;margin:8px 0}
#mixCaption{margin-left:8px}
.settings-link{width:fit-content}
#shareBox{margin:16px 0}
#shareBox #shareTitle{margin:0 0 8px}
#shareBox .share-field{display:grid;gap:4px;margin:10px 0}
#shareBox .permission{display:flex;align-items:flex-start;gap:8px}
#shareBox .permission input{flex:none;margin-top:7px}
#shareBox .action-row,#makeShare{margin-top:12px}
#shareFormStatus:empty,#shareFeedback:empty{display:none}
#shareFormStatus,#shareFeedback{margin-top:10px}
#sharedList li{border-bottom:1px solid var(--ink);padding:14px 0}
#sharedList li:first-child{border-top:1px solid var(--ink)}
#sharedList .action-row,#sharedMore{margin-top:10px}
@media(max-width:520px){
  dialog{inset:0;width:100%;max-height:100dvh;height:100dvh;border:0;border-radius:0}
  .bar,.dialogfoot,.scroll{padding-inline:16px}
  .dialogfoot{padding-bottom:max(12px,env(safe-area-inset-bottom))}
  .head{margin-bottom:16px}.row{padding:12px 0;column-gap:8px}
  .reading-tools{grid-template-columns:1fr}
}
</style></head><body><main class="wrap">
<header class="head"><a class="brand" href="/dashboard">Hnkjn</a><button class="choice" id="settingsBtn" aria-haspopup="dialog">Instellingen</button></header>
<h1>Mijn kranten</h1>
<nav class="navigation action-row" aria-label="Mijn kranten">
  <button type="button" class="pill" id="overviewNav" aria-controls="overview" aria-pressed="true">Overzicht</button>
  <button type="button" class="pill" id="savedNav" aria-controls="savedPanel" aria-pressed="false">Leeslijst</button>
  <button type="button" class="pill" id="sharedNav" aria-controls="sharedPanel" aria-pressed="false">Gedeeld</button>
</nav>
<section id="overview">
<div class="reading-tools">
  <div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg><input type="search" id="q" maxlength="80" placeholder="Zoek in je kranten" aria-label="Zoek in je kranten" autocomplete="off"></div>
  <select class="paper-picker" id="paperPicker" aria-label="Krant kiezen"><option value="">Alle kranten</option></select>
</div>
<section id="interests" hidden aria-label="Mijn interesses"><div id="pillList"></div><div id="extraFilters" class="extra-filters" hidden></div></section><div id="focusbar" hidden><button id="pin" class="pill pin" hidden></button> <button id="unpin" class="pill" hidden></button></div><button id="fresh" class="pill" hidden>Nieuwe koppen tonen</button>
<ul id="list" aria-label="Artikelen"></ul><p id="empty" role="status">Koppen ophalen…</p><div id="feedEnd" aria-hidden="true"></div><footer class="foot"><div class="note"><span id="notice" role="status"></span> <button id="undo" class="und" hidden>Ongedaan maken</button></div><button id="more" class="more pill" hidden>Meer koppen ⌄</button></footer></section><section id="savedPanel" hidden aria-label="Leeslijst"><ul id="savedList"></ul><p id="savedEmpty">Artikelen die je een plus geeft, vind je hier terug.</p></section>
<section id="sharedPanel" hidden aria-label="Gedeelde artikelen">
  <p id="sharedStatus" role="status"></p>
  <ul id="sharedList"></ul>
  <button type="button" class="choice" id="sharedMore" hidden>Meer gedeelde artikelen</button>
</section></main>
<dialog id="preferences" aria-labelledby="settingsTitle"><header class="bar"><h2 id="settingsTitle">Instellingen</h2><button class="settings-close" id="settingsClose" aria-label="Instellingen sluiten">×</button></header><div class="scroll prefs-content">
<details id="editTopics"><summary>Mijn interesses</summary><div id="editPills"></div></details>
<details open><summary>Bronnen</summary><div class="sources" id="sourceChecks"></div><p class="quiet" id="statusSources"></p><button class="settings-link" id="extOpties" hidden>Abonnementen koppelen</button><a class="settings-link" href="https://www.nrc.nl/thenewyorktimes" target="_blank" rel="noopener noreferrer">NYT-toegang via NRC ↗</a><a class="settings-link" href="https://amigoe.com/kranten" target="_blank" rel="noopener noreferrer">Digitale krant van Amigoe ↗</a><details><summary>YouTube-abonnementen</summary><button class="pill" id="ytSetup">Mijn kanalen bijwerken</button><p class="quiet">Klik op de krantenknop in Chrome zodra je kanaallijst openstaat.</p></details><details id="extInstall"><summary>Chrome-extensie</summary><a href="/mijn-kranten/Mijn-kranten.zip" download>Download de extensie</a><p class="quiet">Pak de map uit. Open chrome://extensions, zet Ontwikkelaarsmodus aan en kies ‘Uitgepakte extensie laden’.</p></details></details>
<details><summary>Verrassing <span id="mixCaption">20%</span></summary><label class="quiet" for="mix">Aandeel verhalen buiten je voorkeuren</label><input type="range" id="mix" min="0" max="100" step="5" value="20"><output id="percent"></output></details>
</div></dialog><dialog id="reader" aria-labelledby="readerTitle">
<header class="bar">
  <button class="back" id="back" autofocus>← Overzicht</button>
  <div class="action-row">
    <a class="original" id="original" target="_blank" rel="noopener noreferrer">Origineel ↗</a>
    <button type="button" class="choice primary" id="shareToggle" aria-expanded="false" aria-controls="shareBox">Stuur door</button>
  </div>
</header>
<article class="scroll" id="sbody">
  <div id="readerMeta" class="meta"></div><h2 id="readerTitle"></h2><div id="versions" hidden></div>
  <section class="panel" id="shareBox" aria-labelledby="shareTitle" hidden>
    <h3 id="shareTitle" tabindex="-1">Artikel doorsturen</h3>
    <form id="shareForm" novalidate>
      <div id="sharePhotos" hidden>
        <label class="permission"><input id="sharePhotosOn" type="checkbox" checked> Foto’s meesturen</label>
        <div class="share-gallery" id="shareGallery"></div>
      </div>
      <label class="share-field">Volledige originele artikeltekst<textarea class="field" id="shareText" rows="7" aria-describedby="shareTextHelp" required></textarea></label>
      <p id="shareTextHelp" role="status">Plak de volledige tekst uit het origineel.</p>
      <label class="share-field">Bericht voor de ontvanger (optioneel)<textarea class="field" id="shareNote" rows="2" maxlength="1200" placeholder="Wat vind jij hiervan?"></textarea></label>
      <label class="permission"><input id="sharePermission" type="checkbox" required> <span id="sharePermissionLabel">Ik heb de volledige tekst en mag die delen.</span></label>
      <button class="choice primary" type="submit" id="makeShare">Maak deellink</button>
      <p id="shareFormStatus" role="status"></p>
    </form>
    <div id="shareResult" hidden>
      <p>Iedereen met de link kan lezen en reageren.</p>
      <label class="share-field">Deellink<input class="field" id="shareLink" type="url" readonly></label>
      <div class="action-row">
        <button type="button" class="choice primary" id="copyShare">Kopieer link</button>
        <button type="button" class="choice" id="sendShare" hidden>Delen…</button>
        <a class="choice" id="openShare" target="_blank" rel="noopener noreferrer">Bekijk pagina ↗</a>
      </div>
      <p id="shareFeedback" role="status"></p>
    </div>
  </section>
  <section class="reader-original" aria-label="Origineel artikel">
    <div id="readerFigure" hidden></div>
    <p id="sourceScope" hidden></p><div id="sourceBody" class="readertext"></div>
    <p id="sourceNotice" role="status" hidden></p>
    <div class="source-entry" id="sourceEntry" hidden>
      <button type="button" class="choice" id="originalToggle" aria-controls="originalForm" aria-expanded="false">Origineel toevoegen</button>
      <form class="panel" id="originalForm" hidden>
        <label>Originele artikeltekst<textarea class="field" id="originalText" rows="7" placeholder="Plak het hele artikel uit de krant" required></textarea></label>
        <label>Fotolinks (optioneel)<textarea class="field" id="originalPhotos" rows="2" placeholder="Eén link per regel"></textarea></label>
        <button class="choice primary" type="submit">Gebruik en analyseer</button>
        <p id="originalStatus" role="status" hidden></p>
      </form>
    </div>
  </section>
  <section class="reader-analysis" aria-labelledby="analysisTitle">
    <h3 id="analysisTitle">Analyse</h3><p id="summary"></p><div id="analysis" aria-live="polite"></div>
    <button id="retryAna" hidden>Analyse opnieuw ophalen</button><p id="basis" class="basis"></p>
  </section>
</article>
<footer class="dialogfoot"><span>Wat vond je?</span><div class="actions"><button class="choice" id="good" aria-pressed="false">+ Goed</button><button class="choice" id="bad" aria-pressed="false">− Slecht</button></div></footer>
</dialog>
<script>
'use strict';
const krantenFotos=${krantenFotos.toString()};
const $=id=>document.getElementById(id), papers={ad:'AD',vk:'de Volkskrant',tg:'De Telegraaf',nrc:'NRC',tr:'Trouw',par:'Het Parool',nyt:'The New York Times',yahoo:'Yahoo Finance',zh:'ZeroHedge',cnn:'CNN',guardian:'The Guardian',cwnu:'Curaçao.nu',antdag:'Antilliaans Dagblad',amigoe:'Amigoe',yt:'YouTube-abonnementen'}, newSources=['nyt','yahoo','zh','cnn','yt'], defaultSources=['ad','vk','tg','nrc','tr',...newSources,'guardian','cwnu','antdag','amigoe'];
const paperKeys=Object.keys(papers);
const requestedPaper=new URLSearchParams(location.search).get('krant');
const paperKey=requestedPaper==='parool'?'par':requestedPaper;
const sourceEdition=paperKey!=='yt'&&Object.hasOwn(papers,paperKey)?paperKey:'';
const picker=$('paperPicker');
for(const key of paperKeys)if(key!=='yt')picker.add(new Option(papers[key],key));
picker.value=sourceEdition;
picker.onchange=()=>{
  const key=picker.value;
  location.assign(key?'/news?krant='+encodeURIComponent(key==='par'?'parool':key):'/news');
};
if(sourceEdition){
  $('q').placeholder='Zoek bij '+papers[sourceEdition];
  $('q').setAttribute('aria-label',$('q').placeholder);
}
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const storeKey='hnkjn.news.v1', feedKey='hnkjn.news.feeds.v1', insightKey='hnkjn.news.analysis.v1', day=86400000;
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function save(k,val){
  const data=JSON.stringify(val);
  try{localStorage.setItem(k,data);return true}catch{
    if(k===storeKey)try{localStorage.removeItem(feedKey);localStorage.removeItem(insightKey);localStorage.setItem(k,data);return true}catch{}
    return false;
  }
}
const state=Object.assign({sources:defaultSources,mix:20,focus:null,votes:{},ratings:{},opens:{}},read(storeKey,{}));
state.sources=Array.isArray(state.sources)?state.sources.filter(k=>Object.hasOwn(papers,k)):defaultSources;
if(!state.bronVersie||state.bronVersie<2){state.sources=[...new Set([...state.sources,...newSources])];state.bronVersie=2;save(storeKey,state)}
if(state.bronVersie===2){state.sources=[...new Set([...state.sources,'guardian','cwnu','antdag','amigoe'])];state.bronVersie=3;save(storeKey,state)}
if(state.bronVersie===4&&state.sources.at(-1)==='par'){
  // The previous migration appended Parool. Explicit choices were saved in picker order.
  const laterPapers=paperKeys.slice(paperKeys.indexOf('par')+1);
  if(state.sources.some(key=>laterPapers.includes(key)))state.sources=state.sources.filter(key=>key!=='par');
}
if(state.bronVersie<5){state.bronVersie=5;save(storeKey,state)}
const activeSources=()=>sourceEdition?[sourceEdition]:state.sources;
const insights=read(insightKey,{}); const pending=new Map(); let feed=read(feedKey,{}),waiting=null,failed=[],loading=false,shown=12,order=[],frozen=[],opened=null,undoAction=null,preTimer,preCount=0,preSeen=new Set(),scheduleTimer,focusTimer;
const confirmationMs=1100, pendingHides=new Map();
let gradeTimer,refreshAfterReader=false,view='overview';
const viewScroll={overview:0,saved:0,shared:0};
function voteMark(value,selected){
  return (value===1?'+':'−')+(value===selected?'1':'');
}
const fold=s=>String(s||'').replace(/\s+/g,' ').trim();
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function button(cls,txt,click){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',click);return b}
function safeUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'?u.href:''}catch{return ''}}
function shortened(s,limit){s=fold(s);if(s.length<=limit)return s;const t=s.slice(0,limit).replace(/\s+\S*$/,'').trim();return t.replace(/[,;:–-]$/,'')+'…'}
const intros=new Map(), fetchingIntros=new Set(), introTimes=new Map();
function fetchIntros(){
  if(view!=='overview'||document.hidden||opened)return;
  for(const {a} of order.slice(0,shown)){
    if(fetchingIntros.size>=3)break;
    if(a.source==='yt'||a.intro||a.body||cached(a)||intros.has(a.id)||fetchingIntros.has(a.id)||Date.now()-(introTimes.get(a.id)||0)<600000)continue;
    fetchingIntros.add(a.id);introTimes.set(a.id,Date.now());
    fetch('/news?'+new URLSearchParams({feed:a.source,intro:a.id}),{signal:AbortSignal.timeout(18000)}).then(async r=>{
      if(!r.ok)return;const {kort}=await r.json();if(kort&&norm(kort)!==norm(a.title))intros.set(a.id,kort);
      const deck=document.querySelector('[data-deck="'+a.id+'"]');if(deck&& !cached(a))deck.textContent=short(a);
      if(opened?.a===a&&!cached(a)&&intros.get(a.id))$('summary').textContent=shortened(kort,580);
    }).catch(()=>{}).finally(()=>{fetchingIntros.delete(a.id);fetchIntros()});
  }
}
function short(a){const v=cached(a);if(v?.kort)return shortened(v.kort,145);const txt=fold(a.intro||a.body||intros.get(a.id));if(!txt||norm(txt)===norm(a.title))return a.source==='yt'?'Video uit jouw abonnementen.':'Alleen de kop is beschikbaar.';return shortened(txt.match(/^.*?[.!?](?=\s|$)/)?.[0]||txt,145)}
function validFocus(){return state.focus?.until>Date.now()?state.focus.term:''}
function isMatch(text,value){const hay=norm(text).split(' ');return norm(value).split(' ').filter(Boolean).every(w=>hay.some(t=>w.length<3?t===w:t.startsWith(w)))}
const topics=[
 ['AI',/\b(ai|chatgpt|kunstmatige intelligentie|taalmodel|nvidia|openai)\b/],['Curaçao',/\b(curacao|willemstad|antilliaans|antillen)\b/],['Technologie',/\b(tech|technologie|big tech|datacenter|robots?|chips|google)\b/],['Voetbal',/\b(ajax|feyenoord|eredivisie|psv|voetbal|knvb)\b/],['Sport',/\b(sport|wielrennen|formule 1|schaatsen|tour de france)\b/],['Boeken',/\b(boeken|literatuur|thriller|roman|boekrecensie)\b/],['Cultuur',/\b(cultuur|theater|opera|muziek|film|museum)\b/],['Politiek',/\b(politiek|kabinet|verkiezingen|coalitie|kamerleden|tweede kamer)\b/],['Energie',/\b(energie|stroomnet|zonnepanelen|netcongestie|windpark)\b/],['Economie',/\b(economie|euro|inflatie|bedrijven|beurs|markt|ondernemers)\b/]];
const stop=new Set(norm('het een van na de nu bij tot op met over zijn zij ook dit dat deze dan aan heeft haar hun hij door uit voor naar hun omdat maar nog tegen weer hoe wat waarom wordt als nieuws live').split(' '));
const generic=new Set(['nieuws','home','rss','voorpagina','binnenland','buitenland','artikel','nl','nieuwsartikel']);
function prep(a){if(a.prepared)return a;a.prepared=true;a.headKey=norm(a.title);a.search=[a.title,a.intro,a.category,a.channel,papers[a.source]].join(' ');const corpus=norm(a.search);a.tags=topics.filter(t=>t[1].test(corpus)).map(t=>t[0]);const cat=norm(a.category);if(cat&&!generic.has(cat)&&cat.length>2&&!a.tags.some(x=>norm(x)===cat))a.tags.push(cat);const words=norm(a.title).split(' ').filter(w=>w.length>3&&!stop.has(w));a.tags=[...new Set([...a.tags,...words.slice(0,5)])];a.form=(corpus.match(/\b(analyse|interview|reportage|column|opinie|recensie|achtergrond|liveblog)\b/)||['nieuws'])[0];return a}
const storyCacheKey='hnkjn.news.verhalen.v1';
let storyIndex=new Map(), groupedAt=0, groupRequest=false;
function indexStories(index){
  if(!Array.isArray(index?.groups))return;
  const map=new Map();
  for(const ids of index.groups){if(!Array.isArray(ids)||!ids.length)continue;const key='verhaal '+[...ids].sort()[0];for(const id of ids)map.set(id,key)}
  storyIndex=map;groupedAt=index.at||0;
}
indexStories(read(storyCacheKey,null));
async function updateStories(force=false){
  if(groupRequest||(!force&&Date.now()-groupedAt<720000))return;
  groupRequest=true;
  try{const r=await fetch('/news?verhalen=1',{signal:AbortSignal.timeout(95000)});if(!r.ok)return;
    const data=await r.json();if(!Array.isArray(data.groups))return;indexStories(data);save(storyCacheKey,data);
    if(!opened){const old=order.slice(0,shown);frozen=old;render()}
  }catch{}finally{groupRequest=false}
}
const commonWords=new Set(norm('this that could over with than after from into under voor maar over zijn door hoe waarom heeft niet weer meer nog geen deze dit voor was waren the and what says nieuwe nieuw new now na bij volgens about news live video videos alsnog vreest zegt said makes blijkt maken vooral veel zoals blijft rond bijna krijgt komen krijgen volgens').split(' '));
function signature(a){return new Set(norm(a.title).split(' ').filter(w=>w.length>=3&&!stop.has(w)&&!commonWords.has(w)))}
function localMatch(a,b){
  if(a.headKey===b.headKey)return true;
  if(a.date&&b.date&&Math.abs(a.date-b.date)>3*day)return false;
  const x=a.signature||(a.signature=signature(a)),y=b.signature||(b.signature=signature(b));
  const common=[...x].filter(w=>y.has(w)).length;
  return common>=3&&common/Math.max(x.size,y.size)>=.66;
}
function groups(){
  const all=activeSources().flatMap(s=>feed[s]?.items||[]).filter(a=>a.title&&safeUrl(a.url)).map(prep);
  const found=[], buckets=new Map(),wordGroups=new Map(),term=$('q').value.trim();
  for(const a of all){
    const id=storyIndex.get(a.id), title=a.headKey,words=a.signature||(a.signature=signature(a));
    let g=(id&&buckets.get(id))||buckets.get(title);
    if(!g){const candidates=new Map();
      for(const w of words)for(const v of wordGroups.get(w)||[])candidates.set(v,(candidates.get(v)||0)+1);
      for(const [v,count] of candidates){if(count>=3&&!(id&&v.id&&v.id!==id)&&v.variants.some(other=>localMatch(a,other))){g=v;break}}
    }
    if(!g){g={id,k:id||title,variants:[]};found.push(g)}
    for(const w of words){if(!wordGroups.has(w))wordGroups.set(w,new Set());wordGroups.get(w).add(g)}
    g.variants.push(a);buckets.set(title,g);if(id){g.id=id;buckets.set(id,g)}
  }
  const voteByAlias=new Map();
  for(const [key,value] of Object.entries(state.votes)){for(const alias of [key,...(value.aliases||[])]){if(!voteByAlias.has(alias)||value.at>voteByAlias.get(alias).at)voteByAlias.set(alias,{key,at:value.at})}}
  const result=[];
  for(const g of found){
    const aliases=[...new Set([g.id,...g.variants.flatMap(a=>[a.id,norm(a.title)])].filter(Boolean))];
    const prior=aliases.map(k=>voteByAlias.get(k)).filter(Boolean).sort((a,b)=>b.at-a.at)[0];
    g.k=prior?.key||g.id||norm(g.variants[0].title);g.aliases=aliases;
    if((state.votes[g.k]?.v||state.votes[g.k]?.afgewerkt)&&!pendingHides.has(g.k))continue;
    const variants=g.variants.sort((a,b)=>(Number(!!cached(b))+Number(!!b.intro))-(Number(!!cached(a))+Number(!!a.intro))||(b.date||0)-(a.date||0));
    const hits=term?variants.filter(a=>isMatch(a.search+' '+a.tags.join(' '),term)):variants;
    if(!hits.length||selectedTopic&&!g.variants.some(a=>matchesTopic(a,selectedTopic)))continue;
    g.a=hits[0];
    const bySource=new Map();for(const a of [g.a,...variants]){const k=a.source==='yt'?a.source+'/'+a.channel:a.source;if(!bySource.has(k))bySource.set(k,a)}
    g.variants=[...bySource.values()];result.push(g);
  }
  return result;
}
const tagRules=[
  ['Kunstmatige intelligentie',/\b(ai|artificial intelligence|kunstmatige intelligentie|openai|chatgpt|llm|anthropic)\b/],
  ['Beleggen',/\b(beleggers?|aandelen|beurskoers|investors?|stocks?|equities|stock market)\b/],
  ['Formule 1',/\b(formule 1|formula 1|verstappen|mclaren|grand prix|f1)\b/],
  ['Israëlische politiek',/\b(netanyahu|eisenkot|knesset|israelische regering)\b/],
  ['Natuurbescherming',/\b(uitsterven|uit te sterven|bedreigde soorten|biodiversiteit|conservation|extinction)\b/],
  ['Cabaret',/\b(cabaret|cameretten|cabaretfestival)\b/],
  ['Popmuziek',/\b(beach boys|popmuziek|pop music|singer songwriter|rockband)\b/],
  ['YouTube',/a^/]
];
function topicLabels(a){
  const text=norm(a.title+' '+(a.intro||''));
  const rules=tagRules.filter(([,r])=>r.test(text)).map(([t])=>t);
  const entities=(a.title.match(/\b[\p{Lu}][\p{L}’-]+(?:\s+(?:van\s+|de\s+|der\s+|den\s+|the\s+)?[\p{Lu}][\p{L}’-]+){1,3}\b/gu)||[]).map(s=>s.replace(/^(?:Het|De|The|Why|How)\s+/,'')).filter(s=>s.length>3&&s.length<40);
  const extra=topics.filter(([,r])=>r.test(text)).map(([t])=>t);
  return [...new Set([...rules,...entities,...extra])].filter(zinvol).slice(0,4);
}
const legeLabels=new Set(norm('meldt melden gemeld zegt zeggen gezegd vindt vinden vond ziet zien doet doen maakte maakt maken loopt gaat krijgt krijgen heeft hebben wordt worden blijkt blijkt blijken volgens aldus vraagt vragen moeten moet kiest gekozen mee meer minder weer ook over nieuw nieuwe nieuws video videos update updates lezen krant media berichten komt komen dit deze nu waarom wat vandaag later laatst laatste wil willen dreigt dreigde komt kwam blijkt gaat gaan stond staat staan wint winnen grote groot krijgt denkt denken zegt meldt onder bekijkt beschrijft ontdekt leert raakt ontdekt reports reported report says said tells shows unveils makes gets new live breaking latest after more most how why').split(' '));
function zinvol(label){
  if(typeof label!=='string'||label.length<2||label.length>42)return false;
  const k=norm(label),words=k.split(' ');
  if(!k||/^\d+$/.test(k)||legeLabels.has(k)||commonWords.has(k)||stop.has(k)||generic.has(k))return false;
  return words.some(w=>w.length>1&&!legeLabels.has(w)&&!stop.has(w)&&!commonWords.has(w));
}
state.pillVotes=state.pillVotes||{};
for(const k of Object.keys(state.pillVotes))if(!zinvol(state.pillVotes[k]?.label))delete state.pillVotes[k];
function oudePlusLabels(k,e){
  const known=new Set([...topics.map(x=>norm(x[0])),...tagRules.map(x=>norm(x[0]))]);
  return [...new Set([...(e.tags||[]).filter(t=>known.has(norm(t))),...tagRules.filter(([,r])=>r.test(norm(k))).map(([t])=>t)])].filter(zinvol);
}
for(const [k,e] of Object.entries(state.votes))if(e.v===1){
  e.onderwerpen=(e.onderwerpen||oudePlusLabels(k,e)).filter(zinvol);
  if(e.onderwerpVersie!==2){e.onderwerpen=e.onderwerpen.filter(t=>oudePlusLabels(k,e).some(v=>norm(v)===norm(t))||state.pillVotes[norm(t)]);e.onderwerpVersie=0}
}
persist();
let expandedProfile=false,selectedTopic='';
function matchesTopic(a,key){
  if(!key)return true;
  const byId=state.votes[norm(a.title)]||Object.values(state.votes).find(e=>e.aliases?.includes(a.id));
  return topicLabels(a).some(t=>norm(t)===key)||byId?.onderwerpen?.some(t=>norm(t)===key)||isMatch(a.search+' '+(a.tags||[]).join(' '),key);
}
function setTopic(key){expandedProfile=false;selectedTopic=selectedTopic===key?'':key;frozen=[];shown=12;undoAction=null;render();window.scrollTo(0,0)}

function interests(){
  const map=new Map();
  function add(label,amount){if(!zinvol(label))return;const k=norm(label);const p=map.get(k)||{key:k,label,likes:0};p.likes+=amount;map.set(k,p)}
  for(const e of Object.values(state.votes))if(e.v===1)for(const label of e.onderwerpen||[])add(label,1);
  for(const v of Object.values(state.pillVotes))add(v.label,0);
  return [...map.values()].sort((a,b)=>Number(!!state.pillVotes[b.key])-Number(!!state.pillVotes[a.key])||b.likes-a.likes||a.label.localeCompare(b.label,'nl'));
}
function profileUI(){
  const list=interests();$('interests').hidden=!list.length;
  const focusId=document.activeElement?.dataset?.pill;
  const pill=(label,key)=>{const b=button('filter-pill',label,()=>setTopic(key));b.dataset.pill=key||'alles';b.setAttribute('aria-label',key?'Toon alleen '+label:'Alles');b.setAttribute('aria-pressed',String(selectedTopic===key));return b};
  const top=list.slice(0,3);
  if(selectedTopic&&!top.some(p=>p.key===selectedTopic)){const pick=list.find(p=>p.key===selectedTopic);if(pick)top.splice(2,1,pick)}
  const rest=list.filter(p=>!top.some(t=>t.key===p.key));
  const row=[pill('Alles',''),...top.map(p=>pill(p.label,p.key))];
  if(rest.length){const more=button('filter-more',expandedProfile?'Minder':'Meer',()=>{expandedProfile=!expandedProfile;profileUI()});more.setAttribute('aria-expanded',String(expandedProfile));more.setAttribute('aria-controls','extraFilters');row.push(more)}
  $('pillList').replaceChildren(...row);$('extraFilters').hidden=!expandedProfile||!rest.length;
  if(expandedProfile)$('extraFilters').replaceChildren(...rest.map(p=>pill(p.label,p.key)));
  if($('preferences').open||!list.length)renderTopicSettings(list);
  if(focusId)[...$('pillList').querySelectorAll('button'),...$('extraFilters').querySelectorAll('button'),...$('editPills').querySelectorAll('button')].find(b=>b.dataset.pill===focusId)?.focus({preventScroll:true});
}
function renderTopicSettings(list=interests()){
  if(!list.length){$('editPills').replaceChildren(el('p','quiet','Geef een verhaal een plus om je interesses op te bouwen.'));return}
  $('editPills').replaceChildren(...list.map(p=>{const line=el('div','pref-row'),controls=el('span','actions');line.append(el('span','',p.label),controls);
    for(const v of [1,-1]){const b=button('topic-vote',voteMark(v,state.pillVotes[p.key]?.v),()=>{if(state.pillVotes[p.key]?.v===v)delete state.pillVotes[p.key];else state.pillVotes[p.key]={label:p.label,v,at:Date.now()};persist();frozen=[];render()});b.dataset.pill='edit'+p.key+v;b.setAttribute('aria-label',(v===1?'Meer over ':'Minder over ')+p.label);b.setAttribute('aria-pressed',String(state.pillVotes[p.key]?.v===v));controls.append(b)}
    return line}));
}
async function distil(k,a){
  const event=state.votes[k];if(event?.v!==1)return;
  try {
    const res=await fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({actie:'onderwerpen',titel:a.title,intro:(a.intro||'').slice(0,260)}),signal:AbortSignal.timeout(80000)});
    if(!res.ok)return;const data=await res.json();
    if(state.votes[k]?.at!==event.at||state.votes[k]?.v!==1||!Array.isArray(data.onderwerpen) )return;
    const labels=data.onderwerpen.filter(zinvol);
    state.votes[k].onderwerpen=[...new Set([...(labels.length?labels:event.onderwerpen),...event.onderwerpen.filter(t=>state.pillVotes[norm(t)])])].filter(zinvol);
    state.votes[k].onderwerpVersie=2;persist();profileUI();
  }catch{}
}

let repairing=false;
async function repairPills(){
  if(repairing||document.hidden)return;repairing=true;
  try{const old=Object.entries(state.votes).filter(([,e])=>e.v===1&&!e.onderwerpVersie).sort((a,b)=>b[1].at-a[1].at).slice(0,5);
    for(const [k,e] of old){const item=Object.values(feed).flatMap(f=>f.items||[]).find(a=>norm(a.title)===k||e.aliases?.includes(a.id));const title=item?.title||e.titel||(!k.startsWith('verhaal ')?k:'');if(title)await distil(k,{title,intro:item?.intro||''})}
  }finally{repairing=false}
}
function weights(){let w=new Map(),formats=new Map();function add(m,k,v){m.set(k,(m.get(k)||0)+v)}for(const [key,e] of [...Object.entries(state.opens),...Object.entries(state.votes)]){if(!e||!Array.isArray(e.tags)||(!e.v&&state.votes[key]))continue;const points=e.v===1?3:e.v===-1?-2:.38;e.tags.forEach((tag,i)=>add(w,tag,points*(i?0.45:1)))}for(const r of Object.values(state.ratings))if(r?.form){add(formats,r.form,r.v*.45);add(formats,r.src+'/'+r.form,r.v*.35)}return {w,formats}}
const awayMs=30*60*1000, dwellMs=1500, seenKey='hnkjn.news.gezien.v1';
const passed=new Map(Object.entries(read(seenKey,{})));
function editionSeen(cutoff){
  return new Set([...passed].filter(([,at])=>at<=cutoff&&at>Date.now()-14*day).map(([id])=>id));
}
let earlier=editionSeen(Date.now()-awayMs), hiddenAt=0, renewAtTop=false, offerEdition=false;
const visibleRows=new Map();
let viewObserver;
function storePassed(ids){
  const now=Date.now();for(const id of ids){passed.delete(id);passed.set(id,now)}
  while(passed.size>1800)passed.delete(passed.keys().next().value);
  save(seenKey,Object.fromEntries(passed));
}
function observeRows(nodes){
  viewObserver?.disconnect();visibleRows.clear();
  if(!('IntersectionObserver' in window)||opened||view!=='overview'||document.hidden||$('preferences').open)return;
  viewObserver=new IntersectionObserver((entries,observer)=>{
    if(observer!==viewObserver||document.hidden||opened||$('preferences').open)return;
    for(const e of entries){
      if(!e.target.isConnected)continue;
      const key=e.target.dataset.storyKey, mark=visibleRows.get(key);
      if(e.intersectionRatio>=0.5){
        if(!mark||mark.start===null)visibleRows.set(key,{start:e.time,y:window.scrollY,ready:mark?.ready||false});
      }else if(mark){
        if(mark.start!==null){mark.ready ||= e.time-mark.start>=dwellMs;mark.start=null}
        if(!e.isIntersecting){
          if(mark.ready&&window.scrollY>mark.y&&e.boundingClientRect.bottom<=0){
            const g=order.find(x=>x.k===key);
            if(g)storePassed(g.variants.map(a=>a.id));
          }
          visibleRows.delete(key);
        }
      }
    }
  },{threshold:[0,0.5]});
  for(const row of nodes)viewObserver.observe(row);
}
function atFeedTop(){return view==='overview'&&!opened&&!$('preferences').open&&!selectedTopic&&!$('q').value.trim()&&window.scrollY<8}
const visitKey='hnkjn.news.vertrek.v1',lastVisit=read(visitKey,0);
if(lastVisit&&Date.now()-lastVisit>=awayMs)renewAtTop=true;
window.addEventListener('pagehide',()=>save(visitKey,Date.now()));
window.addEventListener('storage',e=>{
  if(e.key===storeKey&&e.newValue){const newer=read(storeKey,null);if(newer?.votes){state.votes=newer.votes;state.ratings=newer.ratings||{};if(opened)refreshAfterReader=true;else render()}}
});
function startEdition(){offerEdition=false;earlier=editionSeen(Date.now());frozen=[]}
function ranked(){
const pool=groups();
if(sourceEdition)return pool.sort((a,b)=>(b.a.date||0)-(a.a.date||0));
const result=[],seenTopics=new Map(),seenPapers=new Map(),{w,formats}=weights();const focus=validFocus(),term=$('q').value.trim()||selectedTopic;const byKey=new Map(pool.map(g=>[g.k,g]));
function take(g,discover){if(!byKey.delete(g.k))return;result.push({...g,discover});const t=g.a.tags[0];seenTopics.set(t,(seenTopics.get(t)||0)+1);seenPapers.set(g.a.source,(seenPapers.get(g.a.source)||0)+1)}
const now=Date.now();
for(const g of pool){
  const a=g.a, t=a.tags[0],age=a.date?Math.max(0,(now-a.date)/36e5):96;
  const preference=Object.entries(state.pillVotes).reduce((n,[key,v])=>n+(g.variants.some(x=>matchesTopic(x,key))?v.v*7:0),0);
  const liked=preference+a.tags.reduce((n,k,i)=>n+(w.get(k)||0)*(i ? 0.4 : 1),0);
  const quality=Math.max(-2,Math.min(2,(formats.get(a.form)||0)+(formats.get(a.source+'/'+a.form)||0)));
  const hasFocus=focus&&g.variants.some(v=>isMatch(v.search+' '+v.tags.join(' '),focus));
  const past=state.opens[g.k]||state.votes[g.k],recency=3/(1+age/18);
  const agePenalty=age<=6?0:age<=24?1.2:age<=48?3.5:age<=72?6:12;
  g.wasSeen=!term&&g.variants.some(v=>earlier.has(v.id));g.preference=preference;
  g.score=recency+Math.max(-9,Math.min(8,liked))+quality+(hasFocus&&!term?14:0)-agePenalty-(past?.v===1 ? 0.12 : past?.at ? 0.25 : 0);
  g.exploration=recency*.48-Math.abs(w.get(t)||0)*1.3+Math.max(0,Math.min(2,liked-(w.get(t)||0)))*.3+(hasFocus?-3:0)+(past?-7:0)+quality*.25-agePenalty;
}
const aliasToGroup=new Map();for(const g of pool)for(const id of g.aliases)aliasToGroup.set(id,g);
for(const p of frozen){const g=byKey.get(p.k)||aliasToGroup.get(p.a.id);if(g)take(g,p.discover&&!term)}
while(byKey.size&&result.length<shown+1){
  const i=result.length,dis=!term&&Math.floor((i+1)*state.mix/100)>Math.floor(i*state.mix/100);
  let high=-Infinity,win;
  for(const g of byKey.values()){
    const seen=seenPapers.get(g.a.source)||0;
    const score=dis?g.exploration-(seenTopics.get(g.a.tags[0])||0)*2.1-seen*.32:g.score-seen*.27;
    if(!win||Number(g.wasSeen)<Number(win.wasSeen)||(g.wasSeen===win.wasSeen&&score>high)){high=score;win=g}
  }
  take(win,dis);
}
return result}
function persist(){for(const k of ['ratings','opens']){const entries=Object.entries(state[k]).sort((a,b)=>(b[1].at||0)-(a[1].at||0));state[k]=Object.fromEntries(entries.slice(0,700))}return save(storeKey,state)}
function feedback(msg,action){$('notice').textContent=msg;undoAction=action||null;$('undo').hidden=!undoAction}
function stamp(){const times=activeSources().map(s=>feed[s]?.checked).filter(Boolean);return times.length?'Bijgewerkt '+new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(Math.max(...times)):''}
function blurb(){if(loading)return 'Koppen ophalen…';if(failed.length)return 'Tijdelijk geen update van '+failed.map(s=>papers[s]).join(', ');return stamp()}
const sameDayTime=new Intl.DateTimeFormat('nl-NL',{hour:'2-digit',minute:'2-digit'}),olderDate=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short'});
function storyLine(g){
  const names=[...new Set(g.variants.map(sourceName))],a=g.a;
  const sources=(names.length>2?names.slice(0,2).join(' · ')+' +'+(names.length-2):names.join(' · '));
  const when=a.date?(new Date(a.date).toDateString()===new Date().toDateString()?sameDayTime:olderDate).format(a.date):'';
  return [sources,when].filter(Boolean).join(' · ');
}
function slim(a){
  return {id:a.id,source:a.source,title:a.title,url:a.url,date:a.date,channel:a.channel,category:a.category,beeld:a.beeld,intro:shortened(a.intro||a.body||intros.get(a.id)||'',450)};
}
function restorePicks(articles){
  const byAlias=new Map();
  for(const [k,v] of Object.entries(state.votes))for(const id of [k,...(v.aliases||[])])byAlias.set(id,k);
  let changed=false;
  for(const a of articles){
    const title=norm(a.title),key=byAlias.get(a.id)||byAlias.get(title)||title;
    let pick=state.votes[key];const rating=state.ratings[a.id];
    if(rating&&!rating.migrated){
      if(!pick||rating.at>pick.at){pick=state.votes[key]={v:rating.v,at:rating.at,titel:a.title,aliases:[...new Set([...(pick?.aliases||[]),a.id,title])],tags:prep(a).tags,onderwerpen:rating.v===1?topicLabels(a):[]};}
      rating.migrated=true;changed=true;
    }
    if(pick?.v===1&&!pick.items?.some(x=>x.id===a.id)){(pick.items||=[]).push(slim(a));changed=true}
  }
  if(changed)persist();
}
async function restoreArchived(){
  const ids=new Set();
  for(const v of Object.values(state.votes))if(v.v===1&&!v.items?.length)for(const id of v.aliases||[])if(/^[a-f0-9]{24}$/.test(id))ids.add(id);
  for(const [id,r] of Object.entries(state.ratings))if(!r.migrated&&r.v===1&&/^[a-f0-9]{24}$/.test(id))ids.add(id);
  for(const batch of Array.from(ids).reduce((out,id,i)=>{(out[Math.floor(i/48)]||=[]).push(id);return out},[])){
    try{const r=await fetch('/news?bewaard='+batch.join(','));if(!r.ok)continue;restorePicks((await r.json()).items||[])}catch{}
  }
  if(!opened)render();
}
function savedGroup(key,v){
  const variants=(v.items||[]).map(a=>prep({...a}));
  return {k:key,aliases:v.aliases||[key],variants,a:variants[0]};
}
function updateSavedNav(){
  const count=Object.values(state.votes).filter(v=>v.v===1).length;
  $('savedNav').textContent=count?'Leeslijst ('+count+')':'Leeslijst';
}
function renderSaved(){
  const rows=[];
  for(const [key,v] of Object.entries(state.votes).filter(([,r])=>r.v===1).sort((a,b)=>b[1].at-a[1].at)){
    const g=savedGroup(key,v),n=el('li','row'),body=el('div');
    if(g.a){
      const link=button('title',g.a.title,()=>openArticle(g,g.a,link));link.dataset.story=g.a.id;link.setAttribute('aria-haspopup','dialog');
      body.append(link,el('p','deck',short(g.a)),el('div','meta',storyLine(g)));
    }else body.append(el('strong','title',v.titel||'Eerder bewaard artikel'),el('p','deck','De oorspronkelijke link is niet meer beschikbaar.'));
    const remove=button('choice','Verwijder',()=>{
      const old=state.votes[key];state.votes[key]={...old,v:0,afgewerkt:true};delete state.votes[key].items;
      if(!persist()){state.votes[key]=old;return}
      render();$('savedNav').focus({preventScroll:true});
    });
    remove.setAttribute('aria-label','Verwijder uit leeslijst · '+(g.a?.title||v.titel||'artikel'));
    const actions=el('div','actions');actions.append(remove);n.append(body,actions);rows.push(n);
  }
  $('savedList').replaceChildren(...rows);$('savedEmpty').hidden=rows.length>0;
}
const panels={overview:['overviewNav','overview'],saved:['savedNav','savedPanel'],shared:['sharedNav','sharedPanel']};
function switchView(next){
  if(view===next)return;
  viewScroll[view]=window.scrollY;
  view=next;
  for(const [name,[control,panel]] of Object.entries(panels)){
    $(control).setAttribute('aria-pressed',String(name===view));
    $(panel).hidden=name!==view;
  }
  render();
  if(view==='shared')loadShared();
  window.scrollTo(0,viewScroll[view]);
}
for(const [name,[control]] of Object.entries(panels))$(control).onclick=()=>switchView(name);
function render(){if(opened)return;
  updateSavedNav();
  if(view!=='overview'){
    viewObserver?.disconnect();visibleRows.clear();
    if(view==='saved')renderSaved();
    return;
  }
  const active=document.activeElement,focusedRow=active?.closest?.('#list .row');
  const focusedKey=focusedRow?.dataset.storyKey,focusedIndex=focusedRow?Array.from($('list').children).indexOf(focusedRow):-1;
  profileUI();order=ranked();const nodes=order.slice(0,shown).map((g,i)=>{const a=g.a,n=el('li','row'),body=el('div'),meta=el('div','meta',storyLine(g));n.dataset.storyKey=g.k;const link=button('title',a.title,()=>openArticle(g,a,link));link.setAttribute('aria-haspopup','dialog');link.dataset.story=a.id;const deck=el('p','deck',short(a));deck.dataset.deck=a.id;body.append(link,deck,meta);const acts=el('div','actions');for(const val of [1,-1]){const b=button('vote',voteMark(val,state.votes[g.k]?.v),()=>vote(g,i,val));b.setAttribute('aria-label',(val===1?'Bewaar in leeslijst en toon meer zoals dit':'Verbergen en minder zoals dit')+' · '+a.title);b.dataset.value=String(val);b.setAttribute('aria-pressed',String(state.votes[g.k]?.v===val));acts.append(b)}n.append(body,acts);return n});$('list').replaceChildren(...nodes);
  observeRows(nodes);
  if(focusedRow){
    const same=nodes.find(n=>n.dataset.storyKey===focusedKey);
    const target=same?(active.dataset.value?same.querySelector('[data-value="'+active.dataset.value+'"]'):same.querySelector('.title')):nodes[Math.min(focusedIndex,nodes.length-1)]?.querySelector('.title');
    (target||$('q')).focus({preventScroll:true});
  }
  const olderAvailable=archiveSources().length>0;
  $('more').hidden=order.length<=shown&&!olderAvailable;$('more').textContent=order.length>shown?'Meer koppen ⌄':'Oudere koppen laden';
  $('empty').hidden=nodes.length>0;$('empty').textContent=!activeSources().length?'Kies je kranten onder Instellingen.':loading?'Koppen ophalen…':selectedTopic?'Geen verhalen voor dit onderwerp in deze editie.':$('q').value.trim()?'Geen koppen voor deze zoekopdracht.':'Er zijn nu geen koppen beschikbaar.';syncFocus();if(!undoAction)feedback(blurb());if(!loading&&!opened){prewarm();fetchIntros()}}
function cancelHide(key){clearTimeout(pendingHides.get(key));pendingHides.delete(key)}
function vote(g,i,val,fromReader=false){
  const prev=state.votes[g.k], before=order.slice(), toggle=!fromReader&&prev?.v===val;
  cancelHide(g.k);
  if(toggle)delete state.votes[g.k];
  else state.votes[g.k]={v:val,tags:g.a.tags,aliases:g.aliases,titel:g.a.title,onderwerpVersie:val===1?1:0,onderwerpen:val===1?topicLabels(g.a):[],at:Date.now()};
  if(val===1&&!toggle)state.votes[g.k].items=g.variants.map(slim);
  if(!persist()){
    if(prev)state.votes[g.k]=prev;else delete state.votes[g.k];
    window.alert('Je browser kon deze keuze niet bewaren. Maak opslagruimte vrij en probeer het opnieuw.');return false;
  }
  if(val===1&&!toggle)distil(g.k,g.a);
  if(fromReader)refreshAfterReader=true;
  if(!toggle&&!fromReader){
    pendingHides.set(g.k,setTimeout(()=>{
      pendingHides.delete(g.k);
      if(opened)refreshAfterReader=true;else{
        render();
        if(view==='overview'&&order.length<shown&&!loading)loadNext();
      }
    },confirmationMs));
  }
  if(view==='overview')frozen=before.slice(0,Math.max(0,i+1));
  feedback(toggle?'Stem teruggenomen':val===1?'+1 · Bewaard in je leeslijst':'−1 · Verhaal verborgen',()=>{
    cancelHide(g.k);
    if(prev)state.votes[g.k]=prev;else delete state.votes[g.k];
    frozen=before.slice(0,shown);persist();feedback('Keuze hersteld');render();
  });
  render();return true;
}
function syncFocus(){const term=$('q').value.trim(),f=validFocus();$('pin').hidden=!term||norm(term)===norm(f);$('pin').textContent='Geef ‘'+term+'’ 24 uur voorrang';$('unpin').hidden=!f;$('unpin').textContent=f+' · voorrang ×';$('focusbar').hidden=$('pin').hidden&&$('unpin').hidden}
function reset(){frozen=[];shown=12;undoAction=null;render()}
function scheduleExpiry(){clearTimeout(focusTimer);if(!state.focus)return;const t=state.focus.until-Date.now();if(t<=0){state.focus=null;persist();reset()}else focusTimer=setTimeout(scheduleExpiry,Math.min(day,t+10))}
$('pin').onclick=()=>{const term=$('q').value.trim();if(!term)return;state.focus={term,until:Date.now()+day};$('q').value='';persist();reset();scheduleExpiry()};
$('unpin').onclick=()=>{state.focus=null;persist();reset();scheduleExpiry()};$('q').oninput=reset;$('more').onclick=()=>loadNext(true);$('undo').onclick=()=>undoAction?.();
$('settingsBtn').onclick=()=>{renderTopicSettings();visibleRows.clear();$('preferences').showModal();$('settingsClose').focus({preventScroll:true})};
$('preferences').addEventListener('close',()=>observeRows(Array.from($('list').children)));
$('settingsClose').onclick=()=>$('preferences').close();
$('preferences').addEventListener('click',ev=>{const d=$('preferences'),r=d.getBoundingClientRect();if(ev.target===d&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom))d.close()});
function mixUi(){$('mix').value=state.mix;$('mixCaption').textContent=state.mix+'%';$('percent').value=state.mix+'%'}
$('mix').oninput=()=>{state.mix=Number($('mix').value);mixUi();persist();reset()};
for(const [key,label] of Object.entries(papers)){const x=el('label'),ch=el('input');ch.type='checkbox';ch.value=key;ch.checked=state.sources.includes(key);x.append(ch,document.createTextNode(label));$('sourceChecks').append(x);ch.onchange=()=>{state.sources=[...$('sourceChecks').querySelectorAll(':checked')].map(n=>n.value);persist();reset();refresh(true)}}mixUi();
function version(a){return [a.title,a.intro?.length,a.body?.length,a.intro?.slice(-64),a.body?.slice(-64)].join('|')}
function cached(a){const c=insights[a.id];return c&&c.ver===version(a)&&Date.now()-c.at<(c.data.beperkt?900000:3*day)?c.data:null}
function rememberInsight(a,data){insights[a.id]={at:Date.now(),ver:version(a),data};const keys=Object.keys(insights).sort((i,j)=>insights[j].at-insights[i].at);for(const key of keys.slice(85))delete insights[key];save(insightKey,insights);const deck=document.querySelector('[data-deck="'+a.id+'"]');if(deck&&data.kort&&!opened)deck.textContent=shortened(data.kort,145)}
function insight(a,origineel=false){if(a.source==='yt'){const hit=cached(a);if(hit)return Promise.resolve(hit);const text=(a.intro||'').trim();const req=text.length>=45?fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({krant:'yt',titel:a.title,tekst:text,soort:'video'}),signal:AbortSignal.timeout(95000)}):fetch('/news?video='+encodeURIComponent(a.id.slice(3)),{signal:AbortSignal.timeout(95000)});return req.then(async r=>{if(!r.ok)throw Error();const j=await r.json();rememberInsight(a,j);return j})}if(a.imported){if(a.insight)return Promise.resolve(a.insight);if(!a.job){a.job=fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({krant:a.source,titel:a.title,tekst:a.body,soort:a.geplakt?(a.volledigeTekst.length>20000?'geplaktdeel':'geplakt'):a.browserTekst?(a.volledigeTekst?.length>20000?'browserdeel':'browser'):'selectie'}),signal:AbortSignal.timeout(105000)}).then(async r=>{if(!r.ok)throw Error('analyse');return a.insight=await r.json()}).finally(()=>{delete a.job})}return a.job}const hit=cached(a);if(hit&&(!origineel||hit.basis?.startsWith('Openbaar toegankelijke artikeltekst')))return Promise.resolve(hit);const k=a.id+version(a)+(origineel?'|origineel':'');if(!pending.has(k)){const params=new URLSearchParams({feed:a.source,analyse:a.id});if(origineel)params.set('volledig','1');pending.set(k,fetch('/news?'+params,{credentials:'same-origin',signal:AbortSignal.timeout(105000)}).then(async r=>{if(r.status===404&&(a.body||a.intro||'').length>=45){r=await fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({krant:a.source,titel:a.title,tekst:(a.body||a.intro).slice(0,20000),soort:'editie'}),signal:AbortSignal.timeout(105000)})}if(!r.ok)throw Error('analyse');const j=await r.json();if(!j.samenvatting||!Array.isArray(j.analyse))throw Error('vorm');rememberInsight(a,j);return j}).finally(()=>pending.delete(k)))}return pending.get(k)}
function prewarm(){clearTimeout(preTimer);if(view!=='overview'||preCount>=2||document.hidden)return;preTimer=setTimeout(()=>{if(opened||document.hidden)return;const next=order.slice(0,2).map(g=>g.a).find(a=>!cached(a)&&!preSeen.has(a.id)&&(a.intro||a.body));if(next){preSeen.add(next.id);preCount++;insight(next).catch(()=>{}).finally(prewarm)}},950)}
function gradeButtons(a){const v=state.votes[opened?.group.k]?.v||state.ratings[a.id]?.v;$('good').textContent=voteMark(1,v)+' Goed';$('bad').textContent=voteMark(-1,v)+' Slecht';$('good').setAttribute('aria-pressed',String(v===1));$('bad').setAttribute('aria-pressed',String(v===-1))}
function fillInsight(a,j){
  if(opened?.a!==a)return;
  opened.sharing.insight=j.beperkt?null:j;
  $('summary').textContent=j.beperkt?'':j.samenvatting;
  $('analysis').replaceChildren(...j.analyse.map(part=>{
    const box=el('div','analysis-part');
    box.append(el('strong','',part.kop),el('p','',part.tekst));
    return box;
  }));
  if(!j.analyse.length)$('analysis').append(el('p','hint','Er is nog te weinig brontekst voor een analyse.'));
  $('basis').textContent=j.basis?'Gebaseerd op '+j.basis.charAt(0).toLowerCase()+j.basis.slice(1)+'.':'';
  $('retryAna').hidden=true;
}
function analyseOpen(a,origineel=false){
  const reading=opened?.reading;
  const hit=a.insight||(!a.imported&&cached(a));
  if(hit&&(!origineel||hit.basis?.startsWith('Openbaar toegankelijke artikeltekst'))){fillInsight(a,hit);return}
  $('retryAna').hidden=true;
  $('analysis').replaceChildren(el('p','hint','Analyse wordt gemaakt…'));
  insight(a,origineel).then(j=>{if(opened?.reading===reading)fillInsight(a,j)}).catch(()=>{
    if(opened?.reading!==reading||opened.a!==a)return;
    $('analysis').replaceChildren(el('p','hint','De analyse kon niet worden opgehaald.'));
    $('retryAna').hidden=false;
  });
}
let shareSession,sharedRequest=0,sharedNext=null;
async function ownerShareRequest(body,retry=true){
  if(!shareSession){
    shareSession=fetch('/news?deelsessie=1',{signal:AbortSignal.timeout(12000)}).then(async response=>{
      if(!response.ok)throw Error('Delen is tijdelijk niet beschikbaar.');
      const {csrf}=await response.json();
      if(typeof csrf!=='string')throw Error('Open Mijn kranten opnieuw om te delen.');
      return csrf;
    }).catch(error=>{shareSession=null;throw error});
  }
  const csrf=await shareSession;
  const response=await fetch('/news',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...body,csrf}),signal:AbortSignal.timeout(15000)
  });
  if(response.status===403&&retry){
    shareSession=null;
    return ownerShareRequest(body,false);
  }
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data)throw Error(data?.error||'Open Mijn kranten opnieuw en probeer het nog eens.');
  return data;
}

function sharedRow(item){
  const row=el('li'),toggle=button('choice','Trek link in',async()=>{
    if(!window.confirm('Deze link en de reacties verwijderen?'))return;
    toggle.disabled=true;
    try{
      await ownerShareRequest({actie:'trek-deellink-in',token:item.token});
      await loadShared();
      $('sharedNav').focus();
    }catch{
      $('sharedStatus').textContent='De link kon niet worden ingetrokken. Probeer het opnieuw.';
      toggle.disabled=false;
    }
  });
  const meta=[item.bron,item.datum,item.reacties===1?'1 reactie':item.reacties+' reacties'].filter(Boolean).join(' · ');
  const controls=el('div','action-row'),link=el('a','choice','Open gesprek ↗');
  link.href=item.url;
  link.target='_blank';
  link.rel='noopener noreferrer';
  controls.append(link,toggle);
  row.append(el('p','',meta),el('strong','',item.titel),controls);
  return row;
}
async function loadShared(start=0){
  const request=++sharedRequest;
  $('sharedMore').hidden=true;
  if(!start)$('sharedStatus').textContent='Gedeelde artikelen ophalen…';
  try{
    const response=await fetch('/news?gedeeld=1&start='+start,{signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error();
    const data=await response.json();
    if(request!==sharedRequest)return;
    const rows=data.items.map(sharedRow);
    if(start)$('sharedList').append(...rows);
    else $('sharedList').replaceChildren(...rows);
    $('sharedStatus').textContent=$('sharedList').children.length?'':'Je hebt nog geen artikelen gedeeld.';
    sharedNext=data.volgende;
  }catch{
    if(request!==sharedRequest)return;
    $('sharedStatus').textContent='Gedeelde artikelen konden niet worden opgehaald.';
    sharedNext=start;
  }
  $('sharedMore').textContent=sharedNext===0?'Opnieuw ophalen':'Meer gedeelde artikelen';
  $('sharedMore').hidden=sharedNext===null;
}
$('sharedMore').onclick=()=>loadShared(sharedNext);

function renderPhotos(container,photos,reader=false){
  const signature=JSON.stringify(photos);
  if(container.dataset.photos===signature)return;
  container.dataset.photos=signature;
  container.replaceChildren(...photos.map((photo,index)=>{
    const figure=el('figure');
    const image=el('img');
    image.alt=photo.alt;
    image.setAttribute('referrerpolicy','no-referrer');
    image.decoding='async';
    if(index>0)image.loading='lazy';
    if(reader&&index===0)image.id='readerImage';
    image.addEventListener('error',()=>{figure.hidden=true;container.hidden=[...container.children].every(child=>child.hidden)});
    figure.append(image);
    if(photo.bijschrift){
      const caption=el('figcaption','',photo.bijschrift);
      if(reader&&index===0)caption.id='readerCaption';
      figure.append(caption);
    }
    image.src=photo.url;
    return figure;
  }));
  container.hidden=!photos.length;
}
function pastedPhotos(event,base){
  const html=event.clipboardData?.getData('text/html');
  if(!html||html.length>1024*1024)return [];
  const template=document.createElement('template');
  template.innerHTML=html;
  return krantenFotos([...template.content.querySelectorAll('img')].map(image=>({
    url:image.getAttribute('src')||image.getAttribute('data-src'),
    alt:image.getAttribute('alt')||'',
    bijschrift:image.closest('figure')?.querySelector('figcaption')?.textContent||''
  })),base);
}
function updateSharePhotos(){
  const draft=opened?.sharing;
  if(!draft)return;
  const photos=krantenFotos([...(opened.reading?.fotos||[]),...draft.extraPhotos],draft.article.url,true);
  const include=$('sharePhotosOn').checked&&photos.length>0;
  const signature=include?photos.map(photo=>photo.url).join(' '):'';
  if(signature!==draft.photoSignature)$('sharePermission').checked=false;
  draft.photoSignature=signature;
  draft.photos=include?photos:[];
  $('sharePhotos').hidden=!photos.length;
  renderPhotos($('shareGallery'),draft.photos);
  $('sharePermissionLabel').textContent=include
    ? 'Ik heb de volledige tekst en mag de tekst en foto’s delen.'
    : 'Ik heb de volledige tekst en mag die delen.';
}
$('sharePhotosOn').addEventListener('change',updateSharePhotos);
$('shareText').addEventListener('paste',event=>{
  const draft=opened?.sharing;
  if(!draft)return;
  draft.extraPhotos=krantenFotos([...draft.extraPhotos,...pastedPhotos(event,draft.article.url)],draft.article.url);
  updateSharePhotos();
});
function prefillShareText(tekst){
  const draft=opened?.sharing;
  if(!tekst||!draft||draft.textEdited||$('shareForm').hidden||$('shareText').value)return;
  $('shareText').value=tekst;
  $('shareTextHelp').textContent='Overgenomen uit je leesvenster. Controleer de tekst bij het origineel.';
}
$('shareText').addEventListener('input',()=>{
  if(opened?.sharing)opened.sharing.textEdited=true;
  $('sharePermission').checked=false;
  $('shareFormStatus').textContent='';
});
function showShareBox(show){
  $('shareToggle').setAttribute('aria-expanded',String(show));
  $('shareBox').hidden=!show;
}
function prepareShare(a){
  if(opened.sharing?.article===a||opened.sharing?.article.url===a.url)return;
  opened.sharing={article:a,aanvraag:crypto.randomUUID().replace(/-/g,''),insight:null,extraPhotos:[],photos:[],photoSignature:''};
  $('shareToggle').hidden=!safeUrl(a.url);
  showShareBox(false);
  $('shareForm').reset();
  $('sharePhotos').hidden=true;
  renderPhotos($('shareGallery'),[]);
  $('shareForm').hidden=false;
  $('shareFormStatus').textContent='';
  $('makeShare').disabled=false;
  $('shareResult').hidden=true;
  $('shareFeedback').textContent='';
  $('shareTextHelp').textContent='Plak de volledige tekst uit het origineel.';
}
$('shareToggle').onclick=()=>{
  if(!opened)return;
  const show=$('shareBox').hidden;
  showShareBox(show);
  if(show){
    $('shareBox').scrollIntoView({block:'nearest'});
    ($('shareResult').hidden?$('shareTitle'):$('copyShare')).focus({preventScroll:true});
  }
};
$('shareForm').addEventListener('submit',async event=>{
  event.preventDefault();
  const draft=opened?.sharing,submit=$('makeShare');
  if(!draft||submit.disabled)return;
  const tekst=$('shareText').value.trim(),magDelen=$('sharePermission').checked;
  if(!tekst){
    $('shareFormStatus').textContent='Voeg de volledige originele artikeltekst toe.';
    $('shareText').focus();
    return;
  }
  if(!magDelen){
    $('shareFormStatus').textContent='Bevestig dat je de volledige tekst mag doorsturen.';
    $('sharePermission').focus();
    return;
  }
  const a=draft.article,insight=draft.insight;
  submit.disabled=true;
  $('shareFormStatus').textContent='Deellink maken…';
  try{
    const link=await ownerShareRequest({
      actie:'deel',aanvraag:draft.aanvraag,
      artikel:{titel:a.title,bron:sourceName(a),datum:a.date,url:safeUrl(a.url),samenvatting:insight?.samenvatting,analyse:insight?.analyse},
      bericht:$('shareNote').value,tekst,magDelen,beelden:draft.photos
    });
    if(opened?.sharing!==draft)return;
    $('shareLink').value=link.url;
    $('openShare').href=link.url;
    $('sendShare').hidden=typeof navigator.share!=='function';
    $('shareForm').hidden=true;
    $('shareResult').hidden=false;
    if(!$('shareBox').hidden)$('copyShare').focus();
  }catch(error){
    if(opened?.sharing===draft)$('shareFormStatus').textContent=error.message||'Deellink maken is mislukt. Probeer het opnieuw.';
  }finally{
    if(opened?.sharing===draft)submit.disabled=false;
  }
});
$('copyShare').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('shareLink').value);
    $('shareFeedback').textContent='Link gekopieerd.';
  }catch{
    $('shareLink').select();
    $('shareFeedback').textContent='Kopieer de geselecteerde link.';
  }
};
$('sendShare').onclick=async()=>{
  try{await navigator.share({title:opened?.sharing?.article.title,url:$('shareLink').value})}
  catch(error){if(error.name!=='AbortError')$('shareFeedback').textContent='Kopieer de link om die door te sturen.'}
};

const browserReads=new Map();
function fromBrowser(a){
  if(document.documentElement?.dataset.krantenExtensie!=='1'||a.imported)return Promise.resolve(null);
  const old=browserReads.get(a.url);if(old&&Date.now()-old.at<1800000)return Promise.resolve(old);
  return new Promise(resolve=>{
    const id=crypto.randomUUID();
    function finish(data){clearTimeout(timer);document.removeEventListener('hnkjn-krant-tekst',receive);resolve(data)}
    function receive(e){let d;try{d=JSON.parse(e.detail)}catch{return}if(d.id!==id)return;
      if(typeof d.tekst!=='string'||d.tekst.length<(d.volledig?45:420)||d.tekst.length>256*1024){finish(null);return}
      const copy=prep({...a,body:d.tekst.slice(0,20000),volledigeTekst:d.volledig?d.tekst:'',beeld:d.beeld||a.beeld,beelden:d.beelden||[],imported:true,browserTekst:true,at:Date.now()});
      if(browserReads.size>15)browserReads.delete(browserReads.keys().next().value);browserReads.set(a.url,copy);finish(copy);
    }
    const timer=setTimeout(()=>finish(null),22000);
    document.addEventListener('hnkjn-krant-tekst',receive);document.dispatchEvent(new CustomEvent('hnkjn-krant-lees',{detail:JSON.stringify({id,url:a.url})}));
  });
}
function checkExtension(){const ok=document.documentElement?.dataset.krantenExtensie==='1';$('extOpties').hidden=!ok}
document.addEventListener('hnkjn-extensie-aan',checkExtension);checkExtension();
$('extOpties').onclick=()=>document.dispatchEvent(new Event('hnkjn-krant-opties'));
async function fetchArticle(a){
  if(!/^[a-f0-9]{24}$/.test(a.id))return null;
  try{
    const query=new URLSearchParams({feed:a.source,artikel:a.id});
    const response=await fetch('/news?'+query,{signal:AbortSignal.timeout(12000)});
    return response.ok ? await response.json() : null;
  }catch{return null}
}
const manualOriginals=new Map();
function showOriginalForm(show){
  $('originalForm').hidden=!show;
  $('originalToggle').setAttribute('aria-expanded',String(show));
}
$('originalToggle').onclick=()=>{
  const show=$('originalForm').hidden;
  showOriginalForm(show);
  if(show)$('originalText').focus();
};
$('originalText').addEventListener('paste',event=>{
  const reading=opened?.reading;
  if(!reading)return;
  reading.pastedPhotos=krantenFotos([...reading.pastedPhotos,...pastedPhotos(event,reading.item.url)],reading.item.url);
});
function useManualOriginal(item,original){
  return prep({...item,body:original.tekst.slice(0,20000),volledigeTekst:original.tekst,geplakt:true,
    browserTekst:false,imported:true,insight:null,job:undefined});
}
$('originalForm').addEventListener('submit',event=>{
  event.preventDefault();
  const reading=opened?.reading;
  if(!reading)return;
  const tekst=$('originalText').value.trim();
  if(!tekst||tekst.length>256*1024){
    $('originalStatus').textContent=tekst?'Het artikel is te groot.':'Plak de volledige artikeltekst.';
    $('originalStatus').hidden=false;
    return;
  }
  const urls=$('originalPhotos').value.split(/\n/).map(url=>url.trim()).filter(Boolean);
  const images=krantenFotos(urls,reading.item.url);
  if(urls.some(url=>!krantenFotos(url,reading.item.url).length)){
    $('originalStatus').textContent='Gebruik een HTTPS-link per foto.';
    $('originalStatus').hidden=false;
    return;
  }
  reading.manual={tekst,beelden:krantenFotos([...reading.pastedPhotos,...images,...(reading.fotos||[])],reading.item.url)};
  if(manualOriginals.size>=16)manualOriginals.delete(manualOriginals.keys().next().value);
  manualOriginals.set(reading.item.url,reading.manual);
  reading.loading=false;
  opened.a=useManualOriginal(reading.item,reading.manual);
  showOriginalForm(false);
  if(opened.sharing&&!$('shareForm').hidden){
    opened.sharing.textEdited=false;
    $('shareText').value='';
    $('sharePermission').checked=false;
  }
  $('summary').textContent='';
  $('basis').textContent='';
  renderOriginal(reading);
  analyseOpen(opened.a);
});
function renderOriginal(reading){
  const {item,bron,copy,manual,loading}=reading;
  const exact=manual?.tekst||copy?.volledigeTekst||(bron?.volledig&&bron.tekst)||'';
  const text=exact||copy?.body||bron?.tekst||item.body||item.intro||intros.get(item.id)||'';
  reading.fotos=krantenFotos([
    ...(manual?.beelden||[]),...(copy?.beelden||[]),copy?.beeld,...(bron?.beelden||[]),bron?.beeld,item.beeld
  ],item.url);
  renderPhotos($('readerFigure'),reading.fotos,true);
  $('sourceBody').replaceChildren(...(text?text.trim().split(/\n\s*\n/).map(part=>el('p','',part)):[]));
  $('sourceScope').hidden=!!exact||!text;
  $('sourceScope').textContent=item.imported?'Jouw selectie':copy?'Tekst uit je leesvenster':item.source==='yt'?'Videobeschrijving':'Tekst uit de bron';
  $('sourceNotice').textContent=exact||item.source==='yt'?'':loading?'Originele tekst ophalen…':'Open het origineel om de volledige tekst te lezen of toe te voegen.';
  $('sourceNotice').hidden=!$('sourceNotice').textContent;
  $('sourceEntry').hidden=item.source==='yt'||!!exact&&!manual;
  $('originalToggle').textContent=manual?'Origineel aanpassen':'Origineel toevoegen';
  prefillShareText(exact);
  updateSharePhotos();
}
async function showVersion(a){
  clearTimeout(gradeTimer);
  opened.a=a;
  prepareShare(a);
  const manual=manualOriginals.get(a.url);
  const reading={item:a,copy:a.browserTekst?a:null,bron:null,manual,pastedPhotos:manual?.beelden||[],
    loading:!manual&&!a.imported&&a.source!=='yt'};
  opened.reading=reading;
  showOriginalForm(false);
  $('originalForm').reset();
  $('originalText').value=manual?.tekst||'';
  $('originalStatus').hidden=true;
  $('readerMeta').textContent=sourceName(a)+(a.date?' · '+new Intl.DateTimeFormat('nl-NL',{dateStyle:'medium'}).format(a.date):'');
  $('readerTitle').textContent=a.title;
  $('original').href=safeUrl(a.url);
  $('original').setAttribute('aria-label','Open het origineel bij '+sourceName(a));
  $('original').textContent=a.source==='yt'?'Bekijk video ↗':'Origineel ↗';
  $('summary').textContent='';
  $('basis').textContent='';
  $('retryAna').hidden=true;
  $('analysis').replaceChildren();
  $('sbody').scrollTop=0;
  gradeButtons(a);
  const variants=opened.group.variants;
  $('versions').hidden=variants.length<2;
  $('versions').replaceChildren(...variants.map(v=>{
    const b=button('sourcechoice',sourceName(v),()=>showVersion(v));
    b.setAttribute('aria-pressed',String(v.id===a.id));
    return b;
  }));
  renderOriginal(reading);
  if(!reading.loading){
    if(manual)opened.a=useManualOriginal(a,manual);
    analyseOpen(opened.a);
    return;
  }
  const cache=fromBrowser(a).then(copy=>{
    reading.copy=copy;
    if(copy&&opened?.reading===reading)renderOriginal(reading);
    return copy;
  });
  const intro=await fetchArticle(a);
  if(opened?.reading!==reading)return;
  reading.bron=intro;
  renderOriginal(reading);
  if(reading.manual)return;
  const copy=intro?.volledig?reading.copy:await cache;
  if(opened?.reading!==reading||reading.manual)return;
  reading.loading=false;
  opened.a=copy&&(!intro?.volledig||copy.volledigeTekst)?copy:a;
  renderOriginal(reading);
  analyseOpen(opened.a,opened.a===a&&intro?.volledig===true);
}
function openArticle(group,a,trigger){if(opened)return;
if(a.source==='amigoe'&&a.category==='Digitale krant'){window.open(a.url,'_blank','noopener');return}
visibleRows.clear();clearTimeout(preTimer);frozen=order.slice(0,shown);opened={group,a,trigger,y:window.scrollY};if(!state.opens[group.k]){state.opens[group.k]={tags:a.tags,at:Date.now()};persist()}$('back').textContent=view==='saved'?'← Leeslijst':'← Overzicht';$('reader').showModal();showVersion(a);$('back').focus({preventScroll:true})}
function closeReader(){clearTimeout(gradeTimer);$('reader').close()}
$('reader').addEventListener('close',()=>{if(!opened||$('reader').open)return;const r=opened;opened=null;
if(refreshAfterReader){refreshAfterReader=false;render()}
const link=r.trigger.isConnected?r.trigger:[...(view==='saved'?$('savedList'):$('list')).querySelectorAll('.title')].find(b=>b.dataset.story===r.trigger.dataset.story)||$('savedNav');
link.focus({preventScroll:true});observeRows(Array.from($('list').children));if(Math.abs(window.scrollY-r.y)>1)window.scrollTo(0,r.y);prewarm()});
$('reader').addEventListener('cancel',e=>{e.preventDefault();closeReader()});$('back').onclick=closeReader;
function outside(e){const b=$('reader').getBoundingClientRect();return e.target===$('reader')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)}
let downOutside=false;$('reader').onpointerdown=e=>{downOutside=outside(e)};$('reader').onclick=e=>{if(downOutside&&outside(e))closeReader();downOutside=false};$('retryAna').onclick=()=>opened&&analyseOpen(opened.a,!opened.a.imported&&opened.reading?.bron?.volledig===true);
function grade(v){
  if(!opened)return;clearTimeout(gradeTimer);
  const a=opened.a,g=opened.group,group={...g,a,aliases:[...new Set([...(g.aliases||[]),g.k,a.id,norm(a.title)])]};
  const existing=state.ratings[a.id];
  state.ratings[a.id]={v,src:a.source,form:a.form,at:Date.now(),migrated:true};
  if(!vote(group,order.findIndex(o=>o.k===g.k),v,true)){
    if(existing)state.ratings[a.id]=existing;else delete state.ratings[a.id];return;
  }
  const undoVote=undoAction;
  undoAction=()=>{if(existing)state.ratings[a.id]=existing;else delete state.ratings[a.id];undoVote()};
  gradeButtons(a);gradeTimer=setTimeout(closeReader,confirmationMs);
}
$('good').onclick=()=>grade(1);$('bad').onclick=()=>grade(-1);
let youtubeState='kanalen koppelen',lastYT=0,ytBusy=false,ytCursor=Number(read('hnkjn.news.ytcursor',0))||0;
function requestYT(force=false){
  if(!state.sources.includes('yt')||ytBusy||document.documentElement.dataset.krantenYoutube!=='1')return;
  if(!force&&Date.now()-lastYT<600000)return;
  lastYT=Date.now();ytBusy=true;document.dispatchEvent(new Event('hnkjn-yt-ophalen'));
  setTimeout(()=>{ytBusy=false},70000);
}
document.addEventListener('hnkjn-yt-klaar',()=>requestYT(true));
document.addEventListener('hnkjn-yt-bijgewerkt',()=>requestYT(true));
$('ytSetup').onclick=()=>{if(document.documentElement.dataset.krantenYoutube==='1')document.dispatchEvent(new Event('hnkjn-yt-bronnen'));else window.open('https://www.youtube.com/feed/channels','_blank','noopener')};
document.addEventListener('hnkjn-yt-resultaat',async evt=>{
  let d;try{d=JSON.parse(evt.detail)}catch{ytBusy=false;return}
  if(!Array.isArray(d?.channels)||!d.channels.length){ytBusy=false;youtubeState='kanalen koppelen';announceFeed();return}
  const keys=[...new Set(d.channels.map(v=>v.key).filter(Boolean))],cap=Math.min(24,keys.length),offset=ytCursor%keys.length;
  const selected=Array.from({length:cap},(_,i)=>keys[(offset+i)%keys.length]);
  const membership=keys.slice().sort().join('|'),prev=read('hnkjn.news.ytleden','');
  if(prev!==membership){delete feed.yt;if(waiting)delete waiting.yt;save('hnkjn.news.ytleden',membership)}
  youtubeState=keys.length+' gevolgde kanalen';announceFeed();
  try{
    const batches=[];for(let i=0;i<selected.length;i+=8)batches.push(selected.slice(i,i+8));
    const results=await Promise.allSettled(batches.map(async kanalen=>{const r=await fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({actie:'kanaalvideos',kanalen}),signal:AbortSignal.timeout(38000)});if(!r.ok)throw Error();return (await r.json()).items||[]}));
    const fresh=results.flatMap(r=>r.status==='fulfilled'?r.value:[]);
    ytCursor=(offset+cap)%keys.length;save('hnkjn.news.ytcursor',ytCursor);
    if(fresh.length){const all=new Map((feed.yt?.items||[]).map(a=>[a.id,a]));for(const a of fresh)if(a.source==='yt'&&/^yt-[-\w]{11}$/.test(a.id)&&a.url==='https://www.youtube.com/watch?v='+a.id.slice(3))all.set(a.id,a);
      feed.yt={checked:Date.now(),source:'yt',items:[...all.values()].sort((a,b)=>(b.date||0)-(a.date||0)).slice(0,240)};
      if(waiting)waiting.yt=feed.yt;cacheFeed(feed);if(!opened)render();
    }else youtubeState+=' · nog geen video’s opgehaald';
  }finally{ytBusy=false;announceFeed()}
});
function sourceName(a){return a.source==='yt'?'YouTube · '+(a.channel||'Abonnementen'):papers[a.source]}

let refreshAgain=false;
function announceFeed(){const info=[];if(state.sources.includes('yt'))info.push('YouTube · '+youtubeState);if(failed.length)info.push('Tijdelijk niet bereikbaar: '+failed.map(k=>papers[k]).join(', '));$('statusSources').textContent=info.join(' · ')}
function cacheFeed(data){const copy={};for(const [k,f] of Object.entries(data)){copy[k]={...f,items:f.items.slice(0,k==='yt'?180:45).map(a=>({id:a.id,title:a.title,source:a.source,channel:a.channel,url:a.url,beeld:a.beeld,intro:(a.intro||'').slice(0,1800),body:(a.body||'').slice(0,9000),date:a.date,category:a.category}))}}save(feedKey,copy)}
async function refresh(force=false){if(loading){if(force)refreshAgain=true;return}if(!sourceEdition){requestYT(force);updateStories()}const keys=activeSources().filter(s=>s!=='yt');if(!keys.length){announceFeed();return;}loading=true;const have=activeSources().some(s=>feed[s]?.items?.length);if(!have&&!opened)render();const next={...(waiting||feed)};const misses=[];
await Promise.all(keys.map(async s=>{try{const r=await fetch('/news?feed='+s,{credentials:'same-origin',signal:AbortSignal.timeout(26000)});if(!r.ok)throw Error();const j=await r.json();if(!Array.isArray(j.items)||!j.items.length)throw Error();if(j.stale)misses.push(s);next[s]=j}catch{misses.push(s)}}));if(feed.yt)next.yt=feed.yt;else delete next.yt;loading=false;failed=misses.filter(s=>activeSources().includes(s));restorePicks(Object.values(next).flatMap(s=>s.items||[]));const oldIds=new Set(Object.values(feed).flatMap(s=>(s.items||[]).map(a=>a.id))),fresh=keys.flatMap(s=>next[s]?.items||[]).filter(a=>!oldIds.has(a.id)).length;
const newSource=keys.some(s=>!feed[s]?.items?.length&&next[s]?.items?.length);
const renew=renewAtTop&&atFeedTop();renewAtTop=false;
if(renew)startEdition();
if ((have && (fresh||offerEdition) && !newSource && !force && !renew) || opened){waiting=next;$('fresh').hidden=false;$('fresh').textContent=fresh?fresh+' nieuwe koppen tonen':'Bijgewerkte editie tonen';if(!undoAction)feedback(blurb())}else{if(have&&!renew&&!force)frozen=order.slice(0,shown);feed=next;waiting=null;includeHistory();cacheFeed(feed);$('fresh').hidden=true;if(!opened){if(!have||force)frozen=[];render()}}
announceFeed();if(!have&&!activeSources().some(s=>next[s]?.items?.length)){$('fresh').hidden=false;$('fresh').textContent='Opnieuw ophalen'}if(refreshAgain){refreshAgain=false;refresh(true)}}
$('fresh').onclick=()=>{if(waiting){startEdition();feed=waiting;waiting=null;includeHistory();cacheFeed(feed);$('fresh').hidden=true;reset();window.scrollTo(0,0)}else refresh(true)};
let olderLoading=false,oldEnd=new Set(),pastArticles=new Map();
function includeHistory(){
  for(const [s,older] of pastArticles){if(!feed[s])continue;const known=new Set(feed[s].items.map(a=>a.id));feed[s].items.push(...older.filter(a=>!known.has(a.id)))}
}
function archiveSources(){
  return activeSources().filter(s=>s!=='yt'&&!oldEnd.has(s)&&feed[s]?.items?.some(a=>a.date));
}
async function loadNext(manual=false){
  if(view!=='overview'||opened||olderLoading||loading)return;
  if(order.length>shown){const first=shown;frozen=order.slice(0,shown);shown+=12;render();if(manual)$('list').children[first]?.querySelector('.title')?.focus({preventScroll:true});return}
  const sources=archiveSources();if(!sources.length)return;
  olderLoading=true;
  try{await Promise.all(sources.map(async s=>{
    const edge=Math.min(...feed[s].items.map(a=>a.date).filter(Boolean));
    try{const r=await fetch('/news?'+new URLSearchParams({feed:s,ouder:edge}),{signal:AbortSignal.timeout(16000)});if(!r.ok)return;const j=await r.json();if(!Array.isArray(j.items))return;
      if(!j.meer)oldEnd.add(s);if(j.items.length)pastArticles.set(s,[...(pastArticles.get(s)||[]),...j.items]);
    }catch{}
  }));includeHistory();const first=shown;frozen=order.slice(0,shown);shown+=12;render();if(manual)$('list').children[first]?.querySelector('.title')?.focus({preventScroll:true});
  }finally{olderLoading=false}
}
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)&&window.scrollY>0)loadNext()},{rootMargin:'0px 0px 450px 0px'});observer.observe($('feedEnd'));
  let ticking=false;window.addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;if(window.scrollY>0&&$('feedEnd').getBoundingClientRect().top<innerHeight+450)loadNext()})},{passive:true})}
function schedule(){clearInterval(scheduleTimer);scheduleTimer=setInterval(()=>{if(!document.hidden)refresh()},600000)}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();save(visitKey,hiddenAt);viewObserver?.disconnect();visibleRows.clear()}
  else{
    const afterBreak=hiddenAt&&Date.now()-hiddenAt>=awayMs;hiddenAt=0;
    if(view==='shared'){loadShared();return;}
    if(afterBreak&&atFeedTop()){
      renewAtTop=true;startEdition();shown=12;render();
    }else if(afterBreak&&!opened&&view==='overview'){
      offerEdition=true;waiting=waiting||{...feed};$('fresh').hidden=false;$('fresh').textContent='Overzicht verversen';
    }
    observeRows(Array.from($('list').children));scheduleExpiry();if(!opened)refresh();else if(opened.a.source!=='yt'&&!opened.a.imported&&document.documentElement.dataset.krantenExtensie==='1')showVersion(opened.a)}});document.addEventListener('hnkjn-krant-selectie',e=>{
  let d;try{d=JSON.parse(e.detail)}catch{return}
  if(!Object.hasOwn(papers,d.krant)||!safeUrl(d.url)||typeof d.tekst!=='string'||typeof d.titel!=='string')return;
  e.preventDefault();
  if(d.tekst.trim().length<45){feedback('Selecteer minstens 45 tekens in het artikel.');return;}
  const byUrl=a=>{try{const u=new URL(a);return u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'')}catch{return ''}};
  const match=Object.values(feed).flatMap(f=>f.items||[]).find(a=>byUrl(a.url)===byUrl(d.url));
  const a=prep({id:'selectie-'+d.id,source:d.krant,title:match?.title||d.titel,url:d.url,intro:'',body:d.tekst.slice(0,20000),date:match?.date||null,category:match?.category||'',imported:true});
  if(opened){opened.group={k:norm(a.title),variants:[a]};showVersion(a)}else openArticle({k:norm(a.title),variants:[a]},a,$('settingsBtn'));
});document.dispatchEvent(new Event('hnkjn-krant-klaar'));restorePicks(Object.values(feed).flatMap(s=>s.items||[]));render();restoreArchived();refresh();schedule();scheduleExpiry();setTimeout(repairPills,1500);
</script></body></html>
`;
