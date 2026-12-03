import { renderProjectFooter, FOOTER_CSS } from './project-footer.js';
export { FOOTER_CSS };
const T = {nl:1,en:1,de:1,es:1,pt:1};
export function renderCurFooter(m = 'nl', opt = {}) {
  m = T[m] ? m : 'en';
  return renderProjectFooter({projectId:'curacao',lang:m,
    contact:opt.contact?{href:'https://curacao.day/'+m+'#contact',label:opt.contact,dataContact:true}:undefined,
    privacy:opt.privacy?{href:'https://curacao.day/'+m+'/privacy',label:opt.privacy}:undefined,
    disclaimer:opt.disclaimer
  });
}
export function footerVoorbeeld(m = 'nl', opt = {}) {
  m = T[m] ? m : 'en';
  return '<!doctype html><html lang="' + m + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>A Curaçao day · footer</title><style>body{margin:0;background:#fff;color:#111113;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:16px}main{max-width:1040px;margin:auto;padding:26px 26px 38px}main p{font-size:16px;margin:0}main a{color:inherit;text-decoration:none;font-weight:700}@media(max-width:480px){main{padding:22px 20px 30px}}@media(prefers-color-scheme:dark){body{--bg:#111113;--ink:#fff;--line:#555;background:var(--bg);color:var(--ink)}}</style></head><body><main><p><a href="https://curacao.day/' + m + '">A Curaçao day</a></p></main>' + renderCurFooter(m, opt) + '</body></html>';
}

