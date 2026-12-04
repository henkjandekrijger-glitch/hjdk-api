// Kanalenkaart (Henkjan 1 dec 2026 11:41: "JA dat moeten we dan maken. We moeten alle kanalen voor alle projecten inrichten en testen betaald
// en niet betaald. En de totale distributie lerend maken voor ALLE projecten. Organiseer dat op hnkjn.me." en 11:46: "Ja projecten zelf ook de
// distributie laten zien denk ik. Ja 6. Dit zijn lerende OnO's voor dat project. En voor heel hnkjn.me.")
// - Per project x kanaal (organisch en betaald) één status: werkt (stuk geplaatst en gemeten in 14 dagen, paspoortgeheugen), ingericht-ongetest
//   (account er, nog geen gemeten stuk), account-ontbreekt (zinvol, nog geen account), niet-zinvol (met reden) of geblokkeerd (met reden).
// - Basis per cel in data/kanalen.json (accounts, redenen, voorbereide nieuwe accounts, voorspellingen, betaalde testplannen); de meting komt live
//   uit het paspoort. De kaart wordt opgebouwd bij elke vorm=distributie (dagelijkse distributie-ronde) en bewaard in kv (mm:distributie:kaart),
//   zodat hnkjn.me hem zonder zware lezing toont: project Distributie (Facilitair) de hele kaart, elk project zijn eigen rij.
// - Lerende OnO's: per project één kanaal-OnO (hoogstens 3 kanalen, op hefboom) en één "Distributie leert: <project>", plus één voor heel hnkjn.me
//   in project dashboard. registreerOnOs is idempotent op titel; de ronde meet ze na.
import INV from '../data/kanalen.json' with { type: 'json' };
import { DIST_PROJECTEN, aggregeer, sterksteLessen } from './distributie-regie.js';

const HOST = 'https://hjdk-api-henq.vercel.app';
const DAG = 864e5;
const N = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
export const KAART_KEY = 'mm:distributie:kaart';
export const KAART_LINK = HOST + '/dashboard?project=distributie';

// zernio: kan Zernio er posten of adverteren (accounts_list/platformlijst 1 dec 2026)? false = eigen route (site, Mailmind, push-netwerken, forums buiten Reddit).
export const KANALEN = Object.freeze([
  { id: 'site', naam: 'Eigen site en SEO', soort: 'organisch', media: ['site'], zernio: false, route: 'ZICHT en Demand Radar' },
  { id: 'mail', naam: 'Mail', soort: 'organisch', media: ['mail'], zernio: false, route: 'Mailmind' },
  { id: 'youtube', naam: 'YouTube', soort: 'organisch', media: ['youtube'], zernio: true },
  { id: 'tiktok', naam: 'TikTok', soort: 'organisch', media: ['tiktok'], zernio: true },
  { id: 'instagram', naam: 'Instagram', soort: 'organisch', media: ['instagram'], zernio: true },
  { id: 'facebook', naam: 'Facebook', soort: 'organisch', media: ['facebook'], zernio: true },
  { id: 'pinterest', naam: 'Pinterest', soort: 'organisch', media: ['pinterest'], zernio: true },
  { id: 'linkedin', naam: 'LinkedIn-pagina', soort: 'organisch', media: ['linkedin'], zernio: true },
  { id: 'x', naam: 'X', soort: 'organisch', media: ['x'], zernio: true },
  { id: 'threads', naam: 'Threads', soort: 'organisch', media: ['threads'], zernio: true },
  { id: 'bluesky', naam: 'Bluesky', soort: 'organisch', media: ['bluesky'], zernio: true },
  { id: 'telegram', naam: 'Telegram', soort: 'organisch', media: ['telegram'], zernio: true },
  { id: 'whatsapp', naam: 'WhatsApp-kanaal', soort: 'organisch', media: ['whatsapp'], zernio: false, route: 'WhatsApp-kanalen hebben geen publieke API: eigen WhatsApp-MCP' },
  { id: 'forums', naam: 'Reddit, Quora, Tripadvisor', soort: 'organisch', media: ['reddit', 'quora', 'tripadvisor', 'forum'], zernio: false, route: 'Reddit kan via Zernio; Quora en Tripadvisor via de distributielus' },
  { id: 'propeller', naam: 'PropellerAds', soort: 'betaald', media: ['propeller'], zernio: false, route: 'propellerads-mcp' },
  { id: 'mondiad', naam: 'Mondiad', soort: 'betaald', media: ['mondiad'], zernio: false, route: 'Mondiad-MCP' },
  { id: 'mgid', naam: 'MGID', soort: 'betaald', media: ['mgid'], zernio: false, route: 'MGID-MCP' },
  { id: 'richads', naam: 'RichAds', soort: 'betaald', media: ['richads'], zernio: false, route: 'RichAds-MCP' },
  { id: 'gads', naam: 'Google Ads', soort: 'betaald', media: ['gads'], zernio: true },
  { id: 'bing', naam: 'Microsoft Ads', soort: 'betaald', media: ['bing'], zernio: true },
  { id: 'tiktok-ads', naam: 'TikTok Ads', soort: 'betaald', media: ['tiktok-ads'], zernio: true },
  { id: 'meta', naam: 'Meta-advertenties', soort: 'betaald', media: ['meta'], zernio: true },
  { id: 'pinterest-ads', naam: 'Pinterest Ads', soort: 'betaald', media: ['pinterest-ads'], zernio: true },
  { id: 'amazon-ads', naam: 'Amazon Ads', soort: 'betaald', media: ['amazon-ads'], zernio: true }
]);
export const STATUS = Object.freeze({ w: 'werkt', i: 'ingericht-ongetest', o: 'account-ontbreekt', n: 'niet-zinvol', b: 'geblokkeerd', x: 'uit-door-henkjan' });
export const UIT_KEY = 'mm:distributie:kanaaluit'; // Henkjan 2 dec 2026: "Ik moet een kanaal heel makkelijk kunnen elimineren": {"<project>|<kanaal>":{t}}
const BASIS = { account: 'i', geen: 'o', nee: 'n', blok: 'b', elders: 'w' };

