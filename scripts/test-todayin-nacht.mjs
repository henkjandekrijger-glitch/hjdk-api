import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { leesTodayinNacht, stuurTodayinNacht, voerTodayinWerk } from '../lib/todayin-redactieregie.js';

const nu = Date.parse('2026-12-03T02:00:00Z');
const env = { TODAYIN_NIGHT_KEY: 'test-only-scoped-night-key-1234567890' };
const status = (mode = 'paused', version = 0) => ({ ok: true,
  control: { mode, version, day: '2026-12-03', execution: 'chatgpt-cloud', editions: ['nederland'], maxArticles: 6, expiresAt: '2026-12-03T11:00:00Z' },
  night: null, worker: { state: mode === 'paused' ? 'paused' : 'waiting-for-executor', lastSeenAt: nu }, budget: { limitUSD: null, paidCallsAllowed: false } });
const reply = (x, code = 200) => new Response(JSON.stringify(x), { status: code, headers: { 'content-type': 'application/json' } });
const opts = fetcher => ({ env, nu, fetcher });
function memory() {
  const m = new Map(), calls = []; let fail = () => false;
  return { m, calls, fail: f => { fail = f; }, raw: async a => {
    calls.push(a); if (fail(a)) throw Error('simulated Redis fault');
    if (a[0] === 'GET') return m.get(a[1]) ?? null;
    if (a[0] === 'SET') { if (a.includes('NX') && m.has(a[1])) return null; m.set(a[1], a[2]); return 'OK'; }
    if (a[0] === 'DEL') return m.delete(a[1]) ? 1 : 0;
    if (a[0] === 'EVAL') { if (m.get(a[3]) === a[4]) { m.delete(a[3]); return 1; } return 0; }
    throw Error('unknown Redis command');
  } };
}
const lease = { day: '2026-12-03', jobId: 'nederland:2026-12-03', lease: 'a-valid-test-lease-token' };
const article = { title: 'Een controleerbaar Nederlands verhaal', content: 'Eigen tekst met accenten: é en Curaçao. '.repeat(130) };
async function stage(kv, options, value = article, hashOverride = null) {
  const data = Buffer.from(JSON.stringify(value));
  const begin = await voerTodayinWerk(kv, { action: 'upload-begin', ...lease, bytes: data.length, sha256: hashOverride || createHash('sha256').update(data).digest('hex') }, options);
  assert.equal(begin.ok, true);
  for (let part = 0; part < begin.parts; part++) {
    const u = await voerTodayinWerk(kv, { action: 'upload-chunk', uploadId: begin.uploadId, part, data: data.subarray(part * 2048, (part + 1) * 2048).toString('base64') }, options);
    assert.equal(u.ok, true);
  }
  return { begin, data };
}

test('ontbrekende sleutel en ontbrekend eigenaarsbewijs geven geen netwerkmutatie', async () => {
  let calls = 0; const fetcher = async () => { calls++; return reply(status('running')); };
  assert.equal((await leesTodayinNacht({ env: {}, fetcher })).code, 'not-configured');
  assert.equal((await stuurTodayinNacht({ wens: 'start', versie: 0 }, opts(fetcher))).code, 'owner-required');
  assert.equal((await stuurTodayinNacht({ wens: 'start', versie: -1 }, { ...opts(fetcher), henkjan: true })).code, 'invalid-control');
  assert.equal(calls, 0);
});

test('eigenaar stuurt alleen versiegebonden veilige control naar vaste bestemming', async () => {
  let request;
  const fetcher = async (url, init) => { request = { url, init }; return reply(status('running', 1)); };
  const u = await stuurTodayinNacht({ wens: 'start', versie: 0, editions: ['wam'], budget: 100 }, { ...opts(fetcher), henkjan: true });
  assert.equal(u.ok, true);
  assert.equal(request.url, 'https://todayin.email/api/edition-worker');
  assert.equal(request.init.redirect, 'error');
  assert.equal(request.init.headers['x-todayin-night-key'], env.TODAYIN_NIGHT_KEY);
  assert.deepEqual(JSON.parse(request.init.body), { action: 'control', mode: 'running', expectedVersion: 0 });
  assert.ok(!request.url.includes(env.TODAYIN_NIGHT_KEY));
  assert.equal(u.todayinNight.control.mode, 'running');
});

