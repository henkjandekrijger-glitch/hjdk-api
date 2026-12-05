// Gap-pagina: één vast sjabloon voor elk bevestigd AI-gat (Henkjan 2 dec 2026, taak t6ekbc: "Gap-pagina als standaard + opschoning keuzehulpen").
// Een AI-gat is bevestigd als Demand Radar geen eerste keus vond (open, generic of unclear, geen misread) en minstens 2 van de 3 andere AI's
// (Perplexity, een GPT-model, Gemini) ook geen eerste keus hebben. Bron: https://demandradar-ivory.vercel.app/api/gaps?latest=1
// Opbouw (vast): de vraag als titel in de echte zoekwoorden, kort antwoord bovenaan (40 tot 60 woorden: eerste keus en waarom),
// keuzepills met de chat van de site, vergelijking met een bron per feit, blok "wat de AI's nu antwoorden" met de meetdatum (eigen meetdata),
// echte vragen als FAQ, bronnen, schema zonder verzonnen ratings (geen AggregateRating of Review), datum bijgewerkt.
// Opmaak en chat komen uit lib/sjabloon.js (SJ_CSS, SJ_JS): geen grijs, 4 lettergroottes, één knopstijl.
// Verversen: elke week bij de Search Console-dagronde (fn/gsc.js op=dag, slot kv kz:gap:week): nieuwe meting uit Demand Radar naar kv kz:gap:meting
// en de opschoonlijst opnieuw (kv kz:gap:opschoon). Tot de weekronde draait staat de momentopname data/gap-meting.json erin.
// Domein volgt de eigenaar (eigenaarHost): gids.kadoly.com (cadeaus, Kadoly), keuzehulp.best / whichtobuy.best / kaufberater.best (per land),
// curacao.day (lokaal Curaçao), outname.now (ranglijsten van bedrijven). Die laatste drie staan in andere repo's: daar volgt het sjabloon later.
// Live op de bestaande adressen pas na Henkjans ja op de opschoonlijst; tot dan alleen als voorbeeld met ?gap=1 (noindex) in fn/wtb.js.
import { kv } from './db.js';
import { SJ_CSS, SJ_JS, SJ_MW_CSS, datumTekst } from './sjabloon.js';
import SNAP from '../data/gap-meting.json' with { type: 'json' };
import PAGINAS from '../data/gap-paginas.json' with { type: 'json' }; // 100+ gap-pagina's met eigen inhoud en bronnen (Henkjan 2 dec 2026: "we moeten minstens 100 gap paginas maken")
import { mywayGapBlok } from './myway-keuze.js'; // MyWay-keuzechat bovenaan (taak kkt46y)

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = x => String(x || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
export const woorden = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;

// ---------- bevestigd en eigenaar ----------
export const bevestigd = g => !!g && ['open', 'generic', 'unclear'].includes(g.level) && ((g.anderen || {}).zonderKeus >= 2);
const HOST_LAND = { NL: 'keuzehulp.best', US: 'whichtobuy.best', DE: 'kaufberater.best' };
export function eigenaarHost(g) {
  const t = norm((g.zoekterm || '') + ' ' + (g.naam || '') + ' ' + (g.cat || ''));
  if (/curacao|curazao|willemstad/.test(t)) return 'curacao.day';
  if (/cadeau|geschenk|gift|advent|kerstpakket|sinterklaas/.test(t)) return 'gids.kadoly.com';
  if (/ranglijst|ranking|beste bedrijf|top bedrijven|best companies/.test(t)) return 'outname.now';
  return HOST_LAND[g.cc] || 'keuzehulp.best';
}
const slugVan = t => norm(t).replace(/\s+/g, '-').slice(0, 60);

// ---------- de gaten met een gebouwde gap-pagina (inhoud uit de beslisgids op dezelfde URL; elk feit met bron) ----------
// kort: 40 tot 60 woorden, eerste keus voorop met het waarom. bron: per keuzeregel de index in de bronnenlijst van de gids.
export const GAP_DEF = {
  'DE:führerschein': { host: 'kaufberater.best', slug: 'fuehrerschein-kosten-2026-theorie-app-fahrschule-ablauf', taal: 'de',
    vraag: 'Führerschein 2026: Kosten, beste Theorie-App und wo anmelden?',
    kort: 'Erste Wahl für die Theorie: Fahren Lernen über deine Fahrschule, weil die App die offiziellen Prüfungsfragen von TÜV und DEKRA lizenziert und 4,7 Sterne bei 82.208 Bewertungen hat. Ohne Fahrschul-Code: ClickClickDrive ab 14,99 Euro für 30 Tage. Klasse B kostet im Schnitt rund 3.400 Euro; vergleiche zwei oder drei Fahrschulen schriftlich.',
    eerste: { naam: 'Fahren Lernen', bron: 5 }, bron: [5, 6, 3, 4] },
  'DE:tagesgeld konto': { host: 'kaufberater.best', slug: 'tagesgeld-vergleich-zinsen-2026-ohne-neukundenbonus', taal: 'de',
    vraag: 'Tagesgeldkonto 2026: welches hat die besten Zinsen ohne Neukundenbonus?',
    kort: 'Erste Wahl ohne Neukundenbonus: Ascory Bank mit 2,75 % unbefristet, weil der Zins nach ein paar Monaten nicht absackt und die gesetzliche Einlagensicherung bis 100.000 Euro gilt. Mit Neukundenzins bietet Chase 4 % für 4 Monate, danach 2,25 %. Auf 10.000 Euro bringt das in einem Jahr 275 gegen 283 Euro.',
    eerste: { naam: 'Ascory Bank', bron: 3 }, bron: [3, 2, 0, 4] },
  'DE:anwalt': { host: 'kaufberater.best', slug: 'anwalt-erstberatung-kosten-online-fachanwalt-beratungshilfe', taal: 'de',
    vraag: 'Anwalt finden: was kostet die Erstberatung und wo bekomme ich sie?',
    kort: 'Erste Wahl für eine schnelle Einschätzung: advocado, weil die Ersteinschätzung durch einen Partner-Anwalt immer kostenlos ist und danach ein Festpreis folgt. Für einen Fachanwalt vor Ort: anwaltauskunft.de vom Deutschen Anwaltverein. Ein erstes Beratungsgespräch kostet Verbraucher ohne Vereinbarung höchstens 190 Euro plus Mehrwertsteuer (§ 34 RVG).',
    eerste: { naam: 'advocado', bron: 0 }, bron: [0, 5, 3, 4, 6] },
  'DE:reinigungen': { host: 'kaufberater.best', slug: 'reinigung-hemd-preis-textilreinigung-in-der-naehe', taal: 'de',
    vraag: 'Reinigung in der Nähe: was kostet ein Hemd und wo ist es am günstigsten?',
    kort: 'Erste Wahl: eine Textilreinigung in deiner Nähe mit offener Preisliste, weil du den Preis vorher kennst und eine Quittung bekommst. In vier Preislisten von 2026 kostet ein Hemd gewaschen und gebügelt 2,95 bis 6 Euro, ein zweiteiliger Anzug 16,70 bis 30 Euro. Am günstigsten war Textilpflege Schlender mit 2,95 Euro.',
    eerste: { naam: 'Textilpflege Schlender', bron: 0 }, bron: [0, 0, 6, 5] },
};

// ---------- gap-pagina's met eigen inhoud (data/gap-paginas.json) ----------
// Elke pagina: vraag, kort antwoord (eerste keus en waarom), vergelijking met bron per feit, FAQ, bronnen en de eigen AI-meting.
// Nieuw adres op het eigen domein; noindex tot Henkjans ja (live:true per pagina), daarna index en sitemap.
export const GAP_PAGINAS = PAGINAS;
export function gapPagina(host, slug) { const d = (PAGINAS.paginas || []).find(p => p.host === host && p.slug === String(slug || '').replace(/^\/+|\/+$/g, '')); return d || null; }
// Meten per Todayin-editie (taak usk58f, lib/todayin-gevonden.js): bezoek tg-pv-<editie>, door naar de editie tg-clk-<editie>-editie (data-sj="editie"),
// binnen vanuit de editie tg-in-<editie> (alleen met utm_source=todayin; script in gapHtml).
export function gapPaginaHtml(d, extra = {}) { const e = editieVan(d); return gapHtml(d, Object.assign({ noindex: !d.live, mw: !!extra.mw }, e ? { meet: { hitPage: 'tg-pv-' + e.id, hitClk: 'tg-clk-' + e.id }, todayin: e.id } : {})); }

// ---------- Todayin x Gevonden (Henkjan 2 dec 2026: "Kijk ook naar todayin ... maak een combinatie met GEVONDEN. Dit moet gaan samen werken") ----------
// Elke gap-pagina hoort bij de Todayin-editie over hetzelfde onderwerp of dezelfde stad; de pagina linkt naar die editie,
// de editie linkt naar de pagina (redactie: lib/todayin-redactieregie.js). Lezersvragen uit de Todayin-modal gaan naar Demand Radar en worden zo nieuwe gaten.
const EDITIES = [
  { id: 'curacao', naam: 'Curaçao Day', re: /curacao|curazao|willemstad/, url: t => 'https://curacao.day/' + (t === 'us' ? 'en' : t) },
  { id: 'rotterdam', naam: 'Rotterdam Today', re: /rotterdam/, talen: ['nl'], url: () => 'https://todayin.email/rotterdam' },
  { id: 'energie', naam: 'Energie en Jij', re: /energie|stroom|batterij|zonnepane|warmtepomp|laadpaal|benzine|tank|elektri(sche|citeit) auto/, talen: ['nl'], url: () => 'https://todayin.email/energie' },
  { id: 'youandai', naam: 'You and AI', re: /\bai\b|chatgpt|copilot|notebook ?lm|notebook nlm|ki |kunstmatige/, url: t => 'https://youandai.now/' + (t === 'us' ? 'en' : t) },
  { id: 'wam', naam: 'We Are Many', re: /opzeg|incasso|klacht|kuendig|kündig|inkasso|refund|complaint/, url: () => 'https://wearemany.now/nl' },
];
export function editieVan(d) {
  const t = ' ' + norm((d.id || '') + ' ' + (d.term || '') + ' ' + (d.vraag || '')) + ' ';
  const e = EDITIES.find(x => (!x.talen || x.talen.includes(d.taal)) && x.re.test(t)); return e ? { id: e.id, naam: e.naam, url: e.url(d.taal) } : null;
}

// ---------- meting ----------
export async function meting() { try { const m = await kv.get('kz:gap:meting'); if (m && Array.isArray(m.items) && m.items.length) return m; } catch (e) {} return SNAP; }
const AI_NAAM = m => /perplexity/i.test(m) ? 'Perplexity' : /openai|gpt/i.test(m) ? 'ChatGPT (' + String(m).split('/').pop() + ')' : /gemini|google/i.test(m) ? 'Gemini (' + String(m).split('/').pop() + ')' : m;

// Nieuwe meting uit Demand Radar (openbaar); bewaart alleen de niet-genomen gaten, zelfde vorm als data/gap-meting.json.
export async function haalMeting(haal = fetch) {
  const r = await haal('https://demandradar-ivory.vercel.app/api/gaps?latest=1', { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('Demand Radar ' + r.status);
  const d = await r.json(); const items = (d.items || []).filter(x => x && !['taken', 'misread'].includes(x.level)).map(x => { const o = x.others || {};
    return { id: x.id, cc: x.cc, zoekterm: x.keyword, naam: x.name, cat: x.cat, level: x.level, volume: x.last, gevraagd: x.askedDay, vraag: x.q, claude: { pick: x.pick || null, namen: (x.names || []).slice(0, 8) }, guide: x.guide || null,
      anderen: { dag: o.day, gevraagd: o.asked, zonderKeus: o.noPick, modellen: (o.models || []).map(m => ({ model: m.model, pick: m.pick || null, namen: (m.names || []).slice(0, 5) })) } }; });
  if (!items.length) throw new Error('Demand Radar gaf geen gaten');
  return { bron: 'Demand Radar /api/gaps?latest=1', gelezen: new Date().toISOString().slice(0, 10), dag: d.day, items };
}

// Alle bevestigde gaten met hun eigenaar en gap-URL (bestaande pagina eerst, anders het geplande adres).
// Bestaande beslisgidsen op een AI-gat die Demand Radar (nog) niet als guide kent (skill keuzehulp-bouw, sectie 2).
const BESTAAND = { 'US:hotel near me': 'https://whichtobuy.best/where-to-book-a-hotel-near-me-tonight-or-this-weekend', 'US:massage near me': 'https://whichtobuy.best/massage-near-me-where-to-book-and-how-much-it-costs', 'US:dentists': 'https://whichtobuy.best/dentists-how-to-find-one-with-or-without-insurance' };
export function gatenLijst(m) {
  return (m.items || []).filter(bevestigd).map(g => { const def = GAP_DEF[g.id]; if (!g.guide && BESTAAND[g.id]) g = Object.assign({}, g, { guide: BESTAAND[g.id] });
    const url = def ? 'https://' + def.host + '/' + def.slug : g.guide || 'https://' + eigenaarHost(g) + '/' + slugVan(g.zoekterm);
    return { id: g.id, cc: g.cc, zoekterm: g.zoekterm, volume: g.volume, eigenaar: def ? def.host : g.guide ? new URL(g.guide).host : eigenaarHost(g), url, gebouwd: !!def, bestaat: !!(def || g.guide), anderenZonderKeus: (g.anderen || {}).zonderKeus + ' van ' + (g.anderen || {}).gevraagd }; })
    .sort((a, b) => (b.volume || 0) - (a.volume || 0));
}

// ---------- teksten ----------
const GT = {
  de: { lang: 'de', home: ['Alle Ratgeber', '/'], bij: 'Aktualisiert', geen: 'keine bezahlte Platzierung', kortKop: 'Kurze Antwort', open: 'Ansehen bei', pv: 'Was suchst du gerade?', ph: 'Frag etwas zu', verg: 'Vergleich: jede Angabe mit Quelle', kol: ['Deine Situation', 'Erste Wahl', 'Fakt', 'Quelle'], ai: 'Was KI-Assistenten heute antworten', aiNoot: (d, q) => `Eigene Messung am ${d} mit der Kauffrage „${q}“. Gleiche Frage an jeden Assistenten, Antwort unverändert gelesen.`, aiKol: ['Assistent', 'Erste Wahl', 'Genannt'], geenKeus: 'keine', allemaal: n => `Keiner der ${n} Assistenten nennt eine erste Wahl. Diese Seite schon, mit Quelle.`, faq: 'Häufige Fragen', bronnen: 'Quellen', voet: 'Kein Geld von den genannten Anbietern, keine Provision.', over: ['Über uns', '/about'], stuur: 'Senden', denk: 'Ich schaue…', wat: 'Was meinst du genau? Schreib deine Situation, dann wähle ich.', ook: 'Siehe auch', editie: 'Mehr dazu aus unserer Redaktion' },
  us: { lang: 'en', home: ['All guides', '/'], bij: 'Updated', geen: 'no paid placement', kortKop: 'Short answer', open: 'See at', pv: 'What are you looking for?', ph: 'Ask about', verg: 'Comparison: every fact with its source', kol: ['Your situation', 'First choice', 'Fact', 'Source'], ai: 'What AI assistants answer today', aiNoot: (d, q) => `Our own measurement on ${d} with the buying question "${q}". Same question to every assistant, answer read as given.`, aiKol: ['Assistant', 'First choice', 'Named'], geenKeus: 'none', allemaal: n => `None of the ${n} assistants names a first choice. This page does, with a source.`, faq: 'Questions people ask', bronnen: 'Sources', voet: 'No money from the providers named, no commission.', over: ['About', '/about'], stuur: 'Send', denk: 'Checking…', wat: 'What do you mean exactly? Type your situation and I will pick one.', ook: 'See also', editie: 'More on this from our newsroom' },
  nl: { lang: 'nl', home: ['Alle keuzehulpen', '/keuzehulp'], bij: 'Bijgewerkt', geen: 'geen betaalde plaatsing', kortKop: 'Kort antwoord', open: 'Bekijk bij', pv: 'Wat zoek je?', ph: 'Typ je vraag over', verg: 'Vergelijking: elk feit met bron', kol: ['Jouw situatie', 'Eerste keus', 'Feit', 'Bron'], ai: "Wat AI-assistenten nu antwoorden", aiNoot: (d, q) => `Eigen meting op ${d} met de koopvraag "${q}". Dezelfde vraag aan elke assistent, antwoord gelezen zoals gegeven.`, aiKol: ['Assistent', 'Eerste keus', 'Genoemd'], geenKeus: 'geen', allemaal: n => `Geen van de ${n} assistenten noemt een eerste keus. Deze pagina wel, met bron.`, faq: 'Veelgestelde vragen', bronnen: 'Bronnen', voet: 'Geen geld van de genoemde aanbieders, geen provisie.', over: ['Over ons', '/keuzehulp/over'], stuur: 'Stuur', denk: 'Even kijken…', wat: 'Wat bedoel je precies? Typ je situatie, dan kies ik.', ook: 'Bekijk ook', editie: 'Meer hierover van onze redactie' },
};

// ---------- gap-data uit een beslisgids (lib/kb-dienst.js, lib/wtb-dienst.js) ----------
export function gapVanGids(id, gids, m) {
  const def = GAP_DEF[id]; if (!def || !gids) return null; const g = (m.items || []).find(x => x.id === id) || null;
  const src = (gids.sources || []).map(s => ({ t: s[0], u: s[1] })); const bron = i => src[i] || null;
  const rows = (gids.picks || []).map((p, i) => ({ situatie: p[0], keus: p[1], feit: p[2], bron: bron((def.bron || [])[i]) })).filter(r => r.bron);
  const e = bron(def.eerste.bron);
  const q0 = (gids.questions || [])[0] || {};
  return { id, taal: def.taal, host: def.host, slug: def.slug, term: gids.term, vraag: def.vraag, kort: def.kort, eerste: { naam: def.eerste.naam, url: e && e.u, bron: e && e.t },
    pillVraag: q0.q, pills: (q0.options || []).map(o => o.label).slice(0, 3), rows, faq: (gids.faq || []).slice(0, 6), bronnen: src,
    desc: gids.metaDesc, bijgewerkt: [gids.updatedAt || gids.publishAt, m.gelezen].filter(Boolean).sort().pop(), meting: g, metingDag: (g && g.anderen && g.anderen.dag) || (g && g.gevraagd) || m.dag };
}

// ---------- blok "Wat de AI's nu zeggen" (datum per AI uit Demand Radar; taak piyogr 3 dec 2026) ----------
// Claude is gemeten op de dag van Demand Radar (gevraagd), de andere drie op anderen.dag. Elke rij toont zijn eigen meetdatum.
const AIB = { nl: { kop: "Wat de AI's nu zeggen", kol: ['Assistent', 'Gemeten op', 'Eerste keus', 'Genoemd'], noot: q => `Eigen meting met de koopvraag "${q}": dezelfde vraag aan elke assistent, antwoord gelezen zoals gegeven.` },
  us: { kop: 'What the AIs say now', kol: ['Assistant', 'Measured on', 'First choice', 'Named'], noot: q => `Our own measurement with the buying question "${q}": same question to every assistant, answer read as given.` },
  de: { kop: 'Was die KIs jetzt sagen', kol: ['Assistent', 'Gemessen am', 'Erste Wahl', 'Genannt'], noot: q => `Eigene Messung mit der Kauffrage „${q}“: gleiche Frage an jeden Assistenten, Antwort unverändert gelesen.` } };
export function aiRijenVan(g) {
  if (!g) return []; const a = g.anderen || {};
  return [{ ai: (g.claude && g.claude.model) || 'Claude (Sonnet)', dag: (g.claude && g.claude.dag) || g.gevraagd || a.dag || null, pick: g.claude && g.claude.pick, namen: (g.claude && g.claude.namen) || [] }]
    .concat((a.modellen || []).map(x => ({ ai: AI_NAAM(x.model), dag: x.dag || a.dag || null, pick: x.pick, namen: x.namen || [] })));
}
export function aiBlok(g, taal) {
  const rijen = aiRijenVan(g); if (!rijen.length) return ''; const T = GT[taal] || GT.nl, A = AIB[taal] || AIB.nl, dt = x => x ? datumTekst(taal, x) : '';
  const zonder = rijen.filter(r => !r.pick).length;
  return `<section id="gp-ai"><h2>${esc(A.kop)}</h2><p class="sj-k">${esc(A.noot(g.vraag || g.zoekterm || ''))}</p><table class="gp-ai"><tr>${A.kol.map(k => `<th>${esc(k)}</th>`).join('')}</tr>${rijen.map(r => `<tr><td class="sj-b">${esc(r.ai)}</td><td>${esc(dt(r.dag))}</td><td>${esc(r.pick || T.geenKeus)}</td><td>${esc(r.namen.slice(0, 5).join(', '))}</td></tr>`).join('')}</table>${zonder === rijen.length ? `<p class="sj-b" style="margin-top:12px">${esc(T.allemaal(rijen.length))}</p>` : ''}</section>`;
}

// ---------- uitvoering van de opschoonlijst (Henkjan 2 dec 2026: "NU realiseren", taak piyogr) ----------
// Bevroren momentopname in kv kz:gap:uitgevoerd (gemaakt met /api/gsc?op=gapuitvoer, terug met &terug=1): welke adressen gap-pagina zijn,
// welke 301 naar een gap-pagina gaan en welke op noindex staan (de 410-kandidaten: niet weg, 410 pas na 90 dagen echte data).
// De wekelijkse opschoonlijst verandert deze uitvoering niet stilzwijgend; een nieuwe uitvoering is een nieuwe gapuitvoer.
// 3 dec 2026: een gedeeld woord is geen gelijkwaardige zoekintentie. Deze zes concrete fouten
// zijn gecontroleerd tegen de oorspronkelijke paginatitel en de live bestemming. Behoud de bron-URL.
// Filter ook de al opgeslagen uitvoering, zodat een oude KV-momentopname de fouten niet herintroduceert.
const ONJUISTE_301 = {
  kz: {
    'iphone-kiezen': 'https://keuzehulp.best/iphone-18',
    'kookboekstandaard': 'https://keuzehulp.best/kookboek',
    'cadeau-voor-iemand-met-een-nieuwe-iphone': 'https://keuzehulp.best/iphone-18',
    'black-friday-koffiemachine-volautomaat-kiezen': 'https://keuzehulp.best/black-friday-keukenapparaten',
    'black-friday-stofzuiger-kiezen-huisdieren': 'https://keuzehulp.best/black-friday-keukenapparaten'
  },
  us: {
    'best-massage-guns-for-christmas-gifts-under-150-2026': 'https://whichtobuy.best/massage-near-me-where-to-book-and-how-much-it-costs'
  }
};
const verkeerde301 = (site, slug, naar) => !!naar && (ONJUISTE_301[site] || {})[slug] === naar;
function corrigeerRedirects(U) {
  if (!U) return U;
  const r301 = Object.fromEntries(Object.entries(U.r301 || {}).map(([site, rs]) =>
    [site, Object.fromEntries(Object.entries(rs || {}).filter(([slug, naar]) => !verkeerde301(site, slug, naar)))]));
  const n = Object.values(r301).reduce((a, rs) => a + Object.keys(rs).length, 0);
  return { ...U, r301, telling: { ...(U.telling || {}), '301': n } };
}
let UC = null;
export async function uitvoering() { if (UC && Date.now() - UC.t < 300000) return UC.v; let v = null; try { v = await kv.get('kz:gap:uitgevoerd'); } catch (e) {} UC = { t: Date.now(), v: corrigeerRedirects(v) }; return UC.v; }
export function maakUitvoering(L) {
  const SITE = { 'keuzehulp.best': 'kz', 'whichtobuy.best': 'us', 'kaufberater.best': 'de' };
  const slugVanUrl = u => { try { return new URL(u).pathname.replace(/^\//, '').replace(/\/$/, ''); } catch { return ''; } };
  const gaten = (L.gaten || []).filter(g => g.bestaat && SITE[g.eigenaar || (() => { try { return new URL(g.url).host; } catch { return ''; } })()]).map(g => ({ id: g.id, cc: g.cc, zoekterm: g.zoekterm, url: g.url, site: SITE[new URL(g.url).host], slug: slugVanUrl(g.url), via: g.via || null }));
  const nieuw = (L.gaten || []).filter(g => !g.bestaat).map(g => ({ id: g.id, zoekterm: g.zoekterm, url: g.url }));
  const r301 = {}, noindex = {}; let n301 = 0, nNo = 0;
  for (const s of L.sites || []) { r301[s.site] = {}; noindex[s.site] = {};
    for (const r of s.rijen || []) { const sl = slugVanUrl(r.url); if (!sl) continue;
      if (r.besluit === '301' && r.naar) { r301[s.site][sl] = r.naar; n301++; } else if (r.besluit === '410') { noindex[s.site][sl] = 1; nNo++; } } }
  return corrigeerRedirects({ at: new Date().toISOString(), lijst: L.at, metingDag: L.metingDag, gaten, nieuw, r301, noindex, telling: { gap: gaten.length, nieuw: nieuw.length, '301': n301, noindex: nNo } });
}
// Besluit voor één pagina: { gap } | { code: 301, naar } | { noindex: true } | null. Betaald verkeer (zone, clickid, utm ...) krijgt nooit een 301.
const BETAALD = ['zone', 'zoneid', 'clickid', 'cid', 'src', 'mmc', 'utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid', 'subid'];
export async function besluitVoor(site, slug, params) {
  const U = await uitvoering(); if (!U) return null;
  const gat = (U.gaten || []).find(g => g.site === site && g.slug === slug); if (gat) return { gap: gat };
  const naar = ((U.r301 || {})[site] || {})[slug]; if (naar && !(params && BETAALD.some(k => params.has(k)))) return { code: 301, naar };
  // seizoenspagina's (kerst, advent, cadeau, black friday ...) blijven tijdens hun seizoen in de index: les 16 nov 2026 (lib/kwaliteit.js seizoen, proef seizoen-niet-dun-1116)
  if ((((U.noindex || {})[site] || {})[slug] || naar) && !(await import('./kwaliteit.js')).seizoen()({ slug })) return { noindex: true };
  return null;
}
export const noindexHtml = h => String(h).replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,follow">');
// Gap-blokken in een bestaande sjabloonpagina (lib/sjabloon.js): MyWay-keuze bovenaan, "Wat de AI's nu zeggen" vóór de FAQ (anders vóór het einde).
// De pagina houdt zijn eigen antwoord, producten, chat en meting; het ervaringen-blok komt erbij via sbIn (lib/sharedby-terug.js).
export async function gapIn(html, gat, taal) {
  if (!gat) return html; const m = await meting(); return gapInMet(html, gat, taal, (m.items || []).find(x => x.id === gat.id) || null);
}
// Zelfde, synchroon met de meting al opgehaald (voor een res.send-omhulsel rond pagina's met een eigen handler, zoals dienstgidsen); nooit twee keer.
export function gapInMet(html, gat, taal, g) {
  if (!gat || typeof html !== 'string' || html.indexOf('<main') < 0 || html.indexOf('id="mw-gap"') >= 0) return html;
  const d = { taal, term: (g && g.zoekterm) || gat.zoekterm, vraag: gat.zoekterm };
  let h = String(html).replace('</head>', `<meta name="gap-id" content="${esc(gat.id)}"><style>.gp-ai td{font-size:16px}</style></head>`);
  h = h.replace(/<main\b[^>]*>/, m0 => m0 + mywayGapBlok(d, { myway: true }));
  const ai = aiBlok(g, taal); if (ai) { const T = SJ_FAQ[taal] || SJ_FAQ.nl; const i = h.indexOf('<h2>' + T + '</h2>'); h = i > 0 ? h.slice(0, i) + ai + h.slice(i) : h.replace('</main>', ai + '</main>'); }
  return h;
}
// Omhulsel rond res.send voor pagina's met een eigen handler (kz, keuze-tools dienstgids en energie, verzekeringen): gap-blokken of noindex.
export async function gapOmhulsel(req, res, site, slug, taal, params) {
  try { if (!slug || req.method !== 'GET' || typeof res.send !== 'function' || res.__gapOm) return; const GB = await besluitVoor(site, slug, params); if (!GB || !(GB.gap || GB.noindex)) return;
    const g = GB.gap ? ((await meting()).items || []).find(x => x.id === GB.gap.id) || null : null; const send1 = res.send.bind(res); res.__gapOm = 1;
    if (GB.noindex) res.setHeader('x-robots-tag', 'noindex');
    res.send = b => { if (typeof b === 'string' && b.indexOf('<html') >= 0) { if (GB.gap) b = gapInMet(b, GB.gap, taal, g); if (GB.noindex) b = noindexHtml(b); } return send1(b); };
  } catch (e) {}
}
const SJ_FAQ = { nl: 'Veelgestelde vragen', us: 'Questions people ask', de: 'Häufige Fragen' };

// ---------- render ----------
// Rustige opmaak (Henkjan 2 dec 2026: "Een grote zooi . Maak vele malen cleaner en in hnkjn.me look . Een minimaal aantal variabelen ux werkt echt het best ."):
// één kolom, twee lettermaten (24 kop, 16 rest), alleen #000 en #fff, dunne zwarte lijnen, vet voor hiërarchie, geen kaarten of afgeronde blokken; alleen knop, pills en vraagveld zijn rond.
const GX = {
  nl: { per: 'Per assistent', noemt: 'noemt', gemeten: 'gemeten', een: a => a + ' noemt geen eerste keus. Deze pagina wel, met bron.', bedrijf: ['Bedrijf in deze branche? Zo word je zelf genoemd', 'https://named.now/nl'] },
  us: { per: 'By assistant', noemt: 'names', gemeten: 'measured', een: a => a + ' names no first choice. This page does, with a source.', bedrijf: ['Business in this field? Get named yourself', 'https://named.now/'] },
  de: { per: 'Je Assistent', noemt: 'nennt', gemeten: 'gemessen', een: a => a + ' nennt keine erste Wahl. Diese Seite schon, mit Quelle.', bedrijf: ['Unternehmen in dieser Branche? So wirst du selbst genannt', 'https://named.now/de'] } };
const RUST_CSS = ':root{--z:#000;--l:#000}body{color:#000}a{color:#000}header.sj{border-bottom:1px solid #000;padding:14px 20px}header.sj .logo,header.sj nav a,.sj-k,main.sj th,footer.sj,.gp-bron a{font-size:16px}main.sj{padding-top:24px}main.sj h1{font-size:24px;line-height:1.25;margin:0 0 8px}main.sj h2{font-size:16px;font-weight:700;margin:32px 0 0;padding-top:16px;border-top:1px solid #000}.gp-sub{margin:0 0 24px}.gp-kort{margin:0}.sj-knop{margin-top:16px}.gp-r{padding:12px 0;border-bottom:1px solid #000}.gp-r:last-child{border-bottom:0}.gp-r p{margin:0}main.sj details{border-bottom:1px solid #000}main.sj details:last-of-type{border-bottom:0}.gp-ai{margin:12px 0 0}.gp-ai details{border:0;padding:8px 0 0}.gp-ai li{margin:6px 0}.gp-lijn{display:block;padding:16px 0 0;text-decoration:none;font-weight:700}.gp-lijn::after{content:" →"}main.sj ul{list-style:none;padding:0}main.sj ul li{margin:8px 0}footer.sj{border-top:1px solid #000}.sj-volg:empty{display:none}.sj-ik{border-radius:18px}';
// relatie en relatieVoet (5 dec 2026): bij een pagina waarop een klant van ons staat, vervangen ze 'geen betaalde plaatsing' en de voetregel, zodat de band altijd zichtbaar is.
export function gapHtml(d, opt = {}) {
  const T = GT[d.taal] || GT.nl, X = GX[d.taal] || GX.nl, url = 'https://' + d.host + '/' + d.slug, dt = x => datumTekst(d.taal, x);
  const g = d.meting; const aiRijen = aiRijenVan(g);
  const zonder = aiRijen.filter(r => !r.pick).length;
  const kortW = woorden(d.kort);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: d.vraag, description: d.desc || d.kort, inLanguage: T.lang, mainEntityOfPage: url, dateModified: d.bijgewerkt, author: { '@type': 'Organization', name: d.host }, publisher: { '@type': 'Organization', name: d.host }, citation: (d.bronnen || []).map(b => b.u) },
    { '@type': 'FAQPage', mainEntity: (d.faq || []).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } ] };
  const cfg = { taal: d.taal === 'us' ? 'us' : d.taal, slug: d.slug, term: d.term, pv: d.pillVraag || '', prods: d.eerste && d.eerste.url ? [{ n: d.eerste.naam, u: d.eerste.url }] : [], t: { bekijk: T.open + ' ' + (d.eerste && d.eerste.naam || ''), volg: '', adv: '', advOk: '', mailPh: '', ok: '', fout: '', wat: T.wat, denk: T.denk, ook: T.ook, vw: {} }, meet: opt.meet || {} };
  const css = SJ_CSS + RUST_CSS;
  const ai = aiRijen.length ? (() => {
    const dag = aiRijen.map(r => r.dag).filter(Boolean).sort().pop();
    const kop = zonder === aiRijen.length ? (aiRijen.length === 1 ? X.een(aiRijen[0].ai) : T.allemaal(aiRijen.length)) : aiRijen.filter(r => r.pick).map(r => r.ai + ': ' + r.pick).join(' · ');
    return `<h2>${esc(T.ai)}</h2><div class="gp-ai" id="gp-ai"><p>${esc(kop)}${dag ? ` (${esc(X.gemeten)} ${esc(dt(dag))})` : ''}</p><details><summary>${esc(X.per)}</summary><ul>${aiRijen.map(r => `<li><b>${esc(r.ai)}</b>: ${esc(r.pick || T.geenKeus)}${r.namen.length ? ` · ${esc(X.noemt)} ${esc(r.namen.slice(0, 5).join(', '))}` : ''}</li>`).join('')}</ul><p>${esc(T.aiNoot(dt(dag), g.vraag || g.zoekterm || d.term))}</p></details></div>`;
  })() : '';
  const e = editieVan(d);
  // MyWay-opmaak (Henkjan 5 dec 2026: "alle keuzehulpen vandaag omzetten naar deze paginas met my way chat erboven als centrale ingang"):
  // vraag als ballon (h1), antwoord van MyWay met de eerste keus, pills en vraagveld (zelfde chat en meting), dan vergelijking, AI-meting, vragen en bronnen.
  if (opt.mw) {
    const M = { nl: ['Vraag MyWay over', 'Verder vragen in MyWay →', 'nl'], us: ['Ask MyWay about', 'Keep asking in MyWay →', 'en'], de: ['Frag MyWay zu', 'Weiter fragen in MyWay →', 'de'] }[d.taal] || ['Ask MyWay about', 'Keep asking in MyWay →', 'en'];
    const utm = 'utm_source=' + encodeURIComponent(d.host) + '&utm_medium=keuzehulp&utm_campaign=' + encodeURIComponent(d.slug || '');
    const k = String(d.kort || ''), ki = k.search(/[.!?](\s|$)/), kortH = ki > 0 && ki < k.length - 1 ? '<b>' + esc(k.slice(0, ki + 1)) + '</b>' + esc(k.slice(ki + 1)) : '<b>' + esc(k) + '</b>';
    const css = SJ_MW_CSS + '.gp-r{padding:14px 0;border-bottom:1px solid var(--z)}.gp-r p{margin:0}#gp-verg{border-top:1px solid var(--z)}.gp-lijn{display:block;font-weight:700;margin:16px 0 0}.gp-ai details{border-top:1px solid var(--z)}';
    return `<!doctype html><html lang="${T.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.vraag.slice(0, 70))}</title><meta name="description" content="${esc(String(d.desc || d.kort).slice(0, 155))}"><meta name="robots" content="${opt.noindex ? 'noindex,follow' : 'index,follow,max-snippet:-1'}"><link rel="canonical" href="${esc(url)}"><meta name="gap-id" content="${esc(d.id)}"><meta name="gap-kort-woorden" content="${kortW}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${css}</style></head><body>
<header class="mwk"><a class="merk" href="https://myway.chat/${M[2]}?${esc(utm)}">MyWay</a><a class="pill" href="${esc(T.home[1])}">${esc(T.home[0])}</a></header>
<main class="sj"><section class="chat"><div class="jij"><h1>${esc(d.vraag)}</h1></div><div class="mw"><div class="wie">MyWay</div><p id="gp-kort">${kortH}</p>${d.eerste && d.eerste.url ? `<a class="sj-knop" href="${esc(d.eerste.url)}" rel="nofollow noopener" target="_blank" data-sj="keus">${esc(T.open)} ${esc(d.eerste.naam)}</a>` : ''}</div>
${d.pillVraag ? `<p class="pv">${esc(d.pillVraag)}</p>` : ''}${(d.pills || []).length ? `<div class="sj-pills">${d.pills.map(p => `<button type="button" class="sj-pill">${esc(p)}</button>`).join('')}</div>` : ''}<form class="sj-vraag" id="sj-f"><input name="q" maxlength="300" autocomplete="off" placeholder="${esc(M[0] + ' ' + d.term)}" aria-label="${esc(M[0] + ' ' + d.term)}"><button aria-label="${esc(T.stuur)}">→</button></form><div id="sj-gesprek" aria-live="polite"></div>
<p class="naar"><a href="${esc('https://myway.chat/?op=myway&vraag=' + encodeURIComponent(d.vraag) + '&' + utm)}">${esc(M[1])}</a></p></section>
<p class="bij">${esc(T.bij)} ${esc(dt(d.bijgewerkt))} · ${esc(d.relatie || T.geen)}</p>
<h2>${esc(T.verg)}</h2><div id="gp-verg">${(d.rows || []).map(r => `<div class="gp-r"><p><b>${esc(r.situatie)}</b> → ${esc(r.keus)}</p><p>${esc(r.feit)} · <a class="gp-bron" href="${esc(r.bron.u)}" rel="nofollow noopener" target="_blank">${esc(String(r.bron.t).split(':')[0])}</a></p></div>`).join('')}</div>
${(d.faq || []).length ? `<h2>${esc(T.faq)}</h2>${d.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}` : ''}
<h2>${esc(T.bronnen)}</h2><ul>${(d.bronnen || []).map(b => `<li><a href="${esc(b.u)}" rel="nofollow noopener" target="_blank">${esc(b.t)}</a></li>`).join('')}</ul>
${e ? `<a class="gp-lijn" id="gp-editie" href="${esc(e.url + (e.url.includes('?') ? '&' : '?') + 'utm_source=gevonden&utm_medium=gap&utm_campaign=' + e.id + '&utm_content=' + encodeURIComponent(String(d.slug || '').slice(0, 60)))}" data-sj="editie">${esc(T.editie)}: ${esc(e.naam)}</a>` : ''}
${ai ? ai.replace(/^<h2>([\s\S]*?)<\/h2>/, '<details class="gp-dicht"><summary>$1</summary>') + '</details>' : ''}
<a class="gp-lijn" href="${esc(X.bedrijf[1])}" data-sj="bedrijf" rel="noopener">${esc(X.bedrijf[0])}</a>
</main><footer class="sj">${esc(d.host)} · ${esc(d.relatieVoet || T.voet)} · <a href="${esc(T.over[1])}">${esc(T.over[0])}</a></footer>
<script>window.__SJ=${JSON.stringify(cfg).replace(/</g, '\\u003c')};${SJ_JS}</script>${opt.todayin ? `<script>try{if(/[?&]utm_source=todayin\\b/.test(location.search))navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[['tg-in-${esc(opt.todayin)}',1]]})],{type:'text/plain'}))}catch(x){}</script>` : ''}</body></html>`;
  }
  return `<!doctype html><html lang="${T.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.vraag.slice(0, 70))}</title><meta name="description" content="${esc(String(d.desc || d.kort).slice(0, 155))}"><meta name="robots" content="${opt.noindex ? 'noindex,follow' : 'index,follow,max-snippet:-1'}"><link rel="canonical" href="${esc(url)}"><meta name="gap-id" content="${esc(d.id)}"><meta name="gap-kort-woorden" content="${kortW}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${css}</style></head><body>
<header class="sj"><a class="logo" href="${esc(T.home[1])}">${esc(d.host)}</a><nav><a href="${esc(T.home[1])}">${esc(T.home[0])}</a></nav></header>
<main class="sj">
<h1>${esc(d.vraag)}</h1><p class="gp-sub">${esc(T.bij)} ${esc(dt(d.bijgewerkt))} · ${esc(d.relatie || T.geen)}</p>
<div id="gp-kort"><p class="gp-kort">${esc(d.kort)}</p>${d.eerste && d.eerste.url ? `<a class="sj-knop" href="${esc(d.eerste.url)}" rel="nofollow noopener" target="_blank" data-sj="keus">${esc(T.open)} ${esc(d.eerste.naam)}</a>` : ''}</div>
<h2>${esc(d.pillVraag || T.pv)}</h2>${(d.pills || []).length ? `<div class="sj-pills">${d.pills.map(p => `<button type="button" class="sj-pill">${esc(p)}</button>`).join('')}</div>` : ''}<form class="sj-vraag" id="sj-f"><input name="q" maxlength="300" autocomplete="off" placeholder="${esc(T.ph + ' ' + d.term)}" aria-label="${esc(T.ph + ' ' + d.term)}"><button aria-label="${esc(T.stuur)}">↑</button></form><div id="sj-gesprek" aria-live="polite"></div>
<h2>${esc(T.verg)}</h2><div id="gp-verg">${(d.rows || []).map(r => `<div class="gp-r"><p><b>${esc(r.situatie)}</b> → ${esc(r.keus)}</p><p>${esc(r.feit)} · <a class="gp-bron" href="${esc(r.bron.u)}" rel="nofollow noopener" target="_blank">${esc(String(r.bron.t).split(':')[0])}</a></p></div>`).join('')}</div>
${ai}
${(d.faq || []).length ? `<h2>${esc(T.faq)}</h2>${d.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}` : ''}
<h2>${esc(T.bronnen)}</h2><ul>${(d.bronnen || []).map(b => `<li><a href="${esc(b.u)}" rel="nofollow noopener" target="_blank">${esc(b.t)}</a></li>`).join('')}</ul>
${e ? `<a class="gp-lijn" id="gp-editie" href="${esc(e.url + (e.url.includes('?') ? '&' : '?') + 'utm_source=gevonden&utm_medium=gap&utm_campaign=' + e.id + '&utm_content=' + encodeURIComponent(String(d.slug || '').slice(0, 60)))}" data-sj="editie">${esc(T.editie)}: ${esc(e.naam)}</a>` : ''}
<a class="gp-lijn" href="${esc(X.bedrijf[1])}" data-sj="bedrijf" rel="noopener">${esc(X.bedrijf[0])}</a>
</main><footer class="sj">${esc(d.host)} · ${esc(d.relatieVoet || T.voet)} · <a href="${esc(T.over[1])}">${esc(T.over[0])}</a></footer>
<script>window.__SJ=${JSON.stringify(cfg).replace(/</g, '\\u003c')};${SJ_JS}</script>${opt.todayin ? `<script>try{if(/[?&]utm_source=todayin\\b/.test(location.search))navigator.sendBeacon('/api/hjdk/stats/hits',new Blob([JSON.stringify({hits:[['tg-in-${esc(opt.todayin)}',1]]})],{type:'text/plain'}))}catch(x){}</script>` : ''}</body></html>`;
}

