/* Designora — homepage: typed search demo, palette shuffler and the collection shelves. */
(() => {
  'use strict';
  const { base, copy } = window.Designora;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* the search pill types real queries; the chip flips to "saved" once each one lands */
  const typed = document.querySelector('[data-type]'), swap = document.querySelector('[data-swap]');
  if (typed && !reduced) {
    let visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(typed);
    (async () => {
      const words = typed.dataset.type.split('|'), [idle, done] = swap.dataset.swap.split('|');
      for (let i = 0; ; i++) {
        await wait(1500);
        swap.textContent = done;
        await wait(1500);
        while (!visible || document.hidden) await wait(500);
        swap.textContent = idle;
        const next = words[(i + 1) % words.length];
        while (typed.textContent) { typed.textContent = typed.textContent.slice(0, -1); await wait(24); }
        for (const ch of next) { typed.textContent += ch; await wait(62); }
      }
    })();
  }

  /* palettes */
  const grid = document.getElementById('palettes');
  fetch(new URL('site/palettes.json', base)).then((r) => r.json()).then((all) => {
    const deal = () => {
      const pool = [...all];
      grid.replaceChildren(...Array.from({ length: 9 }, () => {
        const [name, colors] = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        const b = el('button', 'pal');
        b.type = 'button';
        b.setAttribute('aria-label', `Copy ${name} palette: ${colors.join(', ')}`);
        const s = el('span');
        colors.forEach((c) => { const i = el('i'); i.style.background = c; s.append(i); });
        b.append(s, el('b', '', name));
        b.addEventListener('click', () => copy(colors.join(', '), `Copied ${colors.join(', ')}`));
        return b;
      }));
    };
    deal();
    document.getElementById('shuffle').addEventListener('click', deal);
  }).catch(() => { grid.closest('section').hidden = true; });

  /* shelves */
  const NAMES = {
    captures: 'Captured pages', styles: 'Design systems', godly: 'Sites and templates', 'godly-apps': 'App screenshots', 'godly-logos': 'Logos', 'ui-patterns': 'UI patterns', motion: 'Motion examples',
    transitions: 'Transitions', 'visual-demos': 'Visual demos', threejs: 'Three.js examples', codrops: 'WebGL demos', lusion: 'Lusion projects', showcases: 'Showcases',
    'google-fonts': 'Google Fonts', fonts: 'Award fonts', icons: 'Open icons', 'design-md': 'DESIGN.md files', 'framework-examples': 'Framework examples',
    'fluent-ui': 'Fluent UI', 'web-demos': 'Web platform demos', 'webdx-baseline': 'Baseline features', 'mdn-compat': 'Browser support', 'media-resources': 'Media resources',
  };
  fetch(new URL('site/index-previews.json', base)).then((r) => r.json()).then((data) => {
    document.getElementById('shelves').replaceChildren(...Object.keys(NAMES).filter((k) => data[k]).map((k) => {
      const d = data[k], li = el('li'), a = el('a'), pic = el('span', 'shelf-pic');
      a.href = `library/?type=${k}`;
      pic.setAttribute('aria-hidden', 'true');
      const src = d.images?.[0] || d.icons?.[4];
      if (src) {
        const img = el('img');
        img.loading = 'lazy'; img.alt = ''; img.referrerPolicy = 'no-referrer'; img.src = new URL(src, base).href;
        img.onerror = () => { pic.textContent = NAMES[k][0]; };
        if (d.icons) pic.classList.add('ico');
        pic.append(img);
      } else if (d.palettes) {
        const s = el('span', 'sw');
        d.palettes[1].colors.slice(0, 5).forEach((c) => { const i = el('i'); i.style.background = c; s.append(i); });
        pic.append(s);
      } else pic.textContent = d.kind === 'code' ? '</>' : d.kind === 'support' ? '✓' : 'Aa';
      const t = el('span');
      t.append(el('b', '', NAMES[k]), el('small', '', `${d.count.toLocaleString('en-US')} ${d.count === 1 ? 'entry' : 'entries'}`));
      a.append(pic, t); li.append(a);
      return li;
    }));
  }).catch(() => {});
  fetch(new URL('site/components.json', base)).then((r) => r.json()).then((d) => { document.getElementById('component-total').textContent = d.length; }).catch(() => {});
})();
