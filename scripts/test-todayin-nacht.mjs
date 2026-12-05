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
    if (a[0] === 'EVAL') {
      if (a[1].startsWith('-- todayin-upload-job-index-v1')) {
        const old = m.has(a[3]) ? JSON.parse(m.get(a[3])) : null;
        if (old && old.expiresAt > Number(a[5])) return 0;
        m.set(a[3], a[4]); return 1;
      }
      if (m.get(a[3]) === a[4]) { m.delete(a[3]); return 1; } return 0;
    }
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

test('upload-lookup herstelt een verloren upload-ID en voortgang zonder netwerk of opslagmutatie', async () => {
  const kv = memory(); let network = 0;
  const options = opts(async () => { network++; return reply({ ok: true }); });
  const bytes = Buffer.from(JSON.stringify(article));
  const begin = await voerTodayinWerk(kv, { action: 'upload-begin', ...lease, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }, options);
  await voerTodayinWerk(kv, { action: 'upload-chunk', uploadId: begin.uploadId, part: 0, data: bytes.subarray(0, 2048).toString('base64') }, options);
  const calls = kv.calls.length, requests = network;
  const lookup = await voerTodayinWerk(kv, { action: 'upload-lookup', ...lease }, options);
  assert.equal(lookup.ok, true); assert.equal(lookup.found, true); assert.equal(lookup.uploadId, begin.uploadId);
  assert.equal(lookup.nextPart, 1); assert.equal(lookup.state, 'receiving');
  assert.equal(lookup.expiresAt, begin.expiresAt); assert.equal(lookup.bytes, bytes.length);
  assert.equal(network, requests); assert.ok(kv.calls.slice(calls).every(a => a[0] === 'GET'));
  assert.equal(JSON.stringify(lookup).includes(lease.lease), false);
  assert.equal('lease' in lookup, false); assert.equal('data' in lookup, false);
});

test('herhaalde upload-begin verlengt de oude intentie niet en verdringt geen recentere upload', async () => {
  const kv = memory(); const options = opts(async () => reply({ ok: true }));
  const first = await stage(kv, options, { ...article, variant: 'eerste' });
  const newer = await stage(kv, { ...options, nu: nu + 60000 }, { ...article, variant: 'tweede' });
  const oldAgain = await voerTodayinWerk(kv, { action: 'upload-begin', ...lease, bytes: first.data.length, sha256: createHash('sha256').update(first.data).digest('hex') }, { ...options, nu: nu + 300000 });
  assert.equal(oldAgain.uploadId, first.begin.uploadId); assert.equal(oldAgain.expiresAt, first.begin.expiresAt);
  const lookup = await voerTodayinWerk(kv, { action: 'upload-lookup', ...lease }, { ...options, nu: nu + 300000 });
  assert.equal(lookup.uploadId, newer.begin.uploadId);
  const indexCalls = kv.calls.filter(a => a[0] === 'EVAL' && a[1].startsWith('-- todayin-upload-job-index-v1'));
  assert.ok(indexCalls.every(a => Number(a[6]) <= 1800));
  assert.equal(Number(indexCalls.at(-1)[6]), 1500);
});

test('lookup zonder of met verkeerde lease geeft nooit de upload-schrijfcapability vrij', async () => {
  const kv = memory(); let network = 0;
  const options = opts(async () => { network++; return reply({ ok: true }); });
  const { begin } = await stage(kv, options);
  const calls = kv.calls.length, requests = network;
  const readOnly = await voerTodayinWerk(kv, { action: 'upload-lookup', day: lease.day, jobId: lease.jobId }, options);
  assert.equal(readOnly.ok, true); assert.equal(readOnly.found, true); assert.equal(readOnly.state, 'ready');
  assert.equal('uploadId' in readOnly, false); assert.equal(JSON.stringify(readOnly).includes(begin.uploadId), false);
  for (const wrong of ['a-different-valid-lease', '', null]) {
    const denied = await voerTodayinWerk(kv, { action: 'upload-lookup', ...lease, lease: wrong }, options);
    assert.equal(denied.code, 'upload-forbidden');
    assert.equal(JSON.stringify(denied).includes(begin.uploadId), false);
    assert.equal('uploadId' in denied, false);
  }
  assert.equal(network, requests); assert.ok(kv.calls.slice(calls).every(a => a[0] === 'GET'));
});

