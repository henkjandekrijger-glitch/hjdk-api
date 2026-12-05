import test from 'node:test';
import assert from 'node:assert/strict';
import { continuiteitData } from '../lib/continuiteit.js';
import { metHalfuurhistorie } from '../lib/myway-halfuurhistorie.js';

const now = Date.parse('2026-11-29T17:00:00Z');
const oud = '2026-11-29T12:00:00Z';
const stand = () => ({ taken: { taken: [], accounts: {} }, sturing: { rijen: [] }, output: { projecten: [] } });

test('Stille uitvoering wordt overdraagbaar gemeld zonder taak of persoonlijke keuze te veranderen', () => {
  const d = stand();
  d.taken.accounts = {'worker|chatgpt':{t:new Date(now).toISOString(),status:'ready',capacity:2,capabilities:[],generation:1}};
  d.taken.taken = [
    { id: 'stil', status: 'bezig', door: 'claude-1', hart: oud, t: oud },
    { id: 'vast', status: 'wacht', account: 'claude-1', t: oud },
    { id: 'later', status: 'wacht', t: oud, nietVoor: '2026-11-30T12:00:00Z' },
    { id: 'persoonlijk', status: 'jij', t: oud },
    { id: 'klaar', status: 'klaar', t: oud },
    { id: 'toegang', status: 'wacht', t: oud, uitsluitingen: {chatgpt:{tot:'2026-11-29T18:00:00Z',generation:1,reden:'Toegang ontbreekt'}} }
  ];
  const voor = structuredClone(d), s = continuiteitData(d, now);
  assert.equal(s.aantallen.uitvoeringStil, 1);
  assert.equal(s.aantallen.wachtOpHenkjan, 1);
  assert.equal(s.signalen.find(x => x.taak === 'stil').claimbaar, true);
  assert.equal(s.signalen.find(x => x.taak === 'vast').claimbaar, true); // oude accountvoorkeur zet centraal werk niet vast
  assert.equal(s.signalen.find(x => x.taak === 'toegang').claimbaar, false);
  assert.ok(!s.signalen.some(x => ['later', 'persoonlijk', 'klaar'].includes(x.taak)));
  assert.deepEqual(d, voor);
});

test('Een actieve claim is aanwezigheid, verlopen plannen en gesloten nametingen blijven apart', () => {
  const d = stand();
  d.taken.taken = [{ id: 'actief', status: 'bezig', door: 'chatgpt', pakT: '2026-11-29T16:50:00Z' }];
  const werk = [{ id: 'toets', status: 'gepland', meetmoment: oud }, { id: 'af', status: 'klaar', meetmoment: oud }];
  d.sturing.rijen = [
    { id: 'tk', doel: { versie: 'v1' }, regie: { dagplan: { dag: '2026-11-29', doelversie: 'v1', werk } } },
    { id: 'ander', doel: { versie: 'v2' }, regie: { dagplan: { dag: '2026-11-29', doelversie: 'v1', werk } } }
  ];
  d.output.projecten = [{ id: 'tk', items: [
    { id: 'nu', oordeel: '2026-11-29', uitkomst: null },
    { id: 'later', oordeel: '2026-11-30', uitkomst: null },
    { id: 'gemeten', oordeel: '2026-11-28', uitkomst: { uitslag: 'mis' } },
    { id: 'deploy', auto: true, oordeel: '2026-11-28' }
  ] }];
  const s = continuiteitData(d, now);
  assert.equal(s.accounts.find(x => x.id === 'chatgpt').bezig, 1);
  assert.equal(s.aantallen.toetsenVerlopen, 1);
  assert.equal(s.aantallen.nametingen, 1);
  assert.equal(s.signalen.find(x => x.soort === 'nameting').output, 'nu');
  assert.equal(continuiteitData({}, now).status, 'bron-onvolledig');
});

test('Beide gesloten halfuren blijven afzonderlijk leesbaar over middernacht', async () => {
  const record = { periode: '2026-11-30T00:00', cijfers: { stap1: 3 } }, vorige = { periode: '2026-11-29T23:30', cijfers: { stap1: 2 } };
  let key;
  const r = await metHalfuurhistorie({ get: async k => { key = k; return vorige; } }, record);
  assert.equal(key, 'gw:myway:half:2026-11-29T23:30');
  assert.equal(r.dekking, 'beide-halfuren');
  assert.deepEqual(r.halfuren.map(x => x.waarneming), [vorige, record]);
  const mist = await metHalfuurhistorie({ get: async () => null }, record);
  assert.equal(mist.halfuren[0].waarneming, null);
  assert.equal(mist.dekking, 'vorig-halfuur-onbekend');
});

// Claims, lease renewal and failed-attempt persistence require real Redis Lua.
// Their integration coverage lives in scripts/taaklease.test.mjs; a fake raw()
// implementation cannot verify the atomic compare, fencing and release rules.

