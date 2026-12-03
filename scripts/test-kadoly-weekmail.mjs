// Test wekelijkse cadeautipmail en deellink winactie (OnO xn6nm4, 3 dec 2026). Eigen lege Redis op poort 6393, geen netwerk, Resend opgevangen.
// node scripts/test-kadoly-weekmail.mjs
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
let srv = null;
if (!/127\.0\.0\.1|localhost/.test(process.env.KV_REDIS_URL || '')) {
  if (spawnSync('which', ['redis-server']).status !== 0) { console.log('overgeslagen: geen redis-server'); process.exit(0); }
  srv = spawn('redis-server', ['--port', '6393', '--save', '', '--appendonly', 'no'], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
  process.env.KV_REDIS_URL = 'redis://127.0.0.1:6393';
}
const mails = [];
globalThis.fetch = async (u, o = {}) => { u = String(u);
  if (u.startsWith('https://api.resend.com/emails')) { const b = JSON.parse(o.body); for (const m of [].concat(b)) mails.push(m); return { ok: true, status: 200, json: async () => ({ id: 'm' + mails.length }) }; }
  return { ok: false, status: 404, json: async () => ({}) }; };
process.env.RESEND_API_KEY = 'test';
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const MT = await import('../lib/modalmotor.js'), WM = await import('../lib/kadoly-weekmail.js'), W = await import('../lib/kadolywin.js');
let fout = 0; const ok = (naam, f) => Promise.resolve().then(f).then(() => console.log('ok   ' + naam), e => { fout++; console.log('FOUT ' + naam + ': ' + (e && e.message)); });
const cfg = await MT.project('kadoly'); await kv.set(cfg.klaarSleutel, 1);
const it = (id, t, p, extra = {}) => ({ id, t, p, vk: 0, fs: true, lt: 4, img: 'https://cdn.kadoly.com/' + id + '.jpg', mg: 8, vr: true, b: 'merk' + id, s: 'sieraden', ...extra });
const items = [it('a', 'Zilveren ketting met hartje', 24.95), it('b', 'Armband goudkleur', 19.95), it('c', 'Oorbellen parel', 14.95), it('d', 'Ring zilver', 29.95), it('e', 'Ketting duur', 49.95), it('f', 'Sieradendoos', 12, { s: 'wonen' }), it('g', 'Hanger traag', 9.95, { lt: 30 })];
await kv.set('hjdk:shop:cat', { items });

await ok('kiest 3 sieraden onder 30 euro met levertijd voor kerst', () => { const k = WM.kiesSieraden(items, {}, '2026-12-03'); assert.equal(k.length, 3); for (const i of k) { assert.ok(WM.totaal(i) <= 30); assert.ok(!['e', 'f', 'g'].includes(i.id)); } });
await ok('niet herhalen binnen 4 weken', () => { const k = WM.kiesSieraden(items, { a: '2026-12-01', b: '2026-12-01' }, '2026-12-03'); assert.equal(k, null, 'maar 2 over'); });
await ok('laatste besteldag: 23 dec in huis min levertijd plus marge', () => { assert.equal(WM.besteldag(4, 2026), '2026-12-16'); });
await ok('inhoud noemt prijs, besteldag, utm per onderwerp en deellink', () => { const h = WM.inhoud({ items: WM.kiesSieraden(items, {}, '2026-12-03'), v: 'w1', ref: 'abc1234', dag: '2026-12-03' });
  assert.ok(/€ \d+,\d\d/.test(h)); assert.ok(h.includes('Bestel uiterlijk')); assert.ok(h.includes('utm_source=weekmail') && h.includes('utm_content=w1')); assert.ok(h.includes('winactie?van=abc1234')); });

// abonnees: winactie, zegel, gids met de nieuwe belofte, gids met de oude belofte (krijgt niets), al gemaild deze week (krijgt niets)
const lid = async (id, extra) => { await kv.set('gk:nb:e:' + id, { email: id + '@voorbeeld.nl', actief: true, af: 'af' + id, freq: 'week', ...extra }); await kv.raw(['SADD', 'gk:nb:emails', id]); };
await lid('w1', { belofte: 'winactie', beloftes: ['winactie'], onderwerpen: ['sieraden', 'cadeautips'] });
await lid('z1', { belofte: 'spaarkaart', beloftes: ['spaarkaart'], onderwerpen: ['spaarkaart', 'cadeautips'] });
await lid('g1', { belofte: 'weekbrief', beloftes: ['weekbrief'], onderwerpen: ['keuzehulpen', 'cadeautips'], toestemming: 'Kadoly-nieuws: Je cadeautip van de week in je mailbox' });
await lid('g0', { belofte: 'weekbrief', beloftes: ['weekbrief'], onderwerpen: ['keuzehulpen', 'cadeautips'], toestemming: 'Nieuwe keuzehulpen in je mailbox' });
await lid('w2', { belofte: 'winactie', beloftes: ['winactie'], onderwerpen: ['sieraden'], laatsteMail: Date.now() - 2 * 864e5 });

const do3 = Date.parse('2026-12-03T12:00:00Z'), wo2 = Date.parse('2026-12-02T12:00:00Z');
await ok('niet vóór donderdag', async () => { const r = await MT._test.weekMail(cfg, ['w1'], { nu: wo2 }); assert.equal(r.verstuurd, 0); assert.match(r.reden, /donderdag/); });
await ok('donderdag: alleen wie de belofte kreeg en deze week nog niets kreeg', async () => { mails.length = 0; const r = await MT._test.weekMail(cfg, ['w1', 'z1', 'g1', 'g0', 'w2'], { nu: do3 });
  assert.equal(r.verstuurd, 3, JSON.stringify(r)); assert.deepEqual(mails.map(m => m.to[0]).sort(), ['g1@voorbeeld.nl', 'w1@voorbeeld.nl', 'z1@voorbeeld.nl']);
  const w = mails.find(m => m.to[0] === 'w1@voorbeeld.nl'), z = mails.find(m => m.to[0] === 'z1@voorbeeld.nl'); assert.ok(w.html.includes('winactie?van='), 'deellink voor winactie'); assert.ok(!z.html.includes('winactie?van='), 'geen deellink zonder winactie');
  assert.ok(Object.values(WM.ONDERWERPEN).some(o => w.subject.startsWith(o.split('{')[0])), 'onderwerp van Mailmind'); assert.ok(w.headers['List-Unsubscribe']); });
await ok('hooguit één per week: tweede ronde stuurt niets', async () => { mails.length = 0; const r = await MT._test.weekMail(cfg, ['w1', 'z1', 'g1'], { nu: do3 + 36e5 }); assert.equal(mails.length, 0); assert.equal(r.verstuurd, 0); });
await ok('Mailmind leert op aankopen: verkoop met utm_content telt bij het onderwerp', async () => { await kv.raw(['LPUSH', 'hjdk:verkoop:log', JSON.stringify({ bron: 'weekmail/email', content: 'w2' })]); await WM.ververs({ dagen: 2, haal: async () => ({ last_event: 'clicked' }) }); const s = await WM.stand(); assert.equal(s.onderwerpen.w2.koop, 1); });
await ok('deellink: doorgever ligt vast vóór de welkomstmail, extra kans telt', async () => { const ref = await W.refVoor(kv, 'w1@voorbeeld.nl'); const t = Date.parse('2026-12-03T12:00:00Z');
  assert.equal(await W.noteerDoor(kv, 'vriend@voorbeeld.nl', ref), true); assert.equal(await W.noteerDoor(kv, 'w1@voorbeeld.nl', ref), false, 'geen zelfverwijzing');
  await W.doeMee(kv, 'w1@voorbeeld.nl', t); await W.doeMee(kv, 'vriend@voorbeeld.nl', t); await W.doeMee(kv, 'vriend@voorbeeld.nl', t);
  assert.equal(Number(await kv.raw(['LLEN', 'kd:win:extra:' + W.trekking(t)])), 1, 'één extra kans, ontdubbeld'); });
await ok('welkomstmail winactie bevat de eigen deellink', async () => { const r = await MT.herwinVoorbeeld('kadoly', 'winactie'); assert.ok(r && r.html.includes('winactie?van=voorbeeld'), 'deellink in welkomstmail'); });
await ok('stand meldt geen lek na een verzonden ronde', async () => { const s = await WM.stand(); assert.ok(s.laatste && s.laatste.at, JSON.stringify(s.laatste)); assert.ok(!s.lek.some(l => /8 dagen/.test(l))); assert.ok(WM.standTekst(s).includes('CADEAUTIPMAIL')); });

if (srv) srv.kill(); await kv.raw(['QUIT']).catch(() => {});
console.log(fout ? fout + ' fout(en)' : 'alles goed'); process.exit(fout ? 1 : 0);
