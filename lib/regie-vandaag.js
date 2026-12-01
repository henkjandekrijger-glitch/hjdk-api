// Hoofdscherm van hnkjn.me (Henkjan 1 dec 2026: "Zorg dat het ook een begrijpelijk UX wordt nu is het een shit zooi en totaal niet overzichtelijk
// ik wil het liefst vanuit daar al mn werk aan sturen" en "totaal overzicht en actie op prio").
// Volgorde: wat alleen jij kunt (max 3) → geld → wat achterloopt → alle projecten op omzet → facilitair dicht.
// Moet zelfstandig blijven: de functie gaat via toString() mee naar de browser (lib/executive-client.js).
export function maakVandaag(s) {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kort = (v, n) => { const t = String(v ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
  const getal = v => Number.isFinite(v) ? v.toLocaleString('nl-NL', { maximumFractionDigits: v < 10 ? 1 : 0 }) : '';
  const geld = (v, munt) => Number.isFinite(v) ? v.toLocaleString('nl-NL', { style: 'currency', currency: munt || 'USD', maximumFractionDigits: 0 }) : '';
  const nuMs = Date.parse(s.gemaakt || '') || Date.now();
  const dagStr = new Date(nuMs - 4 * 3600000).toISOString().slice(0, 10);
  const datumMs = d => { if (!d) return null; const t = Date.parse(String(d).length === 10 ? d + 'T23:59:59-04:00' : d); return Number.isFinite(t) ? t : null; };
  const datum = d => { const t = datumMs(d); return t == null ? '' : new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', timeZone: 'America/Curacao' }); };
  const dagenTot = d => { const t = datumMs(d); if (t == null) return null; const doelDag = new Date(t - 4 * 3600000).toISOString().slice(0, 10); return Math.round((Date.parse(doelDag) - Date.parse(dagStr)) / 86400000); };
  const rijen = (s.sturing && s.sturing.rijen) || [];
  const projInfo = Object.fromEntries((s.projecten || []).map(p => [p.id, p]));
  const geldPer = {};
  const munt0 = (s.geld && s.geld[0]) || null;
  for (const m of s.geld || []) for (const p of m.projecten || []) if (!geldPer[p.id] || m.munt === 'USD') geldPer[p.id] = { ...p, munt: m.munt };

  const stand = r => {
    const g = r.doel || {}, nu = r.nu || {}, doel = Number.isFinite(g.waarde) ? g.waarde : null;
    const eenheid = kort(g.eenheid || '', 60);
    const gemeten = Number.isFinite(nu.waarde) && !['onbekend', 'gemengd', 'nog-niet-begonnen'].includes(nu.kwaliteit);
    if (doel == null) return { tekst: 'Nog geen doel', gemeten: false, deel: null };
    if (!gemeten) return { tekst: (nu.kwaliteit === 'nog-niet-begonnen' ? 'Start ' : 'Niet gemeten · doel ') + getal(doel) + ' ' + eenheid, gemeten: false, deel: null };
    return { tekst: getal(nu.waarde) + ' van ' + getal(doel) + ' ' + eenheid, gemeten: true, deel: doel ? nu.waarde / doel : null };
  };
  const volgende = r => {
    const i = ((r.output && r.output.inzet) || []).find(x => !['klaar', 'geregistreerd'].includes(x.status) && !(x.wachtOp && x.wachtOp.length) && !(x.sturing && ['verwijder','niet-doen','opruimen'].includes(x.sturing.wens)) && (x.status === 'bezig' || Number.isFinite(x.verwachting && x.verwachting.waarde) || Number.isFinite(x.eersteVerwachting && x.eersteVerwachting.waarde)));
    const d = r.regie && r.regie.dagoutput && r.regie.dagoutput[0];
    return kort((i && (i.titel || i.wat)) || (d && (d.titel || d.wat)) || (projInfo[r.id] && projInfo[r.id].volgende) || '', 110);
  };

  // 1. Alleen jij
  const vragen = (s.vragen || []).filter(q => ['chat', 'taak'].includes(q.kind));
  const top = vragen.slice(0, 3);
  const vraagHtml = q => {
    // Henkjan 1 dec 2026: "Wat ik precies moet doen en welke outcome verwachting het geeft ... En complete links altijd ernaar toe."
    const link = q.link || q.toon || '';
    const knoppen = (q.keuzes && q.keuzes.length ? q.keuzes : ['Ja', 'Nee']).slice(0, 3).map((k, i) =>
      '<button type="button" class="choice" data-vandaag-antwoord="' + esc(k) + '" data-key="' + esc(q.key) + '">' + esc(k) + '</button>').join('');
    return '<article class="vd-vraag"><p class="vd-kop"><strong>' + esc(q.naam) + '</strong>' + (q.deadline ? ' · uiterlijk ' + esc(datum(q.deadline)) : '') + '</p>' +
      '<p><strong>Vraag</strong> ' + esc(kort(q.vraag, 220)) + '</p>' +
      '<p><strong>Jij doet</strong> ' + esc(kort(q.advies || 'Uitvoerder heeft dit niet ingevuld; teruggestuurd.', 260)) + '</p>' +
      '<p><strong>Levert op</strong> ' + esc(kort(q.oplevert || q.bijJa || 'Niet ingevuld door de uitvoerder.', 220)) + '</p>' +
      (link ? '<p><strong>Link</strong> <a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(/claude\.ai\/new/.test(link) ? 'Open klaargezette Claude-chat' : link.replace(/^https:\/\//, '').slice(0, 70)) + '</a></p>' : '') +
      '<div class="vd-knoppen">' + knoppen + '</div></article>';
  };
  const blokJij = '<section class="vd-blok"><h2>Alleen jij · ' + vragen.length + '</h2>' +
    (top.length ? top.map(vraagHtml).join('') + (vragen.length > 3 ? '<p><a href="/dashboard?regieview=beslis">Nog ' + (vragen.length - 3) + ' andere vragen, één voor één</a></p>' : '')
      : '<p>Niets wacht op jou. Het werk loopt door.</p>') + '</section>';

  // 2. Geld
  let blokGeld = '';
  if (munt0) {
    const t = munt0.totaal || {}, v = (munt0.dagen || [])[0] || {};
    const verdieners = (munt0.projecten || []).filter(p => p.opbrengst > 0).sort((a, b) => b.opbrengst - a.opbrengst).slice(0, 3);
    const kosters = (munt0.projecten || []).filter(p => p.kosten > 0 && !(p.opbrengst > 0)).sort((a, b) => b.kosten - a.kosten).slice(0, 3);
    blokGeld = '<section class="vd-blok"><h2>Geld · 7 dagen</h2>' +
      '<div class="vd-cijfers"><p><span>Opbrengst</span><strong>' + geld(t.opbrengst, munt0.munt) + '</strong></p><p><span>Kosten</span><strong>' + geld(t.kosten, munt0.munt) + '</strong></p><p><span>Saldo</span><strong>' + geld(t.saldo, munt0.munt) + '</strong></p></div>' +
      '<p>Vandaag tot nu: ' + geld(v.opbrengst, munt0.munt) + ' opbrengst, ' + geld(v.kosten, munt0.munt) + ' kosten.</p>' +
      (verdieners.length ? '<p><strong>Verdient</strong> ' + verdieners.map(p => esc(p.naam) + ' ' + geld(p.opbrengst, munt0.munt)).join(' · ') + '</p>' : '') +
      (kosters.length ? '<p><strong>Kost zonder opbrengst</strong> ' + kosters.map(p => esc(p.naam) + ' ' + geld(p.kosten, munt0.munt)).join(' · ') + '</p>' : '') +
      ((s.geld || []).length > 1 ? '<p>Bedragen in andere munten staan bij het project.</p>' : '') + '</section>';
  }

  // 3. Loopt achter: einddatum binnen 7 dagen en doel niet gehaald, of al voorbij
  const projectRijen = rijen.filter(r => r.rol !== 'facilitair');
  const achter = projectRijen.map(r => {
    const d = dagenTot(r.doel && r.doel.datum), st = stand(r);
    if (d == null || d > 7) return null;
    const gehaald = st.gemeten && st.deel != null && (r.doel.richting === 'omlaag' ? st.deel <= 1 : st.deel >= 1);
    return gehaald ? null : { r, d, st };
  }).filter(Boolean).sort((a, b) => a.d - b.d);
  const blokAchter = achter.length ? '<section class="vd-blok"><h2>Loopt achter · ' + achter.length + '</h2>' + achter.map(({ r, d, st }) =>
    '<button type="button" class="vd-rij" data-doelo-project="' + esc(r.id) + '"><span class="vd-naam">' + esc(r.naam) + '</span><span class="vd-stand">' + esc(st.tekst) + '</span><span class="vd-datum">' +
    (d < 0 ? 'deadline voorbij' : d === 0 ? 'vandaag' : d === 1 ? 'morgen' : 'nog ' + d + ' dagen') + '</span></button>').join('') + '</section>' : '';

  // 4. Alle projecten, omzet eerst, daarna deadline
  const rij = r => {
    const st = stand(r), g = geldPer[r.id], nxt = volgende(r);
    return '<button type="button" class="vd-rij" data-doelo-project="' + esc(r.id) + '"><span class="vd-naam">' + esc(r.naam) + '</span>' +
      '<span class="vd-stand">' + esc(st.tekst) + (r.doel && r.doel.datum ? ' · ' + esc(datum(r.doel.datum)) : '') + '</span>' +
      (g && (g.opbrengst > 0 || g.kosten > 0) ? '<span class="vd-geld">7 dagen: ' + geld(g.opbrengst, g.munt) + ' in, ' + geld(g.kosten, g.munt) + ' uit</span>' : '') +
      (nxt ? '<span class="vd-volgende">Nu: ' + esc(nxt) + '</span>' : '') + '</button>';
  };
  const sorteer = (a, b) => ((geldPer[b.id] && geldPer[b.id].opbrengst) || 0) - ((geldPer[a.id] && geldPer[a.id].opbrengst) || 0) ||
    ((datumMs(a.doel && a.doel.datum) ?? Infinity) - (datumMs(b.doel && b.doel.datum) ?? Infinity));
  const blokProjecten = '<section class="vd-blok"><h2>Projecten · ' + projectRijen.length + '</h2><p>Op omzet, daarna deadline. Tik voor het project.</p>' + projectRijen.slice().sort(sorteer).map(rij).join('') + '</section>';
  const fac = rijen.filter(r => r.rol === 'facilitair');
  // Facilitair compleet (CLAUDE.md 29 nov): ook DemandRadar, ZICHT, sociale distributie/Zernio en de leerlus staan erbij.
  const diensten = (s.facilitaireDiensten || []).map(x => '<p class="vd-dienst">' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener"><strong>' + esc(x.naam) + '</strong></a>' : '<strong>' + esc(x.naam) + '</strong>') + ' · ' + esc(x.bijdrage) + '</p>').join('');
  const nFac = fac.length + (s.facilitaireDiensten || []).length;
  const blokFac = nFac ? '<details class="vd-blok"><summary><strong>Facilitair · ' + nFac + '</strong></summary>' + fac.map(rij).join('') + diensten + '</details>' : '';

  // 4b. Jouw invloed (Henkjan 1 dec 2026: "Zorg ook dat mijn gedrag wordt geleerd en of ik een positieve invloed heb maak daar een Ono voor").
  // Vergelijkt gemeten OnO's waar Henkjan ingreep (Nu eerst, pauze, niet doen, commentaar) met OnO's zonder ingreep. Onder 5 per groep: te weinig gemeten.
  const alleOno = rijen.flatMap(r => ((r.output && r.output.inzet) || []));
  const ingegrepen = x => !!(x.sturing && x.sturing.door === 'Henkjan') || (x.reacties || []).some(r => r && r.tekst);
  const gemetenX = x => Number.isFinite(x.evaluatie && x.evaluatie.waarde) || ['raak', 'mis'].includes(x.bronOordeel && x.bronOordeel.uitslag);
  const raak = x => (x.bronOordeel && x.bronOordeel.uitslag === 'raak') || (Number.isFinite(x.evaluatie && x.evaluatie.waarde) && Number.isFinite(x.verwachting && x.verwachting.waarde) && x.evaluatie.waarde >= x.verwachting.waarde);
  const groep = f => { const g = alleOno.filter(x => f(x) && gemetenX(x)); return { n: g.length, raak: g.filter(raak).length }; };
  const met = groep(ingegrepen), zonder = groep(x => !ingegrepen(x)), aantalIngrepen = alleOno.filter(ingegrepen).length;
  const pctTekst = g => g.n >= 5 ? Math.round(g.raak / g.n * 100) + '% raak (' + g.raak + ' van ' + g.n + ')' : 'te weinig gemeten (' + g.n + ' van minstens 5)';
  const blokInvloed = '<section class="vd-blok"><h2>Jouw invloed</h2><p>Je stuurde ' + getal(aantalIngrepen) + ' OnO\'s bij.</p>' +
    '<p><strong>Met jouw ingreep</strong> ' + esc(pctTekst(met)) + '</p><p><strong>Zonder jouw ingreep</strong> ' + esc(pctTekst(zonder)) + '</p>' +
    (met.n >= 5 && zonder.n >= 5 ? '<p>' + (met.raak / met.n > zonder.raak / zonder.n ? 'Je ingrepen helpen: ' : 'Je ingrepen helpen nog niet aantoonbaar: ') + Math.round((met.raak / met.n - zonder.raak / zonder.n) * 100) + ' procentpunt verschil.</p>' : '') + '</section>';

  // 5. Werk en leren in één regel
  const w = s.werk || {}, c = (s.sturing && s.sturing.onoProces && s.sturing.onoProces.cijfers) || null, sv = (s.sturing && s.sturing.samenvatting) || {};
  const blokWerk = '<section class="vd-blok"><h2>Werk</h2><p>' + getal(w.bezig || 0) + ' bezig, ' + getal(w.wacht || 0) + ' in de wachtrij bij de uitvoerders.</p>' +
    (sv.outputGemaakt != null ? '<p>' + getal(sv.outputGemaakt) + ' outputs gemaakt, ' + getal(sv.outputBeoordeeld || 0) + ' nagemeten' + (c ? ', ' + getal(c.toetsVerlopen || 0) + ' nametingen te laat, ' + getal(c.metLes || 0) + ' lessen vastgelegd' : '') + '.</p>' : '') +
    '<p><a href="/api/mm/dashboard?vorm=onoprotocol">Zo werken we: de zes OnO-regels</a></p></section>';

  const dag = new Date(nuMs).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Curacao' });
  return '<div class="vandaag" data-dag="' + dagStr + '"><h1>Vandaag · ' + esc(dag) + '</h1>' + blokJij + blokAchter + blokGeld + blokProjecten + blokFac + blokInvloed + blokWerk + '</div>';
}

export const VANDAAG_CSS = '.vandaag h1{margin:8px 0 16px}.vd-blok{border:1px solid #000;border-radius:16px;padding:16px;margin:0 0 16px}.vd-blok h2{margin:0 0 12px}.vd-blok summary{cursor:pointer}'
  + '.vd-vraag{border-top:1px solid #000;padding:12px 0}.vd-vraag:first-of-type{border-top:0;padding-top:0}.vd-vraag p{margin:0 0 8px}.vd-knoppen{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;max-width:520px}.vd-knoppen>*{width:100%;margin:0;box-sizing:border-box}.vd-knoppen a{text-decoration:none}'
  + '.vd-cijfers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 8px}.vd-cijfers p{margin:0;display:flex;flex-direction:column}.vd-cijfers strong{font-weight:700}'
  + '.vd-rij{display:flex;flex-direction:column;align-items:flex-start;width:100%;text-align:left;background:#fff;color:#000;border:0;border-top:1px solid #000;padding:12px 0;cursor:pointer;font:inherit}.vd-blok h2+.vd-rij,.vd-blok p+.vd-rij,.vd-blok summary+.vd-rij{border-top:0}'
  + '.vd-naam{font-weight:700}.vd-rij span{display:block}';
