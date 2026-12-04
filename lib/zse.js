// Zero Stupid Errors (Oversight fase 2, Henkjan 3 dec 2026, taak mvuicd).
// Centrale regressieregelbibliotheek + bewijsstand bovenop SenseCheck (lib/sensecheck.js) en de
// browsercontrole (lib/sensebrowser.js). Alles append-only of met compare-and-set per veld:
//   mm:zse:regels   HASH regel-id  -> regel (HSETNX: eenmaal gemaakt, nooit overschreven)
//   mm:zse:voorval  HASH voorval-id -> één bevinding (eigen id per project/check/url/bewijs, dus
//                   meerdere bevindingen per check bestaan naast elkaar; status via CAS-script)
// Een bevinding sluit alleen met een hertest door een ANDERE uitvoerder dan wie haar meldde of herstelde.
// Geen scores verzinnen: ontbrekend bewijs telt als niet gedekt.
import { createHash } from 'node:crypto';
export const REGELS = 'mm:zse:regels';
export const VOORVAL = 'mm:zse:voorval';
const kort = (x, n = 400) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const dig = s => createHash('sha256').update(String(s)).digest('hex').slice(0, 16);
const parse = s => { try { return typeof s === 'string' ? JSON.parse(s) : s; } catch { return null; } };
const urlOk = s => { try { const u = new URL(String(s || '')); return u.protocol === 'https:' && !u.username && !u.password ? (u.search = '', u.hash = '', u.href.slice(0, 300)) : ''; } catch { return ''; } };
// Patroon = de soort fout zonder getallen/namen, zodat dezelfde fout op een ander project dezelfde regel raakt.
export const patroon = s => kort(s, 400).toLowerCase().replace(/https?:\/\/\S+/g, '').replace(/[0-9]+/g, '#').replace(/[^a-z#À-ɏ ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
const CAS = "local a=redis.call('HGET',KEYS[1],ARGV[1]); if (a or '')~=ARGV[2] then return 0 end; redis.call('HSET',KEYS[1],ARGV[1],ARGV[3]); return 1";
async function rows(kv, key) {
  const raw = await kv.raw(['HGETALL', key]).catch(() => null) || [];
  const v = Array.isArray(raw) ? raw.filter((_, i) => i % 2 === 1) : Object.values(raw);
  return v.map(parse).filter(Boolean);
}
// Registreer een bevestigde fout of klacht als regel + voorval. Idempotent: dezelfde melding opnieuw = zelfde voorval.
export async function registreer(kv, b, nu = Date.now()) {
  const project = kort(b?.project, 40), check = kort(b?.check || 'regressie', 40), bewijs = kort(b?.bewijs, 1200), door = kort(b?.door, 80);
  const bron = ['sensecheck', 'browser', 'klacht'].includes(b?.bron) ? b.bron : 'sensecheck', url = urlOk(b?.url);
  if (!/^[a-z0-9-]{2,40}$/.test(project) || bewijs.length < 8 || !door) return { ok: false, fout: 'zse: project, bewijs (min. 8 tekens) en melder vereist.' };
  const pat = patroon(bewijs) || check, regel = 'r' + dig(check + '|' + pat), t = new Date(nu).toISOString();
  await kv.raw(['HSETNX', REGELS, regel, JSON.stringify({ id: regel, check, patroon: pat, bron, voorbeeld: bewijs.slice(0, 300), herstel: kort(b?.herstel, 400), eerste: project, door, t,
    toets: 'Controleer op elk vergelijkbaar project of dit ook gebeurt: ' + kort(bewijs, 200) })]);
  const id = 'v' + dig(project + '|' + check + '|' + url + '|' + pat);
  const nieuw = await kv.raw(['HSETNX', VOORVAL, id, JSON.stringify({ id, regel, project, check, url, bewijs, bron, door, prioriteit: ['kritiek', 'hoog', 'laag'].includes(b?.prioriteit) ? b.prioriteit : (bron === 'klacht' ? 'kritiek' : 'hoog'), status: 'open', t })]);
  if (Number(nieuw) !== 1) { // bestond al: een gesloten voorval dat terugkomt gaat weer open (regressie), via CAS
    for (let i = 0; i < 4; i++) {
      const raw = await kv.raw(['HGET', VOORVAL, id]), v = parse(raw);
      if (!v || v.status === 'open') break;
      const nxt = { ...v, status: 'open', terug: (v.terug || 0) + 1, t, door, bewijs, hertest: null, hersteldDoor: '' };
      if (Number(await kv.raw(['EVAL', CAS, 1, VOORVAL, id, raw || '', JSON.stringify(nxt)])) === 1) break;
    }
  }
  return { ok: true, regel, voorval: id, nieuw: Number(nieuw) === 1 };
}
export async function openVoor(kv, project, check) { return (await rows(kv, VOORVAL)).filter(v => v.status === 'open' && v.project === project && (check == null || v.check === check)); }
// Herstel gemeld (wie het oploste); sluit niets.
export async function hersteld(kv, o, nu = Date.now()) { return wijzig(kv, o?.voorval, v => v.status !== 'open' ? null : { ...v, hersteldDoor: kort(o?.door, 80), hersteldMeld: new Date(nu).toISOString() }); }
// Hertest: alleen een andere uitvoerder dan melder en hersteller (de browserautomaat herstelt nooit zelf en mag zijn eigen meting hertesten), met URL en bewijs. ok sluit; fout houdt open.
export async function hertest(kv, o, nu = Date.now()) {
  const door = kort(o?.door, 80), bewijs = kort(o?.bewijs, 800), url = urlOk(o?.url), status = o?.status === 'ok' ? 'ok' : o?.status === 'fout' ? 'fout' : '';
  if (!door || bewijs.length < 8 || !url || !status) return { ok: false, fout: 'zse hertest: door, status ok|fout, https-url en bewijs vereist.' };
  let reden = '';
  const r = await wijzig(kv, o?.voorval, v => {
    if (v.status !== 'open') { reden = 'Bevinding is al gesloten.'; return null; }
    if ((door === v.door && v.bron !== 'browser') || (v.hersteldDoor && door === v.hersteldDoor)) { reden = 'Hertest moet door een andere uitvoerder dan melder en hersteller.'; return null; }
    const t = new Date(nu).toISOString(), h = { door, bewijs, url, status, t };
    return status === 'ok' ? { ...v, status: 'gesloten', hertest: h, gesloten: t, ms: Math.max(0, nu - Date.parse(v.t)) } : { ...v, pogingen: [...(v.pogingen || []), h].slice(-10) };
  });
  return r.ok && !r.gewijzigd ? { ok: false, fout: reden || 'Niet gewijzigd.' } : r;
}
async function wijzig(kv, id, fn) {
  if (!/^v[a-f0-9]{16}$/.test(String(id || ''))) return { ok: false, fout: 'Onbekend voorval.' };
  for (let i = 0; i < 6; i++) {
    const raw = await kv.raw(['HGET', VOORVAL, id]), v = parse(raw);
    if (!v) return { ok: false, fout: 'Onbekend voorval.' };
    const nxt = fn(v); if (!nxt) return { ok: true, gewijzigd: false, voorval: v };
    if (Number(await kv.raw(['EVAL', CAS, 1, VOORVAL, id, raw, JSON.stringify(nxt)])) === 1) return { ok: true, gewijzigd: true, voorval: nxt };
  }
  return { ok: false, fout: 'Gelijktijdige wijziging: probeer opnieuw.' };
}
// zet {"radar":{"project","zse":{klacht|bevinding|hersteld|hertest}}}
export async function zetZse(kv, project, o, wie = '', nu = Date.now()) {
  if (o?.klacht) return registreer(kv, { ...o.klacht, project, bron: 'klacht', bewijs: o.klacht.tekst || o.klacht.bewijs, door: o.klacht.door || wie || 'henkjan' }, nu);
  if (o?.bevinding) return registreer(kv, { ...o.bevinding, project, door: o.bevinding.door || wie }, nu);
  if (o?.hersteld) return hersteld(kv, { ...o.hersteld, door: o.hersteld.door || wie }, nu);
  if (o?.hertest) return hertest(kv, { ...o.hertest, door: o.hertest.door || wie }, nu);
  return { ok: false, fout: 'zse: geef klacht {tekst,url,check}, bevinding, hersteld {voorval} of hertest {voorval,status,url,bewijs}.' };
}
const mediaan = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
// Centrale stand: bewijsdekking, open kritieke fouten, oplostijd, onafhankelijk geverifieerde fixes, first-run gaten.
export function zseBereken(sense, browser, regels, voorval, projecten, nu = Date.now()) {
  const sp = sense?.projecten || [], bp = browser?.projecten || [], ids = [...new Set(projecten || sp.map(p => p.project))];
  const senseGedekt = sp.reduce((s, p) => s + (p.checks || []).filter(c => c.status !== 'niet-getest' && c.vers !== false).length, 0), senseVerwacht = sp.length * 12;
  const bGedekt = browser?.getest || 0, bVerwacht = browser?.verwacht || 0;
  const pct = (a, b) => b ? Math.round(100 * a / b) : null;
  const open = voorval.filter(v => v.status === 'open'), dicht = voorval.filter(v => v.status === 'gesloten' && Date.parse(v.gesloten) >= nu - 30 * 864e5);
  const bGesloten = bp.flatMap(p => (p.rows || []).flatMap(r => r.gesloten || [])).filter(g => Date.parse(g.hersteld) >= nu - 30 * 864e5);
  const ms = [...dicht.map(v => v.ms), ...bGesloten.map(g => g.ms)].filter(x => Number.isFinite(x));
  const senseHertest = sp.reduce((s, p) => s + (p.checks || []).filter(c => c.hertest && c.hersteldOp && Date.parse(c.hersteldOp) >= nu - 30 * 864e5).length, 0);
  const eersteRun = ids.map(id => {
    const s = sp.find(p => p.project === id), b = bp.find(p => p.project === id);
    const sOoit = (s?.checks || []).filter(c => c.t).length, bOoit = (b?.rows || []).filter(r => r.t).length;
    const domeinen = [...new Set((b?.rows || []).map(r => r.url))], domZonder = domeinen.filter(u => !(b.rows || []).some(r => r.url === u && r.t));
    const doelen = b?.targets || 0;
    // Waarom niet gedekt, per bron apart: nooit een SenseCheck-bewijs, nooit browserbewijs, of geen eigen pagina om in een browser te testen.
    const mist = [...(sOoit ? [] : ['sensecheck']), ...(doelen ? (bOoit ? [] : ['browser']) : ['geen-pagina']), ...(domZonder.length ? ['domeinen'] : [])];
    return { project: id, sensecheck: sOoit, browser: bOoit, browserDoelen: doelen, domeinenZonderBewijs: domZonder, mist, gedekt: sOoit > 0 && bOoit > 0 && !domZonder.length };
  });
  const lijstMist = k => eersteRun.filter(e => e.mist.includes(k)).map(e => e.project);
  const perRegel = {}; for (const v of voorval) (perRegel[v.regel] ||= new Set()).add(v.project);
  return {
    dag: sense?.dag || new Date(nu - 4 * 3600e3).toISOString().slice(0, 10),
    bewijsdekking: { sensecheck: pct(senseGedekt, senseVerwacht), browser: pct(bGedekt, bVerwacht), totaal: pct(senseGedekt + bGedekt, senseVerwacht + bVerwacht), gedekt: senseGedekt + bGedekt, verwacht: senseVerwacht + bVerwacht },
    kritiekOpen: (sense?.kritiek || 0) + (browser?.kritiek || 0) + open.filter(v => v.prioriteit === 'kritiek' && v.bron === 'klacht').length,
    foutenOpen: (sense?.fouten || 0) + (browser?.fouten || 0),
    bibliotheekOpen: open.length,
    oplostijdMediaanUur: ms.length ? Math.round(mediaan(ms) / 360e3) / 10 : null, oplostijdMetingen: ms.length,
    geverifieerd30d: dicht.length + bGesloten.length + senseHertest,
    browserUur: browser?.uur || null, opslag: browser?.opslag || null, basisBeelden: browser?.basisBeelden ?? null, basisLaatste: browser?.basisLaatste || '',
    regels: regels.length, regelsMeerdereProjecten: Object.values(perRegel).filter(s => s.size > 1).length,
    eersteRun, zonderEersteRun: eersteRun.filter(e => !e.gedekt).map(e => e.project),
    eersteRunGedekt: eersteRun.filter(e => e.gedekt).length, eersteRunTotaal: eersteRun.length,
    zonderSensecheck: lijstMist('sensecheck'), zonderBrowser: lijstMist('browser'), zonderPagina: lijstMist('geen-pagina'),
    openLijst: open.sort((a, b) => (a.prioriteit === 'kritiek' ? 0 : 1) - (b.prioriteit === 'kritiek' ? 0 : 1) || String(b.t).localeCompare(String(a.t))).slice(0, 40),
    regelLijst: regels.sort((a, b) => String(b.t).localeCompare(String(a.t))).slice(0, 60).map(r => ({ ...r, projecten: [...(perRegel[r.id] || [])] })),
  };
}
export async function leesZse(kv, sense, browser, projecten, nu = Date.now()) {
  const [regels, voorval] = await Promise.all([rows(kv, REGELS), rows(kv, VOORVAL)]);
  return zseBereken(sense, browser, regels, voorval, projecten, nu);
}
export function zseTekst(z) {
  const r = ['ZERO STUPID ERRORS · ' + z.dag,
    'Bewijsdekking vandaag: ' + (z.bewijsdekking.totaal ?? 'onbekend') + '% (SenseCheck ' + (z.bewijsdekking.sensecheck ?? 'onbekend') + '%, browser ' + (z.bewijsdekking.browser ?? 'onbekend') + '%)',
    'Open kritieke fouten: ' + z.kritiekOpen + ' · open fouten: ' + z.foutenOpen + ' · open in bibliotheek: ' + z.bibliotheekOpen,
    'Oplostijd (mediaan, 30 dagen): ' + (z.oplostijdMediaanUur == null ? 'onbekend (nog geen gesloten fout)' : z.oplostijdMediaanUur + ' uur over ' + z.oplostijdMetingen + ' fouten'),
    'Onafhankelijk geverifieerde fixes (30 dagen): ' + z.geverifieerd30d,
    'Regressieregels: ' + z.regels + ' (' + z.regelsMeerdereProjecten + ' op meerdere projecten gezien)',
    'Uurlijkse reiscontrole: ' + (z.browserUur ? (z.browserUur.ok ? 'gestart ' : 'niet gestart ') + z.browserUur.t + (z.browserUur.via ? ' (via ' + z.browserUur.via + ')' : '') + (z.browserUur.ok ? '' : ' (' + (z.browserUur.reden || 'status ' + (z.browserUur.status || 'onbekend')) + ')') : 'nog niet gestart'),
    'Basisbeelden (privé opslag): ' + (z.basisBeelden ?? 'onbekend') + (z.basisLaatste ? ', laatst ' + z.basisLaatste : '') + (z.opslag && z.opslag.ok === false ? ' · opslag mislukt: ' + z.opslag.reden : z.opslag?.ok ? ' · opslag werkt (' + z.opslag.t + ')' : ''),
    'Eerste controle volledig: ' + (z.eersteRunGedekt ?? 0) + ' van ' + (z.eersteRunTotaal ?? 0) + ' projecten (SenseCheck én browser, alle domeinen)',
    'Projecten zonder volledige eerste controle: ' + (z.zonderEersteRun.join(', ') || 'geen'),
    '- nooit SenseCheck-bewijs: ' + ((z.zonderSensecheck || []).join(', ') || 'geen'),
    '- nooit browserbewijs: ' + ((z.zonderBrowser || []).join(', ') || 'geen'),
    '- geen eigen pagina voor de browsercontrole: ' + ((z.zonderPagina || []).join(', ') || 'geen'), ''];
  r.push('REGELS (test elke regel op vergelijkbare projecten):');
  for (const g of z.regelLijst) r.push('- ' + g.id + ' [' + g.check + ', ' + g.bron + '] ' + g.voorbeeld + ' · gezien bij ' + (g.projecten.join(', ') || g.eerste));
  r.push('', 'OPEN BEVINDINGEN:');
  for (const v of z.openLijst) r.push('- ' + v.id + ' ' + v.project + ' [' + v.check + '/' + v.prioriteit + '] ' + kort(v.bewijs, 160) + ' · gemeld door ' + v.door + (v.hersteldDoor ? ' · hersteld door ' + v.hersteldDoor : '') + (v.url ? ' · ' + v.url : ''));
  r.push('', 'Melden: zet {"radar":{"project":"<id>","zse":{"klacht":{"tekst","url","check"}}}} · hersteld: {"zse":{"hersteld":{"voorval":"<id>"}}} · hertest (andere uitvoerder): {"zse":{"hertest":{"voorval":"<id>","status":"ok|fout","url":"https://...","bewijs":"..."}}}');
  return r.join('\n');
}
