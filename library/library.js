/* Designora — library viewer.
 * All catalog text is external, untrusted metadata: it is rendered with DOM APIs (textContent),
 * never parsed as HTML, and every link goes through safeUrl().
 */
'use strict';

const COLLECTIONS = {
  captures:          { file: 'landing-pages.json',       label: 'Captured pages',   short: 'Capture' },
  styles:            { file: 'refero-styles.json',       label: 'Design systems',   short: 'Refero style' },
  'design-md':       { file: 'design-md.json',           label: 'DESIGN.md',        short: 'DESIGN.md' },
  'ui-patterns':     { file: 'ui-patterns.json',          label: 'UI patterns',       short: 'UI pattern' },
  'web-demos':       { file: 'web-demos.json',            label: 'Web platform demos', short: 'Web demo' },
  'framework-examples': { file: 'framework-examples.json', label: 'Framework examples', short: 'Framework example' },
  'fluent-ui':       { file: 'fluent-ui.json',           label: 'Fluent UI Storybook', short: 'Fluent UI' },
  'webdx-baseline':  { file: 'webdx-baseline.json',      label: 'WebDX Baseline',    short: 'Baseline' },
  'mdn-compat':      { file: 'mdn-compat.json',          label: 'MDN compatibility', short: 'MDN compat' },
  'visual-demos':    { file: 'visual-demos.json',        label: 'Visual demos',      short: 'Demo' },
  codrops:           { file: 'codrops-webgl.json',       label: 'WebGL & demos',    short: 'Codrops' },
  motion:            { file: 'motion-examples.json',     label: 'Motion',           short: 'Motion' },
  transitions:       { file: 'transitions.json',         label: 'Transitions',      short: 'Transition' },
  godly:             { file: 'godly.json',               label: 'Godly',            short: 'Godly' },
  'godly-apps':      { file: 'godly-apps.json',          label: 'App screenshots',  short: 'App' },
  'godly-logos':     { file: 'godly-logos.json',         label: 'Logos',            short: 'Logo' },
  lusion:            { file: 'lusion.json',              label: 'Lusion index',     short: 'Lusion' },
  fonts:             { file: 'envato-award-fonts.json',  label: 'Fonts',            short: 'Font' },
  'media-resources': { file: 'video-resources.json',     label: 'Resources',        short: 'Resource' },
  'google-fonts':    { file: 'google-fonts.json',        label: 'Google Fonts',     short: 'Google Font' },
  threejs:           { file: 'threejs-examples.json',    label: 'Three.js',         short: 'Three.js' },
  icons:             { file: 'open-icons.json',          label: 'Icons',            short: 'Icon' },
  showcases:         { file: 'showcases.json',           label: 'Showcases',        short: 'Showcase' },
};
const GROUPS = {
  sites:      { label: 'Sites',          types: ['captures', 'godly', 'lusion', 'showcases'] },
  brand:      { label: 'Apps and logos', types: ['godly-apps', 'godly-logos'] },
  systems:    { label: 'Design systems', types: ['styles', 'design-md'] },
  components: { label: 'UI patterns',    types: ['ui-patterns', 'fluent-ui', 'framework-examples'] },
  motion:     { label: 'Motion',         types: ['transitions', 'motion'] },
  three:      { label: '3D and WebGL',   types: ['visual-demos', 'threejs', 'codrops'] },
  type:       { label: 'Type',           types: ['google-fonts', 'fonts'] },
  icons:      { label: 'Icons',          types: ['icons'] },
  platform:   { label: 'Web platform',   types: ['web-demos', 'webdx-baseline', 'mdn-compat'] },
  resources:  { label: 'Resources',      types: ['media-resources'] },
};
const ALL = Object.values(GROUPS).flatMap((g) => g.types);
// "Everything" opens on these; the rest of the catalogs (about 14 MB) load once someone searches or scrolls on
const FRONT = ['captures', 'showcases', 'styles', 'transitions', 'visual-demos'];
const groupOf = (type) => Object.keys(GROUPS).find((g) => GROUPS[g].types.includes(type));
const loadedFonts = new Set();
function loadGoogleFont(family) {
  // only the glyphs of the family name are requested (text=), so each card costs a few KB
  if (loadedFonts.has(family) || loadedFonts.size > 400) return;
  loadedFonts.add(family);
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}&text=${encodeURIComponent(family + 'Aa')}&display=swap`;
  document.head.append(l);
}
const PAGE = 36;
const BASE = new URL('../', location.href);
const { toast, copy, board, itemBrief } = window.Designora;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover)').matches;

const $ = (s) => document.querySelector(s);
const grid = $('#results'), status = $('#status'), search = $('#search'), more = $('#more'), detail = $('#detail');

// type is one collection; group is a set of them; neither means everything
const state = { q: '', group: '', type: '', theme: '', view: 'grid', shown: PAGE, deep: false };
const loaded = {};           // collection -> records
const counts = {};           // collection -> count from manifest
let matching = [];

/* ── helpers ─────────────────────────────────────────── */
function node(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
function safeUrl(value) {
  if (typeof value !== 'string' || !value || value.startsWith('//')) return null;
  try { const u = new URL(value, BASE); return ['http:', 'https:'].includes(u.protocol) ? u.href : null; } catch { return null; }
}
const REPO_BLOB = 'https://github.com/JayDev-27/Designora/blob/main/';
function link(text, value, cls = 'pill') {
  const a = node('a', cls, text);
  // repo Markdown renders on GitHub; served raw by the static host it would show as plain text
  if (typeof value === 'string' && /^(?![a-z]+:|\/\/)[\w./-]+\.md$/i.test(value)) value = REPO_BLOB + value.replace(/^\.?\//, '');
  const href = safeUrl(value);
  a.href = href || '#';
  if (href && new URL(href).origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  return a;
}
function domain(value) { try { return new URL(value, BASE).hostname.replace(/^www\./, ''); } catch { return ''; } }
function hash(str) { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }
const HEX = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i;
function lum(hex) {
  let h = hex.slice(1); if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
function pair(colors) {
  const cs = (colors || []).map((c) => c.hex).filter((h) => HEX.test(h));
  if (!cs.length) return ['#f1f2f6', '#0a0b10', cs];
  let best = [0, cs[0], cs[1] || '#0a0b10'];
  for (const a of cs) for (const b of cs) if (a !== b) { const c = contrast(a, b); if (c > best[0]) best = [c, a, b]; }
  let [score, bg, fg] = best;
  if (score < 4.5) fg = contrast(bg, '#ffffff') > contrast(bg, '#0a0b10') ? '#ffffff' : '#0a0b10';
  return [bg, fg, cs];
}

/* ── visuals per collection ──────────────────────────── */
const isDark = () => document.documentElement.dataset.theme === 'dark';
const BROWSERS = {
  chrome: 'Chrome', chrome_android: 'Chrome Android', edge: 'Edge', firefox: 'Firefox',
  firefox_android: 'Firefox Android', safari: 'Safari', safari_ios: 'Safari iOS',
};
const BASELINE = { limited: 'Limited availability', newly: 'Newly available', widely: 'Widely available' };

function thumbnail(v, candidates, { alt = '', className = '', onFailure } = {}) {
  const urls = [...new Set(candidates.map(safeUrl).filter(Boolean))];
  if (!urls.length) return;
  const img = node('img', `preview-image ${className}`);
  img.alt = alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.addEventListener('load', () => img.classList.add('is-ready'));
  img.addEventListener('error', () => {
    if (urls.length) { img.src = urls.shift(); return; }
    img.remove();
    onFailure?.();
  });
  img.src = urls.shift();
  v.append(img);
}

function imageVisual(v, item, candidates, { alt, className, badge, live } = {}) {
  const placeholder = typeVisual(item, node('div', 'preview-placeholder'));
  placeholder.setAttribute('aria-hidden', 'true');
  v.append(placeholder);
  const mark = badge ? node('span', live ? 'badge live' : 'badge', badge) : null;
  thumbnail(v, candidates, { alt, className, onFailure: () => mark?.remove() });
  if (mark) v.append(mark);
}

function supportVisual(item, v) {
  v.classList.add('v-support');
  const availability = BASELINE[item.baseline] || item.category;
  v.append(node('span', 'k', availability), node('b', '', item.name));
  const summary = node('div', 'support-summary');
  for (const browser of ['chrome', 'firefox', 'safari']) {
    const cell = node('div', 'support-browser');
    const version = item.browserSupport?.[browser] || '—';
    cell.append(node('span', '', BROWSERS[browser]), node('strong', '', version));
    summary.append(cell);
  }
  v.append(summary);
  return v;
}

function visual(item, { large = false } = {}) {
  const v = node('div', 'card-visual');
  const c = item.collection;
  if ((c === 'captures' || c === 'lusion') && safeUrl(item.preview)) {
    const label = c === 'lusion' ? (item.type === 'labs' ? 'Labs experiment' : 'Case study') : item.status === 'captured' ? (item.viewport?.mobile ? 'Mobile' : '') : 'Needs review';
    imageVisual(v, item, [item.preview], { alt: `Captured viewport of ${item.name}`, className: item.viewport?.mobile ? 'mobile' : '',
      badge: label });
    if (large && safeUrl(item.video)) {
      const vid = node('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.controls = true; vid.preload = 'metadata'; vid.poster = safeUrl(item.preview); vid.autoplay = !reduced && !item.previewFrame;
      vid.setAttribute('aria-label', `Scroll recording of ${item.name}`);
      vid.addEventListener('loadedmetadata', () => v.classList.add('is-playing'), { once: true });
      vid.addEventListener('error', () => { vid.remove(); v.classList.remove('is-playing'); }, { once: true });
      vid.src = safeUrl(item.video);
      v.append(vid);
    }
    return v;
  }
  if (c === 'styles') {
    const [bg, fg, cs] = pair(item.colors);
    v.classList.add('v-brand'); v.style.background = bg; v.style.color = fg; v.style.borderColor = 'transparent';
    const bar = node('div', 'bar'); cs.slice(0, 6).forEach((h) => { const i = node('i'); i.style.background = h; bar.append(i); });
    v.append(node('small', '', [item.theme, item.category].filter(Boolean).join(' · ')), node('b', '', item.name), bar);
    thumbnail(v, [item.preview], { alt: `Reference image for ${item.name}` });
    return v;
  }
  if (safeUrl(item.preview) || safeUrl(item.previewSocialCard)) {
    const candidates = [c === 'transitions' && isDark() ? item.previewDark : null, item.preview, item.previewSocialCard];
    const badges = { showcases: item.category || 'Showcase', transitions: 'Transition',
      codrops: item.kind === 'article-reference' ? 'Article' : 'Demo repo', threejs: item.category,
      motion: item.platform || 'Motion', 'godly-apps': item.category, 'godly-logos': item.category,
      'visual-demos': item.platform };
    const className = item.previewSource === 'github-social-card' || c === 'fluent-ui' ? 'contain' :
      c === 'godly-apps' ? 'mobile' :
      c === 'godly-logos' ? 'center' :
      c === 'motion' ? 'demo-preview' :
        c === 'visual-demos' ? `demo-preview${item.platform === 'Apache ECharts' ? ' demo-preview--chart' : ''}` : '';
    imageVisual(v, item, candidates, { alt: `Preview of ${item.name}`, className, badge: badges[c], live: c === 'showcases' });
    return v;
  }
  if (c === 'icons' && safeUrl(item.svg)) {
    v.classList.add('v-icon');
    thumbnail(v, [item.svg], { alt: `${item.name} icon`, onFailure: () => {
      v.classList.remove('v-icon'); v.replaceChildren(); typeVisual(item, v);
    } });
    v.append(node('span', 'k', item.set));
    return v;
  }
  if (c === 'mdn-compat' || c === 'webdx-baseline') return supportVisual(item, v);
  if (c === 'design-md' && item.colors?.length) {
    // the analysis's own palette: canvas as background, primary as accent, swatches along the bottom
    const cs = item.colors.map((x) => x.hex).filter((h) => HEX.test(h));
    const byName = (n) => item.colors.find((x) => (x.name || '').toLowerCase().includes(n))?.hex;
    const bg = [byName('canvas'), byName('background'), byName('surface')].find((h) => h && HEX.test(h)) || pair(item.colors)[0];
    const fg = contrast(bg, '#ffffff') > contrast(bg, '#0a0b10') ? '#ffffff' : '#0a0b10';
    const accent = [byName('primary'), byName('brand'), byName('accent')].find((h) => h && HEX.test(h) && h !== bg) || fg;
    v.classList.add('v-brand', 'v-design'); v.style.background = bg; v.style.color = fg; v.style.borderColor = 'transparent';
    v.style.setProperty('--accent-c', accent);
    const bar = node('div', 'bar'); cs.slice(0, 7).forEach((h) => { const i = node('i'); i.style.background = h; bar.append(i); });
    v.append(node('small', '', ['DESIGN.md', item.category].filter(Boolean).join(' · ')), node('b', '', item.name), bar);
    return v;
  }
  if (c === 'framework-examples') {
    const repo = (item.url.split('/')[4] || '').toLowerCase();
    const fw = repo === 'next.js' ? 'Next.js' : repo === 'astro' ? 'Astro' : repo;
    const path = item.url.split('/examples/')[1] || item.name;
    v.classList.add('v-code', `v-code--${repo.replace(/[^a-z]/g, '')}`);
    const head = node('div', 'v-code__bar'); head.append(node('i'), node('i'), node('i'), node('span', '', `${fw} / examples`));
    const body = node('pre', 'v-code__body');
    body.append(node('span', 'c', `$ npx create-${repo === 'astro' ? 'astro' : 'next-app'} --example`), document.createTextNode('\n'), node('b', '', path.replace(/\/$/, '')));
    v.append(head, body, node('span', 'k', fw));
    return v;
  }
  if (c === 'google-fonts') {
    loadGoogleFont(item.name);
    v.classList.add('v-font', 'gf');
    const b = node('b', '', item.name); b.style.fontFamily = `'${item.name.replace(/'/g, '')}', var(--head)`;
    v.append(b, node('span', 'k', [item.category, item.axes?.length ? 'variable' : `${item.styles} styles`].filter(Boolean).join(' · ')));
    return v;
  }
  if (c === 'fonts') {
    const cat = item.category || '';
    const cls = cat.includes('script') ? 'script' : cat === 'serif' ? 'serif' : cat === 'decorative' ? 'decorative' : 'sans';
    v.classList.add('v-font', cls);
    v.append(node('b', '', item.name.replace(/\s*[-–—|].*$/, '')));
    return v;
  }
  return typeVisual(item, v);
}
function typeVisual(item, v = node('div', 'card-visual')) {
  const h = hash(item.name + item.collection);
  v.classList.add('v-type');
  if (item.collection === 'design-md' || item.collection === 'media-resources') v.classList.add('light');
  v.style.setProperty('--h', String(200 + (h % 140)));
  v.style.setProperty('--gx', `${30 + (h % 50)}%`);
  v.style.setProperty('--gy', `${20 + ((h >> 3) % 50)}%`);
  const motionLink = item.collection === 'motion' && !item.preview ? 'Motion · Link reference' : '';
  const kind = item.previewStatus || motionLink || item.component || item.set || item.platform || item.kind?.replace(/-/g, ' ') || item.section || COLLECTIONS[item.collection].short;
  v.append(node('span', 'k', kind), node('b', '', item.story || item.name), node('span', 'dom', domain(item.url)));
  return v;
}

