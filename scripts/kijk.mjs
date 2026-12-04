// Cloudbrowser voor de GitHub-oppakker (Henkjan 4 dec 2026: "Ja regel dat"): bekijkt openbare pagina's zonder inlog,
// op mobiel (390x844) en desktop (1366x900), en bewaart per pagina een schermafdruk, de tekst en de fouten in de console.
// Gebruik: node scripts/kijk.mjs <https-url> [<https-url> ...]   (hooguit 8 per keer)
// Uitvoer: map .kijk/ met <naam>-mobiel.png, <naam>-desktop.png en <naam>.txt; op het scherm per pagina een korte samenvatting.
// Nooit inloggen, geen formulieren versturen, niets kopen of plaatsen: alleen kijken.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const urls = process.argv.slice(2).filter(u => /^https:\/\/[^\s]+$/i.test(u)).slice(0, 8);
if (!urls.length) { console.error('Geef een of meer https-adressen.'); process.exit(2); }
const pw = process.env.KIJK_PW || path.join(process.env.RUNNER_TEMP || '/tmp', 'kijk', 'node_modules', 'playwright');
let chromium;
try { ({ chromium } = createRequire(import.meta.url)(pw)); }
catch { console.error('Playwright ontbreekt (' + pw + '). De workflow installeert het alleen voor een taak met openbare pagina\'s.'); process.exit(3); }

const uit = path.resolve('.kijk');
fs.mkdirSync(uit, { recursive: true });
const naam = u => { const x = new URL(u); return (x.hostname + x.pathname).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 80) || 'pagina'; };
const browser = await chromium.launch(process.env.KIJK_CHROME ? { executablePath: process.env.KIJK_CHROME } : {});
try {
  for (const u of urls) {
    const n = naam(u), regels = [];
    for (const [soort, viewport, mobiel] of [['mobiel', { width: 390, height: 844 }, true], ['desktop', { width: 1366, height: 900 }, false]]) {
      const ctx = await browser.newContext({ viewport, isMobile: mobiel, hasTouch: mobiel, locale: 'nl-NL' });
      const page = await ctx.newPage(), fouten = [];
      page.on('console', m => { if (m.type() === 'error') fouten.push(m.text().slice(0, 200)); });
      page.on('pageerror', e => fouten.push(String(e.message || e).slice(0, 200)));
      let status = 0;
      try { const r = await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 30000 }); status = r ? r.status() : 0; await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); }
      catch (e) { regels.push(soort + ': laden mislukt: ' + String(e.message || e).slice(0, 160)); await ctx.close(); continue; }
      await page.screenshot({ path: path.join(uit, n + '-' + soort + '.png'), fullPage: true }).catch(() => {});
      const breed = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2).catch(() => false);
      regels.push(soort + ': status ' + status + ' · titel "' + (await page.title()).slice(0, 90) + '"' + (breed ? ' · pagina breder dan scherm' : '') + (fouten.length ? ' · ' + fouten.length + ' fout(en): ' + fouten.slice(0, 3).join(' | ') : ' · geen fouten'));
      if (soort === 'desktop') fs.writeFileSync(path.join(uit, n + '.txt'), (await page.innerText('body').catch(() => '')).slice(0, 20000));
      await ctx.close();
    }
    console.log(u + '\n  ' + regels.join('\n  ') + '\n  bestanden: .kijk/' + n + '-mobiel.png, .kijk/' + n + '-desktop.png, .kijk/' + n + '.txt');
  }
} finally { await browser.close(); }
