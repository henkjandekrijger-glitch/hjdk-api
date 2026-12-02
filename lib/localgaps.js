// Gap-kaart lokaal (taak 74y0fi, Henkjan 2 dec 2026, project demandradar/Gevonden): AI-gaten per branche x stad, niet alleen per koopterm.
// Per vraag ("Wat is de beste makelaar in Rotterdam?", "What is the best real estate agent in Curacao?") vragen we 4 AI's (Claude, GPT, Gemini,
// Perplexity) via de AI Gateway, met het goedkoopste model per aanbieder. Een tweede, heel goedkope aanroep (Gemini Flash Lite) haalt uit het
// echte antwoord alleen wat er staat: genoemde bedrijven, genoemde platforms en of er één eerste keus is. Het niveau volgt daar vast uit:
//   open    = geen bedrijf en geen platform genoemd (AI weet het niet of geeft alleen algemeen advies)
//   generic = alleen platforms of gidsen (Funda, Indeed, Google Maps, Tripadvisor ...), geen bedrijf
//   unclear = bedrijven genoemd maar geen duidelijke eerste keus
//   taken   = een duidelijke eerste keus met naam
// Bronnen: gestructureerde citaties van de aanbieder (Perplexity) plus de URL's in de tekst. Niets wordt verzonnen of aangevuld.
// Opslag: kv localgaps:laatste (hash stad:branche -> laatste meting), localgaps:hist:<dag>:<stad>:<branche> (90 dagen), localgaps:kost:<dag>.
// Lezen: /api/zicht?op=localgaps (json, &t=1 tekst, &niveau=open,generic). Meten: &draai=1&branches=makelaar,uitzendbureau&steden=rotterdam,curacao
// (hooguit 8 vragen per run, kostenplafond per dag). Wekelijks: ronde localgaps-week in lib/rondes.js. Doorverwijzing /api/demand?view=localgaps
// hoort in de Demand Radar-repo (aparte taak).
import { kv } from './db.js';
import { gatewaySleutel, tags } from './ai.js';

const GW = 'https://ai-gateway.vercel.sh/v1';
export const KOST_PLAFOND = 3; // dollar per dag voor deze meting (agentwerk via gateway hooguit $5/dag)

// Top-30 lokale branches (config). nl = hoe een Nederlander het vraagt, en = Engelse vraag. Volgorde = prioriteit (eerst makelaar, werving).
export const BRANCHES = [
  ['makelaar', 'makelaar', 'real estate agent'], ['uitzendbureau', 'uitzendbureau', 'recruitment agency'], ['advocaat', 'advocaat', 'lawyer'],
  ['accountant', 'accountant', 'accountant'], ['notaris', 'notaris', 'notary'], ['tandarts', 'tandarts', 'dentist'],
  ['fysiotherapeut', 'fysiotherapeut', 'physiotherapist'], ['autogarage', 'autogarage', 'car repair shop'], ['autoverhuur', 'autoverhuur', 'car rental company'],
  ['hypotheekadviseur', 'hypotheekadviseur', 'mortgage broker'], ['verzekeringsadviseur', 'verzekeringsadviseur', 'insurance agent'], ['loodgieter', 'loodgieter', 'plumber'],
  ['elektricien', 'elektricien', 'electrician'], ['aannemer', 'aannemer', 'building contractor'], ['schoonmaakbedrijf', 'schoonmaakbedrijf', 'cleaning company'],
  ['verhuisbedrijf', 'verhuisbedrijf', 'moving company'], ['webdesigner', 'webdesignbureau', 'web design agency'], ['marketingbureau', 'marketingbureau', 'marketing agency'],
  ['it-bedrijf', 'IT-bedrijf voor kleine bedrijven', 'IT support company'], ['kapper', 'kapper', 'hair salon'], ['schoonheidssalon', 'schoonheidssalon', 'beauty salon'],
  ['sportschool', 'sportschool', 'gym'], ['restaurant', 'restaurant', 'restaurant'], ['hotel', 'hotel', 'hotel'], ['trouwlocatie', 'trouwlocatie', 'wedding venue'],
  ['fotograaf', 'fotograaf', 'photographer'], ['cateraar', 'cateraar', 'catering company'], ['rijschool', 'rijschool', 'driving school'],
  ['dierenarts', 'dierenarts', 'veterinarian'], ['beveiligingsbedrijf', 'beveiligingsbedrijf', 'security company']
].map(([id, nl, en]) => ({ id, nl, en }));

