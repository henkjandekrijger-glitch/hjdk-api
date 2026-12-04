// Wekelijkse cadeautipmail Kadoly (OnO xn6nm4, 3 dec 2026; Henkjan startte het voorstel zelf met Start):
// "Elke week één mail met 3 sieraden onder 30 euro en de laatste besteldag voor kerst; Mailmind kiest onderwerp en leert op kliks en aankopen.
//  De lijst kreeg cadeautips beloofd, hooguit één mail per week. Geen extra advertentiegeld."
// Werking: de dagronde van de lerende motor (lib/modalmotor.js dagRonde, vanuit de bestaande Kadoly-nieuwsronde) stuurt vanaf donderdag (NL)
// één keer per week per adres deze mail aan wie de belofte "cadeautip van de week" kreeg (winactie, zegels, of een aanmelding met die belofte in de
// toestemming). magMailen bewaakt hooguit één mail per week over alle Kadoly-mail heen; de vrijdagse nieuwsmail slaat die week dan over.
// Mailmind (stroom kadoly-week) kiest het onderwerp met Thompson sampling en leert van Resend (klik = 1, geopend = 0,3) en van aankopen
// (bestelling met utm_source=weekmail en utm_content=<onderwerp> in hjdk:verkoop:log via lib/herkomst.js, aankoop = 5). Productlinks dragen die utm.
// Winactie-deelnemers krijgen hun eigen deellink (go.kadoly.com/winactie?van=<ref>, Clickmind-record s=wa op op=winorg).
// Stand: /api/post?op=mailmind&adressen=kadoly (beschermde host) toont ook deze stroom.
import { kv as KV } from './db.js';
import { beta } from './mailmind.js';

