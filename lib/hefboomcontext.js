// HEFBOOMCONTEXT (Henkjan 4 dec 2026: "We moeten echt met alle context die we hebben vinden wat max leverage is voor project want alle
// variabelen zijn er . Is dat nu helemaal ingebouwd ?"). Eén pakket met alles wat hnkjn.me weet over een project, zodat wie een plan maakt
// de hoogste hefboom kan uitrekenen in plaats van te raden: doel en gat, wat stuk is, echte mensen per kanaal, geld, alles wat gemeten is
// (hier en in alle andere projecten), de rij, wat vastzit op toegang, wat Henkjan zei, de grenzen en de formule van de motor.
// Lezen: ?vorm=hefboomcontext&project=<id>
import { metingTelt } from './uitkomst.js';

const kort = (s, n) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const num = x => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x));
const getal = (x, d = 1) => x == null ? 'onbekend' : String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
const pct = h => h == null ? 'onbekend' : (h * 100 >= 1 ? getal(h * 100, 1) : '<1') + '%';

export async function hefboomContext(kv, d, project, nu = Date.now()) {
  const p = (d.projecten || []).find(x => x.id === project);
  if (!p) return 'Onbekend project. Kies een id: ' + (d.projecten || []).map(x => x.id).join(', ') + '\n';
  const r = (d.sturing?.rijen || []).find(x => x.id === project) || {}, H = d.hefboom || { rij: [] }, uit = [];
  const ids = new Set([project, ...((p.onderdelen || []).map(o => o.id))]);
  const dw = num(r.doel?.waarde), gat = num(r.tekort?.waarde ?? r.tekort) ?? dw, eenh = r.doel?.eenheid || p.eenheid || '';
  const dagen = r.doel?.datum ? Math.max(1, Math.ceil((Date.parse(r.doel.datum + 'T23:59:59-04:00') - nu) / 864e5)) : null;
  uit.push('HEFBOOMCONTEXT ' + (p.naam || project) + ' (' + project + '), ' + new Date(nu).toISOString().slice(0, 16) + 'Z. Alles wat hnkjn.me weet, om de hoogste hefboom uit te rekenen.');
  uit.push('', '1. DOEL EN GAT');
  uit.push('Doel: ' + (dw ?? 'niet gezet') + ' ' + eenh + ' op ' + (r.doel?.datum || 'datum ontbreekt') + (r.doel?.versie ? ' (doelversie ' + r.doel.versie + ', nodig voor elke voorspelling)' : '') + '. Nu: ' + (num(r.nu?.waarde) ?? 'onbekend') + (r.nu?.datum ? ' (gemeten ' + r.nu.datum + ')' : '') + '. Verwacht met wat loopt: ' + (num(r.verwacht?.waarde) ?? 'onbekend') + '. Nog nodig: ' + (gat ?? 'onbekend') + ' ' + eenh + (dagen && gat != null ? ' in ' + dagen + ' dagen, ' + getal(gat / dagen) + ' per dag' : '') + '.');
  // 2. wat stuk is of lekt (radar)
  try {
    const R = await import('./radar.js'), st = (await R.radarLees(kv, [...ids]))[project];
    if (st) { uit.push('', '2. KNELPUNT (radar ' + kort(st.t || '', 16) + ')'); for (const v of (st.vondsten || st.regels || []).slice(0, 8)) uit.push('- ' + kort(typeof v === 'string' ? v : ((v.laag ? v.laag + ' · ' : '') + (v.soort ? v.soort + ': ' : '') + (v.titel || v.tekst || '') + (v.bewijs ? ' (' + v.bewijs + ')' : '')), 240)); }
  } catch {}
  // 3. echte mensen per kanaal (Clickmind)
  try {
    const V = await import('./verkeer.js'), v = await V.verkeerStand(kv, { nu }), rij = [];
    for (const id of ids) for (const [k, a] of Object.entries(v.p?.[id] || {})) rij.push([k, a]);
    rij.sort((a, b) => b[1][2] - a[1][2]);
    if (rij.length) { uit.push('', '3. ECHTE MENSEN PER KANAAL (Clickmind, ' + v.dagen + ' dagen; bots tellen niet)'); for (const [k, a] of rij.slice(0, 10)) uit.push('- ' + k + ': ' + a[2] + ' mensen, ' + a[3] + ' bots' + (a[7] ? ', laatste mens ' + kort(a[7], 16) : '')); }
  } catch {}
  // 4. geld (kasboek)
  try {
    const G = await import('./dashgeld.js'), reeks = await G.geldReeks(kv), s = reeks?.[project];
    if (s && typeof s === 'object') { const dg = Object.keys(s).sort().slice(-14), som = dg.reduce((a, k) => a + (num(s[k]) || 0), 0); uit.push('', '4. GELD (kasboek)', 'Saldo laatste ' + dg.length + ' dagen: ' + getal(som, 2) + ' (per dag: ' + dg.map(k => k.slice(5) + ' ' + getal(num(s[k]), 2)).join(', ') + ').'); }
  } catch {}
  // 5. alles wat gemeten is: hier en elders, met de gerealiseerde hefboom per uur werk
  const metingen = [], technischeMetingen = [];
  for (const rr of d.sturing?.rijen || []) {
    const g = num(rr.tekort?.waarde ?? rr.tekort) ?? num(rr.doel?.waarde);
    for (const x of rr.output?.inzet || []) { const e = num(x.evaluatie?.waarde), v = num(x.verwachting?.waarde); if (e == null) continue;
      const validatie = metingTelt(x, rr.doel);
      if (!validatie?.telt) {
        if (ids.has(rr.id)) technischeMetingen.push({ titel: x.titel || x.wat || '', waarde: e, eenheid: x.evaluatie?.eenheid || x.verwachting?.eenheid || 'eenheid onbekend', reden: validatie?.reden || 'geen gevalideerde uitkomst' });
        continue;
      }
      const uren = Math.max(0.25, ((num(x.werkMinuten) || 60) + 5 * (num(x.henkjanMinuten) ?? (x.jaNodig ? 10 : 0))) / 60);
      metingen.push({ hier: ids.has(rr.id), project: rr.id, titel: x.titel || x.wat || '', v, e, eenh: rr.doel?.eenheid || '', h: g ? Math.max(0, e) / g / uren : null, les: x.evaluatie?.geleerd || x.geleerd || x.les?.tekst || '', soort: x.soort || '', volgende: x.volgende?.soort || '' }); }
  }
  const hier = metingen.filter(m => m.hier), elders = metingen.filter(m => !m.hier).sort((a, b) => (b.h || 0) - (a.h || 0));
  uit.push('', '5. GEMETEN IN DIT PROJECT (' + hier.length + ')');
  if (!hier.length) uit.push('Nog geen gevalideerde projectuitkomst gemeten: technische output bewijst het doelresultaat niet. Een actie die snel iets meetbaar maakt (Maakt zeker, Maakt sneller) is dus extra waard.');
  for (const m of hier.slice(0, 15)) uit.push('- ' + kort(m.titel, 90) + ': voorspeld ' + (m.v ?? '?') + ', gemeten ' + m.e + ' ' + m.eenh + ' · ' + pct(m.h) + ' van het gat per uur werk' + (m.les ? ' · les: ' + kort(m.les, 160) : ''));
  if (technischeMetingen.length) {
    uit.push('Niet als projectuitkomst geteld (bronbewijs behouden):');
    for (const m of technischeMetingen.slice(0, 10)) uit.push('- ' + kort(m.titel, 90) + ': ' + m.waarde + ' ' + kort(m.eenheid, 120) + ' · ' + kort(m.reden, 220));
  }
  uit.push('', '6. WAT ELDERS HET MEEST OPLEVERDE PER UUR WERK (alle projecten, hoogste eerst)');
  for (const m of elders.slice(0, 10)) uit.push('- [' + m.project + '] ' + kort(m.titel, 90) + ': voorspeld ' + (m.v ?? '?') + ', gemeten ' + m.e + ' ' + m.eenh + ' · ' + pct(m.h) + ' per uur' + (m.les ? ' · les: ' + kort(m.les, 140) : ''));
  if (!elders.length) uit.push('Nog niets gemeten in andere projecten.');
  const vu = H.volgendeUitkomst || {};
  uit.push('Kalibratie: een ongemeten route telt voor ' + Math.round((H.prior ?? 0.7) * 100) + '% van zijn voorspelling. Maakt-de-volgende-groter kwam uit: ' + Object.entries(vu).map(([s, c]) => s + ' ' + c.gehouden + '/' + c.n).join(', ') + '.');
  // 7. de rij: wat er al ligt en hoe hoog
  const mijn = (H.rij || []).map((i, k) => ({ ...i, plek: k + 1 })).filter(i => ids.has(i.project));
  uit.push('', '7. IN DE HEFBOOMRIJ (' + mijn.length + ' van ' + (H.rij || []).length + '; er lopen er ' + (H.lopend ?? '?') + ' van ' + (H.max ?? 5) + ')');
  for (const i of mijn.slice(0, 12)) uit.push('- plek ' + i.plek + ': ' + kort(i.titel, 90) + ' · ' + pct(i.ketting) + ' per uur' + (i.lopend ? ' · loopt' : '') + (i.stopt ? ' · route stopt (2x ver onder voorspelling)' : '') + (i.wachtOp?.length ? ' · wacht op: ' + i.wachtOp.map(w => kort(w, 50)).join('; ') : '') + (i.opent?.length ? ' · opent: ' + i.opent.map(w => kort(w, 50)).join('; ') : ''));
  if (!mijn.length) uit.push('Niets in de rij: er is geen complete actie. Dat is zelf het eerste gat.');
  // 8. wat vastzit op toegang of op Henkjan
  const vast = (d.taken?.taken || []).filter(t => ids.has(t.project) && (t.status === 'later' && t.plankReden === 'toegang' || t.status === 'jij'));
  if (vast.length) { uit.push('', '8. VAST (op toegang of op Henkjan)'); for (const t of vast.slice(0, 8)) uit.push('- ' + (t.status === 'jij' ? 'wacht op Henkjan: ' : 'geen uitvoerder kan erbij: ') + kort(t.vraag || t.tekst, 150)); uit.push('Wat hierop wacht niet opnieuw voorstellen; wel mag een actie die zo\'n blokkade wegneemt (soort blokkade, volgende "opent", met directVrij), want dan telt wat erachter wacht mee.'); }
  // 9. wat Henkjan zei
  try {
    const I = await import('./instructies.js'), l = await I.instructiesVan(kv, [...ids], 8);
    if (l.length) { uit.push('', '9. WAT HENKJAN ZEI (laatste ' + l.length + ', letterlijk)'); for (const x of l) uit.push('- ' + kort(x.t, 10) + ': "' + kort(x.tekst, 220) + '"'); }
  } catch {}
  uit.push('', '10. GRENZEN',
    'Hoogstens $10 per dag per campagne, $100 per dag per saldo zonder gegarandeerde omzet, testprojecten $20 per dag voor 10 dagen. Mail naar mensen, nieuw publiek of geld boven de grenzen: jaNodig (wacht op zijn Start). Henkjans aandacht telt 5 keer zo zwaar als werktijd. Amazon alleen via de Ads API.',
    'Facilitaire diensten om in te zetten: Clickmind (meten, bots, remarketing), campagnes, Mailmind, Videomind, distributie, ZICHT (vindbaarheid in Google en AI), DemandRadar (vraag vooraf toetsen).');
  uit.push('', '11. ZO REKEN JE DE HEFBOOM (dezelfde formule als de motor, lib/hefboom.js)',
    'hefboom = (voorspelde uitkomst / nog nodig) x kalibratie van de route / (werkuren + 5 x Henkjan-uren), plus wat de actie vrijmaakt (70% per stap) en wat hij de volgende groter maakt (opent, zeker, sneller, goedkoper, doorloop), maal hoe vaak dat eerder uitkwam.',
    'Werkwijze: bedenk eerst breed, minstens 10 kandidaten over alle soorten (blokkade, lek, opschalen, nieuw) en alle diensten hierboven. Begin bij het knelpunt (punt 2) en bij wat elders het meest opleverde per uur (punt 6). Reken voor elke kandidaat de hefboom uit met de getallen hierboven. Kies dan de kleinste set met de hoogste hefboom die samen het gat dicht; minstens één daarvan neemt het knelpunt of een blokkade weg. Maak geen dubbel met punt 7 en niets wat op punt 8 wacht. Vul elke gekozen actie compleet in (volgende, stopAls, vroegSignaal, binnen24, meetbron, weg, les met bronnen, situatie, facilitair, werkMinuten, henkjanMinuten). Zet in de onderbouwing de hefboom die je uitrekende en waarom de andere kandidaten lager uitkwamen.');
  // 12. VAN OUTPUT NAAR UITKOMST (Henkjan 4 dec 2026, "Bouw nu", lib/uitkomst.js)
  const imv = (d.projecten || []).find(p => p.id === project)?.inputmaat, im = typeof imv === 'string' ? imv : imv?.tekst;
  uit.push('', '12. VAN OUTPUT NAAR UITKOMST',
    'Alleen een gevalideerde meting telt: in de eenheid van het projectdoel, met bron, volledige dekking en toerekening. Een meting in een andere eenheid is output en telt niet mee in de kalibratie. Elk voorstel heeft een uitkomstcontract: "meetbron" (clickmind, kasboek, winkel, mailmind, zoek, platform of lijst) en "weg" (in één zin hoe de actie het doelgetal beweegt).',
    'Elke nieuwe actie levert binnen 24 uur een meting op, desnoods van een klein stuk van het werk (Henkjan 5 dec 2026: "24 uur ."). Geef daarom binnen24: wat 24 uur na de start gemeten is, in de eenheid van het doel, en welk klein stuk dan af en live is. 24 uur na de start volgt die meting, ook als de actie nog niet live is; wat dan vastzit wordt losgemaakt of gestopt. Daarna krijgt elke actie elke 24 uur een besluit: houden, bijstellen of stoppen. Een 24-uursmeting die 24 uur over tijd uitblijft, of een hoofdmeting die 24 uur na de meetdatum ontbreekt, telt als mislukt.',
    'Inputmaat van dit project: ' + (im ? im + '. Elke actie moet die inputmaat raken.' : 'nog niet gekozen. Stel er één voor (zet project inputmaat): één getal dat wij zelf bewegen en dat meebeweegt met het doel.'),
    '1 van de 5 plekken in de motor is voor een route die nog weinig gemeten is: een goede nieuwe route mag dus, ook naast bewezen routes.');
  return uit.join('\n') + '\n';
}
