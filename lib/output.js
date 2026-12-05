import { volgendeVan as volgendeVanH } from './hefboom.js';
import { contractVan, CONTRACT_EIS, besluitGenomen, DAG, binnen24Van, BINNEN24_EIS, meting24Van, METING24_EIS } from './uitkomst.js';
// Output en outcome (Henkjan 26 nov 2026: "Zorg dat dashboard productie bijhoudt op mijn projecten maar een strikte scheiding maakt tussen
// output en outcome . Dus ik kan zien wat over bepaalde periode is gemaakt met intentie outcome te realiseren . Op dashboard zie ik waar ik
// goed of fout zat of kan dat bevragen via dashboard .").
//
// OUTPUT = wat we maakten (een pagina, campagne, boek, mailstroom, functie, ingreep). Elk stuk output heeft een intentie: welk getal van
// het project het moet bewegen, welke kant op, hoeveel, en wanneer we oordelen. Output telt nooit mee als resultaat.
// OUTCOME = het getal zelf: de meting van het project (nu) of het kasboek (opbrengst, kosten per dag). Dat staat los op het dashboard.
// OORDEEL = op de oordeeldatum vergelijkt dit bestand het getal vóór de output met het getal op de oordeeldatum: raak, mis, of geen meting.
// Een ronde of chat mag zelf oordelen (uitkomst), dat gaat voor het automatische oordeel.
//
// Opslag: kv mm:dash:out:<project> (lijst, nieuwste eerst, max 300), mm:dash:nuhist (hash <project>|<dag> = nu van die dag).
// Ook zonder melding telt productie mee: elke uitrol (werklog wie=deploy) die bij een project hoort staat als output "zonder intentie".

export const OUT = 'mm:dash:out:'; const HIST = 'mm:dash:nuhist';
const kort = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const dagUtc = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
const plus = (dag, n) => dagUtc(Date.parse(dag + 'T12:00:00Z') + n * 864e5);
const rond = n => Math.round(n * 100) / 100;
export const METRIEKEN = ['nu', 'opbrengst', 'kosten', 'waarde'];
export const HERHAAL = ['dagelijks', 'wekelijks', 'maandelijks'];
export const VOORSTEL_START_MS = 0; // Henkjan 2 dec 2026 ("Ik wil niet hele tijd klikken wat moet ik doen ?"): een compleet voorstel start meteen na het maken, geen 2 uur wachten
// Mandaat A/B: geld boven de grenzen, mail naar mensen of nieuw publiek blijft altijd Henkjans ja; zo'n voorstel start nooit vanzelf.
export function jaNodigVan(o) {
  if (!o || typeof o !== 'object') return '';
  const r = [];
  if (o.geld === true || o.geldBoven === true) r.push('geld boven je grenzen');
  if (o.mail === true || (Array.isArray(o.facilitair) && o.facilitair.includes('mailmind'))) r.push('mail naar mensen');
  if (o.publiek === true) r.push('nieuw publiek');
  const t = String((o.titel || '') + ' ' + (o.wat || '')).toLowerCase();
  if (!r.includes('mail naar mensen') && /\b(mail(en|ing)?\s+(naar|aan)\b|nieuwsbrief|e-?mail(campagne|reeks|stroom)|koude mail|outreach|mailen)/.test(t)) r.push('mail naar mensen');
  if (!r.includes('nieuw publiek') && /\bnieuwe?\s+(publiek|doelgroep|markt|land)\b/.test(t)) r.push('nieuw publiek');
  if (!r.includes('geld boven je grenzen')) { const m = [...t.matchAll(/\$\s?(\d+(?:[.,]\d+)?)\s*(?:per|\/|a)\s*dag/g)].map(x => Number(x[1].replace(',', '.'))); if (m.some(v => v > 10) || /budget\s+(verhog|omhoog)/.test(t)) r.push('geld boven je grenzen'); }
  return r.join(', ');
}
// Henkjan 2 dec 2026 ("Zorg dat ze echt lerend ... zijn"): één algemene les op elk voorstel plakken is niet leren. Hooguit 2 open voorstellen per project met dezelfde les.
const LES_DUBBEL = 'voorstel: deze les staat al bij 2 andere voorstellen van dit project. Kies per voorstel een les over hetzelfde soort werk (zie uitslagen in vorm=onolessen met andere kernwoorden), of uit kennis van buiten met bron ("van":"extern").';
function lesDubbel(l, les, eigenId) { const k = String(les?.tekst || '').toLowerCase().slice(0, 80); if (!k) return false; return l.filter(x => x.status === 'voorstel' && !x.weg && !x.taak && x.id !== eigenId && String(x.les?.tekst || '').toLowerCase().slice(0, 80) === k).length >= 2; }
// Henkjan 2 dec 2026: "Die les moet dus zwaar gerresearched zijn in de LLMS beschikbaar EN die toetsen we dus met eigen ervaring. na output en bewezen outcome."
// Een les = {tekst, van, onderzoek (wat bekend onderzoek en de kennis van de modellen erover zeggen, met getallen), bronnen (minstens 2 https), k (sleutel voor de eigen toets)}.
export function lesKey(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]+/g, ' ').trim().slice(0, 80); }
function lesVan(x) {
  if (typeof x === 'string') x = { tekst: x }; if (!x || typeof x !== 'object') return null; const tekst = kort(x.tekst, 220); if (tekst.length < 10) return null;
  const bronnen = [...new Set((Array.isArray(x.bronnen) ? x.bronnen : [x.bronnen]).map(b => String(b || '').trim()).filter(b => /^https:\/\/[^\s]+\.[^\s]+/.test(b)).map(b => b.slice(0, 300)))].slice(0, 6);
  const onderzoek = kort(x.onderzoek || '', 700);
  return { tekst, van: kort(x.van || 'geen', 80), ...(onderzoek ? { onderzoek } : {}), ...(bronnen.length ? { bronnen } : {}), k: lesKey(tekst) };
}
export function lesOnderzocht(les) { return !!(les && String(les.onderzoek || '').length >= 60 && (les.bronnen || []).length >= 2); }
// Henkjan 2 dec 2026: "neem totale context die bekend is goed mee . En ook alle andere externe variablen relevant doe dit ook voor IEDERE ONO op hnkjn.me pas voorstel als huidige situatie intern extern heel goed in beeld."
// Een voorstel draagt de situatie: intern (stand, tempo, wat loopt, radar, wat op Henkjan wacht, eerdere uitkomsten) en extern (seizoen, feestdagen, platform, concurrentie, prijzen, doorlooptijden) met bronnen.
function situatieVan(x) {
  if (!x || typeof x !== 'object') return null; const intern = kort(x.intern, 700), extern = kort(x.extern, 700);
  const bronnen = [...new Set((Array.isArray(x.bronnen) ? x.bronnen : [x.bronnen]).map(b => String(b || '').trim()).filter(b => /^https:\/\/[^\s]+\.[^\s]+/.test(b)).map(b => b.slice(0, 300)))].slice(0, 6);
  if (!intern && !extern) return null; return { intern, extern, ...(bronnen.length ? { bronnen } : {}), t: new Date().toISOString() };
}
export function situatieInBeeld(s) { return !!(s && String(s.intern || '').length >= 60 && String(s.extern || '').length >= 60 && (s.bronnen || []).length >= 1); }
// Henkjan 2 dec 2026: "Zorg dat bij iedere ONO altijd facilitair wordt ingezet hier zou dus bij staan via clickmind en campagnes . of ergens anders dat het duidelijk is dat dat wordt ingezet ."
export const FACILITAIR_INZET = Object.freeze({ clickmind: 'Clickmind', campagnes: 'campagnes', mailmind: 'Mailmind', videomind: 'Videomind', distributie: 'distributie', zicht: 'ZICHT', demandradar: 'DemandRadar' });
function facilitairVan(x) { const l = (Array.isArray(x) ? x : String(x || '').split(/[,\s]+/)).map(v => String(v || '').toLowerCase().trim()).filter(v => Object.hasOwn(FACILITAIR_INZET, v)); return [...new Set(l)].slice(0, 7); }
// MAAKT DE VOLGENDE GROTER en STOPT ALS (Henkjan 4 dec 2026: "kunt een ONO zelfs zo maken dat deze altijd het doel heeft de volgende hefboom groter te laten zijn", "Ja")
const VOLGENDE_EIS = 'voorstel: zeg hoe deze actie de volgende op zijn route groter maakt, "volgende":{"soort":"opent|zeker|sneller|goedkoper|doorloop","zin":"<hoe, in één zin>"} (goedkoper: plus "besparing":0.05-0.9; doorloop: plus "keer":1-6). opent = haalt een blokkade weg (zet ook directVrij); zeker = haalt onzekerheid weg waar veel waarde op wacht; sneller = kortere terugkoppeling (vroeg signaal); goedkoper = volgende acties kosten minder werk of minder van Henkjan; doorloop = het effect komt terug zonder nieuw werk. Het wordt gemeten aan de hefboom van de volgende actie op die route. Geef ook "stopAls":"<toestand en datum waarop je stopt>" (vooraf vastgelegd, bv. minder dan 20% van de voorspelling na 3 dagen) en liefst "vroegSignaal":"<wat je na 24 tot 48 uur al ziet>".';
const STOPALS = o => String(o?.stopAls || '').replace(/\s+/g, ' ').trim().slice(0, 200);
const VROEG = o => String(o?.vroegSignaal || '').replace(/\s+/g, ' ').trim().slice(0, 200);
const FACILITAIR_EIS = 'voorstel: zet altijd de facilitaire diensten in (Henkjan 2 dec 2026: "Zorg dat bij iedere ONO altijd facilitair wordt ingezet"). Geef "facilitair":[...] met minstens één van: clickmind (meet elke klik en leert welke pagina, knop of link werkt; elke link en pagina in een actie loopt via Clickmind), campagnes (betaald verkeer binnen de geldgrenzen, altijd via Clickmind), mailmind (alle mail, lerend), videomind (elke video, lerend), distributie (organisch posten op de kanalen via Zernio), zicht (vindbaarheid in Google en AI-assistenten), demandradar (bestaande vraag en zoektermen). Kies wat de outcome het meest helpt.';
const SITUATIE_EIS = 'voorstel: maak eerst de huidige situatie goed in beeld (Henkjan 2 dec 2026: "pas voorstel als huidige situatie intern extern heel goed in beeld"). Geef "situatie":{"intern":"<stand van het doel met meetdatum, tempo, wat al loopt of gestart is en wat dat voorspelt, open blokkades en lekken uit de radar, wat op Henkjan wacht, eerdere uitkomsten op deze route; minstens 60 tekens>","extern":"<wat buiten ons speelt en ertoe doet in de meetperiode: seizoen en feestdagen, platformregels of -wijzigingen, concurrentie, prijzen, vraag en trends, doorlooptijden zoals beoordeling of levering; minstens 60 tekens>","bronnen":["<minstens 1 https-link die je echt las>"]}. Lees de stand op vorm=bij&project=<id> en de radar op vorm=radar&project=<id>.';
const LES_ONDERZOEK = 'voorstel: de les moet onderzocht zijn. Geef in "les" ook "onderzoek" (wat onderzoek, vakliteratuur en de kennis van de modellen erover zeggen, met getallen en hoe zeker; minstens 60 tekens) en "bronnen" (minstens 2 https-links die je echt las). Eigen data alleen is niet genoeg; geen eigen data is geen reden om het weg te laten.';