const S = 'kadoly-week', PK = 'mlm:' + S + ':proef', AK = v => 'mlm:' + S + ':arm:' + v, LK = d => 'mt:kadoly:wkm:' + d, OPEN = 0.3, KOOP = 5, MINW = 10;
export const WEEKMAIL = { MAX_PRIJS: 30, MIN_MARGE: 5, MAX_LEVERTIJD: 8, NIET_HERHALEN_DAGEN: 28, VANAF_WD: 4 }; // 4 = donderdag
export const ONDERWERPEN = {
  w0: '3 sieraden onder € 30, op tijd voor kerst',
  w1: 'Je cadeautip van de week: 3 sieraden onder € 30',
  w2: 'Bestel vóór {kerst} en het ligt onder de boom',
  w3: 'Vanaf {laagste}: drie sieraden om cadeau te doen'
};
const START = ['w0', 'w1', 'w2'], RIJ = ['w3'];
const N = v => Number(v) || 0;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => '€ ' + N(n).toFixed(2).replace('.', ',');
const DAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
export const datumKort = d => { const x = new Date(String(d).slice(0, 10) + 'T12:00:00Z'); return DAG[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MND[x.getUTCMonth()]; };

export const isSieraad = i => i && (i.s === 'sieraden' || (/ketting|armband|oorbel|oorring|oorknop|sieraad|hanger|\bring\b|enkelband/i.test(String(i.t || '')) && !/sieradendoos|sieradenkist|sieradenstandaard|opberg/i.test(String(i.t || ''))));
export const totaal = i => N(i.p) + (i.fs ? 0 : N(i.vk));
// laatste besteldag voor kerst per product: 23 december in huis, levertijd (werkdagen) plus één dag marge
export function besteldag(lt, jaar = new Date().getUTCFullYear()) { const n = Math.max(1, N(lt) || 5) + 1; let d = new Date(Date.UTC(jaar, 11, 23, 12)), w = 0; while (w < n) { d = new Date(d.getTime() - 864e5); const wd = d.getUTCDay(); if (wd !== 0 && wd !== 6) w++; } return d.toISOString().slice(0, 10); }

// 3 sieraden, elk samen met verzending hooguit € 30, op voorraad, met foto, levertijd bekend en kort genoeg, niet in de laatste 4 weken gemaild; verschillende merken waar het kan.
export function kiesSieraden(items, gebruikt = {}, dag = new Date().toISOString().slice(0, 10)) {
  const R = WEEKMAIL, grens = new Date(Date.parse(dag + 'T00:00:00Z') - R.NIET_HERHALEN_DAGEN * 864e5).toISOString().slice(0, 10);
  const p = (items || []).filter(i => i && i.id && i.img && i.vr !== false && !i.gp && isSieraad(i) && N(i.p) > 0 && totaal(i) <= R.MAX_PRIJS && (i.mg == null || N(i.mg) >= R.MIN_MARGE)
    && N(i.lt) > 0 && N(i.lt) <= R.MAX_LEVERTIJD && !(gebruikt[i.id] && gebruikt[i.id] >= grens) && besteldag(i.lt, N(dag.slice(0, 4))) >= dag)
    .sort((a, b) => N(b.ml) - N(a.ml) || N(b.mg) - N(a.mg) || totaal(a) - totaal(b));
  const g = [], m = new Set();
  for (const i of p) { if (g.length >= 3) break; if (i.b && m.has(i.b) && p.some(x => !g.includes(x) && x.b && !m.has(x.b))) continue; g.push(i); if (i.b) m.add(i.b); }
  return g.length === 3 ? g : null;
}

const kortTitel = t => String(t || '').split(/[,|]/)[0].replace(/\s{2,}/g, ' ').trim().slice(0, 70);
const prodUrl = (winkel, i, v) => winkel + '/product/' + encodeURIComponent(i.id) + '?utm_source=weekmail&utm_medium=email&utm_campaign=cadeautip&utm_content=' + v;

// De inhoud (binnen de schil van de motor). ref = eigen deellink van een winactie-deelnemer (alleen zolang de winactie loopt).
export function inhoud({ items, winkel = 'https://kadoly.com', v = 'w0', ref = '', dag = new Date().toISOString().slice(0, 10) }) {
  const jaar = N(dag.slice(0, 4)), laatste = items.map(i => besteldag(i.lt, jaar)).sort()[0];
  const kaart = i => `<tr><td style="padding:0 0 18px;vertical-align:top;width:112px"><a href="${esc(prodUrl(winkel, i, v))}"><img src="${esc(i.img)}" alt="${esc(kortTitel(i.t))}" width="100" height="100" style="display:block;width:100px;height:100px;object-fit:cover;border-radius:12px;border:1px solid #000000"></a></td><td style="padding:0 0 18px 12px;vertical-align:top"><p style="margin:0 0 4px;font-weight:700"><a href="${esc(prodUrl(winkel, i, v))}" style="color:#000000">${esc(kortTitel(i.t))}</a></p><p style="margin:0 0 4px">${esc(eur(totaal(i)))}${i.fs || !N(i.vk) ? ', verzending inbegrepen' : ' inclusief verzending'}</p><p style="margin:0">Bestel uiterlijk ${esc(datumKort(besteldag(i.lt, jaar)))} voor kerst</p></td></tr>`;
  const deel = ref ? `<p style="margin:18px 0 6px;font-weight:700">Meer kans in de winactie</p><p style="margin:0 0 18px">Voor elke vriend die via jouw eigen link meedoet, krijg je een extra kans, tot 5 per week: <a href="https://go.kadoly.com/winactie?van=${esc(ref)}" style="color:#000000;font-weight:700">go.kadoly.com/winactie?van=${esc(ref)}</a> <a href="${esc('https://wa.me/?text=' + encodeURIComponent('Ik doe mee met de winactie van Kadoly. Doe jij ook mee? Het is gratis: https://go.kadoly.com/winactie?van=' + ref))}" style="color:#000000;font-weight:700">Stuur via WhatsApp</a></p>` : '';
  return `<h1 style="font-size:24px;line-height:1.25;margin:0 0 12px">Je cadeautip van de week: 3 sieraden onder € 30</h1><p style="margin:0 0 18px">Drie sieraden die je deze week nog op tijd voor kerst bestelt. De vroegste laatste besteldag is ${esc(datumKort(laatste))}. Prijs en bezorgdatum op de pagina gaan voor.</p><table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%">${items.map(kaart).join('')}</table>${deel}`;
}

const succes = h => N(h.klik) + OPEN * Math.max(0, N(h.open) - N(h.klik)) + KOOP * N(h.koop);
const trek = h => { const n = Math.max(N(h.gemeten), N(h.koop)), s = Math.min(n, succes(h)); return beta(1 + s, 1 + Math.max(0, n - s)); };
async function hget(k) { const h = await KV.raw(['HGETALL', k]).catch(() => null), o = {}; if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) o[h[i]] = N(h[i + 1]); else if (h && typeof h === 'object') for (const x in h) o[x] = N(h[x]); return o; }
async function proef() { const p = await KV.get(PK).catch(() => null); if (p && Array.isArray(p.actief)) return p; const q = { actief: START.slice(), rij: RIJ.slice(), uit: [], leer: 0, log: [{ at: new Date().toISOString(), t: 'start: Mailmind kiest het onderwerp van de wekelijkse cadeautipmail (OnO xn6nm4)' }] }; await KV.set(PK, q).catch(() => {}); return q; }

