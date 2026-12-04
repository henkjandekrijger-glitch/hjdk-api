// Huisstijl van alle keuzehulpen: één bron (18 nov 2026). Henkjan: "pak outname.now en gebruik dat design", "1 kleur . doe hier maar zwart overal van
// sealedintent.com en niet zulke rare blob slop" en "ALLE bestaande keuzehulpen ALLEMAAL echt consistent". Elke keuzehulppagina (keuzehulp.best en
// zijn onderdelen zorgverzekering en rotterdam, whichtobuy.best, kaufberater.best, nexy.help, de rekenhulpen) laadt HUISSTIJL_CSS als laatste stylesheet,
// zodat oude regels van een sjabloon nooit winnen. De keuring (lib/keuring.js, dagelijks) controleert dat elke pagina hem heeft.
// Regels: één kleur (zwart #111113, grijs #6B7280 voor bijzaken, lopende tekst #3A3F47, lijnen #E5E7EB, vlak #F3F4F6); geen blauw; knoppen zwart en rond;
// pills met een dunne rand (gekozen = zwart met witte tekst); secties zonder kaders; blokjes met een dunne rand; lijsten met pijltjes; voet in één regel.
import { measureTag } from './kleur.js';
import { kzuxBlok } from './kzux.js';
import { FN_JS } from './funnel.js';
import { DEEL_JS } from './deel.js';
import { VOLG_JS } from './volgende.js';
import { CB_JS } from './chatbewijs.js';
import { LEESBAAR_CSS } from './leesbaar.js';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const kortZin = (t, n) => { t = String(t || '').replace(/\s*[—–]\s*/g, ', ').replace(/\s+/g, ' ').trim(); if (t.length <= n) return t; return t.slice(0, n).replace(/\s\S*$/, '') + '…'; };
export const ovKaart = (href, eb, titel, sub, meer) => `<a class="card ov-k" href="${esc(href)}">${eb ? `<span class="e">${esc(eb)}</span>` : ''}<b>${esc(titel)}</b>${sub ? `<span class="s">${esc(kortZin(sub, 120))}</span>` : ''}${meer ? `<span class="m">${esc(meer)} →</span>` : ''}</a>`;
export const ovRegel = (href, titel) => `<a class="card ov-r" href="${esc(href)}">${esc(titel)}<span aria-hidden="true">→</span></a>`;
export const ovPil = (href, label, aan) => `<a class="card ov-c${aan ? ' on' : ''}" href="${esc(href)}">${esc(label)}</a>`;

