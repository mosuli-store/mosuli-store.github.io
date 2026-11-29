'use strict';
/* ===== MOSULI store — admin ===== */

const STATUS_FLOW = ['new', 'confirmed', 'preparing', 'shipped', 'delivered'];
const ST_LABEL = { new: 'جديد', confirmed: 'مؤكد', preparing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي', returned: 'مرتجع' };
const PAY_LABEL = { cod: 'الدفع عند الاستلام', vodafone: 'فودافون كاش', instapay: 'إنستاباي', bank: 'تحويل بنكي' };
const owner = () => DB.team.find(u => u.role === 'owner') || DB.team[0];

function adminShell(parts) {
  const sub = parts[0] || 'dashboard';
  if (sub === 'invoice') return invoicePage(parts[1]);
  const titles = { dashboard: 'لوحة التحكم', orders: 'الطلبات', products: 'المنتجات', coupons: 'الكوبونات', shipping: 'الشحن والمحافظات', customers: 'العملاء', team: 'الفريق والصلاحيات', settings: 'الإعدادات' };
  const counts = { orders: DB.orders.filter(o => o.status === 'new').length };
  const nav = (href, key, icon) => `<a href="#/admin/${href}" class="${sub === href ? 'on' : ''}">${icon} ${titles[key]}${counts[key] ? `<span class="cnt">${counts[key]}</span>` : ''}</a>`;
  let body = '';
  if (sub === 'dashboard') body = aDash();
  else if (sub === 'orders') body = parts[1] ? aOrder(parts[1]) : aOrders();
  else if (sub === 'products') body = aProducts();
  else if (sub === 'coupons') body = aCoupons();
  else if (sub === 'shipping') body = aShipping();
  else if (sub === 'customers') body = aCustomers();
  else if (sub === 'team') body = aTeam();
  else if (sub === 'settings') body = aSettings();
  else body = '<div class="empty">غير موجود</div>';
  return `
  <div class="adm">
    <div class="side">
      <div class="brand"><b>موصلي</b><span>MOSULI</span></div>
      <div class="grp">البيع</div>
      ${nav('dashboard', 'dashboard', '◈')}${nav('orders', 'orders', '✉')}${nav('customers', 'customers', '☺')}${nav('coupons', 'coupons', '▤')}
      <div class="grp">الكتالوج</div>
      ${nav('products', 'products', '✦')}
      <div class="grp">العمليات</div>
      ${nav('shipping', 'shipping', '⛟')}${nav('team', 'team', '◍')}${nav('settings', 'settings', '⚙')}
      <div class="grp">المتجر</div>
      <a href="#/">↗ عرض المتجر</a>
    </div>
    <div class="amain">
      <div class="atop">
        <span class="hint">${new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <div class="who"><span>${esc(owner().name)} · مالك</span><div class="av">${esc(owner().name.slice(0, 1))}</div></div>
      </div>
      <div class="abody">${body}</div>
    </div>
  </div>`;
}

/* ---------- dashboard ---------- */
function aDash() {
  const today = new Date().toISOString().slice(0, 10);
  const live = DB.orders.filter(o => o.status !== 'cancelled' && o.status !== 'returned');
  const todayOrders = live.filter(o => new Date(o.ts).toISOString().slice(0, 10) === today);
  const todaySales = todayOrders.reduce((s, o) => s + o.total, 0);
  const avg = live.length ? Math.round(live.reduce((s, o) => s + o.total, 0) / live.length) : 0;
  const pending = DB.orders.filter(o => o.status === 'new').length;
  const low = [];
  DB.products.forEach(p => p.variants.forEach(v => { if (v.stock <= 3) low.push({ p, v }); }));
  const days = [...Array(7)].map((_, k) => {
    const d = new Date(Date.now() - (6 - k) * 864e5);
    const key = d.toISOString().slice(0, 10);
    const sum = live.filter(o => new Date(o.ts).toISOString().slice(0, 10) === key).reduce((s, o) => s + o.total, 0);
    return { key, sum, label: d.toLocaleDateString('ar-EG', { weekday: 'short' }) };
  });
  const max = Math.max(1, ...days.map(d => d.sum));
  const recent = DB.orders.slice(0, 6);
  return `
  <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px">
    <h2 style="font-size:21px">لوحة التحكم</h2><span class="hint">آخر تحديث: الآن</span>
  </div>
  <div class="kpis">
    <div class="kpi"><small>مبيعات اليوم</small><b>${nf(todaySales)} ج.م</b><i>${todayOrders.length} طلب اليوم</i></div>
    <div class="kpi"><small>طلبات تحتاج تأكيد</small><b>${pending}</b><i>${DB.orders.filter(o => o.status === 'confirmed').length} مؤكد للشحن</i></div>
    <div class="kpi"><small>متوسط الطلب</small><b>${nf(avg)} ج.م</b><i>${live.length} طلب إجمالي</i></div>
    <div class="kpi"><small>مقاسات مخزونها منخفض</small><b>${low.length}</b><i style="color:var(--warn)">راجع المخزون</i></div>
  </div>
  <div class="cols">
    <div class="panel">
      <div class="ph"><b>آخر الطلبات</b><a href="#/admin/orders" class="hint">كل الطلبات ←</a></div>
      <table><thead><tr><th style="width:64px">الطلب</th><th>العميل</th><th>المحافظة</th><th>الإجمالي</th><th style="width:96px">الحالة</th></tr></thead>
      <tbody>${recent.map(o => `<tr onclick="go('#/admin/orders/${o.id}')" style="cursor:pointer">
        <td style="color:var(--gold2)">#${o.no}</td><td>${esc(o.customer.name)}</td><td>${esc(o.customer.gov)}</td>
        <td>${nf(o.total)}</td><td><span class="st ${o.status}">${ST_LABEL[o.status]}</span></td></tr>`).join('') || '<tr><td colspan="5" class="hint">لا يوجد طلبات بعد</td></tr>'}</tbody></table>
    </div>
    <div>
      <div class="panel"><div class="ph"><b>مبيعات آخر ٧ أيام</b><span class="hint">${nf(days.reduce((s, d) => s + d.sum, 0))} ج.م</span></div>
        <div class="bars">${days.map(d => `<div style="height:${Math.max(2, Math.round(d.sum / max * 100))}%" title="${nf(d.sum)}"></div>`).join('')}</div>
        <div style="display:flex;gap:8px;padding:0 14px 12px">${days.map(d => `<span style="flex:1;text-align:center;font-size:9.5px;color:#6f665c">${d.label}</span>`).join('')}</div></div>
      <div class="panel" style="margin-top:14px"><div class="ph"><b>مخزون منخفض</b><a href="#/admin/products" class="hint">إدارة ←</a></div>
        <div class="team" style="padding:8px 16px 14px">
          ${low.slice(0, 5).map(x => `<div class="mem"><div class="av" style="font-size:10px">${x.v.ml}</div><div>${esc(x.p.ar)}<small>${x.v.ml}ml — متبقي ${x.v.stock}</small></div><span class="tag" style="margin-inline-start:auto">${x.v.stock === 0 ? 'نفد' : 'منخفض'}</span></div>`).join('') || '<div class="hint">كل المقاسات متوفرة</div>'}
        </div></div>
    </div>
  </div>`;
}

/* ---------- orders ---------- */
function aOrders() {
  const f = UI.ordFilter || 'all';
  const list = DB.orders.filter(o => f === 'all' ? true : o.status === f);
  const chip = (v, l) => `<button class="chip ${f === v ? 'on' : ''}" onclick="UI.ordFilter='${v}';render()">${l}</button>`;
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="font-size:21px">الطلبات</h2>
    <span class="hint">${DB.orders.length} طلب · ${nf(DB.orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0))} ج.م</span></div>
  <div class="filters">${chip('all', 'الكل')}${chip('new', 'جديد')}${chip('confirmed', 'مؤكد')}${chip('preparing', 'قيد التجهيز')}${chip('shipped', 'تم الشحن')}${chip('delivered', 'تم التسليم')}${chip('cancelled', 'ملغي')}</div>
  <div class="panel"><table><thead><tr><th style="width:64px">الطلب</th><th>العميل</th><th>المحافظة</th><th>المنتجات</th><th style="width:80px">الإجمالي</th><th style="width:110px">الدفع</th><th style="width:100px">الحالة</th></tr></thead>
  <tbody>${list.map(o => `<tr onclick="go('#/admin/orders/${o.id}')" style="cursor:pointer">
    <td style="color:var(--gold2)">#${o.no}</td>
    <td>${esc(o.customer.name)}<div class="hint">${esc(o.customer.phone)}</div></td>
    <td>${esc(o.customer.gov)}</td>
    <td class="hint">${o.items.map(i => esc(i.name) + ' ' + i.ml + 'ml ×' + i.qty).join(' · ')}</td>
    <td>${nf(o.total)}</td><td class="hint">${PAY_LABEL[o.pay]}</td>
    <td><span class="st ${o.status}">${ST_LABEL[o.status]}</span></td></tr>`).join('') || '<tr><td colspan="7" class="hint">لا يوجد طلبات في هذه الحالة</td></tr>'}</tbody></table></div>`;
}

function aOrder(id) {
  const o = DB.orders.find(x => x.id === id);
  if (!o) return '<div class="empty">الطلب غير موجود</div>';
  const nextIdx = STATUS_FLOW.indexOf(o.status);
  const next = nextIdx >= 0 && nextIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[nextIdx + 1] : null;
  const waText = encodeURIComponent(`طلب #${o.no} — ${o.customer.name} — ${o.total} ج.م`);
  return `
  <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
    <a href="#/admin/orders" class="btn ghost sm">← الطلبات</a>
    <h2 style="font-size:21px">طلب #${o.no}</h2><span class="st ${o.status}">${ST_LABEL[o.status]}</span>
  </div>
  <div class="cols">
    <div class="panel">
      <div class="ph"><b>المنتجات</b><span class="hint">${dateAr(o.ts)} · ${timeAr(o.ts)}</span></div>
      <table><thead><tr><th>المنتج</th><th style="width:60px">المقاس</th><th style="width:50px">الكمية</th><th style="width:80px">السعر</th><th style="width:80px">الإجمالي</th></tr></thead>
      <tbody>${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.ml}ml</td><td>${i.qty}</td><td>${nf(i.price)}</td><td>${nf(i.price * i.qty)}</td></tr>`).join('')}</tbody></table>
      <div class="pb sum">
        <div class="li"><span>المجموع</span><span>${nf(o.subtotal)}</span></div>
        ${o.discount ? `<div class="li"><span>الخصم</span><span style="color:var(--ok)">− ${nf(o.discount)}</span></div>` : ''}
        <div class="li"><span>الشحن</span><span>${o.ship ? nf(o.ship) : 'مجاني'}</span></div>
        <div class="li total"><span>الإجمالي</span><span>${nf(o.total)} ج.م</span></div>
        <div class="hint" style="margin-top:6px">طريقة الدفع: ${PAY_LABEL[o.pay]}</div>
      </div>
    </div>
    <div>
      <div class="panel"><div class="ph"><b>العميل</b></div><div class="pb">
        <div class="li"><span>الاسم</span><span>${esc(o.customer.name)}</span></div>
        <div class="li"><span>الموبايل</span><span dir="ltr">${esc(o.customer.phone)}</span></div>
        <div class="li"><span>المحافظة</span><span>${esc(o.customer.gov)}</span></div>
        <div class="li"><span>المدينة</span><span>${esc(o.customer.city || '—')}</span></div>
        <div class="li" style="align-items:flex-start"><span>العنوان</span><span style="max-width:60%">${esc(o.customer.address)}</span></div>
        ${o.customer.notes ? `<div class="li"><span>ملاحظات</span><span>${esc(o.customer.notes)}</span></div>` : ''}
      </div></div>
      <div class="panel" style="margin-top:14px"><div class="ph"><b>تحديث الحالة</b></div><div class="pb">
        ${next ? `<button class="btn wide" onclick="setStatus('${o.id}','${next}')">نقل إلى: ${ST_LABEL[next]}</button>` : ''}
        <div class="row2" style="margin-top:10px;flex-wrap:wrap">
          <button class="btn ghost sm" onclick="setStatus('${o.id}','cancelled')">إلغاء الطلب</button>
          ${o.status === 'delivered' ? `<button class="btn ghost sm" onclick="setStatus('${o.id}','returned')">تسجيل مرتجع</button>` : ''}
          <a class="btn ghost sm" target="_blank" href="https://wa.me/${DB.settings.wa}?text=${waText}">واتساب</a>
          <a class="btn ghost sm" href="#/admin/invoice/${o.id}">فاتورة</a>
        </div>
        <div class="hint" style="margin-top:10px">سجل الحالة: ${o.history.map(h => ST_LABEL[h.status] + ' ' + dateAr(h.ts)).join(' ← ')}</div>
      </div></div>
    </div>
  </div>`;
}

function setStatus(id, st) {
  const o = DB.orders.find(x => x.id === id); if (!o || o.status === st) return;
  if ((st === 'cancelled' || st === 'returned') && o.status !== 'cancelled' && o.status !== 'returned') {
    o.items.forEach(i => { const p = DB.products.find(x => x.id === i.pid); if (!p) return; const v = p.variants.find(x => x.ml === i.ml); if (v) v.stock += i.qty; });
  }
  o.status = st; o.history.push({ status: st, ts: Date.now() }); save(); render(); toast('تم تحديث الحالة: ' + ST_LABEL[st]);
}

/* ---------- products ---------- */
function aProducts() {
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="font-size:21px">المنتجات والمقاسات</h2>
    <span class="hint">${DB.products.length} منتج · ${DB.products.reduce((s, p) => s + totalStock(p), 0)} عبوة في المخزون</span></div>
  <div class="panel"><table>
    <thead><tr><th style="width:38%">المنتج</th><th>المقاس</th><th style="width:90px">السعر</th><th style="width:80px">المخزون</th><th style="width:90px">الحالة</th><th style="width:70px"></th></tr></thead>
    <tbody>${DB.products.map(p => p.variants.map((v, vi) => `<tr>
      ${vi === 0 ? `<td rowspan="${p.variants.length}"><b>${esc(p.ar)}</b><div class="hint">${esc(p.en)} · ${esc(p.famAr)}</div><div class="hint">المرجع الداخلي: ${esc(p.ref)}</div></td>` : ''}
      <td>${v.ml} ml</td>
      <td><input type="number" value="${v.price}" style="padding:5px 8px" onchange="setPrice('${p.id}',${v.ml},this.value)"></td>
      <td><input type="number" value="${v.stock}" style="padding:5px 8px;${v.stock <= 3 ? 'border-color:var(--warn)' : ''}" onchange="setStock('${p.id}',${v.ml},this.value)"></td>
      ${vi === 0 ? `<td rowspan="${p.variants.length}"><span class="st ${p.active ? 'delivered' : 'cancelled'}">${p.active ? 'منشور' : 'مخفي'}</span></td>
        <td rowspan="${p.variants.length}"><button class="btn ghost sm" onclick="toggleProduct('${p.id}')">${p.active ? 'إخفاء' : 'نشر'}</button></td>` : ''}
    </tr>`).join('')).join('')}</tbody></table></div>
  <p class="hint" style="margin-top:10px">الأسعار والمخزون قابلين للتعديل مباشرة. الأسماء التجارية هنا مؤقتة (أسماء موصلي) والمرجع الداخلي هو الزيت اللي تحته، لحد ما تقرر الأسماء النهائية.</p>`;
}
function setPrice(pid, ml, val) { const p = DB.products.find(x => x.id === pid); const v = p.variants.find(x => x.ml === ml); v.price = Math.max(0, +val || 0); save(); toast('تم تحديث السعر'); }
function setStock(pid, ml, val) { const p = DB.products.find(x => x.id === pid); const v = p.variants.find(x => x.ml === ml); v.stock = Math.max(0, Math.round(+val || 0)); save(); render(); }
function toggleProduct(pid) { const p = DB.products.find(x => x.id === pid); p.active = !p.active; save(); render(); }

