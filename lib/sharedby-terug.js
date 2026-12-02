
// sharedby-blok onder keuzehulpen (terug.js van sharedby.ai tekent het in [data-sharedby]).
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
export const SB_SCRIPT='<script src="https://sharedby.ai/terug.js" async></script>';
const ZWART='#111113';
// Stijl van de host over de inline stijl van terug.js heen. Structuur van terug.js: [data-sharedby] > div (kaart) > kop, score, samen, ervaringen,
// vraag, div met hoek-links (a met bolletje-span), knop (eerste a), uitleg, sharedby.ai-link (laatste a).
const Z='var(--z,'+ZWART+')',W='var(--w,#fff)',LN='var(--l,#D7DCE8)';
export const SB_CSS='<style>.sj-sb{margin:40px 0 0}.sj-sb h2{margin:0 0 4px!important}.sj-sb>p{margin:0 0 12px}'
 +'.sj-sb [data-sharedby]>div{border:1px solid '+LN+'!important;border-radius:16px!important;padding:20px!important;margin:0!important;background:'+W+'!important;color:'+Z+'!important;font:inherit!important;line-height:1.55!important}'
 +'.sj-sb [data-sharedby]>div>div:first-child{display:none!important}'
 +'.sj-sb [data-sharedby]>div>div{border-color:'+LN+'!important;background:'+W+'!important;color:'+Z+'!important}'
 +'.sj-sb [data-sharedby]>div>div>span{color:'+Z+'!important}'
 +'.sj-sb [data-sharedby]>div>div:has(a){gap:8px!important;margin:12px 0 16px!important}'
 +'.sj-sb [data-sharedby] a[href*="hoek="]{display:inline-flex!important;align-items:center;background:'+W+'!important;color:'+Z+'!important;border:2px solid '+Z+'!important;border-radius:999px!important;padding:10px 16px!important;font:inherit!important;font-size:16px!important;font-weight:400!important;line-height:1.2!important;min-height:44px;text-decoration:none!important}'
 +'.sj-sb [data-sharedby] a[href*="hoek="]>span{display:none!important}'
 +'.sj-sb [data-sharedby]>div>a:first-of-type{display:flex!important;align-items:center;justify-content:center;width:100%;min-height:52px;border-radius:999px!important;background:'+Z+'!important;color:'+W+'!important;border:2px solid '+Z+'!important;font:inherit!important;font-weight:700!important;padding:0 20px!important;text-decoration:none!important}'
 +'.sj-sb [data-sharedby]>div>a:last-of-type:not(:first-of-type){color:'+Z+'!important;font-size:13px!important}'
 +'.sj-sb [data-sharedby]>div>div:nth-last-child(2){font-size:13px!important}'
 +'[data-sharedby] a[href^="https://sharedby.ai/?taal"]{display:none!important}' // sharedby vervalt als eigen merk (Henkjan 2 dec 2026): ervaringen zijn onderdeel van de keuzehulp
 +'</style>';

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
 return '<div data-sharedby="'+e(topic)+'" data-naam="'+e(n)+'" data-taal="'+e(t)+'" data-kop="'+e(kop)+'" data-knop="'+e(knop)+'" data-kleur="'+ZWART+'" data-hoeken="'+e(o.hoeken||l[4])+'"></div>';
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
