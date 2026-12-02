// KDP forecast and learning. Henkjan 28 Nov 2026: predict first, then learn what moves royalty.
// Account exports stay in protected Redis, never in the public source repository. No paid AI or ad mutations.
import { gunzipSync } from 'node:zlib';
const DAY = 864e5;
const PREFIX = 'kdp:voorspel:';
const money = n => Math.round(n * 100) / 100;
const mean = a => a.length ? a.reduce((s, n) => s + n, 0) / a.length : null;
const quantile = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };
const validNumber = n => typeof n === 'number' && Number.isFinite(n);
const validDay = s => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return false; const d = new Date(s + 'T00:00:00Z'); return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === s; };
const str = (s, n = 300) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
export const localDay = (now = Date.now()) => new Date(now - 4 * 36e5).toISOString().slice(0, 10);
const shift = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const wd = d => new Date(d + 'T00:00:00Z').getUTCDay();
const usd = n => n == null ? 'onbekend' : '$' + Number(n).toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function unpackHash(h) { const entries = Array.isArray(h) ? Array.from({ length: h.length / 2 }, (_, i) => [h[2 * i], h[2 * i + 1]]) : Object.entries(h || {}); return entries.flatMap(([, v]) => { try { return [typeof v === 'string' ? JSON.parse(v) : v]; } catch { return []; } }); }
const readHash = async (kv, name) => unpackHash(await kv.raw(['HGETALL', PREFIX + name]));
async function hset(kv, name, id, value) { await kv.raw(['HSET', PREFIX + name, id, JSON.stringify(value)]); }

// Validate the whole batch before writing. Absence is not zero; source timestamp is mandatory.
export async function zetKdpData(kv, input, now = Date.now()) {
  if (!input || typeof input !== 'object') return { ok: false, fout: 'kdpdata ontbreekt' };
  if (input.gzip) { try { if (typeof input.gzip !== 'string' || input.gzip.length > 30000) throw new Error('omvang'); input = JSON.parse(gunzipSync(Buffer.from(input.gzip, 'base64url'), { maxOutputLength: 1024 * 1024 }).toString('utf8')); } catch { return { ok: false, fout: 'ongeldige of te grote gzip-invoer' }; } }
  const collections = ['dagen', 'maanden', 'ads', 'adsdagen', 'kostendagen']; const validated = [];
  for (const name of collections) {
    const rows = input[name] ?? []; if (!Array.isArray(rows) || rows.length > 100) return { ok: false, fout: name + ': maximaal 100 rijen' };
    for (const row of rows) {
      if (!row || !row.bron || !row.gezien || !Number.isFinite(Date.parse(row.gezien)) || Date.parse(row.gezien) > now + 60e3) return { ok: false, fout: 'bron en een geldig waarnemingstijdstip vereist' };
      if (row.munt != null && row.munt !== 'USD') return { ok: false, fout: 'omrekenen en bron vastleggen: invoer is uitsluitend USD' };
      let id;
      if (name === 'dagen' || name === 'adsdagen' || name === 'kostendagen') {
        if (!validDay(row.dag) || row.dag > localDay(now)) return { ok: false, fout: 'ongeldige meetdag' };
        if (name === 'dagen' && (!validNumber(row.royalty) || !validNumber(row.stuks))) return { ok: false, fout: 'royalty en stuks zijn getallen; ontbrekend is geen nul' };
        if (name !== 'dagen' && (!validNumber(row.kosten) || row.kosten < 0)) return { ok: false, fout: 'kosten moeten bekend zijn' };
        if (row.volledig != null && typeof row.volledig !== 'boolean') return { ok: false, fout: 'volledig moet true of false zijn' };
        if (row.dag === localDay(now) && row.afgesloten === true) return { ok: false, fout: 'vandaag kan nog niet afgesloten zijn' };
        id = row.dag;
      } else if (name === 'maanden') {
        if (!validDay(row.maand + '-01') || !validNumber(row.royalty) || !Array.isArray(row.per)) return { ok: false, fout: 'maand met royalty en boekdetails vereist' };
        id = row.maand;
      } else {
        if (!validDay(row.van) || !validDay(row.tot) || row.van > row.tot || !row.id || !validNumber(row.kosten) || row.kosten < 0) return { ok: false, fout: 'advertentie: periode, id en kosten vereist' };
        id = row.van + '|' + row.tot + '|' + str(row.id, 80);
      }
      if (row.per && (!Array.isArray(row.per) || row.per.some(p => !p.boek || !validNumber(p.royalty) || !validNumber(p.stuks)))) return { ok: false, fout: 'boekdetails: boek, royalty en stuks vereist' };
      const clean = { ...row, munt: 'USD', bron: str(row.bron, 600), gezien: new Date(row.gezien).toISOString() };
      if (row.per) clean.per = row.per.slice(0, 400).map(p => ({ boek: str(p.boek, 100), markt: str(p.markt, 60), royalty: money(p.royalty), stuks: p.stuks }));
      validated.push({ name, id, row: clean });
    }
  }
  for (const { name, id, row } of validated) {
    const old = await kv.raw(['HGET', PREFIX + name, id]);
    if (old) { const previous = typeof old === 'string' ? JSON.parse(old) : old; if (Date.parse(previous.gezien) > Date.parse(row.gezien)) continue;
      if (name === 'dagen' && previous.royalty !== row.royalty) await hset(kv, 'herzieningen', id + '|' + row.gezien, { vorige: previous, nieuw: row }); }
    await hset(kv, name, id, row);
  }
  await kv.set(PREFIX + 'voeding', { t: new Date(now).toISOString(), rijen: validated.length });
  return { ok: true, rijen: validated.length };
}

export async function bewaarKdpSnapshot(kv, k, now = Date.now()) {
  if (!validNumber(k.bedrag) || !validDay(k.dag) || k.dag !== localDay(now)) return;
  await hset(kv, 'snapshots:' + k.dag, new Date(now).toISOString(), { ...k, t: new Date(now).toISOString() });
  await kv.raw(['EXPIRE', PREFIX + 'snapshots:' + k.dag, 400 * 86400]);
}

