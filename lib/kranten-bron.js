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
      result.push(...objects.filter(item => [].concat(item?.['@type'] || []).some(type => /Article$|NewsPosting$|LiveBlogPosting$/i.test(type))));
    } catch {}
  }
  return result;
}

export function leesBronHtml(html, url) {
  const meta = new Map();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attr = attributes(tag);
    const key = (attr.property || attr.name || '').toLowerCase();
    if (key && attr.content && !meta.has(key)) meta.set(key, attr.content);
  }
  const articles = articleObjects(html);
  const images = articles.flatMap(article => [].concat(article.image || []))
    .map(image => bronBeeld(image, url)).filter(Boolean);
  const publishedImage = bronBeeld({
    url: meta.get('og:image:secure_url') || meta.get('og:image') || meta.get('twitter:image'),
    alt: meta.get('og:image:alt') || meta.get('twitter:image:alt')
  }, url);
  const matchedImage = publishedImage && images.find(image => image.url === publishedImage.url);
  const beeld = matchedImage ? {...matchedImage, alt: publishedImage.alt || matchedImage.alt}
    : publishedImage || images[0] || null;

  // Only publisher-declared, freely accessible complete text enters the private reader.
  const restricted = articles.some(article => String(article.isAccessibleForFree).toLowerCase() === 'false' ||
    /"isAccessibleForFree"\s*:\s*(false|"false")/i.test(JSON.stringify(article.hasPart || [])));
  const full = !restricted && articles.find(article => String(article.isAccessibleForFree).toLowerCase() === 'true' &&
    typeof article.articleBody === 'string' && article.articleBody.length >= 45);
  if (full && Buffer.byteLength(full.articleBody, 'utf8') <= 256*1024) {
    const tekst = visualText(full.articleBody);
    if (tekst) return {beeld, tekst, volledig:true, basis:'Openbaar toegankelijke artikeltekst'};
  }
  for (const key of ['og:description','description','twitter:description']) {
    const intro = visualText(meta.get(key));
    if (intro.length > 40 && !/biedt het laatste nieuws|wij gebruiken cookies|bescherming van uw privacy|accept all cookies/i.test(intro)) {
      return {beeld, tekst:intro.slice(0,3500), volledig:false, basis:'Openbare artikelintro van de krant'};
    }
  }
  return {beeld, tekst:'', volledig:false, basis:''};
}
