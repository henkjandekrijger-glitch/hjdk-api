// Clickmind: uitkomsten van eigen bestemmingen die niet via /go of /w lopen (Henkjan 15 okt 2026: "zorg dat Clickmind de
// todayin-data ook heeft"). Todayin-advertenties gaan rechtstreeks naar todayin.email, dus er is geen klik-id (mmc) en
// /api/mm/uitkomst kan ze niet koppelen. Daarom haalt de leerronde elk uur todayins tellers per zone op:
//   GET https://todayin.email/api/ti?cmdata=1&dagen=7  (openbaar, alleen netwerk-, campagne- en zonenummers met aantallen)
// en zet ze per dag in mm:zx:<dag> (velden net|zone|actie en net|zone|aanmelding, zelfde vorm als mm:zu) en mm:cx:<dag>
// (net|camp|soort, zelfde vorm als mm:cu). Todayin is de bron: elke ronde vervangt de dag in zijn geheel, dus nooit dubbel.
// k (onderwerp gekozen) = actie, s (nieuwe aanmelding) = aanmelding. Bezoeken en mensen meet Clickmind al zelf met cm.js op
// todayin, die tellen hier niet mee. Daarnaast mm:zxl:<dag> (net|zone|v en net|zone|m) voor "veel mensen, nul keuze".
const N = x => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
// 24 okt (Henkjan: "Zet clickmind in om te voeden en bots te voorkomen"): ook de spellen (praisy.me, Quiz/Dagvraag/Praisy) leveren
// uitkomsten per zone in dezelfde vorm (k = echt eerste antwoord, s = gedeeld). Alle bronnen samen per dag geschreven, dus nooit elkaar wissen.
// Henkjan 24 okt: "Neem click mind mee zodat geen bots en dat leert": de spellen sturen ook nt/wd (eerste antwoord zonder aanraking of met
// webdriver) mee; die komen als net|zone|bot in mm:zxl:<dag> en lib/leer.js zet zones met vooral bot-antwoorden op het blokvoorstel.
const BRONNEN = [
  { naam: 'todayin', url: () => (process.env.TODAYIN_URL || 'https://todayin.email') + '/api/ti?cmdata=1&dagen=7' },
  { naam: 'spel', url: () => (process.env.SPEL_URL || 'https://praisy.me') + '/k?cmdata=1&dagen=7' },
  // 29 okt (Henkjan: "sla op in clickmind als relevante data voor next campaigns"): bzz.today meningen, k = keuze gemaakt, s = mening met
  // e-mail. Daarnaast per advertentie wat erin zat (vraag, emo, beeldstijl met of zonder logo, titel, tekst, knop) en wat het deed
  // (landing, keuze, mening per bezoek); bewaard in mm:adv:bzz (laatste stand) en mm:adv:bzz:<dag> (60 dagen) voor volgende campagnes.
  { naam: 'bzz', url: () => (process.env.BZZ_URL || 'https://bzz.today') + '/api/mening?cmdata=1&dagen=7' },
  // 31 okt (Henkjan: "gebruik clickmind voor lerend bot filter"): todayin Curaçao (todayin.email draait nu via bzz /api/cw).
  // v = advertentielanding geladen (server, ook bots), j = script draaide, m = mens, k = antwoord/vraag/deel, s = nieuw adres of push,
  // wd = webdriver (telt als bot in mm:zxl). De pagina laadt cm.js met data-net/zone/campaign/subid, dus ook de mensmeter oordeelt per zone.
  { naam: 'todayin-cw', url: () => (process.env.BZZ_URL || 'https://bzz.today') + '/api/cw?cmdata=1&dagen=7' },
];
const NET = /^(propeller|mondiad|richads|mgid)$/, ID = /^\d{1,12}$/, DAG = /^\d{4}-\d{2}-\d{2}$/;

