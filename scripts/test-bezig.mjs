// Test Bezig met harde voortgang en uitvoeringslessen (lib/bezig.js) tegen een lokale Redis:
// KV_REDIS_URL=redis://127.0.0.1:6393 node scripts/test-bezig.mjs
import assert from 'node:assert/strict';
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: alleen tegen een lokale Redis (KV_REDIS_URL=redis://127.0.0.1:...)'); process.exit(0); }
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const B = await import('../lib/bezig.js'), O = await import('../lib/output.js');
const nu = Date.now(), iso = t => new Date(t).toISOString();
const it = (id, taak, extra = {}) => ({ id, dag: iso(nu).slice(0, 10), wat: 'Actie ' + id, titel: 'Actie ' + id, intentie: 'meer aankopen', metriek: 'nu', richting: 'omhoog', drempel: 0, oordeel: '2026-12-21', t: iso(nu - 36e5), status: 'voorstel', taak, gestart: iso(nu - 36e5), les: { tekst: 'les' }, werkMinuten: 30, facilitair: ['clickmind'], ...extra });
await kv.set(O.OUT + 'kadoly', [it('aklaar', 'tklaar'), it('aweg', 'tweg0', { bezig: iso(nu - 30 * 36e5) }), it('abrow', 'tbrow'), it('avast', 'tvast'), it('akeuze', 'tkeuze')]);
await kv.raw(['SADD', O.OUT + 'idx', 'kadoly']);
const taak = (id, status, extra = {}) => ['HSET', 'mm:dash:taken', id, JSON.stringify({ id, t: iso(nu - 36e5), status, tekst: 'Voer OnO uit (voorstel gestart, startmoment bereikt): Actie', project: 'kadoly', door: '', ...extra })];
await kv.raw(taak('tklaar', 'klaar', { resultaat: 'Antwoord: gedaan', link: 'https://kadoly.com/x', klaarT: iso(nu - 6e5) }));
await kv.raw(taak('tbrow', 'wacht', { reden: 'Dit kan alleen in jouw ingelogde browser (Google Ads).', pakT: iso(nu - 3e6) }));
await kv.raw(taak('tvast', 'wacht', { reden: 'Merchant Center is vanuit deze uitvoerder niet bereikbaar.', pakT: iso(nu - 3e6) }));
await kv.raw(taak('tkeuze', 'wacht', { reden: 'De bundelgrens is €65; €69,95 vraagt Henkjans ja.', pakT: iso(nu - 3e6) }));

const r = await B.bezigNalopen(kv, nu);
assert.deepEqual(r.geleverd, ['kadoly/aklaar']);
assert.deepEqual(r.herstart, ['kadoly/aweg'], 'taak weg = opnieuw gestart');
const l = await kv.get(O.OUT + 'kadoly'), get = id => l.find(x => x.id === id);
assert.equal(get('aklaar').status, 'geregistreerd'); assert.equal(get('aklaar').link, 'https://kadoly.com/x'); assert.ok(get('aklaar').geleverd);
assert.ok(get('aweg').taak && get('aweg').taak !== 'tweg0', 'nieuwe starttaak');
const nieuw = JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', get('aweg').taak]));
assert.match(nieuw.tekst, /opnieuw: de vorige taak tweg0 viel stil/);
const soorten = Object.fromEntries(r.lessen.map(x => [x.soort, x.n]));
assert.equal(soorten.browser, 1); assert.equal(soorten.toegang, 1); assert.equal(soorten.keuze, 1);
// tweede ronde: zelfde stilgevallen actie niet binnen 24 uur opnieuw starten, klaar niet dubbel
const r2 = await B.bezigNalopen(kv, nu + 60000);
assert.equal(r2.herstart.length, 0); assert.equal(r2.geleverd.length, 0);
// elke nieuwe actie ziet vooraf waar vergelijkbare acties vastliepen
const st = await kv.get(B.UITVOERLESSEN);
assert.ok(st.lessen.length >= 3);
const risico = B.uitvoerRisico(st, 'Script in Google Ads vervangen in de ingelogde browser');
assert.ok(risico.some(x => x.soort === 'browser'));
const bo = await O.bouwtOpVan(kv, 'kadoly', { titel: 'Biedlijst', wat: 'Nieuwe biedlijst in Google Ads zetten via de browser', intentie: 'minder verlies' });
assert.ok(bo.uitvoering.some(x => x.soort === 'browser'), 'bouwtOp neemt uitvoeringslessen mee');
console.log('bezig ok', JSON.stringify({ geleverd: r.geleverd, herstart: r.herstart, lessen: r.lessen.map(x => x.soort + ':' + x.n) }));
process.exit(0);
