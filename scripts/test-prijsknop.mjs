// Controle van de prijsknop met beoordeling bij de eerste keus (4 dec 2026, taak dxwj4c, voorstel ftt9z0).
// Draai: node scripts/test-prijsknop.mjs
// Bewaakt: register klopt, alleen een echte score (0 tot 5) toont een beoordeling, één zwarte knop op dezelfde meetroute, geen nieuwe externe links, geen grijs, terugvaldraaien per pagina.
import { readFileSync } from 'node:fs';
import { sjabloonHtml, SJ_CSS, SJ_TEKST } from '../lib/sjabloon.js';
import { PRIJSKNOP, prijsknopVoor, scoreVan, prijsknopData } from '../lib/prijsknop.js';
let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('FOUT', m); } else console.log('ok  ', m); };
const kaal = x => x.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
const hrefs = x => [...kaal(x).matchAll(/href="([^"]+)"/g)].map(m => m[1]);

// 1. register
const P = PRIJSKNOP.paginas;
ok(P.length === 10, '10 pagina\'s in het register (' + P.length + ')');
ok(new Set(P.map(p => p.site + '/' + p.slug)).size === 10, 'elke pagina één keer');
ok(P.every(p => ['kz', 'us', 'de'].includes(p.site) && p.knopId === 'keus' && p.url.startsWith('https://' + p.host + '/')), 'elke pagina: site, knop-id keus en volledige link');
ok(P.every(p => p.basislijn && p.basislijn.knop === 0 && p.basislijn.vergelijk === 0 && Number.isFinite(p.basislijn.bezoek) && Number.isFinite(p.basislijn.klik) && p.basislijn.gemeten), 'elke pagina heeft een basislijn (bezoek, klik, knop en vergelijk, tijdstip)');
ok(P.every(p => p.rangtal && p.rangtal.teller && p.rangtal.aantal > 0), 'elke pagina noemt de teller waarop de rangorde rust');
ok(P.every(p => {
  const t = p.tellers; const pre = p.site === 'kz' ? 'hjdk6-kz-' + p.slug : 'wtb-' + p.site + '-' + p.slug;
  return t.bezoek === pre + '-page' && t.klik === pre + '-clk' && t.knop === pre + '-clk-keus' && t.vergelijk === pre + '-clk-vergelijk';
}), 'knop-id en tellers volgen het meetpad van de pagina (hitClk-keus en hitClk-vergelijk)');
ok(P.filter(p => p.uit).every(p => p.reden && p.live && p.live.status === 'overgeslagen'), 'een uitgezette pagina heeft altijd een reden en een live controle (overgeslagen)');
ok(P.filter(p => !p.uit).length === 7 && P.filter(p => p.live.status === 'bevestigd').length === 2, 'zeven pagina\'s doen mee, twee daarvan live bevestigd, drie overgeslagen met reden');
ok(P.every(p => p.live && ['bevestigd', 'overgeslagen', 'niet gecontroleerd'].includes(p.live.status)), 'elke pagina heeft een eerlijke live status');
ok(PRIJSKNOP.voor && PRIJSKNOP.na && ['nl', 'us', 'de'].every(t => PRIJSKNOP.voor[t] && PRIJSKNOP.na[t]), 'het register zegt wat er voor stond en wat erna staat (nl, us, de)');
ok(PRIJSKNOP.na.nl.knop === SJ_TEKST.nl.prijs && PRIJSKNOP.na.us.knop === SJ_TEKST.us.prijs && PRIJSKNOP.na.de.knop === SJ_TEKST.de.prijs, 'knoptekst in het register = knoptekst in de pagina');

