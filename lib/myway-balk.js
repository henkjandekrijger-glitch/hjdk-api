// MyWay-balk bovenaan elke keuzehulp die nog een eigen opzet heeft (dienst-, beslis-, boek- en lokale gidsen, rekenhulpen).
// Henkjan 5 dec 2026: "Ja ik wil alle keuzehulpen vandaag omzetten naar deze paginas met my way chat erboven als centrale ingang en de paginas alss verkeers motor".
// Pagina's in de MyWay-opmaak (sjabloon met d.mw, gap-pagina met opt.mw) hebben de chat al bovenaan (class="mwk") en krijgen niets extra.
// Zelfde schakelaar als de opmaak: kv kh:mw:aan = 1, of ?mw=1 voor een voorbeeld; ?mw=0 zet hem uit.
const T = {
  nl: { ph: 'Vraag het MyWay', knop: 'Vraag', lang: 'nl' },
  en: { ph: 'Ask MyWay', knop: 'Ask', lang: 'en' },
  de: { ph: 'Frag MyWay', knop: 'Fragen', lang: 'de' } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h1Van = html => { const m = String(html).match(/<h1[^>]*>([\s\S]*?)<\/h1>/i); return m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 200) : ''; };

export function mywayBalk(html, { host = '', taal = 'nl', pad = '' } = {}) {
  const s = String(html || '');
  if (!/^\s*<!doctype html/i.test(s) || s.includes('class="mwk"') || s.includes('id="mw-balk"') || !/<body[^>]*>/i.test(s)) return s;
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(s) && /\/(api|admin|stand|overdracht)\b/.test(pad)) return s; // interne pagina's niet
  const t = T[taal] || T.en, slug = String(pad || '').replace(/^\/+|\/+$/g, '').slice(0, 80);
  const utm = 'utm_source=' + encodeURIComponent(host) + '&utm_medium=keuzehulp&utm_campaign=' + encodeURIComponent(slug || 'home');
  const vraag = h1Van(s);
  const css = '#mw-balk{all:initial;display:block;background:#fff;color:#000;border-bottom:1px solid #000;font:17px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif}'
    + '#mw-balk *{box-sizing:border-box;font:inherit;color:inherit}#mw-balk .mwb-in{display:flex;align-items:center;gap:12px;max-width:680px;margin:0 auto;padding:10px 16px}'
    + '#mw-balk .mwb-m{font-weight:800;font-size:21px;letter-spacing:-.02em;text-decoration:none;color:#000;flex:none}'
    + '#mw-balk form{display:flex;align-items:center;gap:6px;flex:1;min-width:0;border:2px solid #000;border-radius:999px;padding:3px 3px 3px 16px;margin:0;background:#fff}'
    + '#mw-balk input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:8px 0;color:#000}#mw-balk input::placeholder{color:#000;opacity:1}'
    + '#mw-balk button{flex:none;border:0;border-radius:999px;background:#000;color:#fff;font-weight:700;padding:8px 16px;cursor:pointer}';
  const balk = '<style>' + css + '</style><div id="mw-balk" role="search"><div class="mwb-in"><a class="mwb-m" href="https://myway.chat/' + (t.lang === 'en' ? 'en' : t.lang) + '?' + esc(utm) + '">MyWay</a>'
    + '<form action="https://myway.chat/" method="get"><input type="hidden" name="op" value="myway"><input type="hidden" name="utm_source" value="' + esc(host) + '"><input type="hidden" name="utm_medium" value="keuzehulp"><input type="hidden" name="utm_campaign" value="' + esc(slug || 'home') + '">'
    + '<input name="vraag" autocomplete="off" maxlength="300" placeholder="' + esc(t.ph) + '" aria-label="' + esc(t.ph) + '"' + (vraag ? ' data-vraag="' + esc(vraag) + '"' : '') + '><button>' + esc(t.knop) + '</button></form></div></div>';
  return s.replace(/<body([^>]*)>/i, m => m + balk);
}

// Haakt in op res.send van een handler: alleen hele HTML-pagina's krijgen de balk.
export function haakBalk(res, opt) {
  const send = res.send.bind(res);
  res.send = b => send(typeof b === 'string' ? mywayBalk(b, opt) : b);
  return res;
}

// Schakelaar: ?mw=1 aan, ?mw=0 uit, anders kv kh:mw:aan (een minuut onthouden per functie).
const C = { at: 0, v: false };
export async function mwAan(kv, q) {
  const w = q && q.get('mw'); if (w === '1') return true; if (w === '0') return false;
  if (Date.now() - C.at > 60000) { C.at = Date.now(); try { C.v = !!(await kv.get('kh:mw:aan')); } catch { } }
  return C.v;
}
