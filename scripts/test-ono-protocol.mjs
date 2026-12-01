import test from 'node:test';
import assert from 'node:assert/strict';
import {ONO_PROTOCOL,ONO_MARKER,onoProtocolHtml} from '../lib/ono-protocol.js';
import {metGebruiksbeleid} from '../lib/gebruikbeleid.js';
import {OUTCOME_WERKWIJZE} from '../lib/outcome-werkwijze.js';
import {maakDoeloHtml,DOELO_CSS} from '../lib/doelo-view.js';
import {schoonDagplan} from '../lib/doelo-plan.js';

test('every saved prompt and the shared work contract get exactly the same OnO protocol',()=>{
 const first=metGebruiksbeleid('Projectspecifieke afspraak blijft staan.');
 assert.ok(first.includes(ONO_PROTOCOL));assert.equal(metGebruiksbeleid(first),first);
 assert.equal(first.split(ONO_MARKER).length-1,1);assert.ok(OUTCOME_WERKWIJZE.startsWith(ONO_PROTOCOL));
 for(const fact of ['ALLE projecten','nul/schade/onbekend','geen garantie','overdrachtsproef','voorspelfout','Geen nieuwe rechten'])assert.ok(ONO_PROTOCOL.includes(fact),fact);
});
test('example is visibly a proposal, numbers are not permission or a validated profit forecast',()=>{
 const html=onoProtocolHtml();
 for(const part of ['geen startopdracht','$3 totaal','nog te onderbouwen voorbeeldramingen','weekuitkomst zijn nog niet onderbouwd','attributieperiode','Geleerd'])assert.ok(html.includes(part),part);
 assert.ok((html.match(/#[0-9a-f]{3,6}\b/gi)||[]).every(x=>['#000','#fff'].includes(x)));
});
test('action shows concrete work, acceptance, decision and lesson; never demands a click to start permitted work',()=>{
 const kaart={project:'p',ref:'plan:2026-11-29:meting',versie:'v1',titel:'Controleer de verkoopmeting',wat:'Vergelijk betalingen met bevestigde bestellingen van dezelfde dag.',status:'bezig',toets:'Elke betaling is gekoppeld, of het ontbrekende bewijs is benoemd.',bijsturen:'Bij een verschil herstellen we de koppeling; anders toetsen we de kooproute.',leervraag:'Welke stap verklaart de meetfout?',verwachting:{waarde:null,meetmoment:'2026-11-30T09:00:00Z'},sturing:{wens:'doorgaan'}};
 let html=maakDoeloHtml({gemaakt:'2026-11-30T00:00:00Z'},{kaart});
 for(const text of ['Output</strong> Vergelijk betalingen','Je krijgt</strong> Elke betaling','Daarna</strong> Bij een verschil','Te leren</strong> Welke stap'])assert.ok(html.includes(text),text);
 assert.ok(!html.includes('Kies Nu eerst'));assert.ok(!DOELO_CSS.includes('#f3f3f3'));
 kaart.evaluatie={waarde:0,eenheid:'bestellingen',dekking:'volledig',toerekening:'direct',les:'Een betaalstatus is nog geen bevestigde bestelling.',gezien:'2026-11-30T09:00:00Z'};
 html=maakDoeloHtml({gemaakt:'2026-11-30T10:00:00Z'},{kaart});assert.ok(html.includes('Geleerd</strong> Een betaalstatus'));assert.ok(html.includes('Werkelijk</strong> 0 bestellingen'));
 kaart.evaluatie.waarde=null;html=maakDoeloHtml({gemaakt:'2026-11-30T10:00:00Z'},{kaart});assert.ok(html.includes('Voorlopige les · effect onbekend'));
});
test('the existing dayplan preserves decision and learning question without changing rights',()=>{
 const p=schoonDagplan({dag:'2026-11-29',doelversie:'v1',bron:'https://example.org',werk:[{id:'werk-1',soort:'meting',wat:'Controleer de bestaande meetbron',eigenaar:'huidige uitvoerder',bijsturen:'Bij ontbrekende data eerst de bron herstellen.',leervraag:'Welke fout blokkeert de aankoopmeting?',nieuwBudget:100}]},Date.parse('2026-11-30T00:00:00Z'));
 assert.equal(p.werk[0].bijsturen,'Bij ontbrekende data eerst de bron herstellen.');assert.equal(p.werk[0].leervraag,'Welke fout blokkeert de aankoopmeting?');assert.equal(p.werk[0].nieuwBudget,undefined);
});
test('the six rules of 1 dec 2026 are in the protocol, the AI start text and at the top of the dashboard page',async()=>{
 const {ONO_REGELS,ONO_REGELS_MARKER}=await import('../lib/ono-protocol.js');
 assert.ok(ONO_PROTOCOL.includes(ONO_REGELS));
 for(const f of ['blokkade','lek','opschalen','nieuw','Pas af na meting','hefboom'])assert.ok(ONO_REGELS.includes(f),f);
 assert.ok(onoProtocolHtml().includes('De zes regels'));
 const {startTekst}=await import('../lib/dashboard.js');
 assert.ok(startTekst({projecten:[]}).includes(ONO_REGELS_MARKER));
 const src=(await import('node:fs')).readFileSync(new URL('../lib/executive-ui.js',import.meta.url),'utf8');
 assert.ok(src.includes("<head>'+AI_KOP+'"));
 assert.ok(!ONO_REGELS.replace(/--/g,'- -').includes('--'));
});
