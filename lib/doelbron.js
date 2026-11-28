import { DAG, dag, groepen, nummer, vensters, controleVooruit } from './doelpubliek.js';
const ID = /^[0-9a-f]{8,24}$/;
const NET = new Set(['propeller','mondiad','richads','mgid','clickadu']);
export const FOTO = 'mm:doelpubliek:paginas:v1';
const GROND = 'mm:doelpubliek:feit:';
const START = Date.parse('2026-11-29T00:00:00Z'); // first full UTC day with verified-event coverage
const paar = h => Array.isArray(h) ? Array.from({length: Math.floor(h.length/2)}, (_, i) => [h[2*i],h[2*i+1]]) : Object.entries(h || {});

// Only called from a verified destination handler, with a visit or click reference. No content or contact details.
export async function feit(kv, { vid, cid, doel, t = Date.now() }) {
  if (!['koop','abonnee','reactie'].includes(doel) || !Number.isFinite(t) || t <= 0) return false;
  const ref = ID.test(String(vid || '')) ? 'v:' + vid : ID.test(String(cid || '')) ? 'c:' + cid : '';
  if (!ref) return false;
  const key = GROND + dag(t);
  await kv.raw(['EVAL', "redis.call('HSETNX',KEYS[1],ARGV[1],ARGV[2]); redis.call('EXPIRE',KEYS[1],1209600); return 1", 1, key, ref + '|' + doel, String(t)]);
  return true;
}
export async function modalFeit(kv, k, doel) { return feit(kv, { vid: k.dpvid, cid: k.van, doel }); }

