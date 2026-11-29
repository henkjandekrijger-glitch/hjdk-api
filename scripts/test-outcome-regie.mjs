import test from 'node:test';
import assert from 'node:assert/strict';
import { leesOutcomeRegie, leesDagPrognoses, maakSturing, outcomeActie, bewaarDagPrognose, OUTCOME_DOELEN, OUTCOME_PROGNOSES, OUTCOME_METINGEN, OUTCOME_RAMINGEN } from '../lib/outcome-regie.js';

const NOW = Date.parse('2026-11-28T20:00:00Z');
const iso = n => new Date(n).toISOString();
function memory() {
  const m = new Map(), h = new Map(), calls = [], args = [];
  const H = k => h.get(k) || (h.set(k, new Map()), h.get(k));
  return { m, h, calls, args, raw: async a => {
    calls.push(a[0]); args.push(a); const [cmd, key, field, value] = a;
    if (cmd === 'GET') return m.get(key) ?? null;
    if (cmd === 'SET') { if (a.includes('NX') && m.has(key)) return null; m.set(key, field); return 'OK'; }
    if (cmd === 'DEL') return Number(m.delete(key));
    if (cmd === 'EXPIRE') return 1;
    if (cmd === 'HGETALL') return [...H(key).entries()].flat();
    if (cmd === 'HGET') return H(key).get(field) ?? null;
    if (cmd === 'HSETNX' && H(key).has(field)) return 0;
    if (cmd === 'HSET' || cmd === 'HSETNX') { H(key).set(field, value); return 1; }
    throw Error('Unexpected command ' + cmd);
  } };
}
const contract = (changes = {}) => ({ metriek: 'bevestigde-gebruikers', eenheid: 'echte bevestigde unieke gebruikers', periode: 'cumulatief', bron: 'Bevestigde servergebeurtenissen', tijdzone: 'America/Curacao', definitie: 'Unieke gebruiker met bevestigde eerste handeling, ontdubbeld met stabiele identiteit.', uitsluitingen: 'Eigen apparaten, tests en bots uitgesloten.', ...changes });
function goal(changes = {}) { return { waarde: 100, eenheid: 'echte bevestigde unieke gebruikers', datum: '2026-12-31', tekst: '100 echte bevestigde unieke gebruikers op 31 december 2026.', meetcontract: contract(), ...changes }; }
function dataset() { return { gemaakt: iso(NOW), vandaag: '2026-11-28', projecten: [{ id: 'sharedby', naam: 'Sharedby', doel: '30 afgemaakte posts per 7 dagen op 14 december 2026.', doelgetal: 30, eenheid: 'posts per 7 dagen', nu: 3, gemeten: '2026-11-27, incl. eigen tests', output: { tel: { gemaakt: 5, raak: 1, mis: 1 } } }] }; }
async function propose(kv, changes = {}) { const r = await outcomeActie(kv, { actie: 'voorstel', project: 'sharedby', doel: goal(changes) }, 'agent-maker', NOW); assert.equal(r.ok, true); return r.versie; }
async function review(kv, versie, rol, who, oordeel = 'akkoord') { return outcomeActie(kv, { actie: 'review', project: 'sharedby', versie, rol, oordeel, onafhankelijk: true, toelichting: 'Bron en meetdefinitie expliciet getoetst; haalbaarheid blijft een onbewezen aanname.' }, who, NOW + 1000); }

