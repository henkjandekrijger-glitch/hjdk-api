// Capacity Engine is a read model over the existing voorraad|chatgpt/codex records.
// It does not create tasks, workers, timers, API calls or an alternative budget.
export const CAPACITY_POLICY = Object.freeze({
  id: 'capacity-engine-pro500', version: 1, pool: 'openai-pro500',
  targetPercent: 90, reservePercent: 10,
  allocation: Object.freeze({ verdieping: 55, uitbreiding: 25, infrastructuur: 10, reserve: 10 }),
  primaryProject: 'todayin', otherProjects: 'bestaande-claude', subscriptionFirst: true,
  additionalApiSpendAllowed: false, measurementMaxAgeHours: 24
});
const pct = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100;
const amount = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const text = (v, max = 240) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
const date = v => typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v) && Number.isFinite(Date.parse(v)) ? new Date(v).toISOString() : null;
const fail = code => { throw new Error('voorraad-' + code); };
function source(v, nu) {
  if (v == null) return null;
  const gecontroleerd = date(v.gecontroleerd), locatie = text(v.locatie, 500);
  if (!['ui', 'cli', 'app', 'handmatig'].includes(v.soort) || !locatie || !gecontroleerd || Date.parse(gecontroleerd) > nu) fail('bron');
  if (v.soort === 'ui' && !/^https:\/\/[^\s]+$/.test(locatie)) fail('bron-url');
  return { soort: v.soort, locatie, gecontroleerd };
}
// Called only by the existing protected voorraad update route. Null stays unknown.
export function normaliseerVoorraad(o, { nu = Date.now(), wie = '' } = {}) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) fail('inhoud');
  const gebruikt = o.gebruikt ?? null, resterend = o.resterend ?? null;
  if ((gebruikt !== null && !pct(gebruikt)) || (resterend !== null && !pct(resterend))) fail('percentage');
  const precisie = o.precisie ?? 'onbekend';
  if (!['exact', 'afgerond-procent', 'onbekend'].includes(precisie)) fail('precisie');
  if (gebruikt !== null && resterend !== null && Math.abs(gebruikt + resterend - 100) > 0.01) fail('tegenstrijdig');
  const reset = o.reset == null || o.reset === '' ? null : date(o.reset);
  if (o.reset && (!reset || Date.parse(reset) <= nu || Date.parse(reset) - nu > 30 * 864e5)) fail('reset');
  const resetPrecisie = o.resetPrecisie ?? 'onbekend';
  if (!['exact', 'minuut', 'onbekend'].includes(resetPrecisie)) fail('reset-precisie');
  const bron = source(o.bron, nu), resetBron = source(o.resetBron, nu);
  if (o.gedeeld != null && o.gedeeld !== 'openai-pro500') fail('gedeeld');
  if (o.gedeeld && (o.venster && o.venster !== 'week')) fail('gedeeld-venster');
  let abonnement = null;
  if (o.abonnement != null) {
    const a = o.abonnement, naam = text(a.naam, 80), b = source(a.bron, nu);
    if (!naam || typeof a.geverifieerd !== 'boolean' || (a.geverifieerd && (!b || !['ui', 'cli'].includes(b.soort)))) fail('abonnement');
    if (a.perMaand != null && !amount(a.perMaand)) fail('abonnement-bedrag');
    if (a.valuta != null && !/^[A-Z]{3}$/.test(a.valuta)) fail('abonnement-valuta');
    abonnement = { naam, geverifieerd: a.geverifieerd, bron: b, perMaand: a.perMaand ?? null, valuta: a.valuta ?? null };
  }
  if (o.gekochtTegoed != null && !amount(o.gekochtTegoed)) fail('tegoed');
  if (o.automatischAanvullen != null && typeof o.automatischAanvullen !== 'boolean') fail('aanvullen');
  return { t: new Date(nu).toISOString(), wie: text(wie, 40), gebruikt, resterend, precisie,
    reset, resetPrecisie, venster: ['week', '5u', 'dag'].includes(o.venster) ? o.venster : 'week',
    bron, resetBron, abonnement, gedeeld: o.gedeeld ?? null,
    gekochtTegoed: o.gekochtTegoed ?? null, automatischAanvullen: o.automatischAanvullen ?? null };
}
export function voorraadBeschrijving(v, nu = Date.now()) {
  if (!v) return '';
  const observed = date(v.bron?.gecontroleerd || v.t), reset = date(v.reset);
  if (reset && Date.parse(reset) <= nu) return 'Vorige gebruiksweek verstreken; nieuwe meting ontbreekt';
  const p = v.precisie || 'onbekend', used = pct(v.gebruikt) ? v.gebruikt : null, remaining = pct(v.resterend) ? v.resterend : null;
  let s = remaining !== null ? remaining + '% resterend' : used !== null ? used + '% gebruikt' : 'Gebruik onbekend';
  if (p === 'afgerond-procent') s += ' (afgerond; exact verbruik onbekend)';
  else if (p !== 'exact' && (used !== null || remaining !== null)) s += ' (precisie onbekend)';
  if (v.gedeeld === 'openai-pro500') s += ' · gedeeld Codex/Work/Workspace Agents/Excel';
  s += reset ? ' · reset ' + new Date(reset).toLocaleString('nl-NL', { timeZone: 'America/Curacao', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' Curaçao' + (v.resetPrecisie === 'minuut' ? ' (minuutprecisie)' : '') : ' · resetmoment onbekend';
  if (observed) s += ' · gemeten ' + observed;
  if (!observed || nu - Date.parse(observed) > CAPACITY_POLICY.measurementMaxAgeHours * 36e5) s += ' · nieuwe meting nodig';
  return s;
}
export function capacityEngine(t = {}, nu = Date.now()) {
  const accounts = t.accounts || {}, records = ['chatgpt', 'codex'].map(id => ({ id, value: accounts['voorraad|' + id] }))
    .filter(x => x.value?.gedeeld === CAPACITY_POLICY.pool)
    .sort((a, b) => Date.parse(b.value.bron?.gecontroleerd || b.value.t || 0) - Date.parse(a.value.bron?.gecontroleerd || a.value.t || 0));
  const v = records[0]?.value || null, measuredAt = date(v?.bron?.gecontroleerd || v?.t);
  const resetAt = date(v?.reset), expired = !!resetAt && Date.parse(resetAt) <= nu;
  const fresh = !!measuredAt && Date.parse(measuredAt) <= nu && nu - Date.parse(measuredAt) <= CAPACITY_POLICY.measurementMaxAgeHours * 36e5 && !expired;
  const reportedRemainingPercent = pct(v?.resterend) ? v.resterend : null;
  const reportedUsedPercent = pct(v?.gebruikt) ? v.gebruikt : reportedRemainingPercent !== null ? 100 - reportedRemainingPercent : null;
  const precision = v?.precisie || 'onbekend';
  const verifiedMeasurement = fresh && !!v?.bron && ['ui', 'cli', 'app'].includes(v.bron.soort);
  const usedPercent = verifiedMeasurement && precision === 'exact' ? reportedUsedPercent : null;
  const elapsed = fresh && resetAt ? Math.min(1, Math.max(0, 1 - (Date.parse(resetAt) - nu) / (7 * 864e5))) : null;
  const targetNowPercent = elapsed === null ? null : Math.round(CAPACITY_POLICY.targetPercent * elapsed * 10) / 10;
  // Scheduling guidance is not measurement. A rounded 100% remaining is never exact zero used.
  const supportedSource = !!v?.bron && ['ui', 'cli', 'app'].includes(v.bron.soort);
  const observedInCurrentWeek = supportedSource && !!measuredAt && Date.parse(measuredAt) <= nu && !!resetAt && !expired && Date.parse(measuredAt) >= Date.parse(resetAt) - 7 * 864e5;
  // Staleness cannot replenish a known depleted weekly pool. Keep its reserve until
  // the observed reset; after reset, actual usage is still unknown until remeasured.
  const reserveProtected = (verifiedMeasurement || observedInCurrentWeek) && reportedUsedPercent !== null && reportedUsedPercent >= CAPACITY_POLICY.targetPercent;
  const state = !v ? 'measurement-missing' : expired ? 'reset-needs-measurement' : reserveProtected ? 'reserve-protected' : !verifiedMeasurement ? 'measurement-needed' : 'productive-capacity';
  const plan = v?.abonnement || null;
  return { policy: CAPACITY_POLICY, state,
    subscription: plan, subscriptionVerified: plan?.geverifieerd === true && !!plan.bron && ['ui', 'cli'].includes(plan.bron.soort),
    measurement: { measuredAt, source: v?.bron || null, fresh, verified: verifiedMeasurement,
      precision, reportedRemainingPercent, reportedUsedPercent, usedPercent,
      resetAt, resetPrecision: v?.resetPrecisie || 'onbekend', resetSource: v?.resetBron || null,
      purchasedCredits: v?.gekochtTegoed ?? null, autoReload: v?.automatischAanvullen ?? null,
      sharedWith: ['codex', 'work', 'workspace-agents', 'excel'], ordinaryChatIncluded: false },
    planning: { targetNowPercent, basedOn: elapsed === null ? null : 'weekly-window-ending-at-observed-reset',
      remainingToTargetPercent: usedPercent === null ? null : Math.max(0, CAPACITY_POLICY.targetPercent - usedPercent), reserveProtected },
    description: voorraadBeschrijving(v, nu),
    rule: 'Eerst inbegrepen abonnement; Todayin 55% verdieping, 25% uitbreiding, 10% infrastructuur, 10% reserve. Andere projecten primair bestaande Claude. Weekdoel 90% werkelijk gemeten gedeeld gebruik. Geen extra API-uitgaven. Een plan, artikelenteller of wachtrij is geen verbruiksmeter.' };
}

// Used inside the current dispatcher after its ordinary auth/capability/lease checks.
// Priority is routing policy, never a claim of available workers or measured production.
export function beoordeelCapacityTaak(task = {}, account, accounts = {}, nu = Date.now()) {
  const todayin = ['todayin', 'curacao', 'youandai', 'wam'].includes(task.project);
  const openai = ['chatgpt', 'codex'].includes(account);
  const claude = ['claude-1', 'claude-2', 'github', 'chrome'].includes(account);
  const e = capacityEngine({ accounts }, nu);
  const urgentRepair = task.fix === true && (task.urgenteReparatie === true || /\b(storing|onbereikbaar|productiestop|beveiligingslek|datalek|noodherstel)\b/i.test(task.tekst || ''));
  if (account === 'gateway' && todayin) return { toegestaan: false, prioriteit: 0, reden: 'Todayin gebruikt het inbegrepen abonnement; extra API-uitgaven zijn niet toegestaan.' };
  if (openai && e.planning.reserveProtected && !urgentRepair) return { toegestaan: false, prioriteit: 0, reden: 'De ondersteunde meting meldt minstens 90% gedeeld gebruik; reserve blijft beschermd. Bestaande Claude of werkelijke reset afwachten.' };
  return { toegestaan: true, prioriteit: urgentRepair ? 200 : openai ? todayin ? 100 : 10 : claude ? todayin ? 50 : 100 : 0,
    reden: urgentRepair ? 'Urgent herstel mag de bestaande reserve gebruiken; gewone bevoegdheids- en uitvoercontroles blijven gelden.' :
      !e.measurement.verified && openai ? 'Gebruik of reset onvoldoende gemeten; geen beschikbare verbruiksruimte of quota verzonnen. Bestaande uitvoercontroles beslissen.' :
      todayin && openai ? 'Todayin heeft voorrang binnen het bestaande OpenAI-abonnement.' :
      !todayin && claude ? 'Overige projecten gebruiken primair bestaande Claude-capaciteit.' : 'Bestaande centrale wachtrij en geschikte uitvoerder blijven leidend.' };
}

