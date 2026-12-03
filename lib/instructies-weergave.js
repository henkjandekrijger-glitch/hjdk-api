// Native instructieweergave. De renderer doet geen netwerkverzoeken en kan als
// zelfstandige functie in EXECUTIVE_SCRIPT worden opgenomen met .toString().
export const INSTRUCTIES_CSS = `
.instructie-overzicht{overflow-wrap:anywhere}
.instructie-overzicht h2,.instructie-overzicht h3{font-size:inherit;line-height:inherit;font-weight:600}
.instructie-overzicht h2{margin:0 0 8px}
.instructie-overzicht h3{margin:0 0 6px}
.instructie-overzicht p{margin:6px 0;white-space:normal}
.instructie-overzicht .instructie-week{margin-bottom:12px}
.instructie-overzicht .instructie-weeknav{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.instructie-overzicht button,.instructie-overzicht select{font:inherit;color:#000;background:#fff;border:1px solid #000;border-radius:999px;padding:8px 14px;min-height:44px;max-width:100%}
.instructie-overzicht button{cursor:pointer}
.instructie-overzicht button[aria-pressed=true]{color:#fff;background:#000}
.instructie-overzicht button:disabled{cursor:default;border-style:dashed}
.instructie-overzicht button:focus-visible,.instructie-overzicht select:focus-visible,.instructie-overzicht summary:focus-visible{outline:2px solid #000;outline-offset:3px}
.instructie-overzicht .instructie-filter{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0}
.instructie-overzicht .instructie-filter select{flex:1;min-width:0;max-width:340px;padding-right:28px}
.instructie-overzicht .instructie-kaart{border-top:1px solid #000;padding:16px 0}
.instructie-overzicht .instructie-kaart:last-child{padding-bottom:8px}
.instructie-overzicht .instructie-citaat{margin:8px 0 12px;padding:0 0 0 12px;border-left:2px solid #000;white-space:pre-wrap}
.instructie-overzicht .instructie-velden{margin:0}
.instructie-overzicht .instructie-velden dt{font-weight:600;margin:12px 0 2px}
.instructie-overzicht .instructie-velden dd{margin:0;white-space:pre-wrap}
.instructie-overzicht details{margin:12px 0}
.instructie-overzicht summary{cursor:pointer;min-height:44px;padding:8px 0}
.instructie-overzicht .instructie-bronnen{border-top:1px solid #000;margin-top:16px;padding-top:4px}
.instructie-overzicht .instructie-bron{border-top:1px solid #000;margin:0;padding:4px 0}
.instructie-overzicht .instructie-bron summary span{display:block;margin-left:20px}
.instructie-overzicht .instructie-bron summary strong{font-weight:400}
.instructie-overzicht .instructie-volledig{white-space:pre-wrap;margin:8px 0}
.instructie-overzicht .instructie-meer{margin:12px 0 0}
.instructie-overzicht .instructie-leeg{padding:12px 0}
.instructie-overzicht .instructie-melding:empty{display:none}
@media(max-width:700px){
 .instructie-overzicht button,.instructie-overzicht select,.instructie-overzicht summary{min-height:56px}
 .instructie-overzicht .instructie-filter{align-items:flex-start;flex-direction:column}
 .instructie-overzicht .instructie-filter select{width:100%;max-width:100%}
 .instructie-overzicht .instructie-kaart{padding:20px 0}
}
`;

/**
 * Replace container contents with a safe, read-only view of instructies schema v2.
 * opt.onWeek(YYYY-MM-DD) delegates loading to the caller; no fetch occurs here.
 * opt.projectNaam(id), opt.project and opt.onRetry are optional.
 */
