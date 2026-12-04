// Kopstuk voor vijf kernpagina's van keuzehulp.best die Google las maar niet opnam (4 dec 2026, taak 8bcj24, output jbkgzj).
// Het register data/keuzehulpen-kopstuk.json zegt welke pagina's meedoen, wat de beginstand in Google was (URL, indexstatus, datum) en wanneer het effect gemeten wordt.
// Eerlijkheid: alleen getallen uit de productgegevens van bol die de pagina zelf al toont (prijs en beoordeling van de eerste twee producten). Geen prijs of score bij de
// bron = geen kopstuk, de pagina blijft zoals ze was. Het aantal reviews staat niet in de bron en wordt nooit getoond of geschat. Geen nieuwe pagina's, geen nieuwe links.
// Terugdraaien per pagina: "uit": true in het register.
import REG from '../data/keuzehulpen-kopstuk.json' with { type: 'json' };

export const KOPSTUK = REG;
export const kopstukVoor = (site, slug) => (REG.paginas || []).find(p => p && p.site === site && p.slug === slug && !p.uit) || null;

const eur = v => '€' + Number(v).toFixed(2).replace('.', ',');
const score = r => { const n = Number(r); return r != null && r !== '' && Number.isFinite(n) && n > 0 && n <= 5 ? (Math.round(n * 10) / 10).toFixed(1).replace('.', ',') : ''; };
const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
export const datumNl = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? Number(m[3]) + ' ' + MAAND[Number(m[2]) - 1] + ' ' + m[1] : ''; };

// prods: [{ naam, prijs (getal), score (0 tot 5 of leeg) }], eerste = onze keus; datum: JJJJ-MM-DD van het prijsmoment.
// Geeft { antwoord, vergelijking, bron } of null.
export function kopstukTekst(prods, datum) {
  const a = (prods || []).filter(p => p && p.naam && Number(p.prijs) > 0);
  const d = datumNl(datum); if (!a.length || !d) return null;
  const p1 = a[0], p2 = a[1] || null, s1 = score(p1.score), s2 = p2 ? score(p2.score) : '';
  const antwoord = p1.naam + ' is onze eerste keus: ' + eur(p1.prijs) + ' bij bol op ' + d + (s1 ? ', beoordeeld met ' + s1 + ' van 5' : '') + '.';
  let vergelijking = '';
  if (p2 && p2.naam !== p1.naam) {
    const dif = Math.round((Number(p2.prijs) - Number(p1.prijs)) * 100) / 100;
    const prijsDeel = dif === 0 ? 'kost evenveel (' + eur(p2.prijs) + ')' : 'kost ' + eur(Math.abs(dif)) + (dif > 0 ? ' meer' : ' minder') + ' (' + eur(p2.prijs) + ')';
    const scoreDeel = s1 && s2 ? ' en haalt ' + s2 + ' tegen ' + s1 + ' voor onze keus' : '';
    vergelijking = 'Vergelijking: ' + p2.naam + ' ' + prijsDeel + scoreDeel + '.';
  }
  return { antwoord, vergelijking, bron: 'Bron: prijs en beoordeling uit de productgegevens van bol, gecontroleerd op ' + d + '. Geen betaalde plaatsing.' };
}

// Voor sjabloonHtml (d.kopstuk): alleen voor pagina's uit het register en alleen met een echte prijs; anders null en blijft de pagina zoals ze was.
export function kopstukData(site, slug, prods, datum) { return kopstukVoor(site, slug) ? kopstukTekst(prods, datum) : null; }
