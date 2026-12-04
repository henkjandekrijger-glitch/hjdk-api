// Zinpoort (Henkjan 4 dec 2026: "Staan nu nog veel dingen in die nergens op slaan", "Ja, alles doen"):
// wat geen voorspelling heeft, minder dan 1 hele eenheid voorspelt, geen les heeft of op Onzin lijkt, gaat naar Opgeruimd.
import assert from 'node:assert/strict';
import { zinReden, onzinLijkt, opruimKeuze, heeftLes } from '../lib/opruim.js';

const nu = Date.parse('2026-12-04T17:00:00Z'), gisteren = '2026-12-02T10:00:00Z', vandaag = '2026-12-04T16:30:00Z';
const les = { tekst: 'Teens AU gaf 6 bestellingen voor $6,44', van: 'kdp/abc123' };
const goed = { ref: 'output:aaa111', project: 'kdp', titel: 'Teens in de VS met de Canadese woorden', geregistreerd: gisteren, verwachting: { waarde: 6, eenheid: 'bestellingen' }, les, status: 'voorstel' };

assert.equal(zinReden(goed, [], nu), null, 'compleet blijft staan');
assert.equal(zinReden({ ...goed, verwachting: { waarde: null } }, [], nu).reden.startsWith('Na een dag nog geen voorspelling'), true);
assert.equal(zinReden({ ...goed, verwachting: { waarde: 0.3, eenheid: 'bevestigde organische aankopen' } }, [], nu).reden, 'Voorspelt minder dan 1 hele bevestigde organische aankopen: dat beweegt het doel niet.');
assert.equal(zinReden({ ...goed, les: null, bouwtOp: null }, [], nu).reden, 'Bouwt op geen eerdere les.');
assert.equal(zinReden({ ...goed, verwachting: { waarde: null }, geregistreerd: vandaag }, [], nu), null, 'een dag om compleet te worden');
assert.match(zinReden({ ...goed, verwachting: { waarde: 0.2, eenheid: 'aankopen' }, geregistreerd: vandaag }, [], nu).reden, /minder dan 1 hele/, 'te klein meteen weg');
assert.equal(heeftLes({ bouwtOp: { lessen: [{ les: 'x' }] } }), true);
assert.equal(zinReden({ ...goed, status: 'geregistreerd', verwachting: { waarde: null } }, [], nu), null, 'geleverd werk wacht op zijn meting');

const onzin = [{ project: 'kadoly', titel: 'Bewijs dat familie-openingen meetellen' }];
assert.equal(onzinLijkt({ project: 'kadoly', titel: 'Bewijs dat familie-openingen meetellen in de telling' }, onzin), 'Bewijs dat familie-openingen meetellen');
assert.equal(onzinLijkt({ project: 'kadoly', titel: 'Kerstcampagne voor sieraden' }, onzin), '');
assert.match(zinReden({ ...goed, project: 'kadoly', titel: 'Bewijs dat familie-openingen meetellen', geregistreerd: vandaag }, onzin, nu).reden, /onzin/);

// opruimKeuze: een wachtende taak beschermt niet, een uitvoerder die bezig is wel; Henkjans reactie deze week ook
const O = { lesOnderzocht: () => true, situatieInBeeld: () => true };
const rij = { id: 'kadoly', output: { inzet: [
  { ...goed, ref: 'output:zin001', project: 'kadoly', titel: 'Familie-openingen', verwachting: { waarde: 0.2, eenheid: 'aankopen' }, taakId: 'twacht', facilitair: ['clickmind'], werkMinuten: 30 },
  { ...goed, ref: 'output:zin002', project: 'kadoly', titel: 'Iets wat nu loopt', verwachting: { waarde: 0.2, eenheid: 'aankopen' }, taakId: 'tbezig', facilitair: ['clickmind'], werkMinuten: 30 },
  { ...goed, ref: 'output:zin003', project: 'kadoly', titel: 'Henkjan reageerde', verwachting: { waarde: null }, reactie: { t: '2026-12-03T10:00:00Z' }, facilitair: ['clickmind'], werkMinuten: 30 },
  { ...goed, ref: 'output:goed01', project: 'kadoly', facilitair: ['clickmind'], werkMinuten: 30 },
  { ref: 'plan:2026-11-30:familie', project: 'kadoly', titel: 'Bewijs dat familie-openingen meetellen', status: 'bezig', verwachting: { waarde: 0.2, eenheid: 'aankopen' } },
  { ...goed, ref: 'output:term01', project: 'kadoly', titel: 'Verlengen: domein vóór 17 december', verwachting: { waarde: null }, facilitair: ['clickmind'], werkMinuten: 30 },
] } };
const lopend = { taak: new Set(['twacht', 'tbezig']), output: new Set(), bezig: new Set(['tbezig']), outputBezig: new Set(), perOutput: new Map(), taken: new Map() };
const k = opruimKeuze(rij, lopend, O, nu, { onzin: [] });
assert.deepEqual(k.opruimen.map(x => x.ref), ['output:zin001', 'plan:2026-11-30:familie']);
assert.deepEqual(k.loopt.map(x => [x.ref, x.waarom]).sort(), [['output:term01', 'er hangt een termijn of verplichting aan'], ['output:zin002', 'een uitvoerder werkt er nu aan'], ['output:zin003', 'Henkjan reageerde deze week']].sort());
assert.equal(k.opruimen[0].soort, 'zinloos');
console.log('ok: zinpoort');
