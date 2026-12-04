import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPACITY_POLICY, normaliseerVoorraad, capacityEngine, voorraadBeschrijving, beoordeelCapacityTaak } from '../lib/capacity-engine.js';
import { capaciteit, capaciteitHtml, capaciteitTekst } from '../lib/capaciteit.js';

const nu = Date.parse('2026-12-03T22:10:00Z');
const bron = { soort: 'ui', locatie: 'https://chatgpt.com/settings/usage?tab=overview', gecontroleerd: '2026-12-03T22:00:00Z' };
const input = (extra = {}) => ({ gebruikt: null, resterend: 100, precisie: 'afgerond-procent',
  reset: '2026-12-10T17:57:00-04:00', resetPrecisie: 'minuut',
  resetBron: { soort: 'cli', locatie: 'Codex CLI /status', gecontroleerd: bron.gecontroleerd },
  gedeeld: 'openai-pro500', venster: 'week', bron,
  abonnement: { naam: 'ChatGPT Pro500', geverifieerd: true, bron, perMaand: 510, valuta: 'EUR' },
  gekochtTegoed: 0, automatischAanvullen: false, ...extra });
const record = extra => normaliseerVoorraad(input(extra), { nu, wie: 'test' });
const state = v => ({ accounts: { 'voorraad|chatgpt': v, 'voorraad|codex': v }, taken: [] });

test('Rounded UI remaining100 is shared evidence, not exact zero consumption', () => {
  const v = record(), e = capacityEngine(state(v), nu);
  assert.equal(v.gebruikt, null);
  assert.equal(e.measurement.reportedUsedPercent, 0);
  assert.equal(e.measurement.usedPercent, null);
  assert.equal(e.measurement.reportedRemainingPercent, 100);
  assert.equal(e.planning.remainingToTargetPercent, null);
  assert.equal(e.subscriptionVerified, true);
  assert.equal(e.measurement.resetAt, '2026-12-10T21:57:00.000Z');
  assert.equal(e.measurement.resetPrecision, 'minuut');
  assert.equal(e.measurement.resetSource.soort, 'cli');
  assert.equal(e.measurement.purchasedCredits, 0);
  assert.equal(e.measurement.autoReload, false);
  assert.match(e.description, /afgerond; exact verbruik onbekend/);
  assert.equal(e.measurement.ordinaryChatIncluded, false);
  assert.equal(e.state, 'productive-capacity');
});

test('Unknown data, expired weeks and stale observations never produce an actual meter', () => {
  assert.equal(capacityEngine({}, nu).state, 'measurement-missing');
  const unknown = record({ resterend: null, gebruikt: null, precisie: 'onbekend', reset: null, bron: null });
  const e = capacityEngine(state(unknown), nu);
  assert.equal(e.measurement.usedPercent, null);
  assert.equal(e.measurement.reportedUsedPercent, null);
  assert.equal(e.planning.targetNowPercent, null);
  assert.equal(e.state, 'measurement-needed');
  const stale = record({ bron: { ...bron, gecontroleerd: '2026-12-01T22:00:00Z' }, resterend: 50, precisie: 'exact' });
  assert.equal(capacityEngine(state(stale), nu).measurement.usedPercent, null);
  const expired = capacityEngine(state(record()), Date.parse('2026-12-10T21:58:00Z'));
  assert.equal(expired.state, 'reset-needs-measurement');
  assert.equal(expired.measurement.usedPercent, null);
  assert.equal(expired.planning.targetNowPercent, null);
});

test('Exact observations permit comparison; latest pool record wins without adding account percentages', () => {
  const a = record({ resterend: 50, precisie: 'exact' });
  const b = record({ gebruikt: 60, resterend: null, precisie: 'exact', bron: { ...bron, gecontroleerd: '2026-12-03T22:05:00Z' } });
  const e = capacityEngine({ accounts: { 'voorraad|codex': a, 'voorraad|chatgpt': b } }, nu);
  assert.equal(e.measurement.usedPercent, 60);
  assert.equal(e.planning.remainingToTargetPercent, 30);
  assert.ok(e.planning.targetNowPercent >= 0 && e.planning.targetNowPercent <= 90);
  assert.equal(e.policy.additionalApiSpendAllowed, false);
  assert.deepEqual(e.policy.allocation, { verdieping: 55, uitbreiding: 25, infrastructuur: 10, reserve: 10 });
  assert.equal(Object.values(e.policy.allocation).reduce((a, b) => a + b), 100);
});