/* ---------- coupons ---------- */
function aCoupons() {
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="font-size:21px">الكوبونات</h2>
    <button class="btn sm" onclick="addCouponModal()">+ كوبون جديد</button></div>
  <div class="panel"><table><thead><tr><th style="width:140px">الكود</th><th>النوع</th><th style="width:100px">القيمة</th><th style="width:110px">أقل طلب</th><th style="width:90px">الحالة</th><th style="width:80px"></th></tr></thead>
  <tbody>${DB.coupons.map((c, i) => `<tr><td style="color:var(--gold2)">${esc(c.code)}</td><td>${c.type === 'percent' ? 'نسبة مئوية' : 'مبلغ ثابت'}</td>
    <td>${c.type === 'percent' ? c.value + '%' : nf(c.value) + ' ج.م'}</td><td>${c.min ? nf(c.min) : '—'}</td>
    <td><span class="st ${c.active ? 'delivered' : 'cancelled'}">${c.active ? 'مفعّل' : 'موقوف'}</span></td>
    <td><button class="btn ghost sm" onclick="delCoupon(${i})">حذف</button></td></tr>`).join('') || '<tr><td colspan="6" class="hint">لا يوجد كوبونات</td></tr>'}</tbody></table></div>`;
}
function addCouponModal() {
  modal('كوبون جديد', `
    <div class="form-grid">
      <div class="field"><label>الكود</label><input id="c_code" placeholder="MOSULI20"></div>
      <div class="field"><label>النوع</label><select id="c_type"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت</option></select></div>
      <div class="field"><label>القيمة</label><input id="c_val" type="number" value="10"></div>
      <div class="field"><label>أقل قيمة طلب</label><input id="c_min" type="number" value="0"></div>
    </div>`, `<button class="btn" onclick="saveCoupon()">حفظ</button><button class="btn ghost" onclick="closeModal()">إلغاء</button>`);
}
function saveCoupon() {
  const code = ($('#c_code').value || '').trim().toUpperCase();
  if (!code) return toast('اكتب الكود');
  DB.coupons.push({ code, type: $('#c_type').value, value: +$('#c_val').value || 0, min: +$('#c_min').value || 0, active: true });
  save(); closeModal(); render(); toast('تم إضافة الكوبون');
}
function delCoupon(i) { DB.coupons.splice(i, 1); save(); render(); }

/* ---------- shipping ---------- */
function aShipping() {
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="font-size:21px">الشحن والمحافظات</h2>
    <span class="hint">شحن مجاني فوق ${nf(DB.settings.freeShip)} ج.م</span></div>
  <div class="panel"><table><thead><tr><th>المحافظة</th><th style="width:120px">سعر الشحن</th><th style="width:90px">مفعّل</th></tr></thead>
  <tbody>${DB.shipping.map((s, i) => `<tr><td>${esc(s.gov)}</td>
    <td><input type="number" value="${s.fee}" style="padding:5px 8px" onchange="DB.shipping[${i}].fee=+this.value||0;save()"></td>
    <td><input type="checkbox" ${s.active !== false ? 'checked' : ''} style="width:16px;height:16px" onchange="DB.shipping[${i}].active=this.checked;save()"></td></tr>`).join('')}</tbody></table></div>`;
}

