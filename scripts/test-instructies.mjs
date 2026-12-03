import test from 'node:test';
import assert from 'node:assert/strict';
import {INSTR,weekVan,weekAnalyse,instructiesStand,instructiesTekst,zetInstructie,bewaarInstructies,zetAnalyse} from '../lib/instructies.js';
const nu=Date.parse('2026-12-03T16:00:00Z'),week='2026-11-30';
const row=(id,tekst,extra={})=>({id,t:'2026-12-02T15:00:00Z',tekst,project:'video',soort:'chat',bron:'chat',chat:'Eigen gesprek',via:'gemeld door test',...extra});
const wrap=tekst=>'OnO-OPDRACHT VAN HENKJAN VIA HNKJN.ME: "'+tekst+'". Eerst indelen (Henkjan 2 dec 2026: OnO of NoNo): Maak GEEN OnO, GEEN plan (geen taakzet plan). Werk volgens de zes regels.';
const audio='Ik hoor geen stem of muziek of niks id vids.';
function memory(){const h=new Map(),table=k=>h.get(k)||(h.set(k,new Map()),h.get(k));return{h,raw:async args=>{const[cmd,key,field,value]=args;
 if(cmd==='HGETALL')return[...table(key)].flat();if(cmd==='HGET')return table(key).get(field)||null;
 if(cmd==='HSET'){for(let i=2;i+1<args.length;i+=2)table(key).set(args[i],args[i+1]);return(args.length-2)/2}if(cmd==='HSETNX'){if(table(key).has(field))return 0;table(key).set(field,value);return 1}throw Error('onverwacht '+cmd);
}}}
const put=(kv,key,x)=>kv.raw(['HSET',key,x.id,JSON.stringify(x)]);
test('Curaçaose weekgrens en ongeldige datum blijven expliciet',()=>{
 assert.equal(weekVan(Date.parse('2026-11-30T03:59:59Z')),'2026-11-23');assert.equal(weekVan(Date.parse('2026-11-30T04:00:00Z')),week);assert.equal(weekVan(NaN),'');
});
test('een bekend nieuw OnO-template levert uitsluitend het exact ingesloten eigencitaat',()=>{
 const raw=wrap(audio),s=weekAnalyse([row('a',raw,{soort:'taak',via:'toestel'})],week,nu),x=s.archief[0];
 assert.equal(x.rawTekst,raw);assert.equal(x.tekst,audio);assert.equal(x.bronstatus,'herleid');assert.equal(s.leerkaarten[0].citaat,audio);assert.equal(s.leerkaarten[0].id,x.id);assert.ok(!s.leerkaarten[0].citaat.includes('Eerst indelen'));
});
test('oude Werkwijze- en NoNo-wrappers worden herleid, nooit als volledige userquote getoond',()=>{
 const first='OnO-OPDRACHT VAN HENKJAN VIA HNKJN.ME: "Maak de instructies leesbaar.". Werkwijze (zes OnO-regels): lange prompt';
 const second='NONO VAN HENKJAN VIA HNKJN.ME (geen OnO, gewoon meteen doen): "Zet faseknoppen terug.". Dit is een NoNo: geen plan';
 const s=weekAnalyse([row('a',first),row('b',second)],week,nu);
 assert.equal(s.archief.find(x=>x.id==='a').tekst,'Maak de instructies leesbaar.');assert.equal(s.archief.find(x=>x.id==='b').tekst,'Zet faseknoppen terug.');assert.equal(s.aantal,2);
});
test('onvolledige templates en automatische stil-akkoorden worden geen eigencitaat of leercard',()=>{
 const s=weekAnalyse([row('a','OnO-OPDRACHT VAN HENKJAN VIA HNKJN.ME: "afgebroken prompt'),row('b','Ja (stil akkoord, advies gevolgd)',{soort:'antwoord',via:'stil'}),row('c','Voer OnO uit (voorstel gestart): lever video met audio.')],week,nu);
 assert.equal(s.aantal,0);assert.equal(s.gegenereerdAantal,3);assert.equal(s.leerkaarten.length,0);assert.equal(s.archief.length,3);
});
test('gegenereerde Outcome-regie-prompts blijven apart, ook als via toestel of chat geregistreerd',()=>{
 const records=Array.from({length:40},(_,i)=>row('auto'+i,'Outcome-regie project'+i+'. Controleer het doel en werk de verwachting bij volgens het protocol.',{project:'p'+i,via:i%2?'toestel':'gemeld door test',soort:i%2?'taak':'chat'}));
 records.push(row('eigen',audio));const s=weekAnalyse(records,week,nu);
 assert.equal(s.aantal,1);assert.equal(s.gegenereerdAantal,40);assert.equal(s.herhaald.length,0);assert.equal(s.leerkaarten.length,1);assert.equal(s.leerkaarten[0].citaat,audio);assert.equal(s.archiefAantal,41);
});
test('het specifieke AI-bouwplan blijft gegenereerd zonder gewone bouwplaninstructies uit te sluiten',()=>{
 const tekst="BOUWPLAN GEVONDEN (Henkjan 2 dec: 'Maak het zoals het moet zijn'). Geldt voor taken cvzmct (named.now), kkt46y (myway.chat)...";
 const s=weekAnalyse([row('a',tekst),row('b',tekst,{soort:'taak',via:'toestel'}),row('c','Maak een bouwplan voor Gevonden.')],week,nu);
 assert.equal(s.gegenereerdAantal,2);assert.equal(s.aantal,1);assert.equal(s.archief.find(x=>x.id==='c').bronstatus,'eigenwoorden');assert.ok(s.archief.filter(x=>['a','b'].includes(x.id)).every(x=>x.bronstatus==='gegenereerd'&&x.rawTekst===tekst));assert.equal(s.leerkaarten.length,0);
});
test('de opdracht om zonder muziek te maken wordt niet uitgelegd als ontbrekend audiogeluid',()=>{
 const s=weekAnalyse([row('a','Maak een variant zonder muziek.')],week,nu);assert.equal(s.leerkaarten.length,0);
});
test('de echte begrensde Todayin-inventarisatie zonder wijzigingen wordt geen ambitiekaart',()=>{
 const tekst="Controleer uitsluitend, wijzig nog niets. Ik bereid de invoer voor van 23 goedgekeurde ONO's onder het bestaande Todayin-project. Geef de actuele projectstructuur (Todayin lijkt project-id curacao), alle bestaande relevante ONO's met hun vaste ID, titel, status, herhaling, project, output/outcome/meetmoment, en mogelijke matches voor M01-M12, G01.1-G01.6 en G02.1-G02.5. Zoek ook naar Mailmind, red";
 const s=weekAnalyse([row('c95d933e6d6cc',tekst,{project:'curacao'})],week,nu);assert.equal(s.leerkaarten.length,0);assert.equal(s.archief[0].tekst,tekst);
});
test('resultaatadvies vraagt een nabij verband tussen handeling en doel, geen losse woorden elders',()=>{
 const unrelated=weekAnalyse([row('a','Controleer de faseknoppen. In een andere toelichting staat het woord outcome.')],week,nu);assert.equal(unrelated.leerkaarten.length,0);
 for(const tekst of ['Toon de werkelijke omzet met meetdatum.','Verhoog het doel naar vijftien verkopen.']){
  const s=weekAnalyse([row('b',tekst)],week,nu);assert.equal(s.leerkaarten[0]?.thema,'resultaat',tekst);
 }
});
test('een wens om pills weg te halen wordt nooit als terugvraag of ontbrekende bediening uitgelegd',()=>{
 for(const tekst of ['Alles pill kan weg bij hnkjn.me','Haal de knoppen weg.','Verwijder deze pill.','Deze knoppen mogen weg.','Schrap de ontbrekende knop.']){
  const s=weekAnalyse([row('weg',tekst)],week,nu);assert.equal(s.leerkaarten.some(x=>x.thema==='bediening'),false,tekst);assert.equal(s.archief[0].tekst,tekst);
 }
});
test('expliciet terugvragen of melden dat bediening ontbreekt levert wel een gerichte bedieningkaart',()=>{
 for(const tekst of ['Zet de faseknoppen terug.','Haal de knoppen terug.','De knoppen zijn weg.','Die pill is weg.','De faseknoppen ontbreken.','De knoppen zijn verdwenen.']){
  const s=weekAnalyse([row('terug',tekst)],week,nu);assert.equal(s.leerkaarten[0]?.thema,'bediening',tekst);assert.equal(s.leerkaarten[0].citaat,tekst);assert.match(s.leerkaarten[0].interpretatie.tekst,/lijkt/);
 }
});
test('een losse niet of waarom is geen correctiepercentage en bewijst geen slechte opdracht',()=>{
 const s=weekAnalyse([row('a','Maak een variant zonder muziek.'),row('b','Waarom is de omzet hoger?'),row('c','Ik wil niet dat je iets aan het budget verandert.')],week,nu);
 assert.ok(s.soorten.every(([naam])=>naam!=='correctie'));assert.ok(!JSON.stringify(s.lessen).includes('%'));assert.ok(!JSON.stringify(s.lessen).includes('niet scherp genoeg'));assert.equal(s.herhaald.length,0);
});
test('gedeelde templatewoorden of verschillende projecten leveren geen valse herhaling',()=>{
 const s=weekAnalyse([row('oud','Controleer de knop op mobiel.',{project:'kadoly',t:'2026-11-25T10:00:00Z'}),row('nu','Controleer de knop op mobiel.',{project:'video'}),row('a',wrap('Verbeter de video’s van project A.'),{project:'a'}),row('b',wrap('Verbeter de winkel van project B.'),{project:'b'})],week,nu);
 assert.deepEqual(s.herhaald,[]);
});
test('herhaling vereist dezelfde volledige formulering binnen hetzelfde project',()=>{
 const s=weekAnalyse([row('oud','Controleer de knop op mobiel.',{t:'2026-11-25T10:00:00Z'}),row('nu','Controleer de knop op mobiel.'),row('anders','Controleer de knop op mobiel niet.')],week,nu);
 assert.equal(s.herhaald.length,1);assert.equal(s.herhaald[0].id,'nu');assert.equal(s.herhaald[0].eerderId,'oud');assert.equal(s.herhaald[0].project,'video');
});
test('dubbele dagregistratie via chat en taak levert geen valse herhaling',()=>{
 const s=weekAnalyse([row('a',audio,{t:'2026-12-02T15:00:00Z'}),row('b',wrap(audio),{t:'2026-12-02T15:00:02Z',soort:'taak',via:'toestel',taak:'task1'})],week,nu);
 assert.equal(s.aantal,1);assert.equal(s.archiefAantal,2);assert.equal(s.dubbeleBronnen,1);assert.deepEqual(s.herhaald,[]);
});
test('onbekende uitvoeringsstatus staat apart van open en afgerond; geen alles-afgerondclaim',()=>{
 const s=weekAnalyse([row('a',audio,{status:''}),row('b','Maak de instructies leesbaar.',{status:'klaar',klaarT:'2026-12-02T16:00:00Z'}),row('c','Zet faseknoppen terug.',{status:'bezig'})],week,nu);
 assert.equal(s.onbekend,1);assert.equal(s.klaar,1);assert.equal(s.open,1);assert.equal(s.leerkaarten.find(x=>x.id==='a').uitvoering.gemeldResultaat,null);assert.ok(!s.lessen.some(x=>/alles.*afgerond/i.test(x)));
});
test('een output-id telt niet als gemeten outcome, een NoNo hoeft geen eigen outcome',()=>{
 const s=weekAnalyse([row('a','Maak de instructies leesbaar.',{status:'klaar',output:'output:abcd',fix:true}),row('b','Toon het werkelijke winstdoel.',{status:'klaar',output:'output:efgh'})],week,nu);
 assert.equal(s.metOno,2);assert.equal(s.gemetenOutcome,0);assert.equal(s.nonoAfgerond,1);assert.match(s.archief.find(x=>x.id==='a').uitvoering.outcome,/Geen eigen outcome vereist/);assert.ok(!s.lessen.some(x=>/ontbrekende OnO-uitkomst/i.test(x)));
});
test('een expliciete oude NoNo-prompt heeft zonder fixveld geen eigen outcome nodig',()=>{
 const raw='NONO VAN HENKJAN VIA HNKJN.ME (geen OnO, gewoon meteen doen): "Maak de instructies leesbaar.". Dit is een NoNo: geen plan';
 const s=weekAnalyse([row('a',raw,{status:'klaar',soort:'taak',via:'toestel'})],week,nu);assert.equal(s.nonoAfgerond,1);assert.match(s.archief[0].uitvoering.outcome,/Geen eigen outcome vereist/);
});
test('alleen expliciet gemeten uitkomst met getal en meetdatum telt als aanwezig',()=>{
 const s=weekAnalyse([row('a','Toon de werkelijke omzet.',{status:'klaar',uitkomst:{waarde:4,t:'2026-12-02'}}),row('b','Toon het werkelijke winstdoel.',{status:'klaar',uitkomst:{gemeten:true,werkelijk:7,t:'2026-12-02'}})],week,nu);
 assert.equal(s.gemetenOutcome,1);
});
test('leerkaart geeft brongetal en meetdatum door zonder causaal succes te verzinnen',()=>{
 const s=weekAnalyse([row('a','Toon het werkelijke doel voor winst.',{status:'klaar',uitkomst:{gemeten:true,werkelijk:7,eenheid:'USD winst',t:'2026-12-02T12:00:00Z',bron:'dagboek'}})],week,nu),k=s.leerkaarten[0];
 assert.deepEqual(k.uitvoering.meting,{waarde:7,eenheid:'USD winst',moment:'2026-12-02T12:00:00Z',bron:'dagboek'});assert.equal(k.uitvoering.gemeldResultaat,null);assert.match(k.les.onderbouwing.join(' '),/niet dat deze instructie die uitkomst heeft veroorzaakt/);
 const repair=weekAnalyse([row('fix','Maak de instructies leesbaar.',{fix:true,status:'klaar'})],week,nu).leerkaarten[0];assert.equal(repair.uitvoering.fix,true);assert.equal(repair.uitvoering.meting,null);
});
test('audioquote leidt tot een gerichte luistercontrole, geen succesvolle herstelclaim',()=>{
 const s=weekAnalyse([row('a',audio)],week,nu),k=s.leerkaarten[0];
 assert.equal(k.citaat,audio);assert.match(k.interpretatie.label,/voorstel/);assert.match(k.interpretatie.tekst,/lijkt/);assert.match(k.volgendeInstructie.tekst,/gepubliceerde speler/);assert.match(k.volgendeInstructie.tekst,/beluisterde/);assert.equal(k.systeemLeeractie.toegepast,false);assert.equal(k.uitvoering.status,'onbekend');assert.equal(k.uitvoering.bewijs,null);assert.ok(!k.les.tekst.includes('hersteld'));
});
test('klaarstatus en gemeld resultaat blijven rapportage; versiecontrole blijft als gemeld gelabeld',()=>{
 const resultaat='Audio is volgens de uitvoerder toegevoegd, maar er is nog geen luistercontrole.';
 const k=weekAnalyse([row('a',audio,{status:'klaar',resultaat,bewijs:{omgeving:'productie',versie:'abc123',controle:'Eén video beluisterd'}})],week,nu).leerkaarten[0];
 assert.equal(k.uitvoering.label,'Als klaar gemeld');assert.equal(k.uitvoering.gemeldResultaat,resultaat);assert.match(k.uitvoering.bewijs,/Gemelde controle/);assert.match(k.les.onderbouwing.join(' '),/geen bewezen herstel/);
});
test('maximaal drie verschillende thema’s; geen templateflood bij herhaalde audioquotes',()=>{
 const rows=Array.from({length:15},(_,i)=>row('audio'+i,audio,{project:'p'+i}));rows.push(row('lees','Maak de instructies leesbaar.'),row('knop','Zet de faseknoppen terug.'),row('doel','Toon het huidige winstdoel.'));
 const s=weekAnalyse(rows,week,nu);assert.equal(s.leerkaarten.length,3);assert.equal(new Set(s.leerkaarten.map(x=>x.thema)).size,3);assert.equal(s.leerkaarten.filter(x=>x.thema==='audio').length,1);
});
test('alle bronrecords blijven met volledige rawTekst en exacte regels in het weekarchief',()=>{
 const tekst='Maak de uitleg leesbaar.\n\nBehoud mijn woorden. '+ 'bron '.repeat(500),raw=wrap(tekst);
 const s=weekAnalyse([row('a',tekst),row('b',raw),row('c','Onbekende taaktekst',{soort:'taak',via:'',bron:''})],week,nu);
 assert.equal(s.archiefAantal,3);assert.equal(s.archief.find(x=>x.id==='a').rawTekst,tekst);assert.equal(s.archief.find(x=>x.id==='b').rawTekst,raw);assert.equal(s.onzekerBronAantal,1);assert.equal(s.archief.find(x=>x.id==='c').eigenwoorden,false);
});
test('registratie bewaart exact eigencitaat en laat gelijke tekst in verschillende projecten bestaan',async()=>{
 const kv=memory(),tekst='Ik hoor geen stem\n  of muziek.';
 await zetInstructie(kv,[{tekst,project:'a',chat:'x'},{tekst,project:'b',chat:'x'},{tekst,project:'a',chat:'x'}],'test',nu);
 const records=[...kv.h.get(INSTR).values()].map(JSON.parse);assert.equal(records.length,2);assert.ok(records.every(x=>x.tekst===tekst));assert.deepEqual(new Set(records.map(x=>x.project)),new Set(['a','b']));
});
test('het verversen behoudt oude registertekst, oorspronkelijke bronprompt en werkelijk gemeld taakresultaat',async()=>{
 const kv=memory(),raw=wrap(audio),oud={id:'bbron1',t:'2026-12-02T15:00:00Z',tekst:'historisch eerder opgeslagen',project:'video',soort:'taak',bron:'hnkjn.me',via:'toestel'};
 await put(kv,INSTR,oud);await put(kv,'mm:dash:besluit',{id:'bron1',t:oud.t,tekst:raw,project:'video',soort:'taak',via:'toestel',taak:'taak1'});
 await put(kv,'mm:dash:taken',{id:'taak1',status:'klaar',resultaat:'Volledig gemeld resultaat '+ 'lang '.repeat(200),output:'abcd',fix:true});
 await bewaarInstructies(kv,nu);const rec=JSON.parse(await kv.raw(['HGET',INSTR,'bbron1']));assert.equal(rec.tekst,oud.tekst);assert.equal(rec.bronTekst,raw);assert.equal(rec.bronRecord.tekst,raw);assert.ok(rec.resultaat.length>400);
 const s=await instructiesStand(kv,nu,week);assert.equal(s.archief[0].tekst,audio);assert.equal(s.archief[0].rawTekst,raw);assert.equal(s.nonoAfgerond,1);
});
test('een bestaand register wordt in begrensde batches verrijkt in plaats van één opslagaanroep per record',async()=>{
 const kv=memory();for(let i=0;i<349;i++)await put(kv,'mm:dash:besluit',row('b'+i,audio,{soort:'taak',via:'toestel'}));
 const raw=kv.raw,calls=[];kv.raw=async args=>{calls.push(args);return raw(args)};
 const r=await bewaarInstructies(kv,nu),writes=calls.filter(a=>a[0]==='HSET');
 assert.equal(r.nieuw,349);assert.equal(writes.length,7);assert.ok(writes.every(a=>a.length<=102));assert.equal(kv.h.get(INSTR).size,349);
 const n=await bewaarInstructies(kv,nu);assert.equal(n.bijgewerkt,0);assert.equal(n.nieuw,0);
});
test('oude weekanalyses worden niet als actief toegepaste systeemregels gepresenteerd of weggegooid',async()=>{
 const kv=memory();await zetAnalyse(kv,{week,lessen:['Eerste les'],systeem:['Nu is alles hersteld']},'AI',nu-1000);await zetAnalyse(kv,{week,lessen:['Nieuwe les'],systeem:['Andere suggestie']},'AI',nu);
 const raw=kv.raw;kv.raw=async args=>{const out=await raw(args);if(args[0]==='HGETALL')return Array.from({length:out.length/2},(_,i)=>out.slice(i*2,i*2+2)).reverse().flat();return out};
 const s=await instructiesStand(kv,nu,week);assert.deepEqual(s.ronde.lessen,['Nieuwe les']);assert.match(s.ronde.duiding,/niet als uitgevoerd bewezen/);assert.equal(kv.h.get(INSTR).size,2);
 const tekst=instructiesTekst(s);assert.match(tekst,/HISTORISCHE GEMELDE WEEKANALYSE/);assert.ok(!tekst.includes('Het systeem doet nu anders:'));
});
test('een onbereikbaar register wordt niet als leeg archief teruggegeven',async()=>{
 await assert.rejects(instructiesStand({raw:async()=>{throw Error('database onbereikbaar')}},nu),/database onbereikbaar/);
});
