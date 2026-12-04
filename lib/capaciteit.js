// Capaciteitsoverzicht (Henkjan 1 dec 2026: "Ja, bouwen", Codex "Ja maar ook gewoon chats", Gateway "$5 per dag", en: "Ik wil dat alles efficient
// uitbesteed wordt aan de accounts . En dat er inderdaad een overzicht is met status ."). Alleen lezen: per uitvoerder beschikbaar, op limiet of stil,
// wat hij vandaag deed en met welk model, plus de wachtrij. Staat onder Facilitair · Kosten en lussen (geen eigen pagina) en als tekst op vorm=capaciteit.
import { ACCOUNTS, STIL_MIN, GATEWAY_DAG, MODEL, voorraadTempo } from './taken.js';
import { accountStatus, geschikteAccounts } from './taaklease.js';
import { capacityEngine, voorraadBeschrijving } from './capacity-engine.js';

const tijd = v => { const n = Date.parse(v || ''); return Number.isFinite(n) ? n : null; };
const uurCur = t => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' });
const dagCur = t => new Date(t - 4 * 36e5).toISOString().slice(0, 10);
export const VOLGORDE = ['claude-1', 'github', 'claude-2', 'chrome', 'codex', 'chatgpt', 'chat', 'gateway'];
const ROL = { chrome: 'geplande taak op jouw computer die in jouw ingelogde Chrome werkt', 'claude-1': 'bestaande Claude-oppakker', github: 'GitHub-oppakker voor deze repository', 'claude-2': 'tweede geautoriseerde Claude-oppakker', codex: 'Codex via GitHub', chatgpt: 'bestaande ChatGPT-oppakker', chat: 'chat die jij zelf opent', gateway: 'reserve, hooguit $' + GATEWAY_DAG + ' per dag' };
const foutTekst = v => typeof v === 'string' ? v : v && typeof v === 'object' ? String(v.reden || v.bericht || v.message || v.code || '') : '';
const leaseEind = x => tijd(x.leaseTot) ?? ((tijd(x.hart || x.pakT || x.t) || 0) + STIL_MIN * 6e4);