export function basisVan(project, kanaal, inv = INV) {
  const e = inv.projecten?.[project]?.[kanaal] || inv.standaard?.[kanaal] || inv.standaard?.['*'] || ['nee', ''];
  return { basis: e[0], tekst: String(e[1] || '') };
}
// Toegepast of niet, per les en project (laatste 7 dagen), op hetzelfde kenmerk als het paspoortgeheugen.
export function lesToepassing(stukken, lessen, KENMERKEN = [], nu = Date.now()) {
  const grens = nu - 7 * DAG, grens14 = nu - 14 * DAG, uit = {};
  const fn = naam => (KENMERKEN.find(([k]) => k === naam || String(naam).startsWith(k)) || [])[1];
  for (const p of DIST_PROJECTEN) {
    uit[p.id] = lessen.map(l => {
      const f = fn(l.kenmerk);
      const eigen = (stukken || []).filter(st => st && st.medium === l.medium && st.status !== 'afgewezen' && (st.voor?.project === p.id || (p.match && (!st.voor?.project || st.voor.project === 'overig') && p.match.test(String(st.voor?.pagina || '')))));
      const t = st => Date.parse(st.laatst ? st.laatst + 'T12:00:00Z' : st.t);
      const s14 = eigen.filter(st => t(st) >= grens14), s7 = eigen.filter(st => t(st) >= grens);
      if (!s14.length) return 'geen stukken';
      let met = 0; for (const st of s7) { let w = ''; try { w = f && st.inhoud ? f(st) : ''; } catch (e) { w = ''; } if (w === l.waarde) met++; }
      return l.oordeel === 'werkt' ? (met > 0 ? 'toegepast' : 'niet') : (s7.length && met === 0 ? 'toegepast' : 'niet');
    });
  }
  return uit;
}

