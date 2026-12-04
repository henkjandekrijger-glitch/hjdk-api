// Test (4 dec 2026, OnO jgfp7o): retourZet is idempotent en schrijft alleen met uitvoeren; productData telt GTIN en identifier_exists. Draait zonder netwerk (fetch is nagebootst).
import assert from 'node:assert/strict';
import { retourZet, productData } from '../lib/merchant.js';
import { leesFeed } from '../lib/gratisvoorstel.js';
const aanroepen = []; let beleid = [{ name: 'accounts/1/onlineReturnPolicies/7', label: 'default', countries: ['NL'], policy: { type: 'NUMBER_OF_DAYS_AFTER_DELIVERY', days: '30' }, returnShippingFee: { type: 'FIXED', fixedFee: { amountMicros: '5000000', currencyCode: 'EUR' } } }];
const producten = [
  { offerId: 'a', productAttributes: { brand: 'Mica Decorations', gtins: ['123'] }, productStatus: { itemLevelIssues: [{ code: 'availability_updated', attribute: 'availability', reportingContext: 'SHOPPING_ADS', severity: 'NOT_IMPACTED' }] } },
  { offerId: 'b', productAttributes: { brand: 'Mica Decorations', availability: 'IN_STOCK' } },
  { offerId: 'c', productAttributes: { brand: 'Kadoly', identifierExists: false } },
  { offerId: 'd', productAttributes: {} } ];
globalThis.fetch = async (u, o = {}) => { aanroepen.push([o.method || 'GET', String(u).replace('https://merchantapi.googleapis.com/', ''), o.body || null]);
  const j = String(u).includes('onlineReturnPolicies') && (o.method || 'GET') === 'GET' ? { onlineReturnPolicies: beleid } : String(u).includes('/products?') ? { products: producten } : (o.body ? JSON.parse(o.body) : {});
  return { ok: true, status: 200, json: async () => (o.method === 'PATCH' ? Object.assign({}, beleid[0], j) : j) }; };
const gewenst = { label: 'default', countries: ['NL'], policy: { type: 'NUMBER_OF_DAYS_AFTER_DELIVERY', days: 14 }, returnShippingFee: { type: 'CUSTOMER_PAYING_ACTUAL_FEE' } };
let r = await retourZet('t', '1', gewenst); assert.equal(r.droog, true); assert.equal(r.actie, 'wijzig'); assert.deepEqual(r.verschil.sort(), ['policy', 'returnShippingFee']);
assert.equal(aanroepen.filter(a => a[0] !== 'GET').length, 0, 'droge run schrijft niets');
r = await retourZet('t', '1', gewenst, { uitvoeren: true }); assert.equal(r.gedaan, 'gewijzigd'); const patch = aanroepen.find(a => a[0] === 'PATCH'); assert.ok(patch[1].includes('updateMask=policy,returnShippingFee')); assert.ok(!('label' in JSON.parse(patch[2])));
beleid = [Object.assign({}, beleid[0], { policy: { type: 'NUMBER_OF_DAYS_AFTER_DELIVERY', days: '14' }, returnShippingFee: { type: 'CUSTOMER_PAYING_ACTUAL_FEE' } })];
const n0 = aanroepen.length; r = await retourZet('t', '1', gewenst, { uitvoeren: true }); assert.equal(r.al, true); assert.equal(aanroepen.slice(n0).filter(a => a[0] !== 'GET').length, 0, 'tweede keer doet niets');
r = await retourZet('t', '1', Object.assign({}, gewenst, { label: 'gratis-retour' }), { uitvoeren: true }); assert.equal(r.gedaan, 'gemaakt'); assert.ok(aanroepen.some(a => a[0] === 'POST' && a[1].endsWith('onlineReturnPolicies')));
assert.equal((await retourZet('t', '1', { label: 'x', countries: ['NL'], vreemd: 1 })).ok, false);
const d = await productData('t', '1'); assert.deepEqual([d.totaal, d.metGtin, d.idNee, d.zonder], [4, 1, 1, 2]); assert.equal(d.doelMerken[0].merk, 'Mica Decorations'); assert.deepEqual(d.doelMerken[0].voorbeeldIdsZonder, ['b']); assert.equal(d.meldingen[0].ids[0].id, 'a');
const f = leesFeed('<item><g:id>x1</g:id><g:brand>Kadoly</g:brand></item><item><g:id>x2</g:id><g:brand><![CDATA[Mica]]></g:brand><g:gtin>8712</g:gtin></item><item><g:id>x3</g:id><g:identifier_exists>no</g:identifier_exists></item>');
assert.deepEqual(f.map(x => [x.id, x.merk, !!x.gtin, x.idNee]), [['x1', 'Kadoly', false, false], ['x2', 'Mica', true, false], ['x3', '', false, true]]);
console.log('ok test-merchant-retour');
