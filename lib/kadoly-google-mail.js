// Verifieert een door de bezoeker gekozen Google-account op de server.
// cids: de Google-clients die voor deze aanmelding gelden (standaard die van We Are Many/Kadoly).
export async function googleMail(cred, cids) {
  const ok = (Array.isArray(cids) ? cids : [process.env.WAM_GOOGLE_CLIENT_ID]).filter(Boolean); if (!ok.length || !cred) return null; let j = null;
  try { const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(String(cred).slice(0, 4000)), { signal: AbortSignal.timeout(8000) }); j = r.ok ? await r.json() : null; } catch (e) {}
  if (!j || !ok.includes(j.aud) || !/^(https:\/\/)?accounts\.google\.com$/.test(String(j.iss || '')) || String(j.email_verified) !== 'true' || Number(j.exp) * 1000 < Date.now()) return null;
  const m = String(j.email || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m) ? m : null;
}