// Geen grijze tekst (Henkjan 19 nov 2026: "Stop in Keuzehulp bouw en onderhoud protocol altijd max contrast dus geen grijs"): G en T zijn de tekstkleur Z.
const Z = '#111113', G = Z, T = Z, L = '#E5E7EB', V = '#F3F4F6', R = '#D1D5DB';
const CSS = [
  // basis voor elke pagina, ook sjablonen zonder .ov (zorg, rotterdam, nexy.help, rekenhulpen)
  `:root{--acc:${Z}!important;--acc-2:${V}!important;--acc2:${V}!important;--accent:${Z}!important;--accent-soft:${V}!important;--accent-ink:#fff!important;--on-acc:#fff!important}`,
  `body{color:${T}}h1,h2,h3,h4{color:${Z}}.mark,.mark em,.brand,.brand span{color:${Z}!important}.mark em,.brand span{font-weight:400;font-style:normal!important}h1,h2,h3,h4,.mark{font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif!important}h1{letter-spacing:-.035em}`,
  `main a{color:${Z}}main a:not(.card):not(.btn):not(.cta):not([class^=kx]):not(.tegel):hover{text-decoration:underline!important;text-underline-offset:3px}`,
  `main .btn,main a.btn,main .cta,main a.cta,main button.btn,main button[type=submit]:not(#kxf button):not(.kx-f button){background:${Z}!important;border-color:${Z}!important;color:#fff!important;box-shadow:none!important;border-radius:999px!important}main .btn.ghost,main .btn.sec{background:#fff!important;color:${Z}!important}`,
  `main .tegel:hover,main .card:hover{border-color:${Z}!important}main .chips a,main .pill,main .pills li{background:#fff!important;color:${Z}!important;border:1px solid ${R}!important}main .chips a:hover{border-color:${Z}!important}`,
  `main .answer,main .qbox,main .vak{background:${V}!important}main .pr.best{border-color:${L}!important}main *:focus-visible{outline:2px solid ${Z}!important;outline-offset:2px}`,
  `main a[style*="2B47C4"]:not([style*="background"]),main span[style*="2B47C4"],main p[style*="2B47C4"],main b[style*="2B47C4"],main [style*="color:#2B47C4"],main [style*="color: #2B47C4"]{color:${Z}!important}main [style*="border-color:#2B47C4"],main [style*="border:1px solid #2B47C4"]{border-color:${L}!important}`,
  // kop: dezelfde balk op elk sjabloon (vaste waarden, zodat ook sjablonen zonder lookNieuw hem goed tonen)
  `body{font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}header.topbar{position:sticky;top:0;z-index:5;border-bottom:1px solid ${L};background:#fff}header.topbar .wrap{max-width:1040px;margin:0 auto;padding:0 18px;display:flex;align-items:center;gap:18px;min-height:64px;flex-wrap:wrap}header.topbar .mark{font-weight:700;font-size:20px;letter-spacing:-.02em;color:${Z}!important;text-decoration:none}header.topbar .topnav{margin-left:auto;display:flex;flex-wrap:wrap;gap:12px 18px;font-size:16px}header.topbar .topnav a{color:${Z}!important;text-decoration:none;background:none!important;border:0!important;padding:0!important}header.topbar .topnav a:hover{text-decoration:underline!important;text-underline-offset:3px}@media(max-width:560px){header.topbar .topnav{font-size:15px;gap:10px 14px;flex-wrap:nowrap}header.topbar .wrap{flex-wrap:nowrap;min-height:56px}header.topbar .topnav a:not(:first-child){display:none}}`,
  `.ov p.kicker,.ov .hero p.kicker,main p.kicker{font-size:11px!important;letter-spacing:1.4px;text-transform:uppercase;font-weight:600;color:${G}!important}`,
  // overzichten en keuzehulppagina's (.ov)
  `.ov{color:${T}}.ov .crumbs{margin:0 0 26px!important}.ov-act{font-size:16px;line-height:1.6;color:${Z};margin:0 0 24px;max-width:650px}.ov-eb,.ov .hero p.ov-eb{font-size:13px!important;letter-spacing:1px;text-transform:uppercase;font-weight:600;color:${G}!important;display:flex;align-items:center;gap:9px;margin:0 0 18px;line-height:1.4;max-width:none}.ov .hero p.ov-eb{margin:22px 0 18px!important}.ov-eb i{width:7px;height:7px;border-radius:50%;background:${Z};display:inline-block}`,
  `.ov h1{font-size:clamp(35px,5.9vw,54px)!important;letter-spacing:-2.1px;line-height:1.09;margin:0 0 14px!important;max-width:750px;color:${Z}}.ov p.kz-meta{font-size:14px!important;margin:0 0 22px!important}.ov p.ov-lead{font-size:18px;line-height:1.7;color:${T};max-width:650px;margin:0 0 30px}`,
  `.ov .kx{border:1px solid ${L};border-radius:16px;padding:22px;box-shadow:0 5px 22px #15214b06;margin:0 0 8px}`,
  `.ov h2.ov-h{font-size:11px!important;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;color:${G}!important;margin:64px 0 16px!important;line-height:1.4}`,
  `.ov-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.ov-g.twee{grid-template-columns:repeat(2,minmax(0,1fr))}`,
  `.ov a.card.ov-k{padding:20px 20px 18px;gap:6px;border-radius:14px;border:1px solid ${L};color:${T}!important;text-decoration:none!important}.ov a.card.ov-k:hover{border-color:${Z}!important}.ov-k .e{font-size:10px;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;color:${G}}.ov-k b{font-size:17px;line-height:1.35;color:${Z};font-weight:600;letter-spacing:-.01em}.ov-k .s{font-size:14px;line-height:1.7;color:${G}}.ov-k .m{margin-top:auto;padding-top:10px;font-size:14px;font-weight:500;color:${Z}}`,
  `.ov a.card.ov-r{display:flex;flex-direction:row;justify-content:space-between;align-items:baseline;gap:16px;border:0;border-top:1px solid ${L};border-radius:0;padding:16px 0;font-weight:600;font-size:16px;color:${Z}!important;text-decoration:none!important;background:none}.ov a.card.ov-r:last-child{border-bottom:1px solid ${L}}.ov a.card.ov-r span{color:${Z};font-weight:500}.ov a.card.ov-r:hover{text-decoration:underline!important;text-underline-offset:3px}`,
  `.ov-cs{display:flex;flex-wrap:wrap;gap:8px}.ov a.card.ov-c{display:inline-block;border:1px solid ${L};border-radius:999px;padding:8px 15px;font-size:14px;font-weight:500;line-height:1.3;color:${Z}!important;text-decoration:none!important}.ov a.card.ov-c:hover,.ov a.card.ov-c.on{border-color:${Z}!important}`,
  `.ov-f{font-size:14px;line-height:1.7;color:${G};margin:18px 0 0}.ov .txt a:not(.card),.ov .ov-f a,.ov details a,.ov td a{text-decoration:underline!important;text-underline-offset:3px;text-decoration-color:#B9BFC7!important}`,
  `body:has(.ov-lijst) #choice-updates{display:none!important}.ov h2.ov-h2{font-size:29px!important;letter-spacing:-.9px;line-height:1.22;color:${Z};margin:0 0 18px!important}.ov [class*=decision],.ov [class*=koop],.ov .adv>div{border-color:${L}!important}`,
  // keuzehulppagina (.ov.gids)
  `.ov.gids .hero{padding:0}.ov .answer{border-radius:16px;padding:22px 24px;margin:8px 0 0;border:0}.ov .answer p{font-size:17px;line-height:1.7;color:${Z}}.ov .answer .kicker{font-size:10px;letter-spacing:1.5px;color:${G}}`,
  `.ov .q{border:0!important;padding:0!important;margin:30px 0 0!important;box-shadow:none!important;background:none!important}.ov .q h2{display:flex;align-items:center;gap:12px;font-size:16px!important;letter-spacing:-.01em;margin:0 0 12px!important;color:${Z};font-weight:600}.ov .q .qn{flex:none;width:30px;height:30px;border:1px solid ${L};border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:${Z}}.ov .q .opts{padding-left:0;gap:8px}.ov .q:has(.qn) .opts{padding-left:42px}`,
  `.ov .opt{border-radius:999px;font-size:15px;min-height:42px;padding:9px 16px;border:1px solid ${R};color:${Z};background:#fff}.ov .opt:hover{border-color:${Z}!important;color:${Z}!important}.ov .opt.on,.ov .opt.on:hover,.ov .opt.on:focus{background:${Z}!important;border-color:${Z}!important;color:#fff!important;font-weight:500}.ov .opt:focus{outline:none!important;box-shadow:none!important}`,
  `.ov .txt,.ov .box{border:0!important;padding:0!important;margin:64px 0 0;background:none!important;box-shadow:none!important;border-radius:0}.ov .txt h2,.ov .box h2,.ov .adv>h2,.ov.gids>h2{font-size:22px!important;letter-spacing:-.5px;color:${Z}!important;margin:0 0 14px!important;font-weight:700}.ov.gids>h2{margin-top:56px!important}.ov .txt p,.ov .txt li{font-size:16px;line-height:1.75;color:${T}}.ov .txt h3{font-size:16px!important;color:${Z}}`,
  `.ov .adv{margin:48px 0 0}.ov .pr{border:1px solid ${L}!important;border-radius:14px;padding:16px;gap:16px}.ov .pr .t{font-size:17px;line-height:1.35;color:${Z}}.ov .pr .role{font-size:10px;letter-spacing:1.5px;color:${G};opacity:1}.ov .pr .m{font-size:15px;color:${T}}.ov .pr .btn{font-size:14px;padding:10px 18px}`,
  `.ov .disc,.ov p.disc{font-size:13px;line-height:1.6;color:${G};opacity:1}.ov table{font-size:15px}.ov th{color:${G};font-weight:600;font-size:13px}.ov details.faq summary{font-size:16px;color:${Z}}.ov details.faq p{font-size:15px;line-height:1.75;color:${T}}.ov .rel{font-size:15px;color:${G}}`,
  // tabel in een met de hand geschreven sectie (item.secties in fn/kz.js), 18 nov 2026
  `.ov table.kz-tabel{width:100%;border-collapse:collapse;margin:16px 0 0}.ov table.kz-tabel th,.ov table.kz-tabel td{text-align:left;padding:10px 12px 10px 0;border-bottom:1px solid ${L};vertical-align:top}.ov table.kz-tabel td{font-size:15px;color:${Z}}.ov p.mut{font-size:13px;color:${G};margin-top:8px}`,
  `.ov .guide-actions button{font:inherit;font-size:14px;border:1px solid ${R};background:#fff;color:${Z};border-radius:999px;padding:7px 14px;cursor:pointer}`,
  // chat (lib/kzux.js) en aanmeldblok onderaan (lib/keuze-updates-client.js): zelfde ronde balk
  `.kx-ps button:hover,.kx-cp button:hover,.kx-act button:hover,.kx-act a:hover,.kx-vb:hover,a.kx-r:hover .kx-k{border-color:${Z}!important;color:${Z}!important}form.kx-f button,#kxf button{background:${Z}!important;color:#fff!important}form.kx-f:focus-within{border-color:${Z}!important}`,
  `#choice-updates{border:0!important;border-top:2px solid ${Z}!important;border-radius:0!important;box-shadow:none!important;background:none!important;padding:28px 0 0!important;margin:64px 0 0!important}#choice-updates h2,#choice-updates h3{font-size:20px!important;letter-spacing:-.4px;color:${Z};margin:0 0 6px!important}#choice-updates p{font-size:15px!important;line-height:1.6;color:${T}}#choice-updates a{font-size:13px;color:${G}!important}`,
  `#choice-updates form{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;border:2px solid ${Z}!important;border-radius:999px!important;padding:5px 5px 5px 18px!important;max-width:560px;background:#fff!important;box-shadow:none!important;margin:14px 0 10px!important}#choice-updates form:focus-within{border-color:${Z}!important}html.hs-dk #choice-updates{border-top-color:#F2F3F5!important}html.hs-dk #choice-updates form{border-color:#F2F3F5!important}#choice-updates form label{display:flex!important;align-items:center!important;flex:1 1 auto!important;min-width:0!important;margin:0!important}#choice-updates form input::placeholder{color:${Z}!important;opacity:1!important;font-weight:400}#choice-updates form input{color:${Z}!important;font-weight:700;flex:1 1 auto!important;min-width:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:8px 0!important;min-height:0!important;height:auto!important;background:transparent!important;font-size:16px!important;outline:0}#choice-updates form button,#choice-updates .btn{flex:none;background:${Z}!important;border:0!important;color:#fff!important;border-radius:999px!important;min-height:42px!important;height:42px;padding:0 20px!important;font-size:15px!important;font-weight:600;white-space:nowrap}`,
  // /verzekeringen (lib/verzekeringen-view.js, eigen klassen ins-*): groen en goud naar zwart en grijs
  `body:has(.ins-hero){background:#fff!important;color:${T}!important}.ins-hero{background:#fff!important;color:${T}!important;padding-left:0!important;padding-right:0!important}.ins-hero h1,.ins-hero h2{color:${Z}!important}.ins-kicker,.ins-meta,.ins-stat span,.ins-muted,.ins-new-card small,.ins-policy-table small,.ins-sources{color:${G}!important}.ins-hero .lead{color:${T}!important}.ins-hero a{color:${Z}!important;text-decoration:underline;text-decoration-color:#B9BFC7}.ins-stat strong,.ins-new-card strong,.ins-policy-detail summary,.ins-dialog,main a.ins-link,.ins-main a:not(.ins-button){color:${Z}!important}.ins-stats,.ins-new-card,.ins-toolbar,.ins-chapter,.ins-scroll,.ins-sources,.ins-faq,.ins-review,.ins-policy-table th,.ins-policy-table td,.ins-compare-table th,.ins-compare-table td,.ins-matrix th,.ins-matrix td{border-color:${L}!important}.ins-toolbar input,.ins-toolbar select{border-color:${R}!important}.ins-answer{border-left:3px solid ${Z}!important}.ins-note,.ins-new,.ins-check,.ins-selection-message,.ins-policy-table caption,.ins-compare-table caption,.ins-compare-table th,.ins-matrix th{background:${V}!important;border-color:${L}!important;color:${Z}!important}.ins-policy-table thead th{background:${Z}!important;color:#fff!important}.ins-pill{background:#fff!important;color:${Z}!important;border:1px solid ${R}!important;border-radius:999px!important}.ins-pill[aria-pressed=true]{background:${Z}!important;border-color:${Z}!important;color:#fff!important}.ins-tag,.ins-tag.old{background:${V}!important;color:${Z}!important}.ins-tag.old{color:${G}!important}.ins-button{background:${Z}!important;border:1px solid ${Z}!important;color:#fff!important;border-radius:999px!important}.ins-button.secondary{background:#fff!important;color:${Z}!important;border-color:${R}!important}.ins-button[aria-pressed=true]{background:${Z}!important;color:#fff!important;border-color:${Z}!important}.ins-tray{background:${Z}!important}.ins-tray small{color:${R}!important}.ins-tray .ins-button{background:#fff!important;color:${Z}!important;border-color:#fff!important}.ins-dialog::backdrop{background:#111113b8!important}`,
  // voet in één regel
  `footer.voet1{margin:72px 0 0;padding:20px 0 36px;font-size:13px;line-height:1.6;color:${G};border-top:1px solid ${L}}footer.voet1 a{color:${G};text-decoration:none}footer.voet1 a:hover{color:${Z}!important;text-decoration:underline}`,
  // telefoon
  `@media(max-width:760px){.ov-g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.ov-g,.ov-g.twee{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ov a.card.ov-k{padding:14px 14px 12px}.ov-k .s{display:none}.ov-k b{font-size:15px}.ov-k .e{font-size:9px;letter-spacing:1px}.ov h1{font-size:38px!important;letter-spacing:-1.5px}.ov p.ov-lead{font-size:16px}.ov .kx{padding:16px}.ov h2.ov-h{margin-top:48px!important}}`
].join('');
// Donkere modus (19 nov 2026, Henkjan: "rest vd ux met dat blauw opruimen"): sjablonen met een eigen donkere modus (zorgverzekering) kregen van de
// vaste zwarte tekst hierboven zwart op donker, en de lichtblauwe vlakken (--acc2) werden lichtgrijs onder lichte tekst. Is de pagina echt donker
// (gemeten aan de achtergrond van body, script hieronder zet html.hs-dk), dan geldt dezelfde huisstijl omgekeerd: tekst licht, vlakken #1C1F26,
// gekozen en knoppen licht met zwarte tekst. Automatisch afgeleid van CSS hierboven, dus elke nieuwe regel heeft vanzelf zijn donkere versie.
const DK = { // per soort eigenschap: lichte kleur -> donkere kleur
  bg: { [Z]: V, [V]: '#1C1F26', '#fff': '#16181D', '#ffffff': '#16181D', [L]: '#2A2F38', [R]: '#3A404B' },
  kleur: { [Z]: V, [T]: R, [G]: '#9CA3AF', '#fff': Z, '#ffffff': Z, [R]: G, [V]: V },
  rand: { [Z]: V, [L]: '#2A2F38', [R]: '#3A404B', [V]: '#2A2F38', '#B9BFC7': '#4B5160', '#fff': V }
};
function donkerCss(css) {
  const uit = []; let i = 0;
  const soort = p => /^background(-color)?$/.test(p) ? 'bg' : /^(color|fill|caret-color)$/.test(p) ? 'kleur' : /^(border|outline|text-decoration-color|box-shadow)/.test(p) ? 'rand' : '';
  const kleur = (p, v) => { const m = DK[soort(p)]; if (!m) return null; let w = false; const n = v.replace(/#[0-9a-fA-F]{3,8}\b/g, h => { const d = m[h.toUpperCase()] || m[h.toLowerCase()]; if (d && h.length !== 9) { w = true; return d; } return h; }); return w ? n : null; };
  const prefix = s => s.split(/,(?![^(]*\))/).map(x => { x = x.trim(); return /^:root/.test(x) ? 'html.hs-dk' + x.slice(5) : /^html/.test(x) ? '' : 'html.hs-dk ' + x; }).filter(Boolean).join(',');
  while (i < css.length) {
    const o = css.indexOf('{', i); if (o < 0) break; const sel = css.slice(i, o).trim();
    let d = 1, j = o + 1; while (j < css.length && d) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; }
    const body = css.slice(o + 1, j - 1); i = j;
    if (sel.startsWith('@media')) { const b = donkerCss(body); if (b) uit.push(sel + '{' + b + '}'); continue; }
    if (sel.startsWith('@') || /^:root$/.test(sel)) continue;
    const decl = body.split(';').map(x => { const k = x.indexOf(':'); if (k < 0) return null; const p = x.slice(0, k).trim(), v = x.slice(k + 1).trim(); if (/^body/.test(sel) && soort(p) === 'bg') return null; const n = kleur(p, v); return n ? p + ':' + n : null; }).filter(Boolean);
    if (decl.length) { const s = prefix(sel); if (s) uit.push(s + '{' + decl.join(';') + '}'); }
  }
  return uit.join('');
}
const DK_CSS = `html.hs-dk{--acc:${V}!important;--acc-2:#1C1F26!important;--acc2:#1C1F26!important;--accent:${V}!important;--accent-soft:#1C1F26!important;--accent-ink:${Z}!important;--on-acc:${Z}!important}`
  + `html.hs-dk .pills button[aria-pressed=true],html.hs-dk .fl button[aria-pressed=true],html.hs-dk .kn,html.hs-dk .kn a.h,html.hs-dk .stap li:before,html.hs-dk main [style*="background:var(--acc)"]{color:${Z}!important}` + donkerCss(CSS); // sjablonen met een vlak in de accentkleur en vaste witte tekst
// Vóór de eerste weergave (de huisstijl staat onderaan de body; op een trage telefoon zag je eerst de lichtblauwe vlakken van het sjabloon): de kleurvariabelen ook in de kop.
const KOP_CSS = `<style data-hs-kop="1">@media not all and (prefers-color-scheme:dark){:root{--acc:${Z}!important;--acc-2:${V}!important;--acc2:${V}!important;--accent:${Z}!important;--accent-soft:${V}!important;--accent-ink:#fff!important;--on-acc:#fff!important}}</style>`;
// Geen native keuzelijsten (19 nov 2026, Henkjan bij keuzehulp.best/zorgverzekering: "Alle list boxen worden in design van design niet dit !!! ... Hou je
// aan design !!"): elke <select> op een keuzehulp wordt een rij ronde pills (zoals de chat-pills: dunne lijn, tekstkleur, gekozen = gevuld in de tekstkleur
// met witte tekst, in donkere modus omgekeerd, tikdoel 44px, tekst 16px). De select blijft onzichtbaar bestaan en synchroon (value + 'input' en 'change'),
// dus rekenlogica, formulieren en meting werken ongewijzigd. Meer dan 8 opties: de eerste 7 en een pill "Meer". Uitzetten: data-native op de select
// of een omhullend element. Zonder JavaScript blijft de gewone select. Zit in HUISSTIJL_CSS (dus op elke keuzehulppagina); losse sjablonen: PILLS_CSS + PILLS_JS.
const PL_CSS = '.pl-nat{position:absolute!important;width:1px!important;height:1px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important;border:0!important;opacity:0!important;pointer-events:none!important}'
  + '.pl-g{display:flex!important;flex-wrap:wrap;gap:8px;margin:8px 0 4px;padding:0;border:0;width:100%;min-width:0;box-sizing:border-box}.pl-g[hidden]{display:none!important}'
  + `.pl-g>button{-webkit-appearance:none!important;appearance:none!important;box-sizing:border-box!important;display:inline-flex!important;align-items:center;width:auto!important;max-width:100%!important;min-width:0!important;min-height:44px!important;height:auto!important;margin:0!important;padding:9px 16px!important;border:1px solid ${R}!important;border-radius:999px!important;background:transparent!important;color:${Z}!important;font-family:inherit!important;font-size:16px!important;font-weight:500!important;line-height:1.3!important;letter-spacing:normal!important;text-transform:none!important;text-align:left!important;white-space:normal!important;box-shadow:none!important;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:border-color .15s}`
  + `.pl-g>button[hidden]{display:none!important}.pl-g>button:hover{border-color:${Z}!important}.pl-g>button[aria-checked=true]{background:${Z}!important;border-color:${Z}!important;color:#fff!important}.pl-g>button.pl-m{color:${G}!important}.pl-g>button:disabled{opacity:.45;cursor:default}.pl-g>button:disabled:hover{border-color:${R}!important}.pl-g>button:focus-visible{outline:2px solid ${Z}!important;outline-offset:2px!important}`
  + `.pl-g.pl-dk>button{border-color:rgba(255,255,255,.3)!important;color:${V}!important}.pl-g.pl-dk>button:hover{border-color:${V}!important}.pl-g.pl-dk>button[aria-checked=true]{background:${V}!important;border-color:${V}!important;color:${Z}!important}.pl-g.pl-dk>button.pl-m{color:#9CA3AF!important}.pl-g.pl-dk>button:focus-visible{outline-color:${V}!important}`
  + '@media (prefers-reduced-motion:reduce){.pl-g>button{transition:none!important}}';
function pillsKeuze() {
  if (window.__pl) return; window.__pl = 1;
  var n = 0, MAX = 8, taal = String(document.documentElement.lang || 'nl').slice(0, 2).toLowerCase();
  var MEER = taal === 'de' ? ['Mehr', 'Weniger'] : taal === 'en' ? ['More', 'Less'] : ['Meer', 'Minder'];
  var LEEG = /^[\s\-–—.…]*(kies|selecteer|maak een keuze|choose|select|pick|w[äa]hle|bitte w[äa]hlen|ausw[äa]hlen)\b/i;
  function tekst(o) { return String(o.label || o.text || '').replace(/\s+/g, ' ').trim(); }
  function donker(el) {
    try { var x = el, i = 0; while (x && x.nodeType === 1 && i < 40) { var m = (getComputedStyle(x).backgroundColor || '').match(/[\d.]+/g); if (m && m.length >= 3 && (m.length < 4 || parseFloat(m[3]) > 0.5)) return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.45; x = x.parentElement; i++; }
      return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches && /dark/.test(getComputedStyle(document.documentElement).colorScheme || '')); } catch (e) { return false; }
  }
  function sync(k) {
    var sel = k.sel, si = sel.selectedIndex, bs = k.g.querySelectorAll('button.pl-p'), eerste = null, gekozen = null, weg = 0, j, b;
    for (j = 0; j < bs.length; j++) { b = bs[j]; var aan = +b.getAttribute('data-i') === si, verberg = !!b.getAttribute('data-extra') && !k.open && !aan;
      b.setAttribute('aria-checked', aan ? 'true' : 'false'); b.hidden = verberg; if (verberg) weg++;
      b.disabled = sel.disabled || b.getAttribute('data-uit') === '1';
      if (!verberg && !b.disabled && !eerste) eerste = b; if (aan && !b.disabled) gekozen = b; }
    for (j = 0; j < bs.length; j++) bs[j].tabIndex = bs[j] === (gekozen || eerste) ? 0 : -1;
    if (k.m) { k.m.textContent = k.open ? MEER[1] : MEER[0] + ' (' + weg + ')'; k.m.setAttribute('aria-expanded', k.open ? 'true' : 'false'); k.m.hidden = !k.open && !weg; k.m.disabled = sel.disabled; }
    k.g.hidden = !!(sel.hidden || sel.style.display === 'none');
    k.g.classList.toggle('pl-dk', donker(k.g));
  }
  function bouw(k) {
    var sel = k.sel, lijst = [], i, o;
    for (i = 0; i < sel.options.length; i++) { o = sel.options[i]; var t = tekst(o); if (o.hidden || !t) continue; if (o.value === '' && (o.disabled || LEEG.test(t))) continue; lijst.push({ o: o, uit: o.disabled || !!(o.parentNode && o.parentNode.tagName === 'OPTGROUP' && o.parentNode.disabled) }); }
    var lang = lijst.length > MAX; k.g.textContent = '';
    lijst.forEach(function (x, j) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pl-p'; b.setAttribute('role', 'radio'); b.setAttribute('data-i', x.o.index); b.textContent = tekst(x.o); if (x.uit) b.setAttribute('data-uit', '1'); if (lang && j >= MAX - 1) b.setAttribute('data-extra', '1'); k.g.appendChild(b); });
    if (lang) { var m = document.createElement('button'); m.type = 'button'; m.className = 'pl-m'; m.setAttribute('aria-controls', k.g.id); k.m = m; k.g.appendChild(m); } else { k.m = null; k.open = false; }
    sync(k);
  }
  function kies(k, i) { var sel = k.sel; if (sel.disabled || sel.selectedIndex === i) { sync(k); return; } sel.selectedIndex = i; sync(k); sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
  function naam(sel) {
    var lab = null; if (sel.id) { try { lab = document.querySelector('label[for="' + CSS.escape(sel.id) + '"]'); } catch (e) {} }
    if (!lab) lab = sel.closest('label');
    if (lab) { var c = lab.cloneNode(true); [].forEach.call(c.querySelectorAll('select,.pl-g,.kl,button'), function (x) { x.remove(); }); var t = c.textContent.replace(/\s+/g, ' ').trim(); if (t) return t; }
    return sel.getAttribute('aria-label') || sel.title || '';
  }
  function maak(sel) {
    if (sel.__pl || sel.multiple || sel.size > 1 || sel.closest('[data-native]') || !sel.parentNode) return;
    var k = { sel: sel, id: 'pl' + (++n), open: false }; sel.__pl = k;
    if (sel.__k && sel.__k.wrap && sel.parentNode === sel.__k.wrap) { var w = sel.__k.wrap; w.parentNode.insertBefore(sel, w); w.remove(); sel.classList.remove('kl-native'); } // keuzelijst (lib/keuzelijst.js) was er eerder
    var g = document.createElement('div'); g.className = 'pl-g'; g.id = k.id; g.setAttribute('role', 'radiogroup'); k.g = g;
    var nm = naam(sel); if (nm) g.setAttribute('aria-label', nm);
    sel.parentNode.insertBefore(g, sel.nextSibling);
    sel.classList.add('pl-nat'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    ['value', 'selectedIndex'].forEach(function (pr) { var d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, pr); if (!d || !d.set) return; try { Object.defineProperty(sel, pr, { configurable: true, get: function () { return d.get.call(this); }, set: function (x) { d.set.call(this, x); sync(k); } }); } catch (e) {} });
    sel.addEventListener('change', function () { sync(k); });
    if (sel.form) sel.form.addEventListener('reset', function () { setTimeout(function () { sync(k); }); });
    new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].type === 'childList' || m[i].target !== sel) { bouw(k); return; } sync(k); })
      .observe(sel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected', 'label', 'hidden', 'style'] });
    g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; e.preventDefault();
      if (b.className === 'pl-m') { k.open = !k.open; sync(k); return; } kies(k, +b.getAttribute('data-i')); });
    g.addEventListener('keydown', function (e) { var b = e.target.closest('button.pl-p'); if (!b) return; var st = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -2, End: 2 }[e.key]; if (!st) return;
      var bs = [].filter.call(g.querySelectorAll('button.pl-p'), function (x) { return !x.hidden && !x.disabled; }); if (!bs.length) return; e.preventDefault();
      var i = bs.indexOf(b), d = st === -2 ? bs[0] : st === 2 ? bs[bs.length - 1] : bs[(i + st + bs.length) % bs.length]; kies(k, +d.getAttribute('data-i')); d.focus(); });
    bouw(k);
  }
  function pagina() { try { document.documentElement.classList.toggle('hs-dk', donker(document.body || document.documentElement)); } catch (e) {} } // html.hs-dk: de huisstijl omgekeerd op een donkere pagina (DK_CSS)
  function alles(r) { if (r.matches && r.matches('select')) maak(r); else if (r.querySelectorAll) [].forEach.call(r.querySelectorAll('select'), maak); }
  function start() {
    pagina(); alles(document);
    if (start.k) return; start.k = 1;
    new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) for (var j = 0; j < m[i].addedNodes.length; j++) { var x = m[i].addedNodes[j]; if (x.nodeType === 1 && !(x.closest && x.closest('.pl-g'))) alles(x); } }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('click', function (e) { var l = e.target.closest && e.target.closest('label'); if (!l || e.target.closest('.pl-g')) return; var c = l.control; if (c && c.__pl) { e.preventDefault(); var b = c.__pl.g.querySelector('button[tabindex="0"]'); if (b) b.focus(); } }, true);
    try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { pagina(); [].forEach.call(document.querySelectorAll('select.pl-nat'), function (s) { if (s.__pl) sync(s.__pl); }); }); } catch (e) {}
  }
  start(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
}
export const PILLS_CSS = '<style data-pills="1">' + PL_CSS + '</style>';
export const PILLS_JS = '<script data-pills="1">(' + pillsKeuze.toString() + ')();</script>';
export const FAVICON = "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%2064%2064%27%3E%3Crect%20width%3D%2764%27%20height%3D%2764%27%20rx%3D%2714%27%20fill%3D%27%23111113%27%2F%3E%3Cpath%20d%3D%27M18%2033l9%209%2019-20%27%20fill%3D%27none%27%20stroke%3D%27%23fff%27%20stroke-width%3D%277%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%2F%3E%3C%2Fsvg%3E";