test('90 percent protects reserve and ordinary manual figures do not masquerade as verified measurement', () => {
  const v = record({ gebruikt: 90, resterend: null, precisie: 'exact' });
  assert.equal(capacityEngine(state(v), nu).state, 'reserve-protected');
  const rounded = record({ gebruikt: 90, resterend: null });
  assert.equal(capacityEngine(state(rounded), nu).planning.reserveProtected, true);
  assert.equal(capacityEngine(state(rounded), nu).measurement.usedPercent, null);
  const manual = record({ gebruikt: 90, resterend: null, precisie: 'exact', bron: { ...bron, soort: 'handmatig' } });
  assert.equal(capacityEngine(state(manual), nu).state, 'measurement-needed');
  assert.equal(capacityEngine(state(manual), nu).planning.reserveProtected, false);
  assert.equal(capacityEngine(state(manual), nu).measurement.usedPercent, null);
});

test('A stale supported ninety-percent observation protects the known week until reset without fabricating a fresh meter', () => {
  const v = record({ gebruikt: 90, resterend: null, precisie: 'exact' }), later = nu + 25 * 36e5;
  const e = capacityEngine(state(v), later);
  assert.equal(e.measurement.fresh, false);
  assert.equal(e.measurement.usedPercent, null);
  assert.equal(e.state, 'reserve-protected');
  assert.equal(beoordeelCapacityTaak({ project: 'curacao' }, 'chatgpt', state(v).accounts, later).toegestaan, false);
  assert.equal(beoordeelCapacityTaak({ project: 'curacao', fix: true, tekst: 'Herstel bevestigde productiestop' }, 'chatgpt', state(v).accounts, later).toegestaan, true);
  const after = capacityEngine(state(v), Date.parse(v.reset) + 60000);
  assert.equal(after.state, 'reset-needs-measurement');
  assert.equal(after.measurement.usedPercent, null);
  assert.equal(after.planning.reserveProtected, false);
});

test('Dispatcher policy prioritizes the shared subscription, preserves unknown access checks and protects reserve', () => {
  const task = { project: 'curacao', tekst: 'Maak brongecontroleerde artikelen' }, accounts = state(record()).accounts;
  assert.ok(beoordeelCapacityTaak(task, 'chatgpt', accounts, nu).prioriteit > beoordeelCapacityTaak(task, 'claude-1', accounts, nu).prioriteit);
  assert.ok(beoordeelCapacityTaak({ project: 'kdp' }, 'claude-1', accounts, nu).prioriteit > beoordeelCapacityTaak({ project: 'kdp' }, 'chatgpt', accounts, nu).prioriteit);
  assert.equal(beoordeelCapacityTaak(task, 'chatgpt', {}, nu).toegestaan, true);
  assert.equal(beoordeelCapacityTaak(task, 'gateway', accounts, nu).toegestaan, false);
  const reserve = state(record({ gebruikt: 90, resterend: null })).accounts;
  assert.equal(beoordeelCapacityTaak(task, 'codex', reserve, nu).toegestaan, false);
  assert.equal(beoordeelCapacityTaak(task, 'claude-1', reserve, nu).toegestaan, true);
  assert.equal(beoordeelCapacityTaak({ ...task, fix: true, tekst: 'Herstel bevestigde productiestop' }, 'codex', reserve, nu).toegestaan, true);
});

test('Validator rejects coercion, contradictory totals, future evidence and unsupported metadata', () => {
  for (const x of [{ gebruikt: '' }, { gebruikt: '0' }, { gebruikt: -1 }, { resterend: 101 },
    { gebruikt: 70, resterend: 90 }, { bron: { ...bron, gecontroleerd: '2026-12-04T22:00:00Z' } },
    { bron: { ...bron, locatie: 'javascript:alert(1)' } }, { gedeeld: 'second-account' },
    { gedeeld: 'openai-pro500', venster: '5u' }, { automatischAanvullen: 1 },
    { abonnement: { naam: 'pro', geverifieerd: true } }, { reset: '2026-12-01T00:00:00Z' }]) {
    assert.throws(() => record(x), /^Error: voorraad-/);
  }
  const legacy = normaliseerVoorraad({ gebruikt: 26, reset: '2026-12-10T17:57:00-04:00', venster: 'week' }, { nu });
  assert.equal(legacy.precisie, 'onbekend');
  assert.match(voorraadBeschrijving(legacy, nu), /precisie onbekend/);
});

test('Existing capacity page renders standalone, escapes evidence and separates plan from consumption', () => {
  const v = record();
  v.abonnement.naam = '<script>bad()</script>';
  const c = capaciteit(state(v), nu), html = capaciteitHtml(c), tekst = capaciteitTekst(c);
  assert.match(html, /90% werkelijk gedeeld gebruik/);
  assert.match(html, /Exact verbruik onbekend/);
  assert.match(html, /Streefstand nu: .*\(planning\)/);
  assert.ok(!html.includes('<script>bad()'));
  assert.doesNotThrow(() => Function('c', 'return (' + capaciteitHtml.toString() + ')(c)')(c));
  assert.match(tekst, /Exact verbruik: onbekend/);
  assert.equal(c.capacityEngine.measurement.usedPercent, null);
  assert.equal(CAPACITY_POLICY.targetPercent, 90);
});



