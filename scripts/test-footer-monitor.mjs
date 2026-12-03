import assert from 'node:assert/strict';
import { PUBLIC_PROJECTS, PUBLIC_CATALOG_VERSION, ALL_PROJECTS_URL } from '../lib/public-projects.js';
import { FOOTER_VERSION, renderProjectFooter } from '../lib/project-footer.js';
import { inspectFooter, inspectPublicFooters, footerRound, readFooterMonitor, readFooterObservations, FOOTER_ONO } from '../lib/footer-monitor.js';

const now = Date.parse('2026-12-03T19:00:00Z');
for (const project of PUBLIC_PROJECTS) {
  const result = inspectFooter(project, renderProjectFooter({ projectId: project.id, lang: project.languages[0] }));
  if(project.ownLinksGap)assert.ok(result.problems.includes('own-navigation-missing-or-duplicate'),project.id+' still needs actual native own-link overrides');
  else assert.equal(result.state, 'verified', project.id + ': ' + result.problems.join(','));
}
const a = { id: 'alpha', url: 'https://alpha.example/', match: [{ host: 'alpha.example' }] };
const b = { id: 'beta', url: 'https://beta.example/', match: [{ host: 'beta.example' }] };
const catalog = [a, b];
const footer = (p, related = b.url) => '<footer data-project-footer="' + p.id + '" data-footer-version="' + FOOTER_VERSION + '" data-catalog-version="' + PUBLIC_CATALOG_VERSION + '"><nav data-footer-own><a href="' + p.url + '">Home</a></nav><nav data-footer-related><a href="' + related + '">Related</a></nav><a href="' + ALL_PROJECTS_URL + '">All projects</a></footer>';
assert.equal(inspectFooter(a, footer(a), { catalog }).state, 'verified');
assert.ok(inspectFooter(a, footer(a) + footer(a), { catalog }).problems.includes('duplicate-project-footers'));
assert.ok(inspectFooter(a, '<html>legacy only</html>', { catalog }).problems.includes('shared-footer-missing'));
assert.ok(inspectFooter(a, footer(a, 'https://retired.example/'), { catalog }).problems.includes('related-destination-outside-public-catalog'));
const privateLink = footer(a).replace('href="' + a.url + '"', 'href="https://alpha.example/api/subscribe?token=private"');
assert.ok(inspectFooter(a, privateLink, { catalog }).problems.includes('unsafe-own-link'));

const requests = [];
const fetcher = async (url, options) => {
  assert.equal(options.redirect, 'manual'); assert.equal(options.method, undefined); requests.push(url);
  if (url === a.url) return new Response(footer(a), { status: 200, headers: { 'content-type': 'text/html' } });
  if (url === b.url) return new Response('unavailable', { status: 503, headers: { 'content-type': 'text/html' } });
  if (url === ALL_PROJECTS_URL) return new Response('<html><body>Public project overview</body></html>', { status: 200, headers: { 'content-type': 'text/html' } });
  throw Error('Unexpected public request: ' + url);
};
let report = await inspectPublicFooters({ projects: catalog, fetcher, now });
assert.equal(report.coverage.assessedProjects, 2);
assert.equal(report.coverage.blocked, 1);
assert.equal(report.projects[0].state, 'failed'); // Its related destination is not currently verified.
assert.equal(report.projects[1].state, 'blocked');
assert.equal(report.outcome.actual, null); assert.equal(report.outcome.baseline, null); assert.equal(report.outcome.fulfilled, null);
assert.equal(report.limits.visual, 'not-tested'); assert.ok(report.lessons.every(x => x.measuredOutcome === null));
assert.deepEqual(requests.sort(), [a.url, b.url, ALL_PROJECTS_URL].sort());

const poisoned = footer(a).replace('href="' + a.url + '"', 'href="https://169.254.169.254/latest/meta-data/"');
const seen = [];
report = await inspectPublicFooters({ projects: [a], now, fetcher: async url => { seen.push(url); return new Response(poisoned, { headers: { 'content-type': 'text/html' } }); } });
assert.deepEqual(seen.sort(), [a.url, ALL_PROJECTS_URL].sort()); assert.equal(report.projects[0].state, 'failed');
const redirected = await inspectPublicFooters({ projects: [a], now, fetcher: async url => new Response('', { status: 302, headers: { location: 'https://auth.example/login' } }) });
assert.equal(redirected.projects[0].state, 'blocked'); assert.equal(redirected.projects[0].reason, 'redirect-outside-public-project');
const bounded = await inspectPublicFooters({ projects: [a], now, limits: { bytes: 10 }, fetcher: async () => new Response(footer(a), { headers: { 'content-type': 'text/html' } }) });
assert.equal(bounded.projects[0].state, 'unverified'); assert.equal(bounded.projects[0].reason, 'bounded-body-limit');

const db = new Map(), locks = new Set();
const kv = { get: async k => structuredClone(db.get(k) || null), set: async (k, value) => db.set(k, structuredClone(value)), raw: async ([operation, key]) => { if (operation === 'HGETALL') return []; if (operation === 'HGET') return db.get(key) || null; if (operation === 'DEL') return locks.delete(key); if (locks.has(key)) return null; locks.add(key); return 'OK'; } };
assert.equal((await footerRound(kv, { now })).skipped, 'approved-ono-not-readable');
db.set('mm:dash:out:dashboard', [{ id: FOOTER_ONO.output }]);
const run = await footerRound(kv, { projects: [a], fetcher: async () => new Response(footer(a, a.url), { headers: { 'content-type': 'text/html' } }), now });
assert.equal(run.ok, true);
assert.equal((await footerRound(kv, { projects: [a], fetcher: () => { throw Error('Duplicate daily request'); }, now })).skipped, 'already-checked-today');
assert.equal((await readFooterMonitor(kv)).checkedAt, new Date(now).toISOString());
assert.equal((await readFooterMonitor(kv)).outcome.actual, null);
assert.equal(locks.size, 0);
db.set('mm:outputregie:v1:dashboard', JSON.stringify({ sturing: { wens: 'pauze' } }));
assert.equal((await footerRound(kv, { now })).skipped, 'approved-ono-paused-or-stopped');
const observedProject=PUBLIC_PROJECTS[0].id;
const observationKV={raw:async([operation,key])=>{assert.equal(operation,'HGETALL');return key.endsWith('2026-12-02')?[observedProject+'|'+FOOTER_VERSION+'|footer_view|echt','12',observedProject+'|'+FOOTER_VERSION+'|footer_project|unknown','3','private|invalid|footer_view|echt','999']:[];}};
const observations=await readFooterObservations(observationKV,now);
assert.equal(observations.requestedLocalDay,'2026-12-02');assert.equal(observations.snapshots.length,2);
assert.equal(observations.snapshots[0].projects[0].events.footer_view.existingHumanProof,12);
assert.equal(observations.snapshots[0].projects[0].events.footer_project.unknownProof,3);
assert.equal(observations.snapshots[0].ignoredFields,1);assert.equal(observations.snapshots[1].available,false);
assert.equal(observations.exactLocalDayCounts,null);assert.equal(observations.qualifiedOutcome,null);assert.equal(observations.control,null);assert.equal(observations.winner,null);
console.log('PASS footer monitor: shared renderer/catalog contract, daily idempotency, actual public GETs only, bounded reads, redirect/SSRF/private-route guards, blocked vs unknown, no invented outcome or visual proof. No network/model/mail/task mutation.');
