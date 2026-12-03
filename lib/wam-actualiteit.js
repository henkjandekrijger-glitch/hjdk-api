// Controledata zijn gescheiden van bron- en publicatiedata; alleen materiële wijzigingen beïnvloeden lastmod.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
export const ACTUALITEIT = JSON.parse(fs.readFileSync(new URL('../data/wam/actualiteit.json', import.meta.url), 'utf8'));
export const HISTORISCHE_PUBLICATIES = JSON.parse(fs.readFileSync(new URL('../data/wam/publication-times.json', import.meta.url), 'utf8')).events;
const PUBLICATIES='wmn:publicatie:v1';
const hash=s=>createHash('sha256').update(String(s)).digest('hex');
const instant=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(s)&&Number.isFinite(Date.parse(s));
export const publicatieInhoudHash=d=>hash(JSON.stringify(d));
// Only the existing protected editorial producer calls this after accepting a live content version.
// Read/render paths never call this writer and never replace a missing historical time with now.
export async function bevestigPublicatie(db,input,{beschermd=false,dossiers=[],now=()=>Date.now()}={}){
 if(!beschermd||!input||!/^[a-f0-9]{48}$/.test(String(input.csrf||''))||!await db.get('wmn:r:csrf:'+hash(input.csrf)))return {ok:false,fout:'Geen geldige redactionele toegang.'};
 const dossier=dossiers.find(d=>input.path==='/dossier/'+d.id);
 if(!dossier||input.approved!==true||input.materialChange!==true||input.contentHash!==publicatieInhoudHash(dossier)||Object.hasOwn(input,'publishedAt')||Object.hasOwn(input,'approvedAt'))return {ok:false,fout:'Controleer de live inhoud en de inhoudelijke publicatiegoedkeuring.'};
 const prior=await leesPublicaties(db),first=prior.find(p=>p.path===input.path&&p.kind==='published'),at=new Date(now()).toISOString(),id=hash(input.path+'|'+input.contentHash);
 const record={id,path:input.path,title:String(dossier.kaartTitel||dossier.titel||dossier.naam).slice(0,240),kind:first?'updated':'published',publishedAt:at,originalPublicationDay:first?.originalPublicationDay||dossier.publicatie||at.slice(0,10),contentHash:input.contentHash,basis:'editorial-server-approval',approved:true};
 const lua="local old=redis.call('HGET',KEYS[1],ARGV[1]); if old then return cjson.encode({created=false,publication=cjson.decode(old)}) end; if redis.call('HLEN',KEYS[1])>=500 then return 'limit' end; redis.call('HSET',KEYS[1],ARGV[1],ARGV[2]); return cjson.encode({created=true,publication=cjson.decode(ARGV[2])})";
 const raw=await db.raw(['EVAL',lua,1,PUBLICATIES,id,JSON.stringify(record)]);
 if(raw==='limit')return {ok:false,fout:'Publicatiearchief vol; eerst gecontroleerd archiveren.'};
 const saved=JSON.parse(raw);return {ok:true,...saved};
}
export async function leesPublicaties(db){
 const raw=await db.raw(['HGETALL',PUBLICATIES]),stored=Array.isArray(raw)?raw.filter((_,i)=>i%2).map(s=>{try{return JSON.parse(s)}catch{return null}}):Object.values(raw||{}).map(s=>{try{return typeof s==='string'?JSON.parse(s):s}catch{return null}});
 return [...HISTORISCHE_PUBLICATIES,...stored.filter(p=>p&&/^\/dossier\/[a-z0-9-]+$/.test(p.path||'')&&instant(p.publishedAt)&&['published','updated'].includes(p.kind)&&p.basis==='editorial-server-approval'&&p.approved===true)].sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
}
export function publicatieDataHtml(records=[]){return '<script type="application/json" id="wam-publication-data">'+JSON.stringify({version:1,events:records}).replace(/</g,'\\u003c')+'</script>';}
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const inhoudGewijzigd = pad => ACTUALITEIT.paginas[pad]?.gewijzigd || '';
export function actualiteitBlok(pad, taal = 'nl') {
  const p = ACTUALITEIT.paginas[pad];
  if (!p) return '';
  const L = ({
    en: ['Checks and changes', 'Checked', 'next check planned', 'What changed?', 'Substantive changes receive a date and source. A check without a substantive change does not change the original source or publication date.'],
    de: ['Prüfung und Änderungen', 'Geprüft', 'nächste Prüfung geplant', 'Was hat sich geändert?', 'Inhaltliche Änderungen erhalten ein Datum und eine Quelle. Eine Prüfung ohne inhaltliche Änderung ändert das ursprüngliche Quellen- oder Veröffentlichungsdatum nicht.'],
    it: ['Verifiche e modifiche', 'Verificato', 'prossima verifica prevista', 'Che cosa è cambiato?', 'Le modifiche sostanziali riportano data e fonte. Una verifica senza modifiche sostanziali non cambia la data originale della fonte o della pubblicazione.']
  })[taal] || ['Controle en wijzigingen', 'Gecontroleerd', 'volgende controle gepland', 'Wat is veranderd?', ACTUALITEIT.toelichting];
  return '<section id="wijzigingen" class="wam-actualiteit"><h2>' + L[0] + '</h2><p class="meta">' + L[1] + ' <time datetime="' + e(p.gecontroleerd) + '">' + e(p.gecontroleerd) + '</time> · ' + L[2] + ' <time datetime="' + e(ACTUALITEIT.volgendeControle) + '">' + e(ACTUALITEIT.volgendeControle) + '</time></p>' + (p.controle ? '<p class="meta">' + e(p.controle) + '</p>' : '') + '<details><summary>' + L[3] + '</summary><ol>' + (p.wijzigingen || []).map(w => '<li><p><time datetime="' + e(w.datum) + '">' + e(w.datum) + '</time> · ' + e(w.tekst) + '</p><p class="meta">' + w.bronnen.map(b => b.url && /^(https:\/\/|\/(?!\/))/.test(b.url) ? '<a href="' + e(b.url) + '">' + e(b.naam) + '</a>' : e(b.naam)).join(' · ') + '</p></li>').join('') + '</ol></details><p class="meta">' + e(L[4]) + '</p></section>';
}

