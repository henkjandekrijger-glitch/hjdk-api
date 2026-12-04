// No production credentials: optional lease integration uses a fresh local Redis socket.
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from 'redis';
import { RONDES, ronde, rondeTekst } from '../lib/rondes.js';
import { TAAKROOSTER, vulRooster, roosterStand, zetTaken } from '../lib/taken.js';
import { claimTaak, reserveerEffect, leesEffect } from '../lib/taaklease.js';
import { radarRonde } from '../lib/radar.js';

// Test-created tasks must never dispatch a real GitHub worker.
delete process.env.GITHUB_DISPATCH_TOKEN;

const nu = Date.parse('2026-12-04T13:30:00Z'), dag = '2026-12-04', takenKey = 'mm:dash:taken';
const idVoor = r => (r.ronde ? r.naam + '-' : r.project) + dag.replaceAll('-', '');
const record = (id, more = {}) => ({ id, t: new Date(nu).toISOString(), status: 'wacht', project: 'kdp', tekst: 'Gerichte test ' + id, ...more });
const binary = process.env.REDIS_TEST_SERVER || spawnSync('which', ['redis-server'], { encoding: 'utf8' }).stdout?.trim();
let server, client, dir, kv;

function memoryKV() {
  const hashes = new Map(), strings = new Map([['mm:dash:voorstelslot', '1'], ['mm:dash:instrslot', '1']]), calls = [];
  return { hashes, strings, calls, get: async () => null, raw: async a => {
    calls.push(a); const [c, k, f, v] = a;
    const h = hashes.get(k) || new Map();
    if (c === 'HGET') return h.get(f) ?? null;
    if (c === 'HGETALL') return [...h.entries()].flat();
    if (c === 'HSETNX') { if (h.has(f)) return 0; h.set(f, v); hashes.set(k, h); return 1; }
    if (c === 'SET') { if (a.includes('NX') && strings.has(k)) return null; strings.set(k, f); return 'OK'; }
    throw new Error('Unexpected command in schedule test: ' + c);
  } };
}

test('only KDP account rounds leave the shared schedule; instructions stop old account execution', () => {
  const expected = ['tk-dagronde', ...RONDES.filter(r => !['kdp-a', 'kdp-b'].includes(r.naam) && !r.uit).map(r => r.naam)];
  assert.deepEqual(TAAKROOSTER.map(r => r.naam), expected);
  for (const naam of ['kdp-a', 'kdp-b']) {
    const tekst = rondeTekst(ronde(naam));
    assert.match(tekst, /alleen.*server/);
    assert.match(tekst, /koppeling is nog niet operationeel/);
    assert.doesNotMatch(tekst, /Voer de ronde|Claude in Chrome|Publish-knoppen|zet=|fetch POST/);
  }
  assert.match(rondeTekst(ronde('tk-artikel')), /Precies één artikel per dag/);
  assert(!roosterStand({ taken: [] }, nu).some(r => ['kdp-a', 'kdp-b'].includes(r.naam)));
});

test('repeated/parallel scheduling never recreates KDP rounds or Chrome ledger jobs; other rounds still deduplicate', async () => {
  const m = memoryKV();
  const results = await Promise.all([vulRooster(m, nu), vulRooster(m, nu)]);
  const next = memoryKV(); await vulRooster(next, nu + 864e5);
  const rows = [...m.hashes.get(takenKey).values(), ...next.hashes.get(takenKey).values()].map(JSON.parse);
  assert(rows.some(t => t.project === 'tk'));
  assert(rows.some(t => t.rooster === 'tk-artikel'));
  assert(!rows.some(t => /^kdp-[ab]-/.test(t.id) || t.wie === 'kasboekwacht'));
  assert(!m.calls.some(a => a[1] === 'mm:dash:geld' || String(a[1]).startsWith('mm:dash:kdpophaal:')));
  assert(!next.calls.some(a => a[1] === 'mm:dash:geld' || String(a[1]).startsWith('mm:dash:kdpophaal:')));
  assert.equal(new Set(results.flatMap(r => r.gemaakt)).size, results.reduce((n, r) => n + r.gemaakt.length, 0));
});

