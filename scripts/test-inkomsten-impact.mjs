// Test van Impact als bron in lib/inkomsten.js en de terugmelding in lib/aff.js (4 dec 2026).
// Draait zonder Redis: kv.raw/get/set zijn een kleine geheugenversie. Run: node scripts/test-inkomsten-impact.mjs
import assert from 'node:assert/strict';
import { inkomsten, inkomstenHtml, aankopenMeting, meetKeuzehulpen, IMPACT_RAPPORT_TOT } from '../lib/inkomsten.js';
import { terug, stand } from '../lib/aff.js';
import { kv } from '../lib/db.js';

const realFetch = globalThis.fetch, oldToken = process.env.AWIN_TOKEN; process.env.AWIN_TOKEN = 'test-only';
const dag = i => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);

// geheugen-Redis: string, hash en NX/EX voor de opdrachten die aff.js en inkomsten.js gebruiken
let S = new Map(), H = new Map();
const hash = k => H.get(k) || (H.set(k, new Map()), H.get(k));
kv.raw = async a => {
  const [c, k, ...r] = a;
  if (c === 'GET') return S.has(k) ? S.get(k) : null;
  if (c === 'EXISTS') return S.has(k) ? 1 : 0;
  if (c === 'SET') { if (r.includes('NX') && S.has(k)) return null; S.set(k, r[0]); return 'OK'; }
  if (c === 'HINCRBY' || c === 'HINCRBYFLOAT') { const h = hash(k); h.set(r[0], String(Number(h.get(r[0]) || 0) + Number(r[1]))); return h.get(r[0]); }
  if (c === 'HGETALL') return [...(H.get(k) || new Map()).entries()].flat();
  if (c === 'EXPIRE' || c === 'LPUSH' || c === 'LTRIM') return 1;
  if (c === 'LRANGE') return [];
  throw new Error('onbekend ' + c);
};
const kvS = new Map(); kv.get = async k => (kvS.has(k) ? kvS.get(k) : null); kv.set = async (k, v) => { kvS.set(k, v); return 'OK'; };

function res(v, ok = true, status = 200) { return { ok, status, json: async () => v }; }
// bol: één kz_-order op dag(3) en één Yoors-order (br_, betaalde zone) op dag(4); Awin: één transactie op dag(5), één afgewezen op dag(2)
const bolAntw = { ok: true, byDay: { [dag(3)]: { commission: 2, orders: 1 }, [dag(4)]: { commission: 3.97, orders: 1 } }, byDayGroup: { [dag(3)]: { 'kz_thuisbatterij · keuzehulp.best onbetaald': { orders: 1 } }, [dag(4)]: { 'br_afvalemmer-kiezen-voor-k · betaald zone 1': { orders: 1 } } }, total: { commission: 5.97, orders: 2 } };
const awinAntw = [{ transactionDate: dag(5) + 'T10:00:00', commissionAmount: { amount: 1.5 }, commissionStatus: 'approved', advertiserId: 1 }, { transactionDate: dag(2) + 'T10:00:00', commissionAmount: { amount: 9 }, commissionStatus: 'declined', advertiserId: 1 }];
function mocks({ bolR = bolAntw, awinR = awinAntw } = {}) { globalThis.fetch = async u => String(u).includes('api.awin.com') ? res(awinR) : res(bolR); }
const zetKlik = async (id, p) => { S.set('aff:k:' + id, JSON.stringify({ p, s: 'test', t: Date.now(), bot: 0 })); };

