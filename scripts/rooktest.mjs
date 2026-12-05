// Continuïteit: stille uitvoering, echte taakclaims, mislukte pogingen en beide gesloten halfuren.
{ const { spawnSync } = await import('node:child_process'); const r=spawnSync(process.execPath,['--test',new URL('./test-continuiteit.mjs',import.meta.url).pathname],{encoding:'utf8'});process.stdout.write(r.stdout||'');if(r.status!==0){console.error(r.stderr||'Continuïteitscontrole mislukt');process.exit(1);} }
// Accountstatus en terugval blijven eerlijk en leesbaar in de bestaande interface.
{ const { spawnSync } = await import('node:child_process'); const r=spawnSync(process.execPath,['--test',new URL('./test-capaciteit-failover.mjs',import.meta.url).pathname],{encoding:'utf8'});process.stdout.write(r.stdout||'');if(r.status!==0){console.error(r.stderr||'Accountstatuscontrole mislukt');process.exit(1);} }
// Doelo: echte planning, onbekenden, leerretentie en persoonlijke keuzes.
{ const { spawnSync } = await import('node:child_process'); const r=spawnSync(process.execPath,['--test',new URL('./test-doelo.mjs',import.meta.url).pathname,new URL('./test-opdrachtplan.mjs',import.meta.url).pathname,new URL('./test-output-regie.mjs',import.meta.url).pathname,new URL('./test-projectregie.mjs',import.meta.url).pathname,new URL('./test-outcome-regie.mjs',import.meta.url).pathname],{encoding:'utf8'});process.stdout.write(r.stdout||'');if(r.status!==0){console.error(r.stderr||'Doelo-controle mislukt');process.exit(1);} }
// Bestaande Vercel-login, automatische browsersessie en bescherming van persoonlijke POST-acties.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-dashboard-sessie.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Dashboard-sessiecontrole mislukt'); process.exit(1); } }
// Deellinks voor Mijn kranten, reacties en het intrekken van een gesprek.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-kranten-delen.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Controle van krantenlinks mislukt'); process.exit(1); } }
// De centrale coach wordt voor iedere uitrol functioneel gecontroleerd.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-executive.mjs', import.meta.url).pathname, new URL('./test-executive-project-status.mjs', import.meta.url).pathname, new URL('./test-dashboard-blokken.mjs', import.meta.url).pathname, new URL('./test-instructies.mjs', import.meta.url).pathname, new URL('../test/instructies-weergave.test.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Coachcontrole mislukt'); process.exit(1); } }
// Centrale interface: vervolgcontext, toestelpoort en eerlijke resultaatnoemer blijven werken.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-regie.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Regiecontrole mislukt'); process.exit(1); } }
// Gedeeld gebruiksbeleid blijft aanwezig in elke projectingang, ook met een eigen leerprompt.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--experimental-vm-modules', new URL('./test-gebruikbeleid.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Gebruiksbeleid-controle mislukt'); process.exit(1); } }
// Rooktest bij elke deploy (npm run build): rendert een paar keuzehulppagina's. Gooit een pagina een fout of een 500, dan faalt de build
// en blijft de vorige versie live. Aanleiding: 21 nov 2026 gaven alle keuzehulpen 30 minuten een 500 (variabele in commentaar geschoven).
// Traag of geen antwoord binnen 20 s telt niet als fout: alleen echte fouten houden een deploy tegen.
import fsRem from 'node:fs';
// Geschatte uitkomstwaarde mag nooit als gemeten winst worden gepresenteerd; controle zonder netwerk of Redis.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-geld.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Clickmind-geldcontrole mislukt'); process.exit(1); } }
// Installaties per afgesloten dag (OnO 30ay0i): betaalde en testbronnen buiten de som, nooit overschreven, onbekend blijft onbekend.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-installs.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Installatiecontrole mislukt'); process.exit(1); } }
// Sealed Intent: de vragen, kaartcontrole en menselijke hulproute blijven werken.
{ const { spawnSync } = await import('node:child_process'); for (const naam of ['test-sealed-universeel.mjs', 'test-sealed-kwaliteit.mjs', 'test-sealed-gw.mjs']) { const r = spawnSync(process.execPath, [new URL('./' + naam, import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Sealed Intent-controle mislukt'); process.exit(1); } } }
// MyWay-artikelchat onder Todayin-artikelen: artikelkaart, context-pills, chat, mailcontrole en preview (zonder netwerk, Redis of AI).
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, [new URL('./test-artikelchat.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Artikelchat-controle mislukt'); process.exit(1); } }
// Forecasts must stay immutable and must not train on future/current-day outcomes.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-kdp-voorspel.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'KDP-voorspelcontrole mislukt'); process.exit(1); } }
// KDP-controles zijn server-only; andere accounttaken en bestaande servercrons blijven intact.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-kdp-server-only.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'KDP-servercontrole mislukt'); process.exit(1); } }
// Kostenrem (Henkjan 21 nov 2026: "Zorg dat ook nooit meer een nieuwe kan ontstaan"): een los bestand in api/ is een extra Vercel-functie.
{ const los = fsRem.readdirSync(new URL('../api/', import.meta.url)).filter(f => !['[hjdkfn].js', 'hjdk'].includes(f)); if (los.length) { console.error('Build gestopt: los bestand in api/ (hoort in fn/, zie CLAUDE.md Kosten): ' + los.join(', ')); process.exit(1); } }
// Syntaxcontrole van elk bestand in lib/ en fn/ (22 nov 2026: een apostrof in een tekst in lib/werking.js brak 10 minuten de overdracht;
// zo'n bestand wordt pas bij gebruik geladen, dus de pagina's hieronder vingen het niet). Eén fout = build gestopt.
{ const { spawnSync } = await import('node:child_process'); const kapot = [];
  for (const map of ['lib', 'fn']) { const d = new URL('../' + map + '/', import.meta.url); for (const f of fsRem.readdirSync(d)) { if (!/\.m?js$/.test(f)) continue; const r = spawnSync(process.execPath, ['--check', new URL(f, d).pathname], { encoding: 'utf8' }); if (r.status !== 0) kapot.push(map + '/' + f + ': ' + String(r.stderr || '').split('\n').filter(Boolean).slice(-1)[0]); } }
  if (kapot.length) { console.error('Build gestopt: syntaxfout in\n' + kapot.join('\n')); process.exit(1); } console.log('ok   syntax lib/ en fn/'); }
// De databasewacht moet laden (27 nov 2026: lib/geheugen.js was op 20 nov overschreven, de import in lib/dbwacht.js mislukte een week stil en
// niets ruimde de database nog op; de syntaxcontrole ziet een ontbrekende export niet). Geen netwerk of Redis nodig: alleen laden.
{ try { const W = await import('../lib/dbwacht.js'), G = await import('../lib/dbgeheugen.js'); const mist = ['dbWacht', 'dbGebruik'].filter(n => typeof W[n] !== 'function').concat(['opruim', 'opruimCid', 'opruimPersonen', 'geheugenVol', 'geheugenPerGroep', 'geheugenPatroon'].filter(n => typeof G[n] !== 'function'));
    if (mist.length) throw new Error('ontbreekt: ' + mist.join(', ')); console.log('ok   databasewacht laadt'); }
  catch (e) { console.error('Build gestopt: de databasewacht laadt niet (lib/dbwacht.js, lib/dbgeheugen.js): ' + String(e && e.message || e)); process.exit(1); } }
// vercel.json binnen de grenzen van Vercel (23 nov 2026: includeFiles werd 280 tekens, Vercel staat 256 toe, uitrol van hjdk-api en amz-ronde faalde zonder melding). Gebruik een patroon (OVERDRACHT-*.md) in plaats van losse namen.
{ const v = JSON.parse(fsRem.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')); const te = Object.entries(v.functions || {}).filter(([, f]) => String(f.includeFiles || '').length > 256 || String(f.excludeFiles || '').length > 256).map(([k, f]) => k + ' (' + String(f.includeFiles || '').length + ' tekens)'); if (te.length) { console.error('Build gestopt: includeFiles/excludeFiles in vercel.json langer dan 256 tekens: ' + te.join(', ')); process.exit(1); } console.log('ok   vercel.json includeFiles binnen 256 tekens'); }
// Code achter een //-commentaar (22 nov 2026, derde keer in twee dagen; scripts/commentaarcheck.mjs). Eén fout = build gestopt.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, [new URL('./commentaarcheck.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status) { console.error(r.stderr || ''); process.exit(1); } }
// Een platformimport mag het eigen doel niet vervangen door een klikdoel. Deze controle gebruikt geen netwerk of Redis.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-paspoort-zernio.mjs', import.meta.url).pathname, new URL('./test-gids-herkomst.mjs', import.meta.url).pathname, new URL('./test-gids-besteldag-regel.mjs', import.meta.url).pathname,new URL('./test-org-dagdekking.mjs', import.meta.url).pathname, new URL('./test-kassa-periode.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'paspoortcontrole mislukt'); process.exit(1); } }
// Exacte productbestemming: een categorie-200 is geen productbewijs.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, [new URL('./test-gids-ontdekking.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Gidsbestemmingcontrole mislukt'); process.exit(1); } }
// Boekpinregistratie is geen providerbewijs van publicatie; planning en afkoeling blijven intact.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('../test/bspin-cooldown.test.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Boekpinstatuscontrole mislukt'); process.exit(1); } }
// Nieuwe zoekgidsen mogen geen signalen verliezen doordat hun slug ontbreekt in de tellerroute.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--experimental-vm-modules', new URL('./test-gids-zoekmeting.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'zoekgidsmeting mislukt'); process.exit(1); } }
{ const { spawnSync } = await import('node:child_process'); for (const naam of ['test-zinpoort.mjs', 'test-hefboom.mjs', 'test-intake.mjs', 'test-uitkomst.mjs', 'test-architect.mjs', 'test-verkeer-overzicht.mjs']) { const r = spawnSync(process.execPath, [new URL('./' + naam, import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || naam + ' mislukt'); process.exit(1); } } }
const PAG = [['keuzehulp.best', '/api/kz?slug=airfryer'], ['keuzehulp.best', '/api/kz?slug=matras'], ['keuzehulp.best', '/api/kz']];
const kz = (await import('../fn/kz.js')).default;
let fout = 0;
for (const [host, url] of PAG) {
  const uit = await new Promise(klaar => {
    const t = setTimeout(() => klaar('traag'), 20000);
    const res = { statusCode: 200, setHeader() {}, getHeader() {}, status(c) { this.statusCode = c; return this; }, send() { clearTimeout(t); klaar(this.statusCode); }, end() { this.send(); }, json() { this.send(); }, redirect() { clearTimeout(t); klaar(302); } };
    Promise.resolve().then(() => kz({ url, headers: { host }, query: {}, method: 'GET' }, res)).catch(e => { clearTimeout(t); klaar('fout: ' + (e && e.message)); });
  });
  const goed = uit === 'traag' || (typeof uit === 'number' && uit < 500);
  console.log((goed ? 'ok   ' : 'FOUT ') + host + url + ' -> ' + uit);
  if (!goed) fout++;
}
process.exit(fout ? 1 : 0);



// Kadoly: bronvermelding, hoofdbeelden, beschermde vergelijkingen en exacte modelchecks.
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--experimental-vm-modules', new URL('./test-gids-bronnen-media.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Kadoly bron-/beeldcontrole mislukt'); process.exit(1); } }

{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--experimental-vm-modules', new URL('./test-gids-ritueel.mjs', import.meta.url).pathname], { encoding:'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Ritueelgidscontrole mislukt'); process.exit(1); } }
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['--test', new URL('./test-distributie-regie.mjs', import.meta.url).pathname], { encoding: 'utf8' }); process.stdout.write(r.stdout || ''); if (r.status !== 0) { console.error(r.stderr || 'Distributie-regie mislukt'); process.exit(1); } }
