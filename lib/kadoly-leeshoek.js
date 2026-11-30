export const LEESHOEK = 'leeshoek';
export const LEESHOEK_CONTROLE = 'leeshoek-controle';
export const TAFELLAMP_GIDS = 'oplaadbare-tafellamp';

const LINNEN = 'oc_4173959228096513';
const MINI = 'oc_4173959227441153';
const OPTIES = ['sfeer', 'lezen', 'beide'];
const BUDGETTEN = [50, 75, 100];
const KADOLY = 'https://kadoly.com';
const GIDS = 'https://gids.kadoly.com';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const klantFoto = v => /^https:\/\/cdn\.kadoly\.com\//.test(v ?? '') ? v : '';

const NL = {
  shop: 'Alle tafellampen', shopHome: 'Kadoly', step: 'Keuzehulp voor thuis',
  heading: 'Licht voor je leeshoek', intro: 'Maak die donkere hoek een fijne plek om te zitten.',
  question: 'Waar wil je vooral licht voor?', options: { sfeer: 'Meer sfeer', lezen: 'Goed kunnen lezen', beide: 'Allebei' },
  budget: 'Budget', noScript: 'Bekijk de tafellampgids',
  photo: 'Tafellamp van Tavellio', photoCaption: 'De oplaadbare Tavellio met linnen kap',
  recommendation: 'Ons voorstel', add: 'Zet in mijn mandje', check: 'Bekijk je mandje',
  basket: 'Je winkelmandje', total: 'Totaal', taxes: 'Inclusief btw en verzending in Nederland',
  arrival: 'Verwacht in huis', missingArrival: 'Bezorgdag volgt bij afrekenen', checkout: 'Naar afrekenen bij Kadoly', remove: 'Verwijder',
  basketNote: 'Je controleert het adres en betaalt zelf bij Kadoly.',
  brand: 'Tavellio Amsterdam', product: { linen: 'Tafellamp met linnen kap', mini: 'Mini tafellamp in donkerbruin' },
  reasons: {
    linen: 'Drie lichtstanden en een dimmer. Zet hem dicht bij je boek voor wat extra licht en dim hem voor een warme gloed.',
    mini: 'Een warm, dimbaar lichtpuntje dat op een kleine bijzettafel past.',
    moodLinen: 'Dim het warme licht voor een zachte gloed. Dankzij de accu kun je de lamp neerzetten waar je wilt.'
  },
  note: { linen: 'De maker geeft de lichtopbrengst niet op. Kies voor langdurig lezen een lamp die gericht op je boek schijnt.', mini: 'Met 9 cm hoogte is dit een klein sfeerlicht.' },
  empty: { reading: 'Voor lezen telt gericht licht', budget: 'Geen passende lamp binnen dit budget', stock: 'Er is nu geen passende lamp beschikbaar' },
  help: { reading: 'Kies een verstelbare lamp die op de bladzijden schijnt. Vraag naar de lichtopbrengst als je de lamp niet zelf kunt proberen.', budget: 'Probeer een ruimer budget of bekijk de gids voor andere opties.', stock: 'Bekijk de tafellampgids voor de andere lampen die je kunt overwegen.' },
  guide: 'Bekijk de tafellampgids', footer: 'Bezorging voor Nederland', language: 'English'
};

