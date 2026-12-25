/* Designora — board: references with reasons, side-by-side comparison with pinned notes, and the brief. */
(() => {
  'use strict';
  const { base, board, boardBrief, copy, toast } = window.Designora;
  const $ = (s) => document.querySelector(s);
  const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const label = (n, text) => { n.setAttribute('aria-label', text); return n; };
  const main = $('#b-main');
  const safe = (v) => { try { const u = new URL(v, base); return v && /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };
  let mode = { '#compare': 'compare', '#brief': 'brief' }[location.hash] || 'refs';
  let chosen = null;       // keys on the comparison stage
  let quiet = false;       // true while a text field saves itself, so its card isn't rebuilt under the cursor

  function shot(item, tag = 'div') {
    const box = make(tag, { className: 'shot' });
    const fallback = () => {
      if (item.colors.length) { const s = make('span', { className: 'sw' }); item.colors.forEach((c) => { const i = make('i'); i.style.background = c; s.append(i); }); box.replaceChildren(s); } else box.replaceChildren(make('span', { className: 't', textContent: item.name }));
    };
    const src = safe(item.preview);
    if (!src) { fallback(); return box; }
    if (item.collection === 'icons') box.classList.add('is-icon');
    const img = make('img', { alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', src });
    img.onerror = fallback;
    box.append(img);
    return box;
  }
  const save = (key, patch) => { quiet = true; board.update(key, patch); quiet = false; heading(); };

  function heading() {
    const b = board.active, reasons = b.items.filter((i) => i.note.trim()).length;
    if (document.activeElement !== $('#b-name')) $('#b-name').value = b.name;
    $('#b-sub').textContent = b.items.length ? `${b.items.length} reference${b.items.length === 1 ? '' : 's'}, ${reasons} with a reason` : 'Saved in this browser';
    $('#b-pick').replaceChildren(...board.all.map((x) => make('option', { value: x.id, textContent: `${x.name} (${x.items.length})`, selected: x.id === b.id })));
    $('#b-copy').disabled = !b.items.length;
    document.querySelectorAll('.b-switch button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === mode)));
  }

  function removeItem(item) {
    const index = board.active.items.indexOf(item);
    board.remove(item.key);
    const undo = make('button', { type: 'button', className: 'btn btn--sm', textContent: `Undo removing ${item.name}` });
    undo.addEventListener('click', () => board.restore(item, index));
    const bar = make('p', { id: 'undo' }, undo);
    bar.style.cssText = 'margin: 0 0 16px';
    $('#undo')?.remove();
    main.prepend(bar);
    undo.focus();
  }
  function card(item) {
    const note = make('textarea', { className: 'field', rows: 2, value: item.note, placeholder: item.stance === 'avoid' ? 'Too busy for a first visit' : 'The spacing stays calm even with lots of data' });
    note.addEventListener('input', () => save(item.key, { note: note.value }));
    const stance = label(make('div', { className: 'stance' }), `How to use ${item.name}`);
    stance.setAttribute('role', 'group');
    [['prefer', 'Use'], ['avoid', 'Avoid']].forEach(([v, t]) => {
      const b = make('button', { type: 'button', textContent: t });
      b.setAttribute('aria-pressed', String(item.stance === v));
      b.addEventListener('click', () => { save(item.key, { stance: v }); const next = card(item); el.replaceWith(next); next.querySelector(`.stance button:${v === 'avoid' ? 'last' : 'first'}-child`).focus(); });
      stance.append(b);
    });
    const bin = label(make('button', { type: 'button', className: 'btn btn--sm btn--icon' }), `Remove ${item.name}`);
    bin.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-trash"/></svg>';
    bin.addEventListener('click', () => removeItem(item));
    const url = safe(item.url), title = make('h2');
    title.append(url ? make('a', { href: url, target: '_blank', rel: 'noopener noreferrer', textContent: item.name }) : item.name);
    const el = make('article', { className: `b-item${item.stance === 'avoid' ? ' is-avoid' : ''}` }, shot(item),
      make('div', { className: 'b-body' }, title, make('p', { textContent: item.label }), make('label', {}, item.stance === 'avoid' ? 'What should your agent avoid?' : 'Why did you keep it?', note), make('div', { className: 'b-foot' }, stance, bin)));
    return el;
  }

  function empty() {
    const start = make('button', { type: 'button', className: 'btn', textContent: 'Try a sample board' });
    start.addEventListener('click', async () => {
      const pick = [['refero-stripe', 'One bold gradient does all the work. The rest of the page stays plain.'], ['refero-mercury', 'A single quiet scene sets the mood before any feature is mentioned.'], ['refero-wise', 'The headline is huge and says exactly what you can do.'], ['refero-raycast', 'Strong contrast, and only one thing to look at first.']];
      try {
        const { items } = await (await fetch(new URL('data/landing-pages.json', base))).json();
        [...pick].reverse().forEach(([id, note]) => { const i = items.find((x) => x.id === id); if (i) board.add({ key: `captures|${i.id}|${i.name.replace(/ — homepage$/, '')}`, name: i.name.replace(/ — homepage$/, ''), collection: 'captures', label: 'Capture', url: i.url, source: i.source, preview: i.preview, note, evidence: [i.record, i.preview] }); });
      } catch { toast('The sample could not load. Check your connection'); }
    });
    return make('div', { className: 'b-empty' }, make('img', { src: new URL('site/glyphs/board.svg', base).href, alt: '', width: 60, height: 60 }), make('h2', { textContent: 'Save the first thing you like' }),
      make('p', { textContent: 'Find a reference in the library, add it here and write one line about why it works. Your agent gets both.' }), make('div', {}, make('a', { className: 'btn btn--blue', href: new URL('library/', base).href, textContent: 'Browse the library' }), start));
  }

  /* compare: up to three on the stage; click or press Enter on a picture to pin a note */
  function compare() {
    const items = board.active.items;
    chosen = (chosen || items.slice(0, 2).map((i) => i.key)).filter((k) => items.some((i) => i.key === k));
    const strip = make('div', { className: 'cmp-pick' }, ...items.map((i) => {
      const b = make('button', { type: 'button' }, shot(i), make('b', { textContent: i.name })), on = chosen.includes(i.key);
      b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => {
        if (on) chosen = chosen.filter((k) => k !== i.key); else { chosen.push(i.key); if (chosen.length > 3) chosen.shift(); }
        const x = strip.scrollLeft; paint(); const s = $('.cmp-pick'); s.scrollLeft = x; s.children[items.indexOf(i)]?.focus({ preventScroll: true });
      });
      return b;
    }));
    const stage = make('div', { className: 'cmp' }, ...chosen.map((k) => side(items.find((i) => i.key === k))));
    return [strip, make('p', { className: 'cmp-help', textContent: chosen.length ? 'Pick up to three. Click a spot on a picture to pin a note there.' : 'Pick up to three references to compare.' }), ...(chosen.length ? [stage] : [])];
  }
  function side(item) {
    const wrap = make('section'), frame = make('div', { className: 'frame' }), pic = label(shot(item, 'button'), `Pin a note on ${item.name}`), list = make('ol', { className: 'pins' });
    pic.type = 'button';
    const draw = (focus = -1) => {
      frame.querySelectorAll('.pin').forEach((p) => p.remove());
      list.replaceChildren(...item.pins.map((p, n) => {
        const text = label(make('input', { className: 'field', value: p.text, placeholder: 'What stands out here?' }), `Note ${n + 1} on ${item.name}`);
        text.addEventListener('input', () => { p.text = text.value; save(item.key, { pins: item.pins }); });
        const dot = label(make('button', { type: 'button', className: 'pin', textContent: n + 1 }), `Go to note ${n + 1}`);
        dot.style.left = `${p.x}%`; dot.style.top = `${p.y}%`;
        dot.addEventListener('click', () => text.focus());
        frame.append(dot);
        const del = label(make('button', { type: 'button', className: 'btn btn--sm btn--icon', textContent: '×' }), `Delete note ${n + 1}`);
        del.addEventListener('click', () => { item.pins.splice(n, 1); save(item.key, { pins: item.pins }); draw(); pic.focus(); });
        if (n === focus) setTimeout(() => text.focus());
        return make('li', {}, make('span', { textContent: n + 1 }), text, del);
      }));
    };
    pic.addEventListener('click', (e) => {
      if (item.pins.length >= 20) { toast('A reference can hold 20 notes'); return; }
      const r = pic.getBoundingClientRect(), keyboard = e.detail === 0;
      item.pins.push({ x: keyboard ? 50 : ((e.clientX - r.left) / r.width) * 100, y: keyboard ? 50 : ((e.clientY - r.top) / r.height) * 100, text: '' });
      save(item.key, { pins: item.pins });
      draw(item.pins.length - 1);
    });
    frame.append(pic);
    draw();
    wrap.append(make('h2', { textContent: item.name }), frame, ...(item.note ? [make('p', { className: 'cmp-why', textContent: item.note })] : []), list);
    return wrap;
  }

  function paint() {
    heading();
    const items = board.active.items;
    if (!items.length) main.replaceChildren(empty());
    else if (mode === 'compare') main.replaceChildren(...compare());
    else if (mode === 'brief') main.replaceChildren(make('div', { className: 'brief' }, make('pre', { textContent: boardBrief(board.active) })));
    else main.replaceChildren(make('div', { className: 'b-grid' }, ...items.map(card)));
  }
  document.addEventListener('board:change', () => { if (!quiet) paint(); });
  const setMode = (m) => { mode = m; history.replaceState(null, '', m === 'refs' ? location.pathname : `#${m}`); paint(); };
  document.querySelectorAll('.b-switch button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  addEventListener('hashchange', () => setMode({ '#compare': 'compare', '#brief': 'brief' }[location.hash] || 'refs'));

  /* board actions */
  const ask = $('#ask');
  function prompt({ title, text = '', ok, input, bad }) {
    $('#ask-title').textContent = title; $('#ask-text').textContent = text; $('#ask-text').hidden = !text;
    $('#ask-input').hidden = !input; $('#ask-input').required = !!input; $('#ask-input').value = '';
    $('#ask-ok').textContent = ok; $('#ask-ok').classList.toggle('is-bad', !!bad);
    ask.returnValue = '';
    ask.showModal();
    return new Promise((done) => ask.addEventListener('close', () => done(ask.returnValue === 'ok' ? $('#ask-input').value.trim() || true : null), { once: true }));
  }
  // Enter in the name field should confirm, not press Cancel, the first button in the form
  $('#ask-input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#ask-ok').click(); } });
  const reset = () => { chosen = null; };
  $('#b-new').addEventListener('click', async () => { const name = await prompt({ title: 'Name your board', ok: 'Create board', input: true }); if (typeof name === 'string') { reset(); board.create(name); } });
  $('#b-pick').addEventListener('change', (e) => { reset(); board.use(e.target.value); });
  $('#b-name').addEventListener('change', (e) => { quiet = true; board.rename(e.target.value.trim()); quiet = false; e.target.value = board.active.name; paint(); });
  $('#b-name').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); });
  $('#b-copy').addEventListener('click', () => copy(boardBrief(board.active), 'Brief copied. Paste it into your agent'));
  const file = (ext, type, text) => { const a = make('a', { href: URL.createObjectURL(new Blob([text], { type })), download: `${board.active.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'board'}.${ext}` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const more = $('.b-more'), act = (id, fn) => $(id).addEventListener('click', () => { more.open = false; fn(); });
  act('#b-md', () => file('md', 'text/markdown', boardBrief(board.active)));
  act('#b-json', () => file('json', 'application/json', JSON.stringify(board.active, null, 2)));
  act('#b-import', () => $('#b-file').click());
  act('#b-drop', async () => { const b = board.active; if (await prompt({ title: `Delete “${b.name}”?`, text: `This removes ${b.items.length} saved reference${b.items.length === 1 ? '' : 's'} and your notes. It can’t be undone.`, ok: 'Delete board', bad: true })) { reset(); board.drop(); toast('Board deleted'); } });
  $('#b-file').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    let ok = false;
    try { reset(); ok = board.import(JSON.parse(await f.text())); } catch { /* not JSON */ }
    toast(ok ? 'Board imported' : 'That file isn’t a Designora board');
  });
  document.addEventListener('pointerdown', (e) => { if (more.open && !more.contains(e.target)) more.open = false; });
  more.addEventListener('keydown', (e) => { if (e.key === 'Escape') { more.open = false; more.querySelector('summary').focus(); } });
  paint();
})();
