/* A unisex perfume appears in men, women and unisex. It is one product with one stock. */
const inSection = (p, g) => g === 'unisex' ? p.gender === 'unisex' : (p.gender === g || p.gender === 'unisex');
'use strict';
/* ===== MOSULI store — storefront views ===== */

function viewHome() {
  const s = DB.settings;
  const best = DB.products.filter(p => p.active && !p.hid);
  return `
  <div class="hero pat">
    <div>
      <div class="kicker">${isAr() ? 'منذ ٢٠٢٦' : 'Since 2026'}</div>
      <h1>${isAr() ? s.hero.title.replace('الحكايات', '<em>الحكايات</em>') : 'A scent told the way <em>stories</em> are told'}</h1>
      <p>${isAr() ? esc(s.hero.sub) : 'Concentrated perfume oils inspired by Abbasid Baghdad: amber, musk, saffron and sandalwood. Carefully aged and delivered to your door.'}</p>
      <div class="cta"><a class="btn" href="#/shop">${t('discover')}</a><a class="btn ghost" href="#/shop?sort=best">${t('bestBtn')}</a></div>
      <p style="font-size:11.5px;margin-top:14px;letter-spacing:1px">${t('heroNote')}</p>
    </div>
    <div class="bottle">${heroBottle()}</div>
  </div>
  <div class="trust">
    <div><b>${t('trust1')}</b>${t('trust1s')}</div><div><b>${t('trust2')}</b>${t('trust2s')}</div>
    <div><b>${t('trust3')}</b>${t('trust3s')}</div><div><b>${t('trust4')}</b>${t('trust4s')}</div>
  </div>
  <div class="wrap" style="padding-top:22px">${offerBox('home')}${policyBox('home')}</div>
  ${homeSections(best)}
  <section style="padding-top:0">
    <div class="sechead"><div><h2>${t('whyTitle')}</h2><div class="sub">${t('whySub')}</div></div></div>
    <div class="why">
      <div><h3>${t('why1')}</h3><p>${t('why1p')}</p></div>
      <div><h3>${t('why2')}</h3><p>${t('why2p')}</p></div>
      <div><h3>${t('why3')}</h3><p>${t('why3p')}</p></div>
    </div>
  </section>`;
}

function homeSections(all) {
  const secs = [['men', t('men')], ['women', t('women')], ['unisex', t('unisex')]];
  let html = '';
  secs.forEach(([g, label]) => {
    const l = all.filter(p => inSection(p, g));
    if (!l.length) return;
    html += `<section><div class="sechead"><div><h2>${label}</h2><div class="sub">${l.length} ${isAr() ? 'عطر' : 'perfumes'}</div></div><a href="#/shop?g=${g}">${isAr() ? 'كل ' + label : 'All ' + label} ←</a></div>
    <div class="grid">${l.slice(0, 4).map(productCard).join('')}</div></section>`;
  });
  return html || `<section><div class="sechead"><div><h2>${t('collection')}</h2></div><a href="#/shop">${t('allProducts')} ←</a></div><div class="grid">${all.slice(0, 4).map(productCard).join('')}</div></section>`;
}

const PAGE = 24;
function famTokens(p) { const a = String(p.famAr || '').split('•').map(x => x.trim()).filter(Boolean); return a.map(x => ({ ar: x, en: noteEn(x) })); }
function famList() { const m = {}; DB.products.filter(p => p.active && !p.hid).forEach(p => famTokens(p).forEach(t => { m[t.ar] = m[t.ar] || { ar: t.ar, en: t.en, n: 0 }; m[t.ar].n++; })); return Object.values(m).sort((a, b) => b.n - a.n || a.ar.localeCompare(b.ar, 'ar')); }
function priceList() { return [...new Set(DB.products.filter(p => p.active && !p.hid).flatMap(p => p.variants.map(v => Number(v.price))))].sort((a, b) => a - b); }
function onFam(v) { UI.fam = v; UI.limit = PAGE; shopRefresh(); }
function onMaxp(v) { UI.maxp = Number(v) || 0; UI.limit = PAGE; shopRefresh(); }
function shopRefresh() { const el = $('#plist'); if (el) { el.innerHTML = shopListHTML(); lazyImages(); } const c = $('#fcount'); if (c) c.textContent = shopCountTxt(); const r = $('#fclear'); if (r) r.style.display = (UI.fam || UI.maxp) ? '' : 'none'; }
function shopCountTxt() { const n = shopFiltered().length; return isAr() ? arDigits(n) + ' عطر' : n + ' perfumes'; }
function clearFilters() { UI.fam = ''; UI.maxp = 0; UI.limit = PAGE; render(); }
function shopFiltered() {
  const q = new URLSearchParams((location.hash.split('?')[1] || ''));
  const g = q.get('g') || ''; const sort = q.get('sort') || 'new';
  let list = DB.products.filter(p => p.active && (!p.hid || (UI.q || '').trim()));
  if (g === 'men' || g === 'women' || g === 'unisex') list = list.filter(p => inSection(p, g));
  if (UI.fam) list = list.filter(p => famTokens(p).some(t => t.ar === UI.fam));
  if (UI.maxp) list = list.filter(p => p.variants.some(v => Number(v.price) <= UI.maxp));
  if ((UI.q || '').trim()) list = srchRank(list, UI.q);
  if (sort === 'low') list = list.slice().sort((a, b) => minPrice(a) - minPrice(b));
  if (sort === 'high') list = list.slice().sort((a, b) => minPrice(b) - minPrice(a));
  if (sort === 'best') list = list.slice().sort((a, b) => (b.badgeAr === 'الأكثر مبيعًا') - (a.badgeAr === 'الأكثر مبيعًا'));
  return list;
}
function shopListHTML() {
  const list = shopFiltered(); const n = UI.limit || PAGE;
  const more = list.length > n ? `<div style="text-align:center;margin:24px 0"><button class="btn ghost" onclick="showMore()">${isAr() ? 'عرض المزيد' : 'Show more'} (${list.length - n})</button></div>` : '';
  return `<div class="grid">${list.slice(0, n).map(productCard).join('') || '<div class="empty">' + (isAr() ? 'لا توجد نتائج مطابقة. جرّب كلمة أخرى، أو تواصل معنا عبر واتساب.' : 'No matching products. Try another word, or contact us on WhatsApp.') + '</div>'}</div>${more}`;
}
function showMore() { UI.limit = (UI.limit || PAGE) + PAGE; const el = $('#plist'); if (el) { el.innerHTML = shopListHTML(); lazyImages(); } }
function onSearch(v) { UI.q = v; UI.limit = PAGE; const el = $('#plist'); if (el) { el.innerHTML = shopListHTML(); lazyImages(); } }

function viewShop() {
  const q = new URLSearchParams((location.hash.split('?')[1] || ''));
  const g = q.get('g') || ''; const sort = q.get('sort') || 'new';
  const key = g + '|' + sort; if (UI.shopKey !== key) { UI.shopKey = key; UI.limit = PAGE; }
  const chip = (val, label) => `<a class="chip ${g === val ? 'on' : ''}" href="#/shop?${val ? 'g=' + val + '&' : ''}sort=${sort}">${label}</a>`;
  const sc = (val, label) => `<a class="chip ${sort === val ? 'on' : ''}" href="#/shop?${g ? 'g=' + g + '&' : ''}sort=${val}">${label}</a>`;
  return `
  <div class="wrap" style="padding-top:26px">
    <div class="sechead"><div><h2>${t('shopTitle')}</h2><div class="sub">${t('shopSub')}</div></div>
      <div class="sortrow">${sc('new', t('sortNew'))}${sc('low', t('sortLow'))}${sc('high', t('sortHigh'))}</div>
    </div>
    <div class="filters">${chip('', t('filterAll'))}${chip('men', t('men'))}${chip('women', t('women'))}${chip('unisex', t('unisex'))}
      <input class="sbox" type="search" placeholder="${isAr() ? 'ابحث عن عطر…' : 'Search…'}" value="${esc(UI.q || '')}" oninput="onSearch(this.value)" aria-label="${t('search')}"></div>
    <div class="ffil"><select aria-label="${isAr() ? 'العائلة العطرية' : 'Scent family'}" onchange="onFam(this.value)"><option value="">${isAr() ? 'كل العائلات العطرية' : 'All scent families'}</option>${famList().map(f => `<option value="${esc(f.ar)}" ${UI.fam === f.ar ? 'selected' : ''}>${esc(isAr() ? f.ar : f.en)} (${isAr() ? arDigits(f.n) : f.n})</option>`).join('')}</select>
      <select aria-label="${isAr() ? 'السعر' : 'Price'}" onchange="onMaxp(this.value)"><option value="0">${isAr() ? 'أي سعر' : 'Any price'}</option>${priceList().map(x => `<option value="${x}" ${UI.maxp === x ? 'selected' : ''}>${isAr() ? 'حتى ' + nf(x) + ' ' + cur() : 'Up to ' + nf(x) + ' ' + cur()}</option>`).join('')}</select>
      <span class="hint" id="fcount">${shopCountTxt()}</span><button class="btn sm ghost" id="fclear" style="${(UI.fam || UI.maxp) ? '' : 'display:none'}" onclick="clearFilters()">${isAr() ? 'مسح الفلاتر' : 'Clear filters'}</button></div>
    <div id="plist">${shopListHTML()}</div>
    <div style="height:40px"></div>
  </div>`;
}

function viewProduct(id) {
  const p = DB.products.find(x => x.id === id);
  if (!p) return '<div class="empty">المنتج غير موجود · <a href="#/shop">المتجر</a></div>';
  const sel = UI.size[p.id] ?? (p.variants.find(v => v.stock > 0) || p.variants[0]).ml;
  const v = p.variants.find(x => x.ml === sel) || p.variants[0];
  const related = DB.products.filter(x => x.id !== p.id && !x.hid).sort((a, b) => (b.gender === p.gender) - (a.gender === p.gender)).slice(0, 4);
  return `
  <div class="crumb"><a href="#/">${t('home')}</a> / <a href="#/shop">${t('shop')}</a> / ${esc(pname(p))}</div>
  <div class="pdp">
    <div class="gallery">${saleRibbon(p)}${pimg(p, 300, 480)}${wishBtn(p.id)}</div>
    <div>
      <h1>${esc(pname(p))}</h1>
      <div class="en">${esc(isAr() ? p.en : p.ar)} · EAU DE PARFUM</div>
      <div class="rate"><span style="color:${totalStock(p) ? 'var(--ok)' : 'var(--bad)'}">${totalStock(p) ? t('available') : t('out')}</span></div>
      <div class="prices"><b>${nf(v.price)} ${cur()}</b>${offerOn(v) ? `<s>${nf(regOf(v))} ${cur()}</s>` : ''}</div>
      ${offerBadge(v)}${offerOn(v) ? `<div class="oline">${isAr() ? 'سعر افتتاح المتجر لفترة محدودة' : 'Store opening price for a limited time'}</div>` : ''}
      ${descHtml(!isAr() && window.DESC_EN && window.DESC_EN[p.id] ? window.DESC_EN[p.id] : p.descAr)}
      ${p.ref ? `<div class="refl" style="font-size:13px">${isAr() ? 'المرجع' : 'Reference'}: <b>${esc(p.ref)}</b></div>` : ''}${p.aging ? `<div class="refl" style="font-size:13px">${esc(agingText(p.aging))}</div>` : ''}
      <div style="font-size:11.5px;color:var(--mut);margin-bottom:6px">${t('size')}</div>
      <div class="opt">${p.variants.map(x => `<button class="${x.ml === sel ? 'on' : ''}" ${x.stock ? '' : 'disabled'} onclick="pickSize('${p.id}',${x.ml})">${x.ml}ml<b>${nf(x.price)} ${cur()}</b></button>`).join('')}</div>
      <div class="row2">
        <div class="qty"><button onclick="pdpQty(-1)">−</button><b id="pdpQty">1</b><button onclick="pdpQty(1)">+</button></div>
        <button class="btn" style="flex:1" onclick="addPdp('${p.id}',${sel})" ${v.stock ? '' : 'disabled'}>${v.stock ? t('addCart') : t('out')}</button>
      </div>
      ${(() => { const br = bundleRuleFor(sel, v.stock); if (!br) return '';
        return `<div style="margin-top:12px;border:1px solid var(--line);background:var(--card);padding:12px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="flex:1;min-width:150px"><b style="color:var(--gold2)">${isAr() ? 'حزمة ' + arDigits(Number(br.qty)) + ' × ' + br.size_ml + ' مل' : 'Bundle of ' + br.qty + ' × ' + br.size_ml + ' ml'}</b>
          <div style="font-size:12px;color:var(--mut);margin-top:4px">${isAr() ? 'خصم ' + arDigits(Number(br.off)) + ' ج.م على نفس العطر' : Number(br.off) + ' EGP off the same perfume'}</div></div>
          <button class="btn sm" onclick="addBundleTier('${p.id}',${sel},${Number(br.qty)})">${isAr() ? 'أضف ' + arDigits(Number(br.qty)) + ' للسلة' : 'Add ' + br.qty}</button>
        </div>`; })()}
      <div class="note">${t('codNote', { n: nf(DB.settings.freeShip) })}</div>
      ${policyBox()}
      <div class="pyramid">
        <div><b>${t('top')}</b>${esc(isAr() ? p.notes.top.join('، ') : p.notes.top.map(noteEn).join(', '))}</div>
        <div><b>${t('heart')}</b>${esc(isAr() ? p.notes.heart.join('، ') : p.notes.heart.map(noteEn).join(', '))}</div>
        <div><b>${t('base')}</b>${esc(isAr() ? p.notes.base.join('، ') : p.notes.base.map(noteEn).join(', '))}</div>
      </div>
      <div class="acc">
        <div><span>${t('acc1')}</span><span>${t('acc1v')}</span></div>
        <div><span>${t('acc2')}</span><span>${t('acc2v')}</span></div>
        <div><span>${t('acc3')}</span><span>${t('acc3v')}</span></div>
      </div>
    </div>
  </div>
  <section><div class="sechead"><div><h2>${t('related')}</h2></div></div><div class="grid">${related.map(productCard).join('')}</div></section>`;
}
let pdpQtyVal = 1;
function pdpQty(d) { pdpQtyVal = Math.max(1, Math.min(9, pdpQtyVal + d)); const el = $('#pdpQty'); if (el) el.textContent = pdpQtyVal; }
function pickSize(pid, ml) { UI.size[pid] = ml; render(); }
function addPdp(pid, ml) { addToCart(pid, ml, pdpQtyVal); pdpQtyVal = 1; }
function addBundleTier(pid, ml, qty) { pdpQtyVal = Number(qty) || 1; addPdp(pid, ml); }