const EN = {
  shop: 'Browse the lamp guide', shopHome: 'Kadoly', step: 'Home lighting guide',
  heading: 'Light for your reading nook', intro: 'Make that dark corner a place you want to sit.',
  question: 'What do you want the light for?', options: { sfeer: 'A cosier room', lezen: 'To read comfortably', beide: 'Both' },
  budget: 'Budget', noScript: 'Browse the lamp guide',
  photo: 'Tavellio table lamp', photoCaption: 'The rechargeable Tavellio with a linen shade',
  recommendation: 'Our suggestion', add: 'Put it in my basket', check: 'View your basket',
  basket: 'Your basket', total: 'Total', taxes: 'Includes taxes and delivery in the Netherlands',
  arrival: 'Estimated delivery', missingArrival: 'Delivery date shown at checkout', checkout: 'Continue to Kadoly checkout', remove: 'Remove',
  basketNote: 'You review the address and pay at Kadoly.',
  brand: 'Tavellio Amsterdam', product: { linen: 'Table lamp with linen shade', mini: 'Dark brown mini table lamp' },
  reasons: {
    linen: 'Three light settings and a dimmer. Put it close to your book for extra light, then dim it for a warm glow.',
    mini: 'A warm, dimmable light small enough for a side table.',
    moodLinen: 'Dim the warm light for a soft glow. The rechargeable battery lets you put the lamp wherever you need it.'
  },
  note: { linen: 'The maker does not specify light output. For long reading sessions, choose a lamp you can point at the page.', mini: 'At 9 cm tall, this is a small accent light.' },
  empty: { reading: 'For reading, look for a focused light', budget: 'No suitable lamp within this budget', stock: 'There is no suitable lamp available right now' },
  help: { reading: 'Choose an adjustable lamp that lights the page. Ask how bright it is if you cannot try it yourself.', budget: 'Try a higher budget or browse the guide for other options.', stock: 'Browse the table lamp guide for other options.' },
  guide: 'Browse the lamp guide', footer: 'Delivery estimates are for the Netherlands', language: 'Nederlands'
};

// Keep each product photo and delivery estimate tied to its checkout SKU.
export function leeshoekAanbod(cat, { thuis, geschikt, bezorging, test, lang }) {
  const taal = lang === 'en' ? EN : NL;
  const maak = (id, key) => {
    const item = cat[id];
    if (!item || item.vr === false || !geschikt(item)) return null;
    const prijs = thuis(item);
    if (!(prijs > 0)) return null;
    const href = test ? `${KADOLY}/checkout/${id}?lang=${lang}` : `${GIDS}/naar/${id}?g=${LEESHOEK}&b=leeshoek&a=k`;
    return { key, naam: taal.product[key], prijs, foto: klantFoto(item.img), bezorging: bezorging(item, lang), href };
  };
  return { linen: maak(LINNEN, 'linen'), mini: maak(MINI, 'mini'), foto: klantFoto(cat[LINNEN]?.img) };
}

export function leeshoekProefLink() {
  return `<div class="lh-verwijs"><div><strong>Licht zoeken voor je leeshoek?</strong><span>Kies wat je nodig hebt voor maximaal €100.</span></div><a href="/${LEESHOEK}?proef=1">Vind je lamp</a></div><style>.lh-verwijs{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.6rem 1.1rem;padding:1rem 1.1rem;margin:1rem 0 1.5rem;background:#f1f5fd;border:1px solid #d8e4f6;border-radius:1rem;color:#192835}.lh-verwijs strong,.lh-verwijs span{display:block}.lh-verwijs span{font-size:.9rem;margin-top:.15rem}.lh-verwijs a{display:inline-flex;align-items:center;min-height:44px;background:#203c59;color:white;padding:.4rem .9rem;border-radius:50px;font-size:.95rem;font-weight:650;text-decoration:none}.lh-verwijs a:hover{background:#304e6a}</style>`;
}

function kiesLamp(doel, budget, aanbod) {
  if (doel === 'lezen') return { leeg: 'reading' };
  const opties = doel === 'sfeer' ? [aanbod.mini, aanbod.linen] : [aanbod.linen];
  const product = opties.find(item => item && item.prijs <= budget);
  return product ? { product } : { leeg: opties.some(Boolean) ? 'budget' : 'stock' };
}