export async function kiesOnderwerp({ kerst, laagste }) {
  const p = await proef(); let best = p.actief[0], bv = -1;
  for (const v of p.actief) { const x = trek(await hget(AK(v))); if (x > bv) { bv = x; best = v; } }
  return { v: best, onderwerp: String(ONDERWERPEN[best] || ONDERWERPEN.w0).split('{kerst}').join(kerst).split('{laagste}').join(laagste) };
}
// na verzenden: Resend-id per onderwerp (meting) en de gemailde producten (niet herhalen)
export async function markeer(pids, dag) { for (const p of pids || []) await KV.raw(['HSET', 'mt:kadoly:wkm:gebruikt', p, dag]).catch(() => {}); }
export async function noteer({ r, v, pids, dag }) {
  try { if (v) await KV.raw(['HINCRBY', AK(v), 'verstuurd', '1']); if (r && v) { await KV.raw(['RPUSH', LK(dag), JSON.stringify({ r: String(r).slice(0, 64), v })]); await KV.raw(['EXPIRE', LK(dag), String(40 * 86400)]); }
    for (const p of pids || []) await KV.raw(['HSET', 'mt:kadoly:wkm:gebruikt', p, dag]); } catch (e) {}
}
export async function gebruikt() { const h = await KV.raw(['HGETALL', 'mt:kadoly:wkm:gebruikt']).catch(() => null), o = {}; if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) o[h[i]] = String(h[i + 1]); else if (h && typeof h === 'object') Object.assign(o, h); return o; }

