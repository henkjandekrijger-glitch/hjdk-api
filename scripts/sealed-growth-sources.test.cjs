const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2],'utf8');
const match=source.match(/export const GROWTH_SCRIPT = (`[\s\S]*?`);/);assert(match);
const html=new Function('return '+match[1])();
const code=html.replace(/^<script>/,'').replace(/<\/script>$/,'');
function simulate(search='',ref='',storage=new Map(),extra={}){const sent=[];const context={navigator:{userAgent:'Mozilla/5.0',webdriver:false,...extra},location:{search},document:{referrer:ref},URLSearchParams,URL,Date,sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},fetch:(url,options)=>{sent.push({url,body:JSON.parse(options.body)});return Promise.resolve({ok:true})}};vm.runInNewContext(code,context);return sent;}
const cases=[
 ['?utm_source=propeller&utm_medium=push&utm_campaign=localbrief','', 'paid'],
 ['?utm_source=other&utm_medium=push','', 'direct-unknown'],
 ['?utm_medium=cpc','', 'paid'],
 ['?utm_medium=email','', 'email'],
 ['', 'https://www.google.com/search?q=x','search'],
 ['?proef=1&utm_source=propeller&utm_medium=push','','test'],
 ['?qa=1','','test'],
 ['?utm_medium=test','','test'],
 ['', '','direct-unknown']
];
for(const [search,ref,expected] of cases){const out=simulate(search,ref);assert.equal(out.length,1);assert.equal(out[0].body.channel,expected,search);assert.deepEqual(Object.keys(out[0].body),['channel']);}
assert.equal(simulate('', '',new Map(),{webdriver:true}).length,0);
assert.equal(simulate('', '',new Map(),{userAgent:'crawler'}).length,0);
const session=new Map();assert.equal(simulate('?proef=1','',session)[0].body.channel,'test');assert.equal(simulate('?utm_source=propeller&utm_medium=push','',session)[0].body.channel,'paid');assert.equal(simulate('?utm_source=propeller&utm_medium=push','',session).length,0);
console.log('PASS: 9 classifications, bot/webdriver exclusion, QA cannot consume production dedup, real dedup preserved, only channel sent.');
