import test from 'node:test';
import assert from 'node:assert/strict';
import {koopHoeken} from '../lib/wam-koopteksten.js';
import {koopOverzicht,koopPagina,koopZichtbaar,leesKoopSubId} from '../lib/wam-koopvraag.js';
import {koopRapport,meldGoedgekeurdeKopen} from '../lib/wam-kooprapport.js';

function geheugen() {
  const data=new Map(), tel=new Map();
  return {data,tel,get:async k=>data.get(k),set:async(k,v)=>data.set(k,v),raw:async args=>{
    const [cmd,key,val]=args;
    if(cmd==='SET'){if(data.has(key))return null;data.set(key,val);return 'OK'}
    if(val===2){const [, , , seen, , field]=args;if(data.has(seen))return 0;data.set(seen,true);tel.set(field,(tel.get(field)||0)+1);return 1}
    const [,lua,,lock,token]=args;
    if(data.get(lock)===token){if(lua.includes("'DEL'"))data.delete(lock);else data.set(lock,'done');}
  }};
}
const ua={'user-agent':'Mozilla/5.0'};
const winkel=(url,sub)=>'https://partner.bol.com/click/click?s=1547300&url='+encodeURIComponent(url)+'&subid='+sub;
function pagina(url,kv){
  const res={setHeader(){},status(n){assert.equal(n,200);return this},send(html){return html}};
  return koopPagina({url,headers:ua},res,{kv,bolLink:winkel,zoek:async()=>({products:[{title:'Robotstofzuiger',price:149,url:'https://www.bol.com/nl/p/test'}]})});
}
test('acht verschillende advertenties leiden naar hun eigen vraag, alle proefantwoorden geven concreet advies zonder meting',async()=>{
  const kv=geheugen();assert.equal(koopHoeken.length,8);
  assert.equal(new Set(koopHoeken.map(a=>a.title)).size,8);
  assert.doesNotMatch(koopOverzicht(),/partner\.bol\.com/);
  for(const a of koopHoeken){
    assert.ok(a.title.length<=30 && a.description.length<=40 && a.cta.length<=18);
    const href='/robotstofzuiger?utm_source=wam&proef=1&hoek='+a.key;
    assert.ok((await pagina(href,kv)).includes(a.question));
    for(let i=0;i<a.answers.length;i++){
      const result=await pagina(href+'&keuze='+i,kv);
      assert.ok(result.includes(a.answers[i][2]));assert.ok(result.includes('aria-disabled="true"'));
      assert.doesNotMatch(result,/partner\.bol\.com|sendBeacon/);
    }
  }
  assert.equal(kv.data.size,0);
});
test('zichtbaar, antwoord en partnercode komen van dezelfde echte campagne en aanklikbare keuze',async()=>{
  const kv=geheugen();
  await kv.set('cm:wam:c2b:net',{id:101,creatives:[{id:202,title:koopHoeken[1].title}]});
  const paid='/robotstofzuiger?utm_source=propellerads&campaignid=101&creativeid=202&clickid=verified-12345';
  const first=await pagina(paid,kv);
  assert.ok(first.includes(koopHoeken[1].question));
  assert.equal(kv.tel.size,0);
  const session=[...kv.data.keys()].find(k=>k.startsWith('wam:c2b:s:')).split(':').pop();
  await koopZichtbaar(kv,session,{headers:ua});
  await koopZichtbaar(kv,session,{headers:ua});
  assert.equal(kv.tel.get('p:bank:zichtbaar'),1);
  const advice=await pagina('/robotstofzuiger?utm_source=propellerads&v='+session+'&keuze=0',kv);
  const sub=advice.match(/subid=(wkc2b_p-bank-0-[a-f0-9]{12})/)[1];
  assert.equal(leesKoopSubId(sub).hoek,'bank');
  assert.ok(advice.includes('searchtext%3Dlage'));assert.equal(kv.tel.has('p:bank:antwoord'),false);
  await koopZichtbaar(kv,session,{headers:ua},'0');await koopZichtbaar(kv,session,{headers:ua},'0');
  assert.equal(kv.tel.get('p:bank:antwoord'),1);
  assert.doesNotMatch(await pagina(paid.replace('id=101','id=777'),kv),/sendBeacon/);
});
test('orderregels, terugboekingen en eigen verkeer blijven toerekenbaar; afgekeurde en open orders leveren geen postback',async()=>{
  const kv=geheugen(),code='123456abcdef',subId='wkc2b_p-bank-0-'+code;
  const row={orderId:'1',siteCode:'1547300',subId,statusFinal:true,approvedForPayment:true,commission:2};
  const other={...row,siteCode:99};
  const rows=[row,{...row,commission:1},{...row,orderId:'2',statusFinal:false},other];
  assert.equal(koopRapport('orders',rows).betaald.orders,2);
  const money=koopRapport('commission',[{...row,commissionOpen:3,commissionApproved:4},{...row,commissionApproved:-1},{...other,commissionApproved:44}]);
  assert.equal(money.betaald.goedgekeurdEUR,3);assert.equal(money.betaald.openEUR,3);
  await kv.set('wam:c2b:cid:'+code,{campaign:101,creative:202,click:'test-only'});
  const sent=[];
  const send=async(click,eur)=>{sent.push([click,eur]);return true};
  assert.equal((await meldGoedgekeurdeKopen(kv,rows,async()=>false)).mislukt,1);
  assert.equal((await meldGoedgekeurdeKopen(kv,rows,send)).verzonden,1);
  assert.equal((await meldGoedgekeurdeKopen(kv,rows,send)).verzonden,0);
  assert.deepEqual(sent,[['test-only',3]]);
});