export function renderInstructies(D, container, data, opt = {}) {
  const s = data && typeof data === 'object' ? data : {};
  const node = (tag, text, css) => {
    const n = D.createElement(tag);
    if (text != null) n.textContent = String(text);
    if (css) n.className = css;
    return n;
  };
  const text = v => typeof v === 'string' || typeof v === 'number' ? String(v) : '';
  const array = v => Array.isArray(v) ? v : [];
  const number = v => Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.floor(Number(v)) : 0;
  const view = node('section', null, 'instructie-overzicht');
  view.setAttribute('aria-label', 'Wat ik leer van mijn instructies');
  container.replaceChildren(view);
  view.append(node('h2', 'Wat ik leer van mijn instructies'));

  const error = opt.error || s.fout || (s.ok === false ? 'De instructies konden niet worden opgehaald.' : '');
  if (error) {
    const message = node('p', 'Je instructies konden niet worden geladen. Probeer het opnieuw.');
    message.setAttribute('role', 'alert');
    view.append(message);
    if (typeof opt.onRetry === 'function') {
      const retry = node('button', 'Opnieuw proberen');
      retry.type = 'button';
      retry.onclick = () => opt.onRetry();
      view.append(retry);
    }
    return view;
  }

  const validWeek = w => /^\d{4}-\d{2}-\d{2}$/.test(text(w)) && Number.isFinite(Date.parse(w + 'T12:00:00Z'));
  const shift = (w, days) => {
    const d = new Date(w + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const nowParts = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Curacao', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
  const part = name => nowParts.find(p => p.type === name)?.value || '';
  const today = part('year') + '-' + part('month') + '-' + part('day');
  const thisMonday = new Date(today + 'T12:00:00Z');
  thisMonday.setUTCDate(thisMonday.getUTCDate() - (thisMonday.getUTCDay() + 6) % 7);
  const currentWeek = validWeek(opt.currentWeek) ? opt.currentWeek : thisMonday.toISOString().slice(0, 10);
  const week = validWeek(s.week) ? s.week : currentWeek;
  const dateFormat = new Intl.DateTimeFormat('nl-NL', {timeZone:'America/Curacao', day:'numeric', month:'long', year:'numeric'});
  const stampFormat = new Intl.DateTimeFormat('nl-NL', {timeZone:'America/Curacao', weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
  const dateLabel = w => dateFormat.format(new Date(w + 'T12:00:00Z'));
  const stamp = t => {
    const d = new Date(t);
    return t && Number.isFinite(d.getTime()) ? stampFormat.format(d) : 'Datum onbekend';
  };
  const labels = {dashboard:'Regie',curacao:'Todayin',kdp:'Boeken',lastingchange:'Boeken · LastingChange',kadoly:'Kadoly',nexy:'Nexy',taniakross:'Taniakross',mylevel:'MyLevel',aisentme:'Gevonden',minds:'Minds',distributie:'Distributie',omzet:'Omzet',clickmind:'Clickmind',mailmind:'Mailmind',videomind:'Videomind',campagnes:'Campagnes'};
  const projectName = id => {
    const key = text(id);
    if (!key) return 'Zonder project';
    const supplied = typeof opt.projectNaam === 'function' ? text(opt.projectNaam(key)) : '';
    if (supplied && supplied !== key) return supplied;
    if (labels[key]) return labels[key];
    const clean = key.replace(/[_-]+/g, ' ');
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  };
  const records = array(s.archief || s.lijst).filter(x => x && typeof x === 'object');
  const sources = new Map(records.map(x => [text(x.id), x]));
  const cards = array(s.leerkaarten).filter(x => x && text(x.citaat) && !['gegenereerd','onzeker'].includes(sources.get(text(x.id))?.bronstatus)).slice(0, 3);
  const originLabel = x => ({eigenwoorden:'Eigen woorden',herleid:'Herleid uit doorgegeven opdracht',gegenereerd:'Automatisch doorgegeven tekst',onzeker:'Herkomst onzeker'}[x.bronstatus] || (x.eigenwoorden ? 'Eigen woorden' : 'Herkomst niet vastgelegd'));
  const ownWords = x => x.eigenwoorden === true || ['eigenwoorden','herleid'].includes(x.bronstatus);
  const field = (parent, title, value) => {
    if (!text(value)) return;
    parent.append(node('dt', title), node('dd', text(value)));
  };
  const fragment = (value, limit, firstParagraph) => {
    const full = text(value);
    const paragraphEnd = firstParagraph ? full.search(/\n\s*\n/) : -1;
    if (paragraphEnd > 0 && paragraphEnd <= limit) return {text:full.slice(0, paragraphEnd), shortened:true};
    const end = paragraphEnd > 0 ? Math.min(limit, paragraphEnd) : limit;
    if (full.length <= end) return {text:full, shortened:false};
    const initial = full.slice(0, end);
    const lastSpace = initial.search(/\s+\S*$/);
    const cut = lastSpace > end * 0.6 ? lastSpace : end;
    return {text:full.slice(0, cut), shortened:true};
  };
  const measurement = execution => {
    const m = execution?.meting;
    if (!m || typeof m.waarde !== 'number' || !Number.isFinite(m.waarde) || !text(m.moment) || !Number.isFinite(Date.parse(m.moment))) return '';
    const value = new Intl.NumberFormat('nl-NL', {maximumSignificantDigits:21}).format(m.waarde);
    return value + (text(m.eenheid) ? ' ' + m.eenheid : '') + ' · ' + stamp(m.moment) + ' · Curaçao';
  };
  const sourceDetails = (parent, record, card) => {
    const source = record?.bron && typeof record.bron === 'object' ? record.bron : card?.bron || {};
    const execution = card?.uitvoering || record?.uitvoering || {};
    const rows = node('dl', null, 'instructie-velden');
    field(rows, 'Bron', text(source.naam) || 'Niet vastgelegd');
    field(rows, 'Chat', text(source.chat));
    field(rows, 'Herkomst', text(source.herkomst));
    field(rows, 'Doorgegeven via', text(source.via));
    field(rows, 'Wanneer', stamp(record?.t || card?.t) + ' · Curaçao');
    field(rows, 'Volledig gemeld resultaat', text(execution.gemeldResultaat));
    field(rows, 'Gemelde controle', text(execution.bewijs));
    field(rows, 'Meting in de bron', measurement(execution));
    if (measurement(execution)) field(rows, 'Bron van de meting', text(execution.meting.bron));
    field(rows, 'Uitkomst', execution.fix ? 'Deze reparatie of UX-wijziging hoeft geen eigen outcome te hebben.' : text(execution.outcome));
    parent.append(rows);
  };

  view.append(node('p', dateLabel(week) + ' t/m ' + dateLabel(shift(week, 6)) + ' · Curaçao', 'instructie-week'));
  const weeknav = node('nav', null, 'instructie-weeknav');
  weeknav.setAttribute('aria-label', 'Kies een week');
  const navStatus = node('p', '', 'instructie-melding');
  navStatus.setAttribute('role', 'status');
  const navigate = target => {
    if (typeof opt.onWeek !== 'function' || target === week) return;
    try {
      const pending = opt.onWeek(target);
      if (pending && typeof pending.catch === 'function') pending.catch(() => { navStatus.textContent = 'Deze week kon niet worden geopend. Probeer het opnieuw.'; });
    } catch (e) { navStatus.textContent = 'Deze week kon niet worden geopend. Probeer het opnieuw.'; }
  };
  const weekButton = (label, target, disabled, pressed) => {
    const b = node('button', label);
    b.type = 'button';
    b.disabled = disabled || typeof opt.onWeek !== 'function';
    if (pressed != null) b.setAttribute('aria-pressed', String(pressed));
    b.onclick = () => navigate(target);
    weeknav.append(b);
  };
  weekButton('Vorige week', shift(week, -7), false);
  weekButton('Deze week', currentWeek, false, week === currentWeek);
  weekButton('Volgende week', shift(week, 7), shift(week, 7) > currentWeek);
  view.append(weeknav, navStatus);

  // The aggregate label 'zonder project' is not a real project id; records supply the empty id.
  const projects = new Set(array(s.projecten).map(x => Array.isArray(x) ? text(x[0]) : '').filter(id => id && id !== 'zonder project'));
  records.forEach(x => projects.add(text(x.project)));
  cards.forEach(x => projects.add(text(x.project)));
  const allowedProjects = [...projects].sort((a, b) => projectName(a).localeCompare(projectName(b), 'nl'));
  let selectedProject = allowedProjects.includes(text(opt.project)) ? text(opt.project) : '';
  // An empty value is the all-projects filter; keep a distinct option for records without a project.
  const withoutProject = '__zonder_project';
  const filter = node('label', null, 'instructie-filter');
  filter.append(node('span', 'Project'));
  const select = node('select');
  select.setAttribute('aria-label', 'Filter instructies op project');
  const allOption = node('option', 'Alle projecten');
  allOption.value = '';
  select.append(allOption);
  allowedProjects.forEach(id => {
    const option = node('option', projectName(id));
    option.value = id || withoutProject;
    select.append(option);
  });
  select.value = selectedProject;
  filter.append(select);
  if (allowedProjects.length > 1 || (allowedProjects.length === 1 && allowedProjects[0])) view.append(filter);
  const contents = node('div');
  view.append(contents);
  const matches = item => !selectedProject || text(item.project) === (selectedProject === withoutProject ? '' : selectedProject);

  function draw() {
    contents.replaceChildren();
    const matchingRecords = records.filter(matches);
    const matchingCards = cards.filter(matches);
    const total = selectedProject ? matchingRecords.filter(ownWords).length : number(s.aantal);
    let summary = total + (total === 1 ? ' eigen instructie' : ' eigen instructies') + ' deze week';
    if (selectedProject) summary += ' · ' + projectName(selectedProject === withoutProject ? '' : selectedProject);
    summary += '.';
    contents.append(node('p', summary));
    if (!selectedProject && (number(s.klaar) || number(s.open) || number(s.onbekend))) {
      contents.append(node('p', number(s.klaar) + ' als klaar gemeld · ' + number(s.open) + ' open · ' + number(s.onbekend) + ' met onbekende uitvoeringsstatus.'));
    }
    if (!matchingCards.length) {
      const empty = node('div', null, 'instructie-leeg');
      empty.append(node('p', matchingRecords.length ? 'Er zijn voor deze selectie nog geen uitgewerkte leervoorbeelden. Je bronnen staan onder Details.' : 'Er zijn voor deze week en dit project nog geen instructies vastgelegd.'));
      contents.append(empty);
    }
    matchingCards.forEach(card => {
      const article = node('article', null, 'instructie-kaart');
      const record = sources.get(text(card.id));
      article.append(node('h3', text(card.titel) || 'Een les uit je instructie'));
      article.append(node('p', projectName(card.project) + ' · ' + stamp(card.t) + ' · Curaçao'));
      const quote = fragment(card.citaat, 600, false);
      if (quote.shortened) article.append(node('p', 'Fragment van je instructie · volledige tekst bij Details'));
      article.append(node('blockquote', quote.text, 'instructie-citaat'));
      const rows = node('dl', null, 'instructie-velden');
      field(rows, 'Voorgestelde lezing van AI', card.interpretatie?.tekst || 'Er is nog geen interpretatie vastgelegd.');
      const execution = card.uitvoering || {};
      const measured = measurement(execution);
      const reported = fragment(execution.gemeldResultaat, 400, true);
      let result = execution.status === 'als-klaar-gemeld' ? 'De uitvoering is als klaar gemeld.' : execution.status === 'open' ? 'De opdracht staat open.' : 'De uitvoeringsstatus is onbekend.';
      if (reported.text) result += reported.shortened ? '\nGemeld resultaat (fragment; volledig bij Details): ' + reported.text + '…' : '\nGemeld resultaat: ' + reported.text;
      if (measured) result += '\nVastgelegde meting: ' + measured + '.';
      else if (!text(execution.gemeldResultaat)) result += execution.fix ? ' Een inhoudelijk uitvoeringsresultaat is nog niet vastgelegd.' : ' Wat dit werkelijk opleverde is nog onbekend.';
      if (text(execution.bewijs)) result += '\nEr is een controle gemeld; de onderbouwing staat bij Details.';
      field(rows, 'Resultaat tot nu toe', result);
      field(rows, 'Les voor jou', card.les?.tekst || 'Er is nog geen onderbouwde les vastgelegd.');
      field(rows, 'Voorbeeld voor je volgende instructie', card.volgendeInstructie?.tekst || 'Er is nog geen volgende formulering voorgesteld.');
      field(rows, 'Wat AI kan verbeteren · voorstel', card.systeemLeeractie?.tekst || 'Er is nog geen systeemverbetering voorgesteld.');
      article.append(rows);
      const details = node('details');
      details.append(node('summary', 'Details · bron en onderbouwing'));
      if (quote.shortened) {
        details.append(node('p', 'Je volledige instructie'));
        details.append(node('div', text(card.citaat), 'instructie-volledig'));
      }
      sourceDetails(details, record, card);
      const evidence = array(card.les?.onderbouwing).map(text).filter(Boolean);
      if (evidence.length) {
        const proof = node('dl', null, 'instructie-velden');
        field(proof, 'Waarop deze les is gebaseerd', evidence.join('\n'));
        details.append(proof);
      }
      if (record && text(record.rawTekst) && record.rawTekst !== card.citaat) {
        details.append(node('p', 'Volledige doorgegeven bron'));
        details.append(node('div', record.rawTekst, 'instructie-volledig'));
      }
      article.append(details);
      contents.append(article);
    });

    const archive = node('details', null, 'instructie-bronnen');
    archive.append(node('summary', 'Details · alle bronnen deze week (' + matchingRecords.length + ')'));
    const generated = matchingRecords.filter(x => x.bronstatus === 'gegenereerd').length;
    const uncertain = matchingRecords.filter(x => x.bronstatus === 'onzeker').length;
    if (generated || uncertain) archive.append(node('p', 'Ook bewaard: ' + generated + ' automatisch doorgegeven teksten en ' + uncertain + ' bronnen met onzekere herkomst. Die tellen niet mee als eigen instructies.'));
    const list = node('div');
    archive.append(list);
    const sorted = matchingRecords.slice().sort((a, b) => text(b.t).localeCompare(text(a.t)));
    let shown = 0;
    const more = node('button', '', 'instructie-meer');
    more.type = 'button';
    const addPage = () => {
      const next = sorted.slice(shown, shown + 20);
      next.forEach(record => {
        const item = node('details', null, 'instructie-bron');
        const heading = node('summary');
        heading.append(node('strong', stamp(record.t) + ' · ' + projectName(record.project) + ' · ' + originLabel(record)));
        const full = text(record.tekst) || text(record.rawTekst);
        const brief = full.replace(/\s+/g, ' ').trim();
        heading.append(node('span', brief.length > 140 ? brief.slice(0, 140) + '…' : brief || 'Geen instructietekst vastgelegd'));
        item.append(heading);
        let filled = false;
        item.addEventListener('toggle', () => {
          if (!item.open || filled) return;
          filled = true;
          item.append(node('p', ownWords(record) ? 'Eigen instructie' : 'Doorgegeven tekst'));
          item.append(node('div', full || 'Geen tekst vastgelegd.', 'instructie-volledig'));
          if (text(record.rawTekst) && record.rawTekst !== full) {
            item.append(node('p', 'Volledige doorgegeven bron'));
            item.append(node('div', record.rawTekst, 'instructie-volledig'));
          }
          sourceDetails(item, record);
          if (text(record.resultaat)) {
            const result = node('dl', null, 'instructie-velden');
            field(result, 'Gemeld resultaat', record.resultaat);
            item.append(result);
          }
        });
        list.append(item);
      });
      shown += next.length;
      more.hidden = shown >= sorted.length;
      more.textContent = 'Toon ' + Math.min(20, sorted.length - shown) + ' volgende bronnen (' + shown + ' van ' + sorted.length + ' getoond)';
    };
    more.onclick = addPage;
    archive.append(more);
    let loaded = false;
    archive.addEventListener('toggle', () => {
      if (archive.open && !loaded) { loaded = true; addPage(); }
    });
    if (!matchingRecords.length) {
      archive.append(node('p', 'Er zijn voor deze selectie geen bronrecords.'));
      more.hidden = true;
    }
    contents.append(archive);
  }
  select.onchange = () => { selectedProject = select.value; draw(); };
  draw();
  return view;
}
