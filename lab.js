/* Section lab switcher: shows one variation per group. State lives in the URL (?std=N&ess=N)
   so a link opens the same combination. */
(() => {
  const section = document.querySelector('.lab-std');
  const panel = document.querySelector('.lab-panel');
  if (!section) return;
  // published page: <html data-final="std=8&ess=0&hov=cta"> fixes the picks and keeps the address clean
  const fixed = document.documentElement.dataset.final;
  const params = new URLSearchParams(fixed ?? location.search);
  const state = { std: params.get('std') || '0', ess: params.get('ess') || '0', hov: params.get('hov') || 'cta', sub: 'top' };

  const apply = (group, i, keepView) => {
    state[group] = String(i);
    section.dataset[group] = state[group];
    document.documentElement.dataset[group] = state[group];
    // keep the section top where it is on screen while its height changes
    const anchor = keepView ? section.getBoundingClientRect().top : null;
    document.querySelectorAll(`.lab-v[data-v="${group}"]`).forEach(v => {
      v.hidden = v.dataset.i !== state[group];
      if (!v.hidden) v.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-in'));
    });
    panel?.querySelectorAll(`[data-group="${group}"] button`).forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.i === state[group])));
    if (anchor !== null) window.scrollBy({ top: section.getBoundingClientRect().top - anchor, behavior: 'instant' });
    if (fixed !== undefined) return;
    const url = new URL(location.href);
    url.searchParams.set('std', state.std);
    url.searchParams.set('ess', state.ess);
    url.searchParams.set('hov', state.hov);
    history.replaceState(null, '', url);
  };

  apply('std', state.std, false);
  apply('ess', state.ess, false);
  apply('hov', state.hov, false);
  apply('sub', state.sub, false);
  if (!panel) return;

  panel.addEventListener('click', e => {
    const b = e.target.closest('.lab-panel__row button');
    if (!b) return;
    apply(b.closest('[data-group]').dataset.group, b.dataset.i, true);
  });

  // collapse toggle
  const t = panel.querySelector('.lab-panel__t');
  const min = document.createElement('button');
  min.type = 'button';
  min.textContent = 'Hide';
  min.setAttribute('aria-expanded', 'true');
  min.addEventListener('click', () => {
    const on = panel.classList.toggle('is-min');
    min.textContent = on ? 'Show' : 'Hide';
    min.setAttribute('aria-expanded', String(!on));
  });
  t.appendChild(min);
})();

/* ---------- round 2 behaviour ---------- */
(() => {
  // ESS 4 · Scroll story: the step in the middle of the screen drives the sticky photo
  const e4 = document.querySelector('.lab-e4');
  if (e4) {
    const steps = [...e4.querySelectorAll('.lab-e4__step')];
    const media = [...e4.querySelectorAll('.lab-e4__img, .lab-e4__pack')];
    const dots = [...e4.querySelectorAll('.lab-e4__dots li')];
    const set = i => {
      steps.forEach(s => s.classList.toggle('is-on', s.dataset.step === i));
      media.forEach(m => m.classList.toggle('is-on', m.dataset.step === i));
      dots.forEach((d, k) => d.classList.toggle('is-on', String(k) === i));
    };
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && set(e.target.dataset.step)),
      { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => io.observe(s));
  }

  // ESS 6 · Tabs: auto-advance with a progress bar; pauses on hover/focus/off-screen, stops for good once a tab is picked
  const e6 = document.querySelector('.lab-e6');
  if (e6) {
    const tabs = [...e6.querySelectorAll('[role="tab"]')];
    const show = (i, focus) => {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    const cur = () => tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { e6.classList.add('is-manual'); show(i); });
      t.querySelector('.lab-e6__bar').addEventListener('animationend', () => {
        if (!e6.classList.contains('is-manual')) show((i + 1) % tabs.length);
      });
    });
    e6.querySelector('[role="tablist"]').addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d === undefined && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      e6.classList.add('is-manual');
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (cur() + d + tabs.length) % tabs.length;
      show(n, true);
    });
    let hover = false, focus = false, visible = false;
    const sync = () => e6.classList.toggle('is-paused', hover || focus || !visible);
    e6.addEventListener('mouseenter', () => { hover = true; sync(); });
    e6.addEventListener('mouseleave', () => { hover = false; sync(); });
    e6.addEventListener('focusin', () => { focus = true; sync(); });
    e6.addEventListener('focusout', () => { focus = e6.contains(document.activeElement); sync(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: .35 }).observe(e6);
    sync();
  }

  // STD 6 · Ticker pause
  document.querySelectorAll('.lab-pause').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Play moving text' : 'Pause moving text');
    b.closest('.lab-r6__band').classList.toggle('is-paused', on);
  }));
})();

