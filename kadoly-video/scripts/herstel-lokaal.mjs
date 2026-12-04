// Alleen lokaal: geen upload, provider, rekening, wachtrij of publicatie.
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import ffmpegStatic from 'ffmpeg-static';
import { vervangAudio } from '../lib/audio.js';

const [video, stem, muziek, uit] = process.argv.slice(2);
if (!uit) throw new Error('Gebruik: node scripts/herstel-lokaal.mjs video.mp4 stem.mp3 muziek.mp3 hersteld.mp4');
if ([video, stem, muziek].some(p => resolve(p) === resolve(uit))) throw new Error('Kies een nieuw uitvoerbestand; bewaar de bronnen');
const map = await mkdtemp(join(tmpdir(), 'kadoly-audio-lokaal-'));
try {
  const resultaat = await vervangAudio(await readFile(video), { stem: await readFile(stem), muziek: await readFile(muziek) }, process.env.FFMPEG || ffmpegStatic, map);
  await writeFile(uit, resultaat.buffer, { flag: 'wx' });
  console.log(JSON.stringify({ ok: true, bytes: resultaat.buffer.length, audio: resultaat.audio }));
} finally { await rm(map, { recursive: true, force: true }).catch(() => {}); }
