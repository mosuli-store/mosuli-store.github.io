'use strict';
/* ===== MOSULI store — storefront views ===== */

function viewHome() {
  const s = DB.settings;
  const best = DB.products.filter(p => p.active);
  return `
  <div class="hero pat">
    <div>
      <div class="kicker">${esc(s.hero.kicker)}</div>
      <h1>${isAr() ? s.hero.title.replace('الحكايات', '<em>الحكايات</em>') : 'A scent told the way <em>stories</em> are told'}</h1>
      <p>${isAr() ? esc(s.hero.sub) : 'Concentrated perfume oils inspired by Abbasid Baghdad: amber, musk, saffron and sandalwood. Filled fresh after your order, delivered to your door.'}</p>
      <div class="cta"><a class="btn" href="#/shop">${t('discover')}</a><a class="btn ghost" href="#/shop?sort=best">${t('bestBtn')}</a></div>
      <p style="font-size:11.5px;margin-top:14px;letter-spacing:1px">${t('heroNote')}</p>
    </div>
    <div class="bottle">${bottle('#4a2d12', 250, 420)}</div>
  </div>
  <div class="trust">
    <div><b>${t('trust1')}</b>${t('trust1s')}</div><div><b>${t('trust2')}</b>${t('trust2s')}</div>
    <div><b>${t('trust3')}</b>${t('trust3s')}</div><div><b>${t('trust4')}</b>${t('trust4s')}</div>
  </div>
  <div class="wrap" style="padding-top:22px">${policyBox('home')}</div>
  ${homeSections(best)}
  <section style="padding-top:0">
    <div class="sechead"><div><h2>${t('whyTitle')}</h2><div class="sub">${t('whySub')}</div></div></div>
    <div class="why">
      <div><h3>${t('why1')}</h3><p>${t('why1p')}</p></div>
      <div><h3>${t('why2')}</h3><p>${t('why2p')}</p></div>
      <div><h3>${t('why3')}</h3><p>${t('why3p')}</p></div>
    </div>
  </section>
  <section style="padding-top:0">
    <div class="sechead"><div><h2>${t('reviews')}</h2><div class="sub">${t('reviewsSub')}</div></div></div>
    <div class="rev">
      <div><span class="stars">★★★★★</span><p>${isAr() ? 'عنبر بغداد ثابت طول اليوم وريحته مش تقليدية. طلبت ٥٠ مل ووصلت في ٣ أيام.' : 'Amber of Baghdad lasted all day. Ordered 50 ml, arrived in three days.'}</p><b>${isAr() ? 'أحمد ع. — الإسكندرية' : 'Ahmed A. — Alexandria'}</b></div>
      <div><span class="stars">★★★★★</span><p>${isAr() ? 'التغليف تحفة، والدفع عند الاستلام وفيه رسالة تأكيد على واتساب.' : 'Beautiful packaging, cash on delivery, WhatsApp confirmation.'}</p><b>${isAr() ? 'منة الله س. — القاهرة' : 'Mennah S. — Cairo'}</b></div>
      <div><span class="stars">★★★★★</span><p>${isAr() ? 'جربت عود الموصل وليل الكرخ، الفرق واضح في الثبات.' : 'Tried Oud of Mosul and Night of Karkh, the longevity is clear.'}</p><b>${isAr() ? 'كريم م. — المنصورة' : 'Karim M. — Mansoura'}</b></div>
    </div>
  </section>`;
}

function homeSections(all) {
  const secs = [['men', t('men')], ['women', t('women')], ['unisex', t('unisex')]];
  let html = '';
  secs.forEach(([g, label]) => {
    const l = all.filter(p => p.gender === g);
    if (!l.length) return;
    html += `<section><div class="sechead"><div><h2>${label}</h2><div class="sub">${l.length} ${isAr() ? 'عطر' : 'perfumes'}</div></div><a href="#/shop?g=${g}">${isAr() ? 'كل ' + label : 'All ' + label} ←</a></div>
    <div class="grid">${l.slice(0, 4).map(productCard).join('')}</div></section>`;
  });
  return html || `<section><div class="sechead"><div><h2>${t('collection')}</h2></div><a href="#/shop">${t('allProducts')} ←</a></div><div class="grid">${all.slice(0, 4).map(productCard).join('')}</div></section>`;
}