export function bezoekRijen(bezoek, feiten, aanmeldingen) {
  const perKlik = new Map(), treffers = new Map();
  for (const b of bezoek.values()) {
    if (!b.mmc) continue;
    if (!perKlik.has(b.mmc)) perKlik.set(b.mmc, []);
    perKlik.get(b.mmc).push(b);
  }
  for (const [key, tijd] of feiten) {
    const [ref, doel] = key.split('|'), t = Number(tijd);
    const opties = ref.startsWith('v:') ? [bezoek.get(ref.slice(2))].filter(Boolean) : perKlik.get(ref.slice(2)) || [];
    // One result goes to just one preceding visit even if the click reached multiple pages.
    const b = opties.filter(x => t >= x.t0 && t - x.t0 < DAG && (doel !== 'koop' || x.site === 'kadoly.com'))
      .sort((a,c) => c.t0 - a.t0 || String(a.vid).localeCompare(String(c.vid)))[0];
    if (!b) continue;
    if (!treffers.has(b.vid)) treffers.set(b.vid, new Set());
    treffers.get(b.vid).add(doel);
  }
  const map = new Map();
  for (const b of bezoek.values()) {
    if (!NET.has(b.net) || !nummer(b.camp) || !nummer(b.zone) || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(b.site) || !b.t0) continue;
    const product = b.site === 'mylevel.today' ? (/^\/cdl(?:[-/]|$)/.test(b.pad) ? 'CDL' : /^\/real-estate/.test(b.pad) ? 'Real estate' : '') : '';
    const datum = dag(b.t0), at = aanmeldingen?.get(b.vid);
    const doelen = ['aanmelding', ...(b.t0 >= START ? ['abonnee','reactie', ...(b.site === 'kadoly.com' ? ['koop'] : [])] : [])];
    for (const doel of doelen) {
      const key = [b.site, product, doel, b.net, b.camp, b.zone, datum].join('|');
      if (!map.has(key)) map.set(key, { site: b.site, product, doel, net:b.net, camp:b.camp, zone:b.zone, dag:datum, n:0, y:0 });
      const r = map.get(key); r.n++;
      if (doel === 'aanmelding' ? at >= b.t0 && at - b.t0 < DAG : treffers.get(b.vid)?.has(doel)) r.y++;
    }
  }
  return [...map.values()];
}
async function blok(kv) {
  const v = await kv.get('mm:blok:propeller');
  return new Set([...(v?.zones || []), ...(v?.wachtOpHenkjan || [])].map(z => 'propeller|' + z));
}
export async function bewaarPagina(kv, data, nu) {
  if (!data.volledig) return;
  const feiten = (await Promise.all(data.dagen.map(async d => paar(await kv.raw(['HGETALL', GROND + d]))))).flat();
  const rows = bezoekRijen(data.bezoek, feiten, data.aanmeldingen);
  const uit = await maakFoto(kv,'paginas',rows,nu);
  await kv.set(FOTO, uit, {ex: 2 * 86400});
}
export function curacaoRijen(j) {
  const uit = [];
  for (const d of j.dagen || []) for (const r of d.rijen || []) {
    if (r.net !== 'propeller') continue;
    uit.push({ site:'curacao.day', product:'', doel:'aanmelding', net:r.net, camp:r.camp, zone:r.zone, dag:d.dag, n:Number(r.v || 0), y:Number(r.s || 0) });
  }
  return uit;
}
const groepsId = g => [g.site,g.product || '',g.doel,g.net,g.lijn || g.campagne || g.camp].join('|');
async function maakFoto(kv, bron, rows, nu) {
  const uit = groepen(rows,{nu,geblokkeerd:await blok(kv)});
  const context = new Map(rows.filter(r=>r.lijn).map(r=>[r.camp,r]));
  for (const g of uit) {
    const k = context.get(g.campagne);
    if (!k) continue;
    g.lijn=k.lijn; g.broncampagnes=k.broncampagnes; g.laatstVerkeer=k.laatstVerkeer;
    if (g.bronfilter) {
      if (k.laatstVerkeer < dag(nu-DAG)) { g.bronfilter=null; g.status='geen_recent_bereik'; }
      else Object.assign(g.bronfilter,{campagnelijn:k.lijn,broncampagnes:k.broncampagnes});
    }
  }
  const sleutel = 'mm:doelpubliek:vooraf:' + bron + ':';
  const datum = dag(nu), vroeger = await kv.get(sleutel + dag(nu - 4 * DAG));
  if (vroeger) {
    const per = new Map();
    for (const r of rows) { const id=groepsId(r); if (!per.has(id)) per.set(id,[]); per.get(id).push(r); }
    for (const g of uit) {
      g.vooruit = controleVooruit(per.get(groepsId(g)) || [],vroeger[groepsId(g)],dag(nu-3*DAG),dag(nu-2*DAG));
      if (g.vooruit?.oordeel === 'slechter') { g.bronfilter=null; g.status='vooruit_slechter'; }
    }
  }
  const nieuwe = Object.fromEntries(uit.filter(g=>g.bronfilter).map(g=>[groepsId(g),g.bronfilter.include_zones]));
  // SET NX makes today's prediction immutable across cron retries and overlapping requests.
  await kv.raw(['SET',sleutel+datum,JSON.stringify(nieuwe),'NX','EX',String(10*86400)]);
  return {t:nu,periode:vensters(nu),groepen:uit};
}
// Network campaign IDs change on cloning. Transfer placement evidence only within the same
// destination, market/offer, ad format and device segment, using the network's campaign names.
export function koppelCampagnelijnen(rows, campagnes) {
  const indeling = new Map(), leden = new Map();
  for (const c of campagnes) {
    const delen=String(c.naam || '').toUpperCase().split('|').map(s=>s.trim().replace(/\s+/g,' '));
    if (!/^TODAYIN CURACAO /.test(delen[0]) || !delen[1] || !delen[2] || !nummer(c.camp)) continue;
    const id=String(c.camp), lijn=delen.slice(0,3).join(' · ');
    indeling.set(id,lijn); if (!leden.has(lijn)) leden.set(lijn,new Map());
  }
  for (const r of rows) {
    const id=String(r.camp), groep=leden.get(indeling.get(id));
    if (groep && r.n>0 && (groep.get(id) || '')<r.dag) groep.set(id,r.dag);
  }
  const context=new Map();
  for (const [lijn,groep] of leden) {
    const ids=[...groep].sort((a,b)=>b[1].localeCompare(a[1]) || Number(b[0])-Number(a[0]));
    if (ids.length) context.set(lijn,{lijn,camp:ids[0][0],laatstVerkeer:ids[0][1],broncampagnes:ids.map(x=>x[0])});
  }
  return rows.map(r=>({...r,...context.get(indeling.get(String(r.camp)))}));
}
export async function curacaoFoto(kv, nu = Date.now()) {
  const sleutel = 'mm:doelpubliek:curacao:' + dag(nu), oud = await kv.get(sleutel);
  if (oud && nu - oud.t < 3 * 3600000) return oud;
  const { PROJECTEN, curacaoCampagnes } = await import('./lookalike.js');
  const res = await fetch(PROJECTEN.curacao.bron().replace(/dagen=\d+/, 'dagen=8'), {signal:AbortSignal.timeout(12000)});
  if (!res.ok) throw new Error('Curaçao-bron HTTP ' + res.status);
  const j = await res.json(), periode = vensters(nu);
  const dagen = new Set((j.dagen || []).map(x => x.dag));
  for (let n = 2; n <= 7; n++) if (n !== 4 && !dagen.has(dag(nu - n * DAG))) throw new Error('Curaçao-bron mist een volledige meetdag');
  const namen = await curacaoCampagnes(periode.leerVan,dag(nu));
  const foto = await maakFoto(kv,'curacao',koppelCampagnelijnen(curacaoRijen(j),namen),nu);
  await kv.set(sleutel,foto,{ex:86400}); return foto;
}
export async function leesPubliek(kv, {site,doel,product,camp}, nu = Date.now()) {
  const direct = site === 'curacao.day';
  const f = direct ? await curacaoFoto(kv,nu) : await kv.get(FOTO);
  const sites = [...new Set(['curacao.day','todayin.email','kadoly.com','youandai.now','wearemany.now','mylevel.today', ...(f?.groepen || []).map(g => g.site)])].sort();
  const alle = (f?.groepen || []).filter(g => g.site === site);
  const opties = [...new Set(alle.map(g=>g.product).filter(Boolean))];
  const actueel = !!f && dag(nu) === dag(f.t) && nu - f.t <= 6 * 3600000;
  const geblokkeerd = await blok(kv);
  const data = alle.filter(g => g.doel === doel && (!product || g.product === product) && (!camp || g.campagne === camp)).map(g => {
    // Blocklist changes invalidate the tested list as a whole. Never export an untested subset.
    const ingetrokken = !!g.bronfilter && g.selectie.some(z=>geblokkeerd.has(g.net+'|'+z.zone));
    return {...g, bronfilter: actueel && !ingetrokken ? g.bronfilter : null, ingetrokken};
  });
  return {ok:true,site,doel,product,camp,sites,producten:opties,actueel,t:f ? new Date(f.t).toISOString() : null,periode:f?.periode || vensters(nu),
    definitie: doel === 'aanmelding' ? (direct ? 'Een nieuwe e-mailaanmelding of pushinschrijving volgens Curaçao.' : 'Een aanmelding die de bestemming bij het gemeten bezoek registreerde binnen 24 uur.') :
      doel === 'koop' ? 'Een betaalde Kadoly-order uit de bestelfeed binnen 24 uur na het bezoek.' : doel === 'abonnee' ? 'Een per e-mail bevestigde inschrijving binnen 24 uur na het bezoek.' : 'Een binnengekomen mailreactie binnen 24 uur na het bezoek. Afmeldingen en automatische antwoorden tellen apart en vallen hier buiten.',
    dekking: doel === 'koop' && site !== 'kadoly.com' ? 'Voor deze bestemming ontbreekt een gekoppelde betaalbevestiging.' : direct && doel !== 'aanmelding' ? 'Deze bron levert voor dit doel geen apart bevestigd signaal.' : !direct && doel !== 'aanmelding' ? 'Bevestigde gebeurtenissen worden afzonderlijk gemeten vanaf 29 november UTC. Alleen herleidbare bezoeken tellen mee.' : '',
    groepen:data};
}