export function dagModel(rows, day, adDays = []) {
  const before = rows.filter(r => r.dag < day && r.afgesloten === true).sort((a, b) => a.dag.localeCompare(b.dag));
  const byDay = Object.fromEntries(before.map(r => [r.dag, r.royalty]));
  const recent = (target, n) => Array.from({ length: n }, (_, i) => byDay[shift(target, -n + i)]).filter(validNumber);
  const adByDay = Object.fromEntries(adDays.filter(a => a.afgesloten && validNumber(a.kosten)).map(a => [a.dag, a.kosten]));
  const adCorrection = (target, lag) => {
    const training = before.filter(r => r.dag < target && r.dag >= shift(target, -56)).flatMap(r => {
      const x = adByDay[shift(r.dag, -lag)], prior = recent(r.dag, 7);
      return validNumber(x) && prior.length === 7 ? [{ x, y: r.royalty - mean(prior) }] : [];
    });
    const x = adByDay[shift(target, -lag)]; if (training.length < 28 || !validNumber(x)) return null;
    const mx = mean(training.map(r => r.x)), my = mean(training.map(r => r.y));
    const variance = mean(training.map(r => (r.x - mx) ** 2)); if (!variance) return null;
    const covariance = mean(training.map(r => (r.x - mx) * (r.y - my)));
    return (my + covariance / variance * (x - mx)) * training.length / (training.length + 20);
  };
  const model = (name, target) => {
    const r = recent(target, name === 'gemiddeld3' ? 3 : name === 'gemiddeld14' ? 14 : 7);
    if (r.length < 3) return null;
    if (name.startsWith('adslag')) { const correction = adCorrection(target, Number(name.slice(6))); return correction == null ? null : Math.max(0, mean(r) + correction); }
    if (name === 'gisteren') return byDay[shift(target, -1)] ?? null;
    if (name === 'mediaan7') return quantile(r, .5);
    if (name === 'recent') { let v = r[0]; for (const n of r.slice(1)) v = .35 * n + .65 * v; return v; }
    if (name === 'weekdag') { const s = [7, 14, 21, 28].map(n => byDay[shift(target, -n)]).filter(validNumber); return s.length >= 3 ? .5 * mean(s) + .5 * mean(r) : null; }
    return mean(r);
  };
  const names = ['gemiddeld7', 'gemiddeld3', 'gemiddeld14', 'mediaan7', 'recent', 'weekdag', 'gisteren', 'adslag1', 'adslag2', 'adslag3', 'adslag7'];
  const tests = before.filter(r => r.dag >= shift(day, -21)); const diagnostics = [];
  for (const name of names) {
    const errors = tests.flatMap(r => { const p = model(name, r.dag); return p == null ? [] : [{ dag: r.dag, fout: r.royalty - p }]; });
    diagnostics.push({ model: name, n: errors.length, mae: errors.length ? money(mean(errors.map(e => Math.abs(e.fout)))) : null, errors });
  }
  const baseline = diagnostics[0]; let selected = baseline;
  for (const c of diagnostics) if (c.n >= 14 && c.n === baseline.n && c.mae < selected.mae && c.mae <= baseline.mae * .9 && model(c.model, day) != null) selected = c;
  const p = model(selected.model, day); if (p == null || recent(day, 7).length < 7) return { ok: false, reden: 'Minder dan zeven aaneengesloten afgesloten meetdagen' };
  const residuals = selected.errors.map(e => e.fout);
  const low = Math.min(p * .7, p + (quantile(residuals, .1) ?? -p * .5));
  const high = Math.max(p * 1.3, p + (quantile(residuals, .9) ?? p * .5));
  return { ok: true, bedrag: money(Math.max(0, p)), laag: money(Math.max(0, low)), hoog: money(Math.max(0, high)), model: selected.model,
    basis: money(mean(recent(day, 7))), proef: diagnostics.map(({ errors, ...rest }) => rest),
    uitleg: 'Doorlopende historische toets: uitsluitend eerdere dagen voorspellen de volgende dag. Definitieve exports waren destijds nog niet allemaal beschikbaar; dit is een terugtest, geen bewezen live nauwkeurigheid. Band is indicatief, geen gekalibreerde kans.' };
}

// A work scenario has its own period and metric. It never substitutes for measured profit.
export function kdpPeriodeOnos(rows, day, daily, month) {
  if (!validDay(day)) return null;
  const closed = new Map(rows.filter(r => r.afgesloten === true && validDay(r.dag) && r.dag < day && validNumber(r.royalty)).map(r => [r.dag, r.royalty]));
  const dates = [...closed.keys()].sort();
  const recent = dates.filter(d => d >= shift(day,-7)).reverse();
  const windowEnd = recent.find(d => Array.from({length:7}, (_,i) => shift(d,-i)).every(date => closed.has(date)));
  const amounts = windowEnd ? Array.from({length:7}, (_,i) => closed.get(shift(windowEnd, i - 6))) : [];
  const band = f => [f?.laag, f?.bedrag, f?.hoog];
  const usable = xs => xs.length===3 && xs.every(validNumber) && xs[0]<=xs[1] && xs[1]<=xs[2];
  const regular = usable(band(daily));
  if (!regular && !windowEnd) return null;
  const historical = amounts.length===7 && amounts.every(validNumber) ? [Math.min(...amounts),mean(amounts),Math.max(...amounts)] : null;
  const dayBand = regular ? band(daily) : historical;
  const common = {eenheid:'USD royalty vóór advertenties en overige kosten',model:'kdp-royalty'};
  const dailyBasis = regular ? 'De KDP-dagprognose gebruikt afgesloten boekdagen en historische voorspellingsfouten.' :
    'Tijdelijke werkraming uit zeven aaneengesloten, afgesloten KDP-dagen ('+shift(windowEnd,-6)+' t/m '+windowEnd+'). De drie scenario’s gebruiken het minimum, gemiddelde en maximum. In de recentere dagen ontbreekt een volledige reeks.';
  const dailyView = {...common,van:day,tot:day,waarden:dayBand.map(money),soort:regular?'Modelraming · indicatieve band':'Lage zekerheid · historisch tempo',reden:dailyBasis};
  const monday = shift(day,-((wd(day)+6)%7)), sunday=shift(monday,6), total=[0,0,0], inGoalMonth=[0,0,0], goalDates=[];
  let actualDays=0, seasonalDays=0, missingPast=0, unknownFuture=0;
  const inMonth = [...closed].filter(([d])=>d.startsWith(month?.maand+'-'));
  const lastDay = month?.maand && validDay(month.maand+'-01') ? new Date(Date.parse(month.maand+'-01T12:00:00Z')).getUTCMonth() : -1;
  const monthLength = lastDay>=0 ? new Date(Date.UTC(Number(month.maand.slice(0,4)),lastDay+1,0)).getUTCDate() : 0;
  const seen = inMonth.reduce((sum,[,v])=>sum+v,0);
  const trend = usable(band(month)) && monthLength>inMonth.length ? band(month).map(v=>Math.max(0,(v-seen)/(monthLength-inMonth.length))) : null;
  for(let i=0;i<7;i++){
    const d=shift(monday,i);let values;
    if(closed.has(d)){values=Array(3).fill(closed.get(d));actualDays++;}
    else if(d===day){values=dayBand;}
    else if(trend && d.startsWith(month.maand+'-')){values=trend;seasonalDays++;}
    else {values=historical || dayBand;unknownFuture++;}
    if(d<day&&!closed.has(d))missingPast++;
    values.forEach((v,j)=>{total[j]+=v});
    if(month?.maand && d.startsWith(month.maand+'-')){goalDates.push(d);values.forEach((v,j)=>{inGoalMonth[j]+=v})}
  }
  const basis='Elke kalenderdag telt één keer. '+actualDays+' dagen zijn al afgesloten. Vandaag telt mee met de dagraming.'+
    (seasonalDays?' Voor '+seasonalDays+' dagen is de resterende maandraming voor royalty gelijkmatig verdeeld.':'')+
    (unknownFuture?' Voor '+unknownFuture+' andere dagen is het recente dagtempo gebruikt.':'')+
    (missingPast?' '+missingPast+' verstreken dagen missen nog een eindstand en zijn geschat.':'')+
    ' De spreiding geeft mogelijke scenario’s. Nettowinst vraagt ook de volledige kosten.';
  return {dag:dailyView,week:{...common,van:monday,tot:sunday,waarden:total.map(money),soort:'Lage zekerheid · weekscenario',reden:basis,...(goalDates.length?{doelmaand:{maand:month.maand,van:goalDates[0],tot:goalDates.at(-1),waarden:inGoalMonth.map(money)}}:{})},laatsteBron:dates.at(-1)||null};
}

