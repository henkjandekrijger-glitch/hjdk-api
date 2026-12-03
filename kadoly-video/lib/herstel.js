import { createHash } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { vervangAudio, bronBuffer } from './audio.js';
import { fout } from './verzoek.js';
import { BLOB_HOST } from './lijst.js';

const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
function vind(lijst, id) {
  const rijen = lijst.filter(r => r.id === id);
  if (!rijen.length) throw fout(404, 'Video-ID ontbreekt in de wachtrij');
  if (rijen.length !== 1) throw fout(409, 'Dubbel video-ID in de wachtrij; niet gewijzigd');
  return rijen[0];
}
async function haalVideo(url, id) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || u.hostname !== BLOB_HOST || u.username || u.password || u.search || u.hash || !new RegExp('^/kadoly/video/' + id + '(?:-audio-[a-f0-9]{12})?\\.mp4$').test(u.pathname)) throw fout(400, 'Bestaande video staat niet op de toegestane Kadoly-Blobroute');
  const r = await fetch(u, { redirect: 'error', signal: AbortSignal.timeout(20000), cache: 'no-store' });
  if (!r.ok || Number(r.headers.get('content-length')) > MAX_VIDEO_BYTES) throw fout(422, 'Bestaande video niet leesbaar of groter dan 20 MB');
  const delen = []; let bytes = 0;
  for await (const d of r.body) { bytes += d.length; if (bytes > MAX_VIDEO_BYTES) { await r.body.cancel().catch(() => {}); throw fout(413, 'Bestaande video groter dan 20 MB'); } delen.push(d); }
  return Buffer.concat(delen);
}

// Eén bestaand ID, onafhankelijk van het dagplan. Beeld en oorspronkelijke Blob blijven behouden.
export async function herstelVideo(verzoek, deps) {
  const { lees, bewaar, upload, ffmpeg } = deps;
  const id = verzoek?.id;
  if (typeof id !== 'string' || !/^[a-z0-9_]{1,40}$/.test(id)) throw fout(400, 'Ongeldig herstel-ID');
  const audio = { stem: bronBuffer(verzoek.stem, 'stem'), muziek: bronBuffer(verzoek.muziek, 'muziek') };
  const oud = vind((await lees()).lijst, id);
  const bron = await (deps.haalVideo || haalVideo)(oud.url, id);
  const map = await mkdtemp(join(tmpdir(), 'kv-herstel-'));
  let gemaakt;
  try { gemaakt = await (deps.vervangAudio || vervangAudio)(bron, audio, ffmpeg, map); }
  finally { await rm(map, { recursive: true, force: true }).catch(() => {}); }
  const hash = createHash('sha256').update(gemaakt.buffer).digest('hex').slice(0, 12);
  const b = await upload('kadoly/video/' + id + '-audio-' + hash + '.mp4', gemaakt.buffer, { access: 'public', contentType: 'video/mp4', addRandomSuffix: false, allowOverwrite: true });
  // Verse lijst en conditionele write: een gelijktijdige append/aanpassing mag niet verdwijnen.
  const stand = await lees(), huidig = vind(stand.lijst, id);
  if (huidig.url !== oud.url) throw fout(409, 'Video tijdens herstel gewijzigd; nieuwe versie bewaard maar wachtrij niet gewijzigd');
  const rij = { ...huidig, url: b.url, bytes: gemaakt.buffer.length, audioControle: gemaakt.audio,
    audioHerstel: { origineel: huidig.audioHerstel?.origineel || oud.url, bron: oud.url, hersteld: new Date().toISOString() } };
  await bewaar(stand.lijst.map(r => r.id === id ? rij : r), stand.etag);
  return { ok: true, id, url: b.url, origineel: rij.audioHerstel.origineel, audio: gemaakt.audio };
}
