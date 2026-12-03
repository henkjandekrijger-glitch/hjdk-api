// Mailmind: één lerende mailmotor voor alle projecten (Henkjan 25 nov 2026: "Ik wil een intelligente mail motor hebben die alle mail kan versturen en
// altijd lerend is . En dus ook adressen kan vinden die beste zullen scoren . Hoe gaan we die mail motor noemen ?" ... "Ja mailmind").
// Broertje van Clickmind: Clickmind leert van elke klik, Mailmind van elke mail. Skill: .claude/skills/mail-lerend/SKILL.md (live /api/post?op=skill).
//
// Hoe het werkt:
// - Een stroom is één soort mail met één doel (bijv. tk-mailchimp: oude lezers van Tania opnieuw vragen). De stroom levert zijn varianten, zijn mail,
//   zijn links en wat er gebeurt bij ja (STROMEN hieronder; tk-mailchimp staat in lib/tkmc.js). De motor doet de rest.
// - Adressen die het best scoren eerst: elk adres valt in een bak (kenmerken van de stroom, bijv. Mailchimp-score, soort mailadres, jaar van aanmelden).
//   Elke ronde kiest Thompson sampling de bak met de beste kans op ja (voorkennis: 5%), dus wat goed scoort krijgt meer mails en elke bak blijft
//   een beetje proberen. Stand per bak in mlm:<s>:bs:<bak>.
//   Sinds 27 nov 2026 (Henkjan: "zorg dat mail mind slimmer wordt en mijn account gmail niet gekilld", lib/mailmind-bak.js): elk kenmerk leert mee
//   (gmail-bakken leren van elkaar), de keuze trekt de kans op een bounce (3 keer) en op een stop (een half) van de kans op ja af, en een kenmerk
//   met 15+ mails en 10% of meer bounces gaat op de bank (zijn bakken wachten tot de rest op is). Stand: perKenmerk en bank in de stand van de stroom.
//   Dagrem: 4 of meer bounces vandaag en 6% of meer van wat vandaag uitging, dan stuurt de stroom vandaag niets meer.
// - Altijd lerend: twee varianten tegelijk, Thompson op ja per verstuurde mail; elke 20 verstuurde mails een leermoment (slechtste variant met 80%
//   kans eruit, na 60 per variant de laagste toch), volgende uit de rij of een uitdager (op=mailmind&s=<s>&uitdager=).
// - Poort per mailbox, over alle stromen samen (ook de clubwerving): gewone Gmail via Zernio hooguit 180 per dag en 12 per uur (Zernio: 200 per dag,
//   10 harde bounces in een uur of dezelfde tekst naar 50+ mensen per uur zet de grens terug). Eén blokkeerlijst voor alle projecten (mlm:af):
//   wie bij één project stop zegt, krijgt nergens meer iets.
// - Post lezen: antwoorden en bounces uit Henkjans mailbox (Zernio), ingedeeld in ja, stop, afwezig, anders; ja gaat naar de stroom (bijv. op de lijst).
// - Volume per stroom: bounce onder 5% en stop onder 3% over 7 dagen (vanaf 40 mails): +10 per 2 dagen tot max; bounce 8% of stop 5%: halveren.
//   Een toestemmingsmail (stopIsAntwoord in de stroom, op Henkjans woord) remt en groeit alleen op bounces: stop is daar een antwoord.
// - Elke mail wordt gemeld in de POST-lus (lib/postlus.js) en elke dag dat er iets gebeurde komt er één regel in het werklog (dashboard).
// - Een stroom gaat pas live op Henkjans "verstuur": LIVE in de stroom én op=mailmind&s=<s>&zet=1&aan=1.
import { createHash, randomBytes } from 'node:crypto';
import { kv } from './db.js';
import { resolveMx } from 'node:dns/promises';
import * as BAK from './mailmind-bak.js';
import * as ADRES from './adres.js'; // tikfouten in adressen, alle projecten (Henkjan 3 dec 2026)

export const STROMEN = { 'tk-mailchimp': () => import('./tkmc.js').then(m => m.STROOM), 'wam-volg': () => import('./wam-volgstroom.js').then(m => m.STROOM), 'wam-volg-en': () => import('./wam-volgstroom.js').then(m => m.STROOM_EN), 'wam-volg-de': () => import('./wam-volgstroom.js').then(m => m.STROOM_DE), 'wam-update': () => import('./wam-volgstroom.js').then(m => m.UPDATE), 'wam-opzeg': () => import('./wam-opzeg.js').then(m => m.STROOM), 'wam-week': () => import('./wam-week.js').then(m => m.WEEK), 'kdp-review': () => import('./kdpreview.js').then(m => m.STROOM), youandai: () => import('./youandai-stroom.js').then(m => m.STROOM) };
const STD = { aan: false, perDag: 40, max: 180, perUur: 8, armen: [0, 1], volgende: 2, knopAt: 0, gedaan: [], extra: [] };
const BOX = { perDag: 180, perUur: 12 };
export const N = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
export const hm = s => createHash('sha256').update('mlm:' + String(s).toLowerCase().trim()).digest('hex').slice(0, 24);
export const dagNL = (t = Date.now()) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' });
export const uurNL = (t = Date.now()) => N(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: 'numeric', hour12: false }).format(new Date(t))) % 24;
const dagUTC = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
const uurUTC = (t = Date.now()) => new Date(t).toISOString().slice(0, 13);
const hash = l => { const o = {}; if (Array.isArray(l)) for (let i = 0; i < l.length; i += 2) o[l[i]] = N(l[i + 1]); else if (l && typeof l === 'object') for (const [k, v] of Object.entries(l)) o[k] = N(v); return o; };
const hlees = async k => hash(await kv.raw(['HGETALL', k]).catch(() => []));
export const MAILRE = /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[a-z]{2,}$/i;

// ---------- soort mailadres (kenmerk voor de bakken) ----------
const GRATIS = /^(gmail|googlemail|hotmail|outlook|live|msn|icloud|me|mac|yahoo|ymail|aol|proton|protonmail|gmx|web)\./;
const PROVIDER = /^(ziggo|kpnmail|kpnplanet|home|planet|hetnet|upcmail|xs4all|chello|zonnet|quicknet|casema|telfort|tele2|online|tiscali|wanadoo|caiway|solcon|zeelandnet|hccnet|onsbrabantnet|telenet|skynet|scarlet)\./;
export const soortAdres = m => { const d = String(m).split('@')[1] || '', l = String(m).split('@')[0] || ''; if (/^(info|contact|admin|office|mail|post|secretariaat|bestuur|sales|hello|hallo)$/.test(l)) return 'algemeen'; return GRATIS.test(d) ? 'gratis' : PROVIDER.test(d) ? 'provider' : 'eigen'; };