/* ---------- customers ---------- */
function aCustomers() {
  const map = {};
  DB.orders.forEach(o => {
    const k = o.customer.phone;
    if (!map[k]) map[k] = { name: o.customer.name, phone: k, gov: o.customer.gov, orders: 0, total: 0, last: 0 };
    map[k].orders += 1; map[k].total += o.total; map[k].last = Math.max(map[k].last, o.ts);
  });
  const rows = Object.values(map).sort((a, b) => b.total - a.total);
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="font-size:21px">العملاء</h2><span class="hint">${rows.length} عميل</span></div>
  <div class="panel"><table><thead><tr><th>العميل</th><th>الموبايل</th><th>المحافظة</th><th style="width:70px">الطلبات</th><th style="width:100px">إجمالي الشراء</th><th style="width:90px">آخر طلب</th></tr></thead>
  <tbody>${rows.map(r => `<tr><td>${esc(r.name)}</td><td dir="ltr">${esc(r.phone)}</td><td>${esc(r.gov)}</td><td>${r.orders}</td><td>${nf(r.total)} ج.م</td><td class="hint">${dateAr(r.last)}</td></tr>`).join('') || '<tr><td colspan="6" class="hint">لا يوجد عملاء بعد</td></tr>'}</tbody></table></div>`;
}

/* ---------- team ---------- */
function aTeam() {
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="font-size:21px">الفريق والصلاحيات</h2>
    <button class="btn sm" onclick="addMemberModal()">+ إضافة عضو</button></div>
  <div class="panel"><table><thead><tr><th>العضو</th><th>الإيميل</th><th style="width:100px">الدور</th><th>الصلاحيات</th><th style="width:80px"></th></tr></thead>
  <tbody>${DB.team.map((u, i) => `<tr><td>${esc(u.name)}${u.role === 'owner' ? '<span class="tag">أنت</span>' : ''}</td><td dir="ltr" class="hint">${esc(u.email)}</td>
    <td>${u.role === 'owner' ? 'مالك' : u.role === 'admin' ? 'أدمن' : 'مساعد'}</td>
    <td class="hint">${u.role === 'owner' ? 'كل الصلاحيات' : u.perms.map(p => PERM_LABEL[p]).join(' · ') || '—'}</td>
    <td>${u.role === 'owner' ? '' : `<button class="btn ghost sm" onclick="delMember(${i})">حذف</button>`}</td></tr>`).join('')}</tbody></table></div>
  <p class="hint" style="margin-top:10px">المالك (${esc(owner().email)}) كل الصلاحيات ومايتحذفش. المساعد بيشوف الطلبات والمنتجات بس ومابيشوفش الإعدادات ولا الفريق ولا التقارير المالية.</p>`;
}
const PERM_LABEL = { orders: 'الطلبات', products: 'المنتجات', coupons: 'الكوبونات', shipping: 'الشحن', customers: 'العملاء', reports: 'التقارير', team: 'الفريق', settings: 'الإعدادات' };
function addMemberModal() {
  modal('إضافة عضو للفريق', `
    <div class="form-grid">
      <div class="field"><label>الاسم</label><input id="m_name"></div>
      <div class="field"><label>الإيميل</label><input id="m_email" placeholder="name@gmail.com"></div>
      <div class="field"><label>الدور</label><select id="m_role"><option value="helper">مساعد</option><option value="admin">أدمن</option></select></div>
    </div>
    <div class="field" style="margin-top:10px"><label>الصلاحيات</label>
      <div style="display:flex;flex-wrap:wrap;gap:10px">
        ${PERMS.map(p => `<label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" value="${p}" ${['orders', 'products'].includes(p) ? 'checked' : ''} style="width:15px;height:15px"> ${PERM_LABEL[p]}</label>`).join('')}
      </div></div>`,
    `<button class="btn" onclick="saveMember()">إضافة</button><button class="btn ghost" onclick="closeModal()">إلغاء</button>`);
}
function saveMember() {
  const name = ($('#m_name').value || '').trim(); const email = ($('#m_email').value || '').trim();
  if (!name || !email.includes('@')) return toast('اكتب الاسم والإيميل');
  const perms = $$('#modalbg input[type=checkbox]:checked').map(c => c.value);
  DB.team.push({ id: 'u' + uid(), name, email, role: $('#m_role').value, perms, active: true });
  save(); closeModal(); render(); toast('تمت إضافة العضو');
}
function delMember(i) { if (DB.team[i].role === 'owner') return; DB.team.splice(i, 1); save(); render(); }

/* ---------- settings ---------- */
function aSettings() {
  const s = DB.settings;
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="font-size:21px">الإعدادات</h2></div>
  <div class="cols" style="grid-template-columns:1fr 1fr">
    <div class="panel"><div class="ph"><b>بيانات المتجر</b></div><div class="pb">
      <div class="field"><label>اسم المتجر</label><input id="s_name" value="${esc(s.name)}"></div>
      <div class="field"><label>رقم واتساب (بصيغة دولية)</label><input id="s_wa" value="${esc(s.wa)}" dir="ltr" placeholder="2010xxxxxxxx"></div>
      <div class="field"><label>حد الشحن المجاني (ج.م)</label><input id="s_free" type="number" value="${s.freeShip}"></div>
      <button class="btn" onclick="saveSettings()">حفظ</button>
    </div></div>
    <div class="panel"><div class="ph"><b>البيانات</b></div><div class="pb">
      <p class="hint">ده ملف معاينة على المتصفح: كل البيانات محفوظة محليًا على الجهاز اللي بتفتح منه. النسخة الحقيقية هتكون على السيرفر مع تسجيل دخول لكل مستخدم.</p>
      <button class="btn ghost" onclick="exportJSON()">تصدير نسخة (JSON)</button>
      <button class="btn ghost" style="margin-top:8px" onclick="if(confirm('إرجاع البيانات التجريبية؟')){resetDB();render();}">إرجاع البيانات التجريبية</button>
    </div></div>
  </div>`;
}
function saveSettings() {
  DB.settings.name = $('#s_name').value.trim() || 'MOSULI';
  DB.settings.wa = $('#s_wa').value.replace(/\D/g, '') || DB.settings.wa;
  DB.settings.freeShip = Math.max(0, +$('#s_free').value || 0);
  save(); toast('تم الحفظ');
}
function exportJSON() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mosuli-store-backup.json'; a.click();
}