function viewCart() {
  const items = DB.cart.items;
  bundleFetch();
  const sub = cartSubtotal(); const disc = cartDiscount(sub); const bdl = cartBundleDiscount();
  const after = sub - disc - bdl;
  const gov = DB.cart.gov || 'القاهرة';
  const ship = items.length ? shipFeeFor(gov, after) : 0;
  const total = after + ship;
  const toFree = Math.max(0, DB.settings.freeShip - after);
  return `
  <div class="two-col">
    <div class="panel">
      <div class="ph"><b>${t('cartTitle')} (${cartCount()})</b><a href="#/shop" class="hint">${t('continue')}</a></div>
      <div class="pb">
        ${items.length ? items.map((i, idx) => {
          const p = DB.products.find(x => x.id === i.pid); const v = p && p.variants.find(x => x.ml === i.ml);
          return `<div class="line">
            <div class="thumb">${pimg(p, 50, 70)}</div>
            <div class="meta"><b>${esc(pname(p))}</b><small>${i.ml}ml · ${nf(v.price)} ${cur()}${offerOn(v) ? ` <s>${nf(regOf(v))}</s>` : ''}</small>
              <div class="row2" style="margin-top:8px">
                <div class="qty" style="width:104px;padding:5px 10px"><button onclick="setQty(${idx},${i.qty - 1})">−</button><b>${i.qty}</b><button onclick="setQty(${idx},${i.qty + 1})">+</button></div>
                <button class="rm" onclick="setQty(${idx},0)">${isAr() ? 'حذف' : 'Remove'}</button>
              </div>
            </div>
            <b style="color:var(--gold2)">${nf(v.price * i.qty)}</b>
          </div>`;
        }).join('') : `<div class="empty">${t('emptyCart')}<br><br><a class="btn" href="#/shop">${t('continue')}</a></div>`}
      </div>
    </div>
    <div class="panel sum">
      <div class="ph"><b>${isAr() ? 'ملخص الطلب' : 'Order summary'}</b></div>
      <div class="pb">
        <div class="li"><span>${t('subtotal')}</span><span>${nf(sub)} ${cur()}</span></div>
        ${bdl ? `<div class="li"><span>${isAr() ? 'خصم الحزمة' : 'Bundle discount'}</span><span style="color:var(--ok)">− ${nf(bdl)}</span></div>` : ''}
        ${disc ? `<div class="li"><span>${t('discount')} (${esc(DB.cart.coupon)})</span><span style="color:var(--ok)">− ${nf(disc)}</span></div>` : ''}
        <div class="li"><span>${t('ship')}</span><span>${ship ? nf(ship)+' '+cur() : t('freeShip')}</span></div>
        <div class="li total"><span>${t('total')}</span><span>${nf(total)} ${cur()}</span></div>
        ${items.length ? offerBox() + policyBox() : ''}
        ${items.length ? freeBar(after) : ''}
        <div class="field" style="margin-top:12px"><label>${t('coupon')}</label>
          <div class="row2"><input id="cpn" placeholder="${isAr() ? 'اكتب كود الخصم' : 'Enter coupon code'}" dir="ltr" autocapitalize="characters" value="${esc(DB.cart.coupon || '')}"><button class="btn ghost sm" onclick="applyCoupon()">${t('apply')}</button>${DB.cart.coupon ? `<button class="btn ghost sm" onclick="removeCoupon()">${isAr() ? 'إزالة' : 'Remove'}</button>` : ''}</div><div id="cpmsg" class="hint" style="margin-top:6px"></div>
        </div>
        <button class="btn wide" style="margin-top:10px" ${items.length ? '' : 'disabled'} onclick="go('#/checkout')">${t('checkout')}</button>
      </div>
    </div>
  </div>
  ${suggestedCarts()}`;
}
function cartSig() { return (DB.cart.items || []).map(i => i.pid + ':' + i.ml + ':' + i.qty).join(','); }
function cpItems() { return DB.cart.items.map(i => ({ product_id: (DB.products.find(p => p.id === i.pid) || {}).cid || i.pid, size_ml: i.ml, qty: i.qty })); }
const CP_ERR = { COUPON_INVALID: 'كود الخصم غير صحيح أو غير متاح.', COUPON_EXPIRED: 'كود الخصم منتهي.', COUPON_USED: 'استخدمت الكود ده قبل كده على حسابك.', NOT_AVAILABLE: 'كود الخصم غير متاح حاليًا.', BAD_ITEMS: 'السلة فيها منتج غير صالح. حدّث الصفحة وجرّب مرة أخرى.', NOT_LOGGED_IN: 'سجّل دخول عشان تستخدم كود الخصم.' };
function cpMsg(m, ok) { const e = document.getElementById('cpmsg'); if (e) { e.textContent = m; e.style.color = ok ? 'var(--ok)' : '#ff9b8f'; } }
async function applyCoupon() {
  const code = ($('#cpn').value || '').trim().toUpperCase();
  if (!code) { cpMsg('اكتب كود الخصم أولًا.'); return; }
  if (!DB.live) {
    const cp = DB.coupons.find(c => c.code === code && c.active);
    if (!cp || cartSubtotal() < cp.min) { toast(t('couponBad')); return; }
    DB.cart.coupon = code; save(); render(); toast(t('couponOk')); return;
  }
  const r = await couponCheck(code);
  if (r.ok) { render(); cpMsg('تم تطبيق الكود ' + code + '. الخصم: ' + nf(Number(r.discount)) + ' ' + cur(), true); return; }
  cpMsg(r.msg);
}
async function couponCheck(code) {
  const au = authUser();
  const res = await cloudRpc('store_validate_coupon', { token: au ? au.token : null, coupon_code: code, items: cpItems() });
  if (res && res.ok) { DB.cart.coupon = res.code || code; DB.cart.cdisc = Number(res.discount) || 0; DB.cart.csig = cartSig(); DB.cart.cpct = res.percent; save(); return { ok: true, discount: DB.cart.cdisc }; }
  DB.cart.coupon = null; DB.cart.cdisc = 0; save();
  if (res && res.error === 'MIN_NOT_REACHED') { const mn = Number(res.min) || 0, sb = Number(res.subtotal) || cartSubtotal(); return { ok: false, msg: 'الكود ده يشتغل لو قيمة المنتجات ' + nf(mn) + ' ج.م أو أكثر. أضف منتجات بقيمة ' + nf(Math.max(0, mn - sb)) + ' ج.م عشان تستخدمه.' }; }
  if (res && res.network) return { ok: false, msg: 'تعذّر الاتصال. جرّب مرة أخرى.' };
  return { ok: false, msg: CP_ERR[res && res.error] || 'تعذّر التحقق من الكود. جرّب مرة أخرى.' };
}
function removeCoupon() { DB.cart.coupon = null; DB.cart.cdisc = 0; save(); render(); }
/* keep the discount in step with the cart: re-check on the server when the cart changed */
async function couponRecheck() {
  if (!DB.live || !DB.cart.coupon || DB.cart.csig === cartSig() || UI._cpBusy) return;
  UI._cpBusy = true; const code = DB.cart.coupon; const r = await couponCheck(code); UI._cpBusy = false;
  render(); if (!r.ok) cpMsg('تم إلغاء كود الخصم: ' + r.msg);
}

function viewCheckout() {
  const gate = checkoutGate(); if (gate) return gate;
  const items = DB.cart.items;
  if (!items.length) return '<div class="empty">' + t('emptyCart') + ' · <a href="#/shop">' + t('continue') + '</a></div>';
  bundleFetch();
  const sub = cartSubtotal(); const disc = cartDiscount(sub); const bdl = cartBundleDiscount(); const after = sub - disc - bdl;
  const gov = DB.cart.gov || 'القاهرة'; const ship = shipFeeFor(gov, after); const total = after + ship;
  const pay = DB.cart.pay || 'cod';
  return `
  <div class="two-col">
    <div class="panel">
      <div class="ph"><b>${t('contactInfo')}</b><a href="#/cart" class="hint">${t('back')}</a></div>
      <div class="pb">
        <div class="two">
          <div class="field"><label>${t('name')} <i>*</i></label><input id="f_name" value="${esc(DB.cart.name || (authUser() ? authUser().user.name : '') || '')}" placeholder="${isAr() ? 'الاسم الثلاثي' : 'Full name'}"></div>
          <div class="field"><label>${t('phone')} <i>*</i></label><input id="f_phone" inputmode="numeric" ${DB.live && authUser() ? 'readonly' : ''} value="${esc(DB.live && authUser() ? authUser().user.phone : (DB.cart.phone || ''))}" placeholder="01xxxxxxxxx"></div>
        </div>
        <div class="two">
          <div class="field"><label>${t('gov')} <i>*</i></label>
            <select id="f_gov" onchange="setGov(this.value)">${DB.shipping.map(s => `<option ${s.gov === gov ? 'selected' : ''}>${esc(s.gov)}</option>`).join('')}</select></div>
          <div class="field"><label>${t('city')}</label><input id="f_city" value="${esc(DB.cart.city || '')}" placeholder="${isAr() ? 'المدينة أو الحي' : 'City or district'}"></div>
        </div>
        <div class="field"><label>${t('address')} <i>*</i></label><textarea id="f_addr" rows="2" placeholder="${isAr() ? 'الشارع، رقم العمارة، الدور، علامة مميزة' : 'Street, building, floor, landmark'}">${esc(DB.cart.addr || '')}</textarea></div>
        <div class="field"><label>${t('notes')}</label><input id="f_notes" value="${esc(DB.cart.notes || '')}" placeholder="${isAr() ? 'ميعاد التوصيل المناسب' : 'Best delivery time'}"></div>
        <div style="font-size:11.5px;color:var(--mut);margin:14px 0 8px">${t('payTitle')}</div>
        ${paym('cod', t('payCod'), t('payCodS'), pay)}
        ${paym('vodafone', t('payWallet'), t('payWalletS'), pay)}
        ${paym('instapay', 'InstaPay', isAr() ? 'تحويل فوري على رقم إنستاباي' : 'Instant transfer', pay)}
        ${paym('bank', t('payBank'), t('payBankS'), pay)}
        <div id="cerr" class="err"></div>
        ${DB.live ? `<button class="btn wide" style="margin-top:12px" onclick="placeOrder()">${t('placeOrder')} — ${nf(total)} ${cur()}</button>` : '<div class="okbox" style="margin-top:12px;text-align:center">الطلب أونلاين قريبًا — نجهّز المجموعة الآن. تواصل معنا على واتساب لو حابب تطلب.</div>'}
        <p class="hint" style="text-align:center;margin-top:8px">${t('confirmNote')}</p>
        ${policyBox()}
      </div>
    </div>
    <div class="panel sum">
      <div class="ph"><b>${t('items')} (${cartCount()})</b></div>
      <div class="pb">
        ${items.map(i => { const p = DB.products.find(x => x.id === i.pid); const v = p.variants.find(x => x.ml === i.ml); return `<div class="li"><span>${esc(pname(p))} ${i.ml}ml × ${i.qty}</span><span>${nf(v.price * i.qty)}</span></div>`; }).join('')}
        <div class="li" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px"><span>${(disc || bdl) ? (isAr() ? 'السعر قبل الخصم' : 'Price before discount') : t('subtotal')}</span><span>${nf(sub)}</span></div>
        ${bdl ? `<div class="li"><span>${isAr() ? 'خصم الحزمة' : 'Bundle discount'}</span><span style="color:var(--ok)">− ${nf(bdl)}</span></div>` : ''}
        ${disc ? `<div class="li"><span>${t('discount')}</span><span style="color:var(--ok)">− ${nf(disc)}</span></div>` : ''}
        <div class="li"><span>${t('ship')}</span><span>${ship ? nf(ship)+' '+cur() : t('freeShip')}</span></div>
        <div class="li total"><span>${t('total')}</span><span>${nf(total)} ${cur()}</span></div>
      </div>
    </div>
  </div>`;
}
function paym(id, title, sub, cur) {
  return `<div class="paym ${cur === id ? 'on' : ''}" onclick="setPay('${id}')"><div class="dot"></div><div><b>${title}</b><small>${sub}</small></div></div>`;
}
function setPay(p) { DB.cart.pay = p; saveForm(); save(); render(); }
function setGov(g) { DB.cart.gov = g; saveForm(); save(); render(); }
function saveForm() {
  const g = id => { const el = $('#' + id); return el ? el.value : ''; };
  DB.cart.name = g('f_name'); DB.cart.phone = g('f_phone'); DB.cart.city = g('f_city');
  DB.cart.addr = g('f_addr'); DB.cart.notes = g('f_notes');
}
async function placeOrder() {
  if (UI.busy) return;
  if (!DB.live) { const bx = $('#cerr'); if (bx) bx.textContent = 'الطلب أونلاين قريبًا.'; return; }
  saveForm();
  const c = DB.cart;
  const err = [];
  if ((c.name || '').trim().length < 3) err.push(t('name') + ': ' + t('required'));
  if (!/^01[0-9]{9}$/.test((c.phone || '').trim())) err.push(t('badPhone'));
  if (!c.gov) err.push(t('gov') + ': ' + t('required'));
  if ((c.addr || '').trim().length < 8) err.push(t('address') + ': ' + t('required'));
  if (!c.items.length) err.push(t('emptyCart'));
  const box = $('#cerr');
  if (err.length) { if (box) box.innerHTML = err.map(e => '• ' + esc(e)).join('<br>'); return; }
  for (const i of c.items) {
    const p = DB.products.find(x => x.id === i.pid); const v = p && p.variants.find(x => x.ml === i.ml);
    if (!v || v.stock < i.qty) { if (box) box.textContent = isAr() ? 'الكمية غير متاحة: ' + (p ? pname(p) : '') : 'Not enough stock'; return; }
  }
  const sub = cartSubtotal(); const disc = cartDiscount(sub); const bdl = cartBundleDiscount(); const after = sub - disc - bdl;
  const ship = shipFeeFor(c.gov, after);
  const order = {
    id: 'o' + uid(), no: '', ts: Date.now(),
    customer: { name: c.name.trim(), phone: c.phone.trim(), gov: c.gov, city: c.city || '', address: c.addr.trim(), notes: c.notes || '' },
    items: c.items.map(i => { const p = DB.products.find(x => x.id === i.pid); const v = p.variants.find(x => x.ml === i.ml); return { pid: i.pid, ml: i.ml, qty: i.qty, price: v.price, name: p.ar }; }),
    subtotal: sub, discount: disc, bundle: bdl, coupon: c.coupon || null, ship, total: after + ship, pay: c.pay || 'cod', status: 'new',
    history: [{ status: 'new', ts: Date.now() }]
  };
  if (DB.live && typeof cloudSendOrder === 'function') {
    UI.busy = true;
    const btn = document.querySelector('button[onclick="placeOrder()"]'); if (btn) btn.disabled = true;
    DB.counter += 1; order.no = String(DB.counter);
    const res = (typeof authUser === 'function' && authUser()) ? await cloudSendOrder(order) : await cloudSendOrderGuest(order);
    UI.busy = false; if (btn) btn.disabled = false;
    if (!res.ok) {
      DB.counter -= 1;
      const m = res.network ? 'تعذّر إرسال الطلب. تأكد من الإنترنت وجرّب مرة أخرى.' : (CLOUD_ERR[res.error] || 'تعذّر إتمام الطلب. جرّب مرة أخرى.');
      const bx = $('#cerr'); if (bx) bx.textContent = m;
      if (res.error === 'NOT_AVAILABLE' || res.error === 'OUT_OF_STOCK') cloudSync();
      return;
    }
    if (res.order_no) order.no = String(res.order_no);
    if (res.total != null) { order.total = Number(res.total); order.subtotal = Number(res.subtotal); order.ship = Number(res.shipping); order.discount = Number(res.discount) || 0; order.coupon = res.coupon || order.coupon; }
    if (res.bundle_discount != null) order.bundle = Number(res.bundle_discount) || 0;
    order.synced = true;
  } else {
    DB.counter += 1; order.no = String(DB.counter);
  }
  order.items.forEach(i => { const p = DB.products.find(x => x.id === i.pid); const v = p.variants.find(x => x.ml === i.ml); v.stock = Math.max(0, v.stock - i.qty); });
  DB.orders.unshift(order);
  DB.cart = { items: [], coupon: null, name: c.name, phone: c.phone, gov: c.gov, city: c.city, addr: c.addr, pay: c.pay };
  save(); UI._justOrdered = true; go('#/done/' + order.id);
}

