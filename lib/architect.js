// HEFBOOMARCHITECT (Henkjan 5 dec 2026: "Nee ik bedoel het werkelijk construeren van de grootste hefbomen door jou ." en, op de vraag of dit vast
// mag: "Ja en doe deep research en miss wiskundig rekendwerk op kansberekening etc maar zeker bestaande data vindt je manieren om de hefbomen te
// maximeren en blokkades te elimineren en route naar de maximale hefboom .").
// Eén pakket over ALLE projecten heen, met rekenwerk, voor de ronde waarin Opus de grootste hefbomen bouwt (lib/rondes.js hefboomarchitect-ma/-do):
//   A. kans per doel: Poisson-kans dat wat in de rij staat (gekalibreerd) het gat dicht, en wat er per dag nodig is
//   B. de grootste hefbomen die op Henkjans ja wachten, met waarom (herontwerp binnen de regels of bundel tot één tik)
//   C. wat gestart is maar vastzit (toegang, Amazon, grens): blokkades met de ketting erachter
//   D. routes met metingen: Beta-kans dat de route uitkomt, onzekerheid en waarde van informatie
//   E. geld: wat er van het budget gebruikt wordt
//   F. de methode en de opdracht
// Lezen: ?vorm=architect
import { metingTelt } from './uitkomst.js';

const kort = (s, n) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const num = x => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x));
const getal = (x, d = 1) => x == null ? 'onbekend' : String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
const pct = p => p == null ? 'onbekend' : getal(p * 100, p < 0.1 ? 1 : 0) + '%';
const H = 'https://hjdk-api-henq.vercel.app';
const GEEN = new Set(['dashboard', 'kosten', 'adsfair', 'henri', 'administratie', 'clickmind', 'campagnes', 'mailmind', 'video', 'distributie', 'omzet', 'content']);

// standaardnormaal (Abramowitz-Stegun 7.1.26), voor grote verwachtingen
export function phi(z) { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z >= 0 ? (1 + y) / 2 : (1 - y) / 2; }
// P(N >= k) voor N ~ Poisson(mu): de kans dat er minstens k bijkomen als er gemiddeld mu verwacht wordt
export function kansMinstens(k, mu) {
  if (!(k > 0)) return 1; if (!(mu > 0)) return 0;
  if (mu > 200) return 1 - phi((k - 0.5 - mu) / Math.sqrt(mu));
  let term = Math.exp(-mu), cdf = term;
  for (let i = 1; i < k; i++) { term *= mu / i; cdf += term; if (i > mu && term < 1e-14) break; }
  return Math.max(0, Math.min(1, 1 - cdf));
}
// Beta(1+raak, 1+mis): verwachte kans dat de volgende actie op deze route uitkomt, met een 90%-band
export function betaKans(raak, n) { const a = 1 + raak, b = 1 + Math.max(0, n - raak), m = a / (a + b), sd = Math.sqrt(a * b / ((a + b) ** 2 * (a + b + 1))); return { m, laag: Math.max(0, m - 1.645 * sd), hoog: Math.min(1, m + 1.645 * sd), sd }; }

