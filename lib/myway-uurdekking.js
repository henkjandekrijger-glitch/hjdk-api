// First production deployment of lokaleStap: dpl_3gzQUUurLChdHhJyYM2NpwJxPJLn.
// Deployment READY time is the earliest coverage boundary, not proof of human reach.
export const LOKALE_MEETSTART = '2026-11-30T14:02:25.927Z';
const stappen = ['zichtbaar','gestart','vervolg'];
export function lokaleUurDekking(hour, counts) {
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}$/.test(hour))throw Error('Ongeldig UTC-uur');
  const start=Date.parse(hour+':00:00.000Z'), einde=start+3600000, meetstart=Date.parse(LOKALE_MEETSTART);
  if(!Number.isFinite(start) || new Date(start).toISOString().slice(0,13)!==hour)throw Error('Ongeldig UTC-uur');
  const basis={gevraagdVan:new Date(start).toISOString(),gevraagdTot:new Date(einde).toISOString(),meetstart:LOKALE_MEETSTART,
    eenheid:'gemeten gebeurtenissen; geen unieke mensen of bevestigde contacten'};
  const leeg=Object.fromEntries(stappen.map(k=>[k,null]));
  if(einde<=meetstart)return {...basis,dekking:'onbekend',van:null,tot:null,reden:'Dit uur ligt vóór publicatie van de meting.',...leeg};
  const waarden=Object.fromEntries(stappen.map(k=>[k,counts['local:'+k] ?? 0]));
  if(Object.values(waarden).some(v=>!Number.isSafeInteger(v)||v<0))return {...basis,dekking:'onbekend',van:null,tot:null,reden:'Ongeldige gebeurtenisteller.',...leeg};
  return {...basis,dekking:start<meetstart?'onvolledig':'volledig',van:new Date(Math.max(start,meetstart)).toISOString(),tot:basis.gevraagdTot,...waarden};
}
export function lokaleUurTekst(meting) {
  if(meting.dekking==='onbekend')return 'Lokale betaalde route: onbekend voor dit uur. '+meting.reden+' Meting live vanaf '+meting.meetstart+'.';
  const cijfers=stappen.map(k=>k+' '+meting[k]).join(', ');
  return 'Lokale betaalde route, gemeten gebeurtenissen van '+meting.van+' tot '+meting.tot+
    (meting.dekking==='onvolledig'?' (onvolledig uur)':' (volledig meetvenster)')+': '+cijfers+'. Dit zijn geen unieke mensen of contacten.';
}
