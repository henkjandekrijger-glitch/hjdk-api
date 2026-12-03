import test from 'node:test';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { executiveData, coachActie, coachResultaat, leesCoach, vraagSleutel, COACH_KEY } from '../lib/executive.js';
import { executiveHtml } from '../lib/executive-ui.js';
import { EXECUTIVE_SCRIPT } from '../lib/executive-client.js';
import { zetTaken, leesTaken, stilSweep } from '../lib/taken.js';
const nu=Date.parse('2026-11-28T17:00:00Z'),dag=86400000;
function memory(){
 const m=new Map(),h=new Map(),H=k=>h.get(k)||(h.set(k,new Map()),h.get(k));
 return{m,h,get:async k=>m.get(k)??null,set:async(k,v)=>m.set(k,structuredClone(v)),raw:async a=>{
  if(a[0]==='GET')return m.get(a[1])??null;
  if(a[0]==='SET'){if(a.includes('NX')&&m.has(a[1]))return null;m.set(a[1],a[2]);return'OK'}
  if(a[0]==='DEL'){m.delete(a[1]);return 1}
  if(a[0]==='HSET'){H(a[1]).set(a[2],a[3]);return 1}
  if(a[0]==='HSETNX'){if(H(a[1]).has(a[2]))return 0;H(a[1]).set(a[2],a[3]);return 1}
  if(a[0]==='HGET')return H(a[1]).get(a[2])??null;
  if(a[0]==='HGETALL')return[...H(a[1])].flat();
  if(a[0]==='HDEL'){a.slice(2).forEach(k=>H(a[1]).delete(k));return 1}
  if(a[0]==='LRANGE'||a[0]==='SMEMBERS')return[];return null;
 }};
}
const chat={naam:'oud',t:new Date(nu-5*dag).toISOString(),klaar:false,wacht:['Mag dit oude voorstel door?'],meta:{'Mag dit oude voorstel door?':{eerst:new Date(nu-5*dag).toISOString(),advies:'Eerst bekijken',soort:'stil',stilT:new Date(nu-dag).toISOString(),omkeerbaar:true,geld:false}}};
function dataset(){return{gemaakt:new Date(nu).toISOString(),vandaag:'2026-11-28',wacht:[{id:'kdp',chat:'oud',t:chat.t,tekst:chat.wacht[0],advies:'Eerst bekijken',soort:'stil',stilT:chat.meta[chat.wacht[0]].stilT}],projecten:[{id:'kdp',naam:'KDP-boeken',doel:'10.000 dollar winst in december',nu:0,eenheid:'dollar winst',chats:[],open:[]}],taken:{taken:[],accounts:{},weg:{},gewoon:[]}}}
async function seed(kv){await kv.raw(['HSET','mm:dash:chats','kdp|oud',JSON.stringify(chat)])}
test('opschonen gebruikt ouderdom; lezen sluit niets af',()=>{
 const d=dataset(),s=executiveData(d);assert.equal(s.schoon.length,1);assert.ok(s.schoon[0].opruimReden.includes('5 dagen'));assert.equal(s.vragen.length,1);assert.equal(d.wacht.length,1);assert.ok(s.leren.includes('Stilte is geen afwijzing'));
});
test('deadline en persoonlijke handeling blijven buiten automatisch opruimvoorstel',()=>{
 const d=dataset();d.wacht[0].uiterlijk='2026-11-29';assert.equal(executiveData(d).schoon.length,0);delete d.wacht[0].uiterlijk;d.wacht[0].soort='handeling';assert.equal(executiveData(d).schoon.length,0);
});
test('een agent kan voorkeuren en persoonlijke antwoorden niet wijzigen',async()=>{
 const kv=memory();await seed(kv);for(const actie of ['focus','parkeer','antwoord','detail'])assert.equal((await zetTaken(kv,{coach:{actie,project:'kdp',tekst:'Ja'}},'agent',nu)).ok,false);assert.equal(await kv.get(COACH_KEY),null);
});
test('parkeren bewaart de vraag en onderbreekt stil akkoord ook na terugkommoment',async()=>{
 const kv=memory();await seed(kv);const key=executiveData(dataset()).vragen[0].key;
 assert.ok((await coachActie(kv,{actie:'parkeer',key,uren:24},'Henkjan',nu,{henkjan:true})).ok);
 const s=executiveData(dataset(),await leesCoach(kv));assert.equal(s.vragen.length,0);assert.equal(s.geparkeerd.length,1);
 assert.equal(JSON.parse(await kv.raw(['HGET','mm:dash:chats','kdp|oud'])).wacht.length,1);
 assert.equal(await stilSweep(kv,nu+2*dag),0);assert.equal((await leesTaken(kv,nu+2*dag)).taken.length,0);
});
test('parkeren van een taakvraag onderbreekt ook die stil-akkoordroute',async()=>{
 const kv=memory(),q={id:'taak01',project:'kdp',status:'jij',vraag:'Mag de tekst door?',soort:'stil',stilT:new Date(nu-1000).toISOString(),t:chat.t};
 await kv.raw(['HSET','mm:dash:taken',q.id,JSON.stringify(q)]);const key=vraagSleutel({...q,kind:'taak',taak:q.id});
 assert.ok((await coachActie(kv,{actie:'parkeer',key},'Henkjan',nu,{henkjan:true})).ok);assert.equal(await stilSweep(kv,nu+dag),0);assert.equal(JSON.parse(await kv.raw(['HGET','mm:dash:taken',q.id])).status,'jij');
});
test('hervatten herstelt een nieuwe bedenktijd',async()=>{
 const kv=memory();await seed(kv);const key=executiveData(dataset()).vragen[0].key;
 await coachActie(kv,{actie:'parkeer',key},'Henkjan',nu,{henkjan:true});assert.ok((await coachActie(kv,{actie:'hervat',key},'Henkjan',nu+2*dag,{henkjan:true})).ok);
 const c=JSON.parse(await kv.raw(['HGET','mm:dash:chats','kdp|oud']));assert.equal(c.meta[c.wacht[0]].stilT,new Date(nu+3*dag).toISOString());assert.equal(await stilSweep(kv,nu+2*dag+1000),0);
});
test('onleesbaar parkeergeheugen blokkeert stil akkoord',async()=>{
 const kv=memory();await seed(kv);const get=kv.get;kv.get=async k=>{if(k===COACH_KEY)throw Error('onbereikbaar');return get(k)};
 await assert.rejects(stilSweep(kv,nu),/onbereikbaar/);assert.equal(JSON.parse(await kv.raw(['HGET','mm:dash:chats','kdp|oud'])).wacht.length,1);
});
test('uitstel voorbij harde deadline wordt niet opgeslagen',async()=>{
 const kv=memory(),c=structuredClone(chat);c.meta[c.wacht[0]].uiterlijk='2026-11-28';await kv.raw(['HSET','mm:dash:chats','kdp|oud',JSON.stringify(c)]);
 const r=await coachActie(kv,{actie:'parkeer',key:executiveData(dataset()).vragen[0].key,uren:168},'Henkjan',nu,{henkjan:true});assert.equal(r.ok,false);assert.equal(await kv.get(COACH_KEY),null);
});
test('expliciete focus en herhaald uitstel geven bespreekbaar gedragspatroon',async()=>{
 const kv=memory();await seed(kv);const key=executiveData(dataset()).vragen[0].key;
 for(let i=0;i<3;i++)assert.ok((await coachActie(kv,{actie:'parkeer',key},'Henkjan',nu+i*1000,{henkjan:true})).ok);
 await coachActie(kv,{actie:'focus',project:'kdp'},'Henkjan',nu+4000,{henkjan:true});const s=executiveData(dataset(),await leesCoach(kv));assert.equal(s.geheugen.focus,'kdp');assert.equal(s.geheugen.patronen.length,1);assert.ok(s.geheugen.patronen[0].tekst.includes('3 keer'));assert.equal(dataset().projecten[0].doel,'10.000 dollar winst in december');
});
test('afgeronde uitvoerdertaak brengt het echte antwoord terug in hetzelfde gesprek',async()=>{
 const kv=memory(),r=await coachActie(kv,{actie:'bericht',tekst:'Onderzoek de marge van dit boek',project:'kdp'},'Henkjan',nu,{henkjan:true});assert.ok(r.ok&&r.taak);
 // Lease completion and stale writers are verified against real Redis in taaklease.test.mjs.
 const taak=(await leesTaken(kv,nu+1000)).taken.find(x=>x.id===r.taak);
 await coachResultaat(kv,{...taak,status:'klaar',klaarT:new Date(nu+1000).toISOString(),resultaat:'De gecontroleerde marge staat op de bronpagina.',link:'https://hnkjn.me/kdp'},nu+1000);
 const p=await leesCoach(kv);assert.ok(p.berichten.some(x=>x.taak===r.taak&&x.klaar&&x.tekst.includes('gecontroleerde marge')));assert.ok(!p.berichten[1].klaar);
});
test('veranderd of afgehandeld besluit wordt opnieuw opgehaald',async()=>{
 const r=await coachActie(memory(),{actie:'antwoord',key:'bestaatniet',tekst:'Ja'},'Henkjan',nu,{henkjan:true});assert.equal(r.ok,false);assert.equal(r.vernieuw,true);
});
test('stijl, custom listbox, veilige tekst en uitvoerbare browsercode',()=>{
 const d=dataset();d.projecten[0].naam='</script><script>alert(1)</script>';const h=executiveHtml(d,{toestel:true});
 assert.ok(h.includes('--ink:#000'));assert.ok(h.includes('role="listbox"')&&h.includes('role="combobox"'));assert.ok(!h.includes('<select'));assert.ok(h.includes('Eén goede beslissing tegelijk'));assert.ok(!h.includes('</script><script>alert(1)</script>'));assert.ok(!h.includes('class="more"')&&!h.includes('id="ono-chat-open"')&&!h.includes('class="brand"'),'Henkjan 1 dec 2026: geen Meer, geen OnO-knop, geen merknaam');assert.doesNotThrow(()=>new Script(EXECUTIVE_SCRIPT));
});
test('stil akkoord en een menselijke coachkeuze gebruiken hetzelfde slot',async()=>{
 const kv=memory();await seed(kv);await kv.raw(['SET','mm:dash:coachslot','menselijke-keuze','NX','EX','20']);assert.equal(await stilSweep(kv,nu),0);assert.equal(JSON.parse(await kv.raw(['HGET','mm:dash:chats','kdp|oud'])).wacht.length,1);
});

