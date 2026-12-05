// Hefboommotor (Henkjan 4 dec 2026, koos "Top 5 over alles"): één rij over alle projecten, ketting telt mee, metingen corrigeren, 2x ruim mis stopt.
import assert from 'node:assert/strict';
import { hefboomRij, hefboomTekst, MAX_TEGELIJK, volgendeVan } from '../lib/hefboom.js';

const doel = { waarde: 100, eenheid: 'aankopen' };
const it = (ref, o) => ({ ref, status: 'voorstel', werkMinuten: 60, verwachting: { waarde: 5, eenheid: 'aankopen' }, ...o });
const rijen = [
  { id: 'kadoly', doel, tekort: 100, output: { inzet: [
    it('output:a', { titel: 'Kleine verbetering', verwachting: { waarde: 5, eenheid: 'aankopen' } }),
    it('output:blok', { titel: 'Betaalroute repareren', soort: 'blokkade', verwachting: { waarde: 1, eenheid: 'aankopen' }, directVrij: ['Grote campagne starten'] }),
    it('output:groot', { titel: 'Grote campagne starten', verwachting: { waarde: 40, eenheid: 'aankopen' }, werkMinuten: 120 }),
    // twee gemeten acties op route lek: allebei ruim onder de voorspelling
    { ref: 'output:m1', status: 'klaar', soort: 'lek', verwachting: { waarde: 10 }, evaluatie: { bron: 'https://meetbron.test', dekking: 'volledig', toerekening: 'direct', waarde: 2, gezien: '2026-12-01' } },
    { ref: 'output:m2', status: 'klaar', soort: 'lek', verwachting: { waarde: 10 }, evaluatie: { bron: 'https://meetbron.test', dekking: 'volledig', toerekening: 'direct', waarde: 3, gezien: '2026-12-02' } },
    it('output:lek3', { titel: 'Nog een lek dichten', soort: 'lek', verwachting: { waarde: 20, eenheid: 'aankopen' } }),
  ] } },
  { id: 'kdp', doel: { waarde: 10000, eenheid: '$' }, tekort: 9000, output: { inzet: [
    it('output:k1', { titel: 'Teens VS', status: 'bezig', verwachting: { waarde: 900, eenheid: '$' } }),
  ] } },
];
const h = hefboomRij(rijen);
const plek = r => h.rij.find(i => i.ref === r);
assert.equal(MAX_TEGELIJK, 5);
assert.ok(plek('output:blok').ketting > plek('output:groot').eigen * 0.5, 'de blokkade krijgt de waarde van wat erachter wacht');
assert.ok(plek('output:blok').ketting > plek('output:a').ketting, 'blokkade voor een grote route gaat voor een kleine verbetering');
assert.deepEqual(plek('output:blok').opent, ['Grote campagne starten']);
assert.deepEqual(plek('output:groot').wachtOp, ['Betaalroute repareren'], 'de grote route wacht op zijn blokkade');
assert.ok(plek('output:blok').plek < plek('output:groot').plek, 'blokkade staat voor wat erachter wacht');
assert.equal(h.rij[0].ref, 'output:blok', 'de blokkade die de grote route opent staat bovenaan');
assert.equal(plek('output:lek3').stopt, true, 'route 2 keer ruim mis: stopt');
assert.equal(plek('output:lek3').ketting, 0);
assert.ok(Math.abs(plek('output:lek3').factor - (2 * 0.25 + 2 * 0.7) / 4) < 1e-9, 'kalibratie: mediaan van de route, gekrompen naar het gemiddelde zolang er weinig metingen zijn');
assert.equal(plek('output:a').factor, 0.7, 'nog nooit gemeten telt voor 70%');
assert.equal(h.lopend, 1);
assert.equal(h.rij[0].plek, 1);
assert.match(hefboomTekst(plek('output:blok')), /^Plek \d+ in de rij · .* · opent: Grote campagne starten · route nog niet gemeten/);
assert.match(hefboomTekst(plek('output:lek3')), /2 keer ruim onder/);
// MAAKT DE VOLGENDE GROTER (Henkjan 4 dec 2026)
assert.equal(volgendeVan({ soort: 'goedkoper', zin: 'Sjabloon maakt elke volgende landingspagina in 20 minuten', besparing: 2 }).besparing, 0.9);
assert.equal(volgendeVan({ soort: 'wilde', zin: 'iets heel anders dan toegestaan' }), null);
const r2 = [{ id: 'p', doel: { waarde: 100, eenheid: 'x' }, tekort: 100, output: { inzet: [
  it('output:s', { titel: 'Sjabloon bouwen', verwachting: { waarde: 2, eenheid: 'x' }, volgende: { soort: 'goedkoper', zin: 'volgende pagina kost de helft', besparing: 0.5 } }),
  it('output:z', { titel: 'Zonder volgende', verwachting: { waarde: 2, eenheid: 'x' } }),
  it('output:n1', { titel: 'Pagina een', verwachting: { waarde: 5, eenheid: 'x' } }),
] } }];
const h2 = hefboomRij(r2), p2 = r => h2.rij.find(i => i.ref === r);
assert.ok(p2('output:s').ketting > p2('output:z').ketting, 'wie de volgende goedkoper maakt gaat voor dezelfde actie zonder');
assert.match(hefboomTekst(p2('output:s')), /maakt de volgende goedkoper/);
// gemeten: na een 'goedkoper' haalde de volgende actie op die route meer per uur: de belofte telt zwaarder
const nu = Date.parse('2026-12-04T12:00:00Z'), d = n => new Date(nu - n * 864e5).toISOString();
const m = (ref, e, t, o = {}) => ({ ref, status: 'klaar', werkMinuten: 60, verwachting: { waarde: 5 }, evaluatie: { bron: 'https://meetbron.test', dekking: 'volledig', toerekening: 'direct', waarde: e, gezien: t }, ...o });
const r3 = [{ id: 'q', doel: { waarde: 100, eenheid: 'x' }, tekort: 100, output: { inzet: [
  m('output:g1', 2, d(10), { volgende: { soort: 'goedkoper', zin: 'sjabloon voor de volgende' } }), m('output:g2', 6, d(9)),
  m('output:g3', 3, d(3)), m('output:g4', 5, d(2)),
] } }];
const h3 = hefboomRij(r3, nu);
assert.deepEqual([h3.volgendeUitkomst.goedkoper.n, h3.volgendeUitkomst.goedkoper.gehouden], [1, 1]);
assert.ok(h3.volgendeUitkomst.goedkoper.kans > 0.5 && h3.volgendeUitkomst.zeker.kans === 0.5);
assert.equal(h3.groei.nDeze, 2); assert.equal(h3.groei.nVorige, 2); assert.ok(h3.groei.deze > 0 && h3.groei.vorige > 0);
console.log('ok: hefboommotor', h.rij.map(i => i.ref.slice(7) + ':' + i.ketting.toFixed(3)).join(' '));

