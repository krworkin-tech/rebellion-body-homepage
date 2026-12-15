// Version 2: our behaviour on top of Andrej's direction B (linked by tools/build_version2.mjs).
// Header: hides while you scroll down, shows again as soon as you scroll up (see version-2.css).
(() => {
  const wrap = document.getElementById('shopify-section-header');
  if (!wrap) return;
  // where the header sits before it starts sticking: below the shipping bar
  const restAt = () => (wrap.previousElementSibling ? wrap.previousElementSibling.offsetHeight : 0) + wrap.offsetHeight;
  let lastY = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = Math.max(0, scrollY);
    const menuOpen = wrap.querySelector('details[open]');
    if (menuOpen || y <= restAt() || y < lastY - 4) wrap.classList.remove('is-hidden');
    else if (y > lastY + 4) wrap.classList.add('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  wrap.addEventListener('focusin', () => wrap.classList.remove('is-hidden'));   // keyboard users tabbing up
})();