// x = distributieData (7 dagen, poort, ads, OnO), d14 = aggregeer over 14 dagen, toepassing = lesToepassing
export function bouwKaart({ x = { projecten: [], lessen: [] }, d14 = {}, toepassing = {}, inv = INV, nu = Date.now(), uit = {} } = {}) {
  const n = { w: 0, i: 0, o: 0, n: 0, b: 0, x: 0 };
  const lessen = (x.lessen || []).slice(0, 3).map(l => (l.oordeel === 'werkt' ? 'Werkt' : 'Werkt niet') + ': ' + l.kenmerk + ' "' + l.waarde + '" op ' + l.medium + ' (doel ' + l.doel + ', ' + (l.verschil >= 0 ? '+' : '') + l.verschil + '% ' + l.wat + ', ' + l.stukken + ' stukken)');
  const p = DIST_PROJECTEN.map(dp => {
    const r = (x.projecten || []).find(y => y.id === dp.id) || {};
    const a = d14[dp.id] || { kanalen: {} };
    const c = {};
    for (const k of KANALEN) {
      const { basis, tekst } = basisVan(dp.id, k.id, inv);
      const m = k.media.reduce((s, md) => { const q = a.kanalen?.[md]; if (q) { s.s += q.stukken; s.g += q.gemeten; s.kl += q.kliks; s.e += q.echt; s.u += q.uitkomsten; s.ko += q.kosten; } return s; }, { s: 0, g: 0, kl: 0, e: 0, u: 0, ko: 0 });
      const code = uit[dp.id + '|' + k.id] ? 'x' : m.g > 0 ? 'w' : BASIS[basis] || 'n'; // uit = Henkjan zette dit kanaal voor dit project uit: niets plaatsen, geen account maken
      n[code]++;
      const laatste = k.media.map(md => a.kanalen?.[md]?.laatste).filter(Boolean).sort((x, y) => String(y.t).localeCompare(String(x.t)))[0] || null;
      c[k.id] = [code, tekst + (m.g > 0 && basis === 'blok' ? ' (wel gemeten in 14 dagen)' : ''), m.s ? [m.s, Math.round(m.kl), Math.round(m.e), Math.round(m.u * 10) / 10, Math.round(m.ko * 100) / 100] : null, laatste];
    }
    const t = toepassing[dp.id] || [];
    const niet = (x.lessen || []).slice(0, 3).map((l, i) => ({ l, s: t[i] })).filter(q => q.s === 'niet').map(q => q.l.kenmerk + ' "' + q.l.waarde + '" op ' + q.l.medium + (q.l.oordeel === 'werkt' ? ' (werkt: toepassen)' : ' (werkt niet: weglaten)'));
    return { id: dp.id, naam: dp.naam, c, d7: [N(r.stukken7), N(r.kliks7), N(r.echt7), N(r.uitkomsten7)], poort: r.poort || 'onbekend', ads: r.ads ? (r.ads.mag ? 'ja' : 'nee') + ': ' + String(r.ads.reden || '').slice(0, 220) : '', les: niet };
  });
  // per les: welke projecten passen hem nog niet toe (per kanaal van de les)
  const lesNiet = (x.lessen || []).slice(0, 3).map((l, i) => ({ les: lessen[i], kanaal: l.medium, projecten: p.filter(q => (toepassing[q.id] || [])[i] === 'niet').map(q => q.naam) }));
  return { t: new Date(nu).toISOString(), k: KANALEN.map(k => [k.id, k.naam, k.soort, k.zernio ? 1 : 0]), p, n, lessen, lesNiet, nieuw: (inv.nieuw || []).map(a => ({ ...a })), plannen: inv.testplannen || [], bron: inv.bron || '' };
}

