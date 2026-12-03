// Pinterest-catalogus voor kadolyshop (3 dec 2026, taak f87ffj / OnO h3t8th): alleen leverbaar en vóór kerst in huis, de ~300 producten met
// de meeste marge (minimaal EUR 3, zelfde rekenwijze als ttFeedCsv: btw, inkoop, verzending naar de leverancier, betaalkosten). Prijs = wat de klant betaalt.
// Staat op go.kadoly.com (niet achter de firewall van kadoly.com): /api/shop/pinfeed.csv (fn/shop.js op=pinfeed). Links via Clickmind (go.kadoly.com/shop)
// met utm_medium=catalogus en utm_content=productcode. custom_label_0 = op-tijd-voor-kerst (productgroep 1), custom_label_1 = onder-25 (productgroep 2).
export function pinFeedCsv(items, kaart, opt = {}) {
  const max = opt.max || 300, minMarge = opt.minMarge == null ? 3 : opt.minMarge, maxDagen = opt.maxDagen || 10; // bezorgtijd in werkdagen: 3 dec + 10 werkdagen = 17 dec, ruim voor 23 dec
  const q = v => { const s = String(v == null ? '' : v).replace(/<[^>]+>/g, ' ').replace(/[–—]/g, ',').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim(); return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const pk = pid => String(pid).toLowerCase().replace(/[^a-z0-9]/g, '');
  const tel = { totaal: 0, leverbaar: 0, bezorgOk: 0, margeOk: 0, geplaatst: 0 };
  const kand = [];
  for (const it of items || []) {
    const p = Number(it.p) || 0; if (!(p > 0) || !it.img || !it.t || !it.id) continue; tel.totaal++;
    if (it.vr === false) continue; tel.leverbaar++;
    const lt = Number(it.lt); if (!(lt > 0) || lt > maxDagen) continue; tel.bezorgOk++;
    const k = kaart[it.id]; if (!k || k.c == null) continue;
    const vk = it.fs ? 0 : Number(it.vk) || 0, T = p + vk, z = Number(k.z) > 0 ? Number(k.z) : vk / 1.21;
    const m = T / 1.21 - Number(k.c) - z - (0.029 * T + 0.30); if (!(m >= minMarge)) continue; tel.margeOk++;
    kand.push({ it, T, m });
  }
  kand.sort((a, b) => b.m - a.m);
  const kop = ['id', 'title', 'description', 'link', 'image_link', 'price', 'availability', 'condition', 'brand', 'product_type', 'custom_label_0', 'custom_label_1'];
  const rijen = [kop.join(',')];
  for (const { it, T } of kand.slice(0, max)) {
    const besch = it.t + (it.b ? '. Van ' + it.b + '.' : '.') + ' Binnen ' + it.lt + ' werkdagen in huis. Prijs inclusief verzending.';
    const link = 'https://go.kadoly.com/shop?p=' + encodeURIComponent(it.id) + '&utm_source=pinterest&utm_medium=catalogus&utm_campaign=catalogus&utm_content=' + pk(it.id) + '&arm=d&lang=nl';
    rijen.push([it.id, String(it.t).slice(0, 100), besch.slice(0, 500), link, 'https://go.kadoly.com/api/shop/beeld/' + encodeURIComponent(it.id) + '/sq.jpg', T.toFixed(2) + ' EUR', 'in stock', 'new', it.b || 'Kadoly', [it.c, it.s].filter(Boolean).join(' > '), 'op-tijd-voor-kerst', T < 25 ? 'onder-25' : ''].map(q).join(',')); tel.geplaatst++;
  }
  return { csv: rijen.join('\n') + '\n', tel };
}
