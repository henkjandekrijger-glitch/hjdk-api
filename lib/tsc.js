import {quoteGuideSlug,quoteGuideCopy,quoteGuideBody,dentalSearchQuestions} from './tsc-search-intent.js';
// todayin surgery: onafhankelijke wereldwijde keuzehulp voor chirurgie thuis en in het buitenland (Henkjan 14 nov 2026). Voorlopig op
// Sinds 18 nov 2026 onder de keuzehulpen: keuzehulp.best/chirurgie (Henkjan: "Zet surgery ook onder de keuze hulpen"); daarvoor todayin.email/surgery (Henkjan: "Nee niet kopen . Wil naam laten marineren"); todayin site/vercel.json stuurt /surgery/* door naar
// keuzehulp.best/true-surgery?p=<pad> (geen /api/-pad, dus geen noindex-header). Rechtstreeks testen: hjdk-api-henq.vercel.app/true-surgery?p=
// Opbouw van elke pagina: titel, de chat (prominent, lerend: lib/tsc-chat.js), het korte antwoord met bron, rekenhulp, secties, vragen,
// aanmelding voor de ochtendmail per route (lib/tsc-mail.js), bronnen. Data en bronnen: lib/tsc-data.js. Nieuws voor de mail: data/tsc-nieuws.json.
import { SITE, SRC, HOME, HOMES, PAGES, CHECK, NAAM, BASIS_TAAL, absUrl } from './tsc-data.js';
import ROUTES from '../data/tsc-routes.json' with { type: 'json' };
import { RANK_SLUGS, LIJSTEN } from './tsc-rank.js';
import { reviewRanking } from './tsc-reviewrank.js';
import { metHuisstijl } from './huisstijl.js';
import { choiceHome, choiceRanking, choiceLd, choiceCopy, choiceTitle, choiceDescription, CHOICE_CSS } from './tsc-ranking-ui.js';

import { catalogSlug, PROCEDURES } from './tsc-catalog.js';
import { signupBlock, preferencesBlock, privacyBody } from './tsc-signup.js';
import { SURGERY_FAVICON } from './tsc-design.js';
import { providerEntries, PROVIDER_SLUGS, providerPage, rankSummary, rankDescription, DATA_SLUGS, dataPage, COMPARE_SLUGS, comparePage, ABOUT_SLUGS, aboutPage, aboutSlug, providerUrls, PROVIDER_DATE, PV_CSS } from './tsc-provider.js';
import { LOOK_CSS, LOOK_DIALOG_CSS, ACCENT } from './tsc-look.js';
import { FN_JS } from './funnel.js'; // funnel per persoon via Clickmind, net als de andere keuzehulpen (18 nov 2026)
import { relatedBlock, rankSeoTitle } from './tsc-links.js';
import { dentalHub, dentalSlug, dentalCopy, dentalChatQuestions, newsletterPreview, previewSlug, dentalPrices, quoteChecklist } from './tsc-dental.js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IXKEY = '5d0c2e7a9b8f4e61a3c7d2b9e0f1a6c4';
const hostVan = req => String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
const beschermd = req => /\.vercel\.app$/.test(hostVan(req));
// per taal een eigen keuzehulp (20 nov 2026): whichtobuy.best/surgery (en), keuzehulp.best/chirurgie (nl), kaufberater.best/chirurgie (de)
const hostTaal = req => { const h = hostVan(req); return /whichtobuy/.test(h) ? 'en' : /kaufberater/.test(h) ? 'de' : 'nl'; };
const base = req => beschermd(req) ? 'https://' + hostVan(req) + '/true-surgery?p=' : BASIS_TAAL[hostTaal(req)];
// IndexNow per host: elke keuzehulp meldt alleen zijn eigen adressen, met de sleutel op zijn eigen pad
async function ixStuur(slugs) {
  const uit = {};
  for (const t of ['en', 'nl', 'de']) { const urls = slugs.filter(x => taalVan(x) === t).map(canon); if (!urls.length) continue;
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(BASIS_TAAL[t]).host, key: IXKEY, keyLocation: BASIS_TAAL[t] + '/' + IXKEY + '.txt', urlList: urls }) }).catch(e => ({ status: String(e.message || e) }));
    uit[t] = r.status; }
  return { status: Object.values(uit).every(x => x === 200 || x === 202) ? 200 : Object.values(uit)[0], per: uit };
}
const link = (b, slug) => b.includes('?') ? b + encodeURIComponent(slug) : b + (slug ? '/' + slug : '');
const canon = slug => absUrl(slug);
const taalVan = slug => /^nl(\/|$)/.test(slug) ? 'nl' : /^de(\/|$)/.test(slug) ? 'de' : 'en';

const L = {
  en: { chatH: 'Ask anything about this page', chatPh: 'Type your question', chatK: 'Ask', chatNote: 'Answers come only from this site and its sources (an AI may help word them). Please leave out personal health details. Information, not medical advice.', mailH: 'Get what changes for your route, every morning', mailP: 'Prices, rules and warnings for this route, only on days when something changes. Every fact with its source.', mailK: 'Send me the morning mail', mailPh: 'Your email', mailOk: 'Check your inbox and confirm. Then you get the latest changes for this route right away.', mailFout: 'That did not work. Check your email address.', mailNote: 'Free. One click to unsubscribe. We store your email and selected route for these updates.', van: 'I live in', upd: 'Updated', elk: 'Every number links to its source.', vragen: 'Questions', check: 'Check the surgeon', bronnen: 'Sources', com: 'commercial source', gidsen: 'Guides', calcH: 'Your true cost', calcP: 'Prefilled with typical figures. Change any field to your own quote.', cAbroad: 'Price abroad (your quote)', cHome: 'Price at home (your quote)', cFlight: 'Return flight per person', cNights: 'Nights you must stay', cNight: 'Hotel per night', cComp: 'Companion travelling with you', ja: 'Yes', nee: 'No', cExtra: 'Medicine, garments, check-ups at home', cTot: 'True cost abroad', cSave: 'You save about {x} against home, before any complication.', cNo: 'At these numbers, home is not more expensive.', voet: 'is independent: no clinic pays to be listed or ranked. Information, not medical advice.', checkIn: 'How to check a surgeon in', meer: 'Read the guide', bezig: 'Looking it up', niet: 'Page not found', alle: 'All guides', thuisH: 'What surgery really costs, at home and abroad', thuisP: 'Independent guides for people who consider surgery: the full cost against home, what insurance pays, the rules in the destination and how to check who operates. No clinic pays to be listed. Every number links to its source.', waar: 'Where people go', waarP: 'The most travelled routes, with the evidence behind them. More guides follow.', taalK: 'Language' },
  nl: { chatH: 'Vraag alles over deze pagina', chatPh: 'Typ je vraag', chatK: 'Vraag', chatNote: 'Antwoorden komen alleen uit deze site en haar bronnen (soms helpt een AI met de formulering). Zet er geen persoonlijke medische details in. Informatie, geen medisch advies.', mailH: 'Elke ochtend wat er verandert voor jouw route', mailP: 'Prijzen, regels en waarschuwingen voor deze route, alleen op dagen dat er iets verandert. Elk feit met bron.', mailK: 'Stuur me de ochtendmail', mailPh: 'Je e-mailadres', mailOk: 'Kijk in je mail en bevestig. Dan krijg je meteen de laatste veranderingen voor deze route.', mailFout: 'Dat lukte niet. Klopt je e-mailadres?', mailNote: 'Gratis. Afmelden met één klik. We bewaren je e-mail en gekozen route voor deze updates.', van: 'Ik woon in', upd: 'Bijgewerkt', elk: 'Elk getal linkt naar de bron.', vragen: 'Vragen', check: 'Check de chirurg', bronnen: 'Bronnen', com: 'commerciële bron', gidsen: 'Gidsen', calcH: 'Wat het jou echt kost', calcP: 'Ingevuld met gangbare bedragen. Pas elk veld aan naar je eigen offerte.', cAbroad: 'Prijs in het buitenland (je offerte)', cHome: 'Prijs in Nederland (je offerte)', cFlight: 'Retourvlucht per persoon', cNights: 'Nachten die je moet blijven', cNight: 'Hotel per nacht', cComp: 'Iemand reist met je mee', ja: 'Ja', nee: 'Nee', cExtra: 'Medicijnen, kleding, controles thuis', cTot: 'Echte kosten in het buitenland', cSave: 'Je bespaart ongeveer {x} tegenover thuis, zonder complicaties.', cNo: 'Met deze bedragen is thuis niet duurder.', voet: 'is onafhankelijk: geen kliniek betaalt voor een plek of ranking. Informatie, geen medisch advies.', checkIn: 'Zo check je een chirurg in', meer: 'Lees de gids', bezig: 'Even zoeken', niet: 'Pagina niet gevonden', alle: 'Alle gidsen', thuisH: 'Wat een operatie echt kost, thuis en in het buitenland', thuisP: 'Onafhankelijke gidsen voor wie een operatie overweegt: de hele prijs tegenover thuis, wat de verzekering betaalt, de regels in het land en hoe je checkt wie opereert. Geen kliniek betaalt voor een plek. Elk getal linkt naar de bron.', waar: 'Waar mensen heen gaan', waarP: 'De drukste routes, met het bewijs erachter.', taalK: 'Taal' },
  de: { chatH: 'Fragen Sie alles zu dieser Seite', chatPh: 'Ihre Frage', chatK: 'Fragen', chatNote: 'Antworten kommen nur aus dieser Seite und ihren Quellen (manchmal formuliert eine KI mit). Bitte keine persönlichen Gesundheitsdaten. Information, keine medizinische Beratung.', mailH: 'Jeden Morgen, was sich für Ihre Route ändert', mailP: 'Preise, Regeln und Warnungen für diese Route, nur an Tagen, an denen sich etwas ändert. Jede Angabe mit Quelle.', mailK: 'Morgenmail schicken', mailPh: 'Ihre E-Mail-Adresse', mailOk: 'Bitte bestätigen Sie in Ihrem Postfach. Dann kommen sofort die letzten Änderungen für diese Route.', mailFout: 'Das hat nicht geklappt. Stimmt Ihre E-Mail-Adresse?', mailNote: 'Kostenlos. Abmelden mit einem Klick. Wir speichern Ihre E-Mail und gewählte Route für diese Updates.', van: 'Ich wohne in', upd: 'Aktualisiert', elk: 'Jede Zahl ist mit ihrer Quelle verlinkt.', vragen: 'Fragen', check: 'Chirurgen prüfen', bronnen: 'Quellen', com: 'kommerzielle Quelle', gidsen: 'Ratgeber', calcH: 'Ihre echten Kosten', calcP: 'Mit üblichen Beträgen vorausgefüllt. Ändern Sie jedes Feld auf Ihr eigenes Angebot.', cAbroad: 'Preis im Ausland (Ihr Angebot)', cHome: 'Preis in Deutschland (Ihr Angebot)', cFlight: 'Hin- und Rückflug pro Person', cNights: 'Nächte vor Ort', cNight: 'Hotel pro Nacht', cComp: 'Begleitperson reist mit', ja: 'Ja', nee: 'Nein', cExtra: 'Medikamente, Kompressionswäsche, Kontrollen zu Hause', cTot: 'Echte Kosten im Ausland', cSave: 'Sie sparen etwa {x} gegenüber zu Hause, ohne Komplikationen.', cNo: 'Mit diesen Beträgen ist zu Hause nicht teurer.', voet: 'ist unabhängig: Keine Klinik zahlt für einen Platz oder ein Ranking. Information, keine medizinische Beratung.', checkIn: 'So prüfen Sie einen Chirurgen in', meer: 'Zum Ratgeber', bezig: 'Ich suche', niet: 'Seite nicht gefunden', alle: 'Alle Ratgeber', thuisH: 'Was eine Operation wirklich kostet, zu Hause und im Ausland', thuisP: 'Unabhängige Ratgeber für alle, die eine Operation erwägen: der ganze Preis gegenüber zu Hause, was die Kasse zahlt, die Regeln im Zielland und wie Sie prüfen, wer operiert. Keine Klinik zahlt für einen Platz. Jede Zahl mit Quelle.', waar: 'Wohin Menschen reisen', waarP: 'Die meistgereisten Routen, mit Belegen.', taalK: 'Sprache' }
};