// Tabellen op de telefoon (UX-review 19 nov 2026: tabellen van 560 tot 680 px schoven horizontaal, de keuzekolom was het kleinst): een tabel met
// 4 of meer kolommen, of een die breder is dan het scherm, wordt onder 560 px een stapel blokken; elke cel krijgt de kolomkop als label.
function tabelStapel() {
  try {
    var D = document; function zet() { if (innerWidth > 560) return; [].forEach.call(D.querySelectorAll('main table'), function (tb) { if (tb.__st) return; var kop = [].map.call(tb.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); }); var kol = kop.length || (tb.rows[0] ? tb.rows[0].cells.length : 0); if (kol < 4 && tb.scrollWidth <= (tb.parentNode.clientWidth || innerWidth) + 2) return; tb.__st = 1; tb.classList.add('tb-st'); [].forEach.call(tb.querySelectorAll('tbody tr'), function (tr) { [].forEach.call(tr.cells, function (td, i) { if (kop[i] && !td.hasAttribute('data-l')) td.setAttribute('data-l', kop[i]); }); }); }); }
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', zet); else zet(); addEventListener('load', zet);
  } catch (e) {}
}
const TABEL_JS = '<script data-tabel="1">(' + tabelStapel.toString() + ')();</script>';
const TABEL_CSS = '@media(max-width:560px){table.tb-st,table.tb-st tbody,table.tb-st tr,table.tb-st td,table.tb-st th{display:block!important;width:auto!important;min-width:0!important;max-width:none!important;text-align:left!important}table.tb-st thead{display:none!important}table.tb-st tr{padding:12px 0!important;border-bottom:1px solid #E5E7EB}table.tb-st td,table.tb-st tbody th{border:0!important;padding:2px 0!important;white-space:normal!important;font-size:16px!important;color:#111113!important;background:none!important}table.tb-st [data-l]:before{content:attr(data-l);display:block;font-size:13px;font-weight:700;margin-top:6px}table.tb-st tr>:first-child{font-weight:700}*:has(>table.tb-st){overflow:visible!important}}'
  + '.ov .txt p,.ov .txt li,.ov .answer p,.ov details p,.ov p.ov-lead,main .txt p,main .txt li{max-width:68ch}.ov-eb i,.ov .hero p.ov-eb i{flex:none}';
