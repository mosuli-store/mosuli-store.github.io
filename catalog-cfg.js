/* Catalog visibility: ids listed in CATCFG.visible are shown; the rest are hidden (searchable, not available). */
(function () {
  var C = window.CATCFG || { visible: {} };
  var m0 = cloudMapProducts;
  cloudMapProducts = function (rows) {
    var P = m0(rows);
    P.forEach(function (p) {
      var cap = C.visible[p.cid] != null ? C.visible[p.cid] : C.visible[p.id];
      if (cap == null) { p.hid = true; p.variants.forEach(function (v) { v.stock = 0; }); }
      else { p.hid = false; p.variants.forEach(function (v) { v.stock = Math.min(v.stock, Number(cap)); }); }
    });
    return P;
  };
})();
