// Test Distributie-overzicht uit Clickmind (lib/verkeer-overzicht.js + uurtelling in lib/verkeer.js, Henkjan 4 dec 2026). Zonder Redis.
import assert from 'node:assert/strict';
import { telCmds } from '../lib/verkeer.js';
import { verkeerOverzicht, verkeerOverzichtHtml, GROEPEN } from '../lib/verkeer-overzicht.js';

// Uurtelling: elke meting telt ook in het uur (UTC) van het moment zelf en zet het startuur één keer.
const c = telCmds({ D: '2026-12-04', pg: 'kadoly.com/x', net: 'pinterest', nieuw: true, js: true, mens: 1, bot: false, t: '2026-12-04T12:34:56Z' }).map(x => x.join(' '));
assert.ok(c.includes('HINCRBY mm:pu:2026-12-04T12 kadoly|pinterest|n 1') && c.includes('HINCRBY mm:pu:2026-12-04T12 kadoly|pinterest|m 1'), 'bezoek en mens tellen in het uur');
assert.ok(c.includes('EXPIRE mm:pu:2026-12-04T12 259200') && c.includes('SET mm:pu:start 2026-12-04T12 NX'), 'uren bewaren 72 uur en het startuur wordt één keer gezet');
const b = telCmds({ D: '2026-12-04', pg: 'nexy.now', net: 'x', nieuw: true, bot: true, t: '2026-12-04T13:00:00Z' }).map(x => x.join(' '));
assert.ok(b.includes('HINCRBY mm:pu:2026-12-04T13 nexy|x|b 1') && !b.some(x => x.includes('|m ')), 'een server telt als bot, niet als mens');
assert.equal(telCmds({ D: '2026-12-04', pg: 'kadoly.com', net: 'pinterest', nieuw: false, mens: 0 }).length, 0, 'herhaalde meting zonder mens telt niet');

const NU = Date.parse('2026-12-04T22:00:00Z');
const rij = (n, j, m, b, nV, mV, v = '', mt = '') => [n, j, m, b, nV, mV, v, mt];
const verkeer = { t: '2026-12-04T21:58:00Z', dagen: 14, gemeten: Array.from({ length: 14 }, (_, i) => '2026-11-' + String(21 + i)), uur: '2026-12-04T22:00Z', uurGemeten: '2026-12-04T10:00Z',
  p: {
    kadoly: { pinterest: rij(591, 591, 414, 0, 40, 32, '2026-12-04T21:00:00Z', '2026-12-04T21:00:00Z'), propeller: rij(900, 800, 52, 0, 100, 10, '2026-12-04T20:00:00Z', '2026-12-04T20:00:00Z'), instagram: rij(0, 0, 0, 0, 0, 0), gads: rij(22, 22, 3, 0, 0, 0, '2026-12-02T10:00:00Z', '2026-12-02T10:00:00Z'), site: rij(43, 0, 0, 43, 0, 0, '2026-12-04T10:00:00Z') },
    tk: { propeller: rij(5000, 4000, 2000, 0, 300, 88, '2026-12-04T21:30:00Z', '2026-12-04T21:30:00Z'), onbekend: rij(9369, 9000, 677, 0, 0, 0, '2026-12-04T21:00:00Z', '2026-12-04T21:00:00Z') },
    nexy: { x: rij(210, 0, 0, 210, 10, 0, '2026-12-04T20:00:00Z'), threads: rij(0, 0, 0, 0, 0, 0) },
    overig: { propeller: rij(10, 10, 1, 0, 0, 0, '2026-12-04T10:00:00Z', '2026-12-04T10:00:00Z') } },
  u: { kadoly: { pinterest: [3, 5, 95, 174, 0] }, tk: { propeller: [2, 9, 40, 90, 0] } },
  h: { kadoly: { pinterest: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 7, 9, 11, 13, 10, 9, 8, 7, 8, 5, 3] } } };
