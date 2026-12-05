// Test van de MyWay-artikelchat (lib/artikelchat.js) zonder netwerk, Redis of AI: node scripts/test-artikelchat.mjs
import assert from 'node:assert/strict';
import { leesHtml, kenmerken, artikelChat, artikelWaarde, kiesPills, mailCheck, artikelUrl, previewPagina, artikelScript, INTENTIES } from '../lib/artikelchat.js';

const mem = new Map();
const kv = {
  async get(k) { return mem.has(k) ? JSON.parse(mem.get(k)) : null; },
  async set(k, v) { mem.set(k, JSON.stringify(v)); return 'OK'; },
  async raw(a) { const [c, k, ...r] = a; const h = () => { if (!mem.has(k)) mem.set(k, {}); return mem.get(k); }, l = () => { if (!mem.has(k)) mem.set(k, []); return mem.get(k); };
    switch (c) {
      case 'HGETALL': return Object.entries(mem.get(k) || {}).flat().map(String);
      case 'HGET': return (mem.get(k) || {})[r[0]] ?? null;
      case 'HINCRBY': case 'HINCRBYFLOAT': { const o = h(); o[r[0]] = (Number(o[r[0]]) || 0) + Number(r[1]); return o[r[0]]; }
      case 'LPUSH': { const x = l(); x.unshift(...r); return x.length; }
      case 'LTRIM': { mem.set(k, l().slice(+r[0], +r[1] + 1)); return 'OK'; }
      case 'LRANGE': return l().slice(+r[0], +r[1] + 1);
      case 'LLEN': return l().length;
      case 'INCR': { const v = (Number(mem.get(k)) || 0) + 1; mem.set(k, v); return v; }
      default: return null; } }
};
const HTML = `<!doctype html><html lang="nl"><head><title>x</title></head><body><main><article class="factory-reading"><p class="factory-date"><a>Todayin Rotterdam</a> · Agenda</p>
<h1>Kerstlichtjes op de Coolsingel op 11 december: het carillon begint om 16.15 uur</h1><p class="answer">Vrijdag 11 december begint om 16.15 uur muziek uit het stadhuis. Het gratis programma start om 16.55 uur.</p>
<p>De ceremonie is het begin van de Warme Winter Weken, die op 3 januari 2027 eindigen. Wat er daarna op de Meent gebeurt, staat nog niet vast in de bronnen.</p>
<section class="factory-sources"><h2>Bronnen en controle</h2><ul><li><a href="https://www.rotterdam.nl/kalender">Gemeente Rotterdam</a> · gecontroleerd</li></ul></section></article></main></body></html>`;
const URL1 = 'https://todayin.email/rotterdam/nieuws/kerstlichtjes-2026-12-05';
const fetcher = async u => ({ ok: true, text: async () => HTML });
let aiVraag = '';
const ai = async o => { aiVraag = o.system; return { txt: '{"zeg":"Om 16.15 uur begint het carillon.","pills":["En daarna?"],"onbekend":false}' }; };