function subtitle(item) {
  const bits = [];
  if (item.collection === 'styles') bits.push((item.fonts || []).slice(0, 2).join(', '));
  else if (item.collection === 'lusion') bits.push([(item.tags || []).slice(0, 3).join(' · '), item.video ? 'hover to play' : ''].filter(Boolean).join(' · '));
  else if (item.collection === 'captures') bits.push([item.group === 'refero' ? 'Homepage' : item.group === 'lusion' ? 'By Lusion' : 'App', item.scrollCoverage ? 'recorded scroll' : '', item.checkpointCount ? `${item.checkpointCount} stills` : ''].filter(Boolean).join(' · '));
  else if (item.description) bits.push(item.description);
  else bits.push([...new Set([item.category, ...(item.tags || [])])].filter((t) => t && t.toLowerCase() !== item.nameLower).slice(0, 3).join(' · '));
  return bits.join(' ').trim() || domain(item.url);
}

/* ── cards ───────────────────────────────────────────── */
const cardCache = new Map();
const keyOf = (it) => `${it.collection}|${it.id || it.url}|${it.name}`;
function icon(name) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
  s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', `#i-${name}`);
  s.append(u);
  return s;
}
function checkpoints(item) {
  if (item.collection !== 'captures' || !item.preview || !item.checkpointCount) return [];
  return Array.from({ length: item.checkpointCount }, (_, i) => item.preview.replace(/checkpoint-\d+/, `checkpoint-${String(i).padStart(2, '0')}`));
}
function toBoardItem(item) {
  return {
    key: keyOf(item), name: item.name, collection: item.collection, label: COLLECTIONS[item.collection].short, url: safeUrl(item.url) || '', source: safeUrl(item.source) || '',
    preview: item.preview || item.previewSocialCard || item.svg || '', note: '', stance: 'prefer',
    colors: (item.colors || []).map((c) => c.hex), fonts: item.fonts || (item.collection.includes('fonts') ? [item.name] : []),
    evidence: [item.record, item.localDesignPath, ...checkpoints(item)].filter(Boolean),
  };
}
function toggleSave(item) {
  const key = keyOf(item);
  if (board.has(key)) { board.remove(key); toast('Removed from board'); } else { board.add(toBoardItem(item)); toast(`Saved to ${board.active.name}`); }
}
function paintSave(button, saved, name) {
  button.setAttribute('aria-pressed', String(saved));
  button.setAttribute('aria-label', saved ? `Remove ${name} from board` : `Save ${name} to board`);
  button.replaceChildren(icon(saved ? 'check' : 'plus'));
}
function cardFor(item) {
  const k = keyOf(item);
  if (!cardCache.has(k)) cardCache.set(k, card(item));
  return cardCache.get(k);
}
function card(item) {
  const a = node('article', 'card'), v = visual(item);
  const hit = node('button', 'card-hit'); hit.type = 'button';
  hit.setAttribute('aria-label', `${item.name}, ${COLLECTIONS[item.collection].short}. Open details`);
  hit.addEventListener('click', () => openDetail(item));
  const save = node('button', 'card-save'); save.type = 'button';
  save.dataset.key = keyOf(item); save.dataset.name = item.name;
  paintSave(save, board.has(save.dataset.key), item.name);
  save.addEventListener('click', () => toggleSave(item));
  const meta = node('div', 'card-meta');
  meta.append(node('h2', '', item.name), node('p', '', subtitle(item)));
  a.append(v, meta, hit, save);
  const hasCapture = item.collection === 'captures' || item.collection === 'lusion';
  const previewVideo = hasCapture ? item.video : item.previewVideo;
  if (canHover && !reduced && !item.previewFrame && safeUrl(item.preview) && safeUrl(previewVideo)) {
    let vid = null;
    a.addEventListener('pointerenter', () => {
      vid = node('video'); vid.src = safeUrl(previewVideo); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
      if (item.collection === 'motion') vid.classList.add('motion-preview');
      vid.setAttribute('aria-hidden', 'true');
      v.append(vid);
      const hoverVideo = vid;
      vid.play().then(() => { if (vid === hoverVideo) v.classList.add('is-playing'); }).catch(() => {});
    });
    a.addEventListener('pointerleave', () => { v.classList.remove('is-playing'); if (vid) { vid.pause(); vid.remove(); vid = null; } });
  }
  return a;
}
function skeletons(n) {
  return Array.from({ length: n }, () => { const s = node('div', 'card skeleton'), m = node('div', 'card-meta'); m.append(node('i')); s.append(node('div', 'card-visual'), m); return s; });
}
document.addEventListener('board:change', () => {
  grid.querySelectorAll('.card-save').forEach((b) => paintSave(b, board.has(b.dataset.key), b.dataset.name));
  cardCache.forEach((c) => { const b = c.querySelector('.card-save'); if (!c.isConnected) paintSave(b, board.has(b.dataset.key), b.dataset.name); });
  if (detail.open) paintDetailSave();
});

