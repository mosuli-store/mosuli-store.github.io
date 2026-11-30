/* ===== MOSULI store animations: light, skippable, off when the device asks for less motion ===== */
(function () {
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NATIVE = !!window.MosuliAndroid;
  const BOT = /bot|crawl|spider|google|bing|preview/i.test(navigator.userAgent);

  /* 1. opening splash: once per session, tap to skip, removes itself, never blocks */
  (function splash() {
    if (RM || BOT) return;
    try { if (sessionStorage.getItem('mosuli_splash')) return; sessionStorage.setItem('mosuli_splash', '1'); } catch (e) { return; }
    const d = document.createElement('div'); d.id = 'splash';
    d.innerHTML = '<div class="spl"><img src="/icon-512.png" alt="" width="132" height="132"><b>موصلي</b></div>';
    document.body.appendChild(d);
    let gone = false;
    const end = () => { if (gone) return; gone = true; d.classList.add('out'); setTimeout(() => d.remove(), 450); };
    d.addEventListener('pointerdown', end); d.addEventListener('click', end); addEventListener('keydown', end, { once: true });
    setTimeout(end, 1300); setTimeout(() => { if (d.parentNode) d.remove(); }, 2600);
  })();

  /* 2. product cards fade in as they scroll into view (only cards below the first screen) */
  let io = null;
  function reveal() {
    if (RM || !('IntersectionObserver' in window)) return;
    if (!io) io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    document.querySelectorAll('.pcard:not([data-rv])').forEach(c => {
      c.setAttribute('data-rv', '1');
      if (c.getBoundingClientRect().top < innerHeight) return;
      c.classList.add('rv'); io.observe(c);
      setTimeout(() => c.classList.add('rv-in'), 4000);
    });
  }
  const app = () => document.getElementById('app');
  function boot() {
    const a = app(); if (!a) return setTimeout(boot, 200);
    new MutationObserver(() => { clearTimeout(boot.t); boot.t = setTimeout(reveal, 30); }).observe(a, { childList: true, subtree: true });
    reveal();
  }
  boot();

  /* 3. add to cart: the bottle flies to the cart, the counter bumps */
  let lastEl = null;
  addEventListener('pointerdown', e => { lastEl = e.target; }, true);
  addEventListener('click', e => { lastEl = e.target; }, true);
  function srcImg() {
    const el = lastEl && lastEl.closest ? lastEl : null;
    const scope = el && (el.closest('.pcard') || el.closest('.pdp'));
    return (scope && scope.querySelector('img')) || document.querySelector('.pdp .gallery img');
  }
  function bump() {
    const c = document.getElementById('cartCount'); const b = c && c.closest('.cartbtn') || c; if (!b) return;
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  function snap(img) { if (!img || !img.getBoundingClientRect) return null; const r = img.getBoundingClientRect(); return { a: { left: r.left, top: r.top, width: r.width, height: r.height }, src: img.currentSrc || img.src }; }
  function fly(sn) {
    const cart = document.querySelector('.cartbtn');
    if (!sn || !cart) return setTimeout(bump, 80);
    const img = { currentSrc: sn.src, src: sn.src }, a = sn.a, c = cart.getBoundingClientRect();
    if (!a.width || !a.height) return setTimeout(bump, 80);
    const s = Math.min(70 / a.width, 70 / a.height, 1), w = a.width * s, h = a.height * s;
    const f = document.createElement('img'); f.src = img.currentSrc || img.src; f.className = 'flyimg';
    f.style.cssText = 'left:' + (a.left + a.width / 2 - w / 2) + 'px;top:' + (a.top + a.height / 2 - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px';
    document.body.appendChild(f);
    const dx = c.left + c.width / 2 - (a.left + a.width / 2), dy = c.top + c.height / 2 - (a.top + a.height / 2);
    if (!f.animate) { f.remove(); return bump(); }
    const an = f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * 0.55 + 'px,' + (dy * 0.55 - 40) + 'px) scale(.7)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.18)', opacity: .25 }], { duration: 650, easing: 'cubic-bezier(.5,0,.75,.4)' });
    const done = () => { f.remove(); bump(); }; an.onfinish = done; an.oncancel = done; setTimeout(() => { if (f.parentNode) done(); }, 1200);
  }
  function wrap() {
    if (typeof addToCart === 'function' && !addToCart.__a) {
      const o = addToCart;
      const w = function (pid, ml, qty) {
        const before = typeof cartCount === 'function' ? cartCount() : 0;
        const img = snap(srcImg());
        const r = o.apply(this, arguments);
        const after = typeof cartCount === 'function' ? cartCount() : 0;
        if (after > before) { if (RM) bump(); else fly(img); }
        return r;
      };
      w.__a = 1; try { window.addToCart = w; addToCart = w; } catch (e) { }
    }
    if (typeof wishTog === 'function' && !wishTog.__a) {
      const o = wishTog;
      const w = function (id) {
        const r = o.apply(this, arguments);
        if (!RM) document.querySelectorAll('.wish.on[data-w="' + String(id).replace(/"/g, '') + '"]').forEach(b => { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); });
        return r;
      };
      w.__a = 1; try { window.wishTog = w; wishTog = w; } catch (e) { }
    }
  }
  wrap(); addEventListener('load', wrap);
})();
