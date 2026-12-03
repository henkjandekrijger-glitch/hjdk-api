// MyLevel-meting uit Paddle zonder browser (Henkjan 2 dec 2026: "Minder via jouw browser"). Telt bevestigde echte verkopen:
// live (geen sandbox), afgerond, positief bedrag, MyLevel-product, geen test, geen gratis code, geen dubbel, geen terugbetaling.
// De sleutel PADDLE_API_KEY staat in Vercel en wordt nooit getoond of bewaard; ontbreekt hij dan blijft de meting onbekend (nooit 0).
export const PADDLE_URL = 'https://api.paddle.com';
export const SINDS = '2026-11-29T00:00:00Z'; // besluit 29 nov: echte verkoop vóór 6 dec
export const KV_KEY = 'hjdk:mylevel:paddle';
const DUBBEL_MS = 24 * 36e5;

export const isSandboxSleutel = k => /^pdl_sdbx_/i.test(String(k || ''));
const ISO = t => { const d = Date.parse(t); return Number.isFinite(d) ? d : 0; };

// Pure telling: producten, transacties en goedgekeurde terugbetalingen in; verkopen en uitsluitingen met reden uit.
export function telVerkopen({ producten = [], transacties = [], aanpassingen = [], productIds = null, sinds = SINDS } = {}) {
  const mijn = new Set(productIds && productIds.length ? productIds : producten.filter(p => /mylevel/i.test(p.name || '') && p.status !== 'archived').map(p => p.id));
  const terug = new Set(aanpassingen.filter(a => a.action === 'refund' && a.status === 'approved').map(a => a.transaction_id));
  const uit = { sandbox: 0, test: 0, gratis: 0, anderProduct: 0, terugbetaald: 0, dubbel: 0, voorStart: 0, nietAfgerond: 0 };
  const gezien = new Set(), laatste = new Map(), verkopen = [];
  const lijst = [...transacties].sort((a, b) => ISO(a && (a.billed_at || a.created_at)) - ISO(b && (b.billed_at || b.created_at)));
  for (const t of lijst) {
    if (!t || gezien.has(t.id)) { uit.dubbel++; continue; } gezien.add(t.id);
    if (t.status !== 'completed') { uit.nietAfgerond++; continue; }
    if (t.custom_data && (t.custom_data.test === true || t.custom_data.test === 'true' || t.custom_data.environment === 'test')) { uit.test++; continue; }
    const items = t.items || [], pid = i => (i.price && i.price.product_id) || i.product_id || (i.product && i.product.id);
    if (!items.some(i => mijn.has(pid(i)))) { uit.anderProduct++; continue; }
    const tot = Number((t.details && t.details.totals && (t.details.totals.grand_total ?? t.details.totals.total)) ?? 0);
    if (!(tot > 0)) { uit.gratis++; continue; }
    const at = ISO(t.billed_at || t.created_at);
    if (at < ISO(sinds)) { uit.voorStart++; continue; }
    if (terug.has(t.id)) { uit.terugbetaald++; continue; }
    const sleutel = (t.customer_id || t.address_id || '?') + '|' + items.map(pid).sort().join(',');
    if (laatste.has(sleutel) && at - laatste.get(sleutel) < DUBBEL_MS) { uit.dubbel++; continue; }
    laatste.set(sleutel, at); verkopen.push({ id: t.id, at: new Date(at).toISOString(), bedrag: tot / 100, munt: t.currency_code });
  }
  return { nu: verkopen.length, verkopen, uitgesloten: uit };
}

async function paddleLijst(fetchFn, sleutel, pad) {
  const uit = []; let url = PADDLE_URL + pad;
  for (let i = 0; i < 20 && url; i++) {
    const r = await fetchFn(url, { headers: { authorization: 'Bearer ' + sleutel, 'content-type': 'application/json' } });
    if (!r.ok) { const e = new Error('Paddle ' + r.status); e.status = r.status; throw e; }
    const j = await r.json(); uit.push(...(j.data || []));
    const n = j.meta && j.meta.pagination; url = n && n.has_more && n.next ? n.next : null;
  }
  return uit;
}

