export const nieuwsPagina=String.raw`<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="light dark"><title>Mijn kranten · Hnkjn</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#202120);--fg:light-dark(#202320,#f3f4f1);--muted:light-dark(#60665f,#b7bcb5);--soft:light-dark(#f3f4f2,#2c302c);--line:light-dark(#e3e6e1,#3d423d);--rev:light-dark(#fff,#202320);font:16px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--fg);background:var(--bg)}
*{box-sizing:border-box}body{margin:0}main{width:min(100%,700px);margin:clamp(22px,7vh,72px) auto 48px;padding:0 22px}h1,h2,h3,p{margin:0}h1{font-size:clamp(25px,4vw,33px);letter-spacing:-1.2px;line-height:1.2}button,a,input{font:inherit;color:inherit}button,a{touch-action:manipulation}button{background:none;border:none;padding:0;cursor:pointer}a{text-underline-offset:3px}button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--fg);outline-offset:3px}button:disabled{opacity:.5;cursor:default}[hidden]{display:none!important}
.head,.line,.foot,.bar,.actions,.dialogfoot,.panelhead{display:flex;align-items:center;justify-content:space-between;gap:10px}.head{margin-bottom:19px}.name{display:inline-flex;align-items:center;gap:8px;font:inherit;font-weight:620;letter-spacing:inherit}.chev{font-size:14px;color:var(--muted)}.pill,.vote,.choice{border-radius:99px;background:var(--soft);font-size:14px;padding:7px 12px}.pill:hover,.choice:hover,.more:hover,.title:hover,.back:hover{text-decoration:underline;text-underline-offset:3px}.panel{border-bottom:1px solid var(--line);margin-bottom:15px;padding:0 0 14px}.panelhead{font-weight:600;font-size:15px}.sources{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;margin-top:9px}.sources label{display:flex;align-items:center;gap:6px}.sources input,input[type=range]{accent-color:var(--fg)}input[type=range]{width:100%}.quiet,.note,.meta,.basis{color:var(--muted);font-size:13px}.search{display:flex;align-items:center;gap:10px;background:var(--soft);border:1px solid transparent;border-radius:25px;padding:0 14px}.search:focus-within{border-color:var(--muted)}.search input{width:100%;min-width:0;height:45px;background:none;border:none;outline:none;color:var(--fg)}.search input:focus-visible{outline:none}.search svg{width:17px;flex:none;color:var(--muted)}#focusbar,#fresh{margin-top:9px}.pin{background:var(--fg);color:var(--rev)}#list{list-style:none;margin:10px 0 0;padding:0}.row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:17px;align-items:center;padding:17px 0;border-bottom:1px solid var(--line)}.meta{margin-bottom:3px}.title{font-weight:575;font-size:18px;line-height:1.29;letter-spacing:-.29px;display:block;text-align:left}.deck{color:var(--muted);font-size:14px;margin-top:5px;line-height:1.45}.actions{gap:5px}.vote{background:transparent;border:1px solid var(--line);font-size:21px;width:34px;height:34px;line-height:1;padding:0}.vote:hover,.choice:hover{background:var(--soft)}[aria-pressed=true].vote,[aria-pressed=true].choice{background:var(--fg);color:var(--rev)}.foot{padding-top:12px;align-items:baseline}.more,.und,.back,.original{font-size:14px}.und{text-decoration:underline;margin-left:4px}#empty{padding:22px 0}.more{flex:none}.nowrap{white-space:nowrap}#statusSources{margin-top:9px}dialog{padding:0;margin:auto;width:min(610px,calc(100% - 22px));max-height:min(86dvh,800px);border:1px solid var(--line);border-radius:19px;color:var(--fg);background:var(--bg);box-shadow:0 18px 90px #0003;overflow:hidden}dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#15191570}html:has(dialog[open]){overflow:hidden;scrollbar-gutter:stable}.bar,.dialogfoot{flex:none;padding:12px 19px}.bar{border-bottom:1px solid var(--line)}.original{color:var(--muted)}.scroll{min-height:0;overflow:auto;overscroll-behavior:contain;padding:23px 25px 25px}.scroll h2{font-size:clamp(23px,4vw,30px);line-height:1.15;letter-spacing:-.8px;margin:6px 0 17px}.scroll h3{font-size:17px;margin:18px 0 6px}.scroll p{margin:5px 0 12px;line-height:1.58}.analysis-part{margin:12px 0 17px}.analysis-part strong{font-size:15px}.analysis-part p{font-size:15px}.basis{margin-top:12px}.dialogfoot{border-top:1px solid var(--line)}.choice{border:1px solid var(--line);background:none}.readertext{white-space:pre-line}.scroll details{margin:16px 0 0}.scroll summary{cursor:pointer;font-size:14px;color:var(--muted)}.hint{font-size:14px;color:var(--muted)}#retryAna{font-size:14px;text-decoration:underline}#versions{margin:8px 0}.sourcechoice{font-size:13px;text-decoration:underline;margin:0 8px 0 0}.sourcechoice[aria-pressed=true]{font-weight:650}
@media(max-width:500px){main{padding:0 15px;margin-top:25px}.row{gap:9px;padding:14px 0}.title{font-size:16px}.deck{font-size:13.5px}.scroll{padding:15px 17px}.bar,.dialogfoot{padding:9px 13px}}@media(pointer:coarse){.vote{width:44px;height:44px}.pill,.choice,.back,.original,.more{min-height:44px;display:inline-flex;align-items:center}.actions{gap:3px}}
#interests{margin:12px 0 5px}#pillList{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px}.topic-pill{border:1px solid var(--line);border-radius:25px;padding:2px 4px 2px 10px;display:inline-flex;align-items:center;gap:3px;font-size:13px}.topic-vote{height:26px;min-width:26px;border-radius:50%;font-size:17px;text-align:center}.topic-vote:hover,.topic-vote[aria-pressed=true]{background:var(--fg);color:var(--rev)}.profile-more{text-decoration:underline}.topic-label{border-radius:16px;padding:3px 4px;text-align:left}.topic-label[aria-pressed=true],.alltopics[aria-pressed=true]{background:var(--fg);color:var(--rev)}.topic-pill:has(.topic-label[aria-pressed=true]){border-color:var(--fg)}#feedEnd{min-height:2px}.alltopics{font-size:13px;padding:3px 11px}

.head{margin-bottom:16px}.head h1{font-size:clamp(25px,4vw,31px);font-weight:600}.settings-btn,.settings-close{display:grid;place-items:center;border-radius:50%;width:38px;height:38px;color:var(--muted)}.settings-btn:hover,.settings-close:hover{background:var(--soft)}.settings-btn svg{width:22px;height:22px}.settings-close{font-size:24px}.settings-link{display:block;color:var(--muted);font-size:14px;text-decoration:underline;margin:7px 0}.prefs-content{padding:4px 22px 18px}.prefs-content details{margin:0;border-bottom:1px solid var(--line);padding:12px 0}.prefs-content details:last-child{border:0}.prefs-content details details{padding:8px 0}.prefs-content summary{font-size:16px;font-weight:500;color:var(--fg);cursor:pointer}.prefs-content details[open]>summary{margin-bottom:8px}.prefs-content p{margin:6px 0}.prefs-content #mixCaption{float:right;color:var(--muted);font-weight:400}.prefs-content #percent{font-size:14px}.pref-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 0;font-size:14px}.pref-row .topic-vote{border:1px solid var(--line);width:30px;height:30px}#settingsTitle{font-size:19px}
#pillList{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;align-items:center;gap:5px}.extra-filters{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.filter-pill,.filter-more{flex:none;border-radius:20px;white-space:nowrap;padding:5px 11px;font-size:13px;line-height:1.5}.filter-pill{background:var(--soft)}.filter-more{color:var(--muted)}.filter-pill[aria-pressed=true]{background:var(--fg);color:var(--rev)}.filter-pill:hover,.filter-more:hover{text-decoration:underline}.row{padding:17px 0;gap:13px}.row .meta{margin:7px 0 0;font-size:12px}.row .deck{margin:3px 0 0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.vote{width:31px;height:31px;font-size:18px;color:var(--muted);border-color:transparent}.vote:hover,.vote:focus-visible{color:var(--fg);background:var(--soft)}.row:hover .vote{border-color:var(--line)}.foot{min-height:36px}.sourcechoice{margin-block:3px}
@media(max-width:500px){.row{padding:14px 0;gap:6px}.actions{gap:1px}.filter-pill,.filter-more{padding:5px 9px}}@media(pointer:coarse){.vote{min-width:42px;min-height:44px}.filter-pill,.filter-more{min-height:40px}.pref-row .topic-vote{width:38px;height:38px}}
</style></head><body><main><header class="head"><h1>Mijn kranten</h1><button id="settingsBtn" class="settings-btn" aria-label="Instellingen" title="Instellingen" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h8m4 0h4M4 17h2m4 0h10"/><circle cx="14" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/></svg></button></header>
<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg><input type="search" id="q" maxlength="80" placeholder="Zoek in je kranten" aria-label="Zoek in je kranten" autocomplete="off"></div>
<section id="interests" hidden aria-label="Mijn interesses"><div id="pillList"></div><div id="extraFilters" class="extra-filters" hidden></div></section><div id="focusbar" hidden><button id="pin" class="pill pin" hidden></button> <button id="unpin" class="pill" hidden></button></div><button id="fresh" class="pill" hidden>Nieuwe koppen tonen</button>
<ul id="list" aria-label="Artikelen"></ul><p id="empty" role="status">Koppen ophalen…</p><div id="feedEnd" aria-hidden="true"></div><footer class="foot"><div class="note"><span id="notice" role="status"></span> <button id="undo" class="und" hidden>Ongedaan maken</button></div><button id="more" class="more" hidden>Meer koppen ⌄</button></footer></main>
<dialog id="preferences" aria-labelledby="settingsTitle"><header class="bar"><h2 id="settingsTitle">Instellingen</h2><button class="settings-close" id="settingsClose" aria-label="Instellingen sluiten">×</button></header><div class="scroll prefs-content">
<details id="editTopics"><summary>Mijn interesses</summary><div id="editPills"></div></details>
<details><summary>Bronnen</summary><div class="sources" id="sourceChecks"></div><p class="quiet" id="statusSources"></p><button class="settings-link" id="extOpties" hidden>Abonnementen koppelen</button><a class="settings-link" href="https://www.nrc.nl/thenewyorktimes" target="_blank" rel="noopener noreferrer">NYT-toegang via NRC ↗</a><details><summary>YouTube-abonnementen</summary><button class="pill" id="ytSetup">Mijn kanalen bijwerken</button><p class="quiet">Klik op de krantenknop in Chrome zodra je kanaallijst openstaat.</p></details><details id="extInstall"><summary>Chrome-extensie</summary><a href="/mijn-kranten/Mijn-kranten.zip" download>Download de extensie</a><p class="quiet">Pak de map uit. Open chrome://extensions, zet Ontwikkelaarsmodus aan en kies ‘Uitgepakte extensie laden’.</p></details></details>
<details><summary>Verrassing <span id="mixCaption">20%</span></summary><label class="quiet" for="mix">Aandeel verhalen buiten je voorkeuren</label><input type="range" id="mix" min="0" max="100" step="5" value="20"><output id="percent"></output></details>
</div></dialog><dialog id="reader" aria-labelledby="readerTitle"><header class="bar"><button class="back" id="back" autofocus>← Overzicht</button><a class="original" id="original" target="_blank" rel="noopener noreferrer">Origineel ↗</a></header><article class="scroll" id="sbody"><div id="readerMeta" class="meta"></div><h2 id="readerTitle"></h2><div id="versions" hidden></div><h3>Samenvatting</h3><p id="summary"></p><h3>Analyse</h3><div id="analysis" aria-live="polite"></div><button id="retryAna" hidden>Analyse opnieuw ophalen</button><div id="basis" class="basis"></div><details id="sourceText" hidden><summary>Tekst van de krant</summary><p id="sourceBody" class="readertext"></p></details></article><footer class="dialogfoot"><span class="note">Wat vond je?</span><div class="actions"><button class="choice" id="good" aria-pressed="false">+ Goed</button><button class="choice" id="bad" aria-pressed="false">− Slecht</button></div></footer></dialog>
<script>
'use strict';
const $=id=>document.getElementById(id), papers={ad:'AD',vk:'de Volkskrant',tg:'De Telegraaf',nrc:'NRC',tr:'Trouw',par:'Het Parool',nyt:'The New York Times',yahoo:'Yahoo Finance',zh:'ZeroHedge',cnn:'CNN',yt:'YouTube-abonnementen'}, newSources=['nyt','yahoo','zh','cnn','yt'], defaultSources=['ad','vk','tg','nrc','tr',...newSources];
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const storeKey='hnkjn.news.v1', feedKey='hnkjn.news.feeds.v1', insightKey='hnkjn.news.analysis.v1', day=86400000;
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function save(k,val){try{localStorage.setItem(k,JSON.stringify(val))}catch{}}
const state=Object.assign({sources:defaultSources,mix:20,focus:null,votes:{},ratings:{},opens:{}},read(storeKey,{}));
state.sources=Array.isArray(state.sources)?state.sources.filter(k=>Object.hasOwn(papers,k)):defaultSources;
if(state.bronVersie!==2){state.sources=[...new Set([...state.sources,...newSources])];state.bronVersie=2;save(storeKey,state)}
const insights=read(insightKey,{}); const pending=new Map(); let feed=read(feedKey,{}),waiting=null,failed=[],loading=false,shown=12,order=[],frozen=[],opened=null,undoAction=null,preTimer,preCount=0,preSeen=new Set(),scheduleTimer,focusTimer;
const fold=s=>String(s||'').replace(/\s+/g,' ').trim();
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function button(cls,txt,click){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',click);return b}
function safeUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'?u.href:''}catch{return ''}}
function shortened(s,limit){s=fold(s);if(s.length<=limit)return s;const t=s.slice(0,limit).replace(/\s+\S*$/,'').trim();return t.replace(/[,;:–-]$/,'')+'…'}
const intros=new Map(), fetchingIntros=new Set(), introTimes=new Map();
function fetchIntros(){
  if(document.hidden||opened)return;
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
  const all=state.sources.flatMap(s=>feed[s]?.items||[]).filter(a=>a.title&&safeUrl(a.url)).map(prep);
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
    if(state.votes[g.k]?.v===-1)continue;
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
    for(const v of [1,-1]){const b=button('topic-vote',v===1?'+':'−',()=>{if(state.pillVotes[p.key]?.v===v)delete state.pillVotes[p.key];else state.pillVotes[p.key]={label:p.label,v,at:Date.now()};persist();frozen=[];render()});b.dataset.pill='edit'+p.key+v;b.setAttribute('aria-label',(v===1?'Meer over ':'Minder over ')+p.label);b.setAttribute('aria-pressed',String(state.pillVotes[p.key]?.v===v));controls.append(b)}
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
function ranked(){const pool=groups(),result=[],seenTopics=new Map(),seenPapers=new Map(),{w,formats}=weights();const focus=validFocus(),term=$('q').value.trim()||selectedTopic;const byKey=new Map(pool.map(g=>[g.k,g]));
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
  g.preference=preference;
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
    if(score>high){high=score;win=g}
  }
  take(win,dis);
}
return result}
function persist(){for(const k of ['votes','ratings','opens']){const entries=Object.entries(state[k]).sort((a,b)=>(b[1].at||0)-(a[1].at||0));state[k]=Object.fromEntries(entries.slice(0,700))}save(storeKey,state)}
function feedback(msg,action){$('notice').textContent=msg;undoAction=action||null;$('undo').hidden=!undoAction}
function stamp(){const times=state.sources.map(s=>feed[s]?.checked).filter(Boolean);return times.length?'Bijgewerkt '+new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(Math.max(...times)):''}
function blurb(){if(loading)return 'Koppen ophalen…';if(failed.length)return 'Tijdelijk geen update van '+failed.map(s=>papers[s]).join(', ');return stamp()}
const sameDayTime=new Intl.DateTimeFormat('nl-NL',{hour:'2-digit',minute:'2-digit'}),olderDate=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short'});
function storyLine(g){
  const names=[...new Set(g.variants.map(sourceName))],a=g.a;
  const sources=(names.length>2?names.slice(0,2).join(' · ')+' +'+(names.length-2):names.join(' · '));
  const when=a.date?(new Date(a.date).toDateString()===new Date().toDateString()?sameDayTime:olderDate).format(a.date):'';
  return [sources,when].filter(Boolean).join(' · ')+(g.discover?'  ✧':'');
}
function render(){if(opened)return;profileUI();order=ranked();const nodes=order.slice(0,shown).map((g,i)=>{const a=g.a,n=el('li','row'),body=el('div'),meta=el('div','meta',storyLine(g));const link=button('title',a.title,()=>openArticle(g,a,link));link.setAttribute('aria-haspopup','dialog');link.dataset.story=a.id;const deck=el('p','deck',short(a));deck.dataset.deck=a.id;body.append(link,deck,meta);const acts=el('div','actions');for(const val of [1,-1]){const b=button('vote',val===1?'+':'−',()=>vote(g,i,val));b.setAttribute('aria-label',(val===1?'Meer zoals dit':'Verbergen en minder zoals dit')+' · '+a.title);if(val===1)b.setAttribute('aria-pressed',String(state.votes[g.k]?.v===1));acts.append(b)}n.append(body,acts);return n});$('list').replaceChildren(...nodes);$('more').hidden=order.length<=shown;$('empty').hidden=nodes.length>0;$('empty').textContent=!state.sources.length?'Kies bovenaan een krant.':loading?'Koppen ophalen…':selectedTopic?'Geen verhalen voor dit onderwerp in deze editie.':$('q').value.trim()?'Geen koppen voor deze zoekopdracht.':'Er zijn nu geen koppen beschikbaar.';syncFocus();if(!undoAction)feedback(blurb());if(!loading&&!opened){prewarm();fetchIntros()}}
function vote(g,i,val){const prev=state.votes[g.k],before=order.slice(),toggle=prev?.v===val;if(toggle)delete state.votes[g.k];else state.votes[g.k]={v:val,tags:g.a.tags,aliases:g.aliases,titel:g.a.title,onderwerpVersie:val===1?1:0,onderwerpen:val===1?topicLabels(g.a):[],at:Date.now()};if(val===1&&!toggle)distil(g.k,g.a);frozen=before.slice(0,i+(val===1?1:0));persist();feedback(val===-1?'Kop verborgen':toggle?'Plus teruggenomen':'Meer zoals dit',()=>{if(prev)state.votes[g.k]=prev;else delete state.votes[g.k];frozen=before.slice(0,shown);persist();feedback('Keuze hersteld');render()});render();const row=$('list').children[Math.min(i,$('list').children.length-1)];row?.querySelectorAll('.vote')[val===1?0:1]?.focus({preventScroll:true})}
function syncFocus(){const term=$('q').value.trim(),f=validFocus();$('pin').hidden=!term||norm(term)===norm(f);$('pin').textContent='Geef ‘'+term+'’ 24 uur voorrang';$('unpin').hidden=!f;$('unpin').textContent=f+' · voorrang ×';$('focusbar').hidden=$('pin').hidden&&$('unpin').hidden}
function reset(){frozen=[];shown=12;undoAction=null;render()}
function scheduleExpiry(){clearTimeout(focusTimer);if(!state.focus)return;const t=state.focus.until-Date.now();if(t<=0){state.focus=null;persist();reset()}else focusTimer=setTimeout(scheduleExpiry,Math.min(day,t+10))}
$('pin').onclick=()=>{const term=$('q').value.trim();if(!term)return;state.focus={term,until:Date.now()+day};$('q').value='';persist();reset();scheduleExpiry()};
$('unpin').onclick=()=>{state.focus=null;persist();reset();scheduleExpiry()};$('q').oninput=reset;$('more').onclick=()=>loadNext(true);$('undo').onclick=()=>undoAction?.();
$('settingsBtn').onclick=()=>{renderTopicSettings();$('preferences').showModal();$('settingsClose').focus({preventScroll:true})};
$('settingsClose').onclick=()=>$('preferences').close();
$('preferences').addEventListener('click',ev=>{const d=$('preferences'),r=d.getBoundingClientRect();if(ev.target===d&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom))d.close()});
function mixUi(){$('mix').value=state.mix;$('mixCaption').textContent=state.mix+'%';$('percent').value=state.mix+'%'}
$('mix').oninput=()=>{state.mix=Number($('mix').value);mixUi();persist();reset()};
for(const [key,label] of Object.entries(papers)){const x=el('label'),ch=el('input');ch.type='checkbox';ch.value=key;ch.checked=state.sources.includes(key);x.append(ch,document.createTextNode(label));$('sourceChecks').append(x);ch.onchange=()=>{state.sources=[...$('sourceChecks').querySelectorAll(':checked')].map(n=>n.value);persist();reset();refresh(true)}}mixUi();
function version(a){return [a.title,a.intro?.length,a.body?.length,a.intro?.slice(-64),a.body?.slice(-64)].join('|')}
function cached(a){const c=insights[a.id];return c&&c.ver===version(a)&&Date.now()-c.at<(c.data.beperkt?900000:3*day)?c.data:null}
function rememberInsight(a,data){insights[a.id]={at:Date.now(),ver:version(a),data};const keys=Object.keys(insights).sort((i,j)=>insights[j].at-insights[i].at);for(const key of keys.slice(85))delete insights[key];save(insightKey,insights);const deck=document.querySelector('[data-deck="'+a.id+'"]');if(deck&&data.kort&&!opened)deck.textContent=shortened(data.kort,145)}
function insight(a){if(a.source==='yt'){const hit=cached(a);if(hit)return Promise.resolve(hit);const text=(a.intro||'').trim();const req=text.length>=45?fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({krant:'yt',titel:a.title,tekst:text,soort:'video'}),signal:AbortSignal.timeout(95000)}):fetch('/news?video='+encodeURIComponent(a.id.slice(3)),{signal:AbortSignal.timeout(95000)});return req.then(async r=>{if(!r.ok)throw Error();const j=await r.json();rememberInsight(a,j);return j})}if(a.imported){if(a.insight)return Promise.resolve(a.insight);if(!a.job){a.job=fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({krant:a.source,titel:a.title,tekst:a.body,soort:a.browserTekst?'browser':'selectie'}),signal:AbortSignal.timeout(105000)}).then(async r=>{if(!r.ok)throw Error('analyse');return a.insight=await r.json()}).finally(()=>{delete a.job})}return a.job}const hit=cached(a);if(hit)return Promise.resolve(hit);const k=a.id+version(a);if(!pending.has(k)){const params=new URLSearchParams({feed:a.source,analyse:a.id});pending.set(k,fetch('/news?'+params,{credentials:'same-origin',signal:AbortSignal.timeout(105000)}).then(async r=>{if(r.status===404&&(a.body||a.intro||'').length>=45){r=await fetch('/news',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({krant:a.source,titel:a.title,tekst:(a.body||a.intro).slice(0,20000),soort:'editie'}),signal:AbortSignal.timeout(105000)})}if(!r.ok)throw Error('analyse');const j=await r.json();if(!j.samenvatting||!Array.isArray(j.analyse))throw Error('vorm');rememberInsight(a,j);return j}).finally(()=>pending.delete(k)))}return pending.get(k)}
function prewarm(){clearTimeout(preTimer);if(preCount>=2||document.hidden)return;preTimer=setTimeout(()=>{if(opened||document.hidden)return;const next=order.slice(0,2).map(g=>g.a).find(a=>!cached(a)&&!preSeen.has(a.id)&&(a.intro||a.body));if(next){preSeen.add(next.id);preCount++;insight(next).catch(()=>{}).finally(prewarm)}},950)}
function gradeButtons(a){const v=state.ratings[a.id]?.v;$('good').setAttribute('aria-pressed',String(v===1));$('bad').setAttribute('aria-pressed',String(v===-1))}
function fillInsight(a,j){if(opened?.a!==a)return;$('summary').textContent=j.beperkt?'Er is nog geen brontekst voor een samenvatting.':j.samenvatting;$('analysis').replaceChildren();for(const part of j.analyse){const box=el('div','analysis-part');box.append(el('strong','',part.kop),el('p','',part.tekst));$('analysis').append(box)}if(!j.analyse.length)$('analysis').append(el('p','hint',a.source==='yt'?'De videomaker heeft geen bruikbare beschrijving meegegeven. Open de video om te kijken.':'De feed bevat alleen de kop. Open het origineel in Chrome en keer terug. De lezer probeert dan je zichtbare artikeltekst opnieuw.'));$('basis').textContent='Gebaseerd op: '+j.basis+'.';$('retryAna').hidden=true}
function analyseOpen(a){const hit=a.insight||(!a.imported&&cached(a));if(hit){fillInsight(a,hit);return}$('retryAna').hidden=true;$('analysis').replaceChildren(el('p','hint','Analyse wordt gemaakt…'));insight(a).then(j=>fillInsight(a,j)).catch(()=>{if(opened?.a!==a)return;$('analysis').replaceChildren(el('p','hint','De analyse kon niet worden opgehaald.'));$('retryAna').hidden=false})}
const browserReads=new Map();
function fromBrowser(a){
  if(document.documentElement?.dataset.krantenExtensie!=='1'||a.imported)return Promise.resolve(null);
  const old=browserReads.get(a.url);if(old&&Date.now()-old.at<1800000)return Promise.resolve(old);
  return new Promise(resolve=>{
    const id=crypto.randomUUID();
    function finish(data){clearTimeout(timer);document.removeEventListener('hnkjn-krant-tekst',receive);resolve(data)}
    function receive(e){let d;try{d=JSON.parse(e.detail)}catch{return}if(d.id!==id)return;
      if(typeof d.tekst!=='string'||d.tekst.length<420){finish(null);return}
      const copy=prep({...a,body:d.tekst.slice(0,20000),imported:true,browserTekst:true,at:Date.now()});
      if(browserReads.size>15)browserReads.delete(browserReads.keys().next().value);browserReads.set(a.url,copy);finish(copy);
    }
    const timer=setTimeout(()=>finish(null),22000);
    document.addEventListener('hnkjn-krant-tekst',receive);document.dispatchEvent(new CustomEvent('hnkjn-krant-lees',{detail:JSON.stringify({id,url:a.url})}));
  });
}
function checkExtension(){const ok=document.documentElement?.dataset.krantenExtensie==='1';$('extOpties').hidden=!ok;$('extInstall').hidden=ok}
document.addEventListener('hnkjn-extensie-aan',checkExtension);checkExtension();
$('extOpties').onclick=()=>document.dispatchEvent(new Event('hnkjn-krant-opties'));
function showVersion(a){opened.a=a;$('readerMeta').textContent=sourceName(a)+(a.date?' · '+new Intl.DateTimeFormat('nl-NL',{dateStyle:'medium'}).format(a.date):'');$('readerTitle').textContent=a.title;$('original').href=safeUrl(a.url);$('original').setAttribute('aria-label','Open het origineel bij '+sourceName(a));$('original').textContent=a.source==='yt'?'Bekijk video ↗':'Origineel ↗';$('summary').textContent=shortened(a.intro||a.body||intros.get(a.id)||'Samenvatting ophalen…',580);$('basis').textContent=a.body?'Bron: artikeltekst uit de krantenfeed.':a.intro?'Bron: intro uit de krantenfeed.':'Bron: kop uit de nieuwsindex.';$('sourceText').open=false;$('sourceBody').textContent=a.body||a.intro||'';$('sourceText').hidden=!$('sourceBody').textContent;$('sbody').scrollTop=0;gradeButtons(a);const variants=opened.group.variants;$('versions').hidden=variants.length<2;$('versions').replaceChildren(...variants.map(v=>{const b=button('sourcechoice',sourceName(v),()=>showVersion(v));b.setAttribute('aria-pressed',String(v.id===a.id));return b}));
  if(a.source==='yt'||a.imported||document.documentElement?.dataset.krantenExtensie!=='1'){analyseOpen(a);return}
  $('retryAna').hidden=true;$('analysis').replaceChildren(el('p','hint','Artikel en analyse worden opgehaald…'));
  fromBrowser(a).then(copy=>{if(opened?.a!==a)return;if(copy){opened.a=copy;$('sourceBody').textContent=copy.body;$('sourceText').hidden=false;$('basis').textContent='Bron: zichtbare artikeltekst uit jouw browser.';analyseOpen(copy)}else analyseOpen(a)});
}
function openArticle(group,a,trigger){if(opened)return;clearTimeout(preTimer);frozen=order.slice(0,shown);opened={group,a,trigger,y:window.scrollY};if(!state.opens[group.k]){state.opens[group.k]={tags:a.tags,at:Date.now()};persist()}$('reader').showModal();showVersion(a);$('back').focus({preventScroll:true})}
function closeReader(){$('reader').close()}
$('reader').addEventListener('close',()=>{if(!opened||$('reader').open)return;const r=opened;opened=null;r.trigger.focus({preventScroll:true});if(Math.abs(window.scrollY-r.y)>1)window.scrollTo(0,r.y);prewarm()});
$('reader').addEventListener('cancel',e=>{e.preventDefault();closeReader()});$('back').onclick=closeReader;
function outside(e){const b=$('reader').getBoundingClientRect();return e.target===$('reader')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)}
let downOutside=false;$('reader').onpointerdown=e=>{downOutside=outside(e)};$('reader').onclick=e=>{if(downOutside&&outside(e))closeReader();downOutside=false};$('retryAna').onclick=()=>opened&&analyseOpen(opened.a);
function grade(v){if(!opened)return;const a=opened.a,old=state.ratings[a.id];if(old?.v!==v){state.ratings[a.id]={v,src:a.source,form:a.form,at:Date.now()};persist();feedback(v===1?'Artikel als goed beoordeeld':'Artikel als slecht beoordeeld',()=>{if(old)state.ratings[a.id]=old;else delete state.ratings[a.id];persist();feedback('Oordeel hersteld')})}closeReader()}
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
function cacheFeed(data){const copy={};for(const [k,f] of Object.entries(data)){copy[k]={...f,items:f.items.slice(0,k==='yt'?180:45).map(a=>({id:a.id,title:a.title,source:a.source,channel:a.channel,url:a.url,intro:(a.intro||'').slice(0,1800),body:(a.body||'').slice(0,9000),date:a.date,category:a.category}))}}save(feedKey,copy)}
async function refresh(force=false){if(loading){if(force)refreshAgain=true;return}requestYT(force);updateStories();const keys=state.sources.filter(s=>s!=='yt');if(!keys.length){announceFeed();return;}loading=true;const have=state.sources.some(s=>feed[s]?.items?.length);if(!have&&!opened)render();const next={...(waiting||feed)};const misses=[];
await Promise.all(keys.map(async s=>{try{const r=await fetch('/news?feed='+s,{credentials:'same-origin',signal:AbortSignal.timeout(26000)});if(!r.ok)throw Error();const j=await r.json();if(!Array.isArray(j.items)||!j.items.length)throw Error();if(j.stale)misses.push(s);next[s]=j}catch{misses.push(s)}}));if(feed.yt)next.yt=feed.yt;else delete next.yt;loading=false;failed=misses.filter(s=>state.sources.includes(s));const oldIds=new Set(Object.values(feed).flatMap(s=>(s.items||[]).map(a=>a.id))),fresh=keys.flatMap(s=>next[s]?.items||[]).filter(a=>!oldIds.has(a.id)).length;
if ((have && fresh && !force) || opened){waiting=next;$('fresh').hidden=false;$('fresh').textContent=fresh?fresh+' nieuwe koppen tonen':'Bijgewerkte editie tonen';if(!undoAction)feedback(blurb())}else{feed=next;waiting=null;includeHistory();cacheFeed(feed);$('fresh').hidden=true;if(!opened){if(!have||force)frozen=[];render()}}
announceFeed();if(!have&&!Object.values(next).some(s=>s.items?.length)){$('fresh').hidden=false;$('fresh').textContent='Opnieuw ophalen'}if(refreshAgain){refreshAgain=false;refresh(true)}}
$('fresh').onclick=()=>{if(waiting){feed=waiting;waiting=null;includeHistory();cacheFeed(feed);$('fresh').hidden=true;reset();window.scrollTo(0,0)}else refresh(true)};
let olderLoading=false,oldEnd=new Set(),pastArticles=new Map();
function includeHistory(){
  for(const [s,older] of pastArticles){if(!feed[s])continue;const known=new Set(feed[s].items.map(a=>a.id));feed[s].items.push(...older.filter(a=>!known.has(a.id)))}
}
async function loadNext(manual=false){
  if(opened||olderLoading||loading)return;
  if(order.length>shown){const first=shown;frozen=order.slice(0,shown);shown+=12;render();if(manual)$('list').children[first]?.querySelector('.title')?.focus({preventScroll:true});return}
  const sources=state.sources.filter(s=>s!=='yt'&&!oldEnd.has(s)&&feed[s]?.items?.some(a=>a.date));if(!sources.length)return;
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
document.addEventListener('visibilitychange',()=>{if(!document.hidden){scheduleExpiry();if(!opened)refresh();else if(opened.a.source!=='yt'&&!opened.a.imported&&document.documentElement.dataset.krantenExtensie==='1')showVersion(opened.a)}});document.addEventListener('hnkjn-krant-selectie',e=>{
  let d;try{d=JSON.parse(e.detail)}catch{return}
  if(!Object.hasOwn(papers,d.krant)||!safeUrl(d.url)||typeof d.tekst!=='string'||typeof d.titel!=='string')return;
  e.preventDefault();
  if(d.tekst.trim().length<45){feedback('Selecteer minstens 45 tekens in het artikel.');return;}
  const byUrl=a=>{try{const u=new URL(a);return u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'')}catch{return ''}};
  const match=Object.values(feed).flatMap(f=>f.items||[]).find(a=>byUrl(a.url)===byUrl(d.url));
  const a=prep({id:'selectie-'+d.id,source:d.krant,title:match?.title||d.titel,url:d.url,intro:'',body:d.tekst.slice(0,20000),date:match?.date||null,category:match?.category||'',imported:true});
  if(opened){opened.group={k:norm(a.title),variants:[a]};showVersion(a)}else openArticle({k:norm(a.title),variants:[a]},a,$('settingsBtn'));
  $('basis').textContent='Bron: jouw selectie uit de krant.';
});document.dispatchEvent(new Event('hnkjn-krant-klaar'));render();refresh();schedule();scheduleExpiry();setTimeout(repairPills,1500);
</script></body></html>
`;
