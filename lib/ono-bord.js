import { maakVandaag } from './regie-vandaag.js';
import { onoWerkstand, vergelijkOnowerk } from './ono-volgorde.js';
// The executive page serializes these pure functions for the browser as well.
import { maakDoeloHtml } from './doelo-view.js';
import { kanalenKaartHtml } from './kanalen-kaart.js';
import { capaciteitHtml } from './capaciteit.js';

export function onoRaming(r, dag, periode, keuze = '') {
  const g = r.doel || {}, f = r.verwacht || {}, week = periode === 'week';
  const datum = String(dag || '').slice(0, 10);
  const weekEind = datum && Number.isFinite(Date.parse(datum)) ? new Date(Date.parse(datum) + ((7-new Date(datum).getUTCDay())%7) * 86400000).toISOString().slice(0, 10) : '';
  const tot = week ? weekEind : datum;
  const metric = { waarden: [null, null, null], eenheid: g.eenheid || 'resultaten', soort: 'Raming ontbreekt', reden: 'Er zijn nog te weinig vergelijkbare metingen voor deze periode.', tot };
  if(!['dag','week'].includes(periode)){
    const h=r.regie?.horizonnen?.[periode]||{}, q=h.raming;
    const eind=h.einddatum||'';
    if(q && [q.laag,q.verwacht,q.hoog].every(Number.isFinite))return {...metric,tot:eind,waarden:[q.laag,q.verwacht,q.hoog],eenheid:h.eenheid||metric.eenheid,soort:q.zekerheid,reden:q.onderbouwing,bron:q.bron};
    if(h.type==='scenario'&&Number.isFinite(h.waarde))return {...metric,tot:eind,waarden:[null,h.waarde,null],eenheid:h.eenheid||metric.eenheid,soort:'Voorlopig scenario',reden:h.tekst};
    if(periode==='maand'&&h.type==='bestaand-doel'&&eind&&eind===f.datum&&f.onderbouwd&&Number.isFinite(f.waarde)&&h.eenheid===g.eenheid)return {...metric,tot:eind,waarden:[f.laag??null,f.waarde,f.hoog??null],soort:'Gebaseerd op metingen',reden:f.reden};
    return {...metric,tot:eind,reden:'Voor deze termijn ontbreekt een afzonderlijke onderbouwde voorspelling.'};
  }
  const horizon=r.regie?.horizonnen?.[periode];
  const apart=horizon?.raming;
  if(horizon?.einddatum===tot&&apart&&[apart.laag,apart.verwacht,apart.hoog].every(Number.isFinite))return {...metric,waarden:[apart.laag,apart.verwacht,apart.hoog],eenheid:horizon.eenheid||metric.eenheid,soort:apart.zekerheid,reden:apart.onderbouwing,bron:apart.bron};
  const perioderaming=r.periodeRamingen?.[periode];
  if(!(f.onderbouwd&&Number.isFinite(f.waarde)&&f.datum===tot)&&perioderaming?.tot===tot&&r.periodeRamingen?.dag?.tot===datum&&Array.isArray(perioderaming.waarden)&&perioderaming.waarden.length===3&&perioderaming.waarden.every(Number.isFinite))return {...metric,...perioderaming};
  if (f.onderbouwd && Number.isFinite(f.waarde) && f.datum === tot) {
    return { ...metric, waarden: [f.laag ?? null, f.waarde, f.hoog ?? null], soort: 'Gebaseerd op metingen', reden: f.reden || 'De projectraming gebruikt vergelijkbare bronmetingen.' };
  }
  const huidigWerk = r.output?.inzet || [];
  const nexy = r.id === 'nexyplatform' && /activatie/i.test(g.eenheid || '') && datum && datum <= g.datum && (!week || g.datum <= weekEind);
  if (nexy && huidigWerk.some(w => /kernroute/i.test(w.titel || w.wat))) {
    const basis = week ? 10 : 4;
    const extra = keuze === 'plus10' ? (week ? 10 : 4) : keuze === 'plus5' ? (week ? 5 : 2) : 0;
    const starters = basis + extra, gunstig = keuze === 'kaart' || keuze === 'anders' ? 0.6 : 0.5;
    return { ...metric, tot: week ? g.datum : datum, model: 'activatieproef', starters, eenheid: 'nieuwe activaties', waarden: [0, Math.round(starters * 0.3), Math.round(starters * gunstig)], soort: 'Lage zekerheid · rekenvoorbeeld',
      reden: 'Voorstel voor een proef met ' + starters + ' onafhankelijke starters. We rekenen met 0%, 30% en ' + Math.round(gunstig * 100) + '% afronding. Het aantal starters en de percentages moeten nog worden getoetst.' };
  }
  const reactie = !week && r.id === 'sharedby' && huidigWerk.find(w => w.ref === 'plan:' + datum + ':reactie' && /20 unieke echte starters/i.test(w.intentie || '') && /2 bevestigde reacties/.test(w.intentie || ''));
  if (reactie) {
    return { ...metric, model:'reactieproef', eenheid:'bevestigde reacties', waarden:[0,2,3], soort:'Lage zekerheid · werkraming', reden:'Het dagplan rekent op 2 reacties bij 20 unieke starters. De grenzen tonen wat 0% en 15% respons zou geven. Na de eerste echte reacties worden die aannames getoetst.' };
  }
  const h = r.regie?.horizonnen?.[week ? 'week' : 'dag'];
  if (h?.type === 'scenario' && Number.isFinite(h.waarde) && h.einddatum === tot) {
    return { ...metric, waarden:[null,h.waarde,null], eenheid:h.eenheid || metric.eenheid, soort:'Voorlopig scenario', reden:h.tekst || 'Een gemeten bandbreedte ontbreekt.' };
  }
  if (f.onderbouwd && Number.isFinite(f.waarde) && f.datum && f.datum !== tot) {
    metric.reden = 'De onderbouwde prognose geldt voor de doeldatum. Voor deze kortere of langere periode ontbreekt een afzonderlijke raming.';
  }
  return metric;
}

