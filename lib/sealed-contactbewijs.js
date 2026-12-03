// Contactbewijs per intake-gesprek (taak 5gznwf, output q6xjid, 3 dec 2026).
// Elk bewaard MyWay-gesprek (gw:k:<id>) krijgt één regel: reageerde er een tweede kant, en reageerde de eigenaar terug?
// Alleen bewijs uit opgeslagen signalen telt: een reactie in gw:reacties en de velden in gw:dialoog:v1:<dag>.
// Starts, kliks en geopende uitnodigingen zijn geen contact; een agentreactie is geen mens; bekeken is geen antwoord.
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const EIGEN = ['eigenaar_resultaat', 'eigenaar_regie', 'live_bericht_eigenaar', 'deel_aantal_past', 'deel_tijd_past'];
const VELDEN = ['reactie', 'bekeken', 'live_beiden_ja', 'live_bericht_respondent', 'respondent_resultaat', 'respondent_regie', ...EIGEN];

export const STANDEN = {
  tweezijdig: 'Beide kanten reageerden',
  tweede_kant: 'Tweede kant reageerde, eigenaar nog niet terug',
  alleen_agent: 'Alleen een agent reageerde',
  geen_reactie: 'Nog geen reactie van een tweede kant',
};

// Pure classificatie, los te testen. reacties: [{id,at,actor,kanaal}], sig: {<reactie-id>: {<veld>: waarde}}, weging: bool.
export function classificeer(rec, reacties, sig = {}, weging = false) {
  const mens = reacties.filter(r => r.actor === 'persoon' || r.actor === 'bedrijf');
  const bewijs = mens.map(r => {
    const s = sig[r.id] || {};
    const eigen = EIGEN.filter(v => s[v] && (v.startsWith('deel_') || v.startsWith('live_') || ['ja', 'deels', 'nee'].includes(s[v])));
    return { reactie: r.id.slice(0, 6), at: r.at, wie: r.actor, kanaal: r.kanaal || 'chat', bekeken: !!s.bekeken, eigenaarTerug: eigen, livechatBeiden: !!(s.live_bericht_eigenaar && s.live_bericht_respondent) };
  });
  const terug = bewijs.filter(b => b.eigenaarTerug.length);
  const stand = terug.length ? 'tweezijdig' : mens.length ? 'tweede_kant' : reacties.length ? 'alleen_agent' : 'geen_reactie';
  return {
    id: rec.id, at: rec.at, status: rec.status || '', richting: rec.kaart?.richting || '', titel: String(rec.kaart?.titel || rec.kaart?.soort || '').slice(0, 90),
    stand, tekst: STANDEN[stand], reacties: reacties.length, mensen: mens.length, agents: reacties.length - mens.length,
    tweezijdig: terug.length, weging: !!weging, bewijs,
  };
}

async function signalen(kv, rec, reacties) {
  const uit = {};
  const perDag = new Map();
  for (const r of reacties) if (r.dialoog && /^\d{4}-\d{2}-\d{2}/.test(r.at || '')) {
    const k = (rec.proef ? 'gw:proef:dialoog:v1:' : 'gw:dialoog:v1:') + r.at.slice(0, 10);
    if (!perDag.has(k)) perDag.set(k, []);
    perDag.get(k).push(r.id);
  }
  for (const [key, ids] of perDag) {
    const velden = ids.flatMap(id => VELDEN.map(v => id + '|' + v));
    const w = await kv.raw(['HMGET', key, ...velden]).catch(() => null) || [];
    velden.forEach((v, i) => { if (w[i] == null) return; const [id, veld] = v.split('|'); (uit[id] ||= {})[veld] = w[i]; });
  }
  return uit;
}

