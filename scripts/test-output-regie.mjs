import test from 'node:test';
import assert from 'node:assert/strict';
import {outputRegieActie,leesOutputRegie,koppelOutputRegie} from '../lib/output-regie.js';
import {coachActie,coachRapport,leesCoach} from '../lib/executive.js';
import {maakDoeloHtml} from '../lib/doelo-view.js';
import {zetProjectRegie} from '../lib/projectregie.js';
import {leesLeerfeiten} from '../lib/doelo-geheugen.js';
const NOW=Date.parse('2026-11-29T19:00:00Z'),LATER=NOW+2*3600000;
function memory(){const m=new Map(),h=new Map(),H=k=>h.get(k)||(h.set(k,new Map()),h.get(k));return{m,h,get:async k=>m.get(k)??null,set:async(k,v)=>m.set(k,structuredClone(v)),raw:async a=>{const[c,k,f,v]=a;if(c==='GET')return m.get(k)??null;if(c==='SET'){if(a.includes('NX')&&m.has(k))return null;m.set(k,f);return'OK'}if(c==='DEL')return Number(m.delete(k));if(c==='HGET')return H(k).get(f)??null;if(c==='HGETALL')return[...H(k)].flat();if(c==='HSET'){H(k).set(f,v);return 1}if(c==='HSETNX'){if(H(k).has(f))return 0;H(k).set(f,v);return 1}if(c==='HLEN')return H(k).size;if(c==='HINCRBY'){const n=Number(H(k).get(f)||0)+Number(v);H(k).set(f,n);return n}if(c==='EXPIRE')return 1;if(['LRANGE','SMEMBERS'].includes(c))return[];throw Error(c)}};}
const work=(i=1)=>({id:'werk-'+i,soort:'output',titel:'Verbeter de koopknop '+i,wat:'Technisch intern bewijs met een lang testverslag '+i,eigenaar:'bestaande uitvoerder',status:'gepland',meetmoment:'2026-11-29T20:00:00Z'});
const plan=()=>({dag:'2026-11-29',doelversie:'v1',werk:Array.from({length:7},(_,i)=>work(i+1))});
async function seed(kv){await kv.raw(['HSET','mm:projectregie:afspraken:v1','p',JSON.stringify({doelversie:'v1'})]);await kv.raw(['HSET','mm:doelo:plan:v1:2026-11-29','p',JSON.stringify(plan())]);}
function data(){return{gemaakt:new Date(NOW).toISOString(),projecten:[{id:'p',naam:'Project',output:{items:[]}}],sturing:{dag:'2026-11-29',rijen:[{id:'p',naam:'Project',doel:{waarde:10,eenheid:'aankopen',versie:'v1',datum:'2026-12-06'},nu:{waarde:null},regie:{dagplan:plan()}}]}};}
const forecast=()=>({doelversie:'v1',waarde:2,laag:0,hoog:4,eenheid:'aankopen',periode:'30 november volledige dag',meetmoment:'2026-11-29T20:00:00Z',bron:'https://example.org/evidence?token=hidden',onderbouwing:'Vergelijkbare gesloten experimenten laten deze bandbreedte zien.',samenvatting:'Meer bevestigde aankopen'});
const predict=(kv,x={},f={})=>outputRegieActie(kv,'p',{actie:'voorspel',ref:'plan:2026-11-29:werk-1',verwachting:{...forecast(),...f},...x},'bestaande-uitvoerder',NOW);
const evaluation=f=>({actie:'evalueer',ref:'plan:2026-11-29:werk-1',voorspelling:f,resultaat:{waarde:0,doelversie:'v1',eenheid:'aankopen',periode:'30 november volledige dag',bron:'https://example.org/closed',gezien:new Date(LATER).toISOString(),dekking:'volledig',toerekening:'experiment',bewijsToerekening:'Gerandomiseerde gelijke groepen; verschil in bevestigde betalingen gecorrigeerd voor groepsgrootte.',reden:'Geen extra bevestigde betaling in de gesloten vergelijkbare groepen.',les:'Niet opschalen; andere hypothese voor de koopknop toetsen.'}});
test('voorspellingen zijn prospectief, herhaalbaar en versies behouden de eerste raming',async()=>{const kv=memory();await seed(kv);assert.equal((await predict(kv,{}, {doelversie:'oud'})).ok,false);assert.equal((await predict(kv,{}, {meetmoment:new Date(NOW).toISOString()})).ok,false);const a=await predict(kv);assert.equal(a.ok,true);assert.equal(a.leeropslag.ok,true);assert.equal((await predict(kv)).bestaand,true);assert.equal((await predict(kv,{}, {waarde:3})).ok,false);assert.equal((await predict(kv,{waarom:'Nieuwe gesloten bron ontvangen'},{waarde:3})).ok,true);const r=(await leesOutputRegie(kv,[{id:'p'}])).p['plan:2026-11-29:werk-1'];assert.equal(r.voorspellingen.length,2);assert.equal(r.voorspellingen[0].waarde,2);assert.equal(r.voorspellingen[1].waarde,3);assert.ok(!r.voorspellingen[0].bron.includes('hidden'));assert.equal((await predict(kv,{verwachteVersie:a.versie,waarom:'Nieuw bewijs'},{waarde:1})).ok,false);});
test('evaluatie wacht op rijp meetmoment; nul en schade zijn echte uitkomsten met gescheiden toerekening',async()=>{const kv=memory();await seed(kv);const a=await predict(kv),e=evaluation(a.voorspelling);assert.equal((await outputRegieActie(kv,'p',e,'agent',NOW)).ok,false);for(const change of [{eenheid:'opens'},{periode:'andere dag'},{dekking:'onvolledig'},{toerekening:'onbekend'},{bewijsToerekening:''}])assert.equal((await outputRegieActie(kv,'p',{...e,resultaat:{...e.resultaat,...change}},'agent',LATER)).ok,false);const done=await outputRegieActie(kv,'p',e,'agent',LATER);assert.equal(done.ok,true);assert.equal((await outputRegieActie(kv,'p',e,'agent',LATER+1000)).bestaand,true);let d=koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),LATER);assert.equal(d.sturing.rijen[0].output.inzet[0].evaluatie.waarde,0);assert.equal(d.sturing.outputregie.kalibratie[0].gemiddeldeAbsoluteFout,2);assert.equal((await outputRegieActie(kv,'p',{...e,resultaat:{...e.resultaat,waarde:-1,reden:'Nieuwe volledige bron toont één verloren aankoop ten opzichte van controle.'}},'agent',LATER)).ok,true);assert.ok((await leesLeerfeiten(kv,'p','2026-11-29')).feiten.some(x=>x.soort==='oordeel'));});
test('onbekend blijft open, krijgt een nieuwe toets en wordt geen nul',async()=>{const kv=memory();await seed(kv);const a=await predict(kv),e=evaluation(a.voorspelling);Object.assign(e.resultaat,{waarde:null,dekking:'onbekend',toerekening:'onbekend'});assert.equal((await outputRegieActie(kv,'p',e,'agent',LATER)).ok,false);e.resultaat.volgendeToets=new Date(LATER+3600000).toISOString();assert.equal((await outputRegieActie(kv,'p',e,'agent',LATER)).ok,true);let d=koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),LATER);assert.ok(!d.sturing.outputregie.teToetsen.some(x=>x.ref===e.ref));d=koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),LATER+3600001);assert.ok(d.sturing.outputregie.teToetsen.some(x=>x.ref===e.ref));assert.equal(d.sturing.outputregie.kalibratie.length,0);});
test('oude output krijgt geen gefingeerde voorspelling en geen toekomstig doel wordt toegerekend',()=>{const d=data();d.projecten[0].output.items=[{id:'oud001',wat:'Oude ingreep',verwacht:'Meer aankopen',dag:'2026-11-28',oordeel:'2026-12-01',t:'2026-11-28T10:00:00Z'}];koppelOutputRegie(d);const old=d.sturing.rijen[0].output.inzet.find(x=>x.ref==='output:oud001');assert.equal(old.verwachting.waarde,null);assert.equal(old.verwachting.id,undefined);assert.equal(d.sturing.rijen[0].doel.waarde,10);});
test('persoonlijke outputknoppen bewaren context, weigeren agents/stale versies en maken één gedeelde taak',async()=>{const kv=memory();await seed(kv);const stand=()=>koppelOutputRegie(data(),{},NOW),x=stand().sturing.rijen[0].output.inzet[0],o={actie:'output',project:'p',ref:x.ref,versie:x.versie,wens:'pauze'};assert.equal((await coachActie(kv,o,'agent',NOW)).ok,false);assert.equal((await coachActie(kv,{...o,versie:'oud'},'Henkjan',NOW,{henkjan:true})).ok,false);const a=await coachActie(kv,o,'Henkjan',NOW,{henkjan:true});assert.equal(a.ok,true);assert.equal(a.status,'opdracht-opgeslagen');assert.match(a.bericht,/aangevraagd/);const refreshed=koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),NOW).sturing.rijen[0].output.inzet.find(item=>item.ref===x.ref);const b=await coachActie(kv,{...o,versie:refreshed.versie,wens:'commentaar',tekst:'Maak de knop eerst duidelijker'},'Henkjan',NOW+1000,{henkjan:true});assert.equal(b.ok,true);assert.equal(a.taak,b.taak);assert.equal(kv.h.get('mm:dash:taken').size,1);let m=(await leesOutputRegie(kv,[{id:'p'}])).p[x.ref];assert.equal(m.sturing.wens,'pauze');assert.equal(m.reacties.at(-1).tekst,'Maak de knop eerst duidelijker');assert.equal((await outputRegieActie(kv,'p',{actie:'uitvoering',ref:x.ref,opdrachtT:'stale',status:'toegepast',bewijs:'https://example.org/plan',reden:'Deze levering is in de bestaande planning gepauzeerd.'},'uitvoerder',NOW+2000)).ok,false);assert.equal((await outputRegieActie(kv,'p',{actie:'uitvoering',ref:x.ref,opdrachtT:m.sturing.t,status:'toegepast',bewijs:'https://example.org/plan',reden:'Deze levering is in de bestaande planning gepauzeerd.'},'uitvoerder',NOW+2000)).ok,true);assert.ok(!kv.h.has('mm:outcome:doelen:v1'));});
test('compacte voorkant heeft maximaal vijf echte regels, voorspelling en inline commentaar; bewijs onder Details',()=>{const d=koppelOutputRegie(data());let html=maakDoeloHtml(d,{project:'p'});assert.equal((html.match(/class="output-card"/g)||[]).length,5);const front=html.split('<details class="proof">')[0];assert.ok(!front.split('<details class="output-details">')[0].includes('Technisch intern bewijs'));assert.match(front,/Outcome verwacht<\/strong> Bijdrage nog onbekend/);for(const word of ['Nu eerst','Pauzeren','Niet doen','Commentaar','class="output-comment" hidden'])assert.ok(front.includes(word));assert.ok(!front.includes('werk-6'));d.sturing.rijen[0].output.inzet[0].wat='<img src=x onerror=1>';delete d.sturing.rijen[0].output.inzet[0].titel;html=maakDoeloHtml(d,{project:'p'});assert.ok(!html.includes('<img'));assert.ok(html.includes('&lt;img'));});
test('korte coachpunten blijven aparte velden; technische verantwoording blijft bewaard',async()=>{const kv=memory(),o={dag:'2026-11-29',tekst:'Volledige onderbouwing die achter Details blijft staan.',bron:'https://example.org/stand',punten:[{titel:'Kooproute verbeterd',tekst:'Live gecontroleerd. Extra aankopen meten we morgen.',status:'Gecontroleerd',project:'p'}]};assert.equal((await coachRapport(kv,o,'agent',NOW)).ok,true);assert.equal((await coachRapport(kv,o,'agent',NOW+1)).bestaand,true);const c=await leesCoach(kv);assert.equal(c.berichten[0].punten[0].titel,'Kooproute verbeterd');assert.equal(c.berichten[0].tekst,o.tekst);});
test('projectregie biedt de forecast-ingang binnen dezelfde ronde',async()=>{const kv=memory();await seed(kv);const u=await zetProjectRegie(kv,{actie:'output',project:'p',output:{actie:'voorspel',ref:'plan:2026-11-29:werk-1',verwachting:forecast()}},'agent',NOW);assert.equal(u.ok,true);});
test('technische historie zonder korte titel blijft buiten de uitvoerkaarten',()=>{const d=data();d.sturing.rijen[0].regie.dagplan.werk=[work()];d.projecten[0].output.items=[{id:'oud001',wat:'Intern testverslag met code 737abc en regressies',t:new Date(NOW).toISOString()}];koppelOutputRegie(d);const html=maakDoeloHtml(d,{project:'p'}),front=html.split('<details class="proof">')[0];assert.equal((front.match(/class="output-card"/g)||[]).length,1);assert.ok(!front.includes('Intern testverslag'));assert.ok(html.includes('Intern testverslag'));});
test('een gewijzigd doel laat een oude rijpe nameting open op de oorspronkelijke meetlat',async()=>{const kv=memory();await seed(kv);const a=await predict(kv);await kv.raw(['HSET','mm:projectregie:afspraken:v1','p',JSON.stringify({doelversie:'v2'})]);const d=data();d.sturing.rijen[0].doel.versie='v2';d.sturing.rijen[0].regie.dagplan=null;koppelOutputRegie(d,await leesOutputRegie(kv,[{id:'p'}]),LATER);const due=d.sturing.outputregie.teToetsen.find(x=>x.voorspelling===a.voorspelling);assert.equal(due.doelversie,'v1');assert.equal(due.oudeDoelversie,true);assert.equal((await outputRegieActie(kv,'p',evaluation(a.voorspelling),'agent',LATER)).ok,true);const again=koppelOutputRegie(d,await leesOutputRegie(kv,[{id:'p'}]),LATER);assert.ok(!again.sturing.outputregie.teToetsen.some(x=>x.voorspelling===a.voorspelling));assert.equal(again.sturing.rijen[0].doel.versie,'v2');});

