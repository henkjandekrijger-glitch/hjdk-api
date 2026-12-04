// HEFBOOMMOTOR (Henkjan 4 dec 2026: "bedenk mechanisme dat we niet 20 dingen aan zetten maar echt leren van onoos en echt max leverage ah produceren zijn",
// "denk beter na over de ketting vaak kan een ono of twee een weg openen door blokkade naar andere enorme volgende leverage te openen",
// "alle ONOS helemaal ingevuld ... duidelijk wat het gaat opleveren en dus kunnen we ranken en hoogste leverage gaan starten", koos "Top 5 over alles").
//
// Eén rij voor alle projecten. Per actie:
//   bijdrage  = voorspelde uitkomst gedeeld door wat er nog nodig is voor het projectdoel (zelfde eenheid), hooguit 1
//   kalibratie= hoe eerdere metingen op dezelfde route uitkwamen (gemeten / voorspeld, mediaan); nog nooit gemeten telt voor 0,7
//   inspanning= werkminuten plus Henkjans minuten maal 5 (zijn aandacht is de duurste inspanning)
//   eigen     = bijdrage x kalibratie per uur inspanning
//   ketting   = eigen + 0,7 x de hefboom van alles wat deze actie vrijmaakt (directVrij), tot 3 stappen diep: een blokkade die een grote route opent, staat bovenaan
//   stopt     = de route bleef de laatste 2 metingen onder de helft van de voorspelling: geen nieuwe start zonder Henkjans ja (OnO-regel 6)
// Er lopen hooguit MAX_TEGELIJK acties tegelijk over alle projecten; de volgende start pas als er plek is, altijd de hoogste ketting eerst.
export const MAX_TEGELIJK = 5;
export const RIJ = 'mm:hefboom:rij';
const sleutel = t => String(t || '').toLowerCase().replace(/^[a-z0-9-]+\s*·\s*/, '').replace(/[^a-z0-9à-ɏ]+/g, ' ').trim().slice(0, 60);
const num = v => (v == null || v === '' || !Number.isFinite(Number(v))) ? null : Number(v);
const mediaan = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const route = (pid, x) => pid + '|' + (x.les?.k || x.soort || 'actie');
const ratio = x => { const v = num(x.verwachting?.waarde), e = num(x.evaluatie?.waarde); return v && v > 0 && e != null ? e / v : null; };

export function lopendeActie(x) { return ['bezig'].includes(x.status) && !x.afgedaan && !['verwijder', 'opruimen', 'niet-doen', 'pauze'].includes(x.sturing?.wens); }
function kandidaat(x) { return ['voorstel', 'bezig', 'gepland', 'geblokkeerd'].includes(x.status) && !x.afgedaan && !x.pauze && !['verwijder', 'opruimen', 'niet-doen', 'pauze'].includes(x.sturing?.wens) && !(x.evaluatie && x.evaluatie.waarde != null); }

