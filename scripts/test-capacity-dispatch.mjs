// Genuine isolated Redis checks through the existing voorraad and claim routes.
import assert from 'node:assert/strict';
import { test, before, after, beforeEach } from 'node:test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from 'redis';
import { zetTaken, voorraadTempo, TAAKROOSTER } from '../lib/taken.js';
import { claimTaak, workerMelding, wijzigTaak } from '../lib/taaklease.js';

const binary = process.env.REDIS_TEST_SERVER || spawnSync('which', ['redis-server'], { encoding: 'utf8' }).stdout?.trim();
const nu = Date.parse('2026-12-03T22:10:00Z'), iso = new Date(nu).toISOString();
let server, client, dir, kv;
before(async () => {
  if (!binary) return;
  dir = await mkdtemp(join(tmpdir(), 'capacity-dispatch-'));
  const socket = join(dir, 'redis.sock');
  server = spawn(binary, ['--port', '0', '--unixsocket', socket, '--save', '', '--appendonly', 'no', '--dir', dir], { stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    client = createClient({ socket: { path: socket, reconnectStrategy: false } }); client.on('error', () => {});
    try { await client.connect(); break; } catch { await new Promise(r => setTimeout(r, 20)); }
  }
  assert(client.isOpen);
  kv = { raw: args => client.sendCommand(args.map(String)),
    get: async key => { const raw = await client.get(key); return raw == null ? null : JSON.parse(raw); },
    set: async (key, value, options = {}) => client.set(key, JSON.stringify(value), options.ex ? { EX: options.ex } : undefined),
    mget: async (...keys) => (await client.mGet(keys)).map(x => x ? JSON.parse(x) : null) };
});
beforeEach(async () => {
  if (!binary) return;
  await client.flushDb();
  // The scheduler already ran for this isolated day; avoid generating unrelated work.
  const day = '2026-12-03';
  for (const r of TAAKROOSTER) {
    const id = (r.ronde ? r.naam + '-' : r.project) + day.replace(/-/g, '');
    await client.hSet('mm:dash:taken', id, JSON.stringify({ id, t: iso, klaarT: iso, status: 'klaar', project: r.project }));
  }
  await client.set('mm:dash:voorstelslot', 'test');
  await client.set('mm:bezig:slot', 'test');
});
after(async () => { if (client?.isOpen) await client.quit(); if (server) { server.kill(); await new Promise(r => server.once('exit', r)); } if (dir) await rm(dir, { recursive: true, force: true }); });
const live = (name, fn) => test(name, { skip: !binary && 'Set REDIS_TEST_SERVER for genuine Redis integration.' }, fn);
const stock = (extra = {}) => ({ account: 'chatgpt', gebruikt: null, resterend: 100, precisie: 'afgerond-procent',
  gedeeld: 'openai-pro500', venster: 'week', reset: '2026-12-10T17:57:00-04:00', resetPrecisie: 'minuut',
  bron: { soort: 'ui', locatie: 'https://chatgpt.com/settings/usage?tab=overview', gecontroleerd: iso }, ...extra });
const task = (id, project, more = {}) => ({ id, project, status: 'wacht', t: iso, goed: true, tekst: 'Onderzoek het volgende artikel', model: 'haiku', capabilities: ['dashboard'], ...more });
const put = x => client.hSet('mm:dash:taken', x.id, JSON.stringify(x));
const get = async (key, id) => JSON.parse(await client.hGet(key, id));
const pak = (account, more = {}) => zetTaken(kv, { pak: { account, model: 'opus', capabilities: ['dashboard'], max: 1, ...more } }, 'test', nu);

live('Existing voorraad route stores one shared rounded observation and preserves unknown used percent', async () => {
  const result = await zetTaken(kv, { voorraad: stock() }, 'capacity-test', nu);
  assert.equal(result.ok, true);
  const a = await get('mm:dash:acc', 'voorraad|chatgpt'), b = await get('mm:dash:acc', 'voorraad|codex');
  assert.deepEqual(a, b);
  assert.equal(a.gebruikt, null);
  assert.equal(a.resterend, 100);
  assert.equal(a.precisie, 'afgerond-procent');
  assert.equal(a.bron.gecontroleerd, iso);
  assert.equal(a.resetPrecisie, 'minuut');
  assert.equal(voorraadTempo(a, nu).tempo, null);
  assert.equal(await client.hExists('mm:dash:acc', 'limiet|chatgpt'), false);
  assert.equal(await client.hExists('mm:dash:acc', 'limiet|codex'), false);
});

live('Actual dispatcher prioritizes Todayin and protects shared reserve without blocking Claude', async () => {
  await zetTaken(kv, { voorraad: stock() }, 'test', nu);
  await put(task('older-other', 'kadoly', { t: '2026-12-03T20:00:00Z' }));
  await put(task('todayin-first', 'curacao'));
  const chosen = await pak('chatgpt');
  assert.equal(chosen.taken[0].id, 'todayin-first');
  const claimed = chosen.taken[0];
  assert(claimed.fence > 0);
  const returned = await zetTaken(kv, { taakzet: { id: claimed.id, account: 'chatgpt', pakT: claimed.pakT, fence: claimed.fence, terug: true, reden: 'Onderzoeksronde tijdelijk teruggegeven' } }, 'test', nu + 1000);
  assert.equal(returned.ok, true);
  await zetTaken(kv, { voorraad: stock({ gebruikt: 90, resterend: null }) }, 'test', nu + 1000);
  assert.equal((await pak('chatgpt', { id: claimed.id })).taken.length, 0);
  assert.equal((await pak('codex', { id: claimed.id })).taken.length, 0);
  assert.equal((await pak('claude-1')).taken[0].id, 'older-other');
});

live('Unknown usage permits authorized work while actual capability checks and stale fencing remain enforced', async () => {
  await put(task('needs-browser', 'curacao', { capabilities: ['browser'] }));
  assert.equal((await pak('chatgpt', { id: 'needs-browser' })).taken.length, 0);
  const chosen = await pak('chatgpt', { id: 'needs-browser', capabilities: ['dashboard', 'browser'] });
  assert.equal(chosen.taken.length, 1);
  const x = await get('mm:dash:taken', 'needs-browser');
  assert.equal(await wijzigTaak(kv, x, { ...x, status: 'klaar' }, { nu: nu + 1000, pakT: x.pakT, fence: x.fence + 1 }), false);
  assert.equal((await get('mm:dash:taken', x.id)).status, 'bezig');
});

live('Claim transaction rejects concurrent shared meter update and a first measurement after unknown snapshot', async () => {
  await zetTaken(kv, { voorraad: stock() }, 'test', nu);
  const initial = await get('mm:dash:acc', 'voorraad|chatgpt');
  const old = task('meter-race', 'curacao'); await put(old);
  const worker = workerMelding({}, { status: 'ready', capabilities: ['dashboard'], capacity: 1 }, nu);
  await client.hSet('mm:dash:acc', 'worker|chatgpt', JSON.stringify(worker));
  await zetTaken(kv, { voorraad: stock({ gebruikt: 90, resterend: null }) }, 'test', nu + 1);
  assert.equal(await claimTaak(kv, old, { ...old, door: 'chatgpt' }, { nu, healthCheck: true, expectedVoorraad: initial }), null);
  assert.equal(await client.exists('mm:dash:taakslot:' + old.id), 0);
  assert.equal(await claimTaak(kv, old, { ...old, door: 'chatgpt' }, { nu, healthCheck: true, expectedVoorraad: null }), null);
  await zetTaken(kv, { voorraad: stock() }, 'test', nu + 2);
  const current = await get('mm:dash:acc', 'voorraad|chatgpt');
  const accepted = await claimTaak(kv, old, { ...old, door: 'chatgpt' }, { nu, healthCheck: true, expectedVoorraad: current });
  assert.equal(accepted.id, old.id);
  assert(accepted.fence > 0);
});

live('Actual dispatcher passes usage guard so a concurrent reserve update cannot slip a routine claim', async () => {
  await zetTaken(kv, { voorraad: stock() }, 'test', nu);
  const old = task('actual-meter-race', 'curacao'); await put(old);
  let changed = false;
  const raceKv = { ...kv, raw: async args => {
    if (!changed && args[0] === 'EVAL' && args[1].includes('local stockRaw=')) {
      changed = true;
      const observed = { ...(await get('mm:dash:acc', 'voorraad|chatgpt')), gebruikt: 90, resterend: null };
      await client.hSet('mm:dash:acc', { 'voorraad|chatgpt': JSON.stringify(observed), 'voorraad|codex': JSON.stringify(observed) });
    }
    return kv.raw(args);
  } };
  const result = await zetTaken(raceKv, { pak: { account: 'chatgpt', id: old.id, model: 'opus', capabilities: ['dashboard'] } }, 'test', nu);
  assert.equal(changed, true);
  assert.equal(result.taken.length, 0);
  assert.equal((await get('mm:dash:taken', old.id)).status, 'wacht');
});
