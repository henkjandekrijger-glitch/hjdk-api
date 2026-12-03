// Shared pointers into the existing learning journal; no second copy of project evidence.
import { leerContext, leerUrl } from './doelo-geheugen.js';

export const ONO_LEERINDEX = 'mm:doelo:leren:ono-index:v1';
export const ONO_LEERGRENZEN = Object.freeze({ verwijzingen: 256, dagen: 90, lessen: 3 });
const projectOk = x => typeof x === 'string' && /^[a-z][a-z0-9-]{0,29}$/.test(x);
const idOk = x => typeof x === 'string' && /^[a-f0-9]{24}$/.test(x);
const voorspellingOk = x => typeof x === 'string' && /^[a-f0-9]{20}$/.test(x);
const refOk = x => typeof x === 'string' && /^(?:plan:\d{4}-\d{2}-\d{2}:[a-z0-9-]{2,48}|output:[a-z0-9]{4,16})$/.test(x);
const dagVan = now => new Date(now - 4 * 3600000).toISOString().slice(0, 10);
const parse = x => typeof x === 'string' ? JSON.parse(x) : x;
const finite = x => typeof x === 'number' && Number.isFinite(x);
const onderwerpen = {
  betalen: /betaal|betaling|checkout|afreken|bestelling|aankoop|verkoop/i,
  attributie: /attribut|toereken|bronketen|cohort/i,
  meting: /meting|meetdekking|noemer|teller|registratie|tracking|onbekend/i,
  advertenties: /advertentie|campagne|paid|bod|zoekwoord|propeller/i,
  mail: /\bmail\b|mailopen|inbox|bounce|onderwerpregel|bezorgd/i,
  inhoud: /artikel|redactie|content|dossier|video|publicatie/i,
  inschrijving: /inschrij|abonnee|opt.in|bevestig.*adres/i,
  distributie: /distributie|kanaal|social|pinterest|verkeer/i,
  prijs: /prijs|tarief|korting/i,
  contact: /contact|ontvanger|gesprek|wederzijds|reactie|antwoord/i,
  capaciteit: /capaciteit|wachtrij|uitvoerder|levering|afhankelijk/i,
  zoeken: /organisch|zoekverkeer|zoekmachine|indexering|\bseo\b/i,
  retentie: /retentie|terugkeer|uitschrij|churn|behoud/i,
  kosten: /kosten|budget|winst|royalty|dollar/i,
  voorspellen: /voorspel|raming|verwachting|prognose|forecast/i,
  ux: /\bux\b|knop|pill|formulier|dialoog|scherm/i
};
function tagsVoor(tekst) {
  return Object.entries(onderwerpen).filter(([, re]) => re.test(tekst)).map(([tag]) => tag);
}
function indexItem(project, dag, feit) {
  const c = feit?.context;
  if (feit?.soort !== 'oordeel' || typeof c?.les !== 'string' || !c.les.trim() || !leerUrl(c.bron) || !Number.isFinite(Date.parse(c.gezien))) return null;
  return { project, dag, id: feit.id, ...(voorspellingOk(c.voorspelling) && refOk(c.ref) ? { ref: c.ref, voorspelling: c.voorspelling } : {}), tags: tagsVoor([c.les, c.reden, c.eenheid].join(' ')) };
}

// Call only after bewaarLeerfeit('oordeel') succeeded. The source record is checked before indexing.
export async function indexeerOnOLes(kv, { project, leeropslag, dag } = {}, now = Date.now()) {
  if (!projectOk(project) || !leeropslag?.ok || !idOk(leeropslag.id) || leeropslag.samengevat || !Number.isFinite(now)) return { ok: false, fout: 'Geen opgeslagen OnO-nameting om te delen.' };
  dag = dag || dagVan(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dag)) return { ok: false, fout: 'Geldige dag vereist.' };
  try {
    const feit = parse(await kv.raw(['HGET', 'mm:doelo:leren:v1:' + project + ':' + dag, leeropslag.id]));
    if (feit?.id !== leeropslag.id || feit.project !== project) return { ok: false, fout: 'De oorspronkelijke nameting is niet teruggelezen.' };
    const pointer = indexItem(project, dag, feit);
    if (!pointer) return { ok: false, fout: 'Een les vereist een echte nameting met bron en waarnemingstijd.' };
    await kv.raw(['ZADD', ONO_LEERINDEX, Date.parse(feit.t), JSON.stringify(pointer)]);
    await kv.raw(['ZREMRANGEBYSCORE', ONO_LEERINDEX, '-inf', now - ONO_LEERGRENZEN.dagen * 86400000]);
    await kv.raw(['ZREMRANGEBYRANK', ONO_LEERINDEX, 0, -(ONO_LEERGRENZEN.verwijzingen + 1)]);
    await kv.raw(['EXPIRE', ONO_LEERINDEX, ONO_LEERGRENZEN.dagen * 86400]);
    return { ok: true, id: feit.id, bronproject: project, opslag: 'Verwijzing naar bestaande nameting; geen bewezen overdracht.' };
  } catch {
    return { ok: false, fout: 'Gedeelde lesindex niet opgeslagen; de oorspronkelijke projectnameting blijft leidend.' };
  }
}

