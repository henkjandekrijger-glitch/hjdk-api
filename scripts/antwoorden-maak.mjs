// Maakt data/antwoorden.json: de lijst antwoordpagina's op myway.chat/<taal>/<slug> (Henkjan 3 dec 2026).
// Bronnen: de curacao.day-gidsen (data/cur/*.json, vragen uit llmVragen, bedrijven met bronnen) en de 102 vraagpagina's (data/gap-paginas.json).
// Draai opnieuw na een nieuwe gids of vraag: node scripts/antwoorden-maak.mjs
import fs from 'node:fs';

const GSLUG = { vluchten: ['vliegen', 'flights'], hotels: ['hotel-resort', 'hotels-resorts'], allinclusive: ['all-inclusive', 'all-inclusive-resorts'], autohuur: ['auto-huren', 'car-rental'],
  excursies: ['excursies', 'tours'], stranden: ['stranden', 'beaches'], 'stranden-locals': ['stranden-voor-locals', 'beaches-for-locals'], duiken: ['duiken', 'diving'], vakantiehuis: ['vakantiehuis', 'vacation-rentals'],
  esim: ['esim-simkaart', 'esim-sim-card'], restaurants: ['restaurants', 'restaurants'], uitgaan: ['uitgaan', 'nightlife'], duikplekken: ['duikplekken', 'dive-sites'], natuur: ['natuur', 'nature'],
  watersport: ['watersport', 'watersports'], kunst: ['kunst', 'art'], kleding: ['kleding-schoenen', 'clothing-stores'], fastfood: ['fastfood', 'fast-food'], bouwmarkt: ['bouwmarkt', 'hardware-stores'],
  pizza: ['pizza', 'pizza'], evenementen: ['evenementen', 'events'], kinderen: ['kinderen', 'kids'], nieuws: ['nieuws-media', 'news-media'], trouwen: ['trouwen', 'weddings'], werk: ['werk', 'jobs'],
  zorg: ['zorg-huisarts', 'healthcare'], huiskopen: ['huis-kopen', 'buy-a-home'], huishuren: ['huis-huren', 'long-term-rentals'], emigreren: ['emigreren', 'moving-to-curacao'],
  internet: ['internet-mobiel', 'internet-mobile'], autokopen: ['auto-kopen', 'buy-a-car'] };
// Waar Todayin het antwoord is (plekken, evenementen, cultuur, nieuws), niet een bedrijf (Henkjan 3 dec 2026: "de LP is dan TODAY in ipv een bedrijf").
const TODAYIN = new Set(['evenementen', 'kunst', 'nieuws', 'stranden', 'stranden-locals', 'duikplekken', 'natuur']);
const slugify = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  .split('-').filter(Boolean).slice(0, 12).join('-').slice(0, 80).replace(/-+$/, '');
const feit = (x, t) => { const f = (x.feiten || [])[0]; return f ? (f[t] || f.en || '') : ''; };

const gidsen = {}, paginas = [], gezien = new Set();
const voeg = p => { let k = p.k, n = 2; while (gezien.has(k)) k = p.k + '-' + n++; gezien.add(k); p.k = k; paginas.push(p); };
for (const f of fs.readdirSync('data/cur').sort()) {
  const id = f.replace(/\.json$/, ''); if (!GSLUG[id]) continue;
  const d = JSON.parse(fs.readFileSync('data/cur/' + f, 'utf8')); if (!d.items || !d.items.length || !d.llmVragen) continue;
  gidsen[id] = { slug: { nl: GSLUG[id][0], en: GSLUG[id][1] }, onderwerp: d.onderwerp || null, todayin: TODAYIN.has(id),
    bedrijven: d.items.map(x => ({ id: x.id, naam: x.naam, url: x.url || null, plaats: x.plaats || '', feit: { nl: feit(x, 'nl'), en: feit(x, 'en') } })) };
  for (const taal of ['nl', 'en']) (d.llmVragen[taal] || []).forEach((vraag, i) => voeg({ k: taal + '/' + slugify(vraag), taal, soort: TODAYIN.has(id) ? 'todayin' : 'lokaal', gids: id, i, vraag }));
}
const GAP = JSON.parse(fs.readFileSync('data/gap-paginas.json', 'utf8'));
for (const p of GAP.paginas) { const taal = p.taal === 'us' ? 'en' : p.taal; if (['nl', 'en', 'de'].includes(taal)) voeg({ k: taal + '/' + p.slug, taal, soort: 'product', gap: p.id, vraag: p.vraag }); }
fs.writeFileSync('data/antwoorden.json', JSON.stringify({ gemaakt: new Date().toISOString().slice(0, 10), gidsen, paginas }));
const tel = {}; paginas.forEach(p => tel[p.soort + ':' + p.taal] = (tel[p.soort + ':' + p.taal] || 0) + 1);
console.log(paginas.length, 'pagina\'s', tel, Object.keys(gidsen).length, 'gidsen', Math.round(fs.statSync('data/antwoorden.json').size / 1024) + ' KiB');