function viewDone(id) {
  const o = DB.orders.find(x => x.id === id);
  if (!o) return '<div class="empty">الطلب غير موجود</div>';
  const waText = encodeURIComponent(`${isAr() ? 'أكد طلبي' : 'Confirm order'} #${o.no} — ${o.total} ${cur()}`);
  return `
  <div class="two-col" style="grid-template-columns:1fr;max-width:760px">
    <div class="panel">
      <div class="ph"><b>${t('doneTitle')}</b><span class="st ${o.status}">${t('st' + cap(o.status))}</span></div>
      <div class="pb">
        <div class="okbox">${t('doneSub', { no: o.no })}</div>
        ${DB.live ? `<div id="lst" class="lst" data-no="${esc(o.no)}" data-phone="${esc(o.customer.phone)}"></div>` : ''}
        ${policyBox()}
        <div class="li"><span>${t('orderNo')}</span><b style="color:var(--gold2)">#${o.no}</b></div>
        <div class="li"><span>${t('name')}</span><span>${esc(o.customer.name)} · ${esc(o.customer.phone)}</span></div>
        <div class="li"><span>${t('address')}</span><span>${esc(o.customer.gov)} — ${esc(o.customer.address)}</span></div>
        <div class="li"><span>${t('payMethod')}</span><span>${payLabel(o.pay)}</span></div>
        <div class="li"><span>${t('items')}</span><span>${o.items.map(i => `${esc(i.name)} ${i.ml}ml × ${i.qty}`).join('<br>')}</span></div>
        <div class="li total"><span>${t('total')}</span><span>${nf(o.total)} ${cur()}</span></div>
        <div class="row2" style="margin-top:14px">
          <a class="btn" style="flex:1" target="_blank" href="https://wa.me/${DB.settings.wa}?text=${waText}">${t('waConfirm')}</a>
          <button class="btn ghost" onclick="printInvoice('${o.id}')">${t('print')}</button>
        </div>
      </div>
    </div>
  </div>`;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function payLabel(p) {
  return { cod: t('payCod'), vodafone: t('payWallet'), instapay: 'InstaPay', bank: t('payBank') }[p] || p;
}

function viewTrack() {
  if (DB.live) return viewTrackLive();
  return viewTrackLocal();
}
function viewTrackLocal() {
  const phone = DB.cart.trackPhone || '';
  const orders = phone ? DB.orders.filter(o => o.customer.phone === phone) : [];
  return `
  <div class="wrap" style="max-width:820px;padding-top:26px">
    <div class="panel">
      <div class="ph"><b>${t('trackTitle')}</b><span class="hint">${t('trackSub')}</span></div>
      <div class="pb">
        <div class="row2"><input id="trk" inputmode="numeric" placeholder="01xxxxxxxxx" value="${esc(phone)}"><button class="btn sm" onclick="DB.cart.trackPhone=($('#trk').value||'').trim();save();render()">${t('track')}</button></div>
        ${phone ? (orders.length ? orders.map(o => `
          <div class="line" style="align-items:flex-start">
            <div class="meta"><b>#${o.no} · ${nf(o.total)} ${cur()}</b>
              <small>${dateAr(o.ts)} · ${payLabel(o.pay)}</small>
              <div class="hint">${o.items.map(i => esc(i.name) + ' ' + i.ml + 'ml × ' + i.qty).join(' · ')}</div></div>
            <span class="st ${o.status}">${t('st' + cap(o.status))}</span>
          </div>`).join('') : `<div class="empty">${t('noOrders')}</div>`) : ''}
      </div>
    </div>
  </div>`;
}

function printInvoice() { window.print(); }


/* Hero: pump bottle with spray animation, and the product ticker right under it */
function heroBottle() {
  const c = '#4a2d12', k = c.slice(1);
  const svg = bottle(c, 150, 250).replace(/<svg width="150" height="250"/, '<svg class="hsvg" style="overflow:visible"')
    .replace(/(<rect x="63" y="26" width="24" height="16"[^>]*\/>)/, '<g class="pump">$1</g>');
  return `<div class="hcol" style="position:relative"><button type="button" class="snd" onclick="sndToggle(this)" aria-label="${isAr() ? 'الصوت' : 'Sound'}">${sndIcon()}</button><div class="hb" onclick="heroSpray()" role="img" aria-label="${isAr() ? 'زجاجة موصلي' : 'MOSULI bottle'}">${svg}<canvas class="mist"></canvas></div>${tickerHTML()}</div>`;
}

function tickerHTML() {
  const all = DB.products.filter(p => p.active && !p.hid);
  if (!all.length) return '';
  const want = Math.min(24, all.length), step = all.length / want;
  const pick = Array.from({ length: want }, (_, i) => all[Math.floor(i * step)]);
  const item = p => `<a class="mqi" href="#/p/${esc(p.id)}"><span class="mqimg">${pimg(p, 96, 140).replace('loading="lazy"', 'loading="eager"')}</span><span class="mqt"><b>${esc(pname(p))}</b></span></a>`;
  const one = pick.map(item).join('');
  return `<div class="mq" dir="ltr" aria-label="${isAr() ? 'عطورنا' : 'Our perfumes'}"><div class="mqtrack" style="--mqd:${Math.max(40, want * 3.2)}s">${one}<span class="mqdup" aria-hidden="true">${one}</span></div></div>`;
}

/* Spray sound: synthesized filtered noise burst (no samples). Starts after the first user gesture. */
let _ac = null;
function sndOn() { try { return localStorage.getItem('mosuli_snd') !== '0'; } catch (e) { return true; } }
function sndIcon() { return sndOn() ? '\u{1F50A}' : '\u{1F507}'; }
function sndToggle(b) {
  try { localStorage.setItem('mosuli_snd', sndOn() ? '0' : '1'); } catch (e) {}
  document.querySelectorAll('.snd').forEach(x => x.textContent = sndIcon());
  if (sndOn()) { sndUnlock(); setTimeout(() => sprayHiss(), 50); }
}
function sndUnlock() {
  try {
    if (!_ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; _ac = new C(); }
    if (_ac.state === 'suspended') _ac.resume();
  } catch (e) {}
}
function sprayHiss() {
  if (!sndOn() || !_ac || _ac.state !== 'running') return;
  try {
    const t = _ac.currentTime + 0.14, dur = 0.75, sr = _ac.sampleRate;
    const buf = _ac.createBuffer(1, Math.ceil(sr * dur), sr), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = _ac.createBufferSource(); src.buffer = buf;
    const hp = _ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    const bp = _ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(7000, t); bp.frequency.exponentialRampToValueAtTime(4500, t + dur); bp.Q.value = 0.6;
    const gn = _ac.createGain();
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
    gn.gain.setValueAtTime(0.16, t + 0.3); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(hp); hp.connect(bp); bp.connect(gn); gn.connect(_ac.destination);
    src.start(t); src.stop(t + dur);
  } catch (e) {}
}
(function () {
  let done = false;
  const first = () => {
    if (done) return; done = true;
    ['pointerdown', 'touchstart', 'click', 'keydown', 'wheel'].forEach(e => removeEventListener(e, first, true));
    removeEventListener('scroll', first, true);
    sndUnlock();
    const hb = document.querySelector('.hb');
    if (hb && hb._busy && sndOn()) sprayHiss();
    else if (hb && sndOn()) { const r = hb.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && !(hb.contains(event && event.target))) setTimeout(() => heroSpray(), 120); }
  };
  ['pointerdown', 'touchstart', 'click', 'keydown', 'wheel'].forEach(e => addEventListener(e, first, { capture: true, passive: true }));
  addEventListener('scroll', first, { capture: true, passive: true });
})();

function sndPlay(fn) {
  if (!sndOn()) return; sndUnlock(); if (!_ac) return;
  if (_ac.state === 'running') { try { fn(_ac, _ac.currentTime + 0.02); } catch (e) { } }
  else _ac.resume().then(() => { try { fn(_ac, _ac.currentTime + 0.02); } catch (e) { } }).catch(() => { });
}
function _tone(a, t, f, g, dur, type, f2) {
  const o = a.createOscillator(), n = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.5);
  n.gain.setValueAtTime(0.0001, t); n.gain.exponentialRampToValueAtTime(g, t + 0.006); n.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(n); n.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