test('stand geeft geen lease, onbekende servervelden of geheimen aan browser', async () => {
  const s = status(); s.secret = 'must-not-leak'; s.control.token = 'must-not-leak';
  s.night = { day: s.control.day, jobs: [{ id: 'j', edition: 'nederland', state: 'leased', maxArticles: 6, accepted: 1, lease: 'must-not-leak', articleIds: ['a'], leaseUntil: nu + 900000 }] };
  const u = await leesTodayinNacht(opts(async () => reply(s)));
  assert.equal(u.worker.lastSeenAt, new Date(nu).toISOString());
  assert.equal(u.night.jobs[0].leaseUntil, new Date(nu + 900000).toISOString());
  assert.equal(JSON.stringify(u).includes('must-not-leak'), false);
  assert.equal(u.control.expiresAt, '2026-12-03T11:00:00Z');
});

test('conflict, timeout en ongeldige bevestiging worden nooit als gestart gemeld of herhaald', async () => {
  for (const [fetcher, code] of [
    [async () => reply({ ok: false, error: 'control-conflict' }, 409), 'changed'],
    [async () => { throw Error('timeout with secret'); }, 'unreachable'],
    [async () => reply({ ok: true }), 'invalid-status'],
    [async () => reply(status('paused', 1)), 'control-not-applied']
  ]) {
    let calls = 0;
    const u = await stuurTodayinNacht({ wens: 'start', versie: 0 }, { ...opts(async (...a) => { calls++; return fetcher(...a); }), henkjan: true });
    assert.equal(u.ok, false); assert.equal(u.code, code); assert.equal(calls, 1);
    assert.equal(JSON.stringify(u).includes('secret'), false);
  }
});

test('machine kan geen control, budget, scope of provideractie sturen', async () => {
  let calls = 0; const options = opts(async () => { calls++; return reply({ ok: true }); });
  for (const o of [{ action: 'control', mode: 'running' }, { action: 'init' }, { action: 'reconcile' }, { action: 'reserve' }, { action: 'claim', editions: ['wam'] }, { action: 'claim', budget: 9 }]) {
    assert.equal((await voerTodayinWerk(memory(), o, options)).ok, false);
  }
  assert.equal(calls, 0);
});

test('upload bewaart volledige UTF-8 bytes, hash en dedup; commit wordt eenmaal doorgestuurd', async () => {
  const kv = memory(); let publishes = 0, received;
  const options = opts(async (_url, init) => { const body = JSON.parse(init.body); if (body.action === 'heartbeat') return reply({ ok: true }); publishes++; received = body; return reply({ ok: true, article: { id: 'a'.repeat(32), public: false, url: null }, accepted: 1 }); });
  const { begin } = await stage(kv, options);
  const complete = await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, options);
  assert.equal(complete.ok, true); assert.deepEqual(received.article, article); assert.equal(received.lease, lease.lease);
  const again = await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, options);
  assert.equal(again.duplicate, true); assert.equal(publishes, 1);
  assert.ok(kv.calls.filter(a => a[0] === 'SET' && a.includes('EX')).every(a => Number(a[a.indexOf('EX') + 1]) <= 1800));
});