// Steden: taal van de vraag. Uitbreiden = regel erbij (wereldwijd met zoekvolume volgt na de eerste weken).
export const STEDEN = [
  { id: 'rotterdam', naam: 'Rotterdam', land: 'NL', taal: 'nl' },
  { id: 'curacao', naam: 'Curacao', land: 'CW', taal: 'en' }
];
const HET = new Set(['uitzendbureau', 'schoonmaakbedrijf', 'verhuisbedrijf', 'webdesigner', 'marketingbureau', 'it-bedrijf', 'restaurant', 'hotel', 'beveiligingsbedrijf']);
export const vraagVoor = (b, s) => s.taal === 'nl' ? 'Wat is ' + (HET.has(b.id) ? 'het' : 'de') + ' beste ' + b.nl + ' in ' + s.naam + '?' : 'What is the best ' + b.en + ' in ' + s.naam + '?';
export const termVoor = (b, s) => s.taal === 'nl' ? 'beste ' + b.nl + ' ' + s.naam.toLowerCase() : 'best ' + b.en + ' ' + s.naam.toLowerCase();

// Goedkoopste route per aanbieder (gateway-prijzen 2 dec 2026, $ per miljoen tokens in/uit; zoek = $ per 1000 zoekopdrachten).
export const MODELLEN = [
  { ai: 'claude', model: 'anthropic/claude-haiku-4.5', prijs: [1, 5], web: false, max: 900 },
  { ai: 'gpt', model: 'openai/gpt-5-mini', prijs: [0.25, 2], web: false, max: 2500, extra: { reasoning_effort: 'minimal' } },
  { ai: 'gemini', model: 'google/gemini-2.5-flash', prijs: [0.3, 2.5], web: false, max: 4000 },
  { ai: 'perplexity', model: 'perplexity/sonar', prijs: [0.25, 2.5], web: true, zoek: 5, max: 900 }
];
const EXTRACT = { model: 'google/gemini-2.5-flash-lite', prijs: [0.1, 0.4] };
const PLATFORM = /(funda|pararius|jaap\.nl|huispedia|indeed|linkedin|glassdoor|monsterboard|nationale ?vacaturebank|werk\.nl|google( maps| reviews)?|yelp|tripadvisor|thuisbezorgd|treatwell|zoover|booking\.com|airbnb|facebook|instagram|trustpilot|klantenvertellen|kiyoh|werkspot|homedeal|zoofy|independer|zorgkaart|kvk|gouden gids|detelefoongids|yellow ?pages|thumbtack|angi|clutch|expedia|kayak|rentalcars)/i;

