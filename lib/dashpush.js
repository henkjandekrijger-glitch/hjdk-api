// Telefoonmelding voor hnkjn.me (Henkjan 1 dec 2026: "Melding op je telefoon zodra iets klaar is of op jou wacht").
// Web push met de bestaande VAPID-route (lib/push.js, lege push); de service worker haalt daarna de tekst op via vorm=pushbericht.
// Abonnementen alleen via zijn eigen browsersessie (coachActie push, CSRF); geen nieuwe hnkjn.me-route: alles op /api/mm/dashboard?vorm=...
import { sendPush, vapid, geldigEndpoint, subHash } from './push.js';

const SUBS = 'mm:dash:push', BERICHT = 'mm:dash:pushberichten';
const kort = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);

export async function pushSleutel() { try { return (await vapid()).pub; } catch (e) { return ''; } }

export async function abonneer(kv, sub, nu = Date.now()) {
  const endpoint = sub && sub.endpoint;
  if (!geldigEndpoint(endpoint)) return { ok: false, fout: 'Dit toestel gaf geen geldig meldingsadres.' };
  await kv.raw(['HSET', SUBS, subHash(endpoint), JSON.stringify({ endpoint, t: new Date(nu).toISOString() })]);
  return { ok: true, bericht: 'Meldingen staan aan op dit toestel. Je krijgt er een zodra iets klaar is of op jou wacht.' };
}

export async function meld(kv, b, nu = Date.now()) {
  const item = { t: new Date(nu).toISOString(), titel: kort(b.titel, 60) || 'hnkjn.me', tekst: kort(b.tekst, 200), url: /^\/[^/]/.test(b.url || '') ? String(b.url).slice(0, 300) : '/dashboard' };
  await kv.raw(['LPUSH', BERICHT, JSON.stringify(item)]); await kv.raw(['LTRIM', BERICHT, '0', '19']);
  let h = []; try { h = (await kv.raw(['HGETALL', SUBS])) || []; } catch (e) {} if (!Array.isArray(h)) h = Object.entries(h).flat();
  let ok = 0;
  for (let i = 0; i + 1 < h.length; i += 2) {
    let s; try { s = JSON.parse(h[i + 1]); } catch (e) { continue; }
    const r = await sendPush(s.endpoint, 'mailto:meldingen@hnkjn.me');
    if (r.gone) await kv.raw(['HDEL', SUBS, h[i]]); else if (r.ok) ok++;
  }
  return { ok: true, verstuurd: ok };
}

export async function laatste(kv) {
  try { const x = await kv.raw(['LINDEX', BERICHT, '0']); return x ? JSON.parse(x) : null; } catch (e) { return null; }
}

export const SW = `self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>e.waitUntil(fetch('/api/mm/dashboard?vorm=pushbericht',{credentials:'same-origin',cache:'no-store'}).then(r=>r.json()).catch(()=>null).then(m=>self.registration.showNotification((m&&m.titel)||'hnkjn.me',{body:(m&&m.tekst)||'Er is iets klaar of het wacht op jou.',data:{url:(m&&m.url)||'/dashboard'},tag:'hnkjn'}))));
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'/dashboard';e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>{for(const c of l){if('navigate' in c){c.focus();return c.navigate(u)}}return self.clients.openWindow(u)}))});
`;

export const MANIFEST = { name: 'hnkjn.me', short_name: 'hnkjn', start_url: '/dashboard', display: 'standalone', background_color: '#ffffff', theme_color: '#000000' };
