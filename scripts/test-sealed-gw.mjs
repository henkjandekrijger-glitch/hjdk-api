// Test van de ingang lib/sealed-gw.js zonder Redis en zonder echte AI: node scripts/test-sealed-gw.mjs
import { gwStap as gwStapEcht, gwStand, gwPagina, gwStatusPagina, gwKaart, gwTrek, openPills, leesJson } from '../lib/sealed-gw.js';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Legacy-flow fixtures use control arm a; dedicated tests below still inject both arms.
const legacyProefApi = { proefBeslis: async () => ({ ok: true, aan: true, pid: 'abcdefabcdef', d: '2026-12-01', r: 1, v: { blindevlek: 'a' } }), proefEv: async () => ({ ok: true }) };
const gwStap = (kv, b, req, opt = {}) => gwStapEcht(kv, b, req, { proefApi: legacyProefApi, ...opt });

const mem = new Map(), H = new Map(), L = new Map();
const kv = {
  get: async k => mem.has(k) ? JSON.parse(mem.get(k)) : null,
  set: async (k, v) => { mem.set(k, JSON.stringify(v)); },
  mget: async (...ks) => ks.map(k => mem.has(k) ? JSON.parse(mem.get(k)) : null),
  del: async ks => { ks.forEach(k => mem.delete(k)); return ks.length; },
  raw: async a => {
    const [c, k, ...r] = a;
    if(c==='EVAL' && k.includes('myway:concept-update')){
      const [,key,version,json]=r, current=mem.has(key)?JSON.parse(mem.get(key)):null;
      if(current?.concept?.versie!==version)return 0;
      mem.set(key,json);return 1;
    }
    if (c === 'HINCRBY') { const h = H.get(k) || new Map(); h.set(r[0], (h.get(r[0]) || 0) + Number(r[1])); H.set(k, h); return h.get(r[0]); }
    if (c === 'HGETALL') { const h = H.get(k) || new Map(); return [...h].flatMap(([f, v]) => [f, String(v)]); }
    if (c === 'LPUSH') { const l = L.get(k) || []; l.unshift(r[0]); L.set(k, l); return l.length; }
    if (c === 'LTRIM') return 'OK';
    if (c === 'LRANGE') return (L.get(k) || []).slice(Number(r[0]), Number(r[1]) + 1);
    if (c === 'EXPIRE') return 1;
    if (c === 'INCR') { const v = (Number(mem.get(k)) || 0) + 1; mem.set(k, String(v)); return v; }
    return null;
  }
};
let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('FOUT:', m); } else console.log('ok:', m); };

// nep-AI: twee vragen, dan klaar
let beurt = 0;
const ai = async () => { beurt++; const klaar = beurt >= 3;
  return { txt: 'Hier is het: ' + JSON.stringify({ zeg: 'Fulfilment wordt meestal per order geprijsd. Mail me op jan@voorbeeld.nl of bel 0612345678', vraag: klaar ? '' : beurt === 1 ? 'Wat moet de partner kunnen?' : 'Wanneer wil je starten?', veld: beurt === 1 ? 'eisen' : 'termijn', sleutel: beurt === 1 ? 'eisen' : 'termijn', pills: klaar ? [] : beurt === 1 ? ['Dezelfde dag verzenden', 'Retouren', 'Bijzondere producten'] : ['Binnen zes weken', 'Later', 'Weet ik nog niet'], meer: false, klaar,
    feiten: [{veld:'werk',bewijs:'verzending uitbesteden'}, {veld:'inhoud',bewijs:'kleding'}, {veld:'onderwerp',bewijs:'fulfilmentpartner'}, {veld:'doel',bewijs:'verzending uitbesteden'}, {veld:'omvang',bewijs:'1.500 orders per maand'}, {veld:'regio',bewijs:'Zuid-Holland'}],
    kaart: { richting: 'zoekt', soort: 'fulfilment', titel: 'Webshop zoekt fulfilmentpartner', zoekt: 'Fulfilmentpartner', biedt: '1.500 orders per maand', waar: 'Zuid-Holland', wanneer: 'Binnen 6 weken', budget: '', mits: 'Opslag in Zuid-Holland', niet: 'Zelfde dag verzenden', partijen: [], waarde: 'middel' } }) }; };
const req = { headers: { 'x-vercel-ip-city': 'Gouda', 'x-vercel-ip-country': 'NL' } };
const meldingen = []; const meld = async t => meldingen.push(t);

