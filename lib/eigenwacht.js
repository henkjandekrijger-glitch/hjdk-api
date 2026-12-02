// Clickmind kijkt mee naar de campagnes die op eigen pagina's landen (Henkjan 17 okt: "Zorg dat Clickmind ook zeer goed naar de
// Yoors Shop-campagnes kijkt, en ook naar de todayin-campagnes, veel NL-verkeer").
// Draait in de uurwacht (lib/wachtuur.js, elk uur op :47). Alleen meten en melden, nooit stoppen of bod/budget wijzigen.
//
// Per campagne (PropellerAds en Mondiad, UTC-dag, niet de Amazon-/go-campagnes):
//   afgerekende kliks en kosten (netwerk)  ->  bezoeken en echte mensen (Clickmind mm:c, cm.js op yoo.rs, todayin en mylevel)
//   ->  uitkomsten (mm:cu: echt, actie, aanmelding, koop; mm:cx: todayin-bezoeken (v), echte mensen (m), acties en aanmeldingen per
//       campagne, elk uur via lib/extern.js; het hoogste van de twee metingen telt).
// Per project (Yoors Shop, todayin, MyLevel) een totaal, en NL apart (campagnenaam met NL).
// Yoors Shop daarnaast per uur de hele trechter (lib/shopuur.js): aankomst, echt, winkelwagen, afrekenen, betaling, verkoop.
// Alarm (een keer per dag per soort, Telegram via de uurwacht):
//   - kapot: 100+ kliks en 0 bezoeken terwijl het project wel gemeten wordt (pagina of meting stuk);
//   - aankomst: 100+ kliks en minder dan 30% komt aan;
//   - geld zonder mens: $1+ kosten, 20+ bezoeken en geen enkel echt mens;
//   - todayin: $2+ kosten en 0 aanmeldingen, of meer dan 3x het doel ($0,10 per lid, Henkjan) bij $3+;
//   - Yoors Shop: rode lekken van het laatste hele uur (aankomst, betaling) en elke verkoop (goed nieuws).
import { uurStand } from './shopuur.js';

const N = x => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const r2 = x => Math.round(N(x) * 100) / 100;
const pct = (a, b) => (b ? Math.round(1000 * a / b) / 10 : null);
export const DOEL_LID = 0.10;
export const EG = { minKliks: 100, aankomst: 30, geldZonderMens: 1, minBezoek: 20, tiGeenLid: 2, tiDuurFactor: 3, tiDuurMin: 3 };

export function projectVan(naam) {
  const s = String(naam || '');
  if (/^AMZ\b|\bMD AMZ\b|\bBOEK\b|\|\s*go\s*$|\bGO\b/i.test(s)) return 'amazon';
  // KDP-boeken (Henkjan 5 nov 2026): klik gaat via de wissel door naar Amazon, Clickmind ziet daarna geen gedrag (dus nooit een
  // 'echt mens'); de KDP-dagronde beoordeelt deze campagnes op verkoop tegen de margeregel, niet op mensen
  if (/^KDP\b/i.test(s)) return 'kdp';
  if (/SHOP-LUS|YOORS/i.test(s)) return 'shop';
  if (/TODAYIN|FOR-YOU|MOONLIGHT/i.test(s)) return 'todayin';
  // de deeltest (spel.todayin.email, praisy.me) heeft een eigen meting en lus (spel /api/zones, praisy.me/deeltest): alleen in het overzicht
  if (/DAGVRAAG|QUIZ|PRAISY|\bSPEL\b|ONTHULLING|KETTING/i.test(s)) return 'spel';
  if (/MYLEVEL/i.test(s)) return 'mylevel';
  if (/\bmy\s?way\b|\bsealed\s?intent\b/i.test(s)) return 'sealed'; /* 1 dec 2026 dagronde: MyWay Direct meet zelf op sealedintent.com (gw:goalo:hour), niet via cm.js */
  if (/^WAM\b/i.test(s)) return 'wam'; /* 25 nov 2026: WAM-dossiers eigen project, anders ijkprijs van overig ($0,01 per TK-adres) en meteen stil */
  return 'overig';
}
export const isNL = naam => /\bNL\b|NL-BE|\bnederland/i.test(String(naam || ''));
const NAAM = { kdp: 'KDP-boeken', shop: 'Yoors Shop', todayin: 'todayin', spel: 'deeltest (spel/praisy)', mylevel: 'MyLevel', sealed: 'MyWay Direct', wam: 'We Are Many', overig: 'overig' };
// projecten waar Clickmind zelf per campagne meet (cm.js); bij de rest geen alarm op ontbrekende bezoeken
const GEMETEN = new Set(['shop', 'todayin', 'mylevel']); // MyLevel: mensmeter aan voor advertentiebezoekers sinds 19 okt (lekketen)

