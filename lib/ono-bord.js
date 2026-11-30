// The executive page serializes these pure functions for the browser as well.
import { maakDoeloHtml } from './doelo-view.js';

export function onoRaming(r, dag, periode, keuze = '') {
  const g = r.doel || {}, f = r.verwacht || {}, week = periode === 'week';
  const datum = String(dag || '').slice(0, 10);
  const weekEind = datum && Number.isFinite(Date.parse(datum)) ? new Date(Date.parse(datum) + ((7-new Date(datum).getUTCDay())%7) * 86400000).toISOString().slice(0, 10) : '';
  const tot = week ? weekEind : datum;
  const metric = { waarden: [null, null, null], eenheid: g.eenheid || 'resultaten', soort: 'Raming ontbreekt', reden: 'Er zijn nog te weinig vergelijkbare metingen voor deze periode.', tot };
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
  if (!r) {
    return maakDoeloHtml(s,{...opt,bordLijst:true});
  }
  const periode = ['dag','week'].includes(opt.periode) ? opt.periode : ['sharedby','kdp'].includes(r.id) ? 'dag' : 'week';
  const dag = s.sturing?.dag || (s.gemaakt && new Date(Date.parse(s.gemaakt)-4*3600000).toISOString().slice(0,10));
  const dagF=onoRaming(r,dag,'dag'),weekF=onoRaming(r,dag,'week');
  const f = periode==='dag'?dagF:weekF, g = r.doel || {}, nu = r.nu || {};
  const voorStart=nu.kwaliteit==='nog-niet-begonnen';
  const gemeten=Number.isFinite(nu.waarde)&&!voorStart&&!['onbekend','gemengd'].includes(nu.kwaliteit);
  const winstmaand=r.id==='kdp'&&/^\$ winst in (\d{4}-\d{2})$/.exec(g.eenheid||'')?.[1];
  const doel=winstmaand&&Number.isFinite(Date.parse(winstmaand+'-01'))&&Number.isFinite(g.waarde)?'$ '+fmt(g.waarde)+' nettowinst in '+new Date(winstmaand+'-15T12:00:00Z').toLocaleDateString('nl-NL',{month:'long',year:'numeric',timeZone:'America/Curacao'}):
    Number.isFinite(g.waarde)?fmt(g.waarde)+' '+(g.eenheid||'')+(g.datum?' op '+datum(g.datum):''):g.tekst||'Doel nog te bepalen';
  const regels = r.output?.inzet || [], klaar = x=>['klaar','geregistreerd'].includes(x.status);
  const open = regels.filter(x=>!klaar(x)), geleverd = regels.filter(klaar);
  const dagRef=x=>String(x.ref||'').match(/^plan:(\d{4}-\d{2}-\d{2}):/)?.[1]||'';
  const kaart=x=>maakDoeloHtml(s,{kaart:x,compact:true,nu:s.gemaakt});
  const vandaag=open.filter(x=>dagRef(x)===dag);
  const ouder=open.filter(x=>dagRef(x)!==dag);
  const kaartlijst=xs=>xs.slice(0,4).map(kaart).join('')+(xs.length>4?'<details class="ono-extra"><summary>Overige acties ('+(xs.length-4)+')</summary>'+xs.slice(4).map(kaart).join('')+'</details>':'');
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
  const werk=kaartlijst(vandaag);
  const uitEerdere=ouder.length?'<details class="ono-extra"'+(!vandaag.length?' open':'')+'><summary>Openstaande acties uit eerdere plannen en registers ('+ouder.length+')</summary>'+kaartlijst(ouder)+'</details>':'';
  const vragen = (s.vragen || []).filter(q=>q.project===r.id);
  const lesson = regels.map(x=>x.evaluatie||x.vorigeEvaluatie).filter(x=>x?.les).sort((a,b)=>String(b.gezien).localeCompare(String(a.gezien)))[0];
  const next = open.find(x=>x.toets||x.leervraag);
  const titel = f.model==='kdp-royalty'?'Hoeveel royalty verwachten we?':f.model==='activatieproef' ? 'Hoeveel mensen ronden de Nexy-route af?' : f.model==='reactieproef' ? 'Hoeveel mensen reageren vandaag?' : 'Welke uitkomst verwachten we?';
  const cijfers=(fc)=>['Ongunstig','Verwacht','Gunstig'].map((v,i)=>'<div class="ono-getal'+(i===1?' midden':'')+'"><span>'+v+'</span><strong>'+fmt(fc.waarden[i])+'</strong></div>').join('');
  const ramingTekst=fc=>Number.isFinite(fc.waarden[1])?fmt(fc.waarden[1])+' '+fc.eenheid+(Number.isFinite(fc.waarden[0])&&Number.isFinite(fc.waarden[2])?' ('+fmt(fc.waarden[0])+' tot '+fmt(fc.waarden[2])+')':''):'De gezamenlijke uitkomst is nog niet te ramen.';
  const opdrachtOnos=(r.regie?.opdrachtOnos||[]).filter(x=>periode==='dag'?x.dag===dag:x.dag<=weekEind&&x.tot>=weekStart);
  const opdrachtrijen=opdrachtOnos.map(x=>{
    const h=periode==='dag'?x.dagplan:x.weekplan;if(!h?.output||!h.outcome)return '';
    return '<details class="ono-extra"><summary>Opdracht · '+esc(h.output)+'</summary><p><strong>Verwachte uitkomst</strong> · '+esc(h.outcome)+'</p><p>'+esc(h.basis)+'</p><a href="/dashboard?regieview=gesprek&amp;project='+encodeURIComponent(r.id)+'&amp;taak='+encodeURIComponent(x.id)+'">Bekijk deze opdracht</a></details>';
  }).join('');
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
  const periodeKeuze = ['dag','week'].map(k=>'<button type="button" data-ono-periode="'+k+'" aria-pressed="'+(k===periode)+'">'+(k==='dag'?'Dag':'Week')+'</button>').join('');
  return '<article class="ono-bord" data-doelo-current="'+esc(r.id)+'" data-periode="'+periode+'"><div class="ono-kop"><h1>'+esc(r.naam)+'</h1><div class="ono-perioden" role="group" aria-label="Periode">'+periodeKeuze+'</div></div>'+
    '<section class="ono-uitkomst"><div class="ono-kop"><h2>'+(periode==='dag'?'Dag-OnO · '+esc(datum(dag)):'Week-OnO · '+esc(weekLabel))+'</h2><span>'+esc(r.naam)+'</span></div>'+
    '<p><strong>'+(periode==='dag'?'Dagoutput':'Weekoutput')+'</strong> · '+esc(periode==='dag'?dagoutput:weekoutput)+'</p>'+
    '<h3 class="ono-prognose">'+esc(titel)+'</h3>'+
    (f.waarden.some(Number.isFinite)?'<div class="ono-scenarios" aria-label="Drie scenario’s">'+cijfers(f)+'</div><div class="ono-duiding"><strong>'+esc(f.eenheid)+'</strong><span>'+esc(f.soort)+'</span></div>':'<p><strong>Verwachte uitkomst</strong> · De gezamenlijke uitkomst is nog niet te ramen. De verwachte bijdrage staat per actie hieronder.</p>')+
    (f.model==='kdp-royalty'?'<p>De winst over deze periode is nog niet geraamd. Voor nettowinst trekken we alle advertenties en overige kosten van de royalty af.</p>':'')+
    '<details class="ono-basis"><summary>Waarop is dit gebaseerd?</summary><p>'+esc(f.reden)+'</p>'+(f.model==='kdp-royalty'?'<p><a href="/oversight">Bekijk de KDP-bron</a></p>':'')+meetactie+'</details>'+
    '<p class="ono-doel">Projectdoel · <strong>'+esc(doel)+'</strong></p><p>Gemeten stand · '+(voorStart?esc(nu.label||'De doelperiode is nog niet begonnen.'):gemeten?esc(fmt(nu.waarde)+' '+(g.eenheid||'')+(nu.kwaliteit==='onbevestigd'?' (onbevestigd)':'')):'<strong>onbekend</strong>')+'</p></section>'+
    '<section class="ono-verband"><h2>'+(periode==='dag'?'Zo draagt vandaag bij aan de week':'De bijdrage van vandaag')+'</h2>'+
    '<p><strong>'+(periode==='dag'?'Weekoutput · '+esc(weekLabel):'Dagoutput · '+esc(datum(dag)))+'</strong> · '+esc(periode==='dag'?weekoutput:dagoutput)+'</p>'+
    '<p><strong>'+(periode==='dag'?'Verwachte weekuitkomst':'Verwachte daguitkomst')+'</strong> · '+esc(ramingTekst(periode==='dag'?weekF:dagF))+'</p>'+
    (weekDoel?'<p>'+esc(weekDoel)+'</p>':'')+vergelijk+
    (f.model==='kdp-royalty'?'<p>De royalty van vandaag telt één keer mee in het weekbedrag. Voor het maanddoel tellen alleen opbrengsten en kosten binnen de doelmaand.</p>':hweek.bijdrage&&(!hweek.einddatum||hweek.einddatum>=weekStart&&hweek.einddatum<=weekEind)?'<p>'+esc(hweek.bijdrage)+'</p>':'')+'</section>'+
    (periode==='week'?'<section class="ono-weekplanning"><h2>Dag-OnO’s in deze week</h2>'+weekLijst+'</section>':'')+
    '<div class="ono-kolommen"><section class="ono-werk"><h2>Dagacties en hun verwachte uitkomst</h2><p>'+esc(telling)+'</p>'+
    werk+opdrachtrijen+uitEerdere+voorstel+
    (geleverd.length?'<details class="ono-extra"><summary>Geleverd en geregistreerd ('+geleverd.length+')</summary>'+geleverd.map(kaart).join('')+'</details>':'')+'</section>'+
    '<aside><section class="ono-sturen"><h2>Stuur het plan bij</h2><p>Bekijk eerst wat er verandert.</p>'+knop('Meer output','meer','primary')+knop('Betere output','beter')+knop('Eigen instructie','eigen')+
    (ontvangst?'<div class="ono-ontvangst"><strong>Laatste verzoek</strong><p>'+esc(actieStatus[laatst?.status]||'Ontvangen')+'</p><a href="/dashboard?regieview=gesprek&amp;project='+encodeURIComponent(r.id)+'&amp;taak='+encodeURIComponent(ontvangst.taak)+'">Volg je verzoek</a></div>':'')+'</section>'+
    (vragen.length?'<section class="ono-vraag"><h2>Jouw besluit nodig</h2><p>'+esc(vragen[0].vraag)+'</p>'+knop(vragen.length===1?'Beantwoord de vraag':'Bekijk de '+vragen.length+' vragen','vragen')+'</section>':'')+
    '<details class="ono-extra"><summary>Volgende toets en les</summary><p>'+esc(next?.toets || (f.model==='activatieproef'?'Tel unieke starters en afronders. Controleer bij welke stap mensen afhaken.':'Vergelijk de voorspelling met het resultaat uit de meetbron.'))+'</p><p>'+esc(lesson?'Laatste les · '+lesson.les:next?.leervraag||'Gebruik de gemeten afwijking bij de volgende voorspelling.')+'</p></details></aside></div>'+
    '<details class="ono-extra ono-achtergrond"><summary>Projectafspraken, bronnen en tempo</summary>'+maakDoeloHtml(s,{project:r.id,achtergrond:true})+'</details></article>';
}