ok(leesJson('x {"a":1} y').a === 1, 'JSON uit tekst halen');
let r = await gwStap(kv, { taal: 'nl', keuze: ['Iets inkopen of inhuren'], tekst: 'Ik zoek een fulfilmentpartner voor 1.500 orders per maand in Zuid-Holland. Ik wil de verzending uitbesteden. Het gaat om kleding.', open: ['Iets inkopen of inhuren', 'Klanten of opdrachten'] }, req, { ai, meld });
ok(r.ok && /^[a-f0-9]{24}$/.test(r.sid) && r.vraag && r.pills.length === 3, 'eerste beurt geeft vraag en pills');
ok(!/jan@voorbeeld|0612345678/.test(r.zeg), 'contactgegevens uit het antwoord gehaald');
const sid = r.sid;
r = await gwStap(kv, { sid, taal: 'nl', keuze: ['Dezelfde dag verzenden'] }, req, { ai, meld });
ok(r.ok && r.vraag, 'tweede beurt');
r = await gwStap(kv, { sid, taal: 'nl', tekst: 'Liefst voor 15:00 dezelfde dag weg' }, req, { ai, meld });
ok(r.klaar && r.kaart.soort === 'fulfilment' && r.borg === 75, 'derde beurt: kaart klaar, borg middel = 75');
const leer = await kv.raw(['HGETALL', 'gw:leer:fulfilment']);
ok(leer.includes('eisen: Dezelfde dag verzenden'), 'antwoord geleerd per soort en vraag');
ok(!(await gwStap(kv, {sid,actie:'kies',keuze:'uitzetten'}, req)).ok, 'vóór kaartcontrole niet uitzetten');
ok((await gwStap(kv, {sid,actie:'controle'}, req)).ok, 'kaart expliciet bevestigd');
r = await gwStap(kv, { sid, taal: 'nl', actie: 'kies', keuze: 'uitzetten', mail: 'koper@webshop.nl' }, req, { meld });
ok(r.ok && /^\/nl\/k\?i=[a-f0-9]{16}&s=[a-f0-9]{24}$/.test(r.link), 'kaart bewaard met statuslink');
const [, i, s] = r.link.match(/i=([a-f0-9]+)&s=([a-f0-9]+)/);
const rec = await gwKaart(kv, i, s);
ok(rec && rec.status === 'uitgezet' && rec.borg === 75 && rec.plaats === 'Gouda, NL', 'kaart leesbaar met sleutel');
ok(!(await gwKaart(kv, i, 'fout')), 'kaart niet leesbaar zonder juiste sleutel');
ok(meldingen.length === 1 && !/koper@webshop/.test(meldingen[0]), 'melding naar Henkjan zonder mailadres');

// aanbodkaart in het netwerk die past
beurt = 0;
const ai2 = async () => ({ txt: JSON.stringify({ zeg: 'Duidelijk.', vraag: '', pills: [], klaar: true, feiten:[{veld:'werk',bewijs:'Dezelfde dag verzenden'},{veld:'inhoud',bewijs:'kleding'},{veld:'onderwerp',bewijs:'fulfilmentpartner voor webshops'},{veld:'doel',bewijs:'Ik zoek klanten'},{veld:'regio',bewijs:'Zuid-Holland'},{veld:'omvang',bewijs:'1.500 orders per maand'},{veld:'eisen',bewijs:'Dezelfde dag verzenden'}], kaart: { richting: 'heeft', soort: 'fulfilment', titel: 'Fulfilmentbedrijf heeft ruimte', biedt: 'Fulfilmentpartner voor webshops, opslag in Zuid-Holland', waarde: 'middel' } }) });
let r2 = await gwStap(kv, { taal: 'nl', keuze: ['Klanten of opdrachten'], tekst:'Ik ben fulfilmentpartner voor webshops in Zuid-Holland. Ik zoek klanten voor 1.500 orders per maand. Dezelfde dag verzenden is mogelijk. Wij verwerken kleding.' }, req, { ai: ai2, meld });
ok(r2.klaar && r2.borg === 0, 'aanbodkant: geen borg');
ok((await gwStap(kv, {sid:r2.sid,actie:'controle'}, req)).ok,'aanbodkaart bevestigd');
r2 = await gwStap(kv, { sid: r2.sid, taal: 'nl', actie: 'kies', keuze: 'staan' }, req, { meld });
ok(r2.ok && r2.netwerk === 1, 'aanbod vindt de vraag in het netwerk');
ok((await gwKaart(kv, i, s)).netwerk.length === 1, 'de vraag ziet het aanbod ook');

