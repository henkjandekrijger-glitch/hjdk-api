// MAAKT DE VOLGENDE GROTER (Henkjan 4 dec 2026): een nieuw voorstel zegt hoe het de volgende groter maakt en wanneer het stopt
import assert from 'node:assert/strict';
const { kv } = await import('../lib/db.js'); await kv.raw(['FLUSHDB']);
const O = await import('../lib/output.js');
const lang = 'x'.repeat(70);
const basis = { status: 'voorstel', wat: 'Landingspagina voor kerstcadeaus met Clickmind-links', intentie: 'Aankopen uit kerstzoekers moeten stijgen omdat de vraag nu piekt', titel: 'Kerstpagina live', metriek: 'aankopen', verwacht: '3 aankopen', oordeel: new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10), werkMinuten: 90, facilitair: ['clickmind'],
  les: { tekst: 'Kerstpagina vorig jaar haalde 4 aankopen op 300 bezoekers', van: 'extern', onderzoek: lang, bronnen: ['https://a.example', 'https://b.example'] }, situatie: { intern: lang, extern: lang, bronnen: ['https://c.example'] } };
const zonder = await O.zetOutput(kv, 'kadoly', basis, 'test');
assert.equal(zonder.ok, false); assert.match(zonder.fout, /volgende op zijn route groter/);
const met = await O.zetOutput(kv, 'kadoly', { ...basis, volgende: { soort: 'goedkoper', zin: 'Het sjabloon maakt de volgende pagina in 20 minuten', besparing: 0.5 }, stopAls: 'Minder dan 1 aankoop na 3 dagen', vroegSignaal: 'Klikratio na 24 uur' }, 'test');
assert.equal(met.ok, false); assert.match(met.fout, /uitkomstcontract/); // VAN OUTPUT NAAR UITKOMST: zonder meetbron en weg geen voorstel
const met1 = await O.zetOutput(kv, 'kadoly', { ...basis, volgende: { soort: 'goedkoper', zin: 'Het sjabloon maakt de volgende pagina in 20 minuten', besparing: 0.5 }, stopAls: 'Minder dan 1 aankoop na 3 dagen', vroegSignaal: 'Klikratio na 24 uur', meetbron: 'winkel', weg: 'Kerstzoekers landen op de pagina en kopen in de winkel' }, 'test');
assert.equal(met1.ok, false); assert.match(met1.fout, /binnen 24 uur/); // Henkjan 5 dec 2026: elke nieuwe actie levert binnen 24 uur een meting op
const met2 = await O.zetOutput(kv, 'kadoly', { ...basis, binnen24: { waarde: 1, wat: 'De pagina staat live en telt aankopen' }, volgende: { soort: 'goedkoper', zin: 'Het sjabloon maakt de volgende pagina in 20 minuten', besparing: 0.5 }, stopAls: 'Minder dan 1 aankoop na 3 dagen', vroegSignaal: 'Klikratio na 24 uur', meetbron: 'winkel', weg: 'Kerstzoekers landen op de pagina en kopen in de winkel' }, 'test');
assert.equal(met2.ok, true, met2.fout);
const l = await kv.get('mm:dash:out:kadoly'); assert.equal(l[0].volgende.soort, 'goedkoper'); assert.equal(l[0].contract.meetbron, 'winkel'); assert.match(l[0].stopAls, /na 3 dagen/); // TOP 5 IN WERKING (Henkjan 4 dec 2026: "Ik wil die max hefbomen in werking zien"): plek 1 start ook als het project vol zit met lager werk
const T = await import('../lib/taken.js');
for (const n of [1, 2, 3]) await T.zetTaken(kv, { taak: { tekst: 'Laag werk nummer ' + n + ' voor de kerstgidsen bijwerken', project: 'kadoly' } }, 'test', undefined, { snel: true });
await kv.set('mm:hefboom:rij', { lopend: 0, rij: [{ project: 'kadoly', ref: 'output:' + l[0].id }] });
const l2 = await kv.get('mm:dash:out:kadoly'); delete l2[0].taak; await kv.set('mm:dash:out:kadoly', l2); // alsof hij nooit startte omdat het project vol zat
const st = await O.startVoorstellen(kv, { auto: true });
assert.equal(st.gestart.length, 1, 'plek 1 start ondanks een vol project: ' + JSON.stringify(st.fouten));
console.log('ok: maakt de volgende groter, top 5 start');
process.exit(0);