// Radar kiuoi7 (5 dec 2026): wat op Henkjans check of op toegang zonder uitvoerder wacht, is geen taak die een uitvoerder kan oppakken.
test('Wachtende taak zonder Henkjans check of zonder enige uitvoerder krijgt een eigen vlag, een gewone wachtende niet', () => {
  const nu = Date.parse('2026-12-05T13:00:00Z'), oudT = '2026-11-27T14:00:00Z', nieuw = '2026-12-04T01:00:00Z';
  const d = stand();
  d.taken.accounts = { 'worker|claude-1': { t: new Date(nu).toISOString(), status: 'ready', capacity: 1, capabilities: ['dashboard'], generation: 1 } };
  d.taken.taken = [
    { id: 'ongecheckt', status: 'wacht', t: oudT, project: 'kadoly' },
    { id: 'gecheckt', status: 'wacht', t: oudT, goed: true, project: 'kadoly' },
    { id: 'zonderToegang', status: 'wacht', t: nieuw, project: 'kadoly', tekst: 'Zet dit in de Shopify-admin van de winkel', blocker: 'geen toegang', capabilities: ['shopify-admin'] },
    { id: 'gewoon', status: 'wacht', t: nieuw, project: 'kadoly', tekst: 'Controleer de pagina' }
  ];
  const s = continuiteitData(d, nu), van = id => s.signalen.find(x => x.taak === id);
  assert.equal(van('ongecheckt').wachtOpCheck, true);
  assert.equal(van('gecheckt').wachtOpCheck, false);
  assert.equal(van('gewoon').wachtOpCheck, false);
  assert.equal(van('zonderToegang').geenUitvoerder, true);
  assert.equal(van('zonderToegang').wachtOpCheck, false);
  assert.equal(van('gewoon').geenUitvoerder, false);
  assert.equal(van('gecheckt').geenUitvoerder, false);
});

test('Een herstelactie met oordeel of opruimwens komt niet als nameting terug (de lus van de radar)', () => {
  const nu = Date.parse('2026-12-05T13:00:00Z'), d = stand();
  d.output.projecten = [{ id: 'kadoly', items: [
    { id: 'open', oordeel: '2026-12-04' },
    { id: 'oordeel', oordeel: '2026-12-04', uitkomst: { uitslag: 'onduidelijk' } },
    { id: 'opgeruimd', oordeel: '2026-12-04' },
    { id: 'metvoorspelling', oordeel: '2026-12-04', uitkomst: { uitslag: 'mis' } }
  ] }];
  const inzet = (id, extra) => ({ ref: 'output:' + id, volgorde: { lijst: 'evaluatie', toets: '2026-12-04T23:59:59-04:00' }, ...extra });
  d.sturing.rijen = [{ id: 'kadoly', doel: { versie: 'v1' }, output: { inzet: [
    inzet('oordeel', {}),                                   // zonder voorspelling, wel beoordeeld: geen signaal
    inzet('opgeruimd', { sturing: { wens: 'opruimen' } }),  // output-regie ruimde hem op: geen signaal
    inzet('metvoorspelling', { verwachting: { id: 'f1' } }),// eigen voorspelling: de output-regie toetst zelf, signaal blijft
    inzet('alleenInzet', {})                                // niet beoordeeld, geen voorspelling: signaal blijft
  ] } }];
  const ids = continuiteitData(d, nu).signalen.filter(x => x.soort === 'nameting').map(x => x.id).sort();
  assert.deepEqual(ids, ['nameting:kadoly:alleenInzet', 'nameting:kadoly:metvoorspelling', 'nameting:kadoly:open']);
});

test('Een oudere actie die alleen in de output-regie is opgeruimd (buiten de inzet) komt niet als nameting terug', () => {
  const nu = Date.parse('2026-12-05T13:00:00Z'), d = stand();
  d.output.projecten = [{ id: 'dashboard', items: [{ id: 'oud', oordeel: '2026-12-04' }, { id: 'terug', oordeel: '2026-12-04' }, { id: 'echtopen', oordeel: '2026-12-04' }] }];
  d.sturing.rijen = [{ id: 'dashboard', doel: { versie: 'v2' }, output: { inzet: [] } }];
  Object.defineProperty(d, 'outputRegie', { value: { dashboard: { 'output:oud': { sturing: { wens: 'opruimen' } }, 'output:terug': { sturing: { wens: 'doorgaan', status: 'teruggezet' } } } } });
  const ids = continuiteitData(d, nu).signalen.filter(x => x.soort === 'nameting').map(x => x.id).sort();
  assert.deepEqual(ids, ['nameting:dashboard:echtopen', 'nameting:dashboard:terug']);
});
