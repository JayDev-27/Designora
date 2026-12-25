/* Designora — behaviour shared by every page: theme, mobile menu, live counts, toast, and the
 * board store. Boards live only in this browser's localStorage; nothing is uploaded. */
(() => {
  'use strict';
  const base = new URL('../', document.currentScript.src); // shell.js lives in /site/
  const root = document.documentElement;
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };

  /* theme */
  const themeBtn = document.querySelector('[data-theme-toggle]');
  const themed = () => {
    const dark = root.dataset.theme === 'dark';
    themeBtn?.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    document.querySelectorAll('iframe[data-demo]').forEach(themeFrame);
  };
  function themeFrame(f) { try { f.contentDocument.documentElement.classList.add('embed'); f.contentDocument.documentElement.dataset.theme = root.dataset.theme || 'light'; } catch { /* not loaded yet */ } }
  themeBtn?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    write('fl-theme', root.dataset.theme);
    themed();
  });
  document.addEventListener('load', (e) => { if (e.target.matches?.('iframe[data-demo]')) themeFrame(e.target); }, true);
  themed();

  /* mobile menu */
  const menu = document.querySelector('[data-menu]'), nav = document.querySelector('.top-nav');
  const setMenu = (open) => { nav.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu?.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav?.classList.contains('is-open')) { setMenu(false); menu.focus(); } });

  /* toast + copy. A modal dialog hides everything behind it, so the toast moves into the open one. */
  let timer = 0;
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('p'); t.className = 'toast'; t.setAttribute('role', 'status'); }
    const host = document.querySelector('dialog[open]') || document.body;
    if (t.parentNode !== host) host.append(t);
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add('is-on'));
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove('is-on'), 2200);
  }
  async function copy(text, msg = 'Copied') {
    try { await navigator.clipboard.writeText(text); toast(msg); return true; } catch { toast('Your browser blocked copying'); return false; }
  }

  /* board store */
  const KEY = 'designora-boards-v1';
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const fresh = () => { const b = { id: uid(), name: 'My board', items: [] }; return { active: b.id, boards: [b] }; };
  const str = (v, n = 2000) => (typeof v === 'string' ? v.slice(0, n) : '');
  function cleanItem(i) {
    if (!i || typeof i !== 'object' || !str(i.key) || !str(i.name)) return null;
    return {
      key: str(i.key, 600), name: str(i.name, 300), collection: str(i.collection, 60), label: str(i.label, 60),
      url: str(i.url), source: str(i.source), preview: str(i.preview), note: str(i.note), stance: i.stance === 'avoid' ? 'avoid' : 'prefer',
      colors: (Array.isArray(i.colors) ? i.colors : []).filter((c) => /^#[0-9a-f]{3,8}$/i.test(c)).slice(0, 8),
      fonts: (Array.isArray(i.fonts) ? i.fonts : []).map((f) => str(f, 80)).filter(Boolean).slice(0, 6),
      evidence: (Array.isArray(i.evidence) ? i.evidence : []).map((f) => str(f, 300)).filter(Boolean).slice(0, 30),
      pins: (Array.isArray(i.pins) ? i.pins : []).filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y))
        .map((p) => ({ x: Math.min(100, Math.max(0, p.x)), y: Math.min(100, Math.max(0, p.y)), text: str(p.text, 500) })).slice(0, 20),
    };
  }
  function cleanBoard(b) {
    if (!b || !Array.isArray(b.items)) return null;
    return { id: str(b.id, 40) || uid(), name: str(b.name, 60) || 'Untitled board', items: b.items.map(cleanItem).filter(Boolean) };
  }
  function load() {
    try {
      const d = JSON.parse(read(KEY));
      const boards = d.boards.map(cleanBoard).filter(Boolean);
      if (boards.length) return { active: boards.some((b) => b.id === d.active) ? d.active : boards[0].id, boards };
    } catch { /* first visit or unreadable data */ }
    return fresh();
  }
  let data = load();
  const active = () => data.boards.find((b) => b.id === data.active);
  function save() {
    if (!write(KEY, JSON.stringify(data))) toast('This browser is blocking storage, so the board won’t be kept');
    announce();
  }
  function announce() {
    document.querySelectorAll('[data-board-count]').forEach((n) => { n.textContent = active().items.length; n.hidden = !active().items.length; });
    document.dispatchEvent(new CustomEvent('board:change'));
  }
  addEventListener('storage', (e) => { if (e.key === KEY) { data = load(); announce(); } });
  const board = {
    get all() { return data.boards; },
    get active() { return active(); },
    has: (key) => active().items.some((i) => i.key === key),
    add(item) { const i = cleanItem(item); if (i && !board.has(i.key)) { active().items.unshift(i); save(); } },
    remove(key) { active().items = active().items.filter((i) => i.key !== key); save(); },
    restore(item, index) { active().items.splice(index, 0, item); save(); },
    update(key, patch) { const i = active().items.find((x) => x.key === key); if (i) { Object.assign(i, patch); save(); } },
    use(id) { if (data.boards.some((b) => b.id === id)) { data.active = id; save(); } },
    create(name) { const b = { id: uid(), name: str(name, 60) || 'Untitled board', items: [] }; data.boards.push(b); data.active = b.id; save(); },
    rename(name) { active().name = str(name, 60) || active().name; save(); },
    drop() { data.boards = data.boards.filter((b) => b.id !== data.active); if (!data.boards.length) data = fresh(); else data.active = data.boards[0].id; save(); },
    import(raw) { const b = cleanBoard(raw); if (!b) return false; b.id = uid(); data.boards.push(b); data.active = b.id; save(); return true; },
  };

  /* A board or a single reference, written as a brief a coding agent can act on. */
  function itemBrief(i, n) {
    const out = [`${n ? `${n}. ` : ''}**${i.name}**${i.label ? ` (${i.label})` : ''}`];
    if (i.note) out.push(`   - ${i.stance === 'avoid' ? 'Avoid' : 'Why'}: ${i.note.replace(/\s+/g, ' ').trim()}`);
    if (i.url) out.push(`   - Link: ${i.url}`);
    if (i.source && i.source !== i.url) out.push(`   - Found on: ${i.source}`);
    if (i.colors?.length) out.push(`   - Colors: ${i.colors.join(', ')}`);
    if (i.fonts?.length) out.push(`   - Typefaces: ${i.fonts.join(', ')}`);
    if (i.evidence?.length) out.push(`   - Local evidence: ${i.evidence.map((e) => `\`${e}\``).join(', ')}`);
    i.pins?.forEach((p, k) => p.text && out.push(`   - Note ${k + 1}, at ${Math.round(p.x)}% across and ${Math.round(p.y)}% down the preview: ${p.text}`));
    return out.join('\n');
  }
  function boardBrief(b) {
    const like = b.items.filter((i) => i.stance !== 'avoid'), avoid = b.items.filter((i) => i.stance === 'avoid');
    const part = (title, list) => (list.length ? `\n## ${title}\n\n${list.map((i, k) => itemBrief(i, k + 1)).join('\n\n')}\n` : '');
    return `# Design brief: ${b.name}\n\nRead these references before you design. Follow the reasons, not just the look, and keep this project's own stack and brand. Don't copy logos, artwork or text from the references.\n${part('Use as direction', like)}${part('Steer away from', avoid)}`;
  }

  /* live numbers: catalog total and GitHub stars */
  fetch(new URL('data/library-manifest.json', base)).then((r) => r.json()).then((m) => {
    const total = m.collections.reduce((a, c) => a + c.count, 0).toLocaleString('en-US');
    document.querySelectorAll('[data-total]').forEach((n) => { n.textContent = total; });
  }).catch(() => {});
  const stars = document.querySelectorAll('[data-stars]');
  if (stars.length) {
    const show = (n) => stars.forEach((s) => { s.textContent = n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : n; s.hidden = false; });
    let c = null;
    try { c = JSON.parse(read('fl-stars-v1')); } catch { /* ignore */ }
    if (typeof c?.n === 'number') show(c.n);
    if (!c || Date.now() - c.t > 18e5) {
      fetch('https://api.github.com/repos/JayDev-27/Designora').then((r) => (r.ok ? r.json() : null)).then((d) => {
        if (!Number.isFinite(d?.stargazers_count)) return;
        write('fl-stars-v1', JSON.stringify({ n: d.stargazers_count, t: Date.now() }));
        show(d.stargazers_count);
      }).catch(() => {});
    }
  }
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    const src = document.querySelector(b.dataset.copy);
    copy(src.textContent.trim(), b.dataset.copied || 'Copied');
  }));

  window.Designora = { base, toast, copy, board, itemBrief, boardBrief };
  announce();
})();
