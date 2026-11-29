const url='https://hnkjn.me/news', reader='https://hjdk-api-henq.vercel.app/news';
const papers={'ad.nl':'ad','volkskrant.nl':'vk','telegraaf.nl':'tg','nrc.nl':'nrc','trouw.nl':'tr','parool.nl':'par'};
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
