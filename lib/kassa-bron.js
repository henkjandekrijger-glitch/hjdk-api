// Kassa per bron en de Verder-proef (Kadoly-OnO 0w09qy, 3 dec 2026: "niets verbouwen wat al live staat; wel meten per bron").
// Waarom: de kassateller telde organisch (Google, gratis Shopping, gids, mail, direct) en betaald verkeer (push, social) door elkaar,
// terwijl push-bezoekers zonder echt-mens-signaal de conclusies vervuilden. Hier wordt elke kassabezoeker één keer per dag en per stap
// gedeeld naar bron en groep, en de Verder-proef (a met Verder-scherm, b zonder) per arm vergeleken.
// Alleen hashes en tellers; geen IP, geen adres. cm.js stuurt de beacons (fn/mm.js op=bezoek met k=aan|kassa|betaal).

export const PUSH_NETTEN = new Set(['md', 'pa', 'ra', 'ca', 'mg']);
export const SOCIAL_BETAALD = new Set(['tt', 'wh']);
const PUSH_SRC = /propeller|mondiad|richads|clickadu|mgid|push|pops?\b|native/i;

// Eén bezoeker -> bron en groep, uit de herkomst die cm.js bewaarde (laatste aanraking, anders eerste).
export function bronVanTouch(t) {
  t = t && typeof t === 'object' ? t : {};
  const s = String(t.utm_source || '').toLowerCase(), m = String(t.utm_medium || '').toLowerCase(), r = String(t.r || '').toLowerCase();
  if (t.gclid || t.gbraid || t.wbraid) return { groep: 'betaald', bron: 'google-ads' };
  if (t.msclkid) return { groep: 'betaald', bron: 'bing-ads' };
  if (t.ttclid) return { groep: 'social', bron: 'tiktok' };
  if (t.fbclid || t.wacid) return { groep: 'social', bron: 'meta' };
  if (t.epik) return { groep: 'social', bron: 'pinterest' };
  if (PUSH_SRC.test(s) || /^(push|pop|native)$/.test(m)) return { groep: 'push', bron: s || 'push' };
  if (t.srsltid) return { groep: 'organisch', bron: 'google-shopping' };
  if (m === 'gids' || /gids\.kadoly/.test(s) || /gids\.kadoly/.test(r)) return { groep: 'organisch', bron: 'gids' };
  if (/mail/.test(m) || /mail|nieuwsbrief/.test(s)) return { groep: 'organisch', bron: 'mail' };
  if (/social/.test(m) || /pinterest|instagram|facebook|tiktok/.test(s)) return { groep: 'social', bron: s || 'social' };
  if (t.hj || t.mmc) return { groep: 'push', bron: 'klikregister' }; // klik via /go zonder netwerknaam: betaald klikregister
  if (/(^|\.)google\./.test(r)) return { groep: 'organisch', bron: 'google' };
  if (/bing|duckduckgo|ecosia|yahoo/.test(r)) return { groep: 'organisch', bron: 'zoek-overig' };
  if (/facebook|instagram|tiktok|pinterest|^t\.co$|reddit/.test(r)) return { groep: 'social', bron: r.replace(/^www\./, '').slice(0, 30) };
  if (!r) return { groep: 'organisch', bron: 'direct' };
  return { groep: 'organisch', bron: 'verwijzing' };
}

// Klikregister (rec.s = netwerkcode, rec.z = zone) -> groep. Organische klikken lopen ook via /go met net x (zone og = gids, o<k> = eigen post).
export function groepVanNet(net, zone) {
  if (PUSH_NETTEN.has(net)) return 'push';
  if (SOCIAL_BETAALD.has(net) || net === 'pi') return 'social';
  if (net === 'x') return /^og$/.test(String(zone || '')) ? 'organisch' : /^o/.test(String(zone || '')) ? 'social' : 'organisch';
  return 'organisch';
}

export const dagSleutel = (d = new Date()) => d.toISOString().slice(0, 10);
const STAPPEN = ['aan', 'kassa', 'betaal'];

// Eén beacon van cm.js. Eenmaal per bezoeker, dag en stap geteld. kv.raw = Redis-opdracht.
export async function kassaMeld(kv, vid, stap, pv, nu = new Date()) {
  if (!/^[0-9a-f]{16}$/.test(String(vid || '')) || !STAPPEN.includes(stap)) return { ok: false };
  const dag = dagSleutel(nu); pv = /^[ab]$/.test(String(pv || '')) ? pv : '';
  let rec = null; try { rec = await kv.get('cmv:' + vid); } catch (e) {}
  const b = bronVanTouch((rec && (rec.lt || rec.ft)) || null);
  const setKey = 'cmk:s:' + dag + ':' + stap + (pv ? ':' + pv : '');
  let nieuw = 1; try { nieuw = await kv.raw(['SADD', setKey, vid]); await kv.raw(['EXPIRE', setKey, String(40 * 86400)]); } catch (e) { return { ok: false }; }
  if (nieuw !== 1) return { ok: true, dubbel: true };
  try {
    await kv.raw(['HINCRBY', 'cmk:tel', dag + '|' + stap + '|' + b.groep + '|' + b.bron, '1']); await kv.raw(['EXPIRE', 'cmk:tel', String(90 * 86400)]);
    if (pv) { await kv.raw(['HINCRBY', 'cmk:pv', dag + '|' + pv + '|' + stap, '1']); await kv.raw(['EXPIRE', 'cmk:pv', String(90 * 86400)]); }
  } catch (e) {}
  return { ok: true, groep: b.groep, bron: b.bron };
}

