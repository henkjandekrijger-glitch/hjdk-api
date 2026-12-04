// Henkjan 3 dec 2026: "Wat is verschil tussen bezig en gestart ? start vervalt en bezig moet harde progressie hebben" en "Ja en iedere nieuwe ONO moet profiteren van geleerde van alle ono s".
// Voorbeeld goedgekeurd: https://claude.ai/artifact/C9gw774DCoY1tvECutYiv1
// Gestart bestaat niet meer: een startsein is meteen Bezig. Elke Bezig-actie heeft één stand uit de taak erachter:
//   werkt    een uitvoerder werkt nu (teken van leven < 20 min)
//   opgepakt verse taak (< 30 min) die de eerstvolgende uitvoerder oppakt
//   jou      wacht op Henkjan: zijn ingelogde browser, zijn keuze of iets wat alleen hij kan
//   vast     de uitvoerder kan er niet bij (toegang, koppeling); gaat naar een uitvoerder die het wel kan
//   stil     taak weg, geen teken van leven, of ronde meldt niets; start vanzelf opnieuw (bezigNalopen)
//   gepland  mag pas later
//   controle eigen controle van een ronde zonder voorspelde bijdrage aan het doel: niet onder Bezig
//   geleverd de taak is klaar: de actie telt als Geleverd
// bezigStand is puur (geen imports, geen buitenvariabelen): hij gaat via toString ook naar de browser (lib/executive-client.js).
export function bezigStand(x, nu) {
  nu = nu || Date.now();
  var t = x.tk || null, v = (x.verwachting || {}).waarde, MIN = 60000;
  var tijd = function (s) { var d = Date.parse(s || ''); if (!d) return ''; try { var f = new Intl.DateTimeFormat('nl-NL', { timeZone: 'America/Curacao', weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(d)); var vandaag = new Intl.DateTimeFormat('nl-NL', { timeZone: 'America/Curacao', weekday: 'short' }).format(new Date(nu)); return f.indexOf(vandaag + ' ') === 0 ? f.slice(vandaag.length + 1) : f; } catch (_) { return ''; } };
  // Henkjan 3 dec 2026: geen taakcodes of interne verwijzingen in de reden ("Hergebruik dagtaak en xnv5wg").
  var schoon = function (s) { return String(s || '').split(/(?<=[.;])\s+/).filter(function (z) { return !/^(Hergebruik|Bestaande \S+opdracht|Stuur naar (de )?computergebonden)/i.test(z.trim()); }).map(function (z) { return z.replace(/\b(?:output:)?(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{6}\b/g, '').replace(/\(\s*\)/g, '').replace(/\s+([,.;])/g, '$1').replace(/\s{2,}/g, ' ').trim(); }).filter(function (z) { return z.split(' ').length >= 3; }).join(' ').replace(/;$/, '.'); };
  var zin = function (s, n) { s = schoon(String(s || '').replace(/\s+/g, ' ').trim()); if (s && !/[.!?)…]$/.test(s)) s += '…'; if (s.length <= n) return s; var d = s.slice(0, n), e = Math.max(d.lastIndexOf('. '), d.lastIndexOf('; ')); if (e > 40) return d.slice(0, e + 1).replace(/;$/, '.'); var w = d.lastIndexOf(' '); return d.slice(0, w > 20 ? w : n - 1) + '…'; };
  var meet = (x.verwachting || {}).meetmoment || x.planMeetmoment || '';
  var deel = t && /^(\d+)\s*van\s*(\d+)$/.exec(String(t.deel || '').trim());
  var balk = { opgepakt: t ? (t.st || (t.s === 'bezig' ? t.h : '')) : (x.bezigSinds || ''), gedaan: t && t.s === 'klaar' ? 1 : deel ? Math.min(0.9, Number(deel[1]) / Math.max(1, Number(deel[2]))) : 0, gedaanTekst: t && t.s === 'klaar' ? 'klaar' : deel ? deel[1] + ' van ' + deel[2] : '', live: !!(x.link && (x.status === 'klaar' || x.status === 'geregistreerd')), meet: meet };
  var uit = function (groep, s, o) { var r = { groep: groep, zin: s, balk: balk }; for (var k in (o || {})) r[k] = o[k]; return r; };
  var id = x.startTaak || '';
  if (!id) {
    if (!(Number(v) > 0)) return uit('controle', 'Controle van ' + (x.eigenaar || 'een ronde') + ' zonder eigen bijdrage aan het doel');
    if (x.status === 'geblokkeerd') return uit('vast', zin(x.beperking || 'Geblokkeerd zonder opgegeven reden', 160));
    if (Date.parse(x.planBegin || '') > nu) return uit('gepland', 'Start ' + tijd(x.planBegin));
    return uit('stil', 'Geen uitvoerder gekoppeld' + (x.eigenaar ? ' · ronde ' + x.eigenaar + ' meldt geen voortgang' : '') + (Date.parse(meet) < nu ? ' · meetdatum voorbij' : ''), { herstart: true });
  }
  if (!t) return x.tkWeg ? uit('stil', 'Taak gestopt · start niet vanzelf opnieuw') : uit('stil', 'Taak is weg' + (x.bezigSinds ? ' · laatste teken ' + tijd(x.bezigSinds) : '') + ' · start vanzelf opnieuw en kijkt eerst of het al gedaan is', { herstart: true });
  if (t.s === 'klaar') return uit('geleverd', zin(t.r || 'Klaar', 200));
  var r = String(t.r || ''), GRENS = /(?:grens|maximum)\b[^.]*\bvraagt|vraagt\s*$|boven de (?:vaste )?\w*grens/i, JOU = /alleen (?:jij|jou|henkjan)|alleen in (?:jouw|zijn|henkjans)|(?:jouw|zijn|henkjans) (?:eigen )?(?:ingelogde|browser|chrome|keuze|ja\b|woord)|ingelogde (?:browser|chrome)|kan (?:alleen )?(?:jij|henkjan)|henkjans? (?:keuze|ja\b|akkoord)|wacht op (?:jou|henkjan)|vraagt? (?:jouw|henkjans)/i;
  if (t.s === 'later') return uit('gepland', 'Op de plank · start vanzelf als er plek is'); // RUST (Henkjan 4 dec 2026): hooguit 3 per project tegelijk
  if (t.s === 'jij') return uit('jou', zin(r || 'Wacht op jouw antwoord', 280), { browser: /browser|chrome|ingelogd/i.test(r) });
  if (t.s === 'bezig') {
    if (nu - (Date.parse(t.h || t.st || '') || 0) <= 20 * MIN) {
      var kr = Date.parse(t.kr || ''), laatst = (t.sp || []).slice(-1)[0];
      return uit('werkt', [t.door || 'Een uitvoerder', 'laatste teken ' + Math.max(0, Math.round((nu - Date.parse(t.h || t.st)) / MIN)) + ' min geleden', kr ? (kr > nu ? 'klaar rond ' + tijd(t.kr) + ' (nog ' + Math.max(1, Math.round((kr - nu) / MIN)) + ' min)' : 'loopt uit, gepland ' + tijd(t.kr)) : '', laatst ? 'nu: ' + zin(laatst.tekst, 60) : ''].filter(Boolean).join(' · '));
    }
    return uit('stil', 'Laatste teken ' + tijd(t.h || t.st) + ' · een ander account neemt het over');
  }
  if (t.s === 'wacht') {
    if (r && (JOU.test(r) || GRENS.test(r))) return uit('jou', zin(r, 280), { browser: /browser|chrome|ingelogd/i.test(r) });
    if (r) return uit('vast', zin(r, 280));
    if (Date.parse(t.nv || '') > nu) return uit('gepland', 'Start ' + tijd(t.nv));
    var sinds = Date.parse(t.a || '') || 0;
    if (nu - sinds <= 30 * MIN) return uit('opgepakt', 'door de eerstvolgende vrije uitvoerder · klaargezet ' + tijd(t.a)); // nog niemand aan het werk: niet als Werkt nu tellen
    return uit('stil', 'Wacht sinds ' + tijd(t.a) + ' op een uitvoerder');
  }
  return uit('stil', 'Taak ' + (t.s || 'onbekend') + (t.s === 'weg' ? ' · start niet vanzelf opnieuw' : ''));
}

const WIE = { 'claude-1': 'Claude 1', 'claude-2': 'Claude 2', chatgpt: 'ChatGPT', github: 'Claude (GitHub)', codex: 'Codex' };
// Compacte taakstand voor één actie (ook op hnkjn.me; klein houden).
export function taakKort(t) {
  if (!t) return null;
  const k = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  return { s: t.status, door: WIE[t.door] || '', deel: k(t.deel, 20), kr: t.klaarRond || '', h: t.hart || '', st: t.pakT || '', nv: t.nietVoor || '', a: t.t || '', r: k(t.status === 'klaar' ? t.resultaat : (t.effectOnzeker === true && t.status === 'wacht' ? 'Wordt nagekeken of een eerdere stap al gebeurd is, zodat niets dubbel gaat. Een uitvoerder doet dat vanzelf.' : (t.resultaat || t.reden || t.blocker || (t.status === 'jij' ? t.vraag : ''))), 400), sp: (t.stappen || []).slice(-3).map(s => ({ t: s.t, tekst: k(s.tekst, 120) })), link: /^https:\/\//.test(t.link || '') ? t.link : '' };
}

// Uitvoeringslessen uit alle Bezig-acties van alle projecten (Henkjan 3 dec 2026: "iedere nieuwe ONO moet profiteren van geleerde van alle ono s").
// Waar lopen acties vast, met voorbeelden; elke nieuwe actie plant zijn route daarop (browserstap als klus, toegang eerst, keuze in het voorstel).
export const UITVOERLESSEN = 'mm:ono:uitvoerlessen';
const SOORT = [
  ['browser', /browser|chrome|ingelogd|search console|google ads|pinterest business|merchant center.*inlog/i, 'Stap die alleen in Henkjans ingelogde browser kan', 'Plan die stap in het voorstel meteen als browserklus voor Claude in Chrome (één tik Nu doen), niet als taak voor een uitvoerder zonder browser.'],
  ['keuze', /keuze|kiest|koos|akkoord|\bja\b|grens|boven de/i, 'Keuze of akkoord van Henkjan nodig', 'Zet de keuze in het voorstel zelf (keuzes met aanbevolen) zodat hij bij Ja meteen beslist; start niet tot die keuze er is.'],
  ['aanmelden', /aanmeld|account|voorwaarden|registr/i, 'Aanmelden of account dat alleen Henkjan kan', 'Maak aanmelden de eerste stap met een klaargezet formulier en reken de wachttijd van de beoordeling mee in de meetdatum.'],
  ['toegang', /toegang|bereikbaar|kan niet bij|niet bij|koppeling|niet verbonden|code waar/i, 'Uitvoerder kon er niet bij (toegang of koppeling)', 'Noem in het voorstel welke uitvoerder of ronde de toegang heeft, of maak toegang regelen de eerste stap.'],
  ['stil', /.*/, 'Taak viel stil of verdween', 'Houd een actie klein genoeg voor één uitvoerbeurt en meld elke stap (deel, klaarMin), zodat stilval direct zichtbaar is.']
];
export function uitvoerSoort(groep, zin) { for (const s of SOORT) if (s[0] !== 'stil' && s[1].test(zin || '')) return s[0]; return groep === 'stil' ? 'stil' : 'toegang'; }

// Loopt alle gestarte acties na: klaar = Geleverd, stilgevallen = opnieuw starten (hooguit 1x per 24 uur per actie, 5 per ronde),
// en bewaart waar acties vastlopen als uitvoeringslessen voor elke nieuwe actie.
export async function bezigNalopen(kv, nu = Date.now(), { max = 5, droog = false } = {}) {
  const O = await import('./output.js'), T = await import('./taken.js');
  const st = await T.leesTaken(kv, nu), per = new Map((st.taken || []).map(t => [t.id, t]));
  const keys = await O.outKeys(kv), uit = { geleverd: [], herstart: [], groepen: {} };
  const tel = {}, voorbeelden = {}, gepauzeerd = await T.leesPauze(kv);
  for (const k of keys) {
    const pid = String(k).slice(O.OUT.length); if (gepauzeerd[pid]) continue; // project op pauze (Henkjan 4 dec 2026): niets opnieuw starten
    const l = (await kv.get(k).catch(() => null)) || []; let veranderd = false;
    for (const it of Array.isArray(l) ? l : []) {
      if (!it.taak || it.weg || it.afgedaan || it.opgeruimd || it.pauze || it.geleverd || it.status !== 'voorstel') continue;
      const t = per.get(it.taak);
      if (t && t.status === 'weg' && it.taakGestopt !== it.taak) { it.taakGestopt = it.taak; veranderd = true; } // Henkjan stopte de taak (■): na het wissen (24 uur) nooit vanzelf opnieuw starten
      const x = { status: it.status, startTaak: it.taak, bezigSinds: it.bezig || '', tk: taakKort(t), tkWeg: !t && it.taakGestopt === it.taak, verwachting: { waarde: 1 } };
      const s = bezigStand(x, nu);
      uit.groepen[s.groep] = (uit.groepen[s.groep] || 0) + 1;
      if (s.groep === 'geleverd') {
        it.status = 'geregistreerd'; it.geleverd = new Date(nu).toISOString(); if (!it.link && t?.link) it.link = t.link; it.resultaat = String(t?.resultaat || '').slice(0, 600);
        veranderd = true; uit.geleverd.push(pid + '/' + it.id); continue;
      }
      if (s.groep === 'jou' || s.groep === 'vast' || s.groep === 'stil') {
        const soort = uitvoerSoort(s.groep, s.zin); tel[soort] = (tel[soort] || 0) + 1;
        (voorbeelden[soort] ||= []).length < 4 && voorbeelden[soort].push({ project: pid, id: it.id, titel: String(it.titel || it.wat || '').slice(0, 90), waarom: s.zin.slice(0, 200) });
      }
      if (s.herstart && uit.herstart.length < max && !droog && await kv.raw(['SET', 'mm:bezig:herstart:' + pid + ':' + it.id, '1', 'NX', 'EX', '86400'])) {
        const oud = it.taak; it.taak = null; await kv.set(k, l);
        const r = await O.startVoorstellen(kv, { project: pid, id: it.id, wie: 'bezig-nalopen', nu, herstart: oud });
        const vers = (await kv.get(k).catch(() => null)) || l; l.splice(0, l.length, ...vers);
        if (r?.gestart?.length) uit.herstart.push(pid + '/' + it.id); else { const terug = l.find(y => y.id === it.id); if (terug && !terug.taak) { terug.taak = oud; veranderd = true; } } // herstart mislukt: de oude taak terug op de verse lijst, anders staat de actie zonder taak weer als Voorstel
      }
    }
    if (veranderd && !droog) await kv.set(k, l);
  }
  const lessen = SOORT.filter(s => tel[s[0]]).map(s => ({ soort: s[0], n: tel[s[0]], wat: s[2], regel: s[3], voorbeelden: voorbeelden[s[0]] || [] })).sort((a, b) => b.n - a.n);
  if (!droog) await kv.set(UITVOERLESSEN, { t: new Date(nu).toISOString(), groepen: uit.groepen, lessen });
  return { ok: true, ...uit, lessen };
}

// Welke uitvoeringslessen passen bij een nieuwe actie (op tekst): de nieuwe actie ziet vooraf waar vergelijkbare acties vastliepen.
export function uitvoerRisico(stand, tekst) {
  const l = (stand?.lessen || []).filter(x => x.soort !== 'stil');
  const s = String(tekst || '');
  return l.filter(x => { const re = SOORT.find(y => y[0] === x.soort)?.[1]; return re && re.test(s); }).map(x => ({ soort: x.soort, n: x.n, wat: x.wat, regel: x.regel }));
}
