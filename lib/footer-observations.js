import { projectForUrl } from './public-projects.js';
import { FOOTER_VERSION } from './project-footer.js';

export const FOOTER_EVENTS = ['footer_view','footer_own','footer_project','footer_catalog','footer_info','footer_home','footer_language'];
export const FOOTER_OBSERVATION_TTL = 60 * 86400;
export const FOOTER_OBSERVATION_SCHEMA = 'footer-observations-1';

// Store only the curated project ID, release version, event and the existing
// click's human-proof state. Never persist or echo a page path, query, CID or
// personal identifier in the daily aggregate. These are observations, not leads.
export function footerObservationContext({bron,pagina,footerVersion,soort}={}) {
 if(!FOOTER_EVENTS.includes(soort)||footerVersion!==FOOTER_VERSION)return null;
 if(typeof bron!=='string'||bron.length>253||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(bron))return null;
 if(typeof pagina!=='string'||pagina.length>320||!pagina.startsWith('/')||pagina.startsWith('//')||/[?#@\\]|%40|%3f|%23/i.test(pagina))return null;
 // Personal account/conversation paths never enter the footer report. Public
// article slugs may be used for classification, but are discarded immediately.
 if(/(?:^|\/)(?:account|mijn|profiel|profile|settings|login|auth|admin|dashboard|api|oversight|checkout|betaling|afrekenen|gesprek|conversation)(?:\/|$)/i.test(pagina)||/(?:^|\/)(?:[a-f0-9]{16,}|[A-Za-z0-9_]{28,})(?:\/|$)/.test(pagina))return null;
 let url;try{url=new URL(pagina,'https://'+bron);}catch{return null;}
 if(url.hostname!==bron.toLowerCase())return null;
 const project=projectForUrl(url.href);return project?{projectId:project.id,version:FOOTER_VERSION,event:soort}:null;
}

export async function recordFooterObservation(kv,{cid,click,bron,pagina,footerVersion,soort,now=Date.now()}={}) {
 if(!/^[0-9a-f]{8,24}$/.test(String(cid||''))||!click?.pid)return {ok:false,fout:'onbekende klik'};
 const ctx=footerObservationContext({bron,pagina,footerVersion,soort});if(!ctx)return {ok:false,fout:'ongeldige publieke footercontext'};
 const proof=Number(click['u:echt'])>=1?'echt':'unknown';
 const day=new Date(now).toISOString().slice(0,10);
 const dedupe='footer:'+ctx.projectId+':'+ctx.version+':'+ctx.event;
 const first=Number(await kv.raw(['HSETNX','mm:cid:'+cid,dedupe,'1']))===1;
 if(!first)return {ok:true,observatie:true,dubbel:true,project:ctx.projectId,versie:ctx.version,soort:ctx.event};
 const key='mm:footer:'+day,field=[ctx.projectId,ctx.version,ctx.event,proof].join('|');
 await kv.raw(['HINCRBY',key,field,1]);
 await kv.raw(['EXPIRE',key,FOOTER_OBSERVATION_TTL]);
 return {ok:true,observatie:true,project:ctx.projectId,versie:ctx.version,soort:ctx.event,dag:day,mensbewijs:proof,gekwalificeerdeUitkomst:'unknown',schema:FOOTER_OBSERVATION_SCHEMA};
}