export function capaciteit(t = {}, nu = Date.now(), gwVandaag = 0) {
  const taken = t.taken || [], acc = t.accounts || {}, vandaag = dagCur(nu);
  const uitvoerders = VOLGORDE.map(id => {
    const naam = id === 'gateway' ? 'AI Gateway' : ACCOUNTS[id];
    const mijn = taken.filter(x => x.door === id);
    const klaar = mijn.filter(x => x.status === 'klaar' && dagCur(tijd(x.klaarT) || 0) === vandaag);
    const bezig = mijn.filter(x => x.status === 'bezig').length;
    const health = accountStatus(acc, id, taken, nu), laatst = tijd(health.laatsteControle);
    let status, vrij = false;
    if (id === 'gateway') status = gwVandaag < GATEWAY_DAG ? 'Reserve · geen automatische accountoppakker · vandaag $' + gwVandaag.toFixed(2) + ' van $' + GATEWAY_DAG + ' gebruikt' : 'Dagplafond van $' + GATEWAY_DAG + ' bereikt';
    else if (id === 'chat') status = 'Handmatig: start pas als jij de chat opent';
    else if (id === 'claude-2' && !laatst && !acc['aan|' + id]) status = 'Oppakker niet gestart of nooit gezien';
    else if (id === 'codex' && !laatst) status = 'Nog geen gekoppelde oppakker gezien';
    else if (id === 'chrome' && !laatst) status = 'Nog niet gestart: de geplande taak op je computer is nog niet goedgekeurd of heeft nog niet gedraaid';
    else {
      const labels = { ready: 'Gezond', auth: 'Inloggen of toegangsherstel nodig', quota: 'Quota bereikt', rate_limit: 'Tijdelijk begrensd', offline: 'Geen recente hartslag', cooldown: 'Wacht op herstel', capacity: 'Capaciteit bezet', disabled: 'Oppakker uitgeschakeld' };
      status = (labels[health.status] || health.status || 'Status onbekend') + (health.reden ? ' · ' + health.reden : '') + (laatst ? ' · laatst ' + uurCur(laatst) : '');
      vrij = !!health.eligible;
      if (tijd(health.cooldownTot) > nu) status += ' · hervatten na ' + uurCur(tijd(health.cooldownTot));
    }
    const laatsteFout = foutTekst(health.laatsteFout) || foutTekst(mijn.filter(x => x.laatsteFout).sort((a,b) => String(b.hart || b.pakT || b.t).localeCompare(String(a.hart || a.pakT || a.t)))[0]?.laatsteFout);
    const v = acc['voorraad|' + id], vt = voorraadTempo(v, nu);
    const voorraad = voorraadBeschrijving(v, nu);
    const modellen = {}; for (const x of klaar) if (x.model) modellen[x.model] = (modellen[x.model] || 0) + 1;
    return { id, naam, rol: ROL[id], status, laatsteFout, capabilities: health.capabilities || [], capacity: health.capacity, vrijAantal: health.eligible ? Math.max(0, health.capacity - health.bezig) : 0, voorraad, zuinig: !!(v && vt.zuinig), vrij, bezig, klaar: klaar.length, onos: klaar.filter(x => x.output).length,
      minuten: klaar.reduce((s, x) => s + (Number(x.minuten) || 0), 0), kosten: Math.round(klaar.reduce((s, x) => s + (Number(x.kosten) || 0), 0) * 100) / 100, modellen };
  });
  const open = taken.filter(x => x.status === 'wacht' && !(tijd(x.nietVoor) > nu));
  const oudste = open.reduce((m, x) => Math.min(m, tijd(x.t) || nu), nu);
  const stilBezig = taken.filter(x => x.status === 'bezig' && leaseEind(x) <= nu).length;
  const toewijzingen = taken.filter(x => ['wacht','bezig'].includes(x.status) || x.blocker).map(x => ({ id:x.id, project:x.project || '', tekst:String(x.tekst || '').slice(0,180), status:x.status, account:x.door || '', overgenomen:x.overgenomen || '', leaseTot:x.status === 'bezig' ? x.leaseTot || '' : '', laatsteFout:foutTekst(x.laatsteFout), blocker:foutTekst(x.blocker) || (x.effectOnzeker || Object.keys(x.effectBezig || {}).length ? 'Eerdere externe handeling eerst controleren; herhaling is geblokkeerd.' : ''), failovers:Number(x.failovers) || (Array.isArray(x.failovers) ? x.failovers.length : 0), geschikte:geschikteAccounts(x,acc,taken,nu).map(a => typeof a === 'string' ? a : a.id) })).slice(0,40);
  const geblokkeerd = open.filter(x => x.blocker || !geschikteAccounts(x,acc,taken,nu).length).length;
  const zwaarte = {}; for (const x of taken.filter(y => y.status === 'klaar' && dagCur(tijd(y.klaarT) || 0) === vandaag)) {
    const z = x.zwaarte || 'gewoon', r = zwaarte[z] = zwaarte[z] || { aantal: 0, modellen: {}, onos: 0, minuten: 0 };
    r.aantal++; if (x.output) r.onos++; r.minuten += Number(x.minuten) || 0; if (x.model) r.modellen[x.model] = (r.modellen[x.model] || 0) + 1; }
  const vrijNu = uitvoerders.filter(u => u.vrij && !['chat', 'gateway'].includes(u.id)).map(u => u.naam);
  return { t: new Date(nu).toISOString(), uitvoerders, toewijzingen, wachtrij: { open: open.length, geblokkeerd, oudsteMin: open.length ? Math.round((nu - oudste) / 6e4) : 0, stilBezig },
    zwaarte, standaardModel: MODEL, gwVandaag, gwPlafond: GATEWAY_DAG, capacityEngine: capacityEngine(t, nu),
    regel: 'Taken en OnO’s blijven in de centrale wachtrij. Alleen een gezonde, bevoegde uitvoerder met passende mogelijkheden en vrije capaciteit kan claimen. Een verlopen uitvoering wordt teruggezet; de volgende geschikte uitvoerder neemt dezelfde taak over. Een quota-, inlog- of toegangsprobleem blijft zichtbaar. Herstel wordt bij een nieuwe hartslag en claim opnieuw getoetst. Een handmatig te openen chat en het Gateway-budget zijn geen bewijs van een beschikbare oppakker.',
    kort: vrijNu.length ? 'Recente gezonde oppakkers: ' + vrijNu.join(', ') + '.' : 'Geen gezonde oppakker met vrije capaciteit bevestigd. Taken blijven centraal wachten.' };
}

