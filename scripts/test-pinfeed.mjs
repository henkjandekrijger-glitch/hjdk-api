import assert from 'node:assert/strict';
import { pinFeedCsv } from '../lib/pinfeed.js';
const items = [{ id: 'oc_1', t: 'Plaid', p: 40, vk: 5, img: 'x', lt: 4, vr: true, b: 'Mica' }, { id: 'oc_2', t: 'Traag', p: 40, img: 'x', lt: 20, vr: true }, { id: 'oc_3', t: 'Uitverkocht', p: 40, img: 'x', lt: 3, vr: false }, { id: 'oc_4', t: 'Lage marge', p: 12, vk: 0, img: 'x', lt: 3, vr: true }];
const kaart = { oc_1: { c: 20, z: 4 }, oc_2: { c: 10, z: 3 }, oc_3: { c: 10, z: 3 }, oc_4: { c: 11, z: 3 } };
const f = pinFeedCsv(items, kaart); const r = f.csv.trim().split('\n');
assert.equal(r.length, 2); assert.ok(r[1].includes('utm_medium=catalogus') && r[1].includes('utm_content=oc1')); assert.equal(f.tel.geplaatst, 1);
console.log('Pinterest-feed geslaagd.');
