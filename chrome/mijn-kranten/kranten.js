const url='https://hnkjn.me/news', reader='https://hjdk-api-henq.vercel.app/news';
const papers={'ad.nl':'ad','volkskrant.nl':'vk','telegraaf.nl':'tg','nrc.nl':'nrc','trouw.nl':'tr','parool.nl':'par',"nytimes.com": "nyt", "finance.yahoo.com": "yahoo", "zerohedge.com": "zh", "cnn.com": "cnn"};
const patterns=Object.keys(papers).map(d=>'https://*.'+d+'/*');
chrome.runtime.onInstalled.addListener(()=>chrome.contextMenus.create({id:'analyse',title:'Analyseer selectie in Mijn kranten',contexts:['selection'],documentUrlPatterns:patterns}));
async function openReader(){
  const [existing]=await chrome.tabs.query({url:reader+'*',currentWindow:true});
  if(existing && new URL(existing.url).pathname==='/news'){await chrome.tabs.update(existing.id,{active:true});return existing.id;}
  return (await chrome.tabs.create({url})).id;
}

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
  if (document.readyState !== 'complete') return '';
  const title = document.querySelector('h1');
  if (!title?.innerText.trim()) return '';
  const visible = el => el.checkVisibility
    ? el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})
    : el.getClientRects().length > 0;
  const overlays = document.querySelectorAll('dialog[open],[aria-modal=true],[id*=paywall i],[class*=paywall-overlay i]');
  if ([...overlays].some(el => visible(el) && el.getBoundingClientRect().height > 60)) return '';

  const article = title.closest('article') || document.querySelector('article');
  const body = document.querySelector('[itemprop=articleBody]') || article;
  if (!body) return '';
  const excluded = 'aside,nav,footer,form,[hidden],[aria-hidden=true],[inert],[role=dialog],[class*=recommend i],[class*=related i]';
  const readable = el => {
    if (!visible(el) || el.closest(excluded)) return false;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const css = getComputedStyle(a), clip = a.getBoundingClientRect();
      if (css.visibility === 'hidden' || Number(css.opacity) < .1 || css.display === 'none') return false;
      if (['hidden','clip'].includes(css.overflowY) && box.bottom > clip.bottom + 2) return false;
    }
    return true;
  };
  const selector = 'p,h2,h3,h4,li,blockquote';
  const parts = [...body.querySelectorAll(selector)]
    .filter(el => !el.querySelector(selector) && readable(el))
    .map(el => el.innerText.trim()).filter(Boolean);
  const text = parts.join('\n\n');
  if (text.length < 45 || new TextEncoder().encode(text).length > 256*1024 ||
      /log in om (verder|dit artikel)|neem een abonnement om (verder|dit artikel)|abonneer om (verder|dit artikel)|(?:subscribe|sign in|log in) to (?:continue|read)/i.test(text)) return '';

  const photos = (article || body).querySelectorAll('figure img,[itemprop=image] img,img[itemprop=image]');
  const beelden = [...photos].filter(img => /^https:\/\//i.test(img.currentSrc || img.src) &&
    Math.max(img.naturalWidth, img.width) >= 320 && readable(img)).slice(0,32).map(photo => ({
    url: photo.currentSrc || photo.src,
    alt: photo.alt || '',
    bijschrift: photo.closest('figure')?.querySelector('figcaption')?.innerText.trim() || ''
  }));
  return {tekst:text, volledig:true, beeld:beelden[0] || null, beelden};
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

async function captureChannels(){
  if(location.hostname!=='www.youtube.com'||location.pathname!=='/feed/channels')return [];
  const area=document.querySelector('ytd-browse[page-subtype=channels],ytd-page-manager ytd-browse:not([hidden]),main');if(!area)return [];
  const list=new Map(),start=window.scrollY;let before=-1,unchanged=0;
  try{
    for(let pass=0;pass<36&&unchanged<3&&list.size<1500;pass++){
      const cards=area.querySelectorAll('ytd-channel-renderer,ytd-grid-channel-renderer,yt-lockup-view-model');
      for(const card of cards){
        const link=[...card.querySelectorAll('a[href]')].find(a=>/^\/(?:@[\w.%–~-]+|channel\/UC[\w-]{22})\/?$/iu.test(new URL(a.href,location.href).pathname));
        if(!link)continue;const path=new URL(link.href,location.href).pathname.replace(/\/$/,'');
        let key;try{key=decodeURIComponent(path.split('/').pop())}catch{continue}if(key.length>100)continue;
        const name=(card.querySelector('#channel-title,#text-container #text,h3')?.textContent||link.title||key).trim().slice(0,100);list.set(key,{key,name});
      }
      unchanged=before===list.size?unchanged+1:0;before=list.size;
      const last=cards[cards.length-1];if(last)last.scrollIntoView({block:'end'});else window.scrollTo(0,document.documentElement.scrollHeight);
      await new Promise(r=>setTimeout(r,450));
    }
  }finally{window.scrollTo(0,start)}
  return [...list.values()];
}
async function toolbar(tab){
  if(tab?.url && new URL(tab.url).origin+new URL(tab.url).pathname==='https://www.youtube.com/feed/channels'){
    const res=await chrome.scripting.executeScript({target:{tabId:tab.id},func:captureChannels});
    const items=res[0]?.result||[];
    if(items.length){await chrome.storage.local.set({ytChannels:items});const id=await openReader();await chrome.tabs.sendMessage(id,{type:'channelsUpdated'}).catch(()=>{});return;}
  }
  await openReader();
}
chrome.action.onClicked.addListener(tab=>toolbar(tab).catch(()=>{}));
chrome.runtime.onMessage.addListener((m,sender,respond)=>{
  if(!sender.tab||!sender.url||new URL(sender.url).origin+new URL(sender.url).pathname!==reader)return;
  if(m?.type==='subscriptions'){chrome.storage.local.get('ytChannels').then(v=>respond({channels:v.ytChannels||[],status:v.ytChannels?.length?'ok':'kanalen'}),()=>respond({channels:[],status:'tijdelijk'}));return true;}
  if(m?.type==='subscriptionPage'){chrome.tabs.create({url:'https://www.youtube.com/feed/channels',windowId:sender.tab.windowId,active:true});}
});