test('herhaald klikken op dezelfde lopende opdracht maakt geen dubbele taak',async()=>{
 const kv=memory(),o={actie:'bericht',project:'kdp',tekst:'Controleer complete kostendekking voor de nettowinstprognose.'};
 const one=await coachActie(kv,o,'Henkjan',nu,{henkjan:true}),two=await coachActie(kv,o,'Henkjan',nu+1000,{henkjan:true});
 assert.equal(one.ok,true);assert.equal(two.ok,true);assert.equal(one.taak,two.taak);assert.match(two.bericht,/geen dubbele/);assert.equal((await leesTaken(kv,nu+2000)).taken.length,1);
});

test('een uitvoerder kan uitsluitend herkenbare brongebonden coaching toevoegen, zonder keuzes te veranderen',async()=>{
 const kv=memory();await kv.set(COACH_KEY,{focus:'kdp',detail:'kort',parkeer:{bewaard:{project:'kdp'}},events:[],berichten:[]});
 const rapport={dag:'2026-11-28',tekst:'KDP: kostendekking ontbreekt. Eerst alle gesloten bronregels aansluiten.',bron:'https://hjdk-api-henq.vercel.app/api/mm/dashboard?vorm=sturing',project:'kdp'};
 assert.equal((await zetTaken(kv,{coachrapport:{...rapport,dag:'2026-11-29'}},'data-agent',nu)).ok,false);
 assert.equal((await zetTaken(kv,{coachrapport:rapport},'data-agent',nu)).ok,true);
 assert.equal((await zetTaken(kv,{coachrapport:rapport},'data-agent',nu+1000)).bestaand,true);
 const p=await leesCoach(kv);assert.equal(p.focus,'kdp');assert.ok(p.parkeer.bewaard);assert.equal(p.events.length,0);assert.equal(p.berichten.length,1);assert.equal(p.berichten[0].rol,'coach');assert.equal(p.berichten[0].wie,'data-agent');assert.equal((await leesTaken(kv,nu)).taken.length,0);
});
import {maakVandaag} from '../lib/regie-vandaag.js';
test('hoofdscherm Vandaag: alleen jij (max 3), achter, geld, projecten op omzet, facilitair dicht (Henkjan 1 dec 2026)',()=>{
 const rij=(id,naam,rol,w,doel,datum,titel)=>({id,naam,rol,doel:{waarde:doel,eenheid:'verkopen',datum},nu:{waarde:w,kwaliteit:'gemeten'},output:{inzet:[{titel,status:'gepland',wachtOp:[],verwachting:{waarde:1}}]}});
 const s={gemaakt:'2026-12-01T13:00:00Z',werk:{wacht:3,bezig:1},projecten:[],geld:[{munt:'USD',totaal:{kosten:10,opbrengst:50,saldo:40},dagen:[{kosten:1,opbrengst:5}],projecten:[{id:'b',naam:'B',opbrengst:50,kosten:5}]}],
  vragen:[1,2,3,4].map(i=>({key:'k'+i,kind:'taak',naam:'P'+i,vraag:'Vraag '+i,keuzes:['Ja','Nee']})),
  sturing:{rijen:[rij('a','A','project',0,2,'2026-12-02','Bel klant'),rij('b','B','project',1,10,'2026-12-31','Meer boeken'),rij('f','F','facilitair',0,1,'2026-12-31','Kosten')]}};
 const h=maakVandaag(s);
 assert.equal((h.match(/data-vandaag-antwoord="Ja"/g)||[]).length,3);assert.ok(h.includes('Nog 1 andere vragen'));
 assert.ok(h.indexOf('Loopt achter')<h.indexOf('Geld'));assert.ok(h.includes('nog 1 dag')||h.includes('morgen'));
 const proj=h.slice(h.indexOf('Projecten ·'));assert.ok(proj.indexOf('>B<')<proj.indexOf('>A<'),'omzet eerst');
 assert.ok(h.includes('<details class="vd-blok"><summary><strong>Facilitair · 1'));assert.ok(h.includes('Nu: Bel klant'));
 assert.ok(!/#[0-9a-f]{3,6}\b/i.test(h));
});
test('elk element dat het script direct aanspreekt staat ook op de pagina (keuzelijst brak 1 dec 2026 door weggehaalde knoppen)',async()=>{
 const {EXECUTIVE_SCRIPT}=await import('../lib/executive-client.js');const {executiveHtml}=await import('../lib/executive-ui.js');
 const h=executiveHtml({gemaakt:'2026-12-01T13:00:00Z',projecten:[{id:'p',naam:'P'}],sturing:{rijen:[]}});
 const direct=[...EXECUTIVE_SCRIPT.matchAll(/getElementById\('([a-z-]+)'\)\.(?!\?)/g)].map(m=>m[1]);
 for(const id of new Set(direct))assert.ok(h.includes('id="'+id+'"'),'ontbreekt op de pagina: #'+id);
});
test('geen wildgroei op hnkjn.me: elke route staat op de vaste lijst data/hnkjn-routes.json (Henkjan 1 dec 2026)',async()=>{
 const fs=await import('node:fs');const v=JSON.parse(fs.readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
 const lijst=JSON.parse(fs.readFileSync(new URL('../data/hnkjn-routes.json',import.meta.url),'utf8')).routes;
 const nu=[...(v.redirects||[]),...(v.rewrites||[])].filter(r=>JSON.stringify(r.has||[]).includes('hnkjn.me')).map(r=>r.source);
 for(const r of nu)assert.ok(lijst.includes(r),'Nieuwe hnkjn.me-pagina '+r+' zonder Henkjans ja: zet het als OnO in het project, of vraag eerst zijn ja en zet de route dan in data/hnkjn-routes.json');
});
