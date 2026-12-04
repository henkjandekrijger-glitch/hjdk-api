// Eén overzicht van alle affiliate-inkomsten (Henkjan 21 nov 2026: "We moeten 1 dashbord voor inkomsten maken").
// Bronnen: bol (orderrapport via /api/bol?op=report), Awin (transacties via AWIN_TOKEN, alle adverteerders), Impact (terugmelding van verkopen, lib/aff.js op=pb). Later erbij: Daisycon, Amazon.
// Live: https://keuzehulp.best/api/bol?op=inkomsten&vorm=html (JSON zonder vorm). Bedragen zijn commissie, niet omzet.
// Aankopen voor Keuzehulpen (4 dec 2026, Henkjan: telling uit Impact niet meer met de hand): aankopenMeting telt per volledige dag de aankopen van bol (alleen
// kz_-pagina's van keuzehulp.best, de Yoors-shop telt niet mee), Awin (niet afgewezen) en Impact (niet ingetrokken); meetKeuzehulpen zet het gemiddelde van de laatste
// 7 volledige dagen als meting van project keuzehulpen. Een bron die stil is of niet bevestigd is onbekend, nooit 0: dan blijft de meting onbekend en wordt er niets gezet.
import { kv } from './db.js';
import { PROG } from './aff.js';

const dag = t => new Date(t).toISOString().slice(0, 10);
const r2 = x => Math.round(x * 100) / 100;
const N = x => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
// Impact liet zelf in zijn rapport (query_performance via de Impact-koppeling in een chat, 4 dec 2026 11:24 UTC) 0 acties zien, alle statussen, 1 okt t/m 4 dec (78 kliks).
// Volledige dagen t/m 3 dec zijn dus bevestigd nul; daarna alleen vanaf de dag waarop de terugmelding uit Impact bij ons binnenkwam (aff:pb:impact:eerste).
export const IMPACT_RAPPORT_TOT = '2026-12-03';

async function bol(dagen) {
  const van = dag(Date.now() - (dagen - 1) * 864e5), tot = dag(Date.now());
  const r = await fetch('https://keuzehulp.best/api/bol?op=report&what=orders&from=' + van + '&to=' + tot, { signal: AbortSignal.timeout(25000) }).catch(() => null);
  const j = r && r.ok ? await r.json().catch(() => null) : null;
  if (!j || !j.ok) return { ok: false, fout: (j && j.error) || 'bol-rapport niet bereikbaar', perDag: {} };
  // aankopen van keuzehulp.best: orders met een subId van een kz_-pagina (byDayGroup: sleutel begint met kz_); zonder die indeling zijn de aankopen onbekend
  const groep = j.byDayGroup && typeof j.byDayGroup === 'object' ? j.byDayGroup : null;
  const kz = d => Object.entries((groep || {})[d] || {}).filter(([k]) => /^kz_/.test(k)).reduce((s, [, x]) => s + (Number(x.orders) || 0), 0);
  const perDag = {}; for (const [d, x] of Object.entries(j.byDay || {})) perDag[d] = { commissie: r2(x.commission || 0), orders: x.orders || 0, kliks: x.clicks || 0, aankopen: groep ? kz(d) : null };
  return { ok: true, perDag, totaal: r2((j.total || {}).commission || 0), orders: (j.total || {}).orders || 0, aankopenOnbekend: !groep };
}

