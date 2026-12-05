// INTAKE-POORT (Henkjan 4 dec 2026: "En als ik bijv van een complex project als today in naar hnkjn.me ga voor operationeel dan moet
// hnkjn.me afdwingen dat het er goed in komt te staan", daarna "Ja"). Een project staat pas goed als het vier dingen heeft:
// een doel (getal, eenheid, datum), een meting van deze week, een overdracht, en minstens één complete actie in de hefboomrij.
// Mist er iets, dan krijgt het project één intaketaak per 24 uur (opruimRonde, elk uur) en de Stand toont één regel wat ontbreekt.
export const INTAKE = 'mm:intake:';

function onderdelen(p) { return new Set([p?.id, ...((p?.onderdelen || []).map(o => o.id))].filter(Boolean)); }

// Een expliciet gemeld meetgat met lopend herstel telt alleen voor intake, nooit als numerieke outcome.
function onbekendMetHerstel(r, md, nu) {
  const m = r.nu || {}, reden = String(m.reden || m.label || '').trim();
  if (m.waarde !== null || m.kwaliteit !== 'onbekend' || !String(m.bron || '').trim() || reden.length < 15 || !(nu - md < 7 * 864e5 && md - nu < 864e5)) return false;
  return (r.output?.inzet || []).some(a => {
    if (!a.taakId || a.afgedaan || a.pauze || a.taakGestopt || a.evaluatie || ['opruimen', 'stoppen', 'pauzeren', 'niet-doen'].includes(a.sturing?.wens)) return false;
    const titel = String(a.titel || '');
    if (!/herstel.*(meet|tel|tracking|attribut)|(?:meet|tel|tracking|attribut).*herstel|tel alleen|(?:meet|tel|tracking|attribut).*(schoon|corrigeer|repar|valideer)|(?:repareer|corrigeer|valideer|schoon).*?(meet|tel|tracking|attribut)/i.test(titel)) return false;
    const toets = Date.parse(a.volgorde?.toets || a.verwachting?.meetmoment || '');
    if (Number.isFinite(toets) && toets <= nu) return false;
    return ['bezig', 'gestart', 'in-uitvoering'].includes(a.status) || (a.status === 'geregistreerd' && a.volgorde?.lijst === 'evaluatie' && Number.isFinite(toets));
  });
}

export function intakeTekort(r, p, hef, nu = Date.now()) {
  if (!r || r.id === 'dashboard' || p?.archief || p?.pauze) return [];
  const mis = [], d = r.doel || {};
  if (d.waarde == null || !d.eenheid || !d.datum) mis.push('een doel met getal, eenheid en datum');
  const md = r.nu?.datum ? Date.parse(r.nu.datum + 'T23:59:59-04:00') : NaN;
  if ((r.nu?.waarde == null && !onbekendMetHerstel(r, md, nu)) || !(nu - md < 7 * 864e5 && md - nu < 864e5)) mis.push('een meting van deze week');
  if (!(p?.overdracht || []).length) mis.push('een overdracht');
  if (!(typeof p?.inputmaat === 'string' ? p.inputmaat : p?.inputmaat?.tekst)) mis.push('een inputmaat'); // Henkjan 4 dec 2026 "Bouw nu" (lib/uitkomst.js): één getal dat wij zelf bewegen en dat meebeweegt met het doel
  const ids = onderdelen(p?.id ? p : { id: r.id });
  if (!(hef?.rij || []).some(i => ids.has(i.project) && !i.stopt)) mis.push('een complete actie');
  return mis;
}

// Alleen echte projecten: geen facilitaire diensten (Clickmind, Distributie, Omzet) en geen onderdelen van Regie (Kosten, Administratie, ...)
const GEEN_INTAKE = ['dashboard', 'kosten', 'adsfair', 'henri', 'administratie', 'clickmind', 'campagnes', 'mailmind', 'video', 'distributie', 'omzet']; // Regie (executive.js REGIE) en de facilitaire diensten
export function intakeAlles(stand, nu = Date.now()) {
  const proj = new Map((stand?.projecten || []).map(p => [p.id, p])), regie = new Set([...GEEN_INTAKE, ...((proj.get('dashboard')?.onderdelen) || []).map(o => o.id)]), uit = {};
  for (const r of stand?.sturing?.rijen || []) {
    const p = proj.get(r.id); if (!p || r.rol === 'facilitair' || p.rol === 'facilitair' || regie.has(r.id)) continue;
    const mis = intakeTekort(r, p, stand?.hefboom, nu); if (mis.length) uit[r.id] = { r, mis };
  }
  return uit;
}