function bookTotals(rows) { const out = {}; for (const r of rows) for (const p of r.per || []) out[p.boek] = (out[p.boek] || 0) + p.royalty; return out; }
// Profit is only a measurement when royalty, every ad source and other KDP costs are covered.
// Printing is already deducted in KDP royalty. Never subtract it a second time.
export function winstModel(days, adDays, costDays, day, month, goal) {
  if (!goal || !validDay(goal.maand + '-01') || !validNumber(goal.bedrag) || goal.bedrag <= 0) return null;
  const [year, mo] = goal.maand.split('-').map(Number), count = new Date(Date.UTC(year, mo, 0)).getUTCDate();
  const dates = Array.from({ length: count }, (_, i) => goal.maand + '-' + String(i + 1).padStart(2, '0')).filter(d => d < day);
  const missing = []; let actual = 0, measured = 0;
  for (const d of dates) {
    const r = days.find(x => x.dag === d && x.afgesloten && validNumber(x.royalty));
    const a = adDays.find(x => x.dag === d && x.afgesloten && x.volledig === true && validNumber(x.kosten));
    const c = costDays.find(x => x.dag === d && x.afgesloten && x.volledig === true && validNumber(x.kosten));
    const absent = [!r && 'royalty', !a && 'alle advertentiekosten', !c && 'overige KDP-kosten'].filter(Boolean);
    if (absent.length) missing.push({ dag: d, ontbreekt: absent });
    else { actual += r.royalty - a.kosten - c.kosten; measured++; }
  }
  const actualAmount = missing.length ? null : money(actual);
  // A fixed-spend scenario, not an assertion that more sales can be bought for the same cost.
  const tempos = [3, 7].flatMap(n => {
    const rows = Array.from({ length: n }, (_, i) => adDays.find(a => a.dag === shift(day, -i - 1) && a.afgesloten && validNumber(a.kosten)));
    if (rows.some(r => !r)) return [];
    return [{ dagen: n, perDag: money(mean(rows.map(r => r.kosten))), maand: money(mean(rows.map(r => r.kosten)) * count), volledig: rows.every(r => r.volledig === true) }];
  });
  const sameMonth = month?.maand === goal.maand;
  const contributions = sameMonth ? tempos.map(t => money(month.bedrag - t.maand)) : [];
  const remaining = dates.length < count ? count - dates.length : 0;
  const needed = actualAmount == null ? null : Math.max(0, goal.bedrag - actualAmount);
  const plan = validNumber(goal.royaltyPlan) && validNumber(goal.adsAandeelPlan) && goal.adsAandeelPlan >= 0 && goal.adsAandeelPlan < 1 ? {
    royalty: goal.royaltyPlan, adsAandeel: goal.adsAandeelPlan, adsRekenbedrag: money(goal.royaltyPlan * goal.adsAandeelPlan),
    ruimteOverigeKosten: money(goal.royaltyPlan * (1 - goal.adsAandeelPlan) - goal.bedrag),
    uitleg: 'Rekenpad voor het winstdoel; geen extra advertentiebudget of wijziging van bestaande boekgrenzen.'
  } : null;
  return { maand: goal.maand, doel: goal.bedrag, munt: 'USD', perDag: money(goal.bedrag / count),
    definitie: 'KDP-royalty minus alle advertenties en overige KDP-kosten. Drukkosten zijn al van de royalty af.',
    werkelijk: { bedrag: actualAmount, gemetenDeel: money(actual), dagen: measured, verwachteDagen: dates.length, ontbreekt: missing,
      status: !dates.length ? 'De doelmaand is nog niet begonnen.' : missing.length ? 'Winst onbekend: kostendekking of royalty ontbreekt.' : 'Voorlopige winst over alle afgesloten dagen; broncorrecties blijven mogelijk.' },
    resterend: remaining, nogNodig: needed, nodigPerResterendeDag: remaining && needed != null ? money(needed / remaining) : null,
    bijdrageRaming: contributions.length ? { laag: Math.min(...contributions), hoog: Math.max(...contributions), overigeKosten: 'nog niet afgetrokken', adTempo: tempos,
      kostendekkingBevestigd: tempos.every(t => t.volledig), kloofMinimaal: money(Math.max(0, goal.bedrag - Math.max(...contributions))),
      uitleg: 'Huidige royaltyraming minus gelijkblijvende advertentie-uitgaven volgens het tempo van 3 en 7 dagen. Vóór overige kosten; onvolledige advertentiebronnen kunnen dit overschatten. Geen bewezen schaalbare winst.' } : null,
    vereist: [.3, .4, .6].map(share => ({ adsAandeel: share, royaltyMinimaal: money(goal.bedrag / (1 - share)), perDagMinimaal: money(goal.bedrag / (1 - share) / count) })),
    plan };
}

