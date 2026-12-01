// Vraag Kadoly: de chat in de winkel (kadoly.com) meldt hier zijn gebeurtenissen en seintjes (Henkjan 1 dec 2026: "Die chat moet diep
// onderzocht ... 100 x beter en een dagelijks rapport ik krijg nu urgente vragen niet binnen maar wordt wel gebruikt").
// - De winkel (TAAK Q in lib/shopprompt.js) POST elke gebeurtenis naar /api/shop?op=vk met X-Lus-Key (SHOP_FEED_KEY): zelfde velden als de
//   export van /dashboard/admin/vraag-kadoly (at, session, source, device, lang, type, how, pill, text, product, results, data) plus mens.
// - Een seintje (iemand wil een mens, bestel/betaal/retour/bezorgvraag, geen antwoord, kassa niet betaald) komt in de wachtrij vk:seint;
//   de WhatsApp-koppeling (repo whatsappp-mcp, src/seintje.js) haalt die elke minuut op (/api/wam?op=vkuit, sleutel van de koppeling)
//   en stuurt hem vanaf het curacao.day-nummer naar Henkjan. Mail doet de winkel zelf.
// - Dagrapport: /api/shop?op=vkrapport (beschermde host), &dag=JJJJ-MM-DD (standaard gisteren in Curaçao-tijd), &vorm=tekst.
// Geen e-mailadressen, telefoonnummers of namen bewaren: die haalt schoon() uit de tekst.
import { createHash } from 'node:crypto';
import { kv } from './db.js';

const N = x => (Number.isFinite(Number(x)) ? Number(x) : 0);
const kort = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const schoon = t => kort(t, 600)
  .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[mail]')
  .replace(/(\+|00)?\d[\d\s-]{7,}\d/g, '[nummer]');
const dagCw = (t = Date.now()) => new Date(t - 4 * 3600e3).toISOString().slice(0, 10); // Curaçao, UTC-4
const DAGEN = 40, MAX_DAG = 6000;

export const SOORT_SEIN = ['mens', 'bestelling', 'betaling', 'retour', 'bezorging', 'onbeantwoord', 'kassa', 'anders'];

export async function ontvang(b) {
  const ev = [].concat(Array.isArray(b && b.events) ? b.events : b && b.event ? [b.event] : []).slice(0, 200);
  let n = 0;
  for (const e of ev) {
    if (!e || typeof e !== 'object') continue;
    const at = Date.parse(e.at) || Date.now();
    const rij = { at: new Date(at).toISOString(), s: kort(e.session, 40), src: kort(e.source, 120), dev: kort(e.device, 20), lang: kort(e.lang, 5), type: kort(e.type, 12),
      how: kort(e.how, 12), pill: kort(e.pill, 60), text: schoon(e.text), product: kort(e.product, 60), results: N(e.results), mens: e.mens === true ? 1 : e.mens === false ? 0 : null,
      kost: N(e.kost || (e.data && e.data.kost)), zwak: e.zwak ? kort(e.zwak, 80) : null };
    const k = 'vk:ev:' + dagCw(at);
    await kv.raw(['RPUSH', k, JSON.stringify(rij)]); await kv.raw(['LTRIM', k, String(-MAX_DAG), '-1']); await kv.raw(['EXPIRE', k, String(DAGEN * 86400)]);
    n++;
  }
  let sein = null;
  if (b && b.seintje && typeof b.seintje === 'object') sein = await seintje(b.seintje);
  return { ok: true, ontvangen: n, seintje: sein };
}

async function seintje(s) {
  const soort = SOORT_SEIN.includes(s.soort) ? s.soort : 'anders';
  const id = createHash('sha256').update([s.session, soort, s.vraag].join('|')).digest('hex').slice(0, 12);
  if (!(await kv.raw(['SET', 'vk:seintid:' + id, '1', 'NX', 'EX', '21600']))) return { id, dubbel: true }; // zelfde vraag binnen 6 uur: één seintje
  const regels = [
    'Vraag Kadoly: ' + ({ mens: 'wil een mens', bestelling: 'vraag over een bestelling', betaling: 'betaling', retour: 'retour', bezorging: 'bezorging', onbeantwoord: 'geen antwoord gegeven', kassa: 'kassa niet betaald', anders: 'let op' })[soort],
    'Vraag: "' + schoon(s.vraag).slice(0, 300) + '"',
    ...[].concat(s.laatste || []).slice(-3).map(x => '· ' + schoon(x).slice(0, 160)),
    s.pagina ? 'Pagina: ' + kort(s.pagina, 160) : '', s.wagen ? 'Winkelwagen: ' + kort(s.wagen, 120) : '', s.taal ? 'Taal: ' + kort(s.taal, 5) : '',
    s.antwoord ? 'Antwoorden in de chat: ' + kort(s.antwoord, 200) : '',
  ].filter(Boolean);
  const tekst = regels.join('\n').slice(0, 1200);
  await kv.raw(['RPUSH', 'vk:seint', JSON.stringify({ id, tekst, at: Date.now() })]); await kv.raw(['LTRIM', 'vk:seint', '-50', '-1']);
  await kv.raw(['LPUSH', 'vk:seintlog', JSON.stringify({ id, soort, at: new Date().toISOString(), vraag: schoon(s.vraag).slice(0, 200), wa: null })]); await kv.raw(['LTRIM', 'vk:seintlog', '0', '199']);
  return { id, soort };
}

