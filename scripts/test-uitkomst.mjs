// VAN OUTPUT NAAR UITKOMST (Henkjan 4 dec 2026: "Ik vind 48 uur lang . 24 doen . Klok is wel heel slim dan hebben we aftikkende klok . Bouw nu .")
// validatiepoort, uitkomstcontract, 24-uursklok, kalibratie per maker, terugblik. Zonder Redis; de besluitronde met een nep-kv.
import assert from 'node:assert/strict';
const U = await import('../lib/uitkomst.js'), H = await import('../lib/hefboom.js');
const nu = Date.parse('2026-12-08T12:00:00Z'), uur = 36e5;
const doel = { waarde: 15, eenheid: 'organische aankopen', datum: '2026-12-20' };
const meting = (v, e, extra = {}) => ({ verwachting: { waarde: v, eenheid: doel.eenheid }, evaluatie: { waarde: e, eenheid: doel.eenheid, bron: 'https://kadoly.com', dekking: 'volledig', toerekening: 'direct', gezien: '2026-12-07T10:00:00Z' }, ...extra });

// 1. poort: de echte Kadoly-fout (9 campagnes die nog aanstonden, voorspeld 0, geteld als 9 eenheden van het doel)
const kadoly = { verwachting: { waarde: 0, eenheid: 'actieve Pinterest-campagnes zonder volledige verkoopmeting (nu 10)' }, evaluatie: { waarde: 9, eenheid: 'actieve Pinterest-campagnes zonder volledige verkoopmeting (nu 10)', bron: 'https://x', dekking: 'volledig', toerekening: 'direct' } };
assert.equal(U.metingTelt(kadoly, doel).telt, false); assert.match(U.metingTelt(kadoly, doel).reden, /output, geen uitkomst/);
assert.equal(U.metingTelt(meting(3, 2), doel).telt, true);
assert.equal(U.metingTelt(meting(1, 30), doel).telt, false, 'meer dan 20 keer de voorspelling');
assert.equal(U.metingTelt({ evaluatie: {} }, doel), null);

// 2. contract
assert.equal(U.contractVan({ meetbron: 'winkel', weg: 'kort' }), null);
assert.deepEqual(U.contractVan({ meetbron: 'Winkel', weg: 'Kerstzoekers kopen in de winkel' }), { meetbron: 'winkel', weg: 'Kerstzoekers kopen in de winkel' });

// 3. klok: 30 uur gestart zonder besluit = besluit nu nodig; na een besluit 2 uur geleden = besluit over 22 uur; meting eerder dan het besluit = meting
const m24 = { waarde: 1, eenheid: doel.eenheid, bron: 'https://kadoly.com', dekking: 'volledig', toerekening: 'direct', reden: 'Geteld in de winkel', t: new Date(nu - 30 * uur).toISOString() };
const loopt = { ref: 'output:abc123', taakId: 'tk0', status: 'geregistreerd', gestartOp: new Date(nu - 40 * uur).toISOString(), geregistreerd: new Date(nu - 30 * uur).toISOString(), verwachting: { meetmoment: '2026-12-11T12:00:00Z' }, meting24: m24 };
// Henkjan 5 dec 2026 op "binnen 72 uur een meting": "24 uur .": ook wat nog niet live is krijgt 24 uur na de start zijn eerste meting, daarna elke 24 uur een besluit
assert.deepEqual([U.besluitKlok({ ...loopt, status: 'voorstel', meting24: null }, nu).wat, !!U.besluitKlok({ ...loopt, status: 'voorstel', meting24: null }, nu).laat], ['Eerste meting', true], 'nog niet live: eerst de 24-uursmeting');
assert.equal(U.besluitKlok({ ...loopt, status: 'voorstel' }, nu).wat, 'Besluit', 'na de eerste meting loopt de klok door, ook als hij nog niet live is');
assert.deepEqual([U.besluitKlok(loopt, nu).wat, !!U.besluitKlok(loopt, nu).laat], ['Besluit', true]);
const k2 = U.besluitKlok({ ...loopt, besluiten: [{ t: new Date(nu - 2 * uur).toISOString(), keuze: 'houden' }] }, nu);
assert.equal(Date.parse(k2.tot) - nu, 22 * uur); assert.equal(k2.vorig, 'houden'); assert.ok(!k2.laat);
assert.equal(U.besluitKlok({ ...loopt, verwachting: { meetmoment: new Date(nu + 3 * uur).toISOString() }, besluiten: [{ t: new Date(nu - uur).toISOString(), keuze: 'houden' }] }, nu).wat, 'Meting');
assert.equal(U.besluitKlok({ ...loopt, evaluatie: { waarde: 2 } }, nu), null, 'gemeten: geen klok');
assert.equal(U.besluitKlok({ ref: 'output:x' }, nu), null, 'niet gestart: geen klok');
// te laat met contract telt als mislukt, oude acties zonder contract niet
const laat = { contract: { meetbron: 'winkel', weg: 'x'.repeat(20) }, geregistreerdOut: '2026-12-05T10:00:00Z', gestartOp: '2026-12-05T10:00:00Z', verwachting: { meetmoment: '2026-12-06T10:00:00Z' } };
assert.equal(U.teLaat(laat, nu), true); assert.equal(U.teLaat({ ...laat, contract: null }, nu), false); assert.equal(U.teLaat({ ...laat, geregistreerdOut: '2026-12-01T10:00:00Z', geregistreerd: null }, nu), false);