// Eén eerlijke verwachting per doel (Henkjan 5 dec 2026: "Haalt het doel: verwacht 17 van 15 ... Slaat helemaal nergens op"):
// wat lopende en vanzelf startende acties gekalibreerd opleveren, apart wat er bij Henkjans ja bijkomt, en de kans (Poisson). Dezelfde som op hnkjn.me en in het architectpakket.
export function doelKans(r, per = {}, nu = Date.now()) {
  const dw = num(r?.doel?.waarde); if (dw == null) return null;
  const nuw = num(r.nu?.waarde), gat = num(r.tekort?.waarde ?? r.tekort) ?? (nuw != null ? Math.max(0, dw - nuw) : dw), einde = Date.parse((r.doel.datum || '') + 'T23:59:59-04:00'), dagen = Number.isFinite(einde) ? Math.max(0, Math.ceil((einde - nu) / 864e5)) : null;
  let mu = 0, n = 0, muJa = 0, nJa = 0; const som = { live: { n: 0, v: 0 }, werk: { n: 0, v: 0 }, ja: { n: 0, v: 0 } };
  for (const x of r.output?.inzet || []) {
    const v = num(x.verwachting?.waarde), m = Date.parse(x.verwachting?.meetmoment || ''); if (!(v > 0) || (x.verwachting?.eenheid && r.doel.eenheid && x.verwachting.eenheid !== r.doel.eenheid)) continue;
    if (Number.isFinite(m) && Number.isFinite(einde) && m > einde) continue; if (x.evaluatie?.waarde != null || x.afgedaan || x.weg || x.opgeruimd || ['verwijder', 'opruimen', 'niet-doen'].includes(x.sturing?.wens)) continue;
    const i = per[(x.project || r.id) + '|' + x.ref]; if (i?.stopt) continue;
    const f = v * (i?.factor ?? 0.7), g = !x.taakId && x.jaNodig ? 'ja' : x.status === 'geregistreerd' ? 'live' : 'werk';
    som[g].n++; som[g].v += f; if (g === 'ja') { muJa += f; nJa++; } else { mu += f; n++; }
  }
  const k = gat == null ? null : Math.ceil(gat), kans = k == null ? null : kansMinstens(k, mu), kansJa = k == null ? null : kansMinstens(k, mu + muJa);
  return { gat, k, dagen, mu, n, muJa, nJa, kans, kansJa, som, verwacht: dw - (gat ?? dw) + mu, verwachtJa: dw - (gat ?? dw) + mu + muJa };
}