const CSS = `
:root{color-scheme:light;--ink:#192720;--muted:#56615b;--paper:#f8f7f2;--white:#fffefa;--line:#deded2;--green:#253e33;--soft:#ecf0e9;--focus:#426c62}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:16px;line-height:1.55}a{color:inherit}button,select{font:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible,select:focus-visible{outline:3px solid var(--focus);outline-offset:4px}[hidden]{display:none!important}
.wrap{width:min(1100px,100% - 64px);margin:0 auto}.nav{border-bottom:1px solid var(--line)}.nav-inner{min-height:67px;display:flex;align-items:center;justify-content:space-between;gap:24px}.logo{display:inline-flex;align-items:center;gap:8px;font-size:1.22rem;font-weight:760;letter-spacing:-.045em;text-decoration:none}.logo i{width:12px;height:12px;border-radius:3px 50% 50% 50%;background:#598475;transform:rotate(-17deg)}.nav-side{display:flex;align-items:center;gap:20px;font-size:.9rem;font-weight:550}.nav-side a{text-underline-offset:4px;text-decoration-color:#a4aaa3}
.layout{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5.4vw,82px);align-items:start;padding:clamp(32px,6vw,76px) 0 68px}.story{min-width:0;position:sticky;top:28px}.story figure{margin:0}.stage{position:relative;overflow:hidden;border:1px solid var(--line);border-radius:24px;background:#e8e5da;aspect-ratio:1.05;isolation:isolate}.stage img{width:100%;height:100%;object-fit:cover;display:block}.stage:has(.blank){display:grid;align-content:center;justify-items:center;color:var(--muted);background:linear-gradient(145deg,#f1eee6,#e4e8dd)}.blank{max-width:12em;text-align:center}.caption{font-size:.875rem;color:var(--muted);margin:10px 2px 0}
.flow{min-width:0}.heading{margin:11px 0 11px;font-family:Georgia,"Times New Roman",serif;font-weight:500;line-height:.99;font-size:clamp(2.65rem,5.5vw,4.85rem);letter-spacing:-.065em;text-wrap:balance}.eyebrow{margin:0;color:#466859;font-weight:720;font-size:.8rem;letter-spacing:.075em;text-transform:uppercase}.intro{color:var(--muted);margin:0 0 24px}.question{margin:0 0 11px;font-size:1.1rem;letter-spacing:-.02em}.options{display:flex;gap:8px;flex-wrap:wrap}.pill{padding:.53rem .85rem;min-height:44px;background:var(--white);color:var(--ink);border:1px solid #cbd0c6;border-radius:40px;font-size:.93rem;font-weight:650}.pill:hover{border-color:var(--green);background:var(--soft)}.pill[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}.budget{margin:14px 0 0;display:flex;align-items:center;gap:8px;color:var(--muted);font-size:.91rem}.budget select{border:1px solid var(--line);border-radius:10px;background:var(--white);padding:5px 8px;color:var(--ink);min-height:38px}.section{scroll-margin-top:25px}.section:focus{outline:none}.answer{margin:23px 0 0;min-width:0}.answer:not(:empty){padding:clamp(16px,2.4vw,25px);border:1px solid #d5dbd1;background:var(--white);border-radius:20px;box-shadow:0 12px 36px -32px #24372b}.answer h2{font-size:1.5rem;line-height:1.16;letter-spacing:-.03em;margin:4px 0 9px}.answer p{margin:0 0 .65rem}.answer .note{color:var(--muted);font-size:.9rem}.product-head{display:flex;gap:13px;align-items:center;margin:11px 0}.thumb{width:66px;height:66px;flex:none;object-fit:cover;border:1px solid var(--line);background:var(--soft);border-radius:12px}.product-head h2{margin:2px 0}.brand{font-size:.85rem;color:var(--muted);font-weight:650}.order-info{margin:14px 0 0!important;padding-top:12px;border-top:1px solid var(--line);display:grid;gap:3px}.amount{font-size:1.52rem;line-height:1.22;letter-spacing:-.05em}.details{font-size:.87rem;color:var(--muted)}.delivery{font-size:.88rem;font-weight:675;color:#335745}.primary{display:flex;align-items:center;justify-content:center;width:100%;margin-top:15px;border:1px solid transparent;border-radius:12px;min-height:46px;padding:10px 14px;text-decoration:none;text-align:center;background:var(--green);color:#fff;font-weight:690}.primary:hover{background:#355949}.text-action{border:0;background:transparent;text-underline-offset:4px;text-decoration:underline;padding:8px 0;color:var(--muted);font-size:.9rem}.basket-row{display:flex;gap:12px;align-items:center}.basket-row .name{flex:1;min-width:0}.basket-row .name strong{display:block;line-height:1.25}.empty-link{font-size:.95rem;font-weight:650;text-underline-offset:4px}.basket-nav{border:0;background:none;color:var(--ink);font-size:.9rem;font-weight:650;padding:6px 0}.foot{border-top:1px solid var(--line);padding:14px 0 30px;color:var(--muted);font-size:.86rem}
@media(max-width:780px){.wrap{width:min(640px,100% - 36px)}.layout{grid-template-columns:1fr;gap:22px;padding-top:28px;padding-bottom:40px}.story{position:static;order:2}.stage{aspect-ratio:1.65;max-height:385px;border-radius:18px}.stage img{object-position:center 53%}.caption{font-size:.82rem}.nav-inner{min-height:56px;gap:12px}.nav-side{gap:12px;font-size:.83rem}.nav-side .shop{display:none}.heading{font-size:clamp(2.52rem,10vw,4.4rem)}.intro{margin-bottom:19px}}
@media(prefers-reduced-motion:no-preference){.pill,.primary{transition:background .15s,color .15s,border-color .15s}}
`;