// 4. motor: de ongeldige meting telt niet, maker en terugblik
const voorstel = (ref, extra = {}) => ({ ref, titel: 'Actie ' + ref, status: 'voorstel', verwachting: { waarde: 3, eenheid: doel.eenheid }, werkMinuten: 60, ...extra });
const gemeten = (ref, les, q, wie) => ({ ref, titel: 'Gemeten ' + ref, status: 'geregistreerd', les: { k: les }, eigenaar: wie, werkMinuten: 60, ...meting(4, 4 * q), evaluatie: { ...meting(4, 4 * q).evaluatie, gezien: new Date(nu - Number(ref.slice(-2)) * uur).toISOString() } });
const r1 = { id: 'kadoly', doel, tekort: { waarde: 12 }, output: { inzet: [{ ...kadoly, ref: 'output:kadol1', les: { k: 'pinterest' } }, voorstel('output:nieuw1', { les: { k: 'pinterest' } })] } };
const h1 = H.hefboomRij([r1], nu);
assert.ok(h1.geweigerd['kadoly|output:kadol1'], 'de Kadoly-meting staat bij geweigerd'); assert.equal(h1.rij[0].metingen, 0, 'de ongeldige meting kalibreert de route niet');
assert.equal(h1.groei.deze, null, 'de ongeldige meting telt niet als gerealiseerde hefboom');
// route A wint (5 keer raak), route B verliest (5 keer ver onder de helft); maker slecht voorspelt lager
const inz = [];
for (let n = 1; n <= 5; n++) inz.push(gemeten('output:ra00' + n + '0', 'a', 1.2, 'claude-2'), gemeten('output:rb00' + n + '1', 'b', 0.2, 'chatgpt'));
inz.push(voorstel('output:va0001', { les: { k: 'a' }, eigenaar: 'claude-2' }), voorstel('output:vb0001', { les: { k: 'b' }, eigenaar: 'claude-2' }), voorstel('output:vc0001', { les: { k: 'c' }, eigenaar: 'chatgpt' }), voorstel('output:vd0001', { les: { k: 'c' }, eigenaar: 'claude-2' }));
const h2 = H.hefboomRij([{ id: 'kadoly', doel, tekort: { waarde: 12 }, output: { inzet: inz } }], nu), per = h2.perRef;
assert.equal(per['kadoly|output:va0001'].wint, true); assert.equal(per['kadoly|output:vb0001'].verliest, true); assert.equal(per['kadoly|output:vb0001'].stopt, true);
assert.equal(per['kadoly|output:vc0001'].verkent, true, 'route c is nog nooit gemeten: verkent');
assert.ok(per['kadoly|output:vc0001'].makerFactor < per['kadoly|output:vd0001'].makerFactor, 'chatgpt voorspelde hier te hoog: zijn voorstel telt lager');
assert.ok(h2.terugblik.winnaars.length >= 1 && h2.terugblik.verliezers.length >= 1, JSON.stringify(h2.terugblik));
assert.match(H.hefboomTekst(per['kadoly|output:va0001']), /route wint/); assert.match(H.hefboomTekst(per['kadoly|output:vb0001']), /verliest/);

