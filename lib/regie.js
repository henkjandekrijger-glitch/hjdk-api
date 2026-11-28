import { isGeparkeerd } from './executive-key.js';
// Centrale regie, 28 november 2026. Leest de bestaande stand; geen nieuwe cron, modelaanroep of wijziging aan mandaten.
const HOST = 'https://hjdk-api-henq.vercel.app';
const kort = (s, n = 220) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const tijd = t => { const n = Date.parse(String(t || '')); return Number.isFinite(n) ? n : null; };
const dagCur = ms => new Date(ms - 4 * 3600000).toISOString().slice(0, 10);
const deadline = v => {
  const d = v.uiterlijk || v.sluit || v.stilT;
  return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) ? tijd(d + 'T23:59:59-04:00') : tijd(d);
};

// Rangorde is uitlegbaar: echte deadline, toegang die werk vrijmaakt, daarna wachttijd. Geen verzonnen omzetverwachting.
export function beslisPrioriteit(v, d = {}) {
  const nu = tijd(d.gemaakt) ?? Date.now(), einde = deadline(v), project = v.project || v.id || '';
  const wacht = (d.taken?.taken || []).filter(x => x.project === project && x.status === 'wacht').length;
  const oud = tijd(v.vraagT || v.t), leeftijd = oud == null ? 0 : Math.min(72, Math.max(0, (nu - oud) / 3600000));
  const uren = einde == null ? null : (einde - nu) / 3600000;
  const haast = uren != null && uren <= 72;
  const score = (haast ? 10000 + Math.min(2000, Math.max(0, 72 - uren)) : 0)
    + (v.soort === 'handeling' ? 300 + Math.min(20, wacht) * 5 : 0) + leeftijd;
  return { score, reden: haast ? 'Deadline ' + new Date(einde).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
    : v.soort === 'handeling' ? 'Alleen jij kunt dit; dit project heeft ' + wacht + ' wachtende taken'
    : 'Wacht sinds ' + (oud == null ? 'onbekend' : new Date(oud).toISOString().slice(0, 16).replace('T', ' ') + ' UTC') };
}

