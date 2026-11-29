import { projectMatch } from './project.js';
import { bindDictation } from './dictation.js';
const by=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),image=new Image(),arrows=[];
const note=by('note');
let draft,ready=false,busy=false,dictating=false,pending;
const request=async (type,fields={})=>{const r=await chrome.runtime.sendMessage({type,...fields});if(!r||r.error)throw Error(r?.error||'Geen antwoord ontvangen.');return r;};
const message=(s,bad=false)=>{by('status').textContent=s;by('status').className=bad?'error':'';};
function enable(){
  const extra=note.value.trim().length-note.maxLength;
  by('note-limit').hidden=extra<=0;
  by('note-limit').textContent=extra>0?'Kort je opdracht met '+extra+' tekens in om te versturen.':'';
  const evidenceReady=draft && (draft.zonderBeeld || image.naturalWidth>0);
  by('submit').disabled=busy || dictating || !ready || !evidenceReady || !by('project').value || !note.value.trim() || extra>0;
  by('dictate').disabled=busy;
  note.readOnly=busy;
}
const speech=bindDictation({field:note,button:by('dictate'),status:by('speech-status'),preview:by('speech-preview'),
  onActive(active){dictating=active;enable();}});
function point(event){const r=canvas.getBoundingClientRect();return {x:(event.clientX-r.left)*canvas.width/r.width,y:(event.clientY-r.top)*canvas.height/r.height};}
function draw(){
  if(!image.naturalWidth)return;ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const width=Math.max(3,Math.min(canvas.width,canvas.height)/52);
  for(const [a,b] of pending?[...arrows,pending]:arrows){
    const angle=Math.atan2(b.y-a.y,b.x-a.x),length=width*4;
    ctx.lineJoin='round';ctx.lineCap='round';
    for(const [color,line] of [['white',width+3],['#d8401c',width]]){
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
      ctx.moveTo(b.x-length*Math.cos(angle-.52),b.y-length*Math.sin(angle-.52));
      ctx.lineTo(b.x,b.y);ctx.lineTo(b.x-length*Math.cos(angle+.52),b.y-length*Math.sin(angle+.52));
      ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();
    }
  }
  by('undo').hidden=!arrows.length;
}
canvas.onpointerdown=e=>{if(busy||!image.naturalWidth)return;canvas.setPointerCapture(e.pointerId);const p=point(e);pending=[p,p];};
canvas.onpointermove=e=>{if(!pending)return;pending[1]=point(e);draw();};
canvas.onpointercancel=()=>{pending=null;draw();};
canvas.onpointerup=e=>{if(!pending)return;const b=point(e);let a=pending[0];if(Math.hypot(a.x-b.x,a.y-b.y)<5){const d=Math.min(56,canvas.width*.22,canvas.height*.25);a={x:b.x+(b.x<canvas.width/2?d:-d),y:b.y+(b.y<canvas.height/2?d:-d)};}arrows.push([a,b]);pending=null;draw();by('note').focus();};
by('undo').onclick=()=>{arrows.pop();draw();};
let manual = false;
function showProject(id, reason) {
  const select = by('project');
  select.value = id || '';
  const chosen = !!select.value;
  by('project-name').textContent = chosen ? select.selectedOptions[0].text : reason;
  by('change').hidden = !chosen;
  by('pick').hidden = chosen;
}
async function projects(refresh = false) {
  ready=false; enable();
  try {
    const {projecten} = await request('projects', {refresh});
    const prior = manual && by('project').value;
    const select = by('project');
    select.replaceChildren(new Option('Kies project…',''));
    for (const p of projecten) select.add(new Option(p.naam,p.id));
    const match = projectMatch(draft.url,projecten);
    const stored = (await chrome.storage.local.get('pageChoices')).pageChoices || [];
    const remembered = stored.find(item => item.url === draft.url && projecten.some(p => p.id === item.project))?.project;
    manual = !!(prior || remembered);
    showProject(prior || remembered || match.project, match.reden);
    ready = true; by('connection').hidden = true; message(''); enable();
  } catch(e) {by('connection').hidden=false;message(e.message,true);}
}
by('change').onclick=()=>{by('pick').hidden=false;by('change').hidden=true;by('project').focus();};
by('retry').onclick=()=>projects(true);
by('login').onclick=()=>request('login').catch(e=>message(e.message,true));
by('project').onchange=()=>{manual=true;showProject(by('project').value,'Kies een project');enable();};
note.oninput=enable;
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){
    e.preventDefault();
    if(!speech.stop() && !by('submit').disabled)document.querySelector('form').requestSubmit();
  }
  if(e.key==='Escape'&&!busy){e.preventDefault();if(!speech.stop())window.close();}
});
document.querySelector('form').onsubmit=async e=>{
  e.preventDefault();if(by('submit').disabled)return;
  busy=true;enable();message('Taak versturen…');
  try{
    const project=by('project').value;
    const payload={project,keuze:manual?'handmatig':'herkend',note:note.value.trim()};
    if(!draft.zonderBeeld){
      payload.jpeg=canvas.toDataURL('image/jpeg',.85);
      if(payload.jpeg.length>1200000)payload.jpeg=canvas.toDataURL('image/jpeg',.58);
      if(payload.jpeg.length>1200000)throw Error('De uitsnede is te groot. Selecteer een kleiner deel.');
    }
    const result=await request('send',payload);
    const accepted = [...by('project').options].find(p=>p.value===(result.project || project));
    message(result.voorbeeld ? 'In het echt krijg je hier je taaknummer.' : 'Taak '+result.taak+' staat bij '+(accepted?.text || result.project)+'.');
    if(result.volg){by('follow').href=result.volg;by('follow').hidden=false;}
    by('submit').textContent='Ontvangen ✓';
    if(manual && (!result.project || result.project===project)){
      const choices=(await chrome.storage.local.get('pageChoices').catch(()=>({}))).pageChoices || [];
      await chrome.storage.local.set({pageChoices:[{url:draft.url,project},...choices.filter(c=>c.url!==draft.url)].slice(0,60)}).catch(()=>{});
    }
    await request('clear').catch(()=>{});if(!result.voorbeeld)setTimeout(()=>window.close(),2200);
  }catch(err){busy=false;enable();message(err.message,true);by('connection').hidden=false;}
};
(async()=>{
  try{draft=await request('draft');by('source').textContent=new URL(draft.url).hostname;
    if(!draft.zonderBeeld){
      by('with-image').hidden=false;
      image.onload=()=>{canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;draw();enable();};
      image.src=draft.jpeg;
    }
    if(document.activeElement===document.body)note.focus();
    await projects();
  }catch(e){message(e.message,true);}
})();
