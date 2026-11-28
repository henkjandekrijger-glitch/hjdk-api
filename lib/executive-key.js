import crypto from 'node:crypto';
export const COACH_KEY = 'mm:dash:coach';
export const vraagSleutel = q => crypto.createHash('sha256').update(JSON.stringify([q.kind || 'chat', q.project || q.id || '', q.taak || q.chat || '', q.vraag || q.tekst || ''])).digest('hex').slice(0, 20);
export const isGeparkeerd = (p,q) => !!p?.parkeer?.[typeof q === 'string' ? q : vraagSleutel(q)];
