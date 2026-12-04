// Test nakijktaak (Henkjan 4 dec 2026: "Ik wil dat helemaal niet meer zien"): een taak die vastzit op een onzekere externe handeling
// krijgt vanzelf een nakijktaak; de uitvoerder van die nakijktaak (met geldige claim) meldt de uitkomst met bewijs en de taak loopt weer.
// Tegen een lokale Redis: KV_REDIS_URL=redis://127.0.0.1:6395 node scripts/test-nakijk.mjs
import assert from 'node:assert/strict';
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: alleen tegen een lokale Redis (KV_REDIS_URL=redis://127.0.0.1:...)'); process.exit(0); }
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const T = await import('../lib/taken.js'), L = await import('../lib/taaklease.js');
const nu = Date.now(), get = async id => JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', id]));
const old = { id: 'nk1tst', t: new Date(nu - 6e5).toISOString(), tekst: 'Zet de footer live op de sites', project: 'dashboard', status: 'wacht', bron: 'agent', door: '', bes: [], capabilities: [] };
await kv.raw(['HSET', 'mm:dash:taken', old.id, JSON.stringify(old)]);
const claimed = await L.claimTaak(kv, old, { ...old, door: 'claude-1' }, { nu, seconden: 60 }); assert.ok(claimed, 'eerste uitvoerder claimt');
assert.ok((await L.reserveerEffect(kv, claimed, { id: 'footer-release-v1' }, { nu: nu + 1000 })).uitvoeren);
await L.herstelTaak(kv, await get(old.id), { nu: nu + 61000, seconden: 60 });
assert.equal((await get(old.id)).effectOnzeker, true, 'na verlopen claim is de uitkomst onzeker');
const gemaakt = await T.nakijkTaken(kv, nu + 62000); assert.deepEqual(gemaakt, ['nk' + old.id], 'nakijktaak gemaakt');
assert.deepEqual(await T.nakijkTaken(kv, nu + 63000), [], 'niet dubbel');
const nk = await get('nk' + old.id); assert.equal(nk.controleert, old.id); assert.match(nk.tekst, /footer-release-v1/); assert.match(nk.tekst, /NIET opnieuw/);
const proof = { id: 'footer-release-v1', uitkomst: 'uitgevoerd', bewijs: { bron: 'https://example.test/footer', referentie: 'footer staat live sinds 19:05' } };
const zonder = await T.zetTaken(kv, { taakzet: { id: old.id, effectHerstel: proof } }, 'claude-2', nu + 64000); assert.equal(zonder.ok, false, 'zonder nakijkclaim mag het niet');
const nkClaim = await L.claimTaak(kv, nk, { ...nk, door: 'claude-2' }, { nu: nu + 65000, seconden: 600 }); assert.ok(nkClaim, 'uitvoerder claimt de nakijktaak');
const fout = await T.zetTaken(kv, { taakzet: { id: old.id, effectHerstel: proof, controle: { id: nk.id, pakT: 'verkeerd', fence: nkClaim.fence } } }, 'claude-2', nu + 66000); assert.equal(fout.ok, false, 'verkeerde claim wordt geweigerd');
const goed = await T.zetTaken(kv, { taakzet: { id: old.id, effectHerstel: proof, controle: { id: nk.id, pakT: nkClaim.pakT, fence: nkClaim.fence } } }, 'claude-2', nu + 67000);
assert.equal(goed.ok, true, 'met geldige nakijkclaim en bewijs mag het');
const vrij = await get(old.id); assert.equal(vrij.effectOnzeker, undefined, 'taak loopt weer');
const opnieuw = await L.claimTaak(kv, vrij, { ...vrij, door: 'claude-1' }, { nu: nu + 68000 }); assert.ok(opnieuw);
const r = await L.reserveerEffect(kv, opnieuw, { id: 'footer-release-v1' }, { nu: nu + 69000 }); assert.equal(r.uitvoeren, false, 'de handeling gebeurt niet dubbel');
console.log('ok: nakijktaak');
process.exit(0);
