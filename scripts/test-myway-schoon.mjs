// Test schone MyWay-chat (myway.chat/?op=myway, 3 dec 2026): lerende startpills en pagina zonder clutter. Draai: node scripts/test-myway-schoon.mjs
import assert from 'node:assert/strict';
import { mwPills, mwPilWaarde, mwKandidaten, gwPagina } from '../lib/sealed-gw.js';
import { gidsen } from '../lib/myway-keuze.js';
const h = {}, gw = { 's|Advice or an expert': 1000, 't|Advice or an expert': 900 }, kv = { raw: async ([cmd, k, f, n]) => { if (cmd === 'HGETALL') return Object.entries(k === 'gw:open:en' ? gw : k.startsWith('gw:') ? {} : h).flat(); if (cmd === 'HINCRBY' || cmd === 'HINCRBYFLOAT') { h[f] = (h[f] || 0) + Number(n); return h[f]; } return null; } };
for (const taal of ['nl', 'en']) {
  const p = await mwPills(kv, taal, 5);
  assert.equal(p.length, 6, 'vijf lerende pills plus Weet ik nog niet');
  assert.ok(/nog niet|Not sure/.test(p[5]), 'Weet ik nog niet staat achteraan');
  assert.ok(p.slice(0, 5).every(l => mwKandidaten(taal).includes(l)));
  assert.equal(h['s|' + p[0]], 1, 'getoond wordt geteld');
  assert.equal(await mwPilWaarde(kv, taal, 'onzin', 5, 0), false, 'onbekend label telt niet');
  assert.equal(await mwPilWaarde(kv, taal, p[0], 3, 1), true);
  assert.equal(h['v|' + p[0]], 2, 'alleen de toename telt');
  assert.equal(await mwPilWaarde(kv, taal, p[0], 1, 3), false, 'geen daling');
  const html = gwPagina(taal, { zoek: new URLSearchParams(''), open: p, schoon: true, gidsen: gidsen(taal) });
  assert.ok(!html.includes('class="ctx"') && !html.includes('id="voorbeeld"'), 'geen plaats of voorbeeld');
  assert.ok(html.includes(taal === 'nl' ? 'Waarmee kan ik je helpen?' : 'What can I help you with?'), 'chatveld met vraag');
  assert.ok(html.indexOf('id="typ"') < html.indexOf('id="pills"'), 'pills onder het chatveld');
  assert.ok(html.includes('noindex, nofollow'), 'preview niet indexeren');
  assert.ok(!/#E5E7EB|#111113/.test(html.split('</style>').slice(-2).join('')) || html.includes('--line:#000'), 'zwart-wit');
}
let vaak = 0; for (let i = 0; i < 50; i++) if ((await mwPills(kv, 'en', 5, { tel: false })).slice(0, 5).includes('Advice or an expert')) vaak++;
assert.ok(vaak >= 35, 'wat de startchat al leerde telt mee');
console.log('ALLES OK');
