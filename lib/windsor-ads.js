// Amazon Ads via Windsor.ai, op de server van hnkjn.me (Henkjan 5 dec 2026: "Ja we gebruiken windsor dan alleen voor AMZ Iedere dag of ieder uur
// zelfs ik wil scoren met de kerst !!!", "Kunnen we per 2 uur bijsturen nu ?", "Zorg dat hnkjn.me exacte cijfers heeft van ROAS" en "Jij kan alles
// approven hoef ik niet te doen"). Windsor Basic ververst de Amazon-cijfers één keer per dag; daarom 3 rondes per dag (07:05, 13:05, 19:05 Curaçao),
// elk met een vervolg een uur later voor rapporten die Amazon nog voorbereidt (dat duurt soms een half uur of langer).
// Per ronde, alleen code (geen AI):
//   1. leest campagnes per dag (7 dagen), zoekwoorden/producttargets en zoektermen (30 dagen) van de profielen met uitgaven;
//   2. zet de exacte ROAS per dag en per campagne in de KDP-bron (kdp:voorspel:adsdagen en kdp:voorspel:ads), dus ook de advertentiekosten in het kasboek;
//   3. stuurt bij binnen de grenzen (hoogstens $10 per dag per campagne tenzij Henkjan een uitzondering gaf, nooit campagnes in bulk aan):
//      zoekterm met 10+ kliks zonder verkoop in een AUTO/BROAD/PHRASE-campagne -> negatief exact; zoekwoord of target zonder verkoop met 10+ kliks of
//      kosten van minstens één royalty -> pauze; campagne met 7 dagen ROAS onder 1 en 30 dagen onder 1,5 bij $15+ kosten -> pauze; campagne die zijn
//      budget opmaakt met ROAS 7 dagen >= 4 en 30 dagen >= 3 -> budget +25% tot de grens.
// ROAS = toegeschreven winkelomzet (14 dagen) gedeeld door advertentiekosten; dat is geen royalty. Break-even op royalty ligt rond 3x (Teens) en 4x (PIT BOSS).
// Sleutel: WINDSOR_API_KEY (Vercel, alleen productie). Lezen: ?vorm=windsor. Nu draaien: ?windsor=1&nu=1[&droog=1] op de beschermde host.

const MCP = 'https://mcp.windsor.ai/';
const ACTIEF = ['303344309526441', '3880502060437062', '1546946126507876', '3180655232764897']; // CA, US, UK, AU (de andere 11 profielen geven niets uit)
// Koers XE 8 nov 2026 (midmarket): 1 CAD = 0,707758 USD; 1 CAD = 1,03077 AUD; GBP/USD 1,3352. Ververs bij een volgende bron.
export const FX = { US: 1, CA: 0.707758, AU: 0.707758 / 1.03077, UK: 1.3352 };
const FX_BRON = 'Koers XE 8 nov 2026: CAD 0,7078, AUD 0,6866, GBP 1,3352 USD';
// Uitzonderingen op $10 per dag, alleen met Henkjans ja (5 dec 2026: "Teens CA WINNERS boven $10", CA$28 t/m 20 dec).
export const UITZONDERING = { '265193411169457': { max: 28, tot: '2026-12-20' } };
const ROYALTY_USD = n => /pit ?boss|traeger|griddle|crock/i.test(n) ? 5.05 : /lasting|\blc\b/i.test(n) ? 9.48 : /teens|adults|men|moms|bible|wait|feiten/i.test(n) ? 3.4 : 4;
const LOG = 'mm:windsor:log', STAND = 'mm:windsor:stand', SLOT = 'mm:windsor:slot:';
const P = 'sponsored_products_campaign__', T = 'sponsored_products_targeting__', S = 'sponsored_products_search_term__';
const r2 = x => Math.round(x * 100) / 100;

