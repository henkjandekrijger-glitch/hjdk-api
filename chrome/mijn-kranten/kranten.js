const url='https://hnkjn.me/news', reader='https://hjdk-api-henq.vercel.app/news';
const papers={'ad.nl':'ad','volkskrant.nl':'vk','telegraaf.nl':'tg','nrc.nl':'nrc','trouw.nl':'tr','parool.nl':'par',"nytimes.com": "nyt", "finance.yahoo.com": "yahoo", "zerohedge.com": "zh", "cnn.com": "cnn"};
const patterns=Object.keys(papers).map(d=>'https://*.'+d+'/*');
chrome.runtime.onInstalled.addListener(()=>chrome.contextMenus.create({id:'analyse',title:'Analyseer selectie in Mijn kranten',contexts:['selection'],documentUrlPatterns:patterns}));
async function openReader(){
  const [existing]=await chrome.tabs.query({url:reader+'*',currentWindow:true});
  if(existing && new URL(existing.url).pathname==='/news'){await chrome.tabs.update(existing.id,{active:true});return existing.id;}
  return (await chrome.tabs.create({url})).id;
}
chrome.action.onClicked.addListener(()=>{openReader().catch(()=>{});});
chrome.contextMenus.onClicked.addListener(async(info,tab)=>{
  if(info.menuItemId!=='analyse'||!info.pageUrl||!info.selectionText)return;
  const article=new URL(info.pageUrl), domain=Object.keys(papers).find(d=>article.hostname===d||article.hostname.endsWith('.'+d));
  if(!domain)return;
  const body=info.selectionText.trim().slice(0,20000);
  const item={krant:papers[domain],titel:(tab?.title||body.slice(0,85)).slice(0,350),url:article.origin+article.pathname,tekst:body,at:Date.now(),id:crypto.randomUUID()};
  await chrome.storage.session.set({selection:item});
  const id=await openReader();await chrome.tabs.sendMessage(id,{type:'check'}).catch(()=>{});
});
chrome.runtime.onMessage.addListener((message,sender,respond)=>{
  if(!sender.tab || !sender.url || new URL(sender.url).origin+new URL(sender.url).pathname!==reader || !['read','done'].includes(message?.type))return;
  (async()=>{
    const {selection}=await chrome.storage.session.get('selection');
    if (!selection)return null;
    if(Date.now()-selection.at>600000 || (message.type==='done' && message.id===selection.id)) {await chrome.storage.session.remove('selection');return null;}
    return message.type==='read'?selection:null;
  })().then(respond,()=>respond(null));
  return true;
});
function zichtbaarArtikel(){
  const title=document.querySelector('h1')?.innerText?.trim();
  if(!title)return '';
  // A blocking consent or subscription dialog requires interaction at the publisher.
  const visible=e=>e.checkVisibility?e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}):e.getClientRects().length>0;
  if([...document.querySelectorAll('dialog[open],[aria-modal=true],[id*=paywall i],[class*=paywall-overlay i]')].some(e=>visible(e)&&e.getBoundingClientRect().height>60))return '';
  const root=document.querySelector('[itemprop=articleBody]')||document.querySelector('h1')?.closest('article')||document.querySelector('main')||document.querySelector('article');
  if(!root)return '';
  const blocks=[...root.querySelectorAll('p')].filter(p=>{
    if(!visible(p)||p.closest('aside,nav,footer,form,[hidden],[aria-hidden=true],[inert],[role=dialog],[class*=recommend i],[class*=related i]'))return false;
    const box=p.getBoundingClientRect();
    if(box.width<70||box.height<8)return false;
    for(let a=p;a&&a!==document.documentElement;a=a.parentElement){
      const css=getComputedStyle(a),clip=a.getBoundingClientRect();
      if(css.visibility==='hidden'||Number(css.opacity)<.1||css.display==='none')return false;
      if(['hidden','clip'].includes(css.overflowY)&&box.bottom>clip.bottom+2)return false;
    }
    return true;
  }).map(p=>p.innerText.trim()).filter(t=>t.length>35);
  const body=[...new Set(blocks)].join('\n\n').slice(0,20000);
  if(body.length<420 || /log in om (verder|dit artikel)|neem een abonnement om (verder|dit artikel)|abonneer om (verder|dit artikel)/i.test(body))return '';
  return body;
}
async function openArticleText(raw,readerTab){
  const u=new URL(raw),domain=Object.keys(papers).find(d=>u.hostname===d||u.hostname.endsWith('.'+d));
  if(!domain||u.protocol!=='https:'||u.username||u.password||u.port||u.pathname.length<7)return '';
  const pattern='https://*.'+domain+'/*';
  if(!await chrome.permissions.contains({origins:[pattern]}))return '';
  const key=v=>{const a=new URL(v);return a.hostname.replace(/^www\./,'')+a.pathname.replace(/\/$/,'')};
  const existing=(await chrome.tabs.query({url:pattern,windowId:readerTab.windowId})).find(t=>t.url&&key(t.url)===key(raw));
  const tab=existing||await chrome.tabs.create({url:u.href,active:false,windowId:readerTab.windowId});
  try{
    for(const delay of [0,350,700,1100,1600,2300,3200,4000,4500]){
      if(delay)await new Promise(r=>setTimeout(r,delay));
      const current=await chrome.tabs.get(tab.id);if(!current.url||current.url==='about:blank')continue;
      if(key(current.url)!==key(raw))return '';
      const result=await chrome.scripting.executeScript({target:{tabId:tab.id},func:zichtbaarArtikel}).catch(()=>[]);
      if(result[0]?.result)return result[0].result;
    }
    return '';
  }finally{
    if(!existing){const t=await chrome.tabs.get(tab.id).catch(()=>null);if(t&&!t.active)await chrome.tabs.remove(tab.id).catch(()=>{});}
  }
}
chrome.runtime.onMessage.addListener((m,sender,respond)=>{
  if(!sender.tab||!sender.url||new URL(sender.url).origin+new URL(sender.url).pathname!==reader)return;
  if(m?.type==='settings'){chrome.runtime.openOptionsPage();return;}
  if(m?.type!=='article')return;
  openArticleText(m.url,sender.tab).then(t=>respond(t),()=>respond(''));return true;
});