function clientStart({ aanbod, taal, lang, meet, pad }) {
  const root = document.querySelector('#keuze');
  const budgetSelect = root.querySelector('#budget');
  const output = root.querySelector('#antwoord');
  const keuzes = [...root.querySelectorAll('[data-doel]')];
  const mandKnop = document.querySelector('#mand-knop');
  const foto = document.querySelector('#hoofdfoto');
  const geld = new Intl.NumberFormat(lang === 'en' ? 'en-IE' : 'nl-NL', { style: 'currency', currency: 'EUR' });
  const gezien = new Set();
  let doel = '', gekozen = null, mandje = null;

  function tel(stap) {
    if (!meet || gezien.has(stap)) return;
    gezien.add(stap);
    const url = '/gidstel?g=' + encodeURIComponent(pad) + '&s=' + encodeURIComponent(stap);
    if (!navigator.sendBeacon?.(url)) fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
  }

  const img = x => x.foto ? `<img class="thumb" alt="" src="${esc(x.foto)}" width="66" height="66">` : '';
  const order = x => `<p class="order-info"><strong class="amount">${geld.format(x.prijs)}</strong><span class="details">${taal.taxes}</span><span class="delivery">${x.bezorging ? `${taal.arrival} ${esc(x.bezorging)}` : taal.missingArrival}</span></p>`;
  const toon = (html, focus) => { output.innerHTML = html; if (focus) output.focus(); };

  function advies(focus = false) {
    const keuze = kiesLamp(doel, Number(budgetSelect.value), aanbod);
    gekozen = keuze.product || null;
    keuzes.forEach(knop => knop.setAttribute('aria-pressed', String(knop.dataset.doel === doel)));
    if (!gekozen) {
      tel('geen-match-' + keuze.leeg);
      toon(`<h2>${taal.empty[keuze.leeg]}</h2><p>${taal.help[keuze.leeg]}</p><a class="empty-link" href="/${TAFELLAMP_GIDS}">${taal.guide}</a>`, focus);
      return;
    }
    const p = gekozen;
    if (foto && p.foto) { foto.src = p.foto; foto.alt = `${taal.brand} ${p.naam}`; document.querySelector('#bijschrift').textContent = `${taal.brand} · ${p.naam}`; }
    tel('advies-' + doel);
    const reden = p.key === 'linen' && doel === 'sfeer' ? 'moodLinen' : p.key;
    toon(`<p class="eyebrow">${taal.recommendation}</p><div class="product-head">${img(p)}<div><div class="brand">${taal.brand}</div><h2>${esc(p.naam)}</h2></div></div><p>${taal.reasons[reden]}</p><p class="note">${taal.note[p.key]}</p>${order(p)}<button type="button" class="primary" data-act="toevoegen">${taal.add}</button>`, focus);
  }

  function winkelmand() {
    const p = mandje;
    if (!p) return;
    toon(`<h2>${taal.basket}</h2><div class="basket-row">${img(p)}<div class="name"><strong>${esc(p.naam)}</strong><span class="brand">${taal.brand} · 1 ×</span></div><button type="button" class="text-action" data-act="verwijderen">${taal.remove}</button></div>${order(p)}<a class="primary" href="${esc(p.href)}" rel="nofollow" data-act="afrekenen">${taal.checkout}</a><p class="note" style="margin:10px 0 0">${taal.basketNote}</p>`, true);
  }

  root.addEventListener('click', e => {
    const knop = e.target.closest('[data-doel],[data-act]');
    if (!knop) return;
    if (knop.dataset.doel) { doel = knop.dataset.doel; advies(true); return; }
    if (knop.dataset.act === 'toevoegen' && gekozen) {
      mandje = gekozen;
      mandKnop.hidden = false;
      tel('mand-gevuld');
      winkelmand();
    }
    if (knop.dataset.act === 'verwijderen') { mandje = null; mandKnop.hidden = true; advies(true); }
    if (knop.dataset.act === 'afrekenen') tel('naar-kassa');
  });
  budgetSelect.addEventListener('change', () => { if (doel) advies(); });
  mandKnop.addEventListener('click', winkelmand);
  keuzes.forEach(knop => { knop.disabled = false; });
  budgetSelect.disabled = false;
  const bron = typeof gidsBron === 'function' ? gidsBron(document.referrer) : 'direct';
  tel('v-' + bron);
}

