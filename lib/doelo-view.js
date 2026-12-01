import { onoWerkstand } from './ono-volgorde.js';
// Shared server/browser renderer. Facts remain in the existing project registers.
export function maakDoeloHtml(s, opt = {}) {
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const n=x=>typeof x==='number'&&Number.isFinite(x)?new Intl.NumberFormat('nl-NL',{maximumFractionDigits:2}).format(x):'Onbekend';
  const valid=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
  const date=x=>valid(x)?new Date(x.length===10?x+'T12:00:00-04:00':x).toLocaleDateString('nl-NL',{day:'numeric',month:'short',timeZone:'America/Curacao'}):'datum ontbreekt';
  const time=x=>valid(x)?new Date(x).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit',timeZone:'America/Curacao'}):'';
  const clean=x=>String(x||'').replace(/\b(?:doelo|goalo)(?:[’']s)?\b/gi,'outcome');
  const short=(x,len=125)=>{x=clean(x);return x.length>len?x.slice(0,len-1)+'…':x;};
  const deliveryText=x=>short(String(x||'').replace(/\s+Commit\s+.*$/i,'').replace(/\s*\([a-f0-9]{7,40}\)/gi,''));
  const owner=x=>String(x||'Centrale regie').replace(/^Bestaande\s+/i,'').replace(/,?\s*taak\s*[a-z0-9]{5,10}\b/gi,'').trim();
  const unit=(v,u)=>{let t=String(u||'').replace('gekwalificeerde organische bezoeken per 7 volledige Curaçaose dagen','organische bezoeken / week').replace('bevestigde organische aankopen per 7 dagen','organische aankopen / week').replace('doorkliks naar store of webapp per dag (7-daags gemiddelde, onbetaald)','onbetaalde doorkliks / dag');return v===1?t.replace(/\bverkopen\b/g,'verkoop'):t;};
  const btn=(text,action)=>'<button type="button" class="choice" data-doelo-action="'+action+'">'+esc(text)+'</button>';
  const rows=s.sturing?.rijen||[],r=opt.mode==='facilitair'?null:rows.find(r=>r.id===opt.project);
  function actual(r){const a=r.nu||{};if(a.kwaliteit==='nog-niet-begonnen')return 'start in december';if(typeof a.waarde!=='number'||['onbekend','gemengd'].includes(a.kwaliteit))return 'onbekend';return n(a.waarde)+(a.kwaliteit==='onbevestigd'?' gemeld':'');}
  function works(r){return r.regie?.dagplan?.doelversie===r.doel?.versie?r.regie.dagplan.werk||[]:[];}
  function horizon(r,key){const x=r.regie?.horizonnen?.[key];if(!x)return key==='dag'?esc(short(r.regie?.dagoutput?.[0]?.wat||'Bron en dagplan worden aangevuld.',90)):'Planning wordt aangesloten.';const prefix={voorstel:'voorstel: ',scenario:'werkpad: ',benodigd:'nodig: ',uitvoering:'output: '}[x.type]||'';return esc(prefix)+(x.waarde!=null?n(x.waarde)+' '+esc(unit(x.waarde,x.eenheid))+(x.einddatum&&key!=='dag'?' · '+date(x.einddatum):''):esc(short(x.tekst||'Bronmeting wordt aangesloten.',100)));}
  function outputCard(x,naam=''){
    const f=x.verwachting||{}, e=x.evaluatie, st=x.sturing||{};
    const done=['klaar','geregistreerd'].includes(x.status);
    const labels={gepland:'Ingepland',bezig:'In uitvoering gemeld',klaar:'Geleverd',geregistreerd:'Geregistreerd',geblokkeerd:'Uitvoering geblokkeerd'};
    const wishes={eerder:'Nu eerst',pauze:'Pauzeren','niet-doen':'Niet doen',doorgaan:'Hervatten'};
    const selected=st.t?st.wens:null;
    const stamp=t=>valid(t)?date(t)+' · '+time(t):'';
    const signed=v=>(v>0?'+':'')+n(v);
    const line=(label,value)=>value?'<p><strong>'+esc(label)+'</strong> '+esc(value)+'</p>':'';
    const control=(label,action)=>{
      const pressed=action===selected;
      const state=wishes[action]?' aria-pressed="'+pressed+'"':'';
      return '<button class="choice" type="button" data-output-action="'+action+'"'+state+(pressed?' aria-disabled="true"':'')+'>'+(pressed?'<span aria-hidden="true">✓ </span>':'')+esc(label)+'</button>';
    };
    const controls=done?'':control(wishes.eerder,'eerder')+control(wishes.pauze,'pauze')+control(wishes['niet-doen'],'niet-doen')+(['pauze','niet-doen','doorgaan'].includes(selected)?control(wishes.doorgaan,'doorgaan'):'');
    const businessUnit=unit(f.waarde,f.eenheid||x.doelEenheid);
    const expected=typeof f.waarde==='number'?signed(f.waarde)+' '+businessUnit+(f.laag!=null&&f.hoog!=null?' ('+n(f.laag)+'–'+n(f.hoog)+')':''):f.samenvatting||'Bijdrage nog onbekend';
    const scenario=f.scenario;
    const last=e||x.vorigeEvaluatie;
    const checkpoint=e?.waarde==null?(e?.volgendeToets||f.meetmoment||x.planMeetmoment):null;
    const due=checkpoint&&Date.parse(checkpoint)<=Date.parse(opt.nu||s.gemaakt);
    const elapsed=due?'Controle gemist sinds':'Volgende toets';
    let steering='';
    if(selected){
      const name={eerder:'Voorrang',pauze:'Pauze','niet-doen':'Niet doen',doorgaan:'Hervatten'}[selected]||selected;
      const where=st.status==='toegepast'?'toegepast':st.status==='geblokkeerd'?'geblokkeerd':'opgeslagen';
      steering='<p class="output-decision"><strong>'+esc(name+' '+where)+'</strong> · '+esc(stamp(st.bevestigd||st.t))+(where==='opgeslagen'?' · Wacht op bevestiging':'')+'</p>';
    }
    const waiting=x.wachtOp?.length&&!done;
    const blocker=!!waiting||x.status==='geblokkeerd'||st.status==='geblokkeerd';
    const phase=!done&&st.status==='toegepast'&&selected==='pauze'?'Gepauzeerd':!done&&st.status==='toegepast'&&selected==='niet-doen'?'Geschrapt':waiting?'Wacht op een eerdere stap':labels[x.status]||'Ingepland';
    const person=owner(x.eigenaar);
    let next='';
    if(!done){
      if(!selected)next='';
      else if(st.status==='opdracht-opgeslagen'){
        next=selected==='eerder'?(waiting?'Eerst krijgt '+x.wachtOp.join(' en ')+' voorrang.':person+' krijgt de opdracht om dit werk naar voren te halen.'):selected==='pauze'?person+' krijgt de opdracht om dit werk te pauzeren.':selected==='niet-doen'?person+' krijgt de opdracht om deze actie uit de planning te halen.':person+' krijgt de opdracht om deze actie weer in te plannen.';
      }else if(st.reden)next=st.reden;
    }
    const progress='<div class="output-progress"><p><span class="output-phase" data-blocked="'+blocker+'">'+esc(phase)+'</span></p>'+steering
      +(x.cyclus?line('Beslissing nodig','Deze stappen wachten op elkaar. Welke voorwaarde kan vervallen?'):'')
      +(x.voorrangVia?.length?line('Voorrang voor',x.voorrangVia.join(' · ')):'')
      +(waiting?line('Eerst',x.wachtOp.join(' · ')):'')
      +(x.maaktVrij?.length&&!done?line('Daarna',x.maaktVrij.join(' · ')):'')
      +(blocker&&!waiting?line('Blokkade',st.status==='geblokkeerd'&&st.reden||x.beperking||last?.reden):'')
      +(checkpoint?line(elapsed,stamp(checkpoint)):!e?line('Volgende toets','Nog te plannen'):'')+'</div>';
    const measurement=Number.isFinite(e?.waarde)
      ?line('Werkelijk',n(e.waarde)+' '+unit(e.waarde,e.eenheid))+line('Verschil',Number.isFinite(e.fout)?signed(e.fout)+' '+unit(e.fout,e.eenheid):'Vergelijkbare voorspelling ontbreekt.')
      :done?line('Werkelijk','Meting open.'):'';
    const measuredScenario=e?.scenarioMeting;
    const note=(x.reacties||[]).filter(c=>c.wens==='commentaar').at(-1);
    const notes=(x.reacties||[]).filter(c=>c.wens==='commentaar').slice(-2).map(c=>line('Jij',c.tekst)+(c.antwoord?line('Antwoord',c.antwoord.reden):'<p>Antwoord volgt.</p>')).join('');
    const source=f.bron||x.link;
    const evidence=/^https:\/\//.test(source||'')?'<p><a href="'+esc(source)+'" target="_blank" rel="noopener">Bekijk meetbron</a></p>':'';
    const workText=x.titel&&/technisch intern|testverslag|\bcommit\b|\b[0-9a-f]{40}\b/i.test(x.wat||'')?x.titel:x.wat;
    const detail=line('Uitvoerder',person)+line('Volledige opdracht',x.wat)+evidence+line('Meetperiode',f.periode)+line('Onderbouwing',f.onderbouwing)+line('Voorwaarde',f.voorwaarde)
      +(last?line(e?'Laatste toets':'Vorige toets',stamp(last.gezien))+line('Bevinding',last.reden)+line('Les',last.les):'')
      +(st.reden&&!blocker?line('Uitvoerder',st.reden):'');
    const attrs=' class="output-card" data-output-project="'+esc(x.project)+'" data-output-ref="'+esc(x.ref)+'" data-output-version="'+esc(x.versie)+'" data-follow="'+Boolean(selected||waiting||note&&!note.antwoord)+'"';
    if(opt.compact){
      const planned=x.status==='gepland'&&!blocker&&!['Gepauzeerd','Geschrapt'].includes(phase);
      const plandag=String(x.ref||'').match(/^plan:(\d{4}-\d{2}-\d{2}):/)?.[1];
      const gestart=x.status==='bezig'&&!blocker&&phase===labels.bezig;
      const phaseText=planned?(x.planBegin?'Start gepland op '+stamp(x.planBegin):'In het plan · starttijd open'):gestart?'Gestart volgens het dagplan':phase;
      const bronDag=plandag?' van '+date(plandag):'';
      const start=planned?'Start nog niet bevestigd.':gestart?'Het dagplan'+bronDag+' vermeldt dat het werk is begonnen. Oplevering is nog niet bevestigd.':'';
      const hebtCijfer=typeof f.waarde==='number';
      const reden=x.intentie&&(!f.samenvatting||/onbekend|ontbreekt|nog niet/i.test(f.samenvatting))?x.intentie:f.samenvatting||x.intentie;
      const opbrengst=hebtCijfer?expected:reden||((x.toets||x.leervraag)?'Het effect wordt bij de volgende toets vastgesteld.':'De uitvoerder moet het verwachte effect nog onderbouwen.');
      const rolInWeek=x.weekbijdrage||(x.soort==='meting'?'Maakt het weekresultaat controleerbaar met een bronmeting.':hebtCijfer&&x.intentie?x.intentie:'');
      const role=x.project==='nexyplatform'&&/kernroute verbeteren/i.test(x.titel)?'Maak de route van begin tot eind testbaar, zodat een nieuwe gebruiker die zelfstandig kan afronden.':
        x.project==='nexyplatform'&&/geslaagde activaties meten/i.test(x.titel)?'Tel iedere onafhankelijke gebruiker die de route afrondt één keer. Zo weten we hoeveel activaties de proef oplevert.':short(workText,240);
      const check=checkpoint?(due?'Uitslag ontbreekt voor de controle van ':'Volgende controle op ')+stamp(checkpoint):'';
      const v=x.volgorde||onoWerkstand(x,Date.parse(opt.nu||s.gemaakt)||Date.now());
      const order=opt.nummer||x.plekBijUitvoerder||null;
      const uitkomst=hebtCijfer?signed(f.waarde)+' '+businessUnit:'Raming ontbreekt';
      const dekking=x.ramingDekking;
      const zekerheid=dekking?.n>=5?Math.round(dekking.binnen/dekking.n*100)+'% binnen band':'Weinig meetdata';
      const samenvatting=Number.isFinite(e?.waarde)?'gemeten '+n(e.waarde)+' '+unit(e.waarde,e.eenheid):uitkomst;
      const na=e?.vervolg?.actie || x.bronOordeel?.waarom || x.bijsturen || f.voorwaarde || x.toets || (done?'De uitvoerder controleert de meetbron en bepaalt de volgende stap.':'');
      const positieReden=v.reden||x.verliesBijUitstel||'';
      const naam=x.titel||deliveryText(x.wat);
      const statusTekst=x.sturing?.status==='opdracht-opgeslagen'&&selected==='eerder'?'Voorrang gevraagd':v.label;
      const stand=Number.isFinite(x.aantalGeleverd)&&Number.isFinite(x.aantal)?n(x.aantalGeleverd)+'/'+n(x.aantal)+' '+x.outputEenheid+' geleverd':'';
      const voortgang=stand|| (done?'Geleverd':x.status==='bezig'?'In uitvoering · deelstand onbekend':statusTekst);
      const toetsStand=Number.isFinite(e?.waarde)?'Getoetst'+(Number.isFinite(e.fout)?' · verschil '+signed(e.fout):''):checkpoint?(due?'Meting aan de beurt':'Toets')+' '+stamp(checkpoint):'Meetmoment open';
      const eerste=x.eersteVerwachting;
      const onder=line('Te leveren',role)+line('Geplande oplevering',stamp(x.gepland)||'Deadline ontbreekt.')+
        line('Klaar als',x.toets||'Acceptatiecriterium ontbreekt.')+
        line('Voorspelde outcome',hebtCijfer?expected:opbrengst)+measurement+
        (eerste?.id&&eerste.id!==f.id?line('Oorspronkelijke voorspelling',Number.isFinite(eerste.waarde)?signed(eerste.waarde)+' '+unit(eerste.waarde,eerste.eenheid):eerste.samenvatting||'Raming open.'):'')+
        line('Uitvoering',phaseText+(start?' · '+start:''))+
        line('Zekerheid',dekking?.n>=5?dekking.binnen+' van '+dekking.n+' vergelijkbare nametingen vielen binnen hun oorspronkelijke band. Dit is historische banddekking.':'Er zijn minder dan vijf vergelijkbare nametingen voor deze raming.')+detail+
        (scenario?line('Scenario',scenario.van+' → '+scenario.naar+' '+scenario.eenheid+' als '+scenario.als):'')+
        line('Bijdrage aan de week',rolInWeek||x.weekbijdrage||'De relatie met de weekuitkomst moet nog worden onderbouwd.')+
        line('Waarom deze plek',positieReden)+
        (x.eerstBijUitvoerder?line('Eerst bij deze uitvoerder',x.eerstBijUitvoerder.titel):'')+
        (waiting?line('Wacht op',x.wachtOp.join(' · ')):'')+
        (blocker&&!waiting?line('Blokkade',x.beperking||st.reden):'')+
        (x.directVrij?.length?line('Maakt direct vrij',x.directVrij.join(' · ')):'')+
        (x.maaktVrij?.length?line('Andere acties die dit nodig hebben',x.maaktVrij.join(' · ')):'')+
        line('Versterkt',x.versterkt)+line('Gevolg van uitstel',x.verliesBijUitstel)+
        line('Geleverd op',stamp(x.geregistreerd))+
        line('Volgende stap',na)+(e?.vervolg?.taak?'<p><a href="/dashboard?regieview=gesprek&amp;project='+encodeURIComponent(x.project)+'&amp;taak='+encodeURIComponent(e.vervolg.taak)+'">Volg de vervolgopdracht</a></p>':'')+
        (e?.vervolg?.ref?line('Vervolg-OnO',e.vervolg.ref):'')+(check?'<p>'+esc(check)+'</p>':'')+
        (x.waarom?line('Lek',x.waarom):'')+line('Te leren',x.leervraag)+steering+(next?'<p>'+esc(next)+'</p>':'');
      // Todayin heeft meerdere kanalen (Henkjan 1 dec 2026: "todayin hebben we meerder kanalen die moeten wel benoemd worden").
      const KANAAL={curacao:'Curaçao Day',wam:'We Are Many',youandai:'You and AI'};
      const lijst=v.lijst, title=(KANAAL[x.project]?KANAAL[x.project]+' · ':'')+short(String(naam||'').replace(/^\s*OnO\b\s*(\([^)]*\)\s*)?([a-z0-9]{6}\s*:\s*)?/i,'').replace(/\bOnO\s+[a-z0-9]{6}\b:?\s*/gi,'').replace(/\s*\bOnO('s)?\b/g,''),100); // Henkjan 1 dec 2026: "niet ONOs noemen en niet getallen erbij" (geen OnO-woord of code in de titel)
      const bijsturen=done?'':['meer','beter'].map((soort,i)=>'<button type="button" class="choice" data-ono="'+soort+'" data-bronref="'+esc(x.ref)+'">'+['Meer output','Betere output'][i]+'</button>').join('');
      const actionsHtml='<div class="actions">'+controls+bijsturen+control('Commentaar','commentaar')+'</div><form class="output-comment" hidden>'+notes+
        '<label>'+esc(x.vraag||'Wat wil je meegeven over deze stap?')+'<textarea rows="2" maxlength="650" required></textarea></label><div class="actions"><button class="choice primary" type="submit">Verstuur</button>'+control('Sluiten','sluiten')+'</div></form>';
      // Vaste OnO-kaart (Henkjan 1 dec 2026): altijd Voorspelling, Output met voortgang, Evaluatie met voortgang tot de uitkomst zichtbaar is.
      const nuK=Date.parse(opt.nu||s.gemaakt)||Date.now(),pct=v=>Math.max(0,Math.min(100,Math.round(v)));
      const balk=v=>'<span class="ono-balk" aria-hidden="true"><i style="width:'+pct(v)+'%"></i></span>';
      const gemetenK=Number.isFinite(e?.waarde);
      const geblokt=!done&&(blocker||x.status==='geblokkeerd');
      const teLaat=!done&&!gemetenK&&!geblokt&&(Date.parse(x.gepland||'')<nuK||Date.parse(checkpoint||'')<nuK);
      const fase=gemetenK?'Gemeten':done?'In evaluatie':geblokt?'Oplossing in de maak':teLaat?'Nu aan de beurt':!hebtCijfer&&!(x.eersteVerwachting&&Number.isFinite(x.eersteVerwachting.waarde))?'Voorspelling maken':x.status==='bezig'?'In uitvoering':'Gepland';
      const eersteW=x.eersteVerwachting&&Number.isFinite(x.eersteVerwachting.waarde)?x.eersteVerwachting:null;
      const voorspK=hebtCijfer?signed(f.waarde)+' '+businessUnit:eersteW?signed(eersteW.waarde)+' '+unit(eersteW.waarde,eersteW.eenheid):'Wordt nu gemaakt door de uitvoerder';
      const outPct=Number.isFinite(x.aantalGeleverd)&&x.aantal?x.aantalGeleverd/x.aantal*100:done?100:x.status==='bezig'?50:0;
      const outTekst=done?'Geleverd'+(x.geregistreerd?' '+stamp(x.geregistreerd):''):stand||(geblokt?'Er komt een oplossing-OnO; die kun je afwijzen'+(waiting?' · nu nog: '+short(x.wachtOp.join(', '),80):''):x.status==='bezig'?'Bezig · deelstand onbekend':teLaat?'Wordt nu geleverd':x.planBegin?'Start '+stamp(x.planBegin):'Nog niet gestart');
      const startT=Date.parse(x.geregistreerd||x.gepland||'')||null,toetsT=Date.parse(checkpoint||'')||null;
      // Altijd wanneer (Henkjan 1 dec 2026: "Altijd wanneer klaar").
      let evPct=0,evTekst=toetsT&&toetsT>nuK?'Uitkomst zichtbaar op '+stamp(checkpoint):toetsT?'Uitkomst zichtbaar direct na levering':valid(x.gepland)?'Uitkomst gemeten na levering op '+stamp(x.gepland):'Uitkomst gemeten bij de eerstvolgende dagmeting';
      if(gemetenK){evPct=100;evTekst='Uitkomst gemeten '+n(e.waarde)+' '+unit(e.waarde,e.eenheid)+(hebtCijfer||eersteW?' · voorspeld '+voorspK:'')+(e.les?' · les: '+short(e.les,120):'');}
      else if(done&&!toetsT){evTekst='Meetmoment ontbreekt';}
      else if(done&&due){evPct=100;evTekst='Meting te laat sinds '+stamp(checkpoint);}
      else if(done){const dg=Math.max(0,Math.ceil((toetsT-nuK)/86400000));evPct=startT&&toetsT>startT?(nuK-startT)/(toetsT-startT)*100:0;evTekst='Uitkomst zichtbaar '+(dg<=0?'vandaag':dg===1?'morgen':'over '+dg+' dagen')+' · '+stamp(checkpoint);}
      const kop='<div class="ono-kaarttitel"><span class="ono-rijtitel">'+esc(title)+'</span><span class="ono-kaartknoppen"><span class="ono-fase">'+esc(fase)+'</span>'+(opt.snapshot?'':'<button class="choice ono-weg" type="button" data-output-action="verwijder" aria-label="Verwijder deze actie en stop alles wat ermee samenhangt">Verwijder</button>')+'</span></div>';
      // Waarom (Henkjan 1 dec 2026: "totaal onduidelijk waarom ze er staan ... Bijv omdat outcome ..."): elke kaart zegt welke outcome hij dient.
      const pRij=rows.flatMap(p=>[p,...(p.onderdelen||[])]).find(p=>p.id===x.project&&p.doel),pDoel=pRij?.doel;
      const outcomeT=pDoel&&Number.isFinite(Number(pDoel.waarde))?n(pDoel.waarde)+' '+unit(pDoel.waarde,pDoel.eenheid||'')+(valid(pDoel.datum)?' vóór '+date(pDoel.datum):''):'';
      const redenW=[x.versterkt,x.weekbijdrage,x.intentie,x.waarom].map(v=>String(v||'').split(/[.;:]\s|;/)[0].trim().replace(/\.$/,'')).find(v=>v&&v.length>=12&&v.length<=110&&!/[a-z][A-Z]{2,}|[a-z]\d|\d[a-z]{3}|[_{}=<>]/.test(v)&&!/onbekend|ontbreekt|verwacht|raming|klikken|bijdrage aan|werkelijk effect|toetsen|geclaimd|binnen mandaat|^[\s+−–-]*\d/i.test(v))||''; // Henkjan 1 dec 2026: "Dit moet echt veel duidelijker deze blob teksten": alleen een korte gewone zin, anders de outcome
      const waaromK=redenW?'Omdat '+redenW.charAt(0).toLowerCase()+redenW.slice(1)+(outcomeT?' · voor '+outcomeT:''):outcomeT?'Omdat het bijdraagt aan de outcome '+outcomeT:'Omdat het bijdraagt aan de projectoutcome';
      const toetsTxt=toetsT&&!gemetenK?' · toets '+stamp(checkpoint):'';
      const compact='<summary class="ono-kaart">'+
        '<span class="ono-kaartregel"><span class="ono-kaartlabel">Waarom</span><span>'+esc(short(waaromK,220))+'</span></span>'+
        '<span class="ono-kaartregel"><span class="ono-kaartlabel">Voorspelling</span><span>'+esc(voorspK)+esc(teLaat?'':toetsTxt)+'</span></span>'+
        '<span class="ono-kaartregel"><span class="ono-kaartlabel">Output</span><span>'+balk(outPct)+esc(outTekst)+'</span></span>'+
        '<span class="ono-kaartregel"><span class="ono-kaartlabel">Evaluatie</span><span>'+(done?balk(evPct):'')+esc(evTekst)+'</span></span></summary>';
      if(opt.snapshot)return kop+'<details class="ono-rij">'+compact+'<div class="ono-inhoud">'+onder+'</div></details>';
      return '<div'+attrs+' data-ono-lijst="'+esc(lijst)+'">'+kop+'<details class="ono-rij">'+compact+
        '<div class="ono-inhoud">'+(order?line('Uitvoeringsplek',order):'')+line('Status',statusTekst)+onder+actionsHtml+'</div></details>'+
        '<p class="output-feedback" role="status" aria-live="polite"></p></div>';
    }
    return '<div class="output-card" data-output-project="'+esc(x.project)+'" data-output-ref="'+esc(x.ref)+'" data-output-version="'+esc(x.versie)+'" data-follow="'+Boolean(selected||waiting||note&&!note.antwoord)+'">'
      +(naam?'<p class="output-project">'+esc(naam)+'</p>':'')+'<h3>'+esc(short(x.titel||x.wat,100))+'</h3>'+progress+line('Output',short(workText,220))+(x.waarom?line('Lekken',short(x.waarom,200)):'')
      +line('Outcome verwacht',expected)+(typeof f.waarde==='number'?line('Meetvenster',short(f.periode||'Meetperiode ontbreekt',120)):'')
      +(scenario?line('Scenario',n(scenario.van)+' → '+n(scenario.naar)+' '+scenario.eenheid+' '+scenario.als):'')
      +(x.toets?line('Je krijgt',x.toets):'')+(x.bijsturen?line('Daarna',x.bijsturen):'')+(e?.les?line(typeof e.waarde==='number'&&e.dekking==='volledig'&&e.toerekening!=='onbekend'?'Geleerd':'Voorlopige les · effect onbekend',short(e.les,200)):x.leervraag?line('Te leren',x.leervraag):'')
      +measurement+(measuredScenario&&scenario?line('Getoetst',n(measuredScenario.waarde)+' '+scenario.eenheid+' · voorwaarde '+(measuredScenario.voorwaardeVervuld?'vervuld':'nog open')):'')
      +(x.vraag&&!done?line('Jouw afweging',x.vraag):'')
      +(note?line('Commentaar',note.antwoord?'Beantwoord':'Opgeslagen · wacht op antwoord'):'')
      +(next?'<p class="output-next">'+esc(next)+'</p>':'')+'<div class="actions">'+controls+control('Commentaar','commentaar')+'</div><p class="output-feedback" role="status" aria-live="polite"></p>'
      +'<form class="output-comment" hidden>'+notes+'<label>'+esc(x.vraag||'Wat wil je meegeven over deze stap?')+'<textarea rows="2" maxlength="650" required placeholder="Je reactie op deze actie"></textarea></label><div class="actions"><button class="choice primary" type="submit">Verstuur</button>'+control('Sluiten','sluiten')+'</div></form>'
      +(detail?'<details class="output-details"><summary>Details</summary>'+detail+'</details>':'')+'</div>';
  }
  if(opt.kaart)return outputCard(opt.kaart,opt.naam);
  if(!r){
    const row=r=>{const next=r.output?.inzet?.find(x=>!['klaar','geregistreerd'].includes(x.status)&&!x.wachtOp?.length)||works(r).find(w=>w.soort==='output'&&w.status!=='klaar')||r.regie?.dagoutput?.[0];return '<button class="doelo-summary" type="button" data-doelo-project="'+esc(r.id)+'"><span class="doelo-name">'+esc(r.naam)+'</span><span class="doelo-summary-date">'+date(r.doel?.datum)+'</span><span class="doelo-summary-goal"><strong>'+actual(r)+'</strong> → '+n(r.doel?.waarde)+' '+esc(unit(r.doel?.waarde,r.doel?.eenheid||'meetlat ontbreekt'))+'</span><span class="doelo-summary-next">Vandaag · '+esc(short(next?.titel||next?.wat||'Bron en uitvoering aansluiten.',80))+'</span><span class="row-arrow" aria-hidden="true">›</span></button>';};
    const group=fac=>{const rs=rows.filter(r=>(r.rol==='facilitair')===fac);return rs.length?'<section class="doelo-group" data-doelo-group="'+(fac?'facilitair':'projecten')+'"><h2>'+(fac?'Facilitair':'Projecten')+'</h2>'+rs.map(row).join('')+'</section>':'';};
    const services=(s.facilitaireDiensten||[]).map(x=>'<p><strong>'+esc(x.naam)+'</strong> · '+esc(x.bijdrage)+'</p>').join('');
    const top=rows.filter(x=>(x.rol==='facilitair')===(opt.mode==='facilitair')).flatMap(r=>(r.output?.inzet||[]).filter(x=>!['klaar','geregistreerd'].includes(x.status)).map(x=>({...x,naam:r.naam}))).sort((a,b)=>(a.werkRang??3)-(b.werkRang??3)||(b.vervolgstappen||0)-(a.vervolgstappen||0)||(a.wachtniveau||0)-(b.wachtniveau||0)).slice(0,5);
    if(opt.bordLijst)return '<div class="ono-lijst"><h1>'+(opt.mode==='facilitair'?'Facilitaire diensten':'Waar wil je op sturen?')+'</h1>'+
      (opt.mode==='facilitair'?'':group(false))+group(true)+(opt.mode==='facilitair'&&services?'<details><summary>Gedeelde hulpmiddelen</summary>'+services+'</details>':'')+'</div>';
    return '<div class="doelo-overview">'+(top.length?'<section class="top-output"><h1>Output · nu</h1><p>Toegestaan werk loopt door. Nu eerst geeft voorrang; een verzoek is pas toegepast na bevestiging.</p>'+top.map(x=>outputCard(x,x.naam)).join('')+'</section>':'')+(opt.mode==='facilitair'?'':group(false))+group(true)+(opt.mode==='facilitair'&&services?'<details><summary>Gedeelde hulpmiddelen</summary>'+services+'</details>':'')+'</div>';
  }
  const g=r.doel||{},regie=r.regie||{},items=works(r),h=regie.horizonnen||{};
  const saved=s.geheugen?.tempo?.[r.id],tempo=saved?.doelversie===g.versie?saved:{};
  function levers(kind){
    const v=kind==='output'?(tempo.outputFactor||1):(tempo.lekFactor||1);
    const lo=v===2?1:0.5,hi=v===0.5?1:2;
    const request=tempo.wijzigingen?.[kind]||(!tempo.wijzigingen&&v!==1?tempo.t:null);
    const task=tempo.uitvoering,who={chatgpt:'ChatGPT','claude-1':'Claude 1','claude-2':'Claude 2'}[task?.door]||owner(regie.uitvoerder);
    const work=(r.output?.inzet||[]).find(x=>(kind==='lek'?['lek','meting'].includes(x.soort):x.soort==='output')&&!['klaar','geregistreerd'].includes(x.status));
    const first=work?.wachtOp?.[0]||work?.titel||work?.wat;
    const description=v===2?'Meer tijd voor dit werk gevraagd':v===0.5?'Minder tijd voor dit werk gevraagd':'Gewoon tempo gevraagd';
    const state={bezig:'Opgepakt door '+who,klaar:'Uitvoerder heeft geantwoord',jij:'Jouw beslissing nodig',wacht:'In de wachtrij'};
    const next=task?.resultaat&&['klaar','jij'].includes(task.status)?task.resultaat:who+' bekijkt '+(first?'eerst ‘'+short(first,110)+'’':'de planning')+' en geeft hier door wat eerder of later kan.';
    const when=work?.evaluatie?.volgendeToets||work?.verwachting?.meetmoment||work?.planMeetmoment;
    const checkpoint=valid(when)?'<p>Controle van deze actie · '+esc(date(when)+' '+time(when))+'</p>':'';
    const notice=request?'<p><strong>'+esc(description)+'</strong> · '+esc(state[task?.status]||'Verzoek opgeslagen')+'</p><p>'+esc(next)+'</p>'+checkpoint:'<p>Hier vraag je de uitvoerder '+(kind==='lek'?'meer of minder tijd aan het oplossen van dit lek':'meer of minder tijd aan deze acties')+' te besteden.</p>';
    return '<div class="tempo-control" data-tempo-panel="'+kind+'">'+notice+'<div class="levers" aria-label="Tempo '+kind+'"><button class="choice" type="button" data-doelo-action="tempo" data-tempo-werk="'+kind+'" data-tempo-factor="'+lo+'" '+(v===0.5?'disabled':'')+'>Vertragen</button><span>'+n(v)+'×</span><button class="choice" type="button" data-doelo-action="tempo" data-tempo-werk="'+kind+'" data-tempo-factor="'+hi+'" '+(v===2?'disabled':'')+'>Versnellen</button></div><p class="tempo-feedback" role="status"></p></div>';
  }
  if(opt.tempoPanel)return levers(opt.tempoPanel);
  const status={gepland:'Gepland',bezig:'Bezig',klaar:'Geleverd',geregistreerd:'Geregistreerd',geblokkeerd:'Geblokkeerd',afspraak:'Dagafspraak'};
  const when=w=>w.status==='klaar'&&w.geleverd?'Geleverd '+time(w.geleverd):w.eind?'Klaar '+time(w.eind):w.meetmoment?'Meten '+date(w.meetmoment)+' '+time(w.meetmoment):'Tijd nog onbekend';
  const inzet=r.output?.inzet||[];
  const live=inzet.filter(x=>!['klaar','geregistreerd'].includes(x.status)||x.verwachting?.id||x.titel&&x.geregistreerd&&new Date(Date.parse(x.geregistreerd)-4*3600000).toISOString().slice(0,10)===s.sturing?.dag);
  const repairs=items.filter(w=>w.soort==='lek'||w.soort==='meting'),active=repairs.find(w=>w.status==='bezig')||repairs.find(w=>w.status==='geblokkeerd')||repairs.find(w=>w.status==='gepland');
  const chosen=live.slice(0,5);
  const cards=chosen.map(x=>outputCard(x)).join('');
  const fallback=(items.filter(w=>w.soort==='output'&&w.status!=='klaar').length?items.filter(w=>w.soort==='output'&&w.status!=='klaar'):regie.dagoutput||[]).slice(0,5).map(w=>'<p><strong>'+esc(short(w.titel||w.wat,100))+'</strong></p><p>Verwacht: bijdrage nog onbekend.</p>').join('');
  const periodDetails=['dag','week','maand','kwartaal'].filter(k=>h[k]).map(k=>'<p><strong>'+esc({dag:'Dag',week:'Week',maand:'Maand',kwartaal:'Kwartaal'}[k])+'</strong> · '+horizon(r,k)+(h[k].waarde!=null&&h[k].tekst?' · '+esc(h[k].tekst):'')+'</p>').join('');
  const proof='<details class="proof"><summary>Details</summary><p>'+esc(clean(g.tekst))+'</p><h3>Maand en kwartaal</h3>'+periodDetails+'<p>Nu · '+esc(r.nu?.label||'Bronmeting ontbreekt.')+'</p><p>Meetbron · '+esc(regie.bron||r.nu?.bron||'onbekend')+'</p><p>Verwachting · '+esc(r.verwacht?.reden||'Nog onvoldoende vergelijkbare metingen.')+'</p>'+(!items.length?'<p>Tijd nog plannen; de vaste inzet is nog geen gedateerd dagplan.</p>':'')+items.map(w=>'<p><strong>'+esc(status[w.status]||'Gepland')+'</strong> · '+esc(clean(w.wat))+(w.aantal!=null?' · '+n(w.aantal)+' '+esc(w.eenheid):'')+' · '+esc(w.eigenaar)+' · '+esc(when(w))+' · '+esc(w.bijdrage||'Bijdrage nog te toetsen')+' · Kosten '+(w.kosten==null?'onbekend':n(w.kosten)+' '+esc(w.munt))+(w.bewijs&&/^https:\/\//.test(w.bewijs)?' · <a href="'+esc(w.bewijs)+'" target="_blank" rel="noopener">Bewijs</a>':'')+'</p>').join('')+inzet.map(x=>'<div class="output-evidence"><h3>'+esc(x.titel||x.wat)+'</h3><p>'+esc(x.intentie)+'</p><p>'+esc(owner(x.eigenaar))+' · '+esc(x.ref)+'</p><p>'+esc(x.verwachting?.onderbouwing||'Raming ontbreekt.')+'</p><p>'+esc(x.verwachting?.voorwaarde)+'</p>'+(x.evaluatie?'<p>Nameting: '+(x.evaluatie.waarde===null?'onbekend':n(x.evaluatie.waarde))+' · '+esc(x.evaluatie.reden)+' · Les: '+esc(x.evaluatie.les)+'</p>':'')+(x.reacties||[]).map(c=>'<p>Jouw reactie: '+esc(c.tekst||c.wens)+'</p>').join('')+'</div>').join('')+'<p>Tempo wijzigt inzet binnen de bestaande budgetten. Een opgeslagen opdracht is nog geen uitvoering.</p><div class="actions">'+btn('Planning bespreken','plannen')+btn('Outcome bespreken','doelen')+'</div></details>';
  // Tempo-knoppen weg (Henkjan 1 dec 2026: "Totaal onduidelijk"); alleen bronnen en details blijven.
  if(opt.achtergrond)return proof;
  return '<article class="result" data-doelo-current="'+esc(r.id)+'"><h1>'+esc(r.naam)+(r.rol==='facilitair'?' · Facilitair':'')+'</h1><section><h2>Outcome</h2><p class="scoreline"><strong>'+actual(r)+'</strong> → <strong>'+n(g.waarde)+' '+esc(unit(g.waarde,g.eenheid||'meetlat ontbreekt'))+'</strong> · '+date(g.datum)+'</p><p class="periods"><span><strong>Dag</strong> · '+horizon(r,'dag')+'</span><span><strong>Week</strong> · '+horizon(r,'week')+'</span></p><p>Verwacht: <strong>'+(r.verwacht?.onderbouwd?n(r.verwacht.waarde)+' '+esc(unit(r.verwacht.waarde,g.eenheid))+' op '+date(r.verwacht.datum||g.datum)+(r.verwacht.laag!=null&&r.verwacht.hoog!=null?' ('+n(r.verwacht.laag)+'–'+n(r.verwacht.hoog)+')':''):'onbekend')+'</strong></p></section><section><h2>Output</h2>'+(cards||fallback||'<p>Geen concrete output ingepland.</p>')+levers('output')+'</section><section><h2>Lekken</h2><p><strong>'+(active?.status==='geblokkeerd'?'Geblokkeerd':active?'Nu oplossen':'Nog onderzoeken')+'</strong> · '+esc(short(active?.titel||active?.wat||(r.lek?.bewezen?r.lek.tekst:'Waar verliezen we resultaat?'),95))+'</p>'+(active?.meetmoment?'<p>Meten '+date(active.meetmoment)+' '+time(active.meetmoment)+'</p>':'')+levers('lek')+'</section>'+proof+'</article>';

}

export const DOELO_CSS=`
.result h1{margin:0 0 12px}.result p{margin-bottom:8px}.result>section{padding:16px;border:1px solid var(--line);border-radius:16px;margin:12px 0}.result h2{margin:0 0 10px}.periods{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px}.periods span{min-width:0}.levers{display:flex;gap:10px;align-items:center;margin:12px 0 0;flex-wrap:wrap}.output-card{padding:12px 0;border-bottom:1px solid var(--line)}.output-card:last-child{border-bottom:0}.output-card p{margin:0 0 4px}.output-card .actions{margin:8px 0 0;gap:6px}.output-card .choice{padding:6px 12px;min-height:40px}.output-comment{margin-top:12px}.output-comment textarea{display:block;width:100%;border:1px solid var(--line);border-radius:16px;padding:10px 12px;background:var(--bg);resize:vertical}.top-output{border:1px solid var(--line);border-radius:16px;padding:16px;margin:12px 0 24px}.output-evidence{border-top:1px solid var(--line);padding-top:12px}.work{margin:10px 0}.work p{margin:0 0 4px}.proof{margin:16px 0}.result summary{width:fit-content;border-radius:12px}.doelo-summary{position:relative;width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;text-align:left;padding:16px 26px 16px 0;border:0;border-bottom:1px solid var(--line);background:var(--bg);color:var(--ink)}.doelo-name{font-weight:600}.doelo-summary-goal,.doelo-summary-next{grid-column:1/-1}.doelo-summary-date{white-space:nowrap}.row-arrow{position:absolute;right:0;top:16px}.doelo-group+.doelo-group{margin-top:28px}
.output-card h3{margin:2px 0 8px;font-size:inherit}.output-project,.output-details{font-size:inherit}.output-phase{display:inline-block;border-radius:10px;background:var(--bg);border:1px solid var(--line);padding:2px 9px;font-weight:600}.output-phase[data-blocked="true"]{background:var(--bg);border:1px solid var(--line)}.output-progress{margin:0 0 8px}.output-card .choice[aria-pressed="true"],.output-card .choice[data-saving="true"]{background:var(--ink);color:var(--bg);border-style:solid}.output-card .choice[aria-pressed="true"]{cursor:default}.output-card .choice span{margin-right:4px}.output-card .output-feedback:not(:empty){margin:8px 0;font-weight:600}.output-feedback:empty{margin:0}.output-details{margin:8px 0 2px}.output-details summary{cursor:pointer;width:fit-content}.output-details p{margin-top:6px}.output-card{overflow-wrap:anywhere}.task-receipt{border-left:3px solid var(--ink);padding:0 14px;margin:10px 0 22px}.task-receipt p{margin:3px 0}.output-next,.tempo-control{margin-top:12px}.tempo-control .levers{margin-top:6px}.tempo-feedback:empty{display:none}
@media(max-width:620px){.periods{grid-template-columns:1fr}.doelo-summary{gap:6px 10px}.doelo-summary-date{white-space:normal}}
`;
