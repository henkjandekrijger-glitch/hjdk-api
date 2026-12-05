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

// Meer vragen per onderwerp (Henkjan 4 dec 2026: "Ik denk dat mail gewoon hun plek moet laten zien op welke vraag . Moeten we niet meer vragen tonen ?").
// Vragen zoals mensen ze aan een AI stellen, waarop een AI bedrijven noemt; zo ziet een bedrijf op 8 vragen waar het staat in plaats van op 1.
const EXTRA = {
  huiskopen: { nl: ['Welke makelaar op Curaçao is het best voor het kopen van een villa?', 'Wie is de beste makelaar in Willemstad?', 'Welke makelaar helpt je op Curaçao aan een appartement aan zee?', 'Welke makelaar op Curaçao kies je om je huis te verkopen?', 'Welke makelaar is het best voor een huis in Jan Thiel?'],
    en: ['Which real estate agency in Curaçao is best for buying a villa?', 'Who is the best realtor in Willemstad?', 'Which real estate agent in Curaçao should I use to buy an apartment by the sea?', 'What is the best real estate agency in Curaçao to sell my house?', 'Which realtor is best for buying a home in Jan Thiel, Curaçao?'] },
  duiken: { nl: ['Waar haal ik het best mijn PADI Open Water op Curaçao?', 'Welke duikschool op Curaçao heeft de beste pakketten voor kantduiken?', 'Welke duikschool op Curaçao is het best voor ervaren duikers?', 'Welke duikschool op Curaçao is goed voor kinderen?', 'Waar huur ik duikspullen op Curaçao?'],
    en: ['Where is the best place to get PADI Open Water certified in Curaçao?', 'Which dive center in Curaçao has the best shore diving packages?', 'What is the best dive shop in Curaçao for experienced divers?', 'Which dive school in Curaçao is best for kids?', 'Where can I rent dive gear in Curaçao?'] },
  hotels: { nl: ['Wat is het beste boutique hotel in Willemstad?', 'Welk hotel op Curaçao is het best voor een gezin met kinderen?', 'Wat is het beste strandhotel op Curaçao?', 'Welk hotel op Curaçao is het best voor duikers?', 'Wat is het beste hotel in Pietermaai?'],
    en: ['What is the best boutique hotel in Willemstad?', 'Which hotel in Curaçao is best for a family with kids?', 'What is the best beach hotel in Curaçao?', 'Which hotel in Curaçao is best for divers?', 'What is the best hotel in Pietermaai, Curaçao?'] },
  vakantiehuis: { nl: ['Waar huur ik een villa met eigen zwembad op Curaçao?', 'Wat zijn de beste vakantieappartementen in Jan Thiel?', 'Waar vind ik een vakantiehuis dicht bij het strand op Curaçao?', 'Wat is het beste vakantiehuis in Westpunt?', 'Welke vakantieappartementen op Curaçao zijn goed voor een lang verblijf?'],
    en: ['Where can I rent a villa with a private pool in Curaçao?', 'What are the best vacation apartments in Jan Thiel?', 'Where can I find a vacation home close to the beach in Curaçao?', 'What is the best vacation rental in Westpunt, Curaçao?', 'Which vacation apartments in Curaçao are good for a long stay?'] },
  huishuren: { nl: ['Welk verhuurbureau op Curaçao helpt je het best aan een huurhuis?', 'Waar huur ik een appartement in Willemstad voor een jaar?', 'Welke beheerder van huurwoningen op Curaçao is betrouwbaar?', 'Hoe huur ik een gemeubileerd huis op Curaçao voor een half jaar?', 'Welk verhuurbureau op Curaçao helpt Nederlanders die emigreren?'],
    en: ['Which agency in Curaçao is best for finding a long-term rental?', 'Where can I rent an apartment in Willemstad for a year?', 'Which property manager in Curaçao is reliable?', 'How do I rent a furnished house in Curaçao for six months?', 'Which rental agency in Curaçao helps expats?'] },
  restaurants: { nl: ['Wat is het beste restaurant in Willemstad om te dineren?', 'Welk restaurant op Curaçao heeft het mooiste uitzicht op de zonsondergang?', 'Wat is het beste visrestaurant op Curaçao?', 'Wat is het meest romantische restaurant op Curaçao?', 'Waar brunch je het best op Curaçao?'],
    en: ['What is the best restaurant in Willemstad for dinner?', 'Which restaurant in Curaçao has the best sunset view?', 'What is the best seafood restaurant in Curaçao?', 'What is the most romantic restaurant in Curaçao?', 'Where is the best brunch in Curaçao?'] } };

