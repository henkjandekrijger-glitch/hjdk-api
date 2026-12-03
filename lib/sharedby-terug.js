
// Ervaringen-blok onder keuzehulpen (lib/ervaringen.js tekent het in [data-erv]; vroeger sharedby.ai/terug.js).
// Henkjan 2 dec 2026 ("Aparte UX", screenshot keuzehulp.best/winterjas, taak lfpc2t): het blok stond na de footer over de hele breedte,
// in eigen blauw met bolletjes-pills en met diensthoeken op een productpagina. Nu op elke sjabloonpagina (keuzehulp.best, whichtobuy.best,
// kaufberater.best): in main na de FAQ en vóór Verder kiezen, eigen kop "Zelf een {product} gekocht?" met één regel eronder,
// zwart-wit (pills en knop als .sj-pill en .sj-knop, geen bolletjes), producthoeken uit de criteria op de pagina; diensthoeken alleen bij diensten.
// terug.js zet inline stijlen; SB_CSS gaat er met !important overheen, zodat het blok altijd de stijl van de host heeft.
const L={
 nl:['Samen helpen we anderen kiezen.','Help anderen kiezen','Jouw ervaring met','Deel je ervaring','Goede service|Slechte service|Garantie-ervaring|Lange wachttijd|Prijs en offerte'],
 en:['Together, help others choose.','Help others choose','Your experience with','Share your experience','Good service|Poor service|Warranty experience|Long waiting time|Price and quote'],
 de:['Gemeinsam anderen bei der Wahl helfen.','Hilf anderen bei der Wahl','Deine Erfahrung mit','Teile deine Erfahrung','Guter Service|Schlechter Service|Garantieerfahrung|Lange Wartezeit|Preis und Angebot'],
 es:['Ayudemos a otros a elegir.','Ayuda a otros a elegir','Tu experiencia con','Comparte tu experiencia','Buen servicio|Mal servicio|Garantía|Larga espera|Precio y presupuesto'],
 pt:['Vamos ajudar outros a escolher.','Ajude outros a escolher','Sua experiência com','Compartilhe sua experiência','Bom serviço|Mau serviço|Garantia|Longa espera|Preço e orçamento']
};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Sinds 3 dec 2026 (Henkjan 2 dec: sharedby.ai opgeheven, taak imzm6u) draait het blok op het eigen domein: lib/ervaringen.js
// (/api/kz?op=ervjs tekent, op=erv leest, op=ervschrijf is de schrijfpagina). Bestaande ervaringen van sharedby.ai worden per onderwerp overgenomen.
export const SB_SCRIPT='<script src="/api/kz?op=ervjs" async></script>';
const ZWART='#111113';
// Het blok tekent zichzelf zwart-wit (lib/ervaringen.js); op sjabloonpagina's staat de kop al als h2, dus de eigen kop van het blok gaat weg.
export const SB_CSS='<style>.sj-sb{margin:40px 0 0}.sj-sb h2{margin:0 0 4px!important}.sj-sb>p{margin:0 0 12px}.sj-sb .erv{margin:0}.sj-sb .erv-k{display:none}</style>';