// Vangnet voor grijze tekst uit andere sjablonen en scripts (deel, volg, chat, oude CSS): in de lichte modus wordt elke tekst met een
// donkergrijze kleur (alle kanalen 40 tot 150, grijs) #111113. Draait na het laden en na wijzigingen in de pagina (hooguit eens per 300 ms).
function grijsWeg() {
  try {
    var D = document, W = window; if (W.__grijs) return; W.__grijs = 1;
    var donker = function () { try { if (D.documentElement.classList.contains('hs-dk')) return true; var x = [D.body, D.documentElement].map(function (e) { return e && getComputedStyle(e).backgroundColor; }).filter(function (c) { return c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c); })[0]; var m = x && /(\d+), (\d+), (\d+)/.exec(x); return !!m && (+m[1] + +m[2] + +m[3]) / 3 < 110; } catch (e) { return false; } }; // op de achtergrond die er echt is: veel pagina's blijven wit in de donkere modus
    var loop = function () {
      if (donker()) return; var els = D.querySelectorAll('body *:not(script):not(style):not(svg):not(path):not(i)');
      for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.__ng) continue; var c = getComputedStyle(e).color, m = /rgba?\((\d+), (\d+), (\d+)/.exec(c); if (!m) continue; var r = +m[1], g = +m[2], b = +m[3], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (mn >= 40 && mx <= 150 && mx - mn <= 30) { e.style.setProperty('color', '#111113', 'important'); }
        // geen grijze vlakken (20 nov 2026): een lichtgrijze achtergrond in de inhoud wordt wit; een blok krijgt een lijn als het er geen heeft
        var bg = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(getComputedStyle(e).backgroundColor);
        if (bg && (bg[4] == null || +bg[4] > 0.2) && /^(DIV|SECTION|ASIDE|ARTICLE|DETAILS|BLOCKQUOTE|FIGURE|P|LI|UL|OL|TABLE|THEAD|TBODY|TR|TH|TD|FORM|FIELDSET)$/.test(e.tagName) && !e.closest('header,nav,.kx,.kx-ps,button,.pl-g')) {
          var R = +bg[1], G = +bg[2], B = +bg[3], hi = Math.max(R, G, B), lo = Math.min(R, G, B);
          if (lo >= 222 && hi <= 252 && hi - lo <= 14) { e.style.setProperty('background', 'transparent', 'important');
            if (/^(DIV|SECTION|ASIDE|ARTICLE|DETAILS|BLOCKQUOTE|FIGURE|FORM|FIELDSET)$/.test(e.tagName) && parseFloat(getComputedStyle(e).borderTopWidth) === 0) { e.style.setProperty('border', '1px solid #D7DCE8', 'important'); if (parseFloat(getComputedStyle(e).borderTopLeftRadius) === 0) e.style.setProperty('border-radius', '16px'); } } }
        e.__ng = 1; }
    };
    var tm = 0, plan = function () { clearTimeout(tm); tm = setTimeout(loop, 300); };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', loop); else loop();
    W.addEventListener('load', loop); try { new MutationObserver(plan).observe(D.documentElement, { childList: true, subtree: true }); } catch (e) {}
  } catch (e) {}
}
const GRIJS_JS = '<script data-grijs="1">(' + grijsWeg.toString() + ')();</script>';
// Tabellen altijd met lijnen en geen grijze vlakken (20 nov 2026, Henkjan bij de situatietabel van de iPhone 18: "Van dergelijke tabelen moet en minimaal
// lijntje in of omlijning om duidelijk te maken en geen grijze achtergrond voer overal door"): rand om de tabel, een lijn onder elke rij, kop met dikke lijn;
// op mobiel (gestapeld) is elke rij een omlijnd blok. Het antwoordblok en andere vlakken zijn wit met een lijn in plaats van grijs.
// Alles rond, naar de blauwdruk van sealedintent.com (Henkjan 20 nov 2026: "Ja maar wel rond alles kijk naar sealedintent.com voor design blauwdruk"):
// rand en rijlijnen #D7DCE8, hoeken 16 px, ruime cellen (14 x 18), koppen 13 px vet.
const LIJN_CSS = 'html:not(.hs-dk) main table{border:1px solid #D7DCE8!important;border-collapse:separate!important;border-spacing:0!important;border-radius:16px!important;overflow:hidden}html:not(.hs-dk) main table th,html:not(.hs-dk) main table td{border:0!important;border-bottom:1px solid #D7DCE8!important;background:transparent!important}html:not(.hs-dk) main table tbody tr:last-child>*{border-bottom:0!important}html:not(.hs-dk) main table tr{background:transparent!important}'
  + 'html.hs-dk main table{border:1px solid #2C3566!important;border-collapse:separate!important;border-spacing:0!important;border-radius:16px!important;overflow:hidden}html.hs-dk main table th,html.hs-dk main table td{border:0!important;border-bottom:1px solid #2C3566!important;background:transparent!important}html.hs-dk main table tbody tr:last-child>*{border-bottom:0!important}'
  + 'main table th,main table td{padding:14px 18px!important}main table thead th{font-size:13px!important;font-weight:700!important}'
  + '@media(max-width:560px){html main table.tb-st,html:not(.hs-dk) main table.tb-st,html.hs-dk main table.tb-st{border:0!important;border-radius:0!important;overflow:visible}html:not(.hs-dk) main table.tb-st tr{border:1px solid #D7DCE8!important;border-radius:16px;padding:14px 18px!important;margin:0 0 12px}html.hs-dk main table.tb-st tr{border:1px solid #2C3566!important;border-radius:16px;padding:14px 18px!important;margin:0 0 12px}html:not(.hs-dk) main table.tb-st td,html:not(.hs-dk) main table.tb-st th,html.hs-dk main table.tb-st td,html.hs-dk main table.tb-st th{border:0!important;padding:2px 0!important}}'
  + 'html:not(.hs-dk) main .answer,html:not(.hs-dk) main .qbox,html:not(.hs-dk) main .vak{background:transparent!important;border:1px solid #D7DCE8!important;border-radius:16px!important;padding:18px 22px!important}html.hs-dk main .answer,html.hs-dk main .qbox,html.hs-dk main .vak{border:1px solid #2C3566!important;border-radius:16px!important}'
  + 'html:not(.hs-dk) .ins-note,html:not(.hs-dk) .ins-new,html:not(.hs-dk) .ins-check,html:not(.hs-dk) .ins-selection-message,html:not(.hs-dk) .ins-policy-table caption,html:not(.hs-dk) .ins-compare-table caption,html:not(.hs-dk) .ins-compare-table th,html:not(.hs-dk) .ins-matrix th,html:not(.hs-dk) .ins-tag{background:transparent!important;border:1px solid #D7DCE8!important;border-radius:16px}';