// Elk uur in de Mailmind-ronde: Resend-status per mail en aankopen per onderwerp; leermoment als het slechtste onderwerp met 80% zekerheid achterblijft.
export async function ververs({ dagen = 28, haal = null } = {}) {
  const M = await import('./modalmotor.js'); const p = await proef(); const per = {};
  for (let i = 0; i < dagen; i++) { const d = new Date(Date.now() - i * 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' }); let a = []; try { a = (await KV.raw(['LRANGE', LK(d), '0', '-1'])) || []; } catch (e) {}
    for (const x of a) { let j = null; try { j = JSON.parse(x); } catch (e) {} if (!j || !j.v) continue; const s = per[j.v] = per[j.v] || { gemeten: 0, open: 0, klik: 0, bounce: 0, koop: 0 }; const ev = await M.welkomStatus(j.r, { haal }).catch(() => ''); if (!ev) continue; s.gemeten++; if (ev === 'opened' || ev === 'clicked') s.open++; if (ev === 'clicked') s.klik++; if (ev === 'bounced') s.bounce++; } }
  try { const log = (await KV.raw(['LRANGE', 'hjdk:verkoop:log', '0', '499'])) || []; for (const x of log) { let v = null; try { v = typeof x === 'string' ? JSON.parse(x) : x; } catch (e) {} if (!v || !/^weekmail/.test(String(v.bron || '')) || !ONDERWERPEN[v.content]) continue; const s = per[v.content] = per[v.content] || { gemeten: 0, open: 0, klik: 0, bounce: 0, koop: 0 }; s.koop++; } } catch (e) {}
  for (const [v, s] of Object.entries(per)) for (const k of ['gemeten', 'open', 'klik', 'bounce', 'koop']) await KV.raw(['HSET', AK(v), k, String(s[k])]).catch(() => {});
  let leer = null; const tot = Object.values(per).reduce((a, s) => a + s.gemeten, 0);
  if (p.actief.length > 1 && tot - N(p.leer) >= 30) {
    const H = {}; for (const v of p.actief) H[v] = await hget(AK(v));
    if (p.actief.every(v => N(H[v].gemeten) >= MINW)) { const sl = Object.fromEntries(p.actief.map(v => [v, 0])); for (let r = 0; r < 3000; r++) { let w = null, wv = 2; for (const v of p.actief) { const t = trek(H[v]); if (t < wv) { wv = t; w = v; } } sl[w]++; }
      const [weg, n] = Object.entries(sl).sort((a, b) => b[1] - a[1])[0]; if (n / 3000 >= 0.8) { p.actief = p.actief.filter(v => v !== weg); const nieuw = (p.rij || []).shift(); if (nieuw) p.actief.push(nieuw); p.uit = (p.uit || []).concat([{ v: weg, at: new Date().toISOString(), ...H[weg] }]).slice(-20); leer = { weg, nieuw: nieuw || null }; } }
    p.leer = tot; p.log = [{ at: new Date().toISOString(), t: 'leermoment na ' + tot + ' gemeten' + (leer ? ': ' + leer.weg + ' eruit' + (leer.nieuw ? ', ' + leer.nieuw + ' erbij' : '') : '') }].concat(p.log || []).slice(0, 20); await KV.set(PK, p).catch(() => {});
  }
  return { gemeten: tot, leer };
}

// Stand en controle (CLAUDE.md "Nooit vastlopen"): mail verstuurd deze week? kliks, aankopen, deellinks geopend en extra kansen.
export async function stand() {
  const p = await proef(), onderwerpen = {};
  for (const v of Object.keys(ONDERWERPEN)) { const h = await hget(AK(v)); if (!N(h.verstuurd) && !p.actief.includes(v)) continue; onderwerpen[v] = { tekst: ONDERWERPEN[v], actief: p.actief.includes(v), verstuurd: N(h.verstuurd), gemeten: N(h.gemeten), open: N(h.open), klik: N(h.klik), koop: N(h.koop) }; }
  const laatste = await KV.get('mt:kadoly:wkm:laatste').catch(() => null);
  const c = async k => N(await KV.get('c:' + k).catch(() => 0));
  const deel = { geopend: await c('sh-win-deel-open'), aangemeld: await c('sh-win-deel-mail') };
  let extra = 0; try { const W = await import('./kadolywin.js'); extra = N(await KV.raw(['LLEN', 'kd:win:extra:' + W.trekking()])); } catch (e) {}
  const lek = []; const dagen = laatste && laatste.at ? (Date.now() - Date.parse(laatste.at)) / 864e5 : null;
  if (dagen == null || dagen > 8) lek.push('geen cadeautipmail in de laatste 8 dagen' + (laatste && laatste.reden ? ' (' + laatste.reden + ')' : ''));
  if (deel.geopend >= 20 && !deel.aangemeld) lek.push('deellinks 20 keer of vaker geopend zonder aanmelding');
  return { ok: !lek.length, naam: 'Wekelijkse cadeautipmail Kadoly', laatste, onderwerpen, deellinks: deel, extraKansenDezeWeek: extra, lek, log: (p.log || []).slice(0, 5) };
}
export function standTekst(s) {
  const L = ['WEKELIJKSE CADEAUTIPMAIL KADOLY (3 sieraden onder € 30, hooguit 1 per week)'];
  if (s.laatste) L.push('Laatste ronde: ' + s.laatste.at + ', ' + N(s.laatste.verstuurd) + ' verstuurd' + (s.laatste.reden ? ' (' + s.laatste.reden + ')' : ''));
  for (const [v, o] of Object.entries(s.onderwerpen)) L.push('  ' + v + (o.actief ? '' : ' (uit)') + ': ' + o.tekst + ' | ' + o.verstuurd + ' verstuurd, ' + o.gemeten + ' met status, ' + o.open + ' geopend, ' + o.klik + ' klik, ' + o.koop + ' aankoop');
  L.push('Winactie-deellinks: ' + s.deellinks.geopend + ' keer geopend, ' + s.deellinks.aangemeld + ' aanmeldingen via een deellink, ' + s.extraKansenDezeWeek + ' extra kansen deze week.');
  if (s.lek.length) L.push('LEK: ' + s.lek.join('; '));
  return L.join('\n') + '\n';
}
