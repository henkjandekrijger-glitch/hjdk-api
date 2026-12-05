// Real Redis Lua/concurrency regression checks. REDIS_TEST_SERVER may point to a
// scratch Redis binary; no production database or credentials are used.
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from 'redis';
import { claimTaak, wijzigTaak, herstelTaak, workerMelding, meldWorker, accountStatus, benodigdeCapabilities, geschikteAccounts, reserveerEffect, voltooiEffect, leesEffect, herstelEffect } from '../lib/taaklease.js';

const binary = process.env.REDIS_TEST_SERVER || spawnSync('which', ['redis-server'], { encoding: 'utf8' }).stdout?.trim();
const nu = Date.parse('2026-12-03T14:00:00Z');
const takenKey = 'mm:dash:taken';
const record = (id, more = {}) => ({ id, status: 'wacht', t: new Date(nu).toISOString(), tekst: 'Test ' + id, project: 'test', ...more });
let server, client, dir, kv;
before(async () => {
  if (!binary) return;
  dir = await mkdtemp(join(tmpdir(), 'hnkjn-lease-'));
  const socket = join(dir, 'redis.sock');
  server = spawn(binary, ['--port', '0', '--unixsocket', socket, '--save', '', '--appendonly', 'no', '--dir', dir], { stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    client = createClient({ socket: { path: socket, reconnectStrategy: false } }); client.on('error', () => {});
    try { await client.connect(); break; } catch { await new Promise(r => setTimeout(r, 20)); }
  }
  assert(client.isOpen, 'isolated Redis started');
  kv = { raw: args => client.sendCommand(args.map(String)),
    get: async key => { const raw = await client.get(key); if (raw == null) return null; try { return JSON.parse(raw); } catch { return raw; } },
    set: async (key, value, options = {}) => client.set(key, JSON.stringify(value), options.ex ? { EX: options.ex } : undefined),
    mget: async (...keys) => (await client.mGet(keys)).map(x => x ? JSON.parse(x) : null) };
});
after(async () => { if (client?.isOpen) await client.quit(); if (server) { server.kill(); await new Promise(r => server.once('exit', r)); } if (dir) await rm(dir, { recursive: true, force: true }); });
const live = (name, fn) => test(name, { skip: !binary && 'Install redis-server or set REDIS_TEST_SERVER for genuine Lua checks.' }, fn);
const put = x => kv.raw(['HSET', takenKey, x.id, JSON.stringify(x)]);
const get = async id => JSON.parse(await kv.raw(['HGET', takenKey, id]));

test('quota failover considers capability and capacity, without provider preference', () => {
  const accounts = {};
  for (const id of ['claude-1', 'claude-2', 'chatgpt']) accounts['worker|' + id] = workerMelding({}, { status: 'ready', capabilities: ['repo:henkjandekrijger-glitch/test'], capacity: 1 }, nu);
  accounts['worker|claude-1'] = workerMelding(accounts['worker|claude-1'], { status: 'quota', reden: 'usage limit', cooldownTot: new Date(nu + 3600000).toISOString() }, nu);
  const task = record('choose', { capabilities: ['repo:henkjandekrijger-glitch/test'] });
  assert.deepEqual(geschikteAccounts(task, accounts, [], nu).map(w => w.id).sort(), ['chatgpt', 'claude-2']);
  const active = [{ status: 'bezig', door: 'claude-2', leaseTot: new Date(nu + 100000).toISOString() }];
  assert.deepEqual(geschikteAccounts(task, accounts, active, nu).map(w => w.id), ['chatgpt']);
  accounts['worker|chatgpt'].capabilities = [];
  assert.deepEqual(geschikteAccounts(task, accounts, active, nu), []);
});

test('all offline leaves queue; actual returning heartbeat makes worker eligible', () => {
  const task = record('offline', { capabilities: ['browser'] }), accounts = {};
  accounts['worker|claude-2'] = workerMelding({}, { status: 'ready', capabilities: ['browser'] }, nu - 2 * 3600000);
  assert.equal(geschikteAccounts(task, accounts, [], nu).length, 0);
  assert.equal(task.status, 'wacht');
  accounts['worker|claude-2'] = workerMelding(accounts['worker|claude-2'], { status: 'ready' }, nu);
  assert.deepEqual(geschikteAccounts(task, accounts, [], nu).map(w => w.id), ['claude-2']);
});

test('ready heartbeat never clears active provider cooldown; temporary exclusions recover', () => {
  let w = workerMelding({}, { status: 'rate_limit', reden: 'retry later' }, nu);
  w = workerMelding(w, { status: 'ready' }, nu + 1000);
  const accounts = { 'worker|claude-1': w };
  assert.equal(accountStatus(accounts, 'claude-1', [], nu + 1000).eligible, false);
  w = workerMelding(w, { status: 'ready' }, nu + 120000); accounts['worker|claude-1'] = w;
  const task = record('blocked', { uitsluitingen: { 'claude-1': { tot: new Date(nu + 300000).toISOString(), generation: w.generation } } });
  assert.equal(geschikteAccounts(task, accounts, [], nu + 120000).length, 0);
  assert.equal(geschikteAccounts(task, accounts, [], nu + 360000).length, 1);
  task.niet = ['claude-1']; delete task.uitsluitingen;
  assert.equal(geschikteAccounts(task, accounts, [], nu + 360000).length, 1, 'legacy permanent exclusion no longer strands queue');
});

test('only explicit missing-access reasons add capabilities to legacy tasks', () => {
  assert.deepEqual(benodigdeCapabilities({reden:'Geen toegang tot ingelogde Chrome; Zernio koppeling ontbreekt.'}), ['browser','connector:zernio']);
  // 5 dec 2026: geen code-eis meer raden uit de zin van een teruggegeven klus, en geraden labels tellen niet
  assert.deepEqual(benodigdeCapabilities({project:'test',reden:'Dit project staat in een andere repo; toegang ontbreekt.'}), []);
  assert.deepEqual(benodigdeCapabilities({reden:'Geen toegang tot repo owner/project'}), []);
  assert.deepEqual(benodigdeCapabilities({capabilities:['repo:checkout/netwerk','repo:project:curacao','repo:henkjandekrijger-glitch/todayin']}), ['repo:henkjandekrijger-glitch/todayin']);
  assert.deepEqual(benodigdeCapabilities({tekst:'Open de browser en bekijk de repo',reden:'Werk is klaar'}), []);
  // Henkjan 4 dec 2026: werk dat alleen in zijn ingelogde browser kan, gaat meteen naar een uitvoerder met browser
  assert.deepEqual(benodigdeCapabilities({tekst:'Stel in Amazon Ads een budgetregel in'}), ['browser']);
  assert.deepEqual(benodigdeCapabilities({tekst:'Controleer in jouw Chrome dat PIT BOSS koopbaar is'}), ['browser']);
});

live('100 simultaneous claims yield exactly one lease and complete snapshot CAS protects edits', async () => {
  const old = record('race', { tekst: 'URL https://example.test/a?b=1&c=2', meta: { z: 2, a: ['x', 'y'] } }); await put(old);
  const attempts = await Promise.all(Array.from({ length: 100 }, (_, i) => claimTaak(kv, old, { ...old, door: 'race-worker-' + i }, { nu })));
  const winners = attempts.filter(Boolean); assert.equal(winners.length, 1);
  const win = winners[0]; assert(win.fence > 0);
  assert(await wijzigTaak(kv, win, { ...win, stap: 'controleert' }, { nu: nu + 1000, pakT: win.pakT, fence: win.fence, renew: true }));
  assert.equal(await wijzigTaak(kv, win, { ...win, status: 'klaar' }, { nu: nu + 1001, pakT: win.pakT, fence: win.fence }), false, 'stale full snapshot cannot overwrite progress');
  const current = await get(old.id);
  assert.equal(current.meta.z, 2);
  assert(await wijzigTaak(kv, current, { ...current, status: 'klaar' }, { nu: nu + 1002, pakT: current.pakT, fence: current.fence }));
});

live('worker crash recovers lease, fences stale worker and renews the replacement', async () => {
  const old = record('recovery'); await put(old);
  const first = await claimTaak(kv, old, { ...old, door: 'offline-worker' }, { nu, seconden: 60 });
  assert.equal(await herstelTaak(kv, first, { nu: nu + 59000, seconden: 60 }), null);
  const recovered = await herstelTaak(kv, first, { nu: nu + 61000, seconden: 60 }); assert.equal(recovered.status, 'wacht');
  const second = await claimTaak(kv, recovered, { ...recovered, door: 'online-worker' }, { nu: nu + 62000, seconden: 60 }); assert(second.fence > first.fence);
  for (const change of [{ hart: 'forged' }, { status: 'klaar' }, { status: 'wacht', door: '' }])
    assert.equal(await wijzigTaak(kv, first, { ...first, ...change }, { nu: nu + 63000, pakT: first.pakT, fence: first.fence, release: true }), false);
  const lock = await kv.raw(['GET', 'mm:dash:taakslot:' + old.id]); assert.equal(lock, second.fence + '|' + second.pakT);
  assert(await wijzigTaak(kv, second, second, { nu: nu + 110000, pakT: second.pakT, fence: second.fence, renew: true, seconden: 60 }));
  const renewed = await get(old.id); assert.equal(renewed.leaseTot, new Date(nu + 170000).toISOString());
  assert.equal(await herstelTaak(kv, renewed, { nu: nu + 123000, seconden: 60 }), null, 'renewed lease survives original deadline');
});

live('atomic capacity prevents two different tasks from overbooking one worker', async () => {
  const a = record('capacity-a'), b = record('capacity-b'); await put(a); await put(b);
  const result = await Promise.all([a, b].map(x => claimTaak(kv, x, { ...x, door: 'limited-worker' }, { nu, capacity: 1 })));
  assert.equal(result.filter(Boolean).length, 1);
});

live('external operation reserved once; ambiguous crash blocks retry instead of duplicate side effect', async () => {
  const old = record('external'); await put(old);
  const claimed = await claimTaak(kv, old, { ...old, door: 'effect-worker' }, { nu, seconden: 60 });
  const reservations = await Promise.all(Array.from({ length: 10 }, () => reserveerEffect(kv, claimed, { id: 'publish:version-one' }, { nu: nu + 1000 })));
  assert.equal(reservations.filter(x => x.uitvoeren).length, 1);
  assert.equal(new Set(reservations.map(x => x.idempotencyKey)).size, 1);
  const current = await get(old.id), recovered = await herstelTaak(kv, current, { nu: nu + 61000, seconden: 60 });
  assert.equal(recovered.effectOnzeker, true);
  assert.equal(await claimTaak(kv, recovered, { ...recovered, door: 'replacement-worker' }, { nu: nu + 62000 }), null);
  assert.equal((await voltooiEffect(kv, claimed, { id: 'publish:version-one', resultaat: 'stale report' }, { nu: nu + 62000 })).ok, false);
});

live('successful external operation returns cached result without authorizing another execution', async () => {
  const old = record('external-done'); await put(old);
  const claimed = await claimTaak(kv, old, { ...old, door: 'done-worker' }, { nu });
  const first = await reserveerEffect(kv, claimed, { id: 'write:one' }, { nu: nu + 1000 }); assert(first.uitvoeren);
  assert((await voltooiEffect(kv, claimed, { id: 'write:one', bewijs: 'output-one' }, { nu: nu + 2000 })).ok);
  const again = await reserveerEffect(kv, claimed, { id: 'write:one' }, { nu: nu + 3000 });
  assert.equal(again.status, 'done'); assert.equal(again.uitvoeren, false); assert.equal(again.resultaat, 'output-one');
});

live('claim transaction rechecks quota, required tools and live capacity after stale health snapshot', async () => {
  const task = record('health-race', { capabilities: ['repo:henkjandekrijger-glitch/test'] }); await put(task);
  const ready = workerMelding({}, { status: 'ready', capabilities: ['repo:henkjandekrijger-glitch/test'], capacity: 1 }, nu);
  await kv.raw(['HSET', 'mm:dash:acc', 'worker|claude-1', JSON.stringify(ready)]);
  assert.equal(accountStatus({ 'worker|claude-1': ready }, 'claude-1', [], nu).eligible, true);
  const quota = workerMelding(ready, { status: 'quota', reden: 'usage limit' }, nu);
  await kv.raw(['HSET', 'mm:dash:acc', 'worker|claude-1', JSON.stringify(quota)]);
  assert.equal(await claimTaak(kv, task, { ...task, door: 'claude-1' }, { nu, healthCheck: true }), null);
  await kv.raw(['HSET', 'mm:dash:acc', 'worker|claude-1', JSON.stringify({ ...ready, capabilities: [] })]);
  assert.equal(await claimTaak(kv, task, { ...task, door: 'claude-1' }, { nu, healthCheck: true }), null);
  await kv.raw(['HSET', 'mm:dash:acc', 'worker|claude-1', JSON.stringify(ready)]);
  assert(await claimTaak(kv, task, { ...task, door: 'claude-1' }, { nu, healthCheck: true }));
});

live('uncertain side effect needs authorized provider reconciliation before queue resumes', async () => {
  const old = record('reconcile'); await put(old);
  const claimed = await claimTaak(kv, old, { ...old, door: 'reconcile-worker' }, { nu, seconden: 60 });
  assert((await reserveerEffect(kv, claimed, { id: 'publish:reconcile' }, { nu: nu + 1000 })).uitvoeren);
  const queued = await herstelTaak(kv, await get(old.id), { nu: nu + 61000, seconden: 60 });
  const proof = { id: 'publish:reconcile', uitkomst: 'uitgevoerd', bewijs: { bron: 'https://provider.test/output/one', referentie: 'provider-output-one' } };
  assert.equal((await herstelEffect(kv, queued, proof, { nu: nu + 62000 })).ok, false);
  assert.equal((await herstelEffect(kv, queued, proof, { nu: nu + 62000, beheer: true })).ok, true);
  const resumed = await get(old.id); assert.equal(resumed.effectOnzeker, undefined);
  const next = await claimTaak(kv, resumed, { ...resumed, door: 'reconciled-worker' }, { nu: nu + 63000 }); assert(next);
  const again = await reserveerEffect(kv, next, { id: 'publish:reconcile' }, { nu: nu + 64000 });
  assert.equal(again.status, 'done'); assert.equal(again.uitvoeren, false);
  assert.equal((await leesEffect(kv, old.id, 'publish:reconcile')).bewijs.referentie, 'provider-output-one');
});

live('public task API claim, heartbeat, cannot-do return, quota failover and stale fencing use the real transaction', async () => {
  const { zetTaken } = await import('../lib/taken.js');
  await kv.raw(['SET', 'mm:dash:focusslot', '1']); // de focusronde (Rust, 4 dec 2026) heeft een eigen test: scripts/test-focus.mjs
  const task = record('api-integration', { goed: true, model: 'haiku', capabilities: ['dashboard'] }); await put(task);
  const pak = (account, when) => zetTaken(kv, { pak: { account, id: task.id, model: 'opus', capabilities: account==='claude-2' ? ['dashboard'] : ['dashboard','browser'] } }, account, when);
  const a = await pak('claude-2', nu + 10000000); assert.equal(a.taken.length, 1);
  const first = a.taken[0]; assert(first.fence > 0);
  const heartbeat = await zetTaken(kv, { taakzet: { id: task.id, account: 'claude-2', pakT: first.pakT, fence: first.fence, hart: true } }, 'claude-2', nu + 10001000);
  assert.equal(heartbeat.ok, true);
  const cannot = await zetTaken(kv, { taakzet: { id: task.id, account: 'claude-2', pakT: first.pakT, fence: first.fence, terug: true, niet: true, reden: 'Browser voor deze taak ontbreekt' } }, 'claude-2', nu + 10002000);
  assert.equal(cannot.ok, true); assert.equal(cannot.status, 'wacht');
  assert.equal((await pak('claude-2', nu + 10003000)).taken.length, 0, 'same account cooldown prevents loop');
  const b = await pak('chatgpt', nu + 10004000); assert.equal(b.taken.length, 1);
  assert(b.taken[0].fence > first.fence);
  const stale = await zetTaken(kv, { taakzet: { id: task.id, account: 'claude-2', pakT: first.pakT, fence: first.fence, hart: true } }, 'claude-2', nu + 10005000);
  assert.equal(stale.leaseVerloren, true);
  await zetTaken(kv, { worker: { account: 'chatgpt', status: 'quota', reden: 'usage limit' } }, 'chatgpt', nu + 10006000);
  assert.equal((await get(task.id)).status, 'wacht');
  assert.equal((await pak('chatgpt', nu + 10007000)).taken.length, 0, 'poll does not erase quota');
  const c = await pak('claude-1', nu + 10008000); assert.equal(c.taken.length, 1);
  assert(c.taken[0].fence > b.taken[0].fence);
});

live('concurrent worker heartbeat cannot overwrite a just-reported quota cooldown', async () => {
  await meldWorker(kv, 'github', { status:'ready', capabilities:['dashboard'] }, { nu });
  const result = await Promise.all([
    meldWorker(kv, 'github', { status:'quota', reden:'usage limit' }, { nu:nu + 1000 }),
    meldWorker(kv, 'github', {}, { nu:nu + 2000, heartbeatOnly:true })
  ]);
  assert(result.every(Boolean));
  const worker = JSON.parse(await kv.raw(['HGET', 'mm:dash:acc', 'worker|github']));
  assert.equal(worker.status, 'quota'); assert(Date.parse(worker.cooldownTot) > nu + 2000);
  const ready = await meldWorker(kv, 'github', {status:'ready'}, {nu:nu + 3000});
  assert.equal(ready.status, 'quota', 'poll after quota cannot clear cooldown');
});

live('provider failure requeue preserves pending side-effect uncertainty for reconciliation', async () => {
  const old = record('effect-requeue'); await put(old);
  const claimed = await claimTaak(kv, old, {...old, door:'failure-worker'}, {nu});
  assert((await reserveerEffect(kv, claimed, {id:'publish:failure'}, {nu:nu + 1000})).uitvoeren);
  const current = await get(old.id);
  assert(await wijzigTaak(kv, current, {...current,status:'wacht',door:''}, {nu:nu + 2000,beheer:true,release:true}));
  assert.equal((await get(old.id)).effectOnzeker,true);
});

live('claim and effect changes preserve empty arrays; API completion is idempotent and refuses pending effects', async () => {
  const {zetTaken} = await import('../lib/taken.js');
  const old=record('empty-arrays',{bes:[],stappen:[],nested:{rows:[],map:{}},bron:'agent'});await put(old);
  const claimed=await claimTaak(kv,old,{...old,door:'github'},{nu});
  assert.deepEqual(claimed.bes,[]);assert.deepEqual(claimed.nested.rows,[]);assert.deepEqual(claimed.nested.map,{});
  assert((await reserveerEffect(kv,claimed,{id:'write:empty'},{nu:nu+1000})).uitvoeren);
  const pending=await get(old.id);assert.deepEqual(pending.bes,[]);assert.deepEqual(pending.nested.rows,[]);
  assert.equal(await wijzigTaak(kv,pending,{...pending,status:'klaar'},{nu:nu+2000,pakT:claimed.pakT,fence:claimed.fence}),false,'pending effects block completion atomically');
  assert((await voltooiEffect(kv,claimed,{id:'write:empty',bewijs:'provider-empty-reference'},{nu:nu+3000})).ok);
  assert.deepEqual((await get(old.id)).bes,[]);
  const done={taakzet:{id:old.id,account:'github',pakT:claimed.pakT,fence:claimed.fence,klaar:true,resultaat:'De controle is afgerond met bewezen resultaat.'}};
  const first=await zetTaken(kv,done,'github',nu+4000);assert.equal(first.ok,true);assert.equal(first.status,'klaar');
  const again=await zetTaken(kv,done,'github',nu+5000);assert.equal(again.bestaand,true);
});


test('Todayin ontbrekende repository wordt aan bestaande canonieke code gekoppeld', () => {
  const t = record('todayin', {project:'curacao',reden:'Vraagt andere repo, Redis-toegang of meting buiten deze checkout'});
  assert.deepEqual(benodigdeCapabilities(t), ['repo:henkjandekrijger-glitch/todayin']);
  const accounts={'worker|codex':workerMelding({}, {status:'ready',capabilities:['dashboard','repo:henkjandekrijger-glitch/todayin'],capacity:1},nu)};
  assert.deepEqual(geschikteAccounts(t,accounts,[],nu).map(w=>w.id),['codex']);
  accounts['worker|codex'].capabilities=['dashboard'];
  assert.deepEqual(geschikteAccounts(t,accounts,[],nu),[]);
});

// Henkjan 4 dec 2026 ("Ja regel dat"): openbare pagina's kan de cloudbrowser van de GitHub-oppakker bekijken; alles met inlog blijft bij een ingelogde browser
{
  const L = await import('../lib/taaklease.js');
  const acc = { 'worker|github': { status: 'ready', t: new Date().toISOString(), capabilities: ['dashboard', 'browser:publiek'], capacity: 1 } };
  const wie = x => L.geschikteAccounts(x, acc, [], Date.now()).map(w => w.id);
  assert.deepEqual(wie({ tekst: 'Bekijk curacao.day op mobiel; werkwijze https://hjdk-api-henq.vercel.app/api/mm/dashboard', capabilities: ['browser'] }), ['github'], 'openbare pagina: cloudbrowser');
  assert.deepEqual(wie({ tekst: 'Plaats 5 reacties op TikTok', capabilities: ['browser'] }), [], 'platform met inlog: niet de cloudbrowser');
  assert.deepEqual(wie({ tekst: 'Zet in Amazon Ads een budgetregel' }), [], 'Amazon Ads: niet de cloudbrowser');
}

// Henkjan 5 dec 2026 ("Github kan gewoon ook claude 2 zitten"): alleen het eerste account op zijn limiet blokkeert een uitvoerder met een tweede account niet
test('second account lifts a first-account quota, not a second-account quota', () => {
  const q1 = workerMelding({}, { status: 'quota', reden: 'weekly limit', cooldownTot: new Date(nu + 864e5).toISOString() }, nu);
  assert.equal(q1.quotaVan, 'eerste');
  const vrij = workerMelding(q1, { status: 'ready', tweedeAccount: true }, nu + 1000);
  assert.equal(vrij.status, 'ready'); assert.equal(vrij.cooldownTot, '');
  const blijft = workerMelding(q1, { status: 'ready' }, nu + 1000);
  assert.equal(blijft.status, 'quota');
  const q2 = workerMelding(vrij, { status: 'quota', reden: 'weekly limit', opTweede: true, cooldownTot: new Date(nu + 864e5).toISOString() }, nu + 2000);
  assert.equal(q2.quotaVan, 'tweede');
  assert.equal(workerMelding(q2, { status: 'ready', tweedeAccount: true }, nu + 3000).status, 'quota');
});

test('de Kadoly-winkel is de winkelcode in hjdk-api, die een uitvoerder met die repository kan doen', () => {
  assert.deepEqual(benodigdeCapabilities({ capabilities: ['kadoly-winkel'] }), ['repo:henkjandekrijger-glitch/hjdk-api']);
});

test('de Tania Kross-site vraagt de Vercel-koppeling, geen repository die niet bestaat', () => {
  assert.deepEqual(benodigdeCapabilities({ capabilities: ['repo:henkjandekrijger-glitch/simpele-site'] }), ['connector:vercel']);
});
