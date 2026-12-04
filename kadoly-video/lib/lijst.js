// Wachtrij van gemaakte video's in Vercel Blob (kadoly/lijst.json)
import { get, put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
export const LIJST = 'kadoly/lijst.json';
export const BLOB_HOST = 'ga3huwvh2mwrwypu.public.blob.vercel-storage.com';
export async function leesLijstStand() {
  // SDK 2.8 past useCache:false alleen toe op private stores; publieke URL expliciet verversen.
  const b = await get('https://' + BLOB_HOST + '/' + LIJST + '?t=' + randomUUID(), { access: 'public' });
  if (!b) return { lijst: [], etag: null };
  if (b.statusCode !== 200 || !b.stream || !b.blob.etag) throw new Error('Wachtrij niet betrouwbaar leesbaar');
  const lijst = await new Response(b.stream).json();
  if (!Array.isArray(lijst)) throw new Error('Wachtrij is geen lijst');
  return { lijst, etag: b.blob.etag };
}
export async function leesLijst() { return (await leesLijstStand()).lijst; }
export async function bewaarLijst(lijst, etag) {
  return put(LIJST, JSON.stringify(lijst.slice(-200), null, 1), { access: 'public', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: !!etag, ...(etag ? { ifMatch: etag } : {}), cacheControlMaxAge: 60 });
}
