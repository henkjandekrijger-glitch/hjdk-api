// Test van de informatie- en berichtenroute (taak ukdf8u) zonder Redis en zonder AI: node scripts/test-myway-informatie.mjs
import { gwStap, gwKaart, gwStatusPagina, gwPagina, openPills } from '../lib/sealed-gw.js';
import { herkenInformatie, geldigheidUit, publiekUit, rangschik, relevantie, INFO_LABEL, UPDATES_LABEL } from '../lib/myway-informatie.js';

const mem = new Map(), H = new Map(), L = new Map();
const kv = {
  get: async k => mem.has(k) ? JSON.parse(mem.get(k)) : null,
  set: async (k, v) => { mem.set(k, JSON.stringify(v)); },
  mget: async (...ks) => ks.map(k => mem.has(k) ? JSON.parse(mem.get(k)) : null),
  del: async ks => { ks.forEach(k => mem.delete(k)); return ks.length; },
  raw: async a => {
    const [c, k, ...r] = a;
    if (c === 'HINCRBY') { const h = H.get(k) || new Map(); h.set(r[0], (h.get(r[0]) || 0) + Number(r[1])); H.set(k, h); return h.get(r[0]); }
    if (c === 'HGETALL') { const h = H.get(k) || new Map(); return [...h].flatMap(([f, v]) => [f, String(v)]); }
    if (c === 'LPUSH') { const l = L.get(k) || []; l.unshift(r[0]); L.set(k, l); return l.length; }
    if (c === 'LRANGE') return (L.get(k) || []).slice(Number(r[0]), Number(r[1]) + 1);
    if (c === 'SET') { if (r.includes('NX') && mem.has(k)) return null; mem.set(k, JSON.stringify(r[0])); return 'OK'; }
    return 1;
  }
};
let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('FOUT:', m); } else console.log('ok:', m); };
const req = { headers: { 'x-vercel-ip-city': 'Utrecht', 'x-vercel-ip-country': 'NL' } };
const geenAi = async () => { throw Error('de informatieroute mag geen AI-beurt nodig hebben'); };
const nu = new Date('2026-12-01T12:00:00Z');

// herkenning en extractie
ok(herkenInformatie('Ik wil iets delen met de buurt') === 'delen', 'herkent delen (NL)');
ok(herkenInformatie('Keep me posted about bike repair cafés in Utrecht') === 'updates', 'herkent updatewens (EN)');
ok(herkenInformatie('Ich möchte etwas teilen') === 'delen', 'herkent teilen (DE)');
ok(herkenInformatie('Ik zoek een fulfilmentpartner voor 1500 orders') === null, 'zoekvraag is geen informatie');
ok(herkenInformatie('Repair café zaterdag\nWe repareren gratis fietsen en lampen.\nNeem je eigen onderdelen mee als je die hebt, dan gaat het sneller.') === 'delen', 'geplakt bericht van meerdere regels telt als delen');
ok(geldigheidUit('Repair café zaterdag 5 december', nu).tot === '2026-12-05', 'geldigheid uit datum');
ok(geldigheidUit('Open tot en met vrijdag', nu).tot === '2026-12-04', 'geldigheid uit weekdag');
ok(geldigheidUit('Dit blijft geldig', nu).tekst === 'blijft', 'blijvend geldig');
ok(/bewoners/.test(publiekUit('Voor alle bewoners van de Lombok: de markt gaat door.')), 'publiek uit tekst');

// openingspills: zichtbaar in NL/EN/DE
for (const taal of ['nl', 'en', 'de']) {
  const pills = await openPills(kv, taal);
  ok(pills[1] === INFO_LABEL[taal], 'pill zichtbaar als tweede keuze in ' + taal + ': ' + pills[1]);
  ok(gwPagina(taal, { open: pills }).includes(INFO_LABEL[taal]), 'startpagina toont de pill in ' + taal);
}

