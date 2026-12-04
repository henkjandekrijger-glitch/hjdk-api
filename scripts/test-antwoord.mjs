// Test antwoordpagina's (lib/antwoord.js): node scripts/test-antwoord.mjs
import assert from 'node:assert/strict';
import * as A from '../lib/antwoord.js';
const mem = {}, kv = { get: async k => mem[k] || null, set: async (k, v) => { mem[k] = v; }, raw: async a => (a[0] === 'HGETALL' || a[0] === 'LRANGE' ? [] : 1), mget: async (...ks) => ks.map(k => mem[k] || null) };
assert.ok(A.PAGINAS.length >= 250, 'een flink aantal pagina\'s');
for (const s of ['lokaal', 'todayin', 'product']) assert.ok(A.PAGINAS.some(p => p.soort === s), 'soort ' + s);
assert.equal(new Set(A.PAGINAS.map(p => p.k)).size, A.PAGINAS.length, 'elk adres één keer');
const l = A.leesAntwoord('RE/MAX BonBini is goed [1].\n**Genoemd:** RE/MAX BonBini Curaçao | Coldwell Banker\nBronnen:\nhttps://x.com');
assert.deepEqual(l.namen, ['RE/MAX BonBini Curaçao', 'Coldwell Banker']); assert.ok(!/Genoemd|\[1\]|Bronnen/.test(l.antwoord));
assert.deepEqual(A.leesAntwoord('Weet ik niet.\nNamed: none').namen, []);
const p = A.zoek('nl', 'welke-makelaar-op-curacao-is-goed-voor-nederlandse-kopers'); assert.ok(p && p.soort === 'lokaal');
const m = Object.assign({ bronnen: [] }, l); Object.assign(m, A.beoordeel(p, m)); assert.equal(m.gids[0], 'remax-bonbini', 'gidsbedrijf herkend');
mem['aw:m:' + p.k] = { ai: { chatgpt: m, claude: m } };
const html = await A.render(kv, p, { zicht: false });
for (const w of ['ChatGPT', 'Perplexity', 'Gemini', 'Claude', '2 van de 4', 'op=myway', 'id="claim"', 'op=awuit', 'noindex', 'Door geen AI genoemd']) assert.ok(html.includes(w), 'pagina bevat ' + w);
assert.ok(!/keuzehulp/i.test(html), 'geen keuzehulp op de pagina');
assert.ok(html.indexOf('id="claim"') < html.indexOf('Door geen AI genoemd'), 'claim staat voor de lange lijst');
const ti = await A.render(kv, A.PAGINAS.find(x => x.soort === 'todayin'), { zicht: false }); assert.ok(ti.includes('curacao') && ti.includes('Todayin'), 'Todayin is het antwoord');
// doorklik alleen naar eigen adressen
assert.equal(await A.doorklik(kv, p.k, 'remax-bonbini', 'Mozilla'), 'https://www.realestate-curacao.com/');
assert.equal(await A.doorklik(kv, p.k, 'https://kwaad.example', 'Mozilla'), null, 'geen open doorverwijzing');
assert.deepEqual(await A.claim(kv, { k: p.k, naam: 'X', mail: 'fout' }, '1.1.1.1'), { ok: false });
for (const taal of ['nl', 'en']) for (const variant of ['a', 'b']) { const m = A.mailVoor({ bedrijf: 'Keller Williams Curaçao', taal, vraag: 'Welke makelaar op Curaçao is goed?', datum: '4 december', link: 'https://myway.chat/nl/x', x: 'RE/MAX BonBini Curaçao', n: 2, variant });
  assert.ok(m.woorden <= 120 && m.onderwerp.length <= 60 && !/[!—–]/.test(m.tekst + m.onderwerp) && m.tekst.includes('+31 6 55395630'), 'mail volgt de regels ' + taal + variant); }
assert.ok(A.afgekapt('Omdat Nederlands een offic') && !A.afgekapt('Kies RE/MAX.') && !A.afgekapt(''), 'afgekapt antwoord herkend');
console.log('ALLES OK', A.PAGINAS.length, 'pagina\'s');
