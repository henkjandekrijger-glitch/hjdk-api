// Todayin opt-in per merk (OnO plan:2026-12-02:todayin-contextuele-optin, taak ohp74l, 2 dec 2026).
// Eén acceptatie- en meetoverzicht voor de zeven Todayin-edities, zonder nieuwe motor, cron of proef: leest alleen de bestaande lerende modal
// (lib/modal.js, gedeelde proef z35ssi/eyy9ld) en de todayin-aanmeldlog (mm:tilog). Surgery valt erbuiten. Adressen worden nooit getoond of tussen
// merken gedeeld: alleen tellers per merk, site, arm en bestemming. Eigen formulieren leveren serverreceipts vanaf de integratie;
// ontbrekende historische of afgesloten cohortmeting blijft onbekend.

import { CAPTURE_EDITIONS, captureStand } from './todayin-capture.js';
export const MERKEN = CAPTURE_EDITIONS.map(e=>({id:e.id,naam:e.name,link:e.url,sites:e.sites,eigenFormulier:e.sites[0].startsWith('ti-')?'Alleen de gekozen editie; vrijwillige inschrijving met bestaande bevestiging.':undefined}));
// meetketen in volgorde; velden uit lib/modal.js VELDEN. 'veld' = in het e-mailveld getikt (formulierstart), 'bevestigd' = echte lezer (klik of ja op een mail)
export const KETEN = [['n', 'beslissingen (geschikte blootstelling)'], ['toon', 'vertoond'], ['sluit', 'gesloten'], ['klik', 'CTA-klik'], ['veld', 'formulierstart'], ['aanmelding', 'opgeslagen aanvraag'], ['geverifieerd', 'servergeverifieerde e-mailtoestemming'], ['bevestigd', 'legacy bevestigd/echte lezer'], ['mailopen', 'mail geopend (aanwijzing)'], ['mailklik', 'mailklik']];
const N = v => Number(v) || 0;

async function leesTilog(kv, dagen) {
  let a = []; try { a = (await kv.raw(['LRANGE', 'mm:tilog', '0', '199'])) || []; } catch (e) {}
  const grens = Date.now() - dagen * 864e5, per = {};
  for (const x of a) { let j; try { j = JSON.parse(x); } catch (e) { continue; } if (!j || Date.parse(j.t) < grens) continue;
    const s = per[j.site] || (per[j.site] = { ok: 0, fout: 0 }); if (j.ok) s.ok++; else s.fout++; }
  return per;
}

