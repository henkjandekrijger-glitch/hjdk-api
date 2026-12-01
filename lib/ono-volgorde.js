// One order for the worker and all horizon views. A checkpoint dates a measurement, not a deadline for production.
export function onoWerkstand(x, now) {
  const dag = new Date(now - 4 * 3600000).toISOString().slice(0,10);
  const plandag = /^plan:(\d{4}-\d{2}-\d{2}):/.exec(x.ref || '')?.[1] || '';
  const f = x.verwachting || {}, e = x.evaluatie;
  const toets = e && e.waarde === null ? e.volgendeToets : f.meetmoment || x.planMeetmoment;
  const tijd = v => Number.isFinite(Date.parse(v)) ? Date.parse(v) : Infinity;
  const wens = x.sturing?.wens, toegepast = x.sturing?.status === 'toegepast';
  if (wens === 'verwijder' || wens === 'opruimen') return {lijst:'weg', label:wens==='opruimen'?'Opgeruimd':'Verwijderd', rang:9};
  if (['klaar','geregistreerd'].includes(x.status)) {
    if (!e && ['raak','mis'].includes(x.bronOordeel?.uitslag) && !f.id) return {lijst:'geleerd',label:'Eerder beoordeeld',rang:1,moment:-tijd(x.bronOordeel.t)};
    if (Number.isFinite(e?.waarde)) return {lijst:'geleerd', label:'Geëvalueerd', rang:0, moment:-tijd(e.gezien)};
    if (!Number.isFinite(f.waarde)&&!Number.isFinite(x.eersteVerwachting?.waarde)) return {lijst:'weg', label:'Geleverd zonder voorspelling', rang:8};
    return {lijst:'evaluatie', label:!toets?'Meetmoment nodig':tijd(toets)<=now?'Meting aan de beurt':e?'Opnieuw meten':'Wacht op meting',
      rang:!toets?1:tijd(toets)<=now?0:2, moment:tijd(toets), toets};
  }
  if (['pauze','niet-doen'].includes(wens) && x.sturing?.status!=='geblokkeerd') return {lijst:'wacht',label:toegepast?(wens==='pauze'?'Gepauzeerd':'Gestopt'):(wens==='pauze'?'Pauze gevraagd':'Stop gevraagd'),rang:4};
  if (x.wachtOp?.length || x.cyclus || x.status==='geblokkeerd') return {lijst:'wacht',label:x.cyclus?'Afhankelijkheden botsen':'Geblokkeerd',rang:1,reden:x.wachtOp?.join(' · ')||x.beperking||'Uitvoerder onderzoekt de blokkade.'};
  if (x.status!=='bezig' && (plandag>dag || tijd(x.planBegin)!==Infinity && tijd(x.planBegin)>now)) return {lijst:'wacht',label:'Start gepland',rang:0,moment:tijd(x.planBegin||plandag+'T00:00:00-04:00')};
  const heeftVoorspelling=Number.isFinite(f.waarde)||Number.isFinite(x.eersteVerwachting?.waarde);
  // Henkjan 1 dec 2026: "Er is altijd een voorspelling want dat forceert hnkjn.me zelf" en "Als je niet kan voorspellen hoef je het niet te doen."
  const ontgrendelt=x.maaktVrij?.length||x.directVrij?.length||x.voorrangVia?.length||['controle','meting'].includes(x.soort); // regel 3: waarde = wat erachter wacht
  if (!heeftVoorspelling && !ontgrendelt && x.status!=='bezig') return {lijst:'weg', label:'Geen voorspelling · niet doen', rang:8, reden:'OnO-regel 1: zonder voorspelling (getal, eenheid, meetmoment) wordt deze output niet uitgevoerd. Leg een voorspelling vast met outputregie actie voorspel, dan komt hij terug op volgorde.'};
  // Henkjan 1 dec 2026: "Te laat kan ook niet output wordt gewoon gedaan." Een geplande levering die voorbij is gaat vooraan.
  const overDatum=Math.min(tijd(x.gepland),tijd(x.planEinde))<now;
  const start=x.status==='bezig', actief=start&&(!plandag||plandag===dag);
  const voorkeur=(wens==='eerder'&&toegepast) || x.voorrangVia?.length;
  const grens=Math.min(tijd(x.beslisVoor),tijd(x.kritiekMoment));
  const laatsteStart=grens-(Number.isFinite(x.werkMinuten)?x.werkMinuten:0)*60000;
  let rang, reden;
  if (overDatum) {rang=0; reden='Levering was gepland voor '+new Date(Math.min(tijd(x.gepland),tijd(x.planEinde))).toISOString().slice(0,16).replace('T',' ')+' UTC: de uitvoerder levert hem nu, vóór ander werk.';}
  else if (voorkeur) {rang=0; reden='Voorrang vastgelegd bij deze actie of het werk dat erop wacht.';}
  else if (grens!==Infinity && laatsteStart<=now+86400000) {rang=1; reden=x.verliesBijUitstel||'Uitstel raakt het eerstvolgende beslis- of levermoment.';}
  else if (actief) {rang=2; reden='De uitvoerder heeft de start in het huidige dagplan gemeld.';}
  else if(x.verlies?.uren===24&&x.verlies.eenheid===x.doelEenheid&&x.verlies.waarde>0){rang=3;reden=x.verliesBijUitstel||'Uitstel met 24 uur kost naar verwachting '+x.verlies.waarde+' '+x.verlies.eenheid+'.';}
  else if (x.directVrij?.length) {rang=4; reden='Deze levering vervult de laatste voorwaarde voor '+x.directVrij.join(' en ')+'.';}
  else if (plandag===dag) {rang=5; reden='Staat in het dagplan van vandaag.';}
  else {rang=6; reden=start?'Een eerdere start is gemeld. De uitvoerder controleert de voortgang.':'Open werk uit een eerdere afspraak.';}
  if (!heeftVoorspelling) reden='OnO-regel 1: leg eerst de voorspelling vast (outputregie actie voorspel: getal, eenheid, toekomstig meetmoment, bron). Pas daarna uitvoeren. '+(reden||'');
  return {lijst:'werk', label:overDatum?'Nu aan de beurt':!heeftVoorspelling?'Voorspelling vastleggen':start?(actief?'Start gemeld':'Eerdere start gemeld'):'Wacht op start', rang, reden,
    moment:grens!==Infinity?laatsteStart:tijd(x.gepland||x.planBegin), verlies:x.verlies||null};
}

