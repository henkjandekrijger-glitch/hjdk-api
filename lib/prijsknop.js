// Prijsknop met beoordeling bij de eerste keus van de 10 best bezochte keuzehulpen (4 dec 2026, taak dxwj4c, voorstel ftt9z0).
// Het register data/keuzehulpen-prijsknop.json zegt per pagina wat er voor stond (knop, knop-id, teller), welke teller bij de knop hoort en de basislijn.
// fn/kz.js (keuzehulp.best) en fn/wtb.js (whichtobuy.best, kaufberater.best) vragen hier of een pagina meedoet en geven de echte score van de eerste keus door aan
// lib/sjabloon.js. Eerlijkheid: alleen een score uit de productbron van de keus zelf (0 tot 5); geen score = de pagina blijft zoals ze was; een aantal reviews staat niet
// in de bron en wordt nooit getoond of geschat. Terugdraaien per pagina: "uit": true in het register.
import REG from '../data/keuzehulpen-prijsknop.json' with { type: 'json' };

export const PRIJSKNOP = REG;
export const prijsknopVoor = (site, slug) => (REG.paginas || []).find(p => p && p.site === site && p.slug === slug && !p.uit) || null;

// Echte score van het product (bol of Amazon, schaal 5) of null. Alles wat geen getal tussen 0 en 5 is, telt niet.
export function scoreVan(rating) {
  const r = Number(rating);
  return rating != null && rating !== '' && Number.isFinite(r) && r > 0 && r <= 5 ? Math.round(r * 10) / 10 : null;
}

// Geeft {score} voor sjabloonHtml (d.prijsknop) of null als de pagina niet meedoet of de bron geen score heeft.
export function prijsknopData(site, slug, keusProduct) {
  if (!prijsknopVoor(site, slug)) return null;
  const s = scoreVan(keusProduct && keusProduct.rating);
  return s ? { score: s, knopId: 'keus' } : null;
}
