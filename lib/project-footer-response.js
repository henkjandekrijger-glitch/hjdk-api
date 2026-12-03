import { parse } from 'parse5';
import { renderProjectFooter, projectForUrl, PUBLIC_PROJECTS, FOOTER_VERSION } from './project-footer.js';
const attr = (node,name) => node.attrs?.find(x=>x.name===name)?.value || '';
const text = node => node.nodeName==='#text'?node.value:(node.childNodes||[]).filter(n=>!['style','script'].includes(n.tagName)).map(text).join(' ');
const plain = v => String(v||'').replace(/\s+/g,' ').trim();
function walk(node,fn,ancestors=[]) { fn(node,ancestors); for(const child of node.childNodes||[])walk(child,fn,[...ancestors,node]); }
function absolute(href,url) { try{return new URL(href,url).href;}catch{return '';} }

// Server-side only. It never fetches a page, executes page scripts or consults a
// private registry. The original handler still owns the response and all consent.
export function decorateProjectHtml(html,{url,host}={}) {
 if(typeof html!=='string'||!/<html[\s>]/i.test(html)||!/\<\/body\s*>/i.test(html)||/data-project-footer\s*=/.test(html))return html;
 let requested;try{requested=new URL(url||'/',`https://${host||'invalid.local'}`);}catch{return html;}
 const allowedHost=requested.hostname.toLowerCase().replace(/^www\./,'');
 if(!PUBLIC_PROJECTS.some(p=>p.match?.some(m=>m.host===allowedHost)))return html;
 if(/(?:^|\/)(?:chirurgie|surgery|admin|dashboard|oversight|checkout|betaling|afrekenen|login|auth)(?:\/|$)/i.test(requested.pathname))return html;
 const doc=parse(html,{sourceCodeLocationInfo:true});let canonical='',lang='',body,privatePage=false;const footers=[];
 walk(doc,(n,parents)=>{
  if(n.tagName==='link'&&attr(n,'rel').split(/\s+/).includes('canonical'))canonical=attr(n,'href');
  if(n.tagName==='html')lang=attr(n,'lang');if(n.tagName==='body')body=n;
  if(n.tagName==='meta'&&attr(n,'name').toLowerCase()==='robots'&&/noindex/i.test(attr(n,'content')))privatePage=true;
  if(n.tagName==='input'&&attr(n,'type').toLowerCase()==='password')privatePage=true;
  if(n.tagName==='footer'&&!parents.some(a=>['article','aside','section'].includes(a.tagName))&&n.sourceCodeLocation)footers.push(n);
 });
 if(privatePage)return html;
 const publicUrl=absolute(canonical||requested.href,requested.href);const p=projectForUrl(publicUrl);
 if(!p||!p.match?.some(m=>m.host===allowedHost))return html;
 let contact,privacy;const legalLinks=[],notes=[];
 for(const f of footers){
  walk(f,n=>{
   if(n.tagName==='a'){
    const label=plain(text(n)),href=absolute(attr(n,'href'),publicUrl);if(!label||!href)return;
    if(/privacy|datenschutz|privacidad|privacidade/i.test(label))privacy={href,label};
    else if(/contact|kontakt|whatsapp|app henkjan|boeken via|bookings|book via|reservas|contrataci[oó]n|mail /i.test(label))contact={href,label,dataContact:attr(n,'data-contact')==='1'};
    else if(/^(?:terms|terms of service|voorwaarden|refunds?|returns|retour|herroep|cookies|shipping|verzending|restitui)/i.test(label))legalLinks.push({href,label});
   }
   if(['p','small','address'].includes(n.tagName)){
    const value=plain(text(n));
    if(value.length>35&&/(?:©|KvK|B\.V\.|VAT|BTW|independent|affiliat|vergoeding|vergoed|not affiliated|practice|publish|refund|recht|privacy|persoon|data|cookie|track|anoniem)/i.test(value)&&!/^also by /i.test(value))notes.push(value);
   }
  });
 }
 // Flat text in a simple legacy footer is often the required publisher notice.
 for(const f of footers){
  if((f.childNodes||[]).some(n=>['p','small','address'].includes(n.tagName)))continue;
  const nonLinks=n=>n.nodeName==='#text'?n.value:['a','nav','style','script','h1','h2','h3'].includes(n.tagName)?'':(n.childNodes||[]).map(nonLinks).join(' ');
  const value=plain(nonLinks(f));
  if(value.length>25&&/(?:©|KvK|B\.V\.|VAT|BTW|independent|affiliat|not affiliated|practice|publish|privacy|cookie|track|anoniem)/i.test(value))notes.push(value);
 }
 const footer=renderProjectFooter({projectId:p.id,lang:lang||p.languages[0],contact,privacy,legalLinks:legalLinks.slice(0,6),disclaimer:[...new Set(notes)]});
 const edits=footers.map(f=>({start:f.sourceCodeLocation.startOffset,end:f.sourceCodeLocation.endOffset,value:''}));
 const at=body?.sourceCodeLocation?.endTag?.startOffset??html.toLowerCase().lastIndexOf('</body');
 edits.push({start:at,end:at,value:footer});
 return edits.sort((a,b)=>b.start-a.start).reduce((out,e)=>out.slice(0,e.start)+e.value+out.slice(e.end),html);
}

export function decorateProjectResponse(req,res) {
 if(!res||res.__projectFooter||typeof res.send!=='function'||!['GET','HEAD'].includes(req.method||'GET'))return;
 res.__projectFooter=true; const send=res.send;
 res.send=function(body){
  const type=String(this.getHeader?.('content-type')||'');
  if(typeof body==='string'&&(!type||/text\/html/i.test(type))&&(!this.statusCode||this.statusCode<300)){
   const next=decorateProjectHtml(body,{url:req.originalUrl||req.url,host:req.headers?.host});
   if(next!==body){body=next;this.removeHeader?.('content-length');this.removeHeader?.('etag');this.setHeader?.('x-project-footer-version',FOOTER_VERSION);}
  }
  return send.call(this,body);
 };
}