// De context waarmee de volgende uitvoerder kiest, moet dezelfde poort gebruiken als de motor.
import { hefboomContext } from '../lib/hefboomcontext.js';
const koopDoel = { waarde: 15, eenheid: 'bevestigde organische aankopen per 7 dagen' };
const gemeten = (titel, waarde, eenheid, extra = {}) => ({ titel, werkMinuten: 60,
  verwachting: { waarde: 1, eenheid },
  evaluatie: { waarde, eenheid, bron: 'https://meetbron.test', dekking: 'volledig', toerekening: 'direct', ...extra } });
const contextData = { projecten: [{ id: 'kadoly', naam: 'Kadoly' }], sturing: { rijen: [
  { id: 'kadoly', doel: koopDoel, output: { inzet: [
    gemeten('Campagnestatus', 9, 'actieve Pinterest-campagnes zonder volledige verkoopmeting'),
    gemeten('Echte koop', 2, koopDoel.eenheid),
    gemeten('Echte nulmeting', 0, koopDoel.eenheid),
    gemeten('Bron ontbreekt', 10, koopDoel.eenheid, { bron: '' }),
    gemeten('Onvolledige dekking', 11, koopDoel.eenheid, { dekking: 'onvolledig' }),
    gemeten('Toerekening onbekend', 12, koopDoel.eenheid, { toerekening: 'onbekend' }),
    gemeten('Extreme onbevestigde meting', 30, koopDoel.eenheid),
  ] } },
  { id: 'ander', doel: { waarde: 20, eenheid: 'abonnees' }, output: { inzet: [
    gemeten('Andere technische controle', 99, 'klikken'),
    gemeten('Echte abonnee', 1, 'abonnees'),
  ] } },
] } };
// Geen echte metingen ophalen of schrijven: de aanvullende bronnen zijn hier onbereikbaar.
const geenBron = { get: async () => { throw Error('geen testbron'); }, raw: async () => { throw Error('geen testbron'); } };
const contextVoor = JSON.stringify(contextData), context = await hefboomContext(geenBron, contextData, 'kadoly', Date.parse('2026-12-05T10:00:00Z'));
assert.match(context, /5\. GEMETEN IN DIT PROJECT \(2\)/);
assert.match(context, /Echte koop: voorspeld 1, gemeten 2 bevestigde organische aankopen/);
assert.match(context, /Echte nulmeting: voorspeld 1, gemeten 0 bevestigde organische aankopen/);
assert.doesNotMatch(context, /gemeten 9 bevestigde organische aankopen/);
assert.match(context, /Campagnestatus: 9 actieve Pinterest-campagnes/); // bronbewijs niet weggooien of herlabelen
assert.match(context, /\[ander\] Echte abonnee: voorspeld 1, gemeten 1 abonnees/);
assert.doesNotMatch(context, /Andere technische controle: voorspeld/);
for (const title of ['Bron ontbreekt', 'Onvolledige dekking', 'Toerekening onbekend', 'Extreme onbevestigde meting']) assert.doesNotMatch(context, new RegExp(title + ': voorspeld'));
assert.equal(JSON.stringify(contextData), contextVoor);
console.log('ok: hefboomcontext houdt 9 campagnestatussen buiten koopuitkomst, behoudt echte nul/koop en bronbewijs, en deelt validatie met de motor');

