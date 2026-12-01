// Foto's per gidsproduct (1 dec 2026, Henkjan: "Experimenteer hier ook met fotos die het product inzetten maar het zo aantrekkelijk maken
// dat we het verkopen"). De catalogus bewaart maar één foto per product; hier halen we voor de producten in de gidsen alle foto's van de
// productpagina op kadoly.com (hoogstens 5) en bepalen per foto of het een productfoto op een egale achtergrond is ('p') of een sfeerfoto
// met het product in gebruik ('s'): rand van de foto verkleind naar 32x32, licht en egaal = productfoto. Geen AI, geen kosten.
// Opslag: kv gk:fotos = { <pid>: { t, f: [[url, 'p'|'s'], ...] } }, ververst na 14 dagen. Aangevuld in porties (fotoSync) door de
// dagelijkse indexnow-ronde en met /api/gids?op=fotosync op de beschermde host.
import sharp from 'sharp';

export const FOTO_KEY = 'gk:fotos';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const VERS = 14 * 86400000;

export async function productFotos(pid) {
  const h = await (await fetch('https://kadoly.com/product/' + encodeURIComponent(pid) + '?lang=nl', { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(12000) })).text();
  let fotos = [];
  const m = h.match(/listing:\s*(\{[\s\S]*?\})\s*,\s*\n/);
  try { fotos = (JSON.parse(m[1]).photos || []).map(f => f.src).filter(Boolean); } catch (e) {
    fotos = [...new Set((h.match(/https:\\?\/\\?\/cdn\.kadoly\.com\\?\/uploads\\?\/products[^"\s]+?\.(?:webp|jpe?g|png)/g) || []).map(x => x.replace(/\\\//g, '/')))];
  }
  return [...new Set(fotos.map(u => String(u).split('?')[0]).filter(u => /^https:\/\/cdn\.kadoly\.com\//.test(u)))].slice(0, 5);
}

// 'p' = productfoto (rand licht en egaal), 's' = sfeerfoto
export async function fotoSoort(url) {
  const r = await fetch(url, { headers: { referer: 'https://kadoly.com/', 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) return null;
  const { data, info } = await sharp(Buffer.from(await r.arrayBuffer())).resize(32, 32, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, c = info.channels, v = [];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (x > 2 && x < 29 && y > 2 && y < 29) continue; // alleen de rand van 3 pixels
    const i = (y * w + x) * c; v.push((data[i] + data[i + 1] + data[i + 2]) / 3);
  }
  const gem = v.reduce((a, b) => a + b, 0) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - gem) ** 2, 0) / v.length);
  return gem > 215 && sd < 16 ? 'p' : 's';
}

export async function fotoSync(kv, pids, n = 12) {
  let map = {}; try { map = (await kv.get(FOTO_KEY)) || {}; } catch (e) {}
  const nu = Date.now(), todo = [...new Set(pids)].filter(p => !map[p] || nu - (map[p].t || 0) > VERS).slice(0, n);
  const fout = [];
  for (let i = 0; i < todo.length; i += 4) {
    await Promise.all(todo.slice(i, i + 4).map(async pid => {
      try {
        const urls = await productFotos(pid), f = [];
        for (const u of urls) { let s = null; try { s = await fotoSoort(u); } catch (e) {} if (s) f.push([u, s]); }
        map[pid] = { t: nu, f };
      } catch (e) { fout.push(pid); map[pid] = { t: nu - VERS + 86400000, f: (map[pid] && map[pid].f) || [] }; } // na een fout morgen opnieuw
    }));
  }
  if (todo.length) await kv.set(FOTO_KEY, map);
  const open = [...new Set(pids)].filter(p => !map[p]).length;
  return { gedaan: todo.length, fout, open, totaal: Object.keys(map).length, metSfeer: Object.values(map).filter(x => (x.f || []).some(y => y[1] === 's')).length };
}

// Volgorde voor de galerij: eerste productfoto 'pk', eerste sfeerfoto 'sf' (CSS kiest per bezoeker welke voorop staat)
export function galerij(f) {
  const l = (f || []).filter(x => x && x[0]); if (l.length < 2) return null;
  const pk = l.findIndex(x => x[1] === 'p'), sf = l.findIndex(x => x[1] === 's');
  return { fotos: l.map(x => x[0]), pk, sf, beide: pk >= 0 && sf >= 0 };
}