const kaart = { t: '2026-12-04T20:00:00Z',
  k: [['site', 'Eigen site en SEO', 'organisch', 0], ['instagram', 'Instagram', 'organisch', 1], ['x', 'X', 'organisch', 1], ['threads', 'Threads', 'organisch', 1], ['pinterest', 'Pinterest', 'organisch', 1], ['pinterest-ads', 'Pinterest Ads', 'betaald', 1], ['propeller', 'PropellerAds', 'betaald', 0], ['gads', 'Google Ads', 'betaald', 1], ['whatsapp', 'WhatsApp-kanaal', 'organisch', 0]],
  p: [{ id: 'kadoly', naam: 'Kadoly', c: { instagram: ['w', 'account kadolyshop', [27, 0, 0, 0, 0], { t: '2026-12-04T18:00:00Z', titel: 'Kerstcadeau voor vrouwen?' }], 'pinterest-ads': ['n', 'Uit tot betalen werkt', null, null], threads: ['o', 'Nog geen account', null, null], whatsapp: ['o', 'Nog geen kanaal', null, null], gads: ['b', 'Geblokkeerd', [3, 330, 3, 0, 138], null], pinterest: ['w', 'account', [107, 400, 414, 0, 0], { t: '2026-12-04T18:00:00Z', titel: 'Kerstcadeau voor vrouwen? 3 ideeën', link: 'https://go.kadoly.com/o/3xfp6' }] } },
    { id: 'tk', naam: 'Tania Kross', c: {} }, { id: 'nexy', naam: 'Nexy', c: { x: ['w', 'x', [30, 0, 0, 0, 0], { t: '2026-12-04T19:00:00Z', titel: 'post' }], threads: ['w', 'threads', [176, 0, 0, 0, 0], { t: '2026-12-04T19:00:00Z', titel: 'post' }] } }],
  nieuw: [{ project: 'kadoly', kanaal: 'threads', actie: 'maken', handle: '@kadoly.shop', minuten: 5, stappen: 'Open Threads en tik Profiel maken.' }] };

