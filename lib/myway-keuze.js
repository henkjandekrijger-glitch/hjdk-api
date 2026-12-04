// MyWay keuzechat (taak kkt46y, Henkjan 2 dec 2026: "myway.chat compleet maken als de keuzechat voor alles (keuzehulpen worden MyWay)";
// ontwerp https://claude.ai/artifact/1NMrcaa32ZuY6qYbzbwv8a blok MyWay en De LP).
// Start met vijf pills die stap voor stap versmallen. Elke keuze blijft bovenaan staan (je pad). Elk eindpunt is een echte bestaande pagina:
// een keuzehulp of gap-pagina (keuzehulp.best, whichtobuy.best, curacao.day), een bestaande route van MyWay Direct (bedrijfsverkoop:
// waarde, verkopen, bod, kopers, eigenaren; de oude loopbaanpagina's sturen sinds 17 nov door en zijn dus geen eindpunt) of een vraag aan bedrijven via de verzegelde intake (/<taal>/start). Klanten vinden gaat naar named.now.
// Wat het vaakst gekozen wordt schuift naar voren (tellers in kv mw:kies, fn/sealed.js op=mwtik). NL en EN op browsertaal.
// Live: alleen achter de preview (myway.chat/?op=myway) tot Henkjans ja; MYWAY_LIVE zet ook het blok op de gap-pagina's aan.
// Geen eigen opslag van wat iemand typt: zelf typen zoekt alleen in de boom in de browser.
// Test: node scripts/test-myway-keuze.mjs (elke URL in de boom wordt in de test gecontroleerd op HTTP 200 met --net).
import GAP from '../data/gap-paginas.json' with { type: 'json' };
import AW from '../data/antwoorden.json' with { type: 'json' };
export const MYWAY_LIVE = false;
export const MYWAY_HOME = 'https://myway.chat/?op=myway'; // preview; wordt https://myway.chat/ na Henkjans ja

const KH = 'https://keuzehulp.best/', WT = 'https://whichtobuy.best/', CD = 'https://curacao.day/', SI = 'https://myway.chat/';
// g: keuzehulp (eindpunt met link per taal; een taal zonder link toont het eindpunt niet), v: vraag aan bedrijven, n: tussenstap.
const g = (id, nl, en, unl, uen) => ({ id, l: { nl, en }, u: { nl: unl, en: uen }, t: 'gids' });
const cd = (id, nl, en, pnl, pen) => g(id, nl, en, CD + 'nl/' + pnl, CD + 'en/' + pen);
const si = (id, nl, en, pnl, pen) => ({ ...g(id, nl, en, SI + 'nl/' + pnl, SI + 'en/' + pen), t: 'route' });
const v = (id, nl, en) => ({ id, l: { nl, en }, u: { nl: SI + 'nl/start', en: SI + 'en/start' }, t: 'vraag' });
const n = (id, nl, en, vnl, ven, k) => ({ id, l: { nl, en }, v: { nl: vnl, en: ven }, k });

