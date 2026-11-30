const assert = require('node:assert/strict');
const fs = require('node:fs');
const code = fs.readFileSync(process.argv[2] || 'fn/mm.js', 'utf8');
const start = code.indexOf('const localNetwork=');
assert.notEqual(start, -1);
const expression = code.slice(start).split(/\n\s*const /, 1)[0];
const report = new Function('delivery', expression + '\nreturn localNetwork;');
assert.match(report(null), /onbekend/);
assert.match(report({rows:[]}), /onbekend/);
const coverage = {campaign:12205961, coverage:'provider-hour'};
const rows = [
  {market:'uk', campaign:12205546, impressions:999, clicks:999, cost:99},
  {market:'local', campaign:12205961, impressions:20, clicks:2, cost:0.013},
  {market:'local', campaign:12209496, impressions:4, clicks:1, cost:0.002}
];
const actual = report({local:coverage,rows});
assert.match(actual, /24 vertoningen, 3 kliks, USD 0\.015/);
assert.ok(!actual.includes('999'));
assert.match(report({local:coverage,rows:[]}), /0 vertoningen/);
console.log('PASS local provider coverage, both Clickmind campaign IDs, zero/unknown and exact spend.');
