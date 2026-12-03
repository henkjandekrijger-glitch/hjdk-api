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
 // Existing public Nexy Help proxy (Vercel routes configured 17 Nov 2026):
 // nexy.help -> keuzehulp.best/nexyhelp[/path] -> this exact tool handler.
 // Keep this single verified cross-brand route explicit; canonical alone never
 // grants another host permission and no authentication decision uses this.
 const nexyProxy=p?.id==='nexy-help'&&allowedHost==='keuzehulp.best'&&
  (/^\/nexyhelp(?:\/|$)/.test(requested.pathname)||
   (requested.pathname==='/api/keuze-tools'&&requested.searchParams.get('tool')==='nexy'));
 if(!p||(!p.match?.some(m=>m.host===allowedHost)&&!nexyProxy))return html;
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
 if(!res||res.__projectFooter||(!res.send&&!res.end)||!['GET','HEAD'].includes(req.method||'GET'))return;
 res.__projectFooter=true;
 const decorate=(body,encoding)=>{
  const type=String(res.getHeader?.('content-type')||''),code=Number(res.statusCode)||200;
  if(res.headersSent||code<200||code>=300||code===204||code===205||
   (type&&!/text\/html|application\/xhtml\+xml/i.test(type))||
   /noindex/i.test(String(res.getHeader?.('x-robots-tag')||''))||
   !['','identity'].includes(String(res.getHeader?.('content-encoding')||'').toLowerCase()))return body;
  const bytes=Buffer.isBuffer(body)||body instanceof Uint8Array;
  if(typeof body!=='string'&&!bytes)return body;
  // The actual public handlers send UTF-8 HTML in one end() call. Never buffer
  // a stream or reinterpret a compressed/binary response as page text.
  const charset=/charset\s*=\s*([^;\s]+)/i.exec(type)?.[1]?.toLowerCase();
  if(bytes&&charset&&!['utf-8','utf8','us-ascii','ascii'].includes(charset))return body;
  const textBody=bytes?Buffer.from(body).toString('utf8'):body;
  const next=decorateProjectHtml(textBody,{url:req.originalUrl||req.url,host:req.headers?.host});
  if(next===textBody)return body;
  res.removeHeader?.('content-length');res.removeHeader?.('etag');
  res.setHeader?.('x-project-footer-version',FOOTER_VERSION);
  return bytes?Buffer.from(next,'utf8'):next;
 };
 for(const name of ['send','end']){
  if(typeof res[name]!=='function')continue;
  const original=res[name];
  res[name]=function(...args){
   if(args.length)args[0]=decorate(args[0],args[1]);
   // Express/Vercel send() may call end() internally. The HTML renderer's
   // existing data-project-footer marker makes that second pass a no-op.
   return original.apply(this,args);
  };
 }
}
