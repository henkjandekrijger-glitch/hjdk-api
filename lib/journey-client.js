// Clickmind Journey Meet, browserkant (OnO t5qmi7, 4 dec 2026). Geserveerd op /api/mm/jr?js=1 en door cm.js geladen op de eigen hosts.
// Eén eerste-partij id per toestel en domein (localStorage cmj, 16 willekeurige hex, nooit gedeeld tussen domeinen), geen cookies,
// geen IP, geen PII. Respecteert Global Privacy Control, webdriver, tests en eigen verkeer (localStorage cm-uit=1 of ?cmuit=1).
// Pagina's zonder cm.js: <script src="https://whichtobuy.best/api/mm/jr?js=1" data-jr="keuzehulpen|kadoly|tk" async></script>
// Chirurgie (keuzehulp.best/chirurgie, whichtobuy.best/surgery, kaufberater.best/chirurgie) laadt cm.js op dezelfde hosts maar telt niet in het keuzehulpen-cohort (4 dec 2026, journey-ronde): eigen route, nog meetgat.
// Eigen stap melden: window.cmJr('r') (of vóór het laden: (window.cmJrq=window.cmJrq||[]).push('r')).
export const JR_JS = String.raw`/* clickmind journey */(function(){try{
var W=window,D=document,N=navigator;if(W.__cmJr)return;W.__cmJr=1;
var MAP={'keuzehulp.best':'keuzehulpen','whichtobuy.best':'keuzehulpen','kaufberater.best':'keuzehulpen','kadoly.com':'kadoly','go.kadoly.com':'kadoly','gids.kadoly.com':'kadoly','taniakross.media':'tk'};
var AUTO={keuzehulpen:1,kadoly:2,tk:0},IMPL={keuzehulpen:{s:'i',r:'i'},kadoly:{s:'i',r:'si'},tk:{s:'i',r:'si'}};
var H=location.hostname.replace(/^www\./,'').toLowerCase(),HP=MAP[H];if(!HP)return;
if(HP==='keuzehulpen'&&/^\/(chirurgie|surgery)(\/|$)/i.test(location.pathname))return;
var tags=[].slice.call(D.querySelectorAll('script[data-jr]')),P=tags.length?String(tags[tags.length-1].getAttribute('data-jr')):'';
var vol=!!P&&MAP[H]===P;if(!vol){P=HP;if(AUTO[P]===1)vol=true;else if(AUTO[P]!==2)return}
var O='https://whichtobuy.best/api/mm/jr',u=new URLSearchParams(location.search);
if(N.webdriver===true||N.globalPrivacyControl===true||/^(1|ja)$/i.test(u.get('cmuit')||'')&&(function(){try{localStorage.setItem('cm-uit','1')}catch(e){}return 1})())return;
if(u.get('mmm')||u.get('kx')||u.get('tklijst')||u.get('test'))return;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
if(ls('cm-uit')==='1'||ls('tk-uit')==='1')return;
var nu=new Date().toISOString().slice(0,10),id='',dag='',ack='',z='',r=(ls('cmj')||'').split('|');
if(/^[0-9a-f]{16}$/.test(r[0]||'')&&/^\d{4}-\d{2}-\d{2}$/.test(r[1]||'')){id=r[0];dag=r[1];ack=r[2]||'';z=r[3]||''}
else{if(!vol)return;try{var ra=new Uint8Array(8);crypto.getRandomValues(ra);for(var i=0;i<8;i++)id+=('0'+ra[i].toString(16)).slice(-2)}catch(e){return}dag=nu;ack='';z='';if(ls('cmj',id+'|'+dag+'||')===null&&ls('cmj')===null)return}
function bewaar(){ls('cmj',id+'|'+dag+'|'+ack+'|'+z)}
var off=Math.floor((Date.parse(nu)-Date.parse(dag))/864e5);if(off<0||off>6)return;
var c={ua:N.userAgent||'',wd:N.webdriver?1:0,nt:0,nk:0,nw:0,mm:0,vis:0,nu:0,mtp:N.maxTouchPoints||0,lg0:(N.languages&&N.languages.length===0)?1:0},vt=D.visibilityState==='visible'?Date.now():0,gez={},mens=0;
function visMs(){return c.vis+(vt?Date.now()-vt:0)}
function tel(k){return function(e){c[k]++;if(e&&e.isTrusted===false)c.nu++;if(!mens)later()}}
addEventListener('touchstart',tel('nt'),{passive:true,capture:true});addEventListener('keydown',tel('nk'),{passive:true,capture:true});addEventListener('wheel',tel('nw'),{passive:true,capture:true});addEventListener('scroll',tel('nw'),{passive:true,capture:true});addEventListener('mousemove',tel('mm'),{passive:true,capture:true});
D.addEventListener('visibilitychange',function(){if(D.visibilityState==='visible'){if(!vt)vt=Date.now()}else{if(vt){c.vis+=Date.now()-vt;vt=0}if(!mens&&ack!=='2'&&c.vis>=3000&&(c.nt||c.nk||c.nw||c.mm>=3)){mens=1;stuur('m',1)}}});
var tm=0;function later(){clearTimeout(tm);tm=setTimeout(function(){if(!mens&&ack!=='2'&&visMs()>=3000&&(c.nt||c.nk||c.nw||c.mm>=3)){mens=1;stuur('m')}},3300)}
function body(s){var b={p:P,h:H,v:id,d:dag,s:s,c:{ua:c.ua,wd:c.wd,nt:c.nt,nk:c.nk,nw:c.nw,mm:c.mm,vis:Math.round(visMs()),nu:c.nu,mtp:c.mtp,lg0:c.lg0}};
if(s==='a'){var rf='';try{rf=D.referrer?new URL(D.referrer).hostname:''}catch(e){}if(rf===location.hostname)rf='';b.r=rf;b.u={um:u.get('utm_medium')||'',us:u.get('utm_source')||'',pd:(u.get('gclid')||u.get('gbraid')||u.get('wbraid')||u.get('ttclid')||u.get('msclkid')||u.get('wacid'))?1:0,mc:(u.get('mmc')||u.get('zone')||u.get('z')||u.get('subid')||u.get('clickid'))?1:0}}return JSON.stringify(b)}
function stuur(s,eind){if(!eind&&gez[s]&&s!=='m')return;if(s!=='m')gez[s]=1;try{var x=body(s);
if((s==='a'||s==='m')&&W.fetch){fetch(O,{method:'POST',body:x,keepalive:true,credentials:'omit',headers:{'content-type':'text/plain'}}).then(function(q){return q.json()}).then(function(j){if(j&&j.ok){if(ack!=='2')ack='1';if(j.score>=60)ack='2';bewaar()}})['catch'](function(){});return}
if(!(N.sendBeacon&&N.sendBeacon(O,x))&&W.fetch)fetch(O,{method:'POST',body:x,keepalive:true,mode:'no-cors',credentials:'omit',headers:{'content-type':'text/plain'}})}catch(e){}}
function stap(s){if(!vol&&s!=='p')return;var a=(IMPL[P]||{})[s]||'';for(var i=0;i<a.length;i++)stuur(a.charAt(i));stuur(s)}
W.cmJr=function(s){try{if(/^[isr]$/.test(s))stap(s)}catch(e){}};
var q=W.cmJrq;W.cmJrq={push:function(s){W.cmJr(s)}};if(q&&q.length)for(var qi=0;qi<q.length;qi++)W.cmJr(q[qi]);
/* aankomst, terugkeer en lezen */
if(vol&&ack!=='1')stuur('a');
if(off>=1&&z.indexOf(nu)<0){z=nu;bewaar();stuur('p')}else bewaar();
if(!vol)return;
var d=0;function diep(){if(d)return;d=1;W.cmJr('i')}
setTimeout(function(){if(D.visibilityState!=='hidden'&&(c.nt||c.nk||c.nw||c.mm>=3))diep()},20000);
addEventListener('scroll',function(){if(scrollY+innerHeight>D.body.scrollHeight*0.5)diep()},{passive:true});
/* start en resultaat per project */
D.addEventListener('click',function(e){try{var t=e.target&&e.target.closest?e.target.closest('a,button,[role=button],label,.opt'):null;if(!t)return;
if(P==='keuzehulpen'){var h=t.getAttribute('href')||'';if(t.closest('.kx-ps')&&t.tagName==='BUTTON'||t.closest('.opt'))W.cmJr('s');
if(t.hasAttribute('data-kx')||t.hasAttribute('data-kz')||t.hasAttribute('data-amz')||/partner\.bol\.com|amazon\.|amzn\.to|^\/naar\//.test(h)||/sponsored/.test(t.getAttribute('rel')||''))W.cmJr('r')}
else if(t.id==='s'||t.id==='g'||t.closest&&t.closest('#g'))W.cmJr('s')}catch(x){}},true);
D.addEventListener('submit',function(e){try{if(P==='keuzehulpen'&&e.target&&e.target.id==='kxf')W.cmJr('s')}catch(x){}},true);
D.addEventListener('focusin',function(e){try{var t=e.target;if(P!=='keuzehulpen'&&t&&t.tagName==='INPUT'&&t.type==='email')W.cmJr('s')}catch(x){}},true);
/* uitkomst aanmelding via de bestaande Clickmind-haak mmUitkomst */
var mu=W.mmUitkomst;W.mmUitkomst=function(s,w){try{if(s==='aanmelding'&&P!=='keuzehulpen')W.cmJr('r')}catch(e){}if(typeof mu==='function')return mu.apply(this,arguments)};
}catch(e){}})();`;