export function regieData(d) {
  const nu = tijd(d.gemaakt) ?? Date.now(), vandaag = dagCur(nu), P = d.projecten || [], s = d.taken || {};
  const naam = Object.fromEntries(P.map(p => [p.id, p.naam]));
  const zichtbaar = x => !x.vanaf || x.vanaf <= vandaag;
  const vragen = (s.taken || []).filter(x => x.status === 'jij' && zichtbaar(x) && !isGeparkeerd(d.coach, { ...x, kind: 'taak', taak: x.id, vraag: x.vraag || x.tekst })).map(x => ({ ...x, vraag: x.vraag || x.tekst, project: x.project || '' }))
    .concat((d.wacht || []).filter(x => zichtbaar(x) && !isGeparkeerd(d.coach, { ...x, kind: 'chat', project: x.id, vraag: x.tekst })).map(x => ({ ...x, vraag: x.tekst, project: x.id })))
    .concat((d.vol?.camp?.regels || []).filter(g => !s.weg?.['regel|' + g.sleutel + '|' + g.sluit] && tijd(g.sluit) != null && tijd(g.sluit) - nu < 2 * 86400000)
      .map(g => ({ project: 'campagnes', soort: 'ja', sluit: g.sluit, vraag: 'Testregel ' + g.sleutel + ' sluit ' + g.sluit, advies: 'Verleng alleen na beoordeling van de werkelijke resultaten; zonder verlenging sluit de regel.' })))
    .concat((s.gewoon || []).filter(g => g.status === 'voorstel').map(g => ({ project: g.project || '', soort: 'ja', vraag: 'Voortaan zelf doen: ' + g.wat, t: g.voorstelT || g.t })));
  const beslissingen = vragen.map(v => ({ project: v.project, naam: naam[v.project] || v.project || 'Organisatie', vraag: kort(v.vraag),
    advies: kort(v.advies), toon: /^https:\/\//.test(v.toon || '') ? kort(v.toon, 350) : '', ...beslisPrioriteit(v, d) }))
    .sort((a, b) => b.score - a.score).slice(0, 3);
  const t = d.output?.tot || {}, beoordeeld = (t.raak || 0) + (t.mis || 0);
  return {
    gemaakt: d.gemaakt || new Date(nu).toISOString(), richting: 'Jij stuurt vanuit hnkjn.me; uitvoerders brengen vragen, voorbeelden en resultaten hier terug.',
    tellingen: { projecten: P.length, vragen: vragen.length, wacht: (s.taken || []).filter(x => x.status === 'wacht').length, bezig: (s.taken || []).filter(x => x.status === 'bezig').length },
    beslissingen,
    resultaten: { gemaakt: t.gemaakt || 0, beoordeeld, raak: t.raak || 0, mis: t.mis || 0, open: t.open || 0, zonderMeting: t.geenMeting || 0,
      uitleg: 'Oordelen over afzonderlijke wijzigingen zijn geen organisatiebreed groeipercentage. Een voor/na-verschil bewijst geen oorzaak.' },
    uitvoerders: Object.entries(s.accounts || {}).map(([account, v]) => ({ account, laatst: v.t || '', oud: tijd(v.t) == null || nu - tijd(v.t) > 3 * 3600000 })),
    projecten: P.map(p => ({ id: p.id, naam: p.naam, doel: kort(p.doel, 180), nu: p.nu ?? null, eenheid: kort(p.eenheid, 70), gemeten: kort(p.gemeten, 110),
      volgende: kort((p.chats || []).find(c => !c.klaar && c.volgende)?.volgende || p.open?.[0]?.t, 180), stand: HOST + '/api/mm/dashboard?vorm=bij&project=' + encodeURIComponent(p.id) })),
    aanpak: [
      'Nu: centrale vragen en opdrachten, antwoorden en vervolgreacties in dezelfde lijst; maximaal drie beslissingen bovenaan en een compacte briefing voor uitvoerders.',
      'Vervolg: bestaande account-wacht (4fy2nl), centrale planning (v1fc05) en MCP-centrale (v77x3v) aansluiten; één eigenaar per onderdeel, eindcontrole van opdracht tot zichtbaar resultaat.',
      'Daarna: drie organisatiebrede groeiproeven voorstellen met nulmeting, verwachte waarde, eigenaar en oordeeldatum. Bestaande doelen en lopende verplichtingen blijven leidend.',
      'Leren: bewezen lokale verbeteringen bij een passend tweede project toetsen; aanwijzingen en bevestigde resultaten apart houden.'
    ],
    interfaceOnderzoek: {
      advies: 'Gebruik de bestaande hnkjn.me-interface en takenlijst als bron. Voeg blijvende projectgesprekken en uitvoerders achter de schermen toe. Onderzoek een officiële agentkoppeling voor directe interactie.',
      nu: 'Vervolgreacties worden als nieuwe taak met het vorige antwoord aan dezelfde projectcontext gekoppeld. De bestaande oppakker werkt elk uur; dit is nog geen directe modelchat.',
      routes: ['Bestaande eigen accounts: huidige oppakker gebruiken, beschikbaarheid en werkelijk teruggeschreven resultaat bewaken.',
        'Codex app-server: eigen interface met sessies, gebeurtenissen, onderbreken en goedkeuringen; vereist een uitvoeromgeving en controle van accounttoegang.',
        'Claude Agent SDK of beheerde agents/API: eigen interface mogelijk; toegestane authenticatie, kosten, tools en hosting eerst vaststellen. Een abonnement is geen algemene API-sleutel.'],
      bronnen: ['https://developers.openai.com/blog/codex-as-a-platform', 'https://developers.openai.com/codex/app-server/',
        'https://code.claude.com/docs/en/agent-sdk/overview', 'https://vercel.com/docs/ai-gateway/coding-agents/claude-code'],
      acceptatie: 'Opdracht op hnkjn.me -> één uitvoerder -> voorstel/antwoord terug -> vervolg of goedkeuring op hnkjn.me -> uitvoering -> broncontrole en resultaat. Test ook accountuitval, herhaalde verzending en hervatten.'
    }
  };
}

export function regieTekst(d) {
  const r = regieData(d), regels = ['REGIE HNKJN.ME, ' + r.gemaakt, r.richting,
    'Vragen ' + r.tellingen.vragen + '; wachtende taken ' + r.tellingen.wacht + '; bezig ' + r.tellingen.bezig + '.', '', 'EERST BESLISSEN (volledige lijst blijft op /dashboard):'];
  for (const b of r.beslissingen) regels.push('- ' + b.naam + ': ' + b.vraag + ' | ' + b.reden + ' | advies: ' + (b.advies || 'nog niet onderbouwd') + (b.toon ? ' | ' + b.toon : ''));
  regels.push('', 'RESULTATEN: ' + r.resultaten.beoordeeld + ' van ' + r.resultaten.gemaakt + ' beoordeeld; ' + r.resultaten.raak + ' raak, ' + r.resultaten.mis + ' mis, ' + r.resultaten.open + ' open.', r.resultaten.uitleg,
    'UITVOERDERS: ' + (r.uitvoerders.length ? r.uitvoerders.map(a => a.account + ': ' + (a.oud ? 'stil' : 'recent') + ' (' + a.laatst + ')').join('; ') : 'geen recente accountmelding beschikbaar; resterende tokens zijn onbekend.'), '', 'AANPAK:', ...r.aanpak.map(x => '- ' + x), '', 'CENTRALE INTERFACE:', r.interfaceOnderzoek.advies, r.interfaceOnderzoek.nu,
    ...r.interfaceOnderzoek.routes.map(x => '- ' + x), 'Acceptatie: ' + r.interfaceOnderzoek.acceptatie,
    'Bronnen: ' + r.interfaceOnderzoek.bronnen.join(' '), '', 'PROJECTEN (open alleen de relevante korte stand):');
  for (const p of r.projecten) regels.push('- ' + p.id + ': ' + (p.nu == null ? 'meting onbekend' : p.nu + ' ' + p.eenheid) + ' | ' + (p.doel || 'doel ontbreekt') + ' | ' + p.stand);
  regels.push('', 'WERKWIJZE: lees de relevante projectstand en gewijzigde bronnen. Vraag, voorbeeld en antwoord terug op hnkjn.me. Markeer een taak pas klaar met resultaat, bronlink en waar passend het output-id. Volg bestaande mandaten en bevestig geen ja namens Henkjan.');
  return regels.join('\n') + '\n';
}