function cite(t, used) {
  return esc(t).replace(/\[([a-zA-Z0-9]+)\]/g, (m, k) => { const s = SRC[k]; if (!s) return ''; if (!used.includes(k)) used.push(k); const n = used.indexOf(k) + 1; return '<sup><a href="#bron-' + n + '">' + n + '</a></sup>'; });
}
const bronnen = (used, t) => used.length ? '<section class="bron"><h2>' + esc(t.bronnen) + '</h2><ol>' + used.map((k, i) => '<li id="bron-' + (i + 1) + '"><a href="' + esc(SRC[k].u) + '" rel="nofollow noopener" target="_blank">' + esc(SRC[k].t) + '</a>' + (SRC[k].commercial ? ' <span class="com">(' + esc(t.com) + ')</span>' : '') + '</li>').join('') + '</ol></section>' : '';

const CSS = ':root{--ink:#111113;--zacht:#4B5563;--line:#E5E7EB;--acc:#2B47C4;--acc2:#EEF1FC;--bg:#fff}@media (prefers-color-scheme:dark){:root{--ink:#F2F3F5;--zacht:#C4C8D0;--line:#2A2D35;--acc:#A6B5FF;--acc2:#202B50;--bg:#0E0F12}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.6 Inter,-apple-system,Segoe UI,Helvetica,Arial,sans-serif}a{color:var(--acc)}.wrap{max-width:780px;margin:0 auto;padding:0 16px}header{border-bottom:1px solid var(--line)}header .wrap{display:flex;align-items:center;justify-content:space-between;min-height:60px;gap:16px}.mark{font-weight:700;font-size:18px;text-decoration:none;color:var(--ink)}.mark em{font-style:normal;color:var(--acc)}.tl{font-size:16px}.tl a{margin-left:12px;text-decoration:none}.tl a[aria-current]{font-weight:700;color:var(--ink)}main{padding:28px 0 24px}h1{font-size:clamp(30px,5vw,40px);line-height:1.15;letter-spacing:-.02em;margin:0 0 18px;font-weight:700}h2{font-size:24px;line-height:1.25;margin:40px 0 10px;font-weight:700}.answer{background:var(--acc2);border-radius:16px;padding:18px 20px;margin:24px 0}.answer p{margin:0}.meta{font-size:16px;color:var(--zacht)}.chat{border:1px solid var(--line);border-radius:10px;padding:18px;margin:0 0 8px}.chat h2{margin:0 0 10px;font-size:18px}.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;padding:0;list-style:none}.chips button{font:inherit;font-size:16px;text-align:left;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:12px;padding:8px 12px;cursor:pointer}.chips button:hover{border-color:var(--acc)}.log{margin:0 0 12px}.log p{margin:0 0 10px}.log .u{font-weight:700}.log .k{background:var(--acc2);border-radius:12px;padding:10px 14px}.cf{display:flex;gap:8px}.cf input,.mf input,.mf select{flex:1;min-width:0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font:inherit;font-size:16px;background:var(--bg);color:var(--ink)}.b{font:inherit;font-size:16px;font-weight:700;border:0;border-radius:8px;background:var(--acc);color:#fff;padding:12px 20px;cursor:pointer;white-space:nowrap}.klein{font-size:13px;color:var(--zacht);margin:10px 0 0}.mail{background:var(--acc2);border-radius:18px;padding:20px;margin:32px 0}.mail h2{margin:0 0 6px;font-size:24px}.mail p{margin:0 0 12px}.mf{display:grid;gap:10px}.calc{border:1px solid var(--line);border-radius:16px;padding:18px;margin:24px 0}.calc h2{margin:0 0 6px}.calc label{display:block;font-size:16px;margin:10px 0 4px}.calc input,.calc select{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;font-size:16px;background:var(--bg);color:var(--ink)}.calc .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.calc .out{margin-top:16px;padding:14px 16px;border-radius:12px;background:var(--acc2)}.calc .out strong{font-size:24px}ul,ol{padding-left:22px}li{margin:6px 0}details{border-top:1px solid var(--line);padding:12px 0}summary{cursor:pointer;font-weight:700}.bron{font-size:16px}.com{color:var(--zacht)}.cards{display:grid;gap:12px;grid-template-columns:1fr 1fr;padding:0;list-style:none}.cards li{border:1px solid var(--line);border-radius:14px;padding:14px 16px}.cards a{font-weight:700;text-decoration:none}footer{border-top:1px solid var(--line);margin-top:40px;padding:20px 0 40px;font-size:16px;color:var(--zacht)}@media(max-width:640px){.cards,.calc .row{grid-template-columns:1fr}.cf{flex-direction:column}}';

// telt één browserlanding per UTC-dag; JavaScript alleen bewijst niet dat dit een mens is
const TEL_JS = b => '(function(){try{var u=new URL(location.href),ua=navigator.userAgent||"",dag=(new Date).toISOString().slice(0,10),k="tsc:visit:"+dag;if(u.searchParams.has("controle")||navigator.webdriver||/HeadlessChrome|Playwright|Puppeteer|PhantomJS/i.test(ua)||document.visibilityState==="hidden")return;try{if(localStorage.getItem(k))return}catch(e){}var r=document.referrer||"",s=u.searchParams.get("bron")||"",h="";try{h=r?new URL(r).hostname:""}catch(e){}var paid=/^(?:cpc|ppc|paid|paid_social|paid_search|display|push|native|cpm)$/i.test(u.searchParams.get("utm_medium")||""),bron=paid?"paid":s==="mail"?"mail":/google\\./.test(h)?"google":/bing\\.|duckduckgo|yahoo|ecosia|qwant/.test(h)?"zoek":/chatgpt|openai|perplexity|claude\\.ai|gemini|copilot|you\\.com/.test(h)||/chatgpt|perplexity/.test(u.searchParams.get("utm_source")||"")?"ai":/(keuzehulp|whichtobuy|kaufberater)\\.best$|todayin\\.email$/.test(h)?"intern":h?"ander":"direct";var g=0;function go(){if(g||document.visibilityState==="hidden")return;g=1;try{localStorage.setItem(k,"1")}catch(e){}navigator.sendBeacon&&navigator.sendBeacon(' + JSON.stringify(link(b, 'tel')) + ',JSON.stringify({p:document.documentElement.getAttribute("data-slug")||"",b:bron,c:u.searchParams.get("utm_campaign")==="implantaatcheck"?(u.searchParams.get("utm_content")||"").slice(0,30):""}))}setTimeout(go,10000);addEventListener("scroll",go,{once:true,passive:true});addEventListener("pointerdown",go,{once:true})}catch(e){}})();';

// Sinds 20 nov 2026 de chat van alle keuzehulpen (lib/kzux.js via lib/chirurgie.js chatVoor), ook op deze pagina's: één chat (Henkjan). De oude tsc-chat hieronder blijft voor oude pagina's in een cache.
function chatBlok(b, slug, pg, t, taal, volgorde) { return CHAT_VOOR ? CHAT_VOOR(slug, taal, (pg && (pg.h1 || pg.term)) || '', (pg && pg.faq) || []) : chatBlokOud(b, slug, pg, t, taal, volgorde); }
let CHAT_VOOR = null;
function chatBlokOud(b, slug, pg, t, taal, volgorde) {
  const faq = (pg && pg.faq) || [];
  const idx = faq.map((f, i) => i).sort((x, y) => (volgorde[y] || 0) - (volgorde[x] || 0) || x - y).slice(0, 3);
  const chips = idx.map(i => '<li><button type="button" data-i="' + i + '">' + esc(faq[i].q) + '</button></li>').join('');
  const A = faq.map(f => f.a);
  return '<section class="chat" id="vraag" aria-label="' + esc(t.chatH) + '"><h2>' + esc(t.chatH) + '</h2><ul class="chips">' + chips + '</ul><div class="log" id="tsc-log" aria-live="polite"></div><form class="cf" id="tsc-f"><input id="tsc-i" maxlength="500" placeholder="' + esc(t.chatPh) + '" aria-label="' + esc(t.chatPh) + '" autocomplete="off"><button class="b" type="submit">' + esc(t.chatK) + '</button></form><p class="klein">' + esc(t.chatNote) + '</p></section>' +
    '<script>(function(){var A=' + JSON.stringify(A).replace(/</g, '\\u003c') + ',E=' + JSON.stringify(link(b, 'chat')) + ',S=' + JSON.stringify(slug) + ',T=' + JSON.stringify(taal) + ',B=' + JSON.stringify(b) + ',H=[],d=document,log=d.getElementById("tsc-log"),f=d.getElementById("tsc-f"),inp=d.getElementById("tsc-i"),bz=0;function rij(c,x){var p=d.createElement("p");p.className=c;p.textContent=x;log.appendChild(p);return p}function lnk(p,s){if(!s)return;var a=d.createElement("a");a.href=B.indexOf("?")>0?B+encodeURIComponent(s):B+"/"+s;a.textContent=" ' + esc(t.meer).replace(/"/g, '') + '";p.appendChild(a)}function post(o){return fetch(E,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(o),credentials:"omit"}).then(function(r){return r.json()})}d.querySelectorAll("#vraag .chips button").forEach(function(btn){btn.onclick=function(){var i=+btn.getAttribute("data-i");rij("u",btn.textContent);rij("k",A[i]);H.push(["u",btn.textContent],["k",A[i]]);post({tik:i,s:S})["catch"](function(){})}});f.onsubmit=function(e){e.preventDefault();var v=String(inp.value||"").trim();if(v.length<3||bz)return;bz=1;inp.value="";rij("u",v);var w=rij("k",' + JSON.stringify(t.bezig + '...') + ');post({v:v,s:S,taal:T,hist:H.slice(-6)}).then(function(j){w.textContent=(j&&j.a)||"";if(j&&j.pagina&&j.pagina!==S)lnk(w,j.pagina);H.push(["u",v],["k",w.textContent]);if(j&&j.weet===false){var m=d.getElementById("mail");if(m)m.scrollIntoView({behavior:"smooth",block:"center"})}})["catch"](function(){w.textContent="..."}).then(function(){bz=0})}})();</script>';
}

