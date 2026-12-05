// Read-only usage observations enter through the existing authenticated dashboard POST.
export function capacityMeasurementHtml(engine) {
 const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return '<details class="dist-proj"><summary>Ondersteunde gebruiksmeting bijwerken</summary><p>Neem de waarden over uit de officiële gebruikspagina, /status of de Codex-app. Deze meting geldt voor het hele gedeelde account. Het opgeslagen abonnement blijft behouden.</p><form data-capacity-measurement><p><label>Getoond verbruik (%) <input name="used" type="number" min="0" max="100" step="1" required></label></p><p><label>Meetmoment (UTC, ISO-datum) <input name="observed" type="text" placeholder="2026-12-05T02:25:30Z" required></label></p><p><label>Resetmoment (UTC, ISO-datum) <input name="reset" type="text" value="'+esc(engine?.measurement?.resetAt||'')+'" required></label></p><p><label>Ondersteunde bron <select name="sourceKind" required><option value="">Kies de gebruikte bron</option value="app">Codex-app · gebruikslimieten</option><option value="ui">Officiële gebruikspagina</option><option value="cli">Codex /status</option></select></label></p><p><label>Waar afgelezen <input name="sourceLocation" type="text" maxlength="400" required></label></p><p><label>Getoonde precisie <select name="precision"><option value="afgerond-procent">Afgerond op procenten; fijner onbekend</option><option value="exact">Bron meldt exact verbruik</option></select></label></p><p><label>Resetprecisie <select name="resetPrecision"><option value="exact">Tot op de seconde</option><option value="minuut">Tot op de minuut</option><option value="onbekend">Onbekend</option></select></label></p><button type="submit">Bewaar gebruiksmeting</button></form></details>';
}
export function capacityMeasurementPayload(fields, engine, now = Date.now()) {
 const value = key => String(fields.get(key) ?? '').trim();
 const percent = value('used');
 if (!/^(?:100|[1-9]?[0-9])$/.test(percent)) throw new Error('Vul het getoonde verbruik tussen 0 en 100 in.');
 const observed = value('observed'), reset = value('reset');
 const iso = s => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(s) && Number.isFinite(Date.parse(s));
 if (!iso(observed) || Date.parse(observed)>now || now-Date.parse(observed)>24*36e5) throw new Error('Gebruik een werkelijk meetmoment van de laatste 24 uur, in UTC.');
 if (!iso(reset) || Date.parse(reset)<=now || Date.parse(reset)-now>30*864e5) throw new Error('Vul het toekomstige resetmoment uit dezelfde bron in, in UTC.');
 const kind=value('sourceKind'), location=value('sourceLocation'), precision=value('precision'), resetPrecision=value('resetPrecision');
 if (!['ui','cli','app'].includes(kind) || !location || location.length>400) throw new Error('Vul de ondersteunde bron en de vindplaats in.');
 if (!['exact','afgerond-procent'].includes(precision) || !['exact','minuut','onbekend'].includes(resetPrecision)) throw new Error('Kies de werkelijk getoonde precisie.');
 const source={soort:kind,locatie:location,gecontroleerd:new Date(observed).toISOString()};
 return {account:'codex',gebruikt:Number(percent),resterend:100-Number(percent),precisie:precision,reset:new Date(reset).toISOString(),resetPrecisie:resetPrecision,venster:'week',bron:source,resetBron:{...source},gedeeld:'openai-pro500',abonnement:engine?.subscription ?? null,gekochtTegoed:engine?.measurement?.purchasedCredits ?? null,automatischAanvullen:engine?.measurement?.autoReload ?? null};
}
