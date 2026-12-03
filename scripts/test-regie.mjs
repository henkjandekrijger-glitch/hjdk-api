import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beslisPrioriteit, regieData, regieTekst } from '../lib/regie.js';
import { resultaatZin, outputData, outputTekst } from '../lib/output.js';
import { zetTaken, leesTaken, takenTekst } from '../lib/taken.js';
import { overzichtHtml } from '../lib/overzicht.js';

const nu = Date.parse('2026-11-28T18:00:00Z');
function geheugen() {
  const hashes = new Map(), waarden = new Map();
  const hash = k => hashes.get(k) || (hashes.set(k, new Map()), hashes.get(k));
  return { get: async k => waarden.get(k) ?? null, set: async (k, v) => waarden.set(k, structuredClone(v)),
    raw: async a => {
      if (a[0] === 'HSET') { hash(a[1]).set(a[2], a[3]); return 1; }
      if (a[0] === 'HGET') return hash(a[1]).get(a[2]) ?? null;
      if (a[0] === 'HGETALL') return [...hash(a[1])].flat();
      if (a[0] === 'HDEL') { for (const k of a.slice(2)) hash(a[1]).delete(k); return 1; }
      if (a[0] === 'LRANGE' || a[0] === 'SMEMBERS') return [];
      if (a[0] === 'SET') { if (a.includes('NX') && waarden.has(a[1])) return null; waarden.set(a[1], a[2]); return 'OK'; }
      if (a[0] === 'DEL') return waarden.delete(a[1]);
      return null;
    }
  };
}
function data() {
  return { gemaakt: new Date(nu).toISOString(), vandaag: '2026-11-28',
    projecten: [{ id: 'kdp', naam: 'KDP', doel: 'Winst in december', nu: 0, doelgetal: 10000, pct: 0, eenheid: 'dollar', plan: [], open: [], chats: [], log: [], logs: ['kdp'], overdracht: [], taken: [] }],
    agenda: [], wacht: [], opvallend: [], achter: [], zonderLink: [], archief: [],
    taken: { taken: [], besluiten: [], gewoon: [], accounts: {}, weg: {} },
    geld: { samen: [], projecten: [], dagen: [] },
    output: { dagen: 30, vanaf: '2026-10-30', tot: { gemaakt: 145, raak: 2, mis: 0, open: 113, geenMeting: 2, zonder: 28 }, trefkans: 100, projecten: [] }
  };
}

test('deadlines komen voor oude vragen; toekomstige herinneringen blijven uit beeld en de volledige telling blijft bestaan', () => {
  const d = data();
  d.wacht = [{ id: 'kdp', tekst: 'Oude vraag', t: '2026-11-20T10:00:00Z', soort: 'ja' },
    { id: 'kdp', tekst: 'Toegang', t: d.gemaakt, soort: 'handeling' },
    { id: 'kdp', tekst: 'Vandaag besluiten', t: d.gemaakt, uiterlijk: '2026-11-28', soort: 'ja' },
    { id: 'kdp', tekst: 'Nog een vraag', t: '2026-11-27T10:00:00Z' }];
  d.taken.taken.push({ id: 'later', status: 'jij', project: 'kdp', vraag: 'Maandag', vanaf: '2026-11-30' });
  const voor = JSON.stringify(d), r = regieData(d);
  assert.equal(r.tellingen.vragen, 4);
  assert.equal(r.beslissingen.length, 3);
  assert.equal(r.beslissingen[0].vraag, 'Vandaag besluiten');
  assert.equal(r.beslissingen[1].vraag, 'Toegang');
  assert.equal(JSON.stringify(d), voor, 'lezen mag niets afsluiten of verbergen');
  assert.ok(beslisPrioriteit(d.wacht[2], d).reden.includes('UTC'));
  assert.equal(regieData({ ...d, gemaakt: '2026-11-30T02:00:00Z' }).tellingen.vragen, 4, 'Curaçao is nog zondag');
});

test('regie is compact, heeft bronlinks en meldt eerlijk dat dit geen directe modelchat is', () => {
  const d = data(), t = regieTekst(d);
  assert.ok(t.length < 10000);
  assert.ok(t.includes('nog geen directe modelchat'));
  assert.ok(t.includes('developers.openai.com'));
  assert.ok(t.includes('code.claude.com'));
  assert.ok(t.includes('tokens zijn onbekend'));
  assert.equal(regieData(d).resultaten.beoordeeld, 2);
});

