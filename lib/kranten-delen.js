import { randomBytes } from 'node:crypto';
import { krantenStijl } from './kranten-stijl.js';
import { krantenFotos } from './kranten-fotos.js';

const publicHost = 'hnkjn.me';
const prefix = 'news:{gedeeld}:v1:';
const indexKey = prefix + 'index';
const articleKey = token => prefix + 'artikel:' + token;
const repliesKey = token => prefix + 'reacties:' + token;
const rateKey = token => prefix + 'tempo:' + token;
const tokenOk = token => typeof token === 'string' && /^[a-f0-9]{48}$/.test(token);
const requestOk = id => typeof id === 'string' && /^[a-f0-9]{32}$/.test(id);
const pathFor = token => '/news/gedeeld/' + token;
export const shareUrl = token => 'https://' + publicHost + pathFor(token);

const escape = text => String(text ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const date = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'medium', timeZone: 'America/Curacao' });
const dateTime = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Curacao' });
const formatDate = value => Number.isFinite(value) && value > 0 && value <= 8.64e15 ? date.format(value) : '';

function articleUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.href.length > 2500) return '';
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (/^utm_|token|session|password|secret|^referrer$|^auth$|^sso$/i.test(key)) {
        url.searchParams.delete(key);
      }
    }
    return url.href;
  } catch {
    return '';
  }
}

function snapshot(data) {
  const input = data.artikel;
  const title = text(input?.titel, 400);
  const source = text(input?.bron, 140);
  const url = articleUrl(input?.url);
  if (!requestOk(data.aanvraag) || !title || !source || !url) return null;
  const note = text(data.bericht, 1200);
  if (data.magDelen !== true || typeof data.tekst !== 'string' ||
      Buffer.byteLength(data.tekst, 'utf8') > 256 * 1024) return null;
  const full = data.tekst.trim();
  if (!full) return null;
  const dateLabel = formatDate(input.datum);
  const summary = text(input.samenvatting, 1700);
  const analysis = summary && Array.isArray(input.analyse)
    ? input.analyse.slice(0, 5).map(part => ({
      title: text(part?.kop, 120),
      text: text(part?.tekst, 1900)
    })).filter(part => part.title && part.text)
    : [];
  return { title, source, url, dateLabel, note, full, summary, analysis,
    beelden:krantenFotos(data.beelden,url,true) };
}

// Keep the saved article and its entry in the editor's list in sync.
const createScript = `
  local previous = redis.call('GET', KEYS[3])
  if previous then return previous end
  redis.call('HSET', KEYS[1], 'artikel', ARGV[2], 'kaart', ARGV[3], 'aanvraag', KEYS[3])
  redis.call('ZADD', KEYS[2], ARGV[4], ARGV[1])
  redis.call('SET', KEYS[3], ARGV[1], 'EX', 86400)
  return ARGV[1]
`;

export async function maakDeelLink(kv, data) {
  const article = snapshot(data);
  if (!article) return null;
  const token = randomBytes(24).toString('hex');
  const card = { titel: article.title, bron: article.source, datum: article.dateLabel };
  const savedToken = await kv.raw([
    'EVAL', createScript, '3', articleKey(token), indexKey, prefix + 'aanvraag:' + data.aanvraag,
    token, JSON.stringify(article), JSON.stringify(card), Date.now()
  ]);
  return { token: savedToken, url: shareUrl(savedToken) };
}

export async function leesDeelLinks(kv, start = 0) {
  const size = 24;
  const tokens = await kv.raw(['ZREVRANGE', indexKey, start, start + size]);
  const items = await Promise.all(tokens.slice(0, size).map(async token => {
    const [card, replies] = await Promise.all([
      kv.raw(['HGET', articleKey(token), 'kaart']),
      kv.raw(['HLEN', repliesKey(token)])
    ]);
    return card && { ...JSON.parse(card), token, url: shareUrl(token), reacties: Number(replies) };
  }));
  return { items: items.filter(Boolean), volgende: tokens.length > size ? start + size : null };
}

const revokeScript = `
  local request = redis.call('HGET', KEYS[1], 'aanvraag')
  if request then redis.call('DEL', request) end
  redis.call('DEL', KEYS[1], KEYS[3], KEYS[4])
  return redis.call('ZREM', KEYS[2], ARGV[1])
`;