// reserve zonder AI
const r3 = await gwStap(kv, { taal: 'en', keuze: ['Customers or work'] }, req, { ai: async () => { throw new Error('weg'); }, meld });
ok(r3.ok && !r3.ai && r3.vraag && r3.pills.length, 'zonder AI loopt de chat door met een reservevraag');
{ const weg = async () => { const e = new Error('credit op'); e.status = 402; throw e; };
  let x = await gwStap(kv, { taal: 'nl', keuze: ['Iets inkopen of inhuren'] }, req, { ai: weg }), n = 1;
  x = await gwStap(kv, { sid: x.sid, taal: 'nl', tekst: 'Fulfilment voor 1500 orders per maand' }, req, { ai: weg }); n++;
  const vragen = new Set();
  while (!x.klaar && n < 10) { vragen.add(x.vraag); x = await gwStap(kv, { sid: x.sid, taal: 'nl', keuze: [x.pills[0]] }, req, { ai: weg }); n++; }
  ok(x.klaar && n <= 6 && vragen.size === n - 2, 'zonder AI: geen herhaalde vraag en concept binnen 6 beurten');
  ok(/Fulfilment/.test(x.kaart.zoekt) && x.kaart.mits, 'zonder AI: expliciete antwoorden blijven op het concept');
  ok(!(await gwStap(kv,{sid:x.sid,actie:'kies',keuze:'uitzetten'},req)).ok,'reserveconcept gaat niet automatisch naar partijen');
  ok(/402 credit op/.test(String((await kv.get('gw:aifout') || {}).fout)), 'zonder AI: de reden staat in gw:aifout'); }

const st = await gwStand(kv);
ok(st.trechter7d.start === 4 && st.trechter7d.uitzet === 1 && st.kaarten.length === 2, 'stand: trechter en kaarten');
ok(await gwTrek(kv, i, s) && (await gwKaart(kv, i, s)).status === 'ingetrokken', 'intrekken');

// afvallervraag (lib/sealed-blindevlek.js): Clickmind-proef gwintake, blootstelling alleen op het beslismoment
{ const ev = []; const nep = arm => ({ proefBeslis: async (_kv, { site }) => ({ ok: true, aan: true, site, pid: 'abcdefabcdef', d: '2026-12-01', r: 1, v: { blindevlek: arm } }), proefEv: async (_kv, x) => { ev.push(x.e + (x.v ? ':' + x.v.blindevlek : '')); return { ok: true }; } });
  const start = { taal: 'nl', keuze: ['Klanten of opdrachten'], tekst: 'Ik ben fulfilmentpartner voor webshops in Zuid-Holland. Ik zoek klanten voor 1.500 orders per maand. Dezelfde dag verzenden is mogelijk. Wij verwerken kleding.' };
  let x = await gwStap(kv, start, req, { ai: ai2, proefApi: nep('b') });
  ok(!x.klaar && x.vraag === 'Is er iets waardoor een partij meteen afvalt?' && x.pills.length === 5 && x.waarom, 'arm b: afvallervraag vóór het concept');
  ok(ev.join() === 'zie:b', 'arm b: blootstelling één keer geteld');
  let aiHint = null; const ai3 = async (o) => { aiHint = JSON.stringify(o); return ai2(); };
  x = await gwStap(kv, { sid: x.sid, taal: 'nl', tekst: 'Alleen partijen met een BRC-certificaat' }, req, { ai: ai3, proefApi: nep('b') });
  ok(x.klaar && /BRC-certificaat/.test(x.kaart.mits), 'arm b: vrij getypte afvaller staat op de kaart');
  ok(/afvallen/.test(aiHint || ''), 'arm b: AI krijgt de afvallerhint');
  ok(ev.join() === 'zie:b,concept', 'arm b: concept geteld');
  ok((await gwStap(kv, { sid: x.sid, actie: 'controle' }, req, { proefApi: nep('b') })).ok && ev.at(-1) === 'bevestigd', 'arm b: bevestiging geteld');
  const k = await gwStap(kv, { sid: x.sid, taal: 'nl', actie: 'kies', keuze: 'uitzetten' }, req, { proefApi: nep('b') });
  ok(k.ok && ev.at(-1) === 'uitgezet', 'arm b: uitzetten geteld');
  ev.length = 0;
  x = await gwStap(kv, start, req, { ai: ai2, proefApi: nep('b') });
  x = await gwStap(kv, { sid: x.sid, taal: 'nl', keuze: ['Nee, dit is alles'] }, req, { ai: async () => ({ txt: JSON.stringify({ vraag: 'Nog iets?', veld: 'eisen', pills: ['Ja', 'Nee'], klaar: false }) }), proefApi: nep('b') });
  ok(x.klaar && !x.vraag, 'arm b: "Nee, dit is alles" gaat direct naar het concept');
  ev.length = 0;
  x = await gwStap(kv, start, req, { ai: ai2, proefApi: nep('a') });
  ok(x.klaar && ev.join() === 'zie:a,concept', 'arm a: meteen concept, blootstelling en concept geteld');
  ev.length = 0;
  x = await gwStap(kv, { ...start, proef: true, ctx: { intakeArm: 'b' } }, req, { ai: ai2, proefApi: nep('a') });
  ok(!x.klaar && x.vraag && !ev.length, 'proefgesprek: ?blindevlek=b kiest arm b en telt niets'); }