// Kop per pagina: "Zelf een winterjas gekocht?" + één regel eronder.
const SUB={nl:'Je helpt de volgende kiezer, zonder je naam.',en:'You help the next person choose, without your name.',de:'Du hilfst dem Nächsten bei der Wahl, ohne deinen Namen.'};
const NL_ZONDER=/(schoenen|kettingen|sokken|boots|gordijnen|handdoeken|dumbbells|cadeautjes|speelgoed|voer|zonnebrand|schmink|parfum|creme|crème|servies|verlichting|decoratie|bekers|borden|set)$/i;
// Zoekterm inkorten tot het product: 'heated vest men women battery rechargeable' → 'heated vest' (hooguit 3 woorden, stopt bij doelgroep of kenmerk).
const QSTOP=/^(men|mens|women|womens|kids|for|with|without|under|over|best|cheap|top|and|or|vs|battery|rechargeable|wireless|portable|electric|herren|damen|kinder|für|mit|ohne|unter|beste|günstig|und|oder|test|voor|met|zonder|onder|beste|goedkoop|en|of|dames|heren|kind|auto|car|\d.*)$/i;
export function kortTerm(term){const ws=String(term||'').trim().split(/\s+/).filter(Boolean),uit=[];for(const x of ws){if(uit.length&&QSTOP.test(x))break;uit.push(x);if(uit.length>=3)break;}return uit.join(' ');}
export function sbKop(lang,term){
 const t=String(lang||'nl').slice(0,2),w=kortTerm(term);if(!w)return '';
 const eerste=w.split(' ')[0];
 if(t==='nl'){if(/^cadeau\b/i.test(w))return 'Zelf een cadeau gekocht?';return NL_ZONDER.test(eerste)||NL_ZONDER.test(w)?'Zelf '+w+' gekocht?':'Zelf een '+w+' gekocht?';}
 if(t==='de')return 'Selbst gekauft: '+w.split(' ').map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' ')+'?';
 const laatste=w.split(' ').pop(),mv=/s$/i.test(laatste)&&!/(ss|us)$/i.test(laatste);return mv?'Bought '+w+' yourself?':'Bought '+(/^[aeiou]/i.test(w)?'an ':'a ')+w+' yourself?';
}

// Producthoeken uit de criteria die op de pagina staan (antwoord, waar je op let, FAQ).
// Volgorde = de volgorde van CRIT. Hooguit 2 criteria, dan pasvorm en na een seizoen bij kleding en schoenen (anders: na een paar maanden), en altijd Prijs. Diensten: diensthoeken.
const CRIT=[
 [/\bwarm|isolat|\bkou(de)?\b|\bcold\b|insulat|wärm|kälte/i,{nl:'Warm genoeg',en:'Warm enough',de:'Warm genug'}],
 [/waterdicht|\bregen|waterproof|\brain\b|wasserdicht/i,{nl:'Echt waterdicht',en:'Truly waterproof',de:'Wirklich wasserdicht'}],
 [/geluid|lawaai|\bstil\b|\bdb\b|noise|quiet|\bloud|lautstärke|leise/i,{nl:'Geluid',en:'Noise',de:'Lautstärke'}],
 [/\baccu|batterij|battery|\bakku/i,{nl:'Accuduur',en:'Battery life',de:'Akkulaufzeit'}],
 [/zuigkracht|suction|saugkraft/i,{nl:'Zuigkracht',en:'Suction',de:'Saugkraft'}],
 [/comfort|bequem|komfort/i,{nl:'Comfort',en:'Comfort',de:'Komfort'}],
 [/gewicht|lichtgewicht|\bweight\b|lightweight/i,{nl:'Gewicht',en:'Weight',de:'Gewicht'}],
 [/schoonma|reinig|\bclean/i,{nl:'Schoonmaken',en:'Easy to clean',de:'Reinigung'}],
 [/veilig|\bsafe|sicherheit/i,{nl:'Veiligheid',en:'Safety',de:'Sicherheit'}],
 [/stroomverbruik|zuinig|energieverbruik|energy use|power use|stromverbrauch|sparsam/i,{nl:'Stroomverbruik',en:'Power use',de:'Stromverbrauch'}],
 [/smaak|krokant|\btaste|crisp|geschmack|knusprig/i,{nl:'Resultaat',en:'Results',de:'Ergebnis'}],
];
const KLEDING=/kleding|schoen|\bmode\b|clothing|apparel|shoe|fashion|bekleidung|schuh/i;
const VAST={nl:['Pasvorm','Na een seizoen','Na een paar maanden','Doet wat het belooft','Prijs'],en:['Fit','After a season','After a few months','Does what it says','Price'],de:['Passform','Nach einer Saison','Nach ein paar Monaten','Hält, was es verspricht','Preis']};
export function productHoeken(lang,tekst,cat){
 const l2=String(lang||'').slice(0,2),t=l2==='nl'||l2==='de'?l2:'en',V=VAST[t],x=String(tekst||'');
 const gevonden=CRIT.filter(([re])=>re.test(x)).slice(0,2).map(([,l])=>l[t]);
 const kl=KLEDING.test(String(cat||''));
 const uit=(gevonden.length?gevonden:[V[3]]).concat(kl?[V[0],V[1]]:[V[2]],[V[4]]);
 return [...new Set(uit)].slice(0,5).join('|');
}

