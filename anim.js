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
    const a = sn.a, c = cart.getBoundingClientRect();
    if (!a.width || !a.height || !c.width) return setTimeout(bump, 80);
    const k = Math.min(84 / a.width, 84 / a.height, 1), w = a.width * k, h = a.height * k;
    const f = document.createElement('img'); f.src = sn.src; f.className = 'flyimg';
    const sx = a.left + a.width / 2, sy = a.top + a.height / 2, ex = c.left + c.width / 2, ey = c.top + c.height / 2;
    f.style.cssText = 'left:' + (sx - w / 2) + 'px;top:' + (sy - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px';
    document.body.appendChild(f);
    if (!f.animate) { f.remove(); return bump(); }
    /* smooth arc: quadratic curve whose control point sits above the line */
    const cx = (sx + ex) / 2, cy = Math.min(sy, ey) - 90, N = 20, kf = [];
    for (let n = 0; n <= N; n++) { const t = n / N, u = 1 - t; const x = u * u * sx + 2 * u * t * cx + t * t * ex, y = u * u * sy + 2 * u * t * cy + t * t * ey; kf.push({ transform: 'translate(' + (x - sx) + 'px,' + (y - sy) + 'px) scale(' + (1 - 0.8 * t) + ') rotate(' + (t * 10) + 'deg)', opacity: t > .78 ? 1 - (t - .78) * 3.4 : 1 }); }
    const an = f.animate(kf, { duration: 1300, easing: 'cubic-bezier(.6,0,.3,1)' });
    const done = () => { f.remove(); bump(); }; an.onfinish = done; an.oncancel = done; setTimeout(() => { if (f.parentNode) done(); }, 2200);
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
