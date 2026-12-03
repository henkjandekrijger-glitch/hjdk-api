// Op tijd voor kerst (taak vlarhi, OnO z5p5xs, 3 dec 2026): gids.kadoly.com/op-tijd-voor-kerst, elk jaar dezelfde URL.
// Per soort cadeau en per leverancier de laatste besteldag, eerlijk uitgerekend uit de levertijd in de shopcatalogus (werkdagen, zoals
// leverDatum in fn/gids.js telt: de bestelling telt vanaf de eerstvolgende werkdag), wat nu nog op tijd komt, en een smalle balk op elke
// pagina 'Nog x dagen om op tijd te bestellen' (alleen 1 nov tot en met 24 dec). Na de deadline: wat er dan nog kan.
// Les: zekerheid van levering verkoopt in de laatste kerstweek beter dan korting. De levertijd uit de catalogus is de opgave van de
// leverancier, geen garantie: kerstavond en 25 en 26 december wordt niet bezorgd.
const N = x => Number(x) || 0;
export const OPTIJD_PAD = '/op-tijd-voor-kerst';
export const OPTIJD_G = 'optijd'; // baken en kliks: gk:d:<dag> optijd|v-<herkomst>, /naar?g=optijd&b=lijst
export const BALK_LT = 4; // de gewone levertijd (werkdagen) van de meeste producten, voor de balk op elke pagina; de pagina zelf rekent per leverancier
export const LEVERANCIERS = [
  { pre: 'dp_', naam: 'Droppery', uit: 'Nederland' },
  { pre: 'oc_', naam: 'Orderchamp', uit: 'Europa' },
];
export const leverancier = id => { const l = LEVERANCIERS.find(x => String(id).startsWith(x.pre)); return l ? l.naam : 'Overige leveranciers'; };

export const dagStr = d => d.toISOString().slice(0, 10);
export const vandaagNL = (nu = new Date()) => nu.toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' });
const utc = s => new Date(s + 'T12:00:00Z');
// bezorgdatum als je op dag s bestelt met n werkdagen levertijd (zelfde telling als leverDatum)
export function inHuis(s, n) { const d = utc(s); let k = Math.max(1, N(n) || 5); while (k > 0) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) k--; } return dagStr(d); }
// laatste dag waarop bestellen nog uiterlijk op de deadline in huis geeft
export function laatsteBesteldag(deadline, n) { let d = utc(deadline); for (let i = 0; i < 60; i++) { const s = dagStr(d); if (inHuis(s, n) <= deadline) return s; d.setUTCDate(d.getUTCDate() - 1); } return null; }
export const dagenTot = (van, tot) => Math.round((utc(tot) - utc(van)) / 864e5);

