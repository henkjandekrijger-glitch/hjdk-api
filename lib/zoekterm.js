// Zoektermen van kadoly.com zonder resultaat (4 dec 2026, OnO ivzsia: "Haal de zoektermen van kadoly.com op (laatste 30 dagen). Termen zonder
// resultaat krijgen synoniemen of een vaste link naar de juiste categorie; de lege-resultatenpagina toont populaire cadeaus en categorieen.
// Daarna elke week de lijst nalopen."). De winkelcode (kadoly.com/shop, van Babita) staat niet in deze repo: de winkel bewaart zoekacties en geeft
// ze via GET /shop/api/search-terms?days=30 (header X-Lus-Key); fn/shop.js op=zoektermen leest dat en zet het naast de catalogus. De winkel haalt
// elke nacht de synoniemenlijst uit kadoly/zoeksynoniemen.json (fn/shop.js op=zoeksyn) en past zijn zoekpagina aan (nachtronde, taak ZK).
// Alleen lezen en rekenen; geen persoonsgegevens (de winkel bewaart alleen term, datum en aantal gevonden producten).

export const norm = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Antwoord van /shop/api/search-terms: [{term|q, count|n, results}] of {items|terms:[...]}.
export function leesLijst(j) {
  const l = Array.isArray(j) ? j : (j && (j.items || j.terms)) || [];
  return l.map(x => ({ t: norm(x && (x.term || x.q)), n: Number(x && (x.count != null ? x.count : x.n)) || 0, r: x && x.results != null && x.results !== '' ? Number(x.results) : null }))
    .filter(x => x.t).slice(0, 300);
}

const stam = w => (w.length > 6 ? w.replace(/(en|s)$/, '') : w.length > 4 ? w.replace(/s$/, '') : w);

// Hoeveel catalogusproducten passen bij een term: alle = elk woord (of zijn stam) staat in titel, merk, categorie of soort; deel = minstens een woord.
export function aanbod(items, term) {
  const w = norm(term).split(' ').filter(x => x.length >= 3);
  if (!w.length) return { alle: 0, deel: 0 };
  let alle = 0, deel = 0;
  for (const i of items || []) {
    if (i && i.vr === false) continue; // uitverkocht telt niet als aanbod
    const t = norm((i.t || '') + ' ' + (i.b || '') + ' ' + (i.c || '') + ' ' + (i.s || ''));
    const hits = w.filter(x => t.includes(x) || t.includes(stam(x)));
    if (hits.length === w.length) alle++;
    if (hits.length) deel++;
  }
  return { alle, deel };
}

// Zoek de regel in de synoniemenlijst die bij een term hoort (de term zelf of een van zijn varianten).
export function regelVoor(syn, term) {
  const n = norm(term);
  return ((syn && syn.items) || []).find(r => norm(r.term) === n || (r.ook || []).some(o => norm(o) === n)) || null;
}

// Overzicht voor Henkjan en de weekronde: welke termen geven niets, hoe vaak, en welke zijn al gedekt door een synoniem of vaste link.
export function overzicht(lijst, items, syn) {
  const dek = r => !!(r && ((r.zoek && r.zoek.length) || r.link || r.categorie));
  const neg = new Set(((syn && syn.negeer) || []).map(norm));
  const rijen = (lijst || []).map(x => {
    const a = aanbod(items, x.t), r = regelVoor(syn, x.t);
    const nul = (x.r === 0 || (x.r == null && a.alle === 0)) && !neg.has(x.t); // testtermen en niet-toegestane termen zijn geen gat
    return { term: x.t, keer: x.n, resultatenShop: x.r, inCatalogus: a.alle, deelInCatalogus: a.deel, nul, gedekt: dek(r), aanbodGat: nul && a.deel === 0 };
  });
  const nul = rijen.filter(r => r.nul).sort((a, b) => b.keer - a.keer);
  const totaal = rijen.reduce((s, r) => s + r.keer, 0), nulKeer = nul.reduce((s, r) => s + r.keer, 0);
  return {
    termen: rijen.length, zoekacties: totaal, zonderResultaat: nul.length, zoekactiesZonderResultaat: nulKeer,
    aandeelZonderResultaat: totaal ? Math.round(1000 * nulKeer / totaal) / 10 : null,
    nogOngedekt: nul.filter(r => !r.gedekt).slice(0, 50),
    nul: nul.slice(0, 50),
    top: rijen.sort((a, b) => b.keer - a.keer).slice(0, 50),
  };
}

// Wat de lijst nu zou opleveren per regel: hoeveel producten geven de term en zijn varianten echt (anders is een synoniem alleen een belofte).
export function regelsControle(syn, items) {
  return ((syn && syn.items) || []).map(r => {
    const termen = [r.term].concat(r.ook || [], r.zoek || []);
    const per = termen.map(t => ({ term: t, producten: aanbod(items, t).alle }));
    const best = Math.max(0, ...per.map(p => p.producten));
    return { term: r.term, bestPassend: best, werkt: best > 0 || !!r.link || !!r.categorie, per };
  });
}
