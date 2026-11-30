// Offline replay only: synthetic proposals and isolated memory, never outreach.
import {mkdtempSync,cpSync,copyFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
if(!process.argv.includes('--run'))throw Error('Use --run for the offline 1000/200 paired replay. No provider requests.');
const root=fileURLToPath(new URL('../../',import.meta.url));
const temp=mkdtempSync(join(tmpdir(),'myway-nov30-'));
try {
  cpSync(join(root,'lib'),join(temp,'lib'),{recursive:true});
  writeFileSync(join(temp,'package.json'),'{"type":"module"}');
  copyFileSync(new URL('./fixtures/nov30-candidate.js',import.meta.url),join(temp,'lib/myway-vraagkeuze.js'));
  const result={};
  for(const split of ['train','test'])for(const [version,engine] of [['before',root],['candidate',temp]]) {
    const run=spawnSync(process.execPath,[resolve(root,'scripts/myway-kwaliteit/nov30-toets.mjs'),engine,split,'--verify'],{encoding:'utf8',maxBuffer:1024*1024});
    if(run.status!==0)throw Error(run.stderr||run.stdout);
    result[split+':'+version]=JSON.parse(run.stdout);
  }
  console.log(JSON.stringify(result,null,2));
} finally {rmSync(temp,{recursive:true,force:true});}