test('the existing server forecast, hourly check and central schedule retain their cadence', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const cron = new Map(config.crons.map(c => [c.path, c.schedule]));
  assert.equal(cron.get('/api/mm/oversight?voorspel=1'), '0 12 * * *');
  assert.equal(cron.get('/api/mm/oversight?voorspelcheck=1'), '5 * * * *');
  assert.equal(cron.get('/api/mm/dashboard?rooster=1'), '17 12 * * *');
});

before(async () => {
  if (!binary) return;
  dir = await mkdtemp(join(tmpdir(), 'kdp-server-only-'));
  const socket = join(dir, 'redis.sock');
  server = spawn(binary, ['--port', '0', '--unixsocket', socket, '--save', '', '--appendonly', 'no', '--dir', dir], { stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    client = createClient({ socket: { path: socket, reconnectStrategy: false } }); client.on('error', () => {});
    try { await client.connect(); break; } catch { await new Promise(r => setTimeout(r, 20)); }
  }
  assert(client.isOpen, 'isolated Redis started');
  kv = { raw: args => client.sendCommand(args.map(String)), set: (key, value) => client.set(key, JSON.stringify(value)), get: async key => {
    const raw = await client.get(key); if (raw == null) return null; try { return JSON.parse(raw); } catch { return raw; }
  } };
});
after(async () => {
  if (client?.isOpen) await client.quit();
  if (server) { server.kill(); await new Promise(r => server.once('exit', r)); }
  if (dir) await rm(dir, { recursive: true, force: true });
});
const live = (name, fn) => test(name, { skip: !binary && 'Set REDIS_TEST_SERVER for isolated real-Redis claim integration.' }, fn);
const put = x => kv.raw(['HSET', takenKey, x.id, JSON.stringify(x)]);
const get = async id => JSON.parse(await kv.raw(['HGET', takenKey, id]));
async function reset() {
  await client.flushDb();
  await kv.set('mm:dash:koers', { dag: new Date().toISOString().slice(0, 10), EUR: 1.16, USD: 1 });
  for (const key of ['mm:dash:voorstelslot', 'mm:dash:instrslot', 'mm:dash:focusslot', 'mm:dash:nakijkslot']) await kv.raw(['SET', key, '1']);
  for (const r of TAAKROOSTER) await put(record(idVoor(r), { project: r.project, status: 'klaar', klaarT: new Date(nu).toISOString() }));
}
const pak = (id, account = 'claude-1') => zetTaken(kv, { pak: { account, model: 'opus', max: 10, capacity: 10, capabilities: ['browser'], ...(id ? { id } : {}) } }, account, nu);

live('old waiting/stale KDP controls cannot be claimed explicitly or by any account; KDP content/API and other projects remain claimable', async () => {
  await reset();
  const controls = [
    record('kdp-a-20261203', { rooster: 'kdp-a', bron: 'rooster' }),
    record('legacy-b', { rooster: 'kdp-b', bron: 'rooster' }),
    record('kdp-b-20261202'),
    record('ledger', { wie: 'kasboekwacht' }),
    ...['Kasboek loopt achter sinds 2026-11-30', 'Doel niet meer gemeten sinds ma 30 nov', 'Doel heeft geen meetdatum', 'Doel is nog nooit gemeten'].map((titel, i) => record('radar-meetgat-' + i, { wie: 'radar', tekst: 'Radar (NoNo, meteen herstellen, geen OnO): ' + titel + '. Haal de bron op.' })),
    record('stale-a', { rooster: 'kdp-a', status: 'bezig', door: 'claude-2', pakT: new Date(nu - 3600000).toISOString(), hart: new Date(nu - 3600000).toISOString() })
  ];
  const allowed = [record('content', { tekst: 'Verbeter de bestaande LastingChange-pagina' }), record('api-setup', { tekst: 'Herstel de bestaande Amazon-koppeling' }), record('other-project', { project: 'tk' }), record('other-ledger', { project: 'kadoly', wie: 'kasboekwacht' }), record('radar-page', { wie: 'radar', tekst: 'Radar (NoNo, meteen herstellen, geen OnO): De LastingChange-pagina geeft fout 500.' })];
  for (const t of [...controls, ...allowed]) await put(t);
  for (const account of ['claude-1', 'claude-2', 'chatgpt', 'github', 'codex']) {
    for (const t of controls) assert.deepEqual((await pak(t.id, account)).taken, [], account + ' cannot claim ' + t.id);
  }
  const claimed = await pak();
  const remaining = await pak();
  assert.deepEqual([...claimed.taken, ...remaining.taken].map(t => t.id).sort(), allowed.map(t => t.id).sort());
  assert(!(await get('kdp-a-20261203')).fence);
});

live('server radar keeps KDP measurement gaps visible without account jobs and retains other projects', async () => {
  for (const id of ['m:doelmaat', 'm:kasboek']) {
    await reset();
    if (id === 'm:kasboek') for (let i = 4; i <= 12; i++) {
      const d = new Date(nu - i * 864e5).toISOString().slice(0, 10);
      for (const project of ['kdp', 'tk']) await kv.raw(['HSET', 'mm:dash:geld', d + '|' + project + '|o|USD|royalty', '10']);
    }
    const stand = { projecten: [{ id: 'kdp' }, { id: 'tk' }], sturing: { rijen: ['kdp', 'tk'].map(id => ({ id, doel: { waarde: 10000, eenheid: 'USD winst', datum: '2026-12-31' }, nu: { waarde: null } })) } };
    const result = await radarRonde(kv, stand, { nu });
    const gap = result.standen.find(s => s.project === 'kdp').vondsten.find(v => v.id === id);
    assert(gap); assert.match(gap.gebeurt, /serverkoppeling/); assert(!gap.taak);
    assert(gap.bewijs.length > 0);
    assert(result.standen.find(s => s.project === 'tk').vondsten.find(v => v.id === id).taak);
    const records = (await kv.raw(['HGETALL', takenKey])).filter((_, i) => i % 2).map(JSON.parse);
    assert(!records.some(t => t.project === 'kdp' && t.wie === 'radar'));
  }
});

live('already running KDP account controls stop on heartbeat/finish/reservation; existing effects can still be reconciled', async () => {
  await reset();
  const old = record('kdp-a-20261204', { rooster: 'kdp-a' }); await put(old);
  // Seed the historical claim through the lease primitive to simulate a pre-deploy worker.
  const claim = await claimTaak(kv, old, { ...old, door: 'claude-1' }, { nu });
  assert(claim);
  assert((await reserveerEffect(kv, claim, { id: 'existing-change' }, { nu: nu + 1 })).uitvoeren);
  const snapshot = await get(old.id);
  for (const action of [{ hart: true }, { klaar: true, resultaat: 'Must not finish old account control' }, { effect: { id: 'new-change' } }, { effect: { id: 'new-change' }, effectKlaar: { id: 'existing-change', bewijs: 'provider-checked' } }]) {
    const result = await zetTaken(kv, { taakzet: { id: old.id, account: 'claude-1', pakT: claim.pakT, fence: claim.fence, ...action } }, 'claude-1', nu + 2);
    assert.equal(result.gestopt, true);
  }
  assert.deepEqual(await get(old.id), snapshot, 'no heartbeat, claim completion or new external reservation');
  assert.equal(await leesEffect(kv, old.id, 'new-change'), null);
  const status = await zetTaken(kv, { taakzet: { id: old.id, effectStatus: 'existing-change' } }, 'claude-1', nu + 3);
  assert.equal(status.effect.status, 'reserved');
  const done = await zetTaken(kv, { taakzet: { id: old.id, account: 'claude-1', pakT: claim.pakT, fence: claim.fence, effectKlaar: { id: 'existing-change', bewijs: 'provider-checked' } } }, 'claude-1', nu + 4);
  assert.equal(done.ok, true); assert.equal(done.gestopt, true);
  assert.equal((await leesEffect(kv, old.id, 'existing-change')).status, 'done');
});