export const BOOM = n('start', 'Start', 'Start', 'Waar kan ik je mee helpen?', 'What can I help you with?', [
  n('kopen', 'Iets kopen', 'Buy something', 'Wat zoek je?', 'What are you looking for?', [
    n('huis', 'Voor in huis', 'For the home', 'Waarvoor?', 'What for?', [
      n('keuken', 'Keuken', 'Kitchen', 'Wat voor apparaat?', 'Which appliance?', [
        g('airfryer', 'Airfryer', 'Air fryer', KH + 'airfryer', WT + 'best-dual-basket-air-fryers-black-friday-2026'),
        g('koffie', 'Koffiezetapparaat', 'Espresso machine', KH + 'koffiezetapparaat', WT + 'best-espresso-machines-under-500-for-home-2026'),
        g('blender', 'Blender', 'Blender', KH + 'blender', WT + 'best-blenders-for-smoothies-and-soups-under-150-2026'),
        g('vaatwasser', 'Vaatwasser', null, KH + 'vaatwasser', null),
        g('keukenmachine', 'Keukenmachine', 'Stand mixer', KH + 'keukenmachine', WT + 'best-stand-mixers-for-holiday-baking-and-gifts-2026'),
      ]),
      n('schoon', 'Schoonmaken en wassen', 'Cleaning', 'Wat zoek je?', 'What are you looking for?', [
        g('robotstofzuiger', 'Robotstofzuiger', 'Robot vacuum', KH + 'robotstofzuiger', WT + 'best-robot-vacuums-for-black-friday-2026'),
        g('wasmachine', 'Wasmachine', null, KH + 'wasmachine', null),
        g('wasdroger', 'Wasdroger', null, KH + 'wasdroger', null),
        g('steelstofzuiger', null, 'Cordless stick vacuum', null, WT + 'best-cordless-stick-vacuums-for-small-apartments'),
        g('raamrobot', 'Raamrobot', null, KH + 'raamrobot', null),
      ]),
      n('slapen', 'Slapen', 'Sleep', 'Wat zoek je?', 'What are you looking for?', [
        g('matras', 'Matras', 'Mattress', KH + 'matras', WT + 'best-mattresses-for-black-friday-2026'),
        g('dekbed', 'Dekbed', 'Weighted blanket', KH + 'dekbed', WT + 'best-weighted-blankets-for-winter-sleep-2026'),
        g('eldeken', 'Elektrische deken', 'Heated blanket', KH + 'elektrische-deken', WT + 'best-heated-blankets-and-throws-2026'),
        g('kussen', 'Hoofdkussen', null, KH + 'hoofdkussen', null),
      ]),
      n('warm', 'Warm en droog', 'Heat and air', 'Wat zoek je?', 'What are you looking for?', [
        g('kachel', 'Elektrische kachel', 'Space heater', KH + 'elektrische-kachel', WT + 'best-space-heaters-for-small-rooms-and-apartments'),
        g('ontvochtiger', 'Luchtontvochtiger', 'Dehumidifier', KH + 'luchtontvochtiger', WT + 'best-dehumidifiers-for-basements-and-damp-apartments'),
        g('bevochtiger', 'Luchtbevochtiger', 'Humidifier', KH + 'luchtbevochtiger', WT + 'best-humidifiers-for-bedrooms-winter-2026'),
        g('thermostaat', 'Slimme thermostaat', 'Smart thermostat', KH + 'slimme-thermostaat', WT + 'best-smart-thermostats-matter-compatible-for-winter-2026'),
      ]),
    ]),
    n('tech', 'Elektronica', 'Electronics', 'Wat zoek je?', 'What are you looking for?', [
      g('tv', 'Televisie', 'TV', KH + 'tv', WT + 'what-size-tv-should-i-buy-for-my-room-black-friday-2026'),
      g('laptop', 'Laptop', 'Laptop', KH + 'laptop-school', WT + 'best-laptops-for-students-under-700-2026'),
      g('telefoon', 'Telefoon', 'Phone', KH + 'iphone-18', WT + 'best-iphones-to-buy-black-friday-2026-iphone-17-vs-pro-vs-ai'),
      g('powerbank', 'Powerbank', 'Power bank', KH + 'powerbank', WT + 'best-power-banks-for-iphone-17-and-laptops-2026'),
      g('wifi', 'Wifi in huis', 'Home wifi', KH + 'mesh-wifi', WT + 'best-mesh-wifi-for-apartments-under-200-2026'),
      g('soundbar', 'Soundbar', 'Soundbar', KH + 'soundbar', WT + 'best-soundbars-dolby-atmos-under-500-2026'),
    ]),
    n('cadeau', 'Een cadeau', 'A gift', 'Voor wie?', 'Who is it for?', [
      g('partner', 'Partner', 'Partner', KH + 'kerstcadeau-partner', WT + 'best-christmas-gifts-for-wife-or-girlfriend-under-100-2026'),
      g('collega', 'Collega', 'Coworker or gift swap', KH + 'kerstcadeau-collega', WT + 'white-elephant-gifts-under-25-2026'),
      g('kindcadeau', 'Kind', 'Child', KH + 'speelgoed-cadeau', WT + 'best-lego-sets-for-kids-christmas-gifts-by-age-2026'),
      g('opa', 'Opa of oma', 'Grandparents', KH + 'cadeau-opa', WT + 'best-digital-picture-frames-for-grandparents-christmas-2026'),
      g('klein', 'Iets kleins, onder 10 euro', 'Something small, under $50', KH + 'kerstcadeau-onder-10-euro', WT + 'best-black-friday-deals-under-50-stocking-stuffers-2026'),
    ]),
    n('energie', 'Energie en vervoer', 'Energy and getting around', 'Wat zoek je?', 'What are you looking for?', [
      g('thuisbatterij', 'Thuisbatterij', 'Home backup power', KH + 'thuisbatterij', WT + 'best-portable-power-stations-for-home-backup-2026'),
      g('zonnepanelen', 'Zonnepanelen', null, KH + 'zonnepanelen', null),
      g('ebike', 'E-bike', 'E-bike', KH + 'e-bike', WT + 'best-e-bikes-under-1000-commuting-2026'),
      g('eauto', 'Elektrische auto', 'EV charger at home', KH + 'elektrische-auto', WT + 'best-home-ev-chargers-level-2-and-portable-for-electric-cars'),
      g('banden', null, 'Tires', null, WT + 'best-tires-to-buy-online-winter-and-all-season-2026'),
    ]),
    n('kind', 'Baby en kind', 'Baby and kids', 'Wat zoek je?', 'What are you looking for?', [
      g('kinderwagen', 'Kinderwagen', null, KH + 'kinderwagen', null),
      g('babyfoon', 'Babyfoon', null, KH + 'babyfoon', null),
      g('kinderfiets', 'Kinderfiets', null, KH + 'kinderfiets', null),
      g('loopfiets', 'Loopfiets', null, KH + 'loopfiets', null),
      g('tablet', null, 'Tablet for kids', null, WT + 'best-tablets-for-kids-christmas-2026'),
      g('kidswatch', null, 'GPS watch for kids', null, WT + 'best-gps-smartwatches-for-kids-christmas-2026'),
    ]),
    n('curkopen', 'Op Curaçao', 'On Curaçao', 'Wat zoek je?', 'What are you looking for?', [
      cd('curauto', 'Een auto', 'A car', 'auto-kopen', 'buy-a-car'),
      cd('curhuis', 'Een huis', 'A home', 'huis-kopen', 'buy-a-home'),
      cd('curkleding', 'Kleding en schoenen', 'Clothes and shoes', 'kleding-schoenen', 'clothing-stores'),
      cd('curbouw', 'Bouwmarkt', 'Hardware store', 'bouwmarkt', 'hardware-stores'),
      cd('curesim', 'Simkaart of eSIM', 'SIM or eSIM', 'esim-simkaart', 'esim-sim-card'),
    ]),
    v('kopenanders', 'Iets anders: vraag het aan aanbieders', 'Something else: ask sellers'),
  ]),
  n('inhuren', 'Iemand inhuren', 'Hire someone', 'Waarvoor?', 'What for?', [
    n('inhuis', 'In en om het huis', 'In and around the home', 'Wie zoek je?', 'Who are you looking for?', [
      g('schoonmaak', 'Schoonmaakbedrijf', null, KH + 'schoonmaakbedrijf', null),
      g('installateur', 'Installateur zonnepanelen', null, KH + 'zonnepanelen', null),
      g('warmtepomp', 'Installateur warmtepomp', null, KH + 'hybride-warmtepomp', null),
      v('klus', 'Een klusser of vakman', 'A handyman or tradesperson'),
    ]),
    n('zorg', 'Zorg en welzijn', 'Health and care', 'Wie zoek je?', 'Who are you looking for?', [
      g('tandarts', 'Tandarts voor een implantaat', 'Dentist', KH + 'chirurgie/nl/tandimplantaat-kosten', WT + 'dentists-how-to-find-one-with-or-without-insurance'),
      g('massage', null, 'Massage', null, WT + 'massage-near-me-where-to-book-and-how-much-it-costs'),
      cd('curzorg', 'Huisarts op Curaçao', 'Doctor on Curaçao', 'zorg-huisarts', 'healthcare'),
    ]),
    n('leren', 'Leren', 'Learning', 'Wat wil je leren?', 'What do you want to learn?', [
      g('cursus', null, 'An online course', null, WT + 'online-courses-which-platform-to-pick-and-what-it-costs'),
      g('bootcamp', null, 'Coding bootcamp', null, WT + 'coding-bootcamp-which-ones-still-enroll-and-what-they-cost'),
      v('leraar', 'Een leraar of coach', 'A teacher or coach'),
    ]),
    n('curinhuren', 'Op Curaçao', 'On Curaçao', 'Wat zoek je?', 'What are you looking for?', [
      cd('curautohuur', 'Auto huren', 'Car rental', 'auto-huren', 'car-rental'),
      cd('curhuur', 'Huis huren', 'Long-term rental', 'huis-huren', 'long-term-rentals'),
      cd('curexcursie', 'Excursie of tour', 'Tour or excursion', 'excursies', 'tours'),
      cd('curduik', 'Duikschool', 'Dive school', 'duiken', 'diving'),
      cd('curtrouw', 'Trouwen', 'Wedding', 'trouwen', 'weddings'),
      cd('curbedrijven', 'Alle bedrijven', 'All businesses', 'bedrijven', 'businesses'),
    ]),
    v('inhurenanders', 'Iets anders: vraag het aan bedrijven', 'Something else: ask businesses'),
  ]),
  n('advies', 'Advies of een expert', 'Advice or an expert', 'Waarover?', 'What about?', [
    n('geld', 'Geldzaken', 'Money', 'Waarover?', 'What about?', [
      g('verzekering', 'Verzekeringen', null, KH + 'verzekeringen', null),
      g('stroomcontract', 'Energieleverancier', 'Energy supplier in the Netherlands', KH + 'energieleverancier-vergelijken', WT + 'energy-supplier-netherlands-which-contract-to-choose'),
      g('internet', 'Internet en tv', null, KH + 'internet-en-tv-vergelijken', null),
      g('simonly', 'Sim-only', null, KH + 'sim-only', null),
      g('dierverzekering', 'Huisdierenverzekering', null, KH + 'huisdierenverzekering', null),
    ]),
    n('bedrijf', 'Je bedrijf', 'Your business', 'Wat wil je weten?', 'What do you want to know?', [
      si('waarde', 'Wat is mijn bedrijf waard?', 'What is my business worth?', 'wat-is-mijn-bedrijf-waard', 'what-is-my-business-worth'),
      si('verkopen', 'Mijn bedrijf verkopen', 'Sell my business', 'bedrijf-verkopen', 'sell-my-business'),
      si('bod', 'Ik kreeg een bod', 'I received an offer', 'bod-op-mijn-bedrijf', 'offer-for-my-business'),
      si('kopenbedrijf', 'Een bedrijf kopen', 'Buy a business', 'kopers', 'buyers'),
    ]),
    n('curadvies', 'Naar Curaçao', 'Moving to Curaçao', 'Wat wil je weten?', 'What do you want to know?', [
      cd('emigreren', 'Emigreren', 'Moving there', 'emigreren', 'moving-to-curacao'),
      cd('inreis', 'Inreisregels', 'Entry requirements', 'inreisregels', 'entry-requirements'),
      cd('veilig', 'Is het veilig?', 'Is it safe?', 'is-curacao-veilig', 'is-curacao-safe'),
    ]),
    v('adviesanders', 'Iets anders: vraag een expert', 'Something else: ask an expert'),
  ]),
  n('klanten', 'Klanten vinden', 'Find customers', 'Hoe wil je ze vinden?', 'How do you want to reach them?', [
    { id: 'named', l: { nl: 'Genoemd worden in ChatGPT en Google', en: 'Get named in ChatGPT and Google' }, u: { nl: 'https://named.now/nl', en: 'https://named.now/' }, t: 'named' },
    cd('curvermeld', 'Mijn zaak op Curaçao vindbaar', 'My business on Curaçao found', 'bedrijven', 'businesses'),
    si('koperszoek', 'Kopers voor mijn bedrijf', 'Buyers for my company', 'eigenaren', 'owners'),
  ]),
  n('werk', 'Werk of personeel', 'Work or staff', 'Wat zoek je?', 'What are you looking for?', [
    n('werkzoek', 'Ik zoek werk', 'I am looking for work', 'Wat past bij je?', 'What fits you?', [
      v('discreet', 'Discreet overstappen of een nieuwe rol', 'A new role, quietly'),
      cd('curwerk', 'Werk op Curaçao', 'Jobs on Curaçao', 'werk', 'jobs'),
    ]),
    v('personeel', 'Ik zoek personeel', 'I am hiring'),
  ]),
]);

