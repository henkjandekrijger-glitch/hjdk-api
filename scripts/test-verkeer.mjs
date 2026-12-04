// Test verkeer per project en kanaal (lib/verkeer.js, Henkjan 4 dec 2026). Zuivere delen altijd; tellen en terugvullen alleen tegen een lokale Redis:
// KV_REDIS_URL=redis://127.0.0.1:6395 node scripts/test-verkeer.mjs
import assert from 'node:assert/strict';
import { kanaalVanNet, projectVanPagina, telCmds } from '../lib/verkeer.js';
const k = (n, z) => kanaalVanNet(n, z);
assert.equal(k('propeller'), 'propeller'); assert.equal(k('pinterest'), 'pinterest'); assert.equal(k('chatgpt.com'), 'ai'); assert.equal(k('ig'), 'instagram');
assert.equal(k('x', 'twitterhenkjan'), 'x'); assert.equal(k('mastodon'), 'mastodon'); assert.equal(k('gads'), 'gads'); assert.equal(k('google-shopping'), 'shopping');
assert.equal(k('lijst'), 'mail'); assert.equal(k('onbekend', '11366957'), 'onbekend'); assert.equal(k('onbekend', 'bluesky'), 'bluesky'); assert.equal(k('anders', 'threads-bio'), 'threads');
assert.equal(k('artikel'), 'site'); assert.equal(k('kadoly-gids'), 'site');
assert.equal(projectVanPagina('go.kadoly.com/o/abc'), 'kadoly'); assert.equal(projectVanPagina('https://kadoly.com/product/1?x=1'), 'kadoly');
assert.equal(projectVanPagina('taniakross.media/'), 'tk'); assert.equal(projectVanPagina('todayin.email/cur'), 'curacao'); assert.equal(projectVanPagina('whichtobuy.best/surgery/x'), 'chirurgie');
assert.equal(projectVanPagina('keuzehulp.best/x'), 'keuzehulpen'); assert.equal(projectVanPagina('stockingbooks.com/a'), 'content'); assert.equal(projectVanPagina(''), 'overig');
assert.equal(telCmds({ D: '2026-12-04', pg: 'kadoly.com', net: 'pinterest', nieuw: false, mens: 0 }).length, 0, 'herhaalde meting zonder mens telt niet');
const c = telCmds({ D: '2026-12-04', pg: 'kadoly.com', net: 'pinterest', nieuw: true, js: true, mens: 1, t: '2026-12-04T12:00:00Z' }).map(x => x.join(' '));
assert.ok(c.includes('HINCRBY mm:pk:2026-12-04 kadoly|pinterest|n 1') && c.includes('HINCRBY mm:pk:2026-12-04 kadoly|pinterest|m 1') && c.includes('HSET mm:pk:laatst kadoly|pinterest|m 2026-12-04T12:00:00Z'));
console.log('ok: verkeer zuiver');
if (!/127\.0\.0\.1|localhost/.test(String(process.env.KV_REDIS_URL || ''))) { console.log('overgeslagen: tellen tegen een lokale Redis'); process.exit(0); }
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const V = await import('../lib/verkeer.js'), nu = Date.parse('2026-12-04T16:00:00Z'), gister = '2026-12-03';
const rawp = [
  { ty: 'p', t: Date.parse('2026-12-03T10:00:00Z'), vid: 'a1', f: 'a', net: 'pinterest', zone: '-', pg: 'kadoly.com/x', mens: 0, vlag: {} },
  { ty: 'p', t: Date.parse('2026-12-03T10:00:05Z'), vid: 'a1', f: 'b', net: 'pinterest', zone: '-', pg: 'kadoly.com/x', mens: 1, vlag: { mens: 1 } },
  { ty: 'p', t: Date.parse('2026-12-03T11:00:00Z'), vid: 'a2', f: 'a', net: 'x', zone: 'twitter', pg: 'kadoly.com/y', mens: 0, vlag: { hl: 1 } }];
const raw = [{ ty: 'go', t: Date.parse('2026-12-03T12:00:00Z'), cid: 'c1', nieuw: true, net: 'mastodon', zone: 'mastodon', doel: 'https://nexy.now/a', ip: { dc: true } },
  { ty: 'go', t: Date.parse('2026-12-03T12:01:00Z'), cid: 'c2', nieuw: true, net: 'propeller', zone: '123', doel: 'https://www.amazon.com/dp/x', kop: { host: 'whichtobuy.best' } }];
