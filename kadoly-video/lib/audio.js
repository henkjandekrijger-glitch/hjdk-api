// Geen stille succesroute: controleer beide bronnen én de gebruikte audio in de eind-MP4.
import { spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const AUDIO_DUUR = 12;
export const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
const RATE = 44100, KANALEN = 2, MIN_PEAK = 10 ** (-60 / 20);

export function bronBuffer(bron, naam) {
  if (!bron) throw new Error(naam + ' ontbreekt');
  let buf;
  if (Buffer.isBuffer(bron)) buf = bron;
  else if (typeof bron === 'string' && bron.length <= Math.ceil(MAX_AUDIO_BYTES / 3) * 4 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(bron)) buf = Buffer.from(bron, 'base64');
  else throw new Error(naam + ': verwacht een audiobestand als Buffer of base64, geen URL');
  if (!buf.length || buf.length > MAX_AUDIO_BYTES) throw new Error(naam + ': bestand leeg of groter dan 3 MB');
  return buf;
}

export function ffmpegRun(bin, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(bin, ['-nostdin', ...args]), uit = []; let err = '', bytes = 0, klaar = false;
    const stop = e => { if (klaar) return; klaar = true; clearTimeout(timer); p.kill('SIGKILL'); reject(e); };
    const timer = setTimeout(() => stop(new Error('ffmpeg: verwerking duurde langer dan 120 seconden')), 120000);
    p.stdout.on('data', d => { bytes += d.length; if (bytes > 3 * 1024 * 1024) return stop(new Error('ffmpeg: audio-uitvoer te groot')); uit.push(d); });
    p.stderr.on('data', d => { err = (err + d).slice(-6000); });
    p.on('error', () => stop(new Error('ffmpeg kon niet starten')));
    p.on('close', code => { if (klaar) return; klaar = true; clearTimeout(timer); if (code !== 0) reject(new Error('ffmpeg kon dit mediabestand niet verwerken')); else resolve({ pcm: Buffer.concat(uit), log: err }); });
  });
}

function meetPCM(pcm, naam) {
  const samples = Math.floor(pcm.length / 2), seconden = samples / (RATE * KANALEN);
  let peak = 0, som = 0;
  for (let i = 0; i < samples; i++) { const x = pcm.readInt16LE(i * 2) / 32768; peak = Math.max(peak, Math.abs(x)); som += x * x; }
  if (seconden < 0.1 || peak < MIN_PEAK) throw new Error(naam + ': geen hoorbaar geluid in de gebruikte 12 seconden (stil of onder -60 dBFS)');
  return { seconden: Math.round(seconden * 1000) / 1000, peakDb: Math.round(200 * Math.log10(peak)) / 10, rmsDb: Math.round(200 * Math.log10(Math.sqrt(som / samples))) / 10 };
}

async function decode(bestand, ffmpeg, duur = AUDIO_DUUR) {
  return ffmpegRun(ffmpeg, ['-loglevel', 'info', '-i', bestand, '-map', '0:a:0', '-vn', '-t', String(duur), '-ar', String(RATE), '-ac', String(KANALEN), '-c:a', 'pcm_s16le', '-f', 's16le', 'pipe:1']);
}

export async function maakAudio(audio, ffmpeg, map) {
  // Beide bronnen valideren voordat we foto's ophalen of beelden renderen.
  const stem = bronBuffer(audio?.stem, 'stem'), muziek = bronBuffer(audio?.muziek, 'muziek');
  const controle = {}, bestanden = {};
  for (const [naam, buf] of [['stem', stem], ['muziek', muziek]]) {
    const bron = join(map, naam + '.bron'); await writeFile(bron, buf);
    let pcm; try { ({ pcm } = await decode(bron, ffmpeg, naam === 'stem' ? AUDIO_DUUR + 0.1 : AUDIO_DUUR)); } catch { throw new Error(naam + ': geen leesbaar audiobestand'); }
    // Alleen het werkelijk gebruikte venster telt; geluid ná de video mag stilte niet goedkeuren.
    const gebruikt = pcm.subarray(0, AUDIO_DUUR * RATE * KANALEN * 2);
    controle[naam] = meetPCM(gebruikt, naam);
    if (naam === 'stem' && pcm.length / (RATE * KANALEN * 2) > AUDIO_DUUR + 0.05) throw new Error('stem langer dan 12 seconden; kort de tekst in');
    if (naam === 'muziek' && controle[naam].seconden < AUDIO_DUUR - 0.05) throw new Error('muziek korter dan 12 seconden');
    bestanden[naam] = join(map, naam + '.pcm'); await writeFile(bestanden[naam], gebruikt);
  }
  const bestand = join(map, 'mix.m4a');
  const input = p => ['-f', 's16le', '-ar', String(RATE), '-ac', String(KANALEN), '-i', p];
  await ffmpegRun(ffmpeg, ['-loglevel', 'error', '-y', ...input(bestanden.stem), ...input(bestanden.muziek), '-filter_complex',
    `[0:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,asetpts=N/SR/TB,apad,atrim=0:${AUDIO_DUUR},asplit[vo][key];[1:a]atrim=0:${AUDIO_DUUR},loudnorm=I=-25:TP=-6:LRA=7,aresample=44100,asetpts=N/SR/TB,afade=t=in:st=0:d=0.4,afade=t=out:st=11:d=1[m];[m][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[vo][md]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,asetpts=N/SR/TB,atrim=0:${AUDIO_DUUR}[out]`,
    '-map', '[out]', '-ar', String(RATE), '-ac', String(KANALEN), '-c:a', 'aac', '-b:a', '160k', '-t', String(AUDIO_DUUR), bestand]);
  return { bestand, controle };
}

export async function controleerVideoAudio(bestand, ffmpeg) {
  let decoded; try { decoded = await decode(bestand, ffmpeg, AUDIO_DUUR + 0.2); } catch { throw new Error('eindvideo: audiokanaal ontbreekt of is onleesbaar'); }
  const meting = meetPCM(decoded.pcm, 'eindvideo');
  if (Math.abs(meting.seconden - AUDIO_DUUR) > 0.1) throw new Error('eindvideo: audio moet 12 seconden duren');
  // Ook echt een videostream vereisen. Alleen een los audiobestand is geen gerepareerde video.
  const beeld = await ffmpegRun(ffmpeg, ['-loglevel', 'error', '-i', bestand, '-map', '0:v:0', '-c:v', 'copy', '-an', '-progress', 'pipe:1', '-f', 'null', '-']);
  const tijden = [...beeld.pcm.toString('utf8').matchAll(/out_time_us=(\d+)/g)];
  const beeldDuur = Number(tijden.at(-1)?.[1]) / 1e6;
  if (!Number.isFinite(beeldDuur) || Math.abs(beeldDuur - AUDIO_DUUR) > 0.2) throw new Error('eindvideo: beeld moet 12 seconden duren');
  return meting;
}

export async function vervangAudio(video, audio, ffmpeg, map) {
  const mix = await maakAudio(audio, ffmpeg, map), bron = join(map, 'bron.mp4'), uit = join(map, 'uit.mp4');
  await writeFile(bron, video);
  await ffmpegRun(ffmpeg, ['-loglevel', 'error', '-y', '-i', bron, '-i', mix.bestand, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'copy', '-t', String(AUDIO_DUUR), '-movflags', '+faststart', uit]);
  const eind = await controleerVideoAudio(uit, ffmpeg);
  return { buffer: await readFile(uit), audio: { ...mix.controle, eind } };
}
