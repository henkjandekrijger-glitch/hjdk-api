// Dedicated read-only browser runner. No AI tokens, no purchases/forms, no credentials on public sites.
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const require=createRequire(path.join(process.env.RUNNER_TEMP||process.cwd(),'oversight','runner.cjs'));
const {chromium,webkit}=require('playwright');
import {beveiligdeInlog} from '../lib/sensebrowser.js';
const HOST='hjdk-api-henq.vercel.app',API='https://'+HOST+'/api/mm/dashboard?sensebrowser=';
const SECRET=process.env.VERCEL_BYPASS||'';
const ownHost=h=>h===HOST||h==='hnkjn.me';
const host=u=>new URL(u).hostname.toLowerCase().replace(/^www\./,'');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const CHECKS={mobiel:{width:390,height:844},ipad:{width:768,height:1024},desktop:{width:1440,height:900}};
const event=process.env.GITHUB_EVENT_NAME||'';
const hourly=event==='schedule'||event==='repository_dispatch';
const full=!hourly||new Date().getUTCHours()===8;
// Na een uitrol (push naar main): pas meten als precies deze commit live staat; dan visuele regressie tegen het basisbeeld van vóór de uitrol.
const deploy=event==='push';
const SHA=(process.env.GITHUB_SHA||'').toLowerCase();
const version='2026-12-04.1';
const slotVan=(url,device)=>createHash('sha256').update(url+'|'+device).digest('hex').slice(0,32);
let cmpPage=null;
// Dagelijkse cognitieve SenseCheck (fase 2d): alleen op de runner, alleen bij een volledige ronde. Beelden blijven
// lokaal in RUNNER_TEMP voor de Claude-controleur; duurzame opslag blijft de privé Blob via de beschermde route.
const SENSE_DIR=process.env.SENSE_DIR&&full?process.env.SENSE_DIR:'';
function bewaarLokaal(p,rows){
  if(!SENSE_DIR)return;
  try{
    const dir=path.join(SENSE_DIR,p.project.replace(/[^a-z0-9-]/g,''));fs.mkdirSync(dir,{recursive:true});
    const obs=rows.map((r,i)=>{let beeld='';if(r.lokaal){beeld=i+'-'+r.device+'.jpg';fs.writeFileSync(path.join(dir,beeld),Buffer.from(r.lokaal,'base64'))}return {url:r.url,device:r.device,beeld,tests:r.tests}});
    fs.writeFileSync(path.join(dir,'observaties.json'),JSON.stringify({project:p.project,doel:p.doel||'',targets:(p.targets||[]).map(t=>t.url),observaties:obs},null,1));
  }catch(e){console.log('Lokale SenseCheck-map niet geschreven: '+(e.message||'').slice(0,80))}
}
async function basisBeeld(slot){
  try{const r=await fetch(API+'basis&slot='+slot,{headers:{'x-vercel-protection-bypass':SECRET},redirect:'error',signal:AbortSignal.timeout(20000)});
    if(r.status!==200)return null;return {b64:Buffer.from(await r.arrayBuffer()).toString('base64'),t:r.headers.get('x-basis-t')||''};
  }catch{return null}
}
// Pixelvergelijking in een aparte lege pagina (geen code in de gecontroleerde site), alleen bij gelijke afmetingen.
async function verschil(a,b){
  return cmpPage.evaluate(async([a,b])=>{
    const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='data:image/jpeg;base64,'+s});
    const [x,y]=await Promise.all([load(a),load(b)]);
    if(x.width!==y.width||x.height!==y.height)return 1;
    const w=Math.max(1,Math.round(x.width/4)),h=Math.max(1,Math.round(x.height/4)),px=im=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data};
    const p=px(x),q=px(y);let d=0;for(let i=0;i<p.length;i+=4)if(Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]))>48)d++;
    return d/(w*h);
  },[a,b]);
}
async function api(mode,body){
  if(!SECRET)throw Error('Vercel toegang ontbreekt');
  const r=await fetch(API+mode,{method:body?'POST':'GET',headers:{'x-vercel-protection-bypass':SECRET,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),redirect:'error',signal:AbortSignal.timeout(45000)});
  if(!r.ok)throw Error('Oversight endpoint HTTP '+r.status);
  const j=await r.json();if(!j.ok)throw Error('Oversight melding niet geaccepteerd');
  return j;
}
function result(status,bewijs){return {status,bewijs}}
function blocked(status){return [401,403,407,429].includes(status)}
function skipAll(reason){return Object.fromEntries(['http','render','layout','identity','cta','links'].map(k=>[k,result('niet-getest',reason)]))}
function safeLink(u,base){
  try{const a=new URL(u,base),b=new URL(base);return a.origin===b.origin&&a.protocol==='https:'&&!a.search&&!a.hash&&!/\/(?:api|admin|login|signin|logout|signout|checkout|cart|basket|pay|buy|order|delete|remove|unsubscribe|subscribe|go|redirect|register|signup|account|aanmelden|bestel|kopen|verwijder|uitloggen)(?:\/|$)/i.test(a.pathname)&&a.pathname!=='/'&&!/\.(?:pdf|zip|xml|json|jpg|png|svg)$/i.test(a.pathname)?a.href:null}catch{return null}
}
function safeRequest(req){
  if(!['GET','HEAD'].includes(req.method()))return false;
  try{const u=new URL(req.url());
    if(!['https:','http:'].includes(u.protocol)||u.username||u.password||/^(?:\d|\[)|(?:^|\.)(?:localhost|local|internal)$/.test(u.hostname))return false;
    if(/(?:^|[?&])(?:zet|verstuur|verwijder|aanzet|taakzet|run|cron|schrijf|doe|start|pak|token|bypass)=/i.test(u.search))return false;
    if(/\/(?:logout|signout|delete|remove|checkout|purchase|unsubscribe)(?:\/|$)/i.test(u.pathname))return false;
    if(/\/api\/mm\/(?:b|puit|uitkomst|klik|modalev|proefev|modalmail)(?:\/|$)/i.test(u.pathname))return false;
    return true;
  }catch{return false}
}
async function inspect(browser,target,device,repeat=false){
  if(target.skip)return {url:target.url,device,tests:skipAll(target.skip)};
  const viewport=CHECKS[device];
  const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:device==='mobiel',hasTouch:device!=='desktop',serviceWorkers:'block',acceptDownloads:false});
  let outside=false;
  await context.route('**/*',async route=>{
    const req=route.request();
    if(!safeRequest(req))return route.abort();
    const u=new URL(req.url());
    let mainNavigation=false;try{mainNavigation=req.isNavigationRequest()&&!req.frame().parentFrame()}catch{mainNavigation=req.isNavigationRequest()}
    if(mainNavigation&&!target.hosts.includes(host(req.url()))){outside=true;return route.abort()}
    if(target.private&&!ownHost(u.hostname))return route.abort();
    // Never let an untrusted public page request authenticated internal data.
    if(ownHost(u.hostname)){
      if(!target.private)return route.abort();
      if(u.hostname===HOST){
        if(!req.isNavigationRequest()&&!/^(?:\/(?:api\/mm\/dashboard|cm\.js|mmm\.js|favicon[^/]*|manifest[^/]*|static\/.*|assets\/.*))$/.test(u.pathname))return route.abort();
        // Fetch the exact protected origin without redirects; never forward a secret to a redirected destination.
        try{
          const r=await route.fetch({headers:{...req.headers(),'x-vercel-protection-bypass':SECRET},maxRedirects:0,timeout:22000});
          if(r.status()>=300&&r.status()<400)return route.abort();
          return route.fulfill({response:r});
        }catch{return route.abort()}
      }
    }
    return route.continue();
  });
  const page=await context.newPage();
  let tests={},jpeg='',capture=null,lokaal='';
  try{
    const res=await page.goto(target.url,{waitUntil:'domcontentloaded',timeout:22000});
    if(!res)throw Error('no_response');
    const status=res.status();
    if(blocked(status)){tests=skipAll('Toegang afgeschermd: HTTP '+status+'. Geen oordeel over UX.');return {url:target.url,device,tests}}
    if(status>=400){tests={...skipAll('Pagina kon niet worden beoordeeld.'),http:result('fout','HTTP '+status+' bij productiepagina.')};}
    else{
      tests.http=result('ok','HTTP '+status+' op productie, browsernavigatie geslaagd.');
      if(target.api){
        for(const k of ['render','layout','identity','cta','links'])tests[k]=result('nvt','Interne bron/API; geen visuele gebruikerspagina.');
      }else{
        await page.waitForTimeout(650);
        const metrics=await page.evaluate(()=>{
          const d=document.documentElement,b=document.body,can=document.querySelector('link[rel="canonical"]')?.getAttribute('href')||'';
          return {width:window.innerWidth,scroll:Math.max(d.scrollWidth,b?.scrollWidth||0),text:(b?.innerText||'').trim().length,title:!!document.title.trim(),canonical:can,meta:!!document.querySelector('meta[name="viewport"]')};
        });
        if(/\/(?:login|signin|auth)(?:\/|$)/i.test(new URL(page.url()).pathname)&&!target.private){tests={...skipAll('Pagina stuurt naar aanmelding; gebruikersreis niet getest.'),http:tests.http};}
        else{
          tests.render=metrics.text<12?result('fout','Minder dan 12 zichtbare teksttekens na laden.'):result('ok',metrics.text+' zichtbare teksttekens na browserrender.');
          const over=metrics.scroll-metrics.width;
          // Real device viewport: browsers without viewport metadata can lay out at 980px.
          tests.layout=(over>24||metrics.width>viewport.width+24)?result('fout','Viewport '+viewport.width+'×'+viewport.height+'; layout '+metrics.width+'px, inhoud '+metrics.scroll+'px.'):result('ok','Viewport '+viewport.width+'×'+viewport.height+'; document '+metrics.scroll+'px, geen horizontale overschrijding.');
          let canonical='';try{canonical=metrics.canonical?host(new URL(metrics.canonical,page.url()).href):''}catch{}
          const actual=host(page.url());
          tests.identity=beveiligdeInlog(target,page.url())?result('ok','Beveiligde Vercel-inlog zoals bedoeld: zonder sessie eindigt '+target.url+' op vercel.com/login met terugweg naar de eigen beschermde host.'):!target.hosts.includes(actual)||canonical&&!target.hosts.includes(canonical)?result('fout','Domein of canonical buiten verwachte merkdomeinen: '+(canonical||actual)+'.'):!metrics.title?result('fout','Documenttitel ontbreekt op gebruikerspagina.'):result('ok','Bestemmingsdomein '+actual+' en documenttitel gecontroleerd; '+(canonical?'canonical toegestaan.':'canonical niet opgegeven; merknaam blijft cognitieve check.'));
          if(target.cta){
            const rx=new RegExp(target.cta,'i');
            const candidates=page.getByRole('button',{name:rx}).or(page.getByRole('link',{name:rx}));
            const count=Math.min(await candidates.count(),15);let visible=0,actionable=0;
            for(let i=0;i<count;i++){const c=candidates.nth(i);if(await c.isVisible().catch(()=>false)){visible++;if(await c.click({trial:true,timeout:1400}).then(()=>true).catch(()=>false)){actionable++;break}}}
            tests.cta=actionable?result('ok','Verwachte actie gevonden en zonder echte klik op bedienbaarheid getest.'):visible?result('fout','Verwachte zichtbare actie niet bedienbaar in proefklik.'):result('niet-getest','Geen bevestigde primaire actie gevonden; onafhankelijke UX-controle nodig.');
          }else tests.cta=result('niet-getest','Geen expliciet vastgelegde primaire actie voor deze pagina.');
          if(full&&!target.private&&device==='desktop'){
            const links=await page.locator('nav a[href], main a[href], header a[href]').evaluateAll(nodes=>nodes.slice(0,100).map(n=>n.href));
            const chosen=[...new Set(links.map(u=>safeLink(u,page.url())).filter(Boolean))].slice(0,3);
            let broken=0,blockedN=0,seen=0;
            for(const l of chosen){
              try{const r=await context.request.get(l,{timeout:8500,maxRedirects:0});
                if(blocked(r.status())||r.status()>=300&&r.status()<400)blockedN++;
                else if(r.status()>=400)broken++;
                seen++;
              }catch{blockedN++}
            }
            tests.links=broken?result('fout',broken+' van '+chosen.length+' veilige interne links geeft HTTP-fout. Bekijk pagina en screenshot.'):chosen.length&&blockedN===0?result('ok',seen+' veilige interne navigatielinks gecontroleerd.'):result('niet-getest','Geen volledige veilige navigatiesteekproef mogelijk.');
          }else tests.links=result('niet-getest','Navigatiesteekproef alleen tijdens volledige desktopronde.');
          if(!target.private&&tests.render?.status==='ok'){
            // Duurzaam beeld + visuele regressie (vóór = basisbeeld, na = dit beeld na de uitrol).
            try{
              const shot=(await page.screenshot({type:'jpeg',quality:40,timeout:6000})).toString('base64');
              if(SENSE_DIR&&!repeat)lokaal=shot;
              if(shot.length<=200000){
                const slot=slotVan(target.url,device),basis=await basisBeeld(slot);
                const diff=basis?await verschil(basis.b64,shot).catch(()=>null):null;
                if(deploy&&basis&&diff!=null){
                  const pct=Math.round(diff*100);
                  tests.visueel=diff>=0.35?result('fout','Na uitrol '+SHA.slice(0,7)+' wijkt '+pct+'% van het beeld af van het basisbeeld van '+basis.t.slice(0,16)+' UTC ('+device+').'):result('ok','Na uitrol '+SHA.slice(0,7)+' '+pct+'% afwijking tegen basisbeeld van '+basis.t.slice(0,16)+' UTC; onder grens 35%.');
                  if(diff>=0.35)capture={na:shot,commit:SHA};else capture={basis:shot,commit:SHA};
                }else if(!basis||diff==null||diff>=0.02||Date.now()-Date.parse(basis.t)>20*3600e3)capture={basis:shot,commit:deploy?SHA:''};
              }
            }catch{}
          }
          if(target.cta&&tests.cta?.status==='ok'){
            // Snelle gebruikersreis: echte tik op de primaire actie; alleen GET-navigatie mag (safeRequest blokkeert POST, betalen, afmelden).
            try{
              const rx=new RegExp(target.cta,'i'),c=page.getByRole('button',{name:rx}).or(page.getByRole('link',{name:rx}));
              let el=null;for(let i=0;i<Math.min(await c.count(),15);i++){if(await c.nth(i).isVisible().catch(()=>false)){el=c.nth(i);break}}
              const telling=()=>page.evaluate(()=>[...document.querySelectorAll('dialog,[role=dialog],form,input:not([type=hidden]),iframe')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'}).length).catch(()=>-1);
              const voor=await telling(),url0=page.url(),buiten0=outside;let popup=null;context.once('page',p=>{popup=p});
              const verstuurt=el?await el.evaluate(e=>!!e.closest('form')||String(e.getAttribute('type')||'').toLowerCase()==='submit').catch(()=>true):false;
              if(verstuurt){
                // Formulierknop (bv. Send in een chat): niets versturen, wel de echte reis tot aan versturen toetsen:
                // het invoerveld van dat formulier is zichtbaar, bewerkbaar en krijgt focus bij een tik. Zo sluit een
                // eerder valse reisfout met bewijs (ok) in plaats van eeuwig open te blijven (nvt sluit niets).
                const veld=await el.evaluateHandle(e=>{const f=e.form||e.closest('form');if(!f)return null;return [...f.querySelectorAll('textarea,input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=checkbox]):not([type=radio]),[contenteditable=true]')].find(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(x).visibility!=='hidden'})||null}).catch(()=>null);
                const v=veld?.asElement?.()||null;el=null;
                if(!v)tests.reis=result('nvt','Primaire actie verstuurt een formulier zonder eigen invoerveld; de reistest vult en verstuurt niets.');
                else{
                  const bewerkbaar=await v.isEditable().catch(()=>false);
                  if(bewerkbaar)await v.click({timeout:3000}).catch(()=>null);
                  const focus=bewerkbaar&&await v.evaluate(x=>document.activeElement===x).catch(()=>false);
                  tests.reis=focus?result('ok','Primaire actie verstuurt een formulier; invoerveld zichtbaar, bewerkbaar en krijgt focus bij tik op '+device+'. Niets ingevuld of verstuurd.'):result('fout','Primaire actie verstuurt een formulier, maar het invoerveld is op '+device+' niet bewerkbaar of krijgt geen focus bij tik.');
                }
              }
              if(el){await el.click({timeout:3000});await page.waitForTimeout(1800);
                const na=page.url()!==url0?-2:await telling(),tekst=page.url()!==url0?await page.evaluate(()=>(document.body?.innerText||'').trim().length).catch(()=>0):0;
                tests.reis=outside&&!buiten0||popup?result('ok','Primaire actie getikt; leidt naar een externe bestemming (niet gevolgd, geen transactie).'):page.url()!==url0?(tekst>=12?result('ok','Primaire actie getikt; volgende pagina '+new URL(page.url()).pathname+' laadt met '+tekst+' teksttekens.'):result('fout','Primaire actie getikt; volgende pagina '+new URL(page.url()).pathname+' blijft leeg.')):na>voor?result('ok','Primaire actie getikt; venster of formulier verschijnt ('+voor+' → '+na+' elementen). Niets verstuurd.'):result('fout','Primaire actie getikt op '+device+', maar er gebeurt niets zichtbaars: geen nieuwe pagina, venster of formulier.');
              }else if(!tests.reis)tests.reis=result('niet-getest','Primaire actie niet zichtbaar voor de reistest.');
            }catch{tests.reis=result('niet-getest','Reistest kon de actie niet betrouwbaar tikken.')}
          }
        }
      }
    }
  }catch{
    tests=outside?{...skipAll('Navigatie onderbroken op onverwacht domein.'),identity:result('fout','Hoofdnavigatie probeert naar een niet-toegestaan merkdomein te gaan.')}:skipAll('Browsernavigatie gaf geen betrouwbare meting (timeout/netwerk).');
  }
  try{
    if(!repeat&&Object.values(tests).some(t=>t.status==='fout')){
      // Confirm a failure in a fresh browser context before queueing fixes.
      const again=await inspect(browser,target,device,true);
      for(const [rule,v] of Object.entries(tests))if(v.status==='fout'&&again.tests[rule]?.status!=='fout')tests[rule]=result('niet-getest','Eerste afwijking niet reproduceerbaar bij tweede meting.');
    }
    if(!target.private&&!repeat&&Object.values(tests).some(t=>t.status==='fout')){
      const b=await page.screenshot({type:'jpeg',quality:42,timeout:4000});
      if(b.length<=118000)jpeg=b.toString('base64');
    }
    return {url:target.url,device,tests,...(jpeg?{jpeg}:{}),...(capture&&!repeat?capture:{}),...(lokaal?{lokaal}:{})};
  }finally{await context.close().catch(()=>{})}
}
async function main(){
  let plan=null;
  // A push can start before Vercel has promoted the code. Require the current endpoint.
  for(let i=0;i<18;i++){
    try{const v=await api('versie');if(v.version===version&&(!deploy||!SHA||String(v.commit||'').toLowerCase()===SHA)){plan=await api('plan');break}}catch{}
    await wait(10000);
  }
  if(!plan)throw Error('Productieversie niet bevestigd');
  if(SENSE_DIR)try{fs.mkdirSync(SENSE_DIR,{recursive:true});const z=await fetch('https://'+HOST+'/api/mm/dashboard?vorm=zse',{headers:{'x-vercel-protection-bypass':SECRET},redirect:'error',signal:AbortSignal.timeout(30000)});if(z.ok)fs.writeFileSync(path.join(SENSE_DIR,'zse.txt'),await z.text())}catch{}
  const chrome=await chromium.launch({headless:true}),safari=full?await webkit.launch({headless:true}):null;
  cmpPage=await (await chrome.newContext()).newPage();await cmpPage.setContent('<!doctype html><title>cmp</title>');
  const ds=full?Object.keys(CHECKS):['mobiel'];const projects=plan.projecten||[];
  let reports=0,observations=0,errors=0,index=0,shots=0;
  try{
    await Promise.all(Array.from({length:3},async()=>{
      while(index<projects.length){
        const p=projects[index++],rows=[];
        if(!p.targets?.length){bewaarLokaal(p,[]);continue}
        for(const target of p.targets){
          for(const d of ds){
            try{rows.push(await inspect(d==='ipad'&&safari?safari:chrome,target,d))}catch{rows.push({url:target.url,device:d,tests:skipAll('Browsercontrole afgebroken; geen betrouwbaar resultaat.')})}
          }
        }
        shots+=rows.filter(r=>r.basis||r.na).length;
        bewaarLokaal(p,rows);
        try{for(let i=0;i<rows.length;i+=3){await api('meld',{project:p.project,rows:rows.slice(i,i+3).map(({lokaal,...r})=>r)});observations+=Math.min(3,rows.length-i)}reports++}catch{errors++}
        console.log('Project '+p.project+': '+rows.length+' browserobservaties; '+rows.filter(r=>Object.values(r.tests).some(t=>t.status==='fout')).length+' met reproduceerbare fout.');
      }
    }));
  }finally{await chrome.close();if(safari)await safari.close()}
  console.log('SenseBrowser: '+reports+'/'+projects.length+' projecten gerapporteerd; '+observations+' observaties; '+errors+' meldfouten; '+(full?'volledige':'uurlijkse mobiele')+' ronde'+(deploy?' na uitrol '+SHA.slice(0,7):'')+'; '+shots+' beelden bewaard.');
  if(errors||!reports)process.exitCode=1;
}
main().catch(e=>{console.error('SenseBrowser niet afgerond: '+(e.message||'onbekende fout').replace(/https?:\/\/\S+/g,'[url]'));process.exitCode=1});
