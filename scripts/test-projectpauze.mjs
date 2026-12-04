// Test project op pauze (Henkjan 4 dec 2026: "Named hoeft nu niets te gebeuren ik werk daar nog aan . Dus moet een soort pauze knop zijn op hnkjn.me of pauze status .")
// tegen een lokale Redis: KV_REDIS_URL=redis://127.0.0.1:6394 node scripts/test-projectpauze.mjs
import assert from 'node:assert/strict';
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: alleen tegen een lokale Redis (KV_REDIS_URL=redis://127.0.0.1:...)'); process.exit(0); }
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const T = await import('../lib/taken.js');
const nu = Date.now();
await (await import('../lib/dashboard.js')).zetDash(kv, { project: 'aisentme', naam: 'Named' }, 'test'); // bestaat in productie al
const a = await T.zetTaken(kv, { taak: { tekst: 'Controleer de Named-pagina', project: 'aisentme' } }, 'test', nu - 6e5); assert.ok(a.ok && a.taak);
const b = await T.zetTaken(kv, { taak: { tekst: 'Controleer de Kadoly-pagina', project: 'kadoly' } }, 'test', nu - 6e5); assert.ok(b.ok && b.taak);
const p = await T.zetTaken(kv, { projectpauze: { project: 'aisentme', aan: true, reden: 'Henkjan werkt er zelf aan' } }, 'Henkjan', nu - 3e5);
assert.ok(p.ok && p.projectpauze?.aan, 'pauze staat aan');
assert.ok((await T.leesPauze(kv)).aisentme, 'pauze staat in mm:dash:pauze');
const h = await T.zetTaken(kv, { taak: { tekst: 'Zet de Named-tekst live', project: 'aisentme', van: 'henkjan' } }, 'Henkjan', Date.now() + 6e4); assert.ok(h.ok && h.taak);
const proef = await T.pakProef(kv, 'chatgpt', nu), reden = id => proef.taken.find(x => x.id === id)?.reden || '';
assert.match(reden(a.taak), /pauze/, 'een agent-taak van een gepauzeerd project wordt niet gepakt');
assert.doesNotMatch(reden(b.taak), /pauze/, 'een ander project loopt door');
assert.doesNotMatch(reden(h.taak), /pauze/, 'wat Henkjan na de pauze zelf vraagt mag wel');
const u = await T.zetTaken(kv, { projectpauze: { project: 'aisentme', aan: false } }, 'Henkjan', nu + 1e3);
assert.ok(u.ok && !(await T.leesPauze(kv)).aisentme, 'Hervat haalt de pauze weg');
const proef2 = await T.pakProef(kv, 'chatgpt', nu + 2e3);
assert.doesNotMatch(proef2.taken.find(x => x.id === a.taak)?.reden || '', /pauze/, 'na Hervat wordt hij weer opgepakt');
console.log('ok: projectpauze');
process.exit(0);
