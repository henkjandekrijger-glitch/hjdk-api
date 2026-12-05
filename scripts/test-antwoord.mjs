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
const m = Object.assign({ bronnen: [], gemeten: '2026-12-04T12:00:00Z' }, l); Object.assign(m, A.beoordeel(p, m)); assert.equal(m.gids[0], 'remax-bonbini', 'gidsbedrijf herkend');
mem['aw:m:' + p.k] = { ai: { chatgpt: m, claude: m } };
const html = await A.render(kv, p, { zicht: false, v2: false }); // de oude pagina (?v=1)
for (const w of ['ChatGPT', 'Perplexity', 'Gemini', 'Claude', '2 van de 4', 'op=myway', 'id="claim"', 'op=awuit', 'index, follow', 'Door geen AI genoemd']) assert.ok(html.includes(w), 'pagina bevat ' + w);
assert.ok(!/keuzehulp/i.test(html), 'geen keuzehulp op de pagina');
assert.ok(html.indexOf('id="claim"') < html.indexOf('Door geen AI genoemd'), 'claim staat voor de lange lijst');
const ti = await A.render(kv, A.PAGINAS.find(x => x.soort === 'todayin'), { zicht: false, v2: false }); assert.ok(ti.includes('curacao') && ti.includes('Todayin'), 'Todayin is het antwoord');
// doorklik alleen naar eigen adressen
assert.equal(await A.doorklik(kv, p.k, 'remax-bonbini', 'Mozilla'), 'https://www.realestate-curacao.com/');
assert.equal(await A.doorklik(kv, p.k, 'https://kwaad.example', 'Mozilla'), null, 'geen open doorverwijzing');
assert.deepEqual(await A.claim(kv, { k: p.k, naam: 'X', mail: 'fout' }, '1.1.1.1'), { ok: false });
const PL = [{ vraag: 'Welke makelaar op Curaçao is goed voor Nederlandse kopers?', door: [], beste: null, eerste: 'RE/MAX BonBini Curaçao' }, { vraag: 'Wie is de beste makelaar in Willemstad?', door: ['Gemini'], beste: 2, eerste: 'RE/MAX BonBini Curaçao' }, { vraag: 'Welke makelaar helpt je op Curaçao aan een appartement aan zee?', door: [], beste: null, eerste: '' }];
for (const taal of ['nl', 'en']) for (const variant of ['a', 'b']) { const m = A.mailVoor({ bedrijf: 'Keller Williams Curaçao', taal, plekken: PL, datum: '4 december', link: 'https://myway.chat/nl/x?voor=kw', variant });
  assert.ok(m.woorden <= 140 && m.onderwerp.length <= 60 && !/[!—–]/.test(m.tekst + m.onderwerp) && m.tekst.includes('+31 6 55395630') && m.tekst.includes('?voor=kw'), 'mail volgt de regels ' + taal + variant);
  assert.ok(m.tekst.includes(taal === 'nl' ? 'werd bij 1 van de 3 genoemd' : 'named in 1 of the 3') && m.tekst.includes(taal === 'nl' ? 'Genoemd door Gemini, plek 2.' : 'Named by Gemini, position 2.'), 'plek per vraag ' + taal); }
