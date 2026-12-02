import test from 'node:test';
import assert from 'node:assert/strict';
import { pagina, sitemapLastmod } from '../lib/wam-dossier.js';
import { ACTUALITEIT } from '../lib/wam-actualiteit.js';
import { WAM_INDEXNOW_URLS } from '../lib/wam-vindbaarheid.js';

const graph = h => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => JSON.parse(m[1])['@graph'] || []);
test('Planet Fitness gebruikt eigen afschrijfdata en dezelfde zeven dagen in tekst en FAQ', () => {
  const h = pagina('us/planet-fitness', true), g = graph(h);
  assert.ok(h.includes('at least 7 days before your next billing date'));
  assert.ok(h.includes('at least 7 days before your annual fee date'));
  assert.ok(!/by the 10th|on the 17th|by the 25th/.test(h));
  assert.ok(h.includes('https://www.planetfitness.com/about-planet-fitness/customer-service/'));
  assert.ok(h.includes('Checks and changes'));
  assert.equal(g.find(x => x['@type'] === 'Article').dateModified, '2026-12-02');
  for (const q of g.find(x => x['@type'] === 'FAQPage').mainEntity) assert.ok(h.includes(q.acceptedAnswer.text));
});
test('procesverslag Bakx blijft toegeschreven en onderscheiden van Kaviaar en een nieuw arrest', () => {
  const h = pagina('dossier/anp', true);
  assert.ok(h.includes('Op 10 november 2026 meldt Bakx') && h.includes('heroverweging'));
  assert.ok(h.includes('geen rechtsgevolgen heeft voor de betrokken partijen'));
  assert.ok(h.includes('oorspronkelijke afwijzingsbesluit') && h.includes('niet zelfstandig ingezien'));
  assert.ok(h.includes('De afzonderlijke Kaviaar-procedure'));
});
test('audit zonder inhoudelijke wijziging bewaart datums; materiële en eerder gemiste datums volgen brondata', () => {
  assert.equal(ACTUALITEIT.volgendeControle, '2026-12-09');
  assert.equal(sitemapLastmod('/dossier/hosters'), '2026-11-25');
  assert.equal(sitemapLastmod('/fotoclaims-verdienmodel'), '2026-11-25');
  assert.equal(sitemapLastmod('/bedrijven/kpn'), '2026-11-26');
  assert.equal(sitemapLastmod('/dossier/blendle'), '2026-12-02');
  assert.equal(sitemapLastmod('/us/planet-fitness'), '2026-12-02');
  for (const p of ['/us', '/uk', '/ca', '/de', '/inzageverzoek']) assert.equal(sitemapLastmod(p), '2026-11-26', p);
  assert.equal(sitemapLastmod('/en/dossier/errezeta'), '2026-12-02');
});
test('nieuwe bedrijfsontwikkeling en privacycorrecties blijven beperkt tot aantoonbare zakelijke feiten', () => {
  const intrum = pagina('bedrijven/intrum', true), privacy = pagina('privacy', true);
  assert.ok(intrum.includes('vanaf 30 november 2026') && intrum.includes('De historische reviewprofielen'));
  assert.ok(intrum.includes('bewijst niet dat het gevraagde bedrag in jouw zaak klopt'));
  assert.ok(!privacy.includes('<p>We versturen nog geen automatische dossiermails'));
  assert.ok(privacy.includes('Mailmind') && privacy.includes('persoonlijke afmeldlink'));
  for (const p of ['dossier/errezeta', 'en/dossier/errezeta', 'de/dossier/errezeta', 'it/dossier/errezeta']) {
    assert.ok(!/nationaliteit|nationality|Staatsangehörigkeit|nazionalità|country of residence|Wohnsitzland|paese di residenza/.test(pagina(p, true).split('<section id="wijzigingen"')[0]), p);
  }
  const v = pagina('vriendenloterij-opzeggen', true);
  assert.ok(v.includes('zoekindex van 2 december') && v.includes('niet telefonisch getest'));
  assert.ok(!v.includes('href="tel:+31880201020"'));
  for (const p of ['/bedrijven/intrum', '/us/planet-fitness', '/vriendenloterij-opzeggen', '/privacy']) assert.ok(WAM_INDEXNOW_URLS.includes('https://wearemany.now' + p));
});
