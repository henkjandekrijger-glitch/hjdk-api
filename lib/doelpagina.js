import { DOELEN } from './doelpubliek.js';
const e = v => String(v ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getal = v => Number(v).toLocaleString('nl-NL',{maximumFractionDigits:2});
const oordeel = { geen_recent_bereik:'Geen recent verkeer', beter_op_later_verkeer:'Hoger op later verkeer', vooruit_slechter:'Ingetrokken na vervolgmeting', wacht_op_toets:'Meer toetsverkeer nodig', onvoldoende_bewijs:'Nog geen selectie', voordeel_niet_aangetoond:'Voordeel nog onzeker' };
function opties(waarden, huidig) { return waarden.map(([k,v]) => '<option value="'+e(k)+'"'+(k===huidig?' selected':'')+'>'+e(v)+'</option>').join(''); }
function maat(r) { return getal(r.uitkomsten)+' uit '+getal(r.bezoeken)+' bezoeken'; }
export function doelPagina(r) {
  const qs = new URLSearchParams({op:'doelpubliek',site:r.site,doel:r.doel}); if(r.product) qs.set('product',r.product); if(r.camp) qs.set('camp',r.camp);
  const basis='/api/mm?', klaar=r.groepen.filter(x=>x.bronfilter).length;
  const eerste=r.groepen.find(x=>x.bronfilter) || r.groepen.find(x=>x.selectie.length);
  const toon = g => {
    const naam=(g.lijn ? e(g.lijn)+' · ' : '')+e(g.net)+' · '+e(g.campagne)+(g.product?' · '+e(g.product):'');
    const status=g.ingetrokken?'Plek inmiddels geblokkeerd':oordeel[g.status];
    const zones=g.selectie.map(z=>e(z.zone)).join(', ');
    return '<article><header><strong>'+naam+'</strong><span>'+e(status)+'</span></header>'+
      (g.selectie.length ? '<div class="meting"><div>Gekozen plekken<b>'+maat(g.gekozen)+'</b></div><div>Overige plekken<b>'+maat(g.overige)+'</b></div></div><details><summary>'+g.selectie.length+' geselecteerde advertentieplekken</summary><p class="zones">'+zones+'</p></details>' :
        '<p>'+maat(g.leer)+' in de eerste periode. '+maat(g.toets)+' in de toetsperiode.</p>')+
      (g.vooruit ? '<p>Vooraf vastgelegde lijst op nieuw verkeer: '+e(g.vooruit.oordeel.replaceAll('_',' '))+'. Gekozen '+maat(g.vooruit.gekozen)+', overige '+maat(g.vooruit.overige)+'.</p>' : '')+
      (g.bronfilter ? '<a href="'+e(basis+new URLSearchParams({...Object.fromEntries(qs),camp:g.campagne,vorm:'filter'}))+'">Open bronfilter voor deze campagne</a>' : '')+'</article>';
  };
  return '<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Publiek vinden · Clickmind</title><style>'+
    '*{box-sizing:border-box}body{margin:0;background:#f4f4ef;color:#182d29;font:16px/1.5 Inter,system-ui,sans-serif}main{max-width:880px;margin:auto;padding:30px 20px 64px}h1{font-size:clamp(32px,6vw,54px);line-height:1.05;letter-spacing:-.04em;margin:30px 0 12px}h2{font-size:25px;margin:34px 0 5px}p{margin:.6em 0}a,summary{color:#12644e}a{font-weight:650}form,article,.hoofd{background:#fff;border:1px solid #d5ddd6;border-radius:12px;padding:18px;margin:12px 0}form,header,.meting{display:flex;gap:16px;flex-wrap:wrap}label{display:grid;gap:5px;flex:1;font-size:.9em;font-weight:650}select,button{font:inherit;border-radius:7px;padding:10px;min-height:44px;max-width:100%;border:1px solid #a7b7ae;background:white}button{align-self:end;background:#135840;color:white;padding-inline:18px;cursor:pointer}.hoofd{background:#e6f1e8}.hoofd b{font-size:24px}article header{justify-content:space-between}span{color:#425e53}.meting{margin:12px 0}.meting div{min-width:200px;color:#44534b}.meting b{display:block;color:#162e25}.zones{overflow-wrap:anywhere}details{margin:8px 0}summary{cursor:pointer}small{color:#506158}@media(max-width:570px){form{display:grid}main{padding:18px 14px 40px}.meting{gap:8px}button{width:100%}}</style><main>'+
    '<a href="/clickmind">Clickmind</a><h1>Vind publiek voor je doel</h1><p>Kies wat iemand op de bestemming moet doen. Bekijk welke advertentieplekken later opnieuw zulke mensen bereikten.</p>'+
    '<form action="/api/mm" method="get"><input type="hidden" name="op" value="doelpubliek"><label>Gewenste uitkomst<select name="doel">'+opties(Object.entries(DOELEN),r.doel)+'</select></label>'+
    '<label>Bestemming<select name="site">'+opties(r.sites.map(x=>[x,x]),r.site)+'</select></label>'+
    (r.producten.length?'<label>Product<select name="product">'+opties([['','Alle producten'],...r.producten.map(x=>[x,x])],r.product)+'</select></label>':'')+
    '<button>Vind publiek</button></form><p>'+e(r.definitie)+'</p><section class="hoofd"><b>'+
    (klaar?klaar+(klaar===1?' campagne met een getoetst bronfilter':' campagnes met een getoetst bronfilter'):'Nog geen bronfilter voor dit doel')+'</b><p>'+
    (klaar?'De geselecteerde plekken haalden op latere dagen meer uitkomsten per bezoek dan de overige plekken van dezelfde campagnelijn.':
      !r.actueel && !r.dekking?'De actuele meting voor deze bestemming ontbreekt.':r.dekking || (eerste?'Er is een eerste selectie. Het voordeel op later verkeer is nog onzeker.':'Er zijn nog te weinig herleidbare uitkomsten in de leerperiode om plekken te kiezen.'))+'</p></section>'+
    '<small>Ontdekt van '+e(r.periode.leerVan)+' t/m '+e(r.periode.leerTot)+'. Getoetst van '+e(r.periode.toetsVan)+' t/m '+e(r.periode.toetsTot)+' (UTC). De vergelijking gebruikt gemeten bezoeken.</small>'+
    (r.groepen.length?'<h2>Publiek per campagne</h2>'+r.groepen.slice(0,6).map(toon).join('')+(r.groepen.length>6?'<details><summary>Meer campagnes ('+(r.groepen.length-6)+')</summary>'+r.groepen.slice(6).map(toon).join('')+'</details>':''):'')+
    '<details><summary>Hoe kiest Clickmind?</summary><p>Per campagne komen plekken met minstens 20 bezoeken en 3 uitkomsten in aanmerking. Kleine aantallen wegen minder zwaar. De gekozen lijst ligt vast vóór de latere meetperiode. Een bronfilter komt vrij als de ondergrens van de geselecteerde groep hoger ligt dan de bovengrens van de overige plekken (95%-Wilsonintervallen). Het filter geldt voor de hele groep en dezelfde markt, het aanbod, de advertentievorm en het toestelsegment.</p></details></main></html>';
}