// ---- MCP over HTTP met de API-sleutel als Bearer ----
async function post(body, sessie) {
  const h = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: 'Bearer ' + process.env.WINDSOR_API_KEY };
  if (sessie) h['mcp-session-id'] = sessie;
  const res = await fetch(MCP, { method: 'POST', headers: h, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) });
  const txt = await res.text(), sid = res.headers.get('mcp-session-id') || sessie;
  if (!res.ok && res.status !== 202) throw new Error('Windsor ' + res.status + ': ' + txt.slice(0, 200));
  let msg = null;
  if (/text\/event-stream/.test(res.headers.get('content-type') || '')) { for (const l of txt.split('\n')) if (l.startsWith('data:')) { try { const j = JSON.parse(l.slice(5)); if (j.id === body.id) msg = j; } catch {} } }
  else if (txt.trim()) { try { msg = JSON.parse(txt); } catch {} }
  return { msg, sid };
}
let SESSIE = null;
async function sessie() {
  if (SESSIE) return SESSIE;
  const { sid } = await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'hnkjn-kdp', version: '1' } } });
  await post({ jsonrpc: '2.0', method: 'notifications/initialized' }, sid).catch(() => {});
  return (SESSIE = sid || 'geen');
}
export async function windsor(naam, args) {
  if (!process.env.WINDSOR_API_KEY) throw new Error('WINDSOR_API_KEY ontbreekt');
  const sid = await sessie(), id = Math.floor(Math.random() * 1e9);
  const { msg } = await post({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: naam, arguments: args } }, sid === 'geen' ? null : sid);
  if (!msg) throw new Error('Windsor gaf geen antwoord');
  if (msg.error) throw new Error('Windsor: ' + (msg.error.message || JSON.stringify(msg.error)).slice(0, 300));
  const t = (msg.result?.content || []).map(c => c.text || '').join('\n');
  try { return JSON.parse(t); } catch { return { tekst: t, fout: !!msg.result?.isError }; }
}
const data = (fields, extra) => windsor('get_data', { connector: 'amazon_ads', fields, accounts: ACTIEF, reasoning: 'hnkjn.me KDP-ronde: ROAS meten en bijsturen', ...extra });
// Een actie die uitgaven kan verhogen geeft eerst een voorbeeld met confirmation_token; Henkjan gaf voor deze ronde zijn ja binnen de grenzen.
async function actie(account, action, params) {
  let u = await windsor('execute_action', { connector: 'amazon_ads', action, account, params });
  const tok = /confirmation_token:\s*([A-Za-z0-9_\-]+)/.exec(u?.tekst || '');
  if (tok) u = await windsor('execute_action', { connector: 'amazon_ads', action, account, params, confirmation_token: tok[1] });
  return String(u?.tekst || JSON.stringify(u)).slice(0, 300);
}