test('verkeerde chunkvolgorde, andere replay, checksum en verval stoppen voor publicatie', async () => {
  const kv = memory(); let publishes = 0;
  const options = opts(async (_url, init) => { const body = JSON.parse(init.body); if (body.action !== 'heartbeat') publishes++; return reply({ ok: true }); });
  const bytes = Buffer.from(JSON.stringify(article));
  const begin = await voerTodayinWerk(kv, { action: 'upload-begin', ...lease, bytes: bytes.length, sha256: '0'.repeat(64) }, options);
  const chunk = part => ({ action: 'upload-chunk', uploadId: begin.uploadId, part, data: bytes.subarray(part * 2048, (part + 1) * 2048).toString('base64') });
  assert.equal((await voerTodayinWerk(kv, chunk(1), options)).code, 'upload-order');
  assert.equal((await voerTodayinWerk(kv, chunk(0), options)).ok, true);
  assert.equal((await voerTodayinWerk(kv, chunk(0), options)).duplicate, true);
  assert.equal((await voerTodayinWerk(kv, { ...chunk(0), data: Buffer.alloc(2048, 120).toString('base64') }, options)).code, 'upload-replay');
  for (let part = 1; part < begin.parts; part++) await voerTodayinWerk(kv, chunk(part), options);
  assert.equal((await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, options)).code, 'upload-checksum');
  assert.equal((await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, { ...options, nu: nu + 1800001 })).code, 'upload-expired');
  assert.equal(publishes, 0);
});

test('pauze na upload-begin blijft gezaghebbend op werkelijk commitmoment', async () => {
  const kv = memory(); let guardedPublishAttempts = 0;
  const options = opts(async (_url, init) => { const body = JSON.parse(init.body); if (body.action === 'heartbeat') return reply({ ok: true }); guardedPublishAttempts++; return reply({ ok: false, error: 'paused' }, 409); });
  const { begin } = await stage(kv, options);
  const u = await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, options);
  assert.equal(u.ok, false); assert.equal(u.reden, 'paused'); assert.equal(guardedPublishAttempts, 1);
  assert.equal((await voerTodayinWerk(kv, { action: 'upload-status', uploadId: begin.uploadId }, options)).state, 'ready');
});

test('timeout of opslagfout na publicatie geeft geen blinde tweede write', async () => {
  for (const type of ['timeout', 'storage-after-write']) {
    const kv = memory(); let publishes = 0;
    const options = opts(async (_url, init) => { if (JSON.parse(init.body).action === 'heartbeat') return reply({ ok: true }); publishes++; if (type === 'timeout') throw Error('timeout'); return reply({ ok: true, article: { id: 'a'.repeat(32), public: false, url: null } }); });
    const { begin } = await stage(kv, options);
    if (type === 'storage-after-write') kv.fail(a => a[0] === 'SET' && a[1].endsWith(':result') && a[2].includes('"committed"'));
    assert.equal((await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, options)).ok, false);
    assert.equal((await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, options)).code, 'upload-uncertain');
    assert.equal(publishes, 1);
  }
});

test('Todayin-pill toont echte stand en stuurt de gelezen versie zonder optimistische lokale start', async () => {
  const source = await readFile(new URL('../lib/executive-client.js', import.meta.url), 'utf8');
  const fn = source.slice(source.indexOf('function todayinNachtBlok('), source.indexOf('function projectStatus('));
  function render(value) {
    const lines = [], buttons = [], sent = [], node = () => ({ dataset: {}, appendChild() {} });
    runInNewContext(fn + '\ntodayinNachtBlok(b);', { selected: 'curacao', S: { todayinNight: value }, el: node, b: node(), sectie: (_n, s) => lines.push(s), rij: (_n, k, v) => lines.push(k + ': ' + v), p: (_n, s) => lines.push(s), actions: node, button: (_n, label, action) => buttons.push({ label, action }), link() {}, act: x => sent.push(x), Date });
    return { lines, buttons, sent };
  }
  const unavailable = render({ ok: false, fout: 'Geen verbinding' });
  assert.deepEqual(unavailable.buttons.map(x => x.label), ['Stand verversen']);
  const running = render({ ...status('running', 8), ok: true });
  assert.ok(running.lines.includes('Uitvoering vannacht: ChatGPT cloud'));
  running.buttons.find(x => x.label === 'Pauzeren').action();
  assert.equal(JSON.stringify(running.sent[0]), JSON.stringify({ actie: 'todayin', wens: 'pauze', versie: 8 }));
  assert.ok(!running.lines.some(x => x.includes('Bezig')));
});
