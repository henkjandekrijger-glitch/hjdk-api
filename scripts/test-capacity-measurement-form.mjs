import test from 'node:test';
import assert from 'node:assert/strict';
import {capacityMeasurementHtml,capacityMeasurementPayload} from '../lib/capacity-measurement-form.js';
import {normaliseerVoorraad,capacityEngine} from '../lib/capacity-engine.js';
const now=Date.parse('2026-12-05T03:00:00Z');
const subscription={naam:'ChatGPT Pro 500',geverifieerd:true,bron:{soort:'ui',locatie:'https://chatgpt.com/#settings/Account',gecontroleerd:'2026-12-03T23:09:00Z'},perMaand:510,valuta:'EUR'};
const engine={subscription,measurement:{resetAt:'2026-12-10T21:57:48Z',purchasedCredits:0,autoReload:false}};
const values={used:'20',observed:'2026-12-05T02:25:30Z',reset:'2026-12-10T21:57:48Z',sourceKind:'app',sourceLocation:'Codex desktop get_usage_limits',precision:'afgerond-procent',resetPrecision:'exact'};
const fields=changes=>new Map(Object.entries({...values,...changes}));
test('one supported observation preserves the verified subscription and shared pool without inventing exact precision or credits',()=>{
 const result=capacityMeasurementPayload(fields(),engine,now);
 assert.equal(result.gebruikt,20);assert.equal(result.resterend,80);assert.equal(result.precisie,'afgerond-procent');
 assert.equal(result.gedeeld,'openai-pro500');assert.equal(result.account,'codex');
 assert.deepEqual(result.abonnement,subscription);assert.equal(result.gekochtTegoed,0);assert.equal(result.automatischAanvullen,false);
 assert.equal(result.bron.gecontroleerd,'2026-12-05T02:25:30.000Z');assert.deepEqual(result.bron,result.resetBron);
 const saved=normaliseerVoorraad(result,{nu:now,wie:'Henkjan'}),readback=capacityEngine({accounts:{'voorraad|codex':saved,'voorraad|chatgpt':saved}},now);
 assert.equal(readback.measurement.reportedUsedPercent,20);assert.equal(readback.measurement.usedPercent,null);assert.equal(readback.subscriptionVerified,true);assert.equal(readback.measurement.sharedWith.length,4);
 assert.equal(capacityMeasurementPayload(fields(),null,now).abonnement,null);
});
test('blank, invented, stale, future and unsupported readings cannot be saved',()=>{
 for(const change of [{used:''},{used:'101'},{used:'-1'},{used:'20.5'},{observed:'2026-12-05T04:00:00Z'},{observed:'2026-12-03T02:00:00Z'},{observed:'not a date'},{reset:'2026-12-04T02:00:00Z'},{sourceKind:'manual'},{sourceLocation:''},{precision:'unknown'}])assert.throws(()=>capacityMeasurementPayload(fields(change),engine,now));
});
test('the form demands a new observation, escapes prior reset text, and works when serialized into the existing client',()=>{
 const html=capacityMeasurementHtml({...engine,measurement:{resetAt:'"><script>bad</script>'}});
 assert.ok(!html.includes('<script>'));assert.ok(html.includes('data-capacity-measurement'));assert.ok(!html.includes('value="20"'));
 assert.equal(Function('e','return ('+capacityMeasurementHtml.toString()+')(e)')(engine),capacityMeasurementHtml(engine));
 assert.deepEqual(Function('f','e','n','return ('+capacityMeasurementPayload.toString()+')(f,e,n)')(fields(),engine,now),capacityMeasurementPayload(fields(),engine,now));
});
