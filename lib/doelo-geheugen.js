// Compact, deduplicated learning evidence. No credentials, identity tracking, model calls or extra cron.
import { createHash } from 'node:crypto';

export const LEERBEWAAR = Object.freeze({ feitenDagen: 90, samenvattingDagen: 400, feitenPerProjectDag: 250, bytesPerFeit: 8192 });
const PREFIX = 'mm:doelo:leren:v1:', SOM = 'mm:doelo:lerensom:v1:';
const soorten = new Set(['afspraak','meting','dagplan','uitvoering','output','oordeel','voorspelling','keuze','ux','les','fout']);
const projectOk = s => typeof s === 'string' && /^[a-z][a-z0-9-]{0,29}$/.test(s);
const dagVan = now => new Date(now - 4 * 3600000).toISOString().slice(0, 10);
const gevoelig = /(?:password|wachtwoord|secret|authorization|cookie|csrf|^token$|access.?token|refresh.?token|api[-_]?key|^email$|^e-mail$|mailadres|telefoon|^phone$|^ip$|user[-_]?agent|device[-_]?id|ontvanger|^persoon$|^raw$|^html$)/i;
const queryOk = new Set(['vorm','project','op','w','dag','dagen','periode','site','format','id','doel']);

export function leerUrl(s) {
  try {
    const u = new URL(s); if (u.protocol !== 'https:' || u.username || u.password) return '';
    for (const k of [...u.searchParams.keys()]) if (!queryOk.has(k) || /@|(?:token|secret|bearer)/i.test(u.searchParams.get(k))) u.searchParams.delete(k);
    u.hash = ''; return u.href.slice(0, 500);
  } catch { return ''; }
}
function tekst(s, n = 600) {
  return String(s).replace(/[\u0000-\u001f]/g, ' ')
    .replace(/https?:\/\/[^\s<>"']+/g, x => leerUrl(x) || '[URL weggelaten]')
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, '[e-mailadres]')
    .replace(/\bBearer\s+[a-zA-Z0-9._~-]+/gi, 'Bearer [geheim]')
    .replace(/\beyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b/g, '[geheim]')
    .replace(/\b(?:sk-|gh[pousr]_)[a-zA-Z0-9_-]{10,}\b/g, '[geheim]')
    .trim().slice(0, n);
}
export function leerContext(x, depth = 0) {
  if (x == null || typeof x === 'boolean') return x ?? null;
  if (typeof x === 'number') return Number.isFinite(x) ? x : null;
  if (typeof x === 'string') return tekst(x);
  if (depth >= 4) return '[samengevat]';
  if (Array.isArray(x)) return x.slice(0, 24).map(v => leerContext(v, depth + 1));
  if (typeof x !== 'object') return null;
  const o = {};
  for (const k of Object.keys(x).sort().slice(0, 40)) if (!gevoelig.test(k) && !['__proto__','constructor','prototype'].includes(k)) o[tekst(k, 60)] = leerContext(x[k], depth + 1);
  return o;
}
export async function bewaarLeerfeit(kv, project, soort, data, wie = '', now = Date.now()) {
  if (!projectOk(project) || !soorten.has(soort) || !Number.isFinite(now)) return { ok: false, fout: 'Geldig project, leertype en tijd vereist.' };
  const dag = dagVan(now), context = leerContext(data);
  if (Buffer.byteLength(JSON.stringify(context)) > LEERBEWAAR.bytesPerFeit) return { ok: false, fout: 'Leerfeit te groot: bewaar een samenvatting en bronverwijzing.' };
  // Stable content hash excludes request time and actor: repeated reads/retries do not multiply evidence.
  const id = createHash('sha256').update(JSON.stringify({ project, soort, context })).digest('hex').slice(0, 24), key = PREFIX + project + ':' + dag;
  try {
    if (await kv.raw(['HGET', key, id])) return { ok: true, bestaand: true, id };
    const samengevat = Number(await kv.raw(['HLEN', key])) >= LEERBEWAAR.feitenPerProjectDag;
    const somKey = SOM + dag;
    if (!samengevat) {
      const item = { id, project, soort, context, wie: tekst(wie, 80), t: new Date(now).toISOString() };
      if (Number(await kv.raw(['HSETNX', key, id, JSON.stringify(item)])) !== 1) return { ok: true, bestaand: true, id };
      await kv.raw(['EXPIRE', key, LEERBEWAAR.feitenDagen * 86400]);
    }
    await kv.raw(['HINCRBY', somKey, project + '|' + soort + (samengevat ? '|samengevat' : ''), 1]);
    await kv.raw(['EXPIRE', somKey, LEERBEWAAR.samenvattingDagen * 86400]);
    return { ok: true, id, ...(samengevat ? { samengevat: true } : {}) };
  } catch { return { ok: false, fout: 'Leergeheugen tijdelijk niet bereikbaar; primaire projectgegevens blijven leidend.' }; }
}
export async function leesLeerfeiten(kv, project, dag, max = 30) {
  if (!projectOk(project) || !/^\d{4}-\d{2}-\d{2}$/.test(dag || '')) return { ok: false, fout: 'Project en dag vereist.' };
  const [a, b] = await Promise.all([kv.raw(['HGETALL', PREFIX + project + ':' + dag]), kv.raw(['HGETALL', SOM + dag])]);
  const entries = h => Array.isArray(h) ? Array.from({ length: Math.floor(h.length / 2) }, (_, i) => [h[i * 2], h[i * 2 + 1]]) : Object.entries(h || {});
  const feiten = entries(a).map(([, x]) => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch { return null; } }).filter(Boolean).sort((x, y) => y.t.localeCompare(x.t));
  return { ok: true, project, dag, totaal: feiten.length, feiten: feiten.slice(0, Math.max(1, Math.min(100, Number(max) || 30))), samenvatting: Object.fromEntries(entries(b).filter(([k]) => k.startsWith(project + '|'))), beleid: LEERBEWAAR };
}