test('herstel-ID met oude lease vernieuwt die lease niet en commit blijft runtime-fenced', async () => {
  const kv = memory(); let guardedAttempts = 0;
  const options = opts(async (_url, init) => {
    if (JSON.parse(init.body).action === 'heartbeat') return reply({ ok: true });
    guardedAttempts++; return reply({ ok: false, error: 'lease-lost' }, 409);
  });
  const { begin } = await stage(kv, options);
  const calls = kv.calls.length;
  const laterOptions = { ...options, nu: nu + 16 * 60000 };
  const lookup = await voerTodayinWerk(kv, { action: 'upload-lookup', ...lease }, laterOptions);
  assert.equal(lookup.uploadId, begin.uploadId); assert.equal(lookup.expiresAt, begin.expiresAt);
  assert.equal(guardedAttempts, 0); assert.ok(kv.calls.slice(calls).every(a => a[0] === 'GET'));
  const commit = await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: lookup.uploadId }, laterOptions);
  assert.equal(commit.ok, false); assert.equal(commit.reden, 'lease-lost'); assert.equal(guardedAttempts, 1);
});

test('lookup toont alleen resultaatmetadata en kan een eerdere commit nooit opnieuw uitvoeren', async () => {
  const kv = memory(); let publishes = 0;
  const privateValue = 'must-not-leak-private-value';
  const options = opts(async (_url, init) => {
    if (JSON.parse(init.body).action === 'heartbeat') return reply({ ok: true });
    publishes++;
    return reply({ ok: true, accepted: 1, lease: privateValue, credentials: privateValue,
      article: { id: 'a'.repeat(32), public: false, url: null, body: privateValue, token: privateValue } });
  });
  const { begin } = await stage(kv, options);
  await voerTodayinWerk(kv, { action: 'upload-commit', uploadId: begin.uploadId }, options);
  const calls = kv.calls.length;
  const lookup = await voerTodayinWerk(kv, { action: 'upload-lookup', day: lease.day, jobId: lease.jobId }, options);
  assert.equal(lookup.state, 'committed');
  assert.equal('uploadId' in lookup, false);
  assert.deepEqual(lookup.result, { ok: true, accepted: 1, article: { id: 'a'.repeat(32), public: false, url: null } });
  assert.equal(JSON.stringify(lookup).includes(privateValue), false);
  assert.equal(publishes, 1); assert.ok(kv.calls.slice(calls).every(a => a[0] === 'GET'));
});

