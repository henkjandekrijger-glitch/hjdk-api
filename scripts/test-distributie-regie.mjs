import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregeer, sterksteLessen, distributieData, distributieTekst, leesDistributie, vindOnO, DIST_PROJECTEN, DRAAIBOEK } from '../lib/distributie-regie.js';

const NU = Date.parse('2026-12-01T15:00:00Z');
const stuk = (x = {}) => ({ id: x.id || 'hand:' + Math.random().toString(36).slice(2), t: x.t || '2026-11-29T12:00:00Z', medium: x.medium || 'x', betaald: !!x.betaald, status: x.status || 'geplaatst', voor: { project: x.project || 'wam', pagina: x.pagina || '' }, doel: { soort: x.doel || 'aanmelding' }, cijfers: x.cijfers === undefined ? { kliks: 10, echt: 4, aanmelding: 1 } : x.cijfers, laatst: x.laatst || '' });

test('aggregeer telt per project en kanaal over 7 dagen; onbekend is geen nul en oude of afgewezen stukken tellen niet', () => {
  const a = aggregeer([
    stuk({ medium: 'x' }), stuk({ medium: 'x', cijfers: null }), stuk({ medium: 'linkedin', cijfers: { kliks: 3 } }),
    stuk({ t: '2026-11-10T00:00:00Z' }), stuk({ status: 'afgewezen' }),
    stuk({ project: 'overig', pagina: 'goonfree.app/start', medium: 'reddit', doel: 'store', cijfers: { kliks: 5, store: 2 } }),
    stuk({ project: 'kadoly', medium: 'propeller', betaald: true, doel: 'koop', cijfers: { kliks: 100, koop: 1, kosten: 2.5 } })
  ], NU, 7);
  assert.equal(a.wam.stukken, 3); assert.equal(a.wam.kanalen.x.stukken, 2); assert.equal(a.wam.kanalen.x.gemeten, 1);
  assert.equal(a.wam.uitkomsten, 1); assert.equal(a.wam.kliks, 13); assert.equal(a.wam.onbetaald, 3);
  assert.equal(a.goonfree.uitkomsten, 2, 'overig met goonfree-landing hoort bij goonfree');
  assert.equal(a.kadoly.betaald, 1); assert.equal(a.kadoly.onbetaald, 0); assert.equal(a.kadoly.kanalen.propeller.kosten, 2.5);
});

test('sterkste lessen: alleen getoetst, echt doel voor voorlopig, sterkste afwijking eerst, met bron', () => {
  const l = sterksteLessen([
    { medium: 'youtube', doel: 'koop', kenmerk: 'vorm of plek', waarde: 'long', oordeel: 'werkt', uit: 12, verwacht: 1.5, stukken: 6, verschil: 723, wat: 'kliks', voorlopig: true },
    { medium: 'propeller', doel: 'echt', kenmerk: 'haak', waarde: 'bewijs', oordeel: 'werkt', uit: 123, verwacht: 100, stukken: 9, verschil: 23, wat: 'conversies' },
    { medium: 'propeller', doel: 'aanmelding', kenmerk: 'emotie', waarde: 'bang', oordeel: 'werkt', uit: 2433, verwacht: 2194.1, stukken: 14, verschil: 11, wat: 'conversies' },
    { medium: 'x', doel: 'store', kenmerk: 'haak', waarde: 'vraag', oordeel: 'onbeslist', uit: 9, verwacht: 2, stukken: 9, verschil: 350, wat: 'kliks' },
    { medium: 'x', doel: 'store', kenmerk: 'haak', waarde: 'cijfer', oordeel: 'werkt', uit: 9, verwacht: 2, stukken: 2, verschil: 350, wat: 'kliks' }
  ]);
  assert.equal(l.length, 3);
  assert.equal(l[0].waarde, 'bang', 'grootste z bij het echte doel eerst');
  assert.equal(l[2].voorlopig, true);
  assert.ok(l.every(x => /^https:\/\/hjdk-api-henq\.vercel\.app\/api\/mm\?op=briefing/.test(x.bron)));
  assert.ok(!l.some(x => x.oordeel === 'onbeslist' || x.stukken < 3));
});