const lijst = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1];
export const intakeZin = mis => mis.length ? 'Staat nog niet goed in hnkjn.me: ' + lijst(mis) + (mis.length > 1 ? ' ontbreken.' : ' ontbreekt.') : '';

export function intakeOpdracht(r, mis, host) {
  const stap = {
    'een doel met getal, eenheid en datum': 'Doel: stel één doel voor (getal, eenheid, datum, met het getal van nu) als vraag aan Henkjan; alleen hij zet het.',
    'een meting van deze week': 'Meting: zorg dat het getal zichzelf telt uit de bron en zet de meting van vandaag met de datum erbij (zet meting). Onbekend blijft onbekend, nooit 0.',
    'een overdracht': 'Overdracht: één levende link met stand, toegang, regels en open punten (zet project overdracht).',
    'een inputmaat': 'Inputmaat: kies één getal dat wij zelf bewegen en dat aantoonbaar meebeweegt met het doel (bv. echte bezoekers op productpagina\'s per dag, uit Clickmind). Zet het met ?zet={"project":"<id>","inputmaat":"<getal in gewone taal>"}. Zonder bewijs dat het meebeweegt: kies het getal dat het dichtst bij het doel zit.',
    'een complete actie': 'Actie: minstens één complete actie (titel in gewone taal, voorspelling van minstens 1 hele eenheid met meetdatum, en de les uit eerdere acties met bron).',
  };
  return 'Intake (NoNo, meteen doen, geen OnO): project ' + (r.naam || r.id) + ' staat nog niet goed in hnkjn.me. Ontbreekt: ' + lijst(mis) + '. ' +
    mis.map(m => stap[m]).filter(Boolean).join(' ') +
    ' Lees eerst ' + host + '/api/mm/dashboard?vorm=bij&project=' + r.id + ' en wat er al is; maak niets dubbel. Meld klaar met wat je zette. Henkjan 4 dec 2026: "dan moet hnkjn.me afdwingen dat het er goed in komt te staan".';
}

// Elk uur vanuit opruimRonde: één intaketaak per project per 24 uur, zolang er iets ontbreekt en er niet al een loopt.
export async function intakeRonde(kv, stand, { nu = Date.now(), droog = false, host = '' } = {}) {
  const T = await import('./taken.js'), uit = [], nodig = intakeAlles(stand, nu);
  // self-cleaning: een open intaketaak voor een project dat geen intake (meer) nodig heeft, sluit vanzelf
  if (!droog) for (const p of stand?.projecten || []) { if (nodig[p.id]) continue; const v = await Promise.resolve(kv.get(INTAKE + p.id)).catch(() => null); if (!v?.taak) continue;
    const t = JSON.parse(await kv.raw(['HGET', 'mm:dash:taken', v.taak]).catch(() => 'null') || 'null'); if (t && ['wacht', 'later', 'jij'].includes(t.status)) { t.status = 'klaar'; t.klaarVia = 'intake'; t.reden = 'Intake niet (meer) nodig: project staat goed of is geen echt project'; t.klaarT = new Date(nu).toISOString(); await kv.raw(['HSET', 'mm:dash:taken', t.id, JSON.stringify(t)]); uit.push({ project: p.id, mis: [], taak: t.id, gebeurt: 'intake gesloten' }); }
    await Promise.resolve(kv.del([INTAKE + p.id])).catch(() => null); }
  for (const { r, mis } of Object.values(nodig)) {
    const vorige = await Promise.resolve(kv.get(INTAKE + r.id)).catch(() => null);
    if (vorige && nu - Date.parse(vorige.t || 0) < 864e5) { uit.push({ project: r.id, mis, taak: vorige.taak, gebeurt: 'loopt al' }); continue; }
    if (droog) { uit.push({ project: r.id, mis, gebeurt: 'droog' }); continue; }
    const t = await T.zetTaken(kv, { taak: { tekst: intakeOpdracht(r, mis, host), project: r.id } }, 'intake', nu, { snel: true }).catch(e => ({ ok: false, fout: String(e?.message || e) }));
    if (t?.ok && t.taak) await kv.set(INTAKE + r.id, { t: new Date(nu).toISOString(), taak: t.taak, mis }).catch(() => null);
    uit.push({ project: r.id, mis, taak: t?.taak || '', gebeurt: t?.ok ? 'taak gemaakt' : 'lukte niet' });
  }
  return uit;
}