test('kaartstatus na een klik, na herladen en na uitvoerdersbevestiging gebruikt dezelfde bron',async()=>{
 const kv=memory();await seed(kv);
 const {leesOutputKaarten}=await import('../lib/output-regie.js');
 const ref={project:'p',ref:'plan:2026-11-29:werk-1'};
 const [start]=(await leesOutputKaarten(kv,[ref])).kaarten;
 const sign=await coachActie(kv,{actie:'output',...ref,versie:start.versie,wens:'eerder'},'Henkjan',NOW,{henkjan:true});
 assert.ok(sign.geenStand);assert.equal(sign.kaart.sturing.status,'opdracht-opgeslagen');
 const [saved]=(await leesOutputKaarten(kv,[ref])).kaarten;
 assert.deepEqual(saved,sign.kaart);
 const draw=kaart=>maakDoeloHtml(data(),{kaart});
 assert.match(draw(saved),/data-output-action="eerder" aria-pressed="true"/);
 assert.match(draw(saved),/Voorrang opgeslagen/);assert.match(draw(saved),/Wacht op bevestiging/);
 await outputRegieActie(kv,'p',{actie:'uitvoering',ref:ref.ref,opdrachtT:saved.sturing.t,status:'geblokkeerd',bewijs:'https://example.org/status',reden:'De bron geeft nog geen schrijfrechten.'},'uitvoerder',LATER);
 const [blocked]=(await leesOutputKaarten(kv,[ref])).kaarten;
 assert.match(draw(blocked),/Voorrang geblokkeerd/);assert.match(draw(blocked),/geen schrijfrechten/);
 assert.equal((await leesOutputKaarten(kv,Array(6).fill(ref))).ok,false);
});