function mailBlok(b, slug, pg, t, taal) { return signupBlock(b, slug, pg, taal); }

function shell(b, slug, taal, title, desc, body, ld, alts, noindex) {
  if (!noindex && slug && slug !== 'nl' && slug !== 'de') body += relatedBlock(x => link(b, x), slug, taal, body);
  const t = L[taal], url = canon(slug);
  const hl = alts && alts.length > 1 ? alts.map(([s, tl]) => '<link rel="alternate" hreflang="' + tl + '" href="' + esc(canon(s)) + '">').join('') + '<link rel="alternate" hreflang="x-default" href="' + esc(canon((alts.find(a => a[1] === 'en') || alts[0])[0])) + '">' : '';
  const talen = [['en', ''], ['nl', 'nl'], ['de', 'de']].map(([tl, fallback]) => [tl, (alts || []).find(a => a[1] === tl)?.[0] ?? fallback]).map(([tl, s]) => '<a href="' + esc(canon(s)) + '"' + (tl === taal ? ' aria-current="page"' : '') + ' hreflang="' + tl + '">' + tl.toUpperCase() + '</a>').join('');
  return '<!doctype html><html lang="' + taal + '" data-slug="' + esc(slug) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="' + ACCENT + '"><link rel="icon" type="image/svg+xml" href="' + esc(canon('favicon.svg')) + '?v=4"><title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '"><link rel="canonical" href="' + esc(url) + '">' + hl + '<meta name="robots" content="' + (noindex ? 'noindex' : 'index,follow,max-snippet:-1') + '"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '"><meta property="og:type" content="article"><meta property="og:url" content="' + esc(url) + '"><meta property="og:site_name" content="' + esc(SITE.name) + '"><link rel="alternate" type="text/plain" href="' + esc(SITE.base + '/llms.txt') + '"><style>' + CSS + CHOICE_CSS + PV_CSS + LOOK_CSS + LOOK_DIALOG_CSS + '</style>' + (ld ? '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>' : '') + '<script src="https://whichtobuy.best/cm.js" data-site="surgery" async></script></head><body' + (body.includes('class="s-choice"') ? ' class="choice-wide"' : '') + '><header><div class="wrap"><a class="mark" href="' + esc(link(b, taal === 'en' ? '' : taal)) + '">' + esc(NAAM[taal] || NAAM.en) + '</a><nav class="tl" aria-label="' + esc(t.taalK) + '">' + talen + '</nav></div></header><main><div class="wrap">' + body + '</div></main><footer><div class="wrap">' + esc(SITE.name) + ' ' + esc(t.voet) + ' ' + esc(t.upd) + ' ' + SITE.updated + '. <a href="https://adsfair.xyz">AdsFair B.V.</a>, Gouda, ' + ({ en: 'the Netherlands', nl: 'Nederland', de: 'Niederlande' }[taal]) + '. <a href="' + esc(link(b, aboutSlug(taal))) + '">' + ({ en: 'About and method', nl: 'Over ons en methode', de: 'Über uns und Methode' }[taal]) + '</a></div></footer><script>' + TEL_JS(b) + '</script>' + FN_JS(slug || 'chirurgie') + '</body></html>';
}

function calcBlok(c, taal, t) {
  const homes = (HOMES[taal] || HOMES.en).filter(k => c.abroad[k] != null);
  const opts = homes.map(k => '<option value="' + k + '">' + esc(HOME[k].label) + '</option>').join('');
  const D = {}; homes.forEach(k => { D[k] = { cur: HOME[k].cur, abroad: c.abroad[k], home: c.home[k], flight: HOME[k].flight, night: HOME[k].night, extras: c.extras[k] }; });
  const loc = { en: 'en', nl: 'nl-NL', de: 'de-DE' }[taal];
  return '<section class="calc" id="calc"><h2>' + esc(t.calcH) + '</h2><p class="meta">' + esc(t.calcP) + '</p>' + (homes.length > 1 ? '<label for="tc-home">' + esc(t.van) + '</label><select id="tc-home">' + opts + '</select>' : '<input type="hidden" id="tc-home" value="' + homes[0] + '">') + '<div class="row"><div><label for="tc-abroad">' + esc(t.cAbroad) + '</label><input id="tc-abroad" type="number" inputmode="numeric"></div><div><label for="tc-homeprice">' + esc(t.cHome) + '</label><input id="tc-homeprice" type="number" inputmode="numeric"></div></div><div class="row"><div><label for="tc-flight">' + esc(t.cFlight) + '</label><input id="tc-flight" type="number" inputmode="numeric"></div><div><label for="tc-nights">' + esc(t.cNights) + '</label><input id="tc-nights" type="number" value="' + c.nights + '"></div></div><div class="row"><div><label for="tc-night">' + esc(t.cNight) + '</label><input id="tc-night" type="number" inputmode="numeric"></div><div><label for="tc-comp">' + esc(t.cComp) + '</label><select id="tc-comp"><option value="1">' + esc(t.ja) + '</option><option value="0">' + esc(t.nee) + '</option></select></div></div><label for="tc-extras">' + esc(t.cExtra) + '</label><input id="tc-extras" type="number" inputmode="numeric"><div class="out" id="tc-out" aria-live="polite"></div></section><script>(function(){var D=' + JSON.stringify(D) + ',T=' + JSON.stringify({ tot: t.cTot, save: t.cSave, no: t.cNo }) + ';function $(i){return document.getElementById(i)}function fill(){var d=D[$("tc-home").value];$("tc-abroad").value=d.abroad;$("tc-homeprice").value=d.home;$("tc-flight").value=d.flight;$("tc-night").value=d.night;$("tc-extras").value=d.extras;calc()}function n(i){return Number($(i).value)||0}function calc(){var d=D[$("tc-home").value],p=$("tc-comp").value==="1"?2:1,t=n("tc-abroad")+n("tc-flight")*p+n("tc-night")*n("tc-nights")+n("tc-extras"),s=n("tc-homeprice")-t,f=function(x){return d.cur+Math.round(x).toLocaleString(' + JSON.stringify(loc) + ')};$("tc-out").innerHTML=T.tot+": <strong>"+f(t)+"</strong><br>"+(s>0?T.save.replace("{x}",f(s)):T.no)}["tc-abroad","tc-homeprice","tc-flight","tc-nights","tc-night","tc-comp","tc-extras"].forEach(function(i){$(i).addEventListener("input",calc)});$("tc-home").addEventListener("change",fill);fill()})()</script>';
}

function verwantLink(b, v, t) {
  const k = v.replace(/^check-surgeon-/, '');
  if (RANK_SLUGS[v]) return '<li><a href="' + esc(link(b,v)) + '">' + esc(choiceTitle(LIJSTEN[RANK_SLUGS[v].id], RANK_SLUGS[v].taal)) + '</a></li>';
  if (v.startsWith('check-surgeon-') && CHECK[k]) return '<li><a href="' + esc(link(b, v)) + '">' + esc(L.en.checkIn + ' ' + CHECK[k].land) + '</a></li>';
  return PAGES[v] ? '<li><a href="' + esc(link(b, v)) + '">' + esc(PAGES[v].h1) + '</a></li>' : '';
}

function pagina(b, slug, pg, tik) {
  const taal = pg.taal || 'en', t = L[taal], used = [], updated = pg.updated || '2026-11-14';
  let body = '<h1>' + esc(pg.h1) + '</h1><div class="answer"><p>' + cite(pg.kort, used) + '</p></div><p class="meta"><time datetime="' + updated + '">' + esc(t.upd) + ' ' + updated + '</time> · ' + esc(t.elk) + '</p>' + mailBlok(b, slug, pg, t, taal) + chatBlok(b, slug, pg, t, taal, tik) + (pg.calc ? calcBlok(pg.calc, taal, t) : '');
  for (const s of pg.secties) { body += '<h2>' + esc(s.h) + '</h2>' + (s.p || []).map(x => '<p>' + cite(x, used) + '</p>').join('') + (s.l ? '<ol>' + s.l.map(x => '<li>' + cite(x, used) + '</li>').join('') + '</ol>' : ''); }
  body += '<h2>' + esc(t.vragen) + '</h2>' + pg.faq.map(f => '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>').join('');
  body += '<h2>' + esc(t.gidsen) + '</h2><ul class="cards">' + pg.verwant.map(v => verwantLink(b, v, t)).join('') + '</ul>';
  body += bronnen(used, t);
  const alts = pg.alt ? Object.entries(PAGES).filter(([, p]) => p.alt === pg.alt).map(([s, p]) => [s, p.taal]) : null;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE.base + '#org', name: SITE.name, url: SITE.base },
    { '@type': 'Article', headline: pg.h1, description: pg.desc, inLanguage: taal, dateModified: updated, datePublished: pg.published || '2026-11-14', mainEntityOfPage: canon(slug), author: { '@id': SITE.base + '#org' }, publisher: { '@id': SITE.base + '#org' }, citation: used.map(k => SRC[k].u) },
    { '@type': 'FAQPage', mainEntity: pg.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] };
  return shell(b, slug, taal, pg.title, pg.desc, body, ld, alts);
}

