// Tikfouten in e-mailadressen, voor alle projecten (Henkjan 3 dec 2026: "Zorg dat mailmind dit altijd oppakt hnkjn.me breed als type fout").
// Aanleiding: op de lijst van taniakross.media stonden gmail..com, gemil.com, gmail.come en g.mail.com; één ongeldig adres liet Resend
// een hele groep van 100 weigeren, en de rest kreeg de mail nooit (of een vreemde kreeg hem).
// - geldig(m): vorm klopt (geen dubbele punten, geen punt voor de @, domein met geldige uitgang).
// - verdacht(m): vorm klopt maar het domein lijkt op een bekend domein (gmail.come, hotmial.com); geeft het bedoelde domein.
// - tikfout(m): null als het adres goed is, anders { wat, voorstel, soort: 'vorm'|'domein' }.
// - zeker(tf, m, mxOk): mag het voorstel zonder vragen gebruikt worden? Ja bij alleen leestekens (dubbele punt, komma, spatie),
//   en bij een domeintikfout alleen als het getikte domein geen mail ontvangt (geen MX) en het voorstel een groot maildomein is.
//   Anders: niet sturen en het voorstel parkeren (Mailmind: mlm:tikfout, te zien op /api/post?op=mailmind&tikfout=1).
// Kopie van dezelfde regels in taniakross (simpele-site api/lijstcheck.js); verander je ze, doe het in beide.

export const DOMEINEN = ['gmail.com', 'hotmail.com', 'hotmail.nl', 'outlook.com', 'outlook.nl', 'live.nl', 'live.com', 'yahoo.com', 'yahoo.co.uk', 'icloud.com', 'me.com', 'msn.com', 'aol.com',
  'ziggo.nl', 'kpnmail.nl', 'kpnplanet.nl', 'planet.nl', 'home.nl', 'xs4all.nl', 'telfort.nl', 'upcmail.nl', 'chello.nl', 'casema.nl', 'caiway.nl', 'hetnet.nl', 'quicknet.nl',
  'zeelandnet.nl', 'online.nl', 'tele2.nl', 'protonmail.com', 'proton.me', 'gmx.com', 'gmx.de', 'gmx.net', 'web.de', 'hotmail.co.uk', 'hotmail.be', 'telenet.be', 'skynet.be',
  'hotmail.de', 'hotmail.fr', 'yahoo.de', 'yahoo.fr', 'outlook.de', 't-online.de', 'orange.fr', 'free.fr', 'icloud.nl', 'googlemail.com'];

export function afstand(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

export const geldig = (e) => /^[^\s@<>()\[\],;:".]+(\.[^\s@<>()\[\],;:".]+)*@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(String(e || ''));
const grens = (d) => (d.length >= 9 ? 2 : 1);
export function verdacht(e) {
  const d = String(e || '').split('@').pop().toLowerCase();
  if (!d || DOMEINEN.includes(d)) return '';
  for (const k of DOMEINEN) if (afstand(d, k) <= grens(d)) return k;
  return '';
}

/* afgeschermd tonen: eerste twee tekens voor de @, de rest x; het domein blijft zichtbaar (daar zit de fout meestal) */
export function masker(e) {
  const x = String(e || ''); const i = x.lastIndexOf('@');
  const lp = i < 0 ? x : x.slice(0, i), dom = i < 0 ? '' : x.slice(i);
  return (lp.replace(/[A-Za-z0-9]/g, (c, n) => (n < 2 ? c : 'x')) + dom).replace(/ /g, '␣');
}

export function verbeter(e) {
  const wat = []; let x = String(e || '').trim(), domeinGok = false;
  if (/\s/.test(x)) { wat.push('spatie in het adres'); x = x.replace(/\s+/g, ''); }
  if (/,/.test(x)) { wat.push('komma in plaats van punt'); x = x.replace(/,/g, '.'); }
  const n = (x.match(/@/g) || []).length;
  if (n === 0) wat.push('geen @');
  if (n > 1) { wat.push(`${n} keer @`); if (/@{2,}/.test(x)) x = x.replace(/@{2,}/g, '@'); }
  if (/\.{2,}/.test(x)) { wat.push('twee punten achter elkaar'); x = x.replace(/\.{2,}/g, '.'); }
  const i = x.lastIndexOf('@'); let lp = i < 0 ? x : x.slice(0, i), dom = i < 0 ? '' : x.slice(i + 1);
  if (/^\.|\.$/.test(lp)) { wat.push('punt direct voor de @ of aan het begin'); lp = lp.replace(/^\.+|\.+$/g, ''); }
  if (/^\.|\.$/.test(dom)) { wat.push('punt aan begin of eind van het domein'); dom = dom.replace(/^\.+|\.+$/g, ''); }
  if (/[^A-Za-z0-9.-]/.test(dom)) { wat.push('vreemd teken in het domein'); dom = dom.replace(/[^A-Za-z0-9.-]/g, ''); }
  if (/[\[\]<>()";:]/.test(lp)) { wat.push('vreemd teken voor de @'); lp = lp.replace(/[\[\]<>()";:]/g, ''); }
  const d = dom.toLowerCase();
  if (d && !DOMEINEN.includes(d)) {
    let best = '', bd = 9; for (const k of DOMEINEN) { const a = afstand(d, k); if (a < bd) { bd = a; best = k; } }
    if (best && bd <= grens(d)) { wat.push(`domein ${d} lijkt op ${best}`); dom = best; domeinGok = true; }
    else if (!/\.[a-z]{2,}$/.test(d)) wat.push('domein zonder geldige uitgang');
  }
  const adres = lp && dom ? `${lp}@${dom}`.toLowerCase() : '';
  return { wat, adres: geldig(adres) ? adres : '', domeinGok };
}

export function tikfout(m) {
  const e = String(m || '').trim();
  if (geldig(e) && !verdacht(e)) return null;
  const v = verbeter(e);
  return { wat: v.wat.length ? v.wat : ['adres klopt niet'], voorstel: v.adres, soort: v.domeinGok ? 'domein' : 'vorm', gemaskeerd: masker(e), voorstelGemaskeerd: v.adres ? masker(v.adres) : '' };
}

/* zonder te vragen verbeteren? mxOk(adres) is de MX-controle van Mailmind (true = domein ontvangt mail) */
export async function zeker(tf, m, mxOk) {
  if (!tf || !tf.voorstel) return false;
  if (tf.soort === 'vorm') return true;
  const doel = tf.voorstel.split('@').pop();
  if (!DOMEINEN.includes(doel)) return false;
  try { return !(await mxOk(String(m))); } catch (e) { return false; }
}
