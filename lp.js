/* Rebellion Body landing — shared interactions + version switcher. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- version switcher (not on the published page: <html data-final>) ---------- */
  if (!('final' in root.dataset)) {
  const versions =[['A', 'index.html'], ['B', 'landing-b.html'], ['C', 'landing-c.html']];
  const here = document.body.classList.contains('v-c') ? versions[2][1]
    : document.body.classList.contains('v-b') ? versions[1][1] : versions[0][1];
  const sw = document.createElement('nav');
  sw.className = 'vsw';
  sw.setAttribute('aria-label', 'Design versions');
  sw.innerHTML = '<span>Version</span>' + versions.map(([n, href]) =>
    `<a href="${href}"${href === here ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  document.body.appendChild(sw);
  // keep roughly the same place on the page when switching
  sw.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    try { sessionStorage.setItem('rb-scroll', max > 0 ? String(scrollY / max) : '0'); } catch (_) {}
  });
  let saved = null;
  try { saved = sessionStorage.getItem('rb-scroll'); sessionStorage.removeItem('rb-scroll'); } catch (_) {}
  if (saved !== null) {
    addEventListener('load', () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      root.style.scrollBehavior = 'auto';
      scrollTo(0, parseFloat(saved) * max);
      root.style.scrollBehavior = '';
    });
  }
  addEventListener('keydown', e => {
    if (e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = ['1', '2', '3'].indexOf(e.key);
    if (i > -1) sw.querySelectorAll('a')[i].click();
  });
  }

  /* ---------- hero intro + parallax ---------- */
  requestAnimationFrame(() => document.body.classList.add('is-loaded'));
  const heroImg = document.querySelector('.hero__media img');
  if (heroImg && !reduce) {
    let ticking = false, t;
    addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(scrollY, 900);
        heroImg.style.setProperty('--px', (y * 0.18).toFixed(1) + 'px');
        document.body.classList.add('is-scrolling');
        clearTimeout(t); t = setTimeout(() => document.body.classList.remove('is-scrolling'), 120);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- header: hide on scroll down, show on scroll up ---------- */
  const hd = document.querySelector('.hd');
  if (hd) {
    let last = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY;
      if (Math.abs(y - last) < 6) return;
      hd.classList.toggle('is-hidden', y > last && y > 600);
      last = y;
    }, { passive: true });
    hd.addEventListener('focusin', () => hd.classList.remove('is-hidden'));
  }

  /* ---------- cart ---------- */
  const cartLink = document.querySelector('.hd__icons a[aria-label^="Cart"]');
  let count = 0, countEl;
  if (cartLink) {
    countEl = document.createElement('span');
    countEl.className = 'hd__count';
    countEl.setAttribute('aria-hidden', 'true');
    cartLink.appendChild(countEl);
  }
  const live = document.createElement('div');
  live.className = 'sr'; live.setAttribute('role', 'status');
  document.body.appendChild(live);
  document.querySelectorAll('.btn--cart').forEach(btn => {
    const label = btn.textContent;
    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-added')) return;
      const card = btn.closest('.pc, [data-product]');
      const name = card?.querySelector('.pc__name, [data-name]')?.textContent.trim() || 'Item';
      count++;
      btn.classList.add('is-added');
      btn.textContent = 'Added ✓';
      live.textContent = `${name} added to cart. ${count} item${count > 1 ? 's' : ''} in cart.`;
      if (countEl) {
        countEl.textContent = count; countEl.classList.add('is-on');
        cartLink.setAttribute('aria-label', `Cart, ${count} item${count > 1 ? 's' : ''}`);
        cartLink.classList.remove('is-bump'); void cartLink.offsetWidth; cartLink.classList.add('is-bump');
      }
      setTimeout(() => { btn.classList.remove('is-added'); btn.textContent = label; }, 1800);
    });
  });

  /* ---------- FAQ accordion (answers come from data-a) ---------- */
  document.querySelectorAll('.faq__item').forEach((item, i) => {
    const q = item.querySelector('.faq__q');
    const answer = item.dataset.a;
    if (!q || !answer) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = q.className;
    btn.style.cssText = q.style.cssText;
    btn.innerHTML = q.innerHTML;
    const id = `faq-a-${i}`;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', id);
    q.replaceWith(btn);
    const panel = document.createElement('div');
    panel.className = 'faq__a'; panel.id = id; panel.setAttribute('role', 'region');
    panel.innerHTML = `<div><p>${answer}</p></div>`;
    btn.after(panel);
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      item.parentElement.querySelectorAll('.faq__item.is-open').forEach(o => {
        if (o !== item) { o.classList.remove('is-open'); o.querySelector('.faq__q').setAttribute('aria-expanded', 'false'); }
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- newsletter form ---------- */
  document.querySelectorAll('.ft__form').forEach(form => {
    form.noValidate = true;
    const input = form.querySelector('input[type=email]');
    const msg = document.createElement('p');
    msg.className = 'ft__msg'; msg.setAttribute('role', 'status');
    form.after(msg);
    input.setAttribute('aria-describedby', 'ft-msg'); msg.id = 'ft-msg';
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      form.classList.toggle('is-error', !ok);
      msg.classList.toggle('is-error', !ok);
      if (!ok) { msg.textContent = 'Please enter a valid email, like you@example.com.'; input.focus(); return; }
      msg.textContent = 'You’re in. Watch your inbox for your first strength tip.';
      input.value = '';
    });
    input.addEventListener('input', () => { form.classList.remove('is-error'); msg.classList.remove('is-error'); msg.textContent = ''; });
  });

  /* ---------- "Save 15%" tag only while Subscribe is picked (version B) ---------- */
  const syncSave = () => document.querySelectorAll('.pc').forEach(card => {
    const radios = [...card.querySelectorAll('.pc__opts input[type=radio]')];
    card.classList.toggle('is-onetime', radios.length > 1 && radios[1].checked);
  });
  document.addEventListener('change', e => { if (e.target.closest('.pc__opts')) syncSave(); });

  /* ---------- global plan toggle (version B) ---------- */
  document.querySelectorAll('[data-plan]').forEach(group => {
    const btns = [...group.querySelectorAll('[data-plan-value]')];
    const set = v => {
      btns.forEach(b => {
        const on = b.dataset.planValue === v;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1; // one Tab stop for the group; arrows move inside it
      });
      document.querySelectorAll('.pc__opts').forEach(opts => {
        const r = opts.querySelectorAll('input[type=radio]')[+v];
        if (r) r.checked = true;
      });
      syncSave();
    };
    btns.forEach(b => b.addEventListener('click', () => set(b.dataset.planValue)));
    group.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const i = btns.findIndex(b => b.getAttribute('aria-checked') === 'true');
      const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
      set(n.dataset.planValue); n.focus();
    });
    set('0');
  });

  /* ---------- scroll reveal ---------- */
  const groups = [
    '.shop__head', '.pc', '.why__head', '.why__ph:not(.why__strip--loop .why__ph)', '.why__strip--loop', '.why__quote', '.std__left', '.sc',
    '.ess__title', '.ec', '.sub__content', '.rev__head', '.rev__row .rc', '.faq__title', '.faq__item',
    '.b-day__item', '.b-rev__grid', '[data-reveal-me]',
    '.c-subline', '.c-coach__media', '.c-coach__copy', '.c-routine__head', '.c-step', '.c-story__media', '.c-story__copy', '.c-guar__inner'
  ];
  const els = document.querySelectorAll(groups.join(','));
  if (reduce || !('IntersectionObserver' in window)) return;
  els.forEach(el => {
    el.setAttribute('data-reveal', '');
    const sibs = [...el.parentElement.children].filter(s => s.matches(groups.join(',')));
    const idx = sibs.indexOf(el);
    if (idx > 0) el.style.setProperty('--d', Math.min(idx, 6) * 0.08 + 's');
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

/* ---------- Version C only: menu, pause controls, active nav, sticky shop bar ---------- */
(() => {
  if (!document.body.classList.contains('v-c')) return;

  // mobile menu
  const burger = document.querySelector('.c-burger');
  const menu = document.getElementById('c-menu');
  if (burger && menu) {
    const setOpen = open => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
    };
    burger.addEventListener('click', () => setOpen(menu.hidden));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); burger.focus(); }
    });
    matchMedia('(min-width:1024px)').addEventListener('change', m => { if (m.matches) setOpen(false); });
  }

  // pause / play for the moving strips
  document.querySelectorAll('.c-pause').forEach(btn => {
    const host = btn.closest('.press, .why__strip');
    const what = btn.getAttribute('aria-label').replace(/^Pause /, '');
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => {
      const paused = host.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', (paused ? 'Play ' : 'Pause ') + what);
    });
  });

  if (!('IntersectionObserver' in window)) return;

  // header link for the section in view
  const links = [...document.querySelectorAll('.hd__links a[href^="#"]:not([href="#"])')]
    .map(a => [a, document.querySelector(a.getAttribute('href'))]).filter(([, s]) => s);
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const pair = links.find(([, s]) => s === en.target);
      if (!pair) return;
      if (en.isIntersecting) {
        links.forEach(([a]) => a.removeAttribute('aria-current'));
        pair[0].setAttribute('aria-current', 'true');
      } else pair[0].removeAttribute('aria-current');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(([, s]) => navIO.observe(s));

  // sticky shop bar: on once the hero is gone, off while the products or footer are on screen
  const bar = document.querySelector('.c-sticky');
  const watch = { hero: '.hero', shop: '#shop', foot: '.ft' };
  const seen = {};
  if (bar) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { seen[en.target.dataset.cWatch] = en.isIntersecting; });
      const on = seen.hero === false && !seen.shop && !seen.foot;
      bar.classList.toggle('is-on', on);
      bar.inert = !on;
      document.body.classList.toggle('c-sticky-on', on);
    });
    Object.entries(watch).forEach(([k, sel]) => {
      const el = document.querySelector(sel);
      if (el) { el.dataset.cWatch = k; io.observe(el); }
    });
  }
})();
