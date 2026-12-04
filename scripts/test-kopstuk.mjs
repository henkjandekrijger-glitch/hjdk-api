// Controle van het kopstuk op vijf kernpagina's van keuzehulp.best (lib/kopstuk.js, register data/keuzehulpen-kopstuk.json, taak 8bcj24).
// Draai: node scripts/test-kopstuk.mjs   (zonder database)
import { KOPSTUK, kopstukVoor, kopstukTekst, kopstukData, datumNl } from '../lib/kopstuk.js';
import { sjabloonHtml } from '../lib/sjabloon.js';
import PRIJSKNOP from '../data/keuzehulpen-prijsknop.json' with { type: 'json' };
let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('FOUT', m); } else console.log('ok  ', m); };
const P = KOPSTUK.paginas;
ok(P.length === 5, 'vijf pagina\'s in het register (' + P.length + ')');
ok(new Set(P.map(p => p.slug)).size === 5, 'elke pagina één keer');
ok(P.every(p => p.site === 'kz' && p.host === 'keuzehulp.best' && p.url === 'https://keuzehulp.best/' + p.slug), 'elke pagina staat op keuzehulp.best met zijn eigen adres (geen nieuwe pagina)');
ok(P.every(p => p.beginstand && p.beginstand.indexstatus === 'Gecrawld - momenteel niet geïndexeerd' && p.beginstand.gemeten === '2026-12-04' && p.beginstand.laatsteCrawl), 'elke pagina heeft een beginstand: adres, indexstatus, datum');
ok(P.every(p => !/chirurgie/.test(p.url)), 'Surgery blijft ongemoeid');
ok(P.every(p => !(PRIJSKNOP.paginas || []).some(q => q.slug === p.slug)), 'geen pagina met een lopende prijsknop-meting');
ok(P.every(p => p.volume && p.volume.bing4w > 1000), 'elke pagina heeft een gemeten volume uit DemandRadar');
ok(P.every((p, i) => i === 0 || P[i - 1].volume.bing4w >= p.volume.bing4w), 'gerangschikt op volume');
ok(KOPSTUK.meting.terugleesNa === '2026-12-07' && KOPSTUK.meting.oordeel === '2026-12-18', 'terugmeting na 48 uur en oordeel op 18 december staan vast');
ok(!/[–—]/.test(JSON.stringify(KOPSTUK)), 'geen gedachtestreepjes in het register');
ok(kopstukVoor('kz', 'wasmachine') && !kopstukVoor('kz', 'airfryer') && !kopstukVoor('us', 'wasmachine'), 'alleen pagina\'s uit het register doen mee');
ok(kopstukData('kz', 'airfryer', [{ naam: 'X', prijs: 10, score: 4 }], '2026-12-04') === null, 'andere pagina: geen kopstuk');

