// Distributie-regie voor alle projecten (Henkjan 1 dec 2026, met pills: "Ja, zo", "Alle tegelijk", "Ja, binnen grenzen").
// "We moeten voor alle projecten (organische) distributie heel goed op gang brengen, content maken en ook adverteren. Hoe doen we dat met
// overkoepelend leren via hnkjn.me?"
// - Per project één distributie-OnO met voorspelling (dashboard output + projectregie voorspel).
// - Eén dagelijkse cloudronde "Distributie-ronde (alle projecten)" leest deze stand (/api/mm/dashboard?vorm=distributie) en doet in
//   parallelle subagents de projecten zonder eigen distributieronde: Demand Radar-vraag, 1 native + 1 trend stuk voor het beste kanaal,
//   paspoort met doel, plaatsen via Zernio, nameting. Projecten met een eigen ronde die levert: alleen nameting en lessen.
// - Adverteren alleen waar de uitkomstpoort open is én de pagina aantoonbaar uitkomsten gaf, binnen mandaat B; nooit Kadoly tot betalen werkt.
// - Elke dag gaan de 3 sterkste getoetste lessen naar alle projecten: in deze stand, in de ronde en als prior in data/stuk-priors.json
//   (alleen bij een nieuwe of veranderde les een commit), zodat elke briefing ze meeneemt (Henkjan 1 dec 2026: "Waarom niet iedere dag?").
// Geen nieuwe pagina of route: alleen een tekstvorm op het bestaande dashboard-eindpunt. Bron van de cijfers: het paspoortgeheugen (lib/paspoort.js).
const HOST = 'https://hjdk-api-henq.vercel.app';
const DAG = 864e5;
const N = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const kort = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

