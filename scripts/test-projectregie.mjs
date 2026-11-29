import test from 'node:test';
import assert from 'node:assert/strict';
import {leesProjectRegie,zetProjectRegie,koppelProjectRegie,AFSPRAKEN,LAATSTE} from '../lib/projectregie.js';
const NOW=Date.parse('2026-11-28T20:00:00Z'),iso=n=>new Date(n).toISOString();
function memory(){const m=new Map(),h=new Map(),calls=[],H=k=>h.get(k)||(h.set(k,new Map()),h.get(k));return{m,h,calls,raw:async a=>{calls.push(a);const[c,k,f,v]=a;if(c==='GET')return m.get(k)||null;if(c==='SET'){if(a.includes('NX')&&m.has(k))return null;m.set(k,f);return'OK'}if(c==='DEL')return Number(m.delete(k));if(c==='EXPIRE')return 1;if(c==='HGETALL')return [...H(k)].flat();if(c==='HGET')return H(k).get(f)||null;if(c==='HSET'){H(k).set(f,v);return 1}throw Error(c)}}}
const afspraak=()=>({actie:'afspraak',project:'p',afspraak:{doelversie:'doel-v1',dagoutput:[{wat:'Lever bestaande content en toets het grootste bewezen lek',eigenaar:'Bestaande projectronde'}],bron:'https://example.org/project',uitvoerder:'bestaande-dagronde'}});
const meting=(dag='2026-11-27',waarde=0,extra={})=>({actie:'meting',project:'p',meting:{metriek:'organisch',dag,waarde,eenheid:'gekwalificeerde bezoeken',periode:'afgesloten dag America/Curacao',definitie:'Eigen verkeer en bots volgens dezelfde controleerbare bronregels uitgesloten',bron:'https://example.org/bron',gezien:iso(NOW-1000),dekking:'volledig',...extra}});
const data=()=>({projecten:[{id:'p',plan:[{d:'2026-11-28',t:'Vandaag concreet gepland',klaar:false}]}],sturing:{dag:'2026-11-28',rijen:[{id:'p',doel:{waarde:100,eenheid:'gekwalificeerde bezoeken',datum:'2026-12-31',versie:'doel-v1',richting:'omhoog'}}]}});
async function seed(kv){assert.equal((await zetProjectRegie(kv,afspraak(),'agent',NOW)).ok,true)}
test('een vaste afspraak is herhaalbaar en kan geen doel budget of persoonlijke toestemming aanmaken',async()=>{
 const kv=memory(),o=afspraak();o.afspraak.doel=999;o.afspraak.budget=999;o.afspraak.henkjan=true;
 assert.equal((await zetProjectRegie(kv,o,'agent',NOW)).ok,true);assert.equal((await zetProjectRegie(kv,o,'agent',NOW+1000)).bestaand,true);
 const s=await leesProjectRegie(kv);assert.equal(s.afspraken.p.doel,undefined);assert.equal(s.afspraken.p.budget,undefined);assert.equal(s.afspraken.p.henkjan,undefined);assert.equal(s.afspraken.p.ritme,'dagelijks');assert.ok([...kv.h.keys()].every(k=>k===AFSPRAKEN||k===LAATSTE||k.startsWith('mm:doelo:')));
});
test('onvolledige afspraken en ongeldige dagmetingen worden geweigerd',async()=>{
 const kv=memory();for(const change of [{dagoutput:[]},{dagoutput:[{wat:'Maak iets'}]},{bron:'http://example.org'},{doelversie:''}])assert.equal((await zetProjectRegie(kv,{...afspraak(),afspraak:{...afspraak().afspraak,...change}},'agent',NOW)).ok,false);
 assert.equal((await zetProjectRegie(kv,meting(),'agent',NOW)).ok,false);await seed(kv);
 for(const change of [{dag:'2026-11-28'},{dag:'2026-02-30'},{waarde:'0'},{waarde:NaN},{gezien:iso(NOW+1)},{dekking:'onbekend',waarde:0},{bron:'http://example.org'},{metriek:'winst-naar-wens'},{definitie:'vaag'}])assert.equal((await zetProjectRegie(kv,meting('2026-11-27',0,change),'agent',NOW)).ok,false);
});
test('nul blijft nul en een werkelijke daling blijft bewaard met herstelvlag',async()=>{
 const kv=memory();await seed(kv);await zetProjectRegie(kv,meting('2026-11-26',20),'agent',NOW);await zetProjectRegie(kv,meting('2026-11-27',0),'agent',NOW);
 const d=koppelProjectRegie(data(),await leesProjectRegie(kv)),r=d.sturing.rijen[0];assert.equal(r.regie.compleet,true);assert.deepEqual(r.regie.gepland,['Vandaag concreet gepland']);assert.equal(r.regie.metingen[0].nu,0);assert.equal(r.regie.metingen[0].vorige,20);assert.equal(r.regie.metingen[0].verschil,-20);assert.equal(r.regie.dalingen,1);assert.equal(r.doel.waarde,100);
});
test('ontbrekende dekking eenheden meetdefinities en oude bronnen leveren geen schijngroei op',async()=>{
 for(const extra of [{waarde:null,dekking:'onbekend'},{eenheid:'alle paginaopens'},{periode:'7 dagen'},{definitie:'Een andere definitie inclusief bots en eigen verkeer'},{dekking:'onvolledig'}]){
  const kv=memory();await seed(kv);await zetProjectRegie(kv,meting('2026-11-26',10),'agent',NOW);await zetProjectRegie(kv,meting('2026-11-27',20,extra),'agent',NOW);const r=koppelProjectRegie(data(),await leesProjectRegie(kv)).sturing.rijen[0].regie.metingen[0];assert.equal(r.vergelijkbaar,false);assert.equal(r.verschil,null);
 }
 const kv=memory();await seed(kv);await zetProjectRegie(kv,meting('2026-11-24',10),'agent',NOW);await zetProjectRegie(kv,meting('2026-11-25',20),'agent',NOW);assert.equal(koppelProjectRegie(data(),await leesProjectRegie(kv)).sturing.rijen[0].regie.metingen[0].oud,true);
});
test('mailcohorten vereisen gelijke leeftijd en maken opens nooit tot bewezen lezers',async()=>{
 const kv=memory();await seed(kv);const mail={metriek:'mail-opens',eenheid:'unieke gemeten opens',cohort:'nieuwsbrief-algemeen',vensterUren:24,privacy:'onbekend'};
 assert.equal((await zetProjectRegie(kv,meting('2026-11-27',9,mail),'mail',NOW)).ok,false);
 assert.equal((await zetProjectRegie(kv,meting('2026-11-26',9,{...mail,cohort:'henkjan@example.org'}),'mail',NOW)).ok,false);
 assert.equal((await zetProjectRegie(kv,meting('2026-11-25',8,mail),'mail',NOW)).ok,true);assert.equal((await zetProjectRegie(kv,meting('2026-11-26',9,mail),'mail',NOW)).ok,true);
 let r=koppelProjectRegie(data(),await leesProjectRegie(kv)).sturing.rijen[0].regie.metingen[0];assert.equal(r.verschil,1);assert.match(r.label,/geen bewezen lezers/);
 await zetProjectRegie(kv,meting('2026-11-26',10,{...mail,privacy:'gefilterd',gezien:iso(NOW)}),'mail',NOW);r=koppelProjectRegie(data(),await leesProjectRegie(kv)).sturing.rijen[0].regie.metingen[0];assert.equal(r.vergelijkbaar,false);
});
test('de nieuwste waarde loopt niet terug door backfill of oudere updates en lezen schrijft niets',async()=>{
 const kv=memory();await seed(kv);await zetProjectRegie(kv,meting('2026-11-27',5),'agent',NOW);await zetProjectRegie(kv,meting('2026-11-24',99),'agent',NOW);assert.equal((await zetProjectRegie(kv,meting('2026-11-27',10),'agent',NOW)).ok,false);
 const start=kv.calls.length,s=await leesProjectRegie(kv);assert.equal(s.metingen['p|organisch'].waarde,5);assert.deepEqual(kv.calls.slice(start).map(x=>x[0]),['HGETALL','HGETALL','HGETALL']);assert.ok(kv.calls.some(x=>x[0]==='EXPIRE'&&x[2]===400*86400));
});
test('een gewijzigd doel of ontbrekende meetlat maakt de startafspraak weer onvolledig',async()=>{
 const kv=memory();await seed(kv);let d=data();d.sturing.rijen[0].doel.versie='doel-v2';assert.equal(koppelProjectRegie(d,await leesProjectRegie(kv)).sturing.rijen[0].regie.compleet,false);
 d=data();d.sturing.rijen[0].doel.waarde=null;d.sturing.rijen[0].doel.datum=null;const r=koppelProjectRegie(d,await leesProjectRegie(kv)).sturing.rijen[0].regie;assert.equal(r.compleet,false);assert.ok(r.ontbreekt.includes('einddatum'));
});
test('lagere uitstroom is goed en een gedaalde uitkomst kan alleen bij dezelfde doelversie worden beoordeeld',async()=>{
 const kv=memory();await seed(kv);const extra={metriek:'outcome',doelversie:'doel-v1'};await zetProjectRegie(kv,meting('2026-11-26',10,extra),'agent',NOW);await zetProjectRegie(kv,meting('2026-11-27',8,extra),'agent',NOW);let d=data();d.sturing.rijen[0].doel.richting='omlaag';assert.equal(koppelProjectRegie(d,await leesProjectRegie(kv)).sturing.rijen[0].regie.metingen[0].slechter,false);
 d=data();d.sturing.rijen[0].doel.versie='ander';assert.equal(koppelProjectRegie(d,await leesProjectRegie(kv)).sturing.rijen[0].regie.metingen[0].vergelijkbaar,false);
});