const A = [{ naam: 'Haier HW80-BP14929A-S', prijs: 449, score: 4.5 }, { naam: 'Hisense 5S Serie WF5S1045BW', prijs: 599, score: 4.2 }];
const B = [{ naam: 'Beko B3', prijs: 379, score: 4.0 }, { naam: 'Bosch Serie 4', prijs: 349.99, score: 4.7 }];
const ta = kopstukTekst(A, '2026-12-04'), tb = kopstukTekst(B, '2026-12-04');
ok(ta.antwoord === 'Haier HW80-BP14929A-S is onze eerste keus: €449,00 bij bol op 4 december 2026, beoordeeld met 4,5 van 5.', 'eerste antwoord: getal, datum en beoordeling');
ok(ta.vergelijking === 'Vergelijking: Hisense 5S Serie WF5S1045BW kost €150,00 meer (€599,00) en haalt 4,2 tegen 4,5 voor onze keus.', 'vergelijking: meer, met beide beoordelingen');
ok(/kost €29,01 minder \(€349,99\)/.test(tb.vergelijking), 'vergelijking: goedkoper tweede product (' + tb.vergelijking + ')');
ok(ta.vergelijking !== tb.vergelijking && ta.antwoord !== tb.antwoord, 'twee pagina\'s: verschillend kopstuk en verschillende vergelijking');
ok(/^Bron: prijs en beoordeling uit de productgegevens van bol, gecontroleerd op 4 december 2026\./.test(ta.bron), 'bronregel met datum');
ok(!/[–—]/.test(ta.antwoord + ta.vergelijking + ta.bron), 'geen gedachtestreepjes in de tekst');
ok(kopstukTekst([{ naam: 'X', prijs: 10, score: null }], '2026-12-04').antwoord === 'X is onze eerste keus: €10,00 bij bol op 4 december 2026.' && kopstukTekst([{ naam: 'X', prijs: 10 }], '2026-12-04').vergelijking === '', 'zonder score geen score erbij, zonder tweede product geen vergelijking (nooit verzinnen)');
ok(kopstukTekst([{ naam: 'X', prijs: 10, score: 9 }, { naam: 'Y', prijs: 10, score: 3 }], '2026-12-04').antwoord.indexOf('beoordeeld') < 0, 'een score buiten 0 tot 5 telt niet');
ok(kopstukTekst([{ naam: 'X', prijs: 10 }, { naam: 'Y', prijs: 10 }], '2026-12-04').vergelijking === 'Vergelijking: Y kost evenveel (€10,00).', 'gelijke prijs');
ok(kopstukTekst([], '2026-12-04') === null && kopstukTekst([{ naam: 'X', prijs: 0 }], '2026-12-04') === null && kopstukTekst(A, 'onzin') === null, 'geen prijs of geen datum = geen kopstuk');
ok(datumNl('2026-12-04') === '4 december 2026' && datumNl('2026-01-31') === '31 januari 2026', 'datum in gewone taal');

const basis = { taal: 'nl', host: 'keuzehulp.best', logo: 'keuzehulp', winkel: 'bol', slug: 'wasmachine', term: 'wasmachine', h1: 'Welke wasmachine past bij jou?', title: 'Wasmachine kiezen', desc: 'x', canonical: 'https://keuzehulp.best/wasmachine',
  bijgewerkt: '2026-12-04', kortKop: 'Onze keuze: Haier HW80.', kort: 'Voor de meeste huishoudens is 8 kg genoeg.', keus: { naam: 'Haier HW80-BP14929A-S', prijs: '€449,00', url: 'https://partner.bol.com/x' },
  prods: [{ naam: 'Haier', rol: 'Ons advies', prijs: '€449,00', url: 'https://partner.bol.com/x' }, { naam: 'Hisense', rol: 'Als je meer wilt', prijs: '€599,00', url: 'https://partner.bol.com/y' }], pills: [], faq: [], verder: [], meet: { site: 'keuzehulp', hitPage: 'p' } };
const kaal = x => x.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
const met = kaal(sjabloonHtml(Object.assign({}, basis, { kopstuk: ta }))), zonder = kaal(sjabloonHtml(basis));
ok(/data-kopstuk="1">Haier HW80-BP14929A-S is onze eerste keus: €449,00 bij bol op 4 december 2026/.test(met) && /data-kopstuk-vgl="1">Vergelijking: Hisense/.test(met) && /data-kopstuk-bron="1">Bron: prijs en beoordeling/.test(met), 'pagina toont kopstuk, vergelijking en bronregel');
ok(met.indexOf('id="sj-kopstuk"') > met.indexOf('id="sj-keus"') && met.indexOf('id="sj-kopstuk"') < met.indexOf('class="sj-prijs"'), 'kopstuk staat bovenaan het blok van de eerste keus');
ok(!/data-kopstuk/.test(zonder) && /Onze keuze: Haier HW80\./.test(zonder), 'zonder kopstuk blijft de pagina zoals ze was');
ok((met.match(/class="sj-knop"/g) || []).length === 1 && (met.match(/<a /g) || []).length === (zonder.match(/<a /g) || []).length, 'geen extra knop of link door het kopstuk');
console.log(fout ? '\n' + fout + ' fout(en)' : '\nalles goed'); process.exit(fout ? 1 : 0);
