// Installaties per afgesloten dag in het dashboard (OnO 30ay0i, project nexy, 5 dec 2026).
// Henkjan: doel = gemeten installaties (onbetaald, eigen en organische distributie). De telling komt uit AppsFlyer (clickmind-distribution,
// lib/appsflyer.js haalt hem op en zet elke afgesloten dag door met dashboard zet {"project":"nexy","installs":{"dagen":[...]}}).
// Regels: een dag telt pas als hij afgesloten is; een gezette dag wordt nooit overschreven (een afwijkende latere telling staat als herziening ernaast);
// betaalde en testbronnen tellen niet mee; onbekend blijft onbekend (nooit 0). Opslag: kv-hash mm:inst:dag, veld <project>|<dag> (en <project>|<dag>|rev|<tijd>).
const HASH = 'mm:inst:dag';
export const BETAALD = /^(pa|propellerads\w*|propeller\w*|mondiad\w*|richads\w*|mgid\w*|adsterra\w*)$/i;
export const TEST = /^(test\w*|my_media_source|qa\w*)$/i;
export const soortBron = b => (BETAALD.test(String(b || '')) ? 'betaald' : TEST.test(String(b || '')) ? 'test' : 'onbetaald');
const dagOk = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
const heel = x => (Number.isInteger(x) && x >= 0 ? x : null);
const dagUtc = (nu = Date.now()) => new Date(nu).toISOString().slice(0, 10);
const plus = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

// Een dag is afgesloten als hij vóór vandaag (UTC) ligt en de telling gehaald is na 06:00 UTC op de volgende dag (ruimte voor een account in een tijdzone achter UTC).
export function afgesloten(dag, gehaald) { const t = Date.parse(gehaald || ''); return dagOk(dag) && Number.isFinite(t) && t >= Date.parse(plus(dag, 1) + 'T06:00:00Z'); }

// Eén dag uit de ruwe AppsFlyer-gegevens: { dag, bronnen:{bron:{iphone,android,tikken}} } -> schoon record (alleen onbetaald in de som)
export function maakDag(dag, bronnen, gehaald, { dekking = 'volledig', toestelPerDag = true } = {}) {
  const perBron = {}, buiten = { betaald: 0, test: 0 }; let iphone = 0, android = 0, tikken = 0, totaal = 0;
  for (const [b, k] of Object.entries(bronnen || {})) {
    const naam = String(b).toLowerCase().slice(0, 40), ip = heel(k.iphone) ?? 0, an = heel(k.android) ?? 0, n = ip + an, tik = heel(k.tikken);
    const s = soortBron(naam);
    if (s !== 'onbetaald') { buiten[s] += heel(k.installs) ?? n; continue; }
    perBron[naam] = { installs: heel(k.installs) ?? n, ...(tik != null ? { tikken: tik } : {}), ...(toestelPerDag ? { iphone: ip, android: an } : {}) };
    totaal += perBron[naam].installs; if (toestelPerDag) { iphone += ip; android += an; }
    if (tik != null) tikken += tik;
  }
  return { dag, eenheid: 'installaties (onbetaald)', installs: totaal, ...(toestelPerDag ? { iphone, android } : {}), tikken, perBron, buiten, gehaald, afgesloten: afgesloten(dag, gehaald), dekking, bron: 'appsflyer' };
}

const lees = x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch { return null; } };
const zelfde = (a, b) => a && b && a.installs === b.installs && a.tikken === b.tikken && JSON.stringify(a.perBron) === JSON.stringify(b.perBron);