// Henkjan 2 dec 2026: "Zorg dat ze echt lerend op basis van geleerde v andere ONOS zijn": naast de nameting-lessen ook elke gemeten uitslag (raak of mis)
// van eerdere acties uit alle projecten, op onderwerp, met het voor/na-getal. Raak en mis allebei, zodat een voorstel ook weet wat niet werkte.
async function gemetenUitslagen(kv, project, target, n = 4) {
  const [{ oordeelVan, leesAds }, { geldReeks }] = await Promise.all([import('./output.js'), import('./dashgeld.js')]); const ads = await leesAds(kv);
  const reeks = await geldReeks(kv).catch(() => ({})), keys = [];
  { const { outKeys } = await import('./output.js'); keys.push(...(await outKeys(kv))); } // alle projecten, niet alleen wat SCAN toevallig vond
  const uit = [];
  for (const key of keys) {
    const pid = String(key).slice('mm:dash:out:'.length), l = (await kv.get(key).catch(() => null)) || [];
    for (const it of l.slice(0, 120)) {
      if (!it.intentie || it.weg) continue;
      const o = oordeelVan(it, reeks[pid] || {}, {}, new Date().toISOString().slice(0, 10), pid === 'kdp' ? ads : null);
      if (!['raak', 'mis'].includes(o.uitslag)) continue;
      const tags = tagsVoor([it.wat, it.intentie].join(' ')), overlap = target.filter(t => tags.includes(t));
      if (!overlap.length) continue;
      const lt = o.les || (o.uitslag === 'raak' ? 'bevestigd' : 'weerlegd');
      uit.push({ bronproject: pid, output: it.id, wat: String(it.wat).slice(0, 200), uitslag: o.uitslag, waarom: String(o.waarom || '').slice(0, 200), dag: it.dag, ...(it.les?.tekst ? { toegepasteLes: String(it.les.tekst).slice(0, 200), lesToets: lt, ...(o.lesWaarom ? { lesWaarom: String(o.lesWaarom).slice(0, 200) } : {}) } : {}), score: overlap.length * 10 + (pid === project ? 2 : 0) + (o.uitslag === 'raak' ? 1 : 0), overeenkomst: overlap });
    }
  }
  const gekozen = uit.sort((a, b) => b.score - a.score || String(b.dag).localeCompare(String(a.dag)));
  // altijd ook tegenbewijs: minstens één mis als die er is
  const raak = gekozen.filter(x => x.uitslag === 'raak').slice(0, n - 1), mis = gekozen.filter(x => x.uitslag === 'mis').slice(0, Math.max(1, n - raak.length));
  return [...raak, ...mis].slice(0, n).map(({ score, ...x }) => x);
}

