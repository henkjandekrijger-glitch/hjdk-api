import test from 'node:test';
import assert from 'node:assert/strict';
import { continuiteitData } from '../lib/continuiteit.js';
import { metHalfuurhistorie } from '../lib/myway-halfuurhistorie.js';
import { zetTaken, leesTaken } from '../lib/taken.js';

const now = Date.parse('2026-11-29T17:00:00Z');
const oud = '2026-11-29T12:00:00Z';
const stand = () => ({ taken: { taken: [], accounts: {} }, sturing: { rijen: [] }, output: { projecten: [] } });

test('Stille uitvoering wordt overdraagbaar gemeld zonder taak of persoonlijke keuze te veranderen', () => {
  const d = stand();
  d.taken.taken = [
    { id: 'stil', status: 'bezig', door: 'claude-1', hart: oud, t: oud },
    { id: 'vast', status: 'wacht', account: 'claude-1', t: oud },
    { id: 'later', status: 'wacht', t: oud, nietVoor: '2026-11-30T12:00:00Z' },
    { id: 'persoonlijk', status: 'jij', t: oud },
    { id: 'klaar', status: 'klaar', t: oud },
    { id: 'toegang', status: 'wacht', t: oud, niet: ['chatgpt'] }
  ];
  const voor = structuredClone(d), s = continuiteitData(d, now);
  assert.equal(s.aantallen.uitvoeringStil, 1);
  assert.equal(s.aantallen.wachtOpHenkjan, 1);
  assert.equal(s.signalen.find(x => x.taak === 'stil').claimbaar, true);
  for (const id of ['vast', 'toegang']) assert.equal(s.signalen.find(x => x.taak === id).claimbaar, false);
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

function geheugen() {
  const hashes = new Map(), values = new Map();
  return { get: async k => values.get(k) ?? null, set: async (k, v) => values.set(k, v), raw: async a => {
    const [c, k, f, v] = a, h = hashes.get(k) || new Map(); hashes.set(k, h);
    if (c === 'HGETALL') return [...h.entries()].flat();
    if (c === 'HGET') return h.get(f) ?? null;
    if (c === 'HSET') { h.set(f, v); return 1; }
    if (c === 'HSETNX') { if (h.has(f)) return 0; h.set(f, v); return 1; }
    if (c === 'HLEN') return h.size;
    if (c === 'HINCRBY') { const n = Number(h.get(f) || 0) + Number(v); h.set(f, n); return n; }
    if (c === 'EXPIRE') return 1;
    if (c === 'SET') { if (a.includes('NX') && values.has(k)) return null; values.set(k, f); return 'OK'; }
    if (c === 'DEL') return values.delete(k) ? 1 : 0;
    if (c === 'HDEL') return h.delete(f) ? 1 : 0;
    throw Error(c);
  } };
}

test('Specifieke claim, hartslag en mislukte poging blijven zichtbaar zonder dubbele claim', async () => {
  const kv = geheugen();
  const made = await zetTaken(kv, { taak: { tekst: 'Controleer de bestaande meetbron', project: 'dashboard' } }, 'centrale-regie', now);
  const claim = await zetTaken(kv, { pak: { account: 'chatgpt', max: 1, id: made.taak } }, 'centrale-regie', now + 1);
  assert.equal(claim.taken.length, 1);
  assert.equal((await leesTaken(kv, now + 1)).accounts.chatgpt.bron, 'taakclaim');
  const concurrent = await zetTaken(kv, { pak: { account: 'claude-1', id: made.taak } }, 'andere-uitvoerder', now + 2);
  assert.equal(concurrent.taken.length, 0);
  await zetTaken(kv, { taakzet: { id: made.taak, hart: true } }, 'centrale-regie', now + 60000);
  assert.equal((await leesTaken(kv, now + 60000)).accounts.chatgpt.bron, 'taakhartslag');
  const returned = await zetTaken(kv, { taakzet: { id: made.taak, terug: true, reden: 'Projectbron is onbereikbaar; bronherstel nodig.' } }, 'centrale-regie', now + 120000);
  assert.equal(returned.status, 'wacht');
  assert.equal(returned.leeropslag.ok, true);
  assert.ok(!(await leesTaken(kv, now + 120000)).besluiten.some(x => x.soort === 'antwoord'));
});
