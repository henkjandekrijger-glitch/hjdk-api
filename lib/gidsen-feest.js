// Cadeaugidsen voor de feestdagen op gids.kadoly.com (1 dec 2026, Henkjan op het voorstel van taak wjvssw "20 cadeaugidsen en noindex": "3 . ja .").
// Bron van de keuze: lib/gids-idee.js (IDEE, 27 nov 2026, onderbouwing en afgevallen onderwerpen staan daar). Werkwijze als lib/gidsen-cadeautips.js:
// elke tip is een product dat al in een bestaande gids staat, met dezelfde gecontroleerde feiten (naam, waarom, beperking); alleen het label is nieuw.
// Minder dan 4 producten met feiten = geen pagina (geen dunne pagina). De zes gidsen met alleen shoprijen (sieraden, koffie, tiener, vriendin,
// collega 25) wachten op gecontroleerde productfeiten via op=feiten en komen er pas daarna bij.
// maxPrijs: de pagina toont alleen producten die met verzending onder het plafond blijven (fn/gids.js gidsPagina), zo klopt de titel altijd.
import { IDEE, VOORBEELD_SLUG, voorbeeldGids } from './gids-idee.js';

const DAG = '2026-12-01';
const zin = s => { const t = String(s || '').trim(); const m = t.match(/^[^.!?]*[.!?]/); return (m ? m[0] : t).trim(); };
const klein = s => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1);

function feitVan(G, pid) { for (const [bron, g] of Object.entries(G)) { const k = (g.keuze || []).find(x => x.pid === pid); if (k) return { ...k, bron }; } return null; }

export function feestGidsen(G) {
  const uit = {};
  for (const d of IDEE) {
    if (G[d.slug]) continue;
    if (d.slug === VOORBEELD_SLUG) { // de uitgewerkte voorbeeldgids, zonder catalogus: de pagina filtert zelf op leverbaar en plafond
      const v = voorbeeldGids(Object.fromEntries(d.producten.map(([pid]) => [pid, { vr: true }])), () => 0);
      if (v.keuze.length >= 4) uit[d.slug] = { ...v, maxPrijs: d.max, bijgewerkt: DAG };
      continue;
    }
    const keuze = []; const gezien = new Set();
    for (const [pid, label] of d.producten) { const k = feitVan(G, pid); if (!k || gezien.has(pid)) continue; gezien.add(pid); keuze.push({ pid, label, naam: k.naam, waarom: k.waarom, beperking: k.beperking, bron: k.bron }); }
    if (keuze.length < 4) continue;
    const [a, b, c] = keuze;
    const onderwerp = klein(d.titel);
    uit[d.slug] = {
      slug: d.slug, bijgewerkt: DAG, cadeautips: true, maxPrijs: d.max,
      titel: d.titel + ': ' + keuze.length + ' tips',
      beschrijving: d.titel + ', inclusief verzending: ' + keuze.slice(0, 3).map(k => klein(k.naam)).join(', ') + '. Met wat erin zit en voor wie het niet past.',
      kicker: 'Cadeautips · feestdagen · tot ' + d.max + ' euro',
      h1: d.titel + ': wat past?',
      kort: 'Onze eerste keus: ' + a.naam + '. ' + zin(a.waarom) + ' Ander idee: ' + klein(b.naam) + ' (' + klein(b.label) + ')' + (c ? ' of ' + klein(c.naam) + ' (' + klein(c.label) + ')' : '') + '. Voor ' + klein(d.wie) + '. Elk product hieronder kost met verzending hooguit ' + d.max + ' euro; de actuele prijs en de verwachte bezorgdag staan erbij.',
      keuze,
      tabelKop: 'Welk cadeau past?',
      tabel: keuze.map(k => ({ situatie: k.label, advies: zin(k.waarom), pid: k.pid })),
      uitleg: [
        { kop: 'Hoe kies je?', alineas: [
          'Kijk naar wat de ontvanger elke week doet en kies iets waar hij of zij het hele jaar iets aan heeft. Bij elk product staat waarvoor het niet geschikt is; lees dat voordat je bestelt.',
          'Alle prijzen op deze pagina zijn inclusief btw en verzending volgens het huidige shopbeleid. Controleer vóór betaling de kosten en de bezorgdatum voor jouw adres.',
        ] },
        { kop: 'Op tijd voor kerst', alineas: [
          'Kerstavond valt in 2026 op donderdag 24 december. Op 25 en 26 december bezorgen PostNL en DHL niet. Kies een product waarvan de verwachte bezorgdag uiterlijk woensdag 23 december is.',
        ] },
      ],
      zoKozenWe: 'We zochten in onze winkel naar ' + onderwerp + ' en namen alleen producten waarvan de feiten al in een van onze eigen gidsen staan, met dezelfde beperkingen. De prijs komt live uit de winkel; een product dat duurder wordt dan ' + d.max + ' euro of niet meer leverbaar is, valt vanzelf weg. Kadoly verdient aan elke verkoop; dat verandert niets aan wat we als beperking noemen.',
      faq: [
        { v: 'Wat is een goed ' + onderwerp + '?', a: a.naam + '. ' + zin(a.waarom) + (a.beperking ? ' Let op: ' + klein(zin(a.beperking)) : '') },
        { v: 'Zit de verzending in de prijs?', a: 'Ja, volgens het huidige shopbeleid zit de verzending in de getoonde prijs. Controleer kosten en bezorgdatum voor jouw adres vóór betaling.' },
        { v: 'Is het op tijd voor kerst?', a: 'Bij elk product staat de verwachte bezorgdag als je vandaag bestelt. Op 25 en 26 december wordt niet bezorgd; kies iets met een datum uiterlijk woensdag 23 december. Dat is een schatting, geen garantie.' },
        { v: 'Kan ik het terugsturen?', a: 'Meld je retour binnen 14 dagen na ontvangst; per product staat of het retourlabel gratis is.' },
      ],
    };
  }
  return uit;
}