// dagen zetten: alleen afgesloten dagen; bestaat de dag al, dan nooit overschrijven (afwijkend = herziening ernaast)
export async function zetInstalls(kv, project, inv, wie = '') {
  const lijst = Array.isArray(inv) ? inv : Array.isArray(inv?.dagen) ? inv.dagen : null;
  if (!lijst || !lijst.length) return { ok: false, fout: 'installs: {"dagen":[{"dag":"JJJJ-MM-DD","gehaald":"<ISO>","installs":<heel>,"perBron":{"organic":{"installs":3,"tikken":0,"iphone":1,"android":2}},"buiten":{"betaald":0,"test":0},"dekking":"volledig"}]}' };
  const uit = { ok: true, gezet: [], bleef: [], herzien: [], afgewezen: [] };
  for (const r of lijst.slice(0, 60)) {
    const dag = String(r?.dag || ''); if (!dagOk(dag)) { uit.afgewezen.push({ dag, reden: 'dag moet JJJJ-MM-DD zijn' }); continue; }
    const gehaald = String(r.gehaald || ''), bronnen = r.perBron && typeof r.perBron === 'object' ? r.perBron : null;
    if (!afgesloten(dag, gehaald)) { uit.afgewezen.push({ dag, reden: 'dag nog niet afgesloten (gehaald voor 06:00 UTC op de volgende dag) of geen haaltijd' }); continue; }
    if (!bronnen) { uit.afgewezen.push({ dag, reden: 'perBron ontbreekt' }); continue; }
    const rec = maakDag(dag, bronnen, gehaald, { dekking: r.dekking === 'volledig' ? 'volledig' : 'onvolledig', toestelPerDag: r.toestelPerDag !== false });
    rec.buiten = { betaald: heel(r.buiten?.betaald) ?? rec.buiten.betaald, test: heel(r.buiten?.test) ?? rec.buiten.test };
    if (wie) rec.wie = String(wie).slice(0, 40);
    const veld = project + '|' + dag, oud = lees(await kv.raw(['HGET', HASH, veld]).catch(() => null));
    if (!oud) { await kv.raw(['HSET', HASH, veld, JSON.stringify(rec)]); uit.gezet.push(dag); continue; }
    if (zelfde(oud, rec)) { uit.bleef.push(dag); continue; }
    await kv.raw(['HSET', HASH, veld + '|rev|' + gehaald.slice(0, 16), JSON.stringify(rec)]); uit.herzien.push(dag); // oud blijft staan, nieuw ernaast
  }
  if (!uit.gezet.length && !uit.bleef.length && !uit.herzien.length) return { ...uit, ok: false, fout: 'geen enkele dag gezet: ' + uit.afgewezen.map(a => a.dag + ' ' + a.reden).slice(0, 3).join('; ') };
  return uit;
}

export async function leesInstalls(kv, project, { dagen = 60, nu = Date.now() } = {}) {
  let h = []; try { h = (await kv.raw(['HGETALL', HASH])) || []; } catch {}
  if (h && !Array.isArray(h)) h = Object.entries(h).flat();
  const vanaf = plus(dagUtc(nu), -dagen), per = {}, rev = {};
  for (let i = 0; i + 1 < h.length; i += 2) {
    const [p, d, soort] = String(h[i]).split('|'); if (p !== project || !dagOk(d) || d < vanaf) continue;
    const v = lees(h[i + 1]); if (!v) continue;
    if (soort === 'rev') (rev[d] = rev[d] || []).push(v); else per[d] = v;
  }
  return { project, dagen: Object.keys(per).sort().map(d => ({ ...per[d], ...(rev[d] ? { herzieningen: rev[d].map(x => ({ installs: x.installs, gehaald: x.gehaald })) } : {}) })) };
}

// Controle die meet of de ophaling werkt: is de laatste afgesloten dag (gisteren UTC) aanwezig?
export function controle(dagenLijst, nu = Date.now()) {
  const gisteren = plus(dagUtc(nu), -1), heeft = new Set((dagenLijst || []).map(x => x.dag)), laatst = [...heeft].sort().at(-1) || '';
  const vers = nu >= Date.parse(dagUtc(nu) + 'T08:00:00Z'); // vóór 08:00 UTC mag gisteren er nog niet zijn (ophaalronde 06:00 UTC en daarna)
  const ok = !!laatst && (heeft.has(gisteren) || !vers);
  return { ok, laatst, gisteren, tekst: !laatst ? 'nog geen afgesloten dag in het dashboard' : ok ? 'afgesloten dagen tot en met ' + laatst : 'loopt achter: laatste afgesloten dag ' + laatst + ', gisteren (' + gisteren + ') ontbreekt' };
}

