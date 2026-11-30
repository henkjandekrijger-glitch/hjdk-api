import {createHash,randomBytes} from 'node:crypto';
import {koopHoeken} from './wam-koopteksten.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dag = () => new Date().toISOString().slice(0,10);
const pad = '/robotstofzuiger';
const duur = 90 * 86400;
const euro = value => new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(value);
const regels = 'body{font:18px/1.55 system-ui,sans-serif;margin:0;color:#171717}main{max-width:680px;margin:auto;padding:clamp(24px,6vw,64px) 24px}nav{font-size:15px}h1{font-size:clamp(30px,6vw,49px);line-height:1.12;letter-spacing:-.035em;margin:35px 0 22px}h2{font-size:23px;margin:30px 0 9px}a{color:inherit;text-underline-offset:3px}.pills{display:flex;gap:12px;flex-wrap:wrap;margin:25px 0}.pill{display:inline-flex;align-items:center;min-height:44px;padding:3px 18px;border-radius:999px;border:1px solid #181818;text-decoration:none}.main{background:#181818;color:white}.minor,footer{font-size:15px}footer{border-top:1px solid #ddd;margin-top:36px;padding-top:16px}article{padding:14px 0;border-top:1px solid #ddd}article p{margin:6px 0}a:focus-visible{outline:2px solid;outline-offset:4px}';
function html(kop, body) {
  return '<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta name="referrer" content="strict-origin-when-cross-origin"><title>'+esc(kop)+' · WAM en Keuzehulp</title><style>'+regels+'</style><main><nav><a href="https://wearemany.now/nl">We Are Many</a> · <a href="https://keuzehulp.best/">Keuzehulp</a></nav>'+body+'</main></html>';
}
export function koopOverzicht() {
  return html('Koopadvies','<h1>Hulp bij een aankoop</h1><p>Zoek je een nieuwe robotstofzuiger? Kies wat voor jouw huis belangrijk is. Je krijgt een concrete vergelijking op Keuzehulp. Koop je daar via een winkellink, dan kan Keuzehulp commissie krijgen. Heb je hulp nodig met iets dat je al hebt gekocht? WAM helpt je met die vraag.</p><div class="pills"><a class="pill main" href="https://keuzehulp.best/robotstofzuiger?utm_source=wam&amp;utm_campaign=wam-c2b">Help mij kiezen</a><a class="pill" href="https://wearemany.now/start">Hulp met mijn aankoop</a></div>');
}
export function kiesKoopHoek(q, campagne, proef) {
  const creative = q.get('creativeid') || '';
  const bekend = campagne && String(campagne.id) === q.get('campaignid') && campagne.creatives?.find(a => String(a.id) === creative);
  if (q.get('utm_source') === 'propellerads' && bekend && /^[A-Za-z0-9_-]{8,180}$/.test(q.get('clickid') || '')) {
    const ix = koopHoeken.findIndex(a => a.title === bekend.title);
    if (ix >= 0) return {index:ix, bron:'p', creative};
  }
  const gekozen = proef || q.get('utm_source') === 'wam' ? koopHoeken.findIndex(a => a.key === q.get('hoek')) : -1;
  return {index:Math.max(0,gekozen),bron:q.get('utm_source') === 'wam' ? 'o':'x',creative:''};
}
export function koopSubId(s, keuze) {
  return 'wkc2b_'+s.bron+'-'+koopHoeken[s.index].key+'-'+keuze+'-'+s.code;
}
export function leesKoopSubId(id) {
  const m=/^wkc2b_([pox])-([a-z]+)-(\d)-([a-f0-9]{12})$/.exec(String(id||''));
  if (!m) return null;
  const tab=koopHoeken.find(x=>x.key===m[2]);
  if(!tab?.answers[Number(m[3])]) return null;
  return {bron:m[1],hoek:m[2],keuze:Number(m[3]),code:m[4]};
}
async function tel(kv,s,stap) {
  if (s.bron === 'x') return;
  const field=s.bron+':'+koopHoeken[s.index].key+':'+stap;
  const lua="if redis.call('SET',KEYS[1],'1','EX',3888000,'NX') then redis.call('HINCRBY',KEYS[2],ARGV[1],1);redis.call('EXPIRE',KEYS[2],7776000);return 1 end return 0";
  await kv.raw(['EVAL',lua,2,'wam:c2b:een:'+s.code+':'+stap,'wam:c2b:dag:'+dag(),field]);
}
export async function koopZichtbaar(kv,id,req,keuze=null) {
  if (!/^[a-f0-9]{24}$/.test(id) || /bot|spider|crawler|headless/i.test(req.headers?.['user-agent'] || 'bot')) return;
  const s=await kv.get('wam:c2b:s:'+id);
  if (!s) return;
  if (keuze === null) await tel(kv,s,'zichtbaar');
  else if (/^\d$/.test(keuze) && koopHoeken[s.index].answers[Number(keuze)]) {
    await Promise.all([tel(kv,s,'antwoord'),tel(kv,s,'keuze-'+keuze)]);
  }
}
export async function koopPagina(req,res,{kv,zoek,bolLink}) {
  const q=new URL(req.url,'https://keuzehulp.best').searchParams;
  const proef=q.get('proef')==='1';
  const bot=/bot|crawler|spider|headless/i.test(req.headers?.['user-agent'] || 'bot');
  const meet=!proef && !bot;
  let sid=q.get('v')||'', s=null;
  if(meet && /^[a-f0-9]{24}$/.test(sid)) s=await kv.get('wam:c2b:s:'+sid);
  if(!s){
    sid=randomBytes(12).toString('hex');
    const campagne=!proef && q.get('utm_source')==='propellerads' ? await kv.get('cm:wam:c2b:net') : null;
    const a=kiesKoopHoek(q,campagne,proef);
    const code=createHash('sha256').update(a.bron==='p'?q.get('clickid'):sid).digest('hex').slice(0,12);
    s={...a,code};
    if(meet && a.bron!=='x'){
      await kv.set('wam:c2b:s:'+sid,s,{ex:duur});
      if(a.bron==='p') await kv.set('wam:c2b:cid:'+code,{click:q.get('clickid'),campaign:campagne.id,creative:a.creative},{ex:duur});
    }
  }
  const a=koopHoeken[s.index];
  const waarde=q.get('keuze');
  const ix=waarde !== null && /^\d$/.test(waarde) ? Number(waarde) : -1;
  const antwoord=a.answers[ix];
  const url=(keuze,hoek=a.key)=>{
    const nxt=new URLSearchParams({utm_campaign:'wam-c2b',utm_source:s.bron==='o'?'wam':(q.get('utm_source')||'wam')});
    if(proef){nxt.set('proef','1');nxt.set('hoek',hoek)}else nxt.set('v',sid);
    if(keuze!=null)nxt.set('keuze',String(keuze));
    return pad+'?'+esc(nxt.toString());
  };
  let body=(proef?'<p class="minor">Proefweergave · winkelkliks en aankopen tellen hier niet mee.</p>':'')+'<h1>'+esc(a.question)+'</h1>';
  if(!antwoord){
    body+='<p>Kies wat voor jou geldt. Je ziet direct waarop je kunt letten bij het vergelijken van robotstofzuigers.</p><div class="pills">'+a.answers.map((v,i)=>'<a class="pill" data-antwoord="'+i+'" href="'+url(i)+'">'+esc(v[0])+'</a>').join('')+'</div>';
  } else {
    const [label,term,tip]=antwoord;
    body+='<p><strong>'+esc(label)+'</strong> · <a href="'+url(null)+'">Wijzigen</a></p><h2>Waar je op kunt letten</h2><p>'+esc(tip)+'</p>';
    const sub=koopSubId(s,ix);
    const zoekUrl='https://www.bol.com/nl/nl/s/?searchtext='+encodeURIComponent(term);
    const winkel=(href,tekst,klass='pill')=>proef?'<span class="'+klass+'" aria-disabled="true">'+esc(tekst)+'</span>':'<a class="'+klass+'" href="'+esc(href)+'" rel="sponsored noopener nofollow">'+esc(tekst)+'</a>';
    let producten=[];
    try {const r=await zoek(term,{country:'NL',size:12,sort:'RELEVANCE'});producten=(r.products||[]).filter(p=>Number(p.price)>0 && /^https:\/\/(?:www\.)?bol\.com\//i.test(p.url||'') && /robotstofzuiger|robot vacuum|robovac/i.test(p.title||'') && !/^(?:accessoires|onderdelen|borstels?|filters?|stofzakken?|dweildoekjes?|vervangingsset)\b/i.test(p.title)).slice(0,2);}catch{}
    body+='<h2>Modellen bekijken</h2><p class="minor">Koop je via een winkellink, dan kan Keuzehulp commissie krijgen.</p>';
    body+=producten.map(p=>'<article><strong>'+esc(p.title)+'</strong><p>'+euro(p.price)+'</p>'+winkel(bolLink(p.url,sub),'Bekijk bij bol')+'</article>').join('');
    const bolZoek=new URL(bolLink('https://www.bol.com/',sub));bolZoek.searchParams.set('url',zoekUrl);
    body+='<div class="pills">'+winkel(bolZoek.href,'Bekijk het aanbod bij bol','pill main')+'</div>';
  }
  body+='<footer><a href="https://wearemany.now/start">Hulp met een bestaande aankoop</a></footer>';
  if(meet && s.bron!=='x')body+='<script>(()=>{function meet(){if(document.visibilityState!=="visible")return;document.removeEventListener("visibilitychange",meet);if(!navigator.webdriver)navigator.sendBeacon("/api/kz/koopgezien?v='+sid+'")}document.addEventListener("visibilitychange",meet);requestAnimationFrame(meet);document.addEventListener("click",e=>{const a=e.target.closest("a[data-antwoord]");if(e.isTrusted && a && !navigator.webdriver)navigator.sendBeacon("/api/kz/koopgezien?v='+sid+'&keuze="+a.dataset.antwoord)})})();</script>';
  res.setHeader('cache-control','private, no-store');
  res.setHeader('content-type','text/html; charset=utf-8');
  return res.status(200).send(html(a.question,body));
}
