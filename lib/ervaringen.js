// Ervaringen op de keuzehulp zelf (Henkjan 2 dec 2026: "doe maar gewoon 2. Niemand gebruikt het"; taak imzm6u).
// Vervangt sharedby.ai/terug.js en de schrijfpagina op sharedby.ai: alles draait nu op het eigen domein van de pagina
// (keuzehulp.best, whichtobuy.best, kaufberater.best, curacao.day ...) via /api/kz?op=erv (lezen), op=ervjs (blok), op=ervschrijf (schrijven).
// Opslag: kv erv:<hash van het onderwerp>. Bestaande ervaringen van sharedby.ai worden bij de eerste lezing per onderwerp
// overgenomen (aantal, score en de laatste ervaringen uit sharedby.ai/api/nx), daarna leest alleen de eigen opslag.
import { createHash } from 'node:crypto';
import { kv } from './db.js';

const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function ervDoel(d) { let s = String(d || '').trim().slice(0, 400); if (/^https?:\/\//i.test(s)) { s = s.replace(/^https?:\/\/(www\.)?/i, '').split('#')[0].split('?')[0].replace(/\/+$/, ''); } return s.toLowerCase(); }
const sleutel = d => 'erv:' + createHash('sha1').update(ervDoel(d)).digest('hex').slice(0, 20);
const dag = () => new Date().toISOString().slice(0, 10);

const T = {
  nl: { kop: 'Ervaringen van anderen', n1: '1 ervaring', n: '{n} ervaringen', geen: 'Nog niemand deelde zijn ervaring. Jij kunt de eerste zijn.', vraag: 'Waar gaat jouw ervaring over?', knop: 'Deel je ervaring', uitleg: 'Je ervaring staat hier zonder je naam.', vandaag: 'vandaag', gisteren: 'gisteren', dagen: '{n} dagen geleden', titel: 'Deel je ervaring', ster: 'Hoeveel sterren?', tekst: 'Jouw ervaring', ph: '', over: 'Waar gaat het over?', stuur: 'Plaats ervaring', dank: 'Dank je. Je ervaring staat erbij.', terug: 'Terug naar de keuzehulp', fout: 'Schrijf minstens 15 tekens, zonder links.', veel: 'Je deelde vandaag al genoeg ervaringen. Morgen kan het weer.' },
  en: { kop: 'Experiences from others', n1: '1 experience', n: '{n} experiences', geen: 'Nobody has shared their experience yet. You can be the first.', vraag: 'What is your experience about?', knop: 'Share your experience', uitleg: 'Your experience shows here without your name.', vandaag: 'today', gisteren: 'yesterday', dagen: '{n} days ago', titel: 'Share your experience', ster: 'How many stars?', tekst: 'Your experience', ph: '', over: 'What is it about?', stuur: 'Post experience', dank: 'Thank you. Your experience is on the page.', terug: 'Back to the guide', fout: 'Write at least 15 characters, without links.', veel: 'You shared enough experiences today. Try again tomorrow.' },
  de: { kop: 'Erfahrungen anderer', n1: '1 Erfahrung', n: '{n} Erfahrungen', geen: 'Noch hat niemand seine Erfahrung geteilt. Du kannst der Erste sein.', vraag: 'Worum geht es bei deiner Erfahrung?', knop: 'Teile deine Erfahrung', uitleg: 'Deine Erfahrung steht hier ohne deinen Namen.', vandaag: 'heute', gisteren: 'gestern', dagen: 'vor {n} Tagen', titel: 'Teile deine Erfahrung', ster: 'Wie viele Sterne?', tekst: 'Deine Erfahrung', ph: '', over: 'Worum geht es?', stuur: 'Erfahrung veröffentlichen', dank: 'Danke. Deine Erfahrung steht jetzt da.', terug: 'Zurück zur Kaufberatung', fout: 'Schreib mindestens 15 Zeichen, ohne Links.', veel: 'Du hast heute schon genug geteilt. Morgen wieder.' },
  es: { kop: 'Experiencias de otros', n1: '1 experiencia', n: '{n} experiencias', geen: 'Nadie ha compartido su experiencia todavía. Puedes ser el primero.', vraag: '¿De qué trata tu experiencia?', knop: 'Comparte tu experiencia', uitleg: 'Tu experiencia aparece aquí sin tu nombre.', vandaag: 'hoy', gisteren: 'ayer', dagen: 'hace {n} días', titel: 'Comparte tu experiencia', ster: '¿Cuántas estrellas?', tekst: 'Tu experiencia', ph: '', over: '¿De qué trata?', stuur: 'Publicar', dank: 'Gracias. Tu experiencia ya está en la página.', terug: 'Volver', fout: 'Escribe al menos 15 caracteres, sin enlaces.', veel: 'Ya compartiste suficiente hoy. Vuelve mañana.' },
  pt: { kop: 'Experiências de outros', n1: '1 experiência', n: '{n} experiências', geen: 'Ninguém compartilhou a experiência ainda. Você pode ser o primeiro.', vraag: 'Sobre o que é a sua experiência?', knop: 'Compartilhe sua experiência', uitleg: 'Sua experiência aparece aqui sem o seu nome.', vandaag: 'hoje', gisteren: 'ontem', dagen: 'há {n} dias', titel: 'Compartilhe sua experiência', ster: 'Quantas estrelas?', tekst: 'Sua experiência', ph: '', over: 'Sobre o que é?', stuur: 'Publicar', dank: 'Obrigado. Sua experiência está na página.', terug: 'Voltar', fout: 'Escreva pelo menos 15 caracteres, sem links.', veel: 'Você já compartilhou o suficiente hoje. Volte amanhã.' },
};
const taalVan = t => { t = String(t || 'en').slice(0, 2).toLowerCase(); return T[t] ? t : 'en'; };

// Eenmalig overnemen van sharedby.ai (zolang dat domein nog antwoordt). Lukt het niet, dan over een uur opnieuw.
async function neemOver(doel, taal, naam, r) {
  const k = sleutel(doel);
  if (r && r.imp) return r;
  try { if (await kv.get(k + ':impwacht')) return r || { items: [] }; } catch (x) {}
  let j = null;
  try {
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 2500);
    const u = 'https://sharedby.ai/api/nx?terug=' + encodeURIComponent(doel) + '&taal=' + taal + (naam ? '&naam=' + encodeURIComponent(naam) : '');
    const rs = await fetch(u, { signal: ac.signal, redirect: 'manual' }); clearTimeout(tm);
    if (rs.ok && /json/.test(rs.headers.get('content-type') || '')) j = await rs.json();
  } catch (x) {}
  const uit = r || { items: [] };
  if (!j || !j.ok) {
    // sharedby.ai antwoordt niet meer (doorgestuurd of weg): niets te halen; alleen markeren als het domein echt doorstuurt.
    try { await kv.set(k + ':impwacht', 1, { ex: 3600 }); } catch (x) {}
    return uit;
  }
  const oud = (j.recent || []).filter(x => x && x.tekst).map((x, i) => ({ id: 'sb' + i + (x.dag || ''), ster: Math.max(0, Math.min(5, Math.round(Number(x.ster) || 0))) || null, tekst: String(x.tekst).slice(0, 1000), dag: String(x.dag || dag()).slice(0, 10), bron: 'sharedby' }));
  const n = Number(j.score ? j.score.n : j.n) || 0;
  uit.doel = ervDoel(doel); uit.imp = true; uit.impOp = new Date().toISOString();
  uit.oud = { n, g: j.score && j.score.g != null ? Number(j.score.g) : null, getoond: oud.length, samen: j.samen || '' };
  const ids = new Set(uit.items.map(x => x.id)); for (const x of oud) if (!ids.has(x.id)) uit.items.push(x);
  try { await kv.set(k, uit); } catch (x) {}
  return uit;
}

export async function ervLees(doel, taal, naam, origin) {
  taal = taalVan(taal);
  let r = null; try { r = await kv.get(sleutel(doel)); } catch (x) {}
  r = await neemOver(doel, taal, naam, r);
  const items = (r && r.items) || [];
  const eigen = items.filter(x => x.bron !== 'sharedby');
  const oud = (r && r.oud) || { n: 0, g: null, getoond: 0 };
  // Totaal: oude telling van sharedby (die meer kan bevatten dan de getoonde laatste) plus eigen nieuwe.
  const n = Math.max(oud.n || 0, oud.getoond || 0) + eigen.length;
  const sterren = eigen.filter(x => x.ster).map(x => x.ster);
  let som = sterren.reduce((a, b) => a + b, 0), m = sterren.length;
  if (oud.g != null && oud.n) { som += oud.g * oud.n; m += oud.n; }
  const score = m ? { g: Math.round(som / m * 10) / 10, n } : null;
  const recent = items.slice().sort((a, b) => String(b.dag).localeCompare(String(a.dag))).slice(0, 6).map(x => ({ ster: x.ster || null, tekst: x.tekst, dag: x.dag, hoek: x.hoek || '' }));
  const reageer = (origin || '') + '/api/kz?op=ervschrijf&doel=' + encodeURIComponent(doel) + '&taal=' + taal + (naam ? '&naam=' + encodeURIComponent(naam) : '');
  return { ok: true, n, score, samen: (oud.samen || ''), recent, reageer };
}

export async function ervSchrijf({ doel, taal, ster, tekst, hoek, ip }) {
  taal = taalVan(taal);
  const t = String(tekst || '').replace(/\s+/g, ' ').trim();
  if (t.length < 15 || t.length > 1500 || /https?:\/\/|www\.|<[a-z]/i.test(t)) return { ok: false, fout: 'tekst' };
  const s = Math.round(Number(ster) || 0);
  const ipk = 'erv:ip:' + createHash('sha1').update(String(ip || '?')).digest('hex').slice(0, 16) + ':' + dag();
  try { const c = await kv.incr(ipk); if (c === 1) await kv.set(ipk, 1, { ex: 90000 }); if (c > 5) return { ok: false, fout: 'veel' }; } catch (x) {}
  const k = sleutel(doel);
  let r = null; try { r = await kv.get(k); } catch (x) {}
  r = r || { doel: ervDoel(doel), items: [] };
  r.items.push({ id: Date.now().toString(36), ster: s >= 1 && s <= 5 ? s : null, tekst: t.slice(0, 1500), hoek: String(hoek || '').slice(0, 60), dag: dag(), taal });
  r.items = r.items.slice(-200);
  await kv.set(k, r);
  try { await kv.incr('erv:teller:' + dag()); } catch (x) {}
  return { ok: true };
}

// Schrijfpagina op het eigen domein, zwart-wit, 16px, ronde knoppen.
export function ervSchrijfPagina({ doel, taal, naam, hoek, hoeken, terug, melding, klaar }) {
  const tl = taalVan(taal), L = T[tl];
  const hk = String(hoeken || '').split('|').map(x => x.trim()).filter(Boolean).slice(0, 8);
  const terugUrl = /^https:\/\/[a-z0-9.-]+\.(best|day|com|nl|de|today|ai|now)\//i.test(terug || '') ? terug : (/^https?:\/\//.test(doel || '') ? doel : '');
  const css = 'body{margin:0;background:#fff;color:#000;font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}main{max-width:640px;margin:0 auto;padding:24px 16px 48px}h1{font-size:24px;line-height:1.25;margin:0 0 6px}p{margin:0 0 16px}label,legend{display:block;font-weight:700;margin:20px 0 8px}fieldset{border:0;padding:0;margin:0}.st{display:flex;gap:8px;flex-wrap:wrap}.st label,.pl label{display:inline-flex;align-items:center;margin:0;font-weight:400;border:2px solid #000;border-radius:999px;padding:10px 16px;min-height:44px;cursor:pointer}.st input,.pl input{position:absolute;opacity:0;width:1px;height:1px}.st input:checked+span,.pl input:checked+span{font-weight:700}.st label:has(input:checked),.pl label:has(input:checked){background:#000;color:#fff}.pl{display:flex;gap:8px;flex-wrap:wrap}textarea{width:100%;box-sizing:border-box;min-height:160px;border:2px solid #000;border-radius:16px;padding:12px;font:inherit;color:#000;background:#fff}button,.knop{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin:24px 0 0;border-radius:999px;background:#000;color:#fff;border:2px solid #000;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.m{border:2px solid #000;border-radius:16px;padding:12px 16px;margin:16px 0}.hp{position:absolute;left:-9999px}a{color:#000}@media(prefers-color-scheme:dark){body{background:#000;color:#fff}textarea{background:#000;color:#fff;border-color:#fff}.st label,.pl label,.m{border-color:#fff}.st label:has(input:checked),.pl label:has(input:checked){background:#fff;color:#000}button,.knop{background:#fff;color:#000;border-color:#fff}a{color:#fff}}';
  const kop = e(L.titel) + (naam ? ': ' + e(naam) : '');
  let body;
  if (klaar) body = '<h1>' + e(L.dank) + '</h1>' + (terugUrl ? '<a class="knop" href="' + e(terugUrl) + '#ervaringen">' + e(L.terug) + '</a>' : '');
  else body = '<h1>' + kop + '</h1><p>' + e(L.uitleg) + '</p>' + (melding ? '<div class="m" role="alert">' + e(melding) + '</div>' : '')
    + '<form method="post" action="/api/kz?op=ervschrijf"><input type="hidden" name="doel" value="' + e(doel) + '"><input type="hidden" name="taal" value="' + tl + '"><input type="hidden" name="naam" value="' + e(naam || '') + '"><input type="hidden" name="terug" value="' + e(terugUrl) + '">'
    + '<fieldset><legend>' + e(L.ster) + '</legend><div class="st">' + [5, 4, 3, 2, 1].map(n => '<label><input type="radio" name="ster" value="' + n + '"><span>' + '★'.repeat(n) + '</span></label>').join('') + '</div></fieldset>'
    + (hk.length ? '<fieldset><legend>' + e(L.over) + '</legend><div class="pl">' + hk.map(h => '<label><input type="radio" name="hoek" value="' + e(h) + '"' + (h === hoek ? ' checked' : '') + '><span>' + e(h) + '</span></label>').join('') + '</div></fieldset>' : '<input type="hidden" name="hoek" value="' + e(hoek || '') + '">')
    + '<label for="t">' + e(L.tekst) + '</label><textarea id="t" name="tekst" required minlength="15" maxlength="1500"></textarea><input class="hp" type="text" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">'
    + '<button type="submit">' + e(L.stuur) + '</button></form>' + (terugUrl ? '<p style="margin-top:16px"><a href="' + e(terugUrl) + '">' + e(L.terug) + '</a></p>' : '');
  return '<!doctype html><html lang="' + tl + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' + kop + '</title><style>' + css + '</style></head><body><main>' + body + '</main></body></html>';
}

// Het blok in de pagina: leest [data-erv] (en oude [data-sharedby]) en tekent zwart-wit in de stijl van de host.
export const ERV_JS = `(function(){var T=${JSON.stringify(Object.fromEntries(Object.entries(T).map(([k, v]) => [k, { kop: v.kop, n1: v.n1, n: v.n, geen: v.geen, vraag: v.vraag, knop: v.knop, uitleg: v.uitleg, vandaag: v.vandaag, gisteren: v.gisteren, dagen: v.dagen }])))};
if(!document.getElementById('erv-css')){var cs=document.createElement('style');cs.id='erv-css';cs.textContent='.erv{border:1px solid currentColor;border-radius:16px;padding:20px;margin:16px 0;text-align:left;line-height:1.55}.erv-k{font-weight:700;font-size:1.15em;margin:0 0 12px}.erv-s{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;margin:0 0 12px}.erv-g{font-size:2em;font-weight:700;line-height:1}.erv-r{border-top:1px solid currentColor;padding:12px 0}.erv-rk{display:flex;justify-content:space-between;gap:10px;font-size:.85em;margin:0 0 4px}.erv-v{font-weight:700;margin:12px 0 8px}.erv-h{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}.erv-h a{display:inline-flex;align-items:center;border:2px solid currentColor;border-radius:999px;padding:10px 16px;min-height:44px;box-sizing:border-box;text-decoration:none;color:inherit;line-height:1.2}.erv-b{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;background:#000;color:#fff!important;border:2px solid #000;font-weight:700;text-decoration:none;padding:0 20px}.erv-u{font-size:.85em;margin:10px 0 0;text-align:center}@media(prefers-color-scheme:dark){.erv-b{background:#fff;color:#000!important;border-color:#fff}}';document.head.appendChild(cs)}
function mk(t,c,tx){var x=document.createElement(t);if(c)x.className=c;if(tx!=null)x.textContent=tx;return x}
function st(n){n=Math.round(n);return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n)}
function wanneer(dag,L,tl){var d=Math.round((Date.now()-new Date(dag+'T12:00:00Z').getTime())/864e5);if(d<=0)return L.vandaag;if(d===1)return L.gisteren;if(d<31)return L.dagen.replace('{n}',d);try{return new Date(dag+'T12:00:00Z').toLocaleDateString(tl,{day:'numeric',month:'short',year:'numeric'})}catch(e){return dag}}
function at(d,a){return d.getAttribute('data-erv-'+a)||d.getAttribute('data-'+a)||''}
function doelVan(d){return d.getAttribute('data-erv')||d.getAttribute('data-sharedby')||location.href.split('#')[0].split('?')[0]}
function lnk(base,d,h){var u=base+'&terug='+encodeURIComponent(location.href.split('#')[0]);var hk=at(d,'hoeken');if(hk)u+='&hoeken='+encodeURIComponent(hk);if(h)u+='&hoek='+encodeURIComponent(h);return u}
function haal(d,cb){var nm=at(d,'naam');var x=new XMLHttpRequest();x.open('GET','/api/kz?op=erv&doel='+encodeURIComponent(doelVan(d))+'&taal='+d.__tl+(nm?'&naam='+encodeURIComponent(nm):''));x.onload=function(){try{var j=JSON.parse(x.responseText);if(j&&j.ok)cb(j)}catch(e){}};x.send()}
function teken(d,j){var tl=d.__tl,L=T[tl]||T.en,w=mk('div','erv');w.id='ervaringen';
w.appendChild(mk('div','erv-k',at(d,'kop')||L.kop));var nn=j.score?j.score.n:j.n;
if(nn){var r=mk('div','erv-s');if(j.score){r.appendChild(mk('span','erv-g',(Math.round(j.score.g*10)/10).toFixed(1).replace('.',tl==='en'?'.':',')));r.appendChild(mk('span','',st(j.score.g)))}r.appendChild(mk('span','',nn===1?L.n1:L.n.replace('{n}',nn)));w.appendChild(r)}else w.appendChild(mk('div','',L.geen));
(j.recent||[]).forEach(function(x){var q=mk('div','erv-r'),k=mk('div','erv-rk');k.appendChild(mk('span','',x.ster?st(x.ster):(x.hoek||'')));k.appendChild(mk('span','',wanneer(x.dag,L,tl)));q.appendChild(k);q.appendChild(mk('div','','\\u201c'+x.tekst+'\\u201d'));w.appendChild(q)});
var hk=at(d,'hoeken').split('|').map(function(x){return x.replace(/^\\s+|\\s+$/g,'')}).filter(Boolean).slice(0,8);
if(hk.length){w.appendChild(mk('div','erv-v',L.vraag));var c=mk('div','erv-h');hk.forEach(function(h){var a=mk('a','',h);a.href=lnk(j.reageer,d,h);a.rel='nofollow';c.appendChild(a)});w.appendChild(c)}
var b=mk('a','erv-b',at(d,'knop')||L.knop);b.href=lnk(j.reageer,d,'');b.rel='nofollow';w.appendChild(b);w.appendChild(mk('div','erv-u',L.uitleg));d.innerHTML='';d.appendChild(w);d.__n=j.n}
function toon(d){if(d.__erv)return;d.__erv=1;d.__tl=(at(d,'taal')||document.documentElement.lang||'en').slice(0,2).toLowerCase();haal(d,function(j){teken(d,j)})}
function alle(){var l=document.querySelectorAll('[data-erv],[data-sharedby]');for(var i=0;i<l.length;i++)toon(l[i])}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',alle);else alle();})();`;

// Router voor fn/kz.js: op=erv, op=ervjs, op=ervschrijf. Geeft true terug als het verzoek is afgehandeld.
export async function ervRoute(op, req, res, url) {
  const q = url.searchParams, P = k => String(q.get(k) || '');
  const origin = ''; // relatief: altijd het eigen domein van de pagina
  if (op === 'ervjs') { res.setHeader('content-type', 'application/javascript; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=600'); res.status(200).send(ERV_JS); return true; }
  if (op === 'erv') {
    const doel = P('doel').slice(0, 400); if (!doel) { res.status(400).json({ ok: false, error: 'doel' }); return true; }
    const j = await ervLees(doel, P('taal'), P('naam').slice(0, 120), origin);
    res.setHeader('cache-control', 'public, max-age=30'); res.status(200).json(j); return true;
  }
  if (op === 'ervschrijf') {
    res.setHeader('cache-control', 'no-store'); res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('x-robots-tag', 'noindex');
    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') b = Object.fromEntries(new URLSearchParams(b));
      else if (!b || typeof b !== 'object') { let raw = ''; try { for await (const c of req) raw += c; } catch (x) {} b = Object.fromEntries(new URLSearchParams(raw)); }
      const doel = String(b.doel || '').slice(0, 400), taal = taalVan(b.taal), L = T[taal];
      if (!doel) { res.status(400).send(ervSchrijfPagina({ doel, taal, melding: L.fout })); return true; }
      if (b.web) { res.status(200).send(ervSchrijfPagina({ doel, taal, terug: b.terug, klaar: true })); return true; }
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
      const r = await ervSchrijf({ doel, taal, ster: b.ster, tekst: b.tekst, hoek: b.hoek, ip });
      if (!r.ok) { res.status(200).send(ervSchrijfPagina({ doel, taal, naam: b.naam, hoek: b.hoek, terug: b.terug, melding: r.fout === 'veel' ? L.veel : L.fout })); return true; }
      let t = /^https?:\/\//.test(b.terug || '') ? b.terug : (/^https?:\/\//.test(doel) ? doel : '');
      try { const h = new URL(t).host.replace(/^www\./, ''), eigen = String(req.headers.host || '').replace(/^www\./, ''); if (h !== eigen) t = ''; } catch (x) { t = ''; }
      if (t) { res.setHeader('location', t.split('#')[0] + '#ervaringen'); res.status(303).send(''); return true; }
      res.status(200).send(ervSchrijfPagina({ doel, taal, klaar: true })); return true;
    }
    res.status(200).send(ervSchrijfPagina({ doel: P('doel').slice(0, 400), taal: P('taal'), naam: P('naam').slice(0, 120), hoek: P('hoek').slice(0, 60), hoeken: P('hoeken').slice(0, 400), terug: P('terug').slice(0, 500) }));
    return true;
  }
  return false;
}
