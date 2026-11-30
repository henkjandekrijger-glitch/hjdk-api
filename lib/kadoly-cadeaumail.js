import { googleMail } from './kadoly-google-mail.js';

const TOESTEMMING = 'Ik wil de Kadoly-mail met cadeau-ideeën en keuzehulpen ontvangen. Hooguit één keer per week op vrijdag, als er iets nieuws is. Afmelden kan in elke mail.';
const FOTO = 'https://cdn.kadoly.com/uploads/products/orderchamp/e7/e7f78c37580e37004447517d07fb1c07.webp';

export const cadeauTitel = 'Wie zit bij jullie aan het donkere eind van de eettafel?';

export function cadeauMailInhoud(uitMail = true) {
  return `<p>De schaal gaat rond en aan het donkere uiteinde schuift iemand zijn stoel wat dichter naar het licht. Een extra lamp zou helpen, maar dan loopt er een snoer dwars door het gangpad. Juist voor die ene plek is een oplaadbare tafellamp een leuk cadeau.</p>
<figure style="margin:20px 0"><img src="${FOTO}" alt="Donkerbruine draadloze tafellamp van Tavellio" width="400" height="400" style="display:block;max-width:100%;height:auto"><figcaption>De donkerbruine, oplaadbare tafellamp van Tavellio.</figcaption></figure>
<p><strong>Past hij op tafel?</strong> Zet bij het volgende etentje een mok waar je het licht wilt hebben. Moet de mok steeds aan de kant om een schaal door te geven? Zet de lamp dan aan het hoofdeinde. Zo bepaal je al vóór het kopen waar iemand plezier van je cadeau heeft.</p>
<p><a href="https://gids.kadoly.com/oplaadbare-tafellamp${uitMail ? '?utm_source=kadoly_mail&amp;utm_medium=email&amp;utm_campaign=tafellamp' : ''}">Vergelijk zeven draadloze tafellampen</a></p>`;
}

export function cadeauVoorbeeld(clientId, variant) {
  const tekst = `<article style="max-width:620px;margin:auto">
<h1>${cadeauTitel}</h1>${cadeauMailInhoud(false)}
<h2>Mail me het volgende cadeau-idee</h2><p>${TOESTEMMING}</p>
<form id="cadeau-form">
<label for="cadeau-email">E-mailadres</label><br><input id="cadeau-email" name="email" type="email" autocomplete="email" required maxlength="254" style="font:inherit;padding:10px;max-width:100%">
<input name="website" type="text" tabindex="-1" aria-hidden="true" autocomplete="off" hidden>
<button class="btn knop" type="submit">Mail me het volgende cadeau-idee</button></form>
${clientId ? '<button type="button" id="cadeau-keuze">Aanmelden met Google</button><div id="cadeau-google"></div>' : ''}
<p id="cadeau-status" role="status" aria-live="polite"></p></article>`;
  const config = JSON.stringify({ clientId, variant }).replace(/</g, '\\u003c');
  const script = `<script>(function(){
    const config = ${config};
    const keuze = document.getElementById('cadeau-keuze');
    const status = document.getElementById('cadeau-status');
    const knop = document.getElementById('cadeau-google');
    const formulier = document.getElementById('cadeau-form');
    const start = Date.now();
    formulier.addEventListener('submit', function(e){
      e.preventDefault();
      if (!formulier.reportValidity()) return;
      inschrijven({email:formulier.elements.email.value,website:formulier.elements.website.value});
    });
    const bron = new URL(location.href).searchParams;
    const eigenControle = bron.get('utm_source') === 'codex_check' || (bron.get('clickid') || '').startsWith('test-');
    function telZichtbaar() {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', telZichtbaar);
      if (!eigenControle && config.variant !== 'direct') navigator.sendBeacon('/gidstel?g=_home&s=cadeauland-' + config.variant);
    }
    document.addEventListener('visibilitychange', telZichtbaar);
    telZichtbaar();
    if (keuze) keuze.addEventListener('click', function(){
      keuze.disabled = true;
      status.textContent = 'Kies het Google-adres waarop je de cadeau-ideeën wilt krijgen.';
      const tag = document.createElement('script');
      tag.src = 'https://accounts.google.com/gsi/client';
      tag.onload = function(){
        try {
          google.accounts.id.initialize({client_id:config.clientId,callback:inschrijven,auto_select:false,context:'signup'});
          google.accounts.id.renderButton(knop,{size:'large',text:'continue_with',locale:'nl'});
        } catch (_) { mislukt(); }
      };
      tag.onerror = mislukt;
      document.head.appendChild(tag);
    });
    function mislukt(){formulier.querySelector("button").disabled=false;if(keuze)keuze.disabled=false;if(knop)knop.replaceChildren();status.textContent='Aanmelden is niet gelukt. Controleer je adres en probeer het opnieuw.';}
    async function inschrijven(aanmelding){
      formulier.querySelector("button").disabled=true;
      try {
        const url = new URL('/nieuws', location.origin);
        url.searchParams.set('editie','tafellamp');
        url.searchParams.set('variant',config.variant);
        const r = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({toestemming:true,cred:aanmelding.credential,email:aanmelding.email,website:aanmelding.website,ms:Date.now()-start})});
        if (!r.ok || !(await r.json()).ok) return mislukt();
        formulier.hidden = true;if(keuze)keuze.hidden = true;if(knop)knop.replaceChildren();
        status.textContent='Dank je. Nieuwe inschrijvers krijgen de eerste cadeautip per mail.';
      } catch (_) { mislukt(); }
    }
  })();</script>`;
  return { tekst, script };
}

export async function cadeauAanmelding({ body, origin, variant, ip, nieuwsbrief, geblokkeerd }) {
  if (origin !== 'https://gids.kadoly.com' || body?.toestemming !== true) return { status: 403, ok: false };
  if (!body.cred) {
    const email = String(body.email || '').trim().toLowerCase();
    if (email.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return { status:400, ok:false };
    if (body.website || await geblokkeerd(email)) return { status:200, ok:true };
    const result = await nieuwsbrief.kiesCadeaumail({ email, arm:variant, waar:'cadeaumail-tafellamp-' + variant,
      toestemming:TOESTEMMING, website:body.website, ms:Number(body.ms) || 0 }, ip);
    return { status: result.ok ? 200 : result.fout === 'druk' ? 429 : 400, ok: !!result.ok, nieuw: !!result.nieuw };
  }
  if (typeof body.cred !== 'string' || !body.cred || body.cred.length > 4000) return { status: 400, ok: false };
  const email = await googleMail(body.cred);
  if (!email || await geblokkeerd(email)) return { status: 400, ok: false };
  const bron = 'cadeaumail-tafellamp-' + variant;
  const resultaat = await nieuwsbrief.aanmelden({ email, belofte:'weekbrief', waar:bron, site:'gids', arm:variant, direct:true, toestemming:TOESTEMMING, ms:Number(body.ms) || 0 }, ip);
  if (!resultaat.ok) return { status: resultaat.fout === 'druk' ? 429 : 503, ok:false };
  if (resultaat.al) return { status:200, ok:true };
  if (!resultaat.direct) return { status:429, ok:false };
  const lid = await nieuwsbrief.bevestig(resultaat.direct);
  return { status: lid?.actief ? 200 : 503, ok: !!lid?.actief, nieuw: !!lid?.actief && !lid.al };
}