export function maakOnOBord(s, opt = {}) {
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = v => Number.isFinite(v) ? v.toLocaleString('nl-NL',{maximumFractionDigits:2}) : 'Open';
  const datum = v => v && Number.isFinite(Date.parse(v)) ? new Date(v.length === 10 ? v + 'T12:00:00-04:00' : v).toLocaleDateString('nl-NL',{day:'numeric',month:'short',timeZone:'America/Curacao'}) : '';
  const rows = s.sturing?.rijen || [];
  const r = opt.mode === 'facilitair' ? null : rows.find(r => r.id === opt.project);
  const proc=s.sturing?.onoProces;
  const procesLink='<a href="/dashboard?project=dashboard#ono-motor">Evaluatie van de OnO-motor</a>';
  const proces=proc?'<section id="ono-motor" class="ono-uitkomst"><h2>Evaluatie van de OnO-motor</h2><p><strong>'+
    (proc.onbereikbaar?'Meetregister tijdelijk onbereikbaar':(proc.aanDeBeurt?'Evaluatie aan de beurt':'Volgende evaluatie')+' · '+esc(datum(proc.volgende))+' om 09.30 uur Curaçao')+'</strong></p>'+
    '<p>De centrale regie toetst de werkvolgorde, opvolging en voorspelkwaliteit en legt vast welke verbetering daaruit volgt.</p>'+
    (proc.nulmeting?'<p>Nulmeting · '+esc(datum(proc.nulmeting.gemeten))+' · '+esc(proc.nulmeting.bevinding)+'</p><p>Bij de start · '+esc(proc.nulmeting.cijfers?.inEvaluatie??'onbekend')+' in evaluatie, waarvan '+esc(proc.nulmeting.cijfers?.toetsVerlopen??'onbekend')+' te laat.</p>':'')+
    (proc.laatste?'<p><strong>Laatste evaluatie</strong> · '+esc(proc.laatste.bevinding)+'</p><p><strong>Vervolg</strong> · '+esc(proc.laatste.vervolg)+'</p>':'')+
    '<p>Nu · '+esc(proc.cijfers?.inEvaluatie??0)+' leveringen in evaluatie · '+esc(proc.cijfers?.toetsVerlopen??0)+' verlopen controles · '+esc(proc.cijfers?.vergelijkbareRamingen??0)+' vergelijkbare getalsramingen getoetst.</p></section>':'';
  if (!r) {
    if (opt.mode !== 'facilitair' && !opt.oudeLijst) return maakVandaag(s);
    return maakDoeloHtml(s,{...opt,bordLijst:true})+(proc?'<p>'+procesLink+'</p>':'');
  }
  const namen={dag:'Dag',week:'Week',maand:'Maand',kwartaal:'Kwartaal',jaar:'Jaar'}; // Henkjan 1 dec 2026: "Haal 5 jaar overal weg"
  const periode = Object.hasOwn(namen,opt.periode) ? opt.periode : ['sharedby','kdp'].includes(r.id) ? 'dag' : 'week';
  const dag = s.sturing?.dag || (s.gemaakt && new Date(Date.parse(s.gemaakt)-4*3600000).toISOString().slice(0,10));
  const dagF=onoRaming(r,dag,'dag'),weekF=onoRaming(r,dag,'week');
  const kortetermijn=['dag','week'].includes(periode);
  const f = kortetermijn?(periode==='dag'?dagF:weekF):onoRaming(r,dag,periode), g = r.doel || {}, nu = r.nu || {};
  const voorStart=nu.kwaliteit==='nog-niet-begonnen';
  const gemeten=Number.isFinite(nu.waarde)&&!voorStart&&!['onbekend','gemengd'].includes(nu.kwaliteit);
  const winstmaand=r.id==='kdp'&&/^\$ winst in (\d{4}-\d{2})$/.exec(g.eenheid||'')?.[1];
  const doel=winstmaand&&Number.isFinite(Date.parse(winstmaand+'-01'))&&Number.isFinite(g.waarde)?'$ '+fmt(g.waarde)+' nettowinst in '+new Date(winstmaand+'-15T12:00:00Z').toLocaleDateString('nl-NL',{month:'long',year:'numeric',timeZone:'America/Curacao'}):
    Number.isFinite(g.waarde)?fmt(g.waarde)+' '+(g.eenheid||'')+(g.datum?' op '+datum(g.datum):''):g.tekst||'Doel nog te bepalen';
  const regels = r.output?.inzet || [], klaar = x=>['klaar','geregistreerd'].includes(x.status);
  const open = regels.filter(x=>!klaar(x)), geleverd = regels.filter(klaar);
  const dagRef=x=>String(x.ref||'').match(/^plan:(\d{4}-\d{2}-\d{2}):/)?.[1]||'';
  const nuMs=Date.parse(s.gemaakt)||Date.now();
  const taakrij=(x,nr)=>{
    const url='/dashboard?regieview=gesprek&amp;project='+encodeURIComponent(r.id)+'&amp;taak='+encodeURIComponent(x.id);
    const h=periode==='dag'?x.dagplan:x.weekplan;
    const compact=v=>String(v||'').length>88?String(v).slice(0,87)+'…':String(v||'');
    // Zelfde kaart als elke OnO (Henkjan 1 dec 2026); zonder voorspelling in cijfers geen OnO: niet tonen, niet doen.
    if(!/\d/.test(String(h.outcome||''))||/onbekend|open\b/i.test(String(h.outcome||'')))return '';
    const rijK=(l,v)=>'<span class="ono-kaartregel"><span class="ono-kaartlabel">'+l+'</span><span>'+esc(v)+'</span></span>';
    return '<div class="output-card ono-taak" data-ono-lijst="'+esc(x.volgorde.lijst)+'"><div class="ono-kaarttitel"><span class="ono-rijtitel">'+esc(compact(String((x.titel||h.output)||'').replace(/^\s*OnO\b\s*(\([^)]*\)\s*)?([a-z0-9]{6}\s*:\s*)?/i,'').replace(/\bOnO\s+[a-z0-9]{6}\b:?\s*/gi,'').replace(/\s*\bOnO('s)?\b/g,'')))+'</span><span class="ono-kaartknoppen"><span class="ono-fase">'+esc(x.status==='bezig'?'In uitvoering':'Gepland')+'</span></span></div><details class="ono-rij"><summary class="ono-kaart">'+rijK('Waarom',h.basis?'Omdat '+String(h.basis).charAt(0).toLowerCase()+String(h.basis).slice(1):'Opdracht van Henkjan')+rijK('Voorspelling',h.outcome)+rijK('Output',h.output||x.titel)+rijK('Evaluatie',h.meetmoment?'Uitkomst zichtbaar op '+datum(h.meetmoment):'Uitkomst zichtbaar bij de dagmeting')+'</summary><div class="ono-inhoud"><p>'+esc(x.label)+'</p><p>'+esc(x.titel)+'</p><p>'+esc(h.output)+'</p><p>'+esc(h.outcome)+'</p><p>'+esc(h.basis)+'</p>'+(x.resultaat?'<p>'+esc(x.resultaat)+'</p>':'')+'<a class="choice" href="'+url+'">Volgen</a></div></details></div>';
  };
  const kaart=(x,nr)=>x.opdracht?taakrij(x,nr):maakDoeloHtml(s,{kaart:x,compact:true,nummer:nr,nu:s.gemaakt});
  const vandaag=open.filter(x=>dagRef(x)===dag);
  const ouder=open.filter(x=>dagRef(x)!==dag);
  const vaste=r.regie?.dagoutput||[], hweek=r.regie?.horizonnen?.week||{},hdag=r.regie?.horizonnen?.dag||{};
  const weekwerk=r.regie?.weekwerk||[];
  const weekStart=dag&&new Date(Date.parse(dag)-((new Date(dag).getUTCDay()+6)%7)*86400000).toISOString().slice(0,10);
  const weekEind=weekStart&&new Date(Date.parse(weekStart)+6*86400000).toISOString().slice(0,10);
  const weekLabel=datum(weekStart)+' – '+datum(weekEind);
  const weekDoel=hweek.waarde!=null&&['benodigd','bestaand-doel','voorstel'].includes(hweek.type)&&(!hweek.einddatum||hweek.einddatum>=weekStart&&hweek.einddatum<=weekEind)?
    (hweek.type==='benodigd'?'Benodigd voor het maanddoel':hweek.type==='voorstel'?'Voorgesteld weekdoel':'Weekdoel')+' · '+fmt(hweek.waarde)+' '+(hweek.eenheid||''):null;
  const deel=weekF.doelmaand;
  const vergelijk=deel && r.id==='kdp' && deel.maand===g.datum?.slice(0,7) && hweek.type==='benodigd' && hweek.einddatum===deel.tot && Number.isFinite(hweek.waarde) && /winst/i.test(hweek.eenheid||'') ?
    '<p>Van '+esc(datum(deel.van))+' t/m '+esc(datum(deel.tot))+' verwachten we $ '+fmt(deel.waarden[1])+' royalty vóór kosten.'+
     (deel.waarden[2]<hweek.waarde?' Zelfs het gunstige scenario ligt vóór aftrek van kosten $ '+fmt(hweek.waarde-deel.waarden[2])+' onder het benodigde nettobedrag.':'')+'</p>':'';
  const vasteTekst=vaste.map(x=>x.wat).filter(Boolean).join(' ');
  const geplandInWeek=[...new Set(weekwerk.filter(x=>x.dag>=weekStart&&x.dag<=weekEind).map(x=>x.titel).filter(Boolean))];
  const weekoutput=(!hweek.einddatum||hweek.einddatum>=weekStart&&hweek.einddatum<=weekEind?hweek.output:'')|| (hweek.type==='uitvoering'&&hweek.tekst) || (geplandInWeek.length?geplandInWeek.slice(0,3).join(' · '):vasteTekst) || 'Er is nog geen weekoutput vastgelegd.';
  const dagoutput=vandaag.map(x=>x.titel||x.wat).slice(0,3).join(' · ')||vasteTekst||hdag.tekst||'Nog geen dagopdracht vastgelegd.';
  const vragen = (s.vragen || []).filter(q=>q.project===r.id);
  const lesson = regels.map(x=>x.evaluatie||x.vorigeEvaluatie).filter(x=>x?.les).sort((a,b)=>String(b.gezien).localeCompare(String(a.gezien)))[0];
  const next = open.find(x=>x.toets||x.leervraag);
  const titel = f.model==='kdp-royalty'?'Hoeveel royalty verwachten we?':f.model==='activatieproef' ? 'Hoeveel mensen ronden de Nexy-route af?' : f.model==='reactieproef' ? 'Hoeveel mensen reageren vandaag?' : 'Welke uitkomst verwachten we?';
  const cijfers=(fc)=>['Ongunstig','Verwacht','Gunstig'].map((v,i)=>'<div class="ono-getal'+(i===1?' midden':'')+'"><span>'+v+'</span><strong>'+fmt(fc.waarden[i])+'</strong></div>').join('');
  const ramingTekst=fc=>Number.isFinite(fc.waarden[1])?fmt(fc.waarden[1])+' '+fc.eenheid+(Number.isFinite(fc.waarden[0])&&Number.isFinite(fc.waarden[2])?' ('+fmt(fc.waarden[0])+' tot '+fmt(fc.waarden[2])+')':''):'De gezamenlijke uitkomst is nog niet te ramen.';
  const taken=(r.regie?.opdrachtOnos||[]).filter(x=>x.dag<=dag&&x.weekplan&&x.dagplan&&!x.metOutput).map(x=>{
    const status={bezig:'bezig',klaar:'geregistreerd',jij:'geblokkeerd',wacht:'gepland'}[x.status]||'gepland';
    const w={...x,status,opdracht:true,project:r.id,ref:'taak:'+x.id,planMeetmoment:x.tot?x.tot+'T23:59:59-04:00':null};
    w.volgorde=onoWerkstand(w,nuMs);w.label={bezig:x.voortgang?.bevinding?'Bevinding gemeld':'Opgepakt',wacht:'Wacht op uitvoerder',jij:'Jouw besluit nodig',klaar:'Resultaat gemeld'}[x.status]||w.volgorde.label;return w;
  });
  const alle=[...regels.filter(x=>!['verwijder','opruimen'].includes(x.sturing?.wens)).map(x=>({...x,volgorde:x.volgorde||onoWerkstand(x,nuMs)})),...taken].sort(vergelijkOnowerk);
  const perLijst=lijst=>alle.filter(x=>x.volgorde.lijst===lijst);
  const werk=perLijst('werk'),wacht=perLijst('wacht'),evaluatie=perLijst('evaluatie'),afgerond=perLijst('geleerd');
  const moment=x=>x.evaluatie?.volgendeToets||x.verwachting?.meetmoment||x.planMeetmoment||null;
  const tijd=x=>Date.parse(moment(x))||Infinity;
  const aanHetKoken=[...werk.filter(x=>x.status==='bezig'),...evaluatie]
    .sort((a,b)=>(tijd(a)-tijd(b))||vergelijkOnowerk(a,b));
  const geplandeTaken=new Set((r.regie?.opdrachtOnos||[]).map(x=>x.id));
  const wachtOpPlan=[...new Map((s.berichten||[]).filter(x=>x.project===r.id&&x.rol==='jij'&&
    x.taak&&/^Plan bijsturen · /.test(x.tekst)&&!geplandeTaken.has(x.taak)&&
    ['wacht','bezig','jij'].includes(s.opdrachten?.[x.taak]?.status)).map(x=>[x.taak,x])).values()].reverse();
  const koken=aanHetKoken.map(x=>{
    return x.opdracht?taakrij(x):maakDoeloHtml(s,{kaart:x,compact:true,snapshot:true,nu:s.gemaakt});
  }).join('')+wachtOpPlan.map(x=>'<p class="ono-weekdag"><a href="/dashboard?regieview=gesprek&amp;project='+encodeURIComponent(r.id)+'&amp;taak='+encodeURIComponent(x.taak)+'">'+esc(x.tekst.split(' · ')[1]||'OnO-voorstel')+'</a><br>Opleverdatum en meetmoment worden getoetst.</p>').join('');
  const lijst=(xs,nummers=false)=>xs.map((x,i)=>kaart(x,nummers?i+1:null)).join('');
  const weekLijst=weekStart?Array.from({length:7},(_,i)=>{
    const d=new Date(Date.parse(weekStart)+i*86400000).toISOString().slice(0,10);
    const regels=weekwerk.filter(w=>w.dag===d), afgelopen=d<dag;
    const bron=regels.length?regels.map(w=>'<p><strong>'+esc(w.titel)+'</strong>'+(w.bijdrage?' · '+esc(w.bijdrage):'')+'</p>').join(''):
      '<p>'+esc(afgelopen?'Een gedateerd dagplan ontbreekt voor deze dag.':vasteTekst?'Vaste dagopdracht · '+vasteTekst:'De concrete dagoutput moet nog worden ingevuld.')+'</p>';
    return '<details class="ono-weekdag"><summary>'+esc((d===dag?'Vandaag · ':'')+datum(d))+' · '+(regels.length?regels.length+' '+(regels.length===1?'actie':'acties'):afgelopen?'geen dagplan':vasteTekst?'vaste dagopdracht':'planning open')+'</summary>'+bron+'</details>';
  }).join(''):'';
  const knop = (t,k,extra='') => '<button type="button" class="choice '+extra+'" data-ono="'+k+'">'+t+'</button>';
  const ontvangst = (s.berichten||[]).slice().reverse().find(x=>x.project===r.id && x.rol==='jij' && /^Plan bijsturen · /.test(x.tekst) && x.taak);
  const laatst = ontvangst && s.opdrachten?.[ontvangst.taak];
  const actieStatus = {wacht:'Ontvangen · wacht op een uitvoerder',bezig:'Een uitvoerder werkt aan je verzoek',jij:'Je uitvoerder heeft een vraag',klaar:'Je uitvoerder heeft geantwoord',weg:'Gesloten'};
  const voorstel = f.model === 'activatieproef' ? '<div class="ono-proef"><strong>Voorstel voor de proef</strong><p>Laat '+f.starters+' onafhankelijke mensen de route starten. Zo toetsen we hoeveel mensen zelfstandig de eindstap halen.</p>'+knop('Kies de omvang van de proef','meer')+'</div>' : '';
  const telling=vandaag.length?vandaag.length+' '+(vandaag.length===1?'actie staat':'acties staan')+' in het dagplan van '+datum(dag)+'.':vasteTekst?'Vandaag geldt de vaste dagopdracht.':'Voor vandaag is nog geen gedateerde opdracht vastgelegd.';
  const meetactie=(r.actie?.soort==='measure'||r.actie?.soort==='forecast')?'<button class="choice" type="button" data-doelo-action="meting">'+esc(r.actie.label||'Laat de meting controleren')+'</button>':'';
  const periodeKeuze=Object.entries(namen).map(([k,v])=>'<button type="button" data-ono-periode="'+k+'" aria-pressed="'+(k===periode)+'">'+v+'</button>').join('');
  const h=r.regie?.horizonnen?.[periode]||{};
  const langer='<section class="ono-uitkomst"><h2>'+esc(namen[periode])+'-OnO'+(h.einddatum?' · t/m '+esc(datum(h.einddatum))+' '+esc(h.einddatum.slice(0,4)):'')+'</h2><p><strong>Outcome</strong> · '+esc(h.type==='bestaand-doel'&&Number.isFinite(h.waarde)?fmt(h.waarde)+' '+h.eenheid:h.type==='benodigd'?'Benodigd · '+fmt(h.waarde)+' '+h.eenheid:h.type==='voorstel'?'Voorstel · '+(h.tekst||'Doel nog te kiezen'):'Voor deze termijn is nog geen doel vastgelegd.')+'</p>'+
    '<p><strong>Verwachting</strong> · '+esc(ramingTekst(f))+'</p>'+(f.waarden.some(Number.isFinite)?'<div class="ono-scenarios">'+cijfers(f)+'</div>':'')+
    '<p>'+esc(f.soort)+' · '+esc(f.reden)+'</p><p><strong>Bijdrage van het werk</strong> · '+esc(h.bijdrage||h.output||'De specifieke bijdrage aan deze termijn moet nog worden onderbouwd.')+'</p><details><summary>Verband met de week</summary><p>'+esc(weekoutput)+'</p><p>'+esc(ramingTekst(weekF))+'</p></details></section>';
  // Distributie (Henkjan 1 dec 2026: "projecten zelf ook de distributie laten zien"): project Distributie toont de hele kanalenkaart, elk project zijn eigen rij (Todayin: per kanaal).
  const distIds=r.onderdelen&&r.onderdelen.length?r.onderdelen.map(o=>o.id):[r.id];
  const distHtml=typeof kanalenKaartHtml==='function'&&s.kanalenKaart?(r.id==='distributie'?kanalenKaartHtml(s.kanalenKaart):kanalenKaartHtml(s.kanalenKaart,distIds)):'';
  return '<article class="ono-bord" data-doelo-current="'+esc(r.id)+'" data-periode="'+periode+'"><div class="ono-kop"><h1>'+esc(r.naam)+'</h1><div class="ono-perioden" role="group" aria-label="Periode">'+periodeKeuze+'</div></div>'+
    (r.id==='distributie'?distHtml:'')+
    (r.id==='kosten'||r.id==='dashboard'?capaciteitHtml(s.capaciteit):'')+
    (r.id==='dashboard'?proces:'')+(vragen.length?'<section class="ono-vraag"><h2>Jouw besluit nodig</h2><p>'+esc(vragen[0].vraag)+'</p>'+knop(vragen.length===1?'Beantwoord de vraag':'Bekijk de '+vragen.length+' vragen','vragen')+'</section>':'')+(kortetermijn?
    '<section class="ono-uitkomst"><div class="ono-kop"><h2>'+(periode==='dag'?'Dag-OnO · '+esc(datum(dag)):'Week-OnO · '+esc(weekLabel))+'</h2><span>'+esc(r.naam)+'</span></div>'+
    '<p><strong>'+(periode==='dag'?'Dagoutput':'Weekoutput')+'</strong> · '+esc(periode==='dag'?dagoutput:weekoutput)+'</p>'+
    '<h3 class="ono-prognose">'+esc(titel)+'</h3>'+
    (f.waarden.some(Number.isFinite)?'<div class="ono-scenarios" aria-label="Drie scenario’s">'+cijfers(f)+'</div><div class="ono-duiding"><strong>'+esc(f.eenheid)+'</strong><span>'+esc(f.soort)+'</span></div>':'<p><strong>Verwachte uitkomst</strong> · De gezamenlijke uitkomst is nog niet te ramen. De verwachte bijdrage staat per actie hieronder.</p>')+
    (f.model==='kdp-royalty'?'<p>De winst over deze periode is nog niet geraamd. Voor nettowinst trekken we alle advertenties en overige kosten van de royalty af.</p>':'')+
    '<details class="ono-basis"><summary>Waarop is dit gebaseerd?</summary><p>'+esc(f.reden)+'</p>'+(f.model==='kdp-royalty'?'<p><a href="/oversight">Bekijk de KDP-bron</a></p>':'')+meetactie+'</details>'+
    (r.onderdelen&&r.onderdelen.length>1?'<p class="ono-doel"><strong>Kanalen</strong></p>'+r.onderdelen.map(o=>'<p>'+esc(({curacao:'Curaçao Day',wam:'We Are Many',youandai:'You and AI'})[o.id]||o.naam)+' · '+esc(o.doel&&Number.isFinite(o.doel.waarde)?fmt(o.doel.waarde)+' '+(o.doel.eenheid||'')+(o.doel.datum?' op '+datum(o.doel.datum):''):(o.doel&&o.doel.tekst)||'doel nog af te spreken')+'</p>').join(''):'<p class="ono-doel">Projectdoel · <strong>'+esc(doel)+'</strong></p>')+'<p>Gemeten stand · '+(voorStart?esc(nu.label||'De doelperiode is nog niet begonnen.'):gemeten?esc(fmt(nu.waarde)+' '+(g.eenheid||'')+(nu.kwaliteit==='onbevestigd'?' (onbevestigd)':'')):'<strong>onbekend</strong>')+'</p></section>'+
    '<details class="ono-verband"><summary>'+(periode==='dag'?'Zo draagt vandaag bij aan de week':'De bijdrage van vandaag')+'</summary>'+
    '<p><strong>'+(periode==='dag'?'Weekoutput · '+esc(weekLabel):'Dagoutput · '+esc(datum(dag)))+'</strong> · '+esc(periode==='dag'?weekoutput:dagoutput)+'</p>'+
    '<p><strong>'+(periode==='dag'?'Verwachte weekuitkomst':'Verwachte daguitkomst')+'</strong> · '+esc(ramingTekst(periode==='dag'?weekF:dagF))+'</p>'+
    (weekDoel?'<p>'+esc(weekDoel)+'</p>':'')+vergelijk+
    (f.model==='kdp-royalty'?'<p>De royalty van vandaag telt één keer mee in het weekbedrag. Voor het maanddoel tellen alleen opbrengsten en kosten binnen de doelmaand.</p>':hweek.bijdrage&&(!hweek.einddatum||hweek.einddatum>=weekStart&&hweek.einddatum<=weekEind)?'<p>'+esc(hweek.bijdrage)+'</p>':'')+'</details>'+
    (periode==='week'?'<details class="ono-weekplanning"><summary>Dag-OnO’s in deze week</summary>'+weekLijst+'</details>':''):langer)+
    (r.id!=='distributie'&&distHtml?'<section class="ono-dist">'+distHtml+'</section>':'')+
    '<div class="ono-stuurregel">'+knop('Opdracht voor dit project','eigen')+'</div>'+
    '<section class="ono-werklijst"><h2>1 · In uitvoering · '+(werk.length+wacht.length)+'</h2>'+(werk.length||wacht.length?lijst(werk,true)+lijst(wacht):'<p>Er staat geen OnO in uitvoering.</p>')+wachtOpPlan.map(x=>'<p class="ono-weekdag"><a href="/dashboard?regieview=gesprek&amp;project='+encodeURIComponent(r.id)+'&amp;taak='+encodeURIComponent(x.taak)+'">'+esc(x.tekst.split(' · ')[1]||'OnO-voorstel')+'</a> · wordt ingepland</p>').join('')+'</section>'+(evaluatie.length?'<section class="ono-werklijst" id="evaluatie"><h2>2 · In evaluatie · '+evaluatie.length+'</h2>'+lijst(evaluatie)+'</section>':'')+(afgerond.length?'<details class="ono-extra"><summary>3 · Gemeten · '+afgerond.length+'</summary>'+lijst(afgerond)+'</details>':'')+
    (voorstel?'<details class="ono-extra"><summary>Proef bijsturen</summary>'+voorstel+'</details>':'')+
    '<div><aside><section>'+
    (ontvangst?'<div class="ono-ontvangst"><strong>Laatste verzoek</strong><p>'+esc(actieStatus[laatst?.status]||'Ontvangen')+'</p><a href="/dashboard?regieview=gesprek&amp;project='+encodeURIComponent(r.id)+'&amp;taak='+encodeURIComponent(ontvangst.taak)+'">Volg je verzoek</a></div>':'')+'</section>'+
    
    '</aside></div>'+
    '<details class="ono-extra ono-achtergrond"><summary>Bronnen en details</summary>'+maakDoeloHtml(s,{project:r.id,achtergrond:true})+'</details></article>';
}

export const ONO_CSS = `
.dist-scroll{overflow-x:auto;margin:8px 0 12px}.dist-tabel{border-collapse:collapse;width:100%;min-width:560px}.dist-tabel th,.dist-tabel td{border:1px solid var(--ink,#000);padding:8px;text-align:left;vertical-align:top}.dist-tabel th{font-weight:600}.dist-proj{border-block-end:1px solid var(--ink,#000);padding:10px 0}.dist-proj>summary{cursor:pointer}.dist-kaart h2{margin:20px 0 8px}.dist-kaart ol,.dist-kaart ul{margin:0 0 12px;padding-left:22px}.dist-kaart li{margin:0 0 10px}.ono-dist{margin:12px 0 20px}

.ono-werklijst .ono-rij>summary.ono-kaart,.ono-rij>summary.ono-kaart{display:block;padding:12px 4px;min-height:0;list-style:none;cursor:pointer}.ono-kaarttitel{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:12px 4px 0}.ono-kaartknoppen{display:flex;gap:8px;align-items:center;flex-shrink:0}.ono-weg{margin:0}.ono-kaartknoppen .ono-fase,.ono-kaartknoppen .ono-weg{box-sizing:border-box;height:36px!important;min-height:36px!important;display:inline-flex;align-items:center;justify-content:center;height:36px;min-height:36px;min-width:96px;padding:0 14px;border:1px solid;border-radius:18px;font:inherit;font-weight:400;line-height:1}.ono-werklijst .ono-rij>summary.ono-kaart,.ono-rij>summary.ono-kaart{padding-top:6px}.ono-fase{white-space:nowrap}.ono-kaartregel{display:grid;grid-template-columns:110px minmax(0,1fr);gap:8px;margin:2px 0}.ono-kaartlabel{font-weight:600}.ono-balk{display:block;height:8px;border:1px solid;border-radius:6px;overflow:hidden;margin:6px 0 2px;max-width:420px}.ono-balk i{display:block;height:100%;background:var(--ink,#000)}@media(max-width:550px){.ono-kaartregel{grid-template-columns:1fr;gap:0}}
#chat-target{display:none}
.chat-active .ono-chat-tools,.chat-active details.more,.chat-active #chat-target{display:none}
.chat-active #compose{position:sticky;bottom:0;z-index:5;background:var(--bg,white);padding:10px 0 max(10px,env(safe-area-inset-bottom));border-top:1px solid}
.chat-active #status{margin-bottom:0}
#ono-chat-context{overflow-wrap:anywhere}

.ono-dialoog .ono-voorstel-footer{position:sticky;bottom:-20px;background:var(--bg,white);padding:10px 0;border-top:1px solid;z-index:1}
.ono-dialoog .ono-optie{padding:8px 12px;margin:5px 0;border-radius:12px}
.ono-dialoog .ono-optie[aria-pressed=true]{background:var(--ink,black);color:var(--bg,white);box-shadow:none}
.ono-dialoog fieldset{max-height:30dvh;overflow:auto;padding:4px}
.ono-dialoog .ono-vergelijk details{margin-top:8px}

.ono-chat-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px}
#ono-chat-panel{position:fixed;inset:0 0 0 auto;width:min(49vw,720px);overflow:auto;z-index:20;background:var(--bg,white);color:var(--ink,black);border-left:1px solid;padding:20px}
#ono-chat-panel[hidden]{display:none}
.ono-chat-visible .wrap{width:calc(100% - min(49vw,720px));margin-left:0}
.ono-chat-head h2{display:inline-block;margin:0 12px 0 0}
#ono-chat-panel input{font:inherit;color:inherit;background:inherit;border:1px solid;border-radius:12px;padding:8px;width:100%}
#ono-chat-panel [aria-pressed=true]{background:var(--ink,black);color:var(--bg,white)}
@media(max-width:760px){#ono-chat-panel{width:100%;border-left:0;padding:16px}.ono-chat-visible .wrap{width:100%;margin:auto}}

.ono-werklijst .ono-rij>summary{display:grid;box-sizing:border-box;width:100%;align-items:center;list-style:none;line-height:1.3;grid-template-columns:minmax(0,1.3fr) auto minmax(0,1fr) auto;padding:9px 5px;min-height:46px;gap:8px;cursor:pointer}
.ono-werklijst .ono-rij>summary>*{min-width:0;overflow-wrap:break-word}
.ono-werklijst .ono-rij>summary:hover .ono-rijtitel,.ono-werklijst .ono-rij[open]>summary .ono-rijtitel{text-decoration:underline}
.ono-rijzeker{font-size:.82em}
@media(max-width:550px){.ono-werklijst .ono-rij>summary{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:4px 6px}.ono-werklijst .ono-rij>summary>.ono-rijzeker{grid-column:3}}

.wrap:has(.ono-bord){max-width:1000px}.ono-verband,.ono-weekplanning{border-block-end:1px solid;padding:10px 0 16px;margin:0 0 12px}.ono-weekdag{padding:5px 0}.ono-bord .ono-prognose,.ono-bord .ono-doel{margin-top:12px}.ono-bord,.ono-lijst{margin:24px 0}.ono-bord h1,.ono-bord h2,.ono-bord h3{margin:0}.ono-bord p{margin:4px 0 8px}.ono-kop,.ono-duiding{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ono-perioden{display:inline-flex;border:1px solid;border-radius:24px;padding:3px}.ono-perioden button{border:0;border-radius:24px;background:var(--bg);padding:6px 18px;min-height:36px}.ono-perioden [aria-pressed=true],.ono-getal.midden{background:var(--ink);color:var(--bg)}.ono-uitkomst,.ono-sturen,.ono-vraag{border:1px solid;border-radius:18px;padding:20px;margin:14px 0}.ono-scenarios{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid;border-radius:14px;overflow:hidden;margin:16px 0 8px}.ono-getal{display:flex;flex-direction:column;gap:4px;padding:12px 14px}.ono-getal+.ono-getal{border-left:1px solid var(--ink)}.ono-getal strong{font-variant-numeric:tabular-nums}.ono-basis{margin:12px 0 0}.ono-bord summary{cursor:pointer;width:fit-content}.ono-kolommen{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(220px,1fr);gap:24px}.ono-werk{padding-top:12px}.ono-bord .output-card{padding:14px 0}.ono-werk>.output-card>.ono-status{margin:0 0 5px}.ono-bord .output-details{margin-top:8px}.ono-sturen .choice{display:flex;width:100%;margin-top:8px}.ono-extra,.ono-proef,.ono-ontvangst{margin:12px 0;padding-top:12px;border-top:1px solid}.ono-proef{border:1px dashed;border-radius:14px;padding:14px}.ono-achtergrond{margin-top:18px}.ono-extra summary{font-weight:600}.ono-dialoog{padding:20px;border:1px solid;border-radius:18px;background:var(--bg);color:var(--ink);width:min(500px,calc(100% - 24px));max-height:90vh;overflow:auto}.ono-dialoog::backdrop{background:rgba(0,0,0,.28)}.ono-dialoog label{display:block;margin:8px 0}.ono-dialoog [hidden]{display:none}.ono-optie{display:block;width:100%;margin:8px 0;padding:12px 14px;border:1px solid;border-radius:14px;background:var(--bg);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.ono-optie span,.ono-ondertitel{display:block;font-size:.9rem;font-weight:normal;margin-top:4px}.ono-optie span:empty{display:none}.ono-optie[aria-pressed=true]{background:var(--ink,#000);color:var(--bg,#fff)}.ono-optie[aria-pressed=true] strong::after{content:" ✓"}.ono-dialoog textarea{width:100%;padding:10px;border:1px solid;border-radius:12px;resize:vertical}.ono-dialoog fieldset{border:0;padding:0;margin:12px 0}.ono-dialoog legend{font-weight:600}.ono-dialoog .ono-vergelijk{border-block:1px solid;padding:10px 0;margin:12px 0}.ono-dialoog .ono-vergelijk p{margin:3px 0}.ono-dialoog .actions{margin-bottom:0}.ono-werk .output-feedback:empty{display:none}.ono-uitkomst,.ono-kolommen,.ono-dialoog{overflow-wrap:anywhere}
@media(max-width:660px){.ono-kolommen{grid-template-columns:1fr;gap:0}.ono-werk{order:2}.ono-kolommen aside{display:contents}.ono-sturen{order:1;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px}.ono-sturen h2,.ono-sturen .ono-ontvangst{width:100%}.ono-sturen>p{display:none}.ono-sturen .choice{width:auto;margin:0;padding:6px 12px}.ono-vraag{order:0}.ono-kolommen aside>.ono-extra{order:3}.ono-getal{padding:9px}.ono-uitkomst{padding:14px}.ono-duiding{gap:2px 12px}.ono-bord{margin:16px 0}}

.ono-perioden{flex-wrap:wrap}.ono-stuurregel{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 20px}.ono-werklijst{margin:20px 0 28px}.ono-werklijst h2{padding-bottom:8px}.ono-bord .output-card:has(.ono-rij){position:relative;border:0;border-top:1px solid;padding:0}.ono-rij{margin:0}.ono-rij>summary::-webkit-details-marker{display:none}.ono-rang,.ono-rijstatus,.ono-rijtitel{font-weight:600}.ono-rijactie{position:absolute;top:8px;right:0;margin:0;min-height:36px;padding:4px 11px;border-radius:20px}.ono-inhoud{padding:7px 12px 16px 26px;border-left:1px solid;margin:0 0 12px 8px}.ono-inhoud .actions{margin:8px 0}.ono-bord .output-feedback:empty{display:none}.ono-verband summary,.ono-weekplanning summary{font-weight:600}.ono-stuurregel .choice{margin:0}.ono-bord .ono-rij>summary:focus-visible .ono-kaartlabel{text-decoration:underline}.ono-rijactie:focus-visible{border-width:2px}.ono-rijbron{overflow-wrap:anywhere}
@media(max-width:820px){.ono-perioden button{padding:5px 12px}}
@media(max-width:540px){.ono-rijactie{padding:4px 8px;min-height:36px}.ono-inhoud{padding-left:10px}.ono-rang{grid-column:1;grid-row:1}.ono-perioden{border-radius:12px}}
`;