test('actiekaart vergelijkt raming, voorwaardelijk scenario en nameting op eigen meetlat',async()=>{
 const kv=memory();await seed(kv);
 const scenario={van:10,naar:0,eenheid:'euro actief dagbudget',als:'als alle campagnes gepauzeerd zijn'};
 assert.equal((await predict(kv,{}, {scenario:{...scenario,naar:'0'}})).ok,false);
 const a=await predict(kv,{}, {scenario});assert.ok(a.ok);
 const e=evaluation(a.voorspelling);
 e.resultaat.scenarioMeting={waarde:10,voorwaardeVervuld:false,bron:'https://example.org/actief'};
 assert.ok((await outputRegieActie(kv,'p',e,'agent',LATER)).ok);
 const d=koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),LATER);
 const html=maakDoeloHtml(d,{project:'p'});
 for(const t of ['Outcome verwacht</strong> +2 aankopen (0–4)','10 → 0 euro actief dagbudget','10 euro actief dagbudget · voorwaarde nog open','Verschil</strong> -2'])assert.ok(html.includes(t),t);
});

test('open nameting toont de nieuwe toets, een nieuwe versie houdt de vorige bevinding zichtbaar',async()=>{
 const kv=memory();await seed(kv);const a=await predict(kv),e=evaluation(a.voorspelling);
 Object.assign(e.resultaat,{waarde:null,dekking:'onbekend',toerekening:'onbekend',volgendeToets:'2026-11-30T13:00:00Z'});
 assert.ok((await outputRegieActie(kv,'p',e,'agent',LATER)).ok);
 const get=async()=>koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),LATER).sturing.rijen[0].output.inzet.find(x=>x.ref==='plan:2026-11-29:werk-1');
 let card=await get();assert.match(maakDoeloHtml(data(),{kaart:card}),/Volgende toets<\/strong> 30 nov\.? · 09:00/);
 const f={...forecast(),waarde:null,laag:null,hoog:null,meetmoment:'2026-11-30T14:00:00Z'};
 assert.ok((await predict(kv,{waarom:'Nieuwe bron met later meetmoment'},f)).ok);
 card=await get();assert.equal(card.evaluatie,null);assert.equal(card.vorigeEvaluatie.voorspelling,a.voorspelling);
 assert.match(maakDoeloHtml(data(),{kaart:card}),/Vorige toets/);
});

