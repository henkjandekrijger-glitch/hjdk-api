// Final phrases go into the ordinary editable note. Interim guesses stay separate.
function insertDictatedText(field, phrase) {
  const words = phrase.trim();
  if (!words) return;
  const start = field.selectionStart, end = field.selectionEnd;
  const before = field.value.slice(0, start), after = field.value.slice(end);
  const left = before && !/[\s([{“‘]$/.test(before) && !/^[.,!?;:)]/.test(words) ? ' ' : '';
  const right = after && !/^[\s.,!?;:)\]}]/.test(after) ? ' ' : '';
  field.setRangeText(left + words + right, start, end, 'end');
  field.dispatchEvent(new field.ownerDocument.defaultView.Event('input', { bubbles: true }));
}

const speechErrors = {
  'not-allowed': 'Geef Chrome toegang tot je microfoon en kies opnieuw Inspreken.',
  'audio-capture': 'Chrome vindt geen microfoon. Controleer je microfoon en probeer opnieuw.',
  'no-speech': 'Geen spraak gehoord. Kies Inspreken om het opnieuw te proberen.',
  'network': 'Spraakherkenning heeft geen verbinding. Probeer opnieuw of gebruik de dicteerfunctie van je toetsenbord.',
  'service-not-allowed': 'Gebruik de dicteerfunctie van je toetsenbord in het tekstveld.',
  'language-not-supported': 'Nederlands is hier niet beschikbaar. Gebruik de dicteerfunctie van je toetsenbord.',
};

export function bindDictation({ field, button, status, preview, onActive }) {
  const doc = field.ownerDocument;
  const win = doc.defaultView;
  const label = button.querySelector('span');
  let session = null;

  function announce(text) {
    status.textContent = text;
    status.hidden = !text;
  }

  function showInterim(text) {
    preview.textContent = text;
    preview.hidden = !text;
  }

  function finish(run, notice = '') {
    if (session !== run) return;
    session = null;
    clearTimeout(run.timer);
    if (run.interim) {
      insertDictatedText(field, run.interim);
      if (!notice) notice = 'Controleer de laatste woorden.';
    }
    showInterim('');
    button.disabled = false;
    button.setAttribute('aria-pressed', 'false');
    label.textContent = 'Inspreken';
    announce(notice);
    onActive(false);
    if (doc.activeElement === button) field.focus();
  }

  function stop() {
    const run = session;
    if (!run) return false;
    if (run.stopping) return true;
    run.stopping = true;
    label.textContent = 'Afronden…';
    announce('De laatste woorden worden verwerkt.');
    // Keep the note usable if a browser stops producing events while disconnecting.
    run.timer = setTimeout(() => {
      finish(run);
      try { run.recognition.abort(); } catch {}
    }, 4000);
    try { run.recognition.stop(); } catch {
      finish(run);
      try { run.recognition.abort(); } catch {}
    }
    return true;
  }

  button.addEventListener('click', () => {
    if (stop()) return;
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Recognition) {
      announce('Gebruik de dicteerfunctie van je toetsenbord in het tekstveld.');
      field.focus();
      return;
    }
    let recognition;
    try { recognition = new Recognition(); } catch {
      announce('Chrome kan spraakherkenning niet openen. Gebruik de dicteerfunctie van je toetsenbord.');
      field.focus();
      return;
    }
    const run = { recognition, nextFinal: 0, interim: '', stopping: false, timer: null };
    session = run;
    recognition.lang = 'nl-NL';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onstart = () => {
      if (run !== session) { try { recognition.abort(); } catch {} return; }
      if (run.stopping) { try { recognition.stop(); } catch {} return; }
      announce('Spreek nu. Kies Stop als je klaar bent.');
    };
    recognition.onresult = event => {
      if (run !== session) return;
      const results = Array.from(event.results);
      while (run.nextFinal < results.length && results[run.nextFinal].isFinal) {
        insertDictatedText(field, results[run.nextFinal][0].transcript);
        run.nextFinal++;
      }
      run.interim = results.slice(run.nextFinal).map(r => r[0].transcript.trim()).filter(Boolean).join(' ');
      showInterim(run.interim);
    };
    recognition.onerror = event => {
      if (session !== run) return;
      finish(run, speechErrors[event.error] || (event.error === 'aborted' ? '' : 'Inspreken is onderbroken. Je kunt verder typen of opnieuw inspreken.'));
      if (event.error !== 'aborted') { try { recognition.abort(); } catch {} }
    };
    recognition.onend = () => finish(run);
    button.setAttribute('aria-pressed', 'true');
    label.textContent = 'Stop inspreken';
    announce('Microfoon openen…');
    onActive(true);
    try { recognition.start(); } catch (err) {
      finish(run, err.name === 'NotAllowedError' ? speechErrors['not-allowed'] : 'Chrome kon de microfoon niet starten. Probeer opnieuw.');
    }
  });

  doc.addEventListener('visibilitychange', () => { if (doc.hidden) stop(); });
  win.addEventListener('pagehide', () => {
    const run = session;
    if (!run) return;
    finish(run);
    try { run.recognition.abort(); } catch {}
  });
  return { stop };
}
