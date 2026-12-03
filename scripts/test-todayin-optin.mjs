// test lib/todayin-optin.js zonder Redis: nep-modal en nep-stand
import { todayinOptin, todayinOptinTekst } from '../lib/todayin-optin.js';
import assert from 'node:assert';
const kv = { raw: async () => [JSON.stringify({ t: new Date().toISOString(), site: 'ai-en', ok: true })] };
const lees = async (kv, site) => site === 'cw-de' || site.startsWith('ti-') ? null : ({ site, taal: 'en', uit: site === 'cw-pt', domeinen: ['x.y'], armen: [{ id: 'e1', soort: 'email', doel: 'todayin' }] });
const stand = async () => { const a = [{ id: 'geen', soort: 'geen', n: 10 }, { id: 'e1', soort: 'email', n: 40, toon: 35, sluit: 5, klik: 2, veld: 1, aanmelding: 0 }]; return a; };
const r = await todayinOptin(kv, { lees, stand, gsi: async () => ({ 'cw-es': { ok: 2, fout: 1 } }) });
assert.equal(r.merken.length, 7);
const c = r.merken.find(m => m.id === 'curacao');
assert.equal(c.n, 200); assert.equal(c.toon, 140); assert.ok(c.ontbreekt.some(o => /cw-de/.test(o))); assert.ok(c.ontbreekt.some(o => /uit op cw-pt/.test(o)));
assert.equal(r.merken.find(m => m.id === 'rotterdam').meetbaar, false);
assert.deepEqual(r.merken.find(m => m.id === 'youandai').sites.find(s=>s.site==='ai-en').todayinAanmeld, { ok: 1, fout: 0 });
const t = todayinOptinTekst(r); assert.ok(/NIET APART MEETBAAR/.test(t)); assert.ok(!/@/.test(t));
console.log('test-todayin-optin ok');