test('openratio gebruikt hetzelfde bezorgde cohort en verbergt inconsistenties niet',async()=>{
 const kv=memory();await seed(kv);const mail={cohort:'nieuwsbrief-algemeen',vensterUren:24,privacy:'onbekend',eenheid:'unieke mails'};
 await zetProjectRegie(kv,meting('2026-11-26',10,{...mail,metriek:'mail-opens'}),'mail',NOW);await zetProjectRegie(kv,meting('2026-11-26',100,{...mail,metriek:'mail-bezorgd'}),'mail',NOW);
 let r=koppelProjectRegie(data(),await leesProjectRegie(kv)).sturing.rijen[0].regie;assert.equal(r.mailOpenratio.waarde,10);
 await zetProjectRegie(kv,meting('2026-11-26',5,{...mail,metriek:'mail-bezorgd',gezien:iso(NOW)}),'mail',NOW);r=koppelProjectRegie(data(),await leesProjectRegie(kv)).sturing.rijen[0].regie;assert.equal(r.mailOpenratio.waarde,null);assert.match(r.mailOpenratio.reden,/inconsistent/);
});


test('dag/week bewaart uitvoering en benodigd tempo zonder nieuwe outcome of verlies bij een routine-update',async()=>{
 const kv=memory(),a=afspraak();a.afspraak.horizonnen={dag:{type:'benodigd',waarde:29,eenheid:'netto bevestigingen/dag',tekst:'Rekenpad, geen voorspelling'},week:{type:'bestaand-doel',waarde:300,eenheid:'bevestigde adressen',einddatum:'2026-12-06'}};
 assert.equal((await zetProjectRegie(kv,a,'agent',NOW)).ok,true);
 assert.equal((await zetProjectRegie(kv,afspraak(),'routine',NOW+1000)).ok,true);
 let r=(await leesProjectRegie(kv)).afspraken.p;assert.equal(r.horizonnen.dag.type,'benodigd');assert.equal(r.horizonnen.week.waarde,300);assert.equal(r.doelversie,'doel-v1');
 const next=afspraak();next.afspraak.doelversie='doel-v2';assert.equal((await zetProjectRegie(kv,next,'routine',NOW+2000)).ok,true);r=(await leesProjectRegie(kv)).afspraken.p;assert.equal(r.horizonnen,undefined);
});