function subscriptionCards() {
  if(location.pathname!=='/feed/subscriptions')return [];
  const area=document.querySelector('ytd-browse[page-subtype=subscriptions]') || document.querySelector('main, ytd-page-manager');
  if(!area)return [];
  const cards=area.querySelectorAll('ytd-rich-item-renderer,ytd-grid-video-renderer,ytd-video-renderer,yt-lockup-view-model');
  const entries=new Map();
  for(const card of cards){
    if(card.closest('ytd-ad-slot-renderer,ytd-promoted-video-renderer,ytd-rich-shelf-renderer,[hidden]'))continue;
    const link=card.querySelector('a#video-title-link,a#video-title,a.yt-lockup-metadata-view-model__title,a[href*="/watch?v="][title],h3 a[href*="/watch?v="]');
    if(!link)continue;
    const url=new URL(link.href,location.href);
    const id=url.searchParams.get('v');
    if(url.pathname!=='/watch'||!/^[-\w]{11}$/.test(id||''))continue;
    const title=(link.title||link.textContent||'').trim();
    const creator=card.querySelector('ytd-channel-name a,a[href^="/@"],a[href^="/channel/"]');
    const channel=(creator?.textContent||'').trim();if(!title||!channel)continue;
    const desc=card.querySelector('#description-text,#description,#description-snippet')?.innerText?.trim()||'';
    entries.set(id,{id:'yt-'+id,source:'yt',title:title.slice(0,350),url:'https://www.youtube.com/watch?v='+id,channel:channel.slice(0,100),category:'Video',intro:desc.slice(0,800),body:'',date:null});
    if(entries.size===36)break;
  }
  return [...entries.values()];
}
async function subscribedVideos(tabInfo){
  const url='https://www.youtube.com/feed/subscriptions';
  if(!await chrome.permissions.contains({origins:['https://*.youtube.com/*']}))return {status:'toestemming',items:[]};
  const existing=(await chrome.tabs.query({url:url+'*',windowId:tabInfo.windowId}))[0];
  const tab=existing||await chrome.tabs.create({url,active:false,windowId:tabInfo.windowId});
  try {
    for(const wait of [200,450,850,1500,2300,3500,4000]){
      await new Promise(r=>setTimeout(r,wait));
      const t=await chrome.tabs.get(tab.id);if(!t.url||!t.url.startsWith(url))continue;
      const result=await chrome.scripting.executeScript({target:{tabId:t.id},func:subscriptionCards}).catch(()=>[]);
      if(result[0]?.result?.length)return {status:'ok',items:result[0].result};
    }
    return {status:'leeg',items:[]};
  } finally {if(!existing){const t=await chrome.tabs.get(tab.id).catch(()=>null);if(t&&!t.active)await chrome.tabs.remove(tab.id).catch(()=>{});}}
}
chrome.runtime.onMessage.addListener((m,sender,respond)=>{
  if(m?.type!=='subscriptions'||!sender.tab||!sender.url||new URL(sender.url).origin+new URL(sender.url).pathname!==reader)return;
  subscribedVideos(sender.tab).then(respond,()=>respond({status:'tijdelijk',items:[]}));return true;
});
