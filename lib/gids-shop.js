// Gidspagina in het design van kadoly.com (28 nov 2026, Henkjan: "Ik wil dat die gidsen helemaal in kadoly design komen en de stap naar koop
// veel kleiner wordt dus gewoon meteen afrekenen blok je laten zien EN ik wil dat de gids 10 x beter wordt iemand werklijk te informeren zodat
// max vertrouwen of vibe om te kopen ontstaat .").
// Eén pagina: de kop van de shop, het antwoord op de vraag, de eerste keus als koopblok zoals op kadoly.com (prijs inclusief verzending,
// bezorgdag, Nu kopen gaat meteen naar de kassa via Clickmind /naar/<pid>?a=k), keuze per situatie, elk product met koopblok, specificaties en
// eerlijke beperking, vergelijking, uitleg, vragen, alles van de soort, kopen bij Kadoly, bronnen. Onderaan op de telefoon een vaste koopbalk.
// Producten die Kadoly (nog) niet heeft: tijdelijk via bol.com (partnerlink, Site-ID van Yoors/Kadoly, subid gk_<slug>-<n>), duidelijk gemeld.
// Kleuren en vormen uit de productpagina van kadoly.com (28 nov 2026 uitgelezen): inkt #0B0D12, lijn #E6E8EB, knop #111827 rond 12 px,
// koopblok rond 16 px met schaduw, paarse band #2B124C, Inter. Geen grijze tekst.

import { bronScript } from './gids-groei.js';

const GK = 'https://gids.kadoly.com';
const WA = '31655395630';
export const BOL_SITE_KADOLY = '1229920'; // Site-ID van Yoors, nu Kadoly (lib/overdracht-bol.js)
export const bolLink = (url, slug, n) => 'https://partner.bol.com/click/click?p=2&t=url&s=' + BOL_SITE_KADOLY + '&f=TXL&subid=' + encodeURIComponent('gk_' + slug + '-' + n) + '&url=' + encodeURIComponent(url);

