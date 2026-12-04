// Bronnen blijven bewaard; eigen woorden, taakprompts en leervoorstellen staan apart.
// De analyse is lokaal rekenwerk, zonder modelaanroep of automatische regelmutatie.
import crypto from 'node:crypto';
export const INSTR = 'mm:dash:instructies';
const BESLUIT='mm:dash:besluit',TAKEN='mm:dash:taken';
const literal=x=>typeof x==='string'?x:'';
const kort=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n);
const tijd=x=>{const t=Date.parse(x);return Number.isFinite(t)?t:null};
const curDag=t=>new Date(t-4*36e5).toISOString().slice(0,10);
const hash=x=>crypto.createHash('sha256').update(x).digest('hex').slice(0,16);
const analyse=x=>String(x.id||'').startsWith('analyse|');
const norm=x=>literal(x).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
async function alles(kv,key,strikt=false){
 let h;try{h=(await kv.raw(['HGETALL',key]))||[]}catch(e){if(strikt)throw e;return{}}
 if(!Array.isArray(h))h=Object.entries(h).flat();const uit={};
 for(let i=0;i+1<h.length;i+=2)try{const v=typeof h[i+1]==='string'?JSON.parse(h[i+1]):h[i+1];if(v&&typeof v==='object'&&!Array.isArray(v))uit[String(h[i])]={...v,id:String(h[i]).includes('|historie|')?String(h[i]):v.id||String(h[i])}}
 catch{if(key===INSTR)uit[String(h[i])]={id:String(h[i]),tekst:'',rawRecord:String(h[i+1]),bronstatus:'onzeker',bron:'onleesbaar registerrecord'}}
 return uit;
}
export function weekVan(t){if(!Number.isFinite(t))return'';const d=new Date(Date.parse(curDag(t)+'T12:00:00Z'));d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
function bronVan(x){
 const rawTekst=literal(x.bronTekst)||literal(x.rawTekst)||literal(x.tekst);
 const wrappers=[[/^OnO-OPDRACHT VAN HENKJAN VIA HNKJN\.ME: "/i,['". Eerst indelen (Henkjan','". Werkwijze']],[/^NONO VAN HENKJAN VIA HNKJN\.ME \(geen OnO, gewoon meteen doen\): "/i,['". Dit is een NoNo:']]];
 let tekst=rawTekst,bronstatus='onzeker',herkomst='Herkomst als eigen woorden niet vastgesteld';
 for(const[begin,eindes]of wrappers){const m=begin.exec(rawTekst);if(!m)continue;const eind=eindes.map(e=>rawTekst.indexOf(e,m[0].length)).filter(i=>i>=m[0].length).sort((a,b)=>a-b)[0];
  if(eind!=null&&rawTekst.slice(m[0].length,eind).trim()){tekst=rawTekst.slice(m[0].length,eind);bronstatus='herleid';herkomst='Eigen woorden herleid uit een gegenereerde taakprompt; de taakprompt blijft bewaard'}
  else{bronstatus='gegenereerd';herkomst='Gegenereerde taakprompt zonder betrouwbaar af te bakenen eigencitaat'}break;
 }
 if(bronstatus==='onzeker'){
  const automatisch=x.via==='stil'||/^Ja \(stil akkoord/i.test(rawTekst);
  const prompt=/^(?:OnO-OPDRACHT VAN HENKJAN|NONO VAN HENKJAN|Outcome-regie\s|BOUWPLAN GEVONDEN \(Henkjan\b|Voer OnO uit \(|REACTIE VAN HENKJAN OP DE ACTIE)/i.test(rawTekst)||/(?:Eerst indelen \(Henkjan 2 dec 2026|Werkwijze \(zes OnO-regels|Maak GEEN OnO, GEEN plan \(geen taakzet plan\))/.test(rawTekst);
  if(automatisch||prompt){bronstatus='gegenereerd';herkomst=automatisch?'Automatisch besluit, geen letterlijk bericht van Henkjan':'Gegenereerde werk- of taaktekst, geen vastgesteld eigencitaat'}
  else if(x.soort==='chat'||x.via==='toestel'||x.bronstatus==='eigenwoorden'){bronstatus='eigenwoorden';herkomst=x.via==='toestel'?'Rechtstreeks vastgelegd via het ingelogde dashboard':'Door een chat als letterlijke instructie gemeld; oorspronkelijke chat niet onafhankelijk gecontroleerd'}
 }
 return{tekst,rawTekst,bronstatus,eigenwoorden:['eigenwoorden','herleid'].includes(bronstatus),bron:{id:x.id,naam:kort(x.bron||'onbekende bron',80),chat:literal(x.chat),via:literal(x.via),herkomst}};
}
export async function bewaarInstructies(kv,nu=Date.now()){
 const[b,t,r]=await Promise.all([alles(kv,BESLUIT),alles(kv,TAKEN),alles(kv,INSTR,true)]);let nieuw=0,bij=0;const wijzigingen=[];
 for(const x of Object.values(b)){
  if(!['taak','antwoord'].includes(x.soort)||!literal(x.tekst))continue;
  const id='b'+x.id,taak=x.taak?t[x.taak]:null,oud=r[id];
  const rec={...oud,id,t:x.t,tekst:oud?.tekst??x.tekst,bronTekst:x.tekst,project:x.project||taak?.project||oud?.project||'',soort:x.soort,over:literal(x.over),bron:'hnkjn.me',via:x.via||'',taak:x.taak||'',
   bronRecord:{id:x.id,t:x.t,tekst:x.tekst,project:x.project||'',soort:x.soort,via:x.via||'',taak:x.taak||'',over:literal(x.over)},
   status:taak?.status??oud?.status??'',statusBron:taak?'taak':oud?.status?'laatst bewaarde taakstatus':'onbekend',klaarT:taak?.klaarT||oud?.klaarT||'',resultaat:literal(taak?.resultaat)||literal(oud?.resultaat),output:taak?.output||oud?.output||'',door:taak?.door||oud?.door||'',
   ...(taak?.fix!=null?{fix:taak.fix}:{}),...(taak?.bewijs?{bewijs:taak.bewijs}:{}),...(taak?.uitkomst?{uitkomst:taak.uitkomst}:{})};
  const s=JSON.stringify(rec);if(oud&&JSON.stringify(oud)===s)continue;wijzigingen.push(id,s);if(oud)bij++;else nieuw++;
 }
 for(let i=0;i<wijzigingen.length;i+=100)await kv.raw(['HSET',INSTR,...wijzigingen.slice(i,i+100)]); // maximaal 50 records per opslagaanroep
 return{ok:true,nieuw,bijgewerkt:bij};
}
export async function zetInstructie(kv,o,wie='',nu=Date.now()){
 const lijst=(Array.isArray(o)?o:[o]).slice(0,60),ok=[];
 for(const x of lijst){const tekst=literal(x?.tekst);if(tekst.trim().length<4||tekst.length>20000)continue;
  const t=tijd(x.t)!=null&&tijd(x.t)<=nu?new Date(tijd(x.t)).toISOString():new Date(nu).toISOString();
  const project=kort(x.project,40),chat=kort(x.chat||wie,100),bron=kort(x.bron||'chat',80),id='c'+hash([tekst,curDag(Date.parse(t)),project,chat,bron].join('|'));
  await kv.raw(['HSETNX',INSTR,id,JSON.stringify({id,t,tekst,project,soort:'chat',bron,chat,via:'gemeld door '+kort(wie||'chat',40)})]);ok.push(id);
 }
 if(!ok.length)return{ok:false,fout:'instructie: {"tekst":"<letterlijk wat Henkjan zei, 4 tot 20000 tekens>","project":"<id>","chat":"<naam van de chat>","t":"<ISO, wanneer>"} of een lijst daarvan'};
 return{ok:true,instructies:ok.length};
}
export async function zetAnalyse(kv,o,wie='',nu=Date.now()){
 const week=/^\d{4}-\d{2}-\d{2}$/.test(o?.week||'')&&tijd(o.week)!=null?o.week:weekVan(nu-7*864e5);
 const lessen=(Array.isArray(o?.lessen)?o.lessen:[]).map(x=>kort(x,400)).filter(Boolean).slice(0,6);
 if(!lessen.length)return{ok:false,fout:'instructieanalyse: {"week":"<maandag JJJJ-MM-DD>","lessen":["<les voor Henkjan>"],"systeem":["<voorgestelde verbetering>"]}'};
 const rec={id:'analyse|'+week,t:new Date(nu).toISOString(),week,lessen,systeem:(Array.isArray(o.systeem)?o.systeem:[]).map(x=>kort(x,400)).filter(Boolean).slice(0,6),wie:kort(wie,40),status:'gemelde analyse, geen bewijs van uitvoering'};
 const oud=await kv.raw(['HGET',INSTR,rec.id]);if(oud){const raw=typeof oud==='string'?oud:JSON.stringify(oud);await kv.raw(['HSETNX',INSTR,rec.id+'|historie|'+hash(raw),raw])}
 await kv.raw(['HSET',INSTR,rec.id,JSON.stringify(rec)]);return{ok:true,week};
}
const med=a=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
const tel=(a,f)=>{const m=new Map();for(const x of a){const k=f(x)||'zonder project';m.set(k,(m.get(k)||0)+1)}return[...m].sort((x,y)=>y[1]-x[1])};
const opdracht=x=>x.soort!=='antwoord'&&x.soort!=='besluit (antwoord)';
const isNono=x=>x.fix===true||x.nono===true||/^NONO VAN HENKJAN VIA HNKJN\.ME/.test(literal(x.bronTekst)||literal(x.rawTekst)||literal(x.tekst));
const statusVan=x=>['wacht','bezig','jij'].includes(x.status)?'open':x.status==='klaar'?'als-klaar-gemeld':'onbekend';
function gemetenUitkomst(x){const u=x.uitkomst;return!!(u&&u.gemeten===true&&tijd(u.t||u.meetmoment)!=null&&[u.werkelijk,u.na,u.waarde].some(v=>typeof v==='number'&&Number.isFinite(v)))}
function uitvoeringVan(x){
 const status=statusVan(x),gemeldResultaat=literal(x.resultaat)||null,u=x.uitkomst;
 const meting=gemetenUitkomst(x)?{waarde:[u.werkelijk,u.na,u.waarde].find(v=>typeof v==='number'&&Number.isFinite(v)),eenheid:literal(u.eenheid),moment:literal(u.t||u.meetmoment),...(typeof u.bron==='string'?{bron:u.bron}:{})}:null;
 const bewijs=x.bewijs&&typeof x.bewijs==='object'&&typeof x.bewijs.controle==='string'&&x.bewijs.controle.trim()&&typeof x.bewijs.versie==='string'&&x.bewijs.versie.trim()?'Gemelde controle: '+x.bewijs.controle+' · versie '+x.bewijs.versie+(x.bewijs.omgeving?' · '+x.bewijs.omgeving:''):null;
 return{status,fix:isNono(x),meting,label:status==='open'?'Nog open volgens de bron':status==='als-klaar-gemeld'?'Als klaar gemeld':'Uitvoering nog onbekend',gemeldResultaat,bewijs,
  outcome:gemetenUitkomst(x)?'Een expliciet als gemeten vastgelegde uitkomst is aanwezig':isNono(x)?'Geen eigen outcome vereist voor deze reparatie of UX-wijziging':'Gemeten outcome nog onbekend; een outputverwijzing is geen meting'};
}
function archiefRegel(x){return{...x,...bronVan(x),soort:x.soort==='antwoord'?'besluit (antwoord)':'instructie',status:literal(x.status),resultaat:literal(x.resultaat),uitvoering:uitvoeringVan(x)}}
function uniekeGebeurtenissen(items){
 const groups=new Map();for(const x of items){const key=[x.project||'',norm(x.tekst),'dag:'+curDag(Date.parse(x.t))].join('|');const l=groups.get(key)||[];l.push(x);groups.set(key,l)}
 return[...groups.values()].map(l=>{const score=x=>Number(x.bronstatus==='eigenwoorden')*4+Number(!!x.resultaat)*2+Number(!!x.status);const best=[...l].sort((a,b)=>score(b)-score(a)||String(a.t).localeCompare(String(b.t)))[0];return{...best,registratieIds:l.map(x=>x.id)}});
}
function leerVoorstel(x,herhaling){
 const s=norm(x.tekst);
 if(/(?:\bhoor(?:de)?\s+(?:helemaal\s+)?(?:geen|niets)|\b(?:stem|muziek|geluid|audio)\b.{0,45}\b(?:ontbreekt|onhoorbaar|niet hoorbaar))/.test(s))return{thema:'audio',prioriteit:100,titel:'Controleer hoorbare audio vóór oplevering',
  interpretatie:'Je lijkt te melden dat de bedoelde stem of muziek niet hoorbaar is. Uit je zin blijkt nog niet welke video of spelerinstelling dat veroorzaakt.',
  les:'Maak hoorbare audio een concrete oplevercontrole. Een videobestand of een klaar-melding bewijst niet dat het geluid in de gepubliceerde speler werkt.',
  volgende:'Controleer bij deze video’s vóór oplevering in de gepubliceerde speler of de bedoelde stem en muziek hoorbaar zijn, ook op mobiel. Meld welke video’s je beluisterde, of de speler gedempt stond en wat je werkelijk hoorde.',
  systeem:'Stel voor om bij videowerk een luistercontrole met vindbaar bewijs aan de opleverchecklist toe te voegen. Pas een vaste regel pas na beoordeling toe.'};
 if(/\b(?:onleesbaar|onoverzichtelijk|afgebroken|afbroken|blob)\b|\b(?:snap|begrijp)\b.{0,30}\bniet\b|\binstructies\b.{0,40}\b(?:leesbaar|leren)\b/.test(s))return{thema:'leesbaarheid',prioriteit:90,titel:'Maak begrijpelijkheid toetsbaar',
  interpretatie:'Je lijkt om een begrijpelijkere weergave te vragen. Dat zegt nog niet welke inhoud of visuele verandering de beste oplossing is.',
  les:'Benoem wat je na het lezen moet begrijpen en toon een echt voorbeeld. Zo kan een uitvoerder controleren of de uitleg je helpt, in plaats van alleen tekst korter te maken.',
  volgende:'Laat mij na het lezen begrijpen wat ik vroeg, wat werkelijk is gebeurd en wat ik daarvan kan leren. Toon mijn eigen citaat, label je interpretatie als voorstel en geef één concrete volgende formulering.',
  systeem:'Stel voor om een inhoudelijke leescontrole met echte broncitaten aan deze weergave toe te voegen; bewaar bron, interpretatie en gemeld resultaat apart.'};
 const verwijderen=/\b(?:kan|mag|mogen|kunnen)\s+weg\b|\bhaal\b.{0,80}\bweg\b|\b(?:verwijder|schrap)\b/.test(s);
 const ontbreekt=/\b(?:terug|verdwenen|ontbreken|ontbreekt)\b|\b(?:is|zijn)\s+weg\b/.test(s);
 if(!verwijderen&&ontbreekt&&/\b(?:knoppen?|pills?|faseknoppen|fases|fasen)\b/.test(s))return{thema:'bediening',prioriteit:85,titel:'Leg vast welke bediening moet blijven',
  interpretatie:'Je lijkt te melden dat bestaande bediening ontbreekt, of te vragen die terug te zetten. Het citaat alleen bewijst nog niet in welke versie of situatie die bediening verdween.',
  les:'Noem welke bestaande bediening zichtbaar en bruikbaar moet blijven. Controleer die handeling na een wijziging opnieuw, naast de nieuwe functie.',
  volgende:'Behoud de bestaande project- en faseknoppen. Controleer na de wijziging of ik binnen een project een fase kan kiezen en kan terugkeren naar het overzicht, zowel op desktop als mobiel.',
  systeem:'Stel een regressiecontrole voor de genoemde bediening voor. Leg pas na een echte controle vast of deze is hersteld.'};
 const alleenInventariseren=/\b(?:controleer\s+uitsluitend|alleen\s+inventariseren|uitsluitend\s+inventariseren|wijzig\s+(?:nog\s+)?niets|niets\s+wijzigen|alleen\s+(?:lezen|bekijken|controleren))\b/.test(s);
 const resultaatVraag=/\b(?:wijzig|verhoog|verlaag|maak|toon|meet|controleer)\b[^.!?;]{0,80}\b(?:outcome|doel|winst|omzet|verkopen)\b/.test(s);
 if(!alleenInventariseren&&resultaatVraag)return{thema:'resultaat',prioriteit:75,titel:'Maak ambitie en meting apart zichtbaar',
  interpretatie:'Je lijkt een projectresultaat, doel of meting inzichtelijk te willen maken. Een wijziging hoort alleen bij de opdracht als je daar zelf om vraagt. Het citaat bewijst geen verandering van het resultaat.',
  les:'Scheid het gewenste resultaat, de voorspelling en de latere meting. Een gemaakte actie of gekoppelde output bewijst niet dat omzet, winst of verkoop is gestegen.',
  volgende:'Toon het huidige getal met meetdatum, mijn gewenste doel en de voorspelling apart. Bewaar de oorspronkelijke voorspelling en meld later het werkelijk gemeten resultaat.',
  systeem:'Stel voor om voorspelling, levering en nameting zichtbaar apart te houden. Behandel een ontbrekende meting als onbekend; een gewone reparatie heeft geen eigen outcome nodig.'};
 if(herhaling)return{thema:'herhaling',prioriteit:65,titel:'Onderzoek waarom dezelfde instructie terugkomt',
  interpretatie:'Dezelfde volledige formulering is eerder binnen dit project geregistreerd. Dat kan een herhaalde wens zijn; de oorzaak is niet uit de tekst alleen af te leiden.',
  les:'Vergelijk de eerdere opdracht en oplevering voordat je een vaste regel voorstelt. Een herhaling bewijst niet dat de vorige uitvoering mislukte of dat de instructie onduidelijk was.',
  volgende:'Vergelijk deze instructie met mijn eerdere identieke opdracht in dit project. Laat zien wat toen is opgeleverd en vraag alleen door als niet duidelijk is wat nu anders moet.',
  systeem:'Stel een controle van de eerdere opdracht en het bijbehorende bewijs voor. Maak hiervan niet automatisch een nieuwe vaste regel.'};
 return null;
}
function maakLeerkaarten(items,herhaald){
 const repeats=new Map(herhaald.map(x=>[x.id,x])),kandidaten=[];
 for(const x of items){if(!opdracht(x)||/^(?:ja|nee|ok(?:e|é)?|gedaan|prima)[.!]?$/i.test(x.tekst.trim()))continue;const p=leerVoorstel(x,repeats.get(x.id));if(!p)continue;
  const uitvoering=uitvoeringVan(x),onderbouwing=['Bron: jouw volledige citaat bij dit project en deze datum.'];
  if(repeats.has(x.id))onderbouwing.push('Dezelfde volledige formulering is ook op '+repeats.get(x.id).eerderT.slice(0,10)+' binnen ditzelfde project geregistreerd; dit verklaart de oorzaak nog niet.');
  onderbouwing.push(uitvoering.gemeldResultaat?'Het taakresultaat hieronder is gemeld door de uitvoerder; zonder afzonderlijk controlebewijs is dat geen bewezen herstel.':uitvoering.meting?'Er is een meetwaarde met datum als gemeten vastgelegd, maar geen beschrijvend taakresultaat. Dit bewijst op zichzelf niet dat deze instructie die uitkomst heeft veroorzaakt.':'Er is bij deze instructie geen inhoudelijk taakresultaat vastgelegd. Wat het werk werkelijk opleverde, blijft onbekend.');
  kandidaten.push({id:x.id,thema:p.thema,prioriteit:p.prioriteit,titel:p.titel,citaat:x.tekst,project:x.project||'',t:x.t,bron:x.bron,interpretatie:{label:'AI-interpretatie · voorstel',tekst:p.interpretatie},uitvoering,les:{tekst:p.les,onderbouwing},volgendeInstructie:{label:'Voorstel voor een volgende instructie',tekst:p.volgende},systeemLeeractie:{label:'Voorstel voor het systeem',tekst:p.systeem,toegepast:false}});
 }
 const gezien=new Set();return kandidaten.sort((a,b)=>b.prioriteit-a.prioriteit||String(b.t).localeCompare(String(a.t))).filter(x=>{if(gezien.has(x.thema))return false;gezien.add(x.thema);return true}).slice(0,3).map(({prioriteit,...x})=>x);
}
export function weekAnalyse(alle,week,nu=Date.now()){
 const records=(Array.isArray(alle)?alle:[]).filter(x=>x&&!analyse(x)).map(archiefRegel),betrouwbaar=records.filter(x=>x.eigenwoorden&&tijd(x.t)!=null&&x.tekst.trim());
 const events=uniekeGebeurtenissen(betrouwbaar),inWeek=w=>events.filter(x=>weekVan(Date.parse(x.t))===w),vorige=weekVan(Date.parse(week+'T12:00:00Z')-7*864e5),deze=inWeek(week),vorig=inWeek(vorige);
 const archief=records.filter(x=>tijd(x.t)!=null&&weekVan(Date.parse(x.t))===week).sort((a,b)=>String(b.t).localeCompare(String(a.t))),herhaald=[];
 for(const x of deze.filter(opdracht)){if(!x.project||norm(x.tekst).length<12)continue;
  const eerder=events.filter(y=>y.id!==x.id&&opdracht(y)&&y.project===x.project&&norm(y.tekst)===norm(x.tekst)&&Date.parse(y.t)<Date.parse(x.t)&&Date.parse(y.t)>=Date.parse(x.t)-30*864e5).sort((a,b)=>String(b.t).localeCompare(String(a.t)))[0];
  if(eerder)herhaald.push({id:x.id,tekst:x.tekst,project:x.project,eerderId:eerder.id,eerder:eerder.tekst,eerderT:eerder.t,t:x.t,match:'dezelfde volledige formulering binnen hetzelfde project'});
 }
 const opdr=deze.filter(opdracht),klaar=opdr.filter(x=>x.status==='klaar'),open=opdr.filter(x=>statusVan(x)==='open'),onbekend=opdr.filter(x=>statusVan(x)==='onbekend'),uren=klaar.map(x=>tijd(x.klaarT)!=null?(Date.parse(x.klaarT)-Date.parse(x.t))/36e5:-1).filter(n=>n>=0);
 const oudOpen=open.filter(x=>nu-Date.parse(x.t)>3*864e5),leerkaarten=maakLeerkaarten(deze,herhaald);
 return{schemaVersie:2,week,vorige,aantal:deze.length,vorigAantal:vorig.length,opdrachten:opdr.length,besluiten:deze.length-opdr.length,projecten:tel(deze,x=>x.project),soorten:tel(deze,x=>x.soort),herhaald,klaar:klaar.length,open:open.length,onbekend:onbekend.length,oudOpen:oudOpen.map(x=>({id:x.id,t:x.t,tekst:x.tekst,project:x.project})),medianUren:med(uren),
  metOno:klaar.filter(x=>!!x.output).length,gemetenOutcome:klaar.filter(gemetenUitkomst).length,nonoAfgerond:klaar.filter(isNono).length,archiefAantal:archief.length,gegenereerdAantal:archief.filter(x=>x.bronstatus==='gegenereerd').length,onzekerBronAantal:archief.filter(x=>x.bronstatus==='onzeker').length,dubbeleBronnen:deze.reduce((n,x)=>n+x.registratieIds.length-1,0),zonderDatumAantal:records.filter(x=>tijd(x.t)==null).length,
  telwijze:'Eigen of herleide instructies, conservatief ontdubbeld per project, volledige formulering en dag. Klaar is alleen een gemelde taakstatus; output is geen gemeten outcome. Geen correctiepercentage op basis van losse woorden.',leerkaarten,lessen:leerkaarten.map(x=>x.les.tekst),lijst:[...archief].reverse(),archief};
}
// HEFBOOMCONTEXT: de laatste letterlijke instructies van Henkjan voor deze projecten, nieuwste eerst
export async function instructiesVan(kv,ids,n=8){const set=new Set(ids||[]);return Object.values(await alles(kv,INSTR,true)).filter(x=>!analyse(x)&&set.has(x.project)&&x.tekst).sort((a,b)=>String(b.t).localeCompare(String(a.t))).slice(0,n)}
export async function instructiesStand(kv,nu=Date.now(),week=''){
 await bewaarInstructies(kv,nu).catch(()=>0);const r=Object.values(await alles(kv,INSTR,true));
 const w=/^\d{4}-\d{2}-\d{2}$/.test(week)&&tijd(week)!=null?weekVan(Date.parse(week+'T12:00:00Z')):week==='vorige'?weekVan(nu-7*864e5):weekVan(nu);
 const a=weekAnalyse(r,w,nu),ronde=r.find(x=>x.id==='analyse|'+w),datums=r.filter(x=>!analyse(x)&&tijd(x.t)!=null).map(x=>x.t).sort();
 return{...a,totaal:r.filter(x=>!analyse(x)).length,sinds:datums[0]||'',ronde:ronde?{...ronde,duiding:'Historische gemelde analyse; systeemwijzigingen zijn hiermee niet als uitgevoerd bewezen'}:null};
}
export function instructiesTekst(s){
 const uit=['INSTRUCTIES VAN HENKJAN · week van maandag '+s.week,'Register: '+s.totaal+' bronrecords sinds '+(s.sinds||'-').slice(0,10)+'. Andere week: &week=JJJJ-MM-DD of &week=vorige.','',
  'Deze week: '+s.aantal+' eigen of herleide instructies/besluiten (vorige week '+s.vorigAantal+'), uit '+s.archiefAantal+' bronrecords.',
  'Opdrachten '+s.opdrachten+', besluiten '+s.besluiten+'. Als klaar gemeld '+s.klaar+', open '+s.open+', uitvoeringsstatus onbekend '+s.onbekend+'.',
  'Gekoppelde outputverwijzingen bij als klaar gemelde opdrachten: '+s.metOno+'. Dat zijn geen bewezen uitkomsten. Expliciet gemeten outcome vastgelegd: '+s.gemetenOutcome+'. Een gewone reparatie of UX-wijziging hoeft geen eigen outcome te hebben.',
  'Gegenereerde bronrecords apart: '+s.gegenereerdAantal+', bronherkomst onzeker: '+s.onzekerBronAantal+', dubbele registraties apart: '+s.dubbeleBronnen+'.',
  'Per project: '+(s.projecten.map(([k,v])=>k+' '+v).join(', ')||'-'),'','WAT JE KUNT LEREN (VOORSTELLEN, GEEN AUTOMATISCH GEWIJZIGDE REGELS)'];
 for(const k of s.leerkaarten||[])uit.push('',k.titel,'Jouw citaat: '+JSON.stringify(k.citaat),'Bron: '+k.project+' · '+k.t+' · '+k.bron.naam+' · '+k.bron.herkomst,k.interpretatie.label+': '+k.interpretatie.tekst,
  'Uitvoering: '+k.uitvoering.label+'. '+(k.uitvoering.gemeldResultaat?'Gemeld resultaat: '+k.uitvoering.gemeldResultaat:'Inhoudelijk resultaat nog onbekend.'),...(k.uitvoering.bewijs?[k.uitvoering.bewijs]:[]),...(k.uitvoering.meting?['Als gemeten vastgelegd: '+JSON.stringify(k.uitvoering.meting)]:[]),'Les: '+k.les.tekst,...k.les.onderbouwing.map(x=>'- '+x),k.volgendeInstructie.label+': '+k.volgendeInstructie.tekst,k.systeemLeeractie.label+': '+k.systeemLeeractie.tekst);
 if(!s.leerkaarten?.length)uit.push('Nog geen voldoende concrete, herleidbare bron voor een gerichte leerkaart. Dit is geen oordeel over de kwaliteit van je instructies.');
 if(s.ronde)uit.push('','HISTORISCHE GEMELDE WEEKANALYSE (NIET ALS HERSTEL OF TOEGEPASTE REGEL GECONTROLEERD)',...(s.ronde.lessen||[]).map(x=>'- Gemelde les: '+x),...(s.ronde.systeem||[]).map(x=>'- Gemeld systeemvoorstel: '+x));
 uit.push('','VOLLEDIGE BRONNEN DEZE WEEK (GENERATIE EN HERKOMST APART)');
 for(const x of s.lijst||[])uit.push('',(x.t||'datum onbekend')+' · '+(x.project||'zonder project')+' · '+x.bronstatus+' · '+x.bron.herkomst,'Brontekst: '+x.rawTekst,...(x.tekst!==x.rawTekst?['Herleid citaat: '+x.tekst]:[]),'Uitvoering: '+x.uitvoering.label+(x.resultaat?' · Gemeld resultaat: '+x.resultaat:' · inhoudelijk resultaat onbekend'));
 uit.push('','Een chat meldt een instructie: /api/mm/dashboard?zet={"instructie":{"tekst":"<letterlijk wat Henkjan zei>","project":"<id>","chat":"<naam>"}}','Weekronde meldt voorstellen: ?zet={"instructieanalyse":{"week":"'+s.week+'","lessen":["..."],"systeem":["..."]}}');return uit.join('\n')+'\n';
}
