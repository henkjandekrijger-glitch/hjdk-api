import {kv} from './db.js';
import {koopBijdrage,geldigeWamKosten} from './wam-koopbijdrage.js';
import {leesWaarde} from './waarde.js';
import {koopHoeken} from './wam-koopteksten.js';
import {campagne} from './cmcamp.js';
import {zet,zetCampDoel} from './paspoort.js';

const bron='propeller:12189120';
const familie='wam-c2b-koopadvies';
const start='2026-11-30';
const dag=ms=>new Date(ms).toISOString().slice(0,10);
const pagina='https://keuzehulp.best/robotstofzuiger?utm_source=wam&utm_campaign=wam-c2b';

async function partner(what,to){
  const q=new URLSearchParams({from:start,to,only:'wam-c2b',what});
  const r=await fetch('https://keuzehulp.best/api/bol/report?'+q,{cache:'no-store',signal:AbortSignal.timeout(18000)});
  if(!r.ok)throw Error('bol gaf HTTP '+r.status);
  const v=await r.json();
  if(!v.ok)throw Error(v.error||'bol-rapport niet beschikbaar');
  return v;
}
function paspoort(a,i,ad){
  return {id:ad?'ad:propeller:'+ad.id:'ad:wam:c2b:'+a.key,medium:'propeller',soort:'advertentie',project:'wam',doel:{soort:'koop',getal:1,op:'2026-12-06'},familie,pagina,
    plek:'Nederland · betaalde push',publiek:'Consumenten die een robotstofzuiger overwegen',titel:a.title,tekst:a.description,cta:a.cta,haak:a.question,beeld:'https://wearemany.now/api/wam?op=adbeeld&d=koopadvies&i='+i+'&v=img',ouder:ad?'ad:wam:c2b:'+a.key:'site:wam:c2b-koopadvies-2026w49',status:'concept'};
}
export async function wamKoopProef(actie,onKosten=null){
  const vandaag=dag(Date.now());
  if(actie==='voorbereiden'){
    const historie=await campagne(bron,90);
    if(!historie?.laatste_instellingen || !historie?.dagen)throw Error('Clickmind mist de broncampagne');
    for(const [i,a] of koopHoeken.entries()){
      const x=await zet(paspoort(a,i));
      if(!x.ok)throw Error(x.fout);
    }
  }
  const provider=await fetch('https://propellerads-mcp.vercel.app/api/wam-koop',{
    method:'POST',headers:{'content-type':'application/json','x-shop-sleutel':process.env.SHOP_SLEUTEL||''},
    body:JSON.stringify({actie:actie==='kosten'?'stand':actie,control:'clickmind-wam-c2b',creatives:koopHoeken.map(({title,description,cta})=>({title,description,button_text:cta}))}),
    signal:AbortSignal.timeout(120000)
  });
  const data=await provider.json();
  if(!provider.ok || !data.ok)throw Error(data.fout||'Geen bevestiging van PropellerAds');
  if(data.campagne && data.gecontroleerd){
    const c=data.campagne;
    await kv.set('cm:wam:c2b:net',{id:c.id,creatives:c.creatives,status:c.status,at:Date.now()});
    if(actie==='voorbereiden'){
      await zetCampDoel('propeller:'+c.id,'koop');
      for(const [i,a] of koopHoeken.entries()){
        const ad=c.creatives.find(x=>x.title===a.title);
        if(!ad)throw Error('Advertentie mist bij teruglezen');
        await zet(paspoort(a,i,ad));
      }
    }
  }
  const first=Date.parse(start+'T00:00:00Z'),end=Math.min(Date.now(),Date.parse('2026-12-06T23:59:59Z'));
  const dagen=[];for(let d=first;d<=end;d+=86400000)dagen.push(dag(d));
  const [gezien,rapport]=await Promise.all([
    Promise.all(dagen.map(async d=>{
      const lijst=await kv.raw(['HGETALL','wam:c2b:dag:'+d]);
      const velden=Array.isArray(lijst)?Object.fromEntries(Array.from({length:lijst.length/2},(_,i)=>[lijst[i*2],Number(lijst[i*2+1])])):lijst||{};
      return {dag:d,velden};
    })),
    Promise.all(['promotion','orders','commission'].map(async what=>{
      try{return [what,await partner(what,vandaag<'2026-12-06'?vandaag:'2026-12-06')]}catch(e){return [what,{ok:false,fout:e.message}]}
    })).then(Object.fromEntries)
  ]);
  const id=data.campagne?.id||null,usd=data.netwerk?.spent;
  if(actie==='kosten'){
    if(!id || !data.gecontroleerd || !Number.isFinite(usd) || Number(onKosten?.campagne)!==id || !geldigeWamKosten(onKosten,usd))throw Error('Geef de afgetekende advertentiekosten in USD en EUR, overige directe kosten in EUR en een bewijs-URL voor de huidige campagne en netwerkstand.');
    await kv.set('cm:wam:c2b:kosten:'+id,{mediaUSD:onKosten.mediaUSD,mediaEUR:onKosten.mediaEUR,overigeEUR:onKosten.overigeEUR,bron:onKosten.bron,bijgewerkt:new Date().toISOString()});
  }
  const kosten=id?await kv.get('cm:wam:c2b:kosten:'+id):null;
  const bijdrage=koopBijdrage(usd,rapport.commission,kosten,usd>0?await leesWaarde(kv):null);
  return {ok:true,...data,dagen:gezien,bol:rapport,bijdrage,periode:{van:start,tot:'2026-12-06'},rekeneenheid:{kosten:'USD',commissie:'EUR'},uitkomst:'Goedgekeurde commissie min advertentiekosten in euro en overige directe kosten. Open commissie blijft apart.'};
}

