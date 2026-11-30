import { parse } from 'parse5';
import { krantenFotos } from './kranten-fotos.js';

const entities = {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',ndash:'–',mdash:'—',hellip:'…'};
function decode(value) {
  return String(value ?? '').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, key) => {
    if (key[0] !== '#') return entities[key] ?? entity;
    const numeric = key[1].toLowerCase() === 'x' ? parseInt(key.slice(2),16) : Number(key.slice(1));
    return numeric > 0 && numeric <= 0x10ffff ? String.fromCodePoint(numeric) : entity;
  });
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
    .map(m => [m[1].toLowerCase(), decode(m[2] ?? m[3])]));
}

function visualText(value) {
  return decode(value).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
    .replace(/<\/(?:p|h[2-6]|li|blockquote|div)\s*>|<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?[a-z][^>]*>/gi, '').replace(/\r\n?/g, '\n').trim();
}

export function bronBeeld(input, base) {
  const value = typeof input === 'string' ? {url: input} : input;
  const src = value?.url || value?.contentUrl;
  if (typeof src !== 'string' || !src.trim()) return null;
  try {
    const url = new URL(src, base);
    if (url.protocol !== 'https:' || url.username || url.password || url.port ||
        !url.hostname.includes('.') || /^[.\d]+$/.test(url.hostname)) return null;
    const caption = typeof value.caption === 'string' ? visualText(value.caption) : '';
    const credit = typeof value.creditText === 'string' ? visualText(value.creditText) : '';
    return {
      url: url.href, alt: typeof value.alt === 'string' ? visualText(value.alt).slice(0,300) : '',
      bijschrift: [caption, credit && credit !== caption ? credit : ''].filter(Boolean).join(' · ').slice(0,400)
    };
  } catch {
    return null;
  }
}