// ---- beslissen (pure functie, testbaar) ----
export function beslis({ dagen, campagnes30, targets, termen, vandaag }) {
  const per = {}, dagenSet = [...new Set(dagen.map(r => r.date))].filter(d => d < vandaag).sort();
  for (const r of dagen) { const c = per[r[P + 'campaignid']] || (per[r[P + 'campaignid']] = { id: r[P + 'campaignid'], naam: r[P + 'campaign'], account: r.account_id, markt: r.marketplace, status: r[P + 'campaign_status'], dag: {} });
    c.status = r[P + 'campaign_status'] || c.status; c.dag[r.date] = { budget: +r[P + 'campaigndailybudget'] || 0, kosten: +r[P + 'spend'] || 0, omzet: +r[P + 'attributedsales14d'] || 0, aankopen: +r[P + 'attributedconversions14d'] || 0 }; }
  const c30 = Object.fromEntries(campagnes30.map(r => [r[P + 'campaignid'], { kosten: +r[P + 'spend'] || 0, omzet: +r[P + 'attributedsales14d'] || 0 }]));
  const acties = [], gemeld = [];
  for (const c of Object.values(per)) {
    if (c.status !== 'ENABLED') continue;
    const fx = FX[c.markt] || 1, d7 = dagenSet.map(d => c.dag[d]).filter(Boolean), k7 = d7.reduce((s, x) => s + x.kosten, 0), o7 = d7.reduce((s, x) => s + x.omzet, 0);
    const roas7 = k7 ? o7 / k7 : null, m = c30[c.id], roas30 = m && m.kosten ? m.omzet / m.kosten : null;
    if (k7 * fx >= 15 && roas7 != null && roas7 < 1 && (roas30 == null || roas30 < 1.5)) { acties.push({ soort: 'campagne-pauze', account: c.account, action: 'pause_campaign', params: { campaign_id: c.id }, waarom: c.naam + ': 7 dagen ROAS ' + r2(roas7) + ' op ' + r2(k7 * fx) + ' USD' }); continue; }
    const laatste3 = dagenSet.slice(-3).map(d => c.dag[d]).filter(Boolean), budget = laatste3.length ? laatste3[laatste3.length - 1].budget : 0;
    const op = laatste3.filter(x => x.budget > 0 && x.kosten >= 0.9 * x.budget).length;
    if (budget > 0 && op >= 2 && roas7 >= 4 && (roas30 == null || roas30 >= 3)) {
      const u = UITZONDERING[c.id], max = u && vandaag <= u.tot ? u.max : r2(10 / fx), nieuw = Math.min(max, r2(budget * 1.25));
      if (nieuw > budget + 0.01) acties.push({ soort: 'budget-omhoog', account: c.account, action: 'set_campaign_budget', params: { campaign_id: c.id, budget: nieuw }, waarom: c.naam + ': maakt budget op, ROAS 7 dagen ' + r2(roas7) + ', budget ' + budget + ' naar ' + nieuw });
      else gemeld.push(c.naam + ': maakt budget op met ROAS ' + r2(roas7) + ' maar zit op de grens van $10 per dag (uitzondering alleen met Henkjans ja)');
    }
  }
  const aan = new Set(Object.values(per).filter(c => c.status === 'ENABLED').map(c => c.id));
  for (const r of targets) {
    if (!aan.has(r[T + 'campaign_id']) || r[T + 'ad_keyword_status'] !== 'ENABLED') continue;
    const fx = FX[r.marketplace] || 1, cl = +r[T + 'clicks'] || 0, k = (+r[T + 'spend'] || 0) * fx, o = +r[T + 'purchases_14d'] || 0;
    if (o === 0 && (cl >= 10 || k >= ROYALTY_USD(r[T + 'campaign_name'] || ''))) {
      const isKw = /^(EXACT|BROAD|PHRASE)$/.test(r[T + 'keyword_type'] || r[T + 'match_type'] || '');
      acties.push({ soort: 'pauze', account: r.account_id, action: 'set_keyword_state', params: { entity: isKw ? 'keyword' : 'target', updates: [{ id: r[T + 'keyword_id'], state: 'paused' }] }, waarom: (r[T + 'campaign_name'] || '').slice(0, 40) + ': ' + (r[T + 'targeting'] || '') + ' ' + cl + ' kliks, ' + r2(k) + ' USD, geen verkoop' });
    }
  }
  const neg = {};
  for (const r of termen) {
    if (!aan.has(r[S + 'campaign_id'])) continue;
    const term = String(r[S + 'search_term'] || '').trim().toLowerCase(), mt = r[S + 'match_type'] || '';
    if (!term || /^(b0[a-z0-9]{8}|\d{9}[\dx])$/i.test(term) || !/TARGETING_EXPRESSION_PREDEFINED|BROAD|PHRASE/.test(mt)) continue;
    const key = r[S + 'campaign_id'] + '|' + term, x = neg[key] || (neg[key] = { account: r.account_id, campagne: r[S + 'campaign_id'], naam: r[S + 'campaign_name'], term, kliks: 0, aankopen: 0 });
    x.kliks += +r[S + 'clicks'] || 0; x.aankopen += +r[S + 'purchases_14d'] || 0;
  }
  const negPer = {};
  for (const x of Object.values(neg)) if (x.kliks >= 10 && x.aankopen === 0) (negPer[x.campagne] || (negPer[x.campagne] = { account: x.account, naam: x.naam, termen: [] })).termen.push(x.term);
  for (const [cid, x] of Object.entries(negPer)) acties.push({ soort: 'negatief', account: x.account, action: 'add_negative_keywords', params: { level: 'campaign', campaign_id: cid, keywords: x.termen.slice(0, 50).map(t => ({ text: t, match_type: 'EXACT' })) }, waarom: (x.naam || '').slice(0, 40) + ': ' + x.termen.length + ' zoekterm(en) met 10+ kliks zonder verkoop' });
  const volgorde = { 'campagne-pauze': 0, pauze: 1, negatief: 2, 'budget-omhoog': 3 };
  acties.sort((a, b) => volgorde[a.soort] - volgorde[b.soort]);
  return { acties: acties.filter(a => a.soort !== 'budget-omhoog').slice(0, 40).concat(acties.filter(a => a.soort === 'budget-omhoog').slice(0, 3)), gemeld, per, dagen: dagenSet };
}