// door de WhatsApp-koppeling: hooguit 5 per keer, oudste eerst; wat de koppeling verstuurde komt terug als gedaan
// sleutel van de WhatsApp-koppeling: dezelfde als voor WAM (lib/wam.js waOk, kv wam:wa:sleutel)
export async function waSleutelOk(sl) { if (!sl || String(sl).length < 32) return false; const vast = await kv.get('wam:wa:sleutel').catch(() => null); return !!vast && vast === createHash('sha256').update('wam-wa|' + String(sl)).digest('hex'); }
export async function uit(b) {
  if (!(await waSleutelOk(b && b.sleutel))) return { ok: false, fout: 'sleutel' };
  await kv.set('vk:wa:poll', Date.now()).catch(() => {});
  for (const d of [].concat(b && b.gedaan || []).slice(0, 20)) await kv.raw(['SET', 'vk:wa:gedaan:' + kort(d.id, 12), JSON.stringify({ ok: !!d.ok, at: Date.now(), fout: kort(d.fout, 120) }), 'EX', String(30 * 86400)]).catch(() => {});
  const uitL = [];
  for (let i = 0; i < 5; i++) { const x = await kv.raw(['LPOP', 'vk:seint']).catch(() => null); if (!x) break; try { const j = typeof x === 'string' ? JSON.parse(x) : x; if (Date.now() - N(j.at) < 24 * 3600e3) uitL.push({ id: j.id, tekst: j.tekst }); } catch (e) {} }
  return { ok: true, naar: '31655395630', seintjes: uitL };
}

const BOT = r => r.mens === 0;
export async function rapport(dag = dagCw(Date.now() - 864e5)) {
  const rijen = ((await kv.raw(['LRANGE', 'vk:ev:' + dag, '0', '-1']).catch(() => [])) || []).map(x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch (e) { return null; } }).filter(Boolean);
  const per = new Map(); for (const r of rijen) { if (!per.has(r.s)) per.set(r.s, []); per.get(r.s).push(r); }
  const sess = [...per.values()];
  // mens: de winkel zegt het (mens true), of er is een menselijk teken (klik, bestelling, mens gevraagd, meer dan één vraag)
  const isMens = l => l.some(r => r.mens === 1) || (!l.some(BOT) && (l.some(r => /click|order|handoff|live/.test(r.type)) || l.filter(r => r.type === 'turn').length >= 2));
  const mensen = sess.filter(isMens), mensR = mensen.flat();
  const vragen = mensR.filter(r => r.type === 'turn' && r.text).map(r => ({ at: r.at.slice(11, 16), lang: r.lang, text: r.text }));
  const onbeantwoord = []; for (const l of mensen) { let vorige = ''; for (const r of l) { if (r.type === 'turn') vorige = r.text || r.pill; else if (r.type === 'reply' && /^(none|search)$/.test(r.how) && !r.results) onbeantwoord.push(r.text || vorige || r.pill || '(lege vraag)'); } }
  const zwak = mensR.filter(r => r.zwak).slice(0, 5);
  const log = ((await kv.raw(['LRANGE', 'vk:seintlog', '0', '199']).catch(() => [])) || []).map(x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch (e) { return null; } }).filter(x => x && dagCw(Date.parse(x.at)) === dag);
  for (const s of log) { const g = await kv.get('vk:wa:gedaan:' + s.id).catch(() => null); s.wa = g ? (g.ok ? 'verstuurd' : 'mislukt: ' + g.fout) : 'nog niet'; }
  const tel = t => mensR.filter(r => r.type === t).length;
  const u = {
    dag, gesprekken: sess.length, mensen: mensen.length, robots: sess.length - mensen.length,
    vragen: vragen.length, onbeantwoord: onbeantwoord.length, seintjes: log.length, kliks: tel('click'), bestellingen: tel('order'), naarMens: tel('handoff'),
    taalNietNl: mensR.filter(r => r.type === 'reply' && r.lang && r.lang !== 'nl').length,
    kostEuro: Math.round(rijen.reduce((s, r) => s + N(r.kost), 0) * 100) / 100,
    lijst: { vragen: vragen.slice(0, 40), onbeantwoord: onbeantwoord.slice(0, 10), zwak: zwak.map(r => ({ text: r.text, waarom: r.zwak })), seintjes: log },
    leeg: rijen.length === 0,
  };
  const wp = await kv.get('vk:wa:poll').catch(() => null);
  u.whatsapp = wp ? (Date.now() - N(wp) < 10 * 60e3 ? 'koppeling haalt seintjes op' : 'koppeling stil sinds ' + new Date(N(wp)).toISOString().slice(0, 16)) : 'koppeling nog nooit gezien';
  return u;
}