const m = verkeerOverzicht(verkeer, kaart, NU);
assert.ok(m && m.totaal && m.p.kadoly, 'model');
const naam = a => a.map(x => x.id);
const T = m.totaal;
// Werkt: minstens één echt mens; Herkomst onbekend telt nooit als werkend kanaal.
assert.deepEqual(naam(T.werkt).slice(0, 2), ['propeller', 'pinterest'], 'propeller (2053+) voor pinterest, aflopend op echte mensen');
assert.ok(T.werkt.every(x => x.m >= 1) && !naam(T.werkt).includes('onbekend'));
assert.equal(T.werkt.find(x => x.id === 'propeller').m, 52 + 2000 + 1, 'propeller telt over alle projecten, ook overige pagina\'s');
assert.deepEqual(T.werkt.find(x => x.id === 'propeller').voor, ['Tania Kross', 'Kadoly'], 'Voor: projecten op echte mensen, zonder overige pagina\'s');
assert.ok(naam(T.bots).includes('x') && !naam(T.bots).includes('pinterest'), 'x: bezoek zonder mens = alleen bots');
assert.ok(naam(T.niets).includes('threads') && naam(T.niets).includes('instagram'), 'geplaatst zonder bezoek = geen verkeer');
assert.ok(naam(T.meting).includes('onbekend') && T.meting.find(x => x.id === 'onbekend').reden.includes('9.369'), 'herkomst onbekend staat onder meting klopt niet');
assert.ok(naam(T.meting).includes('gads') && /330 kliks/.test(T.meting.find(x => x.id === 'gads').reden), 'platform telt 330 kliks, Clickmind 22');
assert.ok(naam(T.meting).includes('site') && /servers/.test(T.meting.find(x => x.id === 'site').reden), 'eigen links met alleen servers');
assert.ok(naam(T.uit).includes('whatsapp') && naam(T.uit).includes('pinterest-ads') && !naam(T.uit).includes('pinterest'), 'kanalen zonder verkeer en stuk zijn niet actief');
assert.deepEqual(Object.keys(T.tellers), GROEPEN);
assert.equal(T.tellers.werkt, T.werkt.length);
assert.match(T.zin, /echte mensen in 14 dagen/); assert.match(T.zin, /% uit PropellerAds/); assert.match(T.zin, /% met onbekende herkomst/);
assert.match(T.zin, /Gratis brengt alleen Pinterest/); assert.match(T.zin, /Laatste 24 uur [\d.]+ echte mensen|Uurtelling loopt sinds/);
assert.equal(m.uur, 13, 'uren geteld: 10:00 tot 22:00 UTC is 13 uur, nog geen 24');
assert.match(T.zin, /Uurtelling loopt sinds 06:00 Curaçao/, 'uren die niet geteld zijn blijven onbekend, geen 24-uurscijfer');
assert.ok(T.projecten.length >= 3 && T.projecten[0].id === 'tk' && T.projecten[0].beste === 'PropellerAds', 'per project op echte mensen, beste kanaal');
// Per project: Activeer bij niet actief, met wat klaarstaat en waarop het bouwt.
const K = m.p.kadoly;
assert.deepEqual(naam(K.werkt).sort(), ['gads', 'pinterest', 'propeller'].sort());
const th = K.uit.find(x => x.id === 'threads');
assert.ok(th && th.activeer && /Account maken \(@kadoly\.shop\)/.test(th.activeer.account) && /Profiel maken/.test(th.activeer.klaar), 'Activeer gebruikt het voorbereide account');
assert.match(th.activeer.bouwt, /PropellerAds: 52|Pinterest: 414/, 'Bouwt op het beste werkende kanaal van dit project');
assert.equal(th.activeer.jijDoet.length, 3, 'hooguit 3 stappen');
const ga = K.uit.find(x => x.id === 'pinterest-ads');
assert.ok(!K.uit.some(x => x.id === 'pinterest') && !ga, 'niet zinvol krijgt geen Activeer');
assert.ok(m.p.nexy.niets.length === 1 && m.p.nexy.bots.length === 1, 'nexy: threads geen verkeer, x alleen bots');
// Uurtelling onbekend zolang er niet geteld is.
const m0 = verkeerOverzicht({ ...verkeer, uurGemeten: null, u: {}, h: {} }, kaart, NU);
assert.equal(m0.uur, 0); assert.match(m0.totaal.zin, /Uurtelling is nog niet gestart/);
const html0 = verkeerOverzichtHtml(m0, '');
assert.ok(html0.includes('24 uur onbekend') && !html0.includes('<strong>24 uur</strong>') && !html0.includes('vk-uren'), 'zonder uurtelling geen 24-uurscijfer: onbekend, nooit 0');
// Zonder gegevens: geen model, geen scherm.
assert.equal(verkeerOverzicht(null, kaart, NU), null); assert.equal(verkeerOverzichtHtml(null, ''), '');
// Weergave: totaal en project; geen grijs, geen codes of techniek, pills voor keuzes.
const ht = verkeerOverzichtHtml(m, ''), hk = verkeerOverzichtHtml(m, 'kadoly');
for (const h of [ht, hk]) { assert.ok(h.includes('vk-zin') && h.includes('data-vk-spring="vk-werkt"'), 'zin en tellers als pills'); assert.ok(!/#[0-9a-f]{3,6}\b|rgba?\(|grey|gray|<select/i.test(h), 'geen kleur, grijs of keuzelijst'); assert.ok(!/\b(repo|api|deploy|token)\b/i.test(h.replace(/<[^>]+>/g, ' ')), 'geen techniek'); }
assert.ok(ht.includes('data-vk-project="tk"') && ht.includes('Per project') && ht.includes('Nog geen account') === false, 'totaal: projecten om te tikken en de redenen');
assert.ok(hk.includes('data-vk-activeer="threads"') && hk.includes('Activeer') && hk.includes('data-kanaal-uit="threads"') && !hk.includes('Per project'), 'project: Activeer met Nu doen en Niet gebruiken');
assert.ok(hk.includes('Laatste post') && hk.includes('https://go.kadoly.com/o/3xfp6') && hk.includes('target="_blank"'), 'laatste post met link in een nieuw tabblad');
assert.ok(hk.includes('vk-uren'), 'uurbalken bij een kanaal met uurdata');
assert.match(hk, />Pinterest<\/strong><span class="vk-getal">414 echte mensen/);
assert.equal(verkeerOverzichtHtml(m, 'bestaatniet'), '<p>Voor dit project is nog geen verkeer gemeten.</p>');
assert.ok(!/<script|<img/i.test(verkeerOverzichtHtml({ ...m, p: { x: { ...m.p.kadoly, zin: '<script>x</script>', werkt: [{ ...m.p.kadoly.werkt[0], naam: '<img src=x onerror=1>' }] } } }, 'x')), 'alles wordt ontsmet');
// Dagen die gemeten zijn: zolang er minder dan 14 zijn, zegt de zin dat eerlijk.
const m1 = verkeerOverzicht({ ...verkeer, gemeten: ['2026-12-04'] }, kaart, NU);
assert.match(m1.totaal.zin, /echte mensen in 1 dag\./); assert.equal(m1.dagen, 1); assert.match(verkeerOverzichtHtml(m1, ''), /waarvan nu 1 dag gemeten/);
assert.ok(!/Eigen links/.test(T.zin.split('Gratis')[1] || ''), 'eigen links zijn geen gratis kanaal in de zin');
// Niet zinvol krijgt geen Activeer; wat wel kan (account maken, klaar, geblokkeerd) wel.
assert.ok(K.nietZinvol.some(x => x.id === 'pinterest-ads') && !K.uit.some(x => x.id === 'pinterest-ads'), 'niet zinvol: geen Activeer');
assert.ok(K.uit.every(x => ['o', 'i', 'b', 'x'].includes(x.code)));
assert.ok(hk.includes('Niet zinvol · ') && !hk.includes('data-vk-activeer="pinterest-ads"'));
assert.match(verkeerOverzicht({ ...verkeer, u: { kadoly: { pinterest: [0, 0, 1, 1, 0] } } }, kaart, NU).totaal.zin, /Uurtelling loopt sinds 06:00 Curaçao: 1 echt mens\./, 'één mens heet een echt mens');
console.log('ok: verkeer-overzicht (' + T.tellers.werkt + ' werkt, ' + T.tellers.bots + ' bots, ' + T.tellers.niets + ' geen verkeer, ' + T.tellers.meting + ' meting, ' + T.tellers.uit + ' niet actief)');