const lees = async (soort, van) => ({ totaal: (soort === 'rawp' ? rawp : raw).length, rijen: van ? [] : (soort === 'rawp' ? rawp : raw).map(x => JSON.stringify(x)) });
const r = await V.terugvullen(kv, gister, { lees }); assert.equal(r.ok, true); assert.equal(r.bezoekers, 2);
for (const cmd of V.telCmds({ D: '2026-12-04', pg: 'kadoly.com/z', net: 'pinterest', nieuw: true, js: true, mens: 1, t: '2026-12-04T15:00:00Z' })) await kv.raw(cmd);
const s = await V.verkeerStand(kv, { nu, vers: true });
assert.deepEqual(s.p.kadoly.pinterest.slice(0, 6), [2, 2, 2, 0, 1, 1], 'pinterest: 2 bezoeken, 2 gemeten, 2 mensen, vandaag 1');
assert.equal(s.p.kadoly.pinterest[7], '2026-12-04T15:00:00.000Z'.replace('.000', '') === s.p.kadoly.pinterest[7] ? s.p.kadoly.pinterest[7] : '2026-12-04T15:00:00Z');
assert.deepEqual(s.p.kadoly.x.slice(0, 4), [1, 1, 0, 1], 'x: één bezoek, server');
assert.deepEqual(s.p.nexy.mastodon.slice(0, 4), [1, 0, 0, 1], 'mastodon via /go: bot');
assert.deepEqual(s.p.keuzehulpen.propeller.slice(0, 4), [1, 0, 0, 0], 'amazon-doel valt terug op de host');
// Uurtelling (Henkjan 4 dec 2026): de dag van de terugvulling is per uur opgebouwd, live tellingen tellen in hun eigen uur, en het startuur blijft de vroegste.
for (const cmd of V.telCmds({ D: '2026-12-04', pg: 'kadoly.com/z', net: 'pinterest', nieuw: true, js: true, mens: 1, t: '2026-12-04T15:30:00Z' })) await kv.raw(cmd);
const s2 = await V.verkeerStand(kv, { nu, vers: true });
assert.equal(s2.uur, '2026-12-04T16:00Z', 'dit uur');
assert.equal(s2.uurGemeten, '2026-12-03T00:00Z', 'de terugvulling zet het startuur op het begin van die dag');
assert.deepEqual(s2.u.kadoly.pinterest, [0, 0, 2, 2, 0], 'pinterest: 2 mensen en 2 bezoeken in 24 uur (live 15:00 en 15:30), niets in het lopende uur');
assert.equal(s2.h.kadoly.pinterest.length, 24); assert.equal(s2.h.kadoly.pinterest[22], 2, 'uur 15 telt 2 mensen');
const uur = async u => Object.fromEntries((((await kv.raw(['HGETALL', 'mm:pu:' + u])) || []).reduce((a, x, i, r) => (i % 2 ? a : a.concat([[x, r[i + 1]]])), [])));
assert.equal((await uur('2026-12-03T10'))['kadoly|pinterest|m'], '1', 'de terugvulling bouwt de uren van gisteren op: 10:00 een echte mens');
assert.equal((await uur('2026-12-03T11'))['kadoly|x|b'], '1', '11:00 een server op X');
assert.equal((await uur('2026-12-03T12'))['nexy|mastodon|b'], '1', '12:00 mastodon via /go is een bot');
assert.ok(Number(await kv.raw(['TTL', 'mm:pu:2026-12-03T10'])) > 0, 'uren verlopen vanzelf (72 uur)');
// Nu doen bij Activeer (Henkjan 4 dec 2026): één taak per kanaal en project, de tweede tik maakt er geen tweede van.
{
  const K = await import('../lib/kanalen-kaart.js'), E = await import('../lib/executive.js'), T = await import('../lib/taken.js');
  await kv.set(K.KAART_KEY, { t: '2026-12-04T20:00:00Z', k: [['threads', 'Threads', 'organisch', 1], ['pinterest-ads', 'Pinterest Ads', 'betaald', 1]], p: [{ id: 'kadoly', naam: 'Kadoly', c: { threads: ['o', 'Nog geen account', null, null], 'pinterest-ads': ['n', 'Uit tot betalen werkt', null, null] } }], nieuw: [] });
  const a1 = await E.coachActie(kv, { actie: 'activeer', project: 'kadoly', kanaal: 'threads' }, 'test', nu, { henkjan: true });
  assert.equal(a1.ok, true, JSON.stringify(a1)); assert.match(a1.bericht, /Threads voor Kadoly is gestart/);
  const a2 = await E.coachActie(kv, { actie: 'activeer', project: 'kadoly', kanaal: 'threads' }, 'test', nu, { henkjan: true });
  assert.match(a2.bericht, /wordt al opgepakt/, 'tweede tik maakt geen tweede taak');
  const lijst = (await T.leesTaken(kv, nu)).taken.filter(x => String(x.tekst).startsWith('Activeer Threads voor Kadoly'));
  assert.equal(lijst.length, 1); assert.equal(lijst[0].project, 'distributie'); assert.match(lijst[0].tekst, /meet na 7 dagen met Clickmind/);
  const a3 = await E.coachActie(kv, { actie: 'activeer', project: 'kadoly', kanaal: 'pinterest-ads' }, 'test', nu, { henkjan: true });
  assert.equal(a3.ok, true); assert.ok((await T.leesTaken(kv, nu)).taken.some(x => /^Activeer Pinterest Ads voor Kadoly/.test(x.tekst) && /hoogstens \$10 per dag/.test(x.tekst)), 'betaald krijgt de geldgrens mee');
  assert.equal((await E.coachActie(kv, { actie: 'activeer', project: 'kadoly', kanaal: 'bestaatniet' }, 'test', nu, { henkjan: true })).ok, false);
}
console.log('ok: verkeer tellen en terugvullen');
process.exit(0);