// 1. Adressen: alleen eigen sites
assert.equal(artikelUrl('https://evil.com/x'), null); assert.ok(artikelUrl(URL1)); assert.equal(artikelUrl('http://todayin.email/x'), null);
// 2. Artikelkaart uit de HTML
const a = leesHtml(HTML, URL1); assert.equal(a.rubriek, 'Agenda'); assert.match(a.titel, /Kerstlichtjes/); assert.equal(a.bronnen[0].naam, 'Gemeente Rotterdam'); assert.equal(a.lang, 'nl');
const k = kenmerken(a, new Date('2026-12-05T12:00:00Z'));
assert.equal(k.soort, 'evenement'); assert.equal(k.moment, 'voor'); assert.equal(k.eerste, '2026-12-11'); assert.equal(k.onzeker.length, 1); assert.ok(k.toekomst);
assert.equal(kenmerken(a, new Date('2027-02-01T12:00:00Z')).moment, 'voor', 'datum zonder jaar schuift door naar volgend jaar als hij lang voorbij is');
// 3. Pills: context-bewust en hooguit 26 tekens
for (const i of INTENTIES) for (const t of ['nl', 'en', 'de']) assert.ok(i[t].length <= 26, i.id + ' ' + t + ' te lang');
const p = await kiesPills(kv, { ...a, k, id: 'x' }, {}, { tel: false }); assert.equal(p.length, 4); assert.ok(p.every(x => x.l.length <= 26));
assert.ok(!p.some(x => x.id === 'geklikt'), 'geen waarschuwingspill bij een evenement');
// 4. De chat: start, intentie, vrije vraag, bijdrage, mail
const s0 = await artikelChat(kv, { start: true, ctx: { url: URL1 } }, { ai, fetcher }); assert.ok(s0.ok && /^ac_/.test(s0.sid)); assert.equal(s0.pills.length, 4); assert.equal(s0.placeholder, 'Weet jij het? Zeg het hier');
const ga = await artikelChat(kv, { sid: s0.sid, keuze: ['ga'], ctx: { url: URL1 } }, { ai, fetcher }); assert.match(ga.zeg, /eerste lezer/);
const ga2 = await artikelChat(kv, { start: true, ctx: { url: URL1 } }, { ai, fetcher }); const g2 = await artikelChat(kv, { sid: ga2.sid, keuze: ['ga'] }, { ai, fetcher }); assert.match(g2.zeg, /2 lezers/);
const vrij = await artikelChat(kv, { sid: s0.sid, tekst: 'Hoe laat begint het?' }, { ai, fetcher }); assert.equal(vrij.zeg, 'Om 16.15 uur begint het carillon.'); assert.match(aiVraag, /Kerstlichtjes/); assert.match(aiVraag, /Dutch/);
const bij = await artikelChat(kv, { sid: s0.sid, keuze: ['onzeker'] }, { ai, fetcher }); assert.match(bij.zeg, /Meent/);
const bij2 = await artikelChat(kv, { sid: s0.sid, tekst: 'Op de Meent is een lichtjesroute, mail me op a@b.nl' }, { ai, fetcher }); assert.match(bij2.zeg, /check/);
const opgeslagen = JSON.parse((await kv.raw(['LRANGE', 'ac:bij', 0, 0]))[0]); assert.ok(!/a@b\.nl/.test(opgeslagen.tekst), 'geen adres in een bijdrage');
const her = await artikelChat(kv, { sid: s0.sid, keuze: ['herinner'] }, { ai, fetcher }); assert.equal(her.kaart.type, 'mail'); assert.match(her.zeg, /11 december/);
const tik = await artikelChat(kv, { sid: s0.sid, mail: 'jan@gmial.com' }, { ai, fetcher }); assert.match(tik.zeg, /gmail\.com/);
const ok = await artikelChat(kv, { sid: s0.sid, mail: 'jan@gmail.com' }, { ai, fetcher }); assert.match(ok.zeg, /geen mail/);
const mw = await artikelChat(kv, { sid: s0.sid, keuze: ['samen'] }, { ai, fetcher }); assert.equal(mw.kaart.type, 'myway'); assert.match(mw.kaart.link, /^https:\/\/myway\.chat\/\?vraag=/);
const st = await artikelChat(kv, { sid: s0.sid, keuze: ['stem'] }, { ai, fetcher }); assert.deepEqual(st.kaart.opties, ['Ja', 'Nee', 'Weet ik niet']);
const st2 = await artikelChat(kv, { sid: s0.sid, keuze: ['stem:Ja'] }, { ai, fetcher }); assert.match(st2.zeg, /uitslag/);
// 5. Leren: de startpill van de sessie krijgt de waarde (ga: 1 tik, 6 uitkomst; daarna 20 bij doorsturen)
assert.ok(await artikelWaarde(kv, { sid: s0.sid, w: 20 }));
const leer = mem.get('ac:open:nl:evenement'); assert.equal(Number(leer['v|ga']), 20 + 6, 'ga: twee sessies met uitkomst 6, de eerste ook doorgestuurd (20)');
// 6. Proefsessies leren niet
const pr = await artikelChat(kv, { start: true, proef: true, ctx: { url: URL1 } }, { ai, fetcher }); await artikelChat(kv, { sid: pr.sid, keuze: ['ga'] }, { ai, fetcher });
assert.equal(Number(mem.get('ac:ga')[k && leesHtml(HTML, URL1) && Object.keys(mem.get('ac:ga'))[0]]), 2, 'proef telt niet als ik ga');
// 7. Mailcontrole, preview en script
assert.equal(mailCheck('a@hotmial.com').bedoel, 'a@hotmail.com'); assert.equal(mailCheck('a@ziggo.n').bedoel, 'a@ziggo.nl'); assert.ok(mailCheck('a@b.nl').ok); assert.ok(!mailCheck('nee').ok);
const pv = await previewPagina(URL1, { fetcher, eigen: 'https://myway.chat' }); assert.match(pv, /noindex/); assert.match(pv, /id="myway-artikelchat"[^>]*data-proef="1"/); assert.match(pv, /src="https:\/\/myway\.chat\/\?op=acjs"/);
assert.ok(pv.indexOf('myway-artikelchat') > pv.indexOf('factory-sources'), 'chat staat onder het artikel');
assert.equal(await previewPagina('https://evil.com/x', { fetcher }), null);
new Function(artikelScript()); // script is geldig
console.log('artikelchat: alles goed');
