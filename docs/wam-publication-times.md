# WAM-publicatietijden in de bestaande redactie

De datum van een broncontrole is geen publicatie-uur. De bestaande dossiers houden hun oorspronkelijke dag. Negen historische publicatie- en wijzigingsmomenten zijn onderbouwd met de inhoudsintroductie in Git en het daaropvolgende succesvolle productie-READY-bewijs met de alias `wearemany.now`: `data/wam/publication-times.json`.

Nieuwe inhoudelijke versies krijgen een vastgelegde serverklok via de bestaande WAM-handler; er is geen nieuwe producent, functie of cron. De bestaande WAM-redactie voert na haar inhoudelijke goedkeuring en gewone livepublicatie deze stap uit:

1. Lees op de beschermde Vercel-host `GET /api/wam?op=dpublicatie`. Het antwoord geeft het bestaande CSRF-token, de huidige dossiers en hun inhoudshash.
2. Controleer dat de wijziging inhoudelijk is en op de canonieke URL staat. Een routinecontrole, nieuwe opmaak of extra bezoek telt niet.
3. Bevestig dezelfde inhoud met `POST /api/wam?op=dpublicatie` en `{path,contentHash,csrf,approved:true,materialChange:true}`. De handler controleert de huidige live inhoud, toegang en CSRF, en schrijft zelf het ISO-moment van de redactionele publicatiegoedkeuring. Een meegegeven `publishedAt` of `approvedAt` wordt geweigerd.
4. Lees het antwoord terug. Dezelfde inhoudshash is idempotent: een retry krijgt dezelfde oorspronkelijke klok. Een bestaande eerste publicatie blijft behouden; een nieuwe materiële versie krijgt een aparte wijzigingsregel.

Opslag gebruikt de bestaande Redisverbinding, sleutel `wmn:publicatie:v1`, met maximaal 500 goedgekeurde inhoudsversies. Bij een volle lijst moet de bestaande redactie eerst gecontroleerd archiveren; er wordt geen nieuwe opslagdienst geopend. Er zijn geen modelaanroepen of mails aan deze stap gekoppeld.

De bestaande paginaroute leest deze records en geeft ze als veilige publieke JSON (`wam-publication-data`) mee. De gedeelde Todayin-renderer gebruikt deze canonieke records vóór zijn historische bewijzen, ordent op de werkelijke Nederlandse dag en uur en bewaart de eerste publicatie naast inhoudelijke wijzigingen. Paginaweergaven schrijven nooit een publicatietijd. Een ontbrekend uur blijft onbekend.

De procedure hoort bij de bestaande WAM-dagredactie en ontwikkelroute q18wxj; geen nieuw rooster. Vercel-READY-bewijs betekent live gezet; toekomstige serverrecords betekenen expliciet de redactionele goedkeuring van de reeds live inhoud. Bron-, zaak-, controle- en oorspronkelijke publicatiedagen worden daardoor niet teruggedateerd.