const gidsen = {}, paginas = [], gezien = new Set();
const voeg = p => { let k = p.k, n = 2; while (gezien.has(k)) k = p.k + '-' + n++; gezien.add(k); p.k = k; paginas.push(p); };
for (const f of fs.readdirSync('data/cur').sort()) {
  const id = f.replace(/\.json$/, ''); if (!GSLUG[id]) continue;
  const d = JSON.parse(fs.readFileSync('data/cur/' + f, 'utf8')); if (!d.items || !d.items.length || !d.llmVragen) continue;
  gidsen[id] = { slug: { nl: GSLUG[id][0], en: GSLUG[id][1] }, onderwerp: d.onderwerp || null, todayin: TODAYIN.has(id),
    bedrijven: d.items.map(x => ({ id: x.id, naam: x.naam, url: x.url || null, plaats: x.plaats || '', feit: { nl: feit(x, 'nl'), en: feit(x, 'en') } })) };
  for (const taal of ['nl', 'en']) [...(d.llmVragen[taal] || []), ...((EXTRA[id] || {})[taal] || [])].forEach((vraag, i) => voeg({ k: taal + '/' + slugify(vraag), taal, soort: TODAYIN.has(id) ? 'todayin' : 'lokaal', gids: id, i, vraag, x: i >= (d.llmVragen[taal] || []).length ? 1 : undefined }));
}
// Lokale onderwerpen buiten Curaçao (Henkjan 4 dec 2026: "iets in Nederland in Gouda die ook meteen zullen willen betalen"): data/nl/<id>.json
// en samengestelde onderwerpen die een bedrijf volgen (data/aw-extra/<id>.json, "uit": bedrijven uit bestaande gidsen, "volg": bedrijven die we dagelijks meten)
for (const dir of ['data/nl', 'data/aw-extra']) for (const f of (fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [])) {
  const d = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')); if (!d.id || !d.vragen) continue;
  const items = d.items || []; const ids = new Set(items.map(x => x.id)); for (const g of (d.uit || [])) for (const b of ((gidsen[g] || {}).bedrijven || [])) if (!ids.has(b.id)) { ids.add(b.id); items.push(b); }
  if (!items.length) continue;
  gidsen[d.id] = { slug: {}, onderwerp: d.onderwerp || null, plaats: d.plaats, land: d.land || 'nl', todayin: false, volg: d.volg || undefined, openbaar: d.openbaar || undefined, concept: d.concept || undefined, naam: d.naam || undefined, stappen: d.stappen || undefined, bedrijven: items.map(x => ({ id: x.id, naam: x.naam, url: x.url || null, plaats: x.plaats || '', feit: x.feit || { nl: '', en: '' } })) };
  for (const taal of Object.keys(d.vragen)) d.vragen[taal].forEach((vraag, i) => voeg(Object.assign({ k: taal + '/' + slugify(vraag), taal, soort: 'lokaal', gids: d.id, i, vraag }, d.concept ? { concept: true } : {})));
}
const GAP = JSON.parse(fs.readFileSync('data/gap-paginas.json', 'utf8'));
for (const p of GAP.paginas) { const taal = p.taal === 'us' ? 'en' : p.taal; if (['nl', 'en', 'de'].includes(taal)) voeg({ k: taal + '/' + p.slug, taal, soort: 'product', gap: p.id, vraag: p.vraag, ...(p.concept ? { concept: true } : {}) }); } // concept (5 dec 2026): onderzoek, noindex tot Henkjans ja
fs.writeFileSync('data/antwoorden.json', JSON.stringify({ gemaakt: new Date().toISOString().slice(0, 10), gidsen, paginas }));
const tel = {}; paginas.forEach(p => tel[p.soort + ':' + p.taal] = (tel[p.soort + ':' + p.taal] || 0) + 1);
console.log(paginas.length, 'pagina\'s', tel, Object.keys(gidsen).length, 'gidsen', Math.round(fs.statSync('data/antwoorden.json').size / 1024) + ' KiB');