const PAGE = 24;
function shopFiltered() {
  const q = new URLSearchParams((location.hash.split('?')[1] || ''));
  const g = q.get('g') || ''; const sort = q.get('sort') || 'new';
  let list = DB.products.filter(p => p.active);
  if (g === 'men' || g === 'women' || g === 'unisex') list = list.filter(p => p.gender === g);
  const term = (UI.q || '').trim().toLowerCase();
  if (term) list = list.filter(p => [p.ar, p.en, p.ref, p.famAr, p.famEn].join(' ').toLowerCase().includes(term));
  if (sort === 'low') list = list.slice().sort((a, b) => minPrice(a) - minPrice(b));
  if (sort === 'high') list = list.slice().sort((a, b) => minPrice(b) - minPrice(a));
  if (sort === 'best') list = list.slice().sort((a, b) => (b.badgeAr === 'الأكثر مبيعًا') - (a.badgeAr === 'الأكثر مبيعًا'));
  return list;
}
function shopListHTML() {
  const list = shopFiltered(); const n = UI.limit || PAGE;
  const more = list.length > n ? `<div style="text-align:center;margin:24px 0"><button class="btn ghost" onclick="showMore()">${isAr() ? 'عرض المزيد' : 'Show more'} (${list.length - n})</button></div>` : '';
  return `<div class="grid">${list.slice(0, n).map(productCard).join('') || '<div class="empty">' + (isAr() ? 'لا يوجد منتجات مطابقة' : 'No products found') + '</div>'}</div>${more}`;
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
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${sc('new', t('sortNew'))}${sc('low', t('sortLow'))}${sc('high', t('sortHigh'))}</div>
    </div>
    <div class="filters">${chip('', t('filterAll'))}${chip('men', t('men'))}${chip('women', t('women'))}${chip('unisex', t('unisex'))}
      <input class="sbox" type="search" placeholder="${isAr() ? 'ابحث عن عطر…' : 'Search…'}" value="${esc(UI.q || '')}" oninput="onSearch(this.value)" aria-label="${t('search')}"></div>
    <div id="plist">${shopListHTML()}</div>
    <div style="height:40px"></div>
  </div>`;
}

function viewProduct(id) {
  const p = DB.products.find(x => x.id === id);
  if (!p) return '<div class="empty">المنتج غير موجود · <a href="#/shop">المتجر</a></div>';
  const sel = UI.size[p.id] ?? (p.variants.find(v => v.stock > 0) || p.variants[0]).ml;
  const v = p.variants.find(x => x.ml === sel) || p.variants[0];
  const related = DB.products.filter(x => x.id !== p.id).sort((a, b) => (b.gender === p.gender) - (a.gender === p.gender)).slice(0, 4);
  return `
  <div class="crumb"><a href="#/">${t('home')}</a> / <a href="#/shop">${t('shop')}</a> / ${esc(pname(p))}</div>
  <div class="pdp">
    <div class="gallery">${pimg(p, 300, 480)}</div>
    <div>
      <h1>${esc(pname(p))}</h1>
      <div class="en">${esc(p.en)} · EAU DE PARFUM</div>
      <div class="rate"><span class="stars">★★★★★</span><span>4.8 (86)</span><span>·</span><span style="color:${totalStock(p) ? 'var(--ok)' : 'var(--bad)'}">${totalStock(p) ? t('available') : t('out')}</span></div>
      <div class="prices"><b>${nf(v.price)} ${cur()}</b>${v.ml === 50 ? `<s>${nf(Math.round(v.price * 1.16))} ${cur()}</s>` : ''}</div>
      <div style="font-size:12px;color:var(--mut);margin-bottom:14px">${esc(p.descAr)}</div>
      ${p.ref ? `<div class="refl" style="font-size:13px">${isAr() ? 'المرجع' : 'Reference'}: <b>${esc(p.ref)}</b></div>` : ''}${p.aging ? `<div class="refl" style="font-size:13px">${esc(agingText(p.aging))}</div>` : ''}
      <div style="font-size:11.5px;color:var(--mut);margin-bottom:6px">${t('size')}</div>
      <div class="opt">${p.variants.map(x => `<button class="${x.ml === sel ? 'on' : ''}" ${x.stock ? '' : 'disabled'} onclick="pickSize('${p.id}',${x.ml})">${x.ml}ml<b>${nf(x.price)} ${cur()}</b></button>`).join('')}</div>
      <div class="row2">
        <div class="qty"><button onclick="pdpQty(-1)">−</button><b id="pdpQty">1</b><button onclick="pdpQty(1)">+</button></div>
        <button class="btn" style="flex:1" onclick="addPdp('${p.id}',${sel})" ${v.stock ? '' : 'disabled'}>${v.stock ? t('addCart') : t('out')}</button>
      </div>
      <div class="note">${t('codNote', { n: nf(DB.settings.freeShip) })}</div>
      ${policyBox()}
      <div class="pyramid">
        <div><b>${t('top')}</b>${esc(p.notes.top.join('، '))}</div>
        <div><b>${t('heart')}</b>${esc(p.notes.heart.join('، '))}</div>
        <div><b>${t('base')}</b>${esc(p.notes.base.join('، '))}</div>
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

function viewCart() {
  const items = DB.cart.items;
  const sub = cartSubtotal(); const disc = cartDiscount(sub);
  const after = sub - disc;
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
            <div class="meta"><b>${esc(pname(p))}</b><small>${i.ml}ml · ${nf(v.price)} ${cur()}</small>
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
        ${disc ? `<div class="li"><span>${t('discount')} (${esc(DB.cart.coupon)})</span><span style="color:var(--ok)">− ${nf(disc)}</span></div>` : ''}
        <div class="li"><span>${t('ship')} — ${esc(gov)}</span><span>${ship ? nf(ship) : t('freeShip')}</span></div>
        <div class="li total"><span>${t('total')}</span><span>${nf(total)} ${cur()}</span></div>
        ${items.length ? policyBox() : ''}
        ${toFree > 0 && items.length ? `<div class="hint" style="margin:8px 0">${t('addMore', { n: nf(toFree) })}</div>` : ''}
        <div class="field" style="margin-top:12px"><label>${t('coupon')}</label>
          <div class="row2"><input id="cpn" placeholder="MOSULI10" value="${esc(DB.cart.coupon || '')}"><button class="btn ghost sm" onclick="applyCoupon()">${t('apply')}</button></div>
        </div>
        <button class="btn wide" style="margin-top:10px" ${items.length ? '' : 'disabled'} onclick="go('#/checkout')">${t('checkout')}</button>
      </div>
    </div>
  </div>`;
}
function applyCoupon() {
  if (DB.live) { toast('الكوبونات غير متاحة حاليًا'); return; }
  const code = ($('#cpn').value || '').trim().toUpperCase();
  const cp = DB.coupons.find(c => c.code === code && c.active);
  if (!cp || cartSubtotal() < cp.min) { toast(t('couponBad')); return; }
  DB.cart.coupon = code; save(); render(); toast(t('couponOk'));
}

function viewCheckout() {
  const items = DB.cart.items;
  if (!items.length) return '<div class="empty">' + t('emptyCart') + ' · <a href="#/shop">' + t('continue') + '</a></div>';
  const sub = cartSubtotal(); const disc = cartDiscount(sub); const after = sub - disc;
  const gov = DB.cart.gov || 'القاهرة'; const ship = shipFeeFor(gov, after); const total = after + ship;
  const pay = DB.cart.pay || 'cod';
  return `
  <div class="two-col">
    <div class="panel">
      <div class="ph"><b>${t('contactInfo')}</b><a href="#/cart" class="hint">${t('back')}</a></div>
      <div class="pb">
        <div class="two">
          <div class="field"><label>${t('name')} <i>*</i></label><input id="f_name" value="${esc(DB.cart.name || '')}" placeholder="${isAr() ? 'الاسم الثلاثي' : 'Full name'}"></div>
          <div class="field"><label>${t('phone')} <i>*</i></label><input id="f_phone" inputmode="numeric" value="${esc(DB.cart.phone || '')}" placeholder="01xxxxxxxxx"></div>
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
        <div class="li" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px"><span>${t('subtotal')}</span><span>${nf(sub)}</span></div>
        ${disc ? `<div class="li"><span>${t('discount')}</span><span style="color:var(--ok)">− ${nf(disc)}</span></div>` : ''}
        <div class="li"><span>${t('ship')} — ${esc(gov)}</span><span>${ship ? nf(ship) : t('freeShip')}</span></div>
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
  if (DB.live) c.coupon = null;
  const sub = cartSubtotal(); const disc = cartDiscount(sub); const after = sub - disc;
  const ship = shipFeeFor(c.gov, after);
  const order = {
    id: 'o' + uid(), no: '', ts: Date.now(),
    customer: { name: c.name.trim(), phone: c.phone.trim(), gov: c.gov, city: c.city || '', address: c.addr.trim(), notes: c.notes || '' },
    items: c.items.map(i => { const p = DB.products.find(x => x.id === i.pid); const v = p.variants.find(x => x.ml === i.ml); return { pid: i.pid, ml: i.ml, qty: i.qty, price: v.price, name: p.ar }; }),
    subtotal: sub, discount: disc, ship, total: after + ship, pay: c.pay || 'cod', status: 'new',
    history: [{ status: 'new', ts: Date.now() }]
  };
  if (DB.live && typeof cloudSendOrder === 'function') {
    UI.busy = true;
    const btn = document.querySelector('button[onclick="placeOrder()"]'); if (btn) btn.disabled = true;
    DB.counter += 1; order.no = String(DB.counter);
    const res = await cloudSendOrder(order);
    UI.busy = false; if (btn) btn.disabled = false;
    if (!res.ok) {
      DB.counter -= 1;
      const m = res.network ? 'تعذّر إرسال الطلب. تأكد من الإنترنت وجرّب مرة أخرى.' : (CLOUD_ERR[res.error] || 'تعذّر إتمام الطلب. جرّب مرة أخرى.');
      const bx = $('#cerr'); if (bx) bx.textContent = m;
      if (res.error === 'NOT_AVAILABLE' || res.error === 'OUT_OF_STOCK') cloudSync();
      return;
    }
    if (res.order_no) order.no = String(res.order_no);
    if (res.total != null) { order.total = Number(res.total); order.subtotal = Number(res.subtotal); order.ship = Number(res.shipping); order.discount = 0; }
    order.synced = true;
  } else {
    DB.counter += 1; order.no = String(DB.counter);
  }
  order.items.forEach(i => { const p = DB.products.find(x => x.id === i.pid); const v = p.variants.find(x => x.ml === i.ml); v.stock = Math.max(0, v.stock - i.qty); });
  DB.orders.unshift(order);
  DB.cart = { items: [], coupon: null, name: c.name, phone: c.phone, gov: c.gov, city: c.city, addr: c.addr, pay: c.pay };
  save(); go('#/done/' + order.id);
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
