// Hefboommotor (Henkjan 4 dec 2026, koos "Top 5 over alles"): één rij over alle projecten, ketting telt mee, metingen corrigeren, 2x ruim mis stopt.
import assert from 'node:assert/strict';
import { hefboomRij, hefboomTekst, MAX_TEGELIJK } from '../lib/hefboom.js';

const doel = { waarde: 100, eenheid: 'aankopen' };
const it = (ref, o) => ({ ref, status: 'voorstel', werkMinuten: 60, verwachting: { waarde: 5, eenheid: 'aankopen' }, ...o });
const rijen = [
  { id: 'kadoly', doel, tekort: 100, output: { inzet: [
    it('output:a', { titel: 'Kleine verbetering', verwachting: { waarde: 5, eenheid: 'aankopen' } }),
    it('output:blok', { titel: 'Betaalroute repareren', soort: 'blokkade', verwachting: { waarde: 1, eenheid: 'aankopen' }, directVrij: ['Grote campagne starten'] }),
    it('output:groot', { titel: 'Grote campagne starten', verwachting: { waarde: 40, eenheid: 'aankopen' }, werkMinuten: 120 }),
    // twee gemeten acties op route lek: allebei ruim onder de voorspelling
    { ref: 'output:m1', status: 'klaar', soort: 'lek', verwachting: { waarde: 10 }, evaluatie: { waarde: 2, gezien: '2026-12-01' } },
    { ref: 'output:m2', status: 'klaar', soort: 'lek', verwachting: { waarde: 10 }, evaluatie: { waarde: 3, gezien: '2026-12-02' } },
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
assert.ok(Math.abs(plek('output:lek3').factor - 0.25) < 1e-9, 'kalibratie is de mediaan van gemeten gedeeld door voorspeld');
assert.equal(plek('output:a').factor, 0.7, 'nog nooit gemeten telt voor 70%');
assert.equal(h.lopend, 1);
assert.equal(h.rij[0].plek, 1);
assert.match(hefboomTekst(plek('output:blok')), /^Plek \d+ in de rij · .* · opent: Grote campagne starten · route nog niet gemeten/);
assert.match(hefboomTekst(plek('output:lek3')), /2 keer ruim onder/);
console.log('ok: hefboommotor', h.rij.map(i => i.ref.slice(7) + ':' + i.ketting.toFixed(3)).join(' '));