// Eén meting. Geeft {ok:true,nu,gemeten,...} of {ok:false,reden} en verzint nooit een getal.
export async function meetPaddle({ env = process.env, fetchFn = fetch, nu = Date.now(), sinds = SINDS } = {}) {
  const sleutel = env.PADDLE_API_KEY;
  if (!sleutel) return { ok: false, onbekend: true, reden: 'PADDLE_API_KEY ontbreekt in Vercel; de meting blijft onbekend' };
  if (isSandboxSleutel(sleutel)) return { ok: false, onbekend: true, reden: 'de Paddle-sleutel is een sandbox-sleutel en telt niet mee' };
  try {
    const ids = String(env.PADDLE_MYLEVEL_PRODUCTS || '').split(',').map(s => s.trim()).filter(Boolean);
    const [producten, transacties, aanpassingen] = await Promise.all([
      paddleLijst(fetchFn, sleutel, '/products?per_page=200'),
      paddleLijst(fetchFn, sleutel, '/transactions?status=completed&per_page=200&billed_at%5BGTE%5D=' + encodeURIComponent(new Date(ISO(sinds)).toISOString())),
      paddleLijst(fetchFn, sleutel, '/adjustments?action=refund&status=approved&per_page=200')]);
    const t = telVerkopen({ producten, transacties, aanpassingen, productIds: ids, sinds });
    const dag = new Date(nu).toISOString().slice(0, 10);
    const reden = Object.entries(t.uitgesloten).filter(([, n]) => n).map(([k, n]) => n + ' ' + k).join(', ') || 'niets';
    return { ok: true, nu: t.nu, gemeten: dag + ' Paddle, sinds ' + sinds.slice(0, 10) + ', telt zichzelf (' + t.nu + ' echte verkopen; uitgesloten: ' + reden + ')', at: new Date(nu).toISOString(), verkopen: t.verkopen, uitgesloten: t.uitgesloten };
  } catch (e) { return { ok: false, reden: 'Paddle gaf geen antwoord (' + (e.status || 'netwerk') + '); de meting blijft onbekend' }; }
}


// De bestaande, geauthenticeerde handover transporteert alleen de aggregaatmeting uit MyLevel;
// de Paddle-sleutel blijft uitsluitend in het MyLevel-project. Geen nieuwe sleutel nodig.
export function leesOverdrachtPaddle(projecten,now,sinds){
  const p=Array.isArray(projecten)?projecten.find(x=>x.project==="mylevel"):null;
  if(!p||!Array.isArray(p.stand))return null;
  const lines=p.stand.filter(x=>typeof x==="string"&&x.startsWith("PADDLE_DOEL_V1 "));
  if(lines.length!==1)return null;
  let m;try{m=JSON.parse(lines[0].slice("PADDLE_DOEL_V1 ".length));}catch{return null;}
  if(!m||m.sinds!==sinds||!Number.isSafeInteger(m.nu)||m.nu<0||typeof m.at!=="string")return null;
  const age=now-Date.parse(m.at),received=Date.parse(p.ontvangen);
  if(!Number.isFinite(age)||age<0||age>=12*3600000||!Number.isFinite(received)||received<Date.parse(m.at)||received>now+60000)return null;
  return {ok:true,nu:m.nu,at:m.at,sinds:m.sinds,gemeten:m.at.slice(0,10)+" Paddle",bron:"MyLevel bestaande beveiligde overdracht"};
}
async function meetOverdracht({env=process.env,fetchFn=fetch,nu=Date.now(),sinds=SINDS}={}){
  if(!env.SHOP_SLEUTEL)return {ok:false,reden:'Bestaande overdracht niet beschikbaar'};
  try{
    const base=(env.WACHT_CENTRAAL_URL||'https://propellerads-mcp.vercel.app').replace(/\/$/,'');
    const r=await fetchFn(base+'/api/wachtlog?stand=1',{headers:{'x-shop-sleutel':env.SHOP_SLEUTEL},signal:AbortSignal.timeout(8000),redirect:'error'});
    if(!r.ok)return {ok:false,reden:'Bestaande overdracht niet bereikbaar'};
    const j=await r.json();return leesOverdrachtPaddle(j.projecten,nu,sinds)||{ok:false,reden:'Nog geen volledige recente live telling uit MyLevel'};
  }catch{return {ok:false,reden:'Bestaande overdracht niet bereikbaar'};}
}

// Bewaart de uitkomst (nooit de sleutel). Ververst hoogstens elke 6 uur; bij een fout of ontbrekende sleutel blijft de meting onbekend met de reden erbij.
export async function ververs(kv, opts = {}) {
  const nu = opts.nu || Date.now(), vorig = await kv.get(KV_KEY).catch(() => null);
  if (!opts.forceer && vorig) {
    if (vorig.ok && nu - Date.parse(vorig.at || 0) < 6 * 36e5) return vorig;
    if (!vorig.ok && nu - Date.parse(vorig.poging || 0) < 30 * 60e3) return vorig;
  }
  let m = await meetPaddle({ ...opts, nu });
  if(!m.ok) m=await meetOverdracht({...opts,nu});
  if(m.ok && m.bron && vorig?.at!==m.at){
    const {zetDash}=await import('./dashboard.js');
    const z=await zetDash(kv,{project:'mylevel',nu:m.nu,gemeten:m.gemeten},'mylevel-paddle-cron');
    if(!z.ok) return {ok:false,reden:'Telling ontvangen, dashboard nog niet opgeslagen'};
  }
  const s = m.ok ? m : { ok: false, reden: m.reden, poging: new Date(nu).toISOString() };
  await kv.set(KV_KEY, s).catch(() => null);
  return s;
}