export function decemberModel(days, months, day) {
  const year = Number(day.slice(0, 4)), target = year + '-12';
  const lastNov = months.find(m => m.maand === (year - 1) + '-11'), lastDec = months.find(m => m.maand === (year - 1) + '-12');
  const end = day < year + '-12-01' ? day : year + '-12-01';
  const observed = days.filter(d => d.dag >= year + '-11-01' && d.dag < end && d.afgesloten);
  if (!lastNov || !lastDec || observed.length < 14) return null;
  const n = bookTotals([lastNov]), d = bookTotals([lastDec]), current = bookTotals(observed), week = bookTotals(observed.slice(-7));
  const total = mean(observed.map(r => r.royalty)) * 31;
  const monthRatio = [], recentRatio = [];
  for (const [book, amount] of Object.entries(current)) {
    const factor = n[book] >= 5 ? (d[book] || 0) * 30 / n[book] : 31;
    monthRatio.push({ boek: book, bedrag: money(amount / observed.length * factor) });
    recentRatio.push({ boek: book, bedrag: money((week[book] || 0) / 7 * factor) });
  }
  const a = monthRatio.reduce((s, r) => s + r.bedrag, 0), b = recentRatio.reduce((s, r) => s + r.bedrag, 0);
  // Explicit starting assumption: midpoint of level-adjusted seasonal scenarios. Not a fitted confidence interval.
  const per = recentRatio.map((r, i) => ({ boek: r.boek, bedrag: money((r.bedrag + monthRatio[i].bedrag) / 2) })).sort((x, y) => y.bedrag - x.bedrag);
  const flat = mean(observed.slice(-7).map(r => r.royalty)) * 31;
  let amount = (a + b) / 2, low = Math.min(flat, a), high = Math.max(a, b), progress = null;
  const december = days.filter(r => r.afgesloten && r.dag.startsWith(target) && r.dag < day);
  if (december.length) {
    const actual = december.reduce((s, r) => s + r.royalty, 0), remaining = 31 - december.length, weight = december.length / (december.length + 14), tempo = mean(december.slice(-7).map(r => r.royalty));
    amount = actual + remaining * ((1 - weight) * amount / 31 + weight * tempo);
    low = actual + remaining * Math.min(low / 31, tempo); high = actual + remaining * Math.max(high / 31, tempo);
    progress = { werkelijk: money(actual), dagen: december.length, resterend: remaining, gewicht: money(weight) };
  }
  return { maand: target, bedrag: money(amount), laag: money(low), hoog: money(high), per, voortgang: progress,
    scenarios: { huidigWeektempo: money(flat), heleNovemberMetSeizoen: money(a), recentTempoMetSeizoen: money(b), heleMaandZonderSeizoen: money(total) },
    uitleg: 'Per boek: december/november 2025, toegepast op november 2026 en afzonderlijk op de laatste zeven dagen; het midden is een expliciete startaanname. De weekvariant kan kerstgroei dubbel tellen en is het hoge scenario. Geen automatische terugkeer van PIT BOSS of Lasting Change. In december: werkelijk plus resterende dagen, gemengd met het laatste weektempo met gewicht meetdagen/(meetdagen+14); boekuitsplitsing blijft de oorspronkelijke scenarioverdeling. Valuta van historische detailregels benaderd. Geen statistisch betrouwbaarheidsinterval.' };
}