const jsData = value => JSON.stringify(value).replace(/</g, '\\u003c');

export function leeshoekPagina({ aanbod, lang = 'nl', meet = false, bronScript = '' }) {
  const taal = lang === 'en' ? EN : NL;
  const taalLink = lang === 'en' ? `/${LEESHOEK}` : `/${LEESHOEK}?lang=en`;
  const init = { aanbod, taal, lang, meet, pad: LEESHOEK };
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>${taal.heading} | Kadoly</title><style>${CSS}</style></head>
<body><header class="nav"><div class="wrap nav-inner"><a class="logo" href="${KADOLY}/" aria-label="Kadoly"><i aria-hidden="true"></i>Kadoly</a><nav class="nav-side" aria-label="Kadoly"><a class="shop" href="/${TAFELLAMP_GIDS}">${taal.shop}</a><button class="basket-nav" id="mand-knop" hidden>${taal.check}</button><a href="${taalLink}" lang="${lang === 'en' ? 'nl' : 'en'}">${taal.language}</a></nav></div></header>
<main class="wrap layout"><div class="story"><figure><div class="stage">${aanbod.foto ? `<img id="hoofdfoto" src="${esc(aanbod.foto)}" alt="${taal.photo}" width="600" height="600" fetchpriority="high">` : `<span class="blank">${taal.heading}</span>`}</div>${aanbod.foto ? `<figcaption id="bijschrift" class="caption">${taal.photoCaption}</figcaption>` : ''}</figure></div>
<div class="flow" id="keuze"><p class="eyebrow">${taal.step}</p><h1 class="heading">${taal.heading}</h1><p class="intro">${taal.intro}</p><section aria-labelledby="vraag"><h2 class="question" id="vraag">${taal.question}</h2><div class="options">${OPTIES.map(k => `<button class="pill" type="button" data-doel="${k}" aria-pressed="false" disabled>${taal.options[k]}</button>`).join('')}</div><label class="budget">${taal.budget}<select id="budget" disabled>${BUDGETTEN.map(b => `<option value="${b}" ${b === 100 ? 'selected' : ''}>€${b}</option>`).join('')}</select></label></section><section class="section answer" id="antwoord" aria-live="polite" tabindex="-1"></section><noscript><a href="/${TAFELLAMP_GIDS}">${taal.noScript}</a></noscript></div></main>
<footer class="foot"><div class="wrap">${taal.footer}</div></footer><script>${bronScript};const esc = ${esc};const TAFELLAMP_GIDS = ${jsData(TAFELLAMP_GIDS)};${kiesLamp};(${clientStart})(${jsData(init)});</script></body></html>`;
}
