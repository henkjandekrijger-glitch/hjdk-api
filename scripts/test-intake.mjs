// INTAKE-POORT (Henkjan 4 dec 2026): een project staat pas goed met doel, meting van deze week, overdracht en een complete actie
import assert from 'node:assert/strict';
import { intakeTekort, intakeZin, intakeOpdracht, intakeAlles } from '../lib/intake.js';
import { curDag } from '../lib/dashboard.js';
import { maakSturing } from '../lib/outcome-regie.js';
const nu = Date.parse('2026-12-04T18:00:00Z');
const goed = { id: 'todayin', naam: 'Todayin', doel: { waarde: 100, eenheid: 'abonnees', datum: '2026-12-31' }, nu: { waarde: 12, datum: '2026-12-03' } };
const p = { id: 'todayin', overdracht: [['Overdracht', 'https://x']], inputmaat: { tekst: 'echte bezoekers op de gids per dag' } }, hef = { rij: [{ project: 'todayin', ref: 'output:a' }] };
assert.deepEqual(intakeTekort(goed, p, hef, nu), [], 'compleet: niets mist');
assert.ok(!intakeTekort({ id: 'todayin', doel: { waarde: 1, eenheid: 'x', datum: '2026-12-31' }, nu: { waarde: 1, datum: new Date(nu).toISOString().slice(0, 10) } }, { ...p, inputmaat: 'echte bezoekers per dag' }, hef, nu).includes('een inputmaat'), 'inputmaat als tekst telt ook (zoals de Stand hem doorgeeft)');
assert.deepEqual(intakeTekort({ id: 'todayin', doel: {}, nu: { waarde: null } }, { id: 'todayin' }, { rij: [] }, nu), ['een doel met getal, eenheid en datum', 'een meting van deze week', 'een overdracht', 'een inputmaat', 'een complete actie']);
assert.deepEqual(intakeTekort({ ...goed, nu: { waarde: 12, datum: '2026-11-20' } }, p, hef, nu), ['een meting van deze week'], 'oude meting telt niet');
assert.deepEqual(intakeTekort(goed, p, { rij: [{ project: 'todayin', ref: 'output:a', stopt: true }] }, nu), ['een complete actie'], 'een route die stopt telt niet');
assert.deepEqual(intakeTekort(goed, { ...p, onderdelen: [{ id: 'wam' }] }, { rij: [{ project: 'wam', ref: 'output:b' }] }, nu), [], 'een actie van een onderdeel telt mee');
assert.deepEqual(intakeTekort(goed, { ...p, pauze: { t: 'x' } }, { rij: [] }, nu), [], 'op pauze: geen intake');
assert.equal(intakeZin(['een overdracht', 'een complete actie']), 'Staat nog niet goed in hnkjn.me: een overdracht en een complete actie ontbreken.');
assert.match(intakeOpdracht(goed, ['een overdracht'], 'https://h'), /^Intake \(NoNo/);
const stand = { projecten: [{ id: 'dashboard', onderdelen: [{ id: 'kosten' }] }, { id: 'todayin' }, { id: 'kosten' }, { id: 'omzet' }, { id: 'henri' }, { id: 'administratie' }], sturing: { rijen: [{ id: 'todayin', doel: {} }, { id: 'kosten', doel: {} }, { id: 'omzet', rol: 'facilitair', doel: {} }, { id: 'henri', doel: {} }, { id: 'administratie', doel: {} }] }, hefboom: { rij: [] } };
assert.deepEqual(Object.keys(intakeAlles(stand, nu)), ['todayin'], 'geen intake voor diensten en onderdelen van Regie');
// Een expliciete onbekende uitkomst kan de intake passeren, maar uitsluitend met aantoonbaar lopend herstel.
const meetgat = { waarde: null, datum: '2026-12-03', kwaliteit: 'onbekend', bron: 'https://nexy.now/api/redactie', label: '0/7 afgesloten UTC-dagen schoon gedekt' };
const herstel = { titel: 'Tel alleen echte mensen als doorklik naar de store', status: 'geregistreerd', taakId: 'ebzzl4', volgorde: { lijst: 'evaluatie', toets: '2026-12-10T23:59:59-04:00' }, sturing: { wens: 'doorgaan' } };
const onbekend = (m = meetgat, a = [herstel]) => ({ ...goed, nu: m, output: { inzet: a } });
assert.deepEqual(intakeTekort(onbekend(), p, hef, nu), [], 'eerlijk onbekend met lopend herstel telt voor intake');
assert.equal(meetgat.waarde, null, 'onbekend blijft null');
for (const m of [{ ...meetgat, bron: '' }, { ...meetgat, label: 'onbekend' }, { ...meetgat, datum: '2026-11-20' }, { ...meetgat, datum: '2026-12-12' }, { ...meetgat, kwaliteit: 'ruw' }]) {
  assert.deepEqual(intakeTekort(onbekend(m), p, hef, nu), ['een meting van deze week']);
}
for (const a of [[], [{ ...herstel, pauze: true }], [{ ...herstel, taakId: null }], [{ ...herstel, titel: 'Publiceer artikelen' }], [{ ...herstel, volgorde: { lijst: 'evaluatie', toets: '2026-12-03T00:00:00Z' } }], [{ ...herstel, sturing: { wens: 'opruimen' } }]]) {
  assert.deepEqual(intakeTekort(onbekend(meetgat, a), p, hef, nu), ['een meting van deze week']);
}
assert.deepEqual(intakeTekort({ ...goed, nu: { waarde: 0, datum: '2026-12-03' } }, p, hef, nu), [], 'echte gemeten nul telt nog steeds');
// Zelftellende meting tussen 00:00 en 04:00 UTC (20:00 tot 24:00 Curaçao): de datum is de Curaçao-dag, niet de UTC-datum (5 dec 2026, NoNo blybkj).
{
  const at = '2026-12-05T03:20:00Z', nacht = Date.parse('2026-12-05T03:25:00Z');
  assert.equal(curDag(at), '2026-12-04', 'Curaçao-dag van 03:20 UTC is nog de vorige dag');
  assert.equal(curDag('2026-12-05T04:00:00Z'), '2026-12-05', 'vanaf 04:00 UTC is Curaçao op de nieuwe dag');
  const rij = datum => maakSturing({ gemaakt: new Date(nacht).toISOString(), vandaag: curDag(at), projecten: [{ id: 'kadoly', naam: 'Kadoly', doel: '10 organische aankopen per 7 dagen op 2026-12-31', doelgetal: 10, eenheid: 'organische aankopen per 7 dagen', datum: '2026-12-31', nu: 0, gemeten: datum + ', laatste 7 dagen, telt zichzelf uit de bron per bestelling (1 betaald: 0 organisch, 1 social of betaald, 0 onbekend)', plan: [], open: [] }] }, {}, {}).rijen[0];
  const goedeRij = rij(curDag(at));
  assert.equal(goedeRij.nu.waarde, 0, 'echte nul blijft nul, niet onbekend');
  assert.equal(goedeRij.nu.datum, '2026-12-04');
  assert.deepEqual(intakeTekort({ ...goed, nu: goedeRij.nu }, p, hef, nacht), [], 'geen "meting van deze week ontbreekt" om 23:25 Curaçao');
  const oudeRij = rij(at.slice(0, 10)); // de oude UTC-datum: dit gaf de valse melding
  assert.equal(oudeRij.nu.waarde, null, 'een UTC-datum die al morgen is, blijft onbekend (de oude fout)');
  assert.deepEqual(intakeTekort({ ...goed, nu: { ...oudeRij.nu, datum: '2026-12-05' } }, p, hef, nacht), ['een meting van deze week']);
}
console.log('ok: intake');
