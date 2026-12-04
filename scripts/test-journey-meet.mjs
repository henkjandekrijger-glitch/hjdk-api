// Test dagcohort-meting (OnO t5qmi7): KV_REDIS_URL=redis://127.0.0.1:<poort> node scripts/test-journey-meet.mjs
import assert from 'node:assert/strict';
import { kv } from '../lib/db.js';
import { jrMeld, jrSluit, jrStand, jrCohorten, kanaalVan, apparaatVan, telRecords, leesRec, schrijfRec } from '../lib/journey-meet.js';
import { JR_JS } from '../lib/journey-client.js';
import { journeyRead } from '../lib/journey-learning.js';

assert.ok(process.env.KV_REDIS_URL, 'KV_REDIS_URL naar een lokale Redis');
const nu0 = Date.parse('2026-12-04T10:00:00Z'), DAG = 86400000;
const mens = { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', 'accept-language': 'nl-NL', 'x-forwarded-for': '203.0.113.7' };
const botUa = { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'accept-language': 'nl' };
const ev = { nt: 4, nk: 0, nw: 3, mm: 0, vis: 5000, nu: 0, mtp: 5, lg0: 0, ua: mens['user-agent'], wd: 0 };
const stil = { nt: 0, nk: 0, nw: 0, mm: 0, vis: 800, nu: 0, mtp: 5, lg0: 0, ua: mens['user-agent'], wd: 0 };
const hex = n => n.toString(16).padStart(16, '0');
const b = (p, v, d, s, extra = {}) => ({ p, h: p === 'keuzehulpen' ? 'keuzehulp.best' : p === 'kadoly' ? 'kadoly.com' : 'taniakross.media', v: hex(v), d, s, c: ev, ...extra });
await kv.raw(['FLUSHDB']);

// pure functies
assert.equal(kanaalVan({ mc: 1 }), 'betaald'); assert.equal(kanaalVan({ r: 'www.google.nl' }), 'organisch'); assert.equal(kanaalVan({ um: 'email' }), 'mail');
assert.equal(kanaalVan({ r: 'l.facebook.com' }), 'social'); assert.equal(kanaalVan({}), 'direct'); assert.equal(kanaalVan({ r: 'blog.example' }), 'overig');
assert.equal(apparaatVan(mens['user-agent']), 'mobiel'); assert.equal(apparaatVan('Mozilla/5.0 (iPad; CPU OS 17_0)'), 'tablet'); assert.equal(apparaatVan('Mozilla/5.0 (X11; Linux x86_64) Chrome/120'), 'desktop');
assert.deepEqual(leesRec(schrijfRec({ m: 85, k: 'betaald', a: 'mobiel', i: 0, s: 1, r: null, z: 3 })), { m: 85, k: 'betaald', a: 'mobiel', i: 0, s: 1, r: null, z: 3 });

// cohort van 4 dec: A doet alles en komt terug; B stopt bij start; C leest alleen; D = bot; E = test; F = bezoeker zonder gedragsbewijs; G klikt direct naar de winkel zonder vraag
const D0 = '2026-11-27';
let nu = Date.parse(D0 + 'T10:00:00Z');
const me = async (x, tijd = nu, hdr = mens) => jrMeld(kv, x, { headers: hdr }, tijd);
assert.equal((await me(b('keuzehulpen', 1, D0, 'a', { r: 'www.google.com' }))).nieuw, true);
for (const s of ['m', 'i', 's', 'r']) assert.equal((await me(b('keuzehulpen', 1, D0, s))).ok, true);
await me(b('keuzehulpen', 1, D0, 'p'), Date.parse('2026-12-01T09:00:00Z')); // terug op dag 4
await me(b('keuzehulpen', 2, D0, 'a')); for (const s of ['m', 'i', 's']) await me(b('keuzehulpen', 2, D0, s));
await me(b('keuzehulpen', 3, D0, 'a')); await me(b('keuzehulpen', 3, D0, 'm')); await me(b('keuzehulpen', 3, D0, 'i'));
assert.equal((await me(b('keuzehulpen', 4, D0, 'a'), nu, botUa)).genegeerd, 'bot');
assert.equal((await me(b('keuzehulpen', 5, D0, 'a', { t: 1 }))).genegeerd, 'test');
await me(b('keuzehulpen', 6, D0, 'a', { c: stil })); await me({ ...b('keuzehulpen', 6, D0, 'i'), c: stil });
await me(b('keuzehulpen', 7, D0, 'a')); await me(b('keuzehulpen', 7, D0, 'm')); await me(b('keuzehulpen', 7, D0, 'i')); await me(b('keuzehulpen', 7, D0, 'r')); // winkelklik zonder vraag: niet in resultaat
assert.equal((await me(b('keuzehulpen', 8, D0, 's'))).genegeerd, 'geen aankomst bekend'); // geen aankomst, geen cohort
assert.equal((await me({ ...b('keuzehulpen', 9, D0, 'a'), h: 'evil.example' })).ok, false); // host hoort niet bij project
assert.equal((await me({ ...b('keuzehulpen', 9, '2026-11-01', 'a') })).genegeerd, 'buiten venster');

const x = await jrCohorten(kv, 'keuzehulpen', D0, nu);
const alle = x.cohorten[0].telling;
assert.deepEqual(alle, { aankomst: 4, interesse: 4, start: 2, resultaat: 1, terug: 1 }, JSON.stringify(alle)); // 1,2,3,7 zijn mens; 6 onbewezen
assert.equal(x.onbewezen, 1); assert.equal(x.uit.bot, 1); assert.equal(x.uit.test, 1);
assert.ok(x.cohorten[0].cohort.bewijs.includes('1 bezoekers onder 60'));

// nog niet gesloten op dag 6, wel op dag 7
let r = await jrSluit(kv, Date.parse('2026-12-03T05:00:00Z'), { projecten: null }); assert.equal(r.gesloten.length, 0);
const stand = await jrStand(kv, Date.parse('2026-12-03T05:00:00Z'), 'keuzehulpen');
assert.equal(stand.projecten[0].dagen[0].status, 'loopt');
r = await jrSluit(kv, Date.parse('2026-12-04T05:11:00Z'));
assert.equal(r.gesloten.length, 1, JSON.stringify(r)); assert.equal(r.gesloten[0].gemeld[0].ok, true, JSON.stringify(r.gesloten[0].gemeld));
r = await jrSluit(kv, Date.parse('2026-12-04T05:11:00Z')); assert.equal(r.gesloten.length, 0, 'idempotent');

// het gesloten cohort staat in journeyRead als echt cohort (alle/alle/7)
const stub = { projecten: [{ id: 'keuzehulpen', naam: 'Keuzehulpen', site: 'https://keuzehulp.best/' }, { id: 'kadoly', naam: 'Kadoly', site: 'https://gids.kadoly.com/' }, { id: 'tk', naam: 'tk', site: 'https://taniakross.media/' }, { id: 'kdp', naam: 'KDP' }, { id: 'wam', naam: 'WAM' }] };
const j = await journeyRead(kv, stub, Date.parse('2026-12-04T06:00:00Z'), { vers: true });
const kh = j.projecten.find(p => p.project === 'keuzehulpen');
assert.equal(kh.compleet, true); assert.equal(kh.cohort.dag, D0); assert.equal(kh.cohort.telling.aankomst, 4); assert.equal(kh.conversie, 25);
assert.ok(kh.meting && kh.meting.route);
assert.deepEqual(j.bouw.controle.sort(), ['kdp', 'wam']); assert.equal(j.compleet, 1);

// kadoly: alleen aankomst op de zegelpagina, terug op elke pagina; aanmelding via Google impliceert start (client stuurt s en r)
const K0 = '2026-11-28'; nu = Date.parse(K0 + 'T12:00:00Z');
await me(b('kadoly', 21, K0, 'a', { u: { pd: 1 } })); await me(b('kadoly', 21, K0, 'm')); for (const s of ['i', 's', 'r']) await me(b('kadoly', 21, K0, s));
await me(b('kadoly', 22, K0, 'p')); // p zonder aankomst = genegeerd
const kx = await jrCohorten(kv, 'kadoly', K0, nu); assert.deepEqual(kx.cohorten[0].telling, { aankomst: 1, interesse: 1, start: 1, resultaat: 1, terug: 0 });

// tk: werkt zodra de meetregel er staat
const T0 = '2026-11-28'; await me(b('tk', 31, T0, 'a')); await me(b('tk', 31, T0, 'm'));
assert.equal((await jrCohorten(kv, 'tk', T0, nu)).cohorten[0].telling.aankomst, 1);
assert.equal(telRecords([{ m: 59 }, { m: 60, i: null, z: 1 }]).telling.aankomst, 1);

// clientcode: geldig JavaScript, eerste-partij, geen cookies
new Function(JR_JS); assert.ok(!/document\.cookie/.test(JR_JS)); assert.ok(/globalPrivacyControl/.test(JR_JS)); assert.ok(/localStorage/.test(JR_JS));
console.log('Journey Meet: cohorten, nesting, bots/tests/onbewezen, sluiten, journeyRead, controlegroep OK');
process.exit(0);
