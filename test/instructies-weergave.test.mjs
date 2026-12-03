import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { renderInstructies, INSTRUCTIES_CSS } from '../lib/instructies-weergave.js';

// Small DOM double: HTML insertion is forbidden so source text must stay text.
class Element {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.attributes = {}; this.listeners = {}; this._text = ''; this.open = false; }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map(x => x.textContent).join(''); }
  set innerHTML(_) { throw new Error('Untrusted source text must not be inserted as HTML'); }
  append(...nodes) { this.children.push(...nodes); }
  appendChild(node) { this.append(node); return node; }
  replaceChildren(...nodes) { this._text = ''; this.children = nodes; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
  dispatch(name) { for (const fn of this.listeners[name] || []) fn({target:this}); }
}
const D = {createElement: tag => new Element(tag)};
const all = (root, predicate) => [root, ...root.children.flatMap(n => all(n, predicate))].filter(predicate);
const byClass = (root, name) => all(root, n => (n.className || '').split(' ').includes(name));
const record = (id, project = 'curacao', extra = {}) => ({id, project, t:'2026-12-03T02:05:00Z', tekst:'Zet de verwachte uitkomst en het meetmoment erbij.', rawTekst:'Zet de verwachte uitkomst en het meetmoment erbij.', eigenwoorden:true, bronstatus:'eigenwoorden', bron:{naam:'hnkjn.me',herkomst:'Letterlijk doorgegeven instructie'}, ...extra});
const card = (id, project = 'curacao', extra = {}) => ({id,project,t:'2026-12-03T02:05:00Z',titel:'Uitkomst zichtbaar houden',citaat:'Zet de verwachte uitkomst en het meetmoment erbij.',interpretatie:{tekst:'Mijn voorgestelde lezing: je wilt kunnen beoordelen wat een actie oplevert.'},uitvoering:{status:'onbekend',gemeldResultaat:null,bewijs:null},les:{tekst:'Koppel je gewenste resultaat aan een meetmoment.',onderbouwing:['In deze instructie worden uitkomst en meetmoment expliciet gevraagd.']},volgendeInstructie:{tekst:'Laat de verwachte uitkomst en het meetmoment bij elke actie zien.'},systeemLeeractie:{tekst:'De controle kan vóór tonen nagaan of beide onderdelen aanwezig zijn.',toegepast:false},...extra});
const data = (extra = {}) => ({schemaVersie:2,week:'2026-11-30',aantal:1,klaar:0,open:0,onbekend:1,projecten:[['curacao',1]],leerkaarten:[card('i1')],archief:[record('i1')],...extra});

test('serialized renderer is self-contained and keeps quotes as literal text', () => {
  const source = '<img src=x onerror=alert(1)>\n"Geen claims zonder meting."';
  const serialized = vm.runInNewContext('(' + renderInstructies.toString() + ')', {Intl,Date,Map,Set});
  const target = new Element('div');
  serialized(D, target, data({leerkaarten:[card('i1','curacao',{citaat:source})],archief:[record('i1','curacao',{tekst:source,rawTekst:source})]}), {currentWeek:'2026-11-30'});
  assert.equal(byClass(target,'instructie-citaat')[0].textContent, source);
  assert.equal(all(target,n => n.tagName === 'IMG').length, 0);
  assert.match(target.textContent, /Voorgestelde lezing van AI/);
  assert.match(target.textContent, /Wat dit werkelijk opleverde is nog onbekend/);
  assert.match(target.textContent, /Wat AI kan verbeteren · voorstel/);
  assert.match(target.textContent, /Todayin/);
  assert.match(target.textContent, /2 dec/);
  assert.match(target.textContent, /22:05/);
  assert.match(INSTRUCTIES_CSS, /font:inherit/);
});

test('week navigation delegates dates, and project filter changes lessons and archive together', () => {
  const calls = [];
  const target = new Element('div');
  renderInstructies(D, target, data({aantal:3,projecten:[['curacao',1],['kdp',1],['',1],['zonder project',1]],archief:[record('i0',''),record('i1'),record('i2','kdp')],leerkaarten:[card('i1'),card('i2','kdp',{titel:'Een Boeken-voorbeeld'})]}), {currentWeek:'2026-11-30',onWeek: w => calls.push(w)});
  const nav = byClass(target,'instructie-weeknav')[0];
  assert.equal(nav.children[2].disabled, true);
  nav.children[0].onclick();
  assert.deepEqual(calls, ['2026-11-23']);
  const filter = all(target,n => n.tagName === 'SELECT')[0];
  assert.match(filter.textContent, /Boeken/);
  assert.equal(filter.children.filter(x => x.textContent === 'Zonder project').length,1);
  filter.value = 'kdp'; filter.onchange();
  assert.equal(byClass(target,'instructie-kaart').length, 1);
  assert.match(target.textContent, /Een Boeken-voorbeeld/);
  assert.doesNotMatch(target.textContent, /Uitkomst zichtbaar houden/);
  assert.match(byClass(target,'instructie-bronnen')[0].textContent, /alle bronnen deze week \(1\)/);
});