// RANGTOETS (5 dec 2026): klopt de volgorde van de rij met wat echt gemeten werd
{
  const { rangtoets, spearman } = await import('../lib/hefboom.js');
  assert.equal(spearman([1, 2, 3, 4], [10, 20, 30, 40]), 1);
  assert.equal(spearman([1, 2, 3, 4], [40, 30, 20, 10]), -1);
  const goed = Array.from({ length: 12 }, (_, i) => ({ v: i + 1, e: (i + 1) * 0.01 + (i % 3) * 0.002 }));
  assert.equal(rangtoets(goed.slice(0, 9)).oordeel, 'te weinig');
  const r1 = rangtoets(goed); assert.equal(r1.oordeel, 'klopt'); assert.ok(r1.keer > 1);
  const r2 = rangtoets(goed.map(p => ({ v: p.v, e: 0.2 - p.e }))); assert.equal(r2.oordeel, 'klopt niet');
  // een gemeten actie met een bewaarde voorspelling telt mee; de motor geeft dan 2 verkenplekken
  const d = { waarde: 100, eenheid: 'aankopen' }, meet = (n, w, e) => ({ ref: 'output:r' + n, status: 'klaar', soort: 'lek' + n, werkMinuten: 60, verwachting: { waarde: w, eenheid: 'aankopen' }, evaluatie: { bron: 'https://meetbron.test', dekking: 'volledig', toerekening: 'direct', waarde: e, gezien: '2026-12-0' + (1 + n % 4) + 'T10:00:00Z' } });
  const inzet = Array.from({ length: 10 }, (_, n) => meet(n, 10, n < 5 ? 1 : 9)), vsp = Object.fromEntries(inzet.map((x, n) => ['kadoly|' + x.ref, { h: n < 5 ? 0.5 : 0.01, t: '2026-11-30T10:00:00Z' }]));
  const H = hefboomRij([{ id: 'kadoly', doel: d, tekort: 100, output: { inzet } }], Date.parse('2026-12-05T12:00:00Z'), vsp);
  assert.equal(H.rangtoets.n, 10); assert.equal(H.rangtoets.oordeel, 'klopt niet'); assert.equal(H.verkenPlekken, 2);
  const H0 = hefboomRij([{ id: 'kadoly', doel: d, tekort: 100, output: { inzet } }], Date.parse('2026-12-05T12:00:00Z'));
  assert.equal(H0.rangtoets.oordeel, 'te weinig'); assert.equal(H0.verkenPlekken, 1);
  console.log('ok: rangtoets oordeelt pas na 10 metingen, herkent goede en omgekeerde volgorde, en zet 2 verkenplekken als de volgorde niet klopt');
}