/* ── detail ──────────────────────────────────────────── */
let current = null;
function row(dl, label, value) {
  if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) return;
  const dd = node('dd');
  if (value instanceof Node) dd.append(value); else dd.textContent = Array.isArray(value) ? value.join(', ') : String(value);
  dl.append(node('dt', '', label), dd);
}
function paintDetailSave() {
  const saved = board.active.items.find((i) => i.key === keyOf(current)), b = $('#d-save'), note = $('#d-note');
  b.setAttribute('aria-pressed', String(!!saved));
  b.querySelector('span').textContent = saved ? 'On your board' : 'Add to board';
  note.hidden = !saved;
  const field = note.querySelector('textarea');
  if (saved && document.activeElement !== field) field.value = saved.note;
}
function showVisual(item, frame) {
  const v = visual(item, { large: !frame });
  if (frame) {
    const im = v.querySelector('.preview-image'), badge = v.querySelector('.badge');
    if (im) { im.src = safeUrl(frame.file); im.alt = `${frame.label || 'Still'}, ${item.name}`; }
    if (badge && item.gallery) badge.textContent = frame.label;
    if (safeUrl(frame.demo)) { const open = link('Open live', frame.demo, 'btn btn--sm d-live'); v.append(open); }
  }
  $('#d-visual').replaceChildren(v);
}
function openDetail(item) {
  current = item;
  $('#d-title').textContent = item.name;
  $('#d-kind').textContent = [COLLECTIONS[item.collection].label, item.kind && !['visual-demos', 'captures'].includes(item.collection) ? item.kind.replace(/-/g, ' ') : ''].filter(Boolean).join(' · ');
  $('#d-desc').textContent = item.description || '';
  $('#d-desc').hidden = !item.description;
  const at = matching.indexOf(item);
  $('#d-pos').textContent = at < 0 ? '' : `${(at + 1).toLocaleString('en-US')} of ${matching.length.toLocaleString('en-US')}`;
  $('#d-prev').disabled = at <= 0;
  $('#d-next').disabled = at < 0 || at >= matching.length - 1;
  showVisual(item);
  paintDetailSave();

  // filmstrip: a recording with its scroll stills, or a showcase cover with its scenes
  const scenes = (Array.isArray(item.gallery) ? item.gallery : []).filter((g) => safeUrl(g.file));
  const shots = scenes.length ? scenes : checkpoints(item).map((file, i) => ({ file, label: `Scroll still ${i + 1}` }));
  const cover = scenes.length ? { file: item.preview, label: item.collection === 'godly-apps' ? 'Screenshot 1' : 'Cover' } : safeUrl(item.video) ? { file: item.preview, label: 'Scroll recording', tag: 'Video' } : null;
  const strip = $('#d-strip'), frames = shots.length < 2 ? [] : cover ? [cover, ...shots] : shots;
  strip.hidden = !frames.length;
  strip.replaceChildren(...frames.map((frame, i) => {
    const b = node('button'), im = node('img');
    b.type = 'button'; b.setAttribute('aria-pressed', String(i === 0));
    b.setAttribute('aria-label', frame.label || `Still ${i + 1}`); b.title = frame.label || '';
    im.src = safeUrl(frame.file); im.alt = ''; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer';
    im.addEventListener('error', () => b.remove());
    b.append(im);
    if (frame.tag) b.append(node('span', '', frame.tag));
    b.addEventListener('click', () => {
      strip.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      showVisual(item, frame === cover ? null : frame);
    });
    return b;
  }));

  const dl = $('#d-meta'); dl.replaceChildren();
  if (item.colors?.length) {
    const wrap = node('div', 'colors');
    item.colors.filter((c) => HEX.test(c.hex)).forEach((c) => {
      const b = node('button'), sw = node('i'); b.type = 'button';
      sw.style.background = c.hex;
      b.append(sw, document.createTextNode(c.hex));
      b.setAttribute('aria-label', `Copy ${c.name ? `${c.name} ` : ''}${c.hex}`);
      b.addEventListener('click', () => copy(c.hex, `Copied ${c.hex}`));
      wrap.append(b);
    });
    row(dl, 'Colors', wrap);
  }
  row(dl, 'Author', item.author);
  row(dl, 'Stack', item.stack);
  row(dl, 'Typefaces', item.fonts);
  row(dl, 'Designers', item.designers);
  row(dl, 'Styles', item.styles);
  row(dl, 'Variable axes', item.axes);
  row(dl, 'Industries', item.industries);
  row(dl, 'Icon set', item.set);
  row(dl, 'Theme', item.theme);
  row(dl, 'Category', item.category || item.section);
  row(dl, 'Baseline', BASELINE[item.baseline]);
  row(dl, 'Baseline since', item.baselineSince);
  row(dl, 'Feature groups', item.groups);
  row(dl, 'Compatibility key', item.compatKey);
  row(dl, 'Browser support', Object.entries(item.browserSupport || {}).map(([browser, version]) => `${BROWSERS[browser] || browser} ${version}`));
  row(dl, 'Preview', item.previewStatus);
  row(dl, 'Preview captured', item.previewCaptured);
  row(dl, 'Preview action', item.previewAction);
  row(dl, 'Platform', item.platform);
  row(dl, 'Tags', (item.tags || []).slice(0, 8));
  if (item.viewport) row(dl, 'Viewport', `${item.viewport.width} × ${item.viewport.height}${item.viewport.mobile ? ', mobile' : ''}`);
  if (item.collection === 'captures' && item.status !== 'captured') row(dl, 'Capture status', String(item.status).replace(/-/g, ' '));
  row(dl, 'Captured', item.capturedAt ? new Date(item.capturedAt).toLocaleDateString(undefined, { dateStyle: 'medium' }) : null);
  row(dl, 'Collected', item.collected);
  row(dl, 'Attribution', item.attribution);
  row(dl, 'License', item.license);
  if (safeUrl(item.source)) row(dl, 'Found on', link(domain(item.source), item.source, 'link'));

  const links = $('#d-links');
  const more = (text, url) => { if (safeUrl(url)) links.append(link(text, url, 'btn btn--sm')); };
  links.replaceChildren(link('Open original', item.url, 'btn btn--sm'));
  more('App Store', item.appStore);
  more('Remix', item.remix);
  if (item.demo !== item.url) more('Live demo', item.demo);
  more('Play preview', item.previewVideo);
  (Array.isArray(item.spec) ? item.spec : []).slice(0, 2).forEach((u, i) => more(i ? `Specification ${i + 1}` : 'Specification', u));
  (Array.isArray(item.mdn) ? item.mdn : []).slice(0, 1).forEach((u) => more('MDN compatibility', u));
  more('Source code', item.code);
  more('Build prompt', item.buildPrompt);
  more('SVG', item.svg);
  if (item.cssUrl) { const b = node('button', 'btn btn--sm', 'Copy CSS link'); b.type = 'button'; b.addEventListener('click', () => copy(item.cssUrl, 'CSS link copied')); links.append(b); }
  more(item.collection === 'showcases' ? 'Breakdown' : 'Capture notes', item.captureGuide || item.guide);
  more('Evidence data', item.record);
  more('Read DESIGN.md', item.localDesignPath);

  if (!detail.open) detail.showModal();
  detail.querySelector('.d-side').scrollTop = 0;
  detail.scrollTop = 0;
}
function step(n) {
  const next = matching[matching.indexOf(current) + n];
  if (!next) return;
  if (matching.indexOf(next) >= state.shown) { state.shown += PAGE; render({ append: true }); }
  openDetail(next);
}
$('#d-close').addEventListener('click', () => detail.close());
$('#d-prev').addEventListener('click', () => step(-1));
$('#d-next').addEventListener('click', () => step(1));
$('#d-save').addEventListener('click', () => toggleSave(current));
$('#d-note textarea').addEventListener('input', (e) => board.update(keyOf(current), { note: e.target.value }));
$('#d-copy').addEventListener('click', () => {
  const saved = board.active.items.find((i) => i.key === keyOf(current));
  copy(`Study this reference before you design. Keep this project's own stack and brand, and don't copy its logos, artwork or text.\n\n${itemBrief(saved || toBoardItem(current))}`, 'Copied for your agent');
});
detail.addEventListener('click', (e) => { if (e.target === detail) detail.close(); });
detail.addEventListener('close', () => $('#d-visual').replaceChildren());
detail.addEventListener('keydown', (e) => {
  if (/^(TEXTAREA|INPUT|VIDEO)$/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

/* ── filtering + rendering ───────────────────────────── */
function wanted() {
  if (state.type) return [state.type];
  if (state.group) return GROUPS[state.group].types;
  return state.q.trim() || state.theme || state.deep ? ALL : FRONT;
}
function compute() {
  const words = state.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const list = wanted().flatMap((k) => loaded[k] || []).filter((it) => (!state.theme || it.theme === state.theme) && words.every((w) => it.searchText.includes(w)));
  if (words.length) {
    const score = (it) => words.reduce((s, w) => s + (it.nameLower.startsWith(w) ? 3 : it.nameLower.includes(w) ? 2 : 0), 0) + (it.preview ? 0.5 : 0);
    const ranked = new Map(list.map((it) => [it, score(it)]));
    list.sort((a, b) => ranked.get(b) - ranked.get(a));
  } else if (['codrops', 'fluent-ui', 'motion', 'godly', 'ui-patterns'].includes(state.type) || state.group) {
    // lead with entries that have something to look at, keeping each collection's own order
    const rank = (it) => Number(!!it.previewAction) + Number(!!(it.preview || it.svg)) * 2;
    list.sort((a, b) => rank(b) - rank(a));
  }
  matching = list;
}
let rendered = '';
function render({ append = false } = {}) {
  const need = wanted(), waiting = !need.every((k) => loaded[k] || failed.has(k));
  if (!append) compute();
  const start = append ? grid.querySelectorAll('.card:not(.skeleton)').length : 0;
  const items = matching.slice(start, state.shown);
  const keys = items.map(keyOf).join('\n');
  const fill = waiting && matching.length < state.shown;
  if (!append && keys && keys === rendered && fill === !!grid.querySelector('.skeleton')) { updateStatus(waiting); return; }
  const cards = items.map(cardFor);
  if (append) { grid.querySelectorAll('.skeleton').forEach((s) => s.remove()); grid.append(...cards); rendered += (rendered ? '\n' : '') + keys; }
  else { grid.replaceChildren(...cards); rendered = keys; }
  if (!matching.length && !waiting) {
    const e = node('div', 'empty'), all = node('button', 'btn', 'Search every collection'); all.type = 'button';
    e.append(node('b', '', 'No matches'), node('p', '', state.q ? `Nothing here matches “${state.q}”. Try fewer words, or search every collection.` : 'Try another collection or theme.'));
    all.addEventListener('click', () => choose({ group: '', type: '', theme: '' }));
    e.append(all); grid.append(e);
  }
  if (fill) grid.append(...skeletons(matching.length ? 4 : 12));
  updateStatus(waiting);
}
const atEnd = () => state.shown >= matching.length;
function updateStatus(waiting) {
  const front = !state.type && !state.group && !state.q.trim() && !state.theme;
  const total = front ? Object.values(counts).reduce((a, b) => a + b, 0) || matching.length : matching.length;
  status.textContent = waiting && !matching.length ? 'Loading…' : `${total.toLocaleString('en-US')} ${front ? 'references' : total === 1 ? 'result' : 'results'}${waiting && !front ? ', still loading' : ''}`;
  more.hidden = atEnd() && (!front || state.deep);
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.type) p.set('type', state.type); else if (state.group) p.set('group', state.group);
  if (state.theme) p.set('theme', state.theme);
  if (state.view !== 'grid') p.set('view', state.view);
  history.replaceState(null, '', location.pathname + (p.size ? `?${p}` : ''));
}

/* ── controls ────────────────────────────────────────── */
const tab = (label, count, on, go) => {
  const b = node('button', '', label); b.type = 'button'; b.setAttribute('aria-pressed', String(on));
  if (count) b.append(node('small', '', count.toLocaleString('en-US')));
  b.addEventListener('click', go);
  return b;
};
function paintTabs() {
  $('#groups').replaceChildren(tab('Everything', 0, !state.group, () => choose({ group: '', type: '' })),
    ...Object.entries(GROUPS).map(([k, g]) => tab(g.label, 0, state.group === k, () => choose({ group: k, type: '' }))));
  const types = state.group ? GROUPS[state.group].types : [];
  $('#collections').replaceChildren(...(types.length > 1 ? [tab('All', types.reduce((a, t) => a + (counts[t] || 0), 0), !state.type, () => choose({ type: '' })),
    ...types.map((t) => tab(COLLECTIONS[t].label, counts[t], state.type === t, () => choose({ type: t })))] : []));
  // keep the selected tab in view without moving the page
  document.querySelectorAll('.filterbar .tabs').forEach((t) => { const b = t.querySelector('[aria-pressed="true"]'); if (b) t.scrollLeft = b.offsetLeft - t.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2; });
  $('#theme-filter').hidden = !(types.includes('styles') && state.type !== 'design-md');
  $('#theme-filter').value = state.theme;
}
function choose(patch) {
  const focus = document.activeElement?.closest?.('.tabs')?.id, label = document.activeElement?.firstChild?.textContent;
  Object.assign(state, patch);
  if (state.group !== 'systems') state.theme = '';
  state.shown = PAGE;
  paintTabs();
  if (focus) [...document.querySelectorAll(`#${focus} button`)].find((b) => b.firstChild.textContent === label)?.focus({ preventScroll: true });
  document.querySelectorAll('.views button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
  grid.dataset.view = state.view;
  grid.dataset.type = state.type || (state.group === 'icons' ? 'icons' : '');
  render();
  // a shorter result set would otherwise leave the reader past its end
  const top = grid.getBoundingClientRect().top + scrollY - $('.filterbar').offsetHeight - 64 - 12;
  if (scrollY > top) scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  ensure(wanted());
}
$('#theme-filter').addEventListener('change', (e) => choose({ theme: e.target.value }));
document.querySelectorAll('.views button').forEach((b) => b.addEventListener('click', () => choose({ view: b.dataset.view })));
let typing = 0;
const find = () => { state.q = search.value; state.shown = PAGE; render(); ensure(wanted()); };
search.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(find, 130); });
$('#filters').addEventListener('submit', (e) => e.preventDefault());
function loadMore() {
  if (!atEnd()) { state.shown += PAGE; render({ append: true }); return; }
  if (!state.type && !state.group && !state.deep) { state.deep = true; state.shown += PAGE; ensure(ALL); }
}
more.addEventListener('click', loadMore);
new IntersectionObserver(([e]) => { if (e.isIntersecting && matching.length && !atEnd()) loadMore(); }, { rootMargin: '700px' }).observe($('#sentinel'));
document.addEventListener('keydown', (e) => {
  if (detail.open) return;
  const field = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if ((e.key === '/' && !field) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); search.focus(); search.select(); }
  if (e.key === 'Escape' && document.activeElement === search && search.value) { search.value = ''; find(); }
});