// ---------- Thompson ----------
const normaal = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
function gamma(k) { if (k < 1) return gamma(k + 1) * Math.pow(Math.random(), 1 / k); const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = normaal(); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = Math.random(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
export const beta = (a, b) => { const x = gamma(a), y = gamma(b); return x / (x + y); };
const PRIOR = BAK.PRIOR; // verwachting 5% ja (een stroom kan per bak eigen voorkennis geven met D.voorkennis(bak) = [a, b]), zodat een bak met een paar mails zonder ja niet meteen afvalt en een lege bak niet overdreven lokt
// De bakkeuze zelf staat in lib/mailmind-bak.js: leren per kenmerk, ja min de kans op bounce en stop, en de bank voor kenmerken met te veel bounces.
export const kiesBak = (stats, kansen, prior = () => PRIOR) => BAK.kiesBak(stats, kansen, prior, beta);
// Succes per variant (Henkjan 25 nov 2026: "Jij kiest en leert beste onderwerp vr hoogste conversie via mailmind en clickmind"): een ja telt 1,
// een klik op een link in de mail zonder ja (bezoek via de Clickmind-meetlink, 'zie') telt KLIK_GEWICHT. Zo leert het onderwerp al van opens en kliks
// voordat er genoeg ja's zijn; het ja blijft het zwaarst.
export const KLIK_GEWICHT = 0.3;
export const succes = x => N(x && x.ja) + KLIK_GEWICHT * Math.max(0, N(x && x.zie) - N(x && x.ja));
export function kansSlechtst(S, n = 4000) { const k = Object.keys(S), w = Object.fromEntries(k.map(x => [x, 0])); for (let i = 0; i < n; i++) { let sl = null, sv = 2; for (const x of k) { const s = succes(S[x]), v = N(S[x].verstuurd); const b = beta(s + 1, Math.max(0, v - s) + 1); if (b < sv) { sv = b; sl = x; } } w[sl]++; } for (const x of k) w[x] = Math.round(w[x] / n * 1000) / 1000; return w; }
function kiesArm(R, S) {
  const k = R.armen.map(i => 'o' + i), weinig = k.filter(x => N(S[x] && S[x].verstuurd) < 10);
  if (weinig.length) return weinig.sort((a, b) => N(S[a] && S[a].verstuurd) - N(S[b] && S[b].verstuurd))[0];
  let best = k[0], bv = -1; for (const x of k) { const s = succes(S[x]), v = N(S[x].verstuurd); const b = beta(s + 1, Math.max(0, v - s) + 1); if (b > bv) { bv = b; best = x; } } return best;
}

// ---------- opslag per stroom ----------
export async function stroom(s) { const f = STROMEN[s]; if (!f) throw new Error('onbekende stroom ' + s); return f(); }
export async function regels(s) { const r = await kv.get('mlm:' + s + ':regels').catch(() => null); const D = await stroom(s); return { ...STD, ...(D.std || {}), ...(r && typeof r === 'object' ? r : {}) }; }
export async function zetRegels(s, R) { await kv.set('mlm:' + s + ':regels', R); }
export const pool = (D, R) => [...D.varianten, ...((R && R.extra) || [])];
export async function tel(s, wat, n = 1, t = Date.now()) { try { const k = 'mlm:' + s + ':tel:' + dagNL(t); await kv.raw(['HINCRBY', k, wat, String(n)]); await kv.raw(['EXPIRE', k, String(120 * 86400)]); await kv.raw(['HINCRBY', 'mlm:' + s + ':tot', wat, String(n)]); } catch (e) {} }
async function arm(s, v, wat) { try { await kv.raw(['HINCRBY', 'mlm:' + s + ':arm:' + v, wat, '1']); } catch (e) {} }
async function bak(s, b, wat) { try { await kv.raw(['HINCRBY', 'mlm:' + s + ':bs:' + b, wat, '1']); } catch (e) {} }
export async function adres(tok) { const x = await kv.raw(['HGET', 'mlm:a', String(tok).slice(0, 16)]).catch(() => null); try { return x ? JSON.parse(x) : null; } catch (e) { return null; } }
export async function bewaar(a) { await kv.raw(['HSET', 'mlm:a', a.tok, JSON.stringify(a)]); }
export async function geblokkeerd(m) { return !!N(await kv.raw(['SISMEMBER', 'mlm:af', hm(m)]).catch(() => 0)); }
export async function blokkeer(m) { if (m) await kv.raw(['SADD', 'mlm:af', hm(m)]).catch(() => {}); }
async function armStand(s, R) { const o = {}; for (const i of R.armen) o['o' + i] = await hlees('mlm:' + s + ':arm:o' + i); return o; }

// Adressen in de bakken van een stroom zetten. lijst = [{m, ...kenmerken}]; de stroom bepaalt de bak (D.bak(a)).
export async function vul(s, lijst) {
  const D = await stroom(s), per = {}; let n = 0;
  let hersteld = 0, tik = 0;
  for (const a of lijst) { if (!a) continue; { const c = await adresCheck(a.m, s); if (c.tikfout) { tik++; continue; } if (c.verbeterd) { a.m = c.m; a.verbeterd = c.verbeterd; hersteld++; } } if (!MAILRE.test(String(a.m || ''))) continue; const b = String(D.bak(a)).replace(/[^a-z0-9|_-]/gi, '').slice(0, 40) || 'x'; (per[b] = per[b] || []).push(JSON.stringify({ ...a, b })); n++; }
  for (const [b, l] of Object.entries(per)) { for (let i = 0; i < l.length; i += 500) await kv.raw(['RPUSH', 'mlm:' + s + ':b:' + b, ...l.slice(i, i + 500)]); await kv.raw(['SADD', 'mlm:' + s + ':bakken', b]); }
  return { ok: true, erbij: n, tikfoutHersteld: hersteld, tikfoutGeparkeerd: tik, bakken: Object.fromEntries(Object.entries(per).map(([b, l]) => [b, l.length])) };
}
export async function bakken(s) {
  const l = ((await kv.raw(['SMEMBERS', 'mlm:' + s + ':bakken']).catch(() => [])) || []).sort(), o = {};
  for (const b of l) o[b] = { rij: N(await kv.raw(['LLEN', 'mlm:' + s + ':b:' + b]).catch(() => 0)), ...(await hlees('mlm:' + s + ':bs:' + b)) };
  return o;
}

// ---------- Zernio (Henkjans Gmail) ----------
const ZK = () => process.env.ZERNIO_API_KEY || process.env.ZERNIO_KEY || '';
export async function zApi(pad, { method = 'GET', body, raw = false } = {}) {
  const r = await fetch('https://zernio.com/api/v1' + pad, { method, headers: { authorization: 'Bearer ' + ZK(), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(25000) });
  if (raw) return r; return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) };
}
export const idVan = x => x && (x.id || x._id || x.accountId || x.messageId || (x.message && (x.message.id || x.message._id)) || (x.data && (x.data.id || x.data._id)));
export const lijstVan = j => (j && (j.messages || j.threads || j.accounts || j.data || j.items)) || (Array.isArray(j) ? j : []);
export async function zAccount() {
  if (process.env.ZERNIO_MAIL_ACCOUNT) return String(process.env.ZERNIO_MAIL_ACCOUNT).split(',')[0].trim();
  const k = await kv.get('cw:zacc').catch(() => null); if (k && Array.isArray(k.ids) && k.ids[0]) return k.ids[0]; if (!ZK()) return '';
  const r = await zApi('/accounts?limit=200'); const a = lijstVan(r.j).find(x => /mail|gmail|google|outlook|imap/i.test(String(x.platform || x.type || '')) && /@/.test(String(x.username || x.email || '')));
  return a ? String(idVan(a) || '') : '';
}

// ---------- poort per mailbox (alle stromen samen, ook lib/clubwerf.js) ----------
// ---------- tikfouten in adressen (Henkjan 3 dec 2026: "Zorg dat mailmind dit altijd oppakt hnkjn.me breed als type fout") ----------
// Een adres met een tikfout (gmail..com, gemil.com, gmail.come) gaat nooit de deur uit. Zeker te verbeteren (alleen leestekens, of een domein
// dat geen mail ontvangt en op een groot maildomein lijkt): Mailmind gebruikt het verbeterde adres. Anders: geparkeerd met voorstel in
// mlm:tikfout, te zien op /api/post?op=mailmind&tikfout=1 (afgeschermd). Regels in lib/adres.js.
export async function tikfoutMeld(m, s, tf) { try { await kv.raw(['LPUSH', 'mlm:tikfout', JSON.stringify({ t: Date.now(), stroom: s || '', h: hm(m), gemaskeerd: tf.gemaskeerd, voorstel: tf.voorstel || '', voorstelGemaskeerd: tf.voorstelGemaskeerd || '', wat: tf.wat })]); await kv.raw(['LTRIM', 'mlm:tikfout', '0', '999']); if (s) await tel(s, 'tikfout'); } catch (e) {} }
export async function tikfouten(n = 200) { const l = await kv.raw(['LRANGE', 'mlm:tikfout', '0', String(n - 1)]).catch(() => []); return (l || []).map(x => { try { const j = JSON.parse(x); delete j.voorstel; return j; } catch (e) { return null; } }).filter(Boolean); }
/* adres nakijken: { m } goed of zeker verbeterd, { tikfout } niet sturen */
export async function adresCheck(m, s) { const tf = ADRES.tikfout(m); if (!tf) return { m: String(m).trim() }; if (await ADRES.zeker(tf, m, mxOk)) { if (s) await tel(s, 'tikfoutHersteld'); return { m: tf.voorstel, verbeterd: tf.wat }; } await tikfoutMeld(m, s, tf); return { tikfout: tf }; }
export async function poort({ aan, stroom: s = '' } = {}) {
  if (aan && await geblokkeerd(aan)) return { ok: false, fout: 'geblokkeerd (zei ergens stop)' };
  if (aan) { const tf = ADRES.tikfout(aan); if (tf) { await tikfoutMeld(aan, s, tf); return { ok: false, fout: 'tikfout in adres (' + tf.wat.join('; ') + ')', tikfout: true, voorstel: tf.voorstelGemaskeerd }; } }
  const d = N(await kv.get('mlm:box:d:' + dagUTC()).catch(() => 0)), u = N(await kv.get('mlm:box:u:' + uurUTC()).catch(() => 0)), hb = N(await kv.get('mlm:box:hb:' + uurUTC()).catch(() => 0));
  if (d >= BOX.perDag) return { ok: false, fout: 'mailbox vol vandaag (' + d + ')', vol: true };
  if (u >= BOX.perUur) return { ok: false, fout: 'mailbox vol dit uur (' + u + ')', vol: true };
  if (hb >= 6) return { ok: false, fout: hb + ' bounces dit uur: pauze tot het volgende uur', vol: true };
  return { ok: true, dag: d, uur: u, stroom: s };
}
export async function verzonden() { try { for (const [k, ex] of [['mlm:box:d:' + dagUTC(), 2 * 86400], ['mlm:box:u:' + uurUTC(), 7200]]) { await kv.raw(['INCR', k]); await kv.raw(['EXPIRE', k, String(ex)]); } } catch (e) {} }
async function bounceTel() { try { const k = 'mlm:box:hb:' + uurUTC(); await kv.raw(['INCR', k]); await kv.raw(['EXPIRE', k, '7200']); } catch (e) {} }
export async function verstuurGmail({ aan, onderwerp, tekst, stop, fromName = 'Henkjan de Krijger', metadata = {}, antwoordOp }) {
  const p = await poort({ aan }); if (!p.ok) return { ok: false, fout: p.fout, vol: p.vol };
  const acc = await zAccount(); if (!acc) return { ok: false, fout: 'geen mailbox gekoppeld in Zernio' };
  const body = { accountId: acc, to: [{ email: aan }], fromName, subject: onderwerp, text: tekst, trackReplies: true, metadata, headers: stop ? { 'List-Unsubscribe': '<' + stop + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined };
  if (antwoordOp) body.replyToMessageId = antwoordOp;
  const r = await zApi('/email/messages', { method: 'POST', body });
  if (!r.ok) return { ok: false, status: r.status, vol: r.status === 429, fout: 'zernio ' + r.status + ' ' + String((r.j && (r.j.error && (r.j.error.code || r.j.error.message) || r.j.message)) || '').slice(0, 80) };
  await verzonden(); return { ok: true, id: String(idVan(r.j) || '') };
}

// ---------- domeincheck vóór het versturen (25 nov 2026, eerste bounce: domein bestond niet meer) ----------
// Een oude lijst heeft veel domeinen die niet meer bestaan; elke harde bounce telt bij Gmail mee (10 per uur zet de grens terug).
// MX (of A als terugval) opzoeken, 30 dagen bewaren per domein. Twijfel (time-out) = wel sturen.
export async function mxOk(m) {
  const d = String(m).split('@')[1] || ''; if (!d) return false; const k = 'mlm:mx:' + d.toLowerCase();
  const c = await kv.get(k).catch(() => null); if (c === 1 || c === 0) return c === 1;
  let ok = 1; try { const r = await Promise.race([resolveMx(d), new Promise((_, n) => setTimeout(() => n(new Error('tijd')), 4000))]); ok = r && r.length ? 1 : 0; }
  catch (e) { ok = /ENOTFOUND|ENODATA|NXDOMAIN|ESERVFAIL/.test(String(e.code || e.message)) ? 0 : 1; }
  await kv.set(k, ok, { ex: 30 * 86400 }).catch(() => {}); return ok === 1;
}

// ---------- post lezen ----------
const schoon = t => String(t || '').replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').split(/\n(?:op .{5,80} schreef|on .{5,80} wrote|-----|van:|from:)/i)[0].split('\n').filter(r => !/^\s*>/.test(r)).join('\n').replace(/[ \t]+/g, ' ').trim().slice(0, 600);
// streng (stromen met een antwoordmotor): alleen een expliciete afmelding telt als stop, zodat 'nee, ik heb geen abonnement' een vraag blijft
const STRENG_STOP = /afmelden|uitschrijven|haal (me|mij) (eraf|van de lijst)|geen (mail|e-mail|mails) meer|niet meer mailen|unsubscribe|(hoef|wil) (geen|niet) (mail|mails|e-mail|e-mails|nieuwsbrief)|geen interesse|niet (meer )?ontvangen/; // 25 nov: "Ik hoef geen mails" werd 'anders'
export function soortAntwoord(t, streng = false) {
  const s = String(t || '').toLowerCase();
  if (streng && !/automatisch|afwezig|out of office|auto-?reply|met vakantie|niet aanwezig/.test(s)) return STRENG_STOP.test(s) ? 'stop' : /\bja\b|graag|leuk|\byes\b/.test(s) && s.length < 200 ? 'ja' : 'anders';
  if (/automatisch|afwezig|out of office|auto-?reply|met vakantie|niet aanwezig/.test(s) && s.length < 2500) return 'afwezig';
  if (/afmelden|uitschrijven|haal (me|mij) (eraf|van)|geen (mail|e-mail|mails) meer|(hoef|wil) (geen|niet) (mail|mails|e-mail|e-mails|nieuwsbrief)|geen interesse|niet meer (mailen|op de lijst)|verwijder|\bnee\b|liever niet|unsubscribe/.test(s)) return 'stop';
  if (/\bja\b|graag|blijf|houd me|hou me|leuk|natuurlijk|zeker|prima|\byes\b/.test(s)) return 'ja';
  return 'anders';
}
const vanAdres = x => (String((x && (x.from && (x.from.email || x.from.address || x.from)) || x.sender || '')).toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/) || [''])[0];
// Automatisch antwoord herkennen aan het onderwerp (28 nov 2026: "Automatisch antwoord: Barcelona van Tania Kross ..." had in de tekst zelf geen
// woord als afwezig; zo telde het als echt antwoord en ging het mee in het leren per variant).
export const AUTO_OND = /^\s*(automatisch antwoord|automatic reply|auto(matic)?[- ]?(reply|response|antwort)|out of (the )?office|afwezig|abwesend|absence|respuesta autom)/i;
// "Mail me voortaan op ...": het adres dat iemand zelf noemt na een woord als ander, nieuw of voortaan (eerste adres daarna, niet het eigen adres).
export function anderAdres(t, eigen) {
  const s = String(t || ''), l = s.toLowerCase(), k = l.search(/ander(e)? (e-?mail)?adres|nieuw(e)? (e-?mail)?adres|priv[ée]-?adres|voortaan|liever op|stuur .{0,30}naar|mail .{0,30}naar|werk niet meer|niet meer bij|new (e-?mail )?address|other (e-?mail )?address/);
  if (k < 0) return '';
  const m = (s.slice(k).match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || []).map(x => x.toLowerCase()).filter(x => x !== String(eigen || '').toLowerCase() && !/noreply|no-reply|mailer-daemon|postmaster|taniakross\.media|henkjan/.test(x));
  return m[0] || '';
}
async function leesPost(s, D) {
  const acc = await zAccount(); if (!acc) return { gelezen: false };
  const toks = ((await kv.raw(['LRANGE', 'mlm:' + s + ':gestuurd', '-400', '-1']).catch(() => [])) || []), open = [];
  for (const t of toks) { const a = await adres(t); if (a && a.vo && Date.now() - a.vo < 21 * 86400000 && !a.antw && !a.bo && !a.ja && !a.stop) open.push(a); }
  const uit = { gelezen: true, antwoord: 0, bounce: 0 }, na = new Date(Date.now() - 22 * 86400000).toISOString();
  const zoek = async q => { const r = await zApi('/email/messages?accountId=' + encodeURIComponent(acc) + '&after=' + encodeURIComponent(na) + '&limit=50&searchQueryNative=' + encodeURIComponent(q)); return r.ok ? lijstVan(r.j) : []; };
  for (let i = 0; i < open.length; i += 15) { const deel = open.slice(i, i + 15); const L = await zoek('from:(' + deel.map(a => a.m).join(' OR ') + ')');
    for (const a of deel) { const m = L.find(x => vanAdres(x) === a.m); if (!m) continue;
      let t = m.text || m.snippet || m.body || ''; if (!m.text && idVan(m)) { const r = await zApi('/email/messages/' + encodeURIComponent(idVan(m)) + '?accountId=' + encodeURIComponent(acc) + '&clean=true'); const x = r.ok ? (r.j.message || r.j.data || r.j) : {}; t = (x.clean && x.clean.text) || x.text || x.html || t; }
      const soort = AUTO_OND.test(String(m.subject || '')) ? 'afwezig' : soortAntwoord(schoon(t), !!D.antwoord); if (soort === 'afwezig') continue;
      if (soort !== 'stop') await telDoelReactie(a,m);
      a.antw = { soort, t: schoon(t).slice(0, 300), at: Date.now() }; uit.antwoord++; await tel(s, 'antw-' + soort); await arm(s, a.v, 'antwoord'); await bak(s, a.b, 'antwoord');
      if (soort === 'ja') await zegJa(s, a, 'antwoord', D); else if (soort === 'stop') await zegStop(s, a, D); else await bewaar(a);
      await kv.raw(['RPUSH', 'mlm:' + s + ':antw', a.tok]).catch(() => {}); } }
  // bounces: het lijstje van Zernio bevat niet altijd het adres; lees dan de bouncemail zelf (Final-Recipient of de tekst). 25 nov 2026: eerste bounce
  // (domein bestond niet meer) werd anders niet herkend.
  const b = await zoek('from:(mailer-daemon OR postmaster) newer_than:3d'); let bs = JSON.stringify(b).toLowerCase();
  if (open.some(a => !bs.includes(a.m))) for (const m of b.slice(0, 25)) { const id = idVan(m); if (!id || bs.includes('#' + id)) continue; const r = await zApi('/email/messages/' + encodeURIComponent(id) + '?accountId=' + encodeURIComponent(acc)); const x = r.ok ? (r.j.message || r.j.data || r.j) : {}; bs += ' #' + id + ' ' + String(x.text || x.html || x.snippet || '').toLowerCase(); }
  for (const a of open) if (!a.antw && !a.bo && bs.includes(a.m)) { a.bo = Date.now(); uit.bounce++; await bewaar(a); await tel(s, 'bounce'); await arm(s, a.v, 'bounce'); await bak(s, a.b, 'bounce'); await blokkeer(a.m); if (Date.now() - a.vo < 3600e3) await bounceTel(); }
  return uit;
}
// Terug naar de modal (lib/modal.js mailMidSleutel): wat een adres met de mail doet, wordt de uitkomst van de modalbeslissing die het opleverde.
async function telDoelReactie(a, bericht) {
  const ontvangen = Date.parse(bericht.date || bericht.receivedAt || bericht.sentAt || bericht.createdAt || '');
  const onderwerp = String(bericht.subject || '').replace(/^(?:(?:re|antw|aw):\s*)+/i,'').trim().toLowerCase();
  if (!a.cmMid || !a.cmOnderwerp || !/^(re|antw|aw):/i.test(bericht.subject || '') || onderwerp !== a.cmOnderwerp || !(ontvangen >= a.vo)) return;
  try {
    const [vid,cid] = await kv.raw(['HMGET','mm:cid:' + a.cmMid,'dpvid','van']);
    await (await import('./doelbron.js')).feit(kv,{vid,cid,doel:'reactie',t:ontvangen});
  } catch (e) {}
}
export async function modalTerug(m, e) { try { const M2 = await import('./modal.js'), mid = await kv.raw(['GET', M2.mailMidSleutel(m)]); if (mid) return await M2.modalUitkomst(kv, String(mid), e); } catch (x) {} return null; }
export async function zegJa(s, a, hoe, D) {
  if (a.ja) return { al: true }; a.ja = Date.now(); a.jaHoe = hoe; await bewaar(a); await tel(s, 'ja'); await arm(s, a.v, 'ja'); await bak(s, a.b, 'ja'); await modalTerug(a.m, 'bevestigd');
  D = D || await stroom(s); let r = {}; try { r = D.bijJa ? await D.bijJa(a) : {}; } catch (e) { r = { fout: String(e.message).slice(0, 60) }; }
  a.gevolg = r; await bewaar(a); return r;
}
export async function zegStop(s, a, D) { if (a.stop) return; a.stop = Date.now(); await bewaar(a); await tel(s, 'stop'); await arm(s, a.v, 'stop'); await bak(s, a.b, 'stop'); await blokkeer(a.m); try { D = D || await stroom(s); if (D.bijStop) await D.bijStop(a); } catch (e) {} }
export async function zie(s, a) { if (a.zie) return; a.zie = Date.now(); await bewaar(a); await tel(s, 'zie'); await arm(s, a.v, 'zie'); await bak(s, a.b, 'zie'); await modalTerug(a.m, 'open'); }

// ---------- antwoordmotor (Henkjan 25 nov 2026: "zorg dat er altijd een reply CTA in zit . Zodat de AI kan antwoorden of ik ... Mag altijd antwoorden
// als 100% zeker met antwoord binnen de context zet er bij AI antwoord en als Henkjan reactie nodig is dan moeten ze nog een keer replyen") ----------
// Een stroom met D.antwoord en D.kennis(a) krijgt een antwoord op elke reply, in dezelfde draad vanuit Henkjans Gmail:
// - de AI (goedkoopste model, lib/ai.js) antwoordt alleen met de kennis van de stroom en geeft {nodig, zeker, antwoord};
// - zeker: het antwoord met "AI-antwoord" erboven en de vraag om nog een keer te antwoorden als Henkjan zelf moet reageren;
// - niet zeker: geen inhoud, wel "AI-antwoord: dit weet ik niet zeker, antwoord nog een keer, dan reageert Henkjan zelf";
// - een tweede reply na een AI-antwoord gaat naar Henkjan (geen AI meer): teller henkjan, lijst mlm:<s>:henkjan en een regel in het werklog.
// Grenzen: 3 AI-antwoorden per adres per dag, 100 per stroom per dag. Stop-mails: afmelden (zegStop en D.bijStop), geen antwoord.
export const REPLY_CTA = 'Vraag of opmerking? Antwoord gewoon op deze mail. Je krijgt antwoord.';
const AI_KOP = 'AI-antwoord', NOG_EEN = 'Wil je dat Henkjan zelf reageert? Antwoord dan nog een keer op deze mail.';
export function aiMail(r, ondertekening = 'Henkjan de Krijger') {
  const kern = r && r.zeker && r.antwoord ? String(r.antwoord).trim() : 'Hoi,\n\nDit kan ik niet met zekerheid beantwoorden uit wat we weten.';
  return AI_KOP + '\n\n' + kern + '\n\n' + NOG_EEN + '\n\n' + ondertekening;
}
export const THEMAS = ['ja', 'vraag', 'compliment', 'herinnering', 'ander-adres', 'klacht', 'afmelden', 'overig'];
export function leesAiJson(t) { try { const j = JSON.parse(String(t).slice(String(t).indexOf('{'), String(t).lastIndexOf('}') + 1)); const th = String(j.thema || '').toLowerCase().trim();
  return { nodig: j.nodig !== false, zeker: j.zeker === true, antwoord: String(j.antwoord || '').replace(/[—–]/g, ',').slice(0, 1200), thema: THEMAS.includes(th) ? th : 'overig', les: String(j.les || '').replace(/[—–]/g, ',').replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '').slice(0, 160) }; } catch (e) { return { nodig: true, zeker: false, antwoord: '', thema: 'overig', les: '' }; } }