test('een gevraagde vervolgstap blijft achter haar open voorwaarde op beide schermen',async()=>{
 const kv=memory(),d=data(),p=plan(),follow=p.werk[0],gate=p.werk[1];
 follow.afhankelijkVan=[gate.id];follow.vraag='Welke bevestiging telt voor jou?';
 gate.soort='controle';gate.toets='1 van 1 testgebeurtenis eenmalig gekoppeld';
 p.werk=[follow,gate];d.sturing.rijen[0].regie.dagplan=p;
 await seed(kv);await kv.raw(['HSET','mm:doelo:plan:v1:2026-11-29','p',JSON.stringify(p)]);
 const ref='plan:2026-11-29:'+follow.id;
 const records={p:{[ref]:{sturing:{wens:'eerder',t:new Date(NOW).toISOString(),status:'opdracht-opgeslagen'}}}};
 koppelOutputRegie(d,records,NOW);
 for(const opt of [{},{project:'p'}]){
  const html=maakDoeloHtml(d,opt);assert.ok(html.indexOf('data-output-ref="plan:2026-11-29:'+gate.id)<html.indexOf('data-output-ref="'+ref));
  assert.match(html,/Wacht op een eerdere stap/);assert.match(html,/Welke bevestiging telt voor jou/);
 }
 let {leesOutputKaarten}=await import('../lib/output-regie.js');
 let [f]=(await leesOutputKaarten(kv,[{project:'p',ref}])).kaarten;
 assert.deepEqual(f.wachtOp,[gate.titel]);
 gate.status='klaar';gate.bewijs='https://example.org/proof';gate.geleverd=new Date(NOW).toISOString();await kv.raw(['HSET','mm:doelo:plan:v1:2026-11-29','p',JSON.stringify(p)]);
 [f]=(await leesOutputKaarten(kv,[{project:'p',ref}])).kaarten;assert.deepEqual(f.wachtOp,[]);
});

