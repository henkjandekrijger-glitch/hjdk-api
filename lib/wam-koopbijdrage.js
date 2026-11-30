// Network cost is in USD. Commission is in EUR. A reference exchange rate is
// useful for steering; only a reconciled expense can establish net profit.
const bedrag=x=>typeof x==='number'&&Number.isFinite(x);
const rond=n=>Math.round((n+Number.EPSILON)*10000)/10000;
export function geldigeWamKosten(k,netUsd){
  return !!k && bedrag(k.mediaUSD) && k.mediaUSD>=0 && Math.abs(k.mediaUSD-netUsd)<0.00005
    && bedrag(k.mediaEUR) && k.mediaEUR>=0 && (k.mediaUSD===0 ? k.mediaEUR===0 : k.mediaEUR>0)
    && bedrag(k.overigeEUR) && k.overigeEUR>=0 && /^https:\/\/[^\s]{4,300}$/.test(k.bron||'');
}
export function koopBijdrage(usd,commission,k,koers){
  const goedgekeurd=commission?.ok?commission.betaald.goedgekeurdEUR:null;
  const volledig=bedrag(usd)&&geldigeWamKosten(k,usd);
  const rate=bedrag(koers?.eurUsd)&&koers.eurUsd>0?koers.eurUsd:null;
  const media=volledig?k.mediaEUR:usd===0?0:bedrag(usd)&&rate?usd/rate:null;
  const marge=bedrag(goedgekeurd)&&bedrag(media)?goedgekeurd-media:null;
  const winst=volledig&&bedrag(marge)?rond(marge-k.overigeEUR):null;
  return {goedgekeurdeCommissieEUR:goedgekeurd,advertentieKostenUSD:usd??null,
    advertentieKostenEUR:bedrag(media)?rond(media):null,
    kostenbasis:volledig?'afgestemd':usd===0?'nuluitgaven':media===null?'onbekend':'omgerekend met Clickmind-rekenkoers',
    bijdragenaAdvertentiesEUR:bedrag(marge)?rond(marge):null,
    overigeDirecteKostenEUR:volledig?k.overigeEUR:null,nettowinstEUR:winst,
    winstgevend:winst===null?null:winst>0,kostenbron:volledig?k.bron:null,
    koers:!volledig&&bedrag(usd)&&usd>0&&rate?{usdPerEUR:rate,bron:koers.eurUsdBron,datum:koers.bijgewerkt||null}:null};
}
