// Maakt de video's van vannacht (17 nov 2026, Henkjan: "moet hele NL dag ... al via clickmind en lerend wat het doet" en "Zet dit door").
// Plan (welke producten, regels, teksten) komt uit de shop: keuzehulp.best/api/shop?op=videoplan (hjdk-api, lib/kadolyvideoplan.js).
// Elke video gaat naar Vercel Blob (openbaar, vaste naam); kadoly/lijst.json houdt de wachtrij bij die de dagtaak social plant.
import ffmpeg from 'ffmpeg-static';
import { put } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { maakVideo } from '../lib/render.js';
import { leesLijstStand, bewaarLijst } from '../lib/lijst.js';
import { herstelVideo } from '../lib/herstel.js';
import { leesPost, fout } from '../lib/verzoek.js';

const PLAN = 'https://keuzehulp.best/api/shop?op=videoplan';

export function maakHandler(overrides = {}) {
 const deps = { ffmpeg, upload: put, lees: leesLijstStand, bewaar: bewaarLijst, maakVideo, herstelVideo,
   haalPlan: async () => { const r = await fetch(PLAN, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('Videoplan niet leesbaar'); return r.json(); }, ...overrides };
 return async function handler(req, res) {
  try {
  if (!['GET', 'POST'].includes(req.method || 'GET')) return res.status(405).json({ ok: false, fout: 'Gebruik GET of POST' });
  const body = req.method === 'POST' ? leesPost(req) : null;
  const t0 = Date.now(), ua = String(req.headers['user-agent'] || ''), host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0];
  const cron = /vercel-cron/i.test(ua) || (process.env.CRON_SECRET && req.headers.authorization === 'Bearer ' + process.env.CRON_SECRET);
  // de vaste projectnaam is openbaar; renderen mag alleen via de cron of via een (beschermde) deployment-URL
  if (!cron && /^kadoly-video(-henq)?\.vercel\.app$/i.test(host)) return res.status(404).send('Niet gevonden');
  if (body?.herstel) return res.status(200).json(await deps.herstelVideo(body.herstel, deps));
  if (body && (typeof body.id !== 'string' || !/^[a-z0-9_]{1,40}$/.test(body.id))) throw fout(400, 'POST vereist één id met audio, of herstel');
  const pj = await deps.haalPlan();
  let lijst = (await deps.lees()).lijst;
  const al = new Set(lijst.map(v => v.id)), gedaan = [], fouten = [];
  if (body && al.has(body.id)) throw fout(409, 'Video-ID bestaat al; gebruik expliciet herstel');
  const plan = body ? (pj.plan || []).filter(v => v.id === body.id) : (pj.plan || []);
  if (body && plan.length !== 1) throw fout(404, 'Video-ID ontbreekt of is dubbel in het huidige dagplan');
  for (const v of plan) {
    if (al.has(v.id)) continue;
    if (Date.now() - t0 > 200000) break; // ruim binnen 300 s; de tweede cron maakt de rest af
    try {
      const { buffer: buf, audio } = await deps.maakVideo(body ? { ...v, audio: body.audio } : v, deps.ffmpeg);
      // Inhoudsversie maakt opnieuw proberen na een queue-conflict veilig; geen bestaande andere media overschrijven.
      const hash = createHash('sha256').update(buf).digest('hex').slice(0, 12);
      const b = await deps.upload('kadoly/video/' + v.id + '-audio-' + hash + '.mp4', buf, { access: 'public', contentType: 'video/mp4', addRandomSuffix: false, allowOverwrite: true });
      const rij = { id: v.id, soort: v.soort, haak: v.haak || v.soort, variantVan: v.variantVan || undefined, onderwerp: v.onderwerp || undefined, url: b.url, pids: v.pids, tekst: v.tekst, tiktok_tekst: v.tiktok_tekst, gemaakt: new Date().toISOString(), bytes: buf.length, audioControle: audio };
      const stand = await deps.lees();
      if (stand.lijst.some(r => r.id === v.id)) throw fout(409, 'Video-ID is tijdens renderen toegevoegd; wachtrij niet gewijzigd');
      lijst = [...stand.lijst, rij]; await deps.bewaar(lijst, stand.etag);
      al.add(v.id); gedaan.push({ id: v.id, url: b.url, seconden: Math.round((Date.now() - t0) / 1000), audio });
    } catch (e) { fouten.push({ id: v.id, fout: String(e.message || e).slice(0, 400) }); }
  }
  return res.status(fouten.length && !gedaan.length ? 422 : 200).json({ ok: fouten.length === 0, dag: pj.dag, gepland: plan.length, gedaan, fout: fouten, inLijst: lijst.length });
  } catch (e) { return res.status(e.status || (e.name === 'BlobPreconditionFailedError' ? 409 : 422)).json({ ok: false, fout: e.name === 'BlobPreconditionFailedError' ? 'Wachtrij gelijktijdig gewijzigd; niets overschreven, probeer gericht opnieuw' : String(e.message || e).slice(0, 400) }); }
 };
}
export default maakHandler();