test('reading and pure steering never write, sum outcome units, or manufacture a probability', async () => {
  const kv = memory(), d = dataset(); const before = structuredClone(d), s = maakSturing(d, await leesOutcomeRegie(kv, NOW + 5000));
  assert.deepEqual(d, before); assert.deepEqual(kv.calls, ['HGETALL', 'HGETALL', 'HGETALL', 'HGETALL']);
  assert.equal(s.rijen[0].doel.status, 'bestaand'); assert.equal(s.rijen[0].doel.datum, '2026-12-14');
  assert.equal(s.rijen[0].nu.waarde, null); assert.equal(s.rijen[0].nu.kwaliteit, 'gemengd');
  assert.equal(s.rijen[0].verwacht.waarde, null); assert.equal(s.rijen[0].verwacht.kans, null); assert.equal(s.rijen[0].tekort, null);
  assert.deepEqual(s.rijen[0].output, { gemaakt: 5, beoordeeld: 2, vandaag:0, leveringen:[] }); assert.match(s.samenvatting.uitleg, /niet opgeteld/);
});
test('agents may propose and review; payload claims cannot approve, even with reviews', async () => {
  const kv = memory(), versie = await propose(kv);
  for (const [i, rol] of ['data', 'strategie', 'uitvoering'].entries()) assert.equal((await review(kv, versie, rol, 'reviewer-' + i)).ok, true);
  const r = await outcomeActie(kv, { actie: 'vaststellen', project: 'sharedby', versie, henkjan: true }, 'agent', NOW + 2000);
  assert.equal(r.ok, false); assert.equal((await leesOutcomeRegie(kv, NOW + 5000)).doelen.sharedby.actief, null);
});
test('human approval still requires three distinct independent roles and identities', async () => {
  const kv = memory(), versie = await propose(kv), approve = () => outcomeActie(kv, { actie: 'vaststellen', project: 'sharedby', versie }, 'Henkjan', NOW + 2000, { henkjan: true });
  assert.equal((await approve()).ok, false);
  assert.equal((await review(kv, versie, 'data', 'agent-maker')).ok, false);
  for (const rol of ['data', 'strategie', 'uitvoering']) await review(kv, versie, rol, 'one-reviewer');
  assert.equal((await approve()).ok, false);
  await review(kv, versie, 'data', 'a'); await review(kv, versie, 'strategie', 'b'); await review(kv, versie, 'uitvoering', 'c');
  assert.equal((await approve()).ok, true);
  const state = await leesOutcomeRegie(kv, NOW + 5000); assert.equal(state.doelen.sharedby.actief.status, 'vastgesteld');
  assert.equal(state.doelen.sharedby.voorstel, null); assert.ok(!kv.h.has('mm:dash:sharedby'));
  const row = maakSturing(dataset(), state).rijen[0]; assert.equal(row.doel.waarde, 100); assert.equal(row.nu.waarde, null); assert.equal(row.verwacht.kans, null);
});
test('a changed proposal invalidates reviews and stale approval references', async () => {
  const kv = memory(), one = await propose(kv); for (const [i, rol] of ['data', 'strategie', 'uitvoering'].entries()) await review(kv, one, rol, 'review-' + i);
  const two = await propose(kv, { waarde: 101 }); assert.notEqual(two, one);
  assert.equal((await review(kv, one, 'data', 'another')).ok, false);
  assert.equal((await outcomeActie(kv, { actie: 'vaststellen', project: 'sharedby', versie: one }, 'Henkjan', NOW, { henkjan: true })).ok, false);
  assert.equal((await outcomeActie(kv, { actie: 'vaststellen', project: 'sharedby', versie: two }, 'Henkjan', NOW, { henkjan: true })).ok, false);
  assert.equal((await leesOutcomeRegie(kv, NOW + 5000)).doelen.sharedby.voorstel.reviews.length, 0);
});
test('open objections block approval; duplicate role reviews cannot inflate the count', async () => {
  const kv = memory(), versie = await propose(kv);
  await review(kv, versie, 'data', 'a'); await review(kv, versie, 'data', 'b'); await review(kv, versie, 'strategie', 'c');
  assert.equal((await leesOutcomeRegie(kv, NOW + 5000)).doelen.sharedby.voorstel.reviews.length, 3);
  await review(kv, versie, 'uitvoering', 'd', 'aanpassen');
  assert.equal((await outcomeActie(kv, { actie: 'vaststellen', project: 'sharedby', versie }, 'Henkjan', NOW, { henkjan: true })).ok, false);
});
test('another reviewer or review flooding cannot remove an open objection', async () => {
  const kv = memory(), versie = await propose(kv);
  await review(kv, versie, 'data', 'careful-reviewer', 'aanpassen');
  await review(kv, versie, 'strategie', 'strategist'); await review(kv, versie, 'uitvoering', 'operator');
  for (let i = 0; i < 9; i++) assert.equal((await review(kv, versie, 'role-' + i, 'other-' + i)).ok, true);
  assert.equal((await review(kv, versie, 'data', 'flood-reviewer')).ok, false);
  assert.equal((await leesOutcomeRegie(kv, NOW + 5000)).doelen.sharedby.voorstel.reviews[0].oordeel, 'aanpassen');
  assert.equal((await outcomeActie(kv, { actie: 'vaststellen', project: 'sharedby', versie }, 'Henkjan', NOW, { henkjan: true })).ok, false);
  assert.equal((await review(kv, versie, 'data', 'careful-reviewer', 'akkoord')).ok, true);
  assert.equal((await outcomeActie(kv, { actie: 'vaststellen', project: 'sharedby', versie }, 'Henkjan', NOW, { henkjan: true })).ok, true);
});
test('validation rejects incomplete definitions, mismatched units, past dates, bad timestamps and overlarge values', async () => {
  for (const doel of [goal({ meetcontract: {} }), goal({ waarde: '100' }), goal({ waarde: Infinity }), goal({ waarde: 1e20 }), goal({ datum: '2026-02-31' }), goal({ datum: '2026-11-27' }), goal({ meetcontract: contract({ eenheid: 'USD' }) }), goal({ meetcontract: contract({ tijdzone: 'garbage' }) })]) {
    const kv = memory(); assert.equal((await outcomeActie(kv, { actie: 'voorstel', project: 'sharedby', doel }, 'maker', NOW)).ok, false); assert.equal(kv.h.get(OUTCOME_DOELEN)?.size || 0, 0);
  }
  assert.equal((await outcomeActie(memory(), { actie: 'voorstel', project: 'sharedby', doel: goal() }, 'maker', NaN)).ok, false);
});
test('a pending proposal never replaces an existing goal and does not imply consensus', async () => {
  const kv = memory(); await propose(kv); const row = maakSturing(dataset(), await leesOutcomeRegie(kv, NOW + 5000)).rijen[0];
  assert.equal(row.doel.waarde, 30); assert.equal(row.doel.status, 'bestaand'); assert.equal(row.voorstel.waarde, 100);
  assert.equal(row.voorstel.reviews.length, 0); assert.equal(row.actie.soort, 'review');
});
test('zero stays zero when reported, unknown evidence stays null, and a future measurement is invalid', () => {
  const d = dataset(); d.projecten[0] = { id: 'p', naam: 'P', doel: '10 aankopen op 31 december 2026', doelgetal: 10, eenheid: 'aankopen', nu: 0, gemeten: '2026-11-27' };
  assert.equal(maakSturing(d).rijen[0].nu.waarde, 0);
  d.projecten[0].gemeten = '2026-11-27: geen organische koop bewezen, bron onbekend'; assert.equal(maakSturing(d).rijen[0].nu.waarde, null);
  d.projecten[0].gemeten = '2026-12-01'; assert.equal(maakSturing(d).rijen[0].nu.waarde, null);
});
const forecast = () => ({ dag: '2026-11-28', t: iso(NOW - 1000), winst: { maand: '2026-12', doel: 10000, munt: 'USD', werkelijk: { bedrag: 0, dagen: 0, verwachteDagen: 0, ontbreekt: [], status: 'De doelmaand is nog niet begonnen.' }, bijdrageRaming: { laag: 2488.25, hoog: 3023.68, kostendekkingBevestigd: false, overigeKosten: 'nog niet afgetrokken' } }, december: { maand: '2026-12', bedrag: 3847.92, laag: 1842.15, hoog: 5149.54 } });
function kdpData() { return { gemaakt: iso(NOW), vandaag: '2026-11-28', projecten: [{ id: 'kdp', naam: 'KDP', doel: '$10000 nettowinst in december 2026.', doelgetal: 10000, eenheid: '$ winst in 2026-12', winstdoel: { maand: '2026-12', bedrag: 10000 }, nu: 0, gemeten: 'Doelmaand nog niet begonnen.' }] }; }
test('KDP royalty scenarios and incomplete contribution estimates never become net profit', () => {
  const r = maakSturing(kdpData(), {}, { kdpForecast: forecast() }).rijen[0];
  assert.equal(r.doel.datum, '2026-12-31'); assert.equal(r.nu.waarde, 0); assert.equal(r.nu.kwaliteit, 'nog-niet-begonnen');
  assert.equal(r.verwacht.waarde, null); assert.equal(r.tekort, null); assert.match(r.verwacht.reden, /geen volledige nettowinst/);
  const f = forecast(); f.winst.werkelijk = { bedrag: null, dagen: 1, verwachteDagen: 2, ontbreekt: [{ dag: '2026-12-01' }] };
  assert.equal(maakSturing(kdpData(), {}, { kdpForecast: f }).rijen[0].nu.waarde, null);
});
test('old, future or invalid forecast timestamps never count as current', () => {
  for (const changes of [{ dag: '2026-11-27' }, { t: iso(NOW + 1000) }, { t: iso(NOW - 27 * 3600000) }, { t: null }, { t: 'invalid' }, { oud: true }]) {
    const r = maakSturing(kdpData(), {}, { kdpForecast: { ...forecast(), ...changes } }).rijen[0]; assert.equal(r.nu.waarde, null); assert.equal(r.verwacht.waarde, null);
  }
});
test('only a matching royalty metric, currency and month-end can reuse the KDP scenario', () => {
  const g = { ...goal({ waarde: 6000, eenheid: 'USD royalty per maand', meetcontract: contract({ metriek: 'royalty', eenheid: 'USD royalty per maand', periode: 'maand', munt: 'USD' }) }), status: 'vastgesteld', versie: 'test-version' };
  const state = { doelen: { kdp: { actief: g } } }, row = maakSturing(kdpData(), state, { kdpForecast: forecast() }).rijen[0];
  assert.equal(row.verwacht.waarde, 3847.92); assert.equal(row.verwacht.kans, null); assert.equal(row.tekort, 2152.08); assert.equal(row.nu.waarde, null);
  for (const change of [{ metriek: 'winst' }, { munt: 'EUR' }, { periode: '7dagen' }]) { const c = structuredClone(state); Object.assign(c.doelen.kdp.actief.meetcontract, change); assert.equal(maakSturing(kdpData(), c, { kdpForecast: forecast() }).rijen[0].verwacht.waarde, null); }
  const c = structuredClone(state); c.doelen.kdp.actief.datum = '2026-12-01'; assert.equal(maakSturing(kdpData(), c, { kdpForecast: forecast() }).rijen[0].verwacht.waarde, null);
});
test('sparse USD ledger, EUR totals and a single current value do not make a general forecast', () => {
  const d = dataset(); d.projecten[0].gemeten = '2026-11-27'; const r = maakSturing(d, {}, { reeks: { sharedby: { '2026-11-27': { opbrengst: 100, kosten: 0 } } } }).rijen[0];
  assert.equal(r.verwacht.waarde, null); assert.equal(r.verwacht.kans, null); assert.equal(r.tekort, null);
});
test('daily snapshots are immutable under concurrency and remain separate for changed goal versions', async () => {
  const kv = memory(), d = dataset(); const results = await Promise.all([bewaarDagPrognose(kv, d, NOW), bewaarDagPrognose(kv, d, NOW)]);
  assert.equal(results.reduce((n, r) => n + r.bewaard, 0), 1); const before = [...kv.h.get(OUTCOME_PROGNOSES + ':2026-11-28').values()][0];
  d.projecten[0].nu = 99; await bewaarDagPrognose(kv, d, NOW + 1000); assert.equal([...kv.h.get(OUTCOME_PROGNOSES + ':2026-11-28').values()][0], before);
  d.projecten[0].doelgetal = 31; await bewaarDagPrognose(kv, d, NOW + 1000); assert.equal(kv.h.get(OUTCOME_PROGNOSES + ':2026-11-28').size, 2);
  const snapshot = JSON.parse(before); assert.equal(snapshot.verwacht.waarde, null); assert.equal(snapshot.verwacht.kans, null);
});
test('snapshots reject undated, future and old source stands and use Curaçao day boundaries', async () => {
  for (const changes of [{ gemaakt: null }, { gemaakt: iso(NOW + 1) }, { gemaakt: iso(NOW - 27 * 3600000) }, { vandaag: '2026-11-29' }]) {
    const kv = memory(); assert.equal((await bewaarDagPrognose(kv, { ...dataset(), ...changes }, NOW)).ok, false); assert.equal(kv.h.get(OUTCOME_PROGNOSES + ':2026-11-28')?.size || 0, 0);
  }
  const n = Date.parse('2026-11-29T02:00:00Z'), d = { ...dataset(), gemaakt: iso(n) };
  assert.equal((await bewaarDagPrognose(memory(), d, n)).dag, '2026-11-28');
});

