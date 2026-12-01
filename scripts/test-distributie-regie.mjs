import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregeer, sterksteLessen, distributieData, distributieTekst, leesDistributie, vindOnO, DIST_PROJECTEN, DRAAIBOEK } from '../lib/distributie-regie.js';

const NU = Date.parse('2026-12-01T15:00:00Z');
const stuk = (x = {}) => ({ id: x.id || 'hand:' + Math.random().toString(36).slice(2), t: x.t || '2026-11-29T12:00:00Z', medium: x.medium || 'x', betaald: !!x.betaald, status: x.status || 'geplaatst', voor: { project: x.project || 'wam', pagina: x.pagina || '' }, doel: { soort: x.doel || 'aanmelding' }, cijfers: x.cijfers === undefined ? { kliks: 10, echt: 4, aanmelding: 1 } : x.cijfers, laatst: x.laatst || '' });

test('aggregeer telt per project en kanaal over 7 dagen; onbekend is geen nul en oude of afgewezen stukken tellen niet', () => {
  const a = aggregeer([
    stuk({ medium: 'x' }), stuk({ medium: 'x', cijfers: null }), stuk({ medium: 'linkedin', cijfers: { kliks: 3 } }),
    stuk({ t: '2026-11-10T00:00:00Z' }), stuk({ status: 'afgewezen' }),
    stuk({ project: 'overig', pagina: 'goonfree.app/start', medium: 'reddit', doel: 'store', cijfers: { kliks: 5, store: 2 } }),
    stuk({ project: 'kadoly', medium: 'propeller', betaald: true, doel: 'koop', cijfers: { kliks: 100, koop: 1, kosten: 2.5 } })
  ], NU, 7);
  assert.equal(a.wam.stukken, 3); assert.equal(a.wam.kanalen.x.stukken, 2); assert.equal(a.wam.kanalen.x.gemeten, 1);
  assert.equal(a.wam.uitkomsten, 1); assert.equal(a.wam.kliks, 13); assert.equal(a.wam.onbetaald, 3);
  assert.equal(a.goonfree.uitkomsten, 2, 'overig met goonfree-landing hoort bij goonfree');
  assert.equal(a.kadoly.betaald, 1); assert.equal(a.kadoly.onbetaald, 0); assert.equal(a.kadoly.kanalen.propeller.kosten, 2.5);
});

test('sterkste lessen: alleen getoetst, echt doel voor voorlopig, sterkste afwijking eerst, met bron', () => {
  const l = sterksteLessen([
    { medium: 'youtube', doel: 'koop', kenmerk: 'vorm of plek', waarde: 'long', oordeel: 'werkt', uit: 12, verwacht: 1.5, stukken: 6, verschil: 723, wat: 'kliks', voorlopig: true },
    { medium: 'propeller', doel: 'echt', kenmerk: 'haak', waarde: 'bewijs', oordeel: 'werkt', uit: 123, verwacht: 100, stukken: 9, verschil: 23, wat: 'conversies' },
    { medium: 'propeller', doel: 'aanmelding', kenmerk: 'emotie', waarde: 'bang', oordeel: 'werkt', uit: 2433, verwacht: 2194.1, stukken: 14, verschil: 11, wat: 'conversies' },
    { medium: 'x', doel: 'store', kenmerk: 'haak', waarde: 'vraag', oordeel: 'onbeslist', uit: 9, verwacht: 2, stukken: 9, verschil: 350, wat: 'kliks' },
    { medium: 'x', doel: 'store', kenmerk: 'haak', waarde: 'cijfer', oordeel: 'werkt', uit: 9, verwacht: 2, stukken: 2, verschil: 350, wat: 'kliks' }
  ]);
  assert.equal(l.length, 3);
  assert.equal(l[0].waarde, 'bang', 'grootste z bij het echte doel eerst');
  assert.equal(l[2].voorlopig, true);
  assert.ok(l.every(x => /^https:\/\/hjdk-api-henq\.vercel\.app\/api\/mm\?op=briefing/.test(x.bron)));
  assert.ok(!l.some(x => x.oordeel === 'onbeslist' || x.stukken < 3));
});

