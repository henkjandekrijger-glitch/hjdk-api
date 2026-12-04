// Distributie-overzicht uit Clickmind (Henkjan 4 dec 2026: "Ja" op "Zo het nieuwe distributie-overzicht bouwen?", met "uurlijkse telling per
// project en kanaal uit Clickmind"). Eerder: "Ik wil nu alle distributie kanalen checken en meteen hnkjn.me heel goed overzicht ermee maken zodat
// ik altijd meteen zie welke werkt en wat de laatste traffic was die ervan kwam ... Ik kijk per project en totaal overzicht."
// - verkeerOverzicht(verkeer, kaart) rekent de stand van lib/verkeer.js (14 dagen en 24 uur, per project en kanaal) om naar vijf groepen, voor het
//   totaal en per project: Werkt (minstens één echt mens in 14 dagen), Alleen bots (bezoek, geen mens), Geen verkeer (er wordt geplaatst, er
//   komt niemand), Meting klopt niet (herkomst onbekend, platform telt veel meer kliks dan Clickmind, alleen servers op eigen links) en Niet actief.
// - Per project staat bij elk niet-actief kanaal een Activeer met wat klaarstaat, waarop het bouwt en wat Henkjan doet (kanalenkaart-gegevens).
// - verkeerOverzichtHtml(model, kies) is zelfstandig (wordt als tekst naar de browser gestuurd) en tekent het model; geen verwijzingen naar iets buiten.
// Onbekend is onbekend: een uur zonder telling is geen 0 (uurGemeten), een kanaal zonder meting krijgt geen getal.
const N = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const BETAALD = new Set(['propeller', 'mondiad', 'mgid', 'richads', 'clickadu', 'gads', 'bing', 'meta', 'tiktok-ads', 'pinterest-ads', 'amazon-ads']);
const EIGEN_NAMEN = { ai: 'ChatGPT en andere AI', zoek: 'Google en Bing zoeken', shopping: 'Google Shopping (gratis)', mastodon: 'Mastodon', clickadu: 'Clickadu', onbekend: 'Herkomst onbekend', site: 'Eigen links en site' };
export const GROEPEN = ['werkt', 'bots', 'niets', 'meting', 'uit'];
const getal = n => String(Math.round(N(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const mensenTxt = n => Math.round(N(n)) === 1 ? '1 echt mens' : getal(n) + ' echte mensen';
const lijst = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1];
const maxT = (a, b) => (a && b ? (a > b ? a : b) : a || b || '');

function som(rijen) {
  const r = { n: 0, j: 0, m: 0, b: 0, nV: 0, mV: 0, v: '', mt: '' };
  for (const x of rijen) { if (!x) continue; r.n += N(x[0]); r.j += N(x[1]); r.m += N(x[2]); r.b += N(x[3]); r.nV += N(x[4]); r.mV += N(x[5]); r.v = maxT(r.v, x[6]); r.mt = maxT(r.mt, x[7]); }
  return r;
}

// verkeer = verkeerStand (lib/verkeer.js), kaart = kanalenkaart (lib/kanalen-kaart.js, mag ontbreken), nu = ms.
export function verkeerOverzicht(verkeer, kaart, nu = Date.now()) {
  if (!verkeer || !verkeer.p) return null;
  const kk = new Map((kaart?.k || []).map(x => [x[0], { naam: x[1], soort: x[2] }]));
  const naamK = id => EIGEN_NAMEN[id] && !(kk.get(id) && id !== 'ai' && id !== 'site') ? EIGEN_NAMEN[id] : kk.get(id)?.naam || EIGEN_NAMEN[id] || id;
  const betaald = id => BETAALD.has(id) || kk.get(id)?.soort === 'betaald';
  const projNaam = id => id === 'overig' ? 'Overige pagina\'s' : (kaart?.p || []).find(p => p.id === id)?.naam || id;
  const start = verkeer.uurGemeten ? Date.parse(verkeer.uurGemeten) : NaN;
  const nd = Math.min(14, (verkeer.gemeten || []).length), dagTxt = nd >= 14 || !nd ? '14 dagen' : nd === 1 ? '1 dag' : nd + ' dagen'; // dagen waarover echt geteld is (de dagtelling begon op 4 dec 2026); onbekend blijft onbekend
  const uren = Number.isFinite(start) ? Math.max(1, Math.min(24, Math.floor((nu - start) / 36e5) + 1)) : 0; // aantal uren waarover echt geteld is (0 = nog niet gemeten)
  const kanaalIds = ids => { const s = new Set(); for (const p of ids) for (const k of Object.keys(verkeer.p[p] || {})) s.add(k); for (const x of kaart?.k || []) s.add(x[0]); return [...s]; };
  const kaartRij = (pid, ka) => (kaart?.p || []).find(p => p.id === pid)?.c?.[ka] || null;

  function scope(ids) {
    const g = { werkt: [], bots: [], niets: [], meting: [], uit: [] }, tot = { m: 0, m24: 0, mV: 0, n: 0 };
    for (const ka of kanaalIds(ids)) {
      const a = som(ids.map(p => verkeer.p[p]?.[ka]));
      const u = ids.reduce((r, p) => { const x = verkeer.u?.[p]?.[ka]; if (x) for (let i = 0; i < 5; i++) r[i] += N(x[i]); return r; }, [0, 0, 0, 0, 0]);
      const h = ids.reduce((r, p) => { const x = verkeer.h?.[p]?.[ka]; if (x) for (let i = 0; i < 24; i++) r[i] += N(x[i]); return r; }, Array(24).fill(0));
      const kr = ids.map(p => kaartRij(p, ka)).filter(Boolean);
      let stukken = 0, kliks = 0, kosten = 0, laatste = null;
      for (const c of kr) { if (c[2]) { stukken += N(c[2][0]); kliks += N(c[2][1]); kosten += N(c[2][4]); } if (c[3] && (!laatste || String(c[3].t) > String(laatste.t))) laatste = c[3]; }
      const voor = ids.filter(p => p !== 'overig' && N(verkeer.p[p]?.[ka]?.[2]) > 0).map(p => ({ id: p, naam: projNaam(p), m: N(verkeer.p[p][ka][2]) })).sort((x, y) => y.m - x.m);
      const kaartCodes = kr.map(c => c[0]);
      const rij = { id: ka, naam: naamK(ka), betaald: betaald(ka), n: a.n, m: a.m, b: a.b, nV: a.nV, mV: a.mV, v: a.v, mt: a.mt, u0: u[0], u24: u[2], uN: u[3], h: u[2] ? h : null, stukken, kliks: Math.round(kliks), kosten: Math.round(kosten * 100) / 100, laatste: laatste ? { t: laatste.t, titel: laatste.titel || '', link: laatste.link || '', ad: !!laatste.ad } : null, voor: voor.map(x => x.naam), codes: kaartCodes };
      tot.m += a.m; tot.m24 += u[2]; tot.mV += a.mV; tot.n += a.n; if (ka === 'onbekend') tot.onbekend = a.m;
      // Meting klopt niet: de herkomst ontbreekt, het platform telt veel meer kliks dan Clickmind of eigen links kregen alleen servers.
      let meting = '';
      if (ka === 'onbekend' && a.n > 0) meting = getal(a.n) + ' bezoeken zonder kanaal in de link. Wordt hersteld: elke link krijgt zijn kanaal mee.';
      else if (betaald(ka) && kosten > 0 && kliks >= 50 && a.n < kliks / 4) meting = 'Het platform telt ' + getal(kliks) + ' kliks ($' + getal(kosten) + '), Clickmind ziet er ' + getal(a.n) + '. Wordt hersteld.';
      else if (ka === 'site' && a.n >= 20 && a.m === 0) meting = 'Allemaal servers, geen mens. Wordt nagekeken.';
      if (meting) g.meting.push({ ...rij, reden: meting });
      if (a.m >= 1 && ka !== 'onbekend') g.werkt.push(rij);
      else if (a.n > 0 && a.m === 0 && !meting) g.bots.push(rij);
      else if (a.n === 0 && stukken > 0 && ka !== 'onbekend') g.niets.push(rij);
      else if (!meting && a.n === 0 && !(ka === 'onbekend')) {
        // Niet actief: er is geen verkeer en geen stuk. Alleen kanalen die op de kaart staan (de rest is geen kanaal van dit overzicht).
        if (kk.has(ka)) {
          const redenen = []; for (const c of kr) { const t = String(c[1] || '').trim(); if (t && !redenen.includes(t)) redenen.push(t); }
          g.uit.push({ ...rij, reden: redenen[0] || '', code: kaartCodes.includes('o') ? 'o' : kaartCodes.includes('i') ? 'i' : kaartCodes.includes('b') ? 'b' : kaartCodes.includes('x') ? 'x' : 'n' });
        }
      }
    }
    g.werkt.sort((x, y) => y.m - x.m); g.bots.sort((x, y) => y.n - x.n); g.niets.sort((x, y) => y.stukken - x.stukken); g.meting.sort((x, y) => y.n - x.n);
    return { g, tot };
  }

  const alle = Object.keys(verkeer.p), projecten = [...new Set([...(kaart?.p || []).map(p => p.id), ...alle])].filter(id => id !== 'overig');
  const maak = (ids, project) => {
    const { g, tot } = scope(ids);
    const top = [...g.werkt].sort((x, y) => y.m - x.m)[0], gratis = g.werkt.filter(x => !x.betaald && x.id !== 'site').map(x => x.naam);
    const uurTekst = uren === 0 ? 'Uurtelling is nog niet gestart.' : uren >= 24 ? 'Laatste 24 uur ' + mensenTxt(tot.m24) + '.' : 'Uurtelling loopt sinds ' + new Date(start).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' }) + ' Curaçao: ' + mensenTxt(tot.m24) + '.';
    let zin;
    if (!tot.m) zin = 'Nog geen echte mensen gemeten in ' + dagTxt + (tot.n ? ', wel ' + getal(tot.n) + ' bezoeken van servers of onbekende herkomst' : '') + '. ' + uurTekst;
    else {
      const delen = [mensenTxt(tot.m) + ' in ' + dagTxt + '.'];
      if (top && project) delen.push(top.naam + ' brengt er het meest: ' + Math.round(top.m / tot.m * 100) + '%.');
      else if (top) delen.push(Math.round(top.m / tot.m * 100) + '% uit ' + top.naam + (tot.onbekend ? ', ' + Math.round(tot.onbekend / tot.m * 100) + '% met onbekende herkomst' : '') + '.');
      delen.push(gratis.length ? 'Gratis brengt ' + (gratis.length === g.werkt.filter(x => x.id !== 'site').length ? 'elk werkend kanaal' : 'alleen ' + lijst(gratis.slice(0, 3))) + ' echte mensen.' : 'Gratis brengt geen enkel kanaal echte mensen.');
      delen.push(uurTekst);
      zin = delen.join(' ');
    }
    return { zin, tellers: Object.fromEntries(GROEPEN.map(k => [k, g[k].length])), ...g, echt14: tot.m, echt24: tot.m24, uur: uren };
  };
  const totaal = maak(alle.concat(projecten.filter(p => !alle.includes(p))), false);
  // Per project in het totaal: echte mensen in 14 dagen, laatste 24 uur en het beste kanaal.
  const perProject = projecten.map(id => {
    const rijen = Object.entries(verkeer.p[id] || {}).map(([ka, x]) => ({ ka, m: N(x[2]), n: N(x[0]), u: N(verkeer.u?.[id]?.[ka]?.[2]) }));
    const beste = rijen.filter(r => r.m > 0 && r.ka !== 'onbekend').sort((x, y) => y.m - x.m)[0] || rijen.filter(r => r.m > 0).sort((x, y) => y.m - x.m)[0];
    return { id, naam: projNaam(id), echt14: rijen.reduce((s, r) => s + r.m, 0), echt24: rijen.reduce((s, r) => s + r.u, 0), bezoeken14: rijen.reduce((s, r) => s + r.n, 0), beste: beste ? naamK(beste.ka) + (betaald(beste.ka) ? '' : ' (gratis)') : '' };
  }).filter(p => p.echt14 > 0 || p.bezoeken14 > 0).sort((x, y) => y.echt14 - x.echt14 || y.bezoeken14 - x.bezoeken14);
  const p = {};
  for (const id of projecten) {
    const m = maak([id], true), nieuw = (kaart?.nieuw || []).filter(a => a.project === id);
    // Activeer: wat klaarstaat per niet actief kanaal, waarop het bouwt (het beste werkende kanaal van dit project) en wat Henkjan doet.
    const bouwt = m.werkt[0] ? m.werkt[0].naam + ': ' + mensenTxt(m.werkt[0].m) + ' in 14 dagen' : 'nog geen kanaal van dit project met echte mensen';
    m.nietZinvol = m.uit.filter(x => x.code === 'n').map(x => ({ id: x.id, naam: x.naam, reden: x.reden }));
    m.uit = m.uit.filter(x => x.code !== 'n').map(x => {
      const a = nieuw.find(y => y.kanaal === x.id);
      const eerst = x.code === 'x' ? '' : a ? ({ maken: 'Account maken', koppelen: 'Account opnieuw koppelen', akkoord: 'Akkoord geven' }[a.actie] || a.actie) + (a.handle ? ' (' + a.handle + ')' : '') : x.code === 'o' ? 'Account maken en koppelen' : x.code === 'i' ? 'Account staat klaar' : x.code === 'b' ? 'Eerst de blokkade weghalen' : '';
      const klaar = a ? [a.stappen, a.bio ? 'Profieltekst: ' + a.bio : '', a.link ? 'Link: ' + a.link : ''].filter(Boolean).join(' ') : x.code === 'i' ? 'Eerste stuk voor dit kanaal gemaakt, met meetlink, plus één op wat daar nu groot is.' : x.code === 'o' ? 'Eerste stuk voor dit kanaal, met meetlink, klaar zodra het account staat.' : '';
      return { id: x.id, naam: x.naam, betaald: x.betaald, code: x.code, reden: x.reden, activeer: x.code === 'x' ? null : { account: eerst, klaar, bouwt, minuten: a ? N(a.minuten) : 0, geld: x.betaald ? 'Hoogstens $10 per dag, betalen blijft bij jou; boven de grens eerst je ja.' : '', jijDoet: ['Tik Nu doen', 'Claude zet het klaar in jouw Chrome of via Zernio', x.betaald ? 'Jij vult de betaalmethode in' : 'Jij doet niets anders'] } };
    });
    m.tellers.uit = m.uit.length; p[id] = { naam: projNaam(id), ...m };
  }
  return { t: new Date(nu).toISOString(), verkeerT: verkeer.t, dagen: nd || 14, uurGemeten: verkeer.uurGemeten || null, uur: uren, totaal: { ...totaal, projecten: perProject }, p };
}

// Zelfstandige weergave. kies = project-id of '' voor het totaal; eigen = { nu } voor "vandaag" (alleen voor tests).
export function verkeerOverzichtHtml(model, kies) {
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (!model || !model.totaal) return '';
  const sc = kies ? model.p[kies] : model.totaal;
  if (!sc) return '<p>Voor dit project is nog geen verkeer gemeten.</p>';
  const getal = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const mensen = n => Math.round(Number(n) || 0) === 1 ? '1 echt mens' : getal(n) + ' echte mensen';
  const dag = t => { try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Curacao' }); } catch (e) { return ''; } };
  const nuT = model.t;
  const wanneer = t => { if (!t) return 'nog niet'; try { const d = new Date(t); return (dag(d) === dag(nuT) ? 'vandaag ' : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', timeZone: 'America/Curacao' }) + ' ') + d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' }); } catch (e) { return ''; } };
  const soort = r => r.betaald ? 'betaald' : 'gratis';
  const rg = (k, v) => '<p class="vk-regel"><strong>' + esc(k) + '</strong>' + v + '</p>';
  const balk = (m, max) => '<div class="vk-balk" aria-hidden="true"><i style="width:' + Math.max(1, Math.round((m / Math.max(1, max)) * 100)) + '%"></i></div>';
  const uurBalken = h => { if (!h || !h.some(x => x > 0)) return ''; const mx = Math.max.apply(null, h); return '<div class="vk-regel"><strong>Per uur</strong><div class="vk-uren" role="img" aria-label="Echte mensen per uur, laatste 24 uur, oudste links">' + h.map(x => '<i style="height:' + (x ? Math.max(2, Math.round(x / mx * 28)) : 1) + 'px"></i>').join('') + '</div></div>'; };
  const kop = (id, titel, n, uitleg) => '<h2 class="vk-kop" id="vk-' + id + '">' + esc(titel) + ' · ' + n + '</h2>' + (uitleg ? '<p>' + esc(uitleg) + '</p>' : '');
  const rij = (titel, rechts, onder, extra) => '<div class="vk-rij"' + (extra || '') + '><div class="vk-top"><strong>' + esc(titel) + '</strong>' + (rechts ? '<span class="vk-getal">' + esc(rechts) + '</span>' : '') + '</div>' + (onder ? '<p>' + onder + '</p>' : '') + '</div>';
  const max = Math.max(1, Math.max.apply(null, [0].concat(sc.werkt.map(r => r.m))));
  const tellers = [['werkt', 'Werkt'], ['bots', 'Alleen bots'], ['niets', 'Geen verkeer'], ['meting', 'Meting klopt niet'], ['uit', 'Niet actief']].filter(x => sc.tellers[x[0]]);
  let h = '<section class="dist-kaart verkeer-kaart"><p class="vk-zin"><strong>' + esc(sc.zin) + '</strong></p>';
  if (tellers.length) h += '<div class="actions gelijk vk-tellers">' + tellers.map(x => '<button type="button" class="choice" data-vk-spring="vk-' + x[0] + '">' + x[1] + ' ' + sc.tellers[x[0]] + '</button>').join('') + '</div>';
  h += '<p>Echt mens = Clickmind zag in de browser een mens, geen server of bot. Cijfers van de laatste 14 dagen' + (model.dagen < 14 ? ', waarvan nu ' + model.dagen + (model.dagen === 1 ? ' dag' : ' dagen') + ' gemeten (de rest vult zich vanzelf)' : '') + (model.uur ? ', per uur bijgewerkt' : '') + '.</p>';
  if (sc.werkt.length) {
    h += kop('werkt', 'Werkt', sc.werkt.length);
    h += sc.werkt.map(r => '<div class="vk-kaart"><div class="vk-top"><strong>' + esc(r.naam) + '</strong><span class="vk-getal">' + mensen(r.m) + '</span></div>' + balk(r.m, max) +
      rg('Laatste', esc(wanneer(r.mt)) + (r.mV ? ' · vandaag ' + mensen(r.mV) : '')) +
      (model.uur ? rg('24 uur', mensen(r.u24) + (model.uur < 24 ? ' (sinds de uurtelling loopt)' : '')) + uurBalken(r.h) : '') +
      rg('14 dagen', getal(r.n) + ' bezoeken · ' + soort(r) + (r.kosten ? ' · $' + getal(r.kosten) : '') + (r.stukken ? ' · ' + getal(r.stukken) + ' stukken geplaatst' : '')) +
      (r.voor.length && !kies ? rg('Voor', esc(r.voor.slice(0, 6).join(', ') + (r.voor.length > 6 ? ' en ' + (r.voor.length - 6) + ' meer' : ''))) : '') +
      (kies && r.laatste ? rg(r.laatste.ad ? 'Laatste advertentie' : 'Laatste post', esc(wanneer(r.laatste.t)) + (r.laatste.titel ? ' · ' + (/^https?:\/\//i.test(r.laatste.link) ? '<a href="' + esc(r.laatste.link) + '" target="_blank" rel="noopener">' + esc(r.laatste.titel) + '</a>' : esc(r.laatste.titel)) : '')) : '') + '</div>').join('');
  }
  if (sc.bots.length) h += kop('bots', 'Alleen bots', sc.bots.length, 'Elke post wordt opgehaald door servers die een linkvoorbeeld maken. Clickmind zag hier geen enkel mens. Telt niet als verkeer.') + sc.bots.map(r => rij(r.naam, getal(r.n) + ' bezoeken', 'Geen echte mensen')).join('');
  if (sc.niets.length) h += kop('niets', 'Geen verkeer', sc.niets.length, 'Er wordt geplaatst, er komt niemand.') + sc.niets.map(r => rij(r.naam, getal(r.stukken) + ' posts', 'Laatste: ' + (r.laatste ? esc(wanneer(r.laatste.t)) + (r.laatste.titel ? ' · ' + esc(r.laatste.titel) : '') : 'onbekend'))).join('');
  if (sc.meting.length) h += kop('meting', 'Meting klopt niet', sc.meting.length) + sc.meting.map(r => '<div class="vk-kaart"><div class="vk-top"><strong>' + esc(r.naam) + '</strong><span class="vk-getal">' + (r.m ? mensen(r.m) : getal(r.n) + ' bezoeken') + '</span></div><p>' + esc(r.reden) + '</p></div>').join('');
  if (sc.uit.length) {
    h += kop('uit', 'Niet actief', sc.uit.length, kies ? '' : 'Kies een project hierboven om een kanaal te activeren.');
    if (!kies) h += sc.uit.map(r => rij(r.naam, '', esc(r.reden || 'Nog niet ingericht'))).join('');
    else h += sc.uit.map(r => {
      const a = r.activeer;
      return '<div class="vk-kaart"><div class="vk-top"><strong>' + esc(r.naam) + '</strong><span class="vk-getal">' + (r.code === 'x' ? 'Uit' : 'Niet actief') + '</span></div><p>' + esc(r.reden || (r.code === 'o' ? 'Nog geen account.' : r.code === 'i' ? 'Account staat klaar, nog niets geplaatst.' : r.code === 'b' ? 'Geblokkeerd.' : 'Niet zinvol.')) + '</p>' +
        (r.code === 'x' ? '<div class="actions gelijk"><button type="button" class="choice" data-kanaal-terug="' + esc(r.id) + '" data-kanaal-project="' + esc(kies) + '">' + esc(r.naam) + ' terugzetten</button></div>' :
        '<details class="vk-activeer"><summary><strong>Activeer</strong></summary>' + (a.account ? rg('Account', esc(a.account)) : '') + (a.klaar ? rg('Klaar', esc(a.klaar)) : '') + rg('Bouwt op', esc(a.bouwt)) + rg('Voorspelling', 'wordt gemaakt bij activeren, met meetdatum') + (a.geld ? rg('Grens', esc(a.geld)) : '') +
        '<p class="vk-regel"><strong>Jij doet</strong></p><ol class="stand-lijst">' + a.jijDoet.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
        '<div class="actions gelijk"><button type="button" class="choice primary" data-vk-activeer="' + esc(r.id) + '" data-kanaal-project="' + esc(kies) + '">Nu doen</button><button type="button" class="choice" data-kanaal-uit="' + esc(r.id) + '" data-kanaal-project="' + esc(kies) + '">Niet gebruiken</button></div></details>') + '</div>';
    }).join('');
  }
  if (kies && sc.nietZinvol && sc.nietZinvol.length) h += '<details class="vk-activeer"><summary><strong>Niet zinvol · ' + sc.nietZinvol.length + '</strong></summary>' + sc.nietZinvol.map(r => rij(r.naam, '', esc(r.reden || 'Niet zinvol voor dit project'))).join('') + '</details>';
  if (!kies && sc.projecten && sc.projecten.length) h += '<h2 class="vk-kop">Per project</h2><p>Echte mensen in 14 dagen. Tik een project.</p>' + sc.projecten.map(p => rij(p.naam, mensen(p.echt14), (model.uur ? getal(p.echt24) + ' in de laatste ' + (model.uur < 24 ? model.uur + ' uur' : '24 uur') : '24 uur onbekend') + (p.beste || p.bezoeken14 ? ' · ' + esc(p.beste || 'alleen bots') : ''), ' data-vk-project="' + esc(p.id) + '" tabindex="0"')).join('').replace(/class="vk-rij"/g, 'class="vk-rij vk-tik"');
  h += '<p class="vk-voet">Werkt = minstens één echt mens in 14 dagen. ' + (model.uur ? 'Elk uur bijgewerkt uit Clickmind' + (model.uurGemeten ? ', geteld sinds ' + esc(wanneer(model.uurGemeten)) + ' Curaçao' : '') + '.' : 'De uurtelling start bij de eerstvolgende meting.') + ' Stand ' + esc(wanneer(model.verkeerT || model.t)) + ' Curaçao.</p></section>';
  return h;
}

export const VERKEER_CSS = `
/* Distributie uit Clickmind (Henkjan 4 dec 2026): zwart en wit, dunne lijnen, geen schaduw, pills voor keuzes */
.vk-zin{margin:0 0 10px}.vk-tellers{margin:8px 0 12px}.vk-kop{font-size:inherit;font-weight:700;margin:22px 0 6px;padding-top:10px;border-top:2px solid #000}
.vk-kaart{border:1px solid #000;border-radius:14px;padding:12px 14px;margin:0 0 10px}.vk-top{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 4px}.vk-getal{font-weight:700;text-align:right}
.vk-balk{height:10px;border:1px solid #000;border-radius:6px;margin:6px 0;overflow:hidden}.vk-balk i{display:block;height:100%;background:#000}
.vk-regel{display:grid;grid-template-columns:7.6em 1fr;gap:2px 10px;margin:0 0 2px}.vk-regel strong{font-weight:700}
.vk-uren{display:flex;justify-content:flex-start;align-items:flex-end;gap:2px;height:30px;margin:2px 0 6px}.vk-uren i{display:block;flex:none;width:9px;background:#000}
.vk-rij{border-top:1px solid #000;padding:8px 0}.vk-rij p{margin:0}.vk-tik{cursor:pointer}.vk-tik:focus-visible{outline:2px solid #000;outline-offset:2px}.vk-activeer{margin:8px 0 0;border-top:1px solid #000;padding-top:8px}.vk-activeer summary{cursor:pointer}.vk-voet{border-top:1px solid #000;margin-top:18px;padding-top:10px}
@media(max-width:700px){.vk-regel{grid-template-columns:1fr;gap:0;margin-bottom:6px}.vk-top{flex-direction:column;gap:0}.vk-getal{text-align:left}}
`;
