// SenseCheck tegen een lokale Redis (per check een hashveld met compare-and-set):
// KV_REDIS_URL=redis://127.0.0.1:6397 node scripts/test-sensecheck.mjs
import assert from 'node:assert/strict';
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: alleen tegen een lokale Redis (KV_REDIS_URL=redis://127.0.0.1:...)'); process.exit(0); }
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const {SENSE_CHECKS,leesSensecheck,zetSensecheck}=await import('../lib/sensecheck.js');
const Z=await import('../lib/zse.js');
const taken=[];
const deps={taken:{leesTaken:async()=>({taken}),zetTaken:async()=>{taken.push({id:'fix-1',status:'wacht'});return {ok:true,taak:'fix-1'}}}};
const now=Date.parse('2026-12-03T14:00:00Z'),url='https://example.com/';
const meld=(controleur,checks,n=now)=>zetSensecheck(kv,'demo',{controleur,checks},'',n,deps);
let d=await leesSensecheck(kv,['demo','nieuw'],now);
assert.equal(d.compleet,0);assert.equal(d.projecten[0].ontbreekt,12);
let r=await meld('reviewer-a',[{id:'mobiel',status:'fout',url:url+'?token=secret',bewijs:'390px: CTA valt buiten het scherm',impact:'Gebruiker kan niet verder',herstel:'Knop zichtbaar maken',prioriteit:'kritiek'}]);
assert.equal(r.stand.kritiek,1);assert.equal(r.stand.taak,'fix-1');assert.equal(r.stand.checks.find(c=>c.id==='mobiel').url,url);assert.equal(taken.length,1);
let open=await Z.openVoor(kv,'demo','mobiel');assert.equal(open.length,1,'fout wordt bevinding in de regressiebibliotheek');
d=await leesSensecheck(kv,['demo'],now+864e5);assert.equal(d.projecten[0].kritiek,1);assert.equal(d.projecten[0].ontbreekt,12);assert.equal(d.compleet,0);
r=await meld('reviewer-a',[{id:'mobiel',status:'ok',url,bewijs:'Knop zichtbaar op 390px',hertest:true}]);assert.equal(r.stand.kritiek,1);
r=await meld('reviewer-b',[{id:'mobiel',status:'niet-getest',bewijs:'Geen browser beschikbaar'}]);assert.equal(r.stand.kritiek,1);
r=await meld('reviewer-b',[{id:'mobiel',status:'ok',url,bewijs:'Op 390x844 CTA zichtbaar en tikbaar',hertest:true}]);assert.equal(r.stand.kritiek,0);
open=await Z.openVoor(kv,'demo','mobiel');assert.equal(open.length,0,'onafhankelijke hertest sluit de bevinding');
d=await leesSensecheck(kv,['demo'],now+864e5);assert.equal(d.projecten[0].ontbreekt,12);
r=await meld('reviewer-b',Object.keys(SENSE_CHECKS).map(id=>({id,status:'ok',url,bewijs:'Concreet bewijs voor de test '+id})));
assert.equal(r.stand.compleet,true);
r=await meld('reviewer-b',[{id:'mobiel',status:'ok',bewijs:'Geen URL opgegeven'}]);assert.equal(r.ok,false);
// Gelijktijdige rapporten over verschillende checks overschrijven elkaar niet.
const n2=now+2*864e5;
await Promise.all(['logica','ux','ipad','desktop','werking','inhoud'].map((id,i)=>zetSensecheck(kv,'samen',{controleur:'c'+i,checks:[{id,status:'fout',url,bewijs:'Fout gevonden in '+id,impact:'x impact',herstel:'y herstel'}]},'',n2,deps)));
d=await leesSensecheck(kv,['samen'],n2);assert.equal(d.projecten[0].fout,6,'zes gelijktijdige meldingen blijven alle zes staan');
// Oud blob (vóór fase 2) blijft leesbaar en open fouten erin blijven open.
await kv.set('mm:sensecheck:oud',{project:'oud',t:new Date(n2).toISOString(),controleur:'x',checks:{ux:{status:'fout',bewijs:'oude fout op mobiel',url,prioriteit:'kritiek',t:new Date(n2).toISOString(),controleur:'x'}}});
r=await zetSensecheck(kv,'oud',{controleur:'x',checks:[{id:'ux',status:'ok',url,bewijs:'Zelfde controleur poetst weg',hertest:true}]},'',n2,deps);
d=await leesSensecheck(kv,['oud'],n2);assert.equal(d.projecten[0].kritiek,1);
console.log('SenseCheck: bewijs, open fouten, hertest, taak, dagversheid, dekking, gelijktijdigheid en regressiebibliotheek OK');
process.exit(0);