test('distributieData: uitvoerder, poort, adverteren en OnO per project', () => {
  const d = { sturing: { rijen: [
    { id: 'wam', doel: { tekst: '500 volgers', eenheid: 'volgers', versie: 'v1', datum: '2026-12-31' }, output: { inzet: [{ ref: 'output:abc123', titel: 'Distributie We Are Many', status: 'geregistreerd', verwachting: { waarde: 40, laag: 10, hoog: 80, eenheid: 'volgers', meetmoment: '2026-12-10T16:00:00Z' } }] } },
    { id: 'nexy', doel: { tekst: '50 doorkliks', eenheid: 'doorkliks', versie: 'v2' }, output: { inzet: [{ ref: 'output:ihh65n', titel: 'Vul dagelijks de postvoorraad', status: 'geregistreerd' }] } }
  ] } };
  const agg = aggregeer([stuk({ project: 'wam' }), stuk({ project: 'nexy', medium: 'x', doel: 'store', cijfers: { kliks: 4 } }), stuk({ project: 'mylevel', medium: 'youtube', doel: 'koop', cijfers: { kliks: 2 } })], NU);
  const x = distributieData({ d, agg, stand: { poort: [{ project: 'mylevel', pagina: 'mylevel.today', kliks: 25248, kosten: 386.73 }], lessen: [] }, nu: NU });
  const P = id => x.projecten.find(p => p.id === id);
  assert.equal(P('wam').uitvoerder, 'distributie-ronde'); assert.equal(P('wam').ads.mag, true); assert.equal(P('wam').ono.ref, 'output:abc123'); assert.equal(P('wam').ono.voorspelling.waarde, 40);
  assert.equal(P('nexy').uitvoerder, 'eigen ronde'); assert.equal(P('nexy').ono.ref, 'output:ihh65n'); assert.equal(P('nexy').ads.mag, false, 'geen gemeten uitkomst');
  assert.equal(P('mylevel').poort, 'dicht'); assert.equal(P('mylevel').ads.mag, false);
  assert.equal(P('kadoly').ads.mag, false); assert.match(P('kadoly').ads.reden, /betalen werkt/);
  assert.match(P('kadoly').uitvoerder, /eigen ronde leverde 7 dagen geen onbetaald stuk/);
  assert.equal(P('tk').outcome, null);
  const y = distributieData({ d: {}, agg: aggregeer([stuk({ project: 'curacao', medium: 'propeller', betaald: true, cijfers: { kliks: 50, aanmelding: 3 } }), stuk({ project: 'keuzehulpen', medium: 'propeller', betaald: true, doel: 'actie', cijfers: { kliks: 50, actie: 40 } })], NU), stand: { poort: [{ project: 'overig', pagina: 'whichtobuy.best/go', kliks: 74900 }] }, nu: NU });
  const Q = id => y.projecten.find(p => p.id === id);
  assert.equal(Q('chirurgie').poort, 'open', 'blanket-link op hetzelfde domein sluit de chirurgiehulp niet');
  assert.equal(Q('curacao').ads.mag, true); assert.deepEqual(Q('curacao').ads.lopend, ['propeller']); assert.match(Q('curacao').ads.reden, /zonder lopende campagne/);
  assert.equal(Q('keuzehulpen').ads.mag, false, 'een actie is geen bewezen aanmelding of verkoop');
  const t = distributieTekst(x);
  assert.match(t, /DRAAIBOEK DISTRIBUTIE-RONDE/); assert.match(t, /\[wam\] We Are Many/); assert.match(t, /Outcome: nog af te spreken/); assert.match(t, /Voorspelling maken/);
  assert.ok(!/undefined|NaN/.test(t));
});

test('draaiboek houdt de grenzen: mandaat B, poort, voorstel voor nieuwe teksten, geen mail, geen nieuwe pagina, Kadoly uit', () => {
  for (const r of [/\$10 per dag per campagne/, /\$100 per dag per saldo/, /\$20 per dag en 10 dagen/, /op=stuk&poort=/, /nieuwe advertentieteksten eerst als voorstel/i, /Geen mail naar mensen/, /Geen nieuwe hnkjn\.me-pagina/, /Nooit Kadoly-ads/, /stuk-priors\.json/, /wie=distributie-ronde/, /Elke dag/]) assert.match(DRAAIBOEK, r);
  assert.ok(!/Maandag/.test(DRAAIBOEK), 'lessen gaan elke dag, niet alleen op maandag');
  assert.ok(DIST_PROJECTEN.every(p => /^https:\/\//.test(p.landing) && p.kanalen.length && ['koop', 'aanmelding', 'store', 'actie', 'klik'].includes(p.doel)));
  assert.ok(!DIST_PROJECTEN.some(p => ['clickmind', 'mailmind', 'video', 'campagnes', 'dashboard', 'kosten'].includes(p.id)), 'geen facilitaire projecten');
});

test('vindOnO hergebruikt een bestaande OnO en ziet een verwijderde niet als actief', () => {
  assert.equal(vindOnO({ id: 'nexy', ono: 'output:ihh65n' }, []).ref, 'output:ihh65n');
  assert.equal(vindOnO({ id: 'wam' }, [{ ref: 'output:x', titel: 'Distributie We Are Many', status: 'verwijderd' }]), null);
});

test('leesDistributie cachet het geheugen een uur en leest de stand van het paspoort', async () => {
  const m = new Map(); const kv = { get: async k => m.get(k) ?? null, set: async (k, v) => m.set(k, structuredClone(v)) };
  let alle = 0; const P = { alle: async () => { alle++; return [stuk({ project: 'wam' })]; }, stand: async () => ({ t: '2026-12-01T12:19:00Z', lessen: [], poort: [] }) };
  const a = await leesDistributie(kv, {}, { nu: NU, P }); const b = await leesDistributie(kv, {}, { nu: NU + 600e3, P });
  assert.equal(alle, 1); assert.equal(a.projecten.find(p => p.id === 'wam').stukken7, 1); assert.equal(b.projecten.find(p => p.id === 'wam').stukken7, 1);
  await leesDistributie(kv, {}, { nu: NU + 2 * 3600e3, P }); assert.equal(alle, 2);
  await leesDistributie(kv, {}, { nu: NU + 2 * 3600e3, P, vers: true }); assert.equal(alle, 3);
});