// Seizoen en momentum per boek (Henkjan 2 dec 2026: "maak voor boeken aparte calculatie op basis van eerdere jaren. Zodat we momentum max meepakken maar niet
// adverteren als toch al verkoopt en teens moeten we positie in ranking veilig stellen?"). Per boek: december/november van eerdere jaren op het huidige
// novembertempo, wat vorig jaar in december en januari verkocht (momentum dat nu ontbreekt), en per boek een advertentieadvies uit de laatste 30 dagen:
// wie vanzelf verkoopt krijgt geen ads, ads die alleen al bestaande kopers claimen gaan eruit, ads die zichzelf terugverdienen of de rang dragen blijven.
const BOEKSLEUTEL = [['teens', 'Teens'], ['pit boss', 'PIT BOSS'], ['lasting change', 'Lasting Change'], ['b0f1sm1l5j', 'Lasting Change'], ['adults', 'Adults'], ['apocrypha', 'Apocrypha'], ['bible color', 'Bible Color'], ['enoch', 'Enoch'], ['traeger', 'Traeger'], ["wait, that", "Wait, That's True"], ['wait that', "Wait, That's True"], ['white elephant', 'White Elephant'], ["mom's word", "Mom's Word Search"], ['analyze people', 'How to Analyze People']];
export function boekSleutel(naam) { const n = String(naam || '').toLowerCase(); for (const [k, v] of BOEKSLEUTEL) if (n.includes(k)) return v; return str(naam, 40); }
function perBoek(rows) { const r = {}, u = {}; for (const x of rows) for (const p of x.per || []) { const b = boekSleutel(p.boek); r[b] = (r[b] || 0) + (p.royalty || 0); u[b] = (u[b] || 0) + (p.stuks || 0); } return { r, u }; }
export function seizoenModel(days, months, ads, day) {
  const year = Number(day.slice(0, 4)), nov = year + '-11', M = Object.fromEntries(months.map(m => [m.maand, m]));
  const novDagen = days.filter(d => d.afgesloten && d.dag.startsWith(nov) && (d.per || []).length);
  if (novDagen.length < 14) return null;
  const nu = perBoek(novDagen), totaalNov = days.filter(d => d.afgesloten && d.dag.startsWith(nov)).reduce((s, d) => s + d.royalty, 0);
  const jaren = []; for (let y = year - 1; y >= year - 4; y--) if (M[y + '-11'] && M[y + '-12']) jaren.push(y);
  if (!jaren.length) return null;
  const hist = Object.fromEntries(jaren.map(y => [y, { nov: perBoek([M[y + '-11']]), dec: perBoek([M[y + '-12']]), jan: M[(y + 1) + '-01'] ? perBoek([M[(y + 1) + '-01']]) : null, totNov: M[y + '-11'].royalty, totDec: M[y + '-12'].royalty }]));
  const vorig = hist[jaren[0]], totFactor = vorig.totDec / vorig.totNov;
  const boeken = new Set([...Object.keys(nu.r), ...Object.entries(vorig.dec.r).filter(([, v]) => v >= 100).map(([b]) => b)]);
  // advertenties van de laatste 30 dagen per boek (campagnerijen over een periode)
  const van = shift(day, -31), adsPer = {};
  for (const a of ads.filter(a => a.tot >= van && a.tot < day)) { const b = boekSleutel(a.naam); const x = adsPer[b] || (adsPer[b] = { kosten: 0, aankopen: 0, kliks: 0, campagnes: [] }); x.kosten += a.kosten || 0; x.aankopen += a.aankopen || 0; x.kliks += a.kliks || 0; const naam = str(a.naam, 80), c = x.campagnes.find(c => c.naam === naam) || (x.campagnes.push({ naam, kosten: 0, aankopen: 0, omzet: 0 }), x.campagnes.at(-1)); c.kosten = money(c.kosten + (a.kosten || 0)); c.aankopen += a.aankopen || 0; c.omzet = money(c.omzet + (a.omzet || 0)); }
  const laatste30 = perBoek(days.filter(d => d.afgesloten && d.dag >= van && d.dag < day && (d.per || []).length));
  const per = [];
  for (const b of boeken) {
    const ratios = jaren.map(y => ({ jaar: y, factor: hist[y].nov.r[b] >= 20 ? (hist[y].dec.r[b] || 0) / hist[y].nov.r[b] : null })).filter(x => x.factor != null);
    const factor = ratios.length ? ratios[0].factor : totFactor, hoogF = Math.min(factor * 1.6, ratios.length > 1 ? Math.max(...ratios.slice(0, 2).map(x => x.factor)) : factor * 1.3);
    const novNu = (nu.r[b] || 0) / novDagen.length * 30, verwacht = novNu * factor;
    const vorigDec = vorig.dec.r[b] || 0, janJaar = jaren.find(y => hist[y].jan), vorigJan = janJaar ? hist[janJaar].jan.r[b] || 0 : null, vorigDecVoorJan = janJaar ? hist[janJaar].dec.r[b] || 0 : null;
    const a = adsPer[b], stuks = laatste30.u[b] || 0, rps = stuks ? (laatste30.r[b] || 0) / stuks : null;
    let advies = null;
    if (a && a.kosten > 0) {
      const adRoyalty = rps != null ? a.aankopen * rps : 0, roi = (adRoyalty - a.kosten) / a.kosten, aandeel = stuks ? a.aankopen / stuks : null;
      const piek = day <= year + '-12-20' && vorigDec >= 1000;
      let soort = roi >= 0 ? 'verdient' : !a.aankopen ? 'geen-kopers' : aandeel != null && aandeel < 0.35 ? (piek ? 'rang' : 'claimt') : stuks <= a.aankopen + 2 ? 'alleen-ads' : 'twijfel';
      const camp = a.campagnes.map(c => { const r = rps != null ? c.aankopen * rps : 0, cr = c.kosten ? (r - c.kosten) / c.kosten : 0; return { ...c, roi: money(100 * cr), oordeel: cr >= -0.15 ? 'houden' : c.aankopen ? 'bod naar break-even' : 'uit' }; }).sort((x, y) => y.kosten - x.kosten).slice(0, 6);
      const houden = camp.filter(c => c.oordeel === 'houden').map(c => c.naam), weg = camp.filter(c => c.oordeel !== 'houden').map(c => c.naam);
      advies = { soort, kosten: money(a.kosten), aankopen: a.aankopen, aandeel: aandeel == null ? null : money(100 * aandeel), royaltyUitAds: money(adRoyalty), roi: money(100 * roi), campagnes: camp,
        tekst: soort === 'verdient' ? 'Ads verdienen zich terug: houden, opschalen alleen binnen de grens.'
          : soort === 'geen-kopers' ? 'Ads zonder één koper in 30 dagen: uit.'
          : soort === 'rang' ? 'Verkoopt grotendeels vanzelf (' + Math.round(100 * (1 - aandeel)) + '% zonder ads), maar vorig jaar was december de piek: rang beschermen tot 20 december met alleen de campagnes die zichzelf bijna terugverdienen' + (houden.length ? ' (' + houden.length + ' houden)' : '') + (weg.length ? ', de rest uit of bod naar break-even (' + weg.length + ')' : '') + '. Elke dag kijken: totale royalty van het boek min de ads moet stijgen.'
          : soort === 'claimt' ? 'Verkoopt grotendeels vanzelf (' + Math.round(100 * (1 - aandeel)) + '% zonder ads) en de ads kosten meer dan hun kopers opleveren: uit, behalve wat zichzelf terugverdient; toets met 2 dagen pauze per campagne.'
          : soort === 'alleen-ads' ? (vorigDec >= 1000 ? 'Vorig jaar groot in december, nu bijna alleen kopers via ads en met verlies: geen ads met verlies; eerst de oorzaak oplossen (prijs, drukkosten, beschikbaarheid, reviews).' : 'Verkoopt bijna alleen via ads, met verlies: uit.')
          : 'Ads met verlies naast eigen verkoop: biedingen naar break-even of pauze-toets.' };
    } else if (stuks >= 8) advies = { soort: 'vanzelf', kosten: 0, aankopen: 0, tekst: 'Verkoopt vanzelf zonder ads: niet adverteren.' };
    per.push({ boek: b, novNu: money(novNu), factor: money(factor), factorJaar: ratios.length ? ratios[0].jaar : null, factoren: ratios.map(x => ({ jaar: x.jaar, factor: money(x.factor) })), verwacht: money(verwacht), laag: money(novNu * factor * 0.7), hoog: money(novNu * hoogF),
      vorigDec: money(vorigDec), vorigJan: vorigJan == null ? null : money(vorigJan), janJaar: janJaar ? janJaar + 1 : null, janFactor: vorigDecVoorJan >= 50 ? money(vorigJan / vorigDecVoorJan) : null, momentumGat: money(Math.max(0, vorigDec - verwacht)), stuks30: stuks, royaltyPerStuk: rps == null ? null : money(rps), advies });
  }
  per.sort((x, y) => (y.verwacht + y.vorigDec / 10) - (x.verwacht + x.vorigDec / 10));
  const som = k => money(per.reduce((s, p) => s + (p[k] || 0), 0)), dekking = totaalNov ? (per.reduce((s, p) => s + p.novNu, 0) / 30 * novDagen.length) / totaalNov : 1;
  const gemF = per.reduce((s, p) => s + p.novNu, 0) ? per.reduce((s, p) => s + p.verwacht, 0) / per.reduce((s, p) => s + p.novNu, 0) : totFactor;
  const rest = Math.max(0, totaalNov - per.reduce((s, p) => s + p.novNu, 0) / 30 * novDagen.length) / novDagen.length * 30 * gemF; // dagen zonder detailregels: gewogen factor van de boeken
  const adsKosten = money(Object.values(adsPer).reduce((s, a) => s + a.kosten, 0)), adsAankopen = Object.values(adsPer).reduce((s, a) => s + a.aankopen, 0);
  return { maand: year + '-12', jaren, totaalFactorVorigJaar: money(totFactor), vorigJaarNov: money(vorig.totNov), vorigJaarDec: money(vorig.totDec), novNu: money(totaalNov), dekkingDetail: money(100 * dekking),
    verwacht: money(som('verwacht') + rest), laag: money(som('laag') + rest * 0.7), hoog: money(som('hoog') + rest * 1.3), momentumGat: som('momentumGat'), per: per.slice(0, 12),
    ads30: { kosten: adsKosten, aankopen: adsAankopen },
    uitleg: 'Per boek: het novembertempo van nu maal de verhouding december/november van vorig jaar (laag 70% daarvan, hoog de hoogste van de laatste twee jaren). Vorig jaar december en januari per boek tonen het momentum; het gat is wat vorig jaar wel en nu niet verkoopt. Advertentieadvies uit de laatste 30 dagen: royalty uit ad-aankopen tegen ad-kosten en het aandeel ad-aankopen in alle verkopen. Geen verdeling binnen december: daar zijn alleen maandtotalen van.' };
}