// pagina's: script moet geldig zijn
const dir = mkdtempSync(join(tmpdir(), 'gw-'));
for (const taal of ['nl', 'en', 'de']) {
  const html = gwPagina(taal, { geo: { stad: 'Gouda', land: 'NL' }, open: await openPills(kv, taal) });
  const js = (html.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || '';
  const f = join(dir, taal + '.js'); writeFileSync(f, js);
  let geldig = true; try { execFileSync(process.execPath, ['--check', f]); } catch (e) { geldig = false; console.log(String(e.stderr || e)); }
  ok(geldig && html.includes('Gouda'), 'pagina ' + taal + ': script geldig en plaats getoond');
  writeFileSync(join(dir, taal + '.html'), html);
}
const sp = gwStatusPagina('nl', await gwKaart(kv, i, s));
ok(/Ingetrokken/.test(sp), 'statuspagina toont stand');
ok(/klopt niet/.test(gwStatusPagina('nl', null)), 'statuspagina zonder kaart');
console.log('html in', dir);
// Checkatrade-les (lib/sealed-route.js), proactieve helper en matchbeoordeling als proefwaarde (taak yd5d5f)
{ const { intakeRoute, routeStuur } = await import('../lib/sealed-route.js');
  const { helperSignaal, helperStand, helperActie } = await import('../lib/sealed-helper.js');
  const { PROEF } = await import('../lib/sealed-blindevlek.js');
  const eenv = { n: 1, stappen: [{ wie: 'bezoeker', zei: 'Ik wil een tv van 65 inch aan de muur laten hangen in Gouda.' }], feiten: { onderwerp: { waarde: 'tv ophangen' } }, intake: { usecase: 'tv-ophangen', bereik: 'op-locatie', criteria: { regio: { id: 'regio', hard: true, nodig: true } } } };
  ok(intakeRoute(eenv) === 'eenvoudig', 'route: concrete klus is eenvoudig');
  let r = routeStuur(eenv, { vraag: 'Welke kleur beugel?', veld: 'kleur', pills: ['Zwart', 'Wit'], klaar: false }, { gereed: true, taal: 'nl', max: 4 });
  ok(r.gedaan === 'snel' && r.a.klaar && !r.a.vraag, 'route eenvoudig: extra verfijning vervalt, meteen concept');
  r = routeStuur({ ...eenv, intake: { ...eenv.intake, criteria: { ...eenv.intake.criteria, muur: { id: 'muur', hard: true, nodig: true } } } }, { vraag: 'Wat voor muur?', veld: 'muur', pills: ['Steen', 'Gips'], klaar: false }, { gereed: true, taal: 'nl', max: 4 });
  ok(!r.gedaan && r.a.vraag, 'route eenvoudig: een verplichte kwalificerende vraag blijft');
  const comp = { n: 1, stappen: [{ wie: 'bezoeker', zei: 'Ik heb een zakelijk conflict met een leverancier.' }], feiten: {}, intake: { usecase: 'juridisch-conflict', bereik: 'open', criteria: {} } };
  ok(intakeRoute(comp) === 'complex', 'route: conflict is complex');
  r = routeStuur(comp, { vraag: 'Wat is het budget?', veld: 'budget', pills: ['Laag', 'Hoog'], klaar: false }, { gereed: false, taal: 'nl', max: 4 });
  ok(r.gedaan === 'fase' && r.a.veld === 'fase' && r.a.pills.length === 5, 'route complex: eerst de fase');
  ok(!routeStuur({ ...comp, feiten: { fase: { waarde: 'Het loopt al' } } }, { vraag: 'Wat is het budget?', veld: 'budget', pills: ['Laag', 'Hoog'] }, { gereed: false, taal: 'nl', max: 4 }).gedaan, 'route complex: fase bekend, geen herhaling');
  ok(!routeStuur(comp, { vraag: 'Is er iets waardoor een partij meteen afvalt?', blindeVlek: true, veld: 'blinde-vlek', pills: ['a', 'b'] }, { gereed: true, taal: 'nl', max: 4 }).gedaan, 'route: afvallervraag blijft ongemoeid');
  // helpersignaal
  ok(helperSignaal({ taal: 'nl', bvVoorwaarde: 'Alleen met BRC-certificaat' })?.soort === 'afvaller' && /BRC/.test(helperSignaal({ taal: 'nl', bvVoorwaarde: 'Alleen met BRC-certificaat' }).voorstel), 'helper: afvaller met voorgestelde reactie');
  const hs = helperSignaal({ taal: 'nl', onbekend: ['budget'], intake: { criteria: { budget: { id: 'budget', label: 'Budget', hard: true, nodig: true, pills: ['Tot €5.000', '€5.000 tot €20.000', 'Weet ik nog niet'] } } } });
  ok(hs?.soort === 'hardonbekend' && /budget/.test(hs.voorstel) && /Tot €5.000/.test(hs.voorstel), 'helper: onbekende harde eis met voorstel');
  ok(!helperSignaal({ taal: 'nl', onbekend: ['budget'], intake: { criteria: { budget: { id: 'budget', label: 'Budget', hard: false, nodig: true } } } }) && !helperSignaal({ proef: true, bvVoorwaarde: 'x' }), 'helper: zachte eis of proefgesprek geeft geen signaal');
  // stand: signaal bovenaan
  const basis = { kaart: { titel: 'x' }, stappen: [], feiten: {}, taal: 'nl' };
  mem.set('gw:s:' + 'a'.repeat(24), JSON.stringify({ ...basis, kaart: { titel: 'Gewoon' } }));
  mem.set('gw:s:' + 'b'.repeat(24), JSON.stringify({ ...basis, kaart: { titel: 'Met afvaller' }, bvVoorwaarde: 'Alleen met BRC-certificaat', bv: { arm: 'b', pf: { pid: 'abcdefabcdef', d: '2026-12-01', r: 1, c: 'd' } } }));
  L.set('gw:hulp:lijst', ['a'.repeat(24), 'b'.repeat(24)]);
  const st2 = await helperStand(kv);
  ok(st2.gesprekken[0].kaart.titel === 'Met afvaller' && st2.gesprekken[0].signaal?.voorstel, 'helperscherm: afvaller staat bovenaan met voorstel');
  // matchbeoordeling als proefwaarde
  const ev = []; const nep = { proefEv: async (_kv, x) => { ev.push(x.e); return { ok: true }; } };
  ok(PROEF.waarde.passend > PROEF.waarde.uitgezet && PROEF.waarde.nietpassend === 0, 'proef gwintake: passend hoogste waarde, niet passend 0');
  const u = await helperActie(kv, { sid: 'b'.repeat(24), actie: 'uitkomst', uitkomst: 'passend', reden: 'Partij heeft BRC en levert in Zuid-Holland, bevestigd.' }, { proefApi: nep });
  ok(u.ok && ev.join() === 'passend', 'helper: passende match telt in proef gwintake');
  ev.length = 0; mem.set('gw:s:' + 'c'.repeat(24), JSON.stringify({ ...basis, bv: { arm: 'a', pf: { pid: 'abcdefabcdef', d: '2026-12-01', r: 1, c: 'd' } } }));
  await helperActie(kv, { sid: 'c'.repeat(24), actie: 'uitkomst', uitkomst: 'nietpassend', reden: 'Geen partij met de juiste licentie gevonden.' }, { proefApi: nep });
  ok(ev.join() === 'nietpassend', 'helper: niet passend telt in proef gwintake'); }

console.log(fout ? fout + ' FOUT(EN)' : 'ALLES OK');
process.exit(fout ? 1 : 0);

