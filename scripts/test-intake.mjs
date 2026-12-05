// INTAKE-POORT (Henkjan 4 dec 2026): een project staat pas goed met doel, meting van deze week, overdracht en een complete actie
import assert from 'node:assert/strict';
import { intakeTekort, intakeZin, intakeOpdracht, intakeAlles } from '../lib/intake.js';
const nu = Date.parse('2026-12-04T18:00:00Z');
const goed = { id: 'todayin', naam: 'Todayin', doel: { waarde: 100, eenheid: 'abonnees', datum: '2026-12-31' }, nu: { waarde: 12, datum: '2026-12-03' } };
const p = { id: 'todayin', overdracht: [['Overdracht', 'https://x']], inputmaat: { tekst: 'echte bezoekers op de gids per dag' } }, hef = { rij: [{ project: 'todayin', ref: 'output:a' }] };
assert.deepEqual(intakeTekort(goed, p, hef, nu), [], 'compleet: niets mist');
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
console.log('ok: intake');
