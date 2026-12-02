
// sharedby-blok onder keuzehulpen (terug.js van sharedby.ai tekent het in [data-sharedby]).
// Henkjan 2 dec 2026 ("Aparte UX", screenshot keuzehulp.best/winterjas): het blok stond na de footer over de hele breedte,
// in eigen blauw met bolletjes-pills en met diensthoeken op een productpagina. Nu: in de kolom van de pagina vóór Verder kiezen,
// in de stijl van de site (zwart-wit, pills en knop als .sj-pill en .sj-knop), met producthoeken op productpagina's.
const L={
 nl:['Samen helpen we anderen kiezen.','Help anderen kiezen','Jouw ervaring met','Deel je ervaring','Goede service|Slechte service|Garantie-ervaring|Lange wachttijd|Prijs en offerte','Wat vond jij van je {t}?','Kwaliteit|Prijs en waarde|Na een tijdje gebruik|Wat tegenviel|Zou je het weer kopen'],
 en:['Together, help others choose.','Help others choose','Your experience with','Share your experience','Good service|Poor service|Warranty experience|Long waiting time|Price and quote','How was your {t}?','Quality|Value for money|After a while|What disappointed|Would you buy it again'],
 de:['Gemeinsam anderen bei der Wahl helfen.','Hilf anderen bei der Wahl','Deine Erfahrung mit','Teile deine Erfahrung','Guter Service|Schlechter Service|Garantieerfahrung|Lange Wartezeit|Preis und Angebot','Deine Erfahrung mit {t}?','Qualität|Preis-Leistung|Nach einiger Zeit|Was enttäuschte|Wieder kaufen?'],
 es:['Ayudemos a otros a elegir.','Ayuda a otros a elegir','Tu experiencia con','Comparte tu experiencia','Buen servicio|Mal servicio|Garantía|Larga espera|Precio y presupuesto','¿Qué tal tu {t}?','Calidad|Relación calidad-precio|Tras un tiempo|Lo que decepcionó|¿Lo comprarías otra vez?'],
 pt:['Vamos ajudar outros a escolher.','Ajude outros a escolher','Sua experiência com','Compartilhe sua experiência','Bom serviço|Mau serviço|Garantia|Longa espera|Preço e orçamento','Como foi seu {t}?','Qualidade|Custo-benefício|Depois de um tempo|O que decepcionou|Compraria de novo?']
};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SB_SCRIPT='<script src="https://sharedby.ai/terug.js" async></script>';
const ZWART='#111113';
// Stijl van de host over de inline stijl van terug.js heen: rand en hoeken als .sj-blok, pills als .sj-pill (zonder bolletje), knop als .sj-knop.
export const SB_CSS='<style>[data-sharedby]>div{border:1px solid var(--l,#D7DCE8)!important;border-radius:16px!important;padding:20px!important;margin:40px 0 0!important;background:var(--w,#fff)!important}'
 +'[data-sharedby]>div>div:first-child{font-size:22px!important;line-height:1.25!important}'
 +'[data-sharedby] a[href*="hoek="]{background:var(--w,#fff)!important;color:var(--z,'+ZWART+')!important;border:2px solid var(--z,'+ZWART+')!important;padding:10px 16px!important;font-weight:400!important;min-height:44px}'
 +'[data-sharedby] a[href*="hoek="] span{display:none!important}'
 +'[data-sharedby] a[href*="van=terug"]:not([href*="hoek="]){background:var(--z,'+ZWART+')!important;color:var(--w,#fff)!important;font-weight:700!important;min-height:52px;display:flex!important;align-items:center;justify-content:center}'
 +'</style>';
// o: { term, product } — product true: kop en hoeken over het product; anders de diensthoeken.
export function sbBlock(lang,name,url='',o={}){
 const t=String(lang||'en').slice(0,2),l=L[t]||L.en,n=String(name||'').trim();if(!n&&!url)return '';
 const topic=url||('on:'+n),t0=String(o.term||'').trim();
 const term=t0&&t0.length<=40&&!/\?$/.test(t0)&&!/^(welke?|which|what|welche[sr]?|was|qu[eé]|qual)\b/i.test(t0)?t0:''; // geen vraag als term
 const kop=o.product&&term?l[5].replace('{t}',term):term?l[2]+' '+term+'?':url?l[0]:l[2]+' '+n;
 const knop=o.product?l[3]:url?l[1]:l[3];
 return '<div data-sharedby="'+e(topic)+'" data-naam="'+e(n)+'" data-taal="'+e(t)+'" data-kop="'+e(kop)+'" data-knop="'+e(knop)+'" data-kleur="'+ZWART+'" data-hoeken="'+e(o.product?l[6]:l[4])+'"></div>';
}
// Zet het blok in een sjabloonpagina (lib/sjabloon.js): in main vóór Verder kiezen, anders vóór </main>, anders vóór </body>.
// Product = de pagina heeft een winkelknop (data-sj="keus" of "top1").
export function sbIn(html,lang,name,url,term){
 const h=String(html||''),product=/data-sj="(keus|top1)"/.test(h);
 const blok=sbBlock(lang,name,url,{term,product});if(!blok)return h;
 let uit=h.replace('</head>',SB_CSS+'</head>');
 const i=uit.search(/<h2>[^<]*<\/h2><div class="sj-verder">/);
 if(i>=0)uit=uit.slice(0,i)+blok+uit.slice(i);
 else if(uit.includes('</main>'))uit=uit.replace('</main>',blok+'</main>');
 else uit=uit.replace('</body>',blok+'</body>');
 return uit.replace('</body>',SB_SCRIPT+'</body>');
}