test('referentiekoers en open commissie kunnen nooit een bewezen winst opleveren',async()=>{
  const {koopBijdrage}=await import('../lib/wam-koopbijdrage.js');
  const c={ok:true,betaald:{goedgekeurdEUR:12,openEUR:100}};
  assert.equal(koopBijdrage(0,c,null,null).bijdragenaAdvertentiesEUR,12);
  const indicatie=koopBijdrage(11,c,null,{eurUsd:1.1,eurUsdBron:'eigen'});
  assert.equal(indicatie.bijdragenaAdvertentiesEUR,2);assert.equal(indicatie.winstgevend,null);
  const afschrift={mediaUSD:11,mediaEUR:10.5,overigeEUR:1,bron:'https://example.org/verantwoording'};
  assert.equal(koopBijdrage(11,c,afschrift,null).nettowinstEUR,.5);
  assert.equal(koopBijdrage(11.2,c,afschrift,null).nettowinstEUR,null);
  assert.equal(koopBijdrage(11,{ok:false},afschrift,null).nettowinstEUR,null);
  assert.equal(koopBijdrage(11,{ok:true,betaald:{goedgekeurdEUR:-2}},afschrift,null).nettowinstEUR,-13.5);
});

test('een door bol getelde winkelklik wordt alleen met een echt zichtbaar bezoek en een eigen keuze een primair signaal',async()=>{
  const {meldWinkelklikken}=await import('../lib/wam-kooprapport.js');
  const kv=geheugen(), code='123456abcdef';
  const rij={subId:'wkc2b_p-bank-0-'+code,clicks:4,siteCode:1547300};
  await kv.set('wam:c2b:cid:'+code,{click:'stub-click',campaign:101,creative:202});
  const ontvangen=[],verzend=async c=>{ontvangen.push(c);return true};
  assert.equal((await meldWinkelklikken(kv,[rij],verzend)).verzonden,0);
  await kv.set('wam:c2b:een:'+code+':zichtbaar',1);await kv.set('wam:c2b:een:'+code+':keuze-0',1);
  const rest=[{...rij,siteCode:42},{...rij,clicks:0},{...rij,subId:rij.subId.replace('_p-','_o-')}];
  assert.equal((await meldWinkelklikken(kv,rest,verzend)).verzonden,0);
  assert.equal((await meldWinkelklikken(kv,[rij,rij],verzend)).verzonden,1);
  assert.equal((await meldWinkelklikken(kv,[rij],verzend)).verzonden,0);
  assert.deepEqual(ontvangen,['stub-click']);
});