test('distributieData: uitvoerder, poort, adverteren en OnO per project', () => {
  const d = { sturing: { rijen: [
    { id: 'wam', doel: { tekst: '500 volgers', eenheid: 'volgers', versie: 'v1', datum: '2026-12-31' }, output: { inzet: [{ ref: 'output:abc123', titel: 'Distributie We Are Many', status: 'geregistreerd', verwachting: { waarde: 40, laag: 10, hoog: 80, eenheid: 'volgers', meetmoment: '2026-12-10T16:00:00Z' } }] } },
    { id: 'nexy', doel: { tekst: '50 doorkliks', eenheid: 'doorkliks', versie: 'v2' }, output: { inzet: [{ ref: 'output:ihh65n', titel: 'Vul dagelijks de postvoorraad', status: 'geregistreerd' }] } }
  ] } };
  const agg = aggregeer([stuk({ project: 'wam' }), stuk({ project: 'nexy', medium: 'x', doel: 'store', cijfers: { kliks: 4 } }), stuk({ project: 'mylevel', medium: 'youtube', doel: 'koop', cijfers: { kliks: 2 } })], NU);
  const x = distributieData({ d, agg, stand: { poort: [{ project: 'mylevel', pagina: 'mylevel.today', kliks: 25248, kosten: 386.73 }], lessen: [] }, nu: NU });
  const P = id => x.projecten.find(p => p.id === id);
  assert.equal(P('wam').uitvoerder, 'distributie-ronde'); assert.equal(P('wam').ads.mag, true); assert.equal(P('wam').ono.ref, 'output:abc123'); assert.equal(P('wam').ono.voorspelling.waarde, 40);
  assert.equal(P('nexy').uitvoerder, 'eigen ronde'); assert.equal(P('nexy').ono.ref, 'output:ihh65n'); assert.equal(P('nexy').ads.mag, false, 'geen gemeten uitkomst');
  assert.equal(P('mylevel').poort, 'dicht'); assert.equal(P('mylevel').ads.mag, false);
  assert.equal(P('kadoly').ads.mag, false); assert.match(P('kadoly').ads.reden, /betalen werkt/);
  assert.match(P('kadoly').uitvoerder, /eigen ronde leverde 7 dagen geen onbetaald stuk/);
  assert.equal(P('tk').outcome, null);
  const y = distributieData({ d: {}, agg: aggregeer([stuk({ project: 'curacao', medium: 'propeller', betaald: true, cijfers: { kliks: 50, aanmelding: 3 } }), stuk({ project: 'keuzehulpen', medium: 'propeller', betaald: true, doel: 'actie', cijfers: { kliks: 50, actie: 40 } })], NU), stand: { poort: [{ project: 'overig', pagina: 'whichtobuy.best/go', kliks: 74900 }] }, nu: NU });
  const Q = id => y.projecten.find(p => p.id === id);
  assert.equal(Q('chirurgie').poort, 'open', 'blanket-link op hetzelfde domein sluit de chirurgiehulp niet');
  assert.equal(Q('curacao').ads.mag, true); assert.deepEqual(Q('curacao').ads.lopend, ['propeller']); assert.match(Q('curacao').ads.reden, /zonder lopende campagne/);
  assert.equal(Q('keuzehulpen').ads.mag, false, 'een actie is geen bewezen aanmelding of verkoop');
  const t = distributieTekst(x);
  assert.match(t, /DRAAIBOEK DISTRIBUTIE-RONDE/); assert.match(t, /\[wam\] We Are Many/); assert.match(t, /Outcome: nog af te spreken/); assert.match(t, /Voorspelling maken/);
  assert.ok(!/undefined|NaN/.test(t));
});

