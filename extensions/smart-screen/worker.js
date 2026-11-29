import { dashboardHost, projectPage } from './project.js';
const origin = 'https://' + dashboardHost;
const bridgeURL = origin + '/api/mm/dashboard?scherm=koppel';
const session = chrome.storage.session;
const pause = ms => new Promise(resolve => setTimeout(resolve,ms));

chrome.action.onClicked.addListener(async tab => {
  try {
    if (!/^https?:/.test(tab.url || '')) throw Error('Open een gewone projectpagina.');
    await chrome.action.setBadgeText({tabId:tab.id,text:''});
    await chrome.scripting.executeScript({target:{tabId:tab.id},files:['select.js']});
  } catch {
    await chrome.action.setBadgeText({tabId:tab.id,text:'!'});
    await chrome.action.setTitle({tabId:tab.id,title:'Deze pagina staat geen selectie toe. Open een gewone projectpagina.'});
  }
});

async function activeSource(tab) {
  const [current] = await chrome.tabs.query({windowId:tab.windowId,active:true});
  if (current?.id !== tab.id || current.url !== tab.url) throw Error('De pagina is gewisseld. Selecteer de uitsnede opnieuw.');
}

async function capture(msg,tab) {
  const source = await chrome.tabs.captureVisibleTab(tab.windowId,{format:'png'});
  await activeSource(tab);
  const bitmap = await createImageBitmap(await (await fetch(source)).blob());
  const rx = bitmap.width / msg.view.w, ry = bitmap.height / msg.view.h;
  const left=Math.max(0,Math.floor(msg.r.x*rx)), top=Math.max(0,Math.floor(msg.r.y*ry));
  const w=Math.min(bitmap.width-left,Math.round(msg.r.w*rx)), h=Math.min(bitmap.height-top,Math.round(msg.r.h*ry));
  if (!(w>0 && h>0)) {bitmap.close(); throw Error('Selectie valt buiten het scherm.');}
  const scale=Math.min(1,1440/w,1050/h);
  const canvas=new OffscreenCanvas(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
  canvas.getContext('2d').drawImage(bitmap,left,top,w,h,0,0,canvas.width,canvas.height);
  bitmap.close();
  const blob=await canvas.convertToBlob({type:'image/jpeg',quality:.85});
  const bytes=new Uint8Array(await blob.arrayBuffer());
  let raw='';
  for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return 'data:image/jpeg;base64,'+btoa(raw);
}

async function openEditor(msg,sender) {
  const tab = sender.tab;
  if (!tab?.active || sender.frameId !== 0 || sender.url !== msg.url) throw Error('Open Smart Screen opnieuw op de actieve pagina.');
  await activeSource(tab);
  const evidence=msg.type==='crop'?{jpeg:await capture(msg,tab)}:{zonderBeeld:true};
  const id=crypto.randomUUID(), url=projectPage(tab.url,msg.project);
  await session.set({['draft:'+id]:{id,url,...evidence,tabId:tab.id,windowId:tab.windowId}});
  try {
    const editor=await chrome.windows.create({url:chrome.runtime.getURL('editor.html')+'#'+id,type:'popup',width:690,height:790,focused:true});
    if(editor.tabs?.[0])await session.set({['owner:'+id]:editor.tabs[0].id});
  } catch (e) {await session.remove('draft:'+id);throw e;}
  return {ok:true};
}

let opening;
async function bridgeTab(windowId) {
  let {bridgeId} = await session.get('bridgeId');
  let tab=bridgeId && await chrome.tabs.get(bridgeId).catch(()=>null);
  if (!tab || (tab.url && !tab.url.startsWith(bridgeURL) && !tab.url.startsWith('https://vercel.com/'))) {
    tab=await chrome.tabs.create({url:bridgeURL,windowId,active:false});
    await session.set({bridgeId:tab.id});
  }
  for(let i=0;i<40;i++){
    tab=await chrome.tabs.get(tab.id);
    if(tab.status==='complete' && tab.url===bridgeURL) return tab.id;
    if(tab.status==='complete' && tab.url && tab.url!==bridgeURL && tab.url!=='about:blank') break;
    await pause(150);
  }
  throw Error('Open de dashboardlogin, rond het inloggen af en klik op Opnieuw verbinden.');
}
async function api(mode,payload,windowId) {
  opening ||= bridgeTab(windowId).finally(()=>{opening=undefined;});
  const tabId=await opening;
  const [answer]=await chrome.scripting.executeScript({target:{tabId},func:async (mode,data,expected)=>{
    if(location.href!==expected) return {error:'Log eerst in op je dashboard.'};
    const csrf=document.querySelector('meta[name="scherm-sessie"]')?.content;
    if(!csrf)return {error:'De dashboardverbinding is verlopen. Open de dashboardlogin opnieuw.'};
    const options=data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,csrf})}:{};
    try{
      const r=await fetch('/api/mm/dashboard?scherm='+mode,{...options,credentials:'same-origin',signal:AbortSignal.timeout(25000)});
      const body=await r.json();
      return r.ok?body:{error:body.fout||'Het dashboard kon de aanvraag niet verwerken.'};
    }catch{return {error:'Geen bevestiging ontvangen. Probeer opnieuw met dezelfde selectie.'};}
  },args:[mode,payload??null,bridgeURL]});
  if(!answer?.result || answer.result.error)throw Error(answer?.result?.error||'Open de dashboardlogin opnieuw.');
  return answer.result;
}
async function handle(msg,sender){
  if(msg.type==='crop' || msg.type==='note')return openEditor(msg,sender);
  if(!sender.url?.startsWith(chrome.runtime.getURL('editor.html')+'#'))throw Error('Onbekende afzender.');
  const id=new URL(sender.url).hash.slice(1),key='draft:'+id,draft=(await session.get(key))[key];
  if(!draft)throw Error('De selectie is verlopen. Maak een nieuwe selectie.');
  if(msg.type==='draft')return draft;
  if(msg.type==='projects'){
    const cached=(await session.get('projectCatalog')).projectCatalog;
    if(!msg.refresh && cached && Date.now()-cached.time<5*60000)return cached.data;
    const data=await api('projecten',null,draft.windowId);
    await session.set({projectCatalog:{time:Date.now(),data}});
    return data;
  }
  if(msg.type==='login'){
    const {bridgeId}=await session.get('bridgeId');
    let t=bridgeId && await chrome.tabs.get(bridgeId).catch(()=>null);
    if(t)t=await chrome.tabs.update(t.id,{active:true,url:bridgeURL});else t=await chrome.tabs.create({url:bridgeURL,windowId:draft.windowId});
    await session.set({bridgeId:t.id});await chrome.windows.update(t.windowId,{focused:true});return {ok:true};
  }
  if(msg.type==='send'){
    const evidence=draft.zonderBeeld?{zonderBeeld:true}:{jpeg:msg.jpeg};
    const result=await api('taak',{id,url:draft.url,project:msg.project,keuze:msg.keuze,opdracht:'oplossen-en-publiceren',note:msg.note,...evidence},draft.windowId);
    if(!result.ok || !result.taak)throw Error('Er is geen taaknummer ontvangen.');
    await chrome.action.setBadgeBackgroundColor({color:'#237650'}).catch(()=>{});
    await chrome.action.setBadgeText({tabId:draft.tabId,text:'✓'}).catch(()=>{});
    await chrome.action.setTitle({tabId:draft.tabId,title:'Taak '+result.taak+' ontvangen · selecteer opnieuw'}).catch(()=>{});
    return result;
  }
  if(msg.type==='clear'){await session.remove(key);return {ok:true};}
  throw Error('Onbekende actie.');
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{handle(msg,sender).then(reply,e=>reply({error:e.message||'Probeer opnieuw.'}));return true;});
chrome.tabs.onRemoved.addListener(async tabId=>{
  const all=await session.get(null),keys=Object.keys(all).filter(k=>k.startsWith('owner:')&&all[k]===tabId);
  for(const k of keys)await session.remove([k,'draft:'+k.slice(6)]);
});