async function activate(kv, doel = goal(), project = 'sharedby') {
  const p = await outcomeActie(kv, { actie: 'voorstel', project, doel }, 'maker', NOW);
  assert.equal(p.ok, true);
  for (const rol of ['data', 'strategie', 'uitvoering']) assert.equal((await outcomeActie(kv, { actie: 'review', project, versie: p.versie, rol, oordeel: 'akkoord', onafhankelijk: true, toelichting: 'Bron en meetcontract beoordeeld; haalbaarheid blijft een voorwaardelijke aanname.' }, rol + '-reviewer', NOW + 1000)).ok, true);
  assert.equal((await outcomeActie(kv, { actie: 'vaststellen', project, versie: p.versie }, 'Henkjan', NOW + 2000, { henkjan: true })).ok, true);
  return p.versie;
}
const coverage = () => ({ volledig: true, toelichting: 'Alle gebeurtenissen in dit meetvenster zijn volgens de bron gecontroleerd.' });
const measure = dag => ({ dag, waarde: 0, eenheid: goal().eenheid, periode: 'cumulatief', bron: 'https://example.org/bevestigd', gezien: '2026-11-28T13:00:00Z', afgesloten: true, dekking: coverage() });
const estimate = () => ({ waarde: 80, laag: 30, hoog: 120, eenheid: goal().eenheid, periode: 'cumulatief', datum: '2026-12-31', model: 'Expliciet instroomscenario', aanname: 'De verwachte instroom hangt af van deze getoetste distributie en is nog geen bewezen groei.', dekking: coverage(), bronnen: [{ url: 'https://example.org/scenario', gezien: '2026-11-28T14:00:00Z' }], basis: ['2026-11-25', '2026-11-26', '2026-11-27'] });
async function feed(kv, versie, change = {}, project = 'sharedby') {
  for (const dag of estimate().basis) assert.equal((await outcomeActie(kv, { actie: 'meting', project, versie, meting: { ...measure(dag), ...change } }, 'uitvoerder', NOW + 3000)).ok, true);
}
function current(d = dataset(), n = NOW + 6000) { return { ...d, gemaakt: iso(n) }; }

