import {randomUUID} from 'node:crypto';
import {leesKoopSubId} from './wam-koopvraag.js';

// Merchant reports can change after a return. Rebuild totals from the current
// report and keep unpaid commissions separate from the amount approved.
export function koopRapport(soort, rows) {
  const buckets = new Map();
  for(const row of rows || []) {
    const tag=leesKoopSubId(row.subId);
    if(!tag || tag.bron==='x' || String(row.siteCode)!=='1547300')continue;
    const key=[tag.bron,tag.hoek,tag.keuze].join(':');
    if(!buckets.has(key)) buckets.set(key,{bron:tag.bron,hoek:tag.hoek,keuze:tag.keuze,klikken:0,orderIds:new Set(),openEUR:0,goedgekeurdEUR:0});
    const b=buckets.get(key);
    if(soort==='promotion') b.klikken+=Number(row.clicks)||0;
    if(soort==='orders' && row.orderId)b.orderIds.add(String(row.orderId));
    if(soort==='commission'){
      b.openEUR+=Number(row.commissionOpen)||0;
      b.goedgekeurdEUR+=Number(row.commissionApproved)||0;
    }
  }
  const entries=[...buckets.values()];
  const schoon=b=>({bron:b.bron,hoek:b.hoek,keuze:b.keuze,klikken:b.klikken,orders:b.orderIds.size,openEUR:Math.round(b.openEUR*100)/100,goedgekeurdEUR:Math.round(b.goedgekeurdEUR*100)/100});
  const total = bron => {
    const b={bron,klikken:0,orderIds:new Set(),openEUR:0,goedgekeurdEUR:0};
    for(const x of entries.filter(x=>x.bron===bron)){
      b.klikken+=x.klikken; x.orderIds.forEach(id=>b.orderIds.add(id)); b.openEUR+=x.openEUR;b.goedgekeurdEUR+=x.goedgekeurdEUR;
    }
    const r=schoon(b);delete r.hoek;delete r.keuze;return r;
  };
  return {betaald:total('p'),eigen:total('o'),perAntwoord:entries.map(schoon)};
}

const bevestigd = v => v === true || v === 1 || v === 'true';
export async function meldGoedgekeurdeKopen(kv, orders, verzend) {
  const perOrder = new Map();
  for (const row of orders) {
    const tag = leesKoopSubId(row.subId);
    if (tag?.bron !== 'p' || String(row.siteCode) !== '1547300' || !row.orderId) continue;
    const id = String(row.orderId);
    if (!perOrder.has(id)) perOrder.set(id, []);
    perOrder.get(id).push({row, tag});
  }
  let verzonden = 0, mislukt = 0;
  for (const [id, groep] of perOrder) {
    if (groep.some(({row}) => !bevestigd(row.statusFinal))) continue;
    const geldig = groep.filter(({row}) => bevestigd(row.approvedForPayment) && Number(row.commission) > 0);
    if (!geldig.length || groep.some(x => x.tag.code !== geldig[0].tag.code)) continue;
    const data = await kv.get('wam:c2b:cid:' + geldig[0].tag.code);
    if (!data?.click || !data.campaign || !data.creative) continue;
    const key = 'wam:c2b:goedgekeurd:' + id;
    const lock = randomUUID();
    if (!(await kv.raw(['SET', key, lock, 'NX', 'EX', 180]))) continue;
    try {
      const bedrag = geldig.reduce((som, x) => som + Number(x.row.commission), 0);
      const ok = await verzend(data.click, bedrag);
      if (!ok) throw Error('Conversie niet bevestigd');
      await kv.raw(['EVAL', "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('SET',KEYS[1],'done','EX',31536000) end",1,key,lock]);
      verzonden++;
    } catch {
      await kv.raw(['EVAL', "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) end",1,key,lock]);
      mislukt++;
    }
  }
  return {verzonden,mislukt};
}