export const HUISSTIJL_CSS = '<style data-huisstijl="1">' + CSS + DK_CSS + PL_CSS + LEESBAAR_CSS + TABEL_CSS + LIJN_CSS + '</style>' + PILLS_JS + DEEL_JS + VOLG_JS + CB_JS + GRIJS_JS + TABEL_JS; // DEEL_JS: doorsturen bij elk item (lib/deel.js); VOLG_JS: lijst met volgende gidsen per persoon en lerend (lib/volgende.js), 19 nov 2026
// Voet in één regel per site: alleen wat nodig is (wie, over, privacy, vergoeding); kaufberater met de verplichte Impressum-gegevens in dezelfde regel.
export function voetEenRegel(site, extra) {
  const x = extra ? ' · ' + extra : '';
  if (site === 'us') return '<footer class="voet1"><div class="wrap"><a href="/">Which To Buy</a> · independent, brands cannot buy a spot · <a href="/about">About</a> · <a href="/privacy">Privacy</a> · <a href="/privacy#opt-out">Do Not Sell or Share My Personal Information</a> · As an Amazon Associate we earn from qualifying purchases; your price stays the same. · Also in <a href="https://kaufberater.best/" hreflang="de" lang="de">Germany</a> and <a href="https://keuzehulp.best/" hreflang="nl" lang="nl">the Netherlands</a>' + x + '</div></footer>';
  if (site === 'de') return '<footer class="voet1"><div class="wrap"><a href="/">Kaufberater</a> · unabhängig, Marken können keinen Platz kaufen · <a href="/about">Impressum und über uns</a> · <a href="/privacy">Datenschutz</a> · <a href="https://adsfair.xyz">AdsFair B.V.</a>, Albert Plesmanplein 20, 2805 AB Gouda, Niederlande, KvK 60126035 · Als Amazon-Partner verdienen wir an qualifizierten Verkäufen; dein Preis bleibt gleich. · Auch in den <a href="https://whichtobuy.best/" hreflang="en" lang="en">USA</a> und den <a href="https://keuzehulp.best/" hreflang="nl" lang="nl">Niederlanden</a>' + x + '</div></footer>';
  if (site === 'nexy') return '<footer class="voet1"><div class="wrap"><a href="/">nexy.help</a> · independent AI tool guide · <a href="https://keuzehulp.best/keuzehulp/privacy">Privacy</a> · Some links are affiliate links; your price stays the same.' + x + '</div></footer>';
  return '<footer class="voet1"><div class="wrap"><a href="https://keuzehulp.best/">Keuzehulp</a> · onafhankelijk, merken kopen geen plek · <a href="https://keuzehulp.best/keuzehulp/over">Over ons</a> · <a href="https://keuzehulp.best/keuzehulp/privacy">Privacy</a> · <a href="https://keuzehulp.best/zorgverzekering">Zorgverzekering</a> · <a href="https://keuzehulp.best/rotterdam">Rotterdam</a> · <a href="https://keuzehulp.best/huis-kopen">Huis kopen</a> · <a href="https://keuzehulp.best/advocaat">Advocaten</a> · <a href="https://wa.me/31655395630" rel="nofollow">WhatsApp</a> · Koop je via onze link, dan krijgen wij een vergoeding. Jouw prijs blijft gelijk. · Ook in de <a href="https://whichtobuy.best/" hreflang="en" lang="en">VS</a> en <a href="https://kaufberater.best/" hreflang="de" lang="de">Duitsland</a>' + x + '</div></footer>';
}

