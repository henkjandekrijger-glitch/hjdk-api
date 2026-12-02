// Controledata zijn gescheiden van bron- en publicatiedata; alleen materiële wijzigingen beïnvloeden lastmod.
import fs from 'node:fs';
export const ACTUALITEIT = JSON.parse(fs.readFileSync(new URL('../data/wam/actualiteit.json', import.meta.url), 'utf8'));
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const inhoudGewijzigd = pad => ACTUALITEIT.paginas[pad]?.gewijzigd || '';
export function actualiteitBlok(pad, taal = 'nl') {
  const p = ACTUALITEIT.paginas[pad];
  if (!p) return '';
  const L = ({
    en: ['Checks and changes', 'Checked', 'next check planned', 'What changed?', 'Substantive changes receive a date and source. A check without a substantive change does not change the original source or publication date.'],
    de: ['Prüfung und Änderungen', 'Geprüft', 'nächste Prüfung geplant', 'Was hat sich geändert?', 'Inhaltliche Änderungen erhalten ein Datum und eine Quelle. Eine Prüfung ohne inhaltliche Änderung ändert das ursprüngliche Quellen- oder Veröffentlichungsdatum nicht.'],
    it: ['Verifiche e modifiche', 'Verificato', 'prossima verifica prevista', 'Che cosa è cambiato?', 'Le modifiche sostanziali riportano data e fonte. Una verifica senza modifiche sostanziali non cambia la data originale della fonte o della pubblicazione.']
  })[taal] || ['Controle en wijzigingen', 'Gecontroleerd', 'volgende controle gepland', 'Wat is veranderd?', ACTUALITEIT.toelichting];
  return '<section id="wijzigingen" class="wam-actualiteit"><h2>' + L[0] + '</h2><p class="meta">' + L[1] + ' <time datetime="' + e(p.gecontroleerd) + '">' + e(p.gecontroleerd) + '</time> · ' + L[2] + ' <time datetime="' + e(ACTUALITEIT.volgendeControle) + '">' + e(ACTUALITEIT.volgendeControle) + '</time></p>' + (p.controle ? '<p class="meta">' + e(p.controle) + '</p>' : '') + '<details><summary>' + L[3] + '</summary><ol>' + (p.wijzigingen || []).map(w => '<li><p><time datetime="' + e(w.datum) + '">' + e(w.datum) + '</time> · ' + e(w.tekst) + '</p><p class="meta">' + w.bronnen.map(b => b.url && /^(https:\/\/|\/(?!\/))/.test(b.url) ? '<a href="' + e(b.url) + '">' + e(b.naam) + '</a>' : e(b.naam)).join(' · ') + '</p></li>').join('') + '</ol></details><p class="meta">' + e(L[4]) + '</p></section>';
}
