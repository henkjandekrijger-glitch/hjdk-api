// De bestaande Vercel-login blijft de toegangspoort. Geen aanvullende code of toestelstap.
// Een automatisch aangemaakte browsersessie en CSRF-token beschermen wijzigingen vanuit de pagina.
import crypto from 'node:crypto';
const PREFIX='mm:dash:browsersessie:', COOKIE='__Host-hnkjn-session', TTL=30*86400;
const idUit=req=>(String(req.headers?.cookie||'').match(/(?:^|;\s*)__Host-hnkjn-session=([a-f0-9]{64})(?:;|$)/)||[])[1]||'';
function host(req){return String(req.headers?.host||'').toLowerCase().split(':')[0];}
function beschermd(req){const h=host(req),f=String(req.headers?.['x-forwarded-host']||h).toLowerCase().split(':')[0];return h===f&&/\.vercel\.app$/.test(h);}
function gelijk(a,b){a=Buffer.from(String(a||''));b=Buffer.from(String(b||''));return a.length===b.length&&a.length>0&&crypto.timingSafeEqual(a,b);}
export async function leesDashboardSessie(kv,req,nu=Date.now()){
 if(!beschermd(req))return null;const id=idUit(req);if(!id)return null;
 const s=await kv.get(PREFIX+id);return s&&/^[a-f0-9]{48}$/.test(s.csrf||'')&&Number(s.t)+TTL*1000>nu?s:null;
}
export async function openDashboardSessie(kv,req,res,nu=Date.now()){
 if(req.method!=='GET'||!beschermd(req))throw Error('Dashboard-sessie vereist de beschermde pagina');
 const oud=await leesDashboardSessie(kv,req,nu);if(oud)return oud;
 const id=crypto.randomBytes(32).toString('hex'),s={t:nu,csrf:crypto.randomBytes(24).toString('hex')};
 await kv.set(PREFIX+id,s,{ex:TTL});
 const cookie=COOKIE+'='+id+'; Max-Age='+TTL+'; Path=/; HttpOnly; Secure; SameSite=Strict';
 const bestaand=res.getHeader?.('set-cookie');res.setHeader('set-cookie',bestaand?[].concat(bestaand,cookie):cookie);
 return s;
}
export async function dashboardKeuzeOk(kv,req,body,nu=Date.now()){
 if(req.method!=='POST'||!beschermd(req)||req.headers?.origin!=='https://'+host(req)||req.headers?.['sec-fetch-site']==='cross-site')return false;
 const s=await leesDashboardSessie(kv,req,nu);return !!s&&gelijk(s.csrf,body?.csrf||req.headers?.['x-hnkjn-csrf']);
}
export function metDashboardCsrf(html,csrf){
 const token=String(csrf||'').replace(/[^a-f0-9]/g,'');
 return html.replace(/<form\b[^>]*>/gi,tag=>/\bmethod\s*=\s*(?:"post"|'post'|post(?=\s|>))/i.test(tag)?tag+'<input type="hidden" name="csrf" value="'+token+'">':tag);
}
