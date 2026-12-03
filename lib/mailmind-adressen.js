// Mailmind doet alles met de adressen (Henkjan 2 dec 2026: "Mailmind moet alles doen mbt de adressen ." en "bevestigen hooeft niet mailmind moet
// zorgen dat ze vet veel adressen op haalt en dat ze belooft iets cools te sturen zodat ze in mail kijken").
// Werking: de aanmeldpagina's van Kadoly (zegels en winactie, PropellerAds) beloven een cadeautip in de mail; de welkomstmail (lib/modalmotor.js,
// Resend, zonder bevestigingsstap) levert die tip altijd, en Mailmind kiest per mail het onderwerp (Thompson) en leert van wat Resend terugmeldt:
// klik = 1, geopend = 0,3 (geopend is een aanwijzing, pixels laden vanzelf). Elke 30 welkomstmails met status valt het slechtste onderwerp af
// (80% kans de slechtste) en komt het volgende uit de rij erbij. Stand: /api/post?op=mailmind&adressen=kadoly (beschermde host).
import { kv as KV } from './db.js';
import { beta } from './mailmind.js';

const S = 'kadoly-welkom', PK = 'mlm:' + S + ':proef', AK = v => 'mlm:' + S + ':arm:' + v, OPEN = 0.3, MINW = 15;
// {wat} = waar je je voor aanmeldde (zegels of winactie), zodat het onderwerp altijd klopt met de pagina
export const ONDERWERPEN = {
  o0: '{wat}. Plus je cadeautip',
  o1: '{wat}. Psst, je cadeautip zit erin',
  o2: 'Je cadeautip: wie zit er in het donker aan tafel?',
  o3: '{wat}. En dit cadeau kent bijna niemand',
  o4: 'Beloofd is beloofd: je cadeautip van de week'
};
const START = ['o0', 'o1', 'o2'], RIJ = ['o3', 'o4'];
// de belofte op de pagina's (lib/kadolywin.js): alleen waar als de welkomstmail de tip altijd levert (welkomBlok hieronder)
export const BELOFTE_ZEGEL = '5 zegels = een gratis cadeau. Jij krijgt er nu 3, en meteen een mail met je cadeautip van de week.';
export const BELOFTE_WIN = 'Je doet meteen mee en krijgt direct een mail met je cadeautip van de week. Afmelden met één klik.';

const N = v => Number(v) || 0;
async function hget(k) { const h = await KV.raw(['HGETALL', k]).catch(() => null), o = {}; if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) o[h[i]] = N(h[i + 1]); else if (h && typeof h === 'object') for (const x in h) o[x] = N(h[x]); return o; }
async function proef() { const p = await KV.get(PK).catch(() => null); if (p && Array.isArray(p.actief)) return p; const q = { actief: START.slice(), rij: RIJ.slice(), uit: [], leer: 0, log: [{ at: new Date().toISOString(), t: 'start: Mailmind kiest het onderwerp van de Kadoly-welkomstmail' }] }; await KV.set(PK, q).catch(() => {}); return q; }
const succes = h => N(h.klik) + OPEN * Math.max(0, N(h.open) - N(h.klik));
const trek = h => { const n = N(h.gemeten), s = Math.min(n, succes(h)); return beta(1 + s, 1 + Math.max(0, n - s)); };

// Kies het onderwerp voor één welkomstmail. wat = 'Je 3 zegels staan klaar' of 'Je doet mee: trekking zo 6 dec'.
export async function kiesOnderwerp(wat) {
  const p = await proef(); let best = p.actief[0], bv = -1;
  for (const v of p.actief) { const x = trek(await hget(AK(v))); if (x > bv) { bv = x; best = v; } }
  await KV.raw(['HINCRBY', AK(best), 'verstuurd', '1']).catch(() => {});
  return { v: best, onderwerp: String(ONDERWERPEN[best] || ONDERWERPEN.o0).split('{wat}').join(wat) };
}

// Het blok dat de belofte waarmaakt: de cadeautip van de week (de redactionele editie die al bestaat, met echte foto en link naar de gids).
export async function welkomBlok() {
  const E = await import('./kadoly-cadeaumail.js');
  return '<h2 style="font-size:20px;line-height:1.3;margin:20px 0 8px">Je cadeautip van de week</h2><p style="margin:0 0 8px;font-weight:700">' + E.cadeauTitel + '</p>' + E.cadeauMailInhoud(true);
}

