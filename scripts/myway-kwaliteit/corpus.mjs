// Role, preferred next decision and evidence are annotations. Only the synthetic
// visitor text and an ordinary (sometimes faulty) generator proposal enter gwStap.
import {families, talen} from './situaties.mjs';
import {criterium} from './criteria.mjs';

const framing = {
  nl:{
    vraag:['Ik wil iets laten regelen.', 'Ik zoek een partij die kan leveren.', 'Wie kan me hierbij helpen?', 'Zoek een geschikte aanbieder.', '', 'Ik heb een concrete aanvraag.', 'Iemand moet dit voor ons kunnen doen.', 'Ik heb nog niemand gevonden.'],
    aanbod:['Ik heb iets beschikbaar.', 'Ik kan dit voor anderen verzorgen.', 'Ik heb plek voor een opdracht.', 'Wie heeft hier iets aan?', '', 'Ik bied dit aan.', 'Er is ruimte voor iemand anders.', 'Dit heb ik over.'],
    bericht:['Ik wil een bericht doorgeven.', 'Deze informatie moet bij de juiste mensen komen.', 'Ik wil de betrokkenen bereiken.', 'Kun je dit laten weten?', '', 'Het gaat om een mededeling.', 'Ik wil mensen hierover informeren.', 'Dit is een bericht voor anderen.'],
    ontmoeten:['Ik zoek gezelschap.', 'Ik zou graag met iemand afspreken.', 'Ik wil nieuwe mensen ontmoeten.', 'Ik wil graag samen iets doen.', '', 'Ik zoek een maatje.', 'Samen lijkt me leuker.', 'Ik wil persoonlijk kennismaken.'],
    verkennen:['Ik wil iets uitzoeken.', 'Ik wil mijn opties begrijpen.', 'Help me kiezen.', 'Wat past bij mijn situatie?', '', 'Ik wil er eerst zelf uitkomen.', 'Ik wil de mogelijkheden naast elkaar leggen.', 'Ik ben benieuwd wat verstandig is.']
  },
  en:{
    vraag:['I need someone to arrange this.', "I'm looking for a supplier.", 'Who could help us get this done?', 'Please help me find a provider.', '', 'I have a request to place.', 'Can someone take this on for us?', "I haven't found anyone yet."],
    aanbod:['I have something available.', 'I can provide this for others.', 'I have space for another job.', 'Who could use this?', '', "I'm offering this.", 'There is room for someone else.', 'I have this to spare.'],
    bericht:['I want to pass on a message.', 'This information should reach the right people.', 'I want to reach the people affected.', 'Could you let them know?', '', 'I have an announcement.', 'I want to give people an update.', 'This is a notice for others.'],
    ontmoeten:["I'd like some company.", "I'd like to meet someone.", 'I want to meet new people.', "I'd enjoy doing something together.", '', "I'm looking for a buddy.", "It'd be nicer with company.", "I'd like to get to know someone."],
    verkennen:["I'd like to figure something out.", 'I want to understand my options.', 'Help me decide.', 'What would suit my situation?', '', "I'd like to work it out myself first.", 'I want to compare the possibilities.', "I'm wondering what makes sense."]
  },
  de:{
    vraag:['Ich möchte etwas organisieren lassen.', 'Ich suche einen Anbieter.', 'Wer kann uns dabei helfen?', 'Bitte hilf mir bei der Anbietersuche.', '', 'Ich habe eine konkrete Anfrage.', 'Wer kann das für uns übernehmen?', 'Ich habe noch niemanden gefunden.'],
    aanbod:['Ich habe etwas zur Verfügung.', 'Ich kann dies für andere übernehmen.', 'Ich habe Platz für einen weiteren Auftrag.', 'Wer kann das gebrauchen?', '', 'Ich biete dies an.', 'Es ist noch Platz für jemand anderen.', 'Das habe ich übrig.'],
    bericht:['Ich möchte eine Nachricht weitergeben.', 'Diese Information soll die richtigen Menschen erreichen.', 'Ich möchte die Betroffenen erreichen.', 'Kannst du ihnen Bescheid geben?', '', 'Ich habe eine Mitteilung.', 'Ich möchte andere darüber informieren.', 'Das ist ein Hinweis für andere.'],
    ontmoeten:['Ich suche Gesellschaft.', 'Ich würde mich gerne mit jemandem treffen.', 'Ich möchte neue Leute kennenlernen.', 'Ich würde gerne gemeinsam etwas unternehmen.', '', 'Ich suche ein Gegenüber.', 'Zusammen wäre es schöner.', 'Ich möchte jemanden persönlich kennenlernen.'],
    verkennen:['Ich möchte etwas herausfinden.', 'Ich will meine Möglichkeiten verstehen.', 'Hilf mir bei der Entscheidung.', 'Was passt zu meiner Situation?', '', 'Ich will es zunächst selbst herausfinden.', 'Ich möchte die Möglichkeiten vergleichen.', 'Ich frage mich, was sinnvoll ist.']
  }
};
const copy = {
  nl:{known:['Voor %s is %v afgesproken.', '%s staat vast: %v.', 'We weten al wat past bij %s: %v.', 'Wat %s betreft kies ik %v.'],either:'Wat past beter: %a of %b?',both:'Wat past voor %a én %b?',or:'of',and:'en',optional:'Welke manier van terugkoppelen vind je prettig?',optionalPills:['In de chat','Per e-mail','Geen voorkeur'],identity:'Wat is je e-mailadres?',identityPills:['Mijn werkadres','Mijn privéadres'],correct:'Correctie, voor %s bedoel ik %v.',places:['Delft','Gouda','Leiden','Gent','Utrecht','Hasselt','Amersfoort'],moments:['vrijdagochtend','maandagavond','zaterdagmiddag','volgende week','eind maart','na de zomer','over drie maanden']},
  en:{known:['For %s we have agreed on %v.', '%s is settled: %v.', 'We already know what suits us for %s: %v.', 'For %s I would choose %v.'],either:'Which fits better: %a or %b?',both:'What works for both %a and %b?',or:'or',and:'and',optional:'How would you prefer to receive updates?',optionalPills:['In the chat','By email','No preference'],identity:'What is your email address?',identityPills:['My work address','My personal address'],correct:'Correction, for %s I meant %v.',places:['Leeds','Cardiff','Bath','York','Reading','Bristol','Hull'],moments:['Friday morning','Monday evening','Saturday afternoon','next week','late March','after the summer','in three months']},
  de:{known:['Für %s ist %v vereinbart.', '%s steht fest: %v.', 'Bei %s wissen wir schon, was passt: %v.', 'Bei %s entscheide ich mich für %v.'],either:'Was passt besser: %a oder %b?',both:'Was passt bei %a und %b?',or:'oder',and:'und',optional:'Wie möchtest du Rückmeldungen erhalten?',optionalPills:['Im Chat','Per E-Mail','Keine Präferenz'],identity:'Wie lautet deine E-Mail-Adresse?',identityPills:['Meine Dienstadresse','Meine Privatadresse'],correct:'Korrektur, bei %s meinte ich %v.',places:['Bremen','Bonn','Kiel','Dresden','Mainz','Ulm','Erfurt'],moments:['Freitagmorgen','Montagabend','Samstagnachmittag','nächste Woche','Ende März','nach dem Sommer','in drei Monaten']}
};
export const modes=['single','either','double','compound','mixed-pills','known','contact','premature','complete','optional'];
function fmt(s,params){return s.replace(/%[a-z]/g,k=>params[k.slice(1)]);}
const own=(c,v)=>({veld:c.id,bewijs:v});
function field(key,language,priority,required=true){
  return {...criterium(key,language),nodig:required,hard:required,prioriteit:priority};
}
export function* situaties({families:collection=families,count=200}={}){
  for(const [familyIndex,f] of collection.entries()){
    const limit=typeof count==='function'?count(f):count;
    for(let n=0;n<limit;n++){
      const lang=talen[(n+familyIndex)%3], z=copy[lang], mode=modes[n%10];
      const round=Math.floor(n/10), swap=round%2===1;
      const target=field(swap?f.tweede:f.eerste,lang,10);
      const other=field(swap?f.eerste:f.tweede,lang,7);
      const anchor=field(round%4<2?'plaats':'moment',lang,8);
      const optional={id:'feedback',groep:'eisen',label:z.optional,vraag:z.optional,pills:z.optionalPills,nodig:false,hard:false,prioriteit:1};
      const source=anchor.id==='c-plaats'?z.places:z.moments;
      const anchorValue=source[(n+Math.floor(n/7))%source.length];
      const newAnchor=source[(source.indexOf(anchorValue)+1)%source.length];
      const otherValue=other.pills[(n+round)%3];
      const targetValue=target.pills[(n+1)%3];
      const styleIndex=f.split==='train' ? n%6 : f.split==='dev' ? [0,4,6][n%3] : [4,6,7][n%3];
      const intro=framing[lang][f.rol][styleIndex];
      const known=(crit,value,idx)=>fmt(z.known[idx%4],{s:crit.label,v:value});
      const undecided=round%5===3 && mode!=='complete';
      if(undecided){other.nodig=false;other.hard=false;}
      const unsure=({nl:'Dat weet ik nog niet',en:'I do not know yet',de:'Das weiß ich noch nicht'})[lang];
      const extra=mode==='complete' ? known(target,targetValue,n+2) : '';
      const chunks=[f.tekst[lang],known(anchor,anchorValue,round),known(other,undecided?unsure:otherValue,n),extra];
      if(round%3===1) [chunks[1],chunks[2]]=[chunks[2],chunks[1]];
      if(round%4===1)chunks.push(intro);else chunks.unshift(intro);
      const text=chunks.filter(Boolean).join(' ');
      const facts=[...(undecided?[]:[own(other,otherValue)]),own(anchor,anchorValue),{veld:'doel',bewijs:f.tekst[lang]},{veld:'onderwerp',bewijs:f.tekst[lang]}];
      if(mode==='complete') facts.push(own(target,targetValue));
      const either=fmt(z.either,{a:target.pills[0],b:target.pills[1]});
      let primary={...target};
      if(mode==='either') primary.vraag=either;
      if(mode==='double') primary.vraag=target.vraag+' '+other.vraag;
      if(mode==='compound') primary.vraag=fmt(z.both,{a:target.label,b:other.label});
      if(mode==='mixed-pills'||mode==='compound') primary.pills=[target.pills[0],other.pills[1],target.pills[2],other.pills[0]];
      if(mode==='known') primary={...anchor};
      if(mode==='optional'||mode==='complete') primary={...optional};
      if(mode==='contact') primary={...optional,vraag:z.identity,pills:z.identityPills};
      const candidate={...target};
      if(round%5===2 && ['compound','mixed-pills','double'].includes(mode)) {
        // Sometimes the planner emits the same damaged proposal twice.
        candidate.vraag=primary.vraag; candidate.pills=primary.pills;
      }
      if(round%5===4 && !['single','either'].includes(mode)) {
        // Valid generator contract: a criterion may be present without a backup question.
        candidate.vraag='';candidate.pills=[];
      }
      const criteria=round%2?[candidate,anchor,optional,other]:[other,optional,anchor,candidate];
      // The primary wording and the open criteria are independently supplied by the generator.
      const proposal={onbekend:undecided?[own(other,unsure)]:[],veld:primary.id,sleutel:primary.id,vraag:primary.vraag,pills:primary.pills,klaar:mode==='premature',feiten:facts,
        intake:{usecase:f.id,naam:f.id,object:f.tekst[lang],actor:'',concreet:true,bereik:'open',criteria},
        kaart:{richting:f.rol==='aanbod'?'heeft':'zoekt',titel:f.tekst[lang],soort:f.tekst[lang]}};
      const correct=round%4===1;
      yield {id:f.id+'-'+n,family:f.id,split:f.split,role:f.rol,lang,mode,text,proposal,target,other,anchor,anchorValue,newAnchor,
        correct,extraReply:correct?fmt(z.correct,{s:anchor.label,v:newAnchor}):'',validQuestions:[target.vraag,either]};
    }
  }
}

