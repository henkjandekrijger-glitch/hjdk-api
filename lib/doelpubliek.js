/* Audience selection uses only attributes available before the ad is served: campaign and placement.
   Candidate discovery cannot read validation outcomes. A whole day between windows lets 24h results mature. */
export const DAG = 86400000;
export const dag = t => new Date(t).toISOString().slice(0, 10);
export const nummer = x => /^\d{1,12}$/.test(String(x || ''));
export const DOELEN = {
  aanmelding: 'Nieuwe aanmelding', koop: 'Betaalde aankoop', abonnee: 'Bevestigd e-mailabonnement', reactie: 'Ontvangen mailreactie'
};
const cijfer = n => Math.round(n * 100) / 100;
const leeg = () => ({ n: 0, y: 0 });
const plus = (a, b) => ({ n: a.n + b.n, y: a.y + b.y });
const min = (a, b) => ({ n: a.n - b.n, y: a.y - b.y });
const som = r => r.reduce(plus, leeg());
function grens(a, kant) {
  if (!a.n) return kant > 0 ? 1 : 0;
  const p = a.y / a.n, q = 1.96 ** 2 / a.n;
  return (p + q / 2 + kant * Math.sqrt(q * (p * (1 - p) + q / 4))) / (1 + q);
}
function maat(a) { return { bezoeken: a.n, uitkomsten: a.y, per100: a.n ? cijfer(100 * a.y / a.n) : null }; }
export function vensters(nu) {
  const start = Date.parse(dag(nu));
  return { leerVan: dag(start - 7 * DAG), leerTot: dag(start - 5 * DAG), toetsVan: dag(start - 3 * DAG), toetsTot: dag(start - 2 * DAG) };
}
export function groepen(rijen, { nu = Date.now(), geblokkeerd = new Set() } = {}) {
  const v = vensters(nu), groepen = new Map();
  for (const r of rijen) {
    const fase = r.dag >= v.leerVan && r.dag <= v.leerTot ? 'leer' : r.dag >= v.toetsVan && r.dag <= v.toetsTot ? 'toets' : '';
    if (!fase || !nummer(r.camp) || !nummer(r.zone) || !Object.hasOwn(DOELEN, r.doel) ||
        !Number.isSafeInteger(r.n) || !Number.isSafeInteger(r.y) || r.y < 0 || r.n <= 0 || r.y > r.n) continue;
    const id = [r.site, r.product || '', r.doel, r.net, r.camp].join('|');
    if (!groepen.has(id)) groepen.set(id, { site: r.site, product: r.product || '', doel: r.doel, net: r.net, campagne: String(r.camp), zones: new Map() });
    const g = groepen.get(id), z = String(r.zone);
    if (!g.zones.has(z)) g.zones.set(z, { zone: z, leer: leeg(), toets: leeg() });
    const plek = g.zones.get(z); plek[fase] = plus(plek[fase], r);
  }
  return [...groepen.values()].map(g => {
    const alles = [...g.zones.values()], leer = som(alles.map(z => z.leer)), toets = som(alles.map(z => z.toets));
    const p = leer.y / (leer.n || 1);
    // Shrink small placements towards the campaign rate. Cap the list before scoring the later cohort.
    const kandidaten = alles.filter(z => z.leer.n >= 20 && z.leer.y >= 3 && !geblokkeerd.has(g.net + '|' + z.zone))
      .map(z => ({ ...z, score: (z.leer.y + 30 * p) / (z.leer.n + 30) }))
      .filter(z => z.score > 1.2 * p).sort((a,b) => b.score - a.score || b.leer.n - a.leer.n || a.zone.localeCompare(b.zone)).slice(0, 30);
    const gekozen = som(kandidaten.map(z => z.toets)), overig = min(toets, gekozen);
    const toetsbaar = gekozen.n >= 30 && overig.n >= 30 && gekozen.y >= 3;
    const beter = toetsbaar && grens(gekozen, -1) > grens(overig, 1);
    const status = !kandidaten.length ? 'onvoldoende_bewijs' : !toetsbaar ? 'wacht_op_toets' : beter ? 'beter_op_later_verkeer' : 'voordeel_niet_aangetoond';
    const selectie = kandidaten.map(z => ({ zone: z.zone, leer: maat(z.leer), toets: maat(z.toets) }));
    return { site: g.site, product: g.product, doel: g.doel, net: g.net, campagne: g.campagne, status,
      leer: maat(leer), toets: maat(toets), selectie, gekozen: maat(gekozen), overige: maat(overig),
      lift: overig.y && gekozen.n ? cijfer((gekozen.y / gekozen.n) / (overig.y / overig.n)) : null,
      bronfilter: beter && g.net === 'propeller' ? { netwerk: g.net, broncampagne: g.campagne, include_zones: selectie.map(z => z.zone) } : null };
  }).sort((a,b) => Number(!!b.bronfilter) - Number(!!a.bronfilter) || b.gekozen.uitkomsten - a.gekozen.uitkomsten || b.toets.uitkomsten - a.toets.uitkomsten || b.leer.bezoeken - a.leer.bezoeken);
}

// A separately recorded list can be judged on visits occurring AFTER it was recorded.
export function controleVooruit(rijen, lijst, vanaf, tot) {
  if (!lijst?.length) return null;
  const zones = new Set(lijst);
  let gekozen = leeg(), overige = leeg();
  for (const r of rijen) {
    if (r.dag < vanaf || r.dag > tot || !nummer(r.zone) || !Number.isInteger(r.y) || !Number.isInteger(r.n) || r.n <= 0 || r.y < 0 || r.y > r.n) continue;
    if (zones.has(String(r.zone))) gekozen = plus(gekozen,r); else overige = plus(overige,r);
  }
  const genoeg = gekozen.n >= 30 && overige.n >= 30;
  return { vanaf, tot, gekozen:maat(gekozen), overige:maat(overige),
    oordeel: !genoeg ? 'nog_te_weinig' : grens(gekozen,-1) > grens(overige,1) ? 'beter' : grens(gekozen,1) < grens(overige,-1) ? 'slechter' : 'onzeker' };
}
