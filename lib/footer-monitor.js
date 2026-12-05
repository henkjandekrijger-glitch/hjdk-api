// Daily HTTP evidence for the shared public footer. Called by the existing ZICHT round.
// It makes no model calls, sends no mail, starts no task and never treats HTTP checks as visual/outcome proof.
import { PUBLIC_PROJECTS, PUBLIC_CATALOG_VERSION, ALL_PROJECTS_URL } from './public-projects.js';
import { FOOTER_VERSION, projectPublicUrl } from './project-footer.js';
import { FOOTER_EVENTS, FOOTER_OBSERVATION_SCHEMA } from './footer-observations.js';

export const FOOTER_MONITOR_VERSION = 'footer-monitor-2026-12-03-1';
export const FOOTER_ONO = Object.freeze({ project: 'dashboard', output: 'ud95df', ref: 'output:ud95df', task: 'f5302g', prediction: '948864963802bc9bc4d2' });
const PREFIX = 'mm:footer:monitor:', RETENTION = 60 * 86400;
const LIMITS = Object.freeze({ projects: 96, links: 64, concurrency: 6, timeout: 6000, bytes: 1200000 });
const dayOf = now => new Date(now - 4 * 3600000).toISOString().slice(0, 10);
const entity = s => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attributes = text => Object.fromEntries([...String(text).matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].map(m => [m[1].toLowerCase(), entity(m[2] ?? m[3] ?? m[4] ?? '')]));
function safeURL(value, base) {
  try { const u = new URL(entity(value), base); if (u.protocol !== 'https:' || u.username || u.password || /^(?:localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|\[)/i.test(u.hostname) || /\.(?:local|internal)$/i.test(u.hostname) || [...u.searchParams.keys()].some(k => /token|secret|auth|signature|session|code|stop|unsubscribe/i.test(k)) || /(?:^|\/)(?:api|admin|dashboard|oversight|login|auth|checkout|chirurgie|surgery)(?:\/|$)/i.test(u.pathname)) return ''; u.hash = ''; return u.href; } catch { return ''; }
}
const normalized = url => { try { const u = new URL(url); return u.origin + u.pathname.replace(/\/$/, ''); } catch { return ''; } };
const host = value => { try { return new URL(value).hostname.replace(/^www\./, ''); } catch { return ''; } };
const declaredOwnLinks = project => (Array.isArray(project.ownLinks) ? project.ownLinks : Object.values(project.ownLinks || {}).flat()).filter(x => x && typeof x.href === 'string');
async function parallel(values, run, concurrency = LIMITS.concurrency) {
  const result = new Array(values.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, values.length) }, async () => { while (next < values.length) { const i = next++; result[i] = await run(values[i]); } }));
  return result;
}
async function responseText(response, maximum) {
  if (!response.body?.getReader) { const text = await response.text(); return { text: text.slice(0, maximum), truncated: text.length > maximum }; }
  const reader = response.body.getReader(), chunks = []; let size = 0, truncated = false;
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > maximum) { truncated = true; await reader.cancel(); break; } chunks.push(value); }
  const bytes = new Uint8Array(chunks.reduce((n, c) => n + c.byteLength, 0)); let offset = 0; for (const c of chunks) { bytes.set(c, offset); offset += c.byteLength; }
  return { text: new TextDecoder().decode(bytes), truncated };
}
async function fetchPage(url, fetcher, limits) {
  let next = url;
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), limits.timeout);
  try {
    for (let hop = 0; hop < 5; hop++) {
      const response = await fetcher(next, { redirect: 'manual', signal: controller.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; Adsfair-Footer-Health/1.0)' } });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const target = safeURL(response.headers.get('location'), next);
        if (!target || host(target) !== host(url)) return { url, finalURL: next, status: response.status, state: 'blocked', reason: 'redirect-outside-public-project' };
        next = target; continue;
      }
      if (response.status !== 200) return { url, finalURL: next, status: response.status, state: [401, 403, 429, 503].includes(response.status) ? 'blocked' : 'failed', reason: 'http-status' };
      const contentType = response.headers.get('content-type') || '';
      if (!/text\/html|application\/xhtml\+xml/i.test(contentType)) return { url, finalURL: next, status: 200, state: 'unverified', reason: 'not-html' };
      const body = await responseText(response, limits.bytes);
      if (body.truncated) return { url, finalURL: next, status: 200, state: 'unverified', reason: 'bounded-body-limit' };
      return { url, finalURL: next, status: 200, state: 'fetched', text: body.text };
    }
    return { url, finalURL: next, status: null, state: 'unverified', reason: 'redirect-limit' };
  } catch (e) { return { url, finalURL: next, status: null, state: 'unverified', reason: e?.name === 'AbortError' ? 'timeout' : 'network-error' }; }
  finally { clearTimeout(timer); }
}
export function inspectFooter(project, html, { catalog = PUBLIC_PROJECTS, footerVersion = FOOTER_VERSION, catalogVersion = PUBLIC_CATALOG_VERSION, allProjectsURL = ALL_PROJECTS_URL } = {}) {
  const footers = [...String(html).matchAll(/<footer\b([^>]*)>([\s\S]*?)<\/footer\s*>/gi)].map(m => ({ attrs: attributes(m[1]), html: m[2] }));
  const ours = footers.filter(f => f.attrs['data-project-footer'] === project.id), problems = [], ownLinks = [], relatedLinks = [];
  if (ours.length !== 1) return { state: 'failed', problems: [ours.length ? 'duplicate-project-footers' : 'shared-footer-missing'], ownLinks, relatedLinks };
  const footer = ours[0], links = [...footer.html.matchAll(/<a\b([^>]*)>/gi)].map(m => attributes(m[1]));
  if (footer.attrs['data-footer-version'] !== footerVersion) problems.push('footer-version-mismatch');
  if (footer.attrs['data-catalog-version'] !== catalogVersion) problems.push('catalog-version-mismatch');
  const nav = [...footer.html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav\s*>/gi)].map(m => ({ attrs: attributes(m[1]), html: m[2] }));
  const own = nav.filter(n => Object.hasOwn(n.attrs, 'data-footer-own')), related = nav.filter(n => Object.hasOwn(n.attrs, 'data-footer-related'));
  // compacte footer (MyWay, Henkjan 5 dec 2026: "Maak veel korter wel met terms"): één regel zonder eigen of verwante navigatie; wel versie, catalogus en Alle projecten
  const compact = !!project.compact;
  if (!compact && own.length !== 1) problems.push('own-navigation-missing-or-duplicate');
  if (!compact && related.length !== 1) problems.push('related-navigation-missing-or-duplicate');
  for (const n of own) for (const m of n.html.matchAll(/<a\b([^>]*)>/gi)) { const a = attributes(m[1]), url = safeURL(a.href, project.url); if (url) ownLinks.push(url); else if (!/^(?:mailto:|tel:|#)/.test(a.href || '')) problems.push('unsafe-own-link'); }
  for (const n of related) for (const m of n.html.matchAll(/<a\b([^>]*)>/gi)) { const url = safeURL(attributes(m[1]).href, project.url); if (url) relatedLinks.push(url); else problems.push('unsafe-related-link'); }
  if (!compact && !ownLinks.length) problems.push('own-navigation-empty');
  const ownHosts = new Set([host(project.url), ...(project.match || []).map(m => String(m.host || '').replace(/^www\./, '')), ...declaredOwnLinks(project).map(x => host(x.href))]);
  if (ownLinks.some(url => !ownHosts.has(host(url)))) problems.push('own-destination-outside-project');
  const publicRoots = new Set(catalog.flatMap(p => [p.url, ...(p.languages || []).map(lang => projectPublicUrl(p, lang))]).map(normalized));
  for (const url of relatedLinks) if (!publicRoots.has(normalized(url))) problems.push('related-destination-outside-public-catalog');
  if (new Set(relatedLinks.map(normalized)).size !== relatedLinks.length) problems.push('duplicate-related-links');
  if (!links.some(a => normalized(safeURL(a.href, project.url)) === normalized(allProjectsURL))) problems.push('all-projects-link-missing');
  const navigation = new Set([...ownLinks, ...relatedLinks]);
  const informationLinks = [...new Set(links.map(a => safeURL(a.href, project.url)).filter(url => url && !navigation.has(url)))];
  return { state: problems.length ? 'failed' : 'verified', problems: [...new Set(problems)], ownLinks: [...new Set(ownLinks)], relatedLinks: [...new Set(relatedLinks)], informationLinks, nonHTTPContactLinksNotActivated: links.filter(a => /^(?:mailto:|tel:)/i.test(a.href || '')).length, footerVersion: footer.attrs['data-footer-version'], catalogVersion: footer.attrs['data-catalog-version'], visual: 'not-tested-by-http' };
}
export function footerLessons(projects, previous) {
  const before = new Map((previous?.projects || []).map(p => [p.id, p]));
  const resolved = projects.filter(p => p.state === 'verified' && before.has(p.id) && before.get(p.id).state !== 'verified');
  const missing = projects.filter(p => p.problems?.includes('shared-footer-missing'));
  const unreachable = projects.filter(p => ['blocked', 'unverified'].includes(p.state));
  return [
    ...(missing.length ? [{ type: 'technical-observation', projects: missing.map(p => p.id), lesson: 'Een gedeeld bestand bewijst geen footer op een afzonderlijk project. Controleer het werkelijke publieke HTML en herstel de bestaande publicatieroute.', evidence: missing.slice(0, 3).map(p => p.url), measuredOutcome: null }] : []),
    ...(unreachable.length ? [{ type: 'coverage-limit', projects: unreachable.map(p => p.id), lesson: 'Een geblokkeerde of niet geverifieerde bestemming blijft apart; behandel haar niet als een werkende publieke link of als nul conversies.', evidence: unreachable.slice(0, 3).map(p => p.url), measuredOutcome: null }] : []),
    ...(resolved.length ? [{ type: 'verified-technical-repair', projects: resolved.map(p => p.id), lesson: 'Het footercontract is nu via HTTP hertest. Mobiele bruikbaarheid en extra gekwalificeerde bezoeken zijn hiermee nog niet bewezen.', evidence: resolved.slice(0, 3).map(p => p.url), measuredOutcome: null }] : []),
  ].slice(0, 3);
}
export async function inspectPublicFooters({ projects = PUBLIC_PROJECTS, fetcher = fetch, now = Date.now(), previous = null, limits: customLimits = {} } = {}) {
  const limits = { ...LIMITS, ...customLimits }, selected = projects.slice(0, limits.projects);
  const pages = await parallel(selected, async project => { const response = await fetchPage(project.url, fetcher, limits); const { text, ...safe } = response; return { id: project.id, ...safe, ...(response.state === 'fetched' ? inspectFooter(project, text, { catalog: projects }) : {}) }; }, limits.concurrency);
  const resultsByURL = new Map(pages.map(p => [normalized(p.url), p]));
  const allowedHosts = new Set([host(ALL_PROJECTS_URL), ...projects.flatMap(p => [host(p.url), ...(p.match || []).map(m => String(m.host || '').replace(/^www\./, '')), ...declaredOwnLinks(p).map(x => host(x.href)), host(p.contact?.href), host(p.privacy?.href)])]);
  const isContactAction = url => ['wa.me', 'api.whatsapp.com'].includes(host(url));
  const observedLinks = p => [...p.ownLinks || [], ...p.relatedLinks || [], ...p.informationLinks || []];
  const candidates = [...new Set(pages.flatMap(observedLinks))].filter(url => !isContactAction(url) && allowedHosts.has(host(url)) && !resultsByURL.has(normalized(url)));
  const offset = candidates.length ? Math.floor(now / 864e5) * limits.links % candidates.length : 0;
  const chosen = [...candidates.slice(offset), ...candidates.slice(0, offset)].slice(0, limits.links);
  const checks = await parallel(chosen, async url => { const { text, ...response } = await fetchPage(url, fetcher, limits); return response; }, limits.concurrency);
  for (const c of checks) resultsByURL.set(normalized(c.url), c);
  for (const p of pages) {
    p.failedLinks = observedLinks(p).filter(url => resultsByURL.get(normalized(url))?.status !== 200 && resultsByURL.has(normalized(url)));
    p.skippedContactActionLinks = observedLinks(p).filter(isContactAction);
    p.uncheckedLinks = observedLinks(p).filter(url => !isContactAction(url) && !resultsByURL.has(normalized(url)));
    if (p.state === 'verified' && p.failedLinks.length) { p.state = 'failed'; p.problems.push('linked-public-route-not-verified'); }
  }
  const verified = pages.filter(p => p.state === 'verified').length;
  return { version: FOOTER_MONITOR_VERSION, catalogVersion: PUBLIC_CATALOG_VERSION, footerVersion: FOOTER_VERSION, checkedAt: new Date(now).toISOString(), day: dayOf(now), projects: pages, linkChecks: checks, coverage: { totalPublicProjects: projects.length, assessedProjects: pages.length, technicallyVerifiedProjects: verified, technicalPercent: projects.length ? 100 * verified / projects.length : null, blocked: pages.filter(p => p.state === 'blocked').length, unverified: pages.filter(p => p.state === 'unverified').length, failed: pages.filter(p => p.state === 'failed').length, unassessed: projects.length - pages.length, uncheckedLinks: candidates.length - chosen.length }, lessons: footerLessons(pages, previous), outcome: { metric: 'qualified-followup-visits-per-1000-footer-impressions', predictionRelativePercentD28: 10, baseline: null, actual: null, fulfilled: null, reason: 'Geen gekoppelde kwalificatie-, weergaven- en controlegroepmeting aangeleverd. HTTP en kale klikken bewijzen geen extra gekwalificeerd vervolgbezoek.' }, limits: { ...limits, visual: 'not-tested', causalOutcome: 'unknown', liveSideEffects: 'GET-only public pages; no forms, mail, model or task actions' } };
}
export async function readFooterMonitor(kv, day = '') { return kv.get(day ? PREFIX + 'day:' + day : PREFIX + 'last'); }
export async function readFooterObservations(kv, now = Date.now()) {
  const localDay = dayOf(now - 864e5), start = Date.parse(localDay + 'T04:00:00Z');
  const snapshots = await Promise.all([0, 1].map(async offset => {
    const utcDay = new Date(start + offset * 864e5).toISOString().slice(0, 10), key = 'mm:footer:' + utcDay;
    try {
      const raw = await kv.raw(['HGETALL', key]);
      const fields = Array.isArray(raw) ? Object.fromEntries(Array.from({ length: Math.floor(raw.length / 2) }, (_, i) => [raw[i * 2], raw[i * 2 + 1]])) : raw || {};
      const projects = new Map(), validProjects = new Set(PUBLIC_PROJECTS.map(p => p.id)); let ignoredFields = 0;
      for (const [field, value] of Object.entries(fields)) {
        const [project, version, event, proof, extra] = field.split('|'), count = Number(value);
        if (extra || !validProjects.has(project) || version !== FOOTER_VERSION || !FOOTER_EVENTS.includes(event) || !['echt', 'unknown'].includes(proof) || !Number.isSafeInteger(count) || count < 0) { ignoredFields++; continue; }
        if (!projects.has(project)) projects.set(project, { project, footerVersion: version, events: {} });
        const row = projects.get(project); row.events[event] ||= { existingHumanProof: 0, unknownProof: 0 }; row.events[event][proof === 'echt' ? 'existingHumanProof' : 'unknownProof'] += count;
      }
      return { key, utcDay, utcWindowClosed: Date.parse(utcDay + 'T00:00:00Z') + 864e5 <= now, available: projects.size > 0, projects: [...projects.values()], ignoredFields };
    } catch { return { key, utcDay, available: false, error: 'observation-store-unavailable', projects: [] }; }
  }));
  return { schema: FOOTER_OBSERVATION_SCHEMA, requestedLocalDay: localDay, requestedTimeZone: 'America/Curacao', requestedWindow: { start: new Date(start).toISOString(), end: new Date(start + 864e5).toISOString() }, exactLocalDayCounts: null, snapshots, coverage: 'partial', definition: 'Alle geregistreerde events hebben een bestaande gekoppelde CID. echt gebruikt uitsluitend bestaand u:echt-bewijs; unknown is een gekoppelde CID zonder dit bewijs. Zonder CID is er geen registratie. Events zijn geen unieke personen of gekwalificeerde bezoeken.', limitation: 'De huidige bron aggregeert per UTCdag. De twee aangrenzende UTCtotalen kunnen niet exact naar de vorige Curaçaodag worden opgesplitst; gesloten en lopende UTCvensters blijven apart.', qualifiedOutcome: null, control: null, winner: null };
}
export async function footerRound(kv, options = {}) {
  const now = options.now ?? Date.now(), day = dayOf(now), done = PREFIX + 'done:' + day + ':' + PUBLIC_CATALOG_VERSION + ':' + FOOTER_MONITOR_VERSION, lock = PREFIX + 'lock';
  // The recurring work belongs to the single approved OnO. Honour later pause/delete instructions.
  const outputs = await kv.get('mm:dash:out:' + FOOTER_ONO.project);
  const output = Array.isArray(outputs) ? outputs.find(x => x.id === FOOTER_ONO.output) : null;
  if (!output) return { skipped: 'approved-ono-not-readable', ono: FOOTER_ONO, outcome: 'unknown' };
  const rawControl = await kv.raw(['HGET', 'mm:outputregie:v1:' + FOOTER_ONO.project, FOOTER_ONO.ref]);
  let control = null; try { control = typeof rawControl === 'string' ? JSON.parse(rawControl) : rawControl; } catch {}
  if (output.weg || output.afgedaan || ['pauze', 'niet-doen', 'verwijder', 'opruimen'].includes(control?.sturing?.wens)) return { skipped: 'approved-ono-paused-or-stopped', ono: FOOTER_ONO };
  if (!options.force && await kv.get(done)) return { skipped: 'already-checked-today', report: await readFooterMonitor(kv) };
  if (!await kv.raw(['SET', lock, String(now), 'NX', 'EX', '300'])) return { skipped: 'round-already-running' };
  try {
    const previous = await readFooterMonitor(kv), report = { ...await inspectPublicFooters({ ...options, now, previous }), ono: FOOTER_ONO, observations: await readFooterObservations(kv, now) };
    await kv.set(PREFIX + 'day:' + day, report, { ex: RETENTION });
    await kv.set(PREFIX + 'last', report, { ex: RETENTION });
    await kv.set(done, { checkedAt: report.checkedAt }, { ex: RETENTION });
    return { ok: true, checkedAt: report.checkedAt, coverage: report.coverage, lessons: report.lessons, outcome: report.outcome };
  } finally { await kv.raw(['DEL', lock]); }
}