// Voorstellen die aan de beurt zijn (begin voorbij) worden een taak voor de uitvoerders, zonder dat er een ronde of Henkjan nodig is.
// Draait bij elk dashboardbezoek en elke pak van een oppakker (vulRooster), en meteen bij Start nu.
// Alle projecten met acties. SCAN met MATCH stopte na 20 rondes van 500 sleutels en vond in een volle database de meeste projecten niet,
// waardoor voorstellen met "start nu vanzelf" niet startten (Henkjan 3 dec 2026: "Als ik op start klik gebeurt er niets"). Nu: de projectlijst plus een index.
export async function outKeys(kv) {
  const ids = new Set();
  try { const D = await import('./dashboard.js'); for (const p of D.PROJECTEN || []) if (p?.id) ids.add(String(p.id)); } catch {}
  // eens per dag de index volledig aanvullen (ook projecten die alleen via zet bestaan, zoals aisentme, henri, administratie)
  if (await kv.raw(['SET', OUT + 'idxscan:' + new Date().toISOString().slice(0, 10), '1', 'NX', 'EX', '90000']).catch(() => null)) {
    let cur = '0', n = 0; const gevonden = [];
    do { const r = await kv.raw(['SCAN', cur, 'MATCH', OUT + '*', 'COUNT', '5000']).catch(() => null); if (!r) break; cur = String(r[0]); for (const k of r[1] || []) { const id = String(k).slice(OUT.length); if (/^[a-z0-9-]{2,40}$/.test(id) && id !== 'idx') gevonden.push(id); } n++; } while (cur !== '0' && n < 400);
    if (gevonden.length) await kv.raw(['SADD', OUT + 'idx', ...gevonden]).catch(() => null);
  }
  const m = await kv.raw(['SMEMBERS', OUT + 'idx']).catch(() => null); for (const x of (Array.isArray(m) ? m : [])) if (x) ids.add(String(x));
  return [...ids].filter(id => /^[a-z0-9-]{2,40}$/.test(id)).map(id => OUT + id);
}
// Henkjan 3 dec 2026: "iedere nieuwe ONO moet profiteren van geleerde van alle ono s". Bij het maken krijgt elk voorstel vast mee
// waarop het bouwt: de passende lessen en gemeten raak/mis uit ALLE projecten en waar vergelijkbare acties vastliepen (lib/bezig.js).
// De starttaak geeft dit door aan de uitvoerder; op hnkjn.me staat het bij de actie (Bouwt op n lessen uit m projecten).
export async function bouwtOpVan(kv, project, o) {
  const [L, B] = await Promise.all([import('./ono-leren.js'), import('./bezig.js')]);
  const tekst = [o.titel, o.wat, o.intentie].filter(Boolean).join(' ').slice(0, 1200);
  const [r, st] = await Promise.all([L.leesOnOLessen(kv, { project, onderwerp: tekst }).catch(() => null), kv.get(B.UITVOERLESSEN).catch(() => null)]);
  const lessen = (r?.lessen || []).map(x => ({ project: x.bronproject, les: kort(x.les, 220), uitkomst: x.uitkomst || 'onbekend' }));
  const uitslagen = (r?.uitslagen || []).slice(0, 4).map(x => ({ project: x.bronproject, output: x.output, uitslag: x.uitslag, wat: kort(x.wat, 140), ...(x.toegepasteLes ? { les: kort(x.toegepasteLes, 160), lesToets: x.lesToets } : {}) }));
  const uitvoering = B.uitvoerRisico(st, tekst);
  const projecten = [...new Set(lessen.concat(uitslagen).map(x => x.project).filter(Boolean))];
  return { t: new Date().toISOString(), lessen, uitslagen, uitvoering, projecten };
}
function bouwtOpTekst(b) {
  if (!b) return '';
  const r = [];
  for (const x of b.lessen || []) r.push('les (' + x.project + ', ' + x.uitkomst + '): ' + x.les);
  for (const x of b.uitslagen || []) r.push('gemeten ' + x.uitslag + ' (' + x.project + '/' + x.output + '): ' + x.wat + (x.les ? ' met les "' + x.les + '" ' + x.lesToets : ''));
  for (const x of b.uitvoering || []) r.push('vastgelopen bij ' + x.n + ' acties: ' + x.wat + '. ' + x.regel);
  return r.length ? ' Geleerd van alle acties (gebruik dit, en meld bij klaar welke les je toepaste en of hij klopte): ' + r.join(' | ').slice(0, 1400) + '.' : '';
}