// seizoen: welk kerstjaar en in welke fase staan we
export function seizoen(vandaag = vandaagNL()) {
  const j = Number(vandaag.slice(0, 4)), m = Number(vandaag.slice(5, 7));
  const jaar = m <= 2 ? j - 1 : j; // januari en februari horen nog bij het kerstseizoen van vorig jaar
  const kerst = jaar + '-12-23', kerstavond = jaar + '-12-24';
  const fase = vandaag <= kerst ? (vandaag < jaar + '-11-01' ? 'vroeg' : 'voor') : (vandaag <= kerstavond ? 'laat' : 'na');
  return { jaar, kerst, kerstavond, fase, vandaag };
}
export const nlDag = s => utc(s).toLocaleDateString('nl-NL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
export const nlKort = s => utc(s).toLocaleDateString('nl-NL', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long' });

// de balk op elke pagina: alleen 1 nov tot en met 24 dec
export function balkTekst(vandaag = vandaagNL()) {
  const S = seizoen(vandaag); if (S.fase === 'vroeg' || S.fase === 'na' || vandaag > S.kerstavond) return null;
  const last = laatsteBesteldag(S.kerst, BALK_LT), n = last ? dagenTot(vandaag, last) : -1;
  if (n > 1) return { tekst: `Nog ${n} dagen om op tijd te bestellen`, sub: `Gewone levertijd: uiterlijk ${nlKort(last)}`, n };
  if (n === 1) return { tekst: 'Nog 1 dag om op tijd te bestellen', sub: `Gewone levertijd: uiterlijk ${nlKort(last)}`, n };
  if (n === 0) return { tekst: 'Vandaag is de laatste dag om op tijd te bestellen', sub: 'Voor de meeste producten', n };
  if (vandaag <= laatsteBesteldag(S.kerst, 1)) return { tekst: 'Alleen de snelste producten komen nog op tijd voor kerst', sub: 'Kijk welke', n };
  return { tekst: 'Bestellen voor kerst is te laat', sub: 'Dit kun je nog geven', n };
}
export const BALK_CSS = '.ot-balk{background:#000;color:#fff;font-size:16px;line-height:1.35}.ot-balk a{display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:center;align-items:baseline;padding:9px 16px;color:#fff;text-decoration:none}.ot-balk b{font-weight:700}.ot-balk span{font-weight:400}.ot-balk a:hover b{text-decoration:underline}';
export const balkHtml = (esc, vandaag = vandaagNL()) => { const b = balkTekst(vandaag); return b ? `<style>${BALK_CSS}</style><div class="ot-balk" role="note"><a href="${OPTIJD_PAD}"><b>${esc(b.tekst)}</b><span>${esc(b.sub)} · bekijk per cadeau</span></a></div>` : ''; };

// groepeer de catalogus: per soort cadeau (rubriek) en leverancier. h = { thuis, mag, rubriek(i) }
export function optijdData(cat, h, vandaag = vandaagNL()) {
  const S = seizoen(vandaag), voor = vandaag <= S.kerst;
  const alle = Object.values(cat || {}).filter(i => i && i.id && i.t && i.vr !== false && N(i.lt) > 0 && h.thuis(i) > 0 && (!h.mag || h.mag(i)));
  const per = new Map(); // rubriek -> leverancier -> { n, lts[] , op }
  const lev = new Map(); // leverancier -> { n, lts }
  const kandidaat = [];
  for (const i of alle) {
    const lv = leverancier(i.id), ru = h.rubriek(i), lt = N(i.lt);
    const best = laatsteBesteldag(S.kerst, lt), nu = inHuis(vandaag, lt) <= S.kerst;
    const r = per.get(ru) || new Map(); per.set(ru, r); const x = r.get(lv) || { n: 0, lts: [], op: 0 }; r.set(lv, x); x.n++; x.lts.push(lt); if (nu) x.op++;
    const y = lev.get(lv) || { n: 0, op: 0, lts: [] }; lev.set(lv, y); y.n++; y.lts.push(lt); if (nu) y.op++;
    if (nu && i.img) kandidaat.push(i);
  }
  const med = a => { const b = a.slice().sort((p, q) => p - q); return b[Math.floor(b.length / 2)]; };
  const rij = (n, x) => { const lts = x.lts, lo = Math.min(...lts), hi = Math.max(...lts), m = med(lts); return { n: x.n, op: x.op, lo, hi, m, besteldag: laatsteBesteldag(S.kerst, m), snelste: laatsteBesteldag(S.kerst, lo), langzaamste: laatsteBesteldag(S.kerst, hi), nuOp: x.op }; };
  const rubrieken = [...per.entries()].map(([naam, r]) => ({ naam, totaal: [...r.values()].reduce((a, x) => a + x.n, 0), levs: [...r.entries()].sort((a, b) => b[1].n - a[1].n).map(([lv, x]) => Object.assign({ lev: lv }, rij(lv, x))) }))
    .sort((a, b) => b.totaal - a.totaal);
  const leveranciers = [...lev.entries()].sort((a, b) => b[1].n - a[1].n).map(([lv, x]) => Object.assign({ lev: lv }, rij(lv, x)));
  // groepen op levertijd: voor de tabel 'laatste besteldag per levertijd'
  const perLt = new Map(); for (const i of alle) { const lt = N(i.lt), k = leverancier(i.id) + '|' + lt; const x = perLt.get(k) || { lev: leverancier(i.id), lt, n: 0 }; x.n++; perLt.set(k, x); }
  const groepen = [...perLt.values()].map(x => Object.assign({}, x, { besteldag: laatsteBesteldag(S.kerst, x.lt), dagen: voor ? dagenTot(vandaag, laatsteBesteldag(S.kerst, x.lt)) : null })).sort((a, b) => a.lev.localeCompare(b.lev) || a.lt - b.lt);
  return { S, voor, totaal: alle.length, opTijd: alle.filter(i => inHuis(vandaag, i.lt) <= S.kerst).length, rubrieken, leveranciers, groepen, kandidaat };
}

// de beste keuzes die nu nog op tijd komen: bekijken, bewaren, beoordeling en volgorde van kliks (L = gk:p:optijd)
export function optijdKeuze(kandidaat, L, aantal = 12, uitRe = /cadeaubon|cadeaukaart/i) {
  const vw = N(L && L._v);
  const s = i => Math.log1p(N(i.v)) + 2 * Math.log1p(N(i.f)) + (N(i.rc) ? N(i.r) * Math.log1p(N(i.rc)) : 0) + N(i.sc) / 100 + (vw >= 60 ? 40 * N(L[i.id]) / (vw + 30) : 0);
  return kandidaat.filter(i => !uitRe.test(i.t)).sort((a, b) => s(b) - s(a)).slice(0, aantal);
}

// precies vier vragen met antwoord, uit de gemeten gegevens
export function optijdFaq(D, h) {
  const { S, voor, leveranciers } = D; const gewoon = leveranciers[0];
  const dp = leveranciers.find(x => x.lev === 'Droppery'), oc = leveranciers.find(x => x.lev === 'Orderchamp');
  const d = s => s ? nlDag(s) : 'onbekend';
  if (voor) return [
    { v: 'Wat is de laatste besteldag voor kerst?', a: `Dat hangt af van de levertijd van het product. Een product met 4 werkdagen levertijd bestel je uiterlijk ${d(laatsteBesteldag(S.kerst, 4))}, een product met 10 werkdagen uiterlijk ${d(laatsteBesteldag(S.kerst, 10))}. Reken tot ${d(S.kerst)}; op 24, 25 en 26 december wordt niet gerekend op bezorging. Bij elk product staat de bezorgdag als je vandaag bestelt.` },
    { v: 'Wat komt vandaag nog op tijd voor kerst?', a: `Volgens de opgegeven levertijden ${D.opTijd} van de ${D.totaal} producten die we nu leveren: besteld vandaag zijn ze uiterlijk ${d(S.kerst)} in huis. De andere ${D.totaal - D.opTijd} komen te laat en staan hier niet in de keuzes.` },
    { v: 'Wat als mijn cadeau toch niet op tijd komt?', a: 'Kies dan een product met een korte levertijd, of geef een cadeaubon of een beloftekaart en geef het cadeau zelf een paar dagen later. Kadoly heeft geen eigen cadeaubon. De bezorgdatum is een opgave van de leverancier, geen garantie.' },
    { v: 'Hoe snel levert Kadoly?', a: [dp ? `Droppery levert in ${dp.lo === dp.hi ? dp.lo : dp.lo + ' tot ' + dp.hi} werkdagen (meestal ${dp.m})` : '', oc ? `Orderchamp in ${oc.lo === oc.hi ? oc.lo : oc.lo + ' tot ' + oc.hi} werkdagen (meestal ${oc.m})` : ''].filter(Boolean).join(', ') + '. Dit zijn de levertijden uit onze catalogus, in werkdagen, zonder garantie.' },
  ];
  return [
    { v: 'Is het nu nog mogelijk om voor kerst te bestellen?', a: 'Nee, voor dit kerstseizoen is de laatste dag voorbij. Bestel je nu, dan is het een cadeau voor na kerst. Tot de volgende kerst blijft deze pagina staan met de laatste besteldagen per leverancier.' },
    { v: 'Wat kan ik nog geven als het te laat is?', a: 'Een beloftekaart of een cadeaubon van een winkel waar de ontvanger graag komt: je geeft op kerstavond de belofte en het echte cadeau volgt een paar dagen later. Kadoly heeft zelf geen cadeaubon; wat bij ons binnen 7 werkdagen in huis is, staat per categorie op deze site.' },
    { v: 'Wanneer is de laatste besteldag voor kerst volgend jaar?', a: 'Dat hangt af van de levertijd van het product en van de kalender van dat jaar. Op deze pagina staat elk jaar vanaf 1 november de laatste besteldag per leverancier.' },
  ];
}