const LABEL = { w: 'Werkt', i: 'Ingericht, ongetest', o: 'Account ontbreekt', n: 'Niet zinvol', b: 'Geblokkeerd', x: 'Uit (Henkjan: niet gebruiken)' };
export function kaartTekst(k) {
  if (!k) return 'KANALENKAART: nog niet opgebouwd.\n';
  const L = ['KANALENKAART (' + k.t.slice(0, 16).replace('T', ' ') + ' UTC; werkt = stuk geplaatst en gemeten in 14 dagen; zie ' + KAART_LINK + ')',
    'Cellen: ' + Object.entries(k.n).filter(([c]) => LABEL[c]).map(([c, v]) => LABEL[c].toLowerCase() + ' ' + v).join(', ') + '.'];
  for (const [id, naam, soort] of k.k) {
    const per = { w: [], i: [], o: [], b: [], x: [] };
    for (const p of k.p) { const c = p.c[id]; if (c && per[c[0]]) per[c[0]].push(p.id + (c[2] ? '(' + c[2][0] + ' st, ' + c[2][1] + ' kl, ' + c[2][3] + ' uit)' : '')); }
    L.push('- ' + naam + ' [' + soort + ']: ' + ['w', 'i', 'o', 'b', 'x'].filter(s => per[s].length).map(s => LABEL[s].toLowerCase() + ' ' + per[s].join(' ')).join(' | '));
  }
  if (k.lesNiet?.length) { L.push('LESSEN NOG NIET TOEGEPAST (per kanaal van de les):'); for (const x of k.lesNiet) L.push('- ' + x.les + ': ' + (x.projecten.length ? x.projecten.join(', ') : 'alle projecten met stukken op ' + x.kanaal + ' passen hem toe')); }
  L.push('UIT DOOR HENKJAN: een kanaal met status uit is voor dat project uitgezet; plaats er niets, maak er geen account voor en stel er geen vraag over.');
  L.push('ACCOUNTS VOORBEREID (Henkjan maakt ze in één sessie; daarna koppelt de ronde ze in Zernio): ' + k.nieuw.map(a => a.project + '/' + a.kanaal + ' ' + a.handle + ' (' + a.actie + ')').join('; '));
  L.push('BETAALDE TESTPLANNEN (mandaat B, poort open): ' + k.plannen.map(t => t.project + ' op ' + t.net + ': ' + t.budget + '; stop: ' + t.stop).join(' | '));
  return L.join('\n') + '\n';
}

