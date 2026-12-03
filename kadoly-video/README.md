# kadoly-video

Apart Vercel-project (map `kadoly-video/` in de repo hjdk-api, root directory van het project kadoly-video). Henkjan 17 nov 2026: "moet hele NL dag niet om 1730 de hele dag natuurlijk . al via clickmind en lerend wat het doet" en "Zet dit door". Apart, zodat de shop (hjdk-api) geen videosoftware draagt.

Werking:
- Cron 04:10 en 04:40 UTC: `/api/maak` haalt het plan van vandaag op uit de shop (`keuzehulp.best/api/shop?op=videoplan`, keuze in `lib/kadolyvideoplan.js`: producten met minstens EUR 5 marge, op voorraad, levertijd tot 8 dagen, niet in de laatste 21 dagen in een video; soorten kleurkeuze, set en finds, volgorde lerend uit `kadoly/reels.json` > lerend > soorten).
- Rendert per plan-item met aangeleverde audio een video van 12 s (1080x1920, productfoto's met zachte zoom, tekstregels als PNG-laag in Poppins Bold, merk kadoly.com) met ffmpeg-static, en zet hem in Vercel Blob `kadoly/video/<id>-audio-<hash>.mp4` (openbaar). Hooguit 200 s per ronde; de tweede cron maakt de rest af.
- `kadoly/lijst.json` in Blob is de wachtrij; `/api/lijst` geeft hem terug. De dagtaak social (`kadoly/taak-social.md`, stap 7b) zet nieuwe video's achteraan in `kadoly/reels.json` en plant ze over de hele dag op Instagram, Facebook, YouTube en TikTok (die twee zodra ze in Zernio staan).
- Renderen kan alleen via de cron of een beschermde deployment-URL; de vaste projectnaam geeft 404.

Vercel: project kadoly-video (prj_g9biV2AEp1vmAhFO0JW1uUdaE3G2), Blob-store kadoly-video (store_gA3hUWvh2mwRWyPU, openbaar, iad1), aangemaakt 17 nov 2026.

## Audioherstel, 3 december 2026

De oude renderer mapte altijd `anullsrc` naar de MP4. De twee productvideo's `n261203a` en `n261203b` zijn daardoor stil. De afzonderlijke uitlegvideo-route (`scripts/uitlegvideo/maak.mjs`) heeft wel een stem/muziekmix.

`maakVideo` vereist nu `audio: { stem, muziek }`, beide als bestand-Buffer of gewone base64-string. Geen vrije invoer-URL's, geen betaalde provideraanroepen en geen stille fallback. Maximaal 3 MB per bron en 4 MB per JSON-verzoek. Gebruik voor POST gecomprimeerde audio (bijvoorbeeld MP3). De stem mag hoogstens 12 seconden duren; muziek moet minstens 12 seconden bevatten. Alleen de eerste 12 seconden muziek worden gebruikt. Elke bron wordt gedecodeerd en afzonderlijk op signaal boven -60 dBFS gecontroleerd. Stem en muziek worden eerst afzonderlijk genormaliseerd (-16 en -25 LUFS), daarna wordt de stem aangevuld tot 12 seconden en muziek verder gedempt tijdens spraak. Na elke normalisatie worden samplefrequentie en timestamps hersteld. De eind-MP4 krijgt een aparte PCM-controle en controle van de beeldduur.

**Gevolg voor de bestaande cron:** het huidige videoplan levert nog geen audio. Zonder audio retourneert `/api/maak` daarom 422 met `ok:false` en een concrete fout per nieuw item, vóór foto's, render, upload en wachtrijregistratie. Bestaande ID's blijven bij gewone cronruns overgeslagen. De crontijden en sociale stopbesluiten zijn niet gewijzigd. Deze fix alleen maakt de automatische productie dus nog niet compleet; daarvoor is echte audiolevering nodig. Er is geen nieuwe generatie- of publicatieronde toegevoegd.

### Eerst lokaal toetsen

Vanuit `kadoly-video/`:

```bash
FFMPEG=ffmpeg node scripts/herstel-lokaal.mjs origineel.mp4 stem.mp3 muziek.mp3 hersteld.mp4
FFMPEG=ffmpeg node --test test/audio.test.mjs
```

De herstelopdracht schrijft uitsluitend een nieuw lokaal bestand na technische controle. Bekijk en beluister dat bestand ook: een signaalmeting bewijst geen natuurlijke Nederlandse stem, passend script of goede muziekkeuze. De tests gebruiken synthetische tonen om de audioketen te toetsen, geen commercieel eindmateriaal.

### Gerichte beschermde POST

Nieuwe POST-acties vereisen `Authorization: Bearer <CRON_SECRET>` en stoppen met 503 als die secret niet is ingesteld. De Vercel-deploymentbeveiliging blijft daarnaast gelden; een nagebootste cron-user-agent geeft geen POST-toegang. Deze bronwijziging stelt geen secret in en voert geen deployment uit.

Herstel één bestaand wachtrij-ID, ook na een datumwisseling, zonder het dagplan op te halen:

```json
{
  "herstel": {
    "id": "n261203a",
    "stem": "<base64 van het echte stembestand>",
    "muziek": "<base64 van het echte muziekbestand>"
  }
}
```

Stuur dit naar `/api/maak`. Herhaal vervolgens afzonderlijk voor `n261203b` met de juiste stem. De server gebruikt uitsluitend de bestaande, exact bij het ID passende Kadoly-Blobvideo als beeldbron. Na controle schrijft hij `kadoly/video/<id>-audio-<hash>.mp4`; het oorspronkelijke bestand blijft bestaan. De bestaande wachtrijrij wordt bijgewerkt met de nieuwe URL, `audioControle` en `audioHerstel.origineel`. Oorspronkelijke productgegevens, tekst, aanmaaktijd en andere rijen blijven behouden. De laatste lijst wordt opnieuw gelezen en met Blob-ETag/`ifMatch` geschreven. Bij conflict wordt niets blind overschreven; een al gemaakte herstelversie kan dan als los Blobbestand bestaan, terwijl de wachtrij ongewijzigd blijft. Een publieke sociale post is hiermee niet vervangen of opnieuw gepubliceerd.

Eén nieuw item uit het huidige dagplan kan met `{"id":"<plan-id>","audio":{"stem":"<base64>","muziek":"<base64>"}}` worden gemaakt. Ook nieuwe productvideo's krijgen een inhoudsversiepad, zodat opnieuw proberen na een wachtrijconflict veilig blijft. Een bestaand ID geeft 409 met de aanwijzing `herstel`. `/api/advideo` gebruikt dezelfde verplichte audiocontrole; geef zijn bestaande id/p/r-query met een geauthenticeerde POST-body `{"audio":{"stem":"<base64>","muziek":"<base64>"}}`. Zonder audio wordt geen video opgeslagen. Een bestaande advertentie-Blob wordt niet stil overschreven.

Uitrolvoorwaarden: beschikbare echte audio, ingestelde POST-authenticatie en een gereviewde deployment. Tot die tijd is dit een lokale, getoetste bronreparatie.