// Per bedrijfsproject (geen facilitaire diensten). eigen = bestaande cloudrondes die de distributie van dit project al maken; die blijven de uitvoerder.
// match = extra herkenning in het geheugen voor stukken die onder 'overig' staan (pagina van de bestemming).
// ono = een bestaande open OnO die precies de distributie van dit project is (niet dubbel registreren).
// Henkjan 2 dec 2026: "Links wijzen nergens heen in distributie": een link zonder https (nexy.now/go/v/...) of alleen een pad (/v/...) wordt een volledige link.
function volLink(x, landing) { x = String(x || '').trim(); if (!x) return ''; if (/^https?:\/\//i.test(x)) return x.slice(0, 300); if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(x)) return ('https://' + x).slice(0, 300); if (x.startsWith('/') && /^https:\/\//.test(String(landing || ''))) return (String(landing).replace(/\/$/, '') + x).slice(0, 300); return ''; }
export const DIST_PROJECTEN = Object.freeze([
  { id: 'kadoly', naam: 'Kadoly', doel: 'koop', landing: 'https://gids.kadoly.com', kanalen: ['youtube', 'tiktok', 'instagram', 'pinterest', 'site'], eigen: ['Kadoly redactie: dagelijks artikel', 'Kadoly uitlegvideo (cloud, dagelijks)'], ono: 'output:dlxff3', adsUit: 'Geen Kadoly-advertenties tot betalen werkt (Henkjan 1 dec 2026); TikTok staat daarom gepauzeerd.' },
  { id: 'nexy', naam: 'Nexy', doel: 'store', landing: 'https://nexy.now', kanalen: ['x', 'linkedin', 'bluesky', 'threads', 'facebook', 'instagram'], eigen: ['Nexy dagronde (cloud)'], ono: 'output:ihh65n' },
  { id: 'tk', naam: 'Tania Kross', doel: 'aanmelding', landing: 'https://taniakross.media', kanalen: ['site', 'mail', 'propeller'], eigen: ['TK dagartikel muziek als medicijn', 'TK dagronde adressen (cloud)'], ono: 'output:y5lf2u' },
  { id: 'kdp', naam: 'KDP', doel: 'koop', landing: 'https://www.amazon.com', kanalen: ['amazon-ads', 'site'], eigen: ['KDP-ronde A', 'KDP-ronde B'], ono: 'output:o3w191', adsUit: 'Amazon Ads lopen via de KDP-rondes met hun eigen 40%-regel; deze ronde start daar niets.' },
  { id: 'curacao', naam: 'Curaçao Day', doel: 'aanmelding', landing: 'https://curacao.day', kanalen: ['facebook', 'instagram', 'x', 'tripadvisor', 'site'], eigen: [], match: /curacao\.day|curacaoday/ },
  { id: 'wam', naam: 'We Are Many', doel: 'aanmelding', landing: 'https://wearemany.now', kanalen: ['x', 'linkedin', 'facebook', 'reddit'], eigen: [], match: /wearemany/ },
  { id: 'youandai', naam: 'You and AI', doel: 'aanmelding', landing: 'https://youandai.now', kanalen: ['linkedin', 'x', 'threads', 'bluesky'], eigen: [], match: /youandai/ },
  { id: 'keuzehulpen', naam: 'Keuzehulpen', doel: 'actie', landing: 'https://keuzehulp.best', kanalen: ['pinterest', 'site', 'x'], eigen: [], match: /keuzehulp\.best|whichtobuy\.best|kaufberater\.best/ },
  { id: 'chirurgie', naam: 'Keuzehulp chirurgie', doel: 'aanmelding', landing: 'https://whichtobuy.best/surgery', kanalen: ['reddit', 'facebook', 'pinterest', 'site'], eigen: [], match: /surgery|chirurgie/ },
  { id: 'content', naam: 'Lasting Change en Stocking Books', doel: 'klik', landing: 'https://stockingbooks.com/lasting-change', kanalen: ['pinterest', 'youtube', 'site'], eigen: [], match: /lastingchange|stockingbooks/ },
  { id: 'mylevel', naam: 'MyLevel', doel: 'koop', landing: 'https://mylevel.today', kanalen: ['youtube', 'tiktok', 'reddit', 'site'], eigen: [], match: /mylevel/ },
  // Henkjan 3 dec 2026: MyWay (sealed, myway.chat) blijft de consumenten-ingang; Sealed Intent verdwijnt (geen @sealedintent, geen nieuwe SI-stukken). De oude sealedintent-stukken blijven bij sealed horen (match).
  { id: 'sealed', naam: 'MyWay', doel: 'aanmelding', landing: 'https://myway.chat', kanalen: ['linkedin', 'site'], eigen: [], match: /myway|sealedintent/ },
  // Named (aisentme, named.now) is de bedrijven-ingang en krijgt alle eigen accounts (Zernio-profiel Named; Henkjan 3 dec 2026). Doelsoort aanmelding: betalen kan nog niet, het doel zelf (3 betalende klanten) staat op het dashboard.
  { id: 'aisentme', naam: 'Named', doel: 'aanmelding', landing: 'https://named.now', kanalen: ['linkedin', 'facebook', 'youtube', 'x', 'bluesky', 'site'], eigen: [], match: /named\.now|outname\.now/ },
  { id: 'goonfree', naam: 'GoonFree', doel: 'store', landing: 'https://goonfree.app', kanalen: ['reddit', 'x', 'site'], eigen: [], match: /goonfree/ }
]);
// Bewust buiten de ronde (geen distributiedoel): henri (juridisch dossier), domeinnamen (beheer), adsfair (weekupdate pas live na Henkjans ja),
// nexyplatform (activatie in de app; distributie loopt via nexy). Facilitair (clickmind, mailmind, video, campagnes, dashboard, kosten) ook niet.
export const BUITEN = Object.freeze({ henri: 'juridisch dossier', domeinnamen: 'domeinbeheer', adsfair: 'weekupdate gaat pas live na Henkjans ja', sharedby: 'vervallen als eigen product, valt onder keuzehulpen (ervaringen), 2 dec 2026', nexyplatform: 'activatie in de app; distributie via nexy' });

const UITKOMST_VELDEN = ['aanmelding', 'koop', 'store'];
export const bewezenVan = st => UITKOMST_VELDEN.reduce((s, k) => s + N((st.cijfers || {})[k]), 0); // aanmelding, verkoop of store-tik: de poort voor adverteren
export function uitkomstVan(st) {
  const c = st.cijfers || {}; let u = UITKOMST_VELDEN.reduce((s, k) => s + N(c[k]), 0);
  if (!UITKOMST_VELDEN.includes(st.doel?.soort) && ['actie', 'antwoord'].includes(st.doel?.soort)) u += N(c[st.doel.soort]);
  return u;
}
export function hoortBij(st, p) {
  const pr = st.voor?.project || '';
  if (pr === p.id) return true;
  return !!(p.match && (pr === 'overig' || !pr) && p.match.test(String(st.voor?.pagina || '')));
}

// Per project en kanaal de laatste 7 dagen: stukken, kliks, echte mensen, uitkomsten (betaald en onbetaald apart via het kanaal zelf).
export function aggregeer(stukken, nu = Date.now(), dagen = 7) {
  const grens = nu - dagen * DAG, uit = {};
  for (const p of DIST_PROJECTEN) uit[p.id] = { kanalen: {}, stukken: 0, onbetaald: 0, betaald: 0, kliks: 0, echt: 0, uitkomsten: 0, bewezen: 0, gemetenUitkomst: 0, laatsteOnbetaald: null };
  for (const st of stukken || []) {
    const t = Date.parse(st.laatst ? st.laatst + 'T12:00:00Z' : st.t); if (!(t >= grens) || st.status === 'afgewezen' || st.status === 'niet geplaatst') continue;
    for (const p of DIST_PROJECTEN) {
      if (!hoortBij(st, p)) continue;
      const a = uit[p.id], m = st.medium || 'anders', k = a.kanalen[m] || (a.kanalen[m] = { stukken: 0, kliks: 0, echt: 0, uitkomsten: 0, gemeten: 0, betaald: !!st.betaald, kosten: 0 });
      const c = st.cijfers || null;
      k.stukken++; a.stukken++; if (st.betaald) a.betaald++; else { a.onbetaald++; if (!a.laatsteOnbetaald || st.t > a.laatsteOnbetaald) a.laatsteOnbetaald = st.t; }
      // Henkjan 2 dec 2026: per project en kanaal het laatste stuk (post of advertentie) en de laatste reactie erop.
      if (!k.laatste || t > Date.parse(k.laatste.t)) k.laatste = { t: new Date(t).toISOString(), titel: String(st.inhoud?.titel || st.inhoud?.tekst || st.naam || '').replace(/\s+#\S+/g, '').replace(/\s+https?:\/\/\S+/g, '').slice(0, 120), link: volLink(st.url || st.link || st.voor?.pagina || '', p.landing), ad: !!(st.betaald || st.soort === 'advertentie'), c: c ? { vert: N(c.vert), kliks: c.kliks == null ? null : N(c.kliks), inzet: N(c.inzet), echt: N(c.echt), gt: c.t || null } : null };
      if (c) { k.gemeten++; k.kliks += N(c.kliks); k.echt += N(c.echt); k.kosten += N(c.kosten); const u = uitkomstVan(st); k.uitkomsten += u; a.kliks += N(c.kliks); a.echt += N(c.echt); a.uitkomsten += u; a.bewezen += bewezenVan(st); a.gemetenUitkomst++; }
    }
  }
  for (const a of Object.values(uit)) { a.kliks = Math.round(a.kliks); a.echt = Math.round(a.echt); a.uitkomsten = Math.round(a.uitkomsten * 10) / 10; a.bewezen = Math.round(a.bewezen * 10) / 10; }
  for (const a of Object.values(uit)) for (const k of Object.values(a.kanalen)) { k.kliks = Math.round(k.kliks); k.echt = Math.round(k.echt); k.uitkomsten = Math.round(k.uitkomsten * 10) / 10; k.kosten = Math.round(k.kosten * 100) / 100; }
  return uit;
}

// De sterkste getoetste lessen over alle projecten: alleen 'werkt' of 'werkt niet' (Poisson-toets in het geheugen), eerst het echte doel,
// daarna het voorlopige signaal op kliks; sterkte = afstand tot de verwachting in standaardafwijkingen.
export function sterksteLessen(lessen = [], n = 3) {
  const z = l => Math.abs(N(l.uit) - N(l.verwacht)) / Math.sqrt(Math.max(N(l.verwacht), 0.5));
  return (lessen || []).filter(l => l && (l.oordeel === 'werkt' || l.oordeel === 'werkt niet') && N(l.stukken) >= 3)
    .map(l => ({ ...l, z: Math.round(z(l) * 10) / 10 }))
    .sort((a, b) => (!!a.voorlopig - !!b.voorlopig) || b.z - a.z)
    .slice(0, n)
    .map(l => ({ medium: l.medium, doel: l.doel, kenmerk: l.kenmerk, waarde: l.waarde, oordeel: l.oordeel, verschil: l.verschil, uit: l.uit, verwacht: l.verwacht, stukken: l.stukken, wat: l.wat, voorlopig: !!l.voorlopig, z: l.z,
      bron: HOST + '/api/mm?op=briefing&medium=' + l.medium + '&doel=' + l.doel + '&vorm=tekst', geheugen: HOST + '/api/mm/stukken?vorm=tekst' }));
}

const paginaVan = u => { try { const x = new URL(String(u)); return (x.hostname.replace(/^www\./, '') + x.pathname).replace(/\/$/, ''); } catch (e) { return ''; } };
function poortVoor(p, poort = []) {
  const pg = paginaVan(p.landing); // exacte landing (host en pad), niet het hele domein: whichtobuy.best/go is de blanket, niet de chirurgiehulp
  const dicht = (poort || []).filter(x => x.project === p.id || (pg && String(x.pagina || '').startsWith(pg)));
  return dicht.map(x => ({ pagina: x.pagina, kliks: x.kliks, kosten: x.kosten }));
}
const naamVan = x => kort(x?.titel || x?.wat, 160);
export function vindOnO(p, inzet = []) {
  const l = Array.isArray(inzet) ? inzet : [];
  const eigen = l.find(x => /^distributie\b/i.test(naamVan(x)) && !['verwijderd', 'gestopt'].includes(x.status));
  const hergebruik = p.ono ? l.find(x => x.ref === p.ono) : null;
  const x = eigen || hergebruik; if (!x && p.ono) return { ref: p.ono, titel: '', voorspelling: null, status: 'niet in de huidige lijst' };
  if (!x) return null;
  const v = x.verwachting || null;
  return { ref: x.ref, titel: naamVan(x), status: x.status || '', voorspelling: v && v.waarde != null ? { waarde: v.waarde, laag: v.laag, hoog: v.hoog, eenheid: v.eenheid, meetmoment: v.meetmoment } : null };
}

// Pure kern: d = dashboardstand (sturing.rijen), agg = aggregeer(...), stand = paspoort-stand (lessen, poort).
// archief = ids van gearchiveerde projecten (Henkjan 1 dec 2026: archiveren zet alles stil, niets weg): die doen niet mee en staan onder buiten.
export function distributieData({ d = {}, agg = {}, stand = {}, nu = Date.now(), archief = [] } = {}) {
  const rijen = d?.sturing?.rijen || [];
  const arch = new Set(archief);
  const projecten = DIST_PROJECTEN.filter(p => !arch.has(p.id)).map(p => {
    const r = rijen.find(x => x.id === p.id) || (d.projecten || []).find(x => x.id === p.id) || null;
    const a = agg[p.id] || { kanalen: {}, stukken: 0, onbetaald: 0, betaald: 0, kliks: 0, echt: 0, uitkomsten: 0, bewezen: 0, gemetenUitkomst: 0, laatsteOnbetaald: null };
    const doel = r?.doel && typeof r.doel === 'object' ? r.doel : null;
    const poortDicht = poortVoor(p, stand.poort);
    const eigenLevert = p.eigen.length > 0 && a.onbetaald > 0;
    const uitvoerder = p.eigen.length === 0 ? 'distributie-ronde' : eigenLevert ? 'eigen ronde' : 'distributie-ronde (eigen ronde leverde 7 dagen geen onbetaald stuk)';
    const lopend = Object.entries(a.kanalen).filter(([, k]) => k.betaald).map(([m]) => m);
    const ads = p.adsUit ? { mag: false, reden: p.adsUit } : p.eigen.length ? { mag: false, reden: 'Advertenties lopen via de eigen ronde van dit project; deze ronde start er niets naast.' } : poortDicht.length ? { mag: false, reden: 'Uitkomstpoort dicht: ' + poortDicht.map(x => x.pagina + ' (' + x.kliks + ' kliks zonder uitkomst)').join(', ') } : !(a.bewezen > 0) ? { mag: false, reden: 'Geen gemeten aanmelding, verkoop of store-tik in 7 dagen; eerst organisch bewijs.' } : { mag: true, lopend, reden: 'Poort open en ' + a.bewezen + ' gemeten aanmeldingen, verkopen of store-tikken in 7 dagen. Binnen mandaat B, na ?op=stuk&poort=<exacte landing>' + (lopend.length ? ', alleen op een netwerk zonder lopende campagne van dit project (lopend: ' + lopend.join(', ') + '; die horen bij hun bestaande campagnelus)' : '') + '.' };
    const kanalen = Object.entries(a.kanalen).map(([m, k]) => ({ medium: m, ...k, perStuk: k.gemeten ? Math.round(100 * k.uitkomsten / k.gemeten) / 100 : null, kliksPerStuk: k.gemeten ? Math.round(10 * k.kliks / k.gemeten) / 10 : null })).sort((x, y) => y.uitkomsten - x.uitkomsten || y.kliks - x.kliks || y.stukken - x.stukken);
    const besteOnbetaald = kanalen.filter(k => !k.betaald && !['mail', 'site', 'anders'].includes(k.medium) && k.gemeten).sort((x, y) => N(y.perStuk) - N(x.perStuk) || N(y.kliksPerStuk) - N(x.kliksPerStuk))[0];
    return { id: p.id, naam: p.naam, doelsoort: p.doel, landing: p.landing, outcome: doel ? { tekst: kort(doel.tekst, 260), eenheid: doel.eenheid || '', datum: doel.datum || '', versie: doel.versie || '' } : null,
      eigen: p.eigen, eigenLevert, uitvoerder, kanalenPlan: p.kanalen, beste: besteOnbetaald ? besteOnbetaald.medium : p.kanalen[0],
      stukken7: a.stukken, onbetaald7: a.onbetaald, betaald7: a.betaald, kliks7: a.kliks, echt7: a.echt, uitkomsten7: a.uitkomsten, bewezen7: a.bewezen, gemeten7: a.gemetenUitkomst, kanalen,
      poort: poortDicht.length ? 'dicht' : 'open', poortDicht, ads, ono: vindOnO(p, r?.output?.inzet) };
  });
  const buiten = { ...BUITEN }; for (const id of arch) buiten[id] = 'gearchiveerd: alles stil tot Henkjan hem terugzet';
  return { t: new Date(nu).toISOString(), lessen: sterksteLessen(stand.lessen || []), projecten, buiten, geheugen: stand.t || null };
}

export const DRAAIBOEK = [
  'DRAAIBOEK DISTRIBUTIE-RONDE (dagelijks, cloud, alle projecten tegelijk; Henkjan 1 dec 2026: "Ja, zo", "Alle tegelijk", "Ja, binnen grenzen")',
  '1. Lees deze stand. Uitvoerder "eigen ronde": niets maken, alleen nameting en lessen; die ronde blijft eigenaar. Uitvoerder "distributie-ronde": dit project doe jij, in een eigen subagent, alle tegelijk.',
  '2. Per project (subagent): lees de briefing ' + HOST + '/api/mm?op=briefing&medium=<beste kanaal>&project=<id>&doel=<doelsoort>&vorm=tekst en ' + HOST + '/api/mm?op=trend&medium=<kanaal>&vorm=tekst. Hooguit drie lessen toepassen, minstens één ding dat elders werkt en hier nog niet is geprobeerd.',
  '3. Vraag kiezen: https://demandradar-ivory.vercel.app/api/gaps?latest=1 (AI-gaten), https://demandradar-ivory.vercel.app/api/zoekvraag?thema=<thema> (gratis, gecached, nooit refresh, nooit in een lus); hooguit 2 keer /api/check?q= (kost geld). Eén echte vraag die bij het project past en waar de landing het antwoord op heeft. Geen onderwerp twee keer in 14 dagen.',
  '4. Maak 1 native stuk voor het beste kanaal en 1 trend-alternatief (wat daar nu groot is, met https-bron; geen trend verzinnen). Korte link via ' + HOST + '/api/mm?op=distmaak&project=<id>&kanaal=<kanaal>&doelsoort=<doel>&variant=native|trend&trend=<welke>&paar=<id ander>&tekst=<tekst>&wie=distributie-ronde. Paspoort via /api/mm?op=stuk&j=<JSON met medium, project, doel, titel, tekst, variant, paar, familie, voorspelling {bezoek, doel, op}>.',
  '5. Plaatsen via Zernio (accounts_list met profiel van het project, posts_create met account_id; nooit raden bij meerdere accounts) alleen op bestaande eigen projectaccounts die al gekoppeld zijn. Niet op Henkjans persoonlijke LinkedIn of X, geen reacties in groepen, geen DM, geen mail naar mensen. Nieuw account, nieuw publiek of twijfel: voorstel via /api/mm?op=voorstel (Henkjan ziet het eerst).',
  '6. Adverteren alleen waar kolom Adverteren "ja" zegt: eerst ' + HOST + '/api/mm?op=stuk&poort=<exacte landing> (dicht=false vereist). Mandaat B: hoogstens $10 per dag per campagne, $100 per dag per saldo zonder gegarandeerde omzet, testprojecten $20 per dag en 10 dagen. Alleen advertentieteksten die al geplaatst of raak waren; nieuwe advertentieteksten eerst als voorstel. Stopregel bij start vastleggen (bijv. kosten van 2 verwachte uitkomsten zonder uitkomst = stop) en de skill campagnes-henkjan volgen. Achteraf melden: ' + HOST + '/api/mm/dashboard?zet={"zelf":{"project","wat","waarom","terug","link"}}. Nooit Kadoly-ads tot betalen werkt.',
  '7. Nameting: stukken van eerdere rondes op 24u, 72u en D7 bijwerken (/api/mm?op=distzet&id=<id>&imp=&likes=&reacties=&delen=, video via Videomind). Ontbrekende meting blijft onbekend, geen nul.',
  '8. OnO: elke project-OnO staat in de kolom OnO. Rijp meetmoment: evalueer via projectregie (actie output, output.actie evalueer) met bron; geen nieuwe OnO voor dezelfde route. Route twee keer ruim onder voorspelling: geen nieuwe OnO zonder Henkjans ja.',
  '9. Elke dag (Henkjan 1 dec 2026: "Waarom niet iedere dag?"): de drie sterkste getoetste lessen bovenaan deze stand gaan naar alle projecten. Staat een les nog niet als prior in data/stuk-priors.json, zet hem erbij (id dist-<kenmerk>-<waarde>-<medium>, les, media [medium], doelen [doel], kenmerk, waarde, richting meer|minder, bron met de link en datum, sterkte 3 tot 6); keert een bestaande dist-prior om of valt hij weg uit de toets, pas hem aan of haal hem weg. Niets nieuw of veranderd: geen commit (een push is een build). Anders node scripts/rooktest.mjs, commit met bestandsnaam, git pull --rebase --autostash, één push. Zo neemt elke briefing van elk project ze dezelfde dag mee; de subagents van stap 2 passen ze vandaag al toe.',
  '10. Werklog ' + HOST + '/api/mm/handover?log=<per project: kanaal, stukken, link, voorspelling; ads ja/nee met reden; nameting>&wie=distributie-ronde. Eindbericht hooguit 6 regels, geen nullen.',
  '11. KANALENKAART (Henkjan 1 dec 2026: "alle kanalen voor alle projecten inrichten en testen betaald en niet betaald, de totale distributie lerend"): de kaart hierboven bouwt zichzelf bij deze lezing (vers=1 voor een verse meting; hnkjn.me toont hem onder Facilitair > Distributie en per project). Staat een account in data/kanalen.json op geen en bestaat het nu (Zernio accounts_list, health), zet het op account met de handle en koppel het aan het Zernio-profiel van het project; valt een account weg (accounts_get_all_accounts_health: error of needsReconnect), zet het op blok met de reden. Commit alleen bij verandering, samen met stap 9.',
  '12. NAMETEN PER KANAAL PER PROJECT: voor elke cel ingericht-ongetest met een gekoppeld account en een open kanaal-OnO: plaats vandaag 1 native stuk met paspoort, zodat de cel binnen 14 dagen werkt of een gemeten nul heeft. Betaalde testplannen onderaan de kaart: start alleen bij open uitkomstpoort (op=stuk&poort=<landing>), binnen mandaat B, met een bestaande raak-tekst en via de skill campagnes-henkjan; meld met zelf en paspoort (op=stuk&campagne=<net>:<id>&doel=).',
  '13. LERENDE ONO\'S: per project staat "Distributie leert: <project>" en één "Distributie leert: heel hnkjn.me" (project dashboard). Rijp meetmoment: evalueer met de gemeten extra outcome uit toegepaste lessen (kolom lessen nog niet toegepast moet kleiner worden) en tel voor heel hnkjn.me het aantal toegepaste lessen (project x les) per week. De 3 sterkste lessen gaan met per kanaal de projecten die ze nog niet toepassen naar die projecten (subagents van stap 2 passen ze toe).',
  'Grenzen: alles in de cloud, nooit op Henkjans computer. Geen mail naar mensen zonder zijn ja. Geen nieuwe hnkjn.me-pagina. Sleutels nooit in code of URL. Na een fout één nieuwe poging, dan een andere aanpak of overslaan met reden; nooit langer dan 15 minuten op één fout.'
].join('\n');

const kanaalRegel = k => k.medium + ' ' + k.stukken + (k.betaald ? ' (betaald)' : '') + (k.gemeten ? ': ' + k.kliks + ' kliks, ' + k.echt + ' echt, ' + k.uitkomsten + ' uitkomsten' : ': nog niet gemeten');
export function distributieTekst(x) {
  const L = ['DISTRIBUTIE ALLE PROJECTEN (' + x.t.slice(0, 16).replace('T', ' ') + ' UTC; cijfers laatste 7 dagen uit het paspoortgeheugen' + (x.geheugen ? ', geheugenronde ' + x.geheugen.slice(0, 16).replace('T', ' ') : '') + ')', ''];
  L.push('DRIE STERKSTE GETOETSTE LESSEN (gaan elke dag naar alle projecten)');
  if (!x.lessen.length) L.push('- nog geen getoetste les in het geheugen');
  for (const l of x.lessen) L.push('- ' + l.medium + ', doel ' + l.doel + (l.voorlopig ? ' (voorlopig, op kliks)' : '') + ': ' + (l.oordeel === 'werkt' ? 'WERKT ' : 'WERKT NIET ') + l.kenmerk + ' "' + l.waarde + '": ' + (l.verschil >= 0 ? l.verschil + '% meer ' : -l.verschil + '% minder ') + l.wat + ' dan verwacht (' + l.uit + ' tegen ' + l.verwacht + ', ' + l.stukken + ' stukken, z ' + l.z + '). Bron: ' + l.bron);
  L.push('', 'PER PROJECT');
  for (const p of x.projecten) {
    L.push('', '[' + p.id + '] ' + p.naam);
    L.push('  Outcome: ' + (p.outcome ? p.outcome.tekst + (p.outcome.eenheid ? ' (eenheid: ' + p.outcome.eenheid + ')' : '') : 'nog af te spreken'));
    L.push('  Uitvoerder: ' + p.uitvoerder + (p.eigen.length ? ' | eigen ronde: ' + p.eigen.join(', ') : ' | eigen ronde: nee'));
    L.push('  Kanalen (plan): ' + p.kanalenPlan.join(', ') + ' | beste nu: ' + p.beste + ' | doelsoort: ' + p.doelsoort + ' | landing: ' + p.landing);
    L.push('  7 dagen: ' + p.stukken7 + ' stukken (' + p.onbetaald7 + ' onbetaald, ' + p.betaald7 + ' betaald), ' + p.kliks7 + ' kliks, ' + p.echt7 + ' echte mensen, ' + p.uitkomsten7 + ' uitkomsten (waarvan ' + (p.bewezen7 ?? 0) + ' aanmelding, verkoop of store)' + (p.kanalen.length ? ' | ' + p.kanalen.slice(0, 6).map(kanaalRegel).join('; ') : ''));
    L.push('  Uitkomstpoort: ' + p.poort + ' | Adverteren: ' + (p.ads.mag ? 'ja' : 'nee') + ' (' + p.ads.reden + ')');
    L.push('  OnO: ' + (p.ono ? p.ono.ref + (p.ono.titel ? ' ' + p.ono.titel : '') + (p.ono.voorspelling ? ' | voorspelling ' + p.ono.voorspelling.waarde + ' (' + p.ono.voorspelling.laag + '-' + p.ono.voorspelling.hoog + ') ' + p.ono.voorspelling.eenheid + ', meting ' + String(p.ono.voorspelling.meetmoment || '').slice(0, 10) : ' | Voorspelling maken') : 'nog geen distributie-OnO'));
  }
  L.push('', 'BUITEN DE RONDE: ' + Object.entries(x.buiten).map(([k, v]) => k + ' (' + v + ')').join(', ') + '; facilitaire diensten doen geen eigen distributie.');
  if (x.kaartTekst) L.push('', x.kaartTekst.trimEnd());
  L.push('', DRAAIBOEK);
  return L.join('\n') + '\n';
}

// Async ingang voor fn/mm.js: geheugen lezen (gecachet 1 uur, 15 dagen voor de kanalenkaart), dashboardstand meegeven.
// De kanalenkaart (lib/kanalen-kaart.js) wordt hier telkens opgebouwd en bewaard, zodat hnkjn.me hem zonder zware lezing toont.
const CACHE = 'mm:distributie:agg:v3';
export async function leesDistributie(kv, d, { vers = false, nu = Date.now(), P = null } = {}) {
  P = P || await import('./paspoort.js');
  const K = await import('./kanalen-kaart.js');
  const stand = (await P.stand({}).catch(() => null)) || {};
  let agg = vers ? null : await kv.get(CACHE).catch(() => null);
  if (!agg || !agg.t || nu - Date.parse(agg.t) > 3600e3) {
    const stukken = await P.alle({ dagen: 15 });
    agg = { t: new Date(nu).toISOString(), data: aggregeer(stukken, nu, 7), d14: aggregeer(stukken, nu, 14), toepassing: K.lesToepassing(stukken, sterksteLessen(stand.lessen || []), P.KENMERKEN || [], nu) };
    await kv.set(CACHE, agg, { ex: 3 * 3600 }).catch(() => {});
  }
  const archief = [];
  for (const p of DIST_PROJECTEN) { const ps = typeof kv.get === 'function' ? await Promise.resolve(kv.get('mm:dash:' + p.id)).catch(() => null) : null; if (ps && ps.archief) archief.push(p.id); }
  const x = distributieData({ d, agg: agg.data, stand, nu, archief });
  const kanaalUit = (typeof kv.get === 'function' ? await Promise.resolve(kv.get(K.UIT_KEY)).catch(() => null) : null) || {};
  x.kaart = K.bouwKaart({ x, d14: agg.d14 || {}, toepassing: agg.toepassing || {}, nu, uit: kanaalUit });
  x.kaartTekst = K.kaartTekst(x.kaart);
  await kv.set(K.KAART_KEY, x.kaart, { ex: 10 * 86400 }).catch(() => {});
  return x;
}