function checkPagina(b, k, tik) {
  const c = CHECK[k], used = [], t = L.en, slug = 'check-surgeon-' + k;
  const pseudo = { ingreep: 'all', naar: k, faq: [{ q: 'How do I check a plastic surgeon in ' + c.land + '?', a: c.kort.replace(/\s*\[[a-zA-Z0-9]+\]/g, '') }] };
  const body = '<h1>How to check a plastic surgeon in ' + esc(c.land) + '</h1>' + '<div class="answer"><p>' + cite(c.kort, used) + '</p></div>' + mailBlok(b, slug, pseudo, t, 'en') + chatBlok(b, slug, pseudo, t, 'en', tik) + '<h2>Step by step</h2><ol>' + c.stappen.map(x => '<li>' + cite(x, used) + '</li>').join('') + '</ol><h2>What has gone wrong</h2><ul>' + c.risico.map(x => '<li>' + cite(x, used) + '</li>').join('') + '</ul><h2>Everywhere</h2><p>' + cite('ISAPS advises choosing a plastic surgeon who is a member of the national plastic surgery society, asking which accreditation the hospital has and who handles complications, and letting a travel agent arrange only travel and hotel, not medical contact. [isapsAbroad]', used) + '</p>' + bronnen(used, t);
  const title = 'How to check a plastic surgeon in ' + c.land + ' (2026)';
  return shell(b, slug, 'en', title, c.kort.replace(/\s*\[[a-zA-Z0-9]+\]/g, '').slice(0, 155), body, { '@context': 'https://schema.org', '@type': 'HowTo', name: title, inLanguage: 'en', step: c.stappen.map((x, i) => ({ '@type': 'HowToStep', position: i + 1, text: x.replace(/\s*\[[a-zA-Z0-9]+\]/g, '') })) });
}

// Link van een kaart in een ranglijst naar de eigen pagina van die kliniek of arts (lib/tsc-provider.js), als die bestaat.
const providerLink = b => { const pages = new Map(providerEntries().map(e => [e.list.id + '|' + e.provider.id, e])); return (k, taal) => { const e = pages.get((k.list_id || '') + '|' + String(k.id).replace(/-doctor-\d+$/, '')); return e ? link(b, e.slugs[taal]) : ''; }; };
// Pagina's uit lib/tsc-provider.js (kliniek of arts, datapagina, over ons): zelfde schil, aanmelding en chat als de rest.
function extraPagina(b, slug, taal, pg, tik) {
  const t = L[taal], pseudo = pg.pseudo || { ingreep: 'all', faq: pg.faq || [] };
  const body = pg.body.replace('<!--sc-mail-->', mailBlok(b, slug, pseudo, t, taal)).replace('<!--sc-help-->', pseudo.faq.length ? '<details class="sc-context"><summary>' + esc(t.chatH) + '</summary>' + chatBlok(b, slug, pseudo, t, taal, tik || {}) + '</details>' : '');
  return shell(b, slug, taal, pg.title, pg.desc, body, pg.ld, pg.alts);
}