test('Nu eerst geeft een gedeelde voorwaarde voorrang tot het bewijs is geleverd',async()=>{
 const kv=memory(),d=data(),day='2026-11-29',gate={...work(),id:'koppeling',titel:'Bevestiging teruglezen'};
 const pilot={...work(),id:'proef',titel:'Doelgroep vergelijken',voorwaarden:[{project:'cm',dag:day,id:gate.id,titel:gate.titel}]};
 const p=plan();p.werk=[pilot];
 d.sturing.rijen[0].regie.dagplan=p;
 const c={...structuredClone(d.sturing.rijen[0]),id:'cm',regie:{dagplan:{...p,werk:[work(3),gate]}}};d.sturing.rijen.push(c);
 const ref='plan:'+day+':proef',state={p:{[ref]:{sturing:{wens:'eerder',t:new Date(NOW).toISOString()}}}};
 koppelOutputRegie(d,state,NOW);
 const first=c.output.inzet[0];assert.equal(first.titel,gate.titel);assert.deepEqual(first.voorrangVia,['p · Doelgroep vergelijken']);assert.equal(first.werkRang,0);
 assert.deepEqual(d.sturing.rijen[0].output.inzet[0].wachtOp,['cm · Bevestiging teruglezen']);
 const html=maakDoeloHtml(d);assert.ok(html.indexOf('data-output-ref="'+first.ref)<html.indexOf('data-output-ref="'+ref));
 const {werkvolgorde,metVoorgangers}=await import('../lib/werkvolgorde.js');
 const earlier='2026-11-28',other={project:'cm',dag:earlier,werk:[{...gate,status:'klaar',bewijs:'https://example.org/event',geleverd:new Date(NOW-86400000).toISOString()}]};
 await kv.raw(['HSET','mm:doelo:plan:v1:'+earlier,'cm',JSON.stringify(other)]);
 pilot.voorwaarden[0].dag=earlier;
 const plans=await metVoorgangers(kv,[{...p,project:'p'}]);
 assert.deepEqual(werkvolgorde(plans)('p',day,'proef').wachtOp,[]);
 pilot.voorwaarden[0].id='ontbreekt';assert.match(werkvolgorde(plans)('p',day,'proef').wachtOp[0],/bewijs ontbreekt/);
});