export const ONO_CSS = `
.wrap:has(.ono-bord){max-width:1000px}.ono-verband,.ono-weekplanning{border-block-end:1px solid;padding:10px 0 16px;margin:0 0 12px}.ono-weekdag{padding:5px 0}.ono-bord .ono-prognose,.ono-bord .ono-doel{margin-top:12px}.ono-bord,.ono-lijst{margin:24px 0}.ono-bord h1,.ono-bord h2,.ono-bord h3{margin:0}.ono-bord p{margin:4px 0 8px}.ono-kop,.ono-duiding{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ono-perioden{display:inline-flex;border:1px solid;border-radius:24px;padding:3px}.ono-perioden button{border:0;border-radius:24px;background:var(--bg);padding:6px 18px;min-height:36px}.ono-perioden [aria-pressed=true],.ono-getal.midden{background:var(--ink);color:var(--bg)}.ono-uitkomst,.ono-sturen,.ono-vraag{border:1px solid;border-radius:18px;padding:20px;margin:14px 0}.ono-scenarios{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid;border-radius:14px;overflow:hidden;margin:16px 0 8px}.ono-getal{display:flex;flex-direction:column;gap:4px;padding:12px 14px}.ono-getal+.ono-getal{border-left:1px solid var(--ink)}.ono-getal strong{font-variant-numeric:tabular-nums}.ono-basis{margin:12px 0 0}.ono-bord summary{cursor:pointer;width:fit-content}.ono-kolommen{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(220px,1fr);gap:24px}.ono-werk{padding-top:12px}.ono-bord .output-card{padding:14px 0}.ono-werk>.output-card>.ono-status{margin:0 0 5px}.ono-bord .output-details{margin-top:8px}.ono-sturen .choice{display:flex;width:100%;margin-top:8px}.ono-extra,.ono-proef,.ono-ontvangst{margin:12px 0;padding-top:12px;border-top:1px solid}.ono-proef{border:1px dashed;border-radius:14px;padding:14px}.ono-achtergrond{margin-top:18px}.ono-extra summary{font-weight:600}.ono-dialoog{padding:20px;border:1px solid;border-radius:18px;background:var(--bg);color:var(--ink);width:min(500px,calc(100% - 24px));max-height:90vh;overflow:auto}.ono-dialoog::backdrop{background:rgba(0,0,0,.28)}.ono-dialoog label{display:block;margin:8px 0}.ono-dialoog input[type=radio]{margin:0 8px 0 0}.ono-dialoog textarea{width:100%;padding:10px;border:1px solid;border-radius:12px;resize:vertical}.ono-dialoog fieldset{border:0;padding:0;margin:12px 0}.ono-dialoog legend{font-weight:600}.ono-dialoog .ono-vergelijk{border-block:1px solid;padding:10px 0;margin:12px 0}.ono-dialoog .ono-vergelijk p{margin:3px 0}.ono-dialoog .actions{margin-bottom:0}.ono-werk .output-feedback:empty{display:none}.ono-uitkomst,.ono-kolommen,.ono-dialoog{overflow-wrap:anywhere}
@media(max-width:660px){.ono-kolommen{grid-template-columns:1fr;gap:0}.ono-werk{order:2}.ono-kolommen aside{display:contents}.ono-sturen{order:1;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px}.ono-sturen h2,.ono-sturen .ono-ontvangst{width:100%}.ono-sturen>p{display:none}.ono-sturen .choice{width:auto;margin:0;padding:6px 12px}.ono-vraag{order:0}.ono-kolommen aside>.ono-extra{order:3}.ono-getal{padding:9px}.ono-uitkomst{padding:14px}.ono-duiding{gap:2px 12px}.ono-bord{margin:16px 0}}
`;