test('supported Codex app observation preserves reported usage, unknown precision and exact seconds without changing the UI-verified plan',()=>{
 const app={soort:'app',locatie:'Codex desktop get_usage_limits · rateLimitsByLimitId.codex.primary',gecontroleerd:bron.gecontroleerd};
 const v=record({gebruikt:5,resterend:95,precisie:'onbekend',bron:app,resetBron:app,reset:new Date(1796939868*1000).toISOString(),resetPrecisie:'exact'}),e=capacityEngine(state(v),nu);
 assert.equal(v.bron.soort,'app');assert.equal(e.measurement.verified,true);assert.equal(e.measurement.reportedUsedPercent,5);assert.equal(e.measurement.reportedRemainingPercent,95);assert.equal(e.measurement.precision,'onbekend');assert.equal(e.measurement.usedPercent,null);assert.equal(e.planning.remainingToTargetPercent,null);assert.equal(e.measurement.resetAt,'2026-12-10T21:57:48.000Z');assert.equal(e.measurement.resetPrecision,'exact');assert.equal(e.measurement.resetSource.soort,'app');assert.equal(e.subscriptionVerified,true);assert.equal(e.subscription.naam,'ChatGPT Pro500');assert.equal(e.subscription.bron.soort,'ui');assert.equal(e.subscription.perMaand,510);assert.match(e.description,/95% resterend.*precisie onbekend/);
 const rendered=capaciteit(state(v),nu);assert.equal(rendered.capacityEngine.measurement.source.soort,'app');assert.equal(rendered.capacityEngine.measurement.verified,true);
});
test('app telemetry planType cannot invent a verified Pro500 subscription or price',()=>{
 const app={soort:'app',locatie:'Codex desktop get_usage_limits',gecontroleerd:bron.gecontroleerd};
 const v=record({bron:app,abonnement:null,planType:'promax'}),e=capacityEngine(state(v),nu);assert.equal(e.subscription,null);assert.equal(e.subscriptionVerified,false);assert.equal(Object.hasOwn(v,'planType'),false);
 assert.throws(()=>record({abonnement:{naam:'promax',geverifieerd:true,bron:app}}),/voorraad-abonnement/);
 const unverified=record({abonnement:{naam:'promax',geverifieerd:false,bron:app}});assert.equal(unverified.abonnement.perMaand,null);assert.equal(capacityEngine(state(unverified),nu).subscriptionVerified,false);
});
test('reported app usage protects reserve through staleness until its actual reset, without creating an exact meter',()=>{
 const app={soort:'app',locatie:'Codex desktop get_usage_limits',gecontroleerd:bron.gecontroleerd},v=record({gebruikt:91,resterend:9,precisie:'onbekend',bron:app,resetBron:app}),later=nu+25*36e5;
 const fresh=capacityEngine(state(v),nu),stale=capacityEngine(state(v),later);assert.equal(fresh.state,'reserve-protected');assert.equal(fresh.measurement.usedPercent,null);assert.equal(stale.state,'reserve-protected');assert.equal(stale.measurement.verified,false);assert.equal(stale.measurement.usedPercent,null);assert.equal(beoordeelCapacityTaak({project:'curacao'},'codex',state(v).accounts,later).toegestaan,false);assert.equal(beoordeelCapacityTaak({project:'curacao',fix:true,tekst:'Herstel productiestop'},'codex',state(v).accounts,later).toegestaan,true);const after=capacityEngine(state(v),Date.parse(v.reset)+1000);assert.equal(after.state,'reset-needs-measurement');assert.equal(after.measurement.usedPercent,null);assert.equal(after.planning.reserveProtected,false);
});
test('missing app values remain unknown and future app evidence remains invalid',()=>{
 const app={soort:'app',locatie:'Codex desktop get_usage_limits',gecontroleerd:bron.gecontroleerd};
 const e=capacityEngine(state(record({gebruikt:null,resterend:null,reset:null,bron:app,resetBron:null,precisie:'onbekend'})),nu);assert.equal(e.measurement.reportedUsedPercent,null);assert.equal(e.measurement.reportedRemainingPercent,null);assert.equal(e.measurement.usedPercent,null);assert.equal(e.measurement.resetAt,null);assert.equal(e.planning.targetNowPercent,null);
 assert.throws(()=>record({bron:{...app,gecontroleerd:'2026-12-04T22:00:00Z'}}),/voorraad-bron/);
});
