// Bedrijfspagina's op vragen (Henkjan 2 dec 2026, taak epx44y): elke bedrijfspagina krijgt de 3 vragen van zijn soort (1 set per soort, UX.faqSleutels),
// per vraag een kort antwoord met bron en wat DEZE zaak erin doet. Zonder bron geen antwoord: een vraag zonder antwoord uit de gegevens van de zaak
// blijft weg (nooit "niet gevonden"). De chat-pills (MyWay) starten bij dezelfde vragen met hetzelfde antwoord.
// Demand Radar (gaps 2 dec 2026) bevat geen Curaçao-bedrijfsvragen (alleen NL/US/DE-koopvragen), dus de vragen komen uit de bestaande groepen
// (FAQ in curux.js); komen er echte vragen per soort, zet ze dan in data/cur/vragen-soort.json ({ "<groep>": { "<sleutel>": { "<taal>": "vraag" } } }).
// Achter een previewvlag: ?v=vragen, of live voor de top 50 in data/cur/vragen-top50.json zodra VRAGEN_LIVE true is (alleen op Henkjans ja).
import * as UX from './curux.js';
import top50 from '../data/cur/vragen-top50.json' with { type: 'json' };

export const VRAGEN_LIVE = false; // Henkjan 2 dec 2026: eerst preview; live pas na zijn ja (dan true)
export const TOP50 = new Set((top50.paginas || []).map(p => p.cs + '/' + p.slug));
export const metVragen = (q, cs, slug) => (q && q.get && q.get('v') === 'vragen') || (VRAGEN_LIVE && TOP50.has(cs + '/' + slug));

const L = {
  nl: { bron: 'Bron', omschr: 'omschrijving van de zaak', prijs: 'prijsvermelding van de zaak', strand: 'onze bedrijvengids, hemelsbreed', afst: 'locatie op Google Maps, hemelsbreed', google: 'Google-reviews', buurt: 'onze bedrijvengids, hemelsbreed', stand: 'Dichtstbijzijnde strand: ', stad: 'Willemstad (Punda): ', vlieg: 'Vliegveld Hato: ', kop: n => 'Vragen over ' + n },
  en: { bron: 'Source', omschr: "the business's own description", prijs: "the business's price listing", strand: 'our business guide, as the crow flies', afst: 'location on Google Maps, as the crow flies', google: 'Google reviews', buurt: 'our business guide, as the crow flies', stand: 'Closest beach: ', stad: 'Willemstad (Punda): ', vlieg: 'Hato airport: ', kop: n => 'Questions about ' + n },
  de: { bron: 'Quelle', omschr: 'Beschreibung des Unternehmens', prijs: 'Preisangabe des Unternehmens', strand: 'unser Firmenverzeichnis, Luftlinie', afst: 'Standort auf Google Maps, Luftlinie', google: 'Google-Bewertungen', buurt: 'unser Firmenverzeichnis, Luftlinie', stand: 'Nächster Strand: ', stad: 'Willemstad (Punda): ', vlieg: 'Flughafen Hato: ', kop: n => 'Fragen zu ' + n },
  es: { bron: 'Fuente', omschr: 'descripción del propio negocio', prijs: 'precio indicado por el negocio', strand: 'nuestra guía de negocios, en línea recta', afst: 'ubicación en Google Maps, en línea recta', google: 'reseñas de Google', buurt: 'nuestra guía de negocios, en línea recta', stand: 'Playa más cercana: ', stad: 'Willemstad (Punda): ', vlieg: 'Aeropuerto Hato: ', kop: n => 'Preguntas sobre ' + n },
  pt: { bron: 'Fonte', omschr: 'descrição do próprio negócio', prijs: 'preço informado pelo negócio', strand: 'nosso guia de negócios, em linha reta', afst: 'localização no Google Maps, em linha reta', google: 'avaliações do Google', buurt: 'nosso guia de negócios, em linha reta', stand: 'Praia mais próxima: ', stad: 'Willemstad (Punda): ', vlieg: 'Aeroporto Hato: ', kop: n => 'Perguntas sobre ' + n },
};

const zinnen = t => String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+(\s|$)/g) || [];
const kort = (s, n = 230) => { s = s.trim(); return s.length > n ? s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:\s]+$/, '') + '…' : s; };

