import test from 'node:test';
import assert from 'node:assert/strict';
import { maakAanwijzen } from '../lib/aanwijzen.js';

// Small, independent DOM: events travel through the document capture listeners
// before ordinary controls run. No browser, network, timers or product data.
function fixture({ selected = 'dashboard' } = {}) {
  let doc;
  class Element {
    constructor(tag = 'div') {
      this.tagName = tag.toUpperCase(); this.nodeType = 1; this.children = [];
      this.parentElement = null; this.attrs = {}; this._text = ''; this.className = '';
      this.listeners = {}; this.value = ''; this.style = {}; this.innerHTML = '';
      this.classList = {
        contains: name => this.className.split(/\s+/).includes(name),
        add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(' '); },
        remove: (...names) => { this.className = this.className.split(/\s+/).filter(x => !names.includes(x)).join(' '); },
        toggle: (name, force) => { const yes = force ?? !this.classList.contains(name); this.classList[yes ? 'add' : 'remove'](name); return yes; },
      };
    }
    get id() { return this.attrs.id || ''; }
    set id(value) { this.attrs.id = value; }
    get textContent() { return this._text + this.children.map(x => x.textContent).join(''); }
    set textContent(value) { this._text = String(value); this.replaceChildren(); }
    get innerText() { return this.textContent; }
    get firstChild() { return this.children[0] || null; }
    append(...nodes) { for (const n of nodes) this.appendChild(n); }
    appendChild(n) { n.remove(); n.parentElement = this; this.children.push(n); return n; }
    insertBefore(n, before) { if (!before) return this.appendChild(n); n.remove(); n.parentElement = this; this.children.splice(this.children.indexOf(before), 0, n); return n; }
    replaceChildren(...nodes) { this.children.forEach(n => n.parentElement = null); this.children = []; this.append(...nodes); }
    remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(n => n !== this); this.parentElement = null; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return this.attrs[k] ?? null; }
    contains(n) { return this === n || this.children.some(c => c.contains(n)); }
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
    focus() { doc.activeElement = this; (this.listeners.focus || []).forEach(fn => fn({ target: this })); }
    scrollIntoView() { this.scrolled = true; }
    getBoundingClientRect() { return this._rect || { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
    matches(selector) {
      const q = selector.trim();
      if (q.includes(',')) return q.split(',').some(s => this.matches(s));
      if (q.includes(' > ')) {
        const parts = q.split(' > '); const last = parts.pop();
        return this.matches(last) && !!this.parentElement?.matches(parts.join(' > '));
      }
      const nth = /:nth-of-type\((\d+)\)/.exec(q);
      if (nth && this.parentElement?.children.filter(n => n.tagName === this.tagName).indexOf(this) + 1 !== Number(nth[1])) return false;
      const tag = /^[a-z][a-z0-9-]*/i.exec(q)?.[0];
      if (tag && this.tagName !== tag.toUpperCase()) return false;
      const id = /#([a-z0-9_-]+)/i.exec(q)?.[1]; if (id && this.id !== id) return false;
      for (const [, c] of q.matchAll(/\.([a-z0-9_-]+)/gi)) if (!this.classList.contains(c)) return false;
      for (const [, name, val] of q.matchAll(/\[([a-z0-9_-]+)(?:=["']?([^\]"']*)["']?)?\]/gi)) {
        const actual = this.getAttribute(name);
        if (actual === null || (val !== undefined && actual !== val)) return false;
      }
      return true;
    }
    closest(selector) { for (let n = this; n; n = n.parentElement) if (n.matches(selector)) return n; return null; }
    querySelectorAll(selector) {
      return this.children.flatMap(n => [...(n.matches(selector) ? [n] : []), ...n.querySelectorAll(selector)]);
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  }
  doc = {
    body: new Element('body'), listeners: {}, activeElement: null,
    createElement: tag => new Element(tag),
    getElementById: id => doc.body.querySelector('#' + id),
    querySelectorAll: selector => doc.body.querySelectorAll(selector),
    querySelector: selector => doc.body.querySelector(selector),
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
  };
  const el = (tag, id, parent, text = '') => {
    const n = new Element(tag); if (id) n.id = id; n.textContent = text; parent?.append(n); return n;
  };
  const wrap = el('div', 'wrap', doc.body); wrap.className = 'wrap';
  const content = el('main', 'conversation', wrap);
  const form = el('form', 'compose', wrap);
  const box = el('div', '', form); box.className = 'composebox';
  const composeContent = el('div', '', box); composeContent.className = 'compose-content';
  const slot = el('div', 'aanwijs-context', composeContent);
  const input = el('textarea', 'message', composeContent);
  const point = el('button', 'aanwijsknop', box);
  const hint = el('p', 'aanwijs-hint', form);
  const status = el('span', 'aanwijs-status', form);
  let state = { sturing: { rijen: [] } }, ordinaryClicks = 0; const naarAi = [];
  function addRow(project, ref, title, id = '') {
    const source = { project, ref, titel: title, wat: 'Concrete output voor ' + title };
    let data = state.sturing.rijen.find(r => r.id === project);
    if (!data) state.sturing.rijen.push(data = { id: project, output: { inzet: [] } });
    data.output.inzet.push(source);
    const row = el('div', id, content); row.className = 'onoregel'; row.setAttribute('data-ref', ref); row.setAttribute('data-project', project);
    const p = el('p', '', row); const heading = el('strong', '', p, title);
    const buttons = el('div', '', row); buttons.className = 'onoknoppen';
    const detail = el('button', '', buttons, 'Details'); detail.onclick = () => ordinaryClicks++;
    const nested = el('span', '', detail, ' bekijken');
    return { row, heading, detail, nested, source };
  }
  const a = addRow('curacao', 'output:a11ce1', 'Bevestigingsmail', 'mail-row');
  const b = addRow('kadoly', 'output:a11ce2', 'Aanmeldvraag', 'aanmeld-row');
  function fire(type, target, values = {}) {
    const e = { type, target, button: 0, detail: 1, relatedTarget: null, pointerType: 'mouse', clientX: 10, clientY: 10,
      defaultPrevented: false, stopped: false, preventDefault() { this.defaultPrevented = true; }, stopImmediatePropagation() { this.stopped = true; }, ...values };
    for (const fn of doc.listeners[type] || []) { fn(e); if (e.stopped) break; }
    if (!e.stopped && type === 'click') target.closest('button')?.onclick?.(e);
    return e;
  }
  const api = maakAanwijzen({ document: doc, getState: () => state, getProject: () => selected, projectNaam: id => ({ curacao: 'Todayin', kadoly: 'Kadoly', dashboard: 'Regie' }[id] || id), naarAi: (waar, lijst) => naarAi.push({ waar, lijst }) });
  const pick = target => { const down = fire('pointerdown', target); const click = fire('click', target); return { down, click }; };
  return { doc, el, wrap, content, form, box, slot, input, point, hint, status, a, b, fire, pick, api, naarAi,
    ordinaryClicks: () => ordinaryClicks, replaceRow: (previous, nextRef) => {
      previous.row.remove();
      const row = el('div', previous.row.id, content); row.className = 'onoregel'; row.setAttribute('data-ref', nextRef); row.setAttribute('data-project', previous.source.project);
      const p = el('p', '', row); el('strong', '', p, previous.source.titel);
      const button = el('button', '', row, 'Details bekijken'); return { row, button };
    },
  };
}

test('ordinary controls keep their action until explicitly entering pointing mode', () => {
  const f = fixture(); f.fire('click', f.a.nested);
  assert.equal(f.ordinaryClicks(), 1); assert.equal(f.api.selecties().length, 0);
  f.point.onclick();
  const events = f.pick(f.a.nested);
  assert.equal(events.down.defaultPrevented, true); assert.equal(events.click.stopped, true);
  assert.equal(f.ordinaryClicks(), 1, 'pointing must not run the underlying Details action');
  const [selected] = f.api.selecties();
  assert.equal(selected.type, 'knop'); assert.equal(selected.project, 'curacao'); assert.equal(selected.ref, 'output:a11ce1');
  assert.match(selected.titel, /Details/); assert.equal(selected.tag, 'button');
  assert.equal(f.slot.children.length, 1, 'pointerdown plus click must add once');
});

test('a whole OnO uses its canonical data; buttons are separate context and can be toggled by keyboard', () => {
  const f = fixture(); f.point.onclick(); f.pick(f.a.heading); f.pick(f.a.nested); f.pick(f.b.heading);
  assert.deepEqual(f.api.selecties().map(s => [s.type, s.ref, s.project]), [
    ['ono', 'output:a11ce1', 'curacao'], ['knop', 'output:a11ce1', 'curacao'], ['ono', 'output:a11ce2', 'kadoly'],
  ]);
  assert.equal(f.api.selecties()[0].titel, f.a.source.titel);
  f.fire('click', f.a.nested, { detail: 0 });
  assert.equal(f.api.selecties().length, 2, 'keyboard click toggles the same logical control');
});

test('at most eight distinct items, toggling removes, and duplicate addOno does not multiply context', () => {
  const f = fixture(); f.point.onclick();
  const ps = Array.from({ length: 9 }, (_, i) => f.el('p', 'text-' + i, f.content, 'Tekst ' + i));
  ps.forEach(f.pick); assert.equal(f.api.selecties().length, 8); assert.match(f.status.textContent, /maximaal acht/);
  f.pick(ps[0]); assert.equal(f.api.selecties().length, 7); f.pick(ps[8]); assert.equal(f.api.selecties().length, 8);
  f.api.wis(); assert.equal(f.slot.children.length, 0); assert.equal(f.point.getAttribute('aria-pressed'), 'false');
  f.api.addOno(f.a.source); f.api.addOno(f.a.source); assert.equal(f.api.selecties().length, 1);
});

test('input focus or Escape stops selection and retains the references; composer and its chips are never targets', () => {
  const f = fixture(); f.point.onclick(); f.pick(f.a.heading);
  f.input.focus(); assert.equal(f.point.getAttribute('aria-pressed'), 'false'); assert.equal(f.api.selecties().length, 1);
  f.point.onclick(); f.fire('keydown', f.a.detail, { key: 'Escape' });
  assert.equal(f.point.getAttribute('aria-pressed'), 'false'); assert.equal(f.api.selecties().length, 1);
  f.point.onclick(); f.pick(f.input); f.pick(f.slot.children[0].children[0]);
  assert.equal(f.api.selecties().length, 1);
});

test('cleared refs can be restored after a failure, safely copied, and linked back after DOM refresh', () => {
  const f = fixture(); f.point.onclick(); f.pick(f.a.heading);
  const pending = f.api.selecties(); f.api.wis(); f.api.herstel(pending);
  pending[0].titel = 'Mutated external snapshot';
  assert.equal(f.api.selecties()[0].titel, 'Bevestigingsmail');
  const fresh = f.replaceRow(f.a, 'output:a11ce1');
  f.slot.children[0].children[0].onclick(); assert.equal(fresh.row.scrolled, true);
});

test('a reused DOM path with a different OnO reference is never mistaken for the original target', () => {
  const f = fixture(); f.point.onclick(); f.pick(f.a.detail);
  const wrong = f.replaceRow(f.a, 'output:DIFFERENT');
  f.slot.children[0].children[0].onclick();
  assert.equal(wrong.row.scrolled, undefined); assert.equal(wrong.button.scrolled, undefined);
  assert.match(f.status.textContent, /buiten beeld/);
});

test('hostile labels remain inert text in chips and sent-message references', () => {
  const f = fixture(); const malicious = '<img src=x onerror=alert(1)> & "onclick"';
  f.api.addOno({ ...f.a.source, titel: malicious });
  const chip = f.slot.children[0]; assert.ok(chip.textContent.includes('<img src=x'));
  assert.equal(chip.querySelectorAll('img').length, 0); assert.equal(chip.innerHTML, '');
  const sent = f.el('div', 'sent-message', f.content);
  f.api.berichtContext(sent, f.api.selecties());
  assert.ok(sent.textContent.includes('<img src=x')); assert.equal(sent.querySelectorAll('img').length, 0);
});

for (const pointerType of ['touch', 'pen']) {
  // Henkjan 3 dec 2026: "Moet gewoon windowtje zijn wat daarna in chat geschoten wordt": slepen tekent een kader.
  test(`${pointerType} drag draws a frame that lands in the chat field with the text inside it`, () => {
    const f = fixture(); f.point.onclick();
    const box = (n, l, t, w, h) => { n._rect = { left: l, top: t, right: l + w, bottom: t + h, width: w, height: h }; };
    box(f.a.row, 0, 90, 300, 60); box(f.a.heading.parentElement, 10, 95, 200, 20); box(f.a.heading, 10, 95, 120, 20); box(f.a.detail, 10, 125, 80, 20);
    box(f.b.heading, 10, 400, 120, 20);
    const down = f.fire('pointerdown', f.a.heading, { pointerType, pointerId: 7, clientX: 0, clientY: 85 });
    assert.equal(down.defaultPrevented, false);
    f.fire('pointermove', f.a.heading, { pointerType, pointerId: 7, clientX: 250, clientY: 160 });
    assert.ok(f.doc.body.querySelector('.aanwijs-kader'), 'the frame is visible while dragging');
    const up = f.fire('pointerup', f.a.heading, { pointerType, pointerId: 7, clientX: 250, clientY: 160 });
    assert.equal(up.stopped, true);
    assert.equal(f.doc.body.querySelector('.aanwijs-kader'), null, 'the frame overlay is gone after release');
    const [k] = f.api.selecties();
    assert.equal(k.type, 'kader'); assert.equal(k.project, 'curacao'); assert.equal(k.ref, 'output:a11ce1');
    assert.match(k.tekst, /Bevestigingsmail/); assert.doesNotMatch(k.tekst, /Aanmeldvraag/);
    assert.equal(f.point.getAttribute('aria-pressed'), 'false', 'pointing stops after a frame');
    const click = f.fire('click', f.a.detail); assert.equal(click.stopped, true); assert.equal(f.ordinaryClicks(), 0);
    const rij = f.slot.querySelector('.aanwijs-naar'); assert.ok(rij, 'Claude and ChatGPT appear next to a frame');
    rij.children[2].onclick(); assert.equal(f.naarAi[0].waar, 'chatgpt'); assert.equal(f.naarAi[0].lijst[0].type, 'kader');
  });

  test(`${pointerType} tap selects on pointerup once and suppresses its synthetic control click`, () => {
    const f = fixture(); f.point.onclick();
    const down = f.fire('pointerdown', f.a.nested, { pointerType, pointerId: 2, clientX: 25, clientY: 80 });
    assert.equal(down.defaultPrevented, false); assert.equal(f.api.selecties().length, 0);
    const up = f.fire('pointerup', f.a.nested, { pointerType, pointerId: 2, clientX: 27, clientY: 82 });
    assert.equal(up.defaultPrevented, true); assert.equal(f.api.selecties().length, 1);
    const click = f.fire('click', f.a.nested);
    assert.equal(click.defaultPrevented, true); assert.equal(click.stopped, true);
    assert.equal(f.api.selecties().length, 1); assert.equal(f.ordinaryClicks(), 0);
    const [context] = f.api.selecties();
    assert.equal(context.type, 'knop'); assert.equal(context.ref, 'output:a11ce1');
  });
}

test('a cancelled touch gesture never becomes a selection', () => {
  const f = fixture(); f.point.onclick();
  f.fire('pointerdown', f.a.nested, { pointerType: 'touch', pointerId: 3 });
  f.fire('pointercancel', f.a.nested, { pointerType: 'touch', pointerId: 3 });
  f.fire('pointerup', f.a.nested, { pointerType: 'touch', pointerId: 3 });
  assert.equal(f.api.selecties().length, 0); assert.equal(f.ordinaryClicks(), 0);
});

test('focusing the input immediately after selection leaves Send working without a one-second lockout', () => {
  const f = fixture(); let submitted = 0;
  const send = f.el('button', 'send', f.box, 'Verstuur'); send.onclick = () => submitted++;
  f.point.onclick(); f.pick(f.a.nested); f.input.focus();
  const click = f.fire('click', send);
  assert.equal(click.defaultPrevented, false); assert.equal(submitted, 1);
  assert.equal(f.api.selecties().length, 1, 'sending is an ordinary composer action; factory does not clear context itself');
});

test('a mixed-project goal and its button retain their own project scope over the selected project', () => {
  const f = fixture({ selected: 'kdp' });
  const scope = f.el('div', 'todayin-goal', f.content);
  scope.setAttribute('data-aanwijs-project', 'curacao');
  const figure = f.el('p', 'todayin-value', scope, 'Doel 1.130 bezoeken');
  const change = f.el('button', 'todayin-change', scope, 'Wijzig doel');
  f.point.onclick(); f.pick(figure); f.pick(change);
  assert.deepEqual(f.api.selecties().map(s => [s.titel, s.project]), [
    ['Doel 1.130 bezoeken', 'curacao'], ['Wijzig doel', 'curacao'],
  ]);
  f.api.wis(); f.api.addOno(f.b.source);
  const [reply] = f.api.selecties();
  assert.equal(reply.project, 'kadoly', 'the existing Reageer entry point must use the OnO project, not selected=kdp');
  assert.equal(reply.ref, 'output:a11ce2');
  f.slot.children[0].children[0].onclick();
  assert.equal(f.b.row.scrolled, true, 'the Reageer reference returns to the matching OnO');
});

// Henkjan 4 dec 2026: "Aanwijzen kan er ook uit ik moet gewoon op ieder blok kunnen klikken en dan stuur ik meteen dat hele blok de chat in."
test('a tap on a block (not a control) puts the whole block in the chat field; a second tap removes it', () => {
  const f = fixture();
  f.fire('click', f.a.heading);
  const sel = f.api.selecties();
  assert.equal(sel.length, 1, 'block lands in the chat field without pointing mode');
  assert.equal(sel[0].ref, 'output:a11ce1'); assert.equal(sel[0].project, 'curacao');
  assert.match(sel[0].tekst, /Bevestigingsmail/);
  f.fire('click', f.a.nested);
  assert.equal(f.ordinaryClicks(), 1, 'buttons inside a block keep working');
  assert.equal(f.api.selecties().length, 1, 'a button tap does not add or remove the block');
  f.fire('click', f.a.heading);
  assert.equal(f.api.selecties().length, 0, 'second tap takes the block out again');
});
