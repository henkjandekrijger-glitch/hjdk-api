// Test schone MyWay-chat (myway.chat/?op=myway, 3 dec 2026): lerende startpills en pagina zonder clutter. Draai: node scripts/test-myway-schoon.mjs
import assert from 'node:assert/strict';
import { mwPills, mwPilWaarde, mwKandidaten, gwPagina, MW_BEDRIJF, mwBedrijfRoutes } from '../lib/sealed-gw.js';
import { gidsen } from '../lib/myway-keuze.js';
const h = {}, gw = { 's|Advice or an expert': 1000, 't|Advice or an expert': 900 }, kv = { raw: async ([cmd, k, f, n]) => { if (cmd === 'HGETALL') return Object.entries(k === 'gw:open:en' ? gw : k.startsWith('gw:') ? {} : h).flat(); if (cmd === 'HINCRBY' || cmd === 'HINCRBYFLOAT') { h[f] = (h[f] || 0) + Number(n); return h[f]; } return null; } };
for (const taal of ['nl', 'en']) {
  const p = await mwPills(kv, taal, 4);
  assert.equal(p.length, 6, 'vier lerende pills, Ik heb een bedrijf en Weet ik nog niet');
  assert.equal(p[4], MW_BEDRIJF[taal], 'vaste pill voor bedrijven (Named en MyWay samen)');
  assert.ok(/nog niet|Not sure/.test(p[5]), 'Weet ik nog niet staat achteraan');
  assert.ok(p.slice(0, 4).every(l => mwKandidaten(taal).includes(l)));
  assert.ok(mwBedrijfRoutes(taal).every(l => !mwKandidaten(taal).includes(l)), 'bedrijfsroutes zitten onder Ik heb een bedrijf');
  assert.equal(await mwPilWaarde(kv, taal, MW_BEDRIJF[taal], 1, 0), true, 'bedrijfspill leert mee');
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
  assert.ok(/<title>MyWay: [^<]{25,}<\/title>/.test(html), 'titel zegt wat MyWay doet, niet alleen MyWay');
  assert.ok(html.includes('<link rel="canonical" href="https://myway.chat/">'), 'canonical naar de voordeur');
  assert.ok(gwPagina(taal, { zoek: new URLSearchParams(''), open: p, schoon: true, gidsen: gidsen(taal), canon: 'https://myway.chat/' + taal }).includes('<link rel="canonical" href="https://myway.chat/' + taal + '">'), 'taalroute heeft eigen canonical');
  assert.ok(html.includes('named.now') && html.includes('"bedrijfTak"'), 'bedrijfstak naar Named');
  if (taal === 'nl') assert.ok(html.includes('/nl/luizenalarm'), 'vraagpagina wijst naar zijn antwoordpagina op myway.chat');
  if (taal === 'nl') assert.ok(!html.includes('Onafhankelijke keuzehulp'), 'het woord keuzehulp staat niet meer in de chat');
  assert.ok(html.includes("get('vraag')"), 'vraag uit een antwoordpagina gaat meteen als eerste bericht');
  assert.ok(!/#E5E7EB|#111113/.test(html.split('</style>').slice(-2).join('')) || html.includes('--line:#000'), 'zwart-wit');
}
let vaak = 0; for (let i = 0; i < 50; i++) if ((await mwPills(kv, 'en', 4, { tel: false })).slice(0, 4).includes('Advice or an expert')) vaak++;
assert.ok(vaak >= 35, 'wat de startchat al leerde telt mee');
console.log('ALLES OK');
