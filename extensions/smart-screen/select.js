(() => {
  if (globalThis.smartScreenCancel) globalThis.smartScreenCancel();
  const host = document.createElement('div');
  host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;display:block!important;cursor:crosshair!important;touch-action:none!important';
  const root = host.attachShadow({mode:'closed'});
  root.innerHTML='<style>*{box-sizing:border-box}.shade{position:absolute;inset:0;background:#09142355}.box{display:none;position:absolute;border:2px solid #fe6847;box-shadow:0 0 0 100vmax #09142366;pointer-events:none}.hint{position:absolute;top:20px;left:50%;transform:translateX(-50%);padding:10px 18px;border-radius:24px;background:#172521;color:white;font:600 14px system-ui;white-space:nowrap;pointer-events:none}</style><div class="shade"></div><div class="box"></div><div class="hint">Sleep rond de wijziging · klik om één onderdeel te kiezen · Esc sluit</div>';
  document.documentElement.append(host);
  let start;
  const box=root.querySelector('.box');
  const close=()=>{host.remove();window.removeEventListener('keydown',key,true);window.removeEventListener('resize',close);delete globalThis.smartScreenCancel;};
  function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}}
  window.addEventListener('keydown',key,true);window.addEventListener('resize',close);
  globalThis.smartScreenCancel=close;
  const rect=(x,y)=>({x:Math.min(x,start.x),y:Math.min(y,start.y),w:Math.abs(x-start.x),h:Math.abs(y-start.y)});
  host.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();host.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY};root.querySelector('.shade').hidden=true;};
  host.onpointermove=e=>{if(!start)return;const r=rect(e.clientX,e.clientY);Object.assign(box.style,{display:'block',left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});};
  host.onpointercancel=close;
  host.onpointerup=async e=>{
    if(!start)return;
    const r=rect(e.clientX,e.clientY);close();
    const clicked = r.w < 6 && r.h < 6;
    const el = document.elementFromPoint(clicked ? e.clientX : r.x + r.w / 2, clicked ? e.clientY : r.y + r.h / 2);
    let project;
    if (['hnkjn.me','hjdk-api-henq.vercel.app'].includes(location.host) && ['/', '/dashboard','/api/mm/dashboard'].includes(location.pathname.replace(/\/$/, '') || '/')) {
      const card = el?.closest('[data-doelo-project], [data-project]');
      const active = document.querySelector('#project-list [role="option"][aria-selected="true"]');
      project = card?.dataset.doeloProject ?? card?.dataset.project ?? active?.dataset.project;
      if (typeof project !== 'string' || !/^[a-z0-9-]{0,30}$/.test(project)) project = undefined;
    }
    if(clicked){
      const b=el?.getBoundingClientRect();
      if(!b)return;
      r.x=Math.max(0,b.left-10);r.y=Math.max(0,b.top-10);
      r.w=Math.min(innerWidth,b.right+10)-r.x;r.h=Math.min(innerHeight,b.bottom+10)-r.y;
    }
    if(r.w<4||r.h<4)return;
    await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
    const result=await chrome.runtime.sendMessage({type:'crop',r,view:{w:innerWidth,h:innerHeight},url:location.href,project});
    if(result?.error)alert(result.error);
  };
})();
