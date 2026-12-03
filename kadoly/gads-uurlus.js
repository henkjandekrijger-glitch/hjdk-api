// KADOLY Shopping uurlus (Henkjan 23 nov 2026: "IK MOET echt een google verkoop hebben . Optimaliseer dus ads veel frequenter .")
// Google Ads-script in account Kadoly 460-749-3899, draait elk uur in Google zelf. Bron: hjdk-api kadoly/gads-uurlus.js.
// Raakt alleen campagne KADOLY SHOPPING NL (24521637835). Budget blijft altijd van Henkjan (dit script zet geen budget).
// Vorige inhoud van dit script (20 nov, eenmalig): dagbudget KADOLY SHOPPING NL van EUR 8 naar EUR 15.
var CAMPAGNE = 24521637835;
var MAX = 1.20, MIN_BOD = 0.05;
// 3 dec 2026 (Henkjan, taak iz4p0n): bieden alleen op wonenproducten met minstens EUR 9 marge, maximaal bod = marge x 1,6% conversie.
// Shopping kostte 20-26 nov EUR 127 voor 1 verkoop; marge onder EUR 2 verdient ads nooit terug. De lijst komt live uit de shop (op=gbod, alleen het bod, nooit de marge);
// de oude EUR 0,60-vloer voor lamp brons, bloempot Colyn, tafelhaard en lokkers is weg. Onbereikbare of lege lijst = het script laat alles ongemoeid.
var BOD_BRON = 'https://keuzehulp.best/api/shop?op=gbod';
var MERKEN = ['ikea', 'blokker', 'action', 'hema', 'xenos', 'kwantum', 'leen bakker', 'jysk', 'klippan', 'tweedmill', 'marktplaats', 'tweedehands', 'bol.com', 'amazon'];
var MAX_UIT_PER_UUR = 3;
var CONV_BRON = 'https://keuzehulp.best/api/shop?op=gconv'; // 25 nov 2026 (Henkjan: "Meld terug aan google"): betaalde bestellingen met gclid, alleen klik-id, tijd en bedrag
var CONV_NAAM = 'Kadoly aankoop (server)'; // conversieactie van het type Importeren > Conversies van klikken

function r2(x) { return Math.round(x * 100) / 100; }

function main() {
  var log = [];
  var cit = AdsApp.shoppingCampaigns().withIds([CAMPAGNE]).get();
  if (!cit.hasNext()) { Logger.log('campagne niet gevonden'); return; }
  var camp = cit.next();

  // 1. Productgroepen: alleen producten uit de gbod-lijst (wonen, marge >= EUR 9) houden een bod = marge x 0,016; al het andere gaat uit. Idempotent per uur.
  var bodLijst = null;
  try { var rb = UrlFetchApp.fetch(BOD_BRON, { muteHttpExceptions: true }); var jb = rb.getResponseCode() === 200 ? JSON.parse(rb.getContentText()) : null; if (jb && jb.ok && jb.bod) bodLijst = jb.bod; } catch (e) { log.push('bodlijst niet gelezen: ' + e); }
  if (!bodLijst || !Object.keys(bodLijst).length) { log.push('bodlijst leeg of onbereikbaar: biedingen blijven ongemoeid'); }
  else {
    var it = AdsApp.productGroups().withCondition('campaign.id = ' + CAMPAGNE).get();
    while (it.hasNext()) {
      var pg = it.next();
      if (pg.isExcluded() || pg.isOtherCase()) continue;
      if (pg.children().get().hasNext()) continue; // alleen bladeren hebben een bod
      var bod = pg.getMaxCpc() || 0, id = String(pg.getValue() || '').toLowerCase();
      var naam = String(pg.getValue() || pg.getDimension());
      var item = /ITEM/i.test(String(pg.getDimension()));
      var max = item ? bodLijst[id] : null;
      if (!max) { pg.exclude(); log.push(naam + ' uit: geen woonproduct met minstens EUR 9 marge'); continue; }
      var doel = r2(Math.max(MIN_BOD, Math.min(MAX, max)));
      if (doel !== bod) { pg.setMaxCpc(doel); log.push(naam + ' bod ' + bod + ' -> ' + doel + ' (marge x 0,016)'); }
    }
  }

  // 2. Zoektermen: dure termen zonder verkoop en merken van andere winkels uitsluiten.
  var bestaand = {};
  var nk = camp.negativeKeywords().get();
  while (nk.hasNext()) { bestaand[String(nk.next().getText()).toLowerCase()] = 1; }
  var q = 'SELECT search_term_view.search_term, metrics.clicks, metrics.cost_micros, metrics.conversions FROM search_term_view ' +
          'WHERE campaign.id = ' + CAMPAGNE + ' AND segments.date DURING LAST_30_DAYS AND metrics.clicks >= 2';
  var rows = AdsApp.search(q), uit = 0;
  while (rows.hasNext() && uit < MAX_UIT_PER_UUR) {
    var row = rows.next();
    var term = String(row.searchTermView.searchTerm || '').toLowerCase();
    var klik = Number(row.metrics.clicks || 0), eur = Number(row.metrics.costMicros || 0) / 1e6, cv = Number(row.metrics.conversions || 0);
    if (!term || cv > 0) continue;
    var merk = null;
    for (var i = 0; i < MERKEN.length; i++) { if ((' ' + term + ' ').indexOf(' ' + MERKEN[i] + ' ') >= 0) { merk = MERKEN[i]; break; } }
    var tekst = merk ? '"' + merk + '"' : (klik >= 5 && eur >= 2.5 ? '[' + term + ']' : null);
    if (!tekst || bestaand[tekst] || (merk && bestaand[merk])) continue;
    try { camp.createNegativeKeyword(tekst); bestaand[tekst] = 1; uit++; log.push('uitgesloten zoekterm ' + tekst + ' (' + klik + ' kliks, EUR ' + r2(eur) + ')'); } catch (e) { log.push('kon ' + tekst + ' niet uitsluiten: ' + e); }
  }

  // 3. Verkopen terugmelden: elke betaalde bestelling met Google-klik als offline conversie. Google weigert dubbele (zelfde klik, actie en tijd)
  //    en klikken van voor het aanmaken van de conversieactie; dat staat dan in Tools > Uploads, het script gaat gewoon door.
  try {
    var resp = UrlFetchApp.fetch(CONV_BRON, { muteHttpExceptions: true });
    var j = resp.getResponseCode() === 200 ? JSON.parse(resp.getContentText()) : null;
    var lijst = (j && j.lijst) || [];
    if (lijst.length) {
      var up = AdsApp.bulkUploads().newCsvUpload(['Google Click ID', 'Conversion Name', 'Conversion Time', 'Conversion Value', 'Conversion Currency'], { moneyInMicros: false });
      up.forOfflineConversions();
      up.setFileName('Kadoly verkopen ' + Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm'));
      for (var c = 0; c < lijst.length; c++) {
        var cv = lijst[c];
        up.append({ 'Google Click ID': cv.gclid, 'Conversion Name': CONV_NAAM, 'Conversion Time': cv.tijd, 'Conversion Value': cv.waarde, 'Conversion Currency': 'EUR' });
      }
      up.apply();
      log.push('verkopen naar Google: ' + lijst.length + ' met gclid aangeboden');
    }
  } catch (e) { log.push('verkopen terugmelden mislukt: ' + e); }

  Logger.log(log.length ? log.join('\n') : 'niets te doen');
}