// 1. Pill -> plakken -> één vervolgvraag -> concept -> controle -> delen
let r = await gwStap(kv, { taal: 'nl', keuze: [INFO_LABEL.nl], open: [] }, req, { ai: geenAi });
ok(r.ok && r.plak && /Plak of typ/.test(r.vraag) && r.pills.includes(UPDATES_LABEL.nl), 'pill vraagt meteen om het bericht, met updates als alternatief');
const sidDeler = r.sid;
const bericht = 'Repair café in Utrecht op zaterdag 5 december\nWe repareren gratis fietsen, lampen en kleding.\nNeem kapotte spullen mee.';
r = await gwStap(kv, { sid: sidDeler, taal: 'nl', tekst: bericht }, req, { ai: geenAi });
ok(r.ok && !r.klaar && r.vraag === 'Voor wie is dit bericht bedoeld?', 'alleen het ontbrekende publiek wordt gevraagd (geldigheid stond erin)');
r = await gwStap(kv, { sid: sidDeler, taal: 'nl', keuze: ['Mensen in de buurt'] }, req, { ai: geenAi });
ok(r.ok && r.klaar && r.kwaliteit.gereed, 'daarna concept zonder verdere vragen');
ok(r.kaart.richting === 'heeft' && r.kaart.biedt.startsWith('Repair café') && r.info.origineel === bericht, 'oorspronkelijk bericht letterlijk op de kaart');
ok(!(await gwStap(kv, { sid: sidDeler, actie: 'kies', keuze: 'uitzetten' }, req)).ok, 'niet bewaren vóór controle');
ok((await gwStap(kv, { sid: sidDeler, actie: 'controle' }, req)).ok, 'controle bevestigd');

// Een bestaande ontvanger: iemand die updates wil over fietsen in Utrecht (vrije tekst, EN)
r = await gwStap(kv, { taal: 'en', tekst: 'Keep me posted about free bicycle repair in Utrecht', open: [] }, req, { ai: geenAi });
ok(r.ok && r.klaar && r.kaart.richting === 'zoekt' && /bicycle repair/.test(r.kaart.titel), 'updatewens uit vrije tekst direct een concept');
const sidOntvanger = r.sid;
await gwStap(kv, { sid: sidOntvanger, actie: 'controle' }, req);
const ontv = await gwStap(kv, { sid: sidOntvanger, actie: 'kies', keuze: 'uitzetten' }, req);
ok(ontv.ok && ontv.info?.ontvang === true, 'expliciete ontvangstkeuze bewaard');
// Iemand zonder ontvangstkeuze over hetzelfde onderwerp krijgt niets
r = await gwStap(kv, { taal: 'en', tekst: 'Keep me posted about bicycle repair in Utrecht', open: [] }, req, { ai: geenAi });
const sidZonder = r.sid; await gwStap(kv, { sid: sidZonder, actie: 'controle' }, req);
const zonder = await gwStap(kv, { sid: sidZonder, actie: 'kies', keuze: 'staan' }, req);

// Nu deelt de deler
const deel = await gwStap(kv, { sid: sidDeler, actie: 'kies', keuze: 'uitzetten' }, req);
ok(deel.ok && deel.info?.deelkeuze === 'delen' && deel.info.geleverd === 1, 'bericht gedeeld met precies de ene ontvanger met ontvangstkeuze');
ok(deel.info.redenen[0] && /onderwerp|topic/.test(deel.info.redenen[0]), 'reden van de match getoond: ' + deel.info.redenen[0]);
const ontvLink = new URL(ontv.link, 'https://x'), zonderLink = new URL(zonder.link, 'https://x');
const kaartOntv = await gwKaart(kv, ontvLink.searchParams.get('i'), ontvLink.searchParams.get('s'));
ok(kaartOntv.informatie.length === 1 && kaartOntv.informatie[0].bericht === bericht, 'ontvanger ziet het oorspronkelijke bericht op zijn statuskaart');
const html = gwStatusPagina('en', kaartOntv);
ok(html.includes('Shared with you') && html.includes('Why you see this') && html.includes('Repair café'), 'statuspagina toont bericht met reden');
const kaartZonder = await gwKaart(kv, zonderLink.searchParams.get('i'), zonderLink.searchParams.get('s'));
ok(kaartZonder.informatie.length === 0, 'zonder ontvangstkeuze geen levering');
const delerLink = new URL(deel.link, 'https://x');
const kaartDeler = await gwKaart(kv, delerLink.searchParams.get('i'), delerLink.searchParams.get('s'));
ok(kaartDeler.info.origineel === bericht && kaartDeler.info.deelkeuze === 'delen' && kaartDeler.expires.startsWith('2026-12-05'), 'deler: origineel, deelkeuze en geldigheid bewaard');
ok(gwStatusPagina('nl', kaartDeler).includes('Je oorspronkelijke bericht'), 'deler ziet zijn eigen bericht en deelkeuze');

