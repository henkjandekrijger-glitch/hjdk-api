// Capaciteitsoverzicht (Henkjan 1 dec 2026: "Ja, bouwen", Codex "Ja maar ook gewoon chats", Gateway "$5 per dag", en: "Ik wil dat alles efficient
// uitbesteed wordt aan de accounts . En dat er inderdaad een overzicht is met status ."). Alleen lezen: per uitvoerder beschikbaar, op limiet of stil,
// wat hij vandaag deed en met welk model, plus de wachtrij. Staat onder Facilitair · Kosten en lussen (geen eigen pagina) en als tekst op vorm=capaciteit.
import { ACCOUNTS, STIL_MIN, GATEWAY_DAG, MODEL, voorraadTempo } from './taken.js';

const STIL_UITVOERDER = 75; // minuten: een oppakker draait elk uur; langer niets gezien = stil (vaak de limiet)
const tijd = v => { const n = Date.parse(v || ''); return Number.isFinite(n) ? n : null; };
const uurCur = t => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' });
const dagCur = t => new Date(t - 4 * 36e5).toISOString().slice(0, 10);
export const VOLGORDE = ['claude-1', 'github', 'claude-2', 'codex', 'chatgpt', 'chat', 'gateway'];
const ROL = { 'claude-1': 'alle taken, elke 10 minuten', github: 'werk aan de code van hnkjn.me, binnen een halve minuut na een bericht', 'claude-2': 'alle taken, zodra zijn oppakker aan staat', codex: 'codeerwerk in de GitHub-repo', chatgpt: 'taken zonder repo of browser', chat: 'taak die jij opent via de link', gateway: 'laatste terugval, hooguit $' + GATEWAY_DAG + ' per dag' };