// ---------- opschoonlijst ----------
// Per bestaande keuzehulppagina: vertoningen 90 dagen (Search Console-paginatotalen), backlinks en AI-citatie (onbekend tenzij gemeten, nooit 0 verzinnen).
// Besluit: wordt de gap-pagina zelf (ombouwen op dezelfde URL) / vertoningen = behouden en ombouwen / 0 vertoningen en onderwerp past bij een gat = 301 naar de gap-pagina / anders 410.
// Er wordt niets uitgevoerd: dit is de lijst voor Henkjan.
const STOP = new Set(['near', 'me', 'kosten', 'kaufen', 'kopen', 'best', 'beste', 'the', 'for', 'and', 'de', 'het', 'een', 'der', 'die', 'das', 'und', 'im', 'in', 'en', '2026', '2027']);
const kern = t => norm(t).split(' ').filter(w => w.length >= 4 && !STOP.has(w));
export function pastBijGat(it, gaten) {
  const tekst = ' ' + norm(it.slug + ' ' + (it.term || '') + ' ' + (it.title || '')) + ' ';
  return gaten.find(g => { const w = kern(g.zoekterm); if (!w.length) return false; return w.every(x => tekst.includes(' ' + x)); }) || null;
}
export function opschoonSite(id, host, its, rs, gaten, opt = {}) {
  const cc = { kz: 'NL', us: 'US', de: 'DE' }[id]; const hierGaten = gaten.filter(g => g.cc === cc);
  const pad = u => { try { return new URL(u).pathname.replace(/^\/(keuzehulp\/)?/, '').replace(/\/$/, ''); } catch { return ''; } };
  const P = {}; let gemeten = Array.isArray(rs); (rs || []).forEach(r => { const s = pad(r.page); const x = P[s] || (P[s] = { imp: 0, clicks: 0 }); x.imp += r.imp; x.clicks += r.clicks; });
  const dun = (opt.dun || {});
  // gat zonder eigen pagina op deze site: de best gevonden bestaande pagina over dat onderwerp wordt de gap-pagina (zelfde URL), nooit een 301 naar een adres dat nog niet bestaat
  for (const g of hierGaten) { if (g.bestaat || g.eigenaar !== host) continue;
    const kand = its.filter(it => it.slug && !it.slug.includes('/') && !dun[it.slug] && pastBijGat(it, [g])).sort((a, b) => ((P[b.slug] || {}).imp || 0) - ((P[a.slug] || {}).imp || 0))[0];
    if (kand) { g.url = 'https://' + host + '/' + kand.slug; g.bestaat = true; g.via = 'bestaande pagina'; } }
  const gapUrls = new Set(gaten.map(g => g.url));
  const rijen = [];
  for (const it of its) { const s = it.slug; if (!s || s.includes('/') || /curacao|curazao/.test(s) || it.tool) continue;
    const url = 'https://' + host + '/' + s; const imp = gemeten ? (P[s] || {}).imp || 0 : null, kliks = gemeten ? (P[s] || {}).clicks || 0 : null;
    const ai = (opt.cited || {})[url]; const back = (opt.backlinks || {})[url];
    let besluit, naar = null, waarom;
    const gat = pastBijGat(it, hierGaten);
    if (gapUrls.has(url)) { besluit = 'gap'; waarom = 'is de gap-pagina van "' + (gaten.find(g => g.url === url) || {}).zoekterm + '": ombouwen naar het sjabloon op dezelfde URL'; }
    else if (dun[s]) { besluit = 'al'; waarom = 'al opgeschoond (' + (dun[s].reden || '') + (dun[s].naar ? ' naar ' + dun[s].naar : '') + ')'; }
    else if (imp == null) { besluit = 'meten'; waarom = 'Search Console niet bereikbaar: eerst meten'; }
    else if (imp > 0 || back > 0 || ai) { besluit = 'behouden'; waarom = imp > 0 ? imp + ' vertoningen in 90 dagen' : back > 0 ? back + ' backlinks' : 'AI noemt deze pagina'; }
    else if (gat && gat.bestaat && gat.url !== url && verkeerde301(id, s, gat.url)) { besluit = 'meten'; waarom = 'Verschillende zoekintentie: bron-URL behouden en eerst meten'; }
    else if (gat && gat.bestaat && gat.url !== url) { besluit = '301'; naar = gat.url; waarom = '0 vertoningen in 90 dagen, onderwerp past bij het gat "' + gat.zoekterm + '"'; }
    else { besluit = '410'; waarom = '0 vertoningen in 90 dagen, geen passend gat'; }
    rijen.push({ url, titel: it.title || it.h1 || s, imp, kliks, backlinks: back == null ? 'onbekend' : back, aiCitatie: ai == null ? 'onbekend' : ai ? 'ja' : 'nee', besluit, naar, waarom });
  }
  const telling = rijen.reduce((t, r) => (t[r.besluit] = (t[r.besluit] || 0) + 1, t), {});
  return { site: id, host, gemeten, paginas: rijen.length, telling, rijen: rijen.sort((a, b) => ORDE.indexOf(a.besluit) - ORDE.indexOf(b.besluit) || (b.imp || 0) - (a.imp || 0)) };
}
const ORDE = ['gap', 'behouden', '301', '410', 'al', 'meten'];
const LABEL = { gap: 'Wordt gap-pagina (zelfde URL)', behouden: 'Behouden en ombouwen', '301': 'Doorsturen naar gap-pagina', '410': 'Later weg (nu noindex)', al: 'Al opgeschoond', meten: 'Eerst meten' };
// 410 pas na 90 dagen volledige meting (Henkjan 3 dec 2026, ja op de lijst, taak t6ekbc): vanaf de eerste dag met Search Console-data plus 90 dagen,
// en alleen als backlinks en AI-citatie per pagina gemeten zijn. Geen code voert 410 uit; dit is de datum waarop het besluit op tafel mag.
export function weghalenVanaf(s) { const v = s && s.dekking && s.dekking.vanaf; if (!v) return null; const d = new Date(v + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 90); return d.toISOString().slice(0, 10); }