// stand: d.sturing.rijen (of executiveData.sturing.rijen). Geeft { rij:[...], perRef:{ref:{...}} }
export function hefboomRij(rijen = [], nu = Date.now()) {
  // 1. leren: per route gemeten tegen voorspeld, in tijdsvolgorde
  const per = new Map();
  for (const r of rijen) for (const x of r.output?.inzet || []) { const q = ratio(x); if (q == null) continue; const k = route(r.id, x); if (!per.has(k)) per.set(k, []); per.get(k).push({ q, t: Date.parse(x.evaluatie?.gezien || x.geregistreerd || 0) || 0 }); }
  const kal = new Map();
  for (const [k, l] of per) { l.sort((a, b) => a.t - b.t); const laatste = l.slice(-2); kal.set(k, { factor: Math.max(0.1, Math.min(1.5, mediaan(l.map(x => x.q)))), n: l.length, stopt: laatste.length === 2 && laatste.every(x => x.q < 0.5) }); }
  // 2. eigen hefboom per actie
  const items = [];
  for (const r of rijen) {
    const doel = r.doel || {}, dw = num(doel.waarde), gat0 = num(r.tekort?.waarde ?? r.tekort), gat = gat0 && gat0 > 0 ? gat0 : dw;
    for (const x of r.output?.inzet || []) {
      if (!kandidaat(x)) continue;
      const v = x.verwachting || {}, w = num(v.waarde), zelfdeEenheid = !v.eenheid || !doel.eenheid || v.eenheid === doel.eenheid;
      const bijdrage = w != null && gat && zelfdeEenheid ? Math.max(0, Math.min(1, Math.abs(w) / gat)) : 0;
      const k = kal.get(route(r.id, x)) || { factor: 0.7, n: 0, stopt: false };
      const henkjanMin = num(x.henkjanMinuten) ?? (x.jaNodig ? 10 : 0), uren = Math.max(0.25, ((num(x.werkMinuten) || 60) + 5 * henkjanMin) / 60);
      const eigen = k.stopt ? 0 : bijdrage * k.factor / uren;
      items.push({ ref: x.ref, project: x.project || r.id, titel: String(x.titel || x.wat || '').slice(0, 120), status: x.status, soort: x.soort || '', bijdrage, factor: k.factor, metingen: k.n, stopt: k.stopt, uren, eigen, vrij: (x.directVrij || []).map(sleutel).filter(Boolean), wachtTitels: (x.wachtOp || []).map(String), lopend: lopendeActie(x), sleutel: sleutel(x.titel || x.wat) });
    }
  }
  // 3. ketting: wat deze actie vrijmaakt telt mee (0,7 per stap, hooguit 3 stappen, geen rondjes)
  const opSleutel = new Map(items.map(i => [i.sleutel, i]));
  const ketting = (i, diep = 0, gezien = new Set()) => { if (diep > 3 || gezien.has(i.ref)) return 0; gezien.add(i.ref); let s = i.eigen; for (const v of i.vrij) { const j = opSleutel.get(v); if (j) s += 0.7 * ketting(j, diep + 1, gezien); } return s; };
  for (const i of items) { i.ketting = ketting(i); i.opent = i.vrij.map(v => opSleutel.get(v)).filter(Boolean).map(j => j.titel.slice(0, 70)).slice(0, 3); }
  // wat nog op een open blokkade wacht, kan niet eerder: het komt na zijn blokkade (die draagt zijn waarde al)
  for (const i of items) i.wachtOp = items.filter(j => j !== i && j.vrij.includes(i.sleutel)).map(j => j.titel.slice(0, 70)).concat(i.wachtTitels.map(t => opSleutel.get(sleutel(t))).filter(j => j && j !== i).map(j => j.titel.slice(0, 70))).filter((t, n, l) => l.indexOf(t) === n).slice(0, 3);
  items.sort((a, b) => (!!a.wachtOp.length - !!b.wachtOp.length) || b.ketting - a.ketting || b.bijdrage - a.bijdrage);
  items.forEach((i, n) => { i.plek = n + 1; });
  return { t: new Date(nu).toISOString(), max: MAX_TEGELIJK, lopend: items.filter(i => i.lopend).length, rij: items, perRef: Object.fromEntries(items.map(i => [i.project + '|' + i.ref, i])) };
}

// leesbaar voor Henkjan: "+12% van het doel per uur · opent: X · gecorrigeerd ×0,7 na 3 metingen"
export function hefboomTekst(i) {
  if (!i) return '';
  if (i.stopt) return 'Route bleef 2 keer ruim onder de voorspelling: start alleen met jouw ja';
  const pct = i.ketting * 100, p = pct >= 10 ? Math.round(pct) + '%' : pct >= 1 ? (Math.round(pct * 10) / 10).toString().replace('.', ',') + '%' : 'minder dan 1%';
  if (i.wachtOp?.length) return 'Wacht op: ' + i.wachtOp.join(', ') + ' · daarna ' + p + ' van wat nog nodig is per uur werk';
  return 'Plek ' + i.plek + ' in de rij · ' + p + ' van wat nog nodig is per uur werk' + (i.opent?.length ? ' · opent: ' + i.opent.join(', ') : '') + (i.metingen ? ' · gecorrigeerd ×' + String(Math.round(i.factor * 10) / 10).replace('.', ',') + ' na ' + i.metingen + (i.metingen === 1 ? ' meting' : ' metingen') : ' · route nog niet gemeten, telt voor 70%');
}