// Leren uit replies (Henkjan 28 nov 2026: "maak dat ook lerend zit veel informatie in"): per reply het thema (teller thema-<x>, per variant en bak via
// de lijst) en één algemene les zonder namen of persoonlijke details in mlm:<s>:inzicht (laatste 300). De dagronde leest ze met ?inzicht=1 en schrijft
// er nieuwe mailvarianten en advertenties mee.
// Elke korte antwoordmail gaat ook langs de POST-lus (Henkjan 18 nov 2026: "alle mail moet altijd eerst langs iets").
async function meldKort(s, a, ond, variant) { try { const P = await import('./postlus.js'); await P.meld({ project: s, doel: 'Kort antwoord op een reply (antwoordmotor, ' + variant + ')', aan: a.m, soort: 'klant', taal: 'nl', onderwerp: ond, variant, status: 'verstuurd', wie: 'mailmind', prive: true }); } catch (e) {} }
async function leerReply(s, a, r) {
  if (!r) return; await tel(s, 'thema-' + (r.thema || 'overig'));
  if (r.les) { await kv.raw(['RPUSH', 'mlm:' + s + ':inzicht', JSON.stringify({ d: dagNL(), v: a.v || '', b: a.b || '', thema: r.thema || 'overig', les: r.les })]).catch(() => {});
    await kv.raw(['LTRIM', 'mlm:' + s + ':inzicht', '-300', '-1']).catch(() => {}); }
}
async function aiBeantwoord(D, a, vraag) {
  const { berichten, HAIKU } = await import('./ai.js'); const ken = D.kennis ? await D.kennis(a) : '';
  const system = `Je beantwoordt namens ${D.naamAfzender || 'Henkjan de Krijger'} een reply op een mail. Antwoord in het Nederlands, je-vorm, hoogstens 100 woorden, recht voor zijn raap, zonder gedachtestreepjes. Begin met "Hoi,". Geen ondertekening.
Gebruik ALLEEN de kennis hieronder. Verzin niets, geen juridisch advies, geen beloftes over uitkomsten of termijnen die er niet staan.
Geef uitsluitend JSON: {"nodig": true|false, "zeker": true|false, "antwoord": "...", "thema": "...", "les": "..."}.
nodig=false als de mail geen vraag of verzoek bevat (alleen bedankt of een korte bevestiging).
thema: precies één van ${THEMAS.join(', ')}.
les: één zin van hoogstens 15 woorden over wat deze reply zegt over de lezers in het algemeen (wat ze willen, waarom ze reageren). Geen namen, adressen, bedrijven of persoonlijke of medische details. Leeg als er niets te leren valt.
zeker=true alleen als het antwoord 100% uit de kennis volgt. Twijfel je ook maar een beetje, dan zeker=false en antwoord leeg.
Deelt iemand een eigen ervaring: bedank kort en wijs op de link om die op de pagina te zetten (staat in de kennis); dat is zeker.

KENNIS:
${ken}`;
  const r = await berichten({ fn: 'mailmind-antwoord-' + (D.id || 'stroom'), model: HAIKU, system, user: 'Reply:\n' + String(vraag).slice(0, 1500), max: 500, timeout: 25000 });
  return leesAiJson(r && r.txt);
}
export async function beantwoord(s, D) {
  const acc = await zAccount(); if (!acc) return { gelezen: false };
  const toks = ((await kv.raw(['LRANGE', 'mlm:' + s + ':gestuurd', '-400', '-1']).catch(() => [])) || []), L0 = [];
  for (const t of toks) { const a = await adres(t); if (a && a.vo && Date.now() - a.vo < 30 * 86400000 && !a.stop && !a.bo) L0.push(a); }
  const uit = { bekeken: L0.length, ai: 0, nietZeker: 0, henkjan: 0, geenAntwoord: 0, stop: 0 }; if (!L0.length) return uit;
  const na = new Date(Date.now() - 31 * 86400000).toISOString(), dagK = 'mlm:' + s + ':aidag:' + dagNL();
  for (let i = 0; i < L0.length; i += 15) { const deel = L0.slice(i, i + 15);
    const r = await zApi('/email/messages?accountId=' + encodeURIComponent(acc) + '&after=' + encodeURIComponent(na) + '&limit=50&searchQueryNative=' + encodeURIComponent('from:(' + deel.map(a => a.m).join(' OR ') + ')'));
    const L = r.ok ? lijstVan(r.j) : [];
    for (const a of deel) for (const m of L.filter(x => vanAdres(x) === a.m).slice(0, 5)) {
      const id = String(idVan(m) || ''); if (!id || (a.inIds || []).includes(id)) continue;
      const tm = Date.parse(m.date || m.receivedAt || m.sentAt || m.createdAt || '') || 0; if (tm && tm < a.vo) { a.inIds = [...(a.inIds || []), id].slice(-20); continue; }
      let t = m.text || m.snippet || ''; const g = await zApi('/email/messages/' + encodeURIComponent(id) + '?accountId=' + encodeURIComponent(acc) + '&clean=true'); const x = g.ok ? (g.j.message || g.j.data || g.j) : {}; t = schoon((x.clean && x.clean.text) || x.text || x.html || t);
      a.inIds = [...(a.inIds || []), id].slice(-20); await bewaar(a); await tel(s, 'reply');
      const subj = String(m.subject || x.subject || ''), ond = 'Re: ' + subj.replace(/^(re|antw|aw):\s*/i, '').slice(0, 100);
      const soort = AUTO_OND.test(subj) ? 'afwezig' : soortAntwoord(t, true);
      // Automatisch antwoord (Henkjan 28 nov 2026 bij "herstel na een fietsongeval": "Hier moet dan iets vriendelijks heen"): hoogstens één keer
      // per adres een korte vriendelijke mail, alleen als de stroom er een tekst voor heeft (D.afwezig geeft null bij afwezig zonder reden).
      if (soort === 'afwezig') {
        const tx = D.afwezig && !a.afwN ? await D.afwezig(a, t) : null; await tel(s, tx ? 'afwezig-vriendelijk' : 'afwezig');
        if (tx) { const z = await verstuurGmail({ aan: a.m, onderwerp: 'Re: ' + subj.replace(AUTO_OND, '').replace(/^[^:]{0,40}:\s*/, '').slice(0, 100), tekst: tx, fromName: D.fromName, antwoordOp: id, metadata: { stroom: s, tok: a.tok, soort: 'afwezig' } });
          if (z.ok) { a.afwN = 1; await bewaar(a); uit.vriendelijk = N(uit.vriendelijk) + 1; await meldKort(s, a, subj, 'afwezig'); } }
        continue; }
      if (soort === 'stop') { await zegStop(s, a, D); uit.stop++; continue; }
      await telDoelReactie(a,m);
      // Ander adres (Henkjan 28 nov 2026: "moeten we mensen niet aanbieden ander adres op te geven"): wie zelf een ander adres noemt, komt daarmee op de lijst.
      const nieuw = D.anderAdres ? anderAdres(t, a.m) : '';
      if (nieuw && !a.ander) { a.ander = nieuw; await bewaar(a); await tel(s, 'ander-adres'); let r = {};
        try { r = D.bijJa ? await D.bijJa({ ...a, m: nieuw }) : {}; } catch (e) { r = { fout: String(e.message).slice(0, 60) }; }
        const tx = D.anderBevestig ? await D.anderBevestig(a, nieuw, r) : '';
        if (tx) { const z = await verstuurGmail({ aan: a.m, onderwerp: ond, tekst: tx, fromName: D.fromName, antwoordOp: id, metadata: { stroom: s, tok: a.tok, soort: 'ander-adres' } }); if (z.ok) { uit.anderAdres = N(uit.anderAdres) + 1; await meldKort(s, a, ond, 'ander-adres'); } }
        continue; }
      if (N(a.aiN) >= 1) { // tweede reply: Henkjan zelf
        uit.henkjan++; await tel(s, 'henkjan'); await kv.raw(['RPUSH', 'mlm:' + s + ':henkjan', JSON.stringify({ tok: a.tok, t: Date.now(), tekst: t.slice(0, 300), id })]).catch(() => {});
        await logRegel('Mailmind ' + s + ': reactie van Henkjan nodig (' + String(a.m).replace(/^(.{2}).*@/, '$1***@') + ', onderwerp ' + ond.slice(0, 60) + '). Staat in je Gmail.', (D.wie || 'post') + '-mailmind'); continue; }
      const per = N(await kv.raw(['HINCRBY', dagK, a.tok, 1]).catch(() => 1)), tot = N(await kv.raw(['HINCRBY', dagK, '_', 1]).catch(() => 1)); await kv.raw(['EXPIRE', dagK, '172800']).catch(() => {});
      if (per > 3 || tot > 100) { uit.henkjan++; await tel(s, 'henkjan'); continue; }
      let r2; try { r2 = await aiBeantwoord(D, a, t); } catch (e) { r2 = { nodig: true, zeker: false, antwoord: '' }; await tel(s, 'aiFout'); }
      await leerReply(s, a, r2);
      if (D.jaUitAi && r2.thema === 'ja' && !a.ja) await zegJa(s, a, 'antwoord', D); // "houd me op de hoogte" is ook ja, ook zonder het woord ja
      if (!r2.nodig) { uit.geenAntwoord++; await tel(s, 'reply-geen');
        // Geen vraag, wel een echte reactie (ja, een groet, een herinnering): een korte bedankmail als de stroom er een tekst voor heeft
        // (Henkjan 28 nov 2026: "Beantwoord iedereen die echt reageert in mijn email met een kort bericht").
        const tb = D.bedank && !a.bedankt ? await D.bedank(a, soort, r2) : '';
        if (tb) { const zb = await verstuurGmail({ aan: a.m, onderwerp: ond, tekst: tb, fromName: D.fromName, antwoordOp: id, metadata: { stroom: s, tok: a.tok, soort: 'bedank' } });
          if (zb.ok) { a.bedankt = Date.now(); await bewaar(a); uit.bedankt = N(uit.bedankt) + 1; await tel(s, 'bedankt'); await meldKort(s, a, ond, 'bedank'); } }
        continue; }
      const z = await verstuurGmail({ aan: a.m, onderwerp: ond, tekst: aiMail(r2, D.fromName || 'Henkjan de Krijger'), fromName: D.fromName, antwoordOp: id, metadata: { stroom: s, tok: a.tok, ai: r2.zeker ? 'zeker' : 'niet-zeker' } });
      if (!z.ok) { await tel(s, 'aiVerstuurFout'); continue; }
      a.aiN = N(a.aiN) + 1; await bewaar(a); if (r2.zeker) { uit.ai++; await tel(s, 'ai-zeker'); } else { uit.nietZeker++; await tel(s, 'ai-niet-zeker'); }
      try { const P = await import('./postlus.js'); await P.meld({ project: s, doel: 'Reply op een Mailmind-mail beantwoorden (antwoordmotor)', aan: a.m, soort: 'klant', taal: 'nl', onderwerp: ond, variant: r2.zeker ? 'ai' : 'ai-niet-zeker', status: 'verstuurd', wie: 'mailmind', prive: true }); } catch (e) {}
    }
  }
  return uit;
}

