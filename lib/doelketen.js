// Doelketen van Clickmind (dagronde 25 nov 2026). Het doel is één getal: uitkomsten (aanmelding of verkoop) per 100 betaalde kliks over
// alle campagnes samen. Dat ene getal zegt niet waar het weglekt. Deze module zet de campagnes van de uurwacht (lib/eigenwacht.js) per lijn
// (campagnefamilie) op een rij: kliks -> bezoek -> mens -> actie -> uitkomst, hoeveel uitkomsten de lijn te weinig levert voor het doel en
// in welke stap het wegvalt. De lijn met het grootste tekort is het grootste lek. Alleen meten: verandert niets aan campagnes.
// Controle in de meting zelf: acties zonder één gemeten mens is geen nul maar een meetgat, en dat staat er dan bij.
// De uurwacht bewaart elk uur de dagstand (mm:doel:dagen), zodat het dashboard het getal van gisteren kent.
export const DOEL = 5;
const N = x => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const r1 = x => Math.round(N(x) * 10) / 10;

// lijn = eerste deel van de campagnenaam tot de eerste streep, zonder [In-Page]; alle SHOP-LUS-producten samen één lijn
export function lijnVan(naam) {
  let s = String(naam || '').replace(/^\s*\[[^\]]*\]\s*/, '').split('|')[0].replace(/\s+/g, ' ').trim();
  if (/^SHOP-LUS/i.test(s)) s = 'SHOP-LUS';
  return s.slice(0, 48) || 'onbekend';
}

function stap(l) {
  if (l.aankomstOnbekend && !l.bezoek) return 'meetgat: aankomst niet per campagne gemeten, ' + l.actie + ' chatstappen op ' + l.kliks + ' kliks';
  if (l.kliks >= 50 && l.bezoek < 0.7 * l.kliks) return 'aankomst: ' + Math.round(100 * l.bezoek / l.kliks) + '% van de kliks komt aan';
  if (l.mens === 0 && l.bezoek >= 50 && l.actie >= 0.1 * l.bezoek) return 'meetgat: ' + l.actie + ' acties maar geen enkel mens gemeten';
  if (l.mens === 0 && l.bezoek >= 50) return 'geen enkel echt mens gemeten op ' + l.bezoek + ' bezoeken (bots of meetgat)';
  if (!l.uit) return l.actie ? 'actie zonder uitkomst: ' + l.actie + ' acties, geen aanmelding of verkoop' : 'geen actie en geen uitkomst';
  return 'van mens naar uitkomst: ' + l.uit + ' uitkomsten' + (l.mens ? ' op ' + l.mens + ' echte mensen' : '');
}

export function doelKeten(camps, doel = DOEL) {
  const L = {};
  for (const c of camps || []) {
    if (!c || !N(c.kliks)) continue;
    const k = lijnVan(c.naam), l = L[k] || (L[k] = { lijn: k, project: c.project || '', campagnes: 0, kliks: 0, kosten: 0, bezoek: 0, mens: null, actie: 0, uit: 0 });
    l.campagnes++; l.kliks += N(c.kliks); l.kosten += N(c.kosten); l.bezoek += N(c.bezoek); l.actie += N(c.actie); l.uit += N(c.aanmelding) + N(c.koop);
    if (c.mens != null) l.mens = N(l.mens) + N(c.mens);
    if (c.aankomstOnbekend) l.aankomstOnbekend = true;
  }
  const lijnen = Object.values(L);
  let kliks = 0, uit = 0, kliksZonder = 0;
  for (const l of lijnen) {
    l.kosten = Math.round(l.kosten * 100) / 100; l.per100 = r1(100 * l.uit / l.kliks); l.tekort = Math.max(0, r1(l.kliks * doel / 100 - l.uit)); l.stap = stap(l);
    l.meetgat = /^meetgat|bots of meetgat/.test(l.stap);
    kliks += l.kliks; uit += l.uit; if (!l.uit) kliksZonder += l.kliks;
  }
  lijnen.sort((a, b) => b.tekort - a.tekort || b.kliks - a.kliks);
  const g = lijnen.find(l => l.kliks >= 50 && l.tekort > 0) || null;
  return { doel, kliks, uit, nu: kliks ? r1(100 * uit / kliks) : null, kliksZonderUitkomst: kliksZonder, pctZonderUitkomst: kliks ? Math.round(100 * kliksZonder / kliks) : null,
    grootste: g ? g.lijn : null, meetgaten: lijnen.filter(l => l.meetgat).map(l => l.lijn), lijnen: lijnen.slice(0, 20) };
}

