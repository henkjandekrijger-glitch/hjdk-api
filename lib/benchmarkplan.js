// Benchmarkplan (taak czq8cm, 3 dec 2026, OnO w1gmum): elk basisproduct met minstens 8 euro marge dat boven de benchmark (prijsrapport Merchant Center) zit, krijgt de benchmarkprijs
// zolang er minstens 6 euro marge overblijft. Titel met de zoekterm voorop en levertijd uit de winkelgegevens. Alleen lezen: de feed komt uit de winkel, die voert door.
// Live: /api/shop?op=gratisstand&vorm=benchmarkplan (beschermde host). Test: node scripts/test-benchmarkplan.mjs
export const ZOEKTERMEN = ['oorbellen', 'ketting', 'armband', 'ring', 'hanger', 'enkelbandje', 'broche', 'horloge', 'sieradenset', 'cadeau'];
const stam = z => z.replace(/en$/, '');
export function titelMetZoekterm(titel) {
  const t = String(titel || '').trim(); const l = t.toLowerCase(); if (!t) return { titel: t, wijzigt: false, term: null };
  const woorden = l.split(/\s+/); const eerste = woorden.slice(0, 2).join(' ');
  if (ZOEKTERMEN.some(z => eerste.includes(stam(z)))) return { titel: t, wijzigt: false, term: null };
  const z = ZOEKTERMEN.find(k => woorden.some(w => w.startsWith(stam(k))));
  if (!z) return { titel: t, wijzigt: false, term: null };
  const orig = t.split(/\s+/); const i = woorden.findIndex(w => w.startsWith(stam(z)));
  const nieuw = [orig[i].charAt(0).toUpperCase() + orig[i].slice(1), ...orig.filter((_, j) => j !== i)].join(' ').slice(0, 150);
  return { titel: nieuw, wijzigt: true, term: z };
}
export function benchmarkPlan({ prijs = {}, cat = [], minVoor = 8, minNa = 6 } = {}) {
  const C = new Map(cat.map(i => [String(i.id), i])); const prijzen = [], titels = [];
  const overgeslagen = { geenMarkt: 0, margeKlein: 0, margeOnbekend: 0, nietDuurder: 0, variant: 0 };
  for (const it of cat) {
    const mg = it.mg != null && it.mg !== '' ? Number(it.mg) : null; const tt = titelMetZoekterm(it.t);
    if (tt.wijzigt && mg != null && mg >= minVoor) titels.push({ id: String(it.id), nu: String(it.t).slice(0, 100), nieuw: tt.titel, term: tt.term, levertijdWerkdagen: it.lt ?? null });
  }
  for (const [id, p] of Object.entries(prijs)) {
    if (id.includes('-')) { overgeslagen.variant++; continue; }
    if (!p.benchmark || !p.prijs) { overgeslagen.geenMarkt++; continue; }
    const it = C.get(id); const mg = it && it.mg != null && it.mg !== '' ? Number(it.mg) : null;
    if (mg == null) { overgeslagen.margeOnbekend++; continue; }
    if (mg < minVoor) { overgeslagen.margeKlein++; continue; }
    if (p.prijs <= p.benchmark * 1.02) { overgeslagen.nietDuurder++; continue; }
    const nieuw = Math.round(p.benchmark * 100) / 100; const margeNa = Math.round((mg - (p.prijs - nieuw)) * 100) / 100;
    if (margeNa < minNa) { overgeslagen.margeKlein++; continue; }
    prijzen.push({ id, titel: String(it.t || p.titel || '').slice(0, 80), nu: p.prijs, nieuw, margeNu: mg, margeNa, levertijdWerkdagen: it.lt ?? null });
  }
  return { regel: `marge nu minstens ${minVoor}, na verlaging minstens ${minNa} euro`, prijzen, titels: titels.slice(0, 400), aantal: { prijzen: prijzen.length, titels: titels.length }, overgeslagen,
    controle: 'Na 5 dagen per product vertoningen, kliks en aankopen uit Merchant Center (prestaties); doet een product niets, dan terug naar de oude prijs (nu).' };
}
