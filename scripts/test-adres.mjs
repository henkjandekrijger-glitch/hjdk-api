// Test van lib/adres.js: tikfouten in e-mailadressen (Henkjan 3 dec 2026). node scripts/test-adres.mjs
import * as A from '../lib/adres.js';
let fout = 0; const ok = (c, t) => { if (!c) { fout++; console.log('FOUT', t); } };
const geenMx = async () => false, welMx = async () => true;
ok(A.tikfout('jan.piet@gmail.com') === null, 'goed adres');
ok(A.tikfout('info@tania-kross.media') === null, 'onbekend maar goed domein');
ok(A.tikfout('x@mac.com') === null && A.tikfout('y@live.be') === null, 'korte echte domeinen geen tikfout');
const t1 = A.tikfout('aa.bb@gmail..com'); ok(t1 && t1.voorstel === 'aa.bb@gmail.com' && t1.soort === 'vorm', 'dubbele punt');
ok(await A.zeker(t1, 'aa.bb@gmail..com', welMx), 'leestekens altijd zeker');
const t2 = A.tikfout('al@gmail.come'); ok(t2 && t2.voorstel === 'al@gmail.com' && t2.soort === 'domein', 'gmail.come');
ok(await A.zeker(t2, 'al@gmail.come', geenMx), 'domein zonder mail: zeker');
ok(!(await A.zeker(t2, 'al@gmail.come', welMx)), 'domein met mail: niet zeker');
const t3 = A.tikfout('ke@gemil.com'); ok(t3 && t3.voorstel === 'ke@gmail.com', 'gemil.com');
const t4 = A.tikfout('jan piet@hotmail.com'); ok(t4 && t4.voorstel === 'janpiet@hotmail.com', 'spatie');
const t5 = A.tikfout('jan@gmail,com'); ok(t5 && t5.voorstel === 'jan@gmail.com', 'komma');
const t6 = A.tikfout('jan.@gmail.com'); ok(t6 && t6.voorstel === 'jan@gmail.com', 'punt voor de @');
ok(A.masker('jan.piet@gmail.com') === 'jax.xxxx@gmail.com', 'masker');
ok(!JSON.stringify(t1).includes('aa.bb@gmail..com'), 'tikfout bevat geen volledig origineel');
console.log(fout ? fout + ' fout(en)' : 'test-adres: alles goed'); process.exit(fout ? 1 : 0);
