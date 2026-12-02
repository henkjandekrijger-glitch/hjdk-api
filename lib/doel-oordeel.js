// Doelfeedback (Henkjan 2 dec 2026): "mooi zou zijn als ik meteen feedback op doel krijg op basis van geleeerde ONOS"
// en "neem totale context die bekend is goed mee . En ook alle andere externe variablen relevant".
// Beide functies gaan via toString() mee naar de browser (lib/executive-client.js): zelfstandig houden, ES5, geen imports.

// i: {doel, dg (dagen tot de datum), basis (stand zonder acties: meting of tempo tot de datum), v/lo/hi (gestarte acties),
//     k (aantal gestarte), kans:{raak,mis,bron:'project'|'alle'} , gem:{w (gemiddelde voorspelde bijdrage per voorstel), min, n}, heel, fmt}
export function doelOordeel(i) {
  var fmt = i.fmt || function (x) { return String(Math.round(x)); }, o = { oordeel: 'Onbekend', regels: [] };
  if (!(i.doel > 0)) { o.kop = 'Geef een doel groter dan nul'; return o; }
  if (i.basis == null) { o.kop = 'Nog geen oordeel: er is nog geen meting om vanaf te rekenen'; o.regels.push(['Nu', 'nog niet gemeten; zodra er een meting is rekent dit blok mee']); return o; }
  var v = i.v || 0, verw = i.basis + v, n = i.kans ? (i.kans.raak || 0) + (i.kans.mis || 0) : 0, p = n >= 5 ? i.kans.raak / n : null;
  var real = p == null ? verw : i.basis + v * p;
  if (i.heel) { verw = Math.round(verw); real = Math.round(real); }
  o.verwacht = verw; o.realistisch = real;
  var gem = i.gem && i.gem.w > 0 ? i.gem.w : null, min = i.gem && i.gem.min > 0 ? i.gem.min : 120;
  var tekort = Math.max(0, i.doel - verw), tekortReal = Math.max(0, i.doel - real);
  o.extra = gem ? Math.ceil(tekort / gem) : null; o.uren = o.extra != null ? Math.max(1, Math.round(o.extra * min / 60)) : null;
  o.extraReal = gem && p ? Math.ceil(tekortReal / (gem * p)) : o.extra;
  var dg = Math.max(1, i.dg || 1);
  if (real >= i.doel) o.oordeel = 'Haalbaar';
  else if (verw >= i.doel) o.oordeel = 'Stevig';
  else if (o.extraReal != null && o.extraReal <= dg) o.oordeel = 'Ambitieus';
  else o.oordeel = 'Onwaarschijnlijk';
  o.kop = { Haalbaar: 'Haalbaar: realistisch ' + fmt(real) + ' tegen een doel van ' + fmt(i.doel), Stevig: 'Stevig: haalbaar als wat loopt uitkomt', Ambitieus: 'Ambitieus: kan, met flink meer werk dan nu loopt', Onwaarschijnlijk: 'Onwaarschijnlijk met wat we weten' }[o.oordeel];
  o.regels.push(['Wat loopt', (i.k ? i.k + (i.k === 1 ? ' gestarte actie voorspelt' : ' gestarte acties voorspellen') + ' samen +' + fmt(v) + (i.lo != null && i.hi != null ? ' (' + fmt(i.lo) + ' tot ' + fmt(i.hi) + ')' : '') : 'nog geen gestarte actie met voorspelling') + '. Als alles uitkomt: ' + fmt(verw) + '.']);
  o.regels.push(['Hoe goed we voorspellen', p == null ? 'nog te weinig nagemeten acties (' + n + ') om bij te stellen; ik reken met wat loopt.' : (i.kans.bron === 'project' ? 'Hier kwamen ' : 'Hier is nog te weinig nagemeten; over alle projecten kwamen ') + i.kans.raak + ' van de ' + n + ' nagemeten acties uit (' + Math.round(p * 100) + '%). Realistisch is daarom ongeveer ' + fmt(real) + '.']);
  if (tekort > 0) o.regels.push(['Wat ' + fmt(i.doel) + ' vraagt', gem ? 'Op papier nog ' + o.extra + (o.extra === 1 ? ' actie' : ' acties') + ' zoals de huidige voorstellen (gemiddeld +' + (i.heel && gem < 10 ? String(Math.round(gem * 10) / 10).replace('.', ',') : fmt(gem)) + ' per actie, ongeveer ' + Math.round(min) + ' minuten werk), samen zo’n ' + o.uren + ' uur' + (o.extraReal != null && o.extraReal > o.extra ? '; met hoe vaak acties uitkomen eerder ' + o.extraReal : '') + '.' : 'nog ' + fmt(tekort) + ' bovenop wat loopt; er zijn nog geen voorstellen met voorspelling om dat in acties om te rekenen.']);
  else if (tekortReal > 0) o.regels.push(['Wat ' + fmt(i.doel) + ' vraagt', 'dat de lopende acties vaker uitkomen dan tot nu toe; anders nog ' + fmt(tekortReal) + ' extra nodig.']);
  if (o.oordeel === 'Ambitieus' || o.oordeel === 'Onwaarschijnlijk') { if (real > 0 && real !== i.doel) o.advies = real; }
  else if (o.oordeel === 'Haalbaar' && real >= i.doel * 1.25) o.advies = real;
  return o;
}