export async function todayinOptin(kv, { dagen = 14, lees = null, stand = null, gsi = null, capture = captureStand } = {}) {
  if (!lees || !stand || !gsi) { const M = await import('./modal.js'); lees = lees || M.leesModal; stand = stand || M.modalStand; gsi = gsi || M.gsiStand; }
  const serverCapture = await capture(kv, dagen).catch(()=>[]);
  const ti = await leesTilog(kv, dagen), merken = [], gs = await gsi(kv, dagen).catch(() => ({})); // Doorgaan met Google per site (2 dec 2026)
  for (const mk of MERKEN) {
    const sites = [], tot = Object.fromEntries(KETEN.map(([k]) => [k, 0]));
    for (const site of mk.sites) {
      const m = await lees(kv, site, true);
      if (!m) { sites.push({ site, bestaat: false }); continue; }
      const st = await stand(kv, m, dagen), armen = m.alleArmenRuw || m.alleArmen || m.armen || [];
      const rij = Object.fromEntries(KETEN.map(([k]) => [k, st.reduce((s, x) => s + N(x[k]), 0)]));
      for (const [k] of KETEN) tot[k] += rij[k];
      const doelen = {}; for (const a of armen) if (a.soort === 'email' || a.soort === 'push') doelen[a.soort + ':' + (a.doel || a.project || 'eigen')] = (doelen[a.soort + ':' + (a.doel || a.project || 'eigen')] || 0) + 1;
      sites.push({ site, taal: m.taal || '', aan: !m.uit, domeinen: m.domeinen || [], ...rij, doelen, todayinAanmeld: ti[site] || null, google: gs[site] || null,
        metricFamily:m.metricFamily||'legacy',learningSince:m.learningSince||null,perArm: st.filter(x => N(x.n)).map(x => ({ id: x.id, soort: x.soort, n: N(x.n), toon: N(x.toon), sluit: N(x.sluit), klik: N(x.klik), veld: N(x.veld), aanmelding: N(x.aanmelding), bevestigd: N(x.bevestigd),geverifieerd:N(x.geverifieerd) })) });
    }
    const receipt = serverCapture.find(c=>c.edition===mk.id)||null, ontbreekt = [];
    if(!receipt?.available)ontbreekt.push('Geen serverreceipts in dit meetvenster; historische opt-ins/bevestiging zijn onbekend, geen nulclaim.');
    if (!mk.sites.length) ontbreekt.push('Aanmelden loopt via het eigen formulier van todayin.email (todayin-repo, q18wxj): geen vertoning, sluiten, formulierstart of opt-in per editie in Mailmind. Herstel: formulier stuurt editie + bron mee en meldt opt-in/bevestiging aan Mailmind (zelfde gedeelde modalproef, geen tweede motor).');
    else {
      if (sites.some(s => s.bestaat === false)) ontbreekt.push('Modal ontbreekt voor ' + sites.filter(s => s.bestaat === false).map(s => s.site).join(', ') + '.');
      if (sites.some(s => s.aan === false)) ontbreekt.push('Modal staat uit op ' + sites.filter(s => s.aan === false).map(s => s.site).join(', ') + '.');
      if (tot.n && !tot.toon) ontbreekt.push('Wel beslissingen, nooit vertoond: moment of script werkt niet.');
      if (tot.toon >= 30 && !tot.aanmelding) ontbreekt.push(tot.toon + ' keer vertoond, 0 geldige opt-ins: aanbod/context past niet (eerstvolgende proef in de gedeelde modalproef).');
      if (tot.aanmelding && !tot.bevestigd) ontbreekt.push('Opt-ins zonder bevestigde lezer: delivered/klik/reply per merk nog niet terug in de keten.');
    }
    ontbreekt.push('Mail delivered, bounce/stop en 24u/72u/D7 per merk: nog niet per editie gekoppeld (todayin verstuurt de editie zelf).');
    merken.push({ id: mk.id, naam: mk.naam, link: mk.link, meetbaar: sites.some(s=>s.bestaat!==false), serverCapture: receipt, eigenFormulier: mk.eigenFormulier || null, ...tot, sites, ontbreekt });
  }
  return { ok: true, dagen, at: new Date().toISOString(), dekking: { edities:merken.length,metModalSignalen:merken.filter(m=>m.meetbaar).length,metServerReceipts:merken.filter(m=>m.serverCapture?.available).length,volledigeGeslotenCohorts:null }, definitie: 'Per editie en locale: dezelfde geschikte menselijke organische acquisitiecohort, expliciete toestemming, requested apart van server-verified confirmed; active voorraad en stops apart. Bestaande legacy bevestigd-signalen houden hun oude definitie en zijn geen uniforme double opt-in. Ontbrekende dekking is onbekend.', keten: KETEN.map(([k, l]) => ({ k, l })), merken,
    regels: 'Geen verplichte modal, geen adressen tussen merken, geen extra mail buiten bestaande toestemming; testdata/bots worden al vóór opname geweigerd (honingpot, te snel, botzone, geen MX). Eén factor per proef in de gedeelde modalproef z35ssi/eyy9ld.' };
}

export function todayinOptinTekst(r) {
  const L = ['Todayin opt-in per merk, ' + r.dagen + ' dagen (bron: gedeelde lerende modal + todayin-aanmeldlog; geen adressen):'];
  for (const m of r.merken) {
    L.push('', m.naam + ' (' + m.link + ')' + (m.meetbaar ? '' : ': NIET APART MEETBAAR in Mailmind'));
    if (m.meetbaar) {
      L.push('  keten: ' + r.keten.map(({ k, l }) => l + ' ' + m[k]).join(' → '));
      for (const s of m.sites) L.push('  ' + s.site + (s.bestaat === false ? ': bestaat niet' : (s.aan ? '' : ' (uit)') + ': ' + s.n + ' beslissingen, ' + s.toon + ' vertoond, ' + s.sluit + ' gesloten, ' + s.klik + ' klik, ' + s.veld + ' formulierstart, ' + s.aanmelding + ' opt-in, ' + s.bevestigd + ' bevestigd; bestemming ' + (Object.keys(s.doelen).join(', ') || 'geen e-mailaanbod') + (s.todayinAanmeld ? '; naar todayin ok ' + s.todayinAanmeld.ok + ', fout ' + s.todayinAanmeld.fout : '') + '; met Google ' + ((s.google && s.google.ok) || 0) + ' aangemeld' + (s.google && s.google.fout ? ', ' + s.google.fout + ' mislukt' : '')));
    } else L.push('  eigen formulier op de editiepagina: "' + m.eigenFormulier + '"');
    if(m.serverCapture?.available)L.push('  Servergeverifieerde cohorts: '+m.serverCapture.cohorts.map(c=>c.day+': '+c.requested+' aangevraagd, '+c.confirmed+' bevestigd, '+c.stopped+' gestopt').join('; '));
    for (const o of m.ontbreekt) L.push('  ontbreekt: ' + o);
  }
  L.push('', r.regels); return L.join('\n');
}