// rankingpagina (lib/tsc-rank.js): titel, chat, kort antwoord, tabel, methode, kaart per kliniek met conclusie, te weinig data, correctie
function rankPagina(b, slug, info, tik) {
  const l = LIJSTEN[info.id], taal = info.taal, t = L[taal], tx = l.tekst[taal] || l.tekst.en, used = [];
  const cp = choiceCopy(taal), specific=dentalSearchQuestions(l.ingreep,taal), faqs=specific.length?specific:cp.qs.map((q,i)=>({q,a:cp.answers[i]}));
  const pseudo = { ingreep: l.ingreep, naar: l.naar, faq: faqs };
  let body = choiceRanking(l, taal, b, providerLink(b)).replace('<!--sc-mail-->',rankSummary(b,l,taal)+mailBlok(b,slug,pseudo,t,taal)).replace('<!--sc-help-->', '<details class="sc-context"><summary>' + esc(t.chatH) + '</summary>' + chatBlok(b, slug, pseudo, t, taal, tik) + '</details>');
  body += '<script>(function(){var f=document.getElementById("tsc-c"),n=document.getElementById("tsc-cn");if(!f)return;f.onsubmit=function(e){e.preventDefault();var k=document.getElementById("tsc-ck").value,x=document.getElementById("tsc-ct").value;if(String(x).length<10)return;f.querySelector("button").disabled=true;fetch(' + JSON.stringify(link(b, 'correctie')) + ',{method:"POST",headers:{"content-type":"application/json"},credentials:"omit",body:JSON.stringify({k:k,x:x,s:' + JSON.stringify(slug) + '})}).then(function(){f.remove();n.textContent=' + JSON.stringify({ en: 'Thank you. We check it and update the page if the source holds.', nl: 'Dank je. We kijken het na en passen de pagina aan als de bron klopt.', de: 'Danke. Wir prüfen es und ändern die Seite, wenn die Quelle stimmt.' }[taal]) + '})}})();</script>';
  body += '<section id="vragen"><h2>' + esc(t.vragen) + '</h2>' + faqs.map(f => '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + (f.source ? ' <a href="' + esc(f.source) + '" rel="nofollow noopener" target="_blank">' + esc(taal === 'nl' ? 'Bron' : taal === 'de' ? 'Quelle' : 'Source') + '</a>' : '') + '</p></details>').join('') + '</section>';
  body += bronnen(used, t);
  const alts = Object.entries(l.slugs).map(([tl, s]) => [s, tl]);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE.base + '#org', name: SITE.name, url: SITE.base },
    { '@type': 'CollectionPage', headline: choiceTitle(l, taal), description: choiceCopy(taal).rankingIntro, inLanguage: taal, dateModified: l.gecontroleerd, datePublished: l.gepubliceerd || l.gecontroleerd, mainEntityOfPage: canon(slug), author: { '@id': SITE.base + '#org' }, publisher: { '@id': SITE.base + '#org' } },
    ...choiceLd(l, taal, canon(slug)),
    { '@type':'BreadcrumbList', itemListElement:[{ '@type':'ListItem',position:1,name:NAAM[taal]||NAAM.en,item:canon(taal==='en'?'':taal) },{ '@type':'ListItem',position:2,name:cp.all,item:canon(catalogSlug(taal)) },{ '@type':'ListItem',position:3,name:choiceTitle(l,taal),item:canon(slug) }] },
    ...(faqs.length ? [{ '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : [])] };
  return shell(b, slug, taal, rankSeoTitle(l, taal), rankDescription(l, taal) || choiceDescription(l,taal), body, ld, alts.length > 1 ? alts : null, l.noindex);
}

// Startpagina als keuzehulp (20 nov 2026, Henkjan bij de startpagina: "Deze moet nog helemaal om naar keuzehulpen . Dan gaan we daar morgen campagne
// op doen pak de inhoud maar de keuzehulp skill"). Volgorde volgens skill keuzehulp-bouw: kruimel, H1, bijgewerkt, inleiding, het antwoord met de
// eerste keus (uit de ranking, met bron), de chat met de vragen van de pagina, de ingrepen, dan pas de aanmelding, de rest en de vragen.
const HK = {
  en: { kruim: 'Surgery', h1: 'Compare surgery clinics and doctors', upd: 'Updated', title: 'Compare surgery clinics and doctors at home and abroad', faqH: 'Questions' },
  nl: { kruim: 'Chirurgie', h1: 'Chirurgie vergelijken: klinieken en artsen', upd: 'Bijgewerkt', title: 'Chirurgie vergelijken: klinieken en artsen, ook in het buitenland', faqH: 'Vragen' },
  de: { kruim: 'Chirurgie', h1: 'Schönheitschirurgie: Kliniken und Ärzte vergleichen', upd: 'Aktualisiert', title: 'Schönheitschirurgie vergleichen: Kliniken und Ärzte, auch im Ausland', faqH: 'Fragen' },
};
const getal = (x, taal) => (Math.round(x * 10) / 10).toFixed(1).replace('.', taal === 'en' ? '.' : ',');
function eersteKeus(b, taal) {
  const l = LIJSTEN['hair-turkey']; if (!l) return null; const r = reviewRanking(l), top = r.ranked.slice(0, 3); if (!top.length) return null;
  const bron = x => x.review.sources.included.map(s => s.platform + ' ' + (s.aantal || '')).join(', ').trim();
  const t0 = top[0], href = link(b, l.slugs[taal] || l.slugs.en), n = r.ranked.length, sc = getal(t0.review.score, taal), plaats = t0.k.stad || '';
  const zin = { en: 'Most compared: hair transplant in Turkey. ' + t0.k.naam + (plaats ? ' in ' + plaats : '') + ' ranks first of ' + n + ' clinics on patient reviews (' + sc + ' out of 5; ' + bron(t0) + ').',
    nl: 'Het meest vergeleken: haartransplantatie in Turkije. ' + t0.k.naam + (plaats ? ' in ' + plaats : '') + ' staat op plek 1 van ' + n + ' klinieken op ervaringen van patiënten (' + sc + ' van 5; ' + bron(t0) + ').',
    de: 'Am häufigsten verglichen: Haartransplantation in der Türkei. ' + t0.k.naam + (plaats ? ' in ' + plaats : '') + ' liegt auf Platz 1 von ' + n + ' Kliniken nach Patientenbewertungen (' + sc + ' von 5; ' + bron(t0) + ').' }[taal];
  const na = { en: 'Then ' + top.slice(1).map(x => x.k.naam).join(' and ') + '. Every ranking shows its sources; it is not a medical quality score.',
    nl: 'Daarna ' + top.slice(1).map(x => x.k.naam).join(' en ') + '. Elke ranglijst toont zijn bronnen; het is geen medisch kwaliteitsoordeel.',
    de: 'Danach ' + top.slice(1).map(x => x.k.naam).join(' und ') + '. Jede Rangliste nennt ihre Quellen; sie ist keine medizinische Qualitätsbewertung.' }[taal];
  const q = { en: 'Which hair transplant clinic in Turkey has the best patient reviews?', nl: 'Welke kliniek voor haartransplantatie in Turkije heeft de beste ervaringen van patiënten?', de: 'Welche Klinik für Haartransplantation in der Türkei hat die besten Patientenbewertungen?' }[taal];
  return { zin, na, href, q, a: zin + ' ' + na, lijst: { en: 'See the full ranking', nl: 'Bekijk de hele ranglijst', de: 'Ganze Rangliste ansehen' }[taal] };
}
function homeFaq(taal, e) {
  const t = choiceCopy(taal), f = [];
  if (e) f.push({ q: e.q, a: e.a });
  f.push({ q: { en: 'How do you rank clinics and doctors?', nl: 'Hoe rangschikken jullie klinieken en artsen?', de: 'Wie ordnen Sie Kliniken und Ärzte?' }[taal], a: t.methodology });
  f.push({ q: { en: 'Which procedures and countries can I compare?', nl: 'Welke ingrepen en landen kan ik vergelijken?', de: 'Welche Eingriffe und Länder kann ich vergleichen?' }[taal], a: { en: PROCEDURES.length + ' procedures, with rankings for ' + Object.values(LIJSTEN).filter(l => !l.catalog).map(l => choiceTitle(l, 'en')).join(', ') + '.', nl: PROCEDURES.length + ' ingrepen, met ranglijsten voor ' + Object.values(LIJSTEN).filter(l => !l.catalog).map(l => choiceTitle(l, 'nl')).join(', ') + '.', de: PROCEDURES.length + ' Eingriffe, mit Ranglisten für ' + Object.values(LIJSTEN).filter(l => !l.catalog).map(l => choiceTitle(l, 'de')).join(', ') + '.' }[taal] });
  f.push({ q: { en: 'Is this medical advice?', nl: 'Is dit medisch advies?', de: 'Ist das eine medizinische Beratung?' }[taal], a: { en: 'No. We compare public sources such as patient reviews, registers and prices, and show where each figure comes from. Discuss your treatment with a doctor.', nl: 'Nee. We vergelijken openbare bronnen zoals ervaringen van patiënten, registers en prijzen, en laten zien waar elk getal vandaan komt. Bespreek je behandeling met een arts.', de: 'Nein. Wir vergleichen öffentliche Quellen wie Patientenbewertungen, Register und Preise und zeigen, woher jede Zahl stammt. Besprechen Sie Ihre Behandlung mit einem Arzt.' }[taal] });
  return f;
}
const VOET = { en: 'independent, nobody can buy a place', nl: 'onafhankelijk, niemand koopt een plek', de: 'unabhängig, niemand kann einen Platz kaufen' };
export function tscVoet(b, taal) { return '<footer class="voet1"><div class="wrap"><a href="https://keuzehulp.best/">keuzehulp.best</a> · ' + esc(VOET[taal] || VOET.en) + ' · <a href="' + esc(link(b, aboutSlug(taal))) + '">' + ({ en: 'About and method', nl: 'Over ons en methode', de: 'Über uns und Methode' }[taal]) + '</a> · <a href="https://keuzehulp.best/keuzehulp/privacy">Privacy</a> · AdsFair B.V., Gouda</div></footer>'; }
function home(b, taal, catalogOnly = false) {
  const t = choiceCopy(taal), slug = catalogOnly ? catalogSlug(taal) : taal === 'en' ? '' : taal;
  const title = catalogOnly ? t.directory + ' | keuzehulp.best' : HK[taal].title;
  const data = Object.entries(DATA_SLUGS()).filter(([, i]) => i.taal === taal), kop = { en: ['Check before you choose', 'How to check a plastic surgeon in', 'About and method'], nl: ['Controleer voordat je kiest', 'Zo controleer je een chirurg in', 'Over ons en methode'], de: ['Vor der Entscheidung prüfen', 'So prüfen Sie einen Chirurgen in', 'Über uns und Methode'] }[taal];
  const meer = '<section class="pv"><h2>' + esc(kop[0]) + '</h2><ul>' + data.map(([s, i]) => '<li><a href="' + esc(link(b, s)) + '">' + esc(dataPage(b, i.kind, taal).title) + '</a></li>').join('') + Object.entries(CHECK).map(([k, c]) => '<li><a href="' + esc(link(b, 'check-surgeon-' + k)) + '"' + (taal === 'en' ? '' : ' hreflang="en"') + '>' + esc(kop[1]) + ' ' + esc(c.land) + (taal === 'en' ? '' : ' (English)') + '</a></li>').join('') + '<li><a href="' + esc(link(b, aboutSlug(taal))) + '">' + esc(kop[2]) + '</a></li></ul></section>';
  let body = choiceHome(b,taal,LIJSTEN,PAGES,catalogOnly);
  const mail = mailBlok(b,slug,null,L[taal],taal);
  if (catalogOnly) body = body.replace('<!--sc-mail-->', mail);
  else {
    const e = eersteKeus(b, taal), faq = homeFaq(taal, e), hk = HK[taal];
    const datum = Object.values(LIJSTEN).map(l => l.gecontroleerd || '').filter(Boolean).sort().pop() || SITE.updated;
    const dTekst = (() => { try { return new Date(datum + 'T12:00:00Z').toLocaleDateString({ en: 'en-GB', nl: 'nl-NL', de: 'de-DE' }[taal], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch (x) { return datum; } })();
    const top = '<p class="crumbs"><a href="https://keuzehulp.best/">keuzehulp.best</a> › ' + esc(hk.kruim) + '</p><h1>' + esc(hk.h1) + '</h1><p class="kz-meta">' + esc(hk.upd) + ' <time datetime="' + esc(datum) + '">' + esc(dTekst) + '</time></p><p class="sr-lead">' + esc(t.intro) + '</p>' +
      (e ? '<div class="answer"><p><strong>' + esc(e.zin) + '</strong> ' + esc(e.na) + '</p><p><a href="' + esc(e.href) + '">' + esc(e.lijst) + '</a></p></div>' : '') +
      chatBlok(b, slug, { faq }, L[taal], taal, {});
    body = body.replace(/<h1>[\s\S]*?<\/h1><p class="sr-lead">[\s\S]*?<\/p><!--sc-mail-->/, top);
    const k = body.indexOf('<section><h2>' + esc(t.back) + '</h2>');
    body = k > 0 ? body.slice(0, k) + mail + body.slice(k) : body + mail;
    body += '<section id="vragen"><h2>' + esc(hk.faqH) + '</h2>' + faq.map(f => '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>').join('') + '</section>';
    body = body + meer;
    return shell(b,slug,taal,title,t.description,body,{'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':SITE.base+'#org',name:SITE.name,url:SITE.base},{'@type':'CollectionPage',name:hk.h1,url:canon(slug),inLanguage:taal,publisher:{'@id':SITE.base+'#org'}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'keuzehulp.best',item:'https://keuzehulp.best/'},{'@type':'ListItem',position:2,name:hk.kruim,item:canon(slug)}]},{'@type':'FAQPage',mainEntity:faq.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))}]},['en','nl','de'].map(tl=>[tl==='en'?'':tl,tl]));
  }
  body += meer;
  return shell(b,slug,taal,title,t.description,body,{'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':SITE.base+'#org',name:SITE.name,url:SITE.base},{'@type':'CollectionPage',name:title,url:canon(slug),inLanguage:taal,publisher:{'@id':SITE.base+'#org'}}]},['en','nl','de'].map(tl=>[catalogOnly?catalogSlug(tl):tl==='en'?'':tl,tl]));
}
const pageDate = slug => ['', 'nl', 'de'].includes(slug) ? '2026-11-20' : slug === quoteGuideSlug('nl') ? '2026-11-28' : [...['en','nl','de'].map(dentalSlug),...['en','nl','de'].map(quoteGuideSlug)].includes(slug) ? '2026-11-16' : RANK_SLUGS[slug] ? [LIJSTEN[RANK_SLUGS[slug].id].gecontroleerd, '2026-11-20'].sort().at(-1) : PAGES[slug] ? PAGES[slug].updated || '2026-11-14' : /^check-surgeon-/.test(slug) ? '2026-11-14' : PROVIDER_SLUGS()[slug] ? [PROVIDER_SLUGS()[slug].entry.list.gecontroleerd, PROVIDER_DATE, '2026-11-20'].sort().at(-1) : COMPARE_SLUGS()[slug] ? [COMPARE_SLUGS()[slug].pair.x.list.gecontroleerd, PROVIDER_DATE].sort().at(-1) : DATA_SLUGS()[slug] || ABOUT_SLUGS()[slug] ? PROVIDER_DATE : '2026-11-15';

