// Read-only dispatch evidence for the existing central round. Never starts work or grants permission.
import { ACCOUNTS, STIL_MIN, taakGecheckt } from './taken.js';
import { accountStatus, geschikteAccounts, kanOoit, WORKER_STIL_MS } from './taaklease.js';

const HOST = 'https://hjdk-api-henq.vercel.app';
const tijd = value => { const n = Date.parse(value); return Number.isFinite(n) ? n : null; };
const kort = value => String(value || '').replace(/\s+/g, ' ').slice(0, 240);
const oud = (value, now, grens) => { const t = tijd(value); return t !== null && now - t >= grens; };
const vers = (value, now, grens) => { const t = tijd(value); return t !== null && t <= now && now - t < grens; };

export function continuiteitData(d, now = Date.now(), account = 'chatgpt') {
  const dag = new Date(now - 4 * 3600000).toISOString().slice(0, 10);
  const taken = d.taken?.taken || [], rijen = d.sturing?.rijen || [], signalen = [];
  const registry = d.taken?.accounts || {};
  const accounts = Object.entries(ACCOUNTS).map(([id, naam]) => {
    const h = accountStatus(registry,id,taken,now);
    return { id, naam, ...h, recentGezien: !!h.laatsteControle && vers(h.laatsteControle,now,WORKER_STIL_MS) };
  });
  let wachtOpHenkjan = 0;
  for (const x of taken) {
    if (x.status === 'jij') { wachtOpHenkjan++; continue; }
    if (tijd(x.nietVoor) > now || !['wacht', 'bezig'].includes(x.status)) continue;
    const stil = x.status === 'bezig' && (tijd(x.leaseTot) != null ? tijd(x.leaseTot) <= now : oud(x.hart || x.pakT || x.t, now, STIL_MIN * 60000));
    if (!stil && !(x.status === 'wacht' && (x.blocker || oud(x.t, now, 2 * 3600000)))) continue;
    const geschikt = geschikteAccounts(x,registry,taken,now).map(a => typeof a === 'string' ? a : a.id);
    const claimbaar = geschikt.includes(account);
    // Radar kiuoi7 (5 dec 2026, kwam terug na hx7ou2): een wachtende taak die Henkjans check nog mist (oud, van voor 1 dec 16:30) of die geen enkele uitvoerder ooit kan doen
    // (toegang ontbreekt, Rust 4 dec: ligt op de plank, Henkjan ziet Toegang nodig) wacht niet op een uitvoerder. De radar telt hem dan niet als stil: er is niets op te pakken.
    const wachtOpCheck = x.status === 'wacht' && !taakGecheckt(x, now), geenUitvoerder = x.status === 'wacht' && !kanOoit(x, registry, taken, now);
    signalen.push({ id: 'taak:' + x.id, soort: stil ? 'uitvoering-stil' : 'taak-wacht', project: x.project || '', taak: x.id, wachtOpCheck, geenUitvoerder,
      sinds: x.hart || x.pakT || x.t, eigenaar: x.door || 'nog niet geclaimd', toegewezenAccount:x.door || null, leaseTot:x.leaseTot || null, fence:x.fence || null, overgenomen:x.overgenomen || null, laatsteFout:x.laatsteFout || null, blocker:x.blocker || null, geschikteAccounts:geschikt, wat: kort(x.tekst),
      claimbaar, actie: wachtOpCheck ? 'Wacht op Henkjans check (oude taak); geen uitvoerder kan hem nu pakken.' : geenUitvoerder ? 'Wacht op toegang die geen uitvoerder heeft (staat onder Toegang nodig); niets op te pakken.' : claimbaar ? 'Lees de taakwerkwijze, controleer eerdere uitvoering en claim dezelfde taak eenmalig. Lever of leg een concrete blokkade vast.' : 'Taak blijft centraal wachten. Herstel de gemelde bereikbaarheid, inlog, capaciteit of benodigde rechten; claim daarna opnieuw met een geschikte uitvoerder.',
      bron: HOST + '/api/mm/dashboard?vorm=taken&account=' + encodeURIComponent(account) + '&taak=' + encodeURIComponent(x.id) });
  }
  for (const r of rijen) {
    const plan = r.regie?.dagplan;
    if (!plan || plan.dag !== dag || plan.doelversie !== r.doel?.versie) continue;
    for (const w of plan.werk || []) {
      if (w.status === 'klaar' || !oud(w.meetmoment, now, 0)) continue;
      signalen.push({ id: 'plan:' + r.id + ':' + w.id, soort: 'toets-verlopen', project: r.id, werk: w.id, planversie: plan.versie,
        sinds: w.meetmoment, eigenaar: w.eigenaar, wat: kort(w.wat), claimbaar: false,
        actie: 'Controleer echte levering en bronmeting met de bestaande uitvoerder. Bewaar ook mislukking/onbekend en reden; verschuif het meetmoment pas na deze controle. Geen tweede productie.',
        bron: HOST + '/api/mm/dashboard?vorm=sturing&project=' + encodeURIComponent(r.id) });
    }
  }
  // Radar kiuoi7 (5 dec 2026): wat de output-regie al opruimde (wens opruimen, verwijder of niet-doen; die route zet het item in de lijst zelf niet op opgeruimd) is geen nameting meer.
  // Radar k68cg0 (5 dec 2026): de inzet houdt alleen de eerste 50 acties en die van de huidige doelversie; een oudere actie die de output-regie opruimde (ehuwg1, dashboard)
  // stond daardoor niet in deze set en kwam elke ochtend als nameting terug. De opruimwens staat ook in de output-regie zelf (d.outputRegie), dus ook daar kijken.
  const UIT = ['opruimen', 'verwijder', 'niet-doen'];
  const sturingUit = new Set([
    ...rijen.flatMap(r => (r.output?.inzet || []).filter(x => UIT.includes(x.sturing?.wens)).map(x => r.id + ':' + String(x.ref || '').replace(/^output:/, ''))),
    ...Object.entries(d.outputRegie || {}).flatMap(([pid, recs]) => Object.entries(recs || {}).filter(([, rec]) => UIT.includes(rec?.sturing?.wens)).map(([ref]) => pid + ':' + String(ref).replace(/^output:/, '')))
  ]);
  const beoordeeld = new Set();
  for (const p of d.output?.projecten || []) for (const o of p.items || []) {
    // Radar jcxu5c (3 dec 2026): een automatisch oordeel (raak/mis uit meting of kasboek) is een nameting; zonder deze regel bleef
    // zo'n actie elke ochtend als "niet nagemeten" terugkomen, ook nadat het herstel was gedaan (wy4whs 2 dec).
    if (o.auto || o.uitkomst != null || ['raak', 'mis'].includes(o.oordeelNu?.uitslag) || o.weg || o.opgeruimd || o.afgedaan || sturingUit.has(p.id + ':' + o.id)) { beoordeeld.add(p.id + ':' + o.id); continue; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.oordeel || '') || o.oordeel > dag) continue;
    signalen.push({ id: 'nameting:' + p.id + ':' + o.id, soort: 'nameting', project: p.id, output: o.id, sinds: o.oordeel + 'T00:00:00-04:00',
      eigenaar: o.wie || 'bestaande projectuitvoerder', wat: kort(o.wat), claimbaar: false,
      actie: 'Lees de bron en oorspronkelijke verwachting. Beoordeel een gesloten vergelijkbaar venster; ontbrekende dekking blijft onbekend. Sla bewijs, verschil, reden en volgende toets op.',
      bron: HOST + '/api/mm/dashboard?vorm=bij&project=' + encodeURIComponent(p.id) });
  }
  const bestaand=new Set(signalen.map(s=>s.id));
  for(const r of rijen)for(const x of r.output?.inzet||[]){
    if(x.volgorde?.lijst!=='evaluatie'||(x.volgorde.toets&&tijd(x.volgorde.toets)>now))continue;
    const id='nameting:'+r.id+':'+x.ref.replace(/^output:/,'');
    // Radar kiuoi7 (5 dec 2026, de reden dat het herstel van hx7ou2 niet bleef): een herstelactie die zelf als output staat (zonder voorspelling in de output-regie)
    // en al een oordeel kreeg, kwam hier na 24 uur opnieuw als "niet nagemeten" terug en maakte de volgende hersteltaak. Met een eigen voorspelling toetst de output-regie zelf.
    if(!x.verwachting?.id&&beoordeeld.has(r.id+':'+x.ref.replace(/^output:/,'')))continue;
    const melding={id,soort:'nameting',project:r.id,ref:x.ref,eigenaar:x.eigenaar,wat:kort(x.titel||x.wat),sinds:x.volgorde.toets||x.geregistreerd||null,
      claimbaar:false,actie:x.verwachting?.id?'Meet de bron voor deze voorspelling. Leg de les en het vervolg bij dezelfde OnO vast.':'Controleer de levering en de bron. Leg het oordeel bij de bestaande output vast en plan een bronmeting als het effect nog open is.',
      bron:HOST+'/api/mm/dashboard?vorm=outputregie&project='+encodeURIComponent(r.id)+'&ref='+encodeURIComponent(x.ref)};
    if(bestaand.has(id))Object.assign(signalen.find(s=>s.id===id),melding);
    else {signalen.push(melding);bestaand.add(id);}
  }
  // Henkjan 1 dec 2026 bij "nodig 0,1 betalende klanten": "Dit is onzin dus dan moeten er ONOs zijn om doel te kunnen halen." Elk project met een
  // doel heeft open OnO's met voorspelling die deze week gemeten worden; ontbreekt dat, dan maakt de bestaande uitvoerder ze (geen nieuwe cron).
  const weekGrens=now+7*864e5;
  for(const r of rijen){
    if(r.archief||r.doel?.waarde==null)continue;
    const open=(r.output?.inzet||[]).filter(x=>!['klaar','geregistreerd'].includes(x.status)&&!['verwijder','opruimen'].includes(x.sturing?.wens));
    const binnenWeek=open.filter(x=>x.verwachting?.waarde!=null&&(tijd(x.verwachting.meetmoment)??Infinity)<=weekGrens);
    if(binnenWeek.length)continue;
    const id='onos:'+r.id+':'+dag;if(bestaand.has(id))continue;bestaand.add(id);
    signalen.push({id,soort:'doel-zonder-ono',project:r.id,sinds:now?new Date(now).toISOString():null,eigenaar:'bestaande projectuitvoerder',
      wat:kort('Doel '+r.doel.waarde+' '+(r.doel.eenheid||'')+(r.doel.datum?' vóór '+r.doel.datum:'')+': geen OnO met voorspelling die deze week gemeten wordt ('+open.length+' open)'),claimbaar:false,
      actie:'Maak OnO\'s met getalsvoorspelling die samen het doel halen: minstens één voor vandaag en één voor deze week, met eenheid van het doel en meetmoment. Registreer via outputregie actie voorspel en voer de bovenste uit binnen mandaat.',
      bron:HOST+'/api/mm/dashboard?vorm=sturing&project='+encodeURIComponent(r.id)});
  }
  const eerste=rijen.flatMap(r=>(r.output?.inzet||[]).filter(x=>x.plekBijUitvoerder===1).map(x=>({project:r.id,ref:x.ref,eigenaar:x.eigenaar,werk:x.titel||x.wat,reden:x.volgorde.reden})));
  // Operational deadlines only; this is not an unapproved ranking of business leaks.
  signalen.sort((a, b) => (a.soort === 'uitvoering-stil' ? -1 : 0) - (b.soort === 'uitvoering-stil' ? -1 : 0) || (tijd(a.sinds) || now) - (tijd(b.sinds) || now) || a.id.localeCompare(b.id));
  const aantallen = { uitvoeringStil: 0, takenWachten: 0, toetsenVerlopen: 0, nametingen: 0, doelZonderOno: 0, wachtOpHenkjan };
  for (const s of signalen) aantallen[({ 'uitvoering-stil': 'uitvoeringStil', 'taak-wacht': 'takenWachten', 'toets-verlopen': 'toetsenVerlopen', nameting: 'nametingen', 'doel-zonder-ono': 'doelZonderOno' })[s.soort]]++;
  return { ok: true, gemaakt: new Date(now).toISOString(), dag, tijdzone: 'America/Curacao', account,
    status: !Array.isArray(d.taken?.taken) || !Array.isArray(d.sturing?.rijen) ? 'bron-onvolledig' : signalen.length ? 'opvolging-nodig' : 'geen-verlopen-werk-gevonden', accounts, aantallen,
    eerstePerUitvoerder:eerste,procestoets:d.sturing?.onoProces?{volgende:d.sturing.onoProces.volgende,aanDeBeurt:d.sturing.onoProces.aanDeBeurt}:null,
    signalen: signalen.slice(0, 80), afgekapt: Math.max(0, signalen.length - 80),
    regel: 'Bestaande uurcontrole en uitvoerders hergebruiken. Recent gezien is geen levering. Geen nieuwe cron, campagne, budget of toestemming. Een persoonlijke keuze blokkeert alleen het afhankelijke werk; overige toegestane uitvoering gaat door.' };
}