/* soft wind chime (pentatonic bells) + one water droplet, about 1.3 s */
function chimeSound() {
  sndPlay((a, t) => {
    [1318.5, 1568, 1975.5, 2349.3].forEach((f, i) => { const tt = t + i * 0.085; _tone(a, tt, f, 0.05, 1.0); _tone(a, tt, f * 2.76, 0.012, 0.35); });
    _tone(a, t + 0.5, 520, 0.09, 0.14, 'sine', 1500);
    _tone(a, t + 0.66, 700, 0.03, 0.12, 'sine', 1900);
  });
}
/* cha-ching: two bright register bells then a scatter of coins, about 1.3 s */
function chaChingSound() {
  sndPlay((a, t) => {
    [[2093, 0], [2637, 0.13]].forEach(([f, d]) => { _tone(a, t + d, f, 0.07, 0.7); _tone(a, t + d, f * 2.76, 0.03, 0.3); _tone(a, t + d, f * 5.4, 0.012, 0.15); });
    [0.3, 0.37, 0.43, 0.52, 0.58, 0.69, 0.77, 0.9].forEach((d, i) => { const f = 3200 + ((i * 7919) % 2600); _tone(a, t + d, f, 0.035, 0.11, 'triangle'); _tone(a, t + d, f * 1.51, 0.02, 0.08); });
  });
}
let _snHash = '';
function pageSounds() {
  const h = location.hash;
  if (h === _snHash) return; _snHash = h;
  if (/^#\/p\//.test(h)) chimeSound();
  else if (/^#\/done\//.test(h) && UI._justOrdered) { UI._justOrdered = false; chaChingSound(); setTimeout(() => { try { if (window.MosuliAndroid && MosuliAndroid.playReceivedSound) MosuliAndroid.playReceivedSound(); else if (!window.MosuliAndroid && webConfirmOn() && sndOn() && window.MosuliSnd) { MosuliSnd.kind('order_confirmed'); MosuliSnd.notify('موصلي', 'استلمنا طلبك!'); } } catch (e) { } }, 1500); }
}

let _mistRun = 0;
function heroSpray() {
  const hb = document.querySelector('.hb'); if (!hb) return;
  const cv = hb.querySelector('canvas.mist'), pump = hb.querySelector('.pump'), svg = hb.querySelector('.hsvg');
  if (!cv || !svg || hb._busy) return; hb._busy = true;
  pump.classList.remove('press'); void pump.getBoundingClientRect(); pump.classList.add('press'); sndUnlock(); sprayHiss();
  const r = svg.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.round(r.width * 3), H = Math.round(r.height * 0.9);
  const ox = r.width * 2 - 0, oy = r.height * 0.08;
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  cv.style.left = (-r.width * 2) + 'px'; cv.style.top = (-r.height * 0.05) + 'px';
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const sx = r.width * 2 + (63 / 150) * r.width, sy = r.height * 0.05 + (31 / 250) * r.height;
  const ps = [], T0 = performance.now() + 140, N = 520, S = r.width / 250;
  for (let i = 0; i < N; i++) {
    const a = Math.PI + (Math.random() - 0.5) * 0.7 - 0.12;
    ps.push({ t: T0 + Math.random() * 520, a, v: (80 + Math.random() * 170) * S, sz: (0.8 + Math.random() * 1.4) * S, gr: (6 + Math.random() * 20) * S, life: 800 + Math.random() * 900, hue: Math.random() });
  }
  const run = ++_mistRun;
  function frame(now) {
    if (run !== _mistRun || !cv.isConnected) { hb._busy = false; return; }
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; let alive = 0;
    for (const p of ps) {
      const age = now - p.t; if (age < 0) { alive++; continue; } if (age > p.life) continue; alive++;
      const u = age / p.life, e = 1 - Math.pow(1 - u, 2.2), d = p.v * e * 0.9;
      const x = sx + Math.cos(p.a) * d, y = sy + Math.sin(p.a) * d + 22 * S * u * u - 6 * S * Math.sin(u * 3.1);
      const rad = p.sz + p.gr * e, al = (1 - u) * (1 - u) * 0.42;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const col = p.hue > 0.55 ? '238,200,105' : (p.hue > 0.2 ? '246,222,150' : '255,240,200');
      gr.addColorStop(0, `rgba(${col},${al})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.fill();
    }
    if (alive) requestAnimationFrame(frame); else { g.clearRect(0, 0, W, H); hb._busy = false; }
  }
  requestAnimationFrame(frame);
}
function heroInit() {
  const hb = document.querySelector('.hb'); if (!hb) return;
  const mq = document.querySelector('.mq');
  if (mq && !mq._b) {
    mq._b = 1;
    const pause = on => mq.classList.toggle('paused', on);
    mq.addEventListener('touchstart', () => pause(true), { passive: true });
    ['touchend', 'touchcancel'].forEach(ev => mq.addEventListener(ev, () => setTimeout(() => pause(false), 1200), { passive: true }));
  }
  if (!UI._sprayed) { UI._sprayed = true; setTimeout(heroSpray, 900); }
}


/* ---- live order status / cancel (Supabase RPC) ---- */
const ST_AR = { New: 'تم استلام الطلب', Confirmed: 'مؤكد', Preparing: 'قيد التجهيز', Shipped: 'تم الشحن', Delivered: 'تم التسليم', Cancelled: 'ملغي', Returned: 'تم الاسترجاع' };
const ST_EN = { Confirmed: 'Confirmed', Preparing: 'Preparing', Shipped: 'Shipped', Delivered: 'Delivered', Cancelled: 'Cancelled', Returned: 'Returned' };
const ST_STEPS = ['Confirmed', 'Preparing', 'Shipped', 'Delivered'];
const stLabel = x => (isAr() ? ST_AR : ST_EN)[x] || x;
function orderStateHTML(r, no, phone) {
  if (!r) return '';
  if (r.loading) return `<div class="hint">${isAr() ? 'جاري التحقق من حالة الطلب...' : 'Checking order status...'}</div>`;
  if (r.network) return `<div class="hint">${isAr() ? 'تعذّر تحميل حالة الطلب. جرّب مرة أخرى بعد قليل.' : 'Could not load the order status. Try again shortly.'}</div>`;
  if (!r.ok) return `<div class="empty">${isAr() ? 'مفيش طلب بالرقم ده. اتأكد من رقم الطلب ورقم الموبايل.' : 'No order found. Check the order number and phone.'}</div>`;
  const st = r.status, idx = ST_STEPS.indexOf(st), dead = st === 'Cancelled' || st === 'Returned';
  const steps = dead ? '' : `<div class="steps">${ST_STEPS.map((x, i) => `<span class="${i <= idx ? 'on' : ''}">${stLabel(x)}</span>`).join('')}</div>`;
  let extra = '';
  if (r.cancellable) extra = `<button class="btn ghost" id="cbtn" onclick="cancelOrderLive('${esc(no)}','${esc(phone)}')">${isAr() ? 'إلغاء الطلب' : 'Cancel order'}</button><div class="hint" style="margin-top:6px">${isAr() ? 'تقدر تلغي الطلب طالما لسه مااتشحنش.' : 'You can cancel until the order ships.'}</div>`;
  else if (st === 'Shipped') extra = `<div class="hint">${isAr() ? 'الطلب اتشحن ومينفعش يتلغي، تقدر ترجعه بعد الاستلام.' : 'The order has shipped and cannot be cancelled. You can return it after delivery.'} <a href="#/returns" style="color:var(--gold2)">${isAr() ? 'سياسة الاسترجاع' : 'Returns policy'}</a></div>`;
  else if (st === 'Delivered') extra = `<div class="hint">${isAr() ? 'لو عايز ترجّع الطلب، ادخل على حسابك وابعت طلب إرجاع خلال ١٤ يوم من الاستلام.' : 'To return the order, open your account and send a return request within 14 days of delivery.'} <a href="#/account" style="color:var(--gold2)">${isAr() ? 'حسابي' : 'My account'}</a> · <a href="#/returns" style="color:var(--gold2)">${isAr() ? 'سياسة الاسترجاع' : 'Returns policy'}</a></div>`;
  else if (st === 'Cancelled') extra = `<div class="hint">${isAr() ? 'تم إلغاء الطلب.' : 'This order was cancelled.'}</div>`;
  const inv = r.inv ? `<div class="li"><span>${isAr() ? 'كود الفاتورة' : 'Invoice code'}</span><span dir="ltr" style="letter-spacing:1px">${esc(r.inv)}</span></div>` : '';
  return `<div class="stbox">${inv}<div class="li"><span>${t('status')}</span><span class="st ${String(st).toLowerCase()}">${stLabel(st)}</span></div>${steps}${extra}<div id="cmsg" class="cmsg"></div></div>`;
}
async function fetchOrderLive(no, phone) {
  const r = await cloudRpc('get_store_order', { order_no: String(no), phone: String(phone) });
  if (r && r.ok) { try { const v = await cloudRpc('store_invoice_code', { order_no: String(no), phone: String(phone) }); const c = v && v.ok !== false && (v.code || v.invoice_code); if (c) r.inv = String(c); } catch (e) { } }
  return r;
}
async function lstInit() {
  const el = document.getElementById('lst'); if (!el || el._done) return; el._done = 1;
  el.innerHTML = orderStateHTML({ loading: 1 });
  const r = await fetchOrderLive(el.dataset.no, el.dataset.phone);
  if (el.isConnected) el.innerHTML = orderStateHTML(r, el.dataset.no, el.dataset.phone);
}
async function cancelOrderLive(no, phone) {
  if (!confirm(isAr() ? 'متأكد إنك عايز تلغي الطلب؟' : 'Cancel this order?')) return;
  const b = document.getElementById('cbtn'); if (b) b.disabled = true;
  const r = await cloudRpc('cancel_store_order', { order_no: String(no), phone: String(phone) });
  const box = document.getElementById('cmsg');
  if (r.ok) { const o = DB.orders.find(x => String(x.no) === String(no)); if (o) { o.status = 'cancelled'; save(); } await refreshStatus(no, phone); const m = document.getElementById('cmsg'); if (m) m.textContent = isAr() ? 'تم إلغاء الطلب.' : 'Order cancelled.'; return; }
  if (r.error === 'NOT_CANCELLABLE') { await refreshStatus(no, phone); const m = document.getElementById('cmsg'); if (m) m.textContent = isAr() ? 'الطلب اتشحن ومينفعش يتلغي، تقدر ترجعه بعد الاستلام' : 'The order has shipped and cannot be cancelled. You can return it after delivery.'; return; }
  if (box) box.textContent = r.error === 'NOT_FOUND' ? (isAr() ? 'مفيش طلب بالرقم ده.' : 'Order not found.') : (isAr() ? 'تعذّر الإلغاء. جرّب مرة أخرى.' : 'Could not cancel. Try again.');
  if (b) b.disabled = false;
}
async function refreshStatus(no, phone) {
  const host = document.getElementById('lst') || document.getElementById('trkres'); if (!host) return;
  host.innerHTML = orderStateHTML(await fetchOrderLive(no, phone), no, phone);
}
function viewTrackLive() {
  const last = DB.orders[0];
  const no = UI.trkNo != null ? UI.trkNo : (last ? last.no : ''), ph = UI.trkPh != null ? UI.trkPh : (last ? last.customer.phone : '');
  return `
  <div class="wrap" style="max-width:820px;padding-top:26px">
    <div class="panel">
      <div class="ph"><b>${t('trackTitle')}</b><span class="hint">${isAr() ? 'اكتب رقم الطلب ورقم الموبايل اللي طلبت بيه' : 'Enter your order number and the phone you ordered with'}</span></div>
      <div class="pb">
        <div class="row2"><input id="trkno" inputmode="numeric" placeholder="${isAr() ? 'رقم الطلب' : 'Order no.'}" value="${esc(no)}"><input id="trkph" inputmode="numeric" placeholder="01xxxxxxxxx" value="${esc(ph)}"></div>
        <div style="margin-top:10px"><button class="btn sm" onclick="trackLive()">${isAr() ? 'اعرض حالة الطلب' : 'Show status'}</button></div>
        <div id="trkres" style="margin-top:14px"></div>
      </div>
    </div>
  </div>`;
}
async function trackLive() {
  const no = ($('#trkno').value || '').trim().replace(/^#/, ''), ph = ($('#trkph').value || '').trim();
  UI.trkNo = no; UI.trkPh = ph;
  const host = $('#trkres'); if (!no || !ph) { host.innerHTML = `<div class="hint">${isAr() ? 'اكتب رقم الطلب ورقم الموبايل.' : 'Enter both fields.'}</div>`; return; }
  host.innerHTML = orderStateHTML({ loading: 1 });
  host.innerHTML = orderStateHTML(await fetchOrderLive(no, ph), no, ph);
}


/* ---- customer accounts (email + password + email code) ----
   RPC names and argument names are kept in AUTH_RPC / the api object so they match the backend contract in one place. */
const AUTH_ERR = {
  BAD_NAME: 'اكتب اسمك بالكامل.', BAD_EMAIL: 'الإيميل غير صحيح.', BAD_PHONE: 'رقم الموبايل غير صحيح. اكتب رقمًا من 11 رقمًا يبدأ بـ 01.',
  WEAK_PASSWORD: 'كلمة السر ضعيفة. استخدم 6 أحرف على الأقل.', EMAIL_EXISTS: 'الإيميل ده مسجّل قبل كده. سجّل دخول أو استخدم "نسيت كلمة السر".',
  PHONE_EXISTS: 'رقم الموبايل ده مسجّل قبل كده. سجّل دخول.', ALREADY_REGISTERED: 'الحساب ده مسجّل قبل كده. سجّل دخول.',
  BAD_LOGIN: 'الإيميل أو الموبايل أو كلمة السر غير صحيحة.', BAD_CODE: 'الكود غير صحيح.',
  CODE_EXPIRED: 'الكود انتهت صلاحيته. اطلب كود جديد.', TOO_MANY_ATTEMPTS: 'جرّبت كود غلط كتير. اطلب كود جديد.',
  TOO_MANY: 'محاولات كتير. جرّب بعد شوية.', EMAIL_NOT_CONFIGURED: 'إرسال الكود مش شغال دلوقتي. جرّب بعد شوية أو كلمنا على واتساب.', NOT_LOGGED_IN: 'سجّل دخول الأول.'
};
const authErr = r => r && r.network ? 'تعذّر الاتصال. تأكد من الإنترنت وجرّب مرة أخرى.' : (AUTH_ERR[r && r.error] || 'حصل خطأ. جرّب مرة أخرى.');
const AUTH_KEY = 'mosuli_auth';
function authGet() { try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (e) { return null; } }
function authSet(a) { try { if (a) localStorage.setItem(AUTH_KEY, JSON.stringify(a)); else localStorage.removeItem(AUTH_KEY); } catch (e) { } if (a && a.token) pushBindNow(a.token); }
function pushBindNow(t) { try { if (window.MosuliAndroid && MosuliAndroid.pushBind) MosuliAndroid.pushBind(t); } catch (e) { } }
setTimeout(() => { const a = authGet(); if (a && a.token) pushBindNow(a.token); }, 1500);
const authUser = () => { const a = authGet(); return a && a.token ? a : null; };
const authApi = {
  register: a => cloudRpc('account_register_start', { name: a.name, email: a.email, phone: a.phone, password: a.password }),
  verify: a => cloudRpc('account_register_verify', { email: a.email, code: a.code }),
  login: a => cloudRpc('account_login', { identifier: a.identifier, password: a.password }),
  forgot: a => cloudRpc('account_reset_start', { email: a.email }),
  reset: a => cloudRpc('account_reset_verify', { email: a.email, code: a.code, new_password: a.password }),
  me: t => cloudRpc('account_me', { token: t }),
  logout: t => cloudRpc('account_logout', { token: t }),
  orders: t => cloudRpc('account_orders', { token: t }),
  cancel: (t, no) => cloudRpc('account_cancel_order', { token: t, order_no: String(no) })
};
const authFromRes = r => ({ token: r.token, user: { name: r.name, email: r.email, phone: r.phone } });
async function authCheck() {
  const a = authUser(); if (!a || !DB.live || !window.cloudRpc) return;
  const r = await authApi.me(a.token);
  if (r && r.error === 'NOT_LOGGED_IN') { authSet(null); render(); }
  else if (r && r.ok) authSet({ token: a.token, user: { name: r.name, email: r.email, phone: r.phone } });
}
const A = { step: '', email: '', busy: false };
const gv = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
const setMsg = (m, ok) => { const b = document.getElementById('amsg'); if (b) { b.className = ok ? 'okbox' : 'err'; b.textContent = m; } };
function authFrame(title, inner) {
  return `<div class="wrap" style="max-width:480px;padding-top:26px"><div class="panel"><div class="ph"><b>${title}</b></div><div class="pb">${inner}<div id="amsg" class="err" style="margin-top:10px"></div></div></div></div>`;
}
const fld = (id, label, type, ph, extra) => `<div class="field"><label>${label}</label><input id="${id}" type="${type || 'text'}" placeholder="${ph || ''}" ${extra || ''} autocomplete="${id === 'a_pass' || id === 'a_pass2' ? 'current-password' : (id === 'a_email' ? 'email' : 'off')}"></div>`;
function viewLogin() {
  if (authUser()) return viewAccount();
  return authFrame('تسجيل الدخول',
    `${fld('a_email', 'الإيميل أو رقم الموبايل', 'text', 'name@example.com', 'dir="ltr"')}${fld('a_pass', 'كلمة السر', 'password', '', 'dir="ltr"')}
     <button class="btn wide" onclick="doLogin()">دخول</button>${bioBtnHTML()}
     <div style="display:flex;justify-content:space-between;margin-top:14px;font-size:13px"><a href="#/register" style="color:var(--gold2)">إنشاء حساب جديد</a><a href="#/forgot" style="color:var(--gold2)">نسيت كلمة السر؟</a></div>`);
}
function viewRegister() {
  if (authUser()) return viewAccount();
  if (A.step === 'code') return authFrame('تفعيل الإيميل',
    `<p class="hint">بعتنالك كود من 6 أرقام على <b dir="ltr">${esc(A.email)}</b>. اكتبه هنا.</p>${fld('a_code', 'كود التفعيل', 'text', '', 'inputmode="numeric" dir="ltr"')}
     <button class="btn wide" onclick="doVerify()">تفعيل الحساب</button>${codeHelpHTML('reg')}`);
  return authFrame('إنشاء حساب',
    `${fld('a_name', 'الاسم', 'text', 'الاسم بالكامل')}${fld('a_email', 'الإيميل', 'email', 'name@example.com', 'dir="ltr"')}${fld('a_phone', 'رقم الموبايل', 'text', '01xxxxxxxxx', 'inputmode="numeric" dir="ltr"')}${fld('a_pass', 'كلمة السر (6 أحرف على الأقل)', 'password', '', 'dir="ltr"')}
     <button class="btn wide" onclick="doRegister()">إنشاء الحساب</button>
     <div style="margin-top:14px;font-size:13px">عندك حساب؟ <a href="#/login" style="color:var(--gold2)">سجّل دخول</a></div>`);
}
function viewForgot() {
  if (A.step === 'reset') return authFrame('كلمة سر جديدة',
    `<p class="hint">بعتنالك كود على <b dir="ltr">${esc(A.email)}</b>.</p>${fld('a_code', 'الكود', 'text', '', 'inputmode="numeric" dir="ltr"')}${fld('a_pass', 'كلمة السر الجديدة', 'password', '', 'dir="ltr"')}
     <button class="btn wide" onclick="doReset()">حفظ كلمة السر</button>${codeHelpHTML('reset')}`);
  return authFrame('نسيت كلمة السر',
    `<p class="hint">اكتب إيميلك وهنبعتلك كود.</p>${fld('a_email', 'الإيميل', 'email', 'name@example.com', 'dir="ltr"')}<button class="btn wide" onclick="doForgot()">إرسال الكود</button>`);
}
function viewOrders() {
  const a = authUser(); if (!a) { UI._next = '#/orders'; return viewLogin(); }
  return `<div class="wrap" style="max-width:820px;padding-top:26px">
    ${UI._retDone ? `<div class="okbox" style="margin-top:16px">تم إرسال طلب الإرجاع للطلب #${esc(UI._retDone)}. ${UI._retAmt ? ' قيمة الاسترداد: <b>' + nf(UI._retAmt) + ' ' + cur() + '</b>.' + (UI._retShip === 20 ? ' تم خصم ٢٠ ج.م رسوم الشحن لأن الطلب كان بشحن مجاني.' : ' الشحن لا يُسترد.') : ''} هنراجع حالة المنتج وبعدها نرسل المبلغ عن طريق فودافون كاش أو إنستاباي.${retDlTxt()}</div>` : ''}
    <div class="panel" style="margin-top:16px"><div class="ph"><b>الطلبات</b><a class="btn sm ghost" href="#/track">تتبع طلب برقمه</a></div><div class="pb" id="aord"><div class="hint">جاري التحميل...</div></div></div></div>`;
}
function viewAccount() {
  const a = authUser(); if (!a) return viewLogin();
  const u = a.user || {};
  return `<div class="wrap" style="max-width:820px;padding-top:26px">
    <div class="panel"><div class="ph"><b>حسابي</b><button class="btn sm ghost" onclick="doLogout()">تسجيل خروج</button></div>
    <div class="pb"><div class="field"><label>الاسم</label><input id="pf_name" value="${esc(u.name || '')}" autocomplete="off"></div><div class="field"><label>الموبايل</label><input id="pf_phone" dir="ltr" inputmode="numeric" value="${esc(u.phone || '')}" autocomplete="off"></div><div class="li"><span>الإيميل (للدخول، مينفعش يتغيّر)</span><span dir="ltr">${esc(u.email || '')}</span></div><div id="pf_msg" class="hint" style="margin:8px 0"></div><button class="btn sm" onclick="profSave()">حفظ التعديلات</button>
    <div style="margin-top:14px"><a class="btn sm" href="#/track">تتبع طلب برقمه</a></div>${bioAcctHTML()}${vipBoxHTML()}${toneHTML()}</div></div>
</div>`;
}
const nextAfterLogin = () => { const n = UI._next || '#/'; UI._next = null; go(n); };
async function doLogin() {
  const identifier = gv('a_email'), password = document.getElementById('a_pass').value;
  if (!identifier || !password) return setMsg('اكتب الإيميل أو الموبايل وكلمة السر.');
  const r = await authApi.login({ identifier, password });
  if (r && r.ok && r.token) {
    authSet(authFromRes(r));
    if (bioAvail() && !bioIsOn()) { bioOffer(identifier, password); return; }
    nextAfterLogin(); return;
  }
  setMsg(authErr(r));
}
/* Fingerprint (Android app only: window.MosuliAndroid bridge) */
const bioAvail = () => { try { return !!(window.MosuliAndroid && MosuliAndroid.bioAvailable && MosuliAndroid.bioAvailable()); } catch (e) { return false; } };
const bioIsOn = () => { try { return !!MosuliAndroid.bioEnabled(); } catch (e) { return false; } };
const bioBtnHTML = () => bioAvail() ? `<button type="button" class="btn wide ghost" style="margin-top:10px" onclick="bioTap()">🔒 الدخول بالبصمة</button>` : '';
function bioTap() {
  if (!bioIsOn()) return setMsg('سجّل دخولك مرة بالإيميل والباسورد، وبعدها فعّل البصمة');
  try { MosuliAndroid.bioLogin(); } catch (e) { }
}
function bioDisableUI() { try { MosuliAndroid.bioDisable(); } catch (e) { } toast('تم إيقاف الدخول بالبصمة'); render(); }
const bioAcctHTML = () => !bioAvail() ? '' : (bioIsOn()
  ? `<div class="li" style="margin-top:12px"><span>🔒 الدخول بالبصمة مفعّل</span><a href="javascript:void 0" onclick="bioDisableUI()" style="color:var(--gold2)">إيقاف</a></div>`
  : `<div class="hint" style="margin-top:12px">🔒 لتفعيل الدخول بالبصمة: سجّل خروج، ثم ادخل بالإيميل وكلمة السر وفعّل البصمة.</div>`);
function bioOffer(u, p) {
  UI._bio = JSON.stringify({ u, p });
  const d = document.createElement('div'); d.id = 'bioask'; d.setAttribute('dir', 'rtl');
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:20px';
  d.innerHTML = '<div style="background:#14110c;border:1px solid rgba(212,175,90,.5);border-radius:14px;padding:22px;max-width:340px;width:100%;text-align:center;color:#fff"><div style="font-size:34px">🔒</div><b style="display:block;margin:8px 0">تفعيل الدخول بالبصمة</b><p class="hint" style="margin:0 0 16px">تدخل حسابك المرة الجاية ببصمتك بدون ما تكتب كلمة السر.</p><button class="btn wide" id="bioyes">تفعيل</button><button class="btn wide ghost" id="biono" style="margin-top:8px">لاحقًا</button></div>';
  document.body.appendChild(d);
  const close = () => { d.remove(); UI._bioNext = null; nextAfterLogin(); };
  document.getElementById('biono').onclick = close;
  document.getElementById('bioyes').onclick = () => { UI._bioClose = close; try { MosuliAndroid.bioEnable(UI._bio); } catch (e) { close(); } UI._bio = null; };
}
window.onBio = async function (r) {
  r = r || {};
  if (r.op === 'enable') { const c = UI._bioClose; UI._bioClose = null; if (c) c(); if (!r.ok && r.err && r.err !== 'CANCEL') toast('تعذّر تفعيل البصمة'); else if (r.ok) toast('تم تفعيل الدخول بالبصمة'); return; }
  if (r.op === 'login') {
    if (!r.ok) { if (r.err && r.err !== 'CANCEL') setMsg('تعذّر الدخول بالبصمة. ادخل بكلمة السر.'); return; }
    let c; try { c = JSON.parse(r.value); } catch (e) { return; }
    const x = await authApi.login({ identifier: c.u, password: c.p });
    if (x && x.ok && x.token) { authSet(authFromRes(x)); nextAfterLogin(); return; }
    if (x && x.error === 'BAD_LOGIN') { try { MosuliAndroid.bioDisable(); } catch (e) { } setMsg('كلمة السر اتغيّرت. ادخل بكلمة السر وفعّل البصمة من جديد.'); render(); return; }
    setMsg(authErr(x));
  }
};
async function doRegister() {
  const a = { name: gv('a_name'), email: gv('a_email'), phone: gv('a_phone'), password: document.getElementById('a_pass').value };
  if (a.name.length < 2) return setMsg(AUTH_ERR.BAD_NAME);
  if (!/^\S+@\S+\.\S+$/.test(a.email)) return setMsg(AUTH_ERR.BAD_EMAIL);
  if (!/^01[0-9]{9}$/.test(a.phone)) return setMsg(AUTH_ERR.BAD_PHONE);
  if (a.password.length < 6) return setMsg(AUTH_ERR.WEAK_PASSWORD);
  const r = await authApi.register(a);
  if (r && r.ok) { A.step = 'code'; A.email = a.email; A.pending = a; A.sentAt = Date.now(); render(); return; }
  setMsg(authErr(r));
}
async function doVerify() {
  const code = gv('a_code'); if (!code) return setMsg(AUTH_ERR.BAD_CODE);
  const r = await authApi.verify({ email: A.email, code });
  if (r && r.ok && r.token) { authSet(authFromRes(r)); A.step = ''; A.pending = null; nextAfterLogin(); return; }
  setMsg(authErr(r));
}
const RESEND_WAIT = 60;
function codeHelpHTML(kind) {
  const wa = `https://wa.me/${DB.settings.wa}?text=${encodeURIComponent('مرحبًا، لم يصلني كود التفعيل على الإيميل ' + (A.email || ''))}`;
  setTimeout(rcTick, 50);
  return `<div class="hint" style="margin-top:14px;line-height:1.8">📧 لو الكود ما وصلش، شوف في <b>الرسائل غير المرغوب فيها (Spam / Junk)</b> أو تبويب <b>العروض (Promotions)</b>، والمرسل اسمه «موصلي».</div>
   <div style="margin-top:10px"><button type="button" class="btn sm ghost" id="rsend" onclick="doResend('${kind}')" disabled>إعادة إرسال الكود</button></div>
   <div style="margin-top:12px;font-size:13px"><a href="javascript:void 0" onclick="A.step='';A.pending=null;render()" style="color:var(--gold2)">الإيميل غلط؟ غيّره</a> · <a href="${wa}" target="_blank" rel="noopener" style="color:var(--gold2)">لسه الكود مجاش؟ كلمنا على واتساب</a></div>`;
}
let _rcT = null;
function rcTick() {
  clearInterval(_rcT);
  const upd = () => {
    const b = document.getElementById('rsend'); if (!b) { clearInterval(_rcT); return; }
    const left = Math.max(0, RESEND_WAIT - Math.floor((Date.now() - (A.sentAt || 0)) / 1000));
    b.disabled = left > 0;
    b.textContent = left > 0 ? 'إعادة الإرسال بعد ' + arDigits(left) + ' ثانية' : 'إعادة إرسال الكود';
  };
  upd(); _rcT = setInterval(upd, 1000);
}
async function doResend(kind) {
  if (A.sentAt && Date.now() - A.sentAt < RESEND_WAIT * 1000) return;
  const b = document.getElementById('rsend'); if (b) { b.disabled = true; b.textContent = 'جاري الإرسال...'; }
  let r;
  if (kind === 'reset') r = await authApi.forgot({ email: A.email });
  else { if (!A.pending) { A.step = ''; render(); return; } r = await authApi.register(A.pending); }
  if (r && r.ok) A.sentAt = Date.now();
  setMsg(r && r.ok ? 'بعتنالك كود جديد. شوف الـ Spam كمان.' : authErr(r) + ' ممكن تكلمنا على واتساب ونساعدك.', r && r.ok);
  rcTick();
}
async function doForgot() {
  const email = gv('a_email'); if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg(AUTH_ERR.BAD_EMAIL);
  const r = await authApi.forgot({ email });
  if (r && r.ok) { A.step = 'reset'; A.email = email; A.sentAt = Date.now(); render(); return; }
  setMsg(authErr(r));
}
async function doReset() {
  const code = gv('a_code'), password = document.getElementById('a_pass').value;
  if (!code) return setMsg(AUTH_ERR.BAD_CODE); if (password.length < 6) return setMsg(AUTH_ERR.WEAK_PASSWORD);
  const r = await authApi.reset({ email: A.email, code, password });
  if (r && r.ok) { A.step = ''; go('#/login'); setTimeout(() => setMsg('تم تغيير كلمة السر. سجّل دخول بيها.', true), 50); return; }
  setMsg(authErr(r));
}
async function doLogout() { const a = authUser(); authSet(null); if (a) authApi.logout(a.token); go('#/'); }
function checkoutGate() {
  return ''; /* guests can order: account is optional */
  if (!DB.live || authUser()) return '';
  UI._next = '#/checkout';
  return `<div class="wrap" style="max-width:480px;padding-top:26px"><div class="panel"><div class="ph"><b>سجّل دخول عشان تكمل الطلب</b></div><div class="pb">
    <p class="hint">لإتمام الطلب لازم يكون عندك حساب. بياناتك بتتحفظ وتقدر تتابع طلباتك وتلغيها.</p>
    <a class="btn wide" href="#/login">تسجيل الدخول</a><div style="height:10px"></div><a class="btn wide ghost" href="#/register">إنشاء حساب جديد</a></div></div></div>`;
}

async function aordInit() {
  const el = document.getElementById('aord'); if (!el || el._done) return; el._done = 1;
  const a = authUser(); if (!a) return;
  const [r, rr] = await Promise.all([authApi.orders(a.token), cloudRpc('account_my_returns', { token: a.token })]);
  if (r && r.error === 'NOT_LOGGED_IN') { authSet(null); go('#/login'); return; }
  const RM = {}, RMA = {}; (Array.isArray(rr) ? rr : (rr && (rr.returns || rr.items)) || []).forEach(x => { const k = String(x.order_no || x.no || ''); if (k && !RM[k]) RM[k] = x; if (k) (RMA[k] = RMA[k] || []).push(x); });
  let list = r && (r.orders || r.items || (Array.isArray(r) ? r : null));
  if (!r || (!r.ok && !Array.isArray(r))) { el.innerHTML = '<div class="hint">تعذّر تحميل الطلبات.</div>'; retPanel(rr, null); return; }
  list = (list || []).slice();
  /* remember every order we have ever seen on this account so history never disappears */
  const hk = 'mosuli_hist_' + ((a.user && (a.user.email || a.user.phone)) || 'x'); let H = {}; try { H = JSON.parse(localStorage.getItem(hk) || '{}'); } catch (e) { }
  list.forEach(o => { H[String(o.order_no || o.no)] = o; });
  const seen0 = new Set(list.map(o => String(o.order_no || o.no)));
  Object.keys(H).forEach(k => { if (!seen0.has(k)) list.push(Object.assign({}, H[k], { _kept: 1 })); });
  try { localStorage.setItem(hk, JSON.stringify(H)); } catch (e) { }
  /* keep an order visible even if the orders list dropped it after its return was accepted */
  const have = new Set(list.map(o => String(o.order_no || o.no)));
  Object.keys(RM).forEach(k => { if (!have.has(k) && /^(approved|received|refunded)$/.test(RM[k].status)) list.push({ order_no: k, status: 'Returned', total: RM[k].total != null ? RM[k].total : null }); });
  retPanel(rr, list);
  if (UI._scrollOrders) { UI._scrollOrders = false; setTimeout(() => { const t = document.getElementById('aord'); if (t) { const y = t.getBoundingClientRect().top + scrollY - 90; scrollTo({ top: y, behavior: 'smooth' }); } }, 100); }
  if (!list.length) { el.innerHTML = '<div class="empty">مفيش طلبات لسه.</div>'; return; }
  el.innerHTML = list.map(o => {
    const no = o.order_no || o.no, st = o.status, tot = o.total;
    const can = !o._kept && (o.cancellable != null ? o.cancellable : (st === 'Confirmed' || st === 'Preparing'));
    const rxs = (RMA[String(no)] || []).slice().sort((p, q) => String(p.created_at || '').localeCompare(String(q.created_at || '')));
    const pend = rxs.some(x => x.status === 'pending');
    const delivered = st === 'Delivered' || st === 'تم التسليم';
    const stLab = st === 'Returned' ? 'تم الاسترجاع' : stLabel(st);
    const retChips = rxs.map(x => `<span class="st ${/^(approved|received|refunded)$/.test(x.status) ? 'returned' : 'ret' + String(x.status).toLowerCase()}">مرتجع: ${RET_AR[x.status] || esc(x.status)}</span>`).join('');
    const canRet = !o._kept && !pend && st !== 'Returned' && (o.returnable != null ? o.returnable : (delivered && !rxs.length));
    return `<div class="line" style="align-items:center;flex-wrap:wrap;gap:8px"><div class="meta"><b>#${esc(no)}${tot != null ? ' · ' + nf(Number(tot)) + ' ' + cur() : ''}</b>${o.date ? `<div class="hint">${esc(o.date)}</div>` : ''}</div><span class="st ${st === 'Returned' ? 'returned' : String(st).toLowerCase()}">${stLab}</span>${retChips}${can ? `<button class="btn sm ghost" onclick="acctCancel('${esc(no)}')">إلغاء الطلب</button>` : ''}${canRet ? `<a class="btn sm ghost" href="#/return/${esc(no)}">طلب مرتجع</a>` : ''}${orderDetail(o, rxs, st)}</div>`;
  }).join('');
}
async function acctCancel(no) {
  if (!confirm('متأكد إنك عايز تلغي الطلب؟')) return;
  const a = authUser(); if (!a) return;
  const r = await authApi.cancel(a.token, no);
  if (r && r.ok) { const el = document.getElementById('aord'); if (el) { el._done = 0; aordInit(); } return; }
  alert(r && r.error === 'NOT_CANCELLABLE' ? 'الطلب اتشحن ومينفعش يتلغي، تقدر ترجعه بعد الاستلام' : 'تعذّر الإلغاء. جرّب مرة أخرى.');
  const el = document.getElementById('aord'); if (el) { el._done = 0; aordInit(); }
}


/* ---- return request (delivered orders only) ---- */
const RET_AR = { pending: 'بانتظار المراجعة', approved: 'تم الاسترجاع', received: 'تم الاسترجاع', refunded: 'تم الاسترجاع', rejected: 'تم رفض المرتجع' };
const RET_HINT = {
  pending: 'طلب الاسترجاع بانتظار المراجعة. هنراجع حالة المنتج وبعدها نتواصل معاك.',
  approved: '', received: '', refunded: '',
  rejected: 'لأي استفسار، تواصل معنا عبر واتساب.'
};
const RET_ERR = {
  NOTHING_TO_RETURN: 'اختر منتجًا واحدًا على الأقل وحدد عدد الزجاجات. أو مفيش حاجة متبقية للإرجاع في الطلب ده.', QTY_EXCEEDS: 'العدد اللي اخترته أكبر من المتبقي للإرجاع في الطلب.', BAD_ITEMS: 'المنتجات المختارة غير صحيحة. ارجع للطلب وجرّب مرة أخرى.',
  NOT_LOGGED_IN: 'انتهت جلسة الدخول. سجّل دخول وجرّب مرة أخرى.', REASON_REQUIRED: 'اكتب سبب الاسترجاع.', ORDER_NOT_FOUND: 'الطلب غير موجود في حسابك.',
  NOT_DELIVERED: 'الاسترجاع متاح للطلبات المسلّمة فقط.', ALREADY_REQUESTED: 'عندك طلب إرجاع لسه بانتظار المراجعة لهذا الطلب. استنى لحد ما يتراجع.', TOO_MANY_PHOTOS: 'الحد الأقصى ٣ صور.',
  BAD_IMAGE: 'إحدى الصور غير صالحة. جرّب صورة JPG أو PNG أخرى.', RETURN_WINDOW_EXPIRED: 'انتهت مدة الاسترجاع (١٤ يومًا من الاستلام).',
  BAD_REFUND_METHOD: 'اختر طريقة الاسترداد: فودافون كاش أو إنستاباي.', REFUND_ACCOUNT_REQUIRED: 'اكتب رقم أو حساب الاسترداد.',
  NO_PHOTO: 'ارفع صورة واحدة على الأقل للمنتج.', PHOTO_REQUIRED: 'ارفع صورة واحدة على الأقل للمنتج (حتى ٣ صور).'
};
const RF = { photos: [], method: 'vodafone_cash', busy: false };
function viewReturnForm(no) {
  if (!authUser()) { UI._next = '#/return/' + no; return viewLogin(); }
  return `<div class="wrap" style="max-width:560px;padding-top:26px"><div class="panel"><div class="ph"><b>طلب إرجاع للطلب #${esc(no)}</b><a href="#/orders" class="hint">رجوع</a></div><div class="pb">
    <div class="okbox" style="margin-bottom:12px">الشروط: خلال ١٤ يومًا من الاستلام، والمنتج مغلق ولم يُستخدم وفي عبوته الأصلية. بعد التحقق نرسل المبلغ عن طريق فودافون كاش أو إنستاباي. <a href="#/returns" style="color:var(--gold2)">سياسة الاسترجاع</a></div>
    <div id="r_items"><div class="hint">جاري تحميل منتجات الطلب...</div></div>
    <div class="field"><label>سبب الاسترجاع <i>*</i></label><textarea id="r_reason" rows="3" placeholder="${isAr() ? 'اكتب السبب' : 'Write the reason'}"></textarea></div>
    <div class="field"><label>تفاصيل إضافية (اختياري)</label><textarea id="r_det" rows="2" placeholder="${isAr() ? 'أي تفاصيل تحب تضيفها' : 'Any details you want to add'}"></textarea></div>
    <div class="field"><label>صور المنتج وهو مغلق <i>*</i></label><input id="r_photos" type="file" accept="image/*" multiple onchange="retPick(this)" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"><label for="r_photos" class="btn sm" id="r_pick" onclick="return retNative(event)" style="display:inline-block;cursor:pointer">📷 اختيار الصور</label> <span id="r_cnt" class="hint"></span><div id="r_prev" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"></div><div id="r_perr" class="err"></div><div class="hint">حتى ٣ صور واضحة للمنتج وهو مغلق.</div></div>
    <div style="font-size:11.5px;color:var(--mut);margin:12px 0 8px">طريقة الاسترداد <i style="color:var(--bad);font-style:normal">*</i></div>
    <div class="paym ${RF.method === 'vodafone_cash' ? 'on' : ''}" onclick="retMethod('vodafone_cash')"><div class="dot"></div><div><b>فودافون كاش</b></div></div>
    <div class="paym ${RF.method === 'instapay' ? 'on' : ''}" onclick="retMethod('instapay')"><div class="dot"></div><div><b>إنستاباي</b></div></div>
    <div class="field" style="margin-top:10px"><label>${RF.method === 'vodafone_cash' ? 'رقم فودافون كاش' : 'رقم أو عنوان إنستاباي'} <i>*</i></label><input id="r_acct" dir="ltr" value="${esc(RF.acct || '')}" oninput="RF.acct=this.value" placeholder="${RF.method === 'vodafone_cash' ? '01xxxxxxxxx' : 'name@instapay أو رقم الموبايل'}"></div>
    <p class="hint">بعد مراجعة حالة المنتج والتأكد منه، نرسل المبلغ على الرقم أو الحساب اللي كتبته.</p>
    <div id="cerr" class="err"></div>
    <button class="btn wide" style="margin-top:10px" onclick="retSubmit('${esc(no)}')">إرسال طلب الإرجاع</button></div></div></div>`;
}
function retMethod(m) { const r = document.getElementById('r_reason'), a = document.getElementById('r_acct'); const d0 = document.getElementById('r_det'); const keep = { r: r && r.value, a: a && a.value, d: d0 && d0.value }; RF.method = m; render(); const r2 = document.getElementById('r_reason'); if (r2 && keep.r) r2.value = keep.r; const d2 = document.getElementById('r_det'); if (d2 && keep.d) d2.value = keep.d; retPrev(); }
function retPrev() {
  const p = document.getElementById('r_prev'); if (p) p.innerHTML = RF.photos.map((x, i) => `<span style="position:relative"><img src="${x}" style="width:72px;height:72px;object-fit:cover;border:1px solid var(--line)"><b onclick="retDel(${i})" style="position:absolute;top:-6px;inset-inline-end:-6px;background:#b01818;color:#fff;border-radius:50%;width:20px;height:20px;line-height:20px;text-align:center;font-size:12px;cursor:pointer">×</b></span>`).join('');
  const c = document.getElementById('r_cnt'); if (c) c.textContent = RF.photos.length ? 'تم اختيار ' + arDigits(RF.photos.length) + ' من ٣ صور' : 'لم يتم اختيار صور';
  const l = document.getElementById('r_pick'); if (l) l.textContent = RF.photos.length ? '📷 إضافة / تغيير الصور' : '📷 اختيار الصور';
}
/* If the APK exposes a native picker, use it (returns JPEG data URLs via window.onPickedImages). Otherwise the normal file input is used. */
function retNative(e) {
  try { if (window.MosuliAndroid && MosuliAndroid.pickImages) { e.preventDefault(); MosuliAndroid.pickImages(3 - RF.photos.length); return false; } } catch (x) { }
  return true;
}
window.onPickedImages = async function (arr) {
  if (typeof arr === 'string') { try { arr = JSON.parse(arr); } catch (e) { arr = []; } }
  if (window.__vipPick) { window.__vipPick = false; const d = Array.isArray(arr) ? arr.find(x => typeof x === 'string' && x.indexOf('data:image') === 0) : null; if (d) vipSetImg(d); else { const e2 = document.getElementById('vip_err'); if (e2) e2.textContent = 'لم يتم اختيار صورة. جرّب مرة أخرى.'; } return; }
  const err = document.getElementById('r_perr'); if (err) err.textContent = '';
  let n = 0;
  for (const d of (Array.isArray(arr) ? arr : [])) { if (RF.photos.length >= 3) break; if (typeof d === 'string' && d.indexOf('data:image') === 0) { let x = d; if (d.length > 600000) { try { const im = await loadImg(d); if (im) { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); x = c.toDataURL('image/jpeg', 0.7); } } catch (e) { } } RF.photos.push(x); n++; } }
  retPrev();
  if (!n && err) { let lg = ''; try { if (window.MosuliAndroid && MosuliAndroid.getPickLog) lg = String(MosuliAndroid.getPickLog() || ''); } catch (e) { } err.textContent = 'لم يتم اختيار صورة أو تعذّر قراءتها. جرّب مرة أخرى بصورة JPG أو PNG.' + (lg ? ' (' + lg + ')' : ''); }
};
function retDel(i) { RF.photos.splice(i, 1); retPrev(); }
function readDataURL(file) { return new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(file); }); }
function loadImg(src) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
async function shrink(file) {
  let im = null, u = null;
  try { u = URL.createObjectURL(file); im = await loadImg(u); } catch (e) { }
  if (u) try { URL.revokeObjectURL(u); } catch (e) { }
  if (!im) { const d = await readDataURL(file); if (d) im = await loadImg(d); }
  if (!im && window.createImageBitmap) { try { im = await createImageBitmap(file); } catch (e) { } }
  if (!im) return null;
  const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h) return null;
  const k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.7);
}
async function retPick(inp) {
  const err = document.getElementById('r_perr'); if (err) err.textContent = '';
  const files = [...(inp.files || [])];
  if (!files.length) return;
  const c = document.getElementById('r_cnt'); if (c) c.textContent = 'جاري تجهيز الصور...';
  let bad = 0;
  for (const f of files) {
    if (RF.photos.length >= 3) break;
    const d = await shrink(f); if (d) RF.photos.push(d); else bad++;
  }
  try { inp.value = ''; } catch (e) { }
  retPrev();
  if (bad && err) err.textContent = 'تعذّر قراءة ' + arDigits(bad) + ' من الصور. جرّب صورة JPG أو PNG.';
  if (files.length + RF.photos.length > 3 && RF.photos.length >= 3 && err && !bad) err.textContent = 'الحد الأقصى ٣ صور.';
}
async function retSubmit(no) {
  if (RF.busy) return;
  const a = authUser(); if (!a) return go('#/login');
  const reason = gv('r_reason'), det = gv('r_det'), acct = gv('r_acct'), box = document.getElementById('cerr');
  const bad = m => { if (box) box.textContent = m; };
  const sel = retSel(); if (RF.lines && RF.lines.length && !sel.length) return bad('اختر منتجًا واحدًا على الأقل وحدد عدد الزجاجات اللي عايز ترجعها.');
  if (reason.length < 3) return bad(RET_ERR.REASON_REQUIRED);
  if (!RF.photos.length) return bad(RET_ERR.NO_PHOTO);
  if (RF.method === 'vodafone_cash' ? !/^01[0-9]{9}$/.test(acct) : acct.length < 5) return bad(RF.method === 'vodafone_cash' ? 'رقم فودافون كاش غير صحيح. اكتب رقمًا من 11 رقمًا يبدأ بـ 01.' : 'اكتب رقم أو عنوان إنستاباي.');
  RF.busy = true;
  const r = await cloudRpc('account_request_return', { token: a.token, order_no: String(no), reason, refund_method: RF.method, refund_account: acct, details: det || null, photos: RF.photos, items: sel.length ? sel : undefined });
  RF.busy = false;
  if (r && r.ok) { RF.photos = []; RF.acct = ''; UI._retDone = no; UI._retAmt = r.refund_amount != null ? Number(r.refund_amount) : null; UI._retShip = Number(r.shipping_deducted) || 0; UI._retFull = r.full; UI._retDl = r.deadline || ''; go('#/orders'); return; }
  bad(r && r.network ? 'تعذّر الاتصال. جرّب مرة أخرى.' : (RET_ERR[r && r.error] || 'تعذّر إرسال الطلب. جرّب مرة أخرى.'));
}