export async function externUitkomsten(kv, { schrijf = true } = {}) {
  const uit = [], perDag = {};
  for (const b of BRONNEN) {
    try {
      const r = await fetch(b.url(), { headers: { 'user-agent': 'clickmind-leerronde' }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) { uit.push({ bron: b.naam, ok: false, fout: 'http ' + r.status }); continue; }
      const j = await r.json(); let rijen = 0, acties = 0, aanmeldingen = 0;
      for (const d of (j && j.dagen) || []) {
        if (!DAG.test(String(d.dag || ''))) continue;
        const pd = perDag[d.dag] || (perDag[d.dag] = { zx: {}, cx: {}, zl: {} }), zx = pd.zx, cx = pd.cx, zl = pd.zl;
        for (const x of d.rijen || []) {
          const net = String(x.net || '').toLowerCase(), zone = String(x.zone || ''), camp = String(x.camp || '');
          if (!NET.test(net) || !ID.test(zone)) continue; rijen++;
          const k = N(x.k), s = N(x.s); acties += k; aanmeldingen += s;
          if (k) zx[net + '|' + zone + '|actie'] = N(zx[net + '|' + zone + '|actie']) + k;
          if (s) zx[net + '|' + zone + '|aanmelding'] = N(zx[net + '|' + zone + '|aanmelding']) + s;
          // 6 nov 2026: o = lezer (eerste geopende mail van een adres uit deze zone, todayin Curaçao); telt als uitkomst, zodat Clickmind zones met lezers beschermt en zoekt
          if (N(x.o)) zx[net + '|' + zone + '|lezer'] = N(zx[net + '|' + zone + '|lezer']) + N(x.o);
          if (ID.test(camp)) { if (k) cx[net + '|' + camp + '|actie'] = N(cx[net + '|' + camp + '|actie']) + k; if (s) cx[net + '|' + camp + '|aanmelding'] = N(cx[net + '|' + camp + '|aanmelding']) + s; if (N(x.v)) cx[net + '|' + camp + '|v'] = N(cx[net + '|' + camp + '|v']) + N(x.v); if (N(x.m)) cx[net + '|' + camp + '|m'] = N(cx[net + '|' + camp + '|m']) + N(x.m); }
          zl[net + '|' + zone + '|v'] = N(zl[net + '|' + zone + '|v']) + N(x.v); zl[net + '|' + zone + '|m'] = N(zl[net + '|' + zone + '|m']) + N(x.m);
          // 24 okt: botsignaal van de spellen (eerste antwoord zonder aanraking of met webdriver); k is daar al zonder deze bot-antwoorden
          if (N(x.nt) + N(x.wd)) zl[net + '|' + zone + '|bot'] = N(zl[net + '|' + zone + '|bot']) + N(x.nt) + N(x.wd);
        }
      }
      if (schrijf && Array.isArray(j && j.advertenties) && j.advertenties.length) { try { const v = JSON.stringify({ t: new Date().toISOString(), advertenties: j.advertenties.slice(0, 300) }); await kv.raw(['SET', 'mm:adv:' + b.naam, v]); await kv.raw(['SET', 'mm:adv:' + b.naam + ':' + new Date().toISOString().slice(0, 10), v, 'EX', 60 * 86400]); } catch (e) { /* advertentieles mist deze ronde */ } }
      uit.push({ bron: b.naam, ok: true, rijen, acties, aanmeldingen });
    } catch (e) { uit.push({ bron: b.naam, ok: false, fout: String(e && e.message || e).slice(0, 120) }); }
  }
  // Een dag alleen vervangen als alle bronnen hem leverden (anders zou een haperende bron de cijfers van de andere wissen).
  if (schrijf && uit.every((x) => x.ok)) {
    for (const [dag, pd] of Object.entries(perDag)) {
      for (const [sl, h] of [['mm:zx:', pd.zx], ['mm:cx:', pd.cx], ['mm:zxl:', pd.zl]]) {
        const key = sl + dag, paar = Object.entries(h).flat();
        await kv.raw(['DEL', key]);
        for (let i = 0; i < paar.length; i += 400) await kv.raw(['HSET', key, ...paar.slice(i, i + 400)]);
        if (paar.length) await kv.raw(['EXPIRE', key, 60 * 86400]);
      }
    }
  }
  uit.push(await youandaiUitkomsten(kv, { schrijf }));
  return uit;
}

// You and AI (Clickmind dagronde 2 dec 2026): de campagnes TODAYIN AI landen via de wissels yai-start-* op youandai.now, en youandai stuurt
// zijn postback bij een bevestigde abonnee alleen naar PropellerAds, niet naar Clickmind. Daardoor stonden die lijnen in de doelketen op
// 0 uitkomsten (wissel yai-start-en: 3.273 kliks, aanmelding 0) terwijl youandai op 27 en 28 nov 13 bevestigde abonnees van campagne
// 12200619/12203298 telde. youandai.now/api/ai?op=stand geeft per UTC-dag bevestigd per campagne en per bron; die zetten we absoluut
// (per dag vervangen, nooit optellen) in mm:cy:<dag> als net|camp|aanmelding. lib/eigenwacht.js leest het naast mm:cu en mm:cx en
// neemt het hoogste, zodat een latere eigen koppeling nooit dubbel telt. Alleen een dag met precies één betaald netwerk wordt per campagne
// toegewezen; anders blijft de dag leeg en staat de reden in het resultaat.
export function youandaiRijen(stand) {
  const uit = {}, overgeslagen = [];
  for (const d of (stand && stand.days) || []) {
    if (!DAG.test(String(d.day || ''))) continue;
    const camps = Object.entries(d.campaign || {}).filter(([c, n]) => ID.test(String(c)) && N(n) > 0);
    if (!camps.length) continue;
    const netten = Object.keys(d.source || {}).filter(k => NET.test(k));
    if (netten.length !== 1) { overgeslagen.push(d.day); continue; }
    const h = uit[d.day] = {};
    for (const [c, n] of camps) h[netten[0] + '|' + c + '|aanmelding'] = N(n);
  }
  return { perDag: uit, overgeslagen };
}
export async function youandaiUitkomsten(kv, { schrijf = true } = {}, fetcher = fetch) {
  try {
    const r = await fetcher((process.env.YAI_URL || 'https://youandai.now') + '/api/ai?op=stand', { headers: { 'user-agent': 'clickmind-leerronde' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return { bron: 'youandai', ok: false, fout: 'http ' + r.status };
    const { perDag, overgeslagen } = youandaiRijen(await r.json());
    let aanmeldingen = 0;
    for (const [dag, h] of Object.entries(perDag)) {
      aanmeldingen += Object.values(h).reduce((a, b) => a + b, 0);
      if (schrijf) { const key = 'mm:cy:' + dag; await kv.raw(['DEL', key]); await kv.raw(['HSET', key, ...Object.entries(h).flat()]); await kv.raw(['EXPIRE', key, 60 * 86400]); }
    }
    return { bron: 'youandai', ok: true, dagen: Object.keys(perDag).length, aanmeldingen, acties: 0, overgeslagen };
  } catch (e) { return { bron: 'youandai', ok: false, fout: String(e && e.message || e).slice(0, 120) }; }
}