export async function architectContext(kv, d, nu = Date.now()) {
  const uit = [], rijen = d.sturing?.rijen || [], Hf = d.hefboom || { rij: [] }, per = Hf.perRef || {};
  const projecten = (d.projecten || []).filter(p => !GEEN.has(p.id) && !p.archief && !p.pauze && p.rol !== 'facilitair');
  uit.push('HEFBOOMARCHITECT, ' + new Date(nu).toISOString().slice(0, 16) + 'Z. Alle projecten in één pakket, met rekenwerk, om de grootste hefbomen te bouwen.');

  // A. kans per doel
  uit.push('', 'A. KANS PER DOEL (Poisson: kans dat wat in de rij staat, gekalibreerd, het gat dicht vóór de doeldatum)');
  const kansen = [];
  for (const p of projecten) {
    const r = rijen.find(x => x.id === p.id); if (!r?.doel?.waarde) { uit.push('- ' + p.id + ': geen doel met getal en datum. Dat is de eerste hefboom (Henkjan zet het, 2 minuten).'); continue; }
    const dw = num(r.doel.waarde), nuw = num(r.nu?.waarde), { gat, dagen, mu, n, muJa, nJa, k, kans, kansJa } = doelKans(r, per, nu);
    kansen.push({ id: p.id, kans, kansJa, gat: k, mu, muJa, dagen });
    if (dagen <= 0) { uit.push('- ' + p.id + ': doeldatum ' + r.doel.datum + ' is voorbij of vandaag (doel ' + dw + ' ' + r.doel.eenheid + ', nu ' + (nuw ?? 'onbekend') + '). Eerste hefboom: Henkjan zet een nieuw doel (2 minuten).'); continue; }
    uit.push('- ' + p.id + ': doel ' + dw + ' ' + r.doel.eenheid + ' op ' + r.doel.datum + ' (doelversie ' + (r.doel.versie || 'onbekend') + '). Nu ' + (nuw ?? 'onbekend') + (r.nu?.datum ? ' (' + r.nu.datum + ')' : '') + ', gat ' + (k ?? 'onbekend') + ' in ' + dagen + ' dagen' + (k && dagen ? ' (' + getal(k / Math.max(1, dagen), 1) + ' per dag)' : '') + '. ' + n + ' acties die lopen of vanzelf starten geven samen ' + getal(mu, 1) + ' verwacht (gekalibreerd): kans doel gehaald ' + pct(kans) + (nJa ? '; met Henkjans ja op ' + nJa + (nJa === 1 ? ' actie' : ' acties') + ' erbij ' + getal(mu + muJa, 1) + ' verwacht: kans ' + pct(kansJa) : '') + (kans != null && kansJa < 0.5 && k ? '; ongedekt gat ' + getal(Math.max(0, k - mu - muJa), 0) : '') + '.');
  }

  // B en C: de top van de rij, met waarom hij niet loopt
  try {
    const O = await import('./output.js'), sp = await O.startProef(kv, { n: 40, nu }), opJa = sp.items.filter(i => /Henkjans Start/.test(i.reden)), gestart = sp.items.filter(i => /^al gestart/.test(i.reden));
    uit.push('', 'B. DE GROOTSTE HEFBOMEN DIE OP HENKJAN WACHTEN (' + opJa.length + ' in de top 40; er lopen er ' + sp.lopend + ' van ' + sp.max + '). Herontwerp elk zo dat hij binnen de regels past, of bundel ze tot één tik:');
    for (const i of opJa.slice(0, 10)) { const x = per[i.project + '|' + i.ref]; uit.push('- plek ' + i.plek + ' ' + i.project + ' ' + i.ref + ': ' + kort(i.titel, 90) + ' · ' + i.reden.replace('wacht op Henkjans Start: ', 'blokkeert op ') + (x ? ' · ketting ' + pct(x.ketting) : '')); }
    const vast = [];
    for (const i of gestart) { const tid = (i.reden.match(/taak ([a-z0-9]+)/) || [])[1]; const t = tid ? JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', tid]).catch(() => 'null') || 'null') : null; if (t && ['later', 'jij'].includes(t.status)) vast.push({ ...i, st: t.status, reden: kort(t.reden || t.plankReden || '', 140) }); }
    uit.push('', 'C. GESTART MAAR VAST (' + vast.length + ' van ' + gestart.length + ' gestarte in de top 40). Bundel wat dezelfde blokkade heeft tot één blokkade-actie (soort blokkade, volgende opent, directVrij), met de ketting erachter als waarde:');
    for (const i of vast.slice(0, 12)) uit.push('- plek ' + i.plek + ' ' + i.project + ' ' + i.ref + ': ' + kort(i.titel, 80) + ' · ' + (i.st === 'jij' ? 'wacht op Henkjan' : 'op de plank') + (i.reden ? ': ' + i.reden : ''));
    const weg = sp.items.filter(i => i.reden === 'niet gevonden').length; if (weg) uit.push('- ' + weg + ' plekken in de top 40 verwijzen naar iets wat niet meer bestaat (oude plannen): niet meetellen.');
  } catch (e) { uit.push('', 'B/C: kon de rij niet lezen (' + kort(e?.message || e, 80) + ').'); }

  // D. routes: Beta-kans en waarde van informatie
  const routes = new Map();
  for (const r of rijen) for (const x of r.output?.inzet || []) {
    const v = num(x.verwachting?.waarde), e = num(x.evaluatie?.waarde); if (!(v > 0) || e == null || !metingTelt(x, r.doel)?.telt) continue;
    const k = r.id + '|' + kort(x.les?.k || x.soort || 'overig', 60); if (!routes.has(k)) routes.set(k, { n: 0, raak: 0, titel: '' }); const o = routes.get(k); o.n++; if (e / v >= 0.8) o.raak++; o.titel = kort(x.titel || x.wat, 60);
  }
  const inzet = new Map(); for (const i of Hf.rij || []) if (i.route) inzet.set(i.route, (inzet.get(i.route) || 0) + (i.eigen || 0));
  uit.push('', 'D. ROUTES MET GEVALIDEERDE METINGEN (Beta(1+raak, 1+mis): kans dat de volgende actie op de route uitkomt; raak = minstens 80% van de voorspelling)');
  if (!routes.size) uit.push('- Nog geen enkele route met een gevalideerde meting. Alles is verkennen: kies acties die binnen 24 uur een gevalideerde meting opleveren (Maakt zeker; Henkjan 5 dec 2026: "Elke nieuwe actie levert binnen 24 uur een meting op"), want informatie is nu het meest waard.');
  for (const [k, o] of [...routes].sort((a, b) => b[1].n - a[1].n).slice(0, 12)) { const b = betaKans(o.raak, o.n), st = inzet.get(k) || 0; uit.push('- ' + k + ' (' + o.titel + '): ' + o.raak + ' van ' + o.n + ' raak · kans ' + pct(b.m) + ' (90%: ' + pct(b.laag) + ' tot ' + pct(b.hoog) + ')' + (st ? ' · waarde van informatie ' + (b.sd * st > 0.01 ? 'hoog' : 'laag') : '')); }

  // D2. rangtoets: klopt de volgorde van de rij met wat echt gemeten werd (Henkjan 5 dec 2026: "bewezen")
  const rt = Hf.rangtoets;
  uit.push('', 'D2. RANGTOETS (klopt de volgorde van de rij? voorspelde hefboom per uur vlak voor de start naast de gemeten hefboom per uur, Spearman en bovenste helft tegen de rest)',
    !rt || rt.oordeel === 'te weinig' ? '- Nog geen oordeel: ' + (rt?.n || 0) + ' van ' + (rt?.nodig || 10) + ' gemeten acties met een bewaarde voorspelling. Zolang dat zo is, is de methode niet bewezen: elke actie levert 24 uur na de start een gevalideerde meting op (binnen24, de 24-uursmeting); zorg dat die meting klopt en echt gezet wordt.'
      : rt.oordeel === 'klopt' ? '- Klopt (' + rt.n + ' metingen, rho ' + rt.rho + '): de bovenste helft leverde per uur ' + (rt.keer != null ? rt.keer + ' keer' : 'meer dan') + ' de rest. Bouw verder op de routes bovenaan.'
      : '- Klopt niet (' + rt.n + ' metingen, rho ' + rt.rho + '): de bovenste helft leverde per uur niet meer dan de rest. 2 van de 5 plekken verkennen nu. Zoek waarom: welke voorspellingen zaten er het verst naast (maker, route, soort), en stel die priors bij voordat je nieuwe hefbomen bouwt.');

  // E. geld
  try {
    const G = await import('./dashgeld.js'), reeks = await G.geldReeks(kv), dagen = []; for (let i = 0; i < 7; i++) dagen.push(new Date(nu - i * 864e5).toISOString().slice(0, 10));
    let kosten = 0, bekend = 0; for (const s of Object.values(reeks || {})) for (const dg of dagen) { const v = num(s?.[dg]); if (v != null) { bekend++; if (v < 0) kosten += -v; } }
    uit.push('', 'E. GELD (kasboek, 7 dagen; onbekende dagen tellen niet)', bekend === 0 ? 'Het kasboek heeft deze week geen enkele bekende dag: kosten en opbrengst zijn onbekend, dus geld-hefbomen zijn niet te beoordelen. Het kasboek vullen (per netwerk de kosten, per winkel de omzet) is zelf een hefboom (Maakt zeker).' : 'Kosten volgens het kasboek: $' + getal(kosten, 2) + ' over ' + bekend + ' bekende projectdagen.' + ' Grens: $100 per dag per saldo zonder gegarandeerde omzet, $10 per campagne, testprojecten $20 per dag voor 10 dagen. Budget dat niet gebruikt wordt terwijl een route bewezen eenheidseconomie heeft, is een gemiste hefboom; budget op een route zonder meting is een gok.');
  } catch {}

  // F. methode
  uit.push('', 'F. METHODE (deep research en rekenwerk; schrijf elk getal met bron of als eerlijke schatting met band)',
    '1. Begin bij A: elk doel met kans onder 50% heeft een ongedekt gat. Daar zit de hefboom, niet bij doelen die al gedekt zijn.',
    '2. Per project met gat: lees ' + H + '/api/mm/dashboard?vorm=hefboomcontext&project=<id> (mensen per kanaal, geld, vast, wat Henkjan zei, doelversie).',
    '3. Bedenk per gat minstens 10 kandidaten over alle soorten (blokkade, lek, opschalen, nieuw). Zoek voor elke serieuze kandidaat minstens 2 echte bronnen (studies, benchmarks) en gebruik die als prior: klikratio per positie, conversie per kanaal, kosten per lead, seizoen.',
    '4. Reken per kandidaat: verwachte waarde = kans op succes x uitkomst; hefboom = verwachte waarde / gat / (werkuren + 5 x Henkjan-uren); plus de ketting van wat hij vrijmaakt (70% per stap). Gebruik D voor de kans op routes met metingen; zonder metingen: de bron-prior x 0,7.',
    '5. Waarde van informatie: een goedkope test (binnen 24 uur meetbaar) op een route met grote inzet en grote onzekerheid gaat voor een dure gok. Verkennen tegen benutten: houd 1 van de 5 plekken voor een nieuwe route.',
    '6. Kritiek pad: welke ene blokkade maakt de meeste ketting vrij (C)? Bundel blokkades met dezelfde oorzaak tot één actie of één toegangsmoment voor Henkjan, met directVrij.',
    '7. Herontwerp B: een hefboom die op Henkjan wacht, past vaak binnen de regels met een kleinere inzet (bedrag binnen de grens, geen mail van ons, geen nieuw publiek). Zo start hij zonder te wachten. Kan dat niet: maak de vraag zo dat één tik genoeg is, met wat Ja oplevert.',
    '8. Kies de kleinste set met de hoogste hefboom die de ongedekte gaten dicht, over alle projecten heen. Hooguit 6 nieuwe acties per ronde; verbeter bestaande via hun id in plaats van een dubbel te maken.',
    '9. Registreer elke gekozen hefboom compleet: ' + H + '/api/mm/dashboard?zet={"project":"<id>","output":{"status":"voorstel","titel","wat","intentie","verwacht","oordeel","les":{"tekst","van","onderzoek","bronnen":[2+]},"situatie":{"intern","extern","bronnen"},"facilitair","volgende","stopAls","vroegSignaal","binnen24":{"waarde":<wat 24 uur na de start gemeten is, in de doeleenheid>,"wat":"<welk klein stuk dan af is>"},"meetbron","weg","werkMinuten","wie":"claude-hefboomarchitect"}} en meteen de voorspelling in de eenheid van het doel: ' + H + '/api/mm/dashboard?wie=claude-hefboomarchitect&zet={"projectregie":{"project":"<id>","actie":"output","output":{"actie":"voorspel","ref":"output:<id>","verwachting":{"waarde","laag","hoog","eenheid":"<exact de doeleenheid>","periode","doelversie":"<uit A>","meetmoment":"<ISO met tijdzone>","bron","onderbouwing"}}}}. Weigert dat op de doelversie, dan hangt de projectafspraak nog aan een oud doel: sluit die eerst aan met {"projectregie":{"project":"<id>","actie":"afspraak","afspraak":{"doelversie":"<uit A>","dagoutput":[{"wat","eigenaar"}],"bron","uitvoerder"}}} en voorspel daarna opnieuw.',
    '10. Meld in hooguit 8 regels: de top 5 met hun hefboom, de kans per doel voor en na, wat op Henkjan wacht (één tik), en hoe jouw voorspellingen van de vorige ronde uitkwamen (de motor houdt dat bij als kalibratie van maker claude-hefboomarchitect).');
  return uit.join('\n') + '\n';
}