// ---------- helpers ----------
export function knopen(b = BOOM, uit = []) { uit.push(b); (b.k || []).forEach(x => knopen(x, uit)); return uit; }
export const eindpunten = () => knopen().filter(x => x.u);
export const ids = () => new Set(knopen().map(x => x.id));
export function taalVan(req, q) {
  const t = q && q.get && q.get('taal'); if (t === 'nl' || t === 'en') return t;
  const al = String(req?.headers?.['accept-language'] || '').toLowerCase();
  return /^\s*nl|,\s*nl/.test(al) && !/^\s*en/.test(al) ? 'nl' : 'en';
}
// Boom voor één taal: alleen wat in die taal een label (en bij een eindpunt een link) heeft; telling bepaalt de volgorde, "iets anders" blijft achteraan.
export function boomVoor(taal, tel = {}, b = BOOM) {
  if (!b.l[taal] && b.id !== 'start') return null;
  if (b.u) return b.u[taal] ? { id: b.id, l: b.l[taal], u: b.u[taal], t: b.t } : null;
  const k = (b.k || []).map(x => boomVoor(taal, tel, x)).filter(Boolean)
    .map((x, i) => [x, i]).sort((a, c) => (a[0].t === 'vraag') - (c[0].t === 'vraag') || (+tel[c[0].id] || 0) - (+tel[a[0].id] || 0) || a[1] - c[1]).map(x => x[0]);
  return k.length ? { id: b.id, l: b.l[taal], v: b.v[taal], k } : null;
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const TXT = {
  nl: { titel: 'MyWay: kies stap voor stap', desc: 'Iets kopen, iemand inhuren, advies, klanten of werk. Kies stap voor stap en kom uit bij een onafhankelijke keuzehulp of stel je vraag aan bedrijven.', zelf: 'Zelf typen', ph: 'Wat zoek je?', zoek: 'Zoek', geen: 'Daar heb ik nog geen keuzehulp voor. Stel je vraag aan bedrijven:', vind: 'Dit past misschien:', terug: 'Andere opties', opnieuw: 'Opnieuw beginnen', deel: 'Deel dit pad', gedeeld: 'Link gekopieerd', knop: { gids: 'Open de keuzehulp', route: 'Verder', vraag: 'Stel je vraag', named: 'Bekijk je stand' },
    uitleg: { gids: 'Onafhankelijke keuzehulp op {h}: een eerste keus, waarom, en de bronnen.', route: 'Verzegeld en zonder naam. Jij beslist wat je deelt.', vraag: 'Zeg wat je zoekt. MyWay maakt er een verzegelde vraag van en brengt die naar passende bedrijven. Contact pas na twee keer ja.', named: 'Zie bij welke vragen in ChatGPT en Google jouw bedrijf genoemd wordt, en wat ervoor nodig is om het antwoord te zijn.' },
    voet: 'MyWay · keuzehulpen zonder betaalde plaatsing' },
  en: { titel: 'MyWay: choose step by step', desc: 'Buy something, hire someone, get advice, find customers or work. Choose step by step and land on an independent guide, or ask businesses directly.', zelf: 'Type it yourself', ph: 'What are you looking for?', zoek: 'Search', geen: 'I do not have a guide for that yet. Ask businesses directly:', vind: 'This might fit:', terug: 'Other options', opnieuw: 'Start over', deel: 'Share this path', gedeeld: 'Link copied', knop: { gids: 'Open the guide', route: 'Continue', vraag: 'Ask your question', named: 'See where you stand' },
    uitleg: { gids: 'Independent guide on {h}: a first choice, why, and the sources.', route: 'Sealed and without your name. You decide what you share.', vraag: 'Say what you need. MyWay turns it into a sealed request and brings it to businesses that fit. Contact only after two yeses.', named: 'See which questions in ChatGPT and Google name your business, and what it takes to be the answer.' },
    voet: 'MyWay · guides without paid placement' },
};

const CSS = `:root{--bg:#fff;--ink:#000;color-scheme:light dark}@media(prefers-color-scheme:dark){:root{--bg:#000;--ink:#fff}}
*{box-sizing:border-box;min-width:0}html,body{margin:0}body{background:var(--bg);color:var(--ink);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;padding:24px 16px 64px}
main{max-width:560px;margin:0 auto}h1,h2{font-size:24px;line-height:1.2;margin:0 0 16px}p{margin:0 0 12px}a{color:var(--ink)}
.top{display:flex;justify-content:space-between;align-items:center;margin:0 0 32px}.top b{font-size:24px}.top a{text-decoration:none}
.p{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}.pl{font:inherit;font-size:16px;border:1px solid var(--ink);border-radius:999px;padding:10px 16px;min-height:44px;background:var(--bg);color:var(--ink);cursor:pointer;text-align:left;text-decoration:none;display:inline-flex;align-items:center}
.pl.on{background:var(--ink);color:var(--bg)}.pl:focus-visible,.b:focus-visible,.l:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.b{display:block;text-align:center;border-radius:999px;padding:12px;min-height:48px;background:var(--ink);color:var(--bg);font-weight:700;text-decoration:none;border:1px solid var(--ink);font-size:16px;width:100%;cursor:pointer}
.l{display:block;text-align:center;margin:12px auto 0;color:var(--ink);background:none;border:0;font:inherit;text-decoration:underline;cursor:pointer;padding:8px}
.s{border:1px solid var(--ink);border-radius:28px;padding:24px 20px}form{display:flex;gap:8px;margin:16px 0 0}input{flex:1;font:inherit;font-size:16px;border:1px solid var(--ink);border-radius:999px;padding:10px 16px;min-height:44px;background:var(--bg);color:var(--ink)}input::placeholder{color:var(--ink);opacity:1}
form button{font:inherit;font-weight:700;border:1px solid var(--ink);border-radius:999px;padding:10px 16px;background:var(--ink);color:var(--bg);cursor:pointer}
footer{max-width:560px;margin:40px auto 0}[hidden]{display:none!important}`;

// Draait in de browser.
function mwBrowser(B, T, api) {
  var $ = function (i) { return document.getElementById(i); }, pad = [], zelf = false;
  var alle = {}, ouder = {}; (function loop(n, o) { alle[n.id] = n; ouder[n.id] = o; (n.k || []).forEach(function (x) { loop(x, n.id); }); })(B, null);
  function tik(id) { try { var d = JSON.stringify({ id: id }); if (!(navigator.sendBeacon && navigator.sendBeacon(api, new Blob([d], { type: 'application/json' })))) fetch(api, { method: 'POST', headers: { 'content-type': 'application/json' }, body: d, keepalive: true }); } catch (e) {} }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function host(u) { try { return new URL(u).host; } catch (e) { return ''; } }
  function pill(n, aan, fn) { var b = el('button', 'pl' + (aan ? ' on' : ''), n.l); b.type = 'button'; b.onclick = fn; return b; }
  function kies(id) { tik(id); pad.push(id); zelf = false; teken(); }
  function naar(i) { pad = pad.slice(0, i); zelf = false; teken(); }
  function eind(n, s) {
    s.appendChild(el('h2', '', n.l)); s.appendChild(el('p', '', T.uitleg[n.t].replace('{h}', host(n.u))));
    var a = el('a', 'b', T.knop[n.t]); a.href = n.u; if (n.t !== 'route' && n.t !== 'vraag') { a.target = '_blank'; a.rel = 'noopener'; } a.onclick = function () { tik(n.id + ':open'); }; s.appendChild(a);
    var t = el('button', 'l', T.terug); t.type = 'button'; t.onclick = function () { naar(pad.length - 1); }; s.appendChild(t);
    var d = el('button', 'l', T.deel); d.type = 'button'; d.onclick = function () { var u = location.href; if (navigator.share) navigator.share({ url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { d.textContent = T.gedeeld; }); }; s.appendChild(d);
  }
  function teken() {
    try { history.replaceState(null, '', pad.length ? '#p=' + pad.join('.') : location.pathname + location.search); } catch (e) {}
    var s = $('mw'); s.replaceChildren();
    var n = pad.length ? alle[pad[pad.length - 1]] : B;
    if (pad.length) { var w = el('div', 'p'); pad.forEach(function (id, i) { w.appendChild(pill(alle[id], true, function () { naar(i); })); }); s.appendChild(w); }
    if (n.u) return eind(n, s);
    s.appendChild(el(pad.length ? 'p' : 'h1', '', n.v));
    var k = el('div', 'p'); (n.k || []).forEach(function (x) { k.appendChild(pill(x, false, function () { kies(x.id); })); }); s.appendChild(k);
    if (!pad.length) {
      var z = el('button', 'l', T.zelf); z.type = 'button'; z.hidden = zelf; s.appendChild(z);
      var f = el('form'); f.hidden = !zelf; var i = el('input'); i.maxLength = 120; i.placeholder = T.ph; i.setAttribute('aria-label', T.ph); var g = el('button', '', T.zoek); f.appendChild(i); f.appendChild(g); s.appendChild(f);
      var r = el('div'); s.appendChild(r);
      z.onclick = function () { zelf = true; z.hidden = true; f.hidden = false; i.focus(); };
      f.onsubmit = function (e) { e.preventDefault(); zoek(i.value, r); };
    } else { var o = el('button', 'l', T.opnieuw); o.type = 'button'; o.onclick = function () { naar(0); }; s.appendChild(o); }
  }
  function norm(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function pakVan(id) { var p = []; while (id && id !== 'start') { p.unshift(id); id = ouder[id]; } return p; }
  function zoek(q, r) {
    r.replaceChildren(); var w = norm(q).split(' ').filter(function (x) { return x.length > 2; }); if (!w.length) return;
    var hits = Object.keys(alle).map(function (id) { var n = alle[id]; if (!n.u || n.t === 'vraag') return null; var t = ' ' + norm(n.l + ' ' + (ouder[id] ? alle[ouder[id]].l : '') + ' ' + n.u.replace(/[-/.]/g, ' ')) + ' '; var s = w.filter(function (x) { return t.indexOf(x.slice(0, Math.max(4, x.length - 2))) >= 0; }).length; return s ? [s, id] : null; }).filter(Boolean).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 4);
    tik('zelf:' + (hits.length ? 'raak' : 'mis'));
    r.appendChild(el('p', '', hits.length ? T.vind : T.geen)); var p = el('div', 'p');
    (hits.length ? hits.map(function (h) { return alle[h[1]]; }) : [alle.inhurenanders || alle[Object.keys(alle).filter(function (id) { return alle[id].t === 'vraag'; })[0]]]).forEach(function (n) { p.appendChild(pill(n, false, function () { pad = pakVan(n.id); tik(n.id); zelf = false; teken(); })); });
    r.appendChild(p);
  }
  var h = (location.hash.match(/^#p=([\w.]+)/) || [])[1]; if (h) { var ok = h.split('.').every(function (id, i, a) { return alle[id] && (i === 0 ? ouder[id] === 'start' : ouder[id] === a[i - 1]); }); if (ok) pad = h.split('.'); }
  teken();
}

// Onafhankelijke keuzehulpen uit de boom als platte lijst voor de schone MyWay-chat (lib/sealed-ingang-ui.js): [label, ouderlabel + pad, url, id].
export function gidsen(taal) {
  const uit = [];
  (function loop(n, ouder) { if (!n) return; if (n.u && n.t === 'gids') { let pad = ''; try { pad = new URL(n.u).pathname.replace(/[-/._]+/g, ' ').trim(); } catch {} uit.push([n.l, ((ouder && ouder.l) || '') + ' ' + pad, n.u, n.id]); } (n.k || []).forEach(x => loop(x, n)); })(boomVoor(taal), null);
  // De keuzehulpen zijn de LP's (Henkjan 2 dec 2026): ook elke gap-pagina van de eigen markt (data/gap-paginas.json), label = onderwerp, zoeken ook in de vraag.
  // Sinds 3 dec 2026 (Henkjan: "We noemen het alleen geen keuzhulpen meer an gaan ze uitfaseren") wijst elke vraag naar zijn antwoordpagina
  // op myway.chat/<taal>/<slug> (lib/antwoord.js): wie elke AI noemt, MyWay verder, en de claim voor bedrijven.
  const host = { nl: 'keuzehulp.best', en: 'whichtobuy.best', de: 'kaufberater.best' }[taal]; // 4 dec 2026: ook Duits, de chat wees in het Duits nergens heen
  for (const g of (GAP.paginas || [])) if (g.host === host && g.slug) uit.push([g.term || g.vraag, String(g.vraag || '') + ' ' + g.slug.replace(/-/g, ' '), '/' + taal + '/' + g.slug, 'lp']);
  for (const p of (AW.paginas || [])) if (p.taal === taal && p.gids && !p.i) uit.push([p.vraag, p.gids + ' curacao ' + String((((AW.gidsen[p.gids] || {}).onderwerp) || {})[taal] || ''), '/' + p.k, 'lp']);
  return uit;
}
export function mywayPagina(taal, tel = {}, { api = '/?op=mwtik', canon = MYWAY_HOME, noindex = true } = {}) {
  const T = TXT[taal] || TXT.en, b = boomVoor(taal, tel);
  const andere = taal === 'nl' ? 'en' : 'nl';
  return `<!doctype html><html lang="${taal}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(T.titel)}</title><meta name="description" content="${esc(T.desc)}"><meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}"><link rel="canonical" href="${esc(canon)}"><meta name="theme-color" content="#000000"><style>${CSS}</style></head><body>
<main><div class="top"><b>MyWay</b><a href="?op=myway&amp;taal=${andere}" hreflang="${andere}">${andere.toUpperCase()}</a></div>
<section class="s" id="mw" aria-live="polite"><h1>${esc(b.v)}</h1><div class="p">${b.k.map(x => `<a class="pl" href="#p=${x.id}">${esc(x.l)}</a>`).join('')}</div></section></main>
<footer><p>${esc(T.voet)}</p></footer>
<script>(${mwBrowser.toString()})(${JSON.stringify(b).replace(/</g, '\\u003c')},${JSON.stringify(T).replace(/</g, '\\u003c')},${JSON.stringify(api)});</script></body></html>`;
}

// ---------- blok bovenaan een gap-pagina (lib/gappagina.js) ----------
// Twee richtingen (ontwerp, De LP 3): ik zoek <onderwerp> (de pagina zelf) of ik ben een bedrijf en zoek klanten (named.now), plus iets anders (MyWay).
const GB = {
  nl: { v: 'Waarvoor ben je hier?', zoek: t => 'Ik zoek: ' + t, bedrijf: 'Ik ben een bedrijf en zoek klanten', anders: 'Iets anders', named: 'https://named.now/nl', taal: 'nl' },
  us: { v: 'What brings you here?', zoek: t => 'I am looking for: ' + t, bedrijf: 'I am a business looking for customers', anders: 'Something else', named: 'https://named.now/', taal: 'en' },
  de: { v: 'Wofür bist du hier?', zoek: t => 'Ich suche: ' + t, bedrijf: 'Ich bin ein Unternehmen und suche Kunden', anders: 'Etwas anderes', named: 'https://named.now/de', taal: 'en' },
};
export function mywayGapBlok(d, opt = {}) {
  if (!(MYWAY_LIVE || opt.noindex || opt.myway)) return '';
  const T = GB[d.taal] || GB.us, term = d.term || d.vraag;
  const css = '<style>#mw-gap{margin:0 0 24px}#mw-gap .mw-p{display:flex;flex-wrap:wrap;gap:8px}#mw-gap .mw-pl{font:inherit;font-size:16px;background:#fff;color:#000;border:2px solid #000;border-radius:999px;padding:10px 16px;min-height:44px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;text-align:left}#mw-gap .mw-pl.on{background:#000;color:#fff}</style>';
  return css + `<section class="sj-blok" id="mw-gap" aria-label="MyWay"><p class="sj-b">${esc(T.v)}</p><div class="mw-p"><button type="button" class="mw-pl" onclick="this.classList.add('on');var k=document.getElementById('gp-kort')||document.getElementById('sj-keus')||document.getElementById('sj-f');if(k)k.scrollIntoView({behavior:'smooth'})">${esc(T.zoek(term))}</button><a class="mw-pl" href="${esc(T.named)}" rel="noopener">${esc(T.bedrijf)}</a><a class="mw-pl" href="${esc(MYWAY_HOME + '&taal=' + T.taal)}">${esc(T.anders)}</a></div></section>`;
}