// Eén keer over de hele pagina, voor sjablonen met een eigen opbouw (zorg, rotterdam, nexy.help, rekenhulpen, verzekeringen, cadeauhulp):
// zwart icoon, dezelfde kop, voet in één regel (verplichte bronvermelding blijft in die regel), geen modal, en de huisstijl als laatste stylesheet.
const MERK = { nl: ['https://keuzehulp.best/', 'keuze<em>hulp</em>'], us: ['/', 'which<em>to</em>buy'], de: ['/', 'kauf<em>berater</em>'], nexy: ['/', 'nexy<em>.help</em>'] };
export function huisstijlPagina(html, site, o) {
  html = String(html || ''); o = o || {}; site = site || 'nl';
  if (!/<\/body>/i.test(html) || /data-huisstijl="1"/.test(html)) return html;
  html = html.replace(/<link rel="icon"[^>]*>/i, '<link rel="icon" type="image/svg+xml" href="' + FAVICON + '">');
  const mk = MERK[site] || MERK.nl, hs = html.search(/<header[\s>]/i);
  if (hs >= 0) { const he = html.indexOf('</header>', hs); if (he > hs) {
    const kop = html.slice(hs, he), nav = (kop.match(/<nav[^>]*>([\s\S]*?)<\/nav>/i) || [])[1] || '';
    const links = (nav.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi) || []).map(x => x.replace(/\s(class|style)="[^"]*"/g, '')).join('');
    const std = site === 'nl' ? '<a href="https://keuzehulp.best/">Alle keuzehulpen</a><a href="https://keuzehulp.best/deals">Deals</a><a href="https://keuzehulp.best/keuzehulp/over">Over ons</a>' : '';
    html = html.slice(0, hs) + '<header class="topbar"><div class="wrap"><a class="mark" href="' + mk[0] + '">' + mk[1] + '</a><nav class="topnav" aria-label="Menu">' + (links || std) + '</nav></div></header>' + html.slice(he + 9);
  } }
  const voet = o.voet || voetEenRegel(site, o.voetExtra); // o.voet: eigen voet in één regel (keuzehulp chirurgie in en/nl/de, 20 nov 2026)
  const i = html.lastIndexOf('<footer');
  if (i >= 0) { const j = html.indexOf('</footer>', i); if (j > i) html = html.slice(0, i) + voet + html.slice(j + 9); }
  else html = html.replace(/<\/main>/i, '</main>' + voet);
  // o.inhoudLink: een link die in de inhoud staat, niet in de voet (4 dec 2026, radar-vondst: de projectvoet in lib/project-footer-response.js vervangt elke <footer> van keuzehulp.best en houdt alleen privacy, contact en voorwaarden over; zo verdween de implantaatcheck-link met utm_campaign=implantaatcheck uit keuzehulp.best/zorgverzekering).
  if (o.inhoudLink) html = html.replace(/<\/main>/i, '<p class="ov-act" data-inhoud-link="1">' + o.inhoudLink + '</p></main>');
  if (!/class="ov[ "]/.test(html)) html = html.replace(/(<main\b[^>]*>)/i, '$1<div class="ov">').replace(/<\/main>/i, '</div></main>');
  if (!/data-hs-kop=/.test(html)) html = html.replace(/<\/head>/i, KOP_CSS + '</head>');
  html = html.replace(/<script src="\/cm\.js"(?![^>]*data-modal)/g, '<script src="/cm.js" data-modal="geen"');
  // Zelfde werking en meting op elk sjabloon (18 nov 2026, Henkjan: "Alle keuzehulpen moeten hetzelfde werken en moeten hetzelfde leren"):
  // chat met de vragen van de pagina, Clickmind-meting zonder modal, bezoekteller per bron en per groep (lib/kleur.js measureTag).
  if (o.chat && !/class="kx[ "]/.test(html)) html = chatErin(html, site, o);
  if (!/op=fn/.test(html)) html = html.replace(/<\/body>/i, FN_JS('') + '</body>'); // funnel per persoon op elk sjabloon (18 nov 2026)
  const cmSite = { nl: 'keuzehulp', us: 'whichtobuy', de: 'kaufberater' }[site];
  if (cmSite && !/src="\/cm\.js"/.test(html)) html = html.replace(/<\/head>/i, '<script src="/cm.js" data-site="' + cmSite + '" data-proef="' + cmSite + '-' + String((o.meet && o.meet.G) || 'los') + '" data-modal="geen" async></script></head>');
  if (o.meet && html.indexOf("'-hv-'+d") < 0) html = html.replace(/<\/body>/i, measureTag(o.meet.P, o.meet.klik || 'a[rel~="nofollow"],a[data-out],a[data-t],a.btn[href^="http"]', '.kx-ps button,#kxf button,form button,.opt', o.meet.G) + '</body>');
  return html.replace(/<\/body>/i, HUISSTIJL_CSS + '</body>');
}
// De chat van de keuzehulpen (lib/kzux.js) op een sjabloon dat hem nog niet heeft: vragen en antwoorden uit de FAQ van de pagina zelf
// (details/summary of FAQPage in de JSON-LD), onder de inleiding of op de plek die het sjabloon aangeeft (o.chat.voor: tekst waar hij vóór komt).
const TXT = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|’/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
function paginaFaq(html) {
  const uit = [];
  for (const m of html.matchAll(/"@type":"Question","name":"((?:[^"\\]|\\.)*)","acceptedAnswer":\{"@type":"Answer","text":"((?:[^"\\]|\\.)*)"/g)) { try { uit.push({ q: JSON.parse('"' + m[1] + '"'), a: JSON.parse('"' + m[2] + '"') }); } catch (e) {} }
  if (!uit.length) for (const m of html.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)) { const q = TXT(m[1]), a = TXT(m[2]); if (q.length > 8 && /\?$/.test(q) && a.length > 20) uit.push({ q, a: a.slice(0, 600) }); }
  return uit.filter((x, i, a) => a.findIndex(y => y.q === x.q) === i).slice(0, 12);
}
// ALLES heeft de chat (Henkjan 18 nov 2026: "ALLES MoET een chat hebben en die chat is centraal dus alle ingangen voor een leer lus"): ook sjablonen buiten metHuisstijl (shell van fn/kz.js, cadeauhulp) zetten hem erin.
export function chatErbij(html, site, o) { try { return /class="kx[ "]/.test(html) ? html : chatErin(html, site, Object.assign({ chat: true }, o || {})); } catch (e) { return html; } }
function chatErin(html, site, o) {
  const c = o.chat === true ? {} : o.chat, taal = site === 'de' ? 'de' : site === 'nl' ? 'nl' : 'us';
  const h1 = TXT((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
  const kop = { nl: 'Vraag het de keuzehulp', de: 'Frag den Kaufberater', us: 'Ask the guide' }[taal];
  const blok = kzuxBlok({ alleenChat: true, kop, taal, site: 'kzux' + String((o.meet && o.meet.G) || 'los') + (taal === 'nl' ? '' : taal), slug: c.slug || String((o.meet && o.meet.G) || 'los'), term: c.term || (/^\d{3}\b/.test(h1) ? ({ nl: 'je keuze', de: 'deine Wahl', us: 'your choice' })[taal] : (t => t.charAt(0).toLowerCase() + t.slice(1))(h1.replace(/[?:].*$/, '').trim().slice(0, 60))), shop: '', prods: [], opties: [], faq: paginaFaq(html) });
  if (c.voor && html.indexOf(c.voor) > 0) { const k = html.indexOf(c.voor); return html.slice(0, k) + blok + html.slice(k); }
  const e = html.search(/<\/h1>/i); if (e < 0) return html;
  const na = html.slice(e), lead = na.match(/^<\/h1>(\s*<(p|div)\b[^>]*>[\s\S]*?<\/\2>){0,2}/i); const k = e + (lead ? lead[0].length : 5);
  return html.slice(0, k) + blok + html.slice(k);
}
// Voor een handler: elke HTML-respons gaat door huisstijlPagina, zonder dat elk sjabloon het zelf hoeft te doen.
export function metHuisstijl(res, site, o) {
  const send = res.send.bind(res);
  res.send = b => { try { const ct = String(res.getHeader && res.getHeader('content-type') || ''); if (typeof b === 'string' && (/html/.test(ct) || /^\s*<!doctype html/i.test(b))) b = huisstijlPagina(b, typeof site === 'function' ? site() : site, typeof o === 'function' ? o() : o); } catch (e) {} return send(b); };
  return res;
}
