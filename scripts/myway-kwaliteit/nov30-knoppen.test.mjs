import assert from 'node:assert/strict';
import {verbeterPlanVraag} from './fixtures/nov30-candidate.js';
for(const [lang,vraag,material,size] of [
  ['nl','Welk materiaal past?',['Karton','Hout','Kunststof'],['Klein','Middelgroot','Groot']],
  ['en','Which material works?',['Cardboard','Wood','Plastic'],['Small','Medium','Large']],
  ['de','Welches Material passt?',['Karton','Holz','Kunststoff'],['Klein','Mittel','Groß']]
]) {
  const mixed=[material[0],size[1],material[2],size[0]];
  const field={id:'material',label:'Material',groep:'eisen',nodig:true,hard:true,vraag,pills:mixed};
  const other={id:'size',label:'Size',groep:'omvang',nodig:true,hard:true,vraag:'Size?',pills:size};
  const state={intake:{criteria:{material:field,size:other}},feiten:{size:{waarde:size[2]}},gevraagd:[],onbekend:[]};
  const repaired=verbeterPlanVraag({...field,veld:'material'},state,lang,['material']);
  assert.deepEqual(repaired.pills,[material[0],material[2]]);
  assert.equal(repaired.vraag,vraag);
  // Shared size/capacity answers are legitimate. Neither dimension is removed.
  const shared={...field,pills:size};
  state.intake.criteria.material=shared;
  assert.equal(verbeterPlanVraag({...shared,veld:'material'},state,lang,['material']),null);
  // A missing option list stays an open text question; do not fabricate preferences.
  const empty={...field,pills:[],vraag:''};
  state.intake.criteria.material=empty;
  assert.deepEqual(verbeterPlanVraag({...empty,veld:'material'},state,lang,['material']).pills,[]);
}
console.log('OK: NL/EN/DE mixed dimensions, legitimate shared categories and missing choices.');