/* ---------- invoice ---------- */
function invoicePage(id) {
  const o = DB.orders.find(x => x.id === id);
  if (!o) return '<div class="empty">الطلب غير موجود</div>';
  setTimeout(() => { try { window.print(); } catch (e) { } }, 400);
  return `
  <div style="max-width:760px;margin:24px auto;padding:24px;border:1px solid var(--line);background:#0d0a11">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px">
      <div><div class="brand"><b>موصلي</b><span>MOSULI</span></div></div>
      <div style="text-align:left;font-size:12px;color:var(--mut)">فاتورة رقم <b style="color:var(--gold2)">#${o.no}</b><br>${dateAr(o.ts)} · ${timeAr(o.ts)}</div>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:14px;color:#ded4c5">
      <div>${esc(o.customer.name)}<br>${esc(o.customer.phone)}<br>${esc(o.customer.gov)} — ${esc(o.customer.address)}</div>
      <div style="text-align:left">${PAY_LABEL[o.pay]}<br>${ST_LABEL[o.status]}</div>
    </div>
    <table><thead><tr><th>المنتج</th><th>المقاس</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
    <tbody>${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.ml}ml</td><td>${i.qty}</td><td>${nf(i.price)}</td><td>${nf(i.price * i.qty)}</td></tr>`).join('')}</tbody></table>
    <div class="sum" style="margin-top:14px">
      <div class="li"><span>المجموع</span><span>${nf(o.subtotal)} ج.م</span></div>
      ${o.discount ? `<div class="li"><span>الخصم</span><span>− ${nf(o.discount)} ج.م</span></div>` : ''}
      <div class="li"><span>الشحن</span><span>${o.ship ? nf(o.ship) : 'مجاني'} ج.م</span></div>
      <div class="li total"><span>الإجمالي</span><span>${nf(o.total)} ج.م</span></div>
    </div>
    <div class="noprint" style="margin-top:18px;display:flex;gap:10px">
      <button class="btn" onclick="window.print()">طباعة</button>
      <a class="btn ghost" href="#/admin/orders/${o.id}">رجوع للطلب</a>
    </div>
  </div>`;
}

/* ---------- boot ---------- */
window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', () => { render(); });