// Register van de laatste gesprekken binnen <dagen>. Proefkaarten tellen niet mee (staan ook niet in gw:lijst).
export async function contactRegister(kv, { dagen = 14, max = 300 } = {}) {
  const ids = await kv.raw(['LRANGE', 'gw:lijst', 0, max - 1]).catch(() => []) || [];
  const recs = ids.length ? await kv.mget(...ids.map(i => 'gw:k:' + i)) : [];
  const grens = Date.now() - dagen * 864e5;
  const rijen = [];
  for (const rec of recs) {
    if (!rec || rec.proef || !(Date.parse(rec.at) >= grens)) continue;
    const reacties = await kv.get('gw:reacties:' + rec.id).catch(() => []) || [];
    const sig = reacties.length ? await signalen(kv, rec, reacties) : {};
    const weging = reacties.length ? !!(await kv.get('gw:weging:' + rec.id).catch(() => null)) : false;
    rijen.push(classificeer(rec, reacties, sig, weging));
  }
  const telling = Object.fromEntries(Object.keys(STANDEN).map(k => [k, rijen.filter(r => r.stand === k).length]));
  return {
    gemeten: new Date().toISOString(), dagen, gesprekken: rijen.length, telling,
    uniekeTweezijdigeContacten: rijen.reduce((n, r) => n + r.tweezijdig, 0),
    reactiesVanMensen: rijen.reduce((n, r) => n + r.mensen, 0),
    definitie: 'Tweezijdig = een persoon of bedrijf reageerde op de kaart en de eigenaar reageerde daarop terug (beoordeling, livechatbericht of voorstel aangenomen). Bekeken, starts, kliks en agentreacties tellen niet. Gesprekken die niet als kaart zijn bewaard hebben geen tweede kant en staan apart in de chattellingen.',
    rijen,
  };
}

export function contactTekst(c) {
  const t = c.telling;
  return 'MyWay contactbewijs, laatste ' + c.dagen + ' dagen (' + c.gemeten.slice(0, 16).replace('T', ' ') + ' UTC): ' + c.gesprekken + ' bewaarde gesprekken; ' +
    t.tweezijdig + ' tweezijdig, ' + t.tweede_kant + ' alleen tweede kant, ' + t.alleen_agent + ' alleen agent, ' + t.geen_reactie + ' zonder reactie. Unieke tweezijdige contacten: ' + c.uniekeTweezijdigeContacten + '; reacties van mensen: ' + c.reactiesVanMensen + '.';
}

export function contactHtml(c) {
  const dag = s => { const d = new Date(s); return isNaN(d) ? '' : d.toISOString().slice(0, 16).replace('T', ' '); };
  const rij = r => '<tr><td>' + esc(dag(r.at)) + '</td><td>' + esc(r.titel || '(zonder titel)') + '</td><td>' + esc(r.status) + '</td><td><strong>' + esc(r.tekst) + '</strong>' +
    (r.bewijs.length ? '<br>' + r.bewijs.map(b => esc((b.wie === 'bedrijf' ? 'Bedrijf' : 'Persoon') + ' via ' + b.kanaal + ' op ' + dag(b.at) + (b.eigenaarTerug.length ? ', eigenaar terug (' + b.eigenaarTerug.map(v => v.replace(/_/g, ' ')).join(', ') + ')' : b.bekeken ? ', eigenaar bekeek, nog geen antwoord' : ', eigenaar nog niet gezien'))).join('<br>') : r.agents ? '<br>' + r.agents + ' agentreactie(s), geen mens' : '') + '</td></tr>';
  return '<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>MyWay · Contactbewijs</title>' +
    '<style>body{max-width:56rem;margin:auto;padding:24px 18px;font:16px/1.5 system-ui;color:#000;background:#fff}table{width:100%;border-collapse:collapse}td,th{text-align:left;vertical-align:top;border-top:1px solid #000;padding:8px 6px}dl{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;border:1px solid #000;padding:12px}dt{font-weight:700}</style>' +
    '<h1>Contactbewijs per gesprek</h1><p>Laatste ' + c.dagen + ' dagen, gemeten ' + esc(dag(c.gemeten)) + ' UTC.</p>' +
    '<dl><dt>Unieke tweezijdige contacten</dt><dd>' + c.uniekeTweezijdigeContacten + '</dd><dt>Reacties van mensen</dt><dd>' + c.reactiesVanMensen + '</dd><dt>Bewaarde gesprekken</dt><dd>' + c.gesprekken + '</dd>' +
    Object.entries(STANDEN).map(([k, v]) => '<dt>' + esc(v) + '</dt><dd>' + c.telling[k] + '</dd>').join('') + '</dl>' +
    '<p>' + esc(c.definitie) + '</p>' +
    (c.rijen.length ? '<table><thead><tr><th>Bewaard</th><th>Gesprek</th><th>Kaart</th><th>Bewijs</th></tr></thead><tbody>' + c.rijen.map(rij).join('') + '</tbody></table>' : '<p><strong>Geen bewaarde gesprekken in deze periode.</strong></p>');
}