// STARTPROEF (Henkjan 4 dec 2026: "Ik wil die max hefbomen in werking zien"): waarom de hoogste acties van de rij niet vanzelf starten
export async function startProef(kv, { n = 12, nu = Date.now() } = {}) {
  const H = await import('./hefboom.js'), T = await import('./taken.js'), rij = (await kv.get(H.RIJ).catch(() => null)) || { rij: [] }, gepauzeerd = await T.leesPauze(kv), uit = [];
  for (const [k, r] of (rij.rij || []).slice(0, n).entries()) {
    const l = (await kv.get(OUT + r.project).catch(() => null)) || [], it = l.find(x => 'output:' + x.id === r.ref);
    const reden = !it ? 'niet gevonden' : it.status !== 'voorstel' ? 'status ' + it.status : it.taak ? 'al gestart (taak ' + it.taak + ')' : it.weg || it.afgedaan || it.opgeruimd ? 'weggehaald of opgeruimd' : it.pauze ? 'op pauze' : gepauzeerd[r.project] ? 'project op pauze' : (it.jaNodig ?? jaNodigVan(it)) ? 'wacht op Henkjans Start: ' + (it.jaNodig || jaNodigVan(it)) : r.stopt ? 'route 2 keer ver onder voorspelling' : !lesOnderzocht(it.les) ? 'les zonder onderzoek en 2 bronnen' : !it.werkMinuten ? 'geen werktijd' : !situatieInBeeld(it.situatie) ? 'situatie niet in beeld' : !(it.facilitair || []).length ? 'geen facilitaire dienst' : (it.herhaal && Date.parse(it.begin || 0) > nu) ? 'herhaling wacht op begin' : 'startklaar';
    uit.push({ plek: k + 1, project: r.project, ref: r.ref, titel: (it?.titel || r.titel || '').slice(0, 90), reden });
  }
  return { ok: true, lopend: rij.lopend ?? null, max: H.MAX_TEGELIJK, rijVan: rij.t || '', items: uit };
}
export async function startVoorstellen(kv, { project = '', id = '', wie = 'hnkjn.me', nu = Date.now(), auto = false, herstart = '' } = {}) {
  const doorHenkjan = !!id && !auto && !herstart; // herstart: de vorige taak viel stil (lib/bezig.js); start opnieuw met dezelfde eisen als toen hij al liep // auto: meteen na het maken door de uitvoerder, met dezelfde eisen als vanzelf starten
  const gestart = [], fouten = [], keys = [];
  if (project) keys.push(OUT + project);
  else keys.push(...(await outKeys(kv)));
  const T = await import('./taken.js'), gepauzeerd = await T.leesPauze(kv);
  const open = (!doorHenkjan && !herstart) ? await T.focusOpen(kv, nu).catch(() => ({})) : {}; // RUST (Henkjan 4 dec 2026): vanzelf starten alleen als het project minder dan 3 open taken heeft
  // HEFBOOMMOTOR (Henkjan 4 dec 2026, koos "Top 5 over alles"): vanzelf starten gaat in volgorde van de ketting-hefboom over alle projecten,
  // en alleen zolang er minder dan MAX_TEGELIJK acties lopen; een route die 2 keer ruim mis zat, start niet vanzelf (lib/hefboom.js)
  const H = await import('./hefboom.js'), auto0 = !doorHenkjan && !herstart, rijK = auto0 ? await kv.get(H.RIJ).catch(() => null) : null;
  const plek = new Map((rijK?.rij || []).map((x, n) => [x.project + '|' + x.ref, { n, stopt: x.stopt, verkent: !!x.verkent }]));
  const verkentLopend = (rijK?.rij || []).filter(x => x.lopend && x.verkent).length, verkenPlekken = Math.max(1, Math.min(2, Number(rijK?.verkenPlekken) || 1));
  let lopend = Number(rijK?.lopend) || 0;
  const lijsten = [], kandidaten = [];
  for (const k of keys) {
    const pid = String(k).slice(OUT.length); if (gepauzeerd[pid] && !doorHenkjan) continue; // project op pauze: alleen zijn eigen Start
    const l = (await kv.get(k).catch(() => null)) || []; const lijst = { k, l, veranderd: false }; lijsten.push(lijst);
    for (const it of l) {
      if (it.status !== 'voorstel' || it.taak || it.weg || it.afgedaan || it.opgeruimd || it.pauze || (id && it.id !== id)) continue; // opgeruimd door de nacht: start niet tot Terugzetten
      if (!doorHenkjan && !herstart && it.herhaal && Date.parse(it.begin || 0) > nu) continue; // alleen een herhaling wacht op zijn volgende begin; een gewoon voorstel start meteen
      if (!doorHenkjan && !herstart && (it.jaNodig ?? jaNodigVan(it))) continue; // geld boven de grenzen, mail naar mensen of nieuw publiek: alleen met Henkjans Start
      // Henkjan 4 dec 2026: "Ik wil die max hefbomen in werking zien": de top 5 van de rij start ook als het project vol zit met lager werk; de focusronde zet dat lagere werk dan op de plank
      // vanzelf starten (auto0) kijkt niet meer naar een vol project: de hoogste startbare acties krijgen de 5 plekken en de focusronde zet lager werk op de plank
      if (!doorHenkjan && !herstart && !auto0 && (open[pid] || 0) >= T.FOCUS_MAX) continue; // project zit vol: blijft voorstel tot er plek is
      if (!doorHenkjan && !herstart && (!lesOnderzocht(it.les) || !it.werkMinuten || !situatieInBeeld(it.situatie) || !(it.facilitair || []).length)) continue; // zonder les en hefboom geen automatische start: eerst herzien (Henkjan 2 dec 2026: "echt lerend ... juiste prio based on leverage")
      const pl = plek.get(pid + '|output:' + it.id); if (auto0 && pl?.stopt) continue; // route 2 keer ruim mis: alleen met Henkjans ja
      if (auto0) { kandidaten.push({ lijst, pid, it, n: pl ? pl.n : 1e6, verkent: !!pl?.verkent }); continue; }
      await startEen(lijst, pid, it);
    }
  }
  kandidaten.sort((a, b) => a.n - b.n);
  // VERKENNEN (terugblik, Henkjan 4 dec 2026 "Bouw nu"): 1 van de 5 plekken blijft voor een route met minder dan 3 metingen, zodat we betere wegen blijven vinden (Thompson-achtig).
  // Klopt de volgorde niet (rangtoets, 5 dec 2026), dan zijn het er 2: de rij voorspelt dan slecht en verkennen levert meer op.
  const vrij0 = H.MAX_TEGELIJK - lopend, isV = c => c.verkent && c.n < 1e6;
  if (auto0 && vrij0 > 0) {
    const m = Math.max(0, verkenPlekken - verkentLopend - kandidaten.slice(0, vrij0).filter(isV).length), verplaats = [];
    for (let n = vrij0; n < kandidaten.length && verplaats.length < m; n++) if (isV(kandidaten[n])) verplaats.push(kandidaten[n]);
    if (verplaats.length) { for (const c of verplaats) kandidaten.splice(kandidaten.indexOf(c), 1); const vast = kandidaten.slice(0, vrij0), boven = kandidaten.slice(vrij0), eruit = []; for (let n = vast.length - 1; n >= 0 && eruit.length < verplaats.length; n--) if (!isV(vast[n])) eruit.unshift(...vast.splice(n, 1)); kandidaten.splice(0, kandidaten.length, ...vast, ...verplaats, ...eruit, ...boven); }
  }
  let ruil = false;
  for (const c of kandidaten) { if (lopend >= H.MAX_TEGELIJK) break; if (c.n >= 1e6 && (open[c.pid] || 0) >= T.FOCUS_MAX) continue; /* niet in de rij: geen voorrang */ if (await startEen(c.lijst, c.pid, c.it)) { lopend++; if ((open[c.pid] || 0) >= T.FOCUS_MAX) ruil = true; open[c.pid] = (open[c.pid] || 0) + 1; } }
  if (ruil) await T.focusRonde(kv, nu).catch(() => null);
  for (const x of lijsten) if (x.veranderd) await kv.set(x.k, x.l);
  return { ok: true, gestart, fouten, lopend, max: H.MAX_TEGELIJK };
  async function startEen(lijst, pid, it) {
      const r = await T.zetTaken(kv, { taak: { tekst: 'Voer OnO uit (voorstel gestart' + (herstart ? ', opnieuw: de vorige taak ' + herstart + ' viel stil of is weg. Controleer EERST of de actie al gedaan is (de pagina of het kanaal zelf, het werklog, de link): zo ja, meld alleen geleverd met de link en stop; zo nee, lees wat de vorige taak deed (vorm=opdrachtstatus&ids=' + herstart + ') en doe alleen wat ontbreekt' : doorHenkjan ? ' door Henkjan met Start nu' : auto ? ', meteen na het maken' : ', startmoment bereikt') + '): ' + it.wat + ' Output-id ' + it.id + ' (output:' + it.id + '), project ' + pid + '. Toegepaste les: ' + (it.les?.tekst || 'geen') + '. Zet in (facilitair, Henkjan 2 dec 2026: "bij iedere ONO altijd facilitair"): ' + ((it.facilitair || []).map(f => FACILITAIR_INZET[f]).join(', ') || 'Clickmind') + '; laat elke link en pagina via Clickmind meten, en meld wat elke dienst deed.' + (it.situatie ? ' Situatie bij het voorstel, intern: ' + kort(it.situatie.intern, 300) + ' Extern: ' + kort(it.situatie.extern, 300) + '. Klopt die niet meer, stel de voorspelling eerst bij.' : '') + bouwtOpTekst(it.bouwtOp) + ' Meld bij start {"project":"' + pid + '","output":{"id":"' + it.id + '","bezig":true}} en bij levering {"project":"' + pid + '","output":{"id":"' + it.id + '","geleverd":true,"link":"https://..."}}. Valt het buiten mandaat (geld boven de grenzen, mail naar mensen, nieuw publiek): niet doen, maar een vraag in Wacht op jou met pills.', project: pid, ...(doorHenkjan ? { van: 'henkjan' } : {}) } }, wie, nu, { snel: true }).catch(e => ({ ok: false, fout: String(e?.message || e) }));
      if (r?.taak) { it.taak = r.taak; it.gestart = new Date(nu).toISOString(); if (doorHenkjan) it.jaVanHenkjan = it.gestart; /* Henkjan 5 dec 2026: na zijn ja volgt de kaart de stappen tot de meting */ lijst.veranderd = true; gestart.push({ project: pid, id: it.id, taak: r.taak }); open[pid] = (open[pid] || 0) + 1; return true; }
      fouten.push({ project: pid, id: it.id, fout: kort(r?.fout || 'geen taak gemaakt', 200) }); return false;
  }
}