// ---------- leren ----------
export async function leerMoment(s, R, D) {
  const S = await armStand(s, R), k = R.armen.map(i => 'o' + i); if (!k.every(x => N(S[x].verstuurd) >= 20)) return null;
  const P = kansSlechtst(S), [sl, p] = Object.entries(P).sort((a, b) => b[1] - a[1])[0];
  const genoeg = k.every(x => N(S[x].verstuurd) >= 60), r = x => succes(S[x]) / Math.max(1, N(S[x].verstuurd));
  const weg = p >= 0.8 ? sl : genoeg ? k.slice().sort((a, b) => r(a) - r(b))[0] : null; if (!weg || R.volgende >= pool(D, R).length) return null;
  const blijf = k.find(x => x !== weg); R.armen = [N(blijf.slice(1)), R.volgende]; R.volgende++;
  const g = { dag: dagNL(), weg, blijf, kansSlechtst: P[weg], cijfers: Object.fromEntries(k.map(x => [x, N(S[x].ja) + ' ja en ' + N(S[x].zie) + ' kliks op ' + N(S[x].verstuurd)])), nieuw: 'o' + R.armen[1] };
  R.gedaan = [...(R.gedaan || []), g].slice(-30); await kv.raw(['RPUSH', 'mlm:' + s + ':lessen', JSON.stringify(g)]).catch(() => {}); return g;
}
// De rekenregel van het tempo, zonder database (getest in scripts/test-mailmind-volume.mjs).
// stopIsAntwoord (per stroom, alleen op Henkjans woord): bij een toestemmingsmail vraagt de mail zelf om ja of stop. Een stop is dan
// een antwoord en geen klacht; het tempo remt en groeit dan alleen op bounces. Henkjan 27 nov 2026 (tk-mailchimp, 15 stops op 86
// mails zette het tempo van 80 naar 20 per dag terwijl 12% ja zei): "akkoord" op "stop-kliks niet meer als rem tellen (de rem op
// bounces blijft), terug naar 80 per dag en door naar 150". Wie stop zegt blijft voor altijd op de blokkeerlijst.
export function volumeBesluit({ V, B, A, perDag, max, stap, stapDagen, knopAt, nu = Date.now(), stopIsAntwoord = false }) {
  if (V < 40) return { perDag, waarom: 'te weinig mails' };
  const b = B / V, a = stopIsAntwoord ? 0 : A / V;
  if (b >= 0.08 || a >= 0.05) return { perDag: Math.max(10, Math.floor(perDag / 2)), waarom: b >= 0.08 ? 'bounces' : 'stops' };
  if (b < 0.05 && a < 0.03 && nu - N(knopAt) > N(stapDagen || 2) * 86400000 - 3600000 && perDag < max) return { perDag: Math.min(max, perDag + N(stap || 10)), waarom: 'groei' };
  return { perDag, waarom: 'gelijk' };
}
async function volume(s, R, D) {
  let V = 0, B = 0, A = 0; for (let i = 0; i < 7; i++) { const t = await hlees('mlm:' + s + ':tel:' + dagNL(Date.now() - i * 864e5)); V += N(t.verstuurd); B += N(t.bounce); A += N(t.stop); }
  if (V < 40) return null; const oud = R.perDag, vrij = !!(D && D.stopIsAntwoord);
  const u = volumeBesluit({ V, B, A, perDag: R.perDag, max: R.max, stap: R.stap, stapDagen: R.stapDagen, knopAt: R.knopAt, stopIsAntwoord: vrij }); // stap en stapDagen per stroom (tk-mailchimp 25 nov: +25 per dag naar 150)
  if (u.perDag !== oud) { R.perDag = u.perDag; R.knopAt = Date.now(); }
  return oud !== R.perDag ? 'volume ' + oud + ' naar ' + R.perDag + ' per dag (' + B + ' bounces, ' + A + ' stops op ' + V + (vrij ? '; stops remmen niet bij deze toestemmingsmail' : '') + ')' : null;
}
async function bankTekst(s) { try { const b = BAK.kenmerkStand(await bakken(s)).bank; return b.length ? '; op de bank (te veel bounces): ' + b.map(x => x.split(':')[1]).join(', ') : ''; } catch (e) { return ''; } }
async function logRegel(tekst, wie) { try { await kv.raw(['LPUSH', 'mm:handover:log', JSON.stringify({ t: new Date().toISOString(), wie, tekst: String(tekst).slice(0, 900) })]); await kv.raw(['LTRIM', 'mm:handover:log', '0', '299']); } catch (e) {} }