export async function verwijderDeelLink(kv, token) {
  if (!tokenOk(token)) return false;
  await kv.raw(['EVAL', revokeScript, '4', articleKey(token), indexKey, repliesKey(token), rateKey(token), token]);
  return true;
}

// The form's request id makes it safe to resend after a lost response.
const replyScript = `
  if redis.call('EXISTS', KEYS[1]) == 0 then return 'missing' end
  if redis.call('HEXISTS', KEYS[2], ARGV[1]) == 1 then return 'ok' end
  if redis.call('HLEN', KEYS[2]) >= 300 then return 'full' end
  local count = redis.call('INCR', KEYS[3])
  if count == 1 then redis.call('EXPIRE', KEYS[3], 60) end
  if count > 12 then return 'slow' end
  redis.call('HSET', KEYS[2], ARGV[1], ARGV[2])
  return 'ok'
`;

const shareStyle = `
.shared-wrap{max-width:712px}
.share-head{padding-bottom:14px;border-bottom:1px solid var(--ink)}
.reading{padding:24px 0 28px;overflow-wrap:anywhere}
.article-head{margin-bottom:22px}
.article-head h1{margin:6px 0;font-weight:700}
.article-head a{display:inline-flex;align-items:center;min-height:44px}
.sender-note{padding:12px 14px;border-left:1px solid var(--ink);margin:0 0 22px}
.sender-note h2,.replies h2,.article-context h2{margin:0 0 8px}
.article-text{line-height:1.75}
.article-text p+p{margin-top:16px}
.article-gallery figure{margin:0 0 18px}
.article-gallery img{display:block;width:100%;max-height:580px;object-fit:contain}
.article-gallery figcaption{margin-top:6px}
.article-context{margin-top:22px;overflow-wrap:anywhere}
.article-context summary{cursor:pointer;padding:10px 0}
.article-context section,.reading section{margin:12px 0}
.analysis-part+.analysis-part{margin-top:14px}
.replies{border-top:1px solid var(--ink);padding-top:20px}
.replies ol{list-style:none;padding:0;margin:0 0 16px}
.replies li{padding:14px 0;border-bottom:1px solid var(--ink)}
.reply-form{display:grid;gap:12px;margin-top:12px}
.reply-form label{display:grid;gap:4px}
.reply-form .choice{justify-self:start}
`;

function page(title, body) {
  return `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive"><title>${escape(title)} · Hnkjn</title>
<style>${krantenStijl}${shareStyle}</style></head>
<body><main class="wrap shared-wrap"><header class="share-head"><span class="brand">Hnkjn · Mijn kranten</span></header>
${body}</main></body></html>`;
}

function articleText(full) {
  const paragraphs = full.replace(/\r\n?/g, '\n').split(/\n\s*\n/);
  return `<section class="article-text" aria-label="Originele artikeltekst">${paragraphs.map(part =>
    `<p class="prose">${escape(part)}</p>`
  ).join('\n')}</section>`;
}

function articleGallery(beelden) {
  if (!beelden.length) return '';
  return `<div class="article-gallery">${beelden.map((beeld,index) => `<figure>
    <img src="${escape(beeld.url)}" alt="${escape(beeld.alt)}" referrerpolicy="no-referrer" decoding="async"${index?' loading="lazy"':''}>
    ${beeld.bijschrift ? `<figcaption>${escape(beeld.bijschrift)}</figcaption>` : ''}
  </figure>`).join('')}</div>`;
}