export function rapportTekst(u) {
  if (u.leeg) return `Vraag Kadoly ${u.dag}: nog geen gegevens van de winkel ontvangen (TAAK Q). WhatsApp: ${u.whatsapp}.`;
  const r = [`Vraag Kadoly ${u.dag} (Curaçao-dag)`,
    `Echte mensen ${u.mensen} van ${u.gesprekken} gesprekken (${u.robots} robots zonder AI), ${u.vragen} vragen, ${u.onbeantwoord} zonder antwoord, ${u.seintjes} seintjes, ${u.kliks} kliks naar een product, ${u.bestellingen} bestellingen, AI-kosten € ${u.kostEuro.toFixed(2)}.`,
    `WhatsApp-seintjes: ${u.whatsapp}.`];
  if (u.lijst.seintjes.length) r.push('', 'Seintjes:', ...u.lijst.seintjes.map(s => `- ${s.at.slice(11, 16)} UTC ${s.soort}: "${s.vraag}" (WhatsApp ${s.wa})`));
  if (u.lijst.onbeantwoord.length) r.push('', 'Zonder antwoord:', ...u.lijst.onbeantwoord.map(t => '- ' + t));
  if (u.lijst.zwak.length) r.push('', 'Zwakste antwoorden:', ...u.lijst.zwak.map(z => `- "${z.text}": ${z.waarom}`));
  if (u.lijst.vragen.length) r.push('', 'Vragen van mensen:', ...u.lijst.vragen.map(v => `- ${v.at} ${v.lang || ''} ${v.text}`));
  return r.join('\n');
}