// exacte ROAS naar de KDP-bron (USD); vandaag is nooit afgesloten
export function kdpRijen(dagen, campagnes7, vandaag, gezien) {
  const bron = 'Amazon Ads via Windsor.ai (Sponsored Products, profielen CA/US/UK/AU). Omzet = toegeschreven winkelomzet 14 dagen, geen royalty. ' + FX_BRON + '.';
  const dag = {};
  for (const r of dagen) { if (r.date >= vandaag) continue; const fx = FX[r.marketplace] || 1, x = dag[r.date] || (dag[r.date] = { kosten: 0, omzet: 0, aankopen: 0, kliks: 0, markten: {} });
    const k = (+r[P + 'spend'] || 0) * fx, o = (+r[P + 'attributedsales14d'] || 0) * fx, a = +r[P + 'attributedconversions14d'] || 0;
    x.kosten += k; x.omzet += o; x.aankopen += a; x.kliks += +r[P + 'clicks'] || 0; const mm = x.markten[r.marketplace] || (x.markten[r.marketplace] = { kosten: 0, omzet: 0, aankopen: 0 }); mm.kosten += k; mm.omzet += o; mm.aankopen += a; }
  const adsdagen = Object.entries(dag).map(([d, x]) => ({ dag: d, kosten: r2(x.kosten), omzet: r2(x.omzet), aankopen: x.aankopen, kliks: x.kliks, roas: x.kosten ? r2(x.omzet / x.kosten) : null, volledig: true, afgesloten: true, bron, gezien,
    markten: Object.fromEntries(Object.entries(x.markten).map(([m, v]) => [m, { kosten: r2(v.kosten), omzet: r2(v.omzet), aankopen: v.aankopen, roas: v.kosten ? r2(v.omzet / v.kosten) : null }])) }));
  const van = [...Object.keys(dag)].sort()[0] || vandaag;
  const ads = campagnes7.filter(r => +r[P + 'spend'] > 0).slice(0, 100).map(r => { const fx = FX[r.marketplace] || 1; return { id: r[P + 'campaignid'], naam: String(r[P + 'campaign']).slice(0, 80), markt: r.marketplace, van, tot: vandaag, kosten: r2(r[P + 'spend'] * fx), kliks: +r[P + 'clicks'] || 0, aankopen: +r[P + 'attributedconversions14d'] || 0, omzet: r2((+r[P + 'attributedsales14d'] || 0) * fx), roas: r2((+r[P + 'attributedsales14d'] || 0) / r[P + 'spend']), status: r[P + 'campaign_status'], bron, gezien }; });
  return { adsdagen, ads };
}

const curDag = nu => new Date(nu - 4 * 36e5).toISOString().slice(0, 10);
const curUur = nu => new Date(nu - 4 * 36e5).getUTCHours();
export const slotVan = nu => { const u = curUur(nu); const s = u >= 19 ? 19 : u >= 13 ? 13 : u >= 7 ? 7 : null; return s == null ? null : curDag(nu) + '-' + s; };