export async function wamHalfuur(nu=Date.now()){
  const periode=new Date(Math.floor(nu/1800000)*1800000).toISOString().slice(0,16);
  const key='cm:wam:c2b:halfuur:'+periode;
  const eerder=await kv.get(key);
  if(eerder)return eerder;
  const stand=await wamKoopProef('stand');
  const eigen={zichtbaar:0,antwoord:0},betaald={zichtbaar:0,antwoord:0};
  for(const d of stand.dagen){
    for(const [naam,aantal] of Object.entries(d.velden||{})){
      const [bron,,stap]=naam.split(':');
      if(['zichtbaar','antwoord'].includes(stap) && ['p','o'].includes(bron))(bron==='p'?betaald:eigen)[stap]+=Number(aantal)||0;
    }
  }
  const totaaltje=(rapport,soort,veld)=>stand.bol[rapport]?.ok?stand.bol[rapport][soort][veld]:null;
  const record={periode,campagne:stand.campagne?.id||null,status:stand.campagne?.status??null,netwerk:stand.netwerk||null,betaald,eigen,bijdrage:stand.bijdrage,bol:{}};
  for(const soort of ['betaald','eigen']){
    record.bol[soort]={klikken:totaaltje('promotion',soort,'klikken'),orders:totaaltje('orders',soort,'orders'),openEUR:totaaltje('commission',soort,'openEUR'),goedgekeurdEUR:totaaltje('commission',soort,'goedgekeurdEUR')};
  }
  const vorige=await kv.get('cm:wam:c2b:laatste');
  if(vorige && vorige.periode<periode) record.nieuw={betaaldeBezoeken:betaald.zichtbaar-vorige.betaald.zichtbaar,eigenBezoeken:eigen.zichtbaar-vorige.eigen.zichtbaar,antwoorden:betaald.antwoord+eigen.antwoord-vorige.betaald.antwoord-vorige.eigen.antwoord};
  const cijfer=x=>x==null?'onbekend':x;
  const b=record.bol.betaald,o=record.bol.eigen;
  const status=record.status===1?'concept':record.status===6?'actief':record.status==null?'onbekend':'netwerkstatus '+record.status;
  const resultaat=stand.bijdrage.nettowinstEUR===null?'Bijdrage na advertenties €'+cijfer(stand.bijdrage.bijdragenaAdvertentiesEUR)+' ('+stand.bijdrage.kostenbasis+').':'Nettowinst €'+stand.bijdrage.nettowinstEUR+'.';
  const zin='Campagne '+(record.campagne||'onbekend')+' ('+status+'). Betaald: '+betaald.zichtbaar+' zichtbare bezoeken, '+betaald.antwoord+' antwoorden, '+cijfer(b.klikken)+' winkelklikken, '+cijfer(b.orders)+' orders; $'+cijfer(record.netwerk?.spent)+' besteed, €'+cijfer(b.openEUR)+' open en €'+cijfer(b.goedgekeurdEUR)+' goedgekeurd. Eigen verkeer: '+eigen.zichtbaar+' bezoeken, '+eigen.antwoord+' antwoorden, '+cijfer(o.klikken)+' winkelklikken, '+cijfer(o.orders)+' orders en €'+cijfer(o.goedgekeurdEUR)+' goedgekeurd. '+resultaat;
  const volgende=record.status===1?'Vergelijk de antwoorden uit eigen verkeer. Betaald verkeer begint na vastlegging van het aparte WAM-budget.':betaald.zichtbaar===0?'Controleer levering en zichtbare bezoeken.':betaald.antwoord===0?'Toets bij welke openingsvraag zichtbare bezoekers afhaken.':!b.klikken?'Vergelijk de adviezen op vrijwillige winkelklikken.':'Controleer aan welke koopvraag bol de eerstvolgende order en commissie toerekent.';
  const {zetChat}=await import('./dashboard.js');
  await zetChat(kv,'wam',{naam:'Koopadvies per halfuur',ai:'chatgpt',waar:zin,volgende,toon:'https://wearemany.now/koopadvies'},'clickmind');
  await kv.set(key,record,{ex:90*86400});
  await kv.set('cm:wam:c2b:laatste',record,{ex:90*86400});
  return record;
}