// Bewaking (Henkjan 1 dec 2026: "Zorg dat via hnkjn.me loopt onafh van iets" en "ook op hnkjn.me tonen"): het dashboard leest dit bij
// elk bezoek, zonder geplande taak. Alleen kv; nachtronde-status uit dezelfde opslag als /api/shop?op=taken.
export async function bewaking() {
  const nu = Date.now(), uit = [];
  const wp = N(await kv.get('vk:wa:poll').catch(() => 0));
  if (!wp || nu - wp > 15 * 60e3) uit.push('WhatsApp-koppeling haalt de seintjes niet op' + (wp ? ' sinds ' + Math.round((nu - wp) / 60e3) + ' minuten' : ''));
  const log = ((await kv.raw(['LRANGE', 'vk:seintlog', '0', '19']).catch(() => [])) || []).map(x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch (e) { return null; } }).filter(Boolean);
  let mis = 0; for (const s of log) { if (nu - Date.parse(s.at) > 24 * 3600e3) continue; const g = await kv.get('vk:wa:gedaan:' + s.id).catch(() => null); if (g ? !g.ok : nu - Date.parse(s.at) > 10 * 60e3) mis++; }
  if (mis) uit.push(mis + (mis === 1 ? ' seintje' : ' seintjes') + ' van de laatste 24 uur niet via WhatsApp bij Henkjan');
  const st = (await kv.get('hjdk:shop:taakstatus').catch(() => null)) || {}, nacht = ((await kv.get('hjdk:shop:nacht').catch(() => null)) || [])[0];
  const q = st.Q, qKlaar = !!(q && /gedaan|bestond/.test(q.status));
  if (!qKlaar) uit.push('TAAK Q (chat verbeteren) nog niet gebouwd door de winkel' + (q ? ': ' + q.status + (q.toelichting ? ', ' + kort(q.toelichting, 120) : '') : '') + (nacht ? '; laatste nachtronde ' + Math.round((nu - N(nacht.at)) / 3600e3) + ' uur geleden' : '; nog geen nachtronde gezien'));
  else { const n = N(await kv.raw(['LLEN', 'vk:ev:' + dagCw()]).catch(() => 0)) + N(await kv.raw(['LLEN', 'vk:ev:' + dagCw(nu - 864e5)]).catch(() => 0)); if (!n) uit.push('TAAK Q is gebouwd, maar de winkel stuurde in 2 dagen geen chatgegevens'); }
  return { ok: !uit.length, punten: uit, taakQ: q ? { status: q.status, at: new Date(N(q.at)).toISOString(), toelichting: q.toelichting || '' } : null, nachtronde: nacht ? new Date(N(nacht.at)).toISOString() : null, waPoll: wp ? new Date(wp).toISOString() : null };
}
export async function opvallend() {
  const b = await bewaking().catch(() => null); if (!b || b.ok) return null;
  return { id: 'kadoly', naam: 'Vraag Kadoly', zwaar: 35, tekst: b.punten.join('. ') + '.', opdracht: 'Vraag Kadoly meldt: ' + b.punten.join('. ') + '. Lees https://hjdk-api-henq.vercel.app/api/shop?op=vkrapport&vorm=tekst en https://hjdk-api-henq.vercel.app/api/shop?op=taken&vorm=tekst en los het op (TAAK Q in lib/shopprompt.js, whatsappp-mcp src/seintje.js).' };
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function rapportHtml(u, b, css = '') {
  // Zelfde UX als hnkjn.me (Henkjan 1 dec 2026: "Zorg dat in sync is met hnkjn.me UX"): EXECUTIVE_CSS, .wrap, pills, dunne zwarte lijnen, 16px.
  const d0 = Date.parse(u.dag + 'T12:00:00Z'), dag = n => new Date(d0 + n * 864e5).toISOString().slice(0, 10);
  const blok = (kop, l) => l.length ? '<section class="vk"><h2>' + esc(kop) + '</h2><ul>' + l.map(x => '<li>' + x + '</li>').join('') + '</ul></section>' : '';
  const getal = (n, t) => '<div><strong>' + n + '</strong><br>' + esc(t) + '</div>';
  return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>Vraag Kadoly · ' + esc(u.dag) + '</title><style>' + css
    + '.vk{border:1px solid var(--line,#000);border-radius:16px;padding:16px;margin:0 0 12px}.vk ul{margin:0;padding-left:20px}.vkgetal{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media(max-width:480px){.vkgetal{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    + '</style></head><body><div class="wrap"><header><a class="pill" href="https://hnkjn.me/dashboard">Overzicht</a></header>'
    + '<h1>Vraag Kadoly · ' + esc(u.dag) + '</h1>'
    + '<nav class="pills" aria-label="Dag"><a class="pill" href="?op=vkrapport&vorm=html&dag=' + dag(-1) + '">Vorige dag</a><a class="pill" href="?op=vkrapport&vorm=html">Gisteren</a><a class="pill" href="?op=vkrapport&vorm=html&dag=' + dag(1) + '">Volgende dag</a></nav>'
    + '<section class="vk"><h2>Lekken</h2>' + (b.ok ? '<p>Geen: seintjes komen via WhatsApp, TAAK Q is gebouwd en de winkel stuurt gegevens.</p>' : '<ul>' + b.punten.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>') + '</section>'
    + (u.leeg ? '<section class="vk"><h2>Outcome</h2><p>Nog geen chatgegevens van de winkel voor deze dag. Die komen zodra de winkel TAAK Q heeft gebouwd.</p></section>'
      : '<section class="vk"><h2>Outcome</h2><div class="vkgetal">' + getal(u.mensen, 'echte mensen') + getal(u.bestellingen, 'bestellingen') + getal(u.seintjes, 'seintjes') + getal(u.onbeantwoord, 'zonder antwoord') + getal(u.kliks, 'kliks naar product') + getal('€ ' + u.kostEuro.toFixed(2), 'AI-kosten') + '</div><p>' + u.gesprekken + ' gesprekken, waarvan ' + u.robots + ' robots.</p></section>'
        + blok('Seintjes', u.lijst.seintjes.map(s => esc(s.at.slice(11, 16) + ' UTC, ' + s.soort + ': "' + s.vraag + '" (WhatsApp ' + s.wa + ')')))
        + blok('Zonder antwoord', u.lijst.onbeantwoord.map(esc)) + blok('Zwakste antwoorden', u.lijst.zwak.map(z => esc('"' + z.text + '": ' + z.waarom)))
        + blok('Vragen van echte mensen', u.lijst.vragen.map(v => esc(v.at + ' ' + (v.lang || '') + ' ' + v.text))))
    + '<nav class="pills"><a class="pill" href="?op=taken&vorm=tekst">Taken van de nachtronde</a></nav></div></body></html>';
}