// Elk uur in de Mailmind-ronde: statussen van de welkomstmails (Resend) per onderwerp tellen en zo nodig een leermoment.
export async function ververs({ dagen = 14, haal = null } = {}) {
  const M = await import('./modalmotor.js'); const p = await proef(); const per = {};
  const lijst = []; for (let i = 0; i < dagen; i++) { const d = new Date(Date.now() - i * 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' }); let a = []; try { a = (await KV.raw(['LRANGE', 'mt:kadoly:wm:' + d, '0', '-1'])) || []; } catch (e) {} for (const x of a) { try { const j = JSON.parse(x); if (j.v) lijst.push(j); } catch (e) {} } }
  for (const x of lijst) { const ev = await M.welkomStatus(x.r, { haal }).catch(() => ''); const s = per[x.v] = per[x.v] || { gemeten: 0, open: 0, klik: 0, bounce: 0 }; if (!ev) continue; s.gemeten++; if (ev === 'opened' || ev === 'clicked') s.open++; if (ev === 'clicked') s.klik++; if (ev === 'bounced') s.bounce++; }
  for (const [v, s] of Object.entries(per)) for (const k of ['gemeten', 'open', 'klik', 'bounce']) await KV.raw(['HSET', AK(v), k, String(s[k])]).catch(() => {});
  let leer = null; const tot = Object.values(per).reduce((a, s) => a + s.gemeten, 0);
  if (p.actief.length > 1 && tot - N(p.leer) >= 30) {
    const H = {}; for (const v of p.actief) H[v] = await hget(AK(v));
    if (p.actief.every(v => N(H[v].gemeten) >= MINW)) { const sl = Object.fromEntries(p.actief.map(v => [v, 0])); for (let r = 0; r < 3000; r++) { let w = null, wv = 2; for (const v of p.actief) { const t = trek(H[v]); if (t < wv) { wv = t; w = v; } } sl[w]++; }
      const [weg, n] = Object.entries(sl).sort((a, b) => b[1] - a[1])[0]; if (n / 3000 >= 0.8) { p.actief = p.actief.filter(v => v !== weg); const nieuw = (p.rij || []).shift(); if (nieuw) p.actief.push(nieuw); p.uit = (p.uit || []).concat([{ v: weg, at: new Date().toISOString(), ...H[weg], kans: Math.round(n / 30) / 100 }]).slice(-20); leer = { weg, nieuw: nieuw || null }; } }
    p.leer = tot; p.log = [{ at: new Date().toISOString(), t: 'leermoment na ' + tot + ' gemeten: ' + p.actief.map(v => v + ' ' + N((H[v] || {}).klik) + ' klik/' + N((H[v] || {}).open) + ' open/' + N((H[v] || {}).gemeten)).join(', ') + (leer ? '; ' + leer.weg + ' eruit' + (leer.nieuw ? ', ' + leer.nieuw + ' erbij' : '') : '') }].concat(p.log || []).slice(0, 20);
    await KV.set(PK, p).catch(() => {});
    if (leer) { try { await KV.raw(['LPUSH', 'mm:handover:log', JSON.stringify({ t: new Date().toISOString(), wie: 'kadoly-mailmind', tekst: 'Mailmind Kadoly-welkom: onderwerp ' + leer.weg + ' eruit' + (leer.nieuw ? ', ' + leer.nieuw + ' erbij' : '') })]); await KV.raw(['LTRIM', 'mm:handover:log', '0', '299']); } catch (e) {} }
  }
  return { gemeten: tot, leer };
}

// Stand voor Henkjan en de dagronde: aanmeldingen per bron (zegels, winactie, ...), welkom en wat het per onderwerp doet.
export async function stand({ dagen = 7 } = {}) {
  const M = await import('./modalmotor.js'); const p = await proef(); const bron = await M.bronMeting('kadoly', { dagen }).catch(e => ({ ok: false, fout: String(e.message).slice(0, 80) }));
  const onderwerpen = {}; for (const v of Object.keys(ONDERWERPEN)) { const h = await hget(AK(v)); if (!N(h.verstuurd) && !p.actief.includes(v)) continue; onderwerpen[v] = { tekst: ONDERWERPEN[v], actief: p.actief.includes(v), verstuurd: N(h.verstuurd), gemeten: N(h.gemeten), open: N(h.open), klik: N(h.klik), klikPct: N(h.gemeten) ? Math.round(1000 * N(h.klik) / N(h.gemeten)) / 10 : null }; }
  const wachtend = await M.wachtendTel('kadoly', 24).catch(() => null); // 2 dec 2026: geen aanmelding mag meer stil verlopen
  return { ok: true, wachtend, naam: 'Mailmind adressen Kadoly', doel: 'veel adressen voor hooguit $0,05 per adres, zonder bevestigingsstap; elke aanmelder opent de mail met de beloofde cadeautip', belofte: { zegel: BELOFTE_ZEGEL, winactie: BELOFTE_WIN }, aanmeldingen: bron, onderwerpen, rij: p.rij, uit: (p.uit || []).slice(-5), log: (p.log || []).slice(0, 5) };
}
export function standTekst(s) {
  const L = ['MAILMIND ADRESSEN KADOLY', 'Doel: ' + s.doel + '.'];
  if (s.aanmeldingen && s.aanmeldingen.ok) { const T = s.aanmeldingen.totaal; L.push('Laatste ' + s.aanmeldingen.dagen + ' dagen: ' + T.aanmeldingen + ' aanmeldingen, ' + T.welkom + ' welkomstmails, ' + T.bezorgd + ' bezorgd, ' + T.geopend + ' geopend (aanwijzing), ' + T.klik + ' klik, ' + T.afgemeld + ' afgemeld.'); for (const b of s.aanmeldingen.bronnen.slice(0, 8)) L.push('  ' + b.bron + ': ' + b.aanmeldingen + ' aanmeldingen, ' + b.geopend + ' geopend, ' + b.klik + ' klik'); }
  if (s.wachtend) L.push('LEK: ' + s.wachtend + ' aanmelding(en) wachten langer dan 24 uur op een bevestiging. Inhaalmail klaar: /api/post?op=mailmind&herwin=tel (versturen alleen met Henkjans ja).');
  L.push('Onderwerp van de welkomstmail (Mailmind kiest, klik telt):'); for (const [v, o] of Object.entries(s.onderwerpen)) L.push('  ' + v + (o.actief ? '' : ' (uit)') + ': ' + o.tekst + ' | ' + o.verstuurd + ' verstuurd, ' + o.gemeten + ' met status, ' + o.open + ' geopend, ' + o.klik + ' klik' + (o.klikPct != null ? ' (' + o.klikPct + '%)' : ''));
  L.push('Belofte op de pagina: zegels "' + s.belofte.zegel + '"; winactie "' + s.belofte.winactie + '".');
  if (s.log.length) L.push('Laatste leermoment: ' + s.log[0].t);
  return L.join('\n') + '\n';
}
