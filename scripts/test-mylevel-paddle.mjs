// Droge run van de MyLevel-meting uit Paddle (lib/mylevel-paddle.js) met een nep-antwoord. Draai: node scripts/test-mylevel-paddle.mjs
import { telVerkopen, meetPaddle, ververs } from '../lib/mylevel-paddle.js';
const ok = (c, n) => { if (!c) { console.log('FOUT', n); process.exitCode = 1; } };
const producten = [{ id: 'pro_ml', name: 'MyLevel CDL oefentests', status: 'active' }, { id: 'pro_x', name: 'Ander ding' }];
const tx = (id, o = {}) => ({ id, status: 'completed', customer_id: 'ctm_' + id, currency_code: 'USD', billed_at: '2026-12-01T10:00:00Z', items: [{ price: { product_id: 'pro_ml' } }], details: { totals: { grand_total: '1999' } }, ...o });
const transacties = [
  tx('txn_goed'),
  tx('txn_gratis', { details: { totals: { grand_total: '0' } } }),
  tx('txn_test', { custom_data: { test: true } }),
  tx('txn_refund'),
  tx('txn_ander', { items: [{ price: { product_id: 'pro_x' } }] }),
  tx('txn_open', { status: 'ready' }),
  tx('txn_oud', { billed_at: '2026-11-10T10:00:00Z' }),
  tx('txn_goed'), // zelfde id twee keer
  tx('txn_dub2', { customer_id: 'ctm_txn_goed', billed_at: '2026-12-01T12:00:00Z' }), // zelfde klant, zelfde product, binnen 24 uur
];
const aanp = [{ action: 'refund', status: 'approved', transaction_id: 'txn_refund' }, { action: 'refund', status: 'rejected', transaction_id: 'txn_goed' }];
const r = telVerkopen({ producten, transacties, aanpassingen: aanp });
ok(r.nu === 1 && r.verkopen[0].id === 'txn_goed', 'alleen de echte verkoop telt: ' + JSON.stringify(r.uitgesloten));
const u = r.uitgesloten; ok(u.gratis === 1 && u.test === 1 && u.terugbetaald === 1 && u.anderProduct === 1 && u.nietAfgerond === 1 && u.voorStart === 1 && u.dubbel === 2, 'uitsluitingen: ' + JSON.stringify(u));
ok(telVerkopen({ producten, transacties: [], aanpassingen: [] }).nu === 0, 'lege lijst is echt 0 als de bron antwoordt');

// zonder sleutel: onbekend, geen getal
let m = await meetPaddle({ env: {}, fetchFn: () => { throw new Error('mag niet bellen'); } });
ok(!m.ok && m.onbekend && m.nu === undefined && /ontbreekt/.test(m.reden), 'zonder sleutel onbekend');
m = await meetPaddle({ env: { PADDLE_API_KEY: 'pdl_sdbx_apikey_x' }, fetchFn: () => { throw new Error('mag niet bellen'); } });
ok(!m.ok && m.onbekend, 'sandbox-sleutel telt niet');

// met sleutel en nep-API
const aanroepen = [];
const fetchFn = async (url, o) => { aanroepen.push(url); ok(o.headers.authorization === 'Bearer live_key', 'bearer');
  const data = url.includes('/products') ? producten : url.includes('/adjustments') ? aanp : transacties;
  return { ok: true, status: 200, json: async () => ({ data, meta: { pagination: { has_more: false } } }) }; };
m = await meetPaddle({ env: { PADDLE_API_KEY: 'live_key' }, fetchFn, nu: Date.parse('2026-12-03T10:00:00Z') });
ok(m.ok && m.nu === 1 && /2026-12-03 Paddle/.test(m.gemeten) && aanroepen.length === 3, 'meting met sleutel');
ok(!JSON.stringify(m).includes('live_key'), 'sleutel nooit in het resultaat');
m = await meetPaddle({ env: { PADDLE_API_KEY: 'live_key' }, fetchFn: async () => ({ ok: false, status: 403, json: async () => ({}) }) });
ok(!m.ok && /403/.test(m.reden) && m.nu === undefined, 'fout geeft onbekend, geen 0');

// ververs bewaart, en vraagt niet elk bezoek opnieuw
const S = new Map(), kv = { get: async k => S.get(k) ?? null, set: async (k, v) => { S.set(k, v); } };
let n = 0; const f2 = async (...a) => { n++; return fetchFn(...a); };
await ververs(kv, { env: { PADDLE_API_KEY: 'live_key' }, fetchFn: f2, nu: Date.parse('2026-12-03T10:00:00Z') });
const a = n; await ververs(kv, { env: { PADDLE_API_KEY: 'live_key' }, fetchFn: f2, nu: Date.parse('2026-12-03T11:00:00Z') });
ok(n === a && S.get('hjdk:mylevel:paddle').nu === 1, 'binnen 6 uur niet opnieuw');
S.clear(); const z = await ververs(kv, { env: {}, nu: Date.parse('2026-12-03T10:00:00Z') });
ok(!z.ok && !('nu' in z) && !JSON.stringify([...S.values()]).includes('"nu"'), 'zonder sleutel wordt geen nu bewaard');
console.log(process.exitCode ? 'MISLUKT' : 'mylevel-paddle: alles goed');