// ---------- de ronde (cron elk uur: /api/post?op=mailmind&ronde=1) ----------
export async function wachtOp(s, R, D) { const w = []; if (!D.LIVE || !R.aan) w.push('Henkjans verstuur (LIVE in de stroom en aan)'); if (D.kanaal === 'gmail') { if (!ZK()) w.push('ZERNIO_API_KEY in Vercel'); else if (!(await zAccount())) w.push('mailbox in Zernio'); } if (!Object.values(await bakken(s)).some(b => b.rij)) w.push('adressen in de bakken'); return w; }
export async function rondeStroom(s, { nu = Date.now(), droog = false } = {}) {
  const D = await stroom(s), R = await regels(s), aan = !droog && D.LIVE && R.aan, pre = {};
  if (aan && D.vooraf) pre.vooraf = await D.vooraf().catch(e => ({ fout: String(e.message).slice(0, 80) })); // stroom vult zijn bakken zelf (bijv. updates bij een nieuwe dossierstap)
  if (aan && D.antwoord) pre.antwoorden = await beantwoord(s, D).catch(e => ({ fout: String(e.message).slice(0, 80) })); // antwoordmotor: ook buiten de verzenduren en zonder rij
  const w = await wachtOp(s, R, D); if (w.length && !droog) return { ok: true, wacht: w, ...pre };
  const uur = uurNL(nu), [van, tot] = D.uren || [9, 21]; if (!droog && (uur < van || uur >= tot)) return { ok: true, rust: uur + 'u NL', ...pre };
  const uit = { ok: true, verstuurd: 0, fouten: [], ...pre };
  if (!droog) { uit.post = await leesPost(s, D).catch(e => ({ fout: String(e.message).slice(0, 80) }));
    if ((await kv.raw(['SET', 'mlm:' + s + ':dag:' + dagNL(nu), '1', 'NX', 'EX', '90000']).catch(() => null)) === 'OK') { uit.volume = await volume(s, R, D); await zetRegels(s, R);
      const g = await hlees('mlm:' + s + ':tel:' + dagNL(nu - 864e5)); if (N(g.verstuurd) || N(g.ja)) await logRegel('Mailmind ' + s + ' gisteren: ' + N(g.verstuurd) + ' verstuurd, ' + N(g.ja) + ' ja, ' + N(g.stop) + ' stop, ' + N(g.bounce) + ' bounces' + (uit.volume ? '; ' + uit.volume : '') + (await bankTekst(s)), (D.wie || 'post') + '-mailmind'); } }
  const vandaag = await hlees('mlm:' + s + ':tel:' + dagNL(nu));
  // dagrem (Gmail beschermen, Henkjan 27 nov 2026): te veel bounces vandaag, dan gaat er vandaag niets meer uit deze stroom; één regel in het werklog
  if (!droog && BAK.dagRem(vandaag.bounce, vandaag.verstuurd)) { uit.rust = 'dagrem: ' + N(vandaag.bounce) + ' bounces op ' + N(vandaag.verstuurd) + ' mails vandaag';
    if ((await kv.raw(['SET', 'mlm:' + s + ':dagrem:' + dagNL(nu), '1', 'NX', 'EX', '90000']).catch(() => null)) === 'OK') await logRegel('Mailmind ' + s + ': dagrem, ' + N(vandaag.bounce) + ' bounces op ' + N(vandaag.verstuurd) + ' mails vandaag; vandaag gaat er niets meer uit (Gmail beschermen), morgen verder', (D.wie || 'post') + '-mailmind');
    await kv.set('mlm:' + s + ':laatste', { at: nu, ...uit }).catch(() => {}); return uit; }
  let ruimte = Math.max(0, Math.min(R.perUur, Math.ceil((R.perDag - N(vandaag.verstuurd)) / Math.max(1, tot - uur))));
  const S = await armStand(s, R), B = await bakken(s), kansen = Object.keys(B).filter(b => B[b].rij > 0), ctx = D.context ? await D.context().catch(() => ({})) : {};
  if (droog) { const keuze = {}; for (let i = 0; i < 200; i++) { const b = kiesBak(B, kansen, D.voorkennis); keuze[b] = N(keuze[b]) + 1; } return { ...uit, zou: ruimte, bakKeuzeOp200: keuze, bank: BAK.kenmerkStand(B).bank, dagrem: BAK.dagRem(vandaag.bounce, vandaag.verstuurd), regels: R }; }
  let P = null; try { P = await import('./postlus.js'); } catch (e) {}
  while (ruimte > 0 && kansen.length) {
    const b = kiesBak(B, kansen, D.voorkennis); const x = await kv.raw(['LPOP', 'mlm:' + s + ':b:' + b]).catch(() => null);
    if (!x) { kansen.splice(kansen.indexOf(b), 1); continue; } let a; try { a = JSON.parse(x); } catch (e) { continue; }
    if (await geblokkeerd(a.m)) { await tel(s, 'overgeslagen'); continue; }
    { const c = await adresCheck(a.m, s); if (c.tikfout) { await bak(s, b, 'tikfout'); continue; } if (c.verbeterd) { a.m = c.m; if (await geblokkeerd(a.m)) { await tel(s, 'overgeslagen'); continue; } } }
    if (!(await mxOk(a.m))) { await tel(s, 'geenMx'); await bak(s, b, 'geenMx'); await blokkeer(a.m); continue; } // domein bestaat niet meer of ontvangt geen mail: niet sturen (scheelt een harde bounce)
    let tok = ''; for (let i = 0; i < 5; i++) { tok = randomBytes(8).toString('base64url').replace(/[^a-zA-Z0-9]/g, 'x').slice(0, 11); if (!N(await kv.raw(['HEXISTS', 'mlm:a', tok]).catch(() => 1))) break; }
    const v = kiesArm(R, S), m = D.mail(a, { v: pool(D, R)[N(v.slice(1))] || D.varianten[0], tok, ctx });
    if (D.antwoord && !/op deze mail/i.test(m.tekst)) m.tekst = m.tekst.replace(/(\n\n[^\n]*\n[^\n]*\n\n(Geen mail meer|Afmelden)[^\n]*)$/, '\n\n' + REPLY_CTA + '$1'); // Henkjan 25 nov 2026: altijd een reply-CTA
    // Henkjan 25 nov 2026: "Alle links zijn wel van clikcmind in mail mind": elke link in de mail wordt de meetlink van de POST-lus (<host>/m/<code>),
    // de klik komt in Clickmind (netwerk mail, campagne post-<stroom>, zone = variant). Lukt melden niet, dan gaat de mail niet uit.
    const links = [...new Set(String(m.tekst).match(/https:\/\/[^\s<>"]+/g) || [])].slice(0, 6);
    const g = P ? await P.meld({ project: s, doel: D.doel, aan: a.m, soort: D.soort || 'anders', taal: D.taal || 'nl', onderwerp: m.onderwerp, variant: v, lessen: 'doel-een-zin,kort,recht-voor-zn-raap,bereikbaar,alleen-echte-feiten,meetlink', wie: 'mailmind', links: links.join('|') }).catch(() => null) : null;
    if (!g || !g.ok) { await kv.raw(['LPUSH', 'mlm:' + s + ':b:' + b, x]); uit.fouten.push('melden bij de POST-lus lukte niet: geen meetlinks'); break; }
    for (const l of [...(g.links || [])].sort((x, y) => String(y && y.doel || '').length - String(x && x.doel || '').length)) if (l && l.gemeten && l.gebruik) m.tekst = m.tekst.split(l.doel).join(l.gebruik); // langste eerst: /blijf/<tok> is het begin van /blijf/<tok>?l=1
    const ongemeten = links.filter(l => m.tekst.includes(l)); if (ongemeten.length) uit.ongemeten = ongemeten;
    const r = await verstuurGmail({ aan: a.m, onderwerp: m.onderwerp, tekst: m.tekst, stop: m.stop, fromName: D.fromName, metadata: { stroom: s, tok } });
    if (!r.ok) { if (!/geblokkeerd/.test(r.fout)) await kv.raw(['LPUSH', 'mlm:' + s + ':b:' + b, x]); uit.fouten.push(r.fout); if (g && g.id) await P.uitkomst({ id: g.id, uitkomst: 'geen', toelichting: 'niet verstuurd: ' + r.fout }).catch(() => {}); if (r.vol || !/geblokkeerd/.test(r.fout)) break; continue; }
    if (g && g.id) await P.uitkomst({ id: g.id, uitkomst: 'verstuurd' }).catch(() => {});
    try {
      const {mailMidSleutel} = await import('./modal.js');
      a.cmMid = await kv.raw(['GET',mailMidSleutel(a.m)]) || '';
      if (a.cmMid) a.cmOnderwerp = String(m.onderwerp || '').trim().toLowerCase();
    } catch (e) {}
    Object.assign(a, { s, tok, v, vo: nu, zid: r.id, pid: g && g.id }); await bewaar(a); await kv.raw(['RPUSH', 'mlm:' + s + ':gestuurd', tok]);
    await tel(s, 'verstuurd', 1, nu); await arm(s, v, 'verstuurd'); await bak(s, b, 'verstuurd'); S[v] = S[v] || {}; S[v].verstuurd = N(S[v].verstuurd) + 1; B[b].verstuurd = N(B[b].verstuurd) + 1; uit.verstuurd++; ruimte--;
    if (N((await hlees('mlm:' + s + ':tot')).verstuurd) % 20 === 0) { const l = await leerMoment(s, R, D); if (l) { uit.geleerd = l; await zetRegels(s, R); await logRegel('Mailmind ' + s + ': variant ' + l.weg + ' eruit (' + l.cijfers[l.weg] + '), ' + l.blijf + ' blijft (' + l.cijfers[l.blijf] + '), ' + l.nieuw + ' erbij', (D.wie || 'post') + '-mailmind'); } }
    await new Promise(z => setTimeout(z, 2500 + Math.random() * 4000));
  }
  await kv.set('mlm:' + s + ':laatste', { at: nu, ...uit }).catch(() => {});
  return uit;
}
export async function ronde(opts = {}) { const uit = {}; for (const s of Object.keys(STROMEN)) { try { uit[s] = await rondeStroom(s, opts); } catch (e) { uit[s] = { fout: String(e.message).slice(0, 120) }; } }
  if (!opts.droog) uit.aisentWeek = await import('./aisent-week.js').then(m => m.runDue()).catch(() => ({ tijdelijkOnbeschikbaar: true }));
  if (!opts.droog) uit.kadolyAdressen = await import('./mailmind-adressen.js').then(m => m.ververs()).catch(e => ({ fout: String(e.message).slice(0, 80) })); // 2 dec 2026: Mailmind leert het onderwerp van de Kadoly-welkomstmail
  if (!opts.droog) uit.kadolyWeek = await import('./kadoly-weekmail.js').then(m => m.ververs()).catch(e => ({ fout: String(e.message).slice(0, 80) })); // 3 dec 2026 (OnO xn6nm4): Mailmind leert het onderwerp van de wekelijkse cadeautipmail op kliks en aankopen
  if (!opts.droog) uit.dashboard = await dashboardMeting().catch(e => ({ fout: String(e.message).slice(0, 80) }));
  if (!opts.droog) { try { const C=await import('./mailmind-contacten.js');uit.projectcontacten=await C.contactRonde(kv); } catch { uit.projectcontacten={fout:'Projectcontact-replycontrole niet afgerond'}; } }
  return { ok: true, stromen: uit }; }
// Dashboard (Henkjan 25 nov 2026: "Hou bij na iedere taak of geplande taak" en "We moeten mailmind een apart eigen doel geven"): elke uurronde zet
// Mailmind zijn eigen meting (reactie per verstuurde mail = ja-klik of antwoord, geen stop) op project mailmind, en elke stroom met D.dash zijn
// projectmeting (bijv. tk: leden op de lijst). Hooguit eens per uur, via lib/dashboard.js zetDash.
async function dashboardMeting() {
  if ((await kv.raw(['SET', 'mlm:dash:' + uurUTC(), '1', 'NX', 'EX', '4000']).catch(() => null)) !== 'OK') return { al: true };
  const D0 = await import('./dashboard.js'); let V = 0, J = 0; const uit = {};
  for (const s of Object.keys(STROMEN)) { const t = await hlees('mlm:' + s + ':tot'); V += N(t.verstuurd); J += N(t.ja) + Math.max(0, N(t.antwoord) - N(t['antw-stop']) - N(t['antw-ja']));
    try { const D = await stroom(s); if (D.dash) { const m = await D.dash(); if (m && m.project && Number.isFinite(m.nu)) uit[m.project] = await D0.zetDash(kv, { project: m.project, nu: m.nu }, 'mailmind'); } } catch (e) {} }
  if (V > 0) uit.mailmind = await D0.zetDash(kv, { project: 'mailmind', nu: Math.round(1000 * J / V) / 10 }, 'mailmind');
  return uit;
}

// ---------- stand ----------
export async function stand(s) {
  const D = await stroom(s), R = await regels(s), tot = await hlees('mlm:' + s + ':tot'), S = await armStand(s, R), V = N(tot.verstuurd), B = await bakken(s);
  const dagen = {}; for (let i = 0; i < 14; i++) { const d = dagNL(Date.now() - i * 864e5), t = await hlees('mlm:' + s + ':tel:' + d); if (Object.keys(t).length) dagen[d] = t; }
  const L = [];
  if (V >= 60 && !N(tot.ja) && !N(tot.antwoord)) L.push({ lek: 'niemand zegt ja of antwoordt', cijfers: V + ' mails, 0 ja', gedaan: 'varianten wisselen elke 20 mails, bakken met Thompson', oordeel: 'volgende 20 mails' });
  if (V >= 40 && N(tot.bounce) / V >= 0.08) L.push({ lek: 'veel bounces', cijfers: tot.bounce + ' op ' + V, gedaan: 'volume automatisch gehalveerd, bounce-adressen geblokkeerd', oordeel: 'volgende dag' });
  if (N(tot.zie) >= 20 && N(tot.ja) / Math.max(1, N(tot.zie)) < 0.3) L.push({ lek: 'mensen openen de knoppagina maar zeggen geen ja', cijfers: tot.zie + ' bekeken, ' + N(tot.ja) + ' ja', gedaan: 'nog niets: knoppagina nakijken', oordeel: 'na 20 keer bekeken' });
  const P = pool(D, R), perVariant = Object.fromEntries(Object.entries(S).map(([k, x]) => [k, { onderwerp: (P[N(k.slice(1))] || {}).o, ...x, jaPct: x.verstuurd ? Math.round(1000 * N(x.ja) / x.verstuurd) / 10 : 0 }]));
  const perBak = Object.fromEntries(Object.entries(B).map(([b, x]) => [b, { ...x, jaPct: x.verstuurd ? Math.round(1000 * N(x.ja) / x.verstuurd) / 10 : null }]));
  return { ok: true, stroom: s, doel: D.doel, live: !!(D.LIVE && R.aan), wachtOp: await wachtOp(s, R, D), regels: R, inRij: Object.values(B).reduce((a, x) => a + N(x.rij), 0), totaal: tot, perVariant,
    kansSlechtst: R.armen.every(i => N(S['o' + i] && S['o' + i].verstuurd) > 0) ? kansSlechtst(S) : undefined, varianten: P.map((v, i) => ({ id: 'o' + i, onderwerp: v.o })), perBak, ...BAK.kenmerkStand(B),
    mailbox: { vandaag: N(await kv.get('mlm:box:d:' + dagUTC()).catch(() => 0)), max: BOX.perDag, ditUur: N(await kv.get('mlm:box:u:' + uurUTC()).catch(() => 0)), maxUur: BOX.perUur }, geblokkeerd: N(await kv.raw(['SCARD', 'mlm:af']).catch(() => 0)),
    lessen: ((await kv.raw(['LRANGE', 'mlm:' + s + ':lessen', '-10', '-1']).catch(() => [])) || []).map(x => { try { return JSON.parse(x); } catch (e) { return x; } }).reverse(), dagen, lekken: L, laatsteRonde: await kv.get('mlm:' + s + ':laatste').catch(() => null) };
}

// ---------- eindpunt /api/post?op=mailmind (beheer alleen op de beschermde host) ----------
export async function mailmindOp({ req, res, q }) {
  res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || ''), beschermd = /\.vercel\.app$/i.test(host), ua = String(req.headers['user-agent'] || '');
  const cron = (process.env.CRON_SECRET && req.headers.authorization === 'Bearer ' + process.env.CRON_SECRET) || /vercel-cron/i.test(ua);
  if (!beschermd && !cron) return res.status(404).send('Niet gevonden');
  if (beschermd && q.get('mx')) return res.status(200).json({ domein: q.get('mx'), ok: await mxOk('x@' + String(q.get('mx')).slice(0, 80)) });
  if (q.get('ronde') === '1') return res.status(200).json(q.get('s') ? await rondeStroom(q.get('s'), { droog: q.get('droog') === '1' }) : await ronde({ droog: q.get('droog') === '1' }));
  if (!beschermd) return res.status(404).send('Niet gevonden');
  if (q.get('herwin')) { const MM = await import('./modalmotor.js'); const w = q.get('herwin'); // eenmalige inhaalmail aan onbevestigde aanmelders (Henkjan 2 dec 2026); verstuur alleen na zijn "verstuur"
    if (w === 'voorbeeld') { const v = await MM.herwinVoorbeeld('kadoly', String(q.get('belofte') || '').replace(/[^a-z]/g, '')); return res.status(200).setHeader('content-type', 'text/html; charset=utf-8').send(v ? v.html : 'geen'); }
    return res.status(200).json(await MM.herwin('kadoly', { verstuur: w === 'verstuur', max: Number(q.get('max')) || 40 })); }
  if (q.get('tikfout') === '1') { const l = await tikfouten(); return res.status(200).setHeader('content-type', 'text/plain; charset=utf-8').send('Tikfouten in adressen, nieuwste eerst (' + l.length + '). Niet verstuurd; zeker te verbeteren adressen gebruikt Mailmind zelf verbeterd.\n\n' + l.map(x => new Date(x.t).toISOString().slice(0, 16).replace('T', ' ') + ' · ' + (x.stroom || 'los') + ' · ' + x.gemaskeerd + ' · ' + (x.wat || []).join('; ') + (x.voorstelGemaskeerd ? ' · bedoeld ' + x.voorstelGemaskeerd : '')).join('\n')); }
  if (q.get('adressen') === 'kadoly') { const A = await import('./mailmind-adressen.js'); const x = await A.stand({ dagen: Math.min(30, Math.max(1, Number(q.get('dagen')) || 7)) }); const WM = await import('./kadoly-weekmail.js'); const wk = await WM.stand().catch(() => null); return q.get('vorm') === 'json' ? res.status(200).json({ ...x, weekmail: wk }) : res.status(200).setHeader('content-type', 'text/plain; charset=utf-8').send(A.standTekst(x) + (wk ? '\n' + WM.standTekst(wk) : '')); } // Mailmind doet alles met de adressen (Henkjan 2 dec 2026)
  const s = q.get('s');
  if (!s) { const o = {}; for (const k of Object.keys(STROMEN)) { try { const x = await stand(k); o[k] = { doel: x.doel, live: x.live, wachtOp: x.wachtOp, inRij: x.inRij, totaal: x.totaal, perDag: x.regels.perDag, lekken: x.lekken }; } catch (e) { o[k] = { fout: String(e.message).slice(0, 80) }; } }
    return res.status(200).json({ ok: true, naam: 'Mailmind', stromen: o, uitleg: 'per stroom: ?op=mailmind&s=<stroom>; ronde ?ronde=1 (&droog=1)' }); }
  if (!STROMEN[s]) return res.status(404).json({ fout: 'onbekende stroom', stromen: Object.keys(STROMEN) });
  if (q.get('zet') === '1') { const R = await regels(s), ok = []; // alleen op Henkjans woord (in de chat)
    if (q.has('aan')) { R.aan = q.get('aan') === '1'; ok.push('aan=' + R.aan); } if (q.has('max')) { R.max = Math.max(1, Math.min(BOX.perDag, N(q.get('max')) || R.max)); ok.push('max=' + R.max); } if (q.has('perUur')) { R.perUur = Math.max(1, Math.min(BOX.perUur, N(q.get('perUur')) || R.perUur)); ok.push('perUur=' + R.perUur); } if (q.has('stap')) { R.stap = Math.max(1, Math.min(50, N(q.get('stap')) || 10)); ok.push('stap=' + R.stap); } if (q.has('stapDagen')) { R.stapDagen = Math.max(1, Math.min(7, N(q.get('stapDagen')) || 2)); ok.push('stapDagen=' + R.stapDagen); }
    if (q.has('perDag')) { R.perDag = Math.max(1, Math.min(R.max, N(q.get('perDag')) || R.perDag)); ok.push('perDag=' + R.perDag); }
    await zetRegels(s, R); return res.status(200).json({ ok: true, gezet: ok, regels: R }); }
  if (q.get('uitdager')) { const R = await regels(s); let v; try { v = JSON.parse(q.get('uitdager')); } catch (e) { return res.status(400).json({ fout: 'uitdager={"o":"onderwerp","t":"tekst met {aanhef} {ja} {stop}"}' }); }
    if (!v || !v.o || !v.t || !/\{ja\}/.test(v.t) || !/\{stop\}/.test(v.t) || String(v.o).length > 60 || /—|–/.test(v.o + v.t)) return res.status(400).json({ fout: 'onderwerp hooguit 60 tekens, tekst met {ja} en {stop}, geen gedachtestreepjes' });
    R.extra = [...(R.extra || []), { o: String(v.o), t: String(v.t).slice(0, 1400), gift: v.gift === 'g1' ? 'g1' : '' }].slice(-20); await zetRegels(s, R); return res.status(200).json({ ok: true, varianten: pool(await stroom(s), R).length }); }
  /* Losse mail via Mailmind (Henkjan 1 dec 2026: "doe dat altijd via mailmind"): een persoonlijk antwoord aan iemand die in deze stroom
     antwoordde, alleen na Henkjans "verstuur" in de chat. Gaat via dezelfde Zernio-poort als de stroom, dus links blijven schoon
     (de Gmail-koppeling van Claude zette ze om naar google.com/url). Geen adres in de URL: de ontvanger wordt gevonden op een woord uit
     zijn antwoord (antw=), het moet precies één adres zijn. droog=1 toont alleen wie en wat. */
  if (q.get('los') === '1') {
    const zoek = String(q.get('antw') || '').toLowerCase().trim(), ond = String(q.get('onderwerp') || '').trim(), tekst = String(q.get('tekst') || '').trim();
    if (zoek.length < 3 || !ond || !tekst || ond.length > 120 || tekst.length > 3000) return res.status(400).json({ fout: 'los=1 vraagt antw=<woord uit zijn antwoord, 3+ tekens>, onderwerp= (max 120) en tekst= (max 3000)' });
    if (/—|–/.test(ond + tekst)) return res.status(400).json({ fout: 'geen gedachtestreepjes' });
    const ids = (await kv.raw(['LRANGE', 'mlm:' + s + ':antw', '0', '-1']).catch(() => [])) || [], gevonden = [];
    for (const t of [...new Set(ids)]) { const a = await adres(t); if (a && a.antw && String(a.antw.t || '').toLowerCase().includes(zoek)) gevonden.push(a); }
    const masker = m => String(m).replace(/^(.)[^@]*(@.*)$/, '$1***$2');
    if (gevonden.length !== 1) return res.status(400).json({ fout: gevonden.length ? 'meer dan één antwoord past, kies een preciezer woord' : 'geen antwoord met dat woord in deze stroom', aantal: gevonden.length, wie: gevonden.slice(0, 5).map(a => masker(a.m)) });
    const a = gevonden[0], D = await stroom(s);
    if (q.get('droog') === '1') return res.status(200).json({ ok: true, droog: true, aan: masker(a.m), antwoord: String(a.antw.t).slice(0, 160), onderwerp: ond, tekst });
    const z = await verstuurGmail({ aan: a.m, onderwerp: ond, tekst, fromName: D.fromName, metadata: { stroom: s, tok: a.tok, soort: 'los' } });
    if (!z.ok) return res.status(502).json({ ok: false, fout: z.fout });
    a.los = [...(a.los || []), { at: Date.now(), o: ond.slice(0, 80) }].slice(-10); await bewaar(a); await tel(s, 'los');
    return res.status(200).json({ ok: true, aan: masker(a.m), id: z.id });
  }
  if (q.get('inzicht') === '1') { const l = ((await kv.raw(['LRANGE', 'mlm:' + s + ':inzicht', '-60', '-1']).catch(() => [])) || []).map(x => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean).reverse(), T = {};
    for (const x of l) T[x.thema] = (T[x.thema] || 0) + 1; return res.status(200).json({ ok: true, uitleg: 'Wat replies zeggen over de lezers (laatste 60, zonder namen). Gebruik dit voor nieuwe mailvarianten en advertenties.', themas: T, lessen: l }); }
  if (q.get('leer') === '1') { const ids =((await kv.raw(['LRANGE', 'mlm:' + s + ':antw', '-40', '-1']).catch(() => [])) || []), l = []; for (const t of ids) { const a = await adres(t); if (a && a.antw) l.push({ variant: a.v, bak: a.b, soort: a.antw.soort, tekst: a.antw.t }); } return res.status(200).json({ ok: true, antwoorden: l.reverse(), stand: await stand(s) }); }
  return res.status(200).json(await stand(s));
}