// 2. echte score
ok(scoreVan(4.5) === 4.5 && scoreVan('4.7') === 4.7 && scoreVan(4.46) === 4.5 && scoreVan(5) === 5, 'echte score blijft (afgerond op 1 decimaal)');
ok([null, undefined, '', 0, -1, 5.1, 10, NaN, 'abc', Infinity].every(x => scoreVan(x) === null), 'geen getal tussen 0 en 5 = geen score (nooit verzinnen)');
const eerste = P[0];
ok(prijsknopData(eerste.site, eerste.slug, { rating: 4.5 }) && prijsknopData(eerste.site, eerste.slug, { rating: 4.5 }).score === 4.5, 'pagina in het register met echte score doet mee');
ok(prijsknopData(eerste.site, eerste.slug, { rating: null }) === null && prijsknopData(eerste.site, eerste.slug, {}) === null && prijsknopData(eerste.site, eerste.slug, null) === null, 'pagina zonder echte score blijft zoals ze was');
ok(prijsknopData('kz', 'staat-niet-in-het-register', { rating: 4.8 }) === null, 'pagina buiten het register doet niet mee');
ok(prijsknopVoor('us', 'best-portable-jump-starters-for-winter-car-batteries') && prijsknopVoor('de', 'powerstation-kaufen-2026-test-anker-ecoflow-jackery-bluetti'), 'us- en de-pagina\'s herkend');
ok(prijsknopVoor('us', 'glass-air-fryer') === null && prijsknopData('us', 'glass-air-fryer', { rating: 4.8 }) === null, 'uitgezette pagina (eigen opzet) doet niet mee, ook niet met een score');

// 3. pagina
const basis = { taal: 'nl', host: 'keuzehulp.best', logo: 'keuzehulp', winkel: 'bol', slug: 'airfryer', term: 'airfryer', h1: 'Welke airfryer past bij jou?', title: 'Airfryer kiezen', desc: 'x', canonical: 'https://keuzehulp.best/airfryer', noindex: true,
  crumbs: [['Keuzehulp', '/keuzehulp'], ['Keuken', '/keuzehulp/categorie/keuken'], ['airfryer']], bijgewerkt: '2026-12-04', kortKop: 'Onze keuze: Tristar FR-9014.', kort: 'Voor de meeste huishoudens.',
  keus: { naam: 'Tristar FR-9014', prijs: '€31,99', was: '', url: 'https://example.com/a' },
  prods: [{ naam: 'Tristar FR-9014', rol: 'Ons advies', prijs: '€31,99', sterren: '4.5', url: 'https://example.com/a' }, { naam: 'Tefal Easy Fry', rol: 'Als je meer wilt', prijs: '€74,95', sterren: '4.7', url: 'https://example.com/b' }],
  pills: ['Klein', 'Groot'], situaties: [], letop: [], faq: [{ q: 'Hoeveel liter?', a: '4 liter voor twee.' }], verder: [['Koelkast', '/koelkast']], meet: { site: 'keuzehulp', hitPage: 'p', hitClk: 'c' } };