/* ── loading ─────────────────────────────────────────── */
const pending = {}, failed = new Set();
// open on a mix of product homepages and studio work, with incomplete captures at the end
function mix(items) {
  const ok = items.filter((i) => i.status === 'captured' && i.preview), brands = ok.filter((i) => i.group === 'refero'), rest = ok.filter((i) => i.group !== 'refero');
  const out = [];
  while (brands.length || rest.length) out.push(...brands.splice(0, 2), ...rest.splice(0, 1));
  return [...out, ...items.filter((i) => !ok.includes(i))];
}
function fetchOne(kind) {
  if (!pending[kind]) {
    const url = new URL(`data/${COLLECTIONS[kind].file}`, BASE);
    const attempt = () => fetch(url).then((r) => { if (!r.ok) throw new Error(`${COLLECTIONS[kind].label} could not load (${r.status})`); return r.json(); });
    // one retry: a single network hiccup shouldn't take the whole viewer down
    pending[kind] = attempt().catch(() => new Promise((res) => setTimeout(res, 900)).then(attempt)).then((data) => {
      loaded[kind] = data.items.map((it) => ({ ...it, name: String(it.name || '').trim().replace(/ — homepage$/, '').replace(/ — /g, ': '), collection: kind, nameLower: String(it.name || '').toLowerCase().trim(), searchText: JSON.stringify(it).toLowerCase() }));
      if (kind === 'captures') loaded[kind] = mix(loaded[kind]);
      failed.delete(kind);
    }).catch((err) => {
      delete pending[kind]; failed.add(kind);
      const m = $('#error'); m.hidden = false;
      m.textContent = `${err.message}. Check your connection and reload. If you are running Designora locally, start it with “python3 -m http.server 8000”.`;
    }).then(() => { if (wanted().includes(kind)) render(); });
  }
  return pending[kind];
}
// one at a time, so a slow connection shows its first results early and the page stays responsive
async function ensure(kinds) { for (const k of kinds) if (!loaded[k]) await fetchOne(k); }

(async function init() {
  const p = new URLSearchParams(location.search);
  search.value = state.q = p.get('q') || '';
  if (COLLECTIONS[p.get('type')]) { state.type = p.get('type'); state.group = groupOf(state.type); }
  else if (GROUPS[p.get('group')]) state.group = p.get('group');
  if (['dark', 'light', 'mixed'].includes(p.get('theme')) && state.group === 'systems') state.theme = p.get('theme');
  if (p.get('view') === 'list') state.view = 'list';
  if (GROUPS[state.group]?.types.length === 1) state.type = '';
  choose({});
  try {
    const manifest = await (await fetch(new URL('data/library-manifest.json', BASE))).json();
    for (const c of manifest.collections) if (COLLECTIONS[c.name]) counts[c.name] = c.count;
    paintTabs();
    render();
  } catch { /* the tabs still work without counts */ }
})();