export function analyseDrivers(days, ads, adDays, day) {
  const recent = days.filter(r => r.afgesloten && r.dag >= shift(day, -7) && r.dag < day);
  const sums = bookTotals(recent), all = Object.values(sums).reduce((s, n) => s + n, 0);
  const books = Object.entries(sums).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([boek, royalty]) => ({ boek, royalty: money(royalty), aandeel: all ? money(100 * royalty / all) : null }));
  const period = ads.filter(a => a.tot < day && a.van < a.tot);
  const opportunities = period.filter(a => a.kliks >= 15 && a.aankopen >= 3).map(a => ({ naam: a.naam, kosten: a.kosten, aankopen: a.aankopen, kliks: a.kliks, perAankoop: money(a.kosten / a.aankopen), conversie: money(100 * a.aankopen / a.kliks) })).sort((a, b) => a.perAankoop - b.perAankoop).slice(0, 5);
  const matched = adDays.filter(a => a.dag < shift(day, -2) && days.some(d => d.dag === a.dag && d.afgesloten));
  return { boeken: books, advertenties: opportunities, advertentieDagen: matched.length,
    geleerd: ['Verkoopvolume per boek en land bepaalt de royalty, samen met royalty per exemplaar. Het grootste huidige boek krijgt eerst aandacht.',
      'Print: besteldatum en royaltydatum verschillen. Vergelijk advertenties op klik-/besteldag met royalty 1, 2, 3 en 7 dagen later; niet dezelfde dag als bewezen effect tellen.',
      matched.length < 28 ? 'Nog minder dan 28 vergelijkbare advertentiedagen: geen betrouwbare advertentie-elasticiteit. Meer uitgeven krijgt daarom geen verzonnen omzetopslag.' : 'Advertentiesignalen zijn hypothesen. Een verband bewijst geen extra verkoop; toets één wijziging met vergelijkbare controle en netto royalty.',
      'Biedingen en nieuwe targets kunnen al zijn verwerkt in het huidige verkooptempo. Tel die groei niet nogmaals bij de voorspelling op.'],
    volgende: opportunities.length ? 'Toets eerst de zoekwoorden uit ' + opportunities[0].naam + ': meer royalty na ads binnen de bestaande boekgrens, met één gecontroleerde wijziging en een gedateerd oordeel.' : 'Vul advertentiecijfers per boek en land aan, inclusief nulverkopen en rapportagevertraging.' };
}

export async function voorspelRonde(kv, now = Date.now()) {
  const day = localDay(now), seen = new Date(now).toISOString();
  const [days, months, ads, adDays, current, costDays, config] = await Promise.all([readHash(kv, 'dagen'), readHash(kv, 'maanden'), readHash(kv, 'ads'), readHash(kv, 'adsdagen'), kv.get('ovs:kdp'), readHash(kv, 'kostendagen'), kv.get('mm:dash:kdp')]);
  // Do not train on rows observed after this run (also keeps replay tests honest).
  const past = days.filter(d => Date.parse(d.gezien) <= now).sort((a, b) => a.dag.localeCompare(b.dag));
  const availableAds = ads.filter(a => Date.parse(a.gezien) <= now), availableAdDays = adDays.filter(a => Date.parse(a.gezien) <= now);
  const month = decemberModel(past, months.filter(m => Date.parse(m.gezien) <= now), day);
  let seizoen = null; try { seizoen = seizoenModel(past, months.filter(m => Date.parse(m.gezien) <= now), availableAds, day); } catch {}
  const profit = winstModel(past, availableAdDays, costDays.filter(c => Date.parse(c.gezien) <= now), day, month, config?.winstdoel);
  const model = dagModel(past, day, availableAdDays); const alarms = [];
  const last = past.filter(d => d.afgesloten && d.dag < day).at(-1);
  if (!last || last.dag < shift(day, -1)) alarms.push('Royalty van gisteren ontbreekt; vorige cijfers niet als vandaag presenteren.');
  if (!current || current.dag !== day || now - Date.parse(current.t) > 10 * 36e5) alarms.push('Actuele KDP-tussenstand ontbreekt of is ouder dan tien uur.');
  if (!availableAdDays.some(a => a.dag === shift(day, -1))) alarms.push('Advertentiekosten van gisteren ontbreken; onbekend is geen nul.');
  const scores = [];
  for (let i = 1; i <= 35; i++) {
    const d = shift(day, -i), p = await kv.get(PREFIX + 'dag:' + d), actual = past.find(r => r.dag === d && r.afgesloten);
    if (!p || !actual || !validNumber(p.bedrag)) continue;
    const error = actual.royalty - p.bedrag;
    scores.push({ dag: d, voorspeld: p.bedrag, werkelijk: actual.royalty, fout: money(error), absoluut: money(Math.abs(error)), basisFout: money(Math.abs(actual.royalty - p.basis)), binnenBand: actual.royalty >= p.laag && actual.royalty <= p.hoog, voorlopig: i < 7 || Date.parse(actual.gezien) < Date.parse(d) + 7 * DAY, actualGezien: actual.gezien });
  }
  const mature = scores.filter(s => !s.voorlopig);
  const monthScores = (await readHash(kv, 'maandregister')).filter(m => m.maand < day.slice(0, 7)).map(m => {
    const [y, mo] = m.maand.split('-').map(Number), count = new Date(Date.UTC(y, mo, 0)).getUTCDate(), end = Date.UTC(y, mo, 1);
    const rows = past.filter(r => r.afgesloten && r.dag.startsWith(m.maand)); const complete = rows.length === count;
    const actual = complete ? money(rows.reduce((s, r) => s + r.royalty, 0)) : null;
    return { maand: m.maand, voorspeld: m.bedrag, werkelijk: actual, dagen: rows.length, compleet: complete, fout: actual == null ? null : money(actual - m.bedrag), voorlopig: !complete || rows.some(r => Date.parse(r.gezien) < end + 7 * DAY) };
  });
  const learning = { scores, maanden: monthScores, n: mature.length, mae: mature.length ? money(mean(mature.map(s => s.absoluut))) : null, basisMae: mature.length ? money(mean(mature.map(s => s.basisFout))) : null, bias: mature.length ? money(mean(mature.map(s => s.fout))) : null, dekking: mature.length ? money(100 * mean(mature.map(s => Number(s.binnenBand)))) : null };
  if (!model.ok) { const out = { dag: day, t: seen, status: 'data ontbreekt', seizoen, periodes: kdpPeriodeOnos(past, day, null, month), winst: profit, leren: learning, alarmen: alarms.concat(model.reden) }; await kv.set(PREFIX + 'laatst', out); return out; }
  const dayKey = PREFIX + 'dag:' + day; const existing = await kv.get(dayKey);
  const observed = current?.dag === day && Date.parse(current.t) <= now ? current.bedrag : null;
  const amount = Math.max(model.bedrag, observed ?? 0);
  const forecast = { dag: day, t: seen, bedrag: money(amount), laag: money(Math.max(observed ?? 0, model.laag)), hoog: money(Math.max(amount, model.hoog)), model: model.model, basis: model.basis, cutoff: seen, omzetsoort: 'KDP geschatte royalty USD, alle boeken; marktdagen', gezienVandaag: observed, proef: model.proef, uitleg: model.uitleg, invoerTot: last?.dag, invoerGezien: past.map(d => d.gezien).sort().at(-1) };
  // SET NX freezes the first genuine prediction of each day, including under concurrent cron runs.
  if (!existing) await kv.raw(['SET', dayKey, JSON.stringify(forecast), 'NX', 'EX', 400 * 86400]);
  const official = await kv.get(dayKey);
  if (month) { await kv.raw(['SET', PREFIX + 'maand:' + month.maand, JSON.stringify({ ...month, t: seen }), 'NX', 'EX', 800 * 86400]); await hset(kv, 'maandregister', month.maand, await kv.get(PREFIX + 'maand:' + month.maand)); }
  const result = { dag: day, t: seen, status: alarms.length ? 'aanvullen' : 'ok', vandaag: official, bijstelling: forecast, december: month, periodes: kdpPeriodeOnos(past, day, official || forecast, month),
    maandVast: month ? await kv.get(PREFIX + 'maand:' + month.maand) : null,
    winst: profit, leren: learning,
    seizoen, factoren: analyseDrivers(past, availableAds, availableAdDays, day), alarmen: alarms, kostenNu: availableAds.filter(a => a.van === day && a.tot === day).length ? money(availableAds.filter(a => a.van === day && a.tot === day).reduce((s, a) => s + a.kosten, 0)) : null,
    bron: 'KDP en Amazon Ads, bron en waarnemingstijd per geïmporteerde rij; geen API-login in de cloud. De bestaande ingelogde rondes moeten nieuwe exports leveren.' };
  await kv.set(PREFIX + 'laatst', result); return result;
}

