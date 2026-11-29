// Reuse the two existing closed half-hour records in the central hourly round.
export async function metHalfuurhistorie(kv, record) {
  const vorige = new Date(Date.parse(record.periode + ':00Z') - 1800000).toISOString().slice(0, 16);
  const waarneming = await kv.get('gw:myway:half:' + vorige);
  return { ...record, halfuren: [{ periode: vorige, waarneming: waarneming || null }, { periode: record.periode, waarneming: record }],
    dekking: waarneming ? 'beide-halfuren' : 'vorig-halfuur-onbekend',
    meetuitleg: 'Gescheiden gesloten halfuren; ontbrekend is onbekend. Stappen zijn verschillen in eventtellers, geen bewezen unieke personen of ontvangerreacties. Geen campagne-attributie zonder koppeling.' };
}
