export const dashboardHost = 'hjdk-api-henq.vercel.app';
const dashboardHosts = new Set(['hnkjn.me', dashboardHost]);
const aliases = {
  'myway.chat': 'sealed',
  'kadoly.com': 'kadoly',
  'lastingchange.works': 'content',
  'ai.todayin.email': 'youandai',
  'whichtobuy.best': 'keuzehulpen',
  'kaufberater.best': 'keuzehulpen',
};
const hostOf = url => url.host.toLowerCase().replace(/^www\./, '');
const pathOf = url => url.pathname.replace(/\/+$/, '') || '/';
const dashboardPaths = new Set(['/', '/dashboard', '/api/mm/dashboard', '/api/mm/verder']);
const isProjectId = value => /^[a-z0-9-]{1,30}$/.test(value || '');

// Only routing parameters with a known meaning leave the selected tab.
export function projectPage(input, selected) {
  const u = new URL(input);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) throw Error('Ongeldig pagina-adres.');
  const host = hostOf(u), path = pathOf(u), original = u.searchParams;
  const clean = new URL(u.origin + u.pathname);
  if (dashboardHosts.has(host) && dashboardPaths.has(path)) {
    const project = selected ?? (original.get('project') || (path === '/api/mm/verder' && original.get('chat')));
    if (isProjectId(project)) clean.searchParams.set('project', project);
    for (const [key, allowed] of Object.entries({ regieview: ['afspraak', 'tijdlijn'], vorm: ['bij', 'tekst', 'regie', 'sturing', 'lijst'] })) {
      if (allowed.includes(original.get(key))) clean.searchParams.set(key, original.get(key));
    }
  }
  if (host === dashboardHost && path.startsWith('/api/') && /^[a-z][a-z0-9-]{0,32}$/.test(original.get('op') || '')) clean.searchParams.set('op', original.get('op'));
  if (host === 'play.google.com' && path === '/store/apps/details' && /^[a-zA-Z][\w.]{1,100}$/.test(original.get('id') || '')) clean.searchParams.set('id', original.get('id'));
  return clean.href;
}

export function projectOwner(id, projects) {
  if (['chirurgie', 'surgery'].includes(id) && projects.some(p => p.id === 'keuzehulpen')) return 'keuzehulpen';
  return projects.some(p => p.id === id) ? id : '';
}

export function projectMatch(address, projects) {
  const url = new URL(projectPage(address)), host = hostOf(url), path = pathOf(url);
  const found = (id, reason) => ({ project: projectOwner(id, projects), reden: reason });
  if (dashboardHosts.has(host) && dashboardPaths.has(path) && url.searchParams.has('project')) {
    return found(url.searchParams.get('project'), 'Project op het dashboard');
  }
  if (host === 'hnkjn.me') {
    const id = path.match(/^\/(?:c\/)?([a-z0-9-]+)$/)?.[1];
    if (projectOwner(id, projects)) return found(id, 'Projectlink');
    if (dashboardPaths.has(path)) return found('dashboard', 'Dashboard');
  }
  if (host === 'nexy.now' && /^\/api\/redactie(?:\/|$)/.test(path)) return found('nexy', 'Distributiepagina');
  if (host === dashboardHost && path === '/api/mm' && ['clickmind', 'propellerarchief', 'doelpubliek'].includes(url.searchParams.get('op'))) return found('clickmind', 'Clickmind');
  let score = -1;
  const best = new Set();
  for (const p of projects) {
    let site;
    try { site = new URL(projectPage(p.site)); } catch { continue; }
    const base = pathOf(site);
    if (hostOf(site) !== host || !(base === '/' || path === base || path.startsWith(base + '/'))) continue;
    const selectors = [...site.searchParams].filter(([k]) => ['op', 'id', 'project'].includes(k));
    if (selectors.some(([k, v]) => url.searchParams.get(k) !== v)) continue;
    const rank = base.length * 4 + selectors.length;
    if (rank > score) { best.clear(); score = rank; }
    if (rank === score) best.add(projectOwner(p.id, projects));
  }
  if (best.size === 1) return found([...best][0], 'Projectsite');
  if (best.size > 1) return { project: '', reden: 'Meerdere projecten op deze pagina', kandidaten: [...best] };
  if (aliases[host]) return found(aliases[host], 'Projectdomein');
  return { project: '', reden: 'Kies het project voor deze pagina' };
}
