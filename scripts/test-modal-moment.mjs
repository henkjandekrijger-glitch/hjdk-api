// Test: een mobiele bezoeker krijgt nooit het moment exit (4 dec 2026, modalbeheer Curaçao: 200 van 229 beslissingen exit, 2 keer vertoond).
// Geen netwerk, geen Redis.  node scripts/test-modal-moment.mjs
import assert from 'node:assert/strict';
const { kiesMoment } = await import('../lib/modal.js');
const m = { momenten: ['exit', 'tijd:12', 'tijd:25', 'scroll:50'], momLeer: { exit: 1000, 'tijd:12': 1, 'tijd:25': 1, 'scroll:50': 1 } };
let fout = 0; const ok = (naam, f) => { try { f(); console.log('ok   ' + naam); } catch (e) { fout++; console.log('FOUT ' + naam + ': ' + e.message); } };
ok('desktop houdt exit (leergewicht gaat voor)', () => { const n = Array.from({ length: 400 }, () => kiesMoment(m, { moment: 'leer' }, false, false)).filter(x => x === 'exit').length; assert.ok(n > 300, 'exit ' + n + ' van 400'); });
ok('mobiel krijgt nooit exit, ook niet met een enorm leergewicht', () => { for (let i = 0; i < 2000; i++) { const x = kiesMoment(m, { moment: 'leer' }, false, true); assert.notEqual(x, 'exit'); assert.ok(m.momenten.includes(x), x); } });
ok('mobiel met een vast moment exit op de arm krijgt een ander moment', () => { for (let i = 0; i < 500; i++) assert.notEqual(kiesMoment(m, { moment: 'exit' }, false, true), 'exit'); });
ok('mobiel houdt een ander vast moment', () => assert.equal(kiesMoment(m, { moment: 'tijd:25' }, false, true), 'tijd:25'));
ok('desktop houdt een vast moment exit', () => assert.equal(kiesMoment(m, { moment: 'exit' }, false, false), 'exit'));
ok('mobiel zonder andere momenten houdt exit als enige keuze', () => assert.equal(kiesMoment({ momenten: ['exit'] }, { moment: 'leer' }, false, true), 'exit'));
ok('standaardlijst: mobiel nooit exit', () => { for (let i = 0; i < 1000; i++) assert.notEqual(kiesMoment({}, { moment: 'leer' }, false, true), 'exit'); });
ok('betaalde bezoeker op mobiel krijgt een vroeg moment, geen exit', () => { for (let i = 0; i < 500; i++) assert.notEqual(kiesMoment({}, { moment: 'leer' }, true, true), 'exit'); });
if (fout) process.exit(1);
