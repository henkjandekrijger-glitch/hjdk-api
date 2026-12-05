// Central task leases. Redis compares the complete snapshot before every change.
// Fences survive retries; a stale worker cannot renew, finish or release a new lease.
import { createHash, randomUUID } from 'node:crypto';

const TAKEN = 'mm:dash:taken', SLOT = 'mm:dash:taakslot:', FENCE = 'mm:dash:taakfence:';
// Henkjan 4 dec 2026 ("robuust genoeg ... volledig auto"): ChatGPT heeft twee automatiseringen 'Pak hnkjn.me-taken op' op hetzelfde account; elk meldde capacity 1, waardoor de tweede steeds 'alle plaatsen bezet' kreeg.
const CAP_MIN = { chatgpt: 2 };
export const WORKERS = ['claude-1', 'claude-2', 'chatgpt', 'codex', 'github', 'chrome']; // chrome = geplande Claude-taak op Henkjans computer die in zijn ingelogde Chrome werkt (Henkjan 4 dec 2026)
export const WORKER_STIL_MS = 75 * 60000;
const tijd = v => { const n = typeof v === 'number' ? v : Date.parse(v || ''); return Number.isFinite(n) ? n : 0; };
const iso = n => new Date(n).toISOString();
const kort = v => String(v || '')
  .replace(/https?:\/\/[^\s<>"']+/g, raw => { try { const u=new URL(raw); u.username=''; u.password=''; for(const k of [...u.searchParams.keys()])if(/token|key|secret|code|auth|credential/i.test(k))u.searchParams.set(k,'afgeschermd'); return u.href; } catch { return '[URL]'; } })
  .replace(/(?:sk-|gh[pousr]_|github_pat_|Bearer\s+|(?:token|secret|password|api[_-]?key|authorization)[=:]\s*)[A-Za-z0-9._~+\/-]+/gi, '[afgeschermd]')
  .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[afgeschermd]')
  .replace(/\s+/g, ' ').slice(0, 200);
const token = x => String(x.fence || 0) + '|' + String(x.pakT || '');
const deadline = (x, seconden = 900) => tijd(x.leaseTot) || tijd(x.hart || x.pakT || x.t) + seconden * 1000;
const parse = x => x ? JSON.parse(x) : null;
// Compare all values, rather than JSON bytes: Redis cjson may reorder object keys
// or escape slashes differently from JSON.stringify after a round trip.
const SAME = `
  local function same(a,b)
    if type(a)~=type(b) then return false end
    if type(a)~='table' then return a==b end
    for k,v in pairs(a) do if not same(v,b[k]) then return false end end
    for k,v in pairs(b) do if a[k]==nil then return false end end
    return true
  end`;

export function workerMelding(oud = {}, invoer = {}, nu = Date.now()) {
  const statuses = ['ready', 'auth', 'quota', 'rate_limit', 'offline'];
  const status = statuses.includes(invoer.status) ? invoer.status : 'ready';
  const capabilities = Array.isArray(invoer.capabilities) ? [...new Set(invoer.capabilities.filter(x => /^[a-z0-9:._/-]{1,100}$/i.test(x)))].sort() : (oud.capabilities || []);
  // Henkjan 5 dec 2026 ("Github kan gewoon ook claude 2 zitten"): een uitvoerder met een tweede account is niet geblokkeerd zolang alleen het eerste account aan zijn limiet zit
  const alleenEerste = oud.status === 'quota' && oud.quotaVan !== 'tweede' && invoer.tweedeAccount === true && invoer.status === 'ready';
  const geblokkeerd = ['auth', 'quota', 'rate_limit'].includes(oud.status) && tijd(oud.cooldownTot) > nu && !alleenEerste;
  const fout = status !== 'ready';
  const aantal = fout ? Math.min(10, (Number(oud.fouten) || 0) + 1) : 0;
  const basis = status === 'auth' ? 30 * 60000 : status === 'quota' ? 5 * 3600000 : 60000;
  const retry = Math.min(24 * 3600000, basis * 2 ** Math.max(0, aantal - 1));
  const gevraagd = tijd(invoer.cooldownTot);
  const cooldownTot = fout ? iso(Math.max(nu + retry, Math.min(nu + 30 * 86400000, gevraagd || 0))) : geblokkeerd ? oud.cooldownTot : '';
  const gewijzigd = capabilities.join('|') !== (oud.capabilities || []).join('|') || (oud.status !== 'ready' && status === 'ready' && !geblokkeerd);
  return { ...oud, t: iso(nu), heartbeatMs: nu, status: geblokkeerd && status === 'ready' ? oud.status : status,
    capabilities, capacity: Math.max(1, Math.min(10, Math.floor(Number(invoer.capacity) || Number(oud.capacity) || 1))),
    cooldownTot, cooldownMs: tijd(cooldownTot), laatsteFout: fout ? kort(invoer.laatsteFout || invoer.reden || status) : (oud.laatsteFout || ''),
    fouten: geblokkeerd && status === 'ready' ? oud.fouten : aantal,
    quotaVan: status === 'quota' ? (invoer.opTweede === true ? 'tweede' : 'eerste') : geblokkeerd ? oud.quotaVan : alleenEerste ? oud.quotaVan : '',
    generation: Math.max(1, Number(oud.generation) || 1) + Number(gewijzigd) };
}

export async function meldWorker(kv, id, invoer = {}, { nu = Date.now(), heartbeatOnly = false } = {}) {
  if (!WORKERS.includes(id)) return null;
  const script = SAME + `
    local raw=redis.call('HGET',KEYS[1],ARGV[1])
    if ARGV[2]=='' then if raw then return false end
    elseif not raw or not same(cjson.decode(raw),cjson.decode(ARGV[2])) then return false end
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[3]); return ARGV[3]`;
  for (let poging = 0; poging < 3; poging++) {
    const raw = await kv.raw(['HGET', 'mm:dash:acc', 'worker|' + id]);
    const oud = parse(raw);
    if (heartbeatOnly && !oud) return null;
    const next = heartbeatOnly ? { ...oud, t:iso(nu), heartbeatMs:nu } : workerMelding(oud || {}, invoer, nu);
    const saved = await kv.raw(['EVAL', script, 1, 'mm:dash:acc', 'worker|' + id, raw || '', JSON.stringify(next)]);
    if (saved) return parse(saved);
  }
  return null; // Bounded retry. Caller must report failure; never pretend quota was saved.
}

export function accountStatus(accounts = {}, id, taken = [], nu = Date.now()) {
  const w = accounts['worker|' + id] || accounts[id] || {}, lim = accounts['limiet|' + id];
  const laatst = tijd(w.t), cooldownTot = tijd(lim?.tot) > tijd(w.cooldownTot) ? lim.tot : (w.cooldownTot || '');
  const bezig = taken.filter(x => x.status === 'bezig' && x.door === id && deadline(x) > nu).length;
  const capacity = Math.max(CAP_MIN[id] || 1, Math.min(10, Number(w.capacity) || 1));
  let status = w.status || (laatst ? 'ready' : 'offline'), reden = '';
  if (!WORKERS.includes(id)) { status = 'offline'; reden = 'Geen automatische uitvoerder'; }
  else if (tijd(cooldownTot) > nu) { status = tijd(lim?.tot) > nu ? 'quota' : (['auth','quota','rate_limit','offline'].includes(w.status) ? w.status : 'quota'); reden = kort(lim?.reden || w.laatsteFout || 'Tijdelijk niet beschikbaar'); }
  else if (!laatst || laatst > nu + 60000 || nu - laatst >= WORKER_STIL_MS) { status = 'offline'; reden = laatst ? 'Geen recente hartslag' : 'Nog geen hartslag ontvangen'; }
  else if (status !== 'ready') reden = kort(w.laatsteFout || 'Wacht op een geslaagde accountcontrole');
  else if (bezig >= capacity) reden = 'Alle beschikbare plaatsen zijn bezet';
  const eligible = status === 'ready' && !reden;
  return { id, status, eligible, vrij: eligible, reden, laatsteControle: w.t || null,
    cooldownTot, laatsteFout: kort(lim?.reden || w.laatsteFout), capabilities: w.capabilities || [],
    capacity, bezig, generation: Number(w.generation) || 1 };
}

export const BROWSER_WERK = /\b(?:in (?:jouw|zijn|Henkjans) (?:ingelogde )?(?:chrome|browser)|ingelogde (?:chrome|browser)|claude in chrome|browserklus|amazon ads|kdp[- ]rapport(?:en)?|kdp reports?|youtube studio|app store connect|merchant center|seller central|bing webmaster)\b/i;
export function benodigdeCapabilities(taak = {}) {
  // alleen echte code-eisen tellen: een repository van Henkjan (eigenaar/naam); geraden labels als repo:project:x of repo:checkout/netwerk tellen niet (5 dec 2026)
  // Henkjan 5 dec 2026 ("Onzin vind een uitvoerder"): de Kadoly-winkel is de winkelcode in hjdk-api (fn/shop.js); die heeft Claude 2
  // de Tania Kross-site staat niet op GitHub maar wel op Vercel: wie de Vercel-koppeling heeft, kan de bestanden ophalen en een nieuwe versie live zetten
  const ECHT = { 'kadoly-winkel': 'repo:henkjandekrijger-glitch/hjdk-api', 'repo:henkjandekrijger-glitch/taniakross': 'connector:vercel', 'repo:henkjandekrijger-glitch/simpele-site': 'connector:vercel', 'repo:taniakross': 'connector:vercel', 'repo:simpele-site': 'connector:vercel' };
  const nodig = Array.isArray(taak.capabilities) ? taak.capabilities.filter(c => typeof c === 'string').map(c => ECHT[c] || c).filter(c => !c.startsWith('repo:') || /^repo:henkjandekrijger-glitch\/[a-z0-9._-]+$/i.test(c)) : [];
  const reden = [taak.reden, typeof taak.laatsteFout === 'string' ? taak.laatsteFout : taak.laatsteFout?.reden].filter(Boolean).join(' ');
  // Henkjan 4 dec 2026 ("robuust genoeg om alle projecten volledig auto te laten runnen?"): werk dat alleen in zijn ingelogde browser kan (geen koppeling bestaat), gaat meteen naar een uitvoerder met browser in plaats van eerst langs elke cloud-uitvoerder.
  if (BROWSER_WERK.test(String(taak.tekst || ''))) nodig.push('browser');
  if (/geen|ontbre|nodig|toegang|vereis|kan.{0,30}niet|alleen.{0,30}(?:ingelogd|browser)/i.test(reden)) {
    if (/\b(?:browser|chrome)\b/i.test(reden)) nodig.push('browser');
    if (/\bzernio\b/i.test(reden) && /nodig|ontbre|geen|koppeling|toegang/i.test(reden)) nodig.push('connector:zernio');
    // Henkjan 5 dec 2026 ("Is nooit iets over gezegd bedenk je zelf is bs"): geen code-eis meer raden uit de zin van een teruggegeven klus; zo'n gok (repo:checkout/netwerk) paste op geen enkele uitvoerder
    // wel bekend en echt: Curaçao-werk dat een andere codemap vraagt, zit in de bestaande todayin-repository (die hebben ChatGPT en Codex)
    if (taak.project === 'curacao' && /andere\s+(?:repo(?:sitory)?|codemap)|(?:repo|codemap).{0,30}(?:ontbreekt|onbereikbaar)/i.test(reden)) nodig.push('repo:henkjandekrijger-glitch/todayin');
  }
  return [...new Set(nodig)].sort();
}

// Henkjan 4 dec 2026 ("Ja regel dat"): werk dat alleen openbare pagina's bekijkt (eigen sites, zonder inlog) kan de cloudbrowser van de GitHub-oppakker doen,
// zodat het niet op zijn computer wacht. Alles met een inlog, een account of een platform blijft bij een browser waarin hij is ingelogd.
export const INLOG_WERK = /inlog|ingelogd|log ?in\b|sign ?in|wachtwoord|\b(?:jouw|je|zijn|henkjans)\s+(?:eigen\s+)?(?:chrome|browser)|account|studio|console|webmaster|merchant|seller|ads manager|business|google ads|search console|analytics|pinterest|tiktok|instagram|facebook|\bmeta\b|youtube|linkedin|\bx\.com|twitter|shopify|paddle|impact|awin|stripe|gmail|amazon|\bkdp\b|vercel|zernio|whatsapp|telegram|bol\.com|marktplaats|betaal|formulier versturen|aanmelding versturen/i;
export function publiekBrowser(taak = {}) {
  const tekst = [taak.tekst, taak.reden, typeof taak.laatsteFout === 'string' ? taak.laatsteFout : taak.laatsteFout?.reden].filter(Boolean).join(' ');
  const zonderEigen = tekst.replace(/https?:\/\/(?:hjdk-api-henq\.vercel\.app|(?:www\.)?hnkjn\.me)\S*/gi, ' '); // onze eigen werkwijze-links zijn geen inlogwerk
  return !BROWSER_WERK.test(zonderEigen) && !INLOG_WERK.test(zonderEigen);
}
const kanCap = (w, c, taak) => w.capabilities.includes(c) || c === w.id || (c === 'browser' && w.capabilities.includes('browser:publiek') && publiekBrowser(taak));

export function geschikteAccounts(taak, accounts = {}, taken = [], nu = Date.now()) {
  if (taak.effectOnzeker || Object.keys(taak.effectBezig || {}).length) return [];
  const nodig = benodigdeCapabilities(taak);
  return WORKERS.map(id => accountStatus(accounts, id, taken, nu)).filter(w => {
    if (!w.eligible || !nodig.every(c => kanCap(w, c, taak))) return false; // een taak die 'chatgpt' vraagt kan ChatGPT zelf altijd (4 dec 2026: drie ChatGPT-metingen wachtten op 'niemand')
    const uit = taak.uitsluitingen?.[w.id];
    return !uit || tijd(uit.tot) <= nu || Number(uit.generation) !== w.generation;
  }).sort((a, b) => a.bezig / a.capacity - b.bezig / b.capacity || tijd(b.laatsteControle) - tijd(a.laatsteControle) || a.id.localeCompare(b.id));
}

// Henkjan 4 dec 2026 ("Rust doorvoeren"): kan een uitvoerder dit ooit doen, los van limiet of drukte? Alleen de mogelijkheden tellen.
export function kanOoit(taak, accounts = {}, taken = [], nu = Date.now()) {
  const nodig = benodigdeCapabilities(taak); if (!nodig.length) return true;
  const bekend = WORKERS.filter(id => Array.isArray((accounts['worker|' + id] || accounts[id] || {}).capabilities)); if (!bekend.length) return true; // nog geen enkele uitvoerder gemeld: onbekend, dus niet parkeren
  return WORKERS.some(id => { const w = accountStatus(accounts, id, taken, nu); return nodig.every(c => kanCap(w, c, taak)); });
}

export async function claimTaak(kv, oud, nieuw, { nu = Date.now(), seconden = 900, capacity = 1, healthCheck = false, expectedVoorraad } = {}) {
  const next = { ...nieuw, status: 'bezig', pakT: nieuw.pakT || iso(nu), hart: iso(nu), leaseTot: iso(nu + seconden * 1000), leaseMs: nu + seconden * 1000 };
  const marker = randomUUID().replace(/-/g, ''); next.fence = marker;
  const script = SAME + `
    local raw=redis.call('HGET',KEYS[1],ARGV[1])
    if not raw or not same(cjson.decode(raw),cjson.decode(ARGV[2])) then return false end
    local old=cjson.decode(raw)
    if old.status~='wacht' and not (old.status=='bezig' and tonumber(old.leaseMs or ARGV[3])<=tonumber(ARGV[4])) then return false end
    if old.effectOnzeker or (old.effectBezig and next(old.effectBezig)) then return false end
    local v=cjson.decode(ARGV[5]); local active=0; local cap=tonumber(ARGV[7])
    -- The dispatcher evaluated the real shared usage snapshot before selecting work.
    -- Reject a concurrent usage update atomically; the next claim re-evaluates policy.
    -- Empty expected data also guards against a first observation arriving meanwhile.
    if ARGV[12]=='1' then
      local stockRaw=redis.call('HGET',KEYS[4],'voorraad|'..v.door)
      if ARGV[13]=='' then if stockRaw then return false end
      elseif not stockRaw or not same(cjson.decode(stockRaw),cjson.decode(ARGV[13])) then return false end
    end
    if ARGV[8]=='1' then
      local workerRaw=redis.call('HGET',KEYS[4],'worker|'..v.door)
      if not workerRaw then return false end
      local w=cjson.decode(workerRaw)
      if w.status~='ready' or not w.t or w.t<ARGV[10] or w.t>ARGV[9] or (w.cooldownTot and w.cooldownTot>ARGV[9]) then return false end
      local limitRaw=redis.call('HGET',KEYS[4],'limiet|'..v.door)
      if limitRaw then local l=cjson.decode(limitRaw); if l.tot and l.tot>ARGV[9] then return false end end
      local available={}; for _,c in ipairs(w.capabilities or {}) do available[c]=true end
      for _,c in ipairs(v.capabilities or {}) do if not available[c] then return false end end
      local ex=old.uitsluitingen and old.uitsluitingen[v.door]
      if ex and ex.tot and ex.tot>ARGV[9] and tonumber(ex.generation or 1)==tonumber(w.generation or 1) then return false end
      cap=math.min(cap,math.max(1,math.min(10,tonumber(w.capacity or 1))))
    end
    for _,row in ipairs(redis.call('HVALS',KEYS[1])) do
      local r=cjson.decode(row)
      if r.id~=old.id and r.status=='bezig' and r.door==v.door and (not r.leaseMs or tonumber(r.leaseMs)>tonumber(ARGV[4])) then active=active+1 end
    end
    if active>=cap then return false end
    if old.status=='bezig' then redis.call('DEL',KEYS[2]) end
    if redis.call('EXISTS',KEYS[2])==1 then return false end
    v.fence=redis.call('INCR',KEYS[3])
    local lock=tostring(v.fence)..'|'..v.pakT
    redis.call('SET',KEYS[2],lock,'EX',ARGV[6])
    local encoded=string.gsub(ARGV[5],'"fence":"'..ARGV[11]..'"','"fence":'..tostring(v.fence),1)
    redis.call('HSET',KEYS[1],ARGV[1],encoded)
    return encoded`;
  return parse(await kv.raw(['EVAL', script, 4, TAKEN, SLOT + oud.id, FENCE + oud.id, 'mm:dash:acc', oud.id, JSON.stringify(oud), deadline(oud, seconden), nu, JSON.stringify(next), seconden, Math.max(1, Math.min(10, Number(capacity) || 1)), healthCheck ? 1 : 0, iso(nu), iso(nu - WORKER_STIL_MS), marker, expectedVoorraad === undefined ? 0 : 1, expectedVoorraad == null ? '' : JSON.stringify(expectedVoorraad)]));
}

export async function wijzigTaak(kv, oud, nieuw, { nu = Date.now(), pakT, fence, release = false, renew = false, beheer = false, seconden = 900 } = {}) {
  if (!beheer && (!pakT || pakT !== oud.pakT || Number(fence) !== Number(oud.fence) || !Number(fence))) return false;
  const next = { ...nieuw };
  if (renew) { next.hart = iso(nu); next.leaseTot = iso(nu + seconden * 1000); next.leaseMs = nu + seconden * 1000; }
  const los = release || next.status !== 'bezig';
  if (los && next.status === 'wacht' && Object.keys(next.effectBezig || {}).length) {
    next.effectOnzeker = true;
    next.blocker = 'Wordt nagekeken of een eerdere stap al gebeurd is, zodat niets dubbel gaat. Een uitvoerder doet dat vanzelf.';
  }
  const script = SAME + `
    local raw=redis.call('HGET',KEYS[1],ARGV[1])
    if not raw or not same(cjson.decode(raw),cjson.decode(ARGV[2])) then return 0 end
    local old=cjson.decode(raw)
    local proposed=cjson.decode(ARGV[9])
    if proposed.status=='klaar' and old.effectBezig and next(old.effectBezig) then return 0 end
    if ARGV[3]~='1' then
      if old.status~='bezig' or old.pakT~=ARGV[4] or tonumber(old.fence or 0)~=tonumber(ARGV[5]) or tonumber(old.leaseMs or ARGV[6])<=tonumber(ARGV[7]) then return 0 end
      if redis.call('GET',KEYS[2])~=ARGV[8] then return 0 end
    end
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[9])
    if ARGV[10]=='1' then
      if redis.call('GET',KEYS[2])==ARGV[8] or ARGV[3]=='1' then redis.call('DEL',KEYS[2]) end
    elseif ARGV[11]=='1' then redis.call('SET',KEYS[2],ARGV[8],'EX',ARGV[12]) end
    return 1`;
  return !!Number(await kv.raw(['EVAL', script, 2, TAKEN, SLOT + oud.id, oud.id, JSON.stringify(oud), beheer ? 1 : 0, pakT || '', fence || 0, deadline(oud, seconden), nu, token(oud), JSON.stringify(next), los ? 1 : 0, renew ? 1 : 0, seconden]));
}

export async function herstelTaak(kv, oud, { nu = Date.now(), seconden = 900 } = {}) {
  if (oud.status !== 'bezig' || deadline(oud, seconden) > nu) return null;
  const onzeker = Object.keys(oud.effectBezig || {}).length > 0;
  const next = { ...oud, status: 'wacht', door: '', overgenomen: oud.door,
    reden: onzeker ? 'Uitvoerder uitgevallen tijdens een externe handeling; controleer eerst of die al is uitgevoerd.' : 'Uitvoerder geeft geen hartslag; taak staat weer in de wachtrij.',
    laatsteFout: { t: iso(nu), account: oud.door, soort: 'offline', reden: 'lease verlopen' },
    ...(onzeker ? { effectOnzeker: true, blocker: 'Wordt nagekeken of een eerdere stap al gebeurd is, zodat niets dubbel gaat. Een uitvoerder doet dat vanzelf.' } : {}) };
  delete next.leaseTot; delete next.leaseMs;
  return await wijzigTaak(kv, oud, next, { nu, beheer: true, release: true }) ? next : null;
}

// Reserve a stable operation ID BEFORE an external side effect. A repeated or
// uncertain reservation never authorizes another call; reconcile it first.
export async function reserveerEffect(kv, taak, { id, soort = 'extern' } = {}, { nu = Date.now(), pakT = taak.pakT, fence = taak.fence } = {}) {
  if (!pakT || pakT !== taak.pakT || Number(fence) !== Number(taak.fence) || !Number(fence)) return { ok:false, leaseVerloren:true, uitvoeren:false };
  if (!/^[a-zA-Z0-9:._/-]{1,160}$/.test(String(id || ''))) return { ok: false, fout: 'Geef een stabiele handeling-id.' };
  const hash = createHash('sha256').update(taak.id + '|' + id).digest('hex');
  const key = 'mm:dash:effect:' + hash, idem = 'hnkjn-' + hash;
  const script = SAME + `
    local previous=redis.call('GET',KEYS[3]); if previous then return previous end
    local raw=redis.call('HGET',KEYS[1],ARGV[1]); if not raw then return false end
    local v=cjson.decode(raw)
    if not same(v,cjson.decode(ARGV[9])) or v.status~='bezig' or v.pakT~=ARGV[2] or tonumber(v.fence or 0)~=tonumber(ARGV[3]) or redis.call('GET',KEYS[2])~=ARGV[4] or tonumber(v.leaseMs or ARGV[5])<=tonumber(ARGV[6]) then return false end
    local record=cjson.decode(ARGV[7])
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[10]); redis.call('SET',KEYS[3],ARGV[7])
    record.nieuw=true; return cjson.encode(record)`;
  const record = { status: 'reserved', id, soort: kort(soort), idempotencyKey: idem, fence: taak.fence, pakT: taak.pakT, t: iso(nu) };
  const current = parse(await kv.raw(['HGET', TAKEN, taak.id]));
  const next = current ? {...current,effectBezig:{...current.effectBezig,[hash]:record}} : {};
  const result = parse(await kv.raw(['EVAL', script, 3, TAKEN, SLOT + taak.id, key, taak.id, taak.pakT || '', taak.fence || 0, token(taak), deadline(taak), nu, JSON.stringify(record), hash, JSON.stringify(current), JSON.stringify(next)]));
  return result ? { ...result, ok: result.nieuw === true || result.status === 'done', uitvoeren: result.nieuw === true } : { ok: false, fout: 'Claim verlopen of gewijzigd.' };
}

export async function voltooiEffect(kv, taak, { id, resultaat = '', bewijs = '' } = {}, { nu = Date.now(), pakT = taak.pakT, fence = taak.fence } = {}) {
  if (!pakT || pakT !== taak.pakT || Number(fence) !== Number(taak.fence) || !Number(fence)) return { ok:false, leaseVerloren:true };
  const hash = createHash('sha256').update(taak.id + '|' + id).digest('hex');
  const script = SAME + `
    local raw=redis.call('HGET',KEYS[1],ARGV[1]); local effect=redis.call('GET',KEYS[3])
    if not raw or not effect then return 0 end
    local v=cjson.decode(raw); local e=cjson.decode(effect)
    if e.status=='done' then return 1 end
    if not same(v,cjson.decode(ARGV[10])) or v.status~='bezig' or v.pakT~=ARGV[2] or tonumber(v.fence or 0)~=tonumber(ARGV[3]) or redis.call('GET',KEYS[2])~=ARGV[4] or tonumber(v.leaseMs or ARGV[5])<=tonumber(ARGV[6]) then return 0 end
    e.status='done'; e.resultaat=ARGV[7]; e.klaarT=ARGV[8]
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[11]); redis.call('SET',KEYS[3],cjson.encode(e)); return 1`;
  const current = parse(await kv.raw(['HGET', TAKEN, taak.id]));
  const next = current ? structuredClone(current) : {};
  if(next.effectBezig) { delete next.effectBezig[hash]; if(!Object.keys(next.effectBezig).length)delete next.effectBezig; }
  const ok = !!Number(await kv.raw(['EVAL', script, 3, TAKEN, SLOT + taak.id, 'mm:dash:effect:' + hash, taak.id, taak.pakT || '', taak.fence || 0, token(taak), deadline(taak), nu, kort(resultaat || bewijs), iso(nu), hash, JSON.stringify(current), JSON.stringify(next)]));
  return { ok, ...(ok ? {status:'done'} : {leaseVerloren:true}) };
}

export async function leesEffect(kv, taakId, id) {
  const hash = createHash('sha256').update(taakId + '|' + id).digest('hex');
  return parse(await kv.raw(['GET', 'mm:dash:effect:' + hash]));
}

// Only an explicitly authorized reconciliation path may call this, after
// checking the provider. A worker heartbeat or timeout cannot erase uncertainty.
export async function herstelEffect(kv, taak, { id, uitkomst, bewijs = {} } = {}, { nu = Date.now(), beheer = false } = {}) {
  if (!beheer) return { ok:false, fout:'Alleen een bevoegde controle kan een onzekere externe handeling herstellen.' };
  if (!['uitgevoerd','niet-uitgevoerd'].includes(uitkomst) || !/^https:\/\/[^\s]+$/.test(String(bewijs.bron || '')) || kort(bewijs.referentie).length < 8)
    return { ok:false, fout:'Controleer de provider en geef uitkomst, bronlink en bewijsreferentie.' };
  const hash = createHash('sha256').update(taak.id + '|' + id).digest('hex');
  const next = structuredClone(taak);
  if(next.effectBezig) { delete next.effectBezig[hash]; if(!Object.keys(next.effectBezig).length)delete next.effectBezig; }
  if(!next.effectBezig) { delete next.effectOnzeker; delete next.blocker; next.reden='Externe handeling gecontroleerd; taak kan veilig hervatten.'; }
  const script = SAME + `
    local raw=redis.call('HGET',KEYS[1],ARGV[1]); local effect=redis.call('GET',KEYS[2])
    if not raw or not effect or not same(cjson.decode(raw),cjson.decode(ARGV[2])) then return 0 end
    local v=cjson.decode(raw); local e=cjson.decode(effect)
    if v.status~='wacht' or not v.effectOnzeker or e.status~='reserved' then return 0 end
    local proof=cjson.decode(ARGV[5]); proof.t=ARGV[6]; proof.uitkomst=ARGV[4]
    redis.call('SET',KEYS[3],cjson.encode(proof))
    if ARGV[4]=='uitgevoerd' then e.status='done'; e.bewijs=proof; redis.call('SET',KEYS[2],cjson.encode(e)) else redis.call('DEL',KEYS[2]) end
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[7]); return 1`;
  const ok = !!Number(await kv.raw(['EVAL', script, 3, TAKEN, 'mm:dash:effect:' + hash, 'mm:dash:effectcontrole:' + hash,
    taak.id, JSON.stringify(taak), hash, uitkomst, JSON.stringify({bron:bewijs.bron,referentie:kort(bewijs.referentie)}), iso(nu), JSON.stringify(next)]));
  return {ok, ...(ok ? {uitkomst,taak:taak.id} : {fout:'De taak of externe handeling is gewijzigd; controleer de actuele status.'})};
}