// Impact: verkopen komen binnen via de terugmelding (lib/aff.js terug) en staan per dag in aff:d:<dag> (<programma>:verkoop en :commissie).
// Dagen na het Impact-rapport zijn pas bekend vanaf de dag van de eerste echte terugmelding; eerder is onbekend (onbekendDagen), nooit 0.
async function impact(dagen) {
  let eerste = null;
  try { const e = await kv.raw(['GET', 'aff:pb:impact:eerste']); eerste = e ? JSON.parse(e) : null; } catch (e) { return { ok: false, fout: 'terugmeldingen van Impact niet leesbaar', perDag: {} }; }
  const vanaf = eerste && eerste.t ? dag(eerste.t) : null;
  const gedekt = d => d <= IMPACT_RAPPORT_TOT || (vanaf && d >= vanaf);
  const lijst = [...Array(dagen)].map((_, i) => dag(Date.now() - i * 864e5));
  const progs = Object.keys(PROG).filter(p => PROG[p].net === 'impact');
  const perDag = {}, onbekendDagen = [];
  const hash = await Promise.all(lijst.map(d => gedekt(d) ? kv.raw(['HGETALL', 'aff:d:' + d]).catch(() => null) : Promise.resolve(undefined)));
  lijst.forEach((d, i) => {
    let h = hash[i];
    if (h === undefined || h === null) { onbekendDagen.push(d); return; }
    if (Array.isArray(h)) { const o = {}; for (let j = 0; j + 1 < h.length; j += 2) o[h[j]] = h[j + 1]; h = o; }
    let n = 0, c = 0; for (const p of progs) { n += N(h[p + ':verkoop']); c += N(h[p + ':commissie']); }
    n = Math.max(0, Math.round(n)); perDag[d] = { commissie: Math.max(0, r2(c)), orders: n, aankopen: n };
  });
  if (onbekendDagen.length === lijst.length) return { ok: false, fout: 'terugmelding van Impact niet bevestigd (nog geen terugmelding ontvangen)', perDag: {}, onbekendDagen };
  const fout = onbekendDagen.length ? 'terugmelding van Impact niet bevestigd voor ' + onbekendDagen.length + ' dag(en), laatste ' + onbekendDagen[0] : undefined;
  return { ok: true, perDag, onbekendDagen, ...(fout ? { fout } : {}), totaal: r2(Object.values(perDag).reduce((s, x) => s + x.commissie, 0)), orders: Object.values(perDag).reduce((s, x) => s + x.orders, 0) };
}

