let pending=false;
async function lees(){if(pending)return;pending=true;try{
  const item=await chrome.runtime.sendMessage({type:'read'});if(!item)return;
  const evt=new CustomEvent('hnkjn-krant-selectie',{cancelable:true,detail:JSON.stringify(item)});
  if(!document.dispatchEvent(evt)) await chrome.runtime.sendMessage({type:'done',id:item.id});
}finally{pending=false}}
chrome.runtime.onMessage.addListener(m=>{if(m?.type==='check')lees().catch(()=>{});});
document.addEventListener('hnkjn-krant-klaar',()=>lees().catch(()=>{}));
lees().catch(()=>{});