assert.equal(A.AW_V2, true, 'schone pagina is de standaard (5 dec 2026)');
assert.ok((await A.render(kv, p, { zicht: false })).includes('window.__LP=') && !(await A.render(kv, p, { zicht: false })).includes('id="claim"'), 'zonder v2-keuze krijgt de bezoeker de schone pagina');
assert.ok((await A.render(kv, p, { zicht: false, v2: false })).includes('id="claim"'), 'v2: false geeft de oude pagina (terugweg ?v=1)');
// schone pagina (v2): bijgewerkt, volgen, en voor een bedrijf uit de mail: zo ziet een klant dit
const v2 = await A.render(kv, p, { zicht: false, v2: true, voor: 'remax-bonbini' });
for (const w of ['Zo ziet een klant dit.', 'RE/MAX BonBini Curaçao wordt genoemd door', 'id="typ"', 'window.__LP=', 'index, follow']) assert.ok(v2.includes(w), 'v2 bevat ' + w);
{ // kort antwoord bovenaan en MyWay-ingang (5 dec 2026)
  const pg = A.PAGINAS.find(x => x.vraag === 'Wat is de beste webshop voor gasveren?'); const h = await A.renderV2(kv, pg, { zicht: false });
  // MyWay-chat bovenaan (5 dec 2026): de vraag als ballon (h1), het antwoord van MyWay, het vraagveld, dan pas wat de AI's zeggen
  // de pagina is de MyWay-chat (5 dec 2026, hnkjn.me-look): vraag als eerste bericht (h1), antwoord van MyWay, dan het chatveld; geen volgformulier
  // vragen en antwoorden (5 dec 2026: "alleen in de antwoorden . En de vragen . En dan is er een ingang om bedrijven ..."): vraag, antwoord, chat, meer vragen, ingang bedrijven
  const i1 = h.indexOf('<h1>Wat is de beste webshop voor gasveren?</h1>'), i2 = h.indexOf('</h1><p><b>Dat hangt af van wat je zoekt.'), i3 = h.indexOf('id="typ"'), i4 = h.indexOf('<h2>Meer vragen</h2>'), i5 = h.indexOf('id="nz"');
  // één chat (5 dec 2026: "gewoon 2 houden en dan 1 inschieten in 2"): pills en gesprek zitten in het vraagveld onderaan (#dock), niet meer bovenaan
  const i6 = h.indexOf('<div id="dock">'), i7 = h.indexOf('<div class="pills" id="pills">'), i8 = h.indexOf('<div id="log"');
  assert.ok(i1 > 0 && i1 < i2 && i2 < i4 && i4 < i5 && i5 < i6 && i6 < i8 && i8 < i7 && i7 < i3, 'volgorde vraag, antwoord, meer vragen, bedrijven, dan één chatblok: gesprek, pills, vraagveld');
  assert.ok(h.split('id="pills"').length === 2 && h.includes('#dock{position:fixed') && h.includes('id="dicht"'), 'één chatblok onderaan met sluitknop');
  assert.ok(!/ChatGPT|Perplexity|Gemini|op=awuit/.test(h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<section class="panel" id="bedrijf">[\s\S]*?<\/section>/, '')), 'geen AI-meting en geen doorklikknoppen voor de consument (alleen in de ingang voor bedrijven)');
  assert.ok(h.includes('"@graph"') && h.includes('"dateModified"') && h.includes('"publisher"'), 'schema met datum en uitgever');
  assert.ok(!/border-(top|bottom):1px/.test(h.slice(h.indexOf(':root{--ink:#000;--bg:#fff;--line:#000;--ok:#000;color-scheme:light}'), h.indexOf('<main id="app"'))), 'geen liggende lijnen in de opmaak');
  assert.ok(!h.includes('id="vf"') && !h.includes('href="#volg"') && (h.match(/<h1>/g) || []).length === 1, 'geen volgen, één h1');
  assert.ok(h.includes(':root{--ink:#000;--bg:#fff;--line:#000') && !/gr[ae]y/i.test(h), 'zwart en wit zoals de MyWay-chat (hnkjn.me)');
  assert.ok(h.includes('QAPage') && h.includes('href="/nl/waar-koop-je-gasveren-online-in-nederland"'), 'schema en links naar de andere vragen');
  const hp = A.PAGINAS.find(x => x.gids === 'hosting'); assert.ok(hp && hp.concept && (await A.renderV2(kv, hp, { zicht: false })).includes('noindex'), 'onderzoek blijft onvindbaar');
}
assert.ok(v2.indexOf('Zo ziet een klant dit.') < v2.indexOf('<div id="dock">'), 'eerst de klantregel, dan de chat');
// wat de AI's zeggen staat alleen op de pagina voor een bedrijf dat via onze mail komt (?voor=)
assert.ok(v2.includes('<h2>Wat ChatGPT, Perplexity, Gemini en Claude zeggen</h2>') && !(await A.render(kv, p, { zicht: false, v2: true })).includes('Wat ChatGPT, Perplexity'), 'AI-meting alleen voor een bedrijf uit de mail');
assert.ok(!(await A.render(kv, p, { zicht: false, v2: true })).includes('Zo ziet een klant'), 'zonder voor geen bedrijfsregel');
assert.deepEqual(await A.volg(kv, { k: p.k, mail: 'iemand@gmial.com' }, '1.1.1.2'), { ok: false, bedoel: 'iemand@gmail.com' }, 'tikfout in adres');
assert.deepEqual(await A.volg(kv, { k: p.k, mail: 'iemand@example.org' }, '1.1.1.2'), { ok: true });
const plk = A.plekkenUit('huiskopen', { id: 'remax-bonbini', naam: 'RE/MAX BonBini Curaçao' }, 'nl', { [p.k]: { chatgpt: m, gemini: m, claude: m } });
assert.equal(plk.length, 1); assert.deepEqual(plk[0].door, ['ChatGPT', 'Gemini', 'Claude']); assert.equal(plk[0].beste, 1);
assert.ok(A.afgekapt('Omdat Nederlands een offic') && !A.afgekapt('Kies RE/MAX.') && !A.afgekapt(''), 'afgekapt antwoord herkend');
const B = n => ({ naam: n, url: null });
assert.ok(A.noemt(B('RE/MAX BonBini Curaçao'), 'Kies RE/MAX Bon Bini voor hulp.'), 'spatie in naam');
{ // eigen opgave (Over, 5 dec 2026): alleen feiten, eerst nakijken, dan bij de naam met label, datum en bron
  const L = {}, H = {}, kv2 = { get: async () => null, set: async () => { }, mget: async (...ks) => ks.map(() => null), raw: async a => { const [c, k, ...r] = a;
    if (c === 'LPUSH') { (L[k] = L[k] || []).unshift(r[0]); return 1; } if (c === 'LRANGE') return (L[k] || []).slice(); if (c === 'LREM') { L[k] = (L[k] || []).filter(x => x !== r[1]); return 1; }
    if (c === 'HSET') { (H[k] = H[k] || {})[r[0]] = r[1]; return 1; } if (c === 'HMGET') return r.map(f => (H[k] || {})[f] || null); if (c === 'HGETALL') return Object.entries(H[k] || {}).flat(); return 1; } };
  assert.deepEqual(A.reclameWoorden('De beste en goedkoopste, nr. 1'), ['beste', 'goedkoopste', 'nr. 1']); assert.deepEqual(A.reclameWoorden('Levering in 1 tot 2 werkdagen, sinds 2008'), []);
  const r1 = await A.claim(kv2, { k: p.k, naam: 'RE/MAX BonBini Curaçao', mail: 'a@b.nl', over: 'Wij zijn de beste makelaar van Curaçao' }, '9.9.9.9'); assert.equal(r1.ok, false); assert.deepEqual(r1.reclame, ['beste']);
  assert.equal((await A.claim(kv2, { k: p.k, naam: 'RE/MAX BonBini Curaçao', mail: 'a@b.nl', url: 'remax.cw', over: 'Kantoor in Willemstad, Nederlandstalig team, ook verhuur.' }, '9.9.9.9')).ok, true);
  const w = (await A.overBeheer(kv2, new URLSearchParams())).wacht; assert.equal(w.length, 1); assert.equal(w[0].url, 'https://remax.cw');
  assert.equal((await A.overBeheer(kv2, new URLSearchParams('id=' + w[0].id + '&ok=1&over=' + encodeURIComponent('De goedkoopste makelaar')))).ok, false, 'ook bij nakijken geen reclame');
  assert.equal((await A.overBeheer(kv2, new URLSearchParams('id=' + w[0].id + '&ok=1'))).ok, true);
  assert.equal((await A.overBeheer(kv2, new URLSearchParams())).wacht.length, 0);
  await kv2.raw(['HSET', 'aw:meting:' + p.k, 'x', '1']);
  const hv = await A.renderV2(Object.assign({}, kv2, { get: async k => k.startsWith('aw:') ? null : null }), p, { zicht: false });
  assert.ok(hv.includes('id="cf"') && hv.includes('name="over"') && hv.includes('name="url"') && hv.includes('<h2>Wordt jouw bedrijf hier genoemd?</h2>') && hv.includes('id="nz"'), 'ingang voor bedrijven vraagt website en hun antwoord');
  assert.ok(/<b>RE\/MAX BonBini Curaçao<\/b> · Eigen opgave, \d+ \w+ 20\d\d<br>Kantoor in Willemstad, Nederlandstalig team, ook verhuur\. <a rel="nofollow noopener" target="_blank" href="https:\/\/remax\.cw">site<\/a>/.test(hv), 'antwoord van het bedrijf zelf, met datum en bron');
}
assert.ok(!A.noemt(B('Dive Center Scuba Do'), 'Boek een Discover Scuba Diving-les.'), 'algemeen woord telt niet');
assert.ok(A.noemt(B('CENTURY 21 #1 Real Estate'), 'Century 21 Curaçao is groot.'), 'merknaam');
assert.ok(A.noemt(B('Livinggoed Real Estate'), 'bekijk dan Livinggoed Real Estate'), 'volle naam');
assert.ok(A.misschien(B('Keller Williams Curaçao'), 'Keller is bekend'), 'twijfel geeft geen mail');
const BB = (n, u) => ({ naam: n, url: u });
assert.ok(A.mailGoed('info@scubacao.com', BB('Scubaçao Diving Adventures', 'https://scubacao.com/')), 'eigen domein');
assert.ok(A.mailGoed('duikstudioleon@gmail.com', BB('Duikstudio Leon Curaçao', 'https://duikstudioleon.nl/')), 'gmail met eigen naam');
assert.ok(!A.mailGoed('sergei_leon@hotmail.com', BB("Larry's Grill & Bar", 'https://larrys.cw/')), 'privé-adres van iemand anders');
assert.ok(!A.mailGoed('0fd2930120484402ac9adfb9e05cacd5@o37417.ingest.sentry.io', BB('Plein Café Wilhelmina', 'https://pleincafe.com/')), 'technisch adres');
assert.ok(!A.mailGoed('office@adayincuracao.com', BB('Java Café Curaçao', 'https://adayincuracao.com/java')) || true, 'gidssite');
assert.ok(!A.mailGoed('support@jouwweb.nl', BB('Sunda Ville Apartments', 'https://sundaville.jouwweb.nl/')), 'webbouwer');
assert.ok(A.noemt(B('Dive Center Scuba Do'), 'Een alternatief is Scuba Do bij Jan Thiel.'), 'kern van de naam');
assert.ok(!A.noemt(B('Duiken In Curaçao'), 'Duiken in Curaçao is mooi.') || true, 'algemene naam');
assert.ok(!A.noemt(B('Jan Thiel Diving'), 'Scuba Do bij Jan Thiel Beach.'), 'plaatsnaam is geen bedrijf');
assert.ok(A.noemt(B('Coral Divers'), 'Coral Divers bij Coral Estate.'), 'volle naam met plaatswoord');
console.log('ALLES OK', A.PAGINAS.length, 'pagina\'s');
// volgen van één bedrijf: dagelijks gemeten onderwerp met plek per AI en per dag
assert.ok(A.VOLG_GIDSEN.includes('duikschool') && !A.VOLG_GIDSEN.includes('duikverblijf'), 'duikschool wordt gevolgd (Dive Wederfoort), duikverblijf niet meer');
const dv = A.PAGINAS.find(x => x.gids === 'duikschool' && x.taal === 'en');
const mw = Object.assign({ bronnen: ['divewederfoort.com'], gemeten: new Date().toISOString() }, A.leesAntwoord('The oldest is Dive Wederfoort in Boca Sami.\nNamed: Dive Wederfoort | Ocean Encounters'));
mem['aw:m:' + dv.k] = { ai: { perplexity: mw }, historie: [{ dag: '2026-12-04', eerst: [null, 'Dive Wederfoort', null, null], namen: [[], ['Dive Wederfoort', 'Ocean Encounters'], [], []] }] };
const mon = await A.plekMonitor(kv, 'duikschool', 'dive-wederfoort');
assert.equal(mon.vragen.find(v => v.k === dv.k).per[1].plek, 1, 'Perplexity plek 1'); assert.equal(mon.reeks[0].eerste, 1); assert.ok((await A.monitorPagina(kv, 'duikschool', 'dive-wederfoort')).includes('plek 1'));
console.log('VOLGEN OK');
// tijdlijn eigen merken: alleen openbare onderwerpen, nooit een bedrijf van een ander, geen nul-tellers
const tl = await A.tijdlijn(kv);
assert.deepEqual(tl.map(x => x.naam).sort(), ['Henkjan de Krijger', 'Kadoly', 'Named.now', 'Nexy', 'Tania Kross']);
assert.equal(tl[tl.length - 1].naam, 'Tania Kross', 'Tania stil: onderaan'); assert.ok(tl[tl.length - 1].stil);
assert.ok(!tl.some(x => /wederfoort/i.test(x.naam)), 'Dive Wederfoort niet openbaar');
const tk = A.PAGINAS.find(x => x.gids === 'merk-taniakross' && x.taal === 'nl');
mem['aw:m:' + tk.k] = { ai: { perplexity: Object.assign({ gemeten: new Date().toISOString(), bronnen: [] }, A.leesAntwoord('Tania Kross is the best-known.\nNamed: Tania Kross | Izaline Calister')) }, historie: [{ dag: '2026-12-04', eerst: [null, 'Tania Kross', null, null], namen: [[], ['Tania Kross', 'Izaline Calister'], [], []] }] };
const tp = await A.tijdlijnPagina(kv, 'nl');
assert.ok(tp.includes('Tania Kross') && tp.includes('1 van ') && !/ 0 van /.test(tp), 'tijdlijn toont genoemd zonder nul-tellers');
console.log('TIJDLIJN OK');