test('a human may knowingly accept preserved objections after three independent role reviews', async () => {
  const kv = memory(), versie = await propose(kv);
  await review(kv, versie, 'data', 'a', 'aanpassen'); await review(kv, versie, 'strategie', 'b'); await review(kv, versie, 'uitvoering', 'c');
  const action = { actie: 'vaststellen', project: 'sharedby', versie, risicoAanvaard: true };
  assert.equal((await outcomeActie(kv, action, 'agent', NOW + 2000)).ok, false);
  assert.equal((await outcomeActie(kv, action, 'Henkjan', NOW + 2000, { henkjan: true })).ok, true);
  const state = await leesOutcomeRegie(kv, NOW + 6000), actief = state.doelen.sharedby.actief;
  assert.equal(actief.vastgesteldMetBezwaren, true); assert.equal(actief.bezwaren[0].oordeel, 'aanpassen'); assert.equal(actief.reviews.length, 3);
  assert.equal(maakSturing(current(), state).rijen[0].doel.vastgesteldMetBezwaren, true);
});
test('measurement ingestion preserves zero and requires the exact active definition, complete coverage and closed source day', async () => {
  const kv = memory(), versie = await activate(kv);
  const wrong = [{ eenheid: 'USD' }, { periode: '7dagen' }, { waarde: '0' }, { gezien: iso(NOW + 100000) }, { gezien: null }, { dag: '2026-11-28' }, { afgesloten: false }, { bron: 'http://example.org' }, { dekking: { ...coverage(), volledig: false } }];
  for (const change of wrong) assert.equal((await outcomeActie(kv, { actie: 'meting', project: 'sharedby', versie, meting: { ...measure('2026-11-27'), ...change } }, 'uitvoerder', NOW + 3000)).ok, false);
  assert.equal((await outcomeActie(kv, { actie: 'meting', project: 'sharedby', versie: 'old-version', meting: measure('2026-11-27') }, 'uitvoerder', NOW + 3000)).ok, false);
  assert.equal((await outcomeActie(memory(), { actie: 'meting', project: 'sharedby', versie, meting: measure('2026-11-27') }, 'uitvoerder', NOW + 3000)).ok, false);
  await feed(kv, versie);
  const row = maakSturing(current(), await leesOutcomeRegie(kv, NOW + 6000)).rijen[0];
  assert.equal(row.nu.waarde, 0); assert.equal(row.nu.datum, '2026-11-27'); assert.equal(row.nu.kwaliteit, 'volledig-volgens-bron'); assert.equal(row.verwacht.waarde, null);
});
test('an explicit scenario needs at least three actually registered comparable complete days and fresh basis metadata', async () => {
  const kv = memory(), versie = await activate(kv), action = raming => outcomeActie(kv, { actie: 'raming', project: 'sharedby', versie, raming }, 'uitvoerder', NOW + 5000);
  assert.equal((await action(estimate())).ok, false);
  await feed(kv, versie);
  for (const change of [{ eenheid: 'EUR' }, { periode: 'dag' }, { datum: '2026-12-30' }, { laag: 81 }, { hoog: 79 }, { kans: 0.9 }, { kans: null }, { bewezen: true }, { onderbouwd: true }, { basis: ['2026-11-26', '2026-11-27'] }, { basis: ['2026-11-25', '2026-11-25', '2026-11-27'] }, { basis: ['2026-11-24', '2026-11-25', '2026-11-26'] }, { dekking: { ...coverage(), volledig: false } }, { bronnen: [{ url: 'https://example.org', gezien: iso(NOW + 100000) }] }]) assert.equal((await action({ ...estimate(), ...change })).ok, false);
  const r = await action(estimate()); assert.equal(r.ok, true); assert.equal(r.bewaard, true);
  const row = maakSturing(current(), await leesOutcomeRegie(kv, NOW + 6000)).rijen[0];
  assert.equal(row.verwacht.waarde, 80); assert.equal(row.verwacht.kans, null); assert.equal(row.tekort, 20); assert.match(row.verwacht.reden, /voorwaardelijke agentraming/); assert.match(row.verwacht.reden, /Geen bewezen/);
});
test('an immutable daily scenario can inform a snapshot but never overwrites an earlier unknown snapshot', async () => {
  const kv = memory(), versie = await activate(kv);
  await bewaarDagPrognose(kv, current(dataset(), NOW + 2500), NOW + 2500);
  const key = OUTCOME_PROGNOSES + ':2026-11-28', before = kv.h.get(key).get('sharedby|' + versie);
  await feed(kv, versie);
  const action = value => outcomeActie(kv, { actie: 'raming', project: 'sharedby', versie, raming: { ...estimate(), waarde: value } }, 'uitvoerder', NOW + 5000);
  assert.equal((await action(80)).bewaard, true); assert.equal((await action(100)).bewaard, false);
  const state = await leesOutcomeRegie(kv, NOW + 6000); assert.equal(maakSturing(current(), state).rijen[0].verwacht.waarde, 80);
  await bewaarDagPrognose(kv, current(), NOW + 6000); assert.equal(kv.h.get(key).get('sharedby|' + versie), before); assert.equal(JSON.parse(before).verwacht.waarde, null);
  const kv2 = memory(), version2 = await activate(kv2); await feed(kv2, version2);
  await outcomeActie(kv2, { actie: 'raming', project: 'sharedby', versie: version2, raming: estimate() }, 'uitvoerder', NOW + 5000);
  await bewaarDagPrognose(kv2, current(), NOW + 6000); assert.equal(JSON.parse(kv2.h.get(key).get('sharedby|' + version2)).verwacht.waarde, 80);
});
test('a different goal version inherits neither its predecessor measurement nor its scenario', async () => {
  const kv = memory(), old = await activate(kv); await feed(kv, old);
  await outcomeActie(kv, { actie: 'raming', project: 'sharedby', versie: old, raming: estimate() }, 'uitvoerder', NOW + 5000);
  const fresh = await activate(kv, goal({ waarde: 101 })); assert.notEqual(old, fresh);
  const row = maakSturing(current(), await leesOutcomeRegie(kv, NOW + 6000)).rijen[0]; assert.equal(row.nu.waarde, null); assert.equal(row.verwacht.waarde, null);
  assert.equal((await outcomeActie(kv, { actie: 'raming', project: 'sharedby', versie: old, raming: estimate() }, 'uitvoerder', NOW + 6000)).ok, false);
});
test('financial profit measurements and scenarios require all royalty, advertising and other cost coverage', async () => {
  const kv = memory(), eenheid = 'USD nettowinst in november', c = contract({ metriek: 'nettowinst', eenheid, periode: 'maand', munt: 'USD' });
  const versie = await activate(kv, goal({ waarde: 10000, eenheid, datum: '2026-11-30', tekst: 'USD 10000 nettowinst op 30 november 2026.', meetcontract: c }), 'kdp');
  const base = { ...measure('2026-11-27'), eenheid, periode: 'maand' };
  assert.equal((await outcomeActie(kv, { actie: 'meting', project: 'kdp', versie, meting: base }, 'uitvoerder', NOW + 3000)).ok, false);
  const costs = { ...coverage(), royalty: true, advertenties: true, overigeKosten: true };
  await feed(kv, versie, { eenheid, periode: 'maand', dekking: costs }, 'kdp');
  const scenario = { ...estimate(), eenheid, periode: 'maand', datum: '2026-11-30' };
  assert.equal((await outcomeActie(kv, { actie: 'raming', project: 'kdp', versie, raming: scenario }, 'uitvoerder', NOW + 5000)).ok, false);
  assert.equal((await outcomeActie(kv, { actie: 'raming', project: 'kdp', versie, raming: { ...scenario, dekking: costs } }, 'uitvoerder', NOW + 5000)).ok, true);
});
test('an unstarted target month or observations after the deadline are not comparable closed measurements', async () => {
  const kv = memory(), eenheid = 'USD nettowinst in december', c = contract({ metriek: 'nettowinst', eenheid, periode: 'maand', munt: 'USD' });
  const versie = await activate(kv, goal({ waarde: 10000, eenheid, meetcontract: c, tekst: 'USD 10000 nettowinst in december 2026.' }), 'kdp');
  const meting = { ...measure('2026-11-27'), eenheid, periode: 'maand', dekking: { ...coverage(), royalty: true, advertenties: true, overigeKosten: true } };
  assert.equal((await outcomeActie(kv, { actie: 'meting', project: 'kdp', versie, meting }, 'uitvoerder', NOW + 3000)).ok, false);
  meting.dag = '2027-01-01'; meting.gezien = '2027-01-02T14:00:00Z';
  assert.equal((await outcomeActie(kv, { actie: 'meting', project: 'kdp', versie, meting }, 'uitvoerder', Date.parse('2027-01-02T20:00:00Z'))).ok, false);
});
test('page reads select only the requested Curaçao day; daily histories expire and stale scenarios are not current', async () => {
  const kv = memory(), versie = await activate(kv); await feed(kv, versie);
  await outcomeActie(kv, { actie: 'raming', project: 'sharedby', versie, raming: estimate() }, 'uitvoerder', NOW + 5000);
  await bewaarDagPrognose(kv, current(), NOW + 6000);
  kv.args.length = 0;
  const state = await leesOutcomeRegie(kv, NOW + 6000);
  assert.ok(kv.args.some(a => a[0] === 'HGETALL' && a[1] === OUTCOME_PROGNOSES + ':2026-11-28'));
  assert.ok(!kv.args.some(a => a[0] === 'HGETALL' && [OUTCOME_PROGNOSES, OUTCOME_RAMINGEN, OUTCOME_METINGEN].includes(a[1])));
  const tomorrow = NOW + 86400000, d = { ...dataset(), vandaag: '2026-11-29', gemaakt: iso(tomorrow) };
  assert.equal(maakSturing(d, state).rijen[0].verwacht.waarde, null);
  const next = await leesOutcomeRegie(kv, tomorrow); assert.equal(Object.keys(next.ramingen).length, 0);
  assert.ok(kv.calls.includes('EXPIRE'));
});

