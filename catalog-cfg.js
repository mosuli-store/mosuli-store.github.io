/* Catalog visibility: ids listed in CATCFG.visible are shown; the rest are hidden (searchable, not available). */
(function () {
  var C = window.CATCFG || { visible: {} };
  var m0 = cloudMapProducts;
  cloudMapProducts = function (rows) {
    var P = m0(rows);
    P.forEach(function (p) {
      /* a size row with no price yet: not sold, shown as a note on the product page */
      p.nap = p.variants.filter(function (v) { return !(v.price > 0); }).map(function (v) { return v.ml; });
      if (p.nap.length) p.variants = p.variants.filter(function (v) { return v.price > 0; });
      var cap = C.visible[p.cid] != null ? C.visible[p.cid] : C.visible[p.id];
      if (cap == null) { p.hid = true; p.variants.forEach(function (v) { v.stock = 0; }); }
      else { p.hid = false; p.variants.forEach(function (v) { v.stock = Math.min(v.stock, Number(cap)); }); }
    });
    return P;
  };
  function napNote() {
    var m = location.hash.match(/#\/p\/([^/?]+)/); if (!m || document.getElementById('napnote')) return;
    var p = DB.products.find(function (x) { return x.id === decodeURIComponent(m[1]); }); var o = document.querySelector('.pdp .opt');
    if (!p || !p.nap || !p.nap.length || !o) return;
    var d = document.createElement('div'); d.id = 'napnote'; d.className = 'hint'; d.style.cssText = 'margin:6px 0 10px';
    d.textContent = (typeof isAr === 'function' && !isAr()) ? p.nap.join(', ') + ' ml: price on request, contact us on WhatsApp' : 'مقاس ' + p.nap.join('، ') + ' مل: السعر عند الطلب، تواصل معنا عبر واتساب';
    o.insertAdjacentElement('afterend', d);
  }
  new MutationObserver(function () { clearTimeout(napNote._t); napNote._t = setTimeout(napNote, 60); }).observe(document.documentElement, { childList: true, subtree: true });
})();
