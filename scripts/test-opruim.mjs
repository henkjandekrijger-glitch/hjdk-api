import { opruimKeuze } from '../lib/opruim.js';
import * as O from '../lib/output.js';
const nu = Date.parse('2026-12-03T08:00:00Z'), d = n => new Date(nu - n * 864e5).toISOString();
const les = { tekst: 'x', onderzoek: 'y'.repeat(70), bronnen: ['https://a.b', 'https://c.d'] }, sit = { intern: 'i'.repeat(70), extern: 'e'.repeat(70), bronnen: ['https://a.b'] };
const v = (id, o) => ({ ref: 'output:' + id, project: 'kdp', titel: 'Actie ' + id, status: 'geregistreerd', verwachting: { meetmoment: d(-3) }, sturing: { wens: 'doorgaan' }, geregistreerd: d(5), ...o });
const rij = { id: 'kdp', output: { inzet: [
  v('aaaa', { titel: 'Kerstpagina Teens live zetten nu', status: 'voorstel', planBegin: d(-60), verwachting: { meetmoment: d(-18) } }),        // start na meting
  v('bbbb', { titel: 'Amazon VS campagne Mom word search AUTO', taakId: 't1', geregistreerd: d(10) }),                                         // houd (taak)
  v('cccc', { titel: 'Amazon VS campagne Mom word search AUTO', geregistreerd: d(2) }),                                                       // dubbel
  v('dddd', { titel: 'Pins voor kerstcadeaus onder 25 dollar', status: 'voorstel', geregistreerd: d(4) }),                                    // kan niet starten
  v('eeee', { titel: 'Energie vergelijking live zetten', verwachting: { meetmoment: d(20) } }),                                               // verlopen
  v('ffff', { titel: 'Oude actie met lopende taak die verlopen is', verwachting: { meetmoment: d(20) } }),                                     // loopt (taak noemt output)
  v('gggg', { titel: 'Henkjan reageerde hierop deze week', verwachting: { meetmoment: d(20) }, reactie: { t: d(2) } }),                       // loopt
  v('hhhh', { titel: 'Teruggezet door Henkjan eerder', verwachting: { meetmoment: d(20) }, sturing: { wens: 'doorgaan', status: 'teruggezet' } }),
  v('iiii', { titel: 'Goed voorstel compleet', status: 'voorstel', les, situatie: sit, facilitair: ['clickmind'], werkMinuten: 30, geregistreerd: d(4) }),
  v('jjjj', { titel: 'Gemeten actie blijft', verwachting: { meetmoment: d(30) }, evaluatie: { waarde: 3 } }),
] } };
const lopend = { taak: new Set(['t1']), output: new Set(['ffff']) };
const k = opruimKeuze(rij, lopend, O, nu);
console.log(k.opruimen.map(x => x.ref.slice(7) + ' ' + x.soort + ' | ' + x.reden));
console.log('loopt', k.loopt.map(x => x.ref.slice(7) + ' ' + x.waarom));
const want = { aaaa: 'start-na-meting', cccc: 'dubbel', dddd: 'kan-niet-starten', eeee: 'verlopen' }; // Henkjan 2 dec 2026: nachtelijke opruimcheck
const got = Object.fromEntries(k.opruimen.map(x => [x.ref.slice(7), x.soort]).sort());
if (JSON.stringify(got) !== JSON.stringify(want)) { console.error('FOUT', got); process.exit(1); }
if (k.loopt.map(x => x.ref.slice(7)).sort().join() !== 'ffff,gggg,hhhh') { console.error('FOUT loopt'); process.exit(1); }
console.log('opruim ok');