const mod = m => Object.entries(m || {}).map(([k, v]) => k + ' ' + v).join(', ');
export function capaciteitHtml(c) { // zelfstandig: draait ook in de browser (EXECUTIVE_SCRIPT)
  if (!c) return '';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const mod = m => Object.entries(m || {}).map(([k, v]) => k + ' ' + v).join(', ');
  const w = c.wachtrij;
  const e = c.capacityEngine, m = e?.measurement, labels = { 'measurement-missing': 'Gebruiksmeting ontbreekt', 'reset-needs-measurement': 'Nieuwe gebruiksweek: opnieuw meten', 'measurement-needed': 'Nieuwe ondersteunde gebruiksmeting nodig', 'reserve-protected': '90%-grens gemeld; reserve beschermd', 'productive-capacity': 'Inbegrepen capaciteit beschikbaar volgens de meting' };
  const engine = e ? '<section><h2>AI-capaciteit · Todayin</h2><p><strong>' + esc(e.subscriptionVerified ? e.subscription.naam + ' · abonnement gecontroleerd' : 'Abonnement nog niet gecontroleerd') + '</strong></p><p>' + esc(labels[e.state] || e.state) + '. ' + esc(e.description || 'Werkelijk gebruik en resetmoment onbekend.') + '</p><p>Weekdoel: 90% werkelijk gedeeld gebruik. Verdeling: 55% verdieping · 25% uitbreiding · 10% infrastructuur · 10% reserve. Andere projecten primair bestaande Claude.</p>' +
    '<p>' + (m?.usedPercent != null ? 'Exact gemeten verbruik: ' + esc(m.usedPercent) + '%.' : 'Exact verbruik onbekend.') + (e.planning?.targetNowPercent != null ? ' Streefstand nu: ' + esc(e.planning.targetNowPercent) + '% (planning).' : '') + ' Geen extra API-uitgaven.</p>' +
    (m?.source?.soort === 'ui' && /^https:\/\//.test(m.source.locatie) ? '<p><a href="' + esc(m.source.locatie) + '" rel="noopener">Gebruiksbron</a></p>' : '') + '</section>' : '';
  return '<section class="cap">' + engine + '<h2>Uitvoering · wie doet het werk</h2><p><strong>' + esc(c.kort) + '</strong> ' + w.open + ' ' + (w.open === 1 ? 'taak wacht' : 'taken wachten') + (w.open ? ', de oudste ' + w.oudsteMin + ' minuten' : '') + (w.stilBezig ? '. ' + w.stilBezig + ' met verlopen claim, die worden veilig vrijgegeven' : '') + '.</p>' +
    '<div class="dist-scroll"><table class="dist-tabel"><thead><tr><th>Uitvoerder</th><th>Status</th><th>Vandaag</th></tr></thead><tbody>' +
    c.uitvoerders.map(u => '<tr><td><strong>' + esc(u.naam) + '</strong><br>' + esc(u.rol) + '</td><td>' + esc(u.status) + (u.laatsteFout ? '<br>Laatste fout: ' + esc(u.laatsteFout) : '') + ((u.capabilities || []).length ? '<br>Kan: ' + esc((u.capabilities || []).join(', ')) : '') + (u.capacity ? '<br>Vrij: ' + esc(u.vrijAantal) + ' van ' + esc(u.capacity) : '') + (u.voorraad ? '<br>Voorraad: ' + esc(u.voorraad) : '') + '</td><td>' + u.klaar + ' klaar' + (u.onos ? ' · ' + u.onos + ' met OnO' : '') + (u.bezig ? ' · ' + u.bezig + ' bezig' : '') + (u.minuten ? ' · ' + u.minuten + ' min' : '') + (u.kosten ? ' · $' + u.kosten : '') + (Object.keys(u.modellen).length ? '<br>' + esc(mod(u.modellen)) : '') + '</td></tr>').join('') +
    '</tbody></table></div>' +
    '<details class="dist-proj"><summary>Toewijzing en herstel · ' + (w.geblokkeerd || 0) + ' wachten op een geschikte uitvoerder</summary>' +
    (c.toewijzingen || []).map(x => '<p><strong>' + esc(x.project || 'Taak') + '</strong> · ' + esc(x.tekst) + '<br>' + esc(x.status === 'bezig' ? 'Toegewezen aan ' + x.account : 'In de centrale wachtrij') + (x.leaseTot ? ' · claim geldig tot ' + esc(x.leaseTot.slice(0,16).replace('T',' ')) + ' UTC' : '') + (x.overgenomen ? ' · overgenomen van ' + esc(x.overgenomen) : '') + (x.failovers ? ' · ' + x.failovers + ' overdrachten' : '') + (x.laatsteFout ? '<br>Laatste fout: ' + esc(x.laatsteFout) : '') + (x.blocker ? '<br>Blokkade: ' + esc(x.blocker) : '') + (x.status === 'wacht' ? '<br>Geschikte oppakkers: ' + esc(x.geschikte.join(', ') || 'geen bevestigd; wacht op herstel of toegang') : '') + '</p>').join('') + '</details>' +
    '<details class="dist-proj"><summary>Model per zwaarte en de regel</summary><p>' + esc(c.regel) + '</p>' +
    ['licht', 'gewoon', 'zwaar'].map(z => { const r = c.zwaarte[z]; return '<p><strong>' + z[0].toUpperCase() + z.slice(1) + '</strong> · standaard ' + esc(c.standaardModel[z]) + ' · vandaag ' + (r ? r.aantal + ' klaar, ' + r.onos + ' met OnO' + (Object.keys(r.modellen).length ? ', gebruikt: ' + esc(mod(r.modellen)) : ', model niet gemeld') : 'niets') + '</p>'; }).join('') +
    '<p>Gebruiksgegevens komen uit de ondersteunde gebruikspagina of /status in Codex. Bewaar bron, meetmoment en getoonde precisie; onbekend blijft onbekend. Codex en Work delen dezelfde voorraad en worden niet opgeteld. Stilte bewijst geen verbruikslimiet. Quota, inloggen, benodigde rechten en vrije uitvoercapaciteit worden afzonderlijk bijgehouden. Live functies voor bezoekers (chats op de sites) gebruiken de AI Gateway apart; die tellen niet mee in het plafond van $' + c.gwPlafond + '.</p></details></section>';
}

export function capaciteitTekst(c) {
  const e = c.capacityEngine;
  return ['CAPACITEIT ' + c.t.slice(0, 16) + ' UTC', ...(e ? ['CAPACITY ENGINE · ' + (e.subscriptionVerified ? e.subscription.naam + ' gecontroleerd' : 'abonnement onbekend'), e.description || 'Gebruik en resetmoment onbekend.', e.rule, 'Exact verbruik: ' + (e.measurement.usedPercent == null ? 'onbekend' : e.measurement.usedPercent + '%') + ' · streefstand: ' + (e.planning.targetNowPercent == null ? 'onbekend' : e.planning.targetNowPercent + '% (planning)'), ''] : []), c.kort, 'Wachtrij: ' + c.wachtrij.open + ' open, oudste ' + c.wachtrij.oudsteMin + ' min, ' + c.wachtrij.stilBezig + ' bezig zonder hartslag.', '',
    ...c.uitvoerders.map(u => '- ' + u.naam + ' (' + u.rol + '): ' + u.status + ' · vandaag ' + u.klaar + ' klaar, ' + u.onos + ' met OnO, ' + u.bezig + ' bezig' + (u.laatsteFout ? ' · laatste fout: ' + u.laatsteFout : '') + ((u.capabilities || []).length ? ' · kan: ' + (u.capabilities || []).join(', ') : '') + (u.voorraad ? ' · voorraad ' + u.voorraad : '') + (Object.keys(u.modellen).length ? ' · ' + mod(u.modellen) : '')),
    '', 'TOEWIJZING EN HERSTEL', ...(c.toewijzingen || []).map(x => '- ' + (x.project || 'Taak') + ': ' + x.tekst + ' · ' + (x.account ? 'toegewezen ' + x.account : 'wacht centraal') + (x.overgenomen ? ' · overgenomen van ' + x.overgenomen : '') + (x.leaseTot ? ' · lease tot ' + x.leaseTot : '') + (x.laatsteFout ? ' · laatste fout: ' + x.laatsteFout : '') + (x.blocker ? ' · blokkade: ' + x.blocker : '')), '', c.regel, 'Limiet melden: /api/mm/dashboard?zet={"limiet":{"account":"claude-1","tot":"<ISO>","reden":"usage limit"}}', 'Voorraad melden: /api/mm/dashboard?zet={"voorraad":{"account":"claude-1","gebruikt":26,"reset":"<ISO>","venster":"week|5u"}}'].join('\n') + '\n';
}