// 5. besluitronde met een nep-kv: één taak per project, niet opnieuw zolang hij open staat, vervangen na 24 uur
const mem = new Map(), hash = new Map();
const kv = { get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); return 'OK'; }, del: async l => { for (const k of [].concat(l)) mem.delete(k); return 1; },
  raw: async ([c, k, f, v]) => { if (c === 'HGET') return hash.get(k + '|' + f) ?? null; if (c === 'HSET') { hash.set(k + '|' + f, v); return 1; } return null; } };
const actie = (ref, extra = {}) => ({ ...loopt, ref, project: 'kadoly', taakId: 'tk' + ref.slice(-2), titel: 'Actie ' + ref, vroegSignaal: 'Klikratio na 24 uur', ...extra });
const rijen = [{ id: 'kadoly', output: { inzet: [actie('output:aaaa01'), actie('output:aaaa02'), { ...actie('output:rond01'), taakId: '', startTaak: '' }] } }];
assert.equal(U.besluitKlok(rijen[0].output.inzet[2], nu), null, 'routine-oplevering zonder start: geen klok');
const droog = await U.besluitRonde(kv, rijen, { nu, droog: true });
assert.deepEqual(droog.map(x => [x.gebeurt, x.acties]), [['droog', 2]], 'één ronde per project met de twee echte acties');
await kv.set(U.BESLUIT + 'kadoly', { taak: 'bs1', t: new Date(nu).toISOString(), refs: { 'output:aaaa01': 'x', 'output:aaaa02': 'y' } }); hash.set('mm:dash:taken|bs1', JSON.stringify({ id: 'bs1', status: 'wacht' }));
assert.equal((await U.besluitRonde(kv, rijen, { nu: nu + 2 * uur }))[0].gebeurt, 'loopt al');
await U.besluitGenomen(kv, 'kadoly', 'aaaa01', 'houden'); assert.equal(JSON.parse(hash.get('mm:dash:taken|bs1')).status, 'wacht', 'nog één besluit open');
await U.besluitGenomen(kv, 'kadoly', 'aaaa02', 'stoppen'); assert.equal(JSON.parse(hash.get('mm:dash:taken|bs1')).status, 'klaar', 'alle besluiten genomen: de ronde sluit');
assert.match(U.besluitOpdracht('kadoly', rijen[0].output.inzet.slice(0, 2)), /houden\|bijstellen\|stoppen/);