function renderArticle(token, article, replies, draft, message, beelden) {
  const action = pathFor(token);
  const metadata = [article.source, article.dateLabel].filter(Boolean).map(escape).join(' · ');
  const note = article.note ? `<aside class="sender-note"><h2>Bericht bij dit artikel</h2><p class="prose">${escape(article.note)}</p></aside>` : '';
  const summary = article.summary ? `<section><h2>Samenvatting</h2><p class="prose">${escape(article.summary)}</p></section>` : '';
  const analysis = article.analysis.length ? `<section><h2>Analyse</h2>${article.analysis.map(part =>
    `<div class="analysis-part"><h3>${escape(part.title)}</h3><p class="prose">${escape(part.text)}</p></div>`
  ).join('')}</section>` : '';
  const context = summary + analysis;
  const supportingContext = article.full && context
    ? `<details class="article-context"><summary>${analysis ? 'Samenvatting en analyse' : 'Samenvatting'}</summary>${context}</details>` : '';
  const list = replies.length ? `<ol>${replies.map(reply =>
    `<li><strong>${escape(reply.naam || 'Lezer')}</strong> · <time datetime="${new Date(reply.t).toISOString()}">${dateTime.format(reply.t)}</time><p class="prose">${escape(reply.tekst)}</p></li>`
  ).join('')}</ol>` : '';

  return page(article.title, `<article class="reading">
  <header class="article-head">
    <p>${metadata}</p><h1>${escape(article.title)}</h1>
    <a href="${escape(article.url)}" target="_blank" rel="noopener noreferrer">Open bij de bron ↗</a>
  </header>
  ${note}${articleGallery(beelden)}${article.full ? articleText(article.full) : context}
</article>
<section class="replies" id="reacties" aria-labelledby="reply-title"><h2 id="reply-title">Reacties</h2>
  ${list}${message ? `<p role="alert">${escape(message)}</p>` : ''}
  <form class="reply-form panel" method="post" action="${action}#reacties">
    <input type="hidden" name="id" value="${requestOk(draft.id) ? draft.id : randomBytes(16).toString('hex')}">
    <label>Je reactie<textarea class="field" name="reactie" rows="3" maxlength="2000" required>${escape(text(draft.reactie, 2000))}</textarea></label>
    <label>Je naam (optioneel)<input class="field" name="naam" maxlength="80" autocomplete="name" value="${escape(text(draft.naam, 80))}"></label>
    <button class="choice primary" type="submit">Plaats reactie</button>
  </form>
</section>${supportingContext}`);
}

function formData(body) {
  if (typeof body !== 'string') return body && typeof body === 'object' ? body : {};
  return Object.fromEntries(new URLSearchParams(body));
}

export async function gedeeldArtikel(kv, req, res, token) {
  if (String(req.headers.host || '').toLowerCase() !== publicHost) return res.status(404).end();
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  const pagePolicy = "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";
  res.setHeader('Content-Security-Policy', pagePolicy);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const missing = () => res.status(404).send(page('Deellink niet beschikbaar',
    '<div class="reading"><h1>Deellink niet beschikbaar</h1><p>Vraag de afzender om een nieuwe link.</p></div>'));
  if (!tokenOk(token)) return missing();
  if (!['GET', 'HEAD', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD, POST');
    return res.status(405).end();
  }

  try {
    const stored = await kv.raw(['HGET', articleKey(token), 'artikel']);
    if (!stored) return missing();
    const article = JSON.parse(stored);
    const beelden = krantenFotos(article.beelden,article.url,true);
    if (beelden.length) {
      const origins = [...new Set(beelden.map(beeld => new URL(beeld.url).origin))];
      res.setHeader('Content-Security-Policy', pagePolicy + '; img-src ' + origins.join(' '));
    }
    if (req.method === 'HEAD') return res.status(200).end();
    let draft = {};
    let status = 200;
    let message = '';
    if (req.method === 'POST') {
      if (req.headers.origin !== 'https://' + publicHost || req.headers['sec-fetch-site'] === 'cross-site' ||
          !/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
        return res.status(403).end();
      }
      draft = formData(req.body);
      const reply = { naam: text(draft.naam, 80), tekst: text(draft.reactie, 2000), t: Date.now() };
      if (!requestOk(draft.id) || !reply.tekst || draft.reactie.length > 2000) {
        status = 400;
        message = 'Schrijf een reactie van maximaal 2.000 tekens.';
      } else {
        const result = await kv.raw(['EVAL', replyScript, '3', articleKey(token), repliesKey(token), rateKey(token),
          draft.id, JSON.stringify(reply)]);
        if (result === 'missing') return missing();
        if (result === 'ok') {
          res.setHeader('Location', pathFor(token) + '#reacties');
          return res.status(303).end();
        }
        status = 429;
        message = result === 'full' ? 'Dit gesprek heeft het maximumaantal reacties bereikt.' : 'Wacht even voordat je nog een reactie plaatst.';
      }
    }

    const replies = (await kv.raw(['HVALS', repliesKey(token)])).map(JSON.parse).sort((a, b) => a.t - b.t);
    return res.status(status).send(renderArticle(token,article,replies,draft,message,beelden));
  } catch {
    return res.status(503).send(page('Kranten', '<div class="reading"><p>De gedeelde pagina is tijdelijk onbereikbaar. Probeer het zo opnieuw.</p></div>'));
  }
}