// Externe kalender: momenten tussen vandaag en de doeldatum die koop- en werkgedrag bekend verschuiven (algemeen, geen eigen cijfers).
export function kalenderExtern(van, tot) {
  var uit = [], dag = function (y, m, d) { return y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; };
  var nde = function (y, m, wd, n) { var d = new Date(Date.UTC(y, m - 1, 1)), eerst = (wd - d.getUTCDay() + 7) % 7 + 1; return eerst + (n - 1) * 7; };
  var y0 = Number(String(van).slice(0, 4)), y1 = Number(String(tot).slice(0, 4));
  if (!(y0 > 2000) || !(y1 >= y0)) return uit;
  for (var y = y0; y <= Math.min(y1, y0 + 1); y++) {
    var bf = nde(y, 11, 5, 4);
    [[dag(y, 1, 1), 'Januari: na de feestdagen minder cadeaus, wel goede voornemens (boeken, gezondheid, geld); advertenties worden meestal goedkoper'],
     [dag(y, 2, 14), 'Valentijn (14 feb): cadeaus en relatie-onderwerpen'],
     [dag(y, 5, nde(y, 5, 0, 2)), 'Moederdag (NL en VS): cadeaupiek in de week ervoor'],
     [dag(y, 6, nde(y, 6, 0, 3)), 'Vaderdag (NL en VS): cadeaupiek in de week ervoor'],
     [dag(y, 7, 10), 'Juli: Amazon Prime Day (datum wisselt), veel aandacht naar Amazon-deals'],
     [dag(y, 8, 15), 'Back to school (VS en EU): vraag naar school- en studiespullen'],
     [dag(y, 11, bf), 'Black Friday en Cyber Monday: koopgolf, daarna even een dip'],
     [dag(y, 12, 5), 'Sinterklaas (5 dec, NL): cadeaus moeten er dan zijn'],
     [dag(y, 12, 18), 'Rond 18 tot 20 dec: laatste dagen dat fysieke cadeaus vóór kerst aankomen; daarna vooral digitaal en cadeaubonnen'],
     [dag(y, 12, 24), 'Kerst en oud en nieuw: weinig zakelijke reacties, beoordelingen en uitbetalingen lopen trager']
    ].forEach(function (e) { if (e[0] >= String(van).slice(0, 10) && e[0] <= String(tot).slice(0, 10)) uit.push({ dag: e[0], tekst: e[1] }); });
  }
  return uit.sort(function (a, b) { return a.dag < b.dag ? -1 : 1; }).slice(0, 4);
}