async function hash(kv, k) { const o = {}; try { const h = await kv.raw(['HGETALL', k]); for (let i = 0; h && i < h.length; i += 2) o[h[i]] = N(h[i + 1]); } catch (e) {} return o; }
function perCamp(h) { const o = {}; for (const [f, v] of Object.entries(h)) { const p = f.split('|'); if (p.length < 3) continue; const k = p[0] + '|' + p[1], veld = p.slice(2).join('|'); const x = o[k] || (o[k] = {}); x[veld] = N(x[veld]) + v; } return o; }

// MyWay Direct (1 dec 2026, Clickmind dagronde): de campagnes landen op sealedintent.com en tellen daar per uur in gw:goalo:hour:<uur>
// chatstarts en vervolgantwoorden per advertentie (ad:<markt>:<camp>:<creative>:started|used) en voor de lokale B2B-lijn ook zichtbare
// landingen (cm:<camp>:<creative>:zichtbaar|gestart|vervolg). Zonder dit stond MyWay in de keten op 0 bezoeken en 0 acties: een vals
// aankomstlek. UK/US hebben geen landingsmeter per campagne; dan is aankomst onbekend (geen nul) en zegt de keten dat er.
export async function mywayDag(kv, d) {
  const uit = {};
  const uren = await Promise.all(Array.from({ length: 24 }, (_, h) => hash(kv, 'gw:goalo:hour:' + d + 'T' + String(h).padStart(2, '0'))));
  for (const h of uren) for (const [f, v] of Object.entries(h)) {
    let m = /^ad:(?:uk|us):(\d+):\d+:(started|used)$/.exec(f), camp, stap;
    if (m) { camp = m[1]; stap = m[2] === 'started' ? 'start' : 'vervolg'; }
    else if ((m = /^cm:(\d+):\d+:(zichtbaar|gestart|vervolg)$/.exec(f))) { camp = m[1]; stap = m[2] === 'gestart' ? 'start' : m[2]; }
    else continue;
    const x = uit[camp] || (uit[camp] = { zichtbaar: 0, start: 0, vervolg: 0, zichtbaarGemeten: false });
    x[stap] += N(v); if (stap === 'zichtbaar' || /^cm:/.test(f)) x.zichtbaarGemeten = true;
  }
  return uit;
}

