// Only explicit, unambiguous delivery places qualify for the local supply pilot.
// Never use browser/IP/ad location as permission or a delivery address.
export function localSupplyCity(value) {
  const place = String(value || '').normalize('NFKC').toLowerCase()
    .replace(/^(?:delivered|deliver|delivery|deliveries)\s+to\s+|^in\s+/i, '')
    .replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^cambridge (?:uk|united kingdom|england|cambridgeshire (?:uk|united kingdom|england))$/.test(place)) return 'Cambridge, UK';
  if (/^ann arbor (?:mi|michigan)(?: (?:us|usa|united states))?$/.test(place)) return 'Ann Arbor, Michigan';
  return '';
}