export async function adsRonde(kv, { nu = Date.now(), droog = false, forceer = false } = {}) {
  const slot = slotVan(nu) || curDag(nu) + '-0', vandaag = curDag(nu);
  if (!forceer && await kv.get(SLOT + slot + ':klaar')) return { ok: true, slot, al: true };
  const F7 = ['date', 'account_id', 'marketplace', P + 'campaignid', P + 'campaign', P + 'campaign_status', P + 'campaigndailybudget', P + 'clicks', P + 'spend', P + 'attributedsales14d', P + 'attributedconversions14d'];
  const F30 = ['account_id', 'marketplace', P + 'campaignid', P + 'campaign', P + 'campaign_status', P + 'clicks', P + 'spend', P + 'attributedsales14d', P + 'attributedconversions14d'];
  const FT = ['account_id', 'marketplace', T + 'campaign_id', T + 'campaign_name', T + 'keyword_id', T + 'keyword_type', T + 'match_type', T + 'targeting', T + 'ad_keyword_status', T + 'clicks', T + 'spend', T + 'purchases_14d'];
  const FS = ['account_id', 'marketplace', S + 'campaign_id', S + 'campaign_name', S + 'search_term', S + 'match_type', S + 'clicks', S + 'purchases_14d'];
  const [a, b, c, d, e] = await Promise.all([
    data(F7, { date_preset: 'last_7dT' }), data(F30, { date_preset: 'last_30dT' }), data(F30, { date_preset: 'last_7dT' }),
    data(FT, { date_preset: 'last_30dT' }), data(FS, { date_preset: 'last_30dT' })].map(p => p.catch(err => ({ fout: String(err.message || err) }))));
  const wacht = [a, b, c, d, e].filter(x => x?.status !== 'done');
  if (wacht.length) { const st = { t: new Date(nu).toISOString(), slot, wacht: wacht.map(x => x?.status || x?.tekst || x?.fout || 'onbekend').map(x => String(x).slice(0, 160)) }; await kv.set(STAND, st); return { ok: true, slot, bezig: true, ...st }; }
  const gezien = new Date(nu).toISOString(), rijen = kdpRijen(a.data, c.data, vandaag, gezien);
  let feed = null; try { const K = await import('./kdp-voorspel.js'); feed = await K.zetKdpData(kv, rijen, nu); } catch (err) { feed = { ok: false, fout: String(err.message || err) }; }
  const besluit = beslis({ dagen: a.data, campagnes30: b.data, targets: d.data, termen: e.data, vandaag });
  const gedaan = [];
  for (const x of besluit.acties) { if (droog) { gedaan.push({ ...x, uitkomst: 'droog' }); continue; } let u; try { u = await actie(x.account, x.action, x.params); } catch (err) { u = 'fout: ' + String(err.message || err).slice(0, 160); } gedaan.push({ soort: x.soort, waarom: x.waarom, uitkomst: u }); }
  const k7 = rijen.adsdagen.reduce((s, x) => s + x.kosten, 0), o7 = rijen.adsdagen.reduce((s, x) => s + x.omzet, 0);
  const st = { t: gezien, slot, droog, roas7: k7 ? r2(o7 / k7) : null, kosten7: r2(k7), omzet7: r2(o7), dagen: rijen.adsdagen.map(x => ({ dag: x.dag, kosten: x.kosten, roas: x.roas })), feed, acties: gedaan, gemeld: besluit.gemeld };
  await kv.set(STAND, st);
  if (!droog) {
    await kv.set(SLOT + slot + ':klaar', '1', { ex: 172800 }).catch(() => kv.raw(['SET', SLOT + slot + ':klaar', '1', 'EX', '172800']));
    await kv.raw(['LPUSH', LOG, JSON.stringify(st)]); await kv.raw(['LTRIM', LOG, '0', '59']);
    const regel = 'Amazon Ads-ronde ' + slot + ' (Windsor): ROAS 7 dagen ' + (st.roas7 ?? 'onbekend') + ' op $' + st.kosten7 + '; ' + (gedaan.length ? gedaan.map(x => x.soort + ': ' + x.waarom).join(' | ') : 'geen ingreep nodig') + (besluit.gemeld.length ? ' | ' + besluit.gemeld.join(' | ') : '');
    try { await kv.raw(['LPUSH', 'mm:handover:log', JSON.stringify({ t: gezien, wie: 'kdp-windsor', tekst: regel.slice(0, 900) })]); await kv.raw(['LTRIM', 'mm:handover:log', '0', '299']); } catch {}
  }
  return { ok: true, ...st };
}

export async function adsRondeVeilig(kv, o) { try { return await adsRonde(kv, o); } catch (err) { const st = { t: new Date().toISOString(), fout: String(err.message || err).slice(0, 300) }; try { await kv.set(STAND, st); } catch {} return { ok: false, ...st }; } }

export async function adsStand(kv) {
  const st = await kv.get(STAND); if (!st) return 'Amazon Ads via Windsor: nog geen ronde gedraaid.\n';
  const s = typeof st === 'string' ? JSON.parse(st) : st;
  if (s.fout) return 'Amazon Ads via Windsor: laatste ronde ' + s.t + ' mislukt: ' + s.fout + '\n';
  if (s.wacht) return 'Amazon Ads via Windsor: ronde ' + s.slot + ' wacht op Amazon-rapporten (' + s.wacht.join('; ') + ')\n';
  return ['Amazon Ads via Windsor · ronde ' + s.slot + (s.droog ? ' (droog)' : '') + ' · ' + s.t,
    'ROAS 7 dagen: ' + (s.roas7 ?? 'onbekend') + ' (winkelomzet $' + s.omzet7 + ' op $' + s.kosten7 + ' kosten; geen royalty)',
    ...(s.dagen || []).map(x => '- ' + x.dag + ': $' + x.kosten + ', ROAS ' + (x.roas ?? 'onbekend')),
    'Ingrepen: ' + ((s.acties || []).length ? '' : 'geen'), ...(s.acties || []).map(x => '- ' + x.soort + ': ' + x.waarom + ' → ' + String(x.uitkomst).slice(0, 120)),
    ...(s.gemeld || []).map(x => '- gemeld: ' + x)].join('\n') + '\n';
}
