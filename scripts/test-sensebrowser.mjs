import assert from 'node:assert/strict';
import {browserPlan,cleanUrl,mergeObservation,beveiligdeInlog} from '../lib/sensebrowser.js';
{
  const t={private:true,hosts:['hnkjn.me','hjdk-api-henq.vercel.app']};
  const ok='https://vercel.com/login?next=%2Fsso-api%3Furl%3Dhttps%253A%252F%252Fhjdk-api-henq.vercel.app%252Fdashboard%26nonce%3Dabc';
  assert.equal(beveiligdeInlog(t,ok),true,'bedoelde Vercel-inlog van hnkjn.me is in orde');
  assert.equal(beveiligdeInlog({...t,private:false},ok),false,'publieke merken krijgen geen uitzondering');
  assert.equal(beveiligdeInlog(t,'https://vercel.com/'),false,'andere vercel.com-pagina blijft fout');
  assert.equal(beveiligdeInlog(t,'https://vercel.com/login?next=%2Fsso-api%3Furl%3Dhttps%253A%252F%252Fevil.example%252F'),false,'inlog naar vreemde host blijft fout');
  assert.equal(beveiligdeInlog(t,'https://vercel.com/login'),false,'inlog zonder terugweg blijft fout');
  assert.equal(beveiligdeInlog(t,'https://hnkjn.me/'),false,'openbaar dashboard is geen inlog');
  assert.equal(beveiligdeInlog(t,'https://evil.example/login?next=%2Fsso-api%3Furl%3Dhttps%253A%252F%252Fhnkjn.me%252F'),false);
}
const p=browserPlan([{id:'kadoly',site:'https://gids.kadoly.com/?token=do-not-copy'},{id:'nieuw',site:'https://example.com'},{id:'oud',site:'https://example.org',archief:true}]);
assert.equal(p.length,2);
assert.equal(p[0].targets.length,3);
assert.equal(p[0].targets[0].url,'https://gids.kadoly.com/');
assert.equal(p[1].targets[0].url,'https://example.com/');
assert.equal(cleanUrl('https://localhost/a'),'');
assert.equal(cleanUrl('https://127.0.0.1/a'),'');
assert.equal(cleanUrl('https://example.com/checkout'),'');
const t1='2026-12-03T10:00:00Z',t2='2026-12-03T10:20:00Z',t3='2026-12-03T10:30:00Z';
const old=mergeObservation(null,{url:'https://example.com/',device:'mobiel',tests:{layout:{status:'fout',bewijs:'overflow'}}},t1);
let row=mergeObservation(old,{url:old.url,device:old.device,tests:{layout:{status:'niet-getest',bewijs:'timeout'}}},t2);
assert.equal(row.tests.layout.status,'fout');assert.equal(row.tests.layout.eerste,t1);assert.equal(row.tests.layout.hercontrole,'timeout');
row=mergeObservation(row,{url:old.url,device:old.device,tests:{layout:{status:'ok',bewijs:'no overflow'}}},t3);
assert.equal(row.tests.layout.status,'ok');assert.equal(row.gesloten[0].ms,1800000);assert.equal(row.gesloten[0].eerste,t1);
console.log('SenseBrowser: inventory, safe URL and durable regression checks OK');
// Fase 2 (taak mvuicd): duurzame beelden, visuele regressie, reis, uurdispatch en gelijktijdige rapporten tegen een lokale Redis.
if(/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL||''))){
  const {kv}=await import('../lib/db.js');await kv.raw(['FLUSHDB']);
  const B=await import('../lib/sensebrowser.js');
  const opgeslagen={},blob={put:async(pad,buf,o)=>{assert.equal(o.access,'private');opgeslagen[pad]=buf.length;return {pathname:pad}}};
  const taken={leesTaken:async()=>({taken:[]}),zetTaken:async()=>({ok:true,taak:'tt1'})};
  const plan=B.browserPlan([{id:'kadoly',site:'https://kadoly.com/'},{id:'dashboard',site:'https://hnkjn.me/'}]);
  const jpeg=Buffer.concat([Buffer.from([0xff,0xd8,0xff,0xe0]),Buffer.alloc(200,7),Buffer.from([0xff,0xd9])]).toString('base64');
  const ok=s=>({status:'ok',bewijs:'gecontroleerd: '+s});
  let r=await B.saveBrowser(kv,plan,{project:'kadoly',rows:[{url:'https://kadoly.com/',device:'mobiel',tests:{http:ok('200'),reis:ok('venster'),visueel:ok('3%')},basis:jpeg,commit:'abcdef1234'}]},Date.parse('2026-12-04T05:00:00Z'),{blob,taken});
  assert.ok(r.ok,r.fout);
  const slot=B.slotVan('https://kadoly.com/','mobiel');
  assert.ok(opgeslagen['oversight/basis/'+slot+'.jpg']>0,'basisbeeld in privé opslag');
  assert.equal((await B.basisMeta(kv))[slot].commit,'abcdef1234');
  // Privé pagina's krijgen nooit een beeld in de opslag.
  r=await B.saveBrowser(kv,plan,{project:'dashboard',rows:[{url:'https://hnkjn.me/',device:'mobiel',tests:{http:ok('200')},basis:jpeg}]},Date.now(),{blob,taken});
  assert.ok(r.ok);assert.equal(Object.keys(opgeslagen).length,1);
  // Visuele regressie na uitrol: afwijkend beeld als deploybewijs, fout in Health en in de regressiebibliotheek.
  r=await B.saveBrowser(kv,plan,{project:'kadoly',rows:[{url:'https://kadoly.com/',device:'mobiel',tests:{http:ok('200'),visueel:{status:'fout',bewijs:'Na uitrol abcdef1 wijkt 60% af'},reis:{status:'fout',bewijs:'Primaire actie getikt maar er gebeurt niets'}},na:jpeg,commit:'abcdef1234'}]},Date.parse('2026-12-04T06:00:00Z'),{blob,taken});
  assert.ok(r.ok,r.fout);assert.ok(opgeslagen['oversight/deploy/abcdef1/'+slot+'.jpg']>0,'na-beeld bewaard');
  const stand=await B.readBrowser(kv,[{id:'kadoly',site:'https://kadoly.com/'}],Date.parse('2026-12-04T06:05:00Z'));
  const iss=stand.projecten[0].issues;assert.ok(iss.some(i=>i.regel==='Visuele regressie'&&/opslag&pad=deploy\/abcdef1\//.test(i.beeld)));
  assert.ok(iss.some(i=>i.regel==='Gebruikersreis'&&i.prioriteit==='kritiek'));
  assert.equal(stand.basisBeelden,1);
  const Z=await import('../lib/zse.js');const open=(await Z.openVoor(kv,'kadoly','browser-visueel')).length+(await Z.openVoor(kv,'kadoly','browser-reis')).length;
  assert.equal(open,2,'beide bevindingen naast elkaar in de bibliotheek');
  // Bestaande fout bij een volgende ronde: blijft één bevinding (idempotent), geen dubbel.
  await B.saveBrowser(kv,plan,{project:'kadoly',rows:[{url:'https://kadoly.com/',device:'mobiel',tests:{reis:{status:'fout',bewijs:'Primaire actie getikt maar er gebeurt niets'}}}]},Date.parse('2026-12-04T07:00:00Z'),{blob,taken});
  assert.equal((await Z.openVoor(kv,'kadoly','browser-reis')).length,1);
  // Gelijktijdige rapporten voor verschillende apparaten overschrijven elkaar niet.
  const devs=['mobiel','ipad','desktop'];
  const rs=await Promise.all(devs.map(d=>B.saveBrowser(kv,plan,{project:'kadoly',rows:[{url:'https://go.kadoly.com/',device:d,tests:{http:ok(d)}}]},Date.now(),{blob,taken})));
  assert.ok(rs.every(x=>x.ok));
  const rows=(await B.readBrowser(kv,[{id:'kadoly',site:'https://kadoly.com/'}])).projecten[0].rows.filter(x=>x.url==='https://go.kadoly.com/'&&x.t);
  assert.equal(rows.length,3);
  // Uurdispatch: één per uur via het bestaande slot, geen dubbele start.
  let calls=0;const f=async(u,o)=>{calls++;assert.equal(JSON.parse(o.body).event_type,'oversight-browser');return {status:204}};
  const n=Date.parse('2026-12-04T05:05:00Z');
  assert.ok((await B.uurDispatch(kv,n,{token:'x',fetch:f})).ok);assert.ok((await B.uurDispatch(kv,n+60e3,{token:'x',fetch:f})).al);assert.equal(calls,1);
  const mis=await B.uurDispatch(kv,n+3600e3,{token:'x',fetch:async()=>({status:500})});assert.equal(mis.ok,false);
  assert.ok((await B.uurDispatch(kv,n+3600e3+60e3,{token:'x',fetch:f})).ok,'mislukte start mag hetzelfde uur opnieuw');
  // Zonder CRON_SECRET herkent de uurcontrole de Vercel-cron aan zijn agent; niets anders telt.
  assert.equal(B.uurCronAgent({headers:{'user-agent':'vercel-cron/1.0'}}),true);
  assert.equal(B.uurCronAgent({headers:{'user-agent':'Mozilla/5.0 vercel-cron/1.0'}}),false);
  assert.equal(B.uurCronAgent({headers:{}}),false);
  // Vangnet uit het rooster: vóór minuut 10 wacht het op de cron; daarna één start per uur, gedeeld slot met de cron.
  const c0=calls,n2=Date.parse('2026-12-04T09:03:00Z');
  assert.ok((await B.uurVangnet(kv,n2,{token:'x',fetch:f})).wacht);assert.equal(calls,c0);
  assert.ok((await B.uurVangnet(kv,n2+8*60e3,{token:'x',fetch:f})).ok);assert.equal(calls,c0+1);
  assert.equal((await kv.get('mm:sensebrowser:uur')).via,'rooster');
  assert.ok((await B.uurVangnet(kv,n2+20*60e3,{token:'x',fetch:f})).al);assert.ok((await B.uurDispatch(kv,n2+25*60e3,{token:'x',fetch:f})).al);assert.equal(calls,c0+1);
  // Fase 2d: dagelijkse Claude-SenseCheck op de runner meldt via ?sensebrowser=sense met vaste onafhankelijke controleur.
  const M=await import('./sensecheck-meld.mjs');
  const IDS=['logica','ux','mobiel','ipad','desktop','werking','identiteit','conversie','inhoud','consistentie','compleet','regressie'];
  const ruw={checks:[...IDS.map(id=>({id,status:'ok',url:'https://kadoly.com/',bewijs:'Beeld '+id+' op mobiel bekeken, actie zichtbaar.'})),{id:'ux',status:'ok',url:'https://x/',bewijs:'dubbel'}]};
  ruw.checks[5]={id:'werking',status:'fout',url:'https://kadoly.com/',bewijs:'knop doet niets'};
  const sch=M.schoon(ruw);assert.equal(sch.checks.length,12,'dubbele check eruit');assert.equal(sch.checks[5].status,'niet-getest','fout zonder impact/herstel wordt niet-getest');
  const res={c:0,b:null,setHeader(){},status(c){this.c=c;return this},json(b){this.b=b;return this},end(){return this}};
  const lj=x=>typeof x==='string'?JSON.parse(x):x;
  await B.browserRoute({method:'POST',body:{project:'kadoly',...sch}},res,kv,'sense',()=>'',lj);
  assert.equal(res.c,200,JSON.stringify(res.b));assert.equal(res.b.ontbreekt,1,'werking eerlijk niet-getest');
  await B.browserRoute({method:'POST',body:{project:'kadoly',checks:[{id:'werking',status:'ok',url:'https://kadoly.com/',bewijs:'Browsermeting: reis ok, venster verschijnt.'}]}},res,kv,'sense',()=>'',lj);
  assert.equal(res.b.ontbreekt,0,'alle twaalf vandaag gemeld');
  const S=await import('../lib/sensecheck.js');const st=(await S.leesSensecheck(kv,['kadoly'])).projecten[0];
  assert.equal(st.compleet,true);assert.ok(st.checks.every(c=>/github-sensecheck/.test(c.controleur||'')),'vaste onafhankelijke controleur');
  await B.browserRoute({method:'POST',body:{project:'bestaatniet',...sch}},res,kv,'sense',()=>'',lj);assert.equal(res.c,400,'onbekend project geweigerd');
  console.log('SenseCheck runner-route: twaalf checks, eerlijk niet-getest, onafhankelijke controleur OK');
  console.log('SenseBrowser fase 2: privé beelden, visuele regressie, reis, gelijktijdige rapporten en uurdispatch OK');process.exit(0);
}
