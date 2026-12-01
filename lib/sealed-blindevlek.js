// Blinde-vlekvraag in de MyWay-intake (taak gsob1g, Henkjan 28 nov 2026: "studeer hier diep op met research zodat die chat mij echt
// ook verder helpt en leert"). Onderzoek 1 dec 2026 (bronnen in lib/sealed-helper.js BRONNEN):
// - Triage (Manchester Triage System): specifieke discriminatoren voorspellen beter dan het algemene schema "unwell adult".
// - Juridische intake (ABA): eerst de afvallers (belangenconflict, termijn, past het bij het kantoor), pas daarna de details.
// - Requirements engineering (Sutcliffe & Sawyer 2013): onbekende onbekenden en stilzwijgende kennis komen niet uit gewone vragen;
//   een concreet scenario of prototype helpt ze boven water te krijgen.
// Toepassing: zegt de AI vóór het maximum aantal vragen dat de kaart klaar is, dan vraagt arm b één keer welke voorwaarde een partij
// meteen zou laten afvallen (de bezoeker kent zo'n eis vaak zelf, maar noemt hem niet). Arm a (controle) toont meteen het concept.
// Meting: Clickmind-proef 'gwintake' (lib/proef.js) met blootstelling op precies dat beslismoment, voor beide armen gelijk.
// De vraag zelf telt ook per vraag/tip mee via vraagSpoor/telVraag (veld blinde-vlek). Proefgesprekken (?proef=1) tellen nergens mee;
// daar kiest ?blindevlek=a|b de arm.
export const PROEF_SITE = 'gwintake';
export const VELD = 'blinde-vlek';

const VRAAG = {
  nl: ['Is er iets waardoor een partij meteen afvalt?', ['Een harde deadline', 'Een maximumbudget', 'Vereiste ervaring of keurmerk', 'Het moet op een vaste plek', 'Nee, dit is alles'],
    'Zo krijg je geen reacties die toch niet passen.'],
  en: ['Is there anything that would rule a party out straight away?', ['A hard deadline', 'A maximum budget', 'Required experience or certification', 'It must be at a fixed place', 'No, that is everything'],
    'This keeps replies that would not fit anyway away from you.'],
  de: ['Gibt es etwas, wodurch eine Partei sofort ausscheidet?', ['Eine feste Frist', 'Ein Höchstbudget', 'Nötige Erfahrung oder Zertifikat', 'Es muss an einem festen Ort sein', 'Nein, das ist alles'],
    'So bekommen Sie keine Antworten, die ohnehin nicht passen.'],
};
export function blindeVlekVraag(taal) {
  const [vraag, pills, waarom] = VRAAG[taal] || VRAAG.nl;
  return { vraag, pills, waarom, veld: VELD, sleutel: VELD, meer: false, klaar: false, zeg: '', blindeVlek: true };
}
export const isNee = (zei, taal) => {
  const n = String(zei || '').trim().toLowerCase();
  return n === (VRAAG[taal] || VRAAG.nl)[1][4].toLowerCase() || /^(nee|no|nein|niets|nothing|nichts|geen|none|keine)[.!]?$/.test(n);
};
// De categoriepill alleen is nog geen voorwaarde: dan vraagt de AI in de volgende beurt het ene ontbrekende detail.
export const isCategorie = (zei, taal) => (VRAAG[taal] || VRAAG.nl)[1].slice(0, 4).map(x => x.toLowerCase()).includes(String(zei || '').trim().toLowerCase());
export const AI_HINT = 'De bezoeker antwoordde op de vraag welke voorwaarde een partij meteen laat afvallen. Leg een concrete afvaller vast als feit met letterlijk citaat in de passende groep (termijn, budget, eisen of regio) en zet hem in kaart.mits. Noemde de bezoeker alleen de soort (bijvoorbeeld een harde deadline), vraag dan alleen het ene ontbrekende detail (de datum, het bedrag, het keurmerk of de plek). Daarna klaar.';

// Waarde per sessie (verste stap): concept getoond 2, kaart bevestigd 6, bewaard 10, uitgezet 20, passende match (menselijk oordeel) 40.
// Een match telt pas na menselijke beoordeling en staat apart in gw:q:* (match_bevestigd); geen winnaar onder 300 per arm.
export const PROEF = {
  // aan staat in de code uit, zodat tests met een nep-KV nooit loten; live aangezet in KV met
  // /api/mm?op=proefzet&site=gwintake&aan=1 (beschermde host). Uit: &aan=0.
  aan: false, ronde: 1, sinds: '2026-12-01', host: 'sealedintent.com',
  // passend/nietpassend: matchbeoordeling van Henkjan in het helperscherm (taak yd5d5f). Niet passend weegt 0 (de waarde is de verste stap
  // en kan niet dalen) maar telt per arm als stap, zodat de proef ziet of de afvallervraag minder niet-passende kaarten geeft.
  waarde: { concept: 2, bevestigd: 6, bewaard: 10, uitgezet: 20, passend: 40, nietpassend: 0 },
  factoren: [{ id: 'blindevlek', pagina: 'start', wat: 'Afvallervraag vóór het concept (triage, onbekende onbekenden)', varianten: [
    { id: 'a', naam: 'Controle: concept zodra de AI klaar is' },
    { id: 'b', naam: 'Eerst één vraag: waardoor valt een partij meteen af? (deadline, budget, keurmerk, plek, nee)' }] }],
};

let api = null;
// Tests zetten hier een vaste of lege proef-API, zodat de uitkomst niet van de echte Clickmind-loting afhangt.
export function zetProefApi(x) { api = x; }
async function proefApi() {
  if (api) return api;
  try { api = await import('./proef.js'); } catch { api = {}; }
  return api;
}
const ctxVan = req => { const ua = String(req?.headers?.['user-agent'] || ''); return /iphone|ipad/i.test(ua) ? 'i' : /android/i.test(ua) ? 'a' : 'd'; };

// Kiest de arm op het beslismoment en telt de blootstelling. Geeft 'a' of 'b'.
export async function kiesArm(kv, s, c, req, inj) {
  if (s.bv) return s.bv.arm;
  if (s.proef) { s.bv = { arm: c?.intakeArm === 'b' ? 'b' : 'a', proef: true }; return s.bv.arm; }
  const p = inj || await proefApi();
  try {
    const b = p.proefBeslis ? await p.proefBeslis(kv, { site: PROEF_SITE, ctx: ctxVan(req) }) : null;
    if (b?.ok && b.aan && b.v?.blindevlek) {
      s.bv = { arm: b.v.blindevlek, pf: { pid: b.pid, d: b.d, r: b.r, c: ctxVan(req) } };
      await p.proefEv(kv, { site: PROEF_SITE, ...s.bv.pf, e: 'zie', v: { blindevlek: s.bv.arm } });
      return s.bv.arm;
    }
  } catch {}
  s.bv = { arm: 'a', uit: true }; return 'a';
}
export async function bvEv(kv, s, e, inj) {
  if (!s?.bv?.pf || s.proef) return;
  const p = inj || await proefApi();
  try { if (p.proefEv) await p.proefEv(kv, { site: PROEF_SITE, ...s.bv.pf, e }); } catch {}
}
