// Test de echte bestaande orgStand-functie met lokale KV-antwoorden; geen live signalen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source = fs.readFileSync(new URL('../fn/shop.js', import.meta.url), 'utf8');
const fn = source.slice(source.indexOf('async function orgStand('), source.indexOf('function orgRegels('));
class Clock extends Date { constructor(...args) { super(...(args.length ? args : ['2026-11-29T09:43:00Z'])); } static now() { return Date.parse('2026-11-29T09:43:00Z'); } }
const stand = vm.runInNewContext('(' + fn + ')', { Date: Clock, KAN_ORG: {} });
const kv = raw => ({ raw: async a => a[0] === 'SMEMBERS' ? [] : raw(a[1]), mget: async () => [] });
test('lege gelezen dagen onderscheiden van mislukte reads', async () => {
  const r = await stand(kv(k => { if (k.endsWith('27')) throw Error('offline'); return k.endsWith('28') ? ['fb|uit', '3'] : []; }), 3);
  assert.equal(r.dagdekking['2026-11-29'].leeg, true);
  assert.equal(r.dagdekking['2026-11-29'].afgesloten, false);
  assert.equal(r.dagdekking['2026-11-28'].status, 'gelezen');
  assert.equal(r.dagdekking['2026-11-28'].afgesloten, true);
  assert.equal(r.dagen['2026-11-28']['fb|uit'], 3);
  assert.equal(r.dagdekking['2026-11-27'].status, 'onbekend');
  assert.equal(Object.hasOwn(r.dagen, '2026-11-27'), false);
  assert.equal(r.tijdzone, 'UTC');
});
test('fouten worden geen lege of nul-gemeten dag', async () => {
  for (const bad of [null, {}, ['fb|uit'], ['fb|uit', 'geen getal'], ['fb|uit', '-1']]) {
    const r = await stand(kv(() => bad), 1);
    assert.equal(r.dagdekking['2026-11-29'].status, 'onbekend');
    assert.equal(Object.keys(r.dagen).length, 0);
  }
});
test('nul-events blijven geldig en een week geeft exact zeven daglabels', async () => {
  const r = await stand(kv(() => ['pin|uit', '0']), 7);
  assert.equal(Object.keys(r.dagdekking).length, 7);
  assert.equal(r.dagen['2026-11-28']['pin|uit'], 0);
  assert.equal(r.dagdekking['2026-11-28'].status, 'gelezen');
  assert.equal(r.kanalen && Object.keys(r.kanalen).length, 0);
});

test('kanaal- en postleesmislukkingen worden onderscheiden van geen events', async () => {
  const metKanalen = vm.runInNewContext('(' + fn + ')', { Date: Clock, KAN_ORG: { fb: 'facebook', ig: 'instagram', g: 'gids' } });
  const r = await metKanalen({
    raw: async a => a[0] === 'SMEMBERS' ? ['a', 'b'] : [],
    mget: async k => {
      if (k === 'c:sh-x-zofb-dv') return ['9', '1', null, null, null];
      if (k === 'c:sh-x-zog-dv' || k === 'c:sh-x-ka-dv') throw Error('offline');
      return Array(5).fill(null);
    },
  }, 1);
  assert.equal(r.kanalen.facebook.kliks, 9);
  assert.equal(r.kanaalDekking.instagram, 'geen events');
  assert.equal(r.kanaalDekking.gids, 'onbekend');
  assert.equal(r.postDekking.onbekend.join(','), 'a');
  assert.match(r.meetbasis.kanalenEnPosts, /onafhankelijk van dagen/);
});

test('verkooprapport telt een bevestigde order één keer en sluit refunds, unpaid en ongedateerde regels uit', () => {
  const bron = source.slice(source.indexOf('function selecteerVerkooporders('), source.indexOf('async function verkoopWacht('));
  const selecteer = vm.runInNewContext('(' + bron + ')', { Date });
  const at = '2026-11-29T09:00:00Z';
  const regels = [
    {order_id:'a',status:'paid',paid_at:at},
    {order_id:'a',status:'paid',paid_at:at},
    {order_id:'b',status:'unpaid',paid_at:at},
    {order_id:'c',status:'paid',paid_at:at},
    {order_id:'c',status:'refunded',paid_at:at},
    {order_id:'d',status:'paid'},
    {status:'paid',paid_at:at},
  ];
  const r = selecteer(regels, Date.parse('2026-11-29T00:00:00Z'), Date.parse('2026-11-30T00:00:00Z'));
  assert.equal(r.regels.map(([id]) => id).join(','), 'a');
  assert.equal(r.dekking.dubbel, 1);
  assert.equal(r.dekking.teruggedraaid, 1);
  assert.equal(r.dekking.zonderDatum, 1);
  assert.equal(r.dekking.zonderOrderId, 1);
});

// Zelfde gidsketen, maar bronloze events mogen niet als groei van een concrete gids gelden.
function gidsFixture(totaal, generiek, lijst = []) {
 const lees = vm.runInNewContext('(' + fn + ')', { Date: Clock, KAN_ORG: { g: 'gids' } });
 return lees({raw: async a => a[0] === 'SMEMBERS' ? lijst : [], mget: async key => {
   const v = key === 'c:sh-x-zog-dv' ? totaal : key === 'c:sh-x-kg-gids-dv' ? generiek : Array(5).fill(null);
   if (v === 'fout') throw Error('offline');
   return v;
 }}, 1);
}
test('algemene gidsbron blijft apart, ook als de postlijst is afgekapt', async () => {
 const r = await gidsFixture(['3655','97',null,'2',null],['589','94',null,null,null],Array.from({length:301},(_,i)=>'andere-'+i));
 assert.equal(r.postDekking.afgekapt,true);
 assert.equal(r.gidsBrondekking.status,'gelezen');
 assert.equal(r.gidsBrondekking.algemeen.echt,94);
 assert.equal(r.gidsBrondekking.aandeelAlgemeenEcht,94/97);
 assert.equal(r.kanalen.gids.echt,97);
 assert.equal(r.kanalen.gids.mandje,2);
 assert.equal(Object.hasOwn(r.posts,'g-gids'),false);
});
test('onleesbare, lege en tegenstrijdige bronmetingen geven geen verzonnen aandeel', async () => {
 for (const [t,g,status] of [
  ['fout',[null,'94',null,null,null],'onbekend'],
  [[null,'97',null,null,null],'fout','onbekend'],
  [[null,'90',null,null,null],[null,'94',null,null,null],'inconsistent'],
  [Array(5).fill(null),Array(5).fill(null),'gelezen']
 ]) {
  const r=await gidsFixture(t,g);
  assert.equal(r.gidsBrondekking.status,status);
  assert.equal(r.gidsBrondekking.aandeelAlgemeenEcht,null);
 }
});
