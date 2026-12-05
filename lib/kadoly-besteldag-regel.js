// Vaste regel naar het artikel "Laatste besteldag kerst 2026" bovenaan de 20 best bezochte gidsen en de gidsenhome
// (OnO zx3fot, 5 dec 2026). Eén gedeeld onderdeel: gidsPagina() en home() in fn/gids.js roepen regelHtml() aan, er zijn geen
// 20 losse bestanden. Eén zin plus één link, geen pop-up. Alleen feiten uit het artikel zelf (PostNL en DHL bezorgen op 25 en
// 26 december niet). De link loopt via Clickmind (korte link go.kadoly.com/o/<code>, kanaal g = gids, c = label per plaatsing),
// dus elke klik telt in org:d:<dag> (g|gids) en org:p:<label> (gids). Nieuwe codes: /api/shop?op=orgkort&k=g&u=<pad>&c=<label>.
// Zichtbaar van 1 december tot en met 23 december (de dag waarna bestellen voor kerst te laat is), daarna weg.
import { seizoen, vandaagNL } from './kadoly-optijd.js';

export const ARTIKEL_PAD = '/redactie/laatste-besteldag-kerst-2026-op-tijd-onder-de-boom';
export const LABEL_GIDS = 'gids-besteldag-regel';
export const LABEL_HOME = 'gids-besteldag-home';
// korte Clickmind-links (5 dec 2026 aangemaakt, 400 dagen bewaard): label -> link
export const KORT = {
  [LABEL_GIDS]: 'https://go.kadoly.com/o/q6qxr',
  [LABEL_HOME]: 'https://go.kadoly.com/o/wcx69',
};
// De 20 best bezochte gidsen, bepaald op 5 dec 2026 uit eigen cijfers (gids-weergaven zonder bots over 28 dagen uit /api/gids?op=stand,
// plus echte mensen per gids uit Clickmind (orgstand, 30 dagen); bij gelijke stand telt het aantal kliks naar de winkel, daarna alfabet).
// Het zijn kleine aantallen (236 weergaven in 28 dagen op alle gidsen samen): vanaf plaats 12 scheiden 1 of 2 weergaven de gidsen.
export const TOP20 = [
  'kaarsen-cadeau', 'houten-bureau-accessoires', 'kerstcadeau-voor-haar', 'cadeau-oma-onder-30', 'tafelhaard',
  'oplaadbare-tafellamp', 'wollen-deken', 'geurkaars', 'kerstdecoratie', 'dressoir',
  'planten-home-staging', 'bloempot-binnen', 'cadeau-beste-vriendin-onder-25', 'serviesset', 'whisky-set-cadeau',
  'plantenbak-buiten', 'tuinposter', 'vaas-kiezen', 'muursticker-kinderkamer', 'home-staging-zelf-doen',
];

// van 1 december tot en met 23 december
export const regelActief = (vandaag = vandaagNL()) => { const S = seizoen(vandaag); return S.fase === 'voor' && vandaag >= S.jaar + '-12-01'; };

// pad ('/' of '/<slug>') -> { label, href } of null
export function regelPlaatsing(pad, vandaag = vandaagNL()) {
  if (!regelActief(vandaag)) return null;
  const p = String(pad || '');
  const label = p === '/' ? LABEL_HOME : (p.charAt(0) === '/' && TOP20.includes(p.slice(1))) ? LABEL_GIDS : null;
  return label ? { label, href: KORT[label] } : null;
}

export const REGEL_TEKST = 'Op 25 en 26 december bezorgen PostNL en DHL niet.';
export const REGEL_LINK = 'Lees de laatste besteldag voor kerst';
// kleuren uit de pagina zelf (--ink en --line, ook voor donker), zodat de regel meegaat met de bestaande look
export const REGEL_CSS = '.bd-regel{margin:0 0 24px;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-size:16px;line-height:1.5}.bd-regel a{font-weight:600;color:var(--ink);text-decoration:underline;text-underline-offset:3px}.bd-regel a:hover{text-decoration-thickness:2px}';

export function regelHtml(pad, esc, vandaag = vandaagNL()) {
  const r = regelPlaatsing(pad, vandaag); if (!r) return '';
  return `<style>${REGEL_CSS}</style><p class="bd-regel" data-regel="${esc(r.label)}">${esc(REGEL_TEKST)} <a href="${esc(r.href)}" rel="nofollow">${esc(REGEL_LINK)}</a></p>`;
}