export async function eigenPaginas(kv, d, { pa = [], mo = [] } = {}) {
  const [c, cu, cx, cy] = await Promise.all([hash(kv, 'mm:c:' + d), hash(kv, 'mm:cu:' + d), hash(kv, 'mm:cx:' + d), hash(kv, 'mm:cy:' + d)]);
  const C = perCamp(c), U = perCamp(cu), X = perCamp(cx), Y = perCamp(cy); // Y: bevestigde You and AI-abonnees per campagne (lib/extern.js youandaiUitkomsten, 2 dec 2026)
  const MW = await mywayDag(kv, d);
  const camps = [], proj = {}, alarmen = [];
  for (const [net, lijst] of [['propeller', pa], ['mondiad', mo]]) for (const r of lijst) {
    const p = projectVan(r.naam); if (p === 'amazon' || (!r.kliks && !r.kosten)) continue;
    const k = net + '|' + r.camp, m = C[k] || {}, u = U[k] || {}, x = X[k] || {}, y = Y[k] || {};
    const c1 = { net, camp: r.camp, naam: String(r.naam || '').slice(0, 90), project: p, nl: isNL(r.naam), kliks: r.kliks, kosten: r2(r.kosten), bezoek: Math.max(N(m.n), N(x.v)), mens: Math.max(N(m.mens), N(x.m), N(u.echt)), /* 25 nov: ook de uitkomst echt van de wissel (WAM-dossiers: 62 echt, toch stilgezet op geen mens) */ dc: N(m.dc), actie: N(u.actie) + N(x.actie), aanmelding: Math.max(N(u.aanmelding) + N(x.aanmelding), N(y.aanmelding)), koop: N(u.koop) };
    if (p === 'shop') { c1.mens = null; c1.mensBron = 'shoptrechter per uur'; }
    if (p === 'sealed') { const w = MW[String(r.camp)]; c1.mens = null; c1.mensBron = 'MyWay meet geen mens per campagne'; if (w) { c1.bezoek = Math.max(c1.bezoek, N(w.zichtbaar)); c1.actie += N(w.start) + N(w.vervolg); c1.start = N(w.start); c1.vervolg = N(w.vervolg); } if (!(w && w.zichtbaarGemeten) && !['12205961', '12209496'].includes(String(r.camp))) c1.aankomstOnbekend = true; }
    c1.aankomst = pct(c1.bezoek, c1.kliks); c1.mensPct = pct(c1.mens, c1.bezoek); c1.perLid = c1.aanmelding ? r2(c1.kosten / c1.aanmelding) : null; c1.perMens = c1.mens ? Math.round(1000 * c1.kosten / c1.mens) / 1000 : null;
    camps.push(c1);
    for (const sl of [p, p + (c1.nl ? '|NL' : '|rest')]) { const t = proj[sl] || (proj[sl] = { kliks: 0, kosten: 0, bezoek: 0, mens: 0, actie: 0, aanmelding: 0, koop: 0, campagnes: 0, gemeten: 0 }); for (const f of ['kliks', 'kosten', 'bezoek', 'mens', 'actie', 'aanmelding', 'koop']) t[f] += N(c1[f]); t.campagnes++; if (c1.bezoek) t.gemeten++; }
  }
  for (const [k, t] of Object.entries(proj)) { if (k.startsWith('shop')) t.mens = null; t.kosten = r2(t.kosten); t.aankomst = pct(t.bezoek, t.kliks); t.mensPct = t.mens == null ? null : pct(t.mens, t.bezoek); t.perLid = t.aanmelding ? r2(t.kosten / t.aanmelding) : null; t.perMens = t.mens ? Math.round(1000 * t.kosten / t.mens) / 1000 : null; }

  // alarmen per campagne
  for (const c1 of camps) {
    const pr = proj[c1.project] || {}, label = NAAM[c1.project] + (c1.nl ? ' NL' : '') + ' ' + c1.net + ' ' + c1.camp + ' (' + c1.naam.slice(0, 60) + ')';
    if (!GEMETEN.has(c1.project)) continue;
    if (c1.aankomstOnbekend) continue;
    if (c1.kliks >= EG.minKliks && c1.bezoek === 0 && pr.gemeten > 0) alarmen.push({ soort: 'eigen', sleutel: 'kapot|' + c1.net + '|' + c1.camp, tekst: label + ': ' + c1.kliks + ' kliks afgerekend ($' + c1.kosten + ') en 0 bezoeken gemeten. Pagina of meting kapot?' });
    else if (c1.kliks >= EG.minKliks && c1.bezoek > 0 && c1.aankomst < EG.aankomst) alarmen.push({ soort: 'eigen', sleutel: 'aankomst|' + c1.net + '|' + c1.camp, tekst: label + ': maar ' + c1.aankomst + '% van ' + c1.kliks + ' afgerekende kliks kwam aan (' + c1.bezoek + ' bezoeken).' });
    if (c1.mens !== null && c1.kosten >= EG.geldZonderMens && c1.bezoek >= EG.minBezoek && c1.mens === 0) alarmen.push({ soort: 'eigen', sleutel: 'geenmens|' + c1.net + '|' + c1.camp, tekst: label + ': $' + c1.kosten + ' vandaag, ' + c1.bezoek + ' bezoeken en geen enkel echt mens.' });
    if (c1.project === 'todayin') {
      if (c1.kosten >= EG.tiGeenLid && c1.aanmelding === 0) alarmen.push({ soort: 'todayin', sleutel: 'geenlid|' + c1.net + '|' + c1.camp, tekst: label + ': $' + c1.kosten + ' vandaag en nog geen aanmelding (' + c1.mens + ' echte mensen).' });
      else if (c1.kosten >= EG.tiDuurMin && c1.perLid > EG.tiDuurFactor * DOEL_LID) alarmen.push({ soort: 'todayin', sleutel: 'duurlid|' + c1.net + '|' + c1.camp, tekst: label + ': $' + c1.perLid + ' per lid (' + c1.aanmelding + ' leden voor $' + c1.kosten + '), doel $' + DOEL_LID.toFixed(2) + '.' });
    }
  }

  // Yoors Shop per uur: hele trechter, rode lekken van het laatste hele uur, en elke verkoop
  let winkel = null;
  try {
    // alle uren van dag d (UTC) tot nu, zodat ook een eerdere dag na te rekenen is (hoogstens 72 uur terug)
    const uren = Math.min(72, Math.max(2, Math.ceil((Date.now() - Date.parse(d + 'T00:00:00Z')) / 3600e3)));
    const st = await uurStand(kv, uren);
    const vanDag = st.rijen.filter(r => new Date(r.t).toISOString().slice(0, 10) === d);
    const paAan = r => N((r.net.pa || {}).dv) + N((r.net.pa || {}).view);
    const som = f => vanDag.reduce((a, r) => a + (typeof f === 'function' ? f(r) : N(r[f])), 0);
    const dag = { uren: vanDag.length, paKliks: som('paKliks'), paKosten: r2(som('paKosten')), paAangekomen: som(paAan), aangekomen: som('aangekomen'), echt: som('echt'), tik: som('tik'), cart: som('cart'), afreken: som('afreken'), betaal: som('betaal'), fout: som('fout'), koop: som('koop'), omzet: r2(som('omzet') / 100) };
    dag.pctAan = pct(dag.paAangekomen, dag.paKliks); dag.pctEcht = pct(dag.echt, dag.aangekomen);
    const vorig = d === new Date().toISOString().slice(0, 10) ? (st.rijen[1] || null) : null;
    winkel = { dag, pa: st.pa, laatsteUur: vorig ? { uur: vorig.uur, paKliks: vorig.paKliks, paKosten: vorig.paKosten, aangekomen: vorig.aangekomen, echt: vorig.echt, cart: N(vorig.cart), koop: N(vorig.koop), pctAan: vorig.pctAan, pctEcht: vorig.pctEcht, lekken: vorig.lekken } : null };
    // twee metingen naast elkaar: Clickmind (cm.js per campagne) en de shoptrechter (eigen pixel per net). Ziet de shoptrechter
    // veel meer PA-bezoekers aankomen, dan mist cm.js bezoeken en zegt de aankomst per campagne te weinig: dan geen alarm per campagne.
    const sh = proj.shop;
    if (sh) { sh.aankomstTrechter = dag.pctAan; sh.meetgat = !!(dag.paAangekomen >= 20 && N(sh.bezoek) * 2 < dag.paAangekomen); }
    if (vorig) for (const l of vorig.lekken || []) if (l.ernst === 'rood') alarmen.push({ soort: 'shop', sleutel: 'shoplek|' + l.waar + '|' + d, tekst: 'Yoors Shop ' + vorig.uur + ': ' + l.tekst });
    if (dag.koop > 0) alarmen.push({ soort: 'shop', sleutel: 'shopkoop|' + d + '|' + dag.koop, tekst: 'Yoors Shop: ' + dag.koop + ' verkoop vandaag, samen €' + dag.omzet + ' (' + dag.cart + ' winkelwagens, ' + dag.echt + ' echte mensen).' });
  } catch (e) { winkel = { fout: String(e.message || e).slice(0, 120) }; }
  if (proj.shop && proj.shop.meetgat) {
    for (let i = alarmen.length - 1; i >= 0; i--) if (/^(aankomst|kapot)\|/.test(alarmen[i].sleutel) && /^Yoors Shop/.test(alarmen[i].tekst)) alarmen.splice(i, 1);
    alarmen.push({ soort: 'eigen', sleutel: 'shopmeetgat|' + d, tekst: 'Yoors Shop: Clickmind telt ' + proj.shop.bezoek + ' bezoeken van ' + proj.shop.kliks + ' PA-kliks, de shoptrechter ' + winkel.dag.paAangekomen + ' van ' + winkel.dag.paKliks + ' (' + winkel.dag.pctAan + '%). De meting per campagne op yoo.rs mist bezoeken; aankomst per campagne tijdelijk niet beoordeeld.' });
  }

  // controle op de koppeling winactie -> Clickmind (26 nov): adressen die de shop zelf telde tegen wat per campagne in mm:cu staat
  if (proj.shop && d > '2026-11-26') { try { const { adresMeetgat } = await import('./doelketen.js'); const sa = N(await kv.raw(['GET', 'c:sh-d' + d.replace(/-/g, '') + '-pa-mail'])); proj.shop.adressenShop = sa; const t = adresMeetgat(sa, camps.filter(c1 => c1.project === 'shop' && c1.net === 'propeller').reduce((a, c1) => a + N(c1.aanmelding), 0)); if (t) alarmen.push({ soort: 'eigen', sleutel: 'shopadres|' + d, tekst: t }); } catch (e) {} }

  camps.sort((a, b) => b.kosten - a.kosten);
  return { projecten: proj, campagnes: camps.slice(0, 60), winkel, alarmen, doelLid: DOEL_LID };
}