// Henkjan 3 dec 2026 ("Als ik dez aanklik dan even weg en daarna weer terug echt totaal onduidelijk wat er gebeurt"): Start van Henkjan doet altijd iets
// zichtbaars en eerlijks. Loopt er al een open taak: zeg dat met sinds wanneer. Is de vorige taak dicht of weg: opnieuw starten. Een opruiming,
// een eerdere Nee of een pauze heft zijn Start op. Lukt het niet: ok:false met de reden in gewone taal, nooit "Staat al aan." zonder dat er iets loopt.
const OPEN_TAAK = ['wacht', 'bezig', 'jij'];
function uurC(t) { const d = Date.parse(t || ''); return d ? new Date(d).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Curacao' }) : ''; }
export async function startDoorHenkjan(kv, project, id, nu = Date.now()) {
  const l = (await kv.get(OUT + project).catch(() => null)) || [], it = l.find(x => x.id === id);
  if (!it) return { ok: false, fout: 'Deze actie bestaat niet meer. Ververs de pagina.' };
  if (it.afgedaan) return { ok: false, fout: 'Deze actie is al afgerond: ' + kort(it.afgedaan.reden, 140) };
  if (it.geleverd || ['geregistreerd', 'klaar'].includes(it.status)) return { ok: false, fout: 'Deze actie is al geleverd' + (it.link ? ': ' + it.link : '') + '.' };
  if (it.taak) {
    let t = null; try { const r = await kv.raw(['HGET', 'mm:dash:taken', it.taak]); t = typeof r === 'string' ? JSON.parse(r) : r; } catch {}
    if (t && OPEN_TAAK.includes(t.status)) return { ok: true, project, output: it.id, loopt: true, taak: t.id, bericht: t.status === 'bezig' ? 'Loopt al: ' + (t.door || 'een uitvoerder') + ' werkt eraan sinds ' + (uurC(t.pakT || t.t) || 'eerder') + '.' : t.status === 'jij' ? 'Loopt al en wacht op jou: kijk onder Ligt stil.' : 'Loopt al: staat sinds ' + (uurC(t.t) || 'eerder') + ' klaar voor een uitvoerder.' };
    it.vorigeTaak = it.taak; it.taak = null; delete it.gestart; delete it.bezig; // de vorige taak is dicht of weg: Henkjans Start begint opnieuw
  }
  const opgeheven = [];
  if (it.opgeruimd) { opgeheven.push('opgeruimd'); delete it.opgeruimd; }
  if (it.weg) { opgeheven.push('weggehaald'); delete it.weg; }
  if (it.pauze) { opgeheven.push('gepauzeerd'); delete it.pauze; }
  if (it.taakGestopt) delete it.taakGestopt;
  if (it.status !== 'voorstel') it.status = 'voorstel';
  it.begin = new Date(nu).toISOString(); await kv.set(OUT + project, l);
  const s = await startVoorstellen(kv, { project, id: it.id, wie: 'Henkjan', nu });
  if (s.gestart.length) return { ok: true, project, output: it.id, gestart: true, taak: s.gestart[0].taak, opgeheven, bericht: 'Gestart. Staat onder Bezig: een uitvoerder pakt het binnen een paar minuten op.' };
  return { ok: false, fout: 'Starten lukte niet: ' + (s.fouten?.[0]?.fout || 'er kon geen taak gemaakt worden') + '. Probeer het zo opnieuw.' };
}

// Toon de noemer: twee geslaagde technische ingrepen zijn geen organisatiebrede trefkans van 100%.
export function resultaatZin(o) {
  const t = o?.tot || {}, n = (t.raak || 0) + (t.mis || 0);
  return n + ' van ' + (t.gemaakt || 0) + ' beoordeeld; ' + (t.raak || 0) + ' raak en ' + (t.mis || 0) + ' mis';
}

// Meld een stuk output met intentie. o = {wat, intentie, metriek ('nu'|'opbrengst'|'kosten'|'waarde'), richting ('omhoog'|'omlaag'),
// drempel (getal in de eenheid van de metriek, standaard 0), verwacht (tekst), oordeel (JJJJ-MM-DD, standaard over 7 dagen), dag, link}
// Open taken die bij dit item horen dichtzetten (afgerond na Henkjans reactie). Geeft het aantal terug.
async function sluitTakenVan(kv, project, it, reden) {
  const raw = await kv.raw(['HGETALL', 'mm:dash:taken']).catch(() => []), a = Array.isArray(raw) ? raw : Object.entries(raw || {}).flat(); let n = 0; const nu = new Date().toISOString();
  for (let i = 0; i + 1 < a.length; i += 2) { let t; try { t = typeof a[i + 1] === 'string' ? JSON.parse(a[i + 1]) : a[i + 1]; } catch { continue; }
    if (!t || t.project !== project || !['wacht', 'bezig', 'jij'].includes(t.status)) continue;
    if (t.id === it.taak || t.ref === 'output:' + it.id || String(t.tekst || '').includes('output:' + it.id) || String(t.tekst || '').includes('Output-id ' + it.id)) { Object.assign(t, { was: t.status, status: 'klaar', klaarT: nu, resultaat: kort(reden, 300), gesloten: true }); await kv.raw(['HSET', 'mm:dash:taken', t.id, JSON.stringify(t)]); n++; } }
  return n;
}
// Henkjan 2 dec 2026: reageren op een item via de chat. besluit: afronden | aanpassen | start | verwijderen | notitie. Er start geen nieuw werk; alleen dit item verandert.
export async function reageerOpActie(kv, project, id, { besluit = 'aanpassen', tekst = '' } = {}, nu = Date.now()) {
  const l = (await kv.get(OUT + project).catch(() => null)) || [], it = l.find(x => x.id === id); if (!it) return { ok: false, fout: 'Die actie bestaat niet meer.' };
  const titel = kort(it.titel || it.wat, 100), t = kort(tekst, 600), nuIso = new Date(nu).toISOString();
  if (besluit === 'afronden') { const u = await zetOutput(kv, project, { id, afgerond: t || 'Afgerond na jouw reactie' }, 'Henkjan'); return u.ok ? { ok: true, status: 'Afgerond: ' + (t || 'na jouw reactie') } : u; }
  if (besluit === 'start') { if (it.status !== 'voorstel') return { ok: true, status: 'Loopt al' }; const u = await zetOutput(kv, project, { id, start: true }, 'Henkjan'); return u.ok ? { ok: true, status: 'Bezig · de uitvoerder pakt het binnen een minuut op' } : u; }
  if (besluit === 'notitie') { it.reactie = { t: nuIso, tekst: t, status: 'genoteerd' }; await kv.set(OUT + project, l); return { ok: true, status: 'Genoteerd' }; }
  const T = await import('./taken.js'), stand = await T.leesTaken(kv, nu), open = stand.taken.find(x => ['wacht', 'bezig', 'jij'].includes(x.status) && (x.id === it.taak || x.ref === 'output:' + id));
  if (besluit === 'verwijderen') {
    it.weg = nuIso; it.afgedaan = { t: nuIso, reden: t || 'Verwijderd op jouw vraag', door: 'Henkjan' }; await kv.set(OUT + project, l);
    const draaide = !!(it.taak || it.gestart || it.bezig); const n = await sluitTakenVan(kv, project, it, 'Verwijderd op Henkjans vraag');
    if (draaide) await T.zetTaken(kv, { taak: { tekst: 'Henkjan verwijderde de actie "' + titel + '" (project ' + project + ', output ' + id + ') via de chat: ' + (t || 'weg') + '. Stop alles wat eraan hangt (campagne of advertentie pauzeren, mailstroom of ronde stoppen, vervolgwerk weg). Start niets nieuws. Meld per onderdeel wat gestopt is.', project, zwaarte: 'licht', ref: 'output:' + id } }, 'Henkjan', nu).catch(() => null);
    return { ok: true, status: 'Verwijderd' + (n ? ' · ' + n + ' gekoppelde taak dicht' : '') + (draaide ? ' · wat eraan hing wordt gestopt' : '') };
  }
  // aanpassen: de reactie gaat naar de uitvoerder van DIT item; bestaat die niet, dan één kleine taak die alleen dit item bijwerkt
  it.reactie = { t: nuIso, tekst: t, status: 'wordt verwerkt' };
  if (open) { open.aanwijzingen = (open.aanwijzingen || []).concat([{ t: nuIso, tekst: 'Reactie van Henkjan op deze actie: ' + t }]).slice(-20); await kv.raw(['HSET', 'mm:dash:taken', open.id, JSON.stringify(open)]); it.reactie.taak = open.id; await kv.set(OUT + project, l); return { ok: true, status: 'Jouw reactie is doorgegeven aan wie hier al aan werkt' }; }
  const r = await T.zetTaken(kv, { taak: { tekst: 'REACTIE VAN HENKJAN OP DE ACTIE "' + titel + '" (project ' + project + ', output-id ' + id + '): "' + t + '". Pas ALLEEN deze actie aan: werk wat, voorspelling, les of status bij met zet output {"id":"' + id + '",...}, of rond hem af met {"id":"' + id + '","afgerond":"<reden>"} als hij niet meer nodig is. Maak GEEN nieuwe actie, geen plan en geen voorspelling voor iets anders. Meld klaar met in één zin de nieuwe stand van deze actie.', project, zwaarte: 'licht', ref: 'output:' + id } }, 'Henkjan', nu);
  if (r?.taak) { it.reactie.taak = r.taak; try { const E = await import('./executive.js'); if (E.ghDispatch) await E.ghDispatch(r.taak, project, 'sonnet'); } catch {} }
  await kv.set(OUT + project, l); return { ok: true, status: 'Jouw reactie wordt verwerkt in deze actie' };
}
export async function zetOutput(kv, project, o, wie = '') {
  // Henkjan 2 dec 2026 (OnO-fases Voorstel · Gestart · Bezig · Geleverd · Gemeten · Geleerd): een bestaand stuk bijwerken met {"id","geleverd":true,"link"} of {"id","herhaal"}.
  if (o && typeof o === 'object' && /^[a-z0-9]{4,16}$/.test(String(o.id || ''))) {
    const l = (await kv.get(OUT + project).catch(() => null)) || [], it = l.find(x => x.id === o.id);
    if (!it) return { ok: false, fout: 'output ' + o.id + ' niet gevonden in ' + project };
    if (o.geleverd === true) { it.status = 'geregistreerd'; it.geleverd = new Date().toISOString(); }
    if (o.bezig === true && it.status === 'voorstel') it.bezig = new Date().toISOString();
    if (/^https:\/\//.test(String(o.link || ''))) it.link = kort(o.link, 300);
    if (o.herhaal !== undefined) it.herhaal = HERHAAL.includes(o.herhaal) ? o.herhaal : '';
    if (Number(o.werkMinuten) > 0) it.werkMinuten = Math.round(Number(o.werkMinuten));
    if (volgendeVanH(o.volgende)) it.volgende = volgendeVanH(o.volgende); if (STOPALS(o).length >= 10) it.stopAls = STOPALS(o); if (VROEG(o)) it.vroegSignaal = VROEG(o); if (contractVan(o)) it.contract = contractVan(o); if (binnen24Van(o) && !it.gestart) it.binnen24 = binnen24Van(o); // aanvullen mag altijd; de 24-uursvoorspelling alleen vóór de start
    // Henkjan 2 dec 2026 ("Maak de rest vd onos 10 x beter dan nu met research buiten en binnen kadoly"): een herziene versie vervangt titel, werk, intentie en verwachting; de oude tekst blijft in vorig
    if (kort(o.wat, 1500) || kort(o.titel, 100) || kort(o.intentie, 400) || kort(o.verwacht, 200)) { it.vorig = (it.vorig || []).concat([{ t: new Date().toISOString(), titel: it.titel, wat: it.wat, intentie: it.intentie, verwacht: it.verwacht }]).slice(-5);
      if (kort(o.titel, 100)) it.titel = kort(o.titel, 100); if (kort(o.wat, 1500)) it.wat = kort(o.wat, 1500); if (kort(o.intentie, 400)) it.intentie = kort(o.intentie, 400); if (kort(o.verwacht, 200)) it.verwacht = kort(o.verwacht, 200); }
    const les = lesVan(o.les && typeof o.les === 'object' && it.les && !o.les.tekst ? { ...it.les, ...o.les } : (o.les && typeof o.les === 'object' && it.les && lesKey(o.les.tekst) === it.les.k ? { onderzoek: it.les.onderzoek, bronnen: it.les.bronnen, ...o.les } : o.les)); if (les) { if (lesDubbel(l, les, it.id)) return { ok: false, fout: LES_DUBBEL }; it.les = les; }
    if (o.facilitair !== undefined) { const fa = facilitairVan(o.facilitair); if (fa.length) it.facilitair = fa; }
    { const si = situatieVan(o.situatie && typeof o.situatie === 'object' && it.situatie ? { ...it.situatie, ...o.situatie } : o.situatie); if (si) it.situatie = si; }
    // Henkjan 2 dec 2026 ("ONZIN ONO start vanzelf op 1 februarri ??", een kerstpagina die pas na de meting zou starten): een start na de meetdatum wordt geweigerd
    if (o.begin && it.status === 'voorstel' && !it.taak && !isNaN(Date.parse(o.begin))) { if (/^\d{4}-\d{2}-\d{2}$/.test(String(it.oordeel || '')) && Date.parse(o.begin) > Date.parse(it.oordeel + 'T23:59:59Z')) return { ok: false, fout: 'begin ligt na de meetdatum (' + it.oordeel + '): een actie die pas na zijn meting start levert niets op. Start eerder, of verschuif ook de meetdatum met een nieuwe voorspelling (outputregie voorspel).' }; it.begin = new Date(Date.parse(o.begin)).toISOString(); }
    // Henkjan 2 dec 2026: "als ik reageer op iets dan moet dat item reageren met nieuwe status . En niet iets nieuws starten": afronden of een reactie hoort bij DIT item
    // Henkjan 3 dec 2026 ("Vergeet alles even rond associates. We focussen eerst even op advertising nu"): een actie kan even op pauze. Weg uit alle lijsten
    // en uit de uitvoering (gekoppelde taken dicht, start niet vanzelf, wordt niet opnieuw gestart); met pauze:false komt hij terug zoals hij was.
    if (o.pauze !== undefined) { if (o.pauze) { it.pauze = { t: new Date().toISOString(), reden: kort(typeof o.pauze === 'string' ? o.pauze : 'Gepauzeerd', 300), door: kort(wie, 40) }; await kv.set(OUT + project, l); const n = await sluitTakenVan(kv, project, it, 'Gepauzeerd: ' + it.pauze.reden); return { ok: true, project, output: it.id, pauze: true, gesloten: n }; } delete it.pauze; if (it.taak) it.taak = null; await kv.set(OUT + project, l); return { ok: true, project, output: it.id, pauze: false }; }
    // DE 24-UURSMETING (Henkjan 5 dec 2026: "Elke nieuwe actie levert binnen 24 uur een meting op", lib/uitkomst.js): eenmalig, nooit overschreven, vaak samen met het besluit
    if (o.meting24 != null) {
      const m = meting24Van(o.meting24); if (!m) return { ok: false, fout: METING24_EIS };
      if (!(it.taak || it.gestart || it.status === 'geregistreerd')) return { ok: false, fout: 'meting24: deze actie is nog niet gestart' };
      if (!it.meting24) it.meting24 = { ...m, t: new Date().toISOString(), door: kort(wie, 40) };
      else if (o.besluit == null) return { ok: true, project, output: it.id, bestaand: true, meting24: it.meting24 }; // een meting wordt nooit overschreven
      if (o.besluit == null) { await kv.set(OUT + project, l); return { ok: true, project, output: it.id, meting24: it.meting24 }; }
    }
    // 24-UURSKLOK (Henkjan 4 dec 2026: "Ik vind 48 uur lang . 24 doen . Klok is wel heel slim", lib/uitkomst.js): houden, bijstellen of stoppen
    if (o.besluit != null) {
      const b = o.besluit || {}, keuze = String(b.keuze || ''), reden = kort(b.reden, 300);
      if (!['houden', 'bijstellen', 'stoppen'].includes(keuze) || reden.length < 10) return { ok: false, fout: 'besluit: {"keuze":"houden|bijstellen|stoppen","reden":"<het getal uit het vroege signaal, met bron>"}' };
      if (!(it.taak || it.gestart || it.status === 'geregistreerd')) return { ok: false, fout: 'besluit: deze actie is nog niet gestart' };
      const nuIso = new Date().toISOString(); it.besluiten = [...(it.besluiten || []), { t: nuIso, keuze, reden, door: kort(wie, 40) }].slice(-30);
      let n = 0; if (keuze === 'stoppen') { it.afgedaan = { t: nuIso, reden: 'Gestopt na het 24-uursbesluit: ' + reden, door: kort(wie, 40) }; }
      await kv.set(OUT + project, l); if (keuze === 'stoppen') n = await sluitTakenVan(kv, project, it, 'Gestopt na het 24-uursbesluit: ' + reden);
      await besluitGenomen(kv, project, it.id, keuze).catch(() => null);
      return { ok: true, project, output: it.id, besluit: keuze, ...(keuze === 'stoppen' ? { gesloten: n } : { volgendeBesluit: new Date(Date.parse(nuIso) + DAG).toISOString() }) };
    }
    if (kort(o.afgerond, 300)) { it.afgedaan = { t: new Date().toISOString(), reden: kort(o.afgerond, 300), door: kort(wie, 40) }; await kv.set(OUT + project, l); const n = await sluitTakenVan(kv, project, it, 'Afgerond: ' + it.afgedaan.reden); return { ok: true, project, output: it.id, afgerond: true, gesloten: n }; }
    if (kort(o.reactie, 600)) it.reactie = { t: new Date().toISOString(), tekst: kort(o.reactie, 600), status: kort(o.reactieStatus, 160) || 'genoteerd' };
    if (o.start === true && it.status === 'voorstel') { it.begin = new Date().toISOString(); await kv.set(OUT + project, l); const s = await startVoorstellen(kv, { project, id: it.id, wie: wie || 'Henkjan' }); return { ok: true, project, output: it.id, gestart: s.gestart.length > 0, taak: s.gestart[0]?.taak || it.taak || null }; }
    await kv.set(OUT + project, l); return { ok: true, project, output: it.id, bijgewerkt: true };
  }
  if (!o || typeof o !== 'object' || !kort(o.wat, 1500)) return { ok: false, fout: 'output: {"wat":"...","intentie":"welk getal en waarom","metriek":"nu|opbrengst|kosten|waarde","richting":"omhoog|omlaag","drempel":<getal>,"verwacht":"...","oordeel":"JJJJ-MM-DD","link":"https://..."}' };
  if (kort(o.intentie, 400).length < 10) return { ok: false, fout: 'output: geef de intentie (welk getal moet bewegen en waarom), minstens 10 tekens' };
  const metriek = METRIEKEN.includes(o.metriek) ? o.metriek : 'nu';
  const dag = /^\d{4}-\d{2}-\d{2}$/.test(String(o.dag || '')) ? o.dag : dagUtc();
  const oordeel = /^\d{4}-\d{2}-\d{2}$/.test(String(o.oordeel || '')) ? o.oordeel : plus(dag, 7);
  if (oordeel < dag) return { ok: false, fout: 'oordeel ligt voor de dag van de output' };
  // Henkjan 2 dec 2026: "Zorg dat ze echt lerend op basis van geleerde v andere ONOS zijn en juiste prio hebben based on leverage. En als ik ze niet meteen activeer dan niet 24 uur wachten":
  // een voorstel noemt de les die het toepast en de werkminuten (voor de hefboom) en start meteen na het maken vanzelf (binnen mandaat).
  let begin = null;
  if (o.status === 'voorstel') {
    const les = lesVan(o.les);
    if (!les) return { ok: false, fout: 'voorstel: geef de les die je toepast, "les":{"tekst":"<wat eerder raak of mis was, met getal>","van":"<project>/<output-id> van die OnO"} uit vorm=onolessen (alle projecten). Geen eigen data: vul de les toch in uit kennis van buiten met bron in de tekst en "van":"extern".' };
    if (!lesOnderzocht(les)) return { ok: false, fout: LES_ONDERZOEK };
    if (lesDubbel((await kv.get(OUT + project).catch(() => null)) || [], les, '')) return { ok: false, fout: LES_DUBBEL };
    if (!situatieInBeeld(situatieVan(o.situatie))) return { ok: false, fout: SITUATIE_EIS };
    if (!facilitairVan(o.facilitair).length) return { ok: false, fout: FACILITAIR_EIS };
    if (!volgendeVanH(o.volgende) || STOPALS(o).length < 10) return { ok: false, fout: VOLGENDE_EIS };
    if (!contractVan(o)) return { ok: false, fout: CONTRACT_EIS }; // uitkomstcontract (lib/uitkomst.js)
    if (!binnen24Van(o)) return { ok: false, fout: BINNEN24_EIS }; // de 24-uursmeting (Henkjan 5 dec 2026, lib/uitkomst.js)
    if (!(Number(o.werkMinuten) > 0)) return { ok: false, fout: 'voorstel: geef "werkMinuten" (eerlijke minuten uitvoering plus Henkjans minuten), nodig voor de hefboom (verwachte outcome gedeeld door inspanning).' };
    const max = Date.now() + VOORSTEL_START_MS, b = Date.parse(o.begin);
    begin = new Date(isNaN(b) ? max : (HERHAAL.includes(o.herhaal) ? b : Math.min(b, max))).toISOString(); // een gewoon voorstel start nu; alleen een herhaling houdt zijn eigen begin
    if (Date.parse(begin) > Date.parse(oordeel + 'T23:59:59Z')) return { ok: false, fout: 'voorstel: begin ligt na de meetdatum (' + oordeel + '); een actie die pas na zijn meting start levert niets op.' };
  }
  const item = { id: Math.random().toString(36).slice(2, 8), dag, wat: kort(o.wat, 1500), ...(o.titel?{titel:kort(o.titel,100)}:{}), intentie: kort(o.intentie, 400), metriek,
    richting: o.richting === 'omlaag' ? 'omlaag' : 'omhoog', drempel: Number.isFinite(Number(o.drempel)) ? Number(o.drempel) : 0, verwacht: kort(o.verwacht, 200),
    oordeel, link: /^https:\/\//.test(String(o.link || '')) ? kort(o.link, 300) : '', wie: kort(o.wie || wie, 60), t: new Date().toISOString(), uitkomst: null,
    ...(o.status === 'voorstel' ? { status: 'voorstel', begin, volgende: volgendeVanH(o.volgende), stopAls: STOPALS(o), contract: contractVan(o), binnen24: binnen24Van(o), ...(VROEG(o) ? { vroegSignaal: VROEG(o) } : {}), les: lesVan(o.les), situatie: situatieVan(o.situatie), facilitair: facilitairVan(o.facilitair), werkMinuten: Math.round(Number(o.werkMinuten)), jaNodig: jaNodigVan({ ...o, facilitair: facilitairVan(o.facilitair) }) } : {}), ...(o.status !== 'voorstel' && facilitairVan(o.facilitair).length ? { facilitair: facilitairVan(o.facilitair) } : {}), ...(HERHAAL.includes(o.herhaal) ? { herhaal: o.herhaal } : {}), ...(/^[A-Za-z0-9_.:|-]{3,80}$/.test(String(o.campagne || '')) ? { campagne: String(o.campagne) } : {}), ...(/^[a-z]:\S{1,140}$/i.test(String(o.radar || '')) ? { radar: String(o.radar) } : {}) }; // radar: koppelt een voorstel aan zijn vondst in Health (Henkjan 3 dec 2026)
  if (item.status === 'voorstel') { const b = await bouwtOpVan(kv, project, o).catch(() => null); if (b) item.bouwtOp = b; }
  const l = (await kv.get(OUT + project).catch(() => null)) || [];
  l.unshift(item); await kv.set(OUT + project, l.slice(0, 300)); kv.raw(['SADD', OUT + 'idx', project]).catch(() => null);
  const {bewaarLeerfeit}=await import('./doelo-geheugen.js');const leeropslag=await bewaarLeerfeit(kv,project,'output',item,wie);
  // Henkjan 2 dec 2026 ("Ik wil niet hele tijd klikken wat moet ik doen ?"): een compleet voorstel binnen mandaat start meteen, zonder Start-tik
  let gestart = null;
  if (item.status === 'voorstel') { if (item.jaNodig) gestart = { gestart: false, wachtOpJa: item.jaNodig }; else if (Date.parse(item.begin) <= Date.now()) { const s = await startVoorstellen(kv, { project, id: item.id, wie: wie || 'uitvoerder', auto: true }).catch(() => null); gestart = { gestart: !!s?.gestart?.length, taak: s?.gestart?.[0]?.taak || null }; } }
  return { ok: true, project, output: item.id, oordeel, leeropslag, ...(item.bouwtOp ? { bouwtOp: { lessen: item.bouwtOp.lessen.length, uitslagen: item.bouwtOp.uitslagen.length, projecten: item.bouwtOp.projecten, ...(item.bouwtOp.uitvoering.length ? { letOp: item.bouwtOp.uitvoering.map(x => x.regel) } : {}) } } : {}), ...(gestart || {}) };
}

// Oordeel door een ronde of chat: {id, uitslag:'raak'|'mis'|'onduidelijk', waarom, voor, na}
export async function zetOordeel(kv, project, u, wie = '') {
  if (!u || !u.id || !['raak', 'mis', 'onduidelijk'].includes(u.uitslag)) return { ok: false, fout: 'oordeel: {"id":"<output-id>","uitslag":"raak|mis|onduidelijk","waarom":"..."}' };
  if (kort(u.waarom, 400).length < 10) return { ok: false, fout: 'oordeel: geef in waarom het getal en de reden' };
  const l = (await kv.get(OUT + project).catch(() => null)) || []; const it = l.find(x => x.id === u.id);
  if (!it) return { ok: false, fout: 'geen output met id ' + kort(u.id, 20) + ' in ' + project };
  it.uitkomst = { uitslag: u.uitslag, waarom: kort(u.waarom, 400), voor: u.voor == null ? null : Number(u.voor), na: u.na == null ? null : Number(u.na), door: kort(wie || 'chat', 60), t: new Date().toISOString() };
  // eigen toets van de toegepaste les: bevestigd, weerlegd of onduidelijk (standaard raak = bevestigd, mis = weerlegd); de uitvoerder kan het scherper zeggen, bv. mis door de uitvoering en niet door de les.
  if (['bevestigd', 'weerlegd', 'onduidelijk'].includes(u.les)) { it.uitkomst.les = u.les; if (kort(u.lesWaarom, 300)) it.uitkomst.lesWaarom = kort(u.lesWaarom, 300); }
  await kv.set(OUT + project, l);const {bewaarLeerfeit}=await import('./doelo-geheugen.js');const leeropslag=await bewaarLeerfeit(kv,project,'oordeel',{output:it.id,...it.uitkomst},wie);return { ok: true, project, output: it.id, uitslag: u.uitslag, leeropslag };
}

export async function zetNuHist(kv, project, nu, dag = dagUtc()) { if (Number.isFinite(Number(nu))) await kv.raw(['HSET', HIST, project + '|' + dag, String(nu)]).catch(() => null); }
async function leesHist(kv) { let h = []; try { h = (await kv.raw(['HGETALL', HIST])) || []; } catch (e) {} if (h && !Array.isArray(h)) h = Object.entries(h).flat(); const r = {}; for (let i = 0; i + 1 < h.length; i += 2) { const [p, d] = String(h[i]).split('|'); (r[p] || (r[p] = {}))[d] = Number(h[i + 1]); } return r; }

// gemiddelde per dag van een kasboekmetriek over n dagen tot en met tot (alleen dagen met een boeking; null als er geen is)
function gem(reeks, metriek, tot, n) { const w = []; for (let i = 0; i < n; i++) { const d = reeks[plus(tot, -i)]; if (d && (d.opbrengst || d.kosten || d.waarde)) w.push(d[metriek] || 0); } return w.length ? { v: rond(w.reduce((a, b) => a + b, 0) / w.length), n: w.length } : null; }
// laatste nu-waarde op of voor dag (binnen 10 dagen)
function nuOp(hist, dag) { for (let i = 0; i <= 10; i++) { const d = plus(dag, -i); if (hist && hist[d] != null) return { v: hist[d], dag: d }; } return null; }

// Automatisch oordeel voor één stuk output (alleen als de oordeeldatum voorbij is en niemand zelf oordeelde)
// Campagne-id van een actie: veld `campagne`, anders herkenbaar in de tekst ("campagne-id 123abc").
export function campagneIdVan(it) {
  if (it?.campagne) return String(it.campagne);
  const m = String([it?.wat, it?.intentie, it?.titel].join(' ')).match(/campagne[- ]?id\s*[:=#]?\s*([A-Za-z0-9_.:|-]{3,60})/i);
  return m ? m[1] : '';
}
// Henkjan 3 dec 2026 (les van 2 dec: 4 van 12 KDP-acties kregen raak op het projecttotaal terwijl de eigen campagne geen kopers had):
// een actie met campagne-id wordt gemeten op kosten en aankopen van die campagne (rijen uit de dagelijkse adscijfers, zelfde venster
// dag..oordeel, 7 dagen attributie); het projecttotaal komt alleen als tweede regel. Ontbreken de campagnecijfers, dan blijft het oordeel open.
export function campagneRijen(ads, id, it) {
  const lo = it.dag, hi = plus(it.oordeel, 1); id = String(id).toLowerCase();
  return (ads || []).filter(a => a && (String(a.id || '').toLowerCase().includes(id) || String(a.naam || '').toLowerCase().includes(id)) && String(a.van) >= lo && String(a.tot) <= hi);
}
export function oordeelCampagne(it, id, rijen, projectRegel) {
  const k = rijen.reduce((s, a) => s + (Number(a.kosten) || 0), 0), n = rijen.reduce((s, a) => s + (Number(a.aankopen) || 0), 0);
  const heeftOmzet = rijen.length > 0 && rijen.every(a => Number.isFinite(Number(a.omzet)));
  const om = rijen.reduce((s, a) => s + (Number(a.omzet) || 0), 0);
  const tweede = projectRegel ? ' | project (alleen ter info): ' + projectRegel : '';
  if (!rijen.length || (!k && !n)) return { uitslag: 'open', waarom: 'campagnecijfers van ' + id + ' ontbreken in de adscijfers (' + it.dag + ' t/m ' + it.oordeel + '): oordeel blijft open, geen oordeel op het projecttotaal' + tweede, door: 'auto' };
  const basis = 'campagne ' + id + ': kosten ' + rond(k) + ', aankopen ' + n + ' (7 dagen attributie, ' + it.dag + ' t/m ' + it.oordeel + ')';
  if (it.richting === 'omlaag') return { uitslag: 'open', waarom: basis + '; richting omlaag niet af te leiden uit de campagne alleen' + tweede, door: 'auto' };
  if (k > 0 && n === 0) return { uitslag: 'mis', waarom: basis + ': geen kopers voor deze kosten' + tweede, voor: null, na: rond(-k), door: 'auto' };
  if (!heeftOmzet) return { uitslag: 'open', waarom: basis + '; omzet van de campagne ontbreekt' + tweede, door: 'auto' };
  const net = rond(om - k), goed = net > (Number(it.drempel) || 0);
  return { uitslag: goed ? 'raak' : 'mis', waarom: basis + ', omzet ' + rond(om) + ', netto ' + net + (goed ? '' : ' (nodig +' + (it.drempel || 0) + ')') + tweede, voor: rond(k), na: rond(om), door: 'auto' };
}
export function oordeelVan(it, reeks, hist, vandaag = dagUtc(), ads = null) {
  if (it.uitkomst) return it.uitkomst;
  if (!it.intentie) return { uitslag: 'geen intentie', waarom: 'zonder intentie gemaakt: er is niets om tegen te meten' };
  if (it.oordeel > vandaag) return { uitslag: 'open', waarom: 'oordeel op ' + it.oordeel };
  const cid = campagneIdVan(it);
  if (cid) { const m = it.metriek === 'nu' ? 'opbrengst' : it.metriek, a = gem(reeks || {}, m, plus(it.dag, -1), 7), b = gem(reeks || {}, m, it.oordeel, 7); return oordeelCampagne(it, cid, campagneRijen(ads, cid, it), a && b ? m + ' per dag ' + a.v + ' naar ' + b.v : ''); }
  let voor, na;
  if (it.metriek === 'nu') { const a = nuOp(hist, plus(it.dag, -1)), b = nuOp(hist, it.oordeel); voor = a && a.v; na = b && b.dag > it.dag ? b.v : null; }
  else { const a = gem(reeks || {}, it.metriek, plus(it.dag, -1), 7), b = gem(reeks || {}, it.metriek, it.oordeel, Math.max(1, Math.min(7, Math.round((Date.parse(it.oordeel) - Date.parse(it.dag)) / 864e5)))); voor = a && a.v; na = b && b.v; }
  if (voor == null || na == null) return { uitslag: 'geen meting', waarom: 'het getal ' + it.metriek + ' is ' + (voor == null ? 'voor' : 'op de oordeeldatum') + ' niet gemeten', voor: voor == null ? null : voor, na: na == null ? null : na, door: 'auto' };
  const delta = rond(na - voor); const goed = it.richting === 'omlaag' ? -delta > it.drempel : delta > it.drempel;
  return { uitslag: goed ? 'raak' : 'mis', waarom: it.metriek + ' van ' + voor + ' naar ' + na + ' (' + (delta >= 0 ? '+' : '') + delta + ', nodig ' + (it.richting === 'omlaag' ? '-' : '+') + it.drempel + ')', voor, na, door: 'auto' };
}

// Eigen toets per les (Henkjan 2 dec 2026: "die toetsen we dus met eigen ervaring na output en bewezen outcome"): elke uitgevoerde OnO die de les
// toepaste telt na meting als bevestigd (raak) of weerlegd (mis), of zoals de uitvoerder het bij zijn oordeel scherper zei. Lopend = nog niet gemeten.
export function lesToetsen(projecten) {
  const per = {}, alle = {}, van = new Set();
  for (const p of projecten || []) for (const it of p.items || []) { if (it.id && !it.auto) alle[p.id + '/' + it.id] = it.oordeelNu?.uitslag || ''; if (it.les?.van) van.add(String(it.les.van)); }
  for (const p of projecten || []) for (const it of p.items || []) {
    if (!it.les || !it.les.tekst || it.weg || (it.status === 'voorstel' && !it.taak)) continue;
    const k = it.les.k || lesKey(it.les.tekst), t = per[k] || (per[k] = { bevestigd: 0, weerlegd: 0, lopend: 0, zonderMeting: 0, laatst: [] });
    const u = it.oordeelNu || {}, v = u.les || (u.uitslag === 'raak' ? 'bevestigd' : u.uitslag === 'mis' ? 'weerlegd' : '');
    if (v === 'bevestigd') t.bevestigd++; else if (v === 'weerlegd') t.weerlegd++; else if (v === 'onduidelijk' || u.uitslag === 'onduidelijk') t.onduidelijk = (t.onduidelijk || 0) + 1; else if (u.uitslag === 'geen meting') t.zonderMeting++; else t.lopend++;
    if (v === 'bevestigd' || v === 'weerlegd') t.laatst.push({ project: p.id, id: it.id, dag: it.dag, wat: kort(it.titel || it.wat, 90), uitslag: v, waarom: kort(u.lesWaarom || u.waarom || '', 160) });
  }
  for (const t of Object.values(per)) t.laatst = t.laatst.sort((a, b) => String(b.dag).localeCompare(String(a.dag))).slice(0, 3);
  const bron = {}; for (const v of van) if (alle[v]) bron[v] = alle[v];
  return { per, bron };
}

// Adsrijen (per campagne en periode) uit de dagelijkse KDP-rekenronde
export async function leesAds(kv) { try { const h = (await kv.raw(['HGETALL', 'kdp:voorspel:ads'])) || []; const a = Array.isArray(h) ? h.filter((_, i) => i % 2) : Object.values(h); return a.map(v => { try { return typeof v === 'string' ? JSON.parse(v) : v; } catch { return null; } }).filter(Boolean); } catch (e) { return []; } }

// Alle output van een periode, met oordeel; deploys uit het werklog tellen mee als output zonder intentie.
export async function outputData(kv, projecten, log, reeks, dagen = 30, vandaag = dagUtc()) {
  const vanaf = plus(vandaag, -(dagen - 1)); const hist = await leesHist(kv); const ads = await leesAds(kv);
  const per = {};
  await Promise.all(projecten.map(async p => {
    const l = ((await kv.get(OUT + p.id).catch(() => null)) || []).filter(x => x.dag >= vanaf);
    const items = l.map(x => Object.assign({}, x, { oordeelNu: oordeelVan(x, (reeks || {})[p.id], hist[p.id], vandaag, p.id === 'kdp' ? ads : null) }));
    for (const x of (log || [])) if (String(x.wie) === 'deploy' && p.woorden && p.woorden.test(String(x.tekst || '')) && String(x.t).slice(0, 10) >= vanaf)
      items.push({ id: 'd' + String(x.t).slice(5, 16).replace(/\D/g, ''), dag: String(x.t).slice(0, 10), wat: kort(String(x.tekst).replace(/^Live gezet\s*/i, 'Uitrol '), 200), intentie: '', metriek: '', auto: true, oordeelNu: { uitslag: 'geen intentie', waarom: 'uitrol zonder gemelde intentie' } });
    items.sort((a, b) => b.dag.localeCompare(a.dag));
    const tel = { gemaakt: items.length, raak: 0, mis: 0, open: 0, geenMeting: 0, zonder: 0 };
    for (const it of items) { const u = it.oordeelNu.uitslag; if (u === 'raak') tel.raak++; else if (u === 'mis') tel.mis++; else if (u === 'open') tel.open++; else if (u === 'geen intentie') tel.zonder++; else tel.geenMeting++; }
    per[p.id] = { id: p.id, naam: p.naam, items, tel };
  }));
  const tot = { gemaakt: 0, raak: 0, mis: 0, open: 0, geenMeting: 0, zonder: 0 };
  for (const x of Object.values(per)) for (const k of Object.keys(tot)) tot[k] += x.tel[k];
  const beoordeeld = tot.raak + tot.mis;
  return { dagen, vanaf, tot, beoordeeld, dekkingPct: tot.gemaakt ? Math.round(100 * beoordeeld / tot.gemaakt) : 0,
    trefkans: beoordeeld ? Math.round(100 * tot.raak / beoordeeld) : null, trefkansBasis: beoordeeld,
    uitleg: 'Trefkans geldt alleen voor de beoordeelde wijzigingen, niet voor alle output of omzetgroei. Voor/na is geen bewijs van oorzaak.',
    projecten: projecten.map(p => per[p.id]).filter(x => x && x.items.length) };
}

export function outputTekst(o, alleen = '') {
  const r = ['OUTPUT EN OUTCOME, laatste ' + o.dagen + ' dagen (vanaf ' + o.vanaf + ')',
    'Output = wat we maakten, met de intentie welk getal het moet bewegen. Outcome = dat getal zelf (meting of kasboek). Output telt nooit als resultaat.',
    'Totaal: ' + o.tot.gemaakt + ' gemaakt, ' + o.tot.raak + ' raak, ' + o.tot.mis + ' mis, ' + o.tot.open + ' nog open, ' + o.tot.geenMeting + ' zonder meting, ' + o.tot.zonder + ' zonder intentie. Beoordeling: ' + resultaatZin(o) + '.',
    'Een gemeten voor/na-verschil bewijst geen oorzakelijk effect van de wijziging.', ''];
  for (const p of o.projecten.filter(x => !alleen || x.id === alleen)) {
    r.push('## ' + p.naam + ' (' + p.id + '): ' + p.tel.gemaakt + ' gemaakt, ' + p.tel.raak + ' raak, ' + p.tel.mis + ' mis, ' + p.tel.open + ' open');
    for (const it of p.items.slice(0, 40)) r.push('- ' + it.dag + ' [' + it.oordeelNu.uitslag + '] ' + it.wat + (it.intentie ? ' | intentie: ' + it.intentie + (it.verwacht ? ' | verwacht: ' + it.verwacht : '') + ' | oordeel ' + it.oordeel : '') + (it.oordeelNu.waarom ? ' | ' + it.oordeelNu.waarom : '') + (it.id && !it.auto ? ' | id ' + it.id : '') + (it.status === 'voorstel' ? ' | voorstel, begin ' + (it.begin || '') + (it.bezig ? ', bezig' : '') : '') + (it.herhaal ? ' | herhaal ' + it.herhaal : ''));
    r.push('');
  }
  r.push('MELDEN (in dezelfde beurt als het werk): /api/mm/dashboard?zet={"project":"<id>","output":{"wat":"...","intentie":"welk getal moet bewegen en waarom","metriek":"nu|opbrengst|kosten|waarde","richting":"omhoog|omlaag","drempel":<getal>,"verwacht":"...","oordeel":"JJJJ-MM-DD","link":"https://..."}}',
    'ZELF OORDELEN (gaat voor het automatische oordeel): /api/mm/dashboard?zet={"project":"<id>","oordeel":{"id":"<output-id>","uitslag":"raak|mis|onduidelijk","waarom":"getal voor en na en de reden"}}',
    'Metriek nu = de meting op het dashboard; opbrengst, kosten en waarde = gemiddelde per dag uit het kasboek, 7 dagen voor de output tegen de dagen tot de oordeeldatum.');
  return r.join('\n');
}