test('archive preserves every source, with paging and complete raw text on expansion', () => {
  const archived = Array.from({length:43}, (_,i) => record('i'+i,'curacao',{tekst:'Eigen instructie '+i,rawTekst:'Volledige doorgegeven bron '+i+'\nZonder afkorting.'}));
  archived[42].eigenwoorden = false; archived[42].bronstatus = 'gegenereerd';
  archived[41].eigenwoorden = false; archived[41].bronstatus = 'onzeker';
  const target = new Element('div');
  renderInstructies(D,target,data({archief:archived,leerkaarten:[card('i42'),card('i41')],aantal:41}),{currentWeek:'2026-11-30'});
  assert.equal(byClass(target,'instructie-kaart').length, 0, 'Generated or uncertain sources are not presented as the user’s learning quotes');
  const archive = byClass(target,'instructie-bronnen')[0];
  assert.equal(byClass(archive,'instructie-bron').length, 0);
  archive.open = true; archive.dispatch('toggle');
  assert.equal(byClass(archive,'instructie-bron').length, 20);
  const more = byClass(archive,'instructie-meer')[0];
  more.onclick(); more.onclick();
  assert.equal(byClass(archive,'instructie-bron').length, 43);
  assert.equal(more.hidden, true);
  const last = byClass(archive,'instructie-bron').at(-1);
  last.open = true; last.dispatch('toggle');
  assert.match(last.textContent, /Automatisch doorgegeven tekst/);
  assert.match(last.textContent, /Volledige doorgegeven bron 42\nZonder afkorting\./);
});

test('empty data and fetch error are readable; reported completion is not a measured outcome', () => {
  const empty = new Element('div');
  renderInstructies(D,empty,data({aantal:0,onbekend:0,projecten:[],leerkaarten:[],archief:[]}),{currentWeek:'2026-11-30'});
  assert.match(empty.textContent,/nog geen instructies vastgelegd/);
  const error = new Element('div'); let retried = 0;
  renderInstructies(D,error,{ok:false,fout:'Internal token-like diagnostics'},{onRetry:() => retried++});
  assert.match(error.textContent,/Opnieuw proberen/);
  assert.doesNotMatch(error.textContent,/token-like/);
  all(error,n => n.tagName === 'BUTTON')[0].onclick();
  assert.equal(retried,1);
  const completed = new Element('div');
  renderInstructies(D,completed,data({leerkaarten:[card('i1','curacao',{uitvoering:{status:'als-klaar-gemeld',gemeldResultaat:'De knop is toegevoegd.'}})]}),{currentWeek:'2026-11-30'});
  assert.match(completed.textContent,/De uitvoering is als klaar gemeld/);
  assert.match(completed.textContent,/Gemeld resultaat: De knop is toegevoegd/);
  assert.doesNotMatch(completed.textContent,/bewezen outcome|Alles.*afgerond/);
});

test('explicit source measurement is displayed even without a narrative result; a repair needs no separate outcome', () => {
  const target = new Element('div');
  const execution = {status:'als-klaar-gemeld',gemeldResultaat:null,meting:{waarde:6,eenheid:'bevestigde abonnees',moment:'2026-12-03T02:05:00Z',bron:'Meting van bevestigde adressen'},outcome:'Een expliciet als gemeten vastgelegde uitkomst is aanwezig',fix:false};
  renderInstructies(D,target,data({leerkaarten:[card('i1','curacao',{uitvoering:execution})]}),{currentWeek:'2026-11-30'});
  assert.match(target.textContent,/Vastgelegde meting: 6 bevestigde abonnees/);
  assert.match(target.textContent,/22:05/);
  assert.match(target.textContent,/Meting van bevestigde adressen/);
  assert.doesNotMatch(target.textContent,/Wat dit werkelijk opleverde is nog onbekend/);
  const repair = new Element('div');
  renderInstructies(D,repair,data({leerkaarten:[card('i1','curacao',{uitvoering:{status:'als-klaar-gemeld',fix:true,meting:null,gemeldResultaat:'De faseknop is teruggezet.'}})]}),{currentWeek:'2026-11-30'});
  assert.match(repair.textContent,/Deze reparatie of UX-wijziging hoeft geen eigen outcome te hebben/);
  assert.doesNotMatch(repair.textContent,/Vastgelegde meting|Wat dit werkelijk opleverde is nog onbekend/);
});

test('long quotes and reported results stay readable without discarding the full source', () => {
  const target = new Element('div');
  const quote = 'Mijn eigen instructie. '.repeat(800) + 'LETTERLIJK SLOT VAN DE INSTRUCTIE';
  const reported = 'De knop staat terug op de pagina.\n\n' + 'Verdere onderbouwing en uitleg. '.repeat(300) + 'RESULTAAT SLOT';
  const proof = 'Gemelde controle '.repeat(100) + 'CONTROLE SLOT';
  const execution = {status:'als-klaar-gemeld',gemeldResultaat:reported,bewijs:proof,meting:null,fix:true};
  renderInstructies(D,target,data({leerkaarten:[card('i1','curacao',{citaat:quote,uitvoering:execution})],archief:[record('i1','curacao',{tekst:quote,rawTekst:quote,uitvoering:execution})]}),{currentWeek:'2026-11-30'});
  const mainQuote = byClass(target,'instructie-citaat')[0];
  assert.ok(mainQuote.textContent.length <= 600);
  assert.equal(quote.slice(0,mainQuote.textContent.length),mainQuote.textContent,'The shown quote is an exact source fragment');
  const article = byClass(target,'instructie-kaart')[0];
  const mainRows = article.children.find(n => n.tagName === 'DL');
  assert.match(mainRows.textContent,/Gemeld resultaat \(fragment; volledig bij Details\): De knop staat terug op de pagina/);
  assert.ok(mainRows.textContent.length < 1800,'Large executor reports and proof are outside the main card');
  assert.doesNotMatch(mainRows.textContent,/RESULTAAT SLOT|CONTROLE SLOT/);
  const details = article.children.find(n => n.tagName === 'DETAILS');
  assert.ok(details.textContent.includes(quote));
  assert.ok(details.textContent.includes(reported));
  assert.ok(details.textContent.includes(proof));
  assert.match(article.textContent,/Fragment van je instructie/);
});