test('ontbrekende of verlopen lookup geeft geen bewijs van mislukte publicatie en start geen nieuwe upload', async () => {
  const kv = memory(); let network = 0;
  const options = opts(async () => { network++; return reply({ ok: true }); });
  const missing = await voerTodayinWerk(kv, { action: 'upload-lookup', day: lease.day, jobId: lease.jobId }, options);
  assert.equal(missing.ok, true); assert.equal(missing.found, false); assert.equal(missing.state, 'missing');
  assert.equal(missing.day, lease.day); assert.equal(missing.jobId, lease.jobId);
  assert.equal(missing.code, 'upload-not-found'); assert.match(missing.bericht, /artikelreceipts/);
  assert.equal('verbonden' in missing, false); assert.equal('fout' in missing, false); assert.equal('uploadId' in missing, false);
  assert.equal(network, 0); assert.ok(kv.calls.every(a => a[0] === 'GET'));
  const { begin } = await stage(kv, options);
  const calls = kv.calls.length, requests = network;
  const expired = await voerTodayinWerk(kv, { action: 'upload-lookup', day: lease.day, jobId: lease.jobId }, { ...options, nu: Date.parse(begin.expiresAt) });
  assert.equal(expired.ok, true); assert.equal(expired.found, false); assert.equal(expired.state, 'expired');
  assert.equal(expired.code, 'upload-expired'); assert.match(expired.bericht, /bewijst geen mislukte publicatie/);
  assert.equal('verbonden' in expired, false); assert.equal('uploadId' in expired, false);
  kv.m.delete('mm:todayin:nacht:upload:' + begin.uploadId);
  const missingMeta = await voerTodayinWerk(kv, { action: 'upload-lookup', day: lease.day, jobId: lease.jobId }, options);
  assert.equal(missingMeta.ok, true); assert.equal(missingMeta.found, false); assert.equal(missingMeta.state, 'missing');
  assert.equal(missingMeta.code, 'upload-not-found'); assert.equal('verbonden' in missingMeta, false);
  assert.equal(network, requests); assert.ok(kv.calls.slice(calls).every(a => a[0] === 'GET'));
});

test('lookup weigert ongeldige dag, afwijkende opdracht of extra bevoegdheidsvelden vóór opslag of netwerk', async () => {
  const kv = memory(); let network = 0;
  const options = opts(async () => { network++; return reply({ ok: true }); });
  for (const o of [
    { day: 'geen-dag', jobId: lease.jobId },
    { day: '2026-02-31', jobId: '2026-02-31:new-york' },
    { day: '2026-12-04', jobId: lease.jobId },
    { day: lease.day, jobId: '' },
    { day: lease.day, jobId: lease.jobId + '\n' },
    { day: lease.day, jobId: lease.jobId, budget: 1 },
    { day: lease.day, jobId: lease.jobId, action: 'control' }
  ]) assert.equal((await voerTodayinWerk(kv, { ...o, action: o.action || 'upload-lookup' }, options)).ok, false);
  assert.equal(network, 0); assert.equal(kv.calls.length, 0);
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



test('bestaande finish-route verwerkt echte broncontrole zonder controle- of eigenaarsrechten toe te voegen', async () => {
 const checkEvidence={checkedAt:new Date(nu).toISOString(),sources:[{url:'https://example.invalid/a',checkedAt:new Date(nu).toISOString(),observation:'Een concrete geïsoleerde bronwaarneming voor deze test.'},{url:'https://example.invalid/b',checkedAt:new Date(nu).toISOString(),observation:'Een tweede geïsoleerde bronwaarneming voor deze test.'}],conclusion:'Geïsoleerde test zonder enige echte publicatie of broncontrole.'};let sent;
 const options=opts(async(_url,init)=>{sent=JSON.parse(init.body);return reply({ok:true,state:'no-change',accepted:0})});
 const result=await voerTodayinWerk(memory(),{action:'finish',...lease,status:'no-change',articleIds:[],checkEvidence},options);assert.equal(result.ok,true);assert.equal(sent.status,'no-change');assert.deepEqual(sent.checkEvidence,checkEvidence);
 const bad=await voerTodayinWerk(memory(),{action:'finish',...lease,status:'no-change',articleIds:[],checkEvidence,mode:'running'},options);assert.equal(bad.code,'worker-fields');
});

test('classificatiefouten blijven bruikbaar zonder broninhoud, geheimen of uploadbevoegdheid te lekken', async () => {
 const result=await voerTodayinWerk(memory(),{action:'publish',...lease,article},opts(async()=>reply({ok:false,error:'quality-gate',issues:['classification-edition-section','bad secret with spaces',{},'classification-review-required'],lease:'must-not-leak'},400)));
 assert.equal(result.reden,'quality-gate');assert.deepEqual(result.issues,['classification-edition-section','classification-review-required']);assert(!JSON.stringify(result).includes('must-not-leak'));
});
