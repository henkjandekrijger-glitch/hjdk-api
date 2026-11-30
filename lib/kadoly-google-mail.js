// Verifieert een door de bezoeker gekozen Google-account op de server.
export async function googleMail(cred) {
  const cid = process.env.WAM_GOOGLE_CLIENT_ID; if (!cid || !cred) return null; let j = null;
  try { const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(String(cred).slice(0, 4000)), { signal: AbortSignal.timeout(8000) }); j = r.ok ? await r.json() : null; } catch (e) {}
  if (!j || j.aud !== cid || !/^(https:\/\/)?accounts\.google\.com$/.test(String(j.iss || '')) || String(j.email_verified) !== 'true' || Number(j.exp) * 1000 < Date.now()) return null;
  const m = String(j.email || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m) ? m : null;
}