export function installsTekst(project, st, nu = Date.now()) {
  const d = (st?.dagen || []).slice(-14), c = controle(st?.dagen, nu);
  if (!d.length) return 'INSTALLATIES ' + project + ' per afgesloten dag: nog geen dagen in het dashboard.';
  const som = d.reduce((a, x) => a + (x.installs || 0), 0), r = ['INSTALLATIES ' + project + ' per afgesloten dag (onbetaald, uit AppsFlyer; betaalde en testbronnen tellen niet mee). ' + c.tekst + '. Som ' + d[0].dag + ' t/m ' + d.at(-1).dag + ': ' + som + '.'];
  for (const x of d) r.push('- ' + x.dag + ': ' + x.installs + (x.iphone != null ? ' (iPhone ' + x.iphone + ', Android ' + x.android + ')' : ' (toestel per dag onbekend)') + (x.tikken ? ', tikken ' + x.tikken : '') + ', per bron ' + (Object.entries(x.perBron || {}).filter(([, k]) => k.installs).map(([b, k]) => b + ' ' + k.installs).join(', ') || 'geen') + (x.buiten?.betaald || x.buiten?.test ? ' [buiten de som: betaald ' + x.buiten.betaald + ', test ' + x.buiten.test + ']' : '') + ', gehaald ' + String(x.gehaald).slice(0, 16).replace('T', ' ') + ' UTC, dekking ' + x.dekking + (x.herzieningen ? ', herziening later: ' + x.herzieningen.map(h => h.installs).join('/') : ''));
  return r.join('\n');
}

// Dagelijkse ophaling (cron 06:41 UTC, lib/vercel.json): de telling staat bij clickmind-distribution (AppsFlyer Pull API, lib/appsflyer.js) en is openbaar te lezen op nexy.now
// (zonder sleutel, het dashboard leest daar ook de voortgang). Alleen afgesloten dagen: vóór vandaag (UTC) en opgehaald na 06:00 UTC op de volgende dag, alleen als beide apps (iPhone en
// Android) antwoordden. Een dag zonder rij in een geslaagd rapport is een gemeten nul; was het rapport niet volledig, dan komt er niets (onbekend).
export const BRON_URL = 'https://nexy.now/api/redactie?merk=nexy&vorm=installs&json=1';
export function dagenUitBron(uit) {
  if (!uit || uit.ok !== true || uit.volledig !== true || !uit.detail || !dagOk(uit.van) || !dagOk(uit.tot) || !Number.isFinite(Date.parse(uit.bijgewerkt || ''))) return [];
  const lijst = [];
  for (let d = uit.van; d <= uit.tot; d = plus(d, 1)) {
    if (!afgesloten(d, uit.bijgewerkt)) continue;
    const per = uit.detail[d] || {};
    lijst.push({ dag: d, gehaald: uit.bijgewerkt, dekking: 'volledig', perBron: Object.fromEntries(Object.entries(per).map(([b, k]) => [b, { iphone: heel(k.iphone) ?? 0, android: heel(k.android) ?? 0, tikken: heel(k.tikken) ?? 0 }])) });
  }
  return lijst;
}
export async function haalUitBron(kv, project = 'nexy', { haal = fetch } = {}) {
  let j; try { const r = await haal(BRON_URL, { signal: AbortSignal.timeout(25000) }); j = await r.json(); } catch (e) { return { ok: false, fout: 'bron niet bereikbaar: ' + String(e && e.message).slice(0, 100) }; }
  const dagen = dagenUitBron(j);
  if (!dagen.length) return { ok: false, fout: 'bron gaf geen volledige, afgesloten dagen (ok ' + j?.ok + ', volledig ' + j?.volledig + ', fouten ' + JSON.stringify(j?.fouten || []).slice(0, 100) + ')' };
  return { ...(await zetInstalls(kv, project, { dagen }, 'appsflyer-ophaling')), bron: BRON_URL, bijgewerkt: j.bijgewerkt };
}