const MERK = s => `<svg width="${s}" height="${s}" viewBox="0 0 34 34" aria-hidden="true" focusable="false"><rect width="34" height="34" rx="9" fill="#1D9BF0"/><path d="M9 13h14M19 9l4 4-4 4" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M25 21H11M15 25l-4-4 4-4" stroke="#D6ECFC" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
const V = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#12B76A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export const SHOP_CSS = `:root{--ink:#0B0D12;--line:#E6E8EB;--knop:#111827;--band:#2B124C;--groen:#12B76A;--blauw:#1D9BF0}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:#fff;color:var(--ink);font:400 16px/1.55 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
a{color:var(--ink)}img{max-width:100%;display:block}h1,h2,h3{margin:0;line-height:1.2;font-weight:700}
.band{background:var(--band);color:#fff;font-size:13px;font-weight:700;text-align:center;padding:9px 16px}
.nav{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line)}
.nav-in{max-width:1080px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:12px 16px}
.logo{display:flex;align-items:center;gap:8px;text-decoration:none;font-weight:700;font-size:18px}
.gids{font-size:13px;font-weight:700;border:1.5px solid var(--ink);border-radius:999px;padding:2px 10px}
.nav-shop{margin-left:auto;font-weight:700;text-decoration:none;border:1.5px solid var(--knop);border-radius:12px;padding:8px 14px;font-size:16px}
.wrap{max-width:1080px;margin:0 auto;padding:0 16px 120px}
.crumb{font-size:13px;padding:14px 0 0}.crumb a{text-decoration:none}
.top{padding:10px 0 6px}.top h1{font-size:30px;letter-spacing:-.01em;max-width:24ch}
.by{font-size:13px;margin:10px 0 0}
.kerst{margin:14px 0 0;padding:10px 14px;border:1px solid var(--ink);border-radius:12px;font-size:16px}
.lead{font-size:18px;line-height:1.55;margin:18px 0 0;max-width:68ch}
.l{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin:0 0 6px}
.kb{display:grid;grid-template-columns:1fr;gap:0;border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 28px -10px rgba(16,24,40,.22),0 2px 6px rgba(16,24,40,.06);overflow:hidden;background:#fff;margin:22px 0}
.kb-img{background:#fff;aspect-ratio:1/1;overflow:hidden;border-bottom:1px solid var(--line)}.kb-img img{width:100%;height:100%;object-fit:cover}
.kb-in{padding:20px}.kb-meer{padding:0 20px 20px}.kb-img--b img{object-fit:contain;padding:12px}
.kb-gal{position:relative}.kb-sl{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}.kb-sl::-webkit-scrollbar{display:none}.kb-sl img{flex:0 0 100%;width:100%;height:100%;object-fit:cover;scroll-snap-align:start}
.kb-sl .pk{order:-1}html[data-f=b] .kb-sl .pk{order:0}html[data-f=b] .kb-sl .sf{order:-2}.kb-n{position:absolute;right:12px;bottom:12px;background:#fff;color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:4px 10px;font-size:13px;font-weight:700;pointer-events:none}
.kb-merk{font-size:13px;font-weight:700;margin:0 0 4px}
.kb-t{font-size:22px}
.kb-p{font-size:30px;font-weight:700;margin:14px 0 0;line-height:1}.kb-p small{display:block;font-size:13px;font-weight:400;margin-top:6px}
.kb-dot{list-style:none;padding:0;margin:14px 0 0;font-size:16px}.kb-dot li{display:flex;align-items:center;gap:8px;margin:2px 0}.kb-dot li:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--groen);flex:none}
.kb-buy{display:flex;align-items:center;justify-content:center;gap:8px;height:52px;border-radius:12px;background:var(--knop);color:#fff;font-weight:700;font-size:16px;text-decoration:none;margin:18px 0 0}
.kb-alt{display:flex;align-items:center;justify-content:center;height:48px;border-radius:12px;border:1.5px solid var(--knop);font-weight:700;text-decoration:none;margin:10px 0 0}
.kb-tr{list-style:none;padding:14px 0 0;margin:16px 0 0;border-top:1px solid var(--line);font-size:13px}.kb-tr li{display:flex;gap:8px;align-items:center;margin:4px 0}
.kb--advies{grid-template-columns:1fr;max-width:760px}.kb--advies .kb-in{padding:22px}.kb--advies .kb-buy{width:fit-content;padding:0 18px}.sit>div{padding:14px 16px;border-top:1px solid var(--line)}.sit>div:first-child{border-top:0}.sit>div span{font-size:16px}
.kb-bol{font-size:13px;margin:10px 0 0}
.eerste{font-size:13px;font-weight:700;display:inline-block;background:var(--ink);color:#fff;border-radius:999px;padding:4px 12px;margin:0 0 10px}
.wv h3{font-size:16px;margin:18px 0 4px}.wv p{margin:0}
.spec{margin:16px 0 0;border:1px solid var(--line);border-radius:12px;overflow:hidden}.spec div{display:grid;grid-template-columns:40% 60%;border-top:1px solid var(--line)}.spec div:first-child{border-top:0}.spec dt,.spec dd{margin:0;padding:10px 12px;font-size:16px}.spec dt{font-weight:700}
.let{margin:14px 0 0;border-left:3px solid var(--ink);padding:2px 0 2px 12px}
h2{font-size:22px;margin:40px 0 12px}
.kort{list-style:none;padding:0;margin:0}.kort li{display:flex;gap:10px;align-items:flex-start;margin:8px 0}.kort svg{flex:none;margin-top:4px}
.sit{border:1px solid var(--line);border-radius:16px;overflow:hidden}.sit a{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center;padding:12px;border-top:1px solid var(--line);text-decoration:none}.sit a:first-child{border-top:0}
.sit img{width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--line)}.sit b{display:block}.sit span{display:block;font-size:13px}
.num{font-size:13px;font-weight:700}
.vg{width:100%;border-collapse:separate;border-spacing:0;border:1px solid var(--line);border-radius:16px;overflow:hidden;font-size:16px}.vg th,.vg td{text-align:left;padding:12px;border-top:1px solid var(--line);vertical-align:top}.vg tr:first-child th{border-top:0;font-size:13px}.vg td:last-child,.vg th:last-child{white-space:nowrap;font-weight:700}
.ui p{max-width:68ch}
.faq{border-top:1px solid var(--line)}.faq:last-of-type{border-bottom:1px solid var(--line)}.faq summary{cursor:pointer;font-weight:700;padding:16px 0;list-style:none;display:flex;justify-content:space-between;gap:12px}.faq summary::after{content:"+";font-weight:700}.faq[open] summary::after{content:"−"}.faq p{margin:0 0 16px;max-width:68ch}
.alle{display:grid;grid-template-columns:1fr 1fr;gap:12px}.alle a{display:block;border:1px solid var(--line);border-radius:14px;overflow:hidden;text-decoration:none}.alle img{width:100%;aspect-ratio:1/1;object-fit:cover;border-bottom:1px solid var(--line)}.alle span{display:block;padding:8px 10px 0;font-size:13px;font-weight:700;line-height:1.35}.alle b{display:block;padding:4px 10px 10px}
.meer{display:inline-flex;margin:14px 0 0;font-weight:700}
.kk{border:1px solid var(--line);border-radius:16px;padding:18px}.kk dl{margin:0}.kk div{display:grid;grid-template-columns:34% 66%;gap:8px;padding:10px 0;border-top:1px solid var(--line)}.kk div:first-child{border-top:0;padding-top:0}.kk dt{font-weight:700}.kk dd{margin:0}
.wa{display:flex;align-items:center;justify-content:center;height:48px;border-radius:12px;background:#25D366;color:#0B0D12;font-weight:700;text-decoration:none;margin:14px 0 0}
.bron{font-size:13px}.bron li{margin:6px 0}
.sb{position:fixed;left:0;right:0;bottom:0;z-index:9;background:#fff;border-top:1px solid var(--line);box-shadow:0 -8px 24px -12px rgba(16,24,40,.25);padding:10px 16px calc(10px + env(safe-area-inset-bottom))}
.sb-in{max-width:1080px;margin:0 auto;display:grid;grid-template-columns:48px 1fr auto;gap:12px;align-items:center}.sb img{width:48px;height:48px;object-fit:cover;border-radius:10px;border:1px solid var(--line)}.sb b{display:block;font-size:13px;line-height:1.3}.sb span{font-weight:700}
.sb .kb-buy{margin:0;height:46px;padding:0 18px}
.voet{border-top:1px solid var(--line);margin-top:48px;padding:24px 16px 120px;font-size:13px}.voet div{max-width:1080px;margin:0 auto}.voet a{margin-right:12px}
.vb{background:#fff;border:2px solid var(--ink);border-radius:12px;padding:10px 14px;margin:14px 0 0;font-size:13px}
.gpt{margin:56px auto 0;max-width:760px;border:1px solid var(--line);border-radius:28px;box-shadow:0 10px 28px -10px rgba(16,24,40,.22),0 2px 6px rgba(16,24,40,.06);background:#fff;padding:22px}
.gpt-k{display:flex;align-items:center;gap:12px;margin:0 0 16px}.gpt-k svg{flex:none}.gpt-t{font-size:22px;margin:0}.gpt-s{margin:2px 0 0;font-size:13px}
.gpt #kx{text-align:left;border:0;padding:0;margin:0;background:none;box-shadow:none;display:flex;flex-direction:column;gap:14px}.gpt #kx .kx-h,.gpt #kx .kx-s{display:none}.gpt #kx .kx-a{order:1;text-align:left;margin:0}.gpt #kx .kx-ps{order:2}.gpt #kx .kx-f{order:3}
.gpt #kx .kx-ps,.kv-ps{display:flex;flex-wrap:wrap;gap:8px}.gpt #kx .kx-ps button,.kv-ps button{border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:999px;padding:9px 14px;font:600 14px/1.2 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 1px 2px rgba(16,24,40,.06)}
.gpt #kx .kx-f,.kv-f{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:999px;padding:6px 6px 6px 20px;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.06);margin:0}
.gpt #kx .kx-f input,.kv-f input{flex:1;border:0;outline:0;font:400 16px/1.4 Inter,system-ui,sans-serif;background:none;min-width:0;padding:8px 0;color:var(--ink)}
.gpt #kx .kx-f button,.kv-f button{width:44px;height:44px;border-radius:50%;border:0;background:var(--knop);color:#fff;font-size:18px;font-weight:700;flex:none;cursor:pointer}
.gpt #kx .kx-a button{border:1px solid var(--line)!important;background:#fff!important;color:var(--ink)!important;border-radius:999px!important;font:600 14px/1.2 Inter,system-ui,sans-serif!important;box-shadow:0 1px 2px rgba(16,24,40,.06)}.gpt #kx .kx-a a{border-radius:20px}
.kv{margin:18px 0 0;padding:16px 0 0;border-top:1px solid var(--line)}
.kv-a{display:flex;flex-direction:column;gap:10px;margin:0 0 12px}.kv-a:empty{display:none}.kv-q{align-self:flex-end;max-width:85%;margin:0;background:#F3F4F6;color:var(--ink);border-radius:18px 18px 4px 18px;padding:9px 14px;font-size:15px;line-height:1.4}
.kv-r{font-size:16px;line-height:1.55;color:var(--ink)}.kv-r p{margin:0 0 8px}.kv-r p:last-of-type{margin-bottom:0}.kv-alt{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 0;padding:10px 14px;border:1px solid var(--line);border-radius:16px;color:var(--ink);text-decoration:none;font-size:14px}
.kv-d{display:inline-flex;gap:4px;padding:6px 0}.kv-d i{width:7px;height:7px;border-radius:50%;background:var(--ink);opacity:.25;animation:kvd 1s infinite}.kv-d i:nth-child(2){animation-delay:.15s}.kv-d i:nth-child(3){animation-delay:.3s}@keyframes kvd{50%{opacity:.9}}
.gpt .kx-ik{background:#F3F4F6!important;color:var(--ink)!important;font-weight:400!important;border-radius:18px 18px 4px 18px!important}.gpt .kx-ant{border-left:0!important;padding:0!important}.gpt .kx-pk{border:1px solid var(--line)!important;border-radius:16px!important;box-shadow:none!important}.kv-l{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;margin:0 0 10px}.kv-f{margin:10px 0 0}
@media(min-width:820px){.top h1{font-size:40px}.kb:not(.kb--advies){grid-template-columns:1fr 1fr}.kb-img{border-bottom:0;border-right:1px solid var(--line)}.kb-in{padding:28px}.kb-meer{grid-column:1/-1;padding:20px 28px 28px;border-top:1px solid var(--line)}.kb-meer .wv h3{margin-top:0}.alle{grid-template-columns:repeat(4,1fr)}.sb{display:none}.wrap{padding-bottom:40px}.voet{padding-bottom:24px}}`;

// items: { soort:'k'|'b', id, naam, label, waarom, beperking, specs, prijs, img, merk, lt, rating, delivery, url }
export function shopGidsHtml(g, ctx) {
  const { esc, euro, leverDatum, nlDatum, voorbeeld } = ctx;
  const items = ctx.items || [];
  const slug = g.slug;
  const koop = (x, plek) => x.soort === 'b' ? bolLink(x.url, slug, plek) : `${GK}/naar/${encodeURIComponent(x.id)}?g=${encodeURIComponent(slug)}&b=${plek}&a=k`;
  const details = (x, plek) => `${GK}/naar/${encodeURIComponent(x.id)}?g=${encodeURIComponent(slug)}&b=${plek}&a=p`;
  const rel = x => x.soort === 'b' ? 'sponsored nofollow noopener' : 'nofollow';
  const doel = x => x.soort === 'b' ? ' target="_blank"' : '';
  const dag = x => x.soort === 'b' ? (x.delivery || '') : (x.lt ? 'In huis ' + nlDatum(leverDatum(x.lt)) : '');
  // kerstdeadline (Henkjan 1 dec 2026, optimalisatieplan punt 5): per product de laatste besteldag om het vóór kerst in huis te hebben.
  // Rekent terug vanaf 23 december met dezelfde werkdagen als leverDatum (verwachting van de winkel, geen garantie); alleen in december en tot die dag.
  const nu = new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' }) + 'T12:00:00Z');
  const kerstAf = new Date(nu.getUTCFullYear() + '-12-23T12:00:00Z');
  const besteldag = lt => { const d = new Date(kerstAf); let n = Math.max(1, Number(lt) || 5); while (n > 0) { d.setUTCDate(d.getUTCDate() - 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) n--; } return d; };
  const kerstOp = x => nu.getUTCMonth() === 11 && x.soort !== 'b' && x.lt && besteldag(x.lt) >= nu;
  const kerst = x => kerstOp(x) ? 'Voor kerst in huis: bestel uiterlijk ' + nlDatum(besteldag(x.lt)) : '';
  const kerstVroegst = (() => { const k = items.filter(kerstOp); if (!k.length || k.length < items.filter(x => x.soort !== 'b').length) return null; return k.reduce((a, x) => besteldag(x.lt) < a ? besteldag(x.lt) : a, besteldag(k[0].lt)); })();
  const koopblok = (x, plek, eerste) => `<article class="kb" id="p-${esc(x.id)}">
${x.gal ? `<div class="kb-img kb-gal"><div class="kb-sl">${x.gal.fotos.map((u, i) => `<img src="${esc(u)}" alt="${esc(x.naam)}${i ? ' foto ' + (i + 1) : ''}" loading="${eerste && (i === x.gal.pk || i === x.gal.sf || i === 0) ? 'eager' : 'lazy'}"${eerste && (i === x.gal.pk || i === x.gal.sf || i === 0) ? ' fetchpriority="high"' : ' decoding="async"'} width="600" height="600"${i === x.gal.pk ? ' class="pk"' : i === x.gal.sf ? ' class="sf"' : ''}${x.gal.beide ? ' data-b="1"' : ''}>`).join('')}</div><span class="kb-n">${x.gal.fotos.length} foto's</span></div>` : `<div class="kb-img${x.soort === 'b' ? ' kb-img--b' : ''}">${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.naam)}" loading="${eerste ? 'eager' : 'lazy'}"${eerste ? ' fetchpriority="high"' : ' decoding="async"'} width="600" height="600">` : ''}</div>`}
<div class="kb-in">${eerste ? '<span class="eerste">Onze eerste keus</span>' : `<p class="l">${esc(x.label)}</p>`}
<p class="kb-merk">${x.soort === 'b' ? 'Bij bol.com · Kadoly verkoopt dit nog niet' : esc(x.merk || 'Kadoly')}</p>
<h3 class="kb-t">${esc(x.naam)}</h3>
<p class="kb-p">${euro(x.prijs)}<small>${x.soort === 'b' ? 'prijs bij bol.com vandaag' : 'inclusief verzending en btw'}</small></p>
<ul class="kb-dot">${dag(x) ? `<li>${esc(dag(x))}</li>` : ''}${kerst(x) ? `<li><b>${esc(kerst(x))}</b></li>` : ''}${x.soort === 'b' ? (x.rating > 0 ? `<li>${String(x.rating).replace('.', ',')} van 5 sterren bij bol.com</li>` : '') : '<li>Op voorraad</li>'}</ul>
<a class="kb-buy" href="${esc(koop(x, plek))}" rel="${rel(x)}"${doel(x)}>${x.soort === 'b' ? 'Bekijk bij bol.com' : 'Nu kopen'} <span aria-hidden="true">→</span></a>
${x.soort === 'b' ? '<p class="kb-bol">Je koopt bij bol.com. Koop je via deze link, dan krijgt Kadoly een kleine vergoeding.</p>' : `<a class="kb-alt" href="${esc(details(x, plek))}" rel="nofollow">Alle foto’s en details</a>
<ul class="kb-tr"><li>${V}Veilig betalen: iDEAL · PayPal · Apple Pay · Klarna</li><li>${V}14 dagen bedenktijd</li>${redactioneel ? '' : '<li>'+V+'Gekeurd door WebwinkelKeur</li>'}</ul>`}
</div><div class="kb-meer"><div class="wv"><h3>Waarom deze</h3><p>${esc(x.waarom)}</p></div>
${(x.specs || []).length ? `<dl class="spec">${x.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
${x.beperking ? `<p class="let"><b>Goed om te weten.</b> ${esc(x.beperking)}</p>` : ''}
${ctx.chatHtml ? itemVraag(x) : ''}
</div></article>`;
  // 1 dec 2026 (Henkjan: "Zet hier gewoon een veld met relevante pill erin voor dat item zodat ze chat makkelijk starten"): per product een vraagveld
  // met 3 pills; de vraag gaat met de productnaam naar de chat onderaan (#kx), die antwoordt uit de winkel.
  const wie = (String(g.h1 || '').match(/voor (?:je |de |een )?([a-zà-ÿ]+(?: [a-zà-ÿ]+)?)(?= onder| :|:|\?|$)/i) || [])[1] || '';
  const derde = x => { const t = (x.beperking || '') + ' ' + (x.waarom || '') + ' ' + x.naam; return /geur|kaars/i.test(x.naam + ' ' + (x.label || '')) ? 'Hoe lang brandt hij en hoe ruikt hij?' : /\bcm\b|maat|groot|breed|hoog|diam/i.test(t) ? 'Welke maat past?' : /geur/i.test(t) ? 'Hoe sterk is de geur?' : /wol|polyester|katoen|staal|zilver|goud|hout|materiaal/i.test(t) ? 'Van welk materiaal is het?' : 'Wat zit er precies bij?'; };
  const itemVraag = x => { const ps = [wie && !/onder|euro/i.test(wie) ? 'Is dit een goed cadeau voor ' + wie + '?' : 'Is dit een goed cadeau?', 'Wanneer is het in huis?', derde(x)];
    return `<div class="kv" data-kvn="${esc(x.naam)}"><p class="kv-l">${MERK(18)}Vraag Kadoly over dit product</p><div class="kv-a" aria-live="polite"></div><div class="kv-ps">${ps.map(q => `<button type="button" data-kv="${esc(q)}">${esc(q)}</button>`).join('')}</div><form class="kv-f"><input maxlength="160" autocomplete="off" placeholder="Of typ je eigen vraag" aria-label="Vraag over ${esc(x.naam)}"><button type="submit" aria-label="Vraag versturen">&#8593;</button></form></div>`; };
  const redactioneel = Array.isArray(g.vergelijk);
  const hero = items[0];
  const advies = redactioneel && !hero && !g.cta ? g.vergelijk[0] : null;
  // 5 dec 2026: een gids zonder producten met een eigen actie (samen sparen) toont bovenaan die actie in plaats van een eerste keus
  const ctaKaart = g.cta && !hero ? `<article class="kb kb--advies"><div class="kb-in"><span class="eerste">${esc(g.cta.label || 'Meedoen')}</span>
<h2 class="kb-t" style="margin-top:12px">${esc(g.cta.kop || g.cta.tekst)}</h2>${g.cta.onder ? `<p>${esc(g.cta.onder)}</p>` : ''}
<a class="kb-buy" href="${esc(g.cta.href)}">${esc(g.cta.tekst)} <span aria-hidden="true">→</span></a></div></article>` : '';
  const keuzeKaart = advies ? `<article class="kb kb--advies">
<div class="kb-in"><span class="eerste">Onze eerste keus</span>
<h2 class="kb-t" style="margin-top:12px">${esc(g.eersteKeus || advies[0])}</h2>
<p>${esc(advies[1])}</p>
<a class="kb-buy" href="#keuze-per-situatie">Vergelijk de opties <span aria-hidden="true">→</span></a></div></article>` : '';
  const perId = Object.fromEntries(items.map(x => [x.id, x]));
  const sit = (g.tabel || []).map(r => ({ r, x: perId[r.pid || r.bid] })).filter(o => o.x);
  const metSpecs = items.filter(x => (x.specs || []).length >= 2);
  const kortLijst = (g.inHetKort || []).length ? g.inHetKort : String(g.kort || '').split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9])/).slice(0, 3);
  const alle = ctx.alle || [];
  // geen dubbele vermeldingen (Henkjan 1 dec 2026: "Ik bedoelde dubbele . meldingen ."): een product dat bijna hetzelfde is als een keuze of
  // een eerder getoond product (zelfde merk en de helft of meer van de woorden gelijk, zoals zes dip dye sets in andere kleuren) staat er niet nog eens
  const STOP = /^(van|met|voor|editie|edition|kleuren|kleur|cadeauset|cadeau|set|stuks|incl|inclusief|uit|and|the)$/;
  const woorden = x => new Set((String(x.naam || '') + ' ' + String(x.titel || '')).toLowerCase().replace(/[^a-z0-9à-ÿ ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.test(w)));
  const merkVan = x => String(x.merk || x.b || '').trim().toLowerCase();
  const lijkt = (a, b) => { if (merkVan(a) !== merkVan(b)) return false; const mw = new Set(merkVan(a).split(/\s+/)), A = new Set([...woorden(a)].filter(w => !mw.has(w))), B = new Set([...woorden(b)].filter(w => !mw.has(w))); let n = 0; for (const w of A) if (B.has(w)) n++; return n >= 2 || n / Math.max(1, Math.min(A.size, B.size)) >= 0.5; };
  const getoond = items.slice(), uniek = [];
  const merken = new Set(); for (const p of alle) { const m = merkVan(p); if ((m && merken.has(m)) || getoond.some(x => lijkt(x, p))) continue; if (m) merken.add(m); getoond.push(p); uniek.push(p); }
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: g.h1, description: g.beschrijving, dateModified: g.bijgewerkt, ...(redactioneel ? {datePublished:g.bijgewerkt, mainEntityOfPage:GK+'/'+slug, citation:g.bronnen.map(b=>b[1])} : {}), author: { '@type': 'Organization', name: 'Redactie Kadoly' }, publisher: { '@type': 'Organization', name: 'Kadoly', url: 'https://kadoly.com' } },
    ...(!redactioneel || items.length ? [{ '@type': 'ItemList', name: g.h1, itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Product', name: x.naam, image: x.img || undefined, offers: { '@type': 'Offer', price: x.prijs, priceCurrency: 'EUR', availability: 'https://schema.org/InStock', seller: { '@type': 'Organization', name: x.soort === 'b' ? 'bol.com' : 'Kadoly' } } } })) }] : []),
    { '@type': 'FAQPage', mainEntity: (g.faq || []).map(f => ({ '@type': 'Question', name: f.v, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ] };
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(g.titel)}</title><meta name="description" content="${esc(g.beschrijving)}">${voorbeeld ? '<meta name="robots" content="noindex,nofollow">' : `<link rel="canonical" href="${GK}/${esc(slug)}"><meta name="robots" content="${g.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">`}<meta property="og:title" content="${esc(g.titel)}"><meta property="og:description" content="${esc(g.beschrijving)}">${!hero?.img ? ctx.media?.kop || '' : ''}${hero && hero.img ? `<meta property="og:image" content="${esc(hero.img)}">` : ''}<link rel="icon" type="image/svg+xml" href="https://cdn.kadoly.com/icon/shop/shop-mark.svg?v=1"><meta name="theme-color" content="#2B124C"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" onload="this.onload=null;this.rel='stylesheet'"><noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet"></noscript><style>${SHOP_CSS}</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head><body>
<div class="band">${redactioneel ? 'Kadoly gids · Onderbouwd kiezen' : 'Prijzen inclusief verzending en btw · 14 dagen bedenktijd · Gekeurd door WebwinkelKeur'}</div>
<header class="nav"><div class="nav-in"><a class="logo" href="https://kadoly.com/?utm_source=kadoly-gids&amp;utm_medium=gids&amp;utm_campaign=${esc(slug)}">${MERK(30)}Kadoly</a><span class="gids">Gids</span><a class="nav-shop" href="https://kadoly.com/shop?utm_source=kadoly-gids&amp;utm_medium=gids&amp;utm_campaign=${esc(slug)}">Shop</a></div></header>
<main class="wrap"><script>try{var v=localStorage.getItem('gkf'),k=parseFloat(localStorage.getItem('gkfk'));if(!(k>=.1&&k<=.9))k=.5;if(v!=='a'&&v!=='b'){v=Math.random()<k?'b':'a';localStorage.setItem('gkf',v)}document.documentElement.setAttribute('data-f',v);fetch('/api/gids?op=fotokans').then(function(r){return r.json()}).then(function(j){if(j&&j.aandeelB)localStorage.setItem('gkfk',String(j.aandeelB))}).catch(function(){})}catch(e){}</script>${voorbeeld ? `<p class="vb"><b>Voorbeeld, nog niet live.</b> ${esc(voorbeeld)} <a href="/api/gids?op=zoekgids">Terug naar het voorstel</a></p>` : ''}
${ctx.regel || ''}<nav class="crumb" aria-label="Kruimelpad"><a href="${GK}/">Kadoly gids</a> › ${esc(g.kicker ? g.kicker.replace(/^Keuzehulp · /, '') : g.h1)}</nav>
<div class="top"><h1>${esc(g.h1)}</h1>${ctx.bovenaan || ''}${kerstVroegst ? `<p class="kerst"><b>Op tijd voor kerst:</b> bestel uiterlijk ${esc(nlDatum(kerstVroegst))}, dan zijn alle keuzes hieronder er naar verwachting vóór 24 december.</p>` : ''}<p class="by">Door de redactie van Kadoly · bijgewerkt ${esc(ctx.datum || g.bijgewerkt)}${redactioneel ? '' : ' · prijzen van vandaag'}</p>
<p class="lead">${esc(g.llmOpening || g.kort)}</p></div>
${hero ? koopblok(hero, 'eerste', true) : (ctaKaart || keuzeKaart)}
<h2>In het kort</h2><ul class="kort">${kortLijst.map(z => `<li>${V}<span>${esc(z)}</span></li>`).join('')}</ul>
${sit.length ? `<h2>${esc(g.tabelKop || 'Welke past bij jou?')}</h2><div class="sit">${sit.map(({ r, x }) => `<a href="#p-${esc(x.id)}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" width="64" height="64">` : '<span></span>'}<div><b>${esc(r.situatie)}</b><span>${esc(r.advies)} ${esc(x.naam)}, ${euro(x.prijs)}</span></div></a>`).join('')}</div>` : ''}
${!redactioneel && items.length > 1 ? `<h2>Alle keuzes, met wat de maker zegt</h2>${items.slice(1).map((x, i) => koopblok(x, 'keuze' + (i + 2), false)).join('')}` : ''}
${metSpecs.length >= 3 ? `<h2>Naast elkaar</h2><table class="vg"><tr><th>Product</th><th>Belangrijkste</th><th>Prijs</th></tr>${metSpecs.map(x => `<tr><td><a href="#p-${esc(x.id)}">${esc(x.naam)}</a></td><td>${esc(x.specs.slice(0, 2).map(s => s[1]).join(', '))}</td><td>${euro(x.prijs)}</td></tr>`).join('')}</table>` : ''}
${redactioneel ? '<h2 id="keuze-per-situatie">Welke keuze past bij jou?</h2><div class="sit">' + g.vergelijk.map(([situatie,advies]) => '<div><b>' + esc(situatie) + '</b><span>' + esc(advies) + '</span></div>').join('') + '</div>' : ''}
<div class="ui">${(g.uitleg || []).map(b => `<h2>${esc(b.kop)}</h2>${b.alineas.map(p => `<p>${esc(p)}</p>`).join('')}`).join('')}</div>
${(g.faq || []).length ? `<h2>Veelgestelde vragen</h2>${g.faq.map((f, i) => `<details class="faq"${i === 0 ? ' open' : ''}><summary>${esc(f.v)}</summary><p>${esc(f.a)}</p></details>`).join('')}` : ''}
${uniek.length ? `<h2>${esc(ctx.alleKop || 'Meer bij Kadoly')}</h2><div class="alle">${uniek.slice(0, 8).map(p => `<a href="${GK}/naar/${encodeURIComponent(p.pid)}?g=${encodeURIComponent(slug)}&amp;b=alle&amp;a=k" rel="nofollow">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" width="300" height="300">` : ''}<span>${esc(p.naam)}</span><b>${euro(p.prijs)}</b></a>`).join('')}</div>${alle.length > uniek.slice(0, 8).length ? `<a class="meer" href="${GK}/zoek?q=${encodeURIComponent(ctx.alleZoek || g.h1.split(':')[0])}">Bekijk alle ${alle.length} →</a>` : ''}` : ''}
${redactioneel ? (items.length ? (hero.soort === 'b' ? '<p>De productspecificaties komen van de aanbieder. De studies beoordelen deze producten niet.</p>' : '<h2>Over ons assortiment</h2><p>Kadoly verkoopt deze sieraden. De productgegevens komen van de winkel en fabrikant. De genoemde onderzoeken testen deze sieraden niet.</p>') + items.slice(1).map((x,i)=>koopblok(x,'keuze'+(i+2),false)).join('') : '<p>' + esc(g.zonderProducten || 'Kadoly publiceert deze keuzehulp. Voor deze categorie tonen we hier geen winkelproducten.') + '</p>') : `<h2>Kopen bij Kadoly</h2><div class="kk"><dl>
<div><dt>Verkoper</dt><dd>Kadoly, ADSFAIR B.V., Albert Plesmanplein 20, Gouda · KVK 60126035</dd></div>
<div><dt>Prijs</dt><dd>Inclusief verzending en btw, met track &amp; trace</dd></div>
<div><dt>Betalen</dt><dd>iDEAL, PayPal, Apple Pay of Klarna</dd></div>
<div><dt>Bedenktijd</dt><dd>14 dagen. <a href="https://kadoly.com/returns">Zo werkt retourneren</a></dd></div>
<div><dt>Keurmerk</dt><dd>Gekeurd door WebwinkelKeur</dd></div>
<div><dt>Vragen</dt><dd>Henkjan van Kadoly antwoordt zelf, ook op WhatsApp</dd></div>
</dl><a class="wa" href="https://wa.me/${WA}" rel="nofollow noopener" target="_blank">App Henkjan van Kadoly</a></div>
<h2>Zo kozen we</h2><p>${esc(g.zoKozenWe || '')}</p>`}
${ctx.bronnenHtml || ''}
${ctx.chatHtml ? `<section class="gpt" id="vraag" data-kx-onder aria-label="Vraag het Kadoly"><div class="gpt-k">${MERK(40)}<div><h2 class="gpt-t">Vraag het Kadoly</h2><p class="gpt-s">Meteen antwoord uit de winkel. Eerlijk, ook als iets niet past.</p></div></div>${ctx.chatHtml}</section>` : ''}
${ctx.chatHtml ? `<script>(function(){var SL=${JSON.stringify(slug)};function E(t){return String(t||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}function sid(){try{var s=localStorage.getItem('kzsid');if(!s){s=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('kzsid',s)}return s}catch(e){return''}}
document.querySelectorAll('.kv').forEach(function(k){var n=k.getAttribute('data-kvn'),A=k.querySelector('.kv-a'),P=k.querySelector('.kv-ps'),F=k.querySelector('form'),I=F.querySelector('input'),H=[],bezig=0;
function pills(l){P.innerHTML='';l.slice(0,3).forEach(function(q){var b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=function(){vraag(q)};P.appendChild(b)})}
function vraag(q){q=String(q||'').trim();if(!q||bezig)return;bezig=1;var rest=[].map.call(P.querySelectorAll('button'),function(b){return b.textContent}).filter(function(x){return x!==q});P.innerHTML='';var qe=document.createElement('p');qe.className='kv-q';qe.textContent=q;A.appendChild(qe);var r=document.createElement('div');r.className='kv-r';r.innerHTML='<span class="kv-d"><i></i><i></i><i></i></span>';A.appendChild(r);
fetch('/api/keuze-tools?tool=intentie&op=chat',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({site:'kadoly',slug:SL,v:'Over '+n+': '+q,h:H.slice(-4),sid:sid()})}).then(function(x){return x.json()}).then(function(j){if(!j||!j.ok||!j.a)throw 0;return j}).catch(function(){return{a:'Dat lukt nu even niet. Probeer het zo nog eens.'}}).then(function(j){H.push(['v',q],['k',String(j.a)]);var h='<p>'+E(j.a)+'</p>';if(j.vervolg)h+='<p>'+E(j.vervolg)+'</p>';var nl=n.toLowerCase().slice(0,18),alt=(j.producten||[]).filter(function(x){return x&&x.u&&String(x.n||'').toLowerCase().slice(0,18)!==nl})[0];if(alt)h+='<a class="kv-alt" href="'+E(alt.u)+'"><span>Of bekijk <b>'+E(alt.n)+'</b>'+(alt.p?' · '+E(alt.p):'')+'</span><i aria-hidden="true">&#8594;</i></a>';r.innerHTML=h;bezig=0;pills(j.vervolg&&j.opties&&j.opties.length?j.opties:rest)})}
P.querySelectorAll('[data-kv]').forEach(function(b){b.onclick=function(){vraag(b.getAttribute('data-kv'))}});F.addEventListener('submit',function(e){e.preventDefault();var t=I.value;I.value='';vraag(t)})})})();</script>` : ''}
</main>
<footer class="voet"><div>© ${new Date().getFullYear()} Kadoly · ADSFAIR B.V. · KVK 60126035 · <a href="https://kadoly.com/shipping">Verzending</a><a href="https://kadoly.com/returns">Retour</a><a href="https://kadoly.com/privacy">Privacy</a></div></footer>
${hero ? `<div class="sb"><div class="sb-in">${hero.img ? `<img src="${esc(hero.img)}" alt="" width="48" height="48">` : '<span></span>'}<div><b>${esc(hero.naam)}</b><span>${euro(hero.prijs)}</span></div><a class="kb-buy" href="${esc(koop(hero, 'balk'))}" rel="${rel(hero)}"${doel(hero)}>${hero.soort === 'b' ? 'Naar bol.com' : 'Nu kopen'}</a></div></div>` : ''}
${voorbeeld ? '' : `<script>(function(){var g=${JSON.stringify(slug)};function t(s){try{navigator.sendBeacon('/gidstel?g='+encodeURIComponent(g)+'&s='+s)}catch(e){}}${bronScript}t('v-'+gidsBron(document.referrer||''));var F='',FB=null;try{F=document.documentElement.getAttribute('data-f');FB=F&&document.querySelector('.kb-sl img[data-b]');if(FB){t('f-'+F);var sw=0;document.querySelectorAll('.kb-sl').forEach(function(l){l.addEventListener('scroll',function(){if(!sw&&l.scrollLeft>40){sw=1;t('f-'+F+'-s')}},{passive:true})})}}catch(e){}document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';if(/partner\\.bol\\.com/.test(h))t('bol');else if(/a=k/.test(h)){t('koop');if(FB)t('f-'+F+'-k')}else if(/a=p/.test(h))t('details')},true)})();</script><script src="https://go.kadoly.com/cm.js" data-site="kadolygids" data-modal="kadolygids" data-pt="gids" async></script>`}
</body></html>`;
}
