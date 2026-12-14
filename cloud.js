/* Live link to the MOSULI management app (Supabase). Falls back silently to built-in data. */
const CLOUD = {
  url: 'https://iqnneozuqmgsxqsmbklt.supabase.co',
  key: 'sb_publishable_giaMnXFGwxo5lCAG0owkPg_Yy1bqIXD',
  view: 'store_products', settingsView: 'store_settings', orderRpc: 'place_store_order'
};
const CLOUD_ERR = {
  COUPON_INVALID: 'كود الخصم غير صحيح أو غير متاح. شيله من السلة وجرّب مرة أخرى.', COUPON_EXPIRED: 'كود الخصم منتهي. شيله من السلة وجرّب مرة أخرى.', COUPON_USED: 'استخدمت كود الخصم ده قبل كده على حسابك. شيله من السلة وكمّل.', MIN_NOT_REACHED: 'قيمة المنتجات أقل من الحد الأدنى لكود الخصم. شيل الكود أو أضف منتجات.',
  BAD_NAME: 'الاسم غير صحيح، اكتب اسمك بالكامل.',
  BAD_PHONE: 'رقم الموبايل غير صحيح. اكتب رقمًا مصريًا من 11 رقمًا يبدأ بـ 01.',
  BAD_ITEMS: 'السلة فيها منتج غير صالح. حدّث الصفحة وجرّب مرة أخرى.',
  BAD_QTY: 'الكمية غير صحيحة.',
  NOT_AVAILABLE: 'أحد المنتجات لم يعد متاحًا. حدّث الصفحة واختر منتجًا آخر.',
  OUT_OF_STOCK: 'الكمية المطلوبة غير متوفرة حاليًا. قلّل الكمية وجرّب مرة أخرى.',
  TRY_LATER: 'الطلبات كثيرة الآن. جرّب بعد قليل.',
  NOT_LOGGED_IN: 'انتهت جلسة الدخول. سجّل دخول وكمّل الطلب.',
  NOT_READY: 'استقبال الطلبات متوقف مؤقتًا. جرّب لاحقًا أو تواصل معنا على واتساب.'
};
const cloudOn = () => !!(CLOUD.url && CLOUD.key);
const cloudHeaders = () => ({ apikey: CLOUD.key, Authorization: 'Bearer ' + CLOUD.key });
async function cloudGet(path) {
  const r = await fetch(CLOUD.url + '/rest/v1/' + path, { headers: cloudHeaders(), cache: 'no-store' });
  if (!r.ok) throw new Error(path + ' ' + r.status);
  return r.json();
}
function normGender(g) { const x = String(g || '').trim().toLowerCase(); if (/women|female|^f$|حريمي|نسائي|نساء/.test(x)) return 'women'; if (/men|male|^m$|رجالي|رجال/.test(x)) return 'men'; return 'unisex'; }
const COLS = 'id,slug,name_ar,name_en,description_ar,price,size_ml,category,category_en,family,gender,reference,notes_top,notes_mid,notes_base,stock,in_stock,sort_order,aging_months,regular_price';
const splitNotes = s => String(s || '').split(/[,،]/).map(x => x.trim()).filter(Boolean);
function cloudMapProducts(rows) {
  const by = {};
  const SZ = (window.CATCFG && CATCFG.sizes) || [50, 100];
  rows = rows.filter(r => SZ.includes(Number(r.size_ml || 50)));
  rows.forEach((r, i) => {
    const k = r.slug || r.id;
    const p = by[k] || (by[k] = {
      id: String(k), cid: r.id, ar: r.name_ar || '', en: (r.name_en || r.name_ar || '').toUpperCase(),
      famAr: r.family || r.category || '', famEn: r.category_en || r.family || r.category || '',
      gender: normGender(r.gender), badgeAr: '', badgeEn: '', c: '#3d2412', ref: r.reference || '', active: true,
      descAr: r.description_ar || '', aging: Number(r.aging_months || 0),
      notes: { top: splitNotes(r.notes_top), heart: splitNotes(r.notes_mid), base: splitNotes(r.notes_base) },
      variants: [], _o: r.sort_order ?? i
    });
    p.variants.push({ ml: Number(r.size_ml || 50), price: Number(r.price || 0), reg: r.regular_price == null ? 0 : Number(r.regular_price), stock: r.in_stock === false ? 0 : Math.max(0, Number(r.stock || 0)) });
  });
  const list = Object.values(by).sort((a, b) => a._o - b._o);
  list.forEach(p => p.variants.sort((a, b) => a.ml - b.ml));
  return list;
}
async function cloudSync() {
  if (!cloudOn()) return;
  try {
    let rows; try { rows = await cloudGet(CLOUD.view + '?select=' + COLS); } catch (e) { rows = await cloudGet(CLOUD.view + '?select=*'); rows.forEach(r => delete r.image_url); }
    if (Array.isArray(rows) && rows.length) {
      DB.products = cloudMapProducts(rows); DB.live = true; DB.settings.demo = false; if (!DB.cart.cdisc) DB.cart.coupon = null;
      DB.cart.items = DB.cart.items.filter(i => DB.products.some(p => p.id === i.pid && p.variants.some(v => v.ml === i.ml)));
    } else { DB.live = false; }
    if (DB.live) try { const m = await (await fetch('/img/manifest.json', { cache: 'no-cache' })).json(); DB.products.forEach(p => { if (m[p.id]) IMG[p.cid] = '/' + m[p.id]; }); } catch (e) { }
    try {
      const s = (await cloudGet(CLOUD.settingsView + '?select=*&limit=1'))[0];
      if (s && s.whatsapp) DB.settings.wa = s.whatsapp;
    } catch (e) { }
    try { const br = await cloudRpc('store_bundle_rules', {}); if (Array.isArray(br)) DB.bundleRules = br; } catch (e) { }
    save(); render();
  } catch (e) { console.warn('cloud sync failed, using built-in data', e); }
}
/* returns {ok:true,...} | {ok:false,error} | {ok:false,network:true} */
async function cloudSendOrder(o) {
  try {
    const au = authUser();
    if (!au) return { ok: false, error: 'NOT_LOGGED_IN' };
    const r = await fetch(CLOUD.url + '/rest/v1/rpc/place_store_order_auth', {
      method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, cloudHeaders()),
      body: JSON.stringify({
        token: au.token, customer_name: o.customer.name, address: o.customer.address,
        city: o.customer.city || o.customer.gov, notes: o.customer.notes || '', payment_method: o.pay || 'cod',
        governorate: o.customer.gov, store_order_no: String(o.no), coupon_code: o.coupon || null,
        items: o.items.map(i => ({ product_id: (DB.products.find(p => p.id === i.pid) || {}).cid || i.pid, size_ml: i.ml, qty: i.qty }))
      })
    });
    if (!r.ok) return { ok: false, network: true };
    return await r.json();
  } catch (e) { return { ok: false, network: true }; }
}
/* Guest order: no account. Prices, bundle discount and shipping all come back from the server. */
async function cloudSendOrderGuest(o) {
  try {
    const r = await fetch(CLOUD.url + '/rest/v1/rpc/place_store_order_guest', {
      method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, cloudHeaders()),
      body: JSON.stringify({
        customer_name: o.customer.name, phone: o.customer.phone,
        governorate: o.customer.gov, city: o.customer.city || '',
        address: o.customer.address, notes: o.customer.notes || '',
        payment_method: o.pay || 'cod', coupon_code: o.coupon || null,
        items: o.items.map(i => ({ sku: (DB.products.find(p => p.id === i.pid) || {}).cid || i.pid, size: i.ml, qty: i.qty }))
      })
    });
    if (!r.ok) return { ok: false, network: true };
    return await r.json();
  } catch (e) { return { ok: false, network: true }; }
}
async function cloudRpc(name, args) {
  try {
    const r = await fetch(CLOUD.url + '/rest/v1/rpc/' + name, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, cloudHeaders()), body: JSON.stringify(args) });
    if (!r.ok) return { ok: false, network: true };
    return await r.json();
  } catch (e) { return { ok: false, network: true }; }
}
const _render1 = render;
render = function () { _render1(); if (typeof pageTitle === 'function') try { pageTitle(); } catch (e) { } if (typeof pwaShow === 'function') setTimeout(pwaShow, 0); if (typeof couponRecheck === 'function') setTimeout(couponRecheck, 0); if (typeof lstInit === 'function') lstInit(); if (typeof aordInit === 'function') aordInit(); if (typeof retInit === 'function') retInit(); };
window.addEventListener('load', () => { cloudSync(); if (typeof authCheck === 'function') authCheck(); });
