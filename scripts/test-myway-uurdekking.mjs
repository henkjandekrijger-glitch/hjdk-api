import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as dekking from '../lib/myway-uurdekking.js';
const source=readFileSync(new URL('../fn/mm.js',import.meta.url),'utf8');
const from=source.indexOf('          const hour = new Date(mwNow - 3600000)');
const to=source.indexOf("          const {zetChat} = await import('../lib/dashboard.js');",from);
assert.ok(from>0 && to>from);
// Execute the actual report construction with isolated event/provider sources.
const block=source.slice(from,to).replace("await import('../lib/myway-uurdekking.js')",'coverageModule');
const construct=new (Object.getPrototypeOf(async function(){}).constructor)('mwNow','kv','fetch','process','coverageModule',block+';return {hour,localFunnel,note};');
async function report(now,counts=[]) {
  const hour=new Date(Date.parse(now)-3600000).toISOString().slice(0,13);
  const rows=[{market:'local',campaign:12205961,impressions:100,clicks:4,cost:0.01}];
  return construct(Date.parse(now),{raw:async()=>counts},async()=>({ok:true,json:async()=>({hour,rows,local:{campaign:12205961,coverage:'provider-hour'}})}),{env:{}},dekking);
}
const before=await report('2026-11-30T14:37:00Z');
assert.equal(before.localFunnel.dekking,'onbekend');
assert.equal(before.localFunnel.zichtbaar,null);
assert.match(before.note,/Lokale betaalde route: onbekend/);
assert.doesNotMatch(before.note,/zichtbaar 0|gestart 0, vervolg 0/);
assert.match(before.note,/100 vertoningen, 4 kliks/); // Provider coverage stays independent.
const partial=await report('2026-11-30T15:30:00Z',['local:zichtbaar',3,'local:gestart',1]);
assert.equal(partial.localFunnel.dekking,'onvolledig');
assert.equal(partial.localFunnel.van,dekking.LOKALE_MEETSTART);
assert.equal(partial.localFunnel.tot,'2026-11-30T15:00:00.000Z');
assert.match(partial.note,/onvolledig uur/);
assert.equal(partial.localFunnel.zichtbaar,3);
const complete=await report('2026-11-30T16:30:00Z');
assert.equal(complete.localFunnel.dekking,'volledig');
assert.equal(complete.localFunnel.van,'2026-11-30T15:00:00.000Z');
assert.equal(complete.localFunnel.zichtbaar,0);
assert.match(complete.note,/volledig meetvenster/);
assert.equal(dekking.lokaleUurDekking('2026-11-30T15',{'local:zichtbaar':NaN}).zichtbaar,null);
assert.throws(()=>dekking.lokaleUurDekking('2026-11-30T99',{}));
assert.ok(source.includes('{hour,output:n,delivery,localFunnel,note},{ex:30*86400}'));
assert.ok(source.includes('{ok:true,hour,output:n,delivery,localFunnel,note}'));
console.log('PASS 3/3 actual report windows: pre-publication unknown, partial explicit, full recorded zero. Invalid source values remain unknown. No live events or provider calls.');