export function ketenTekst(k, n = 8) {
  if (!k || !k.kliks) return [];
  const r = ['Keten per lijn (vandaag UTC, grootste tekort eerst; tekort = uitkomsten te weinig voor ' + k.doel + ' per 100 kliks):'];
  for (const l of k.lijnen.slice(0, n)) r.push('- ' + l.lijn + ': ' + l.kliks + ' kliks, ' + l.bezoek + ' bezoeken, ' + (l.mens == null ? 'mens niet per campagne gemeten' : l.mens + ' mensen') + ', ' + l.actie + ' acties, ' + l.uit + ' uitkomsten = ' + String(l.per100).replace('.', ',') + ' per 100, tekort ' + String(l.tekort).replace('.', ',') + '. ' + l.stap);
  const g = k.lijnen.find(l => l.lijn === k.grootste);
  if (g) r.push('Grootste lek: ' + g.lijn + ' (' + g.stap + ').');
  if (k.pctZonderUitkomst) r.push(k.pctZonderUitkomst + '% van de kliks (' + k.kliksZonderUitkomst + ') zit in lijnen zonder één uitkomst.');
  if (k.meetgaten.length) r.push('Meetgat, eerst repareren voor je oordeelt: ' + k.meetgaten.join(', ') + '.');
  for (const h of k.herhaald || []) r.push('Herhaald lek: ' + h.lijn + ' kreeg vandaag weer ' + h.kliks + ' kliks ($' + String(h.kosten).replace('.', ',') + ') zonder uitkomst, en lekte gisteren ook' + (h.gisterenKliks ? ' (' + h.gisterenKliks + ' kliks)' : '') + '. Een nieuwe kopie van deze lijn zonder witte lijst vraagt Henkjans keuze.');
  return r;
}

// Herhaald lek (dagronde 4 dec 2026): de dagkopie van KADOLYWIN ZEGEL spaarkaart (zonder witte lijst) kreeg op 3 dec 308 en op 4 dec 207
// betaalde kliks zonder één adres; Clickmind zette hem elke dag stil, de volgende dag kwam een nieuwe kopie. Dat drukt het doelgetal elke dag
// (4 dec: 3 op 611 = 0,5; zonder die lijn 3 op 404 = 0,7). Een lijn met 100+ kliks en 0 uitkomsten vandaag die gisteren ook zonder uitkomst was
// (veld nul in de dagstand; oudere dagstanden zonder nul: gisteren het grootste lek) heet herhaald lek. Alleen meten: verandert niets aan campagnes.
export const HERHAAL_MIN = 100;
export function herhaaldLek(k, gisteren) {
  if (!k || !gisteren) return [];
  const nul = Array.isArray(gisteren.nul) ? gisteren.nul : (gisteren.grootste ? [{ lijn: gisteren.grootste }] : []);
  const G = new Map(nul.map(x => [x.lijn, x]));
  return (k.lijnen || []).filter(l => l.kliks >= HERHAAL_MIN && !l.uit && G.has(l.lijn)).map(l => ({ lijn: l.lijn, kliks: l.kliks, kosten: l.kosten, gisterenKliks: N(G.get(l.lijn).kliks) || null }));
}

// dagstand bewaren (uurwacht, elk uur; de laatste van de dag blijft staan) en teruglezen
export async function doelBewaar(kv, dag, k) {
  if (!k || N(k.kliks) < 100) return false;
  const nul = (k.lijnen || []).filter(l => l.kliks >= HERHAAL_MIN && !l.uit).map(l => ({ lijn: l.lijn, kliks: l.kliks, kosten: l.kosten }));
  await kv.raw(['HSET', 'mm:doel:dagen', dag, JSON.stringify({ kliks: k.kliks, uit: k.uit, nu: k.nu, grootste: k.grootste, nul, t: new Date().toISOString() })]);
  return true;
}
export async function doelDag(kv, dag) { try { const s = await kv.raw(['HGET', 'mm:doel:dagen', dag]); return s ? (typeof s === 'string' ? JSON.parse(s) : s) : null; } catch (e) { return null; } }