const ALL = () => ['', 'nl', 'de'].concat(Object.keys(PAGES), Object.keys(RANK_SLUGS).filter(s=>!LIJSTEN[RANK_SLUGS[s].id].noindex),['en','nl','de'].map(dentalSlug), ['en','nl','de'].map(quoteGuideSlug), Object.keys(CHECK).map(k => 'check-surgeon-' + k), providerUrls());
// ZICHT-proef sg-indexnow-auto-1118 (les indexnow-pushen): de dagronde meldt alleen pagina's waarvan de lastmod nieuwer is dan de vorige
// melding bij IndexNow, en alleen de helft met een even hash van het pad (vaste verdeling); de andere helft is de controle (alleen sitemap).
const ixGetal = slug => { let h = 0; for (const c of String(slug)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const ixHelft = slug => ixGetal(slug) % 2 === 0;
const ixMarker = slug => 'tsc:ix:url:' + String(pageDate(slug)) + ':' + ixGetal(slug).toString(36);
export async function ixAuto(kv, droog) {
  const vorige = String(await kv.raw(['GET', 'tsc:ixdag']).catch(() => '') || '2026-11-17');
  // Inclusief de vorige datum: pagina's die ná de ochtendronde op diezelfde dag live kwamen blijven kandidaat.
  // Een marker per URL+lastmod voorkomt dat reeds gemelde proef-URLs iedere dag opnieuw worden verstuurd.
  const nieuw = ALL().filter(s => /^\d{4}-\d\d-\d\d/.test(String(pageDate(s))) && String(pageDate(s)) >= vorige);
  const proef = nieuw.filter(ixHelft).map(slug => ({ slug, key: ixMarker(slug) }));
  let gezien = [];
  if (proef.length) gezien = await kv.raw(['MGET', ...proef.map(x => x.key)]).catch(() => proef.map(() => null));
  if (!Array.isArray(gezien)) gezien = proef.map(() => null);
  const wel = proef.filter((_, i) => !gezien[i]), max = nieuw.map(s => String(pageDate(s))).sort().pop();
  if (!wel.length && nieuw.length && !droog) await kv.raw(['SET', 'tsc:ixdag', max]).catch(() => null);
  if (!wel.length || droog) return { vorige, nieuw: nieuw.length, gemeld: 0, droog, urls: wel.map(x => canon(x.slug)).slice(0, 20) };
  const r = await ixStuur(wel.map(x => x.slug));
  if (r.status === 200 || r.status === 202) {
    if (wel.length) await kv.raw(['MSET', ...wel.flatMap(x => [x.key, '1'])]).catch(() => null);
    await kv.raw(['SET', 'tsc:ixdag', max]).catch(() => null);
  }
  return { vorige, nieuw: nieuw.length, gemeld: wel.length, status: r.status };
}
function llms() {
  const g = tl => Object.entries(PAGES).filter(([, p]) => p.taal === tl).map(([s, p]) => '- [' + p.h1 + '](' + canon(s) + '): ' + p.kort.replace(/\s*\[[a-zA-Z0-9]+\]/g, '')).join('\n');
  return '# '+SITE.name+'\n\n## Dental comparisons\n'+['en','nl','de'].map(t=>'- ['+dentalCopy(t).hub+']('+canon(dentalSlug(t))+')').join('\n')+'\n'+['en','nl','de'].map(t=>'- ['+quoteGuideCopy(t).title+']('+canon(quoteGuideSlug(t))+')').join('\n')+'\n\n'+ '\n\n> Independent guides to surgery at home and abroad: the true cost against home, what insurance pays, the rules in the destination country and how to check the surgeon. Numbered rankings use a transparent, capped, shrinkage-adjusted patient-experience index. Doctor and clinic ratings stay separate. It is not a clinical quality or safety score. Counts are not unique patients. Every figure has a source. Guides in English, Dutch and German, plus a chat that answers only from these pages, and explicit opt-in daily emails for selected procedures. Coverage is a source selection, not a complete market census.\n\n## Guides in English\n' + g('en') + '\n\n## Compare doctors and clinics using public evidence\n' + Object.entries(RANK_SLUGS).filter(([,i])=>!LIJSTEN[i.id].noindex).map(([s2, i]) => { const tx = LIJSTEN[i.id].tekst[i.taal] || LIJSTEN[i.id].tekst.en; return '- [' + choiceTitle(LIJSTEN[i.id], i.taal) + '](' + canon(s2) + '): ' + choiceCopy(i.taal).rankingIntro; }).join('\n') + '\n\n## Check a surgeon (English)\n' + Object.entries(CHECK).map(([k, c]) => '- [How to check a plastic surgeon in ' + c.land + '](' + canon('check-surgeon-' + k) + '): ' + c.kort.replace(/\s*\[[a-zA-Z0-9]+\]/g, '')).join('\n') + '\n\n## Clinics and doctors, one page each (English; Dutch and German versions are linked on each page)\n' + providerEntries().map(e => '- [' + e.provider.naam + '](' + canon(e.slugs.en) + '): ' + providerPage(SITE.base, e, 'en').faq[0].a).join('\n') + '\n\n## Two providers side by side\n' + Object.entries(COMPARE_SLUGS()).filter(([, i]) => i.taal === 'en').map(([s2, i]) => { const c = comparePage(SITE.base, i.pair, 'en'); return '- [' + c.title + '](' + canon(s2) + ')'; }).join('\n') + '\n\n## Data pages\n' + Object.entries(DATA_SLUGS()).filter(([, i]) => i.taal === 'en').map(([s2, i]) => { const d = dataPage(SITE.base, i.kind, 'en'); return '- [' + d.title + '](' + canon(s2) + '): ' + d.desc; }).join('\n') + '\n- [About this surgery guide](' + canon(aboutSlug('en')) + '): who publishes it, how the review index is calculated, who pays and how to send a correction.' + '\n\n## Gidsen in het Nederlands\n' + g('nl') + '\n\n## Ratgeber auf Deutsch\n' + g('de') + '\n';
}

const leesBody = req => { const b = req.body; if (b && typeof b === 'object') return b; try { return JSON.parse(String(b || '{}')); } catch (e) { return {}; } };
const ipVan = req => String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0].trim();
const BOTS = [['googlebot', /Googlebot|Google-InspectionTool/i], ['bingbot', /bingbot/i], ['oai-search', /OAI-SearchBot/i], ['chatgpt-user', /ChatGPT-User/i], ['gptbot', /GPTBot/i], ['perplexity', /Perplexity/i], ['claude', /Claude(Bot|-User|-SearchBot)/i], ['applebot', /Applebot/i]];

export async function tscHandler(req, res, url) {
  const p = String(url.searchParams.get('p') || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  // keuzehulp-huisstijl op elke pagina (20 nov 2026): kop van keuzehulp.best met de taalknoppen, geen grijs, voet in één regel in de taal van de pagina
  { const b0 = base(req), tl = taalVan(p); metHuisstijl(res, ({ en: 'us', de: 'de', nl: 'nl' })[beschermd(req) ? 'nl' : hostTaal(req)], () => ({ voet: tscVoet(b0, tl) })); }
  /* klikwrapper van de POST-lus: /surgery/m/<code> telt de klik (Clickmind) en stuurt door met mmc */
  if (/^m\/([0-9a-f]{12}[1-9]|[a-z0-9]{5})$/.test(p)) { const { klikAntwoord } = await import('./postlus.js'); return klikAntwoord(req, res, p.slice(2)); }
  const b = base(req);
  const send = (type, body, code, cache) => { res.setHeader('content-type', type); res.setHeader('cache-control', cache || 'public, max-age=300'); return res.status(code || 200).send(body); };
  const json = (j, code) => { res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); return res.status(code || 200).send(JSON.stringify(j)); };
  if (p === 'favicon.svg' || p === 'favicon.ico') return send('image/svg+xml; charset=utf-8',SURGERY_FAVICON,200,'public, max-age=86400');
  if (p === 'robots.txt') return send('text/plain; charset=utf-8', 'User-agent: *\nAllow: /\nSitemap: ' + BASIS_TAAL[hostTaal(req)] + '/sitemap.xml\n');
  if (p === 'llms.txt') return send('text/plain; charset=utf-8', llms());
  if (p === IXKEY + '.txt') return send('text/plain; charset=utf-8', IXKEY);
  if (p === 'sitemap.xml') return send('application/xml; charset=utf-8', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ALL().filter(s => beschermd(req) || taalVan(s) === hostTaal(req)).map(s => '<url><loc>' + canon(s) + '</loc><lastmod>' + pageDate(s) + '</lastmod></url>').join('') + '</urlset>');
  if (p === 'indexnow') { // sinds 18 nov alleen gewijzigde pagina's en alleen de proefhelft (sg-indexnow-auto-1118, zie ixAuto); ?alle=1 meldt alles zoals vroeger
    if (url.searchParams.get('alle') !== '1') { const { kv } = await import('./db.js'); return json({ ok: true, ...(await ixAuto(kv, url.searchParams.get('droog') === '1').catch(e => ({ fout: String(e.message || e).slice(0, 120) }))) }); }
    const r = await ixStuur(ALL());
    return json({ ok: true, indexnow: r.status, n: ALL().length });
  }
  const { kv } = await import('./db.js');
  const dag = new Date().toISOString().slice(0, 10), telD = async (veld, n = 1) => { try { await kv.raw(['HINCRBY', 'tsc:d:' + dag, veld, String(n)]); await kv.raw(['EXPIRE', 'tsc:d:' + dag, String(120 * 86400)]); } catch (e) {} };
  if (p === 'tel' && req.method === 'POST') { const ua = String(req.headers['user-agent'] || ''); if (/googlebot|bingbot|oai-searchbot|chatgpt-user|gptbot|perplexitybot|claude(?:bot|-searchbot|-user)|applebot|headlesschrome|playwright|puppeteer|phantomjs/i.test(ua)) return json({ ok: true, counted: false, reason: 'automation' }); const j = leesBody(req), bron = ['paid', 'google', 'zoek', 'ai', 'mail', 'intern', 'ander', 'direct'].includes(j.b) ? j.b : 'ander', s = String(j.p || '').replace(/[^a-z0-9/-]/g, '').slice(0, 80); await telD('bezoek'); await telD('bezoek_' + bron); await telD('bezoek|' + (s || 'home')); { const c = String(j.c || '').replace(/[^a-z0-9-]/g, '').slice(0, 30); if (c) await telD('plek|' + c); } if (bron === 'google' || bron === 'zoek' || bron === 'ai') await telD('organisch|' + (s || 'home')); return json({ ok: true, counted: true }); }
  // Afrondingsteller offertecheck (3 dec 2026, taak axvjm0): alleen aantal, uur en route (pagina-slug); geen naam, mail, bedrag of IP.
  // Telt niet: bots/headless, ?test=1 of ?controle (client stuurt dan niets), de beschermde host (Henkjans eigen controles), e='start' is een tik op de eerste vraag.
  if (p === 'afronding' && req.method === 'POST') { const ua = String(req.headers['user-agent'] || ''); if (beschermd(req)) return json({ ok: true, counted: false, reason: 'eigen' }); if (/googlebot|bingbot|oai-searchbot|chatgpt-user|gptbot|perplexitybot|claude(?:bot|-searchbot|-user)|applebot|headlesschrome|playwright|puppeteer|phantomjs/i.test(ua)) return json({ ok: true, counted: false, reason: 'automation' }); const j = leesBody(req), s = String(j.p || '').replace(/[^a-z0-9/-]/g, '').slice(0, 80) || 'onbekend', uur = String(new Date().getUTCHours()).padStart(2, '0'); if (j.e === 'start') { const k = ['ja', 'nee', 'geen'].includes(j.k) ? j.k : 'ander'; await telD('afrondstart'); await telD('afrondstart|' + k); return json({ ok: true, counted: true }); } await telD('afronding'); await telD('afronding|' + s); await telD('afrondinguur|' + uur); return json({ ok: true, counted: true }); }
  if (p === 'chat' && req.method === 'POST') {
    const j = leesBody(req), M = await import('./tsc-chat.js');
    if (j.tik != null) { await M.tscTik(String(j.s || ''), j.tik); return json({ ok: true }); }
    return json(await M.tscVraag({ vraag: j.v, slug: String(j.s || ''), taal: j.taal, hist: j.hist, ip: ipVan(req), oidc: String(req.headers['x-vercel-oidc-token'] || '') }).catch(() => ({ ok: false })));
  }
  if (p === 'chattest' && beschermd(req)) { const M = await import('./tsc-chat.js'); return json(await M.tscVraag({ vraag: url.searchParams.get('v'), slug: String(url.searchParams.get('s') || ''), taal: url.searchParams.get('taal') || 'en', test: true, oidc: String(req.headers['x-vercel-oidc-token'] || '') })); } // controle van de chat (alleen beschermde host, telt niet mee)
  if (p === 'correctie' && req.method === 'POST') { const j = leesBody(req); const x = String(j.x || '').slice(0, 1000); if (x.length >= 10) { await kv.raw(['LPUSH', 'tsc:correcties', JSON.stringify({ t: Date.now(), k: String(j.k || '').slice(0, 120), x, s: String(j.s || '').slice(0, 80) })]).catch(() => null); await kv.raw(['LTRIM', 'tsc:correcties', '0', '199']).catch(() => null); await telD('correctie'); } return json({ ok: true }); } // correcties van klinieken op rankings; de dagronde leest ze via ?p=vragen
  if (p === 'mail-event' && req.method === 'POST') { const M = await import('./tsc-mail-v3.js'); return json(await M.mailEvent(leesBody(req),ipVan(req),String(req.headers['user-agent']||'')).catch(()=>({ok:false}))); }
  if (p === 'preferences') {
    res.setHeader('x-robots-tag','noindex');res.setHeader('referrer-policy','no-referrer');
    const M = await import('./tsc-mail-v3.js');
    if(req.method==='POST') return json(await M.savePreferences(leesBody(req)).catch(()=>({ok:false})),200);
    const token=url.searchParams.get('t'),a=await M.preferences(token).catch(()=>null),tl=a?.taal||'en';
    return send('text/html; charset=utf-8',shell(b,p,tl,'Preferences | ' + NAAM[tl],'Manage your chosen topics',a?preferencesBlock(b,token,a,url.searchParams.get('mailday')):'<h1>Link expired</h1>',null,null,true),a?200:404,'no-store');
  }
  if (p === 'aanmelden' && req.method === 'POST') { const M = await import('./tsc-mail-v3.js'); return json(await M.aanmelden(leesBody(req), ipVan(req)).catch(e => ({ ok: false, fout: String(e.message || e).slice(0, 60) }))); }
  if (p === 'bevestig' || p === 'af') {
    res.setHeader('referrer-policy','no-referrer');res.setHeader('x-robots-tag','noindex');
    const taal=['nl','de'].includes(url.searchParams.get('taal'))?url.searchParams.get('taal'):'en',token=String(url.searchParams.get('t')||'');
    const copy={nl:{confirm:'Bevestig je dagelijkse keuzehulp',confirmP:'Je aanmelding wordt pas actief als je hieronder bevestigt.',confirmB:'Ja, bevestig mijn aanmelding',leave:'Wil je geen updates meer?',leaveB:'Ja, meld mij af'},en:{confirm:'Confirm your daily decision help',confirmP:'Your subscription becomes active only when you confirm below.',confirmB:'Yes, confirm my subscription',leave:'Would you like to stop the updates?',leaveB:'Yes, unsubscribe me'},de:{confirm:'Tägliche Entscheidungshilfe bestätigen',confirmP:'Erst mit Ihrer Bestätigung wird die Anmeldung aktiv.',confirmB:'Ja, Anmeldung bestätigen',leave:'Möchten Sie die Updates beenden?',leaveB:'Ja, abmelden'}}[taal];
    if(req.method!=='POST') {
      const title=p==='af'?copy.leave:copy.confirm,action=link(b,p)+(b.includes('?')?'&':'?')+'t='+encodeURIComponent(token)+'&taal='+taal;
      const body='<h1>'+esc(title)+'</h1><p>'+esc(p==='af'?'':copy.confirmP)+'</p><form method="post" action="'+esc(action)+'"><button class="b" type="submit">'+esc(p==='af'?copy.leaveB:copy.confirmB)+'</button></form>';
      return send('text/html; charset=utf-8',shell(b,p,taal,title,title,body,null,null,true),200,'no-store');
    }
    const M = await import('./tsc-mail-v3.js'), a=p==='bevestig'?await M.bevestig(token).catch(()=>null):await M.afmelden(token).catch(()=>null);
    if(p==='af'&&(req.body?.['List-Unsubscribe']==='One-Click'||/(?:^|&)List-Unsubscribe=One-Click/.test(String(req.body||''))))return json({ok:!!a});
    const msg=!a?{en:'This link has expired.',nl:'Deze link is verlopen.',de:'Dieser Link ist abgelaufen.'}[taal]:p==='af'?{en:'You are unsubscribed.',nl:'Je bent afgemeld.',de:'Sie sind abgemeldet.'}[taal]:a.welcome_accepted===false?{en:'Confirmed. Your first email is queued for retry.',nl:'Bevestigd. Je eerste mail staat klaar om opnieuw te proberen.',de:'Bestätigt. Die erste E-Mail wartet auf einen neuen Versandversuch.'}[taal]:{en:'Confirmed. Your first sourced overview is on its way.',nl:'Bevestigd. Je eerste bronoverzicht is onderweg.',de:'Bestätigt. Ihre erste Quellenübersicht ist unterwegs.'}[taal];
    return send('text/html; charset=utf-8',shell(b,p,taal,SITE.name,msg,'<h1>'+esc(msg)+'</h1><p><a href="'+esc(link(b,dentalSlug(taal)))+'">'+esc(dentalCopy(taal).hub)+'</a></p>',null,null,true),200,'no-store');
  }
  if (p === 'o') { const M = await import('./tsc-mail-v3.js'); await M.geopend(url.searchParams.get('a'), url.searchParams.get('d')).catch(() => {}); res.setHeader('content-type', 'image/gif'); res.setHeader('cache-control', 'no-store'); return res.status(200).send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')); }
  if (p === 'k') { const M = await import('./tsc-mail-v3.js'); const doel = await M.klik(url.searchParams).catch(() => SITE.base); res.setHeader('location', doel); res.setHeader('cache-control', 'no-store'); return res.status(302).end(); }
  if (p === 'overdracht') { // levende overdracht voor andere chats (lib/tsc-overdracht.js), niet in de index
    const O = await import('./tsc-overdracht.js'), o = await O.overdracht(kv, SITE.base); res.setHeader('x-robots-tag', 'noindex'); res.setHeader('cache-control', 'no-store');
    if (url.searchParams.get('vorm') === 'json') { res.setHeader('content-type', 'application/json; charset=utf-8'); return res.status(200).send(JSON.stringify(o, null, 1)); }
    res.setHeader('content-type', 'text/plain; charset=utf-8'); return res.status(200).send(O.alsTekst(o));
  }
  if (p === 'stand') { // openbaar: alleen tellingen, geen adressen of vragen
    const M = await import('./tsc-mail-v3.js'), st = await M.stand().catch(e => ({ fout: String(e.message || e) }));
    return json({ site: SITE.base, uitleg: 'per dag: bezoek (één gemeten browserlanding per browserdag; geen bewijs van unieke mensen) per bron (google, zoek = Bing en andere, ai, paid, mail, intern, ander, direct), organisch|<pagina>, bot_<naam> (crawlers), tik en vraag (chat), open (vraag zonder antwoord in onze pagina\'s), aanvraag, bevestigd, verstuurd, geopend, klikker. Search Console: sc-domain:keuzehulp.best, pagina\'s onder /chirurgie/.', paginas: ALL().length, ...st });
  }
  if (p === 'vragen') { // voor de dagelijkse Claude-taak: alleen op de beschermde host of met de cron-sleutel
    if (!beschermd(req) && url.searchParams.get('key') !== process.env.CRON_SECRET) return json({ fout: 'niet hier' }, 404);
    const M = await import('./tsc-chat.js'); if (url.searchParams.get('wis')) return json(await M.tscWisOpen(url.searchParams.get('wis')));
    return json(await M.tscVragen(Math.min(500, Number(url.searchParams.get('n')) || 200)));
  }
  if (p === 'ronde') { // ochtendmail (cron 08:10 UTC); handmatig alleen op de beschermde host, ?droog=1 telt zonder te sturen
    const auth = String(req.headers.authorization || '') === 'Bearer ' + process.env.CRON_SECRET;
    if (!auth && !beschermd(req)) return json({ fout: 'niet hier' }, 404);
    const droog = url.searchParams.get('droog') === '1';
    const M = await import('./tsc-mail-v3.js'), uit = await M.ronde({ droog }).catch(e => ({ fout: String(e.message || e).slice(0, 120) }));
    uit.indexnow = await ixAuto(kv, droog).catch(e => ({ fout: String(e.message || e).slice(0, 120) }));
    return json(uit);
  }
  if (p === 'zicht.json') {
    const M=await import('./tsc-mail-v3.js'),st=await M.stand().catch(()=>({})),recent=(st.dagen||[]).filter(d=>Date.parse(d.dag)>=Date.now()-7*864e5),sum=k=>recent.reduce((n,d)=>n+(Number(d[k])||0),0);
    return json({zicht:1,site:{taal:'en',land:'US',repo:'henkjandekrijger-glitch/hjdk-api',merk:['Keuzehulp chirurgie','Surgery guide','Ratgeber Chirurgie'],vragen:["How can I compare dental implant costs including abutment and crown?", "What should I check before choosing dental veneers abroad?", "How do I compare Invisalign providers and follow-up in another country?", "What do clinic review scores tell me about medical quality?"]},toegepast:[{les:'ssr-gids-inhoud',dag:'2026-11-15',wat:'Sourced rankings and procedure directory in server HTML'},{les:'hreflang-retourlinks',dag:'2026-11-15',wat:'Same-page translations and reciprocal links'},{les:'lastmod-eerlijk',dag:'2026-11-15',wat:'Page-specific modification dates'},{les:'bronverdieping-en-indexeerbare-tandheelkunde',dag:'2026-11-16',wat:'Primary dental sources, price scope, brand evidence and treatment-specific context; substantial pages indexed, sparse inventory remains noindex'},{les:'schema-geen-ai-hefboom',dag:'2026-11-16',wat:'JSON-LD checked against visible text on a cost guide and a ranking page: FAQ, HowTo and list entries match; ItemList description on all 42 ranking pages now uses the visible notice instead of a phrase not shown on the page'},{les:'rewrite-naar-eigen-domein-niet-vercel-app',dag:'2026-11-17',wat:'todayin.email/surgery rewrites to keuzehulp.best/true-surgery (own domain, not *.vercel.app, not an /api/ path). Checked live 17 Nov: dental-implant-cost, sitemap.xml and zicht.json give 200 without x-robots-tag, meta robots index,follow, canonical on todayin.email, no vercel.app links in the HTML.'},{les:'nl-implantaatverzekering-vraag',dag:'2026-11-28',wat:'The Dutch implant quote guide now answers the adult basic-insurance exception question from the current Zorginstituut Nederland source, keeps the answer scoped to a complete removable implant-retained denture, and exposes the same answer in visible HTML, FAQ schema and the page-only chat knowledge. No new doorway page or conversion experiment.'},{les:'nl-implantaat-directe-ontdekking',dag:'2026-11-29',wat:'After repeated zero search impressions and zero indexed URLs, the Dutch choice-helper homepage, root sitemap and llms.txt link directly to the existing implant quote guide instead of requiring discovery through the general surgery hub. Prediction: first crawler or index signal within 14 to 28 days; search traffic and conversion remain unknown. No new page or conversion experiment.'}],nvt:[{les:'geen-doorway-paginas',waarom:'No per-variant pages: each URL serves a separate intent (cost guide, review ranking, procedure, country check) with its own canonical; the cost guide and ranking for hair transplant Turkey share little text (checked 16 Nov).'},{les:'verhuis-telt-niet-als-indexverlies',waarom:'No domain move has happened: every surgery URL still lives on todayin.email/surgery. Applies when the planned own domain arrives (301 per page, compare only URLs in both sitemaps).'}],proeven:[{id:'sg-indexnow-auto-1118',les:'indexnow-pushen',metric:'index',na:28,urls:ALL().filter(ixHelft).map(canon),controle:ALL().filter(x=>!ixHelft(x)).map(canon),wat:'From 18 Nov 2026 the daily round (08:10 UTC) pings IndexNow automatically, only for pages whose lastmod is newer than the previous ping, and only for the half with an even path hash; the other half is the control (sitemap only). Compare Bing indexing of changed pages per half after 28 days.'}],meting:{bezoek7d:{zoek:sum('bezoek_google')+sum('bezoek_zoek'),ai:sum('bezoek_ai'),perBron:{google:sum('bezoek_google')}},aiBots7d:{googlebot:sum('bot_googlebot'),bingbot:sum('bot_bingbot'),'oai-searchbot':sum('bot_oai-search'),claudebot:sum('bot_claude'),perplexitybot:sum('bot_perplexity')}},scope:'/surgery',warmth_basis:'self_declared; opens not used'});
  }
  // pagina op de verkeerde keuzehulp (oude adressen op keuzehulp.best/chirurgie, todayin.email/surgery stuurt hierheen): 301 naar de taal van de pagina
  if (!beschermd(req)) { const ht = hostTaal(req);
    if (p === '' && ht !== 'en') { res.setHeader('location', canon(ht)); res.setHeader('cache-control', 'public, max-age=3600'); return res.status(301).end(); }
    if (taalVan(p) !== ht) { const sp = new URLSearchParams(url.search); sp.delete('tool'); sp.delete('p'); const q = sp.toString(); res.setHeader('location', canon(p) + (q ? '?' + q : '')); res.setHeader('cache-control', 'public, max-age=3600'); return res.status(301).end(); } }
  // pagina's: AI- en zoekcrawlers tellen (zij voeren geen JavaScript uit)
  const ua = String(req.headers['user-agent'] || ''); const bot = BOTS.find(([, r]) => r.test(ua)); if (bot) await telD('bot_' + bot[0]);
  // keuzehulp-opbouw (20 nov 2026, Henkjan: "Ik wil dat het werkt zoals alle keuzehulpen ... Gebruik je protocol om op te bouwen"): startpagina,
  // ranglijsten en pagina's per kliniek of arts komen uit lib/chirurgie.js; de overige pagina's krijgen daar hun chat vandaan.
  { const CH = await import('./chirurgie.js'); CHAT_VOOR = CH.chatVoor;
    if (CH.PROC_INDEX[p]) { const tl = CH.PROC_INDEX[p]; res.setHeader('location', canon(tl === 'en' ? '' : tl) + '#ingrepen'); res.setHeader('cache-control', 'public, max-age=3600'); return res.status(301).end(); }
    const tl = taalVan(p), l = RANK_SLUGS[p] ? LIJSTEN[RANK_SLUGS[p].id] : PROVIDER_SLUGS()[p] ? PROVIDER_SLUGS()[p].entry.list : null;
    const h = CH.pagina(b, p, { tel: '<script>' + TEL_JS(b) + '</script>', aanmeld: mailBlok(b, p, l ? { ingreep: l.ingreep, naar: l.naar, faq: [] } : null, L[tl], tl) });
    if (h) return send('text/html; charset=utf-8', h); }
  for(const language of ['en','nl','de']){
    if(p===dentalSlug(language)){
      const title=dentalCopy(language).hub,pseudo={topics:['dental-implants','veneers','aligners'],faq:dentalChatQuestions(language)},body=dentalHub(b,language).replace('<!--sc-mail-->',signupBlock(b,p,pseudo,language)+chatBlok(b,p,pseudo,L[language],language,{})),alts=['en','nl','de'].map(t=>[dentalSlug(t),t]);
      return send('text/html; charset=utf-8',shell(b,p,language,title,dentalCopy(language).lead.slice(0,155),body,{'@context':'https://schema.org','@type':'CollectionPage',name:title,url:canon(p),inLanguage:language,dateModified:'2026-11-16'},alts,false));
    }
    if(p===quoteGuideSlug(language)){
      const t=quoteGuideCopy(language),faqs=dentalSearchQuestions('dental-implants',language),pseudo={ingreep:'dental-implants',faq:faqs},body=quoteGuideBody(b,language,dentalPrices('dental-implants',language,b),quoteChecklist(language)).replace('<!--sc-mail-->',signupBlock(b,p,pseudo,language)).replace('<!--sc-help-->',chatBlok(b,p,pseudo,L[language],language,{})),alts=['en','nl','de'].map(t=>[quoteGuideSlug(t),t]);
      return send('text/html; charset=utf-8',shell(b,p,language,t.title,t.desc,body,{'@context':'https://schema.org','@graph':[{'@type':'Article',headline:t.title,datePublished:'2026-11-16',dateModified:pageDate(p),inLanguage:language,mainEntityOfPage:canon(p),author:{'@type':'Organization',name:SITE.name},publisher:{'@type':'Organization',name:SITE.name}},{'@type':'FAQPage',mainEntity:faqs.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))}]},alts,false));
    }
    if(p===previewSlug(language)){
      const title=dentalCopy(language).example,alts=['en','nl','de'].map(t=>[previewSlug(t),t]);res.setHeader('x-robots-tag','noindex');
      return send('text/html; charset=utf-8',shell(b,p,language,title,dentalCopy(language).exampleIntro,newsletterPreview(b,language),null,alts,true),200,'no-store');
    }
  }
  if (p === '' || p === 'nl' || p === 'de') return send('text/html; charset=utf-8', home(b, p || 'en'));
  if (['procedures','nl/ingrepen','de/behandlungen'].includes(p)) return send('text/html; charset=utf-8',home(b,taalVan(p),true));
  if (/^(?:(nl|de)\/)?privacy$/.test(p)) return send('text/html; charset=utf-8',shell(b,p,taalVan(p),'Privacy | ' + NAAM[taalVan(p)],'Privacy',privacyBody(taalVan(p)),null,null,true));
  if (p === 'de/behandlungen/brustvergroerung') { res.setHeader('location', canon('de/behandlungen/brustvergroesserung')); res.setHeader('cache-control', 'public, max-age=86400'); return res.status(301).end(); } // tikfout in het oude adres (15-16 nov)
  if (PROVIDER_SLUGS()[p]) { const { entry, taal: tl } = PROVIDER_SLUGS()[p], { tikTellen } = await import('./tsc-chat.js'); return send('text/html; charset=utf-8', extraPagina(b, p, tl, providerPage(b, entry, tl), await tikTellen(p).catch(() => ({})))); }
  if (COMPARE_SLUGS()[p]) { const i = COMPARE_SLUGS()[p], { tikTellen } = await import('./tsc-chat.js'); return send('text/html; charset=utf-8', extraPagina(b, p, i.taal, comparePage(b, i.pair, i.taal), await tikTellen(p).catch(() => ({})))); }
  if (DATA_SLUGS()[p]) { const i = DATA_SLUGS()[p]; return send('text/html; charset=utf-8', extraPagina(b, p, i.taal, dataPage(b, i.kind, i.taal))); }
  if (ABOUT_SLUGS()[p]) return send('text/html; charset=utf-8', extraPagina(b, p, ABOUT_SLUGS()[p], aboutPage(b, ABOUT_SLUGS()[p])));
  if (RANK_SLUGS[p]) { const { tikTellen } = await import('./tsc-chat.js'); return send('text/html; charset=utf-8', rankPagina(b, p, RANK_SLUGS[p], await tikTellen(p).catch(() => ({})))); }
  if (PAGES[p]) { const { tikTellen } = await import('./tsc-chat.js'); return send('text/html; charset=utf-8', pagina(b, p, PAGES[p], await tikTellen(p).catch(() => ({})))); }
  const m = p.match(/^check-surgeon-([a-z-]+)$/); if (m && CHECK[m[1]]) { const { tikTellen } = await import('./tsc-chat.js'); return send('text/html; charset=utf-8', checkPagina(b, m[1], await tikTellen(p).catch(() => ({})))); }
  const taal = taalVan(p);
  return send('text/html; charset=utf-8', shell(b, p, taal, L[taal].niet, L[taal].niet, '<h1>' + esc(L[taal].niet) + '</h1><p><a href="' + esc(link(b, taal === 'en' ? '' : taal)) + '">' + esc(L[taal].alle) + '</a></p>', null, null, true), 404);
}