export async function leesOnOLessen(kv, { project, onderwerp = '' } = {}, now = Date.now()) {
  if (!projectOk(project) || typeof onderwerp !== 'string' || !Number.isFinite(now)) return { ok: false, fout: 'Project en concrete actie vereist.' };
  const target = tagsVoor(onderwerp.slice(0, 1200));
  const uitvoering = await (async () => { const B = await import('./bezig.js'); const st = await kv.get(B.UITVOERLESSEN); return st?.lessen ? { t: st.t, lessen: st.lessen.map(x => ({ soort: x.soort, n: x.n, wat: x.wat, regel: x.regel })), passend: B.uitvoerRisico(st, onderwerp) } : null; })().catch(() => null);
  if (!target.length) return { ok: true, project, lessen: [], ...(uitvoering ? { uitvoering } : {}), reden: 'Geen vergelijkbare context vastgesteld; geen willekeurige les overnemen.' };
  try {
    const pointers = await kv.raw(['ZREVRANGE', ONO_LEERINDEX, 0, ONO_LEERGRENZEN.verwijzingen - 1]);
    const latest = new Set();
    const candidates = (Array.isArray(pointers) ? pointers : []).map((raw, order) => {
      try {
        const p = parse(raw);
        if (!projectOk(p.project) || !idOk(p.id) || !/^\d{4}-\d{2}-\d{2}$/.test(p.dag) || Date.parse(p.dag + 'T00:00:00-04:00') < now - ONO_LEERGRENZEN.dagen * 86400000) return null;
        // The index is newest first. Resolve revisions BEFORE relevance ranking: a later
        // correction cannot revive an older positive finding because its wording matches better.
        const trial = voorspellingOk(p.voorspelling) && refOk(p.ref) ? [p.project, p.ref, p.voorspelling].join('|') : [p.project, p.id].join('|');
        if (latest.has(trial)) return null;
        latest.add(trial);
        const overlap = target.filter(t => p.tags?.includes(t));
        if (!overlap.length) return null;
        return { ...p, score: overlap.length * 10 + (p.project === project ? 1 : 0), order, overlap };
      } catch { return null; }
    }).filter(Boolean).sort((a, b) => b.score - a.score || a.order - b.order);
    const lessons = [], seen = new Set();
    // At most six source reads; missing/expired journal entries are never reconstructed.
    for (const p of candidates.slice(0, ONO_LEERGRENZEN.lessen * 2)) {
      const feit = parse(await kv.raw(['HGET', 'mm:doelo:leren:v1:' + p.project + ':' + p.dag, p.id]));
      if (!feit || feit.id !== p.id || feit.project !== p.project || !indexItem(p.project, p.dag, feit)) continue;
      const c = leerContext(feit.context), dedup = [p.project, c.ref, voorspellingOk(c.voorspelling) ? c.voorspelling : p.id].join('|');
      if (seen.has(dedup)) continue;
      seen.add(dedup);
      const measured = finite(c.waarde) && c.dekking === 'volledig' && ['direct', 'experiment'].includes(c.toerekening);
      lessons.push({
        id: p.id, bronproject: p.project, ref: c.ref || '', ...(voorspellingOk(c.voorspelling) ? { voorspelling: c.voorspelling } : {}), les: c.les, reden: c.reden || '',
        bron: leerUrl(c.bron), gezien: c.gezien, waarde: measured ? c.waarde : null,
        eenheid: c.eenheid || '', periode: c.periode || '', dekking: c.dekking || 'onbekend',
        toerekening: c.toerekening || 'onbekend', uitkomst: !measured ? 'onbekend' : c.waarde > 0 ? 'positief' : c.waarde < 0 ? 'negatief' : 'nul',
        voorspelfout: measured && finite(c.fout) ? c.fout : null,
        overdracht: p.project === project ? 'Eigen waarneming; toepassing op nieuw werk opnieuw toetsen.' : 'Hypothese voor dit project; nog geen bewezen overdracht.',
        overeenkomst: p.overlap
      });
      if (lessons.length >= ONO_LEERGRENZEN.lessen) break;
    }
    const uitslagen = await gemetenUitslagen(kv, project, target).catch(() => []);
    // Henkjan 3 dec 2026: "iedere nieuwe ONO moet profiteren van geleerde van alle ono s": ook waar acties in alle projecten vastliepen (uitvoering, lib/bezig.js)
    return { ok: true, project, lessen: lessons, uitslagen, ...(uitvoering ? { uitvoering } : {}), regel: 'Gebruik maximaal drie toepasselijke lessen; uitslagen zijn gemeten raak/mis van eerdere acties uit alle projecten (voor/na, geen bewezen oorzaak). Noem in het voorstel bij les.van het project/output-id. Uitvoering: plan de route vooraf op waar vergelijkbare acties vastliepen (browserstap als klus voor Claude in Chrome, toegang eerst, keuze in het voorstel). Bewaar tegenbewijs; nul en onbekend zijn geen succes. Toets overdracht op de eigen meetlat.' };
  } catch {
    return { ok: false, project, lessen: [], fout: 'Gedeelde lessen niet bereikbaar; geen leerwinst of lege bron claimen.' };
  }
}
