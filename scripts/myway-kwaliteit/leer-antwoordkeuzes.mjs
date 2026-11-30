import {writeFileSync} from 'node:fs';
import {situaties} from './corpus.mjs';
// Only independently annotated training topics supply examples. A shared label in
// two different topics and consistent phrasing are prerequisites for reuse.
const groepen=new Map();
for(const c of situaties()){
  if(c.split!=='train')continue;
  const v=c.target, key=[c.lang,v.groep,v.label.trim().toLowerCase()].join('|');
  const set=groepen.get(key) || new Map(), voorbeeld=JSON.stringify([v.vraag,v.pills]);
  if(!set.has(voorbeeld))set.set(voorbeeld,new Set());
  set.get(voorbeeld).add(c.family);groepen.set(key,set);
}
const rows={};
for(const [key,set] of [...groepen].sort(([a],[b])=>a.localeCompare(b,'en'))){
  if(set.size!==1)continue;
  const [voorbeeld,topics]=[...set][0];
  if(topics.size>=2)rows[key]=JSON.parse(voorbeeld);
}
writeFileSync(new URL('../../lib/myway-geleerde-keuzes.js',import.meta.url),'// Generated from training topics only by leer-antwoordkeuzes.mjs.\nexport default '+JSON.stringify(rows,null,2)+';\n');
console.log(Object.keys(rows).length+' language-specific decision examples from training topics');