export function feedBeeld(entry, base) {
  const candidates = [...entry.matchAll(/<(media:content|media:thumbnail|enclosure)\b[^>]*>/gi)].map(([tag, name]) => {
    const attr = attributes(tag);
    const image = attr.medium === 'image' || /^image\//i.test(attr.type || '') ||
      name === 'media:thumbnail' || /\.(?:jpg|jpeg|png|webp)(?:[?#]|$)/i.test(attr.url || '');
    return image ? {url: attr.url, width: Number(attr.width) || 0} : null;
  }).filter(Boolean).sort((a,b) => b.width-a.width);
  const credit = entry.match(/<media:credit\b[^>]*>([\s\S]*?)<\/media:credit>/i)?.[1];
  for (const candidate of candidates) {
    const result = bronBeeld({...candidate, creditText: credit}, base);
    if (result) return result;
  }
  return null;
}

function articleObjects(html) {
  const result = [];
  for (const [, text] of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const root = JSON.parse(text);
      const objects = [].concat(root || []).flatMap(item => [item, ...[].concat(item?.['@graph'] || [])]);
      result.push(...objects.filter(item => [].concat(item?.['@type'] || []).some(type => /Article$|BlogPosting$|NewsPosting$/i.test(type))));
    } catch {}
  }
  return result;
}

const tagName = node => node?.tagName || '';
const attr = (node, name) => node?.attrs?.find(entry => entry.name === name)?.value;
const chapters = new Set(['p','h2','h3','h4','h5','h6','li','blockquote']);
const excluded = new Set(['aside','nav','footer','form','script','style','template','noscript','iframe','button','svg']);
const paywall = /(?:^|[-_\s])(?:paywall|subscriber-only|premium-content|locked-content)(?:$|[-_\s])/i;

function inspect(node, visit) {
  const todo = [node];
  while (todo.length) {
    const current = todo.pop();
    if (visit(current) === false) continue;
    const children = current.childNodes || [];
    for (let index = children.length - 1; index >= 0; index--) todo.push(children[index]);
  }
}

function visibleNode(node) {
  return !excluded.has(tagName(node)) && attr(node,'hidden') === undefined && attr(node,'inert') === undefined &&
    attr(node,'aria-hidden') !== 'true' && !/display\s*:\s*none|visibility\s*:\s*hidden/i.test(attr(node,'style') || '') &&
    !/(?:^|[-_\s])(?:advert|advertisement|recommendations|related|share-tools)(?:$|[-_\s])/i.test(attr(node,'class') || '');
}

function nodeText(node, skipChapters = false) {
  const parts = [];
  inspect(node, entry => {
    if (!visibleNode(entry) || (skipChapters && entry !== node && chapters.has(tagName(entry)))) return false;
    if (entry.nodeName === '#text') parts.push(entry.value);
    if (tagName(entry) === 'br') parts.push(' ');
  });
  return parts.join('').replace(/\s+/g, ' ').trim();
}

function openArticleRegion(html, url) {
  const document = parse(html);
  const guardian = new URL(url).hostname.endsWith('.theguardian.com') || new URL(url).hostname === 'theguardian.com';
  let body;
  inspect(document, node => {
    if (body || !visibleNode(node)) return false;
    const prop = (attr(node,'itemprop') || '').split(/\s+/);
    const semantic = ['article','main','div','section'].includes(tagName(node));
    if (semantic && (prop.includes('articleBody') || guardian && attr(node,'data-gu-name') === 'body')) {
      body = node;
      return false;
    }
  });
  if (!body) return null;

  const blocks = [];
  const pictures = [];
  let restricted = false;
  for (let node = body; node; node = node.parentNode) {
    if (paywall.test((attr(node,'id') || '') + ' ' + (attr(node,'class') || ''))) return {restricted:true};
  }
  inspect(body, node => {
    if (paywall.test((attr(node,'id') || '') + ' ' + (attr(node,'class') || '') + ' ' + (attr(node,'data-testid') || ''))) {
      restricted = true;
      return false;
    }
    if (!visibleNode(node)) return false;
    if (chapters.has(tagName(node))) {
      const text = nodeText(node,true);
      if (text) blocks.push(text);
    }
    if (tagName(node) !== 'img' || (Number(attr(node,'width')) || 320) < 160) return;
    let figure = node.parentNode;
    while (figure && figure !== body && tagName(figure) !== 'figure') figure = figure.parentNode;
    if (tagName(figure) !== 'figure' && attr(node,'itemprop') !== 'image') return;
    let caption = '';
    if (tagName(figure) === 'figure') inspect(figure, part => {
      if (tagName(part) === 'figcaption') {caption = nodeText(part);return false;}
    });
    const image = bronBeeld({
      url: attr(node,'data-src') || attr(node,'src'),
      alt: attr(node,'alt'), caption
    }, url);
    if (image) pictures.push(image);
  });
  const tekst = blocks.join('\n\n');
  if (restricted || /log in om (verder|dit artikel)|neem een abonnement om (verder|dit artikel)|(?:subscribe|sign in|log in) to (?:continue|read)/i.test(tekst)) return {restricted:true};
  if (blocks.length < 2 || tekst.length < 240 || Buffer.byteLength(tekst,'utf8') > 256*1024) return null;
  return {tekst, pictures};
}

export function leesBronHtml(html, url) {
  const meta = new Map();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const fields = attributes(tag);
    const key = (fields.property || fields.name || '').toLowerCase();
    if (key && fields.content && !meta.has(key)) meta.set(key, fields.content);
  }
  const articles = articleObjects(html);
  const images = articles.flatMap(article => [].concat(article.image || []))
    .map(image => bronBeeld(image, url)).filter(Boolean);
  const publishedImage = bronBeeld({
    url: meta.get('og:image:secure_url') || meta.get('og:image') || meta.get('twitter:image'),
    alt: meta.get('og:image:alt') || meta.get('twitter:image:alt')
  }, url);
  const matchedImage = publishedImage && images.find(image => image.url === publishedImage.url);
  const lead = matchedImage ? {...matchedImage, alt: publishedImage.alt || matchedImage.alt} : publishedImage || images[0];
  let beelden = krantenFotos([lead, ...images], url);

  // The public reader only consumes complete publisher-declared open access.
  const restricted = articles.some(article => String(article.isAccessibleForFree).toLowerCase() === 'false' ||
     /"isAccessibleForFree"\s*:\s*(false|"false")/i.test(JSON.stringify(article.hasPart || []))) ||
     /locked|premium|subscriber|paid/i.test(meta.get('article:content_tier') || '');
  const free = !restricted && articles.filter(article => String(article.isAccessibleForFree).toLowerCase() === 'true');
  if (free?.length) {
    const full = free.find(article => typeof article.articleBody === 'string' && article.articleBody.length >= 45);
    const structured = full && Buffer.byteLength(full.articleBody, 'utf8') <= 256*1024 ? visualText(full.articleBody) : '';
    const region = openArticleRegion(html,url);
    beelden = krantenFotos([...beelden, ...(region?.pictures || [])], url);
    const tekst = structured || region?.tekst || '';
    if (!region?.restricted && tekst) return {beeld:beelden[0] || null, beelden, tekst, volledig:true, basis:'Openbaar toegankelijke artikeltekst'};
  }
  for (const key of ['og:description','description','twitter:description']) {
    const intro = visualText(meta.get(key));
    if (intro.length > 40 && !/biedt het laatste nieuws|wij gebruiken cookies|bescherming van uw privacy|accept all cookies/i.test(intro)) {
      return {beeld:beelden[0] || null, beelden, tekst:intro.slice(0,3500), volledig:false, basis:'Openbare artikelintro van de krant'};
    }
  }
  return {beeld:beelden[0] || null, beelden, tekst:'', volledig:false, basis:''};
}