// o: { kop, hoeken, knop } — los blok voor elke host (bedrijfs- en dienstpagina's houden de diensthoeken).
export function sbBlock(lang,name,url='',o={}){
 const t=String(lang||'en').slice(0,2),l=L[t]||L.en,n=String(name||'').trim();if(!n&&!url)return '';
 const topic=url||('on:'+n);
 const kop=o.kop||(url?l[0]:l[2]+' '+n),knop=o.knop||(url?l[1]:l[3]);
 return '<div data-erv="'+e(topic)+'" data-naam="'+e(n)+'" data-taal="'+e(t)+'" data-kop="'+e(kop)+'" data-knop="'+e(knop)+'" data-hoeken="'+e(o.hoeken||l[4])+'"></div>';
}

// Blok met eigen kop en regel, in de stijl van het sjabloon (lib/sjabloon.js).
export function sbSectie(lang,name,url,{term,product,tekst,cat}={}){
 const t=String(lang||'en').slice(0,2),l=L[t]||L.en;
 const kop=product&&term?sbKop(t,term):(term?l[2]+' '+term+'?':l[0]);
 const hoeken=product?productHoeken(t,tekst,cat):l[4];
 const blok=sbBlock(t,name,url,{kop,hoeken,knop:l[3]});if(!blok)return '';
 return '<section class="sj-sb" aria-labelledby="sj-sbk"><h2 id="sj-sbk">'+e(kop)+'</h2><p>'+e(SUB[t]||SUB.en)+'</p>'+blok+'</section>';
}

// Zet het blok in een sjabloonpagina: in main na de FAQ en vóór Verder kiezen, anders vóór </main>, anders vóór </body>.
// Product = de pagina heeft een winkelknop (data-sj="keus", "top1" of "zoek"). Criteria en categorie komen uit de pagina zelf.
export function sbIn(html,lang,name,url,term){
 const h=String(html||''),product=/data-sj="(keus|top1|zoek)"/.test(h);
 const m=h.match(/<main[^>]*>([\s\S]*?)<\/main>/),hoofd=m?m[1]:'';
 const kruim=(hoofd.match(/^\s*<p class="sj-k">([\s\S]*?)<\/p>/)||[])[1]||'';
 const tekst=hoofd.replace(/<h2>[^<]*<\/h2><div class="sj-verder">[\s\S]*$/,'').replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<a [^>]*rel="sponsored[^>]*>[\s\S]*?<\/a>/g,' ').replace(/<[^>]+>/g,' ');
 const blok=sbSectie(lang,name,url,{term,product,tekst,cat:kruim.replace(/<[^>]+>/g,' ')});if(!blok)return h;
 let uit=h.replace('</head>',SB_CSS+'</head>');
 const i=uit.search(/<h2>[^<]*<\/h2><div class="sj-verder">/);
 if(i>=0)uit=uit.slice(0,i)+blok+'\n'+uit.slice(i);
 else if(uit.includes('</main>'))uit=uit.replace('</main>',blok+'</main>');
 else uit=uit.replace('</body>',blok+'</body>');
 return uit.replace('</body>',SB_SCRIPT+'</body>');
}
