/* Designora — component gallery: live previews, readable source and one-click copy. */
(async () => {
  'use strict';
  const { base, copy, toast } = window.Designora;
  const $ = (s) => document.querySelector(s);
  const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const grid = $('#c-grid'), viewer = $('#viewer'), search = $('#c-search');
  let all = [];
  try { all = await (await fetch(new URL('site/components.json', base))).json(); } catch {
    grid.append(make('p', { className: 'c-none', textContent: 'The components could not load. Check your connection and reload the page.' }));
    return;
  }
  const ORDER = ['AI', 'Forms', 'Data', 'Navigation', 'Overlays', 'Feedback', 'Marketing', 'Motion', 'Liquid glass'];
  all.sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));
  let category = '';

  const cards = new Map(all.map((c) => {
    const frame = make('iframe', { title: `${c.name} demo`, loading: 'lazy', src: new URL(`${c.path}?embed`, base).href });
    frame.dataset.demo = '';
    const open = make('button', { type: 'button', className: 'btn btn--sm', textContent: 'View code' });
    open.setAttribute('aria-label', `View ${c.name} code`);
    open.addEventListener('click', () => { location.hash = c.id; });
    return [c, make('article', { className: 'c-card' }, frame, make('div', { className: 'c-meta' }, make('div', {}, make('h2', { textContent: c.name }), make('p', { textContent: c.description })), open))];
  }));
  const none = make('p', { className: 'c-none', textContent: 'No components match. Try another word or category.', hidden: true });
  grid.append(...cards.values(), none);

  const tabs = ['', ...ORDER].map((k) => {
    const b = make('button', { type: 'button', textContent: k || 'All' });
    b.addEventListener('click', () => { category = k; filter(); });
    return [k, b];
  });
  $('#c-cats').append(...tabs.map(([, b]) => b));
  function filter() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    // hiding instead of moving: re-inserting an iframe would reload its demo
    cards.forEach((el, c) => { const on = (!category || c.category === category) && words.every((w) => `${c.name} ${c.category} ${c.description}`.toLowerCase().includes(w)); el.hidden = !on; n += on; });
    tabs.forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === category)));
    none.hidden = n > 0;
    $('#c-status').textContent = `${n} component${n === 1 ? '' : 's'}`;
  }
  search.addEventListener('input', filter);
  $('#c-form').addEventListener('submit', (e) => e.preventDefault());
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !viewer.open && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); } });
  filter();

  /* source: the demo file, minus the stage, the caption and the analytics tag */
  const TOKENS = ':root { --panel: #ffffff; --line: #e1e4ea; --text: #17181c; --muted: #626977; --accent: #1769ff; --accent-2: #4b8dff; --ok: #14804a; --bad: #c42b3a; }';
  const cache = new Map();
  async function source(c) {
    if (cache.has(c.id)) return cache.get(c.id);
    const res = await fetch(new URL(`${c.path}index.html`, base));
    if (!res.ok) throw new Error(String(res.status));
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const css = [...doc.querySelectorAll('style')].map((s) => s.textContent.trim()).join('\n\n');
    const js = [...doc.querySelectorAll('script:not([src])')].map((s) => s.textContent.trim()).filter((s) => !s.includes('window.vaq')).join('\n\n');
    doc.querySelectorAll('script, .caption').forEach((n) => n.remove());
    const lines = (doc.querySelector('.stage') || doc.body).innerHTML.replace(/^\s*\n|\s+$/g, '').replace(/\n\s*\n/g, '\n').split('\n');
    const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    const html = lines.map((l) => l.slice(pad)).join('\n');
    const shared = !!doc.querySelector('link[href*="demo.css"]');
    const s = { HTML: html, CSS: shared ? `${TOKENS}\n\n${css}` : css, JavaScript: js };
    cache.set(c.id, s);
    return s;
  }
  const whole = (s) => `<style>\n${s.CSS}\n</style>\n\n${s.HTML}${s.JavaScript ? `\n\n<script>\n${s.JavaScript}\n</script>` : ''}\n`;

  let current = null, view = 'Preview';
  async function show() {
    const c = current, body = $('#v-body');
    $('#v-tabs').querySelectorAll('button').forEach((b) => { const on = b.textContent === view; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    $('#v-copy').textContent = view === 'Preview' ? 'Copy code' : `Copy ${view}`;
    if (view === 'Preview') {
      const f = make('iframe', { title: `${c.name} demo`, src: new URL(`${c.path}?embed`, base).href });
      f.dataset.demo = '';
      body.replaceChildren(f);
      return;
    }
    try { const s = await source(c); if (current === c) body.replaceChildren(make('pre', {}, make('code', { textContent: s[view] || `This component doesn’t use ${view}.` }))); }
    catch { body.replaceChildren(make('p', { className: 'c-none', textContent: 'The code could not load. Check your connection and try again.' })); }
  }
  ['Preview', 'HTML', 'CSS', 'JavaScript'].forEach((v) => {
    const b = make('button', { type: 'button', textContent: v });
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { view = v; show(); });
    $('#v-tabs').append(b);
  });
  $('#v-tabs').addEventListener('keydown', (e) => {
    const list = [...e.currentTarget.children], i = list.indexOf(document.activeElement), n = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key];
    if (n === undefined) return;
    const b = list[(n + list.length) % list.length];
    b.click(); b.focus();
  });
  const grab = async (fn, msg) => { let text; try { text = fn(await source(current)); } catch { toast('The code could not load'); return; } copy(text, msg); };
  $('#v-copy').addEventListener('click', () => grab((s) => (view === 'Preview' ? whole(s) : s[view]), view === 'Preview' ? 'Code copied' : `${view} copied`));
  $('#v-prompt').addEventListener('click', () => grab((s) => `Add this ${current.name.toLowerCase()} to my project.\n\n${current.description}\n\nPort it to the project's framework and use its existing tokens for color, type and spacing. Keep the keyboard behavior, the ARIA attributes and the reduced-motion rule. Leave out anything after the "demo" comment, which only drives the preview.\n\n\`\`\`html\n${whole(s)}\`\`\`\n`, 'Copied for your agent'));
  function route() {
    const c = all.find((x) => x.id === location.hash.slice(1));
    if (!c) { if (viewer.open) viewer.close(); return; }
    current = c; view = 'Preview';
    $('#v-title').textContent = c.name;
    $('#v-desc').textContent = `${c.description} ${c.tech}.`;
    $('#v-open').href = new URL(c.path, base).href;
    if (!viewer.open) viewer.showModal();
    show();
  }
  $('#v-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => { $('#v-body').replaceChildren(); if (location.hash) history.replaceState(null, '', location.pathname); });
  addEventListener('hashchange', route);
  route();
})();