test('twee geslaagde ingrepen worden met de noemer weergegeven', async () => {
  const d = data();
  assert.equal(resultaatZin(d.output), '2 van 145 beoordeeld; 2 raak en 0 mis');
  const t = outputTekst(d.output);
  assert.ok(!t.includes('Trefkans 100%'));
  assert.ok(t.includes('2 van 145'));
  assert.ok(t.includes('bewijst geen oorzakelijk effect'));
  const o = await outputData(geheugen(), [], [], {}, 30, '2026-11-28');
  assert.equal(o.trefkans, null);
  assert.equal(o.trefkansBasis, 0);
  assert.equal(o.dekkingPct, 0);
});

test('vervolg kan uitsluitend van het gekoppelde toestel komen en behoudt project, vraag, antwoord en link', async () => {
  const kv = geheugen();
  const p = await zetTaken(kv, { taak: { tekst: 'Wat is de stand van de boeken?', project: 'kdp' } }, 'Henkjan', nu, { henkjan: true });
  assert.ok(p.ok);
  // Completed task fixture; atomic completion is covered by the real Redis lease suite.
  const taak=(await leesTaken(kv,nu)).taken.find(x=>x.id===p.taak);
  await kv.raw(['HSET','mm:dash:taken',p.taak,JSON.stringify({...taak,status:'klaar',klaarT:new Date(nu).toISOString(),resultaat:'De eerste royaltycontrole staat klaar.',link:'https://hnkjn.me/kdp'})]);
  const vraag = { vervolg: { id: p.taak, tekst: 'Welke stap levert nu het meeste op?', project: 'ander-project' } };
  const geweigerd = await zetTaken(kv, vraag, 'agent', nu);
  assert.equal(geweigerd.ok, false);
  assert.ok(geweigerd.fout.includes('alleen Henkjan'));
  assert.equal((await leesTaken(kv, nu)).taken.length, 1);
  const vervolg = await zetTaken(kv, vraag, 'Henkjan', nu + 1000, { henkjan: true });
  assert.ok(vervolg.ok);
  const dubbel = await zetTaken(kv, vraag, 'Henkjan', nu + 2000, { henkjan: true });
  assert.equal(dubbel.taak, vervolg.taak);
  assert.equal(dubbel.bestaand, true);
  const s = await leesTaken(kv, nu + 3000), x = s.taken.find(x => x.id === vervolg.taak);
  assert.equal(x.project, 'kdp');
  assert.equal(x.voorgaand.tekst, 'Wat is de stand van de boeken?');
  assert.equal(x.voorgaand.resultaat, 'De eerste royaltycontrole staat klaar.');
  assert.equal(x.voorgaand.link, 'https://hnkjn.me/kdp');
  assert.equal(x.via, 'toestel');
  // Claim payload context is exercised with real Redis in taaklease.test.mjs.
  assert.equal(x.voorgaand.id,p.taak);
  const instructie = takenTekst(s, 'claude-1', data());
  assert.ok(instructie.includes('Vorig antwoord: De eerste royaltycontrole'));
  assert.ok(instructie.includes('geen aparte AI-chat'));
  assert.equal((await zetTaken(kv, { vervolg: { id: vervolg.taak, tekst: 'Nog niet klaar' } }, 'Henkjan', nu + 5000, { henkjan: true })).ok, false);
});

test('centrale pagina toont de vraag, het antwoord en een beveiligd vervolgformulier met ontsnapte tekst', () => {
  const d = data();
  d.taken.taken.push({ id: 'abc123', t: d.gemaakt, klaarT: d.gemaakt, status: 'klaar', project: 'kdp', tekst: '<img src=x onerror=alert(1)>', resultaat: 'Antwoord <script>alert(2)</script>', link: 'https://hnkjn.me/kdp' });
  const h = overzichtHtml(d, { toestel: true });
  assert.ok(h.includes('Wat wil je weten of laten doen?'));
  assert.ok(h.includes('Vraag verder of stuur bij'));
  assert.ok(h.includes('&quot;vervolg&quot;:{&quot;id&quot;:&quot;abc123&quot;}'));
  assert.ok(h.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!h.includes('<script>alert(2)</script>'));
  assert.ok(h.includes('2 van 145 beoordeeld'));
  assert.ok(h.includes('action="/dashboard"'));
  const route = readFileSync(new URL('../fn/mm.js', import.meta.url), 'utf8');
  assert.ok(route.indexOf('toestelOk(kv, tid)') < route.indexOf('b.vervolg.tekst = String(fb.tekst)'));
  assert.ok(route.indexOf("if (!beschermd(req)) return res.status(403).send('alleen via de beschermde vercel.app-host')") < route.indexOf("if (q('vorm') === 'regie')"));
});