test('historische daglezing geeft de oorspronkelijke stand zonder nieuwe berekening of mutatie',async()=>{
 const kv=memory(),d=dataset();await bewaarDagPrognose(kv,d,NOW);d.projecten[0].doelgetal=99;
 const start=kv.calls.length,r=await leesDagPrognoses(kv,'2026-11-28',NOW+86400000);
 assert.equal(r.ok,true);assert.equal(r.rijen[0].doel.waarde,30);assert.equal(r.rijen[0].nu.waarde,null);assert.deepEqual(kv.calls.slice(start),['HGETALL']);
 for(const dag of ['2026-02-30','2026-11-30','2026-01-01'])assert.equal((await leesDagPrognoses(kv,dag,NOW)).ok,false);
});
test('vage willekeurige reviewrollen vervangen strategie uitvoering en data niet',async()=>{
 const kv=memory(),v=await propose(kv);for(const [i,rol]of ['review-a','review-b','review-c'].entries())await review(kv,v,rol,'agent-'+i);
 assert.equal((await outcomeActie(kv,{actie:'vaststellen',project:'sharedby',versie:v},'Henkjan',NOW+2000,{henkjan:true})).ok,false);
});
test('bestaande doelen met afgekorte expliciete maand behouden hun einddatum',()=>{
 const d=dataset();d.projecten[0].doel='500 volgers op 31 dec 2026';assert.equal(maakSturing(d).rijen[0].doel.datum,'2026-12-31');
});


