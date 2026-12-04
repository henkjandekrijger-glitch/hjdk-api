// Regressietest (4 dec 2026, radar-vondst chirurgie): keuzehulp.best/zorgverzekering moet na de huisstijl EN na de projectvoet
// nog steeds de link naar de implantaatcheck met utm_campaign=implantaatcheck hebben (de projectvoet vervangt elke <footer>).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { huisstijlPagina } from '../lib/huisstijl.js';
import { decorateProjectHtml } from '../lib/project-footer-response.js';

const src = readFileSync(new URL('../fn/keuze-tools.js', import.meta.url), 'utf8');
const m = src.match(/inhoudLink: tl === 'zorg' \? '(<a href="[^']+<\/a>)'/);
assert.ok(m, 'fn/keuze-tools.js zet de implantaatlink als inhoudLink voor tool zorg');
const link = m[1];
assert.match(link, /utm_campaign=implantaatcheck/);
assert.match(link, /utm_content=zorg-voet/);

const basis = '<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Zorgverzekering 2027</title><link rel="canonical" href="https://keuzehulp.best/zorgverzekering"></head><body><header><nav><a href="/">x</a></nav></header><main><h1>Zorgverzekering</h1><p>Tekst</p></main><footer><div class="wrap"><a href="https://keuzehulp.best/keuzehulp/privacy">Privacy</a></div></footer></body></html>';
const stijl = huisstijlPagina(basis, 'nl', { inhoudLink: link });
assert.ok(stijl.includes('utm_campaign=implantaatcheck'), 'na huisstijl staat de link er');
assert.ok(stijl.indexOf('utm_campaign=implantaatcheck') < stijl.indexOf('<footer'), 'link staat vóór de voet, in de inhoud');
const live = decorateProjectHtml(stijl, { url: '/zorgverzekering', host: 'keuzehulp.best' });
assert.ok(live.includes('data-project-footer="keuzehulp"'), 'projectvoet is toegepast');
assert.ok(live.includes('utm_campaign=implantaatcheck'), 'na de projectvoet staat de link er nog (radar-check bevat)');
assert.ok(!huisstijlPagina(basis, 'nl', {}).includes('implantaatcheck'), 'zonder inhoudLink geen link');
console.log('ok: zorgverzekering behoudt de implantaatcheck-link met utm_campaign=implantaatcheck');
