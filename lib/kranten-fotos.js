export function krantenFotos(input, base, deelbaar = false) {
  const fotos = [];
  const seen = new Set();
  for (const item of [].concat(input || [])) {
    const raw = typeof item === 'string' ? item : item?.url;
    if (typeof raw !== 'string' || !raw.trim() || raw.length > 2500) continue;
    try {
      const url = new URL(raw, base);
      if (url.protocol !== 'https:' || url.username || url.password || url.port ||
          !/^(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z][a-z\d-]*$/i.test(url.hostname) ||
          /\.(?:local|localhost|internal)$/i.test(url.hostname)) continue;
      if (deelbaar && [...url.searchParams.keys()].some(key =>
        /token|session|password|secret|(?:^|[-_])auth|(?:^|[-_])sig(?:nature)?$|credential|^key-pair-id$|^policy$|^expires$/i.test(key)
      )) continue;
      url.hash = '';
      for (const key of [...url.searchParams.keys()]) {
        if (/^utm_|^referrer$/i.test(key)) url.searchParams.delete(key);
      }
      const media = url.hostname === 'i.guim.co.uk' && url.pathname.match(/^\/img\/media\/[a-f\d]{24,}/i);
      const identity = new URLSearchParams(url.search);
      for (const key of [...identity.keys()]) {
        if (/^(?:w|h|width|height|quality|q|dpr|fmt|format|fit|crop|auto)$/i.test(key)) identity.delete(key);
      }
      identity.sort();
      const id = url.origin + (media ? media[0] : url.pathname + '?' + identity);
      if (seen.has(id)) continue;
      seen.add(id);
      fotos.push({
        url: url.href,
        alt: typeof item?.alt === 'string' ? item.alt.trim().slice(0,300) : '',
        bijschrift: typeof item?.bijschrift === 'string' ? item.bijschrift.trim().slice(0,400) : ''
      });
      if (fotos.length === 32) break;
    } catch {}
  }
  return fotos;
}