// 2. Dubbel bericht: hetzelfde bericht nog eens delen levert niet nog eens af
r = await gwStap(kv, { taal: 'nl', keuze: [INFO_LABEL.nl], open: [] }, req, { ai: geenAi });
const sid2 = r.sid;
await gwStap(kv, { sid: sid2, taal: 'nl', tekst: bericht }, req, { ai: geenAi });
await gwStap(kv, { sid: sid2, taal: 'nl', keuze: ['Mensen in de buurt'] }, req, { ai: geenAi });
await gwStap(kv, { sid: sid2, actie: 'controle' }, req);
const dubbel = await gwStap(kv, { sid: sid2, actie: 'kies', keuze: 'uitzetten' }, req);
ok(dubbel.info.geleverd === 0, 'zelfde bericht twee keer: ontvanger krijgt het één keer');
ok((await gwKaart(kv, ontvLink.searchParams.get('i'), ontvLink.searchParams.get('s'))).informatie.length === 1, 'statuskaart ontdubbeld');

// 3. Een nieuwe vraag vindt bestaand aanbod (andere richting): updatewens ná het bericht
r = await gwStap(kv, { taal: 'de', keuze: [UPDATES_LABEL.de], open: [] }, req, { ai: geenAi });
ok(r.ok && r.vraag === 'Wozu möchten Sie Updates?', 'DE updates-pill vraagt alleen het onderwerp');
r = await gwStap(kv, { sid: r.sid, taal: 'de', tekst: 'Fahrrad Reparatur Utrecht' }, req, { ai: geenAi });
ok(r.klaar, 'DE concept na één antwoord');
const sid3 = r.sid; await gwStap(kv, { sid: sid3, actie: 'controle' }, req);
const later = await gwStap(kv, { sid: sid3, actie: 'kies', keuze: 'uitzetten' }, req);
ok(later.info.geleverd === 1, 'nieuwe vraag krijgt bestaand aanbod (meertalig begrip fiets/Fahrrad), één keer ondanks twee gelijke berichten');

// 4. Privé bewaren deelt niets
r = await gwStap(kv, { taal: 'nl', tekst: 'Ik wil iets delen: de fietsenwerkplaats in Utrecht is deze week dicht. Voor alle leden.', open: [] }, req, { ai: geenAi });
ok(r.klaar && r.kaart.partijen[0] && /leden/.test(r.kaart.partijen[0]), 'vrije tekst met publiek en geldigheid: meteen concept');
const sid4 = r.sid; await gwStap(kv, { sid: sid4, actie: 'controle' }, req);
const prive = await gwStap(kv, { sid: sid4, actie: 'kies', keuze: 'staan' }, req);
ok(prive.info.deelkeuze === 'prive' && prive.info.geleverd === 0, 'privé bewaard: geen levering');

// 5. Verlopen en irrelevant worden niet gerangschikt
const a = { id: 'a', taal: 'nl', status: 'uitgezet', kaart: { richting: 'heeft', titel: 'Fietsreparatie Utrecht' }, info: { origineel: 'Gratis fietsreparatie in Utrecht', geldigTot: '2026-11-30', deelkeuze: 'delen' } };
const b = { id: 'b', taal: 'nl', status: 'uitgezet', kaart: { richting: 'zoekt', titel: 'Updates over fietsreparatie' }, info: { ontvang: true } };
ok(relevantie(a, b, nu.getTime()) === null, 'verlopen bericht valt af');
ok(rangschik({ ...b }, [{ ...a, info: { ...a.info, origineel: 'Kinderopvang in Amsterdam heeft plek', geldigTot: '' }, kaart: { richting: 'heeft', titel: 'Kinderopvang Amsterdam' } }], { nu: nu.getTime() }).length === 0, 'ander onderwerp valt af');

// 6. Gewone zakelijke route blijft ongemoeid
r = await gwStap(kv, { taal: 'nl', keuze: ['Iets inkopen of inhuren'], open: [] }, req, { ai: async () => ({ txt: JSON.stringify({ vraag: 'Wat wil je inkopen?', veld: 'onderwerp', sleutel: 'onderwerp', pills: ['Onderdelen', 'Diensten'], klaar: false, kaart: { richting: 'zoekt' } }) }) });
ok(r.ok && !r.info && r.vraag, 'inkooproute loopt niet via de informatieroute');

console.log(fout ? fout + ' FOUT(EN)' : 'ALLES OK');
process.exit(fout ? 1 : 0);
