// Test (Henkjan 4 dec 2026: "terugkoppeling werkt niet"): een taak die op Henkjan wacht kan klaar gemeld worden zonder claim; een lopende claim blijft beschermd.
// KV_REDIS_URL=redis://127.0.0.1:6395 node scripts/test-vrijklaar.mjs
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: alleen tegen een lokale Redis'); process.exit(0); }
import assert from 'node:assert/strict';
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const T = await import('../lib/taken.js'), L = await import('../lib/taaklease.js');
const nu = Date.now(), get = async id => JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', id]));
const x = { id: 'qbtest', t: new Date(nu - 6e5).toISOString(), tekst: 'Zet twee advertenties aan', project: 'kdp', status: 'wacht', bron: 'agent', door: '', bes: [], capabilities: [] };
await kv.raw(['HSET', 'mm:dash:taken', x.id, JSON.stringify(x)]);
const c = await L.claimTaak(kv, x, { ...x, door: 'claude-2' }, { nu, seconden: 600 }); assert.ok(c);
const v = await T.zetTaken(kv, { taakzet: { id: x.id, pakT: c.pakT, fence: c.fence, account: 'claude-2', vraag: 'Zet jij 2 advertenties aan?', advies: '1. Tik Nu doen', handeling: true, doel: 'Boeken: +$40 winst in december', bijJa: 'Advertenties lopen.' } }, 'claude-2', nu + 1000);
const na = await get(x.id); console.log('na vraag:', na.status, v.ok, v.fout || '');
const k = await T.zetTaken(kv, { taakzet: { id: x.id, klaar: true, resultaat: 'Beide campagnes staan aan, gecontroleerd in Amazon Ads.' } }, 'chat', nu + 2000);
console.log('klaar zonder claim:', k.ok, k.fout || '', (await get(x.id)).status, (await get(x.id)).klaarVia);
assert.equal((await get(x.id)).status, 'klaar');
const y = { id: 'bztest', t: new Date(nu).toISOString(), tekst: 'Iets', project: 'kdp', status: 'wacht', bron: 'agent', door: '', bes: [], capabilities: [] };
await kv.raw(['HSET', 'mm:dash:taken', y.id, JSON.stringify(y)]);
await L.claimTaak(kv, y, { ...y, door: 'claude-2' }, { nu, seconden: 600 });
const z = await T.zetTaken(kv, { taakzet: { id: y.id, klaar: true, resultaat: 'zonder claim proberen af te ronden' } }, 'chat', nu + 3000);
assert.equal(z.ok, false, 'lopende claim blijft beschermd'); console.log('lopende claim beschermd: ok');
process.exit(0);