// d: { m, cs, x, omschr, omschrOk (omschrijving staat in de taal van de pagina), strand [{y,km}], kmStad, kmVlieg, dichtbij [{y,km}], locale }
// geeft hoogstens 3 { k, v (vraag), a (antwoord), bron }; alleen vragen met antwoord en bron
export function vragenVoor(d) {
  const { m, cs, x } = d, T = L[m] || L.en, U = UX.UXT[m] || UX.UXT.en, loc = d.locale || 'en-US';
  const info = { omschr: d.omschrOk ? d.omschr : '', prijs: x.prijs, strand: d.strand, geo: d.kmStad != null, buurt: (d.dichtbij || []).length, score: x.score, aantal: x.aantal };
  const uit = [];
  for (const { k, v } of UX.faqSleutels(m, cs, x.naam, info)) {
    let a = '', bron = '';
    const zin = k && UX.HEEFT[k] && d.omschrOk ? zinnen(d.omschr).find(z => UX.HEEFT[k].test(z)) : '';
    if (zin) { a = kort(zin); bron = T.omschr; }
    else if (k === 'prijs' && x.prijs) { a = String(x.prijs); bron = T.prijs; }
    else if (k === 'aanbod' && d.omschrOk && String(d.omschr).length > 60) { a = kort(zinnen(d.omschr).slice(0, 2).join(' ') || d.omschr); bron = T.omschr; }
    else if (k === 'strand' && (d.strand || []).length) { a = T.stand + d.strand.map(o => UX.leesbaar(o.y.naam) + ' ' + UX.afstandTekst(o.km, loc)).join(', ') + '.'; bron = T.strand; }
    else if (k === 'stad' && d.kmStad != null) { a = T.stad + UX.afstandTekst(d.kmStad, loc) + '.'; bron = T.afst; }
    else if (k === 'vlieg' && d.kmVlieg != null) { a = T.vlieg + UX.afstandTekst(d.kmVlieg, loc) + '.'; bron = T.afst; }
    else if (k === 'buurt' && (d.dichtbij || []).length >= 3) { a = d.dichtbij.slice(0, 3).map(o => UX.leesbaar(o.y.naam) + ' (' + UX.afstandTekst(o.km, loc) + ')').join(', ') + '.'; bron = T.buurt; }
    else if (k === 'mening' && x.score && (x.aantal || 0) >= 5) { a = Number(x.score).toLocaleString(loc) + '★ · ' + U.google(Number(x.aantal)) + '.'; bron = T.google; }
    if (a && bron) uit.push({ k, v, a, bron });
  }
  return uit.slice(0, 3);
}

// pills van de chat (MyWay): dezelfde vragen, direct antwoord met bron
export const vragenPills = (m, lijst) => lijst.map(o => ({ q: 1, v: o.v, a: o.a + ' (' + (L[m] || L.en).bron + ': ' + o.bron + ')' }));

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const VRAGEN_CSS = '.bz-vr{margin:22px 0 0;border-top:1px solid #D5DBF3}.bz-vr h2{font-size:18px;margin:12px 0 2px}.bz-vr details{border-top:1px solid #D5DBF3}.bz-vr h2+details{border-top:0}.bz-vr summary{cursor:pointer;font-weight:700;font-size:16px;line-height:1.35;padding:10px 0;min-height:44px;box-sizing:border-box;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px}.bz-vr summary::-webkit-details-marker{display:none}.bz-vr summary:after{content:"+";font-size:18px;flex:none}.bz-vr details[open] summary:after{content:"\\2212"}.bz-vr p{margin:0 0 12px;font-size:16px;line-height:1.45;overflow-wrap:anywhere}.bz-vr p small{display:block;font-size:13px;margin-top:2px;color:#002B7F}@media (prefers-color-scheme:dark){.bz-vr,.bz-vr details{border-color:#2C3A72}.bz-vr p small{color:#C9D3F5}}';
export function vragenBlok(m, naam, lijst) {
  if (!lijst.length) return '';
  const T = L[m] || L.en;
  return '<style>' + VRAGEN_CSS + '</style><section class="bz-vr" data-blok="vragen"><h2>' + esc(T.kop(naam)) + '</h2>' + lijst.map(o => '<details><summary>' + esc(o.v) + '</summary><p>' + esc(o.a) + '<small>' + esc(T.bron) + ': ' + esc(o.bron) + '</small></p></details>').join('') + '</section>';
}