/* ---------- STD 5 · Anatomy v2: lines from each proof to its hotspot ---------- */
(() => {
  const stage = document.querySelector('.lab-r7__stage');
  if (!stage) return;
  const svg = stage.querySelector('.lab-r7__lines');
  const NS = 'http://www.w3.org/2000/svg';
  let drawn = false, cur = null;
  const draw = () => {
    svg.innerHTML = '';
    if (!stage.offsetParent || getComputedStyle(svg).display === 'none') return;
    const S = stage.getBoundingClientRect();
    const F = stage.querySelector('.lab-r7__frame').getBoundingClientRect();
    stage.querySelectorAll('.lab-r7__call').forEach(c => {
      const k = c.dataset.k, left = !!c.closest('.lab-r7__col--l');
      const n = c.querySelector('.lab-r7__n').getBoundingClientRect();
      const d = stage.querySelector(`.lab-r7__dot[data-k="${k}"]`).getBoundingClientRect();
      const sx = (left ? n.right + 12 : n.left - 12) - S.left, sy = n.top + n.height / 2 - S.top;
      const dx = d.left + d.width / 2 - S.left, dy = d.top + d.height / 2 - S.top;
      const ex = (left ? F.left - 36 : F.right + 36) - S.left;            // elbow just outside the arch
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${sx},${sy} H${ex} L${dx},${dy}`);
      p.dataset.k = k;
      const o = document.createElementNS(NS, 'circle');
      o.setAttribute('cx', sx); o.setAttribute('cy', sy); o.setAttribute('r', 3.5); o.dataset.k = k;
      if (k === cur) { p.classList.add('is-on'); o.classList.add('is-on'); }
      svg.append(p, o);
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = drawn ? 0 : len;
      p.style.transitionDelay = drawn ? '0s' : (Number(k) - 1) * .15 + 's';
    });
  };
  const reveal = () => { drawn = true; svg.querySelectorAll('path').forEach(p => { p.style.strokeDashoffset = 0; }); };
  new ResizeObserver(draw).observe(stage);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { draw(); requestAnimationFrame(() => requestAnimationFrame(reveal)); } }, { threshold: .35 }).observe(stage);
  // focus one proof at a time
  const focus = k => {
    cur = k;
    if (k) stage.dataset.on = k; else delete stage.dataset.on;
    stage.querySelectorAll('[data-k]').forEach(el => el.classList.toggle('is-on', el.dataset.k === k));
  };
  stage.querySelectorAll('.lab-r7__call, .lab-r7__dot').forEach(el => {
    el.addEventListener('mouseenter', () => focus(el.dataset.k));
    el.addEventListener('mouseleave', () => focus(null));
  });
  document.fonts && document.fonts.ready.then(draw);
})();

/* ---------- STD 8 · Clean: one entrance sequence the first time it scrolls into view ---------- */
(() => {
  const root = document.querySelector('.lab-r9');
  if (!root) return;
  const pack = root.querySelector('.lab-r9__pack');
  const pins = [...root.querySelectorAll('.lab-r8__pin')];
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const set = p => {
    root.style.setProperty('--a', ease(clamp(p / .3)).toFixed(4));               // title + pouch
    root.style.setProperty('--b', ease(clamp((p - .15) / .35)).toFixed(4));      // rings open
    pins.forEach((el, i) => el.style.setProperty('--c', ease(clamp((p - (.4 + i * .12)) / .2)).toFixed(4)));  // callouts 1→4
  };
  const size = () => { const w = pack.getBoundingClientRect().width; if (w) root.style.setProperty('--k', (w / 484).toFixed(4)); };
  new ResizeObserver(size).observe(pack);
  size();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(1);
  set(0);
  const play = () => {
    const t0 = performance.now(), D = 1800;
    const step = now => { const p = clamp((now - t0) / D); set(p); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  // starts as soon as the section's top comes into view (client: "start as you scroll")
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); play(); } }, { rootMargin: '0px 0px -10% 0px', threshold: 0 })
    .observe(root);
})();

/* ---------- Essentials card hover test: "cursor" mode, the label follows the pointer over the photo ---------- */
(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  document.querySelectorAll('.ec__cta').forEach(a => {
    const pill = a.querySelector('.ec__pill');
    const move = e => {
      if (document.documentElement.dataset.hov !== 'cursor') return;
      const r = a.getBoundingClientRect();
      pill.style.setProperty('--x', (e.clientX - r.left) + 'px');
      pill.style.setProperty('--y', (e.clientY - r.top) + 'px');
    };
    a.addEventListener('pointerenter', move);
    a.addEventListener('pointermove', move);
  });
})();

/* ---------- review mode: ?ui=off hides the lab panel + version switcher; H toggles it ---------- */
(() => {
  const root = document.documentElement;
  if ('final' in root.dataset) return;   // published page: no panel, no H toggle
  const set = off => {
    if (off) root.dataset.ui = 'off'; else delete root.dataset.ui;
    const url = new URL(location.href);
    if (off) url.searchParams.set('ui', 'off'); else url.searchParams.delete('ui');
    history.replaceState(null, '', url);
  };
  set(new URLSearchParams(location.search).get('ui') === 'off');
  addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'h' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    set(root.dataset.ui !== 'off');
  });
})();

// mobile/tablet menu
(() => {
  const hd = document.querySelector('.hd');
  const btn = hd && hd.querySelector('.hd__burger');
  const menu = document.getElementById('hd-menu');
  if (!btn || !menu) return;
  const set = (open) => {
    hd.classList.toggle('is-menu', open);
    document.documentElement.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    if (open) hd.classList.remove('is-hidden');
  };
  btn.addEventListener('click', () => set(!hd.classList.contains('is-menu')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  matchMedia('(min-width:1024px)').addEventListener('change', (m) => { if (m.matches) set(false); });
})();