/* Pull-to-refresh: pull down at the top of the page, release to reload the store data */
(function () {
  let y0 = null, dy = 0, busy = false, ind = null;
  const skip = e => /^#\/(checkout|return|register|forgot|login)/.test(location.hash) || (e.target.closest && e.target.closest('input,textarea,select,.sheet,.modal,#bioask,#upd,.mq,canvas'));
  const mk = () => { if (ind) return ind; ind = document.createElement('div'); ind.id = 'ptr'; ind.setAttribute('dir', 'rtl'); document.body.appendChild(ind); return ind; };
  const show = (v, txt) => { const d = mk(); d.style.transform = 'translate(-50%,' + (v - 46) + 'px)'; d.style.opacity = Math.min(1, v / 50); d.textContent = txt; };
  addEventListener('touchstart', e => { if (busy || e.touches.length !== 1 || (window.scrollY || document.documentElement.scrollTop) > 0 || skip(e)) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  addEventListener('touchmove', e => {
    if (y0 == null) return; dy = e.touches[0].clientY - y0;
    if (dy <= 0 || (window.scrollY || 0) > 0) { if (ind) show(0, ''); return; }
    show(Math.min(90, dy * 0.5), dy * 0.5 >= 40 ? 'اترك للتحديث' : 'اسحب للتحديث');
  }, { passive: true });
  addEventListener('touchend', async () => {
    if (y0 == null) return; const go = dy * 0.5 >= 40; y0 = null;
    if (!go) { if (ind) show(0, ''); return; }
    busy = true; show(46, 'جاري التحديث...');
    try { if (typeof cloudSync === 'function') await cloudSync(); if (typeof authCheck === 'function') await authCheck(); render(); } catch (e) { }
    show(0, ''); busy = false;
  }, { passive: true });
})();

function verLine() {
  const f = document.querySelector('footer'); if (!f) return;
  let v = ''; try { if (window.MosuliAndroid && MosuliAndroid.getVersionCode) v = String(MosuliAndroid.getVersionCode()); } catch (e) { }
  let d = document.getElementById('verln');
  if (!d) { d = document.createElement('div'); d.id = 'verln'; d.setAttribute('dir', 'rtl'); d.style.cssText = 'text-align:center;font-size:11px;opacity:.55;padding:8px 0 14px'; f.appendChild(d); }
  d.textContent = v ? (isAr() ? 'نسخة التطبيق ' + v : 'App version ' + v) : (isAr() ? 'متصفح' : 'Browser');
}

setTimeout(pageSounds, 0);

/* Notification / background permission cards (Android app only, via the MosuliAndroid bridge) */
function notifSt() {
  try { if (!(window.MosuliAndroid && MosuliAndroid.notifStatus)) return null; const r = MosuliAndroid.notifStatus(); return typeof r === 'string' ? JSON.parse(r) : r; } catch (e) { return null; }
}
const NOTIF_WHY = { PERMISSION_DENIED: 'الإشعارات مقفولة لأنك لم تسمح للتطبيق بإرسال إشعارات.', APP_BLOCKED: 'الإشعارات متوقفة للتطبيق من إعدادات الهاتف.', CHANNEL_OFF: 'قناة الإشعارات متوقفة في إعدادات التطبيق.' };
function notifCards() {
  const st = notifSt(); let box = document.getElementById('ncards');
  if (!st) { if (box) box.remove(); return; }
  let h = '';
  if (st.enabled === false || (st.reason && st.reason !== 'OK')) {
    const why = NOTIF_WHY[st.reason] || 'الإشعارات غير مفعّلة.';
    h += `<div class="ncard"><b>🔔 فعّل الإشعارات</b><span>التنبيهات: غير مفعّلة. ${why}</span><button class="btn sm" onclick="notifFix()">${st.canAsk && st.reason === 'PERMISSION_DENIED' ? 'السماح بالإشعارات' : 'فتح إعدادات الإشعارات'}</button></div>`;
  }
  if (st.battery === false && !ncHidden('batt')) h += `<div class="ncard" style="position:relative;align-self:stretch">${ncX('batt')}<b>🔋 اسمح للتطبيق بالعمل في الخلفية</b><span>الهاتف ممكن يوقف التطبيق في الخلفية فلا توصلك الإشعارات وهو مقفول.</span><button class="btn sm" onclick="try{MosuliAndroid.openBatterySettings()}catch(e){}">السماح بالعمل في الخلفية</button></div>`;
  let autoDone = ''; try { autoDone = localStorage.getItem('mosuli_auto_done'); } catch (e) { }
  if (st.autostart === false && autoDone !== '1') h += `<div class="ncard" style="position:relative;align-self:stretch">${ncX('auto')}<b>🚀 فعّل التشغيل التلقائي</b><span>التشغيل التلقائي للتطبيق غير مفعّل، وده ممكن يمنع وصول الإشعارات.</span><button class="btn sm" onclick="autoTap()">فتح إعدادات التشغيل التلقائي</button></div>`;
  if (!h) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement('div'); box.id = 'ncards'; box.setAttribute('dir', 'rtl'); const hd = document.querySelector('header'); if (hd && hd.parentNode) hd.parentNode.insertBefore(box, hd.nextSibling); else document.body.prepend(box); }
  if (box.innerHTML !== h) box.innerHTML = h;
}
function autoTap() {
  try { localStorage.setItem('mosuli_auto_done', '1'); } catch (e) { }
  try { MosuliAndroid.openAutostartSettings(); } catch (e) { }
  setTimeout(notifCards, 400);
}
function notifFix() {
  const st = notifSt() || {};
  try { if (st.canAsk && st.reason === 'PERMISSION_DENIED' && MosuliAndroid.requestNotifPermission) MosuliAndroid.requestNotifPermission(); else MosuliAndroid.openNotificationSettings(); } catch (e) { }
}
window.onNotif = function () { notifCards(); };
window.onResume = function () { notifCards(); };
window.onAppResume = function () { notifCards(); };
['focus', 'visibilitychange', 'pageshow'].forEach(e => addEventListener(e, () => { if (!document.hidden) notifCards(); }));
setTimeout(() => {
  const st = notifSt(); if (!st) return;
  let asked = ''; try { asked = localStorage.getItem('mosuli_notif_asked'); } catch (e) { }
  if (st.reason === 'PERMISSION_DENIED' && st.canAsk && asked !== '1') { try { localStorage.setItem('mosuli_notif_asked', '1'); MosuliAndroid.requestNotifPermission(); } catch (e) { } }
  notifCards();
}, 1800);

setInterval(() => { if (!document.hidden && window.MosuliAndroid && MosuliAndroid.notifStatus) notifCards(); }, 2500);

/* Notification tone chooser (APK only) */
const TONES = ['الرنة الكلاسيكية', 'بخّة العطر (الأساسية)', 'بخّة ب', 'بخّة ج', 'صوت: عطرك وصلك'];
function toneCur() { try { return Number(MosuliAndroid.getNotifTone()); } catch (e) { return 1; } }
function toneHTML() {
  if (!window.MosuliAndroid) return webToneHTML();
  if (!(window.MosuliAndroid && MosuliAndroid.getNotifTone && MosuliAndroid.setNotifTone)) return '';
  const c = toneCur();
  let cf = true; try { if (MosuliAndroid.getConfirmNotif) cf = !!MosuliAndroid.getConfirmNotif(); } catch (e) { }
  const cfh = (window.MosuliAndroid && MosuliAndroid.setConfirmNotif) ? `<label style="display:flex;gap:8px;align-items:center;margin:10px 0 0;font-size:13px"><input type="checkbox" ${cf ? 'checked' : ''} onchange="try{MosuliAndroid.setConfirmNotif(this.checked)}catch(e){}"> إشعار تأكيد استلام الطلب</label>` : '';
  return `<div id="tonebox" style="margin-top:14px"><b style="display:block;margin-bottom:8px">🔔 نغمة الإشعارات</b>${TONES.map((n, i) => `<button type="button" class="btn sm ${i === c ? '' : 'ghost'}" style="margin:0 0 6px 6px" onclick="tonePick(${i})">${i === c ? '✓ ' : ''}${n}</button>`).join('')}${cfh}</div>`;
}
function tonePick(i) {
  try { MosuliAndroid.setNotifTone(i); if (MosuliAndroid.previewNotifTone) MosuliAndroid.previewNotifTone(i); } catch (e) { }
  const b = document.getElementById('tonebox'); if (b) b.outerHTML = toneHTML();
}

/* In-app music (APK only). Starts about 3 s after the opening spray sound ends (spray at ~0.9 s, sound ~0.9 s). Player by the app agent. */
function mosMusicInit() {
(function(){
 var A=window.MosuliAndroid;if(!A||!A.musicPlay||window.__mosMusic)return;window.__mosMusic=1;document.documentElement.classList.add('hasmusic');
 var NAMES=['سكينة الرياض','عود وقانون','ناي الفيوم','ناي صوفي','ليالي المغرب'];
 function st(){try{return JSON.parse(A.musicState())}catch(e){return{track:0,vol:.35,muted:false,playing:false}}}
 var css=document.createElement('style');css.textContent='#mm-b{position:fixed;bottom:16px;left:14px;z-index:90;width:42px;height:42px;border-radius:50%;border:1px solid rgba(201,162,74,.6);background:rgba(17,17,19,.92);color:#c9a24a;font-size:20px;line-height:40px;text-align:center;padding:0;cursor:pointer}#mm-p{position:fixed;bottom:66px;left:14px;z-index:91;width:230px;max-width:calc(100vw - 28px);background:#151517;border:1px solid rgba(201,162,74,.5);border-radius:14px;padding:12px;color:#eee;font-family:inherit;direction:rtl;display:none;box-shadow:0 8px 30px rgba(0,0,0,.6)}#mm-p.on{display:block}#mm-p h4{margin:0 0 8px;font-size:14px;color:#c9a24a}#mm-p input[type=range]{width:100%;margin:6px 0 10px}#mm-p .t{display:block;width:100%;text-align:right;background:none;border:0;color:#ddd;padding:7px 4px;font-size:13px;font-family:inherit;border-radius:8px;cursor:pointer}#mm-p .t.a{background:rgba(201,162,74,.18);color:#fff}#mm-p .m{display:flex;justify-content:space-between;align-items:center;font-size:13px}';
 document.head.appendChild(css);
 var b=document.createElement('button');b.id='mm-b';b.setAttribute('aria-label','الموسيقى');document.body.appendChild(b);
 var p=document.createElement('div');p.id='mm-p';document.body.appendChild(p);
 function paint(){var s=st();b.textContent=(s.muted||s.vol<=0.001)?'\uD83D\uDD07':'\uD83D\uDD0A';
  p.innerHTML='<h4>الصوت</h4><div class="m" style="margin-bottom:8px"><span>مؤثرات الرش والتنبيهات</span><button class="t" id="mm-fx" style="width:auto;padding:4px 10px">'+(sndOn()?'كتم':'تشغيل')+'</button></div><div class="m" style="margin-bottom:2px"><span>الموسيقى</span></div><div class="m"><span>الصوت</span><button class="t" id="mm-m" style="width:auto;padding:4px 10px">'+(s.muted?'تشغيل':'كتم')+'</button></div><input type="range" id="mm-v" min="0" max="100" value="'+Math.round(s.vol*100)+'">'+NAMES.map(function(n,i){return'<button class="t'+(i===s.track?' a':'')+'" data-i="'+i+'">'+n+'</button>'}).join('');
  p.querySelector('#mm-v').oninput=function(){A.musicVolume(this.value/100);var s2=st();b.textContent=(s2.muted||s2.vol<=0.001)?'\uD83D\uDD07':'\uD83D\uDD0A'};
  p.querySelector('#mm-fx').onclick=function(){sndToggle();paint()};
  p.querySelector('#mm-m').onclick=function(){A.musicMute(!st().muted);paint()};
  [].forEach.call(p.querySelectorAll('.t[data-i]'),function(x){x.onclick=function(){A.musicTrack(+x.dataset.i);A.musicPlay();paint()}})}
 b.onclick=function(){paint();p.classList.toggle('on')};
 document.addEventListener('click',function(e){if(e.target.isConnected&&!p.contains(e.target)&&e.target!==b)p.classList.remove('on')});
 paint();
 setTimeout(function(){try{if(!st().muted)A.musicPlay();paint()}catch(e){}},4800);
})();

}
if (document.readyState === 'complete') mosMusicInit(); else addEventListener('load', mosMusicInit);

/* ===== VIP strip ===== */
const VIP = { me: null, img: null, clear: false, loaded: false };
function vipBoxHTML() {
  setTimeout(vipLoadMe, 0);
  const m = VIP.me || {}, im = VIP.clear ? '' : (VIP.img || m.avatar || '');
  return `<div id="vipbox" style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line,#3a3326)"><b>الصورة الشخصية وشريط العملاء المميزين</b>
  <div style="display:flex;align-items:center;gap:12px;margin:12px 0">
    <div id="vip_av" style="width:64px;height:64px;border-radius:50%;border:1px solid var(--gold2);overflow:hidden;background:#1b1812;display:flex;align-items:center;justify-content:center;font-size:26px">${im ? `<img src="${esc(im)}" style="width:100%;height:100%;object-fit:cover">` : '👤'}</div>
    <div><label class="btn sm" style="cursor:pointer;display:inline-block">📷 اختيار صورة<input id="vip_file" type="file" accept="image/*" style="display:none" onchange="vipFile(this)"></label>
    ${im ? ' <button class="btn sm ghost" onclick="vipRemove()">حذف الصورة</button>' : ''}</div></div>
  ${fld('vip_name', 'الاسم الظاهر (اختياري، 30 حرف كحد أقصى)', 'text', '', 'maxlength="30" value="' + esc(m.vip_name || '') + '"')}
  <label style="display:flex;gap:8px;align-items:center;font-size:14px;margin:8px 0"><input type="checkbox" id="vip_show" ${m.show_vip ? 'checked' : ''}> أوافق على ظهور اسمي وصورتي في شريط العملاء المميزين</label>
  <p class="hint">يظهر الشريط لمن أتمّ أكثر من 10 طلبات وأضاف صورة. لا يظهر الإيميل أو الموبايل أبدًا.</p>
  <button class="btn sm" onclick="vipSave()">حفظ</button><div id="vip_err" class="err" style="margin-top:8px"></div></div>`;
}
async function vipLoadMe() {
  const a = authUser(); if (!a || VIP.loaded || !window.cloudRpc) return; VIP.loaded = true;
  const r = await authApi.me(a.token);
  if (r && r.ok) { VIP.me = r; const b = document.getElementById('vipbox'); if (b) b.outerHTML = vipBoxHTML(); }
}
async function vipSetImg(d) {
  let im = await loadImg(d); if (!im && window.createImageBitmap) { try { const bl = await (await fetch(d)).blob(); im = await createImageBitmap(bl); } catch (x) { } }
  if (!im) { const e = document.getElementById('vip_err'); if (e) e.textContent = 'تعذّر قراءة الصورة. اختر صورة بصيغة JPG أو PNG.'; return; }
  const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, sq = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = 192;
  const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, 192, 192); cx.drawImage(im, (w - sq) / 2, (h - sq) / 2, sq, sq, 0, 0, 192, 192);
  let q = 0.85, u = c.toDataURL('image/jpeg', q); while (u.length > 100000 && q > 0.3) { q -= 0.15; u = c.toDataURL('image/jpeg', q); }
  if (u.indexOf('data:image/jpeg;base64,') !== 0) { const e = document.getElementById('vip_err'); if (e) e.textContent = 'تعذّر تجهيز الصورة. جرّب صورة أخرى.'; return; }
  VIP.img = u; VIP.clear = false;
  const av = document.getElementById('vip_av'); if (av) av.innerHTML = `<img src="${VIP.img}" style="width:100%;height:100%;object-fit:cover">`;
}
async function vipFile(inp) { const f = inp.files && inp.files[0]; if (!f) return; const d = await readDataURL(f); if (d) vipSetImg(d); }
function vipRemove() { VIP.img = null; VIP.clear = true; const av = document.getElementById('vip_av'); if (av) av.textContent = '👤'; }
document.addEventListener('click', e => { try { const l = e.target.closest && e.target.closest('label[class*=btn]'); if (l && l.querySelector('#vip_file') && window.MosuliAndroid && MosuliAndroid.pickImages) { e.preventDefault(); window.__vipPick = true; MosuliAndroid.pickImages(1); } } catch (x) { } }, true);
async function vipSave() {
  const a = authUser(); if (!a) return; const er = document.getElementById('vip_err'); er.className = 'err'; er.textContent = '';
  const show = document.getElementById('vip_show').checked, nm = gv('vip_name').slice(0, 30);
  if (VIP.img && VIP.img.length > 205000) { er.textContent = 'الصورة كبيرة، اختر صورة أصغر.'; return; }
  const r = await cloudRpc('account_set_vip', { token: a.token, show, display_name: nm, img: VIP.img || null, clear_img: !!VIP.clear });
  if (r && r.ok) { er.className = 'okbox'; er.textContent = 'تم الحفظ.'; VIP.img = null; VIP.clear = false; VIP.loaded = false; VIP.me = null; vipLoadMe(); vipStripLoad(true); }
  else er.textContent = 'تعذّر الحفظ. جرّب مرة أخرى' + (r && r.error === 'BAD_IMAGE' ? ' (الصورة غير مقبولة، اختر صورة JPG أو PNG أخرى)' : (r && r.error ? ' (' + esc(String(r.error)) + ')' : '')) + '.';
}
let VS = { list: null, t: 0 };
async function vipStripLoad(force) {
  if (!window.cloudRpc || !DB.live) return;
  if (!force && VS.list && Date.now() - VS.t < 300000) return vipStripDraw();
  const r = await cloudRpc('store_vip_list', {}); VS.t = Date.now();
  VS.list = Array.isArray(r) ? r : (r && Array.isArray(r.list) ? r.list : []); vipStripDraw();
}
function vipStripDraw() {
  const f = document.querySelector('footer'); let d = document.getElementById('vipstrip');
  if (!f || !VS.list || !VS.list.length) { if (d) d.remove(); return; }
  if (!d) { d = document.createElement('div'); d.id = 'vipstrip'; f.parentNode.insertBefore(d, f); }
  const it = VS.list.map(v => `<div style="display:inline-flex;align-items:center;gap:8px;margin:0 18px"><img src="${esc(v.avatar || '')}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:1px solid var(--gold2)"><span>${esc(v.name || '')}</span></div>`).join('');
  d.innerHTML = `<style>@keyframes vipsc{from{transform:translateX(0)}to{transform:translateX(50%)}}#vipstrip .tr{display:inline-block;white-space:nowrap;animation:vipsc ${Math.max(14, VS.list.length * 6)}s linear infinite}</style><div style="text-align:center;font-size:13px;color:var(--gold2);padding-top:14px">عملاؤنا المميزون ✦</div><div dir="ltr" style="overflow:hidden;padding:12px 0;background:rgba(0,0,0,.25)"><div class="tr" dir="rtl">${it}${it}</div></div>`;
}