// Uitkomst van een eigen pagina die niet via de wissel loopt bij de campagne zetten (dagronde 26 nov 2026). De winactie van de shop
// (go.kadoly.com, fn/shop.js winAanmeld) telde zijn adressen alleen in de shoptellers: SHOP-LUS stond daardoor op 0 uitkomsten bij 1.027 kliks
// terwijl er adressen binnenkwamen, en de uitkomst-ingreep zag ze ook niet. Zelfde veld als lib/wissel.js: mm:cu:<UTC-dag> net|camp|soort.
const CU_NET = { pa: 'propeller', md: 'mondiad', ra: 'richads', mg: 'mgid' };
export async function campUitkomst(kv, net, camp, soort, dag) {
  const n = CU_NET[net] || '', c = String(camp || '').replace(/\D/g, '');
  if (!n || !c || !['echt', 'actie', 'aanmelding', 'koop'].includes(soort)) return false;
  const k = 'mm:cu:' + (dag || new Date().toISOString().slice(0, 10));
  try { await kv.raw(['HINCRBY', k, n + '|' + c + '|' + soort, 1]); await kv.raw(['EXPIRE', k, 60 * 86400]); return true; } catch (e) { return false; }
}
// Controle die zelf meet: de shop telt zijn adressen per dag zelf (c:sh-d<dag>-pa-mail). Ziet Clickmind er per campagne minder dan de helft
// van, dan is de koppeling stuk en zegt het getal te weinig: melden als meetgat (vanaf 3 adressen, zodat één los adres geen alarm geeft).
export function adresMeetgat(shopAdressen, clickmindAdressen) {
  const s = N(shopAdressen), c = N(clickmindAdressen);
  return s >= 3 && c * 2 < s ? 'Yoors Shop: de shop telde vandaag ' + s + ' adressen van PropellerAds, Clickmind per campagne ' + c + '. De koppeling (fn/shop.js winAanmeld naar mm:cu) mist adressen; het doelgetal zegt te weinig.' : null;
}

// Acties zonder uitkomst: ontbreekt de terugmelding? (taak t175cb, 3 dec 2026; You and AI stond op 0 door een meetgat: 13 bevestigde abonnees gemist.)
// Draait dagelijks in de bestaande radar (lib/radar.js, project clickmind) op het campagne-archief (cm:camp:<dag>, rijen met eigen.actie/aanmelding/koop).
// Alleen lijnen die een aanmelding of verkoop als doel hebben (naam zegt CPA = adres, bevestigde abonnee, aanmelding of lid; of Kadolywin, Shop-lus, Todayin):
// een chatvraag-campagne heeft de actie zelf als doel en telt niet. 'stopte' = de laatste 3 hele dagen acties en 0 uitkomsten terwijl de 6 dagen ervoor wel
// uitkomsten waren (bewezen gat); 'nooit' = acties en nooit een uitkomst. Alleen meten: verandert niets aan campagnes.
export const VERWACHT_UITKOMST = /CPA\s*=\s*(adres|bevestigde abonnee|aanmelding|lid|abonnee)|KADOLYWIN|SHOP-LUS|TODAYIN|TK ADRES/i;
export function terugmeldGaten(dagen, { minActies = 15, minKliks = 100 } = {}) {
  const L = {}, ds = (dagen || []).map(x => x && x.dag).filter(Boolean).sort().reverse(), recent = new Set(ds.slice(0, 3)), eerder = new Set(ds.slice(3, 9));
  for (const x of dagen || []) {
    if (!x || !Array.isArray(x.camps)) continue; const r = recent.has(x.dag), e = eerder.has(x.dag); if (!r && !e) continue;
    for (const c of x.camps) {
      if (!c || !VERWACHT_UITKOMST.test(String(c.naam || ''))) continue;
      const k = lijnVan(c.naam), l = L[k] || (L[k] = { lijn: k, kliks: 0, kosten: 0, actieNu: 0, uitNu: 0, uitEerder: 0, campagnes: new Set() }), u = c.eigen || {}, uit = N(u.aanmelding) + N(u.koop);
      l.kliks += N(c.kliks); l.kosten += N(c.kosten); l.campagnes.add(c.net + ':' + c.id);
      if (r) { l.actieNu += N(u.actie); l.uitNu += uit; } else l.uitEerder += uit;
    }
  }
  return Object.values(L).filter(l => l.kliks >= minKliks && l.actieNu >= minActies && l.uitNu === 0).map(l => {
    const stopte = l.uitEerder >= 3;
    return { lijn: l.lijn, soort: stopte ? 'stopte' : 'nooit', campagnes: [...l.campagnes].slice(0, 6), kliks: Math.round(l.kliks), kosten: Math.round(l.kosten * 100) / 100, acties: l.actieNu, eerderUitkomsten: l.uitEerder,
      tekst: l.lijn + ': ' + l.actieNu + ' acties in 3 dagen en 0 uitkomsten' + (stopte ? ', terwijl de 6 dagen ervoor ' + l.uitEerder + ' uitkomsten kwamen (terugmelding gestopt?)' : ' en ook de 6 dagen ervoor geen enkele (terugmelding ontbreekt of de bestemming levert niets op)') };
  }).sort((a, b) => (a.soort === 'stopte' ? 0 : 1) - (b.soort === 'stopte' ? 0 : 1) || b.kliks - a.kliks);
}
