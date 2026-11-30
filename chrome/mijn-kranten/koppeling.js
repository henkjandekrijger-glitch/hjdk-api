let pending=false;
async function lees(){if(pending)return;pending=true;try{
  const item=await chrome.runtime.sendMessage({type:'read'});if(!item)return;
  const evt=new CustomEvent('hnkjn-krant-selectie',{cancelable:true,detail:JSON.stringify(item)});
  if(!document.dispatchEvent(evt)) await chrome.runtime.sendMessage({type:'done',id:item.id});
}finally{pending=false}}
chrome.runtime.onMessage.addListener(m=>{if(m?.type==='check')lees().catch(()=>{});});
document.addEventListener('hnkjn-krant-klaar',()=>lees().catch(()=>{}));
lees().catch(()=>{});
document.documentElement.dataset.krantenExtensie='1';
document.dispatchEvent(new Event('hnkjn-extensie-aan'));
document.addEventListener('hnkjn-krant-opties',()=>chrome.runtime.sendMessage({type:'settings'}));
document.addEventListener('hnkjn-krant-lees',e=>{
  let ask;try{ask=JSON.parse(e.detail)}catch{return}
  if(!ask||typeof ask.url!=='string'||typeof ask.id!=='string')return;
  chrome.runtime.sendMessage({type:'article',url:ask.url}).catch(()=>'').then(article=>{
    const data=typeof article==='string'?{tekst:article}:article||{};
    document.dispatchEvent(new CustomEvent('hnkjn-krant-tekst',{detail:JSON.stringify({id:ask.id,tekst:data.tekst||'',volledig:data.volledig===true,beeld:data.beeld||null,beelden:data.beelden||[]})}));
  });
});
document.documentElement.dataset.krantenYoutube='1';
document.addEventListener('hnkjn-yt-ophalen',()=>{
  chrome.runtime.sendMessage({type:'subscriptions'}).catch(()=>({status:'tijdelijk',items:[]})).then(data=>{
    document.dispatchEvent(new CustomEvent('hnkjn-yt-resultaat',{detail:JSON.stringify(data)}));
  });
});
document.dispatchEvent(new Event('hnkjn-yt-klaar'));

document.addEventListener('hnkjn-yt-bronnen',()=>chrome.runtime.sendMessage({type:'subscriptionPage'}));
chrome.runtime.onMessage.addListener(m=>{if(m?.type==='channelsUpdated')document.dispatchEvent(new Event('hnkjn-yt-bijgewerkt'))});
