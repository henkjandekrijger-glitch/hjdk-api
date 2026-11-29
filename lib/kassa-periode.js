// Kassalek gebruikt UTC-dagtellers inclusief vandaag. Selecteer orders uit exact hetzelfde venster op aanmaaktijd.
export function kassaPeriode(orders, dagen, nu = Date.now()) {
  if (!Number.isFinite(nu)) throw Error('ongeldig meetmoment');
  const n = Math.max(1, Math.min(60, Math.floor(Number(dagen) || 28)));
  const start = Date.parse(new Date(nu).toISOString().slice(0, 10) + 'T00:00:00Z') - (n - 1) * 864e5;
  const bron = Array.isArray(orders) ? orders : [];
  let onbekendeDatum = 0, buitenPeriode = 0;
  const geselecteerd = bron.filter(o => {
    const at = typeof o?.created_at === 'string' && o.created_at.trim() ? Date.parse(o.created_at) : NaN;
    if (!Number.isFinite(at)) { onbekendeDatum++; return false; }
    if (at < start || at > nu) { buitenPeriode++; return false; }
    return true;
  });
  return { orders: geselecteerd, periode: { van: new Date(start).toISOString(), tot: new Date(nu).toISOString(), tijdzone: 'UTC', basis: 'created_at', huidigeDagOpen: true },
    selectie: { feedTotaal: bron.length, binnenPeriode: geselecteerd.length, buitenPeriode, onbekendeDatum, afgekapt: geselecteerd.length > 200 } };
}
