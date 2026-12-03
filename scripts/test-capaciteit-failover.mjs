import test from 'node:test';
import assert from 'node:assert/strict';
import { capaciteit, capaciteitHtml, capaciteitTekst } from '../lib/capaciteit.js';
import { continuiteitData } from '../lib/continuiteit.js';

const now=Date.parse('2026-12-03T14:00:00Z');
const iso=new Date(now).toISOString();
const ready=(extra={})=>({t:iso,status:'ready',capabilities:['repo'],capacity:2,generation:1,...extra});

test('Stilte en handmatige routes worden niet als beschikbare oppakker getoond',()=>{
  const c=capaciteit({taken:[],accounts:{'worker|claude-1':ready({t:'2026-12-03T11:00:00Z'})}},now);
  assert.match(c.kort,/Geen gezonde oppakker/);
  assert.equal(c.uitvoerders.find(x=>x.id==='claude-1').vrij,false);
  assert.equal(c.uitvoerders.find(x=>x.id==='chat').vrij,false);
  assert.equal(c.uitvoerders.find(x=>x.id==='gateway').vrij,false);
  assert.match(c.uitvoerders.find(x=>x.id==='claude-2').status,/niet gestart/);
});

test('Accountfout, toewijzing, lease en failover verschijnen veilig in bestaande UI',()=>{
  const accounts={'worker|claude-1':ready({status:'quota',cooldownTot:'2026-12-03T16:00:00Z',laatsteFout:'quota bereikt'}),'worker|chatgpt':ready()};
  const tasks=[{id:'zelfde',project:'dashboard',tekst:'Herstel <script>invoer</script>',status:'bezig',door:'chatgpt',overgenomen:'claude-1',leaseTot:'2026-12-03T14:15:00Z',laatsteFout:{reden:'quota bereikt'},failovers:1}];
  const c=capaciteit({accounts,taken:tasks},now);
  assert.equal(c.uitvoerders.find(x=>x.id==='claude-1').vrij,false);
  assert.equal(c.uitvoerders.find(x=>x.id==='chatgpt').vrijAantal,1);
  const html=capaciteitHtml(c), tekst=capaciteitTekst(c);
  assert.match(html,/overgenomen van claude-1/);
  assert.match(html,/claim geldig tot/);
  assert.match(html,/Laatste fout: quota bereikt/);
  assert.ok(!html.includes('<script>invoer</script>'));
  assert.match(tekst,/toegewezen chatgpt/);
  assert.doesNotThrow(()=>Function('c','return ('+capaciteitHtml.toString()+')(c)')(c));
});

test('Alle offline blijft zichtbaar wachten; nieuwe gezonde hartslag herstelt geschiktheid',()=>{
  const task={id:'wacht',project:'dashboard',tekst:'Controleer code',t:'2026-12-03T13:59:00Z',status:'wacht',capabilities:['repo'],blocker:'Geen bevoegde uitvoerder bereikbaar'};
  const before=capaciteit({taken:[task],accounts:{}},now);
  assert.equal(before.wachtrij.geblokkeerd,1);
  assert.deepEqual(before.toewijzingen[0].geschikte,[]);
  const d={taken:{taken:[task],accounts:{'worker|chatgpt':ready()}},sturing:{rijen:[]},output:{projecten:[]}};
  const snapshot=structuredClone(d),after=continuiteitData(d,now);
  assert.equal(after.signalen.find(x=>x.taak==='wacht').claimbaar,true);
  assert.deepEqual(d,snapshot);
  assert.ok(after.signalen.find(x=>x.taak==='wacht').blocker);
});

test('Onzekere externe handeling blijft als concrete blocker zichtbaar',()=>{
  const c=capaciteit({taken:[{id:'extern',status:'wacht',tekst:'Publiceer resultaat',t:iso,effectOnzeker:true}],accounts:{'worker|chatgpt':ready()}},now);
  assert.match(c.toewijzingen[0].blocker,/Eerdere externe handeling/);
  assert.deepEqual(c.toewijzingen[0].geschikte,[]);
  assert.match(capaciteitHtml(c),/herhaling is geblokkeerd/);
});
