// Zero Stupid Errors (lib/zse.js) tegen een lokale Redis:
// KV_REDIS_URL=redis://127.0.0.1:6397 node scripts/test-zse.mjs
import assert from 'node:assert/strict';
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: alleen tegen een lokale Redis (KV_REDIS_URL=redis://127.0.0.1:...)'); process.exit(0); }
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const Z = await import('../lib/zse.js');
const nu = Date.parse('2026-12-04T04:00:00Z'), url = 'https://example.com/a';
// Klacht van Henkjan wordt regel + kritieke bevinding; dezelfde klacht nog eens is idempotent.
let k = await Z.zetZse(kv, 'kadoly', { klacht: { tekst: 'Knop Bestel staat onder de vouw op mobiel', url, check: 'mobiel' } }, '', nu);
assert.equal(k.ok, true); assert.equal(k.nieuw, true);
let k2 = await Z.zetZse(kv, 'kadoly', { klacht: { tekst: 'Knop Bestel staat onder de vouw op mobiel', url, check: 'mobiel' } }, '', nu);
assert.equal(k2.voorval, k.voorval); assert.equal(k2.nieuw, false);
// Zelfde soort fout op een ander project raakt dezelfde regel (getallen en url tellen niet).
const b = await Z.registreer(kv, { project: 'sealed', check: 'mobiel', url: 'https://example.org/', bewijs: 'Knop Bestel staat onder de vouw op mobiel', door: 'controleur-a' }, nu);
assert.equal(b.regel, k.regel); assert.notEqual(b.voorval, k.voorval);
// Veel gelijktijdige verschillende bevindingen voor dezelfde check: geen enkele overschreven.
await Promise.all(Array.from({ length: 25 }, (_, i) => Z.registreer(kv, { project: 'demo', check: 'ux', url: 'https://example.com/p' + i, bewijs: 'Tekst overlapt variant ' + 'abcdefghijklmnopqrstuvwxy'[i], door: 'c' + i }, nu)));
assert.equal((await Z.openVoor(kv, 'demo', 'ux')).length, 25);
// Hertest: niet door melder of hersteller; wel door een ander, met bewijs.
await Z.zetZse(kv, 'sealed', { hersteld: { voorval: b.voorval, door: 'fixer' } }, '', nu + 1000);
assert.equal((await Z.hertest(kv, { voorval: b.voorval, door: 'controleur-a', status: 'ok', url, bewijs: 'Nu zichtbaar op 390px' }, nu + 2000)).ok, false);
assert.equal((await Z.hertest(kv, { voorval: b.voorval, door: 'fixer', status: 'ok', url, bewijs: 'Nu zichtbaar op 390px' }, nu + 2000)).ok, false);
// Gelijktijdige hertests: precies één sluit, de rest ziet 'al gesloten' (CAS).
const rs = await Promise.all(['x', 'y', 'z'].map(d => Z.hertest(kv, { voorval: b.voorval, door: d, status: 'ok', url, bewijs: 'Nu zichtbaar op 390px' }, nu + 3600e3)));
assert.equal(rs.filter(r => r.ok && r.gewijzigd).length, 1);
// Stand: echte tellingen, onbekend blijft onbekend.
const sense = { dag: '2026-12-04', kritiek: 1, fouten: 2, projecten: [{ project: 'kadoly', checks: [{ status: 'fout', t: 'x' }, ...Array(11).fill({ status: 'niet-getest' })] }, { project: 'dashboard', checks: Array(12).fill({ status: 'niet-getest' }) }] };
const browser = { getest: 3, verwacht: 6, kritiek: 0, fouten: 0, projecten: [{ project: 'kadoly', targets: 1, rows: [{ url, t: 'x', gesloten: [] }] }, { project: 'dashboard', targets: 1, rows: [{ url: 'https://hnkjn.me/', t: '' }] }] };
const z = await Z.leesZse(kv, sense, browser, ['kadoly', 'dashboard'], nu + 7200e3);
assert.equal(z.bewijsdekking.sensecheck, 4); assert.equal(z.bewijsdekking.browser, 50); assert.equal(z.bewijsdekking.totaal, Math.round(100 * 4 / 30));
assert.deepEqual(z.zonderEersteRun, ['dashboard']); assert.equal(z.eersteRun[1].domeinenZonderBewijs[0], 'https://hnkjn.me/');
assert.deepEqual(z.zonderSensecheck, ['dashboard']); assert.deepEqual(z.zonderBrowser, ['dashboard']); assert.equal(z.eersteRunGedekt, 1); assert.equal(z.eersteRunTotaal, 2);
// Project zonder eigen pagina: eerlijk 'geen pagina', geen browsergat en nooit gedekt zonder bewijs.
const zp = Z.zseBereken({ projecten: [] }, { projecten: [{ project: 'henri', targets: 0, rows: [] }] }, [], [], ['henri'], nu);
assert.deepEqual(zp.zonderPagina, ['henri']); assert.deepEqual(zp.zonderBrowser, []); assert.deepEqual(zp.zonderEersteRun, ['henri']);
assert.ok(Z.zseTekst(zp).includes('geen eigen pagina voor de browsercontrole: henri'));
assert.equal(z.oplostijdMetingen, 1); assert.ok(z.oplostijdMediaanUur > 0); assert.equal(z.geverifieerd30d, 1);
assert.equal(z.regelsMeerdereProjecten >= 1, true); assert.ok(Z.zseTekst(z).includes('ZERO STUPID ERRORS'));
// Terugkerende fout gaat weer open (regressie) en telt terug.
const again = await Z.registreer(kv, { project: 'sealed', check: 'mobiel', url: 'https://example.org/', bewijs: 'Knop Bestel staat onder de vouw op mobiel', door: 'controleur-c' }, nu + 7200e3);
assert.equal(again.voorval, b.voorval); assert.equal((await Z.openVoor(kv, 'sealed', 'mobiel'))[0].terug, 1);
const leeg = Z.zseBereken(null, null, [], [], ['a'], nu); assert.equal(leeg.bewijsdekking.totaal, null); assert.equal(leeg.oplostijdMediaanUur, null);
console.log('Zero Stupid Errors: regels, klachten, gelijktijdige bevindingen, onafhankelijke hertest, regressie en stand OK');
process.exit(0);