test('output van de echte Curaçaose dag verschijnt zonder automatisch uitrollen of de vorige dag als levering te tellen',()=>{
 const d=dataset();d.projecten[0].output.items=[{id:'today',wat:'Werkelijk geregistreerde reparatie',t:iso(NOW-1000),link:'https://example.org/live'},{id:'yesterday',wat:'Oude output',t:'2026-11-28T02:00:00Z'},{id:'future',wat:'Nog niet geleverd',t:iso(NOW+1000)},{id:'auto',auto:true,wat:'Automatische uitrol',t:iso(NOW-1000)}];
 const r=maakSturing(d).rijen[0];assert.equal(r.output.vandaag,1);assert.equal(r.output.leveringen[0].id,'today');assert.equal(r.nu.waarde,null);assert.equal(r.verwacht.onderbouwd,false);
});
test('een historische bezoekenteller wordt geen USD-provisie als de bron het meetgat expliciet noemt',()=>{
 const d=dataset();Object.assign(d.projecten[0],{id:'content',doel:'500 USD provisie op 31 december 2026',doelgetal:500,eenheid:'USD verdiende provisie',nu:16,gemeten:'ONBEKEND: geen verdiende USD-provisiebron. Oude16 was bezoek, geen dollarbedrag.'});
 const r=maakSturing(d).rijen[0];assert.equal(r.nu.waarde,null);assert.equal(r.nu.kwaliteit,'onbekend');assert.equal(r.doel.waarde,500);
});