export async function voorspelStand(kv, now = Date.now()) {
  const r = await kv.get(PREFIX + 'laatst'); if (!r) return null;
  return { ...r, oud: r.dag !== localDay(now) || now - Date.parse(r.t) > 30 * 36e5 };
}

export function voorspelTekst(r) {
  if (!r) return 'KDP-voorspelling: nog niet gestart.';
  const f = r.vandaag, m = r.december;
  const lines = ['KDP VOORSPELLING ' + r.dag + (r.oud ? ' (verouderd)' : '')];
  if (f) lines.push('Vandaag royalty ' + usd(f.bedrag) + '; indicatieve band ' + usd(f.laag) + '–' + usd(f.hoog) + '. Voor ads. Model ' + f.model + ', vastgelegd ' + f.t + '.', 'Dit is royalty voor de auteur, geen winkelomzet of uitbetaling op de bank.');
  if (m) lines.push('December ' + usd(m.bedrag) + '; scenario ' + usd(m.laag) + '–' + usd(m.hoog) + ', voor ads. ' + m.uitleg);
  if (r.winst) { const w = r.winst; lines.push('WINSTDOEL ' + w.maand + ': minimaal ' + usd(w.doel) + ', gemiddeld ' + usd(w.perDag) + ' per dag. ' + w.definitie,
    'Gemeten winst: ' + usd(w.werkelijk.bedrag) + '. ' + w.werkelijk.status + ' Dekking ' + w.werkelijk.dagen + '/' + w.werkelijk.verwachteDagen + ' afgesloten dagen.');
    if (w.bijdrageRaming) lines.push('Huidige decemberbijdrage na gemeten advertentietempo: ' + usd(w.bijdrageRaming.laag) + '–' + usd(w.bijdrageRaming.hoog) + ', overige kosten nog aftrekken. Minimaal tekort ' + usd(w.bijdrageRaming.kloofMinimaal) + '. ' + w.bijdrageRaming.uitleg);
    if (w.plan) lines.push('Rekenpad: ' + usd(w.plan.royalty) + ' royalty, ' + (100 * w.plan.adsAandeel) + '% ads = ' + usd(w.plan.adsRekenbedrag) + ', ruimte overige kosten ' + usd(w.plan.ruimteOverigeKosten) + '. ' + w.plan.uitleg);
    lines.push('Minimaal vereiste royalty vóór overige kosten: ' + w.vereist.map(s => (100 * s.adsAandeel) + '% ads: ' + usd(s.royaltyMinimaal)).join('; ') + '.');
  }
  if (r.factoren) lines.push('Belangrijkste boeken (7 dagen): ' + r.factoren.boeken.map(b => b.boek + ' ' + b.aandeel + '%').join(', '), ...r.factoren.geleerd, 'Volgende omzetproef: ' + r.factoren.volgende);
  if (r.leren?.scores.length) { const s = r.leren.scores[0]; lines.push('Laatste uitkomst ' + s.dag + ': voorspeld ' + usd(s.voorspeld) + ', werkelijk ' + usd(s.werkelijk) + ', verschil ' + usd(s.fout) + (s.voorlopig ? ' (voorlopig)' : '') + '.'); }
  for (const m of r.leren?.maanden || []) lines.push('Maandtoets ' + m.maand + ': voorspeld ' + usd(m.voorspeld) + ', werkelijk ' + usd(m.werkelijk) + ', ' + m.dagen + ' meetdagen' + (m.voorlopig ? ', voorlopig' : ', herlezen na zeven dagen') + '.');
  if (r.leren) lines.push(r.leren.n ? 'Live fout na zeven dagen: ' + usd(r.leren.mae) + ', weekbasis ' + usd(r.leren.basisMae) + '; ' + r.leren.n + ' dagen.' : 'Definitieve live nauwkeurigheid: nog niet gemeten. Eerste vergelijking morgen voorlopig; herzien na 3 en 7 dagen.');
  lines.push(...(r.alarmen || []).map(x => 'Meetpunt: ' + x), 'Voeden (beschermde host): zet {"kdpdata":{"dagen":[{"dag":"JJJJ-MM-DD","royalty":0,"stuks":0,"afgesloten":true,"bron":"KDP Reports USD, datum gecontroleerd","gezien":"ISO-tijdstip","per":[]}]}}; adsdagen met dag,kosten,aankopen,bron,gezien; ads met id,van,tot,kosten,kliks,aankopen,bron,gezien. Nieuwe ronde: /oversight?voorspel=1. Invoer lezen: /oversight?voorspeldata=1.');
  return lines.join('\n');
}