const oud = sjabloonHtml(basis);
const nieuw = sjabloonHtml(Object.assign({}, basis, { prijsknop: { score: 4.5, knopId: 'keus' } }));
const k = kaal(nieuw);
ok((k.match(/class="sj-knop"/g) || []).length === 1, 'nog steeds precies één zwarte knop');
ok(/>Bekijk actuele prijs<\/a>/.test(k), 'de knop zegt Bekijk actuele prijs');
ok(/<p class="sj-beoord" id="sj-beoord">★ 4,5 van 5 bij bol<\/p><a class="sj-knop"/.test(k), 'de beoordeling staat direct boven de knop, met platform en komma');
ok(!/\d+ (reviews|beoordelingen|ratings)/i.test(k) && !/\(\d+\)/.test(k.replace(/\(vandaag\)/g, '')), 'geen aantal reviews erbij verzonnen');
ok(/<a class="sj-knop" href="https:\/\/example\.com\/a" rel="sponsored nofollow noopener" target="_blank" data-sj="keus" data-pk="1">/.test(k), 'zelfde partnerlink en zelfde meet-id (data-sj keus) als voorheen');
ok(/<p class="sj-k sj-vgl"><a href="#sj-top" data-vgl="1">Vergelijk met de andere keuzes ↓<\/a><\/p>/.test(k) && /<h2 id="sj-top">/.test(k), 'terugverwijzing naar de vergelijking (anker bestaat)');
ok(k.indexOf('class="sj-knop"') < k.indexOf('sj-vgl') && k.indexOf('sj-beoord') < k.indexOf('class="sj-knop"') && k.indexOf('id="sj-keus"') < k.indexOf('sj-vgl'), 'volgorde: beoordeling, knop, terugverwijzing, alles in de eerste keus');
const nieuweHrefs = hrefs(nieuw).filter(h => h !== '#sj-top'), oudeHrefs = hrefs(oud);
ok(JSON.stringify(nieuweHrefs) === JSON.stringify(oudeHrefs), 'geen enkele nieuwe externe link: de links zijn exact die van voorheen');
ok(!/amazon\.|bol\.com/.test(nieuweHrefs.join(' ')), 'geen directe link naar Amazon of bol in de test');
const js = nieuw.match(/<script>window\.__SJ[\s\S]*?<\/script>/)[0];
ok(/a\[data-vgl\]/.test(js) && /hitClk\+'-vergelijk'/.test(js), 'klik op de terugverwijzing wordt geteld (hitClk-vergelijk)');
ok(/hit\(C\.meet\.hitClk&&C\.meet\.hitClk\+'-'\+a\.getAttribute\('data-sj'\)\)/.test(js), 'klik op de knop wordt geteld per data-sj (hitClk-keus)');
try { new Function(js.slice(8, -9)); ok(true, 'client-js is geldig'); } catch (e) { ok(false, 'client-js is geldig: ' + e.message); }
const maten = new Set([...SJ_CSS.matchAll(/font-size:(\d+)px/g)].map(x => x[1]));
ok(maten.size <= 4, 'hoogstens 4 lettergroottes (' + [...maten].join(', ') + ')');
ok(!/#(6b7280|9ca3af|d1d5db|e5e7eb|f3f4f6|78716c|666|777|888|999)\b/i.test(nieuw) && !/font-weight:(500|600)/.test(SJ_CSS) && !/opacity/.test(SJ_CSS.match(/\.sj-beoord[^}]*}/g).join('')), 'geen grijs, alleen diktes 400 en 700, geen doorzichtigheid bij de beoordeling');

// 4. zonder echte score of zonder knop blijft alles zoals voorheen
for (const s of [0, -1, 5.5, NaN, null, undefined, '']) {
  const h = sjabloonHtml(Object.assign({}, basis, { prijsknop: { score: s } }));
  ok(h === oud, 'score ' + String(s) + ': pagina blijft precies zoals ze was');
}
ok(sjabloonHtml(Object.assign({}, basis, { prijsknop: null })) === oud, 'prijsknop null: pagina blijft precies zoals ze was');
ok(/Bekijk bij bol/.test(oud) && !/sj-beoord|sj-vgl|data-pk/.test(kaal(oud)), 'de oude knoptekst Bekijk bij bol blijft zonder score');
const zonderKeus = kaal(sjabloonHtml(Object.assign({}, basis, { keus: null, prods: [], prijsknop: { score: 4.5 } })));
ok(!/sj-beoord|sj-vgl/.test(zonderKeus), 'zonder eerste keus geen beoordeling');
const eenProd = kaal(sjabloonHtml(Object.assign({}, basis, { prods: basis.prods.slice(0, 1), prijsknop: { score: 4.5 } })));
ok(/sj-beoord/.test(eenProd) && !/sj-vgl/.test(eenProd), 'met één product wel een beoordeling, geen terugverwijzing naar een vergelijking die er niet is');

// 5. us en de
const us = kaal(sjabloonHtml(Object.assign({}, basis, { taal: 'us', winkel: 'Amazon', prijsknop: { score: 4.7 } })));
ok(/★ 4\.7 out of 5 on Amazon<\/p><a class="sj-knop"[^>]*>See current price<\/a>/.test(us) && /Compare with the other picks/.test(us), 'whichtobuy: score met punt, See current price');
const de = kaal(sjabloonHtml(Object.assign({}, basis, { taal: 'de', winkel: 'Amazon', prijsknop: { score: 4.7 } })));
ok(/★ 4,7 von 5 bei Amazon<\/p><a class="sj-knop"[^>]*>Aktuellen Preis ansehen<\/a>/.test(de) && /Mit den anderen Empfehlungen vergleichen/.test(de), 'kaufberater: score met komma, Aktuellen Preis ansehen');

// 6. aansluiting op de eindpunten
const kz = readFileSync(new URL('../fn/kz.js', import.meta.url), 'utf8'), wtb = readFileSync(new URL('../fn/wtb.js', import.meta.url), 'utf8');
ok(/prijsknop: PK\.prijsknopData\('kz', item\.slug, k0\)/.test(kz), 'keuzehulp.best geeft de score van de eerste keus door');
ok(/prijsknop: PK\.prijsknopData\(T, it\.slug, k0\)/.test(wtb), 'whichtobuy.best en kaufberater.best geven de score van de eerste keus door');
console.log(fout ? fout + ' fout(en)' : 'alles goed'); process.exit(fout ? 1 : 0);
