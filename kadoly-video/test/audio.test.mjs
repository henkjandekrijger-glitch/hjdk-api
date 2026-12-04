import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { maakAudio, vervangAudio, controleerVideoAudio, bronBuffer } from '../lib/audio.js';
import { maakVideo } from '../lib/render.js';
import { maakHandler } from '../api/maak.js';
import { maakHandler as adHandler } from '../api/advideo.js';

const ffmpeg = process.env.FFMPEG || 'ffmpeg';
let map, stem, muziek, stil, laat, video, foto, oldSecret;
const run = args => execFileSync(ffmpeg, ['-nostdin', '-y', '-loglevel', 'error', ...args], { maxBuffer: 8 * 1024 * 1024 });
before(async () => {
  map = await mkdtemp(join(tmpdir(), 'kadoly-audio-test-'));
  const wav = async (naam, bron) => { const p = join(map, naam + '.wav'); run(['-f', 'lavfi', '-i', bron, '-c:a', 'pcm_s16le', p]); return readFile(p); };
  stem = await wav('stem', 'sine=frequency=440:sample_rate=44100:duration=2');
  muziek = await wav('muziek', 'sine=frequency=220:sample_rate=44100:duration=12');
  stil = await wav('stil', 'anullsrc=channel_layout=mono:sample_rate=44100:d=12');
  laat = await wav('laat', 'aevalsrc=if(gte(t\\,12.5)\\,0.2*sin(2*PI*440*t)\\,0):s=44100:d=13');
  const vp = join(map, 'stil.mp4');
  run(['-f', 'lavfi', '-i', 'color=c=navy:s=128x128:r=30:d=12', '-i', join(map, 'stil.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', '-t', '12', vp]);
  video = await readFile(vp);
  const fp = join(map, 'foto.jpg'); run(['-f', 'lavfi', '-i', 'color=c=green:s=100x100', '-frames:v', '1', fp]); foto = await readFile(fp);
  oldSecret = process.env.CRON_SECRET; process.env.CRON_SECRET = 'uitsluitend-lokale-test';
});
after(async () => { if (oldSecret === undefined) delete process.env.CRON_SECRET; else process.env.CRON_SECRET = oldSecret; await rm(map, { recursive: true, force: true }); });
const audio = () => ({ stem, muziek });
const req = body => ({ method: 'POST', headers: { host: 'beschermde-deployment.vercel.app', authorization: 'Bearer uitsluitend-lokale-test' }, body });
const res = () => ({ code: 0, body: null, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, send(b) { this.body = b; return this; } });
const id = 'n261203a', url = 'https://ga3huwvh2mwrwypu.public.blob.vercel-storage.com/kadoly/video/' + id + '.mp4';
const rij = () => ({ id, url, gemaakt: '2026-12-03T15:41:49.214Z', pids: ['oc_4251974369771521'], tekst: 'bestaande tekst', bytes: video.length });

test('ontbrekende, corrupte, stille en pas na 12s hoorbare bronnen worden geweigerd', async () => {
  for (const [a, patroon] of [[{}, /stem ontbreekt/], [{ stem }, /muziek ontbreekt/], [{ stem: stil, muziek }, /stem: geen hoorbaar/], [{ stem, muziek: stil }, /muziek: geen hoorbaar/], [{ stem: laat, muziek }, /stem: geen hoorbaar/], [{ stem, muziek: laat }, /muziek: geen hoorbaar/], [{ stem: Buffer.from('geen audio'), muziek }, /stem: geen leesbaar/], [{ stem, muziek: stem }, /muziek korter/]]) {
    await assert.rejects(maakAudio(a, ffmpeg, map), patroon);
  }
  assert.throws(() => bronBuffer('https://voorbeeld.test/audio.mp3', 'stem'), /geen URL/);
  assert.throws(() => bronBuffer(Buffer.alloc(3 * 1024 * 1024 + 1), 'stem'), /groter/);
});

test('stille eind-MP4 met aanwezige AAC-track wordt afgekeurd', async () => {
  await assert.rejects(controleerVideoAudio(join(map, 'stil.mp4'), ffmpeg), /eindvideo: geen hoorbaar/);
});

test('geluid vervangen behoudt videostream, duurt 12s en heeft hoorbare stem en muziek', async () => {
  const uit = await vervangAudio(video, audio(), ffmpeg, map);
  assert.ok(uit.audio.stem.peakDb > -60); assert.ok(uit.audio.muziek.peakDb > -60); assert.ok(uit.audio.eind.peakDb > -60);
  assert.ok(Math.abs(uit.audio.eind.seconden - 12) < 0.1);
  const fp = join(map, 'hersteld.mp4'); await writeFile(fp, uit.buffer);
  const hash = p => run(['-i', p, '-map', '0:v:0', '-c:v', 'copy', '-f', 'hash', '-hash', 'sha256', '-']).toString();
  assert.equal(hash(fp), hash(join(map, 'stil.mp4')));
});

test('volledige productrenderer gebruikt de mix in de eind-MP4', { timeout: 125000 }, async () => {
  const uit = await maakVideo({ fotos: [foto], regels: ['Kadoly audiocontrole'], audio: audio() }, ffmpeg);
  assert.ok(uit.buffer.length > 1000); assert.ok(uit.audio.eind.rmsDb > -60);
  assert.ok(Math.abs(uit.audio.eind.seconden - 12) < 0.1);
});

test('veel zachtere stembron blijft na afzonderlijke normalisatie boven de muziek', async () => {
  const zacht = join(map, 'zachte-stem.wav'); run(['-i', join(map, 'stem.wav'), '-af', 'volume=0.02', zacht]);
  const uit = await vervangAudio(video, { stem: await readFile(zacht), muziek }, ffmpeg, map);
  const mp4 = join(map, 'zachte-stem.mp4'); await writeFile(mp4, uit.buffer);
  const pcm = run(['-i', mp4, '-ss', '0.5', '-t', '1', '-ac', '1', '-ar', '44100', '-f', 's16le', '-']);
  const amplitude = hz => { let re = 0, im = 0; for (let i = 0; i < pcm.length / 2; i++) { const x = pcm.readInt16LE(i * 2), a = 2 * Math.PI * hz * i / 44100; re += x * Math.cos(a); im += x * Math.sin(a); } return Math.hypot(re, im); };
  assert.ok(amplitude(440) > 2 * amplitude(220), 'de afzonderlijk genormaliseerde stemtoon moet duidelijk boven de muziektoon blijven');
  assert.ok(Math.abs(uit.audio.eind.seconden - 12) < 0.1);
});

test('maak en advideo uploaden niets bij ontbrekende of stille audio', async () => {
  let uploads = 0;
  const upload = async () => { uploads++; throw new Error('mag niet worden aangeroepen'); };
  const h = maakHandler({ ffmpeg, upload, haalPlan: async () => ({ dag: '2026-12-03', plan: [{ id, fotos: ['https://onbereikbaar.test/foto.jpg'], regels: ['test'] }] }), lees: async () => ({ lijst: [], etag: null }) });
  const r = res(); await h({ method: 'GET', headers: { host: 'beschermde-deployment.vercel.app' } }, r);
  assert.equal(r.code, 422); assert.equal(r.body.ok, false); assert.match(r.body.fout[0].fout, /stem ontbreekt/);
  for (const a of [undefined, { stem: stil.toString('base64'), muziek: muziek.toString('base64') }]) {
    const r2 = res(), q = req({ audio: a }); q.url = '/api/advideo?id=test&p=oc_123456&r=test';
    await adHandler({ ffmpeg, upload })(q, r2); assert.equal(r2.code, 422);
  }
  assert.equal(uploads, 0);
});

test('herstel van bestaand ID gebruikt geen dagplan, behoudt origineel en recente andere rijen', async () => {
  let gelezen = 0, opgeslagen, etag, uploadPad;
  const eerste = rij(), ander = { id: 'later', url: 'later.mp4' };
  const h = maakHandler({ ffmpeg, haalPlan: async () => { throw new Error('herstel mag het dagplan niet lezen'); },
    lees: async () => ({ lijst: ++gelezen === 1 ? [eerste] : [{ ...eerste, notitie: 'nieuw sinds render' }, ander], etag: 'etag-' + gelezen }),
    haalVideo: async bron => { assert.equal(bron, url); return video; },
    vervangAudio: async () => ({ buffer: Buffer.from('getoetste-video'), audio: { eind: { peakDb: -3 } } }),
    upload: async (pad, _buf, options) => { uploadPad = pad; assert.notEqual(pad, 'kadoly/video/' + id + '.mp4'); assert.equal(options.allowOverwrite, true); return { url: 'https://blob.test/herstel.mp4' }; },
    bewaar: async (lijst, tag) => { opgeslagen = lijst; etag = tag; } });
  const r = res(); await h(req({ herstel: { id, stem: stem.toString('base64'), muziek: muziek.toString('base64') } }), r);
  assert.equal(r.code, 200); assert.equal(r.body.ok, true); assert.match(uploadPad, /n261203a-audio-[a-f0-9]{12}\.mp4$/);
  assert.equal(opgeslagen.length, 2); assert.deepEqual(opgeslagen[1], ander); assert.equal(opgeslagen[0].gemaakt, eerste.gemaakt); assert.equal(opgeslagen[0].notitie, 'nieuw sinds render');
  assert.equal(opgeslagen[0].audioHerstel.origineel, url); assert.equal(etag, 'etag-2');
});

test('onbekend of dubbel herstel-ID, veranderd doel en ETag-conflict worden niet blind opgeslagen', async () => {
  for (const soort of ['onbekend', 'dubbel', 'doel', 'etag']) {
    let reads = 0, writes = 0, uploads = 0;
    const h = maakHandler({ ffmpeg,
      lees: async () => { reads++; return { lijst: soort === 'onbekend' ? [] : soort === 'dubbel' ? [rij(), rij()] : [{ ...rij(), ...(soort === 'doel' && reads > 1 ? { url: 'inmiddels-vervangen.mp4' } : {}) }], etag: 'etag' }; },
      haalVideo: async () => video, vervangAudio: async () => ({ buffer: Buffer.from('uit'), audio: {} }),
      upload: async () => { uploads++; return { url: 'versie.mp4' }; },
      bewaar: async () => { writes++; throw Object.assign(new Error('race'), { name: 'BlobPreconditionFailedError' }); } });
    const r = res(); await h(req({ herstel: { id, stem: stem.toString('base64'), muziek: muziek.toString('base64') } }), r);
    assert.equal(r.code, soort === 'onbekend' ? 404 : 409); assert.equal(writes, soort === 'etag' ? 1 : 0); if (['onbekend', 'dubbel'].includes(soort)) assert.equal(uploads, 0);
  }
});

test('nieuwe POST vereist echte bearer-auth; spoofbare cron-UA is onvoldoende', async () => {
  const h = maakHandler({ lees: async () => { throw new Error('geen toegang tot data'); } });
  const q = req({ herstel: { id } }); q.headers.authorization = 'Bearer fout'; q.headers['user-agent'] = 'vercel-cron/1.0';
  const r = res(); await h(q, r); assert.equal(r.code, 403);
  delete process.env.CRON_SECRET;
  const r2 = res(); await h(req({ herstel: { id } }), r2); assert.equal(r2.code, 503);
  process.env.CRON_SECRET = 'uitsluitend-lokale-test';
});

test('expliciet bestaand create-ID geeft conflict; gewone cron slaat bestaande IDs over', async () => {
  const h = maakHandler({ haalPlan: async () => ({ plan: [{ id }] }), lees: async () => ({ lijst: [rij()], etag: 'etag' }), upload: async () => { throw new Error('niet uploaden'); } });
  const r = res(); await h(req({ id, audio: {} }), r); assert.equal(r.code, 409); assert.match(r.body.fout, /herstel/);
  const r2 = res(); await h({ method: 'GET', headers: { host: 'beschermd.vercel.app' } }, r2); assert.equal(r2.code, 200); assert.deepEqual(r2.body.gedaan, []);
});

test('create kan na een queue-CAS-conflict opnieuw zonder permanente Blob-blokkade', async () => {
  let lijst = [], writes = 0; const paden = [];
  const h = maakHandler({ haalPlan: async () => ({ plan: [{ id }] }), lees: async () => ({ lijst, etag: 'etag' }),
    maakVideo: async () => ({ buffer: Buffer.from('dezelfde-getoetste-video'), audio: { eind: { peakDb: -3 } } }),
    upload: async (pad, _buf, options) => { paden.push(pad); assert.equal(options.allowOverwrite, true); return { url: 'https://blob.test/' + pad }; },
    bewaar: async nieuw => { if (++writes === 1) throw Object.assign(new Error('race'), { name: 'BlobPreconditionFailedError' }); lijst = nieuw; } });
  const r1 = res(); await h(req({ id, audio: {} }), r1); assert.equal(r1.body.ok, false); assert.equal(lijst.length, 0);
  const r2 = res(); await h(req({ id, audio: {} }), r2); assert.equal(r2.body.ok, true); assert.equal(lijst.length, 1);
  assert.equal(paden[0], paden[1]); assert.match(paden[0], /-audio-[a-f0-9]{12}\.mp4$/);
});