test('draaiboek houdt de grenzen: mandaat B, poort, voorstel voor nieuwe teksten, geen mail, geen nieuwe pagina, Kadoly uit', () => {
  for (const r of [/\$10 per dag per campagne/, /\$100 per dag per saldo/, /\$20 per dag en 10 dagen/, /op=stuk&poort=/, /nieuwe advertentieteksten eerst als voorstel/i, /Geen mail naar mensen/, /Geen nieuwe hnkjn\.me-pagina/, /Nooit Kadoly-ads/, /stuk-priors\.json/, /wie=distributie-ronde/, /Elke dag/]) assert.match(DRAAIBOEK, r);
  assert.ok(!/Maandag/.test(DRAAIBOEK), 'lessen gaan elke dag, niet alleen op maandag');
  assert.ok(DIST_PROJECTEN.every(p => /^https:\/\//.test(p.landing) && p.kanalen.length && ['koop', 'aanmelding', 'store', 'actie', 'klik'].includes(p.doel)));
  assert.ok(!DIST_PROJECTEN.some(p => ['clickmind', 'mailmind', 'video', 'campagnes', 'dashboard', 'kosten'].includes(p.id)), 'geen facilitaire projecten');
});

test('vindOnO hergebruikt een bestaande OnO en ziet een verwijderde niet als actief', () => {
  assert.equal(vindOnO({ id: 'nexy', ono: 'output:ihh65n' }, []).ref, 'output:ihh65n');
  assert.equal(vindOnO({ id: 'wam' }, [{ ref: 'output:x', titel: 'Distributie We Are Many', status: 'verwijderd' }]), null);
});

test('leesDistributie cachet het geheugen een uur en leest de stand van het paspoort', async () => {
  const m = new Map(); const kv = { get: async k => m.get(k) ?? null, set: async (k, v) => m.set(k, structuredClone(v)) };
  let alle = 0; const P = { alle: async () => { alle++; return [stuk({ project: 'wam' })]; }, stand: async () => ({ t: '2026-12-01T12:19:00Z', lessen: [], poort: [] }) };
  const a = await leesDistributie(kv, {}, { nu: NU, P }); const b = await leesDistributie(kv, {}, { nu: NU + 600e3, P });
  assert.equal(alle, 1); assert.equal(a.projecten.find(p => p.id === 'wam').stukken7, 1); assert.equal(b.projecten.find(p => p.id === 'wam').stukken7, 1);
  await leesDistributie(kv, {}, { nu: NU + 2 * 3600e3, P }); assert.equal(alle, 2);
  await leesDistributie(kv, {}, { nu: NU + 2 * 3600e3, P, vers: true }); assert.equal(alle, 3);
});

test('kanalenkaart: status uit meting en inventaris, telling, lessen niet toegepast, zelfstandige weergave', async () => {
  const K = await import('../lib/kanalen-kaart.js');
  const st = [stuk({ project: 'wam', medium: 'propeller', betaald: true }), stuk({ project: 'nexy', medium: 'x', doel: 'store', cijfers: { kliks: 4 } }), stuk({ project: 'curacao', medium: 'tripadvisor', cijfers: { kliks: 1 } })];
  st[0].inhoud = { emotie: 'nieuwsgierig' };
  const lessen = [{ medium: 'propeller', doel: 'aanmelding', kenmerk: 'emotie', waarde: 'bang', oordeel: 'werkt', verschil: 11, uit: 10, verwacht: 5, stukken: 9, wat: 'conversies' }];
  const toep = K.lesToepassing(st, lessen, [['emotie', s => s.inhoud.emotie]], NU);
  assert.equal(toep.wam[0], 'niet'); assert.equal(toep.kadoly[0], 'geen stukken');
  const x = distributieData({ d: {}, agg: aggregeer(st, NU, 7), stand: { lessen }, nu: NU });
  x.lessen = lessen;
  const k = K.bouwKaart({ x, d14: aggregeer(st, NU, 14), toepassing: toep, nu: NU });
  const P = id => k.p.find(p => p.id === id);
  assert.equal(P('wam').c.propeller[0], 'w'); assert.equal(P('wam').c.x[0], 'o'); assert.equal(P('wam').c.linkedin[0], 'n');
  assert.equal(P('nexy').c.x[0], 'w'); assert.equal(P('nexy').c.linkedin[0], 'i');
  assert.equal(P('curacao').c.forums[0], 'w', 'tripadvisor telt onder forums'); assert.equal(P('curacao').c.instagram[0], 'b');
  assert.equal(P('kdp').c['amazon-ads'][0], 'w', 'gemeten door de KDP-rondes'); assert.equal(P('kadoly').c.propeller[0], 'b');
  assert.equal(Object.values(k.n).reduce((a, b) => a + b, 0), DIST_PROJECTEN.length * K.KANALEN.length);
  assert.deepEqual(k.lesNiet[0].projecten, ['We Are Many']); assert.match(P('wam').les[0], /bang/);
  const zelf = new Function('return ' + K.kanalenKaartHtml.toString())();
  const vol = zelf(k), een = zelf(k, ['wam']), todayin = zelf(k, ['curacao', 'wam', 'youandai']);
  assert.match(vol, /<h2>Kanalen · \d+ actief · \d+ aandacht nodig · \d+ niet actief<\/h2>/); assert.match(vol, /<td><strong>Aandacht nodig<\/strong><\/td>/); assert.match(vol, /Details per project/); assert.equal((vol.match(/<tr><td><strong>/g) || []).length - K.KANALEN.length, K.KANALEN.length, 'elk kanaal één regel in het overzicht plus één in de detailtabel');
  assert.match(een, /<details class="dist-proj"><summary><strong>Distributie<\/strong>/); assert.match(een, /Lessen nog niet toegepast/);
  assert.equal((todayin.match(/class="dist-proj"/g) || []).length, 3);
  assert.ok(!/undefined|NaN|#[0-9a-f]{3,6}(?![0-9a-f])|grey|gray/i.test(vol.replace(/&#39;/g, '')), 'geen grijs, geen undefined');
  const t = K.kaartTekst(k); assert.match(t, /KANALENKAART/); assert.match(t, /ACCOUNTS VOORBEREID/); assert.ok(!/undefined|NaN/.test(t));
});

test('Named en MyWay (Henkjan 3 dec 2026): Sealed Intent vervalt, Named krijgt eigen accounts, oude MyWay-OnO\'s blijven dezelfde', async () => {
  const K = await import('../lib/kanalen-kaart.js'); const INV = JSON.parse((await import('node:fs')).readFileSync(new URL('../data/kanalen.json', import.meta.url), 'utf8'));
  const x = distributieData({ d: {}, agg: {}, stand: {}, nu: NU }); const k = K.bouwKaart({ x, d14: {}, toepassing: {}, nu: NU });
  const P = id => k.p.find(p => p.id === id);
  assert.equal(P('sealed').naam, 'MyWay'); assert.ok(!/sealed/i.test(DIST_PROJECTEN.find(p => p.id === 'sealed').landing), 'landing is myway.chat');
  assert.equal(P('sealed').c.x[0], 'n', '@sealedintent vervalt'); assert.equal(P('sealed').c.linkedin[0], 'i');
  assert.equal(P('aisentme').naam, 'Named'); assert.equal(P('aisentme').c.x[0], 'o'); assert.equal(P('aisentme').c.bluesky[0], 'o'); assert.equal(P('aisentme').c.site[0], 'i');
  assert.ok(!INV.nieuw.some(a => a.project === 'sealed' || /sealedintent/i.test(a.handle + ' ' + (a.link || ''))), 'geen voorbereid sealedintent-account meer');
  assert.deepEqual(INV.nieuw.filter(a => a.project === 'aisentme').map(a => a.kanaal).sort(), ['bluesky', 'facebook', 'linkedin', 'x', 'youtube']);
  assert.ok(INV.nieuw.filter(a => a.project === 'aisentme').every(a => a.zernio === 'Named'));
  const m = new Map([['mm:dash:out:sealed', [{ id: 'wdajs8', titel: 'Kanaal LinkedIn-pagina, X inrichten en testen voor MyWay (Sealed Intent)', voorspeld: true }, { id: 'vz9eiv', titel: 'Distributie leert: MyWay (Sealed Intent)', voorspeld: true }]]]);
  const kv = { get: async key => m.get(key) ?? null, set: async (key, v) => m.set(key, structuredClone(v)) };
  const d = { sturing: { rijen: [{ id: 'sealed', doel: { versie: 'v1', eenheid: 'contacten' } }] } };
  const uit = (await K.registreerOnOs(kv, k, d, 'test', NU, { output: { zetOutput: async () => { throw new Error('geen nieuwe OnO verwacht'); } }, regie: {} })).filter(u => u.project === 'sealed');
  assert.equal(uit.length, 2); assert.ok(uit.every(u => u.bestaand), 'oude OnO\'s met (Sealed Intent) in de titel blijven dezelfde');
});

test('lerende OnO\'s: kanaal (max 3 kanalen) en leert per project, één voor heel hnkjn.me, idempotent', async () => {
  const K = await import('../lib/kanalen-kaart.js');
  const x = distributieData({ d: {}, agg: {}, stand: {}, nu: NU });
  const k = K.bouwKaart({ x, d14: {}, toepassing: {}, nu: NU });
  const ids = ['wam', 'kdp', 'curacao', 'dashboard'];
  const d = { sturing: { rijen: ids.map(id => ({ id, doel: { versie: 'v-' + id, eenheid: id + '-eenheid' } })) } };
  const plan = K.onoPlan(k, d);
  assert.ok(plan.find(p => p.project === 'wam' && p.soort === 'kanaal' && /We Are Many$/.test(p.titel)));
  assert.ok(!plan.find(p => p.project === 'kdp' && p.soort === 'kanaal'), 'KDP heeft geen kanaal-OnO');
  assert.ok(plan.find(p => p.titel === 'Distributie leert: heel hnkjn.me' && p.project === 'dashboard'));
  assert.ok(plan.every(p => p.meetmoment >= '2026-12-08' && p.meetmoment <= '2026-12-20T23:59:59Z' && Number.isFinite(p.waarde) && p.laag <= p.waarde && p.waarde <= p.hoog));
  assert.ok(plan.filter(p => p.soort === 'kanaal').every(p => p.titel.split(',').length <= 3));
  const m = new Map(); const kv = { get: async key => m.get(key) ?? null, set: async (key, v) => m.set(key, structuredClone(v)) };
  let n = 0; const deps = { output: { zetOutput: async (kv2, project, o) => { const l = m.get('mm:dash:out:' + project) || []; const id = 'o' + (++n); l.unshift({ id, wat: o.wat, titel: o.titel }); m.set('mm:dash:out:' + project, l); return { ok: true, output: id }; } }, regie: { outputRegieActie: async () => ({ ok: true }) } };
  const a = await K.registreerOnOs(kv, k, d, 'test', NU, deps); const b = await K.registreerOnOs(kv, k, d, 'test', NU, deps);
  assert.equal(a.length, plan.length); assert.ok(a.every(x => !x.fout)); assert.ok(b.every(x => x.bestaand)); assert.equal(n, plan.length);
});

test('hnkjn.me: projectpagina toont eigen distributie, project Distributie de hele kaart, client kent de weergave', async () => {
  const K = await import('../lib/kanalen-kaart.js'); const { maakOnOBord } = await import('../lib/ono-bord.js'); const { EXECUTIVE_SCRIPT } = await import('../lib/executive-client.js');
  const x = distributieData({ d: {}, agg: {}, stand: {}, nu: NU }); const k = K.bouwKaart({ x, d14: {}, toepassing: {}, nu: NU });
  const rij = (id, naam) => ({ id, naam, doel: { waarde: 100, eenheid: 'x', datum: '2026-12-31', versie: 'v1' }, nu: { waarde: null, label: 'Bron ontbreekt' }, verwacht: { waarde: null, onderbouwd: false }, output: { inzet: [] }, regie: { dagoutput: [] } });
  const s = { gemaakt: new Date(NU).toISOString(), kanalenKaart: k, sturing: { dag: '2026-12-01', rijen: [rij('wam', 'We Are Many'), rij('distributie', 'Distributie')] } };
  const w = maakOnOBord(s, { project: 'wam' }), d = maakOnOBord(s, { project: 'distributie' });
  assert.match(w, /class="ono-dist"/); assert.ok(!/<h2>Kanalen · /.test(w));
  assert.match(d, /<h2>Kanalen · \d+ actief/); assert.ok(!/class="ono-dist"/.test(d));
  assert.match(EXECUTIVE_SCRIPT, /var kanalenKaartHtml=function kanalenKaartHtml/);
  new Function(EXECUTIVE_SCRIPT.replace(/\(function executiveMain[\s\S]*$/, '')); // syntaxis van de meegestuurde functies
  assert.equal(maakOnOBord({ ...s, kanalenKaart: null }, { project: 'wam' }).includes('ono-dist'), false, 'zonder kaart geen lege sectie');
});

test('gearchiveerd project doet niet mee en staat onder buiten', () => {
  const x = distributieData({ d: {}, agg: {}, stand: {}, nu: NU, archief: ['goonfree'] });
  assert.equal(x.projecten.some(p => p.id === 'goonfree'), false);
  assert.match(x.buiten.goonfree, /gearchiveerd/);
});