try {
  // 1. Impact niet bevestigd, maar volledige dagen t/m IMPACT_RAPPORT_TOT zijn bevestigd nul (Impact-rapport): de meting van 7 volledige dagen die daarin valt is bekend
  mocks();
  let x = await inkomsten(8);
  const alleDagenGedekt = x.rijen.slice(1, 8).every(r => r.dag <= IMPACT_RAPPORT_TOT);
  if (alleDagenGedekt) { assert.equal(x.perBron.impact.ok, true); assert.equal(x.aankopen.perBron.impact, 0); }
  else { assert.equal(x.aankopen.nu, null); assert.ok(x.aankopen.onbekend.includes('impact')); assert.equal(x.aankopen.perBron.impact, null); }
  // vandaag (na het rapport) is zonder bevestiging onbekend, nooit 0
  assert.equal(x.rijen[0].impact, null); assert.equal(x.compleet, false); assert.equal(x.vandaag, null);
  assert.equal(x.perBron.impact.totaal, null); assert.match(x.perBron.impact.fout, /niet bevestigd/);
  const html = inkomstenHtml(x); assert.match(html, /Het totaal is onvolledig/); assert.match(html, /impact/);

  // 2. Impact bevestigd (eerste terugmelding lang geleden): alle dagen bekend, aankopen = kz-orders bol + Awin (niet afgewezen) + Impact
  S.set('aff:pb:impact:eerste', JSON.stringify({ t: Date.parse('2026-01-01T00:00:00Z'), echt: true }));
  x = await inkomsten(8);
  assert.equal(x.compleet, true); assert.equal(x.perBron.impact.ok, true); assert.equal(x.perBron.impact.totaal, 0);
  assert.equal(x.aankopen.perBron.bol, 1, 'alleen de kz_-order telt, de Yoors-order niet');
  assert.equal(x.aankopen.perBron.awin, 1, 'afgewezen Awin telt niet');
  assert.equal(x.aankopen.perBron.impact, 0); assert.equal(x.aankopen.aankopen, 2); assert.equal(x.aankopen.nu, Math.round(2 / 7 * 100) / 100);
  assert.equal(x.vandaag, 0); // echte nul na bevestiging

  // 3. terugmelding van Impact: verkoop telt, dubbel telt niet, onbekend klik-ID telt niet, test met 000000000000 telt niet
  await zetKlik('abcdef012345', 'jackery-nl');
  let r = await terug({ net: 'impact', sub: 'abcdef012345', bedrag: '199', commissie: '12', actie: 'A1', status: 'PENDING' });
  assert.equal(r.ok, true); assert.equal(r.gekoppeld, true);
  r = await terug({ net: 'impact', sub: 'abcdef012345', bedrag: '199', commissie: '12', actie: 'A1', status: 'APPROVED' }); assert.equal(r.dubbel, true);
  r = await terug({ net: 'impact', sub: '000000000000', bedrag: '1', commissie: '1', actie: 'TEST1', status: 'PENDING' }); assert.equal(r.ok, false);
  r = await terug({ net: 'impact', sub: 'ffffffffffff', bedrag: '1', commissie: '1', actie: 'X9', status: 'PENDING' }); assert.equal(r.ok, false);
  mocks(); x = await inkomsten(8);
  assert.equal(x.rijen[0].aankopen.impact, 1); assert.equal(x.rijen[0].impact, 12); assert.equal(x.vandaag, 12 + 0 + 0);

  // 4. ingetrokken verkoop gaat van de dag af, één keer; een ingetrokken verkoop die nooit geteld werd doet niets
  r = await terug({ net: 'impact', sub: 'abcdef012345', bedrag: '199', commissie: '0', actie: 'A1', status: 'REVERSED' }); assert.equal(r.teruggedraaid, true);
  r = await terug({ net: 'impact', sub: 'abcdef012345', bedrag: '199', commissie: '0', actie: 'A1', status: 'REVERSED' }); assert.equal(r.teruggedraaid, false);
  r = await terug({ net: 'impact', sub: 'abcdef012345', bedrag: '5', commissie: '1', actie: 'NOOIT', status: 'REVERSED' }); assert.equal(r.teruggedraaid, false);
  mocks(); x = await inkomsten(8); assert.equal(x.rijen[0].aankopen.impact, 0); assert.equal(x.rijen[0].impact, 0);

  // 5. bevestiging: alleen een echte terugmelding (actie-ID aanwezig, geen {macro}-resten) zet aff:pb:impact:eerste
  S.delete('aff:pb:impact:eerste');
  await terug({ net: 'impact', sub: '{SubId1}', actie: '{ActionId}' }); assert.equal(S.has('aff:pb:impact:eerste'), false);
  await terug({ net: 'impact', sub: 'abcdef012345' }); assert.equal(S.has('aff:pb:impact:eerste'), false, 'zonder actie-ID geen bevestiging');
  await terug({ net: 'awin', sub: 'abcdef012345', actie: 'W1' }); assert.equal(S.has('aff:pb:impact:eerste'), false, 'Awin bevestigt Impact niet');
  await terug({ net: 'impact', sub: '000000000000', actie: 'TESTPING' }); assert.equal(S.has('aff:pb:impact:eerste'), true, 'een echte test uit Impact bevestigt wel');
  let st = await stand(); assert.equal(st.impactTerugmelding.bevestigd, true); assert.match(st.terugmeldUrl.impact, /\{Status\}/);

  // 6. na het rapport en zonder bevestiging: een dag in het venster is onbekend en de meting blijft onbekend (nooit 0)
  S.delete('aff:pb:impact:eerste'); mocks(); x = await inkomsten(8);
  const m = aankopenMeting(x, 7);
  if (!alleDagenGedekt) assert.equal(m.nu, null);
  assert.equal(aankopenMeting({ rijen: [], perBron: {} }, 7).nu, null, 'te weinig dagen is onbekend');

  // 7. bol zonder indeling (oude API): aankopen onbekend, geen 0
  S.set('aff:pb:impact:eerste', JSON.stringify({ t: Date.parse('2026-01-01T00:00:00Z') }));
  mocks({ bolR: { ok: true, byDay: {}, total: { commission: 0, orders: 0 } } }); x = await inkomsten(8);
  assert.equal(x.aankopen.nu, null); assert.deepEqual(x.aankopen.onbekend, ['bol']); assert.equal(x.aankopen.perBron.awin, 1);

  // 8. Awin stil: onbekend; Awin ok maar leeg: echte nul
  mocks({ awinR: null }); globalThis.fetch = async u => String(u).includes('api.awin.com') ? res(null, false, 503) : res(bolAntw);
  x = await inkomsten(8); assert.equal(x.aankopen.nu, null); assert.deepEqual(x.aankopen.onbekend, ['awin']);
  mocks({ awinR: [] }); x = await inkomsten(8); assert.equal(x.aankopen.perBron.awin, 0); assert.equal(x.aankopen.nu, Math.round(1 / 7 * 100) / 100);

  // 9. meetKeuzehulpen: zet alleen bij een bekende meting, en niet opnieuw bij dezelfde waarde; onbekend zet niets
  const gezet = []; const zet = async b => { gezet.push(b); return { ok: true }; };
  let o = await meetKeuzehulpen({ zet }); assert.equal(o.gezet, true); assert.equal(gezet.length, 1); assert.equal(gezet[0].project, 'keuzehulpen'); assert.equal(gezet[0].nu, o.nu); assert.match(gezet[0].gemeten, /7 volledige dagen/);
  o = await meetKeuzehulpen({ zet }); assert.equal(o.gezet, false); assert.equal(o.reden, 'ongewijzigd'); assert.equal(gezet.length, 1);
  globalThis.fetch = async u => String(u).includes('api.awin.com') ? res(null, false, 503) : res(bolAntw);
  o = await meetKeuzehulpen({ zet }); assert.equal(o.gezet, false); assert.equal(o.nu, null); assert.match(o.reden, /onbekend: awin/); assert.equal(gezet.length, 1);
  assert.equal(kvS.get('ink:meting:laatst').nu, null);
  o = await meetKeuzehulpen({ zet, droog: true }); assert.equal(gezet.length, 1);
  console.log('Inkomsten met Impact: dekking, onbekend nooit 0, aankopen per bron, terugmelding, intrekking, bevestiging en meting gecontroleerd.');
} finally { globalThis.fetch = realFetch; if (oldToken === undefined) delete process.env.AWIN_TOKEN; else process.env.AWIN_TOKEN = oldToken; }