export function capaciteit(t = {}, nu = Date.now(), gwVandaag = 0) {
  const taken = t.taken || [], acc = t.accounts || {}, vandaag = dagCur(nu);
  const uitvoerders = VOLGORDE.map(id => {
    const naam = id === 'gateway' ? 'AI Gateway' : ACCOUNTS[id];
    const mijn = taken.filter(x => x.door === id);
    const klaar = mijn.filter(x => x.status === 'klaar' && dagCur(tijd(x.klaarT) || 0) === vandaag);
    const bezig = mijn.filter(x => x.status === 'bezig').length;
    const lim = acc['limiet|' + id], laatst = tijd(acc[id]?.t);
    let status, vrij = false;
    if (id === 'gateway') { const over = Math.max(0, GATEWAY_DAG - gwVandaag); status = over > 0 ? 'Reserve · vandaag $' + gwVandaag.toFixed(2) + ' van $' + GATEWAY_DAG + ' gebruikt' : 'Dagplafond van $' + GATEWAY_DAG + ' bereikt'; vrij = over > 0; }
    else if (lim && tijd(lim.tot) > nu) status = 'Op limiet tot ' + uurCur(tijd(lim.tot)) + (lim.reden ? ' (' + lim.reden + ')' : '');
    else if (id === 'chat') { status = 'Altijd beschikbaar als jij de link opent'; vrij = true; }
    else if (id === 'codex' && !laatst) status = 'Nog niet gekoppeld: Codex in ChatGPT aan de repo hjdk-api koppelen';
    else if (['claude-1', 'claude-2'].includes(id) && !acc['aan|' + id]) status = 'Oppakker staat niet aan';
    else if (!laatst) status = 'Nog nooit gezien';
    else if (nu - laatst > STIL_UITVOERDER * 6e4) status = 'Stil sinds ' + uurCur(laatst) + ' (vaak de limiet)';
    else { status = 'Beschikbaar · laatst ' + uurCur(laatst); vrij = true; }
    const v = acc['voorraad|' + id], vt = voorraadTempo(v, nu);
    const voorraad = v && !vt.verlopen ? Math.round(v.gebruikt) + '% gebruikt' + (v.reset ? ', reset ' + new Date(tijd(v.reset)).toLocaleString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' }) : ', resetmoment onbekend') + (vt.tempo != null ? (vt.zuinig ? ' · te snel (tempo ' + vt.tempo + '): zwaar werk gaat naar een ander account' : ' · tempo ' + vt.tempo + ', ruim') : vt.zuinig ? ' · bijna op: zwaar werk gaat naar een ander account' : '') + ' (gemeld ' + uurCur(tijd(v.t)) + ')' : '';
    const modellen = {}; for (const x of klaar) if (x.model) modellen[x.model] = (modellen[x.model] || 0) + 1;
    return { id, naam, rol: ROL[id], status, voorraad, zuinig: !!(v && vt.zuinig), vrij, bezig, klaar: klaar.length, onos: klaar.filter(x => x.output).length,
      minuten: klaar.reduce((s, x) => s + (Number(x.minuten) || 0), 0), kosten: Math.round(klaar.reduce((s, x) => s + (Number(x.kosten) || 0), 0) * 100) / 100, modellen };
  });
  const open = taken.filter(x => x.status === 'wacht' && !(tijd(x.nietVoor) > nu));
  const oudste = open.reduce((m, x) => Math.min(m, tijd(x.t) || nu), nu);
  const stilBezig = taken.filter(x => x.status === 'bezig' && nu - (tijd(x.hart || x.pakT || x.t) || nu) > STIL_MIN * 6e4).length;
  const zwaarte = {}; for (const x of taken.filter(y => y.status === 'klaar' && dagCur(tijd(y.klaarT) || 0) === vandaag)) {
    const z = x.zwaarte || 'gewoon', r = zwaarte[z] = zwaarte[z] || { aantal: 0, modellen: {}, onos: 0, minuten: 0 };
    r.aantal++; if (x.output) r.onos++; r.minuten += Number(x.minuten) || 0; if (x.model) r.modellen[x.model] = (r.modellen[x.model] || 0) + 1; }
  const vrijNu = uitvoerders.filter(u => u.vrij && !['chat', 'gateway'].includes(u.id)).map(u => u.naam);
  return { t: new Date(nu).toISOString(), uitvoerders, wachtrij: { open: open.length, oudsteMin: open.length ? Math.round((nu - oudste) / 6e4) : 0, stilBezig },
    zwaarte, standaardModel: MODEL, gwVandaag, gwPlafond: GATEWAY_DAG,
    regel: 'Elke taak gaat naar wie vrij is: Claude 1 (elke 10 minuten), ChatGPT (elk half uur) of Claude 2, codeerwerk ook naar Codex. Geeft een uitvoerder ' + STIL_MIN + ' minuten geen hartslag, of meldt hij zijn limiet, dan neemt een ander de taak over. Zijn alle accounts op, dan opent de taak in een gewone chat via de link, en pas daarna de AI Gateway tot $' + GATEWAY_DAG + ' per dag.',
    kort: vrijNu.length ? 'Nu vrij: ' + vrijNu.join(', ') + '.' : 'Geen account vrij: taken gaan naar een gewone chat via de link.' };
}

const mod = m => Object.entries(m || {}).map(([k, v]) => k + ' ' + v).join(', ');
export function capaciteitHtml(c) { // zelfstandig: draait ook in de browser (EXECUTIVE_SCRIPT)
  if (!c) return '';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const mod = m => Object.entries(m || {}).map(([k, v]) => k + ' ' + v).join(', ');
  const w = c.wachtrij;
  return '<section class="cap"><h2>Uitvoering · wie doet het werk</h2><p><strong>' + esc(c.kort) + '</strong> ' + w.open + ' ' + (w.open === 1 ? 'taak wacht' : 'taken wachten') + (w.open ? ', de oudste ' + w.oudsteMin + ' minuten' : '') + (w.stilBezig ? '. ' + w.stilBezig + ' zonder hartslag, die worden overgenomen' : '') + '.</p>' +
    '<div class="dist-scroll"><table class="dist-tabel"><thead><tr><th>Uitvoerder</th><th>Status</th><th>Vandaag</th></tr></thead><tbody>' +
    c.uitvoerders.map(u => '<tr><td><strong>' + esc(u.naam) + '</strong><br>' + esc(u.rol) + '</td><td>' + esc(u.status) + (u.voorraad ? '<br>Voorraad: ' + esc(u.voorraad) : '') + '</td><td>' + u.klaar + ' klaar' + (u.onos ? ' · ' + u.onos + ' met OnO' : '') + (u.bezig ? ' · ' + u.bezig + ' bezig' : '') + (u.minuten ? ' · ' + u.minuten + ' min' : '') + (u.kosten ? ' · $' + u.kosten : '') + (Object.keys(u.modellen).length ? '<br>' + esc(mod(u.modellen)) : '') + '</td></tr>').join('') +
    '</tbody></table></div><details class="dist-proj"><summary>Model per zwaarte en de regel</summary><p>' + esc(c.regel) + '</p>' +
    ['licht', 'gewoon', 'zwaar'].map(z => { const r = c.zwaarte[z]; return '<p><strong>' + z[0].toUpperCase() + z.slice(1) + '</strong> · standaard ' + esc(c.standaardModel[z]) + ' · vandaag ' + (r ? r.aantal + ' klaar, ' + r.onos + ' met OnO' + (Object.keys(r.modellen).length ? ', gebruikt: ' + esc(mod(r.modellen)) : ', model niet gemeld') : 'niets') + '</p>'; }).join('') +
    '<p>Hoeveel tokens een account nog heeft geven Claude en ChatGPT niet vrij. Zeg het tegen een chat ("Claude 1 op 26%, reset donderdag") of meld het met ?zet={"voorraad":{"account":"claude-1","gebruikt":26,"reset":"<ISO>"}}. Gaat een account sneller door zijn voorraad dan de tijd tot de reset, dan laat het zwaar werk aan ChatGPT of Claude 2. Verder ziet dit overzicht het aan stilte en aan een gemelde limiet. Live functies voor bezoekers (chats op de sites) gebruiken de AI Gateway apart; die tellen niet mee in het plafond van $' + c.gwPlafond + '.</p></details></section>';
}

export function capaciteitTekst(c) {
  return ['CAPACITEIT ' + c.t.slice(0, 16) + ' UTC', c.kort, 'Wachtrij: ' + c.wachtrij.open + ' open, oudste ' + c.wachtrij.oudsteMin + ' min, ' + c.wachtrij.stilBezig + ' bezig zonder hartslag.', '',
    ...c.uitvoerders.map(u => '- ' + u.naam + ' (' + u.rol + '): ' + u.status + ' · vandaag ' + u.klaar + ' klaar, ' + u.onos + ' met OnO, ' + u.bezig + ' bezig' + (u.voorraad ? ' · voorraad ' + u.voorraad : '') + (Object.keys(u.modellen).length ? ' · ' + mod(u.modellen) : '')),
    '', c.regel, 'Limiet melden: /api/mm/dashboard?zet={"limiet":{"account":"claude-1","tot":"<ISO>","reden":"usage limit"}}', 'Voorraad melden: /api/mm/dashboard?zet={"voorraad":{"account":"claude-1","gebruikt":26,"reset":"<ISO>","venster":"week|5u"}}'].join('\n') + '\n';
}