function retDlTxt() {
  const d = UI._retDl; if (!d) return '';
  const t = new Date(d); const x = isNaN(t) ? String(d) : t.toLocaleDateString(isAr() ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
  return ' آخر موعد لتسليم المرتجع: ' + esc(x) + '.';
}

/* ===== Search (Arabic normalization, live) ===== */
function nrm(x) {
  return String(x == null ? '' : x).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[يى]/g, 'ي').replace(/[ڤڨ]/g, 'ف').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
}
function srchHay(p) {
  if (p._h) return p._h;
  const n = p.notes || {}, nt = [].concat(n.top || [], n.heart || [], n.base || []);
  p._hn = nrm([p.ar, p.en].join(' '));
  p._h = nrm([p.ar, p.en, p.ref, p.famAr, p.famEn].concat(nt).join(' '));
  return p._h;
}
function srchRank(list, q) {
  const toks = nrm(q).split(' ').filter(Boolean); if (!toks.length) return list;
  const out = [];
  list.forEach(p => { const h = srchHay(p); if (toks.every(t => h.includes(t))) { const nm = p._hn; out.push([toks.every(t => nm.includes(t)) ? (nm.startsWith(toks[0]) ? 0 : 1) : 2, p]); } });
  if (!out.length) { const lo = x => x.replace(/[اويء]/g, ''), lt = toks.map(lo).filter(Boolean); if (lt.length) list.forEach(p => { if (lt.every(t => lo(srchHay(p)).includes(t))) out.push([3, p]); }); }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function srchOpen() {
  let d = document.getElementById('srchov');
  if (!d) {
    d = document.createElement('div'); d.id = 'srchov'; d.setAttribute('dir', 'rtl');
    d.innerHTML = '<div class="sbx"><div class="sbr"><input id="srchin" type="search" placeholder="ابحث باسم العطر أو الماركة أو المكوّنات" autocomplete="off" oninput="srchLive(this.value)" onkeydown="if(event.key===\'Enter\')srchAll()"><button onclick="srchClose()" aria-label="إغلاق">✕</button></div><div id="srchres"></div></div>';
    d.addEventListener('click', e => { if (e.target === d) srchClose(); });
    document.body.appendChild(d);
  }
  d.classList.add('on'); const i = document.getElementById('srchin'); i.value = UI.q || ''; srchLive(i.value); setTimeout(() => i.focus(), 50);
}
function srchClose() { const d = document.getElementById('srchov'); if (d) d.classList.remove('on'); }
function srchLive(v) {
  const r = document.getElementById('srchres'); if (!r) return;
  if (!nrm(v)) { r.innerHTML = '<div class="sbe">اكتب اسم عطر أو ماركة أو مكوّن.</div>'; return; }
  const l = srchRank(DB.products.filter(p => p.active), v);
  if (!l.length) { r.innerHTML = '<div class="sbe">لا توجد نتائج مطابقة. جرّب كلمة أخرى، أو تواصل معنا عبر واتساب.</div>'; return; }
  r.innerHTML = l.slice(0, 8).map(p => `<a class="sbi" href="#/p/${p.id}" onclick="srchClose()"><span class="sbt">${pimg(p, 40, 56)}</span><span class="sbn"><b>${esc(p.ar)}</b><i>${esc(p.en)}</i></span><span class="sbp">${p.hid ? (isAr() ? 'غير متوفر حاليًا' : 'Not available') : nf(minPrice(p)) + ' ' + cur()}</span></a>`).join('') + (l.length > 8 ? `<a class="sbm" href="#/shop" onclick="srchAllGo()">عرض كل النتائج (${arDigits(l.length)})</a>` : '');
  if (typeof lazyImages === 'function') lazyImages();
}
function srchAllGo() { const i = document.getElementById('srchin'); UI.q = i ? i.value : ''; srchClose(); }
function srchAll() { srchAllGo(); go('#/shop'); }

/* ===== Browser parity (no MosuliAndroid): tones, confirm voice, order-status alerts ===== */
const webConfirmOn = () => { try { return localStorage.getItem('mosuli_confirm_web') !== '0'; } catch (e) { return true; } };
function webToneCur() { try { const v = localStorage.getItem('mos_tone'); if (v === null) return 1; const t = Number(v); return t >= 0 && t < TONES.length ? t : 1; } catch (e) { return 1; } }
function webToneHTML() {
  if (!window.MosuliSnd) return '';
  const c = webToneCur();
  return `<div id="tonebox" style="margin-top:14px"><b style="display:block;margin-bottom:8px">🔔 نغمة الإشعارات</b>${TONES.map((n, i) => `<button type="button" class="btn sm ${i === c ? '' : 'ghost'}" style="margin:0 0 6px 6px" onclick="webTonePick(${i})">${i === c ? '✓ ' : ''}${n}</button>`).join('')}
  <label style="display:flex;gap:8px;align-items:center;margin:10px 0 0;font-size:13px"><input type="checkbox" ${webConfirmOn() ? 'checked' : ''} onchange="try{localStorage.setItem('mosuli_confirm_web',this.checked?'1':'0')}catch(e){}"> صوت وإشعار تأكيد استلام الطلب</label>
  <div class="hint" style="margin-top:6px">تنبيهات حالة الطلب تظهر وصفحة المتجر مفتوحة في المتصفح.</div></div>`;
}
function webTonePick(i) {
  try { localStorage.setItem('mos_tone', String(i)); if (window.MosuliSnd) MosuliSnd.play(['chime', 'spray_a', 'spray_b', 'spray_c', 'voice_a'][i]); } catch (e) { }
  const b = document.getElementById('tonebox'); if (b) b.outerHTML = toneHTML();
}
const ST_NOTE = { Confirmed: 'تم تأكيد طلبك', Preparing: 'طلبك قيد التجهيز', Shipped: 'تم شحن طلبك', Delivered: 'تم تسليم طلبك، عطرك وصلك!', Cancelled: 'تم إلغاء الطلب', Returned: 'تم قبول طلب المرتجع' };
async function webOrderWatch() {
  if (window.MosuliAndroid || document.hidden || !window.cloudRpc || !DB.live) return;
  const a = authUser(); if (!a) return;
  const r = await authApi.orders(a.token); const l = r && (r.orders || r.items || (Array.isArray(r) ? r : null)); if (!l) return;
  let old = null; try { old = JSON.parse(localStorage.getItem('mosuli_ost') || 'null'); } catch (e) { }
  const cur = {}; l.forEach(o => { cur[String(o.order_no || o.no)] = o.status; });
  try { localStorage.setItem('mosuli_ost', JSON.stringify(cur)); } catch (e) { }
  if (!old || !window.MosuliSnd) return;
  Object.keys(cur).forEach(k => { if (old[k] && old[k] !== cur[k] && sndOn()) { MosuliSnd.kind(cur[k] === 'Delivered' ? 'delivered' : 'other'); MosuliSnd.notify('موصلي', '#' + k + ': ' + (ST_NOTE[cur[k]] || stLabel(cur[k]))); } });
}
setInterval(webOrderWatch, 120000); setTimeout(webOrderWatch, 8000);

function ncHidden(k) { try { return localStorage.getItem('mosuli_nc_' + k) === '1'; } catch (e) { return false; } }
const ncX = k => `<button type="button" aria-label="إغلاق" onclick="ncHide('${k}')" style="position:absolute;top:6px;left:8px;background:none;border:0;color:#fff;opacity:.7;font-size:20px;line-height:1;cursor:pointer;padding:4px 8px">×</button>`;
function ncHide(k) { try { localStorage.setItem('mosuli_nc_' + k, '1'); if (k === 'auto') localStorage.setItem('mosuli_auto_done', '1'); } catch (e) { } notifCards(); }

const RM_AR = { vodafone_cash: 'فودافون كاش', vodafone: 'فودافون كاش', instapay: 'إنستاباي' };
function retPanel(rr, orders) {
  return;
  const el = document.getElementById('aret'); if (!el) return;
  if (!rr || rr.ok === false) { el.innerHTML = '<div class="hint">تعذّر تحميل المرتجعات.</div>'; return; }
  const l = (Array.isArray(rr) ? rr : (rr.returns || rr.items || []));
  if (!l.length) { el.innerHTML = '<div class="empty">مفيش مرتجعات.</div>'; return; }
  el.innerHTML = l.map(x => {
    const st = x.status || '', fin = /^(approved|received|refunded)$/.test(st), lab = RET_AR[st] || st;
    let d = ''; try { if (x.created_at) d = new Date(x.created_at).toLocaleDateString(isAr() ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { }
    const m = RM_AR[x.refund_method] || '';
    return `<div class="line" style="align-items:flex-start;flex-wrap:wrap;gap:8px"><div class="meta"><b>#${esc(x.order_no || '')}</b>${d ? `<div class="hint">${esc(d)}</div>` : ''}</div><span class="st ${fin ? 'returned' : 'ret' + String(st).toLowerCase()}">${esc(lab)}</span>
      ${x.reason ? `<div class="hint" style="width:100%">السبب: ${esc(x.reason)}</div>` : ''}${m ? `<div class="hint" style="width:100%">طريقة الاسترداد: ${esc(m)}</div>` : ''}${x.admin_note ? `<div style="width:100%;padding:8px;border:1px solid var(--gold2)"><b>ملاحظة من الإدارة:</b> ${esc(x.admin_note)}</div>` : ''}</div>`;
  }).join('');
}

function orderDetail(o, rx, st) {
  const L = { New: 'تم استلام الطلب', Confirmed: 'تم تأكيد الطلب', Preparing: 'قيد التجهيز', Shipped: 'تم الشحن', Delivered: 'تم التسليم', Cancelled: 'تم إلغاء الطلب', Returned: 'تم الاسترجاع' };
  const hist = o.history || o.status_history || o.timeline || [];
  const when = {}; (Array.isArray(hist) ? hist : []).forEach(h => { const k = h.status || h.st; const t = h.ts || h.at || h.created_at; if (k && t && !when[k]) when[k] = t; });
  const fd = t => { try { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString(isAr() ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }) + ' ' + d.toLocaleTimeString(isAr() ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const created = o.created_at || o.ts || o.date; if (created && !when.New) when.New = created;
  let flow;
  if (st === 'Cancelled') flow = ['New', 'Cancelled'];
  else if (st === 'Returned') flow = ['New', 'Confirmed', 'Preparing', 'Shipped', 'Delivered', 'Returned'];
  else flow = ['New'].concat(ST_STEPS);
  const idx = flow.indexOf(st);
  const row = (lab, on, cur, t) => `<div style="display:flex;gap:10px;align-items:flex-start;margin:0 0 10px"><span style="flex:none;width:14px;height:14px;margin-top:5px;border-radius:50%;border:2px solid var(--gold2);background:${on ? 'var(--gold2)' : 'transparent'};${cur ? 'box-shadow:0 0 0 3px rgba(232,207,143,.3)' : ''}"></span><div><div style="${on ? '' : 'opacity:.5'}">${lab}</div>${t ? `<div class="hint">${esc(fd(t))}</div>` : ''}</div></div>`;
  let h = flow.map((k, i) => row(L[k], i <= idx || idx < 0, i === idx, when[k])).join('');
  (Array.isArray(rx) ? rx : (rx ? [rx] : [])).forEach((rx, ri, arr) => {
    const f = /^(approved|received|refunded)$/.test(rx.status);
    h += `<div style="margin:6px 0 8px;color:var(--gold2);font-size:13px"><b>المرتجع${arr.length > 1 ? ' ' + arDigits(ri + 1) : ''}</b></div>` + row('تم تقديم طلب المرتجع', true, false, rx.created_at) + row('بانتظار المراجعة', true, rx.status === 'pending', '')
      + (rx.status === 'rejected' ? row('تم رفض المرتجع', true, true, rx.updated_at || '') : row('تم الاسترجاع', f, f, f ? (rx.updated_at || '') : ''));
    const m = RM_AR[rx.refund_method] || '';
    const rit = Array.isArray(rx.items) ? rx.items.filter(x => Number(x.qty) > 0) : [];
    if (rit.length) h += '<div class="hint" style="margin-top:4px"><b>المنتجات المرتجعة:</b>' + rit.map(x => '<div>' + esc((isAr() ? x.name : (x.name_en || '')) || prodName(x.product) || x.name || 'منتج') + ((x.size_ml || x.size) ? ' · ' + esc(arDigits(x.size_ml || x.size)) + ' مل' : '') + ' × ' + esc(arDigits(x.qty)) + '</div>').join('') + '</div>';
    h += (rx.reason ? `<div class="hint">سبب الإرجاع: ${esc(rx.reason)}</div>` : '') + (m ? `<div class="hint">طريقة الاسترداد: ${esc(m)}</div>` : '') + (rx.admin_note ? `<div style="padding:8px;border:1px solid var(--gold2);margin-top:6px"><b>ملاحظة من الإدارة:</b> ${esc(rx.admin_note)}</div>` : '');
    if (rx.refund_amount != null && Number(rx.refund_amount) > 0) h += `<div class="hint">مبلغ الاسترداد: <b>${nf(Number(rx.refund_amount))} ${cur()}</b></div>`;
    if (rx.shipping_deducted != null) h += `<div class="hint">${Number(rx.shipping_deducted) === 20 ? 'تم خصم ٢٠ ج.م رسوم الشحن لأن الطلب كان بشحن مجاني.' : 'الشحن لا يُسترد.'}</div>`;
  });
  const items = o.items || o.lines || []; let it = '';
  const pn = id => prodName(id);
  if (Array.isArray(items) && items.length) it = '<div style="margin:6px 0 10px"><b style="font-size:13px">المنتجات</b>' + items.map(x => { const nm = (isAr() ? x.name : (x.name_en || '')) || prodName(x.product) || x.name || x.name_ar || 'منتج', ml = x.size_ml || x.size || x.ml, pr = x.price != null ? Number(x.price) : null; return `<div class="hint">${esc(nm)}${ml ? ' · ' + esc(arDigits(ml)) + ' مل' : ''}${x.qty ? ' × ' + esc(arDigits(x.qty)) : ''}${Number(x.returned_qty) ? ' (اتسترجع ' + esc(arDigits(x.returned_qty)) + ')' : ''}${pr ? ' · ' + nf(pr) + ' ' + cur() : ''}</div>`; }).join('') + (o.shipping != null ? `<div class="hint">الشحن: ${Number(o.shipping) ? nf(Number(o.shipping)) + ' ' + cur() : 'مجاني'}</div>` : '') + '</div>';
  return `<div style="flex:0 0 100%;width:100%"><details style="width:100%;margin-top:4px"><summary style="cursor:pointer;color:var(--gold2);font-size:13px;display:block;text-align:right">تتبع الطلب والتفاصيل${o._kept ? ' (محفوظ على جهازك)' : ''}</summary><div style="padding:10px 4px 0">${it}${h}</div></details></div>`;
}

function goOrders() {
  if (typeof authUser === 'function' && authUser()) go('#/orders');
  else if (DB.live) { UI._next = '#/orders'; go('#/login'); }
  else go('#/track');
}

async function profSave() {
  const a = authUser(); if (!a) return go('#/login');
  const name = gv('pf_name'), phone = gv('pf_phone'), m = document.getElementById('pf_msg');
  const say = (t, ok) => { if (m) { m.textContent = t; m.style.color = ok ? '#7fd49a' : '#ff9b8f'; } };
  if (name.length < 2) return say(AUTH_ERR.BAD_NAME);
  if (!/^01[0-9]{9}$/.test(phone)) return say(AUTH_ERR.BAD_PHONE);
  const u = a.user || {};
  if (name === (u.name || '') && phone === (u.phone || '')) return say('مفيش تعديلات للحفظ.');
  say('جاري الحفظ...', true);
  const r = await cloudRpc('account_update_profile', { token: a.token, name, phone });
  if (r && r.error === 'NOT_LOGGED_IN') { authSet(null); return go('#/login'); }
  if (r && r.ok) { const nu = Object.assign({}, u, { name: r.name || name, phone: r.phone || phone }); authSet(Object.assign({}, a, { user: nu })); return say('تم حفظ التعديلات.', true); }
  say(r && r.error === 'PHONE_EXISTS' ? 'رقم الموبايل ده مستخدم في حساب تاني.' : (r && AUTH_ERR[r.error]) ? AUTH_ERR[r.error] : 'تعذّر حفظ التعديلات. جرّب مرة أخرى أو تواصل معنا عبر واتساب.');
}

/* ===== partial returns: per-item rows with quantity steppers ===== */
const lineKey = x => String(x.product) + '|' + String(x.size_ml || x.size || '');
function retSel() { return (RF.lines || []).map(l => ({ product: l.product, size: l.size, qty: (RF.sel || {})[l.key] || 0 })).filter(x => x.qty > 0); }
function retLines(o) {
  const pn = id => prodName(id);
  return (o.items || []).map(x => {
    const qty = Number(x.qty) || 0, done = Number(x.returned_qty) || 0;
    return { key: lineKey(x), product: x.product, size: x.size_ml || x.size, name: (isAr() ? x.name : (x.name_en || '')) || prodName(x.product) || x.name || 'منتج', price: Number(x.price) || 0, qty, done, left: Math.max(0, qty - done) };
  });
}
async function retInit() {
  const box = document.getElementById('r_items'); if (!box) return;
  const m = /^#\/return\/(.+)$/.exec(location.hash); if (!m) return; const no = decodeURIComponent(m[1]);
  if (RF.no !== no) { RF.no = no; RF.lines = null; RF.sel = {}; }
  if (!RF.lines) {
    const a = authUser(); if (!a) return;
    const [r, rr] = await Promise.all([authApi.orders(a.token), cloudRpc('account_my_returns', { token: a.token })]);
    const list = (r && (r.orders || (Array.isArray(r) ? r : null))) || [];
    const o = list.find(x => String(x.order_no || x.no) === String(no));
    RF.prior = ((rr && (rr.returns || (Array.isArray(rr) ? rr : []))) || []).some(x => String(x.order_no) === String(no) && x.status !== 'rejected');
    if (!o || !Array.isArray(o.items) || !o.items.length) { RF.lines = []; box.innerHTML = '<div class="hint">هيتم إرجاع الطلب كاملًا.</div>'; return; }
    RF.lines = retLines(o); RF.free = false; { const sum = (o.items || []).reduce((t, x) => t + (Number(x.price) || 0) * (Number(x.qty) || 0), 0), dc = Number(o.coupon_discount != null ? o.coupon_discount : (o.coupon_code || o.coupon ? o.discount : 0)) || 0; RF.pct = sum > 0 && dc > 0 ? Math.min(1, dc / sum) : 0; RF.free = Number(o.shipping) === 0 && sum >= 1000; } RF.first = !RF.prior;
  }
  retItemsPaint();
}
function retItemsPaint() {
  const box = document.getElementById('r_items'); if (!box || !RF.lines) return;
  if (!RF.lines.length) return;
  const rows = RF.lines.map(l => {
    const n = (RF.sel || {})[l.key] || 0, dis = !l.left;
    return `<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,rgba(232,207,143,.2));${dis ? 'opacity:.5' : ''}"><div style="flex:1"><b>${esc(l.name)}</b><div class="hint">${l.size ? esc(arDigits(l.size)) + ' مل · ' : ''}${nf(l.price)} ${cur()} للزجاجة · في الطلب: ${esc(arDigits(l.qty))}${l.done ? ' · اتسترجع: ' + esc(arDigits(l.done)) : ''}${dis ? ' · لا يوجد متبقي للإرجاع' : ''}</div></div>
      <div style="display:flex;align-items:center;gap:8px"><button type="button" class="btn sm ghost" ${dis ? 'disabled' : ''} onclick="retStep('${esc(l.key)}',-1)" aria-label="إنقاص">−</button><b style="min-width:22px;text-align:center">${esc(arDigits(n))}</b><button type="button" class="btn sm ghost" ${dis ? 'disabled' : ''} onclick="retStep('${esc(l.key)}',1)" aria-label="زيادة">+</button></div></div>`;
  }).join('');
  const sel = retSel(), cnt = sel.reduce((t, x) => t + x.qty, 0);
  const ded = (RF.free && RF.first && cnt > 0) ? 20 : 0;
  const est = Math.max(0, Math.round(RF.lines.reduce((t, l) => t + l.price * (((RF.sel || {})[l.key]) || 0), 0) * (1 - (RF.pct || 0))) - ded);
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><b>اختر المنتجات اللي عايز ترجعها</b><button type="button" class="btn sm ghost" onclick="retAll()">إرجاع الكل</button></div>${rows}
    <div class="okbox" style="margin-top:10px">${cnt ? `هترجع ${esc(arDigits(cnt))} من الزجاجات · تقدير الاسترداد: <b>${nf(est)} ${cur()}</b><div class="hint">${RF.pct ? 'تم احتساب خصم الكوبون على المنتجات المرتجعة. ' : ''}${ded ? 'تم خصم ٢٠ ج.م رسوم الشحن لأن الطلب كان بشحن مجاني.' : 'الشحن لا يُسترد.'} المبلغ النهائي بيتأكد بعد مراجعة المنتج.</div>` : 'لسه ما اخترتش أي منتج.'}</div>`;
}
function retStep(k, d) { const l = (RF.lines || []).find(x => x.key === k); if (!l) return; RF.sel = RF.sel || {}; RF.sel[k] = Math.max(0, Math.min(l.left, (RF.sel[k] || 0) + d)); retItemsPaint(); }
function retAll() { RF.sel = {}; (RF.lines || []).forEach(l => { if (l.left) RF.sel[l.key] = l.left; }); retItemsPaint(); }
function prodName(id) { const p = (DB.products || []).find(q => String(q.cid) === String(id) || String(q.id) === String(id)); return p ? (isAr() ? p.ar : (p.en || p.ar)) : ''; }

function freeBar(after) {
  const F = Number(DB.settings.freeShip) || 0; if (!F) return '';
  if (DB.live && DB.cart.coupon && DB.cart.cdisc && DB.cart.csig === cartSig()) return `<div class="fbar"><div class="ft">${isAr() ? 'الشحن مجاني بكود الخصم' : 'Free shipping with your coupon'}</div><div class="fb"><i style="width:100%"></i></div></div>`;
  const left = Math.max(0, F - after), pct = Math.min(100, Math.round(after / F * 100));
  const txt = left > 0 ? (isAr() ? 'باقي <b>' + nf(left) + ' ' + cur() + '</b> ويبقى الشحن مجاني' : '<b>' + nf(left) + ' ' + cur() + '</b> left for free shipping') : (isAr() ? 'الشحن مجاني على طلبك' : 'Your order has free shipping');
  return `<div class="fbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="ft">${txt}</div><div class="fb"><i style="width:${pct}%"></i></div></div>`;
}
/* ===== wishlist (saved on this device) ===== */
const WISH_KEY = 'mosuli_wish';
function wishGet() { try { const a = JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }
function wishCount() { const ids = new Set((DB.products || []).filter(p => p.active).map(p => String(p.id))); return wishGet().filter(x => ids.has(x)).length; }
function wishBtn(id) { const on = wishGet().includes(String(id)); return `<button type="button" class="wish ${on ? 'on' : ''}" data-w="${esc(id)}" onclick="event.stopPropagation();wishTog('${esc(id)}')" aria-pressed="${on}" aria-label="${isAr() ? (on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة') : (on ? 'Remove from wishlist' : 'Add to wishlist')}">${on ? '♥' : '♡'}</button>`; }
function wishTog(id) {
  id = String(id); let a = wishGet(); const on = a.includes(id); a = on ? a.filter(x => x !== id) : a.concat(id);
  try { localStorage.setItem(WISH_KEY, JSON.stringify(a)); } catch (e) { }
  if (/^#\/wishlist/.test(location.hash)) { render(); return; }
  document.querySelectorAll('.wish[data-w="' + id + '"]').forEach(b => { b.classList.toggle('on', !on); b.textContent = on ? '♡' : '♥'; b.setAttribute('aria-pressed', String(!on)); });
  const c = document.getElementById('wcnt'); if (c) { const n = wishCount(); c.textContent = n ? ' ' + n : ''; }
}
function viewWishlist() {
  const ids = wishGet(); const list = ids.map(i => DB.products.find(p => String(p.id) === i && p.active)).filter(Boolean);
  return `<div class="wrap" style="padding-top:26px"><div class="sechead"><div><h2>${isAr() ? 'المفضلة' : 'Wishlist'}</h2><div class="sub">${isAr() ? 'العطور اللي حفظتها على الجهاز ده.' : 'Perfumes you saved on this device.'}</div></div></div>
    ${list.length ? `<div class="grid">${list.map(productCard).join('')}</div>` : `<div class="empty">${isAr() ? 'لسه ما حفظتش أي عطر. اضغط القلب ♡ على أي عطر عشان تحفظه هنا.' : 'No saved perfumes yet. Tap the heart on any perfume to save it here.'}<br><br><a class="btn" href="#/shop">${isAr() ? 'تصفح العطور' : 'Browse perfumes'}</a></div>`}
    <div style="height:40px"></div></div>`;
}

/* ===== install the store on the home screen (PWA) ===== */
let _pwaEv = null;
const pwaStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const pwaIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); _pwaEv = e; pwaShow(); });
window.addEventListener('appinstalled', () => { _pwaEv = null; pwaShow(); });
function pwaShow() { const b = document.getElementById('pwaBtn'); if (!b) return; const ok = !window.MosuliAndroid && !pwaStandalone() && (_pwaEv || pwaIOS()); b.style.display = ok ? '' : 'none'; }
async function pwaInstall() {
  if (_pwaEv) { _pwaEv.prompt(); try { await _pwaEv.userChoice; } catch (e) { } _pwaEv = null; pwaShow(); return; }
  if (pwaIOS()) toast(isAr() ? 'في سفاري: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».' : 'In Safari: tap the Share button, then "Add to Home Screen".');
}
if ('serviceWorker' in navigator && !window.MosuliAndroid && /^https:/.test(location.protocol)) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { }); });

/* ===== per-page tab title and share tags ===== */
function setMeta(sel, attr, val) { const m = document.querySelector(sel); if (m) m.setAttribute(attr, val); }
function pageTitle() {
  const parts = parseRoute(), v = parts[0] || '', ar = isAr();
  const B = ar ? 'موصلي' : 'Mosuli';
  let t = '';
  if (!v) t = ar ? 'موصلي | عطور فاخرة — MOSULI Perfumes' : 'Mosuli | Luxury perfumes';
  else if (v === 'shop') { const g = (location.hash.match(/[?&]g=(\w+)/) || [])[1]; t = ({ men: ar ? 'عطور رجالي' : 'Men\'s perfumes', women: ar ? 'عطور حريمي' : 'Women\'s perfumes', unisex: ar ? 'عطور للجنسين' : 'Unisex perfumes' })[g] || (ar ? 'كل العطور' : 'All perfumes'); t += ' | ' + B; }
  else if (v === 'p') { const p = (DB.products || []).find(q => String(q.id) === String(parts[1]) || String(q.cid) === String(parts[1])); t = p ? (p.ar === p.en ? p.ar : (ar ? p.ar + ' — ' + p.en : p.en)) + ' | ' + B : B; }
  else { const N = { cart: ['السلة', 'Cart'], checkout: ['إتمام الطلب', 'Checkout'], done: ['تم استلام طلبك', 'Order received'], track: ['تتبع الطلب', 'Track order'], login: ['تسجيل الدخول', 'Log in'], register: ['إنشاء حساب', 'Create account'], forgot: ['استعادة كلمة السر', 'Reset password'], account: ['حسابي', 'My account'], orders: ['طلباتي', 'My orders'], wishlist: ['المفضلة', 'Wishlist'], return: ['طلب إرجاع', 'Return request'], returns: ['سياسة الاسترجاع', 'Return policy'], contact: ['تواصل معنا', 'Contact us'], shipping: ['الشحن والدفع', 'Shipping & payment'] }[v]; t = (N ? N[ar ? 0 : 1] : B) + ' | ' + B; }
  document.title = t;
  setMeta('meta[property="og:title"]', 'content', t);
  if (v === 'p') { const p = (DB.products || []).find(q => String(q.id) === String(parts[1]) || String(q.cid) === String(parts[1])); const im = document.querySelector('.pdp .gallery img'); if (p && im && im.src) setMeta('meta[property="og:image"]', 'content', im.src); }
}

/* ===== suggested carts: ready-made sets built only from the live catalog and real prices ===== */
function bundleLine(p) {
  const vs = (p.variants || []).filter(v => v.stock > 0); if (!vs.length) return null;
  const v = vs.find(x => x.ml === 50) || vs.slice().sort((a, b) => a.ml - b.ml)[0];
  return { p, v, ml: v.ml, price: v.price };
}
function suggestedList() {
  const best = p => (p.badgeAr === 'الأكثر مبيعًا' ? 0 : 1);
  const act = (DB.products || []).filter(p => p.active !== false && !p.hid).map(p => ({ p, l: bundleLine(p) })).filter(x => x.l).sort((a, b) => best(a.p) - best(b.p));
  const by = g => act.filter(x => x.p.gender === g).map(x => x.l);
  const out = [];
  const mk = (ar, en, lines) => { if (lines.length >= 2) out.push({ ar, en, lines }); };
  mk('سلة رجالي', 'Men\'s set', by('men').slice(0, 3));
  mk('سلة حريمي', 'Women\'s set', by('women').slice(0, 3));
  mk('سلة للجنسين', 'Unisex set', by('unisex').slice(0, 3));
  const mix = ['men', 'women', 'unisex'].map(g => by(g)[0]).filter(Boolean);
  mk('سلة مشكّلة', 'Mixed set', mix);
  return out;
}
let _bund = [];
function suggestedCarts() {
  _bund = suggestedList(); if (!_bund.length) return '';
  const F = Number(DB.settings.freeShip) || 0;
  return `<section class="bundles"><div class="sechead"><div><h2>${isAr() ? 'سلات مقترحة' : 'Suggested carts'}</h2><div class="sub">${isAr() ? 'مجموعات جاهزة من عطورنا. أضفها للسلة بضغطة واحدة وعدّل الكمية براحتك.' : 'Ready-made sets from our range. Add one with a tap and change quantities as you like.'}</div></div></div>
  <div class="bgrid">${_bund.map((b, i) => {
    const tot = b.lines.reduce((s, l) => s + l.price, 0);
    return `<div class="bcard"><h3>${isAr() ? b.ar : b.en}</h3>
      <div class="bth">${b.lines.map(l => `<div class="bi">${pimg(l.p, 56, 78)}<span>${esc(pname(l.p))}</span><small>${l.ml}${isAr() ? ' مل' : ' ml'} · ${nf(l.price)} ${cur()}</small></div>`).join('')}</div>
      <div class="bft"><b>${nf(tot)} ${cur()}</b>${F && tot >= F ? `<span class="bfree">${isAr() ? 'شحن مجاني' : 'Free shipping'}</span>` : ''}</div>
      <button class="btn wide" onclick="addBundle(${i})">${isAr() ? 'أضف السلة كلها' : 'Add all to cart'}</button></div>`;
  }).join('')}</div></section>`;
}
function addBundle(i) {
  const b = _bund[i]; if (!b) return;
  let added = 0, skipped = 0;
  b.lines.forEach(l => {
    const p = (DB.products || []).find(x => x.id === l.p.id); const v = p && p.variants.find(x => x.ml === l.ml);
    const line = DB.cart.items.find(x => x.pid === l.p.id && x.ml === l.ml); const have = line ? line.qty : 0;
    if (!v || v.stock <= have) { skipped++; return; }
    if (line) line.qty += 1; else DB.cart.items.push({ pid: l.p.id, ml: l.ml, qty: 1 }); added++;
  });
  save(); render();
  toast(added ? (isAr() ? (added === 1 ? 'تمت إضافة عطر واحد للسلة' : 'تمت إضافة ' + added + ' عطور للسلة') : added + ' perfume(s) added to cart') + (skipped ? (isAr() ? ' (بعضها غير متاح بالكمية)' : ' (some not available in that quantity)') : '') : (isAr() ? 'الكمية المتاحة وصلت للحد' : 'Maximum available quantity reached'));
  const cb = document.querySelector('.cartbtn'); if (cb) { cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); }
}