// Alle velden van een hash als { veld: getal }.
function hashNaarObj(ruw) { const o = {}; if (!Array.isArray(ruw)) return o; for (let i = 0; i + 1 < ruw.length; i += 2) o[ruw[i]] = Number(ruw[i + 1]) || 0; return o; }

export const MIN_PER_ARM = 100; // echte kassabezoekers per arm voordat de Verder-proef een winnaar krijgt

// Pure beslisser: winnaar pas bij >= MIN_PER_ARM kassabezoekers (na 5 s zichtbaar) per arm, op betaalknop-per-kassabezoeker.
export function verderWinnaar(a, b, min = MIN_PER_ARM) {
  const kA = Number(a && a.kassa) || 0, kB = Number(b && b.kassa) || 0;
  if (kA < min || kB < min) return { winnaar: null, reden: 'nog te weinig: a ' + kA + ', b ' + kB + ' van ' + min + ' echte kassabezoekers per arm' };
  const rA = (Number(a.betaal) || 0) / kA, rB = (Number(b.betaal) || 0) / kB;
  if (rA === rB) return { winnaar: 'a', reden: 'gelijk; het huidige scherm blijft', ratioA: rA, ratioB: rB };
  return { winnaar: rB > rA ? 'b' : 'a', reden: 'betaalknop per kassabezoeker: a ' + (rA * 100).toFixed(1) + '%, b ' + (rB * 100).toFixed(1) + '%', ratioA: rA, ratioB: rB };
}

export async function kassaLees(kv, dagen = 7, nu = new Date()) {
  const van = dagSleutel(new Date(nu.getTime() - (dagen - 1) * 864e5));
  let tel = {}, pvT = {}; try { tel = hashNaarObj(await kv.raw(['HGETALL', 'cmk:tel'])); pvT = hashNaarObj(await kv.raw(['HGETALL', 'cmk:pv'])); } catch (e) {}
  const groepen = {}, bronnen = {};
  for (const [k, n] of Object.entries(tel)) { const [d, stap, groep, bron] = k.split('|'); if (d < van) continue; const g = groepen[groep] = groepen[groep] || { aan: 0, kassa: 0, betaal: 0 }; g[stap] = (g[stap] || 0) + n; const bk = groep + ':' + bron, bo = bronnen[bk] = bronnen[bk] || { groep, bron, aan: 0, kassa: 0, betaal: 0 }; bo[stap] = (bo[stap] || 0) + n; }
  const arm = { a: { aan: 0, kassa: 0, betaal: 0 }, b: { aan: 0, kassa: 0, betaal: 0 } };
  for (const [k, n] of Object.entries(pvT)) { const [d, pv, stap] = k.split('|'); if (d < van || !arm[pv]) continue; arm[pv][stap] = (arm[pv][stap] || 0) + n; }
  // De proef zelf kijkt naar alles sinds het begin (90 dagen), niet naar het kijkvenster.
  const totaal = { a: { aan: 0, kassa: 0, betaal: 0 }, b: { aan: 0, kassa: 0, betaal: 0 } };
  for (const [k, n] of Object.entries(pvT)) { const [, pv, stap] = k.split('|'); if (totaal[pv]) totaal[pv][stap] = (totaal[pv][stap] || 0) + n; }
  const uitslag = verderWinnaar(totaal.a, totaal.b);
  let vast = null; try { vast = await kv.get('cmk:verder:winnaar'); } catch (e) {}
  if (!vast && uitslag.winnaar) { vast = { arm: uitslag.winnaar, at: nu.toISOString(), cijfers: totaal, reden: uitslag.reden }; try { await kv.set('cmk:verder:winnaar', vast); } catch (e) {} }
  return { ok: true, dagen, van, groepen, bronnen: Object.values(bronnen).sort((x, y) => y.kassa - x.kassa), verder: { venster: arm, sindsBegin: totaal, minPerArm: MIN_PER_ARM, uitslag, standaard: vast ? vast.arm : null, vastgelegd: vast } };
}

// Bestellingen: een verlopen PayPal-order van een pushbezoeker zonder echt-mens-signaal is geen verlopen betaling maar een bot- of tikbezoek.
export function verlopenZonderMens(b) {
  if (!b || !/expir|verlop/i.test(String(b.status || ''))) return false;
  if (!/paypal/i.test(String(b.methode || ''))) return false;
  if (!PUSH_NETTEN.has(String(b.net || ''))) return false;
  return !(Array.isArray(b.stappen) && b.stappen.includes('echt'));
}
