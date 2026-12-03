import { timingSafeEqual } from 'node:crypto';

export function fout(status, bericht) { return Object.assign(new Error(bericht), { status }); }

export function leesPost(req) {
  // Nieuwe schrijfacties vereisen een echte bearer-secret, nooit alleen een user-agent.
  const secret = process.env.CRON_SECRET;
  if (!secret) throw fout(503, 'POST uitgeschakeld: CRON_SECRET is niet ingesteld');
  const verwacht = Buffer.from('Bearer ' + secret), echt = Buffer.from(String(req.headers.authorization || ''));
  if (echt.length !== verwacht.length || !timingSafeEqual(echt, verwacht)) throw fout(403, 'Geen toegang');
  let body = req.body;
  if (Buffer.isBuffer(body)) body = body.toString('utf8');
  if (typeof body === 'string') { if (Buffer.byteLength(body) > 4 * 1024 * 1024) throw fout(413, 'Aanvraag groter dan 4 MB'); try { body = JSON.parse(body); } catch { throw fout(400, 'Ongeldige JSON'); } }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw fout(400, 'JSON-object ontbreekt');
  if (Buffer.byteLength(JSON.stringify(body)) > 4 * 1024 * 1024) throw fout(413, 'Aanvraag groter dan 4 MB');
  return body;
}