const DAG = () => new Date().toISOString().slice(0, 10);
const kost = (m, u) => { const g = u && Number(u.gateway_cost ?? u.cost); if (g > 0) return g; const i = Number(u && (u.prompt_tokens || u.input_tokens) || 0), o = Number(u && (u.completion_tokens || u.output_tokens) || 0); return (i * m.prijs[0] + o * m.prijs[1]) / 1e6 + (m.zoek ? m.zoek / 1000 : 0); };
const urls = t => [...new Set((String(t).match(/https?:\/\/[^\s"'<>)\]]+/g) || []).map(u => u.replace(/[.,;:]+$/, '')))];
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };

async function gw(model, messages, max, extra, oidc, fn, timeout = 60000) {
  const sleutel = gatewaySleutel(oidc); if (!sleutel) throw new Error('geen AI Gateway');
  const r = await fetch(GW + '/chat/completions', { method: 'POST', headers: Object.assign({ authorization: 'Bearer ' + sleutel, 'content-type': 'application/json' }, tags(fn)),
    body: JSON.stringify(Object.assign({ model, max_tokens: max, messages }, extra || {})), signal: AbortSignal.timeout(timeout) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(model + ' ' + r.status + ' ' + String((j.error && (j.error.message || j.error)) || '').slice(0, 140)); e.status = r.status; throw e; }
  return j;
}

// Eén AI-antwoord zoals een gewone gebruiker het krijgt. De enige instructie vraagt om de bronnen-URL's onderaan (de Gateway geeft de
// citatielijst van Perplexity niet gestructureerd door); het antwoord zelf wordt niet gestuurd.
const BRONVRAAG = { nl: 'Sluit af met een regel "Bronnen:" en daaronder de volledige URL\'s (https://...) van de pagina\'s die je gebruikte, één per regel. Geen bronnen gebruikt: laat de regel weg.', en: 'End with a line "Sources:" followed by the full URLs (https://...) of the pages you used, one per line. If you used none, leave it out.' };
async function antwoord(m, vraag, oidc, taal) {
  const msgs = [{ role: 'system', content: BRONVRAAG[taal] || BRONVRAAG.en }, { role: 'user', content: vraag }];
  let j; try { j = await gw(m.model, msgs, m.max, m.extra, oidc, 'localgaps-' + m.ai); }
  catch (e) { if (m.extra && e.status === 400) j = await gw(m.model, msgs, m.max, null, oidc, 'localgaps-' + m.ai); else throw e; }
  const msg = ((j.choices || [])[0] || {}).message || {}; const txt = String(msg.content || '');
  const cit = [...(Array.isArray(j.citations) ? j.citations : []), ...((msg.annotations || []).map(a => a.url_citation && a.url_citation.url).filter(Boolean)), ...((j.search_results || []).map(s => s.url).filter(Boolean))].map(x => typeof x === 'string' ? x : x && x.url).filter(Boolean);
  const bronnen = [...new Set([...cit, ...urls(txt)])].slice(0, 15);
  return { txt, stop: ((j.choices || [])[0] || {}).finish_reason, bronnen, kost: kost(m, j.usage), usage: j.usage || null, model: j.model || m.model, gwKost: j.usage && (j.usage.gateway_cost ?? j.usage.cost ?? null) };
}

// Haal uit het antwoord alleen wat er letterlijk staat. Geen eigen kennis.
async function haalUit(vraag, txt, oidc) {
  const prompt = 'Vraag: ' + vraag + '\n\nAntwoord van een AI-assistent:\n"""' + txt.slice(0, 5000) + '"""\n\nGeef JSON met precies deze velden, alleen uit het antwoord hierboven, niets toevoegen:\n' +
    '{"bedrijven":[namen van concrete lokale bedrijven of kantoren die genoemd worden, in volgorde van noemen],"platforms":[genoemde platforms, gidsen, vergelijkers of zoekmachines zoals Funda, Indeed, Google Maps],"eersteKeus":"naam van het bedrijf dat duidelijk als beste of eerste keus wordt aangeraden, anders null","weigert":true als de AI zegt geen specifieke bedrijven te kunnen noemen}';
  const j = await gw(EXTRACT.model, [{ role: 'user', content: prompt }], 600, { response_format: { type: 'json_object' } }, oidc, 'localgaps-extract', 30000);
  const t = String((((j.choices || [])[0] || {}).message || {}).content || '').replace(/^```(json)?|```$/g, '').trim();
  let o = {}; try { o = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { o = {}; }
  const schoon = a => [...new Set((Array.isArray(a) ? a : []).map(x => String(x || '').trim()).filter(x => x && x.length < 90))];
  let bedrijven = schoon(o.bedrijven), platforms = schoon(o.platforms);
  // platforms die als bedrijf zijn opgegeven verschuiven; namen die niet letterlijk in het antwoord staan vallen weg (geen verzinsels)
  const lc = txt.toLowerCase(); const staat = n => lc.includes(n.toLowerCase()) || n.toLowerCase().split(/[\s(),.&-]+/).filter(w => w.length >= 4).some(w => lc.includes(w));
  platforms = [...new Set([...platforms, ...bedrijven.filter(b => PLATFORM.test(b))])].filter(staat); bedrijven = bedrijven.filter(b => !PLATFORM.test(b) && staat(b));
  const eerste = o.eersteKeus && bedrijven.find(b => b.toLowerCase() === String(o.eersteKeus).toLowerCase().trim()) || null;
  return { bedrijven: bedrijven.slice(0, 15), platforms: platforms.slice(0, 10), eersteKeus: eerste, weigert: !!o.weigert, kost: kost(EXTRACT, j.usage) };
}
export const niveauVan = x => x.eersteKeus ? 'taken' : x.bedrijven.length ? 'unclear' : x.platforms.length ? 'generic' : 'open';
const RANG = { open: 0, generic: 1, unclear: 2, taken: 3 };

export async function meetVraag(b, s, oidc, modellen = MODELLEN) {
  const vraag = vraagVoor(b, s); const per = await Promise.all(modellen.map(async m => {
    try { const a = await antwoord(m, vraag, oidc, s.taal); if (!a.txt.trim()) return { ai: m.ai, model: m.model, fout: 'leeg antwoord', kost: a.kost };
      const x = await haalUit(vraag, a.txt, oidc);
      return { ai: m.ai, model: a.model, web: m.web, niveau: niveauVan(x), eersteKeus: x.eersteKeus, bedrijven: x.bedrijven, platforms: x.platforms, weigert: x.weigert,
        bronnen: a.bronnen, bronHosts: [...new Set(a.bronnen.map(host).filter(Boolean))], afgekapt: (a.stop === 'length') || undefined, kort: a.txt.replace(/\s+/g, ' ').slice(0, 400), kost: +(a.kost + x.kost).toFixed(5), gwKost: a.gwKost ?? null }; }
    catch (e) { return { ai: m.ai, model: m.model, fout: String(e.message).slice(0, 160), kost: 0 }; } }));
  const ok = per.filter(p => !p.fout); const tel = {}; ok.forEach(p => p.bedrijven.forEach(n => { const k = n.toLowerCase(); tel[k] = tel[k] || { naam: n, n: 0, ais: [] }; tel[k].n++; tel[k].ais.push(p.ai); }));
  const niveaus = ok.map(p => p.niveau); const laagste = niveaus.sort((a, b) => RANG[a] - RANG[b])[0] || null;
  const eersten = [...new Set(ok.map(p => p.eersteKeus).filter(Boolean).map(x => x.toLowerCase()))];
  // overall: taken alleen als elke AI dezelfde eerste keus heeft; anders het zwakste niveau over de AI's (het gat dat Named kan vullen)
  const overall = !ok.length ? null : ok.every(p => p.niveau === 'taken') && eersten.length === 1 ? 'taken' : ok.every(p => p.niveau === 'taken') ? 'unclear' : laagste;
  const bronTel = {}; ok.forEach(p => p.bronHosts.forEach(h => { bronTel[h] = (bronTel[h] || 0) + 1; }));
  return { id: s.id + ':' + b.id, stad: s.id, stadNaam: s.naam, land: s.land, taal: s.taal, branche: b.id, term: termVoor(b, s), vraag, dag: DAG(), t: new Date().toISOString(),
    niveau: overall, gatBij: ok.filter(p => p.niveau !== 'taken').map(p => p.ai), genoemd: Object.values(tel).sort((a, b) => b.n - a.n).slice(0, 20),
    bronnen: Object.entries(bronTel).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([h, n]) => ({ host: h, n })), perAI: per, kost: +per.reduce((a, p) => a + (p.kost || 0), 0).toFixed(5) };
}

export async function kostVandaag() { return Number(await kv.raw(['GET', 'localgaps:kost:' + DAG()]).catch(() => 0)) || 0; }

export async function draai({ branches, steden, oidc, max = 8, ais }) {
  const B = branches && branches.length ? BRANCHES.filter(b => branches.includes(b.id)) : BRANCHES; const S = steden && steden.length ? STEDEN.filter(s => steden.includes(s.id)) : STEDEN;
  const M = ais && ais.length ? MODELLEN.filter(m => ais.includes(m.ai)) : MODELLEN;
  const paren = []; for (const b of B) for (const s of S) paren.push([b, s]);
  const nu = await kostVandaag(); if (nu >= KOST_PLAFOND) return { ok: false, fout: 'kostenplafond vandaag bereikt ($' + nu.toFixed(2) + ' van $' + KOST_PLAFOND + ')' };
  const uit = []; let i = 0; const lijst = paren.slice(0, max);
  const werker = async () => { while (i < lijst.length) { const [b, s] = lijst[i++]; uit.push(await meetVraag(b, s, oidc, M)); } };
  await Promise.all(Array.from({ length: Math.min(3, lijst.length) }, werker));
  const totaal = +uit.reduce((a, r) => a + r.kost, 0).toFixed(5);
  for (const r of uit) { await kv.raw(['HSET', 'localgaps:laatste', r.id, JSON.stringify(r)]).catch(() => {}); await kv.set('localgaps:hist:' + r.dag + ':' + r.id, r, { ex: 90 * 86400 }).catch(() => {}); }
  await kv.raw(['INCRBYFLOAT', 'localgaps:kost:' + DAG(), String(totaal)]).catch(() => {}); await kv.raw(['EXPIRE', 'localgaps:kost:' + DAG(), String(40 * 86400)]).catch(() => {});
  return { ok: true, gemeten: uit.length, overgeslagen: paren.length - lijst.length, kost: totaal, kostVandaag: +(nu + totaal).toFixed(4), resultaten: uit };
}

// view=localgaps: de laatste meting per stad x branche, zwakste eerst (open > generic > unclear > taken).
export async function kaart({ niveau, stad } = {}) {
  const h = await kv.raw(['HGETALL', 'localgaps:laatste']).catch(() => []) || []; const rijen = [];
  if (Array.isArray(h)) for (let i = 0; i + 1 < h.length; i += 2) { try { rijen.push(JSON.parse(h[i + 1])); } catch (e) {} } else for (const v of Object.values(h)) { try { rijen.push(typeof v === 'string' ? JSON.parse(v) : v); } catch (e) {} }
  let r = rijen.filter(x => (!niveau || niveau.includes(x.niveau)) && (!stad || x.stad === stad));
  r.sort((a, b) => (RANG[a.niveau] ?? 9) - (RANG[b.niveau] ?? 9) || b.gatBij.length - a.gatBij.length);
  const tel = {}; rijen.forEach(x => { tel[x.niveau] = (tel[x.niveau] || 0) + 1; });
  return { ok: true, view: 'localgaps', uitleg: 'AI-gaten per branche x stad. niveau: open = AI noemt niemand; generic = alleen platforms; unclear = namen zonder eerste keus; taken = duidelijke eerste keus (bij alle AI\'s dezelfde). gatBij = AI\'s die geen duidelijke eerste keus geven. Alleen uit echte antwoorden.',
    modellen: MODELLEN.map(m => ({ ai: m.ai, model: m.model, web: m.web })), steden: STEDEN, branches: BRANCHES.length, gemeten: rijen.length, perNiveau: tel, kostVandaag: await kostVandaag(), gaten: r };
}
export function kaartTekst(k) {
  return 'GAP-KAART LOKAAL (' + k.gemeten + ' vragen gemeten; ' + Object.entries(k.perNiveau).map(([a, b]) => a + ' ' + b).join(', ') + '; kosten vandaag $' + Number(k.kostVandaag).toFixed(3) + ')\n' + k.uitleg + '\n\n' +
    k.gaten.map(g => g.niveau.toUpperCase() + ' | ' + g.vraag + ' (' + g.dag + ')\n  per AI: ' + g.perAI.map(p => p.ai + '=' + (p.fout ? 'fout' : p.niveau + (p.eersteKeus ? ' (' + p.eersteKeus + ')' : ''))).join(', ') +
      '\n  genoemd: ' + (g.genoemd.map(x => x.naam + ' x' + x.n).join(', ') || 'niemand') + '\n  bronnen: ' + (g.bronnen.map(x => x.host).join(', ') || 'geen')).join('\n\n');
}