test('bijsturen na een meting maakt bij herhaling één gekoppelde vervolgopdracht',async()=>{
 const kv=memory();
 await seed(kv);
 const voorspeld=await predict(kv);
 const opdracht=evaluation(voorspeld.voorspelling);
 opdracht.resultaat.vervolg={besluit:'bijsturen',actie:'Test de nieuwe koopknop bij de eerstvolgende bronmeting.'};
 for(let poging=0;poging<2;poging++){
  const antwoord=await outputRegieActie(kv,'p',opdracht,'bestaande-uitvoerder',LATER);
  assert.equal(antwoord.ok,true,antwoord.fout);
 }
 const taken=await kv.raw(['HGETALL','mm:dash:taken']);
 assert.equal(taken.length,2);
 const meting=(await leesOutputRegie(kv,[{id:'p'}])).p[opdracht.ref].evaluaties[0];
 assert.equal(meting.vervolg.taak,taken[0]);
 assert.equal(JSON.parse(taken[1]).onoVervolg.ref,opdracht.ref);
});
test('verwijder met één klik: OnO verdwijnt uit de lijsten, gekoppelde taken sluiten, uitvoerder stopt de rest (Henkjan 1 dec 2026)',async()=>{
 const kv=memory();await seed(kv);
 await kv.raw(['HSET','mm:dash:taken','abc123',JSON.stringify({id:'abc123',project:'p',status:'wacht',tekst:'Meet plan:2026-11-29:werk-1 na levering'})]);
 await kv.raw(['HSET','mm:dash:taken','los999',JSON.stringify({id:'los999',project:'p',status:'wacht',tekst:'Iets anders'})]);
 const x=koppelOutputRegie(data(),{},NOW).sturing.rijen[0].output.inzet.find(i=>i.ref==='plan:2026-11-29:werk-1');
 const a=await coachActie(kv,{actie:'output',project:'p',ref:x.ref,versie:x.versie,wens:'verwijder'},'Henkjan',NOW,{henkjan:true});
 assert.equal(a.ok,true);assert.match(a.bericht,/Verwijderd/);
 assert.equal(JSON.parse(kv.h.get('mm:dash:taken').get('abc123')).status,'weg');
 assert.equal(JSON.parse(kv.h.get('mm:dash:taken').get('los999')).status,'wacht');
 const stop=[...kv.h.get('mm:dash:taken').values()].map(v=>JSON.parse(v)).find(t=>t.regie==='outputsturing');assert.match(stop.tekst,/stop ALLES/);
 const na=koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),NOW).sturing.rijen[0].output.inzet.find(i=>i.ref===x.ref);
 const {onoWerkstand}=await import('../lib/ono-volgorde.js');assert.equal(onoWerkstand(na,NOW).lijst,'weg');
});
test('opruimen haalt OnO\'s omkeerbaar uit het overzicht zonder taken te sluiten of iets te stoppen',async()=>{
 const kv=memory();await seed(kv);
 await kv.raw(['HSET','mm:dash:taken','abc123',JSON.stringify({id:'abc123',project:'p',status:'wacht',tekst:'Meet plan:2026-11-29:werk-2'})]);
 const r=await outputRegieActie(kv,'p',{actie:'opruimen',refs:['plan:2026-11-29:werk-2','plan:2026-11-29:werk-3'],reden:'Geleverd zonder voorspelling, Henkjan 1 dec'},'regie',NOW);
 assert.equal(r.ok,true);assert.equal(r.opgeruimd,2);
 assert.equal(JSON.parse(kv.h.get('mm:dash:taken').get('abc123')).status,'wacht');
 const na=koppelOutputRegie(data(),await leesOutputRegie(kv,[{id:'p'}]),NOW).sturing.rijen[0].output.inzet.find(i=>i.ref==='plan:2026-11-29:werk-2');
 const {onoWerkstand}=await import('../lib/ono-volgorde.js');assert.equal(onoWerkstand(na,NOW).lijst,'weg');
 assert.equal((await outputRegieActie(kv,'p',{actie:'opruimen',refs:[],reden:'x'},'regie',NOW)).ok,false);
});