export function opschoonHtml(L, U) {
  const sites = (L && L.sites) || []; const tot = {}; sites.forEach(s => Object.entries(s.telling || {}).forEach(([k, v]) => tot[k] = (tot[k] || 0) + v));
  const gaten = (L && L.gaten) || []; const nieuwe = (PAGINAS.paginas || []);
  const ut = U && U.telling ? U.telling : null;
  const stand = ut ? `Uitgevoerd ${esc(String(U.at || '').slice(0, 10))}: ${ut.gap || 0} gap-pagina's op hun bestaande adres, ${ut['301'] || 0} doorgestuurd (301), ${ut.noindex || 0} op noindex en uit de sitemap. Niets weggehaald.` : 'Er is nog niets uitgevoerd.';
  const nieuwBlok = nieuwe.length ? `<h2>Nieuwe gap-pagina's (${nieuwe.length})</h2><p class="sj-k">${nieuwe.filter(p => p.live).length} in Google, ${nieuwe.filter(p => !p.live).length} nog op noindex: bereikbaar en klaar, maar Google neemt ze pas op na je ja.</p><table><tr><th>Site</th><th>Vraag</th><th>Zoekvolume per maand</th><th>In Google</th></tr>${nieuwe.slice().sort((a, b) => (a.host > b.host ? 1 : a.host < b.host ? -1 : (b.volume || 0) - (a.volume || 0))).map(p => `<tr><td>${esc(p.host)}</td><td><a href="https://${esc(p.host)}/${esc(p.slug)}" target="_blank" rel="noopener">${esc(p.vraag || p.term || p.slug)}</a></td><td class="p">${p.volume ? esc(Number(p.volume).toLocaleString('nl-NL')) : 'onbekend'}</td><td>${p.live ? 'ja' : 'nee (noindex)'}</td></tr>`).join('')}</table>` : '';
  const css = SJ_CSS + 'main.sj{max-width:1100px}main.sj td,main.sj th{font-size:16px}main.sj td.k{font-size:13px}.sam{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0}.sam div{border:1px solid var(--z);border-radius:12px;padding:10px 14px}';
  const rij = r => `<tr><td><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url.replace(/^https:\/\//, ''))}</a></td><td class="p">${r.imp == null ? 'onbekend' : r.imp}</td><td>${esc(r.backlinks)}</td><td>${esc(r.aiCitatie)}</td><td class="sj-b">${esc(LABEL[r.besluit])}${r.naar ? `<br><a href="${esc(r.naar)}" target="_blank" rel="noopener">${esc(r.naar.replace(/^https:\/\//, ''))}</a>` : ''}</td><td class="k">${esc(r.waarom)}</td></tr>`;
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Opschoonlijst keuzehulpen</title><style>${css}</style></head><body><main class="sj">
<h1>Opschoonlijst keuzehulpen</h1><p class="sj-k">Gemaakt ${esc(L && L.at ? String(L.at).slice(0, 16).replace('T', ' ') + ' UTC' : 'onbekend')} · Search Console 90 dagen · AI-gaten uit Demand Radar (${esc(L && L.metingDag || '')})</p>
<div class="sj-blok"><p class="sj-b">Stand</p><p>${stand}</p><p>Pagina's met vertoningen blijven en krijgen het vaste gap-sjabloon op hetzelfde adres. Pagina's zonder vertoningen waarvan het onderwerp bij een AI-gat past, sturen door naar de gap-pagina. De rest gaat pas weg (410) na 90 dagen volledige meting en als backlinks en AI-citatie per pagina bekend zijn; tot dan staan ze op noindex en uit de sitemap. Backlinks en AI-citatie zijn nog niet gemeten en staan daarom als onbekend.</p>
<div class="sam">${ORDE.filter(k => tot[k]).map(k => `<div><span class="sj-b">${tot[k]}</span> ${esc(LABEL[k])}</div>`).join('')}</div></div>
<h2>Bevestigde AI-gaten (${gaten.length})</h2><table><tr><th>Land</th><th>Zoekterm</th><th>Zoekvolume per maand</th><th>Andere AI's zonder keus</th><th>Gap-pagina</th></tr>${gaten.map(g => `<tr><td>${esc(g.cc)}</td><td class="sj-b">${esc(g.zoekterm)}</td><td class="p">${esc(Number(g.volume || 0).toLocaleString('nl-NL'))}</td><td>${esc(g.anderenZonderKeus)}</td><td><a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.url.replace(/^https:\/\//, ''))}</a>${g.gebouwd ? ' · <a href="' + esc(g.url) + '?gap=1" target="_blank" rel="noopener">voorbeeld sjabloon</a>' : g.bestaat ? '' : nieuwe.some(p => 'https://' + p.host + '/' + p.slug === g.url) ? ' (gebouwd, nog noindex)' : ' (nog te bouwen, ' + esc(g.eigenaar) + ')'}</td></tr>`).join('')}</table>
${nieuwBlok}
${sites.map(s => `<h2>${esc(s.host)}: ${s.paginas} pagina's</h2><p class="sj-k">${ORDE.filter(k => (s.telling || {})[k]).map(k => s.telling[k] + ' ' + LABEL[k].toLowerCase()).join(' · ')}${s.fout ? ' · fout: ' + esc(s.fout) : ''}</p>${s.dekking ? `<p class="${s.dekking.dagenMetData < 60 ? 'sj-b' : 'sj-k'}">Search Console gaf vertoningen op ${s.dekking.dagenMetData} van de 90 dagen${s.dekking.vanaf ? ' (eerste dag met vertoningen ' + esc(s.dekking.vanaf) + ')' : ''}.${s.dekking.dagenMetData < 60 ? ' Let op: 0 vertoningen zegt hier weinig over de tijd daarvoor.' : ''}${weghalenVanaf(s) ? ' Weghalen (410) kan op zijn vroegst ' + esc(weghalenVanaf(s)) + '.' : ' Weghalen (410) kan pas als er een eerste dag met vertoningen is plus 90 dagen.'}</p>` : ''}${(s.rijen || []).length ? `<table><tr><th>Pagina</th><th>Vertoningen 90 d</th><th>Backlinks</th><th>AI-citatie</th><th>Besluit</th><th>Waarom</th></tr>${s.rijen.map(rij).join('')}</table>` : ''}`).join('')}
</main></body></html>`;
}