export function vergelijkOnowerk(a,b) {
  const x=a.volgorde, y=b.volgorde;
  const groep={werk:0,wacht:1,evaluatie:2,geleerd:3,weg:4};
  const rang=groep[x.lijst]-groep[y.lijst]||x.rang-y.rang;
  if(rang)return rang;
  const moment = s => Number.isFinite(s.moment)?s.moment:Infinity;
  const getal = (item,s) => s.verlies?.uren===24&&s.verlies.eenheid===item.doelEenheid&&Number.isFinite(s.verlies.waarde)?s.verlies.waarde:-1;
  // Comparable opportunity costs take precedence over incidental timestamps in this tier.
  if(x.lijst==='werk'&&x.rang===3){
    const scope=String(a.project).localeCompare(String(b.project))||String(a.doelEenheid).localeCompare(String(b.doelEenheid));
    const bijdrage=scope||getal(b,y)-getal(a,x);
    if(bijdrage)return bijdrage;
  }
  const tijd=(moment(x)-moment(y))||0;
  if(tijd)return tijd;
  const project=String(a.project).localeCompare(String(b.project));
  if(project)return project;
  return getal(b,y)-getal(a,x)||(a.planVolgorde??Infinity)-(b.planVolgorde??Infinity)||String(a.ref).localeCompare(String(b.ref));
}
