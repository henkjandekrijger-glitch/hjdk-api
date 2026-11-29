import { PROJECTEN } from './dashboard.js';
import { openDashboardSessie, dashboardKeuzeOk } from './dashboard-session.js';
import { zetTaken } from './taken.js';

const HOST = 'hjdk-api-henq.vercel.app';
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const prefix = 'mm:dash:scherm:';

async function projecten(kv) {
  const ids = [...new Set([...PROJECTEN.map(p => p.id), ...await kv.raw(['SMEMBERS','mm:dash:lijst']) || []])];
  const rows = await Promise.all(ids.map(async id => {
    const p = {...PROJECTEN.find(p => p.id === id), ...await kv.get('mm:dash:' + id)};
    return p.archief ? null : {id, naam: p.naam || id, site: p.site || ''};
  }));
  return rows.filter(Boolean);
}

export function valideer(b) {
  if (!uuid.test(b.id) || typeof b.note !== 'string' || !b.note.trim() || b.note.trim().length > 400) return null;
  let url;
  try { url = new URL(b.url); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 1400) return null;
  url.hash = ''; url.search = '';
  if (typeof b.jpeg !== 'string' || b.jpeg.length > 1200000 || !/^data:image\/jpeg;base64,\/[9]j\/[A-Za-z0-9+/=]+$/.test(b.jpeg)) return null;
  const image = Buffer.from(b.jpeg.split(',')[1], 'base64');
  if (image.length < 64 || image.readUInt16BE(image.length - 2) !== 0xffd9) return null;
  return {id:b.id, note:b.note.trim(), project:b.project, url:url.href, jpeg:b.jpeg};
}

// Store the evidence, decision and ordinary queue item together, even if Chrome retries after a timeout.
export async function bewaarSchermtaak(kv, x, besluit, capture, takenKey, besluitenKey) {
  const script = `
    local old=redis.call('HGET',KEYS[1],'taak')
    if old then return old end
    if redis.call('HEXISTS',KEYS[2],ARGV[1])==1 or redis.call('HEXISTS',KEYS[3],ARGV[3])==1 then
      return redis.error_reply('task id collision')
    end
    redis.call('HSET',KEYS[2],ARGV[1],ARGV[2])
    redis.call('HSET',KEYS[3],ARGV[3],ARGV[4])
    redis.call('HSET',KEYS[1],'taak',ARGV[1],'jpeg',ARGV[5],'url',ARGV[6])
    return ARGV[1]`;
  const id = await kv.raw(['EVAL', script, 3, prefix + capture.id, takenKey, besluitenKey, x.id, JSON.stringify(x), besluit.id, JSON.stringify(besluit), capture.jpeg, capture.url]);
  return {ok:true, taak:id, status:'ontvangen'};
}

export async function schermRoute(req, res, kv, mode, url) {
  const origin = 'https://' + HOST;
  res.setHeader('cache-control','private, no-store');
  res.setHeader('x-content-type-options','nosniff');
  res.setHeader('x-robots-tag','noindex, nofollow');
  if (req.headers.host !== HOST || (req.headers['x-forwarded-host'] || HOST) !== HOST) return res.status(403).end();
  if (mode === 'koppel' && req.method === 'GET') {
    const s = await openDashboardSessie(kv,req,res);
    res.setHeader('content-type','text/html; charset=utf-8');
    return res.status(200).send('<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="scherm-sessie" content="'+s.csrf+'"><title>Smart Screen · hnkjn.me</title><main style="max-width:38rem;margin:12vh auto;padding:1rem;font:18px/1.5 system-ui"><h1>Smart Screen is verbonden</h1><p>Ga terug naar je selectie. Je kunt de taak nu versturen.</p></main></html>');
  }
  if (mode === 'projecten' && req.method === 'GET') return res.status(200).json({projecten:await projecten(kv)});
  if (mode === 'beeld' && req.method === 'GET' && uuid.test(url.searchParams.get('id'))) {
    const img = await kv.raw(['HGET',prefix+url.searchParams.get('id'),'jpeg']);
    if (!img) return res.status(404).end();
    res.setHeader('content-type','image/jpeg');
    return res.status(200).send(Buffer.from(img.split(',')[1],'base64'));
  }
  if (mode !== 'taak' || req.method !== 'POST') return res.status(405).end();
  const b = req.body;
  if (!b || typeof b !== 'object' || !(await dashboardKeuzeOk(kv,req,b))) return res.status(403).json({ok:false,fout:'Log opnieuw in op je dashboard.'});
  const cap = valideer(b);
  if (!cap || !(await projecten(kv)).some(p => p.id === cap.project)) return res.status(400).json({ok:false,fout:'Controleer project, opmerking en uitsnede.'});
  const link = origin + '/api/mm/dashboard?scherm=beeld&id=' + cap.id;
  const tekst = cap.note + ' | Uitsnede met markering: ' + link + ' | Pagina: ' + cap.url;
  const result = await zetTaken(kv,{taak:{tekst,project:cap.project}},'Henkjan',Date.now(),{henkjan:true,scherm:cap});
  return res.status(result.ok ? 200 : 400).json(result);
}
