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
assert.equal(met.ok, true, met.fout);
const l = await kv.get('mm:dash:out:kadoly'); assert.equal(l[0].volgende.soort, 'goedkoper'); assert.match(l[0].stopAls, /na 3 dagen/); console.log('ok: maakt de volgende groter');
process.exit(0);