// Zelfstandige weergave (gaat als tekst mee naar de browser, dus geen verwijzingen naar iets buiten deze functie).
// ids = projecten om te tonen (projectpagina); zonder ids de hele kaart (project Distributie).
export function kanalenKaartHtml(k, ids) {
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (!k || !k.p) return '';
  const L = { w: 'Werkt', i: 'Ingericht, ongetest', o: 'Account ontbreekt', n: 'Niet zinvol', b: 'Geblokkeerd', x: 'Uit' };
  const naamK = id => (k.k.find(x => x[0] === id) || [id, id])[1];
  const meting = m => m ? m[0] + ' stukken · ' + m[1] + ' kliks · ' + m[2] + ' echte mensen · ' + m[3] + ' uitkomsten' + (m[4] ? ' · $' + m[4] : '') : 'Geen stuk in 14 dagen';
  const stand = 'Stand ' + new Date(k.t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' }) + ' Curaçao';
  const project = (p, kop) => {
    const tel = { w: 0, i: 0, o: 0, b: 0 }; const rijen = k.k.filter(x => p.c[x[0]] && p.c[x[0]][0] !== 'n' && p.c[x[0]][0] !== 'x').map(x => { const c = p.c[x[0]]; tel[c[0]]++; return '<tr><td>' + esc(x[1]) + (x[2] === 'betaald' ? ' · betaald' : '') + '</td><td><strong>' + esc(L[c[0]]) + '</strong>' + (c[1] ? '<br>' + esc(c[1]) : '') + '</td><td>' + esc(meting(c[2])) + '</td></tr>'; }).join('');
    const nee = k.k.filter(x => p.c[x[0]] && p.c[x[0]][0] === 'n').map(x => x[1]);
    const werkt = k.k.filter(x => p.c[x[0]] && p.c[x[0]][0] === 'w').map(x => x[1]);
    return '<details class="dist-proj"><summary><strong>' + esc(kop || 'Distributie') + '</strong> · ' + (werkt.length ? 'werkt op ' + esc(werkt.join(', ')) : 'nog geen kanaal met gemeten resultaat') + (tel.o ? ' · ' + tel.o + ' account' + (tel.o === 1 ? '' : 's') + ' te maken' : '') + '</summary>' +
      '<p>7 dagen · ' + p.d7[0] + ' stukken · ' + p.d7[1] + ' kliks · ' + p.d7[2] + ' echte mensen · ' + p.d7[3] + ' uitkomsten</p>' +
      '<p>Uitkomstpoort · ' + esc(p.poort) + (p.ads ? ' · Adverteren ' + esc(p.ads) : '') + '</p>' +
      (p.les && p.les.length ? '<p><strong>Lessen nog niet toegepast</strong> · ' + esc(p.les.join(' · ')) + '</p>' : '') +
      '<div class="dist-scroll"><table class="dist-tabel"><thead><tr><th>Kanaal</th><th>Status</th><th>14 dagen</th></tr></thead><tbody>' + rijen + '</tbody></table></div>' +
      (nee.length ? '<p>Niet zinvol · ' + esc(nee.join(', ')) + '</p>' : '') + '<p>' + esc(stand) + '</p></details>';
  };
  if (ids && ids.length) return ids.map(id => k.p.find(p => p.id === id)).filter(Boolean).map(p => project(p, ids.length > 1 ? 'Distributie ' + p.naam : 'Distributie')).join('');
  // Henkjan 2 dec 2026: "ik moet hier een project pill kiezen en dan is distributie getoond en of actief en laatste gepost en laatste actie op die post. of ad."
  // kies = project-id: per kanaal Stand, Laatste post of advertentie (datum, titel, link) en Laatste reactie (weergaven, kliks, reacties, echte mensen).
  const datum = t => { try { return new Date(t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' }); } catch (e) { return ''; } };
  const pills = kies => '<div class="actions gelijk dist-pills">' + ['<button type="button" class="choice' + (!kies ? ' primary' : '') + '" data-dist-project="">Alle</button>'].concat(k.p.filter(p => Object.values(p.c).some(c => c[0] !== 'n')).map(p => '<button type="button" class="choice' + (kies === p.id ? ' primary' : '') + '" data-dist-project="' + esc(p.id) + '">' + esc(p.naam) + '</button>')).join('') + '</div>';
  if (arguments[2] !== undefined) {
    // Henkjan 2 dec 2026: "ik klik gewoon twee pills aan en dan zie ik het overzicht NIET met dubbele pills": Distributie + projectpill bovenaan; hier geen eigen pills (vierde argument)
    const zonder = arguments[3] === true, pl = zonder ? () => '' : pills;
    const kiesAlle = Array.isArray(arguments[2]) ? arguments[2].filter(id => k.p.some(p => p.id === id)) : null;
    if (kiesAlle) return kiesAlle.length ? kiesAlle.map(id => kanalenKaartHtml(k, null, id, true)).join('') : '<p>Voor dit project is nog geen distributie ingericht.</p>';
    const kies = arguments[2];
    if (kies) {
      const p = k.p.find(q => q.id === kies); if (!p) return pl('');
      const standVan = c => c[0] === 'w' ? 'Actief' : c[0] === 'i' ? 'Klaar, nog niet gebruikt' : c[0] === 'o' ? 'Account maken' : c[0] === 'b' ? 'Geblokkeerd' : 'Niet actief';
      const volg = { w: 0, i: 1, o: 2, b: 3 };
      const uitK = k.k.filter(x => p.c[x[0]] && p.c[x[0]][0] === 'x');
      const rij = k.k.filter(x => p.c[x[0]] && p.c[x[0]][0] !== 'n' && p.c[x[0]][0] !== 'x').sort((x, y) => (volg[p.c[x[0]][0]] ?? 4) - (volg[p.c[y[0]][0]] ?? 4)).map(x => {
        const c = p.c[x[0]], l = c[3];
        if (l && l.link && !/^https?:\/\//i.test(l.link)) l.link = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(l.link) ? 'https://' + l.link : ''; // geen link die nergens heen wijst
        if (l && l.titel && !/\s/.test(l.titel) && /[-\/]/.test(l.titel)) l.titel = l.titel.split('/').filter(Boolean).pop().replace(/-/g, ' '); // slug als titel wordt leesbaar
        const post = l ? esc(datum(l.t)) + (l.ad ? ' · advertentie' : '') + (l.titel ? '<br>' + (l.link ? '<a href="' + esc(l.link) + '" target="_blank" rel="noopener">' + esc(l.titel) + '</a>' : esc(l.titel)) : (l.link ? '<br><a href="' + esc(l.link) + '" target="_blank" rel="noopener">bekijk</a>' : '')) : 'Nog niets geplaatst in 14 dagen';
        const r = l && l.c ? [l.c.vert ? l.c.vert + ' weergaven' : '', l.c.kliks != null ? l.c.kliks + ' kliks' : '', l.c.inzet ? l.c.inzet + ' reacties' : '', l.c.echt ? l.c.echt + ' echte mensen' : ''].filter(Boolean).join(' · ') + (l.c.gt ? '<br>gemeten ' + esc(datum(l.c.gt)) : '') : '';
        const knop = c[0] === 'w' ? '' : '<br><button type="button" class="choice kanaal-uit" data-kanaal-uit="' + esc(x[0]) + '" data-kanaal-project="' + esc(p.id) + '">Niet gebruiken</button>';
        return '<tr><td><strong>' + esc(x[1]) + '</strong>' + (x[2] === 'betaald' ? '<br>betaald' : '') + '</td><td><strong>' + standVan(c) + '</strong>' + knop + '</td><td>' + post + '</td><td>' + (r || (l ? 'Nog geen reactie gemeten' : '')) + '</td></tr>';
      }).join('');
      return '<section class="dist-kaart">' + pl(kies) + '<h2>Distributie ' + esc(p.naam) + '</h2><p>7 dagen · ' + p.d7[0] + ' stukken · ' + p.d7[1] + ' kliks · ' + p.d7[2] + ' echte mensen · ' + p.d7[3] + ' uitkomsten</p>' +
        '<div class="dist-scroll"><table class="dist-tabel"><thead><tr><th>Kanaal</th><th>Stand</th><th>Laatste post</th><th>Laatste reactie</th></tr></thead><tbody>' + rij + '</tbody></table></div>' + (uitK.length ? '<p><strong>Niet gebruikt</strong> (' + uitK.length + ') · uitgezet, er gebeurt niets meer op</p><div class="actions gelijk">' + uitK.map(x => '<button type="button" class="choice" data-kanaal-terug="' + esc(x[0]) + '" data-kanaal-project="' + esc(p.id) + '">' + esc(x[1]) + ' terugzetten</button>').join('') + '</div>' : '') + '<p>' + esc(stand) + '</p></section>';
    }
    return pl('') + kanalenKaartHtml(k);
  }
  // Henkjan 1 dec 2026 15:19: "Totaal onoverzichtelijk. Ik moet overzicht hebben met alle kanalen actief en niet actief of aandacht nodig in heel
  // eenvoudig overzicht." Eén tabel, één regel per kanaal: Aandacht nodig, Actief of Niet actief, met waar en wat. Details achter één regel.
  const kol = ['w', 'i', 'o', 'b'];
  const matrix = '<div class="dist-scroll"><table class="dist-tabel"><thead><tr><th>Kanaal</th>' + kol.map(s => '<th>' + L[s] + '</th>').join('') + '</tr></thead><tbody>' +
    k.k.map(x => '<tr><td><strong>' + esc(x[1]) + '</strong>' + (x[2] === 'betaald' ? '<br>betaald' : '') + '</td>' + kol.map(s => '<td>' + esc(k.p.filter(p => p.c[x[0]] && p.c[x[0]][0] === s).map(p => p.naam).join(', ')) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const pn = id => (k.p.find(p => p.id === id) || {}).naam || id;
  const actieNaam = a => ({ maken: 'account maken', koppelen: 'opnieuw koppelen', akkoord: 'akkoord geven' }[a.actie] || a.actie);
  const rijen = k.k.map(x => {
    const id = x[0], bij = s => k.p.filter(p => p.c[id] && p.c[id][0] === s);
    const w = bij('w'), i = bij('i');
    const som = j => w.reduce((t, p) => t + (Number(p.c[id][2] && p.c[id][2][j]) || 0), 0), stuks = som(0), mensen = som(2);
    const taken = (k.nieuw || []).filter(a => a.kanaal === id);
    // Aandacht = iets wat nu klaarstaat om te doen (kapotte koppeling, account maken, akkoord), per handeling gebundeld; de stappen onder de tabel.
    const perActie = {}; for (const a of taken) (perActie[actieNaam(a)] = perActie[actieNaam(a)] || []).push(pn(a.project) + ' ' + a.minuten + ' min');
    const aandacht = Object.entries(perActie).map(([act, ps]) => '<strong>' + esc(act[0].toUpperCase() + act.slice(1)) + '</strong>: ' + esc(ps.join(', ')));
    const namen = ps => ps.length > 3 ? ps.length + ' projecten' : ps.map(p => p.naam).join(', ');
    const regels = [];
    if (aandacht.length) regels.push(aandacht.join('<br>'));
    if (w.length) regels.push('Actief bij ' + esc(namen(w)) + ' · 14 dagen ' + stuks + ' stukken' + (mensen ? ', ' + mensen + ' echte mensen' : ''));
    if (i.length) regels.push('Klaar bij ' + esc(namen(i)) + ', nog niet getest');
    const stand = aandacht.length ? 'Aandacht nodig' : w.length ? 'Actief' : 'Niet actief';
    return { stand, html: '<tr><td><strong>' + esc(x[1]) + '</strong>' + (x[2] === 'betaald' ? '<br>betaald' : '') + '</td><td><strong>' + stand + '</strong></td><td>' + (regels.join('<br>') || 'Niet in gebruik') + '</td></tr>' };
  });
  const orde = { koppelen: 0, akkoord: 1, maken: 2 };
  const stappen = (k.nieuw || []).slice().sort((x, y) => (orde[x.actie] ?? 3) - (orde[y.actie] ?? 3) || (Number(x.minuten) || 0) - (Number(y.minuten) || 0));
  const volg = { 'Aandacht nodig': 0, 'Actief': 1, 'Niet actief': 2 };
  const tel = s => rijen.filter(r => r.stand === s).length;
  return '<section class="dist-kaart">' +
    '<h2>Kanalen · ' + tel('Actief') + ' actief · ' + tel('Aandacht nodig') + ' aandacht nodig · ' + tel('Niet actief') + ' niet actief</h2>' +
    '<div class="dist-scroll"><table class="dist-tabel"><thead><tr><th>Kanaal</th><th>Stand</th><th>Waar en wat</th></tr></thead><tbody>' +
    rijen.slice().sort((x, y) => volg[x.stand] - volg[y.stand]).map(r => r.html).join('') + '</tbody></table></div>' +
    (stappen.length ? '<details class="dist-proj"><summary>Stappen voor wat aandacht nodig heeft · ' + stappen.length + ' · ' + stappen.reduce((t, a) => t + (Number(a.minuten) || 0), 0) + ' min</summary><ol>' + stappen.map(a => '<li><strong>' + esc(naamK(a.kanaal)) + ' · ' + esc(pn(a.project)) + '</strong> · ' + esc(actieNaam(a)) + ' · ' + esc(a.minuten) + ' min<br>' + esc(a.stappen) + (a.bio ? '<br>Bio: ' + esc(a.bio) : '') + (a.link ? '<br>Link: ' + esc(a.link) : '') + '</li>').join('') + '</ol></details>' : '') +
    '<details class="dist-proj"><summary>Details per project · ' + esc(stand) + '</summary>' + matrix + k.p.map(p => project(p, p.naam)).join('') + '</details></section>';
}

// Lerende OnO's (idempotent op titel). d = dashboardstand met sturing.rijen (doelversie en eenheid per project).
export function onoPlan(k, d, inv = INV) {
  const rijen = d?.sturing?.rijen || [], uit = [];
  const vk = inv.voorspellingen?.kanaal || {}, vl = inv.voorspellingen?.leert || {};
  for (const p of k.p) {
    const r = rijen.find(x => x.id === p.id); const g = r?.doel; if (!g?.versie || !g?.eenheid) continue;
    const v = vk[p.id];
    if (v) {
      const kan = (v.kanalen || []).filter(id => ['o', 'i', 'b'].includes(p.c[id]?.[0])).slice(0, 3);
      if (kan.length) uit.push({ project: p.id, titel: 'Kanaal ' + kan.map(id => (KANALEN.find(x => x.id === id) || {}).naam || id).join(', ') + ' inrichten en testen voor ' + p.naam, soort: 'kanaal', eenheid: g.eenheid, doelversie: g.versie, waarde: v.waarde, laag: v.laag, hoog: v.hoog, meetmoment: '2026-12-15T16:00:00Z',
        onderbouwing: 'Nieuw kanaal begint bij nul volgers; eerste twee weken eerlijk klein. Accounts zijn voorbereid op de kanalenkaart; Henkjan maakt ze in één sessie, de distributie-ronde koppelt in Zernio en plaatst 1 native + 1 trend per dag met paspoort.' });
    }
    const w = vl[p.id];
    if (w) uit.push({ project: p.id, titel: 'Distributie leert: ' + p.naam, soort: 'leert', eenheid: g.eenheid, doelversie: g.versie, waarde: w.waarde, laag: w.laag, hoog: w.hoog, meetmoment: '2026-12-08T16:00:00Z',
      onderbouwing: 'De dagelijkse ronde past de 3 sterkste getoetste lessen over alle kanalen toe in dit project (kolom lessen nog niet toegepast). Extra outcome in 7 dagen door toegepaste lessen tegen het eigen gemiddelde per stuk; overdracht is een proef, dus klein.' });
  }
  const gh = inv.voorspellingen?.geheel; const r = rijen.find(x => x.id === (gh?.project || 'dashboard'));
  if (gh && r?.doel?.versie) uit.push({ project: gh.project, titel: 'Distributie leert: heel hnkjn.me', soort: 'geheel', eenheid: gh.eenheid, doelversie: r.doel.versie, waarde: gh.waarde, laag: gh.laag, hoog: gh.hoog, meetmoment: '2026-12-08T16:00:00Z',
    onderbouwing: 'Telt per week hoeveel keer een getoetste les uit de kanalenkaart in een ander project is toegepast (project x les), met het outcome-effect per project apart; nameting door de dagelijkse distributie-ronde.' });
  return uit;
}

export async function registreerOnOs(kv, k, d, wie = 'distributie-regie', nu = Date.now(), deps = null) {
  const O = deps?.output || await import('./output.js'), R = deps?.regie || await import('./output-regie.js');
  const plan = onoPlan(k, d), uit = [];
  for (const x of plan) {
    const lijst = (await kv.get('mm:dash:out:' + x.project).catch(() => null)) || [];
    const norm = v => String(v || '').replace(/ \(Sealed Intent\)/g, ''); // MyWay heette tot 3 dec 2026 "MyWay (Sealed Intent)": die OnO's blijven dezelfde, geen dubbele
    const zelfde = y => { const t = norm(y.titel || y.wat), xt = norm(x.titel); return x.soort === 'kanaal' ? /^Kanaal /.test(t) && t.endsWith(' voor ' + xt.split(' voor ').pop()) : t === xt; };
    let o = lijst.find(zelfde);
    if (o && o.voorspeld) { uit.push({ project: x.project, titel: x.titel, ref: 'output:' + o.id, bestaand: true }); continue; }
    if (!o) {
      const u = await O.zetOutput(kv, x.project, { wat: x.titel, titel: x.titel.slice(0, 100), intentie: 'Extra ' + x.eenheid + ' tegen ' + x.meetmoment.slice(0, 10) + ': ' + x.onderbouwing.slice(0, 300), metriek: 'nu', richting: 'omhoog', drempel: 0, verwacht: x.waarde + ' (' + x.laag + '-' + x.hoog + ') ' + x.eenheid, oordeel: x.meetmoment.slice(0, 10), link: KAART_LINK }, wie);
      if (!u.ok) { uit.push({ project: x.project, titel: x.titel, fout: u.fout }); continue; }
      o = { id: u.output };
    }
    const v = await R.outputRegieActie(kv, x.project, { actie: 'voorspel', ref: 'output:' + o.id, verwachting: { waarde: x.waarde, laag: x.laag, hoog: x.hoog, eenheid: x.eenheid, periode: x.soort === 'kanaal' ? '2 tot 15 dec 2026' : '7 dagen tot ' + x.meetmoment.slice(0, 10), doelversie: x.doelversie, meetmoment: x.meetmoment, bron: KAART_LINK, onderbouwing: x.onderbouwing } }, wie, nu).catch(e => ({ ok: false, fout: String(e.message || e) }));
    if (v.ok) { const l2 = (await kv.get('mm:dash:out:' + x.project).catch(() => null)) || []; const it = l2.find(y => y.id === o.id); if (it) { it.voorspeld = true; await kv.set('mm:dash:out:' + x.project, l2); } }
    uit.push({ project: x.project, titel: x.titel, ref: 'output:' + o.id, voorspelling: v.ok ? x.waarde + ' ' + x.eenheid : null, fout: v.ok ? undefined : v.fout });
  }
  return uit;
}

export { sterksteLessen, aggregeer };