// 6. DE 24-UURSMETING (Henkjan 5 dec 2026, op het voorstel "Elke nieuwe actie levert binnen 72 uur een meting op, desnoods van een klein stuk van het werk. Dan zijn de 10 metingen voor het bewijs er in ongeveer een week.": "24 uur .")
assert.equal(U.binnen24Van({ binnen24: { waarde: 0, wat: 'De eerste pagina staat live en telt' } }), null, 'groter dan 0');
assert.equal(U.binnen24Van({ binnen24: { waarde: 2, wat: 'kort' } }), null, 'zeg welk stuk');
assert.deepEqual(U.binnen24Van({ binnen24: { waarde: 2, wat: 'De eerste pagina staat live en telt' } }), { waarde: 2, wat: 'De eerste pagina staat live en telt' });
const vers = { ref: 'output:vers01', taakId: 'tk9', status: 'voorstel', gestartOp: new Date(nu - 10 * uur).toISOString(), binnen24: { waarde: 2, wat: 'De eerste pagina staat live en telt' }, verwachting: { waarde: 6, eenheid: doel.eenheid, meetmoment: '2026-12-15T12:00:00Z' } };
assert.equal(U.m24Moment(vers), nu + 14 * uur, '24 uur na de start'); assert.deepEqual([U.besluitKlok(vers, nu).wat, !!U.besluitKlok(vers, nu).laat], ['Eerste meting', false]);
assert.equal(U.m24Moment({ ...vers, gestartOp: '2026-12-01T10:00:00Z' }), U.M24_VANAF, 'wat al liep en vastzit: meteen vanaf de invoering');
assert.equal(U.m24Moment({ ...vers, verwachting: { ...vers.verwachting, meetmoment: new Date(nu + 5 * uur).toISOString() } }), null, 'de hoofdmeting valt er al binnen');
assert.equal(U.m24Moment({ ...vers, afgedaan: { reden: 'x' } }), null); assert.equal(U.m24Moment({ ...vers, gestartOp: null }), null, 'niet gestart');
assert.equal(U.meting24Van({ waarde: 1, eenheid: 'x', bron: 'http://a', dekking: 'volledig', toerekening: 'direct', reden: 'Geteld in de winkel' }), null, 'bron moet een https-link zijn');
assert.ok(U.meting24Van({ waarde: 0, eenheid: doel.eenheid, bron: 'https://kadoly.com', dekking: 'volledig', toerekening: 'direct', reden: 'Geteld in de winkel' }), '0 is een echte meting');
assert.equal(U.meting24Telt({ ...vers, meting24: { ...m24, eenheid: 'klikken' } }, doel).telt, false, 'andere eenheid: output');
assert.match(U.meting24Telt({ ...vers, binnen24: null, meting24: m24 }, doel).reden, /geen voorspelling/);
assert.equal(U.meting24Telt({ ...vers, meting24: m24 }, doel).telt, true);
assert.equal(U.teLaat24({ ...vers, gestartOp: new Date(nu - 50 * uur).toISOString() }, nu), true, '24 uur over tijd: telt als mislukt');
assert.equal(U.teLaat24({ ...vers, binnen24: null, gestartOp: new Date(nu - 50 * uur).toISOString() }, nu), false, 'zonder 24-uursvoorspelling (oude acties) niet');
assert.match(U.besluitOpdracht('kadoly', [{ ...vers, project: 'kadoly', doelEenheid: doel.eenheid }]), /EERSTE METING.*"meting24"/s);
assert.match(U.besluitRegel({ ...vers, doelEenheid: doel.eenheid }), /voorspeld 2/);
// de motor: de 24-uursmeting kalibreert de route en vult de rangtoets, op dezelfde schaal als de voorspelde hefboom
const m24a = (n, q) => ({ ...vers, ref: 'output:m24x' + String(n).padStart(2, '0'), titel: 'Snel ' + n, les: { k: 'snel' }, werkMinuten: 60, verwachting: { waarde: n, eenheid: doel.eenheid, meetmoment: '2026-12-15T12:00:00Z' }, binnen24: { waarde: n / 2, wat: 'Het eerste stuk staat live en telt' }, meting24: { ...m24, waarde: n / 2 * q, t: new Date(nu - n * uur).toISOString() } });
const z = [], vsp = {}; for (let n = 1; n <= 10; n++) { z.push(m24a(n, 0.8)); vsp['kadoly|output:m24x' + String(n).padStart(2, '0')] = { h: n / 12 }; }
const h3 = H.hefboomRij([{ id: 'kadoly', doel, tekort: { waarde: 12 }, output: { inzet: z } }], nu, vsp);
assert.equal(h3.rij.find(i => i.ref === 'output:m24x01').metingen, 10, 'tien 24-uursmetingen kalibreren de route');
assert.ok(Math.abs(h3.rij[0].factor - 0.8) < 0.05, 'factor rond 0,8: ' + h3.rij[0].factor);
assert.deepEqual([h3.rangtoets.oordeel, h3.rangtoets.n], ['klopt', 10], 'na tien 24-uursmetingen is er een oordeel');
console.log('ok: poort, contract, 24-uursklok, 24-uursmeting, maker, terugblik, besluitronde');
process.exit(0);