export function voorspelHtml(r) {
  if (!r) return '';
  const f = r.vandaag, m = r.december, w = r.winst; const row = (label, value) => '<div class="r"><b>' + esc(label) + '</b><span>' + esc(value) + '</span></div>';
  const profitHtml = w ? '<div class="blok"><h3>December: minimaal ' + esc(usd(w.doel)) + ' winst</h3><div class="lijst">'
    + row('Nodig', usd(w.perDag) + ' winst per dag gemiddeld.')
    + row('Werkelijk', usd(w.werkelijk.bedrag) + '. ' + w.werkelijk.status)
    + (w.bijdrageRaming ? row('Huidige raming', usd(w.bijdrageRaming.laag) + '–' + usd(w.bijdrageRaming.hoog) + ' na ads, overige kosten nog aftrekken. Minimaal ' + usd(w.bijdrageRaming.kloofMinimaal) + ' tekort.') : '')
    + (w.nodigPerResterendeDag != null ? row('Nog nodig', usd(w.nogNodig) + ' over ' + w.resterend + ' dagen = ' + usd(w.nodigPerResterendeDag) + ' winst per dag.') : '')
    + (w.plan ? row('Rekenpad', usd(w.plan.royalty) + ' royalty, maximaal ' + (w.plan.adsAandeel * 100) + '% ads en ' + usd(w.plan.ruimteOverigeKosten) + ' overige kosten.') : '')
    + '</div><p>' + esc(w.definitie) + '</p>'
    + (w.bijdrageRaming ? '<p>' + esc(w.bijdrageRaming.uitleg) + '</p>' : '')
    + '<details><summary>Benodigde verkoop en kostendekking</summary><div class="in">'
    + w.vereist.map(s => row((s.adsAandeel * 100) + '% ads', 'Minimaal ' + usd(s.royaltyMinimaal) + ' royalty; overige kosten komen daar nog bij.')).join('')
    + row('Kostendekking', w.werkelijk.dagen + '/' + w.werkelijk.verwachteDagen + ' afgesloten dagen volledig gemeten. Onbekende kosten tellen niet als nul.')
    + (w.bijdrageRaming && !w.bijdrageRaming.kostendekkingBevestigd ? '<p>Advertentiebron sluit mogelijk campagnes of netwerken uit; de raming is daarom geen volledige winstmeting.</p>' : '')
    + (w.plan ? '<p>' + esc(w.plan.uitleg) + '</p>' : '') + '</div></details></div>' : '';
  return profitHtml + '<div class="blok"><h3>Voorspeld vóór we de uitslag weten</h3>' + (r.oud ? '<p>Deze voorspelling is verouderd. Nieuwe brondata nodig.</p>' : '') + '<div class="lijst">'
    + (f ? row('Vandaag', usd(f.bedrag) + ' royalty. Band ' + usd(f.laag) + '–' + usd(f.hoog) + '. Vóór advertenties.') : '')
    + (m ? row('December', usd(m.bedrag) + ' royalty. Scenario ' + usd(m.laag) + '–' + usd(m.hoog) + '. Vóór advertenties.') : '')
    + (r.kostenNu != null ? row('Ads nu', usd(r.kostenNu) + ' gemeten in de laatst geïmporteerde tussenstand.') : '')
    + (r.leren?.scores.length ? row('Uitkomst', r.leren.scores[0].dag + ': ' + usd(r.leren.scores[0].werkelijk) + ' tegenover ' + usd(r.leren.scores[0].voorspeld) + ' voorspeld' + (r.leren.scores[0].voorlopig ? ' (voorlopig).' : '.')) : '')
    + (r.leren?.maanden || []).map(m => row(m.maand, usd(m.werkelijk) + ' werkelijk tegenover ' + usd(m.voorspeld) + ' voorspeld' + (m.voorlopig ? ' (voorlopig).' : '.'))).join('')
    + (r.leren ? row('Fout', r.leren.n ? usd(r.leren.mae) + ' per dag, vergeleken met ' + usd(r.leren.basisMae) + ' voor het weekgemiddelde.' : 'Nog geen live toets. Morgen vergelijken; na 3 en 7 dagen opnieuw afrekenen.') : '') + '</div>'
    + '<p>Royalty is je opbrengst als auteur. Meer advertentiegeld telt pas als groei wanneer extra royalty de extra kosten dekt.</p>'
    + '<details><summary><b>Wat beïnvloedt de omzet?</b></summary><div class="in">' + ((r.factoren?.boeken || []).map(b => row(b.boek, b.aandeel + '% van de verkooproyalty in de laatste zeven dagen.')).join(''))
    + (r.factoren?.geleerd || []).map(x => '<p>' + esc(x) + '</p>').join('') + (m ? '<p>' + esc(m.uitleg) + '</p>' : '')
    + '<p>' + esc(f?.uitleg || '') + '</p><p>Vastgelegd: ' + esc(f?.t || r.t) + '. De oorspronkelijke voorspelling blijft staan.</p></div></details>'
    + (r.alarmen?.length ? '<p>' + r.alarmen.map(esc).join(' ') + '</p>' : '') + '</div>';
}

export async function leesVoorspelData(kv) {
  const [dagen, maanden, ads, adsdagen, kostendagen, maandvoorspellingen] = await Promise.all(['dagen', 'maanden', 'ads', 'adsdagen', 'kostendagen', 'maandregister'].map(k => readHash(kv, k)));
  return { dagen, maanden, ads, adsdagen, kostendagen, maandvoorspellingen };
}