async function awin(dagen) {
  const token = process.env.AWIN_TOKEN; if (!token) return { ok: false, fout: 'geen AWIN_TOKEN', perDag: {} };
  const f = d => d.toISOString().slice(0, 19), tot = new Date(), van = new Date(Date.now() - Math.min(31, dagen) * 864e5);
  const r = await fetch('https://api.awin.com/publishers/3159915/transactions/?startDate=' + f(van) + '&endDate=' + f(tot) + '&timezone=UTC', { headers: { authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!r || !r.ok) return { ok: false, fout: 'awin ' + (r ? r.status : 'geen antwoord'), perDag: {} };
  const lijst = await r.json().catch(() => null);
  if (!Array.isArray(lijst)) return { ok: false, fout: 'awin antwoord niet leesbaar', perDag: {} };
  const namen = (await kv.get('ink:awin:namen').catch(() => null)) || {};
  const perDag = {}, perMerk = {}, perStatus = {};
  for (const t of Array.isArray(lijst) ? lijst : []) {
    const d = String(t.transactionDate || t.clickDate || '').slice(0, 10) || '?', c = Number((t.commissionAmount || {}).amount) || 0, st = String(t.commissionStatus || '?');
    if (st === 'declined') { perStatus[st] = r2((perStatus[st] || 0) + c); continue; }
    const x = perDag[d] || (perDag[d] = { commissie: 0, orders: 0, aankopen: 0 }); x.commissie = r2(x.commissie + c); x.orders++; x.aankopen++;
    const m = namen[t.advertiserId] || ('Awin ' + t.advertiserId); perMerk[m] = r2((perMerk[m] || 0) + c);
    perStatus[st] = r2((perStatus[st] || 0) + c);
  }
  return { ok: true, perDag, perMerk, perStatus, totaal: r2(Object.values(perDag).reduce((s, x) => s + x.commissie, 0)) };
}

export async function inkomsten(dagen = 30) {
  dagen = Math.max(1, Math.min(31, Number(dagen) || 30));
  const fx = e => ({ ok: false, fout: String(e.message || e), perDag: {} });
  const [b, a, i] = await Promise.all([bol(dagen).catch(fx), awin(dagen).catch(fx), impact(dagen).catch(fx)]);
  const bronnen = { bol: b, awin: a, impact: i };
  const dagenLijst = [...Array(dagen)].map((_, k) => dag(Date.now() - k * 864e5));
  // een dag is onbekend voor een bron die niet ok is, of voor een dag die de bron zelf als onbekend meldt (Impact voor de bevestiging): nooit 0
  const onbekendOp = (s, d) => !s.ok || (s.onbekendDagen || []).includes(d);
  const compleet = Object.values(bronnen).every(s => s.ok && !(s.onbekendDagen || []).length);
  const rijen = dagenLijst.map(d => {
    const x = { dag: d, totaal: null, bekend: 0, aankopen: {} }; let alles = true;
    for (const [n, s] of Object.entries(bronnen)) {
      const onb = onbekendOp(s, d), p = (s.perDag || {})[d] || {};
      const v = onb ? null : (p.commissie || 0); x[n] = v; if (v !== null) x.bekend = r2(x.bekend + v); else alles = false;
      x.aankopen[n] = onb || s.aankopenOnbekend ? null : (p.aankopen || 0);
    }
    if (alles) x.totaal = x.bekend; return x;
  });
  const som = n => r2(rijen.slice(0, n).reduce((s, x) => s + x.bekend, 0));
  const bekend = { vandaag: som(1), week: som(7), maand: som(dagen) };
  const x = { ok: true, compleet, at: new Date().toISOString(), dagen, vandaag: compleet ? bekend.vandaag : null, week: compleet ? bekend.week : null, maand: compleet ? bekend.maand : null, bekend, perBron: Object.fromEntries(Object.entries(bronnen).map(([n, s]) => [n, { ok: s.ok, totaal: s.ok && !(s.onbekendDagen || []).length ? (s.totaal || 0) : null, fout: s.fout }])), awinPerMerk: a.perMerk || {}, awinStatus: a.perStatus || {}, rijen };
  if (dagen >= 8) x.aankopen = aankopenMeting(x, 7);
  return x;
}

// Aankopen per dag (gemiddelde van de laatste n volledige dagen, vandaag telt niet): som van bol (kz_-pagina's), Awin en Impact. Eén bron of dag onbekend = nu null.
export function aankopenMeting(x, n = 7) {
  const rij = (x.rijen || []).slice(1, 1 + n);
  if (rij.length < n) return { nu: null, aankopen: null, dagen: n, onbekend: Object.keys(x.perBron || {}), reden: 'te weinig dagen opgehaald' };
  const perBron = {}, onbekend = [];
  for (const bron of Object.keys(x.perBron)) { const w = rij.map(r => (r.aankopen || {})[bron]); if (w.some(v => v == null)) { perBron[bron] = null; onbekend.push(bron); } else perBron[bron] = w.reduce((s, v) => s + v, 0); }
  const aankopen = onbekend.length ? null : Object.values(perBron).reduce((s, v) => s + v, 0);
  return { van: rij[rij.length - 1].dag, tot: rij[0].dag, dagen: n, nu: aankopen == null ? null : r2(aankopen / n), aankopen, perBron, onbekend };
}

// Dagelijks door de bestaande bol/Awin-ronde (fn/bol.js op=learn, elke 6 uur): zet de meting van project keuzehulpen. Onbekend = niets zetten (de oude meting veroudert zichtbaar).
export async function meetKeuzehulpen({ droog = false, zet = null } = {}) {
  const x = await inkomsten(8), m = aankopenMeting(x, 7);
  const rec = { at: new Date().toISOString(), van: m.van || null, tot: m.tot || null, nu: m.nu, aankopen: m.aankopen, perBron: m.perBron || null, onbekend: m.onbekend, bronnen: Object.fromEntries(Object.entries(x.perBron).map(([n, s]) => [n, s.fout || (s.ok ? 'ok' : 'onbekend')])) };
  await kv.set('ink:meting:laatst', rec, { ex: 14 * 86400 }).catch(() => {});
  if (m.nu == null) return { ok: true, gezet: false, reden: 'onbekend: ' + m.onbekend.join(', '), ...rec };
  const oud = await kv.get('ink:meting:gezet').catch(() => null);
  if (droog) return { ok: true, gezet: false, droog: true, ...rec };
  if (oud && oud.nu === m.nu && oud.tot === m.tot) return { ok: true, gezet: false, reden: 'ongewijzigd', ...rec };
  // De einddatum staat vooraan: de radar en sturing lezen de eerste datum in dit label als meetdatum (4 dec 2026: met de begindatum voorop meldde de radar "niet gemeten sinds 27 nov").
  const gemeten = 't/m ' + m.tot + ', laatste 7 volledige dagen (' + m.van + ' t/m ' + m.tot + '): ' + m.aankopen + ' aankopen uit bol, Awin en Impact';
  const zetter = zet || (async b => (await import('./dashboard.js')).zetDash(kv, b, 'keuzehulpen-inkomsten'));
  const u = await zetter({ project: 'keuzehulpen', nu: m.nu, gemeten });
  if (u && u.ok) await kv.set('ink:meting:gezet', { nu: m.nu, tot: m.tot, at: rec.at }).catch(() => {});
  return { ok: !!(u && u.ok), gezet: !!(u && u.ok), gemeten, ...(u && u.ok ? {} : { fout: u && u.fout }), ...rec };
}

const eu = x => x == null ? 'Onbekend' : '€ ' + Number(x).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Pagina: max contrast, geen grijs, gewone tekst 16 px. Nullen niet tonen: een dag zonder inkomsten krijgt een lege cel.
export function inkomstenHtml(x) {
  const bron = Object.keys(x.perBron);
  const cel = v => v == null ? 'Onbekend' : v ? eu(v) : '';
  const tegel = (l, v) => '<div class="t"><div class="l">' + l + '</div><div class="v">' + eu(v) + '</div></div>';
  const merken = Object.entries(x.awinPerMerk).sort((a, b) => b[1] - a[1]);
  const fouten = Object.entries(x.perBron).filter(([, s]) => !s.ok || s.fout).map(([n, s]) => n + ': ' + s.fout);
  const ak = x.aankopen, aanTekst = !ak ? '' : ak.nu == null ? '<div class="f">Aankopen per dag (laatste 7 volledige dagen): Onbekend. Bron onbekend: ' + esc((ak.onbekend || []).join(', ')) + '.</div>' : '<p>Aankopen per dag, gemiddelde van ' + esc(ak.van) + ' t/m ' + esc(ak.tot) + ': <strong>' + String(ak.nu).replace('.', ',') + '</strong> (' + ak.aankopen + ' aankopen uit bol, Awin en Impact).</p>';
  return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Inkomsten AdsFair</title><style>'
    + 'body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111113;background:#fff}main{max-width:900px;margin:auto;padding:24px 18px 60px}h1{font-size:30px;margin:0 0 4px}h2{font-size:18px;margin:32px 0 10px}'
    + '.r{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:20px 0}.t{border:1px solid #D7DCE8;border-radius:16px;padding:16px}.l{font-size:13px;font-weight:700;text-transform:uppercase}.v{font-size:24px;font-weight:700}'
    + 'table{border-collapse:separate;border-spacing:0;width:100%;border:1px solid #D7DCE8;border-radius:16px;overflow:hidden}th,td{text-align:left;padding:12px 16px;border-bottom:1px solid #D7DCE8}th{font-size:13px}tr:last-child td{border-bottom:0}td.n,th.n{text-align:right}.f{border:2px solid #111113;border-radius:16px;padding:12px 16px;margin:16px 0}'
    + '</style></head><body><main><h1>Inkomsten</h1><p>Commissie per dag uit ' + bron.join(' en ') + '. Bijgewerkt ' + esc(new Date(x.at).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' })) + '.</p>'
    + (fouten.length ? '<div class="f">Het totaal is onvolledig. Niet opgehaald of niet bevestigd: ' + esc(fouten.join('; ')) + '</div>' : '') + aanTekst
    + '<div class="r">' + tegel('Vandaag', x.vandaag) + tegel('7 dagen', x.week) + tegel(x.dagen + ' dagen', x.maand) + '</div>'
    + '<h2>Per bron, ' + x.dagen + ' dagen</h2><table><tr><th>Bron</th><th class="n">Commissie</th></tr>' + bron.map(n => '<tr><td>' + esc(n) + '</td><td class="n">' + eu(x.perBron[n].totaal) + '</td></tr>').join('') + '</table>'
    + (merken.length ? '<h2>Awin per adverteerder</h2><table><tr><th>Adverteerder</th><th class="n">Commissie</th></tr>' + merken.map(([m, v]) => '<tr><td>' + esc(m) + '</td><td class="n">' + eu(v) + '</td></tr>').join('') + '</table>' : '')
    + '<h2>Per dag</h2><table><tr><th>Dag</th>' + bron.map(n => '<th class="n">' + esc(n) + '</th>').join('') + '<th class="n">Totaal</th></tr>' + x.rijen.map(r => '<tr><td>' + r.dag + '</td>' + bron.map(n => '<td class="n">' + cel(r[n]) + '</td>').join('') + '<td class="n"><strong>' + cel(r.totaal) + '</strong></td></tr>').join('') + '</table>'
    + '</main></body></html>';
}

// Namen van Awin-adverteerders (id -> naam) eens per dag bijwerken uit de lijst met toegelaten programma's.
export async function awinNamen() {
  const token = process.env.AWIN_TOKEN; if (!token) return { ok: false };
  const r = await fetch('https://api.awin.com/publishers/3159915/programmes?relationship=joined', { headers: { authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000) }).catch(() => null);
  const l = r && r.ok ? await r.json().catch(() => []) : [];
  const m = Object.fromEntries((Array.isArray(l) ? l : []).map(p => [p.id, p.name]));
  if (Object.keys(m).length) await kv.set('ink:awin:namen', m, { ex: 7 * 86400 }).catch(() => {});
  return { ok: true, n: Object.keys(m).length };
}
