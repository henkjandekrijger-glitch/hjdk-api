// Test RUST (Henkjan 4 dec 2026, koos "Rust doorvoeren"): hooguit 3 open taken per project, de rest op de plank; plek = de beste terug.
// KV_REDIS_URL=redis://127.0.0.1:6395 node scripts/test-focus.mjs
import assert from 'node:assert/strict';
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: alleen tegen een lokale Redis'); process.exit(0); }
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const T = await import('../lib/taken.js'), L = await import('../lib/taaklease.js');
const nu = Date.now(), get = async id => JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', id]));
const put = x => kv.raw(['HSET', 'mm:dash:taken', x.id, JSON.stringify({ project: 'kadoly', status: 'wacht', bron: 'agent', door: '', bes: [], capabilities: [], ...x })]);
await kv.raw(['HSET', 'mm:dash:acc', 'worker|chatgpt', JSON.stringify({ t: new Date(nu).toISOString(), status: 'ready', capabilities: ['dashboard'], capacity: 2 })]);
for (let i = 1; i <= 5; i++) await put({ id: 'a' + i, t: new Date(nu - (10 - i) * 6e4).toISOString(), tekst: 'Agentwerk ' + i });
await put({ id: 'h1', t: new Date(nu - 1e3).toISOString(), tekst: 'Wat Henkjan vroeg', bron: 'henkjan' });
await put({ id: 'r1', t: new Date(nu - 3 * 36e5).toISOString(), tekst: 'Kan niemand', capabilities: ['repo:henkjandekrijger-glitch/geheim'] });
await put({ id: 'g1', t: new Date(nu).toISOString(), tekst: 'Meting later', nietVoor: new Date(nu + 864e5).toISOString() });
await put({ id: 'ronde1', t: new Date(nu).toISOString(), tekst: 'Vaste ronde', rooster: 'kdp-calc' });
const r = await T.focusRonde(kv, nu);
const st = async id => (await get(id)).status;
assert.equal(await st('h1'), 'wacht', 'Henkjans eigen werk blijft');
assert.equal(await st('r1'), 'later'); assert.equal((await get('r1')).plankReden, 'toegang', 'werk dat niemand kan: op de plank met reden toegang');
assert.equal(await st('g1'), 'wacht', 'gepland blijft staan'); assert.equal(await st('ronde1'), 'wacht', 'vaste ronde blijft staan');
const open = ['a1','a2','a3','a4','a5','h1'].filter(async () => true);
const statussen = await Promise.all(['a1','a2','a3','a4','a5'].map(st));
assert.deepEqual(statussen, ['wacht','wacht','later','later','later'], 'oudste twee agenttaken plus Henkjan = 3 open');
assert.equal((await T.focusOpen(kv, nu)).kadoly, 3);
const pp = await T.pakProef(kv, 'chatgpt', nu); assert.ok(!pp.taken.some(x => x.id === 'a3' && x.reden === 'kan nu'), 'op de plank wordt niet gepakt');
// a1 klaar: plek voor de volgende
const a1 = await get('a1'); await kv.raw(['HSET', 'mm:dash:taken', 'a1', JSON.stringify({ ...a1, status: 'klaar', klaarT: new Date(nu).toISOString() })]);
await T.focusRonde(kv, nu + 1000);
assert.equal(await st('a3'), 'wacht', 'plek vrij: de volgende komt van de plank');
assert.equal(await st('a4'), 'later');
// hefboom: a5 hoort bij plek 1 in de rij; hij ruilt met het lagere werk dat open staat (a2), lopend werk blijft
await kv.raw(['SET', 'mm:hefboom:rij', JSON.stringify({ rij: [{ project: 'kadoly', ref: 'output:o5' }] })]);
await kv.raw(['SET', 'mm:dash:out:kadoly', JSON.stringify([{ id: 'o5', taak: 'a5' }])]);
await T.focusRonde(kv, nu + 2000);
assert.equal(await st('a5'), 'wacht', 'hoogste hefboom komt van de plank');
assert.equal(await st('a3'), 'later', 'het laagste open werk maakt plek'); assert.equal(await st('a2'), 'wacht');
assert.equal(await st('h1'), 'wacht', 'Henkjans werk blijft');
console.log('ok: focus', JSON.stringify(r.perProject));
process.exit(0);
