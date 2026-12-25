'use strict';
/* ===== MOSULI store — core: data, storage, i18n, router, shell ===== */
const LS_KEY = 'mosuli_store_v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => Number(n || 0).toLocaleString('en-US');
const uid = () => Math.random().toString(36).slice(2, 7) + Date.now().toString(36).slice(-4);
const todayISO = () => new Date().toISOString().slice(0, 10);
const dateAr = ts => new Date(ts).toLocaleDateString('ar-EG', { day: '2-digit', month: 'short' });
const timeAr = ts => new Date(ts).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

const GOVS = [
  ['القاهرة', 20], ['الجيزة', 20], ['القليوبية', 20], ['الإسكندرية', 20], ['الدقهلية', 20],
  ['الشرقية', 20], ['الغربية', 20], ['المنوفية', 20], ['البحيرة', 20], ['كفر الشيخ', 20],
  ['دمياط', 20], ['بورسعيد', 20], ['الإسماعيلية', 20], ['السويس', 20], ['الفيوم', 20],
  ['بني سويف', 20], ['المنيا', 20], ['أسيوط', 20], ['سوهاج', 20], ['قنا', 20],
  ['الأقصر', 20], ['أسوان', 20], ['البحر الأحمر', 20], ['مطروح', 20], ['شمال سيناء', 20],
  ['جنوب سيناء', 20], ['الوادي الجديد', 20]
];

const PERMS = ['orders', 'products', 'coupons', 'shipping', 'customers', 'reports', 'team', 'settings'];

function seed() {
  return {
    settings: {
      name: 'MOSULI', nameAr: 'موصلي', wa: '201021282460', freeShip: 1000, currency: 'ج.م',
      demo: true, hero: { kicker: 'مجموعة ٢٠٢٦', title: 'عِطرٌ يُروى كما تُروى الحكايات', sub: 'زيوت عطرية مركّزة مستوحاة من عبَق بغداد العباسية: عنبر، مسك، زعفران، وخشب الصندل. معتّقة بعناية، وتوصلك لباب البيت.' }
    },
    products: [
      { id: 'p1', ar: 'عنبر بغداد', en: 'AMBER OF BAGHDAD', famAr: 'شرقي • دافئ', famEn: 'Oriental • Warm', gender: 'unisex', badgeAr: 'الأكثر مبيعًا', badgeEn: 'Bestseller', c: '#4a2d12', ref: 'خمرة', active: true,
        descAr: 'عنبر دافئ يفتح على القرفة والبرغموت، وينتهي بمسك وخشب الصندل. عطر مسائي بثبات طويل.',
        notes: { top: ['قرفة', 'جوزة الطيب', 'برغموت'], heart: ['تمر', 'برالين', 'زهر العسل'], base: ['عنبر', 'مسك', 'خشب الصندل', 'فانيلا'] },
        variants: [{ ml: 50, price: 250, stock: 9 }, { ml: 100, price: 450, stock: 4 }] },
      { id: 'p2', ar: 'نسيم الرصافة', en: 'BREEZE OF RUSAFА', famAr: 'خشبي • منعش', famEn: 'Woody • Fresh', gender: 'men', badgeAr: '', badgeEn: '', c: '#1c2b33', ref: 'سوفاج', active: true,
        descAr: 'برغموت وفلفل أسود على قلب من اللافندر، بقاعدة من Ambroxan وخشب الأرز. عطر نهاري نظيف.',
        notes: { top: ['برغموت', 'فلفل أسود'], heart: ['لافندر', 'يانسون'], base: ['Ambroxan', 'خشب الأرز', 'لبان'] },
        variants: [{ ml: 50, price: 250, stock: 6 }, { ml: 100, price: 450, stock: 0 }] },
      { id: 'p3', ar: 'زعفران دار السلام', en: 'SAFFRON OF DAR AS-SALAM', famAr: 'شرقي • توابلي', famEn: 'Oriental • Spicy', gender: 'men', badgeAr: 'جديد', badgeEn: 'New', c: '#3d2412', ref: 'وان مليون', active: true,
        descAr: 'زعفران وقرفة فوق قلب من الورد الدمشقي، وقاعدة عنبرية حلوة. حضور قوي للمناسبات.',
        notes: { top: ['زعفران', 'قرفة', 'جريب فروت'], heart: ['ورد دمشقي', 'ياسمين'], base: ['عنبر', 'جلد', 'باتشولي'] },
        variants: [{ ml: 50, price: 250, stock: 12 }, { ml: 100, price: 450, stock: 3 }] },
      { id: 'p4', ar: 'ليل الكرخ', en: 'NIGHT OF KARKH', famAr: 'خشبي • حمضي', famEn: 'Woody • Citrus', gender: 'men', badgeAr: '', badgeEn: '', c: '#152a3a', ref: 'بلو دي شانيل', active: true,
        descAr: 'ليمون وبرغموت على قلب من الزنجبيل، بقاعدة من خشب الصندل والعنبر. أنيق وهادئ.',
        notes: { top: ['ليمون', 'برغموت', 'نعناع'], heart: ['زنجبيل', 'ياسمين'], base: ['خشب الصندل', 'عنبر', 'مسك'] },
        variants: [{ ml: 50, price: 250, stock: 7 }, { ml: 100, price: 450, stock: 2 }] },
      { id: 'p5', ar: 'عود الموصل', en: 'OUD OF MOSUL', famAr: 'عودي • عنبري', famEn: 'Oud • Amber', gender: 'unisex', badgeAr: '', badgeEn: '', c: '#33202b', ref: 'ديور أوم إنتنس', active: true,
        descAr: 'عود كمبودي وورد على قاعدة عنبر ومسك. عطر شتوي كثيف، يكفي منه رشتان.',
        notes: { top: ['ورد', 'فلفل وردي'], heart: ['عود كمبودي', 'باتشولي'], base: ['عنبر', 'مسك', 'فانيلا'] },
        variants: [{ ml: 50, price: 250, stock: 5 }, { ml: 100, price: 450, stock: 1 }] }
    ],
    coupons: [
    ],
    shipping: GOVS.map(([g, f]) => ({ gov: g, fee: f, active: true })),
    team: [
      { id: 'u1', name: 'مالك المتجر', email: 'owner@example.com', role: 'owner', perms: PERMS.slice(), active: true },
      { id: 'u2', name: 'مساعد المتجر', email: 'helper@example.com', role: 'helper', perms: ['orders', 'products'], active: true }
    ],
    orders: [],
    cart: { items: [], coupon: null, gov: 'القاهرة', pay: 'cod' },
    counter: 1042
  };
}

let DB = load();

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) { const d = JSON.parse(raw); try { const f = seed(); d.settings = Object.assign({}, d.settings, { freeShip: f.settings.freeShip, currency: f.settings.currency }); d.shipping = f.shipping; } catch (e) { } d.cart = d.cart || { items: [], coupon: null }; d.cart.gov = d.cart.gov || 'القاهرة'; d.cart.pay = d.cart.pay || 'cod'; d.cart.items = d.cart.items || []; return d; }
  } catch (e) { console.warn('load failed', e); }
  const d = seed();
  seedOrders(d);
  localStorage.setItem(LS_KEY, JSON.stringify(d));
  return d;
}
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(DB)); } catch (e) { console.warn(e); } }
function resetDB() { localStorage.removeItem(LS_KEY); DB = load(); }

function seedOrders(d) {
  const mk = (i, name, phone, gov, items, pay, status, daysAgo) => {
    const ts = Date.now() - daysAgo * 864e5 - i * 36e5;
    const lines = items.map(([pid, ml, qty]) => {
      const p = d.products.find(x => x.id === pid); const v = p.variants.find(x => x.ml === ml);
      return { pid, ml, qty, price: v.price, name: p.ar };
    });
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const ship = (d.shipping.find(s => s.gov === gov) || { fee: 20 }).fee;
    const no = 1038 + i;
    return { id: 'seed' + i, no: String(no), ts, customer: { name, phone, gov, city: '', address: '—', notes: '' }, items: lines, subtotal, discount: 0, ship, total: subtotal + ship, pay, status, history: [{ status, ts }] };
  };
  d.orders = [
    mk(0, 'منة الله سامي', '01001234567', 'القاهرة', [['p1', 50, 1], ['p2', 50, 1]], 'cod', 'new', 0),
    mk(1, 'أحمد عبد الله', '01112223344', 'الإسكندرية', [['p4', 100, 1]], 'cod', 'shipped', 1),
    mk(2, 'كريم مصطفى', '01223334455', 'المنصورة'.replace('المنصورة', 'الدقهلية'), [['p3', 50, 1]], 'instapay', 'delivered', 2),
    mk(3, 'سارة إبراهيم', '01098765432', 'الجيزة', [['p1', 50, 2]], 'cod', 'confirmed', 1),
    mk(4, 'يوسف حسن', '01555667788', 'الغربية', [['p5', 50, 1]], 'vodafone', 'preparing', 0)
  ];
  d.counter = 1042;
}

/* ===== i18n (storefront) ===== */
const I18N = {
  ar: {
    shop: 'المتجر', collections: 'المجموعات', best: 'الأكثر مبيعًا', about: 'عن موصلي', faq: 'الأسئلة', contact: 'تواصل',
    search: 'بحث', account: 'حسابي', cart: 'السلة', home: 'الرئيسية',
    discover: 'اكتشف المجموعة', bestBtn: 'الأكثر مبيعًا',
    heroNote: 'تركيز عالٍ • معتّق بعناية',
    trust1: 'الدفع عند الاستلام', trust1s: 'تدفع لما يوصلك', trust2: 'توصيل ٢-٤ أيام', trust2s: 'لكل محافظات مصر',
    trust3: 'ضمان الأصالة', trust3s: 'تركيز وثبات مضمون', trust4: 'استرجاع ١٤ يومًا', trust4s: 'مع تستر مجاني ٣ مل',
    collection: 'المجموعة', collectionSub: 'اختياراتنا من كل قسم', allProducts: 'كل العطور',
    whyTitle: 'لماذا موصلي', whySub: 'مش مجرد عطر في زجاجة',
    why1: 'تعتيق', why1p: 'كل عطر عندنا بيتعتّق من ٣ شهور لحد ٦ شهور على حسب نوعه، عشان الريحة تستقر وتثبت أكتر.',
    why2: 'تركيز عالٍ', why2p: 'زيوت عطرية خام عالية التركيز، ثبات لأكبر عدد من الساعات',
    why3: 'أحجام العبوات', why3p: '٥٠ أو ١٠٠ مل، مع تستر مجاني ٣ مل مع كل زجاجة.',
    shopTitle: 'كل العطور', shopSub: 'معتّقة بعناية، تركيز عالٍ',
    filterAll: 'الكل', men: 'رجالي', women: 'حريمي', unisex: 'للجنسين', sort: 'ترتيب',
    sortNew: 'الأحدث', sortLow: 'الأرخص', sortHigh: 'الأغلى',
    from: 'من', available: 'متاح', out: 'نفد',
    size: 'الحجم', qty: 'الكمية', addCart: 'أضف للسلة', added: 'تمت الإضافة للسلة',
    codNote: 'الدفع عند الاستلام متاح · التوصيل ٢-٤ أيام عمل · الشحن 20 جنيه، ومجاني للطلبات بقيمة {n} جنيه أو أكثر',
    top: 'المقدمة', heart: 'القلب', base: 'القاعدة',
    acc1: 'التركيز والثبات', acc1v: 'عالٍ', acc2: 'المكونات', acc2v: 'زيوت عطرية، كحول عطري',
    acc3: 'الشحن والاسترجاع', acc3v: '٢-٤ أيام · استرجاع ١٤ يومًا', related: 'ممكن يعجبك كمان',
    cartTitle: 'السلة', emptyCart: 'السلة فاضية', continue: 'أكمل التسوق', coupon: 'كود خصم', apply: 'تطبيق',
    subtotal: 'المجموع', discount: 'الخصم', ship: 'الشحن', total: 'الإجمالي', checkout: 'إتمام الطلب',
    freeShip: 'شحن مجاني', addMore: 'أضف {n} جنيه للشحن المجاني', couponBad: 'الكود غير صالح أو أقل من الحد الأدنى',
    couponOk: 'تم تطبيق الكود', checkoutTitle: 'إتمام الطلب', contactInfo: 'بيانات التوصيل',
    name: 'الاسم بالكامل', phone: 'رقم الموبايل', gov: 'المحافظة', city: 'المدينة / الحي', address: 'العنوان بالتفصيل', notes: 'ملاحظات (اختياري)',
    payTitle: 'طريقة الدفع', payCod: 'الدفع عند الاستلام', payCodS: 'تدفع للمندوب كاش أو بالكارت عند التسليم',
    payWallet: 'فودافون كاش / إنستاباي', payWalletS: 'تحوّل المبلغ وتأكد الطلب على واتساب',
    payBank: 'تحويل بنكي', payBankS: 'ترفع صورة الإيصال بعد الطلب',
    placeOrder: 'تأكيد الطلب', confirmNote: 'هنكلمك على واتساب لتأكيد الطلب قبل الشحن',
    required: 'مطلوب', badPhone: 'اكتب رقم موبايل مصري صحيح (١١ رقم يبدأ ب 01)',
    doneTitle: 'تم تسجيل طلبك', doneSub: 'طلبك رقم {no}. هنكلمك على واتساب لتأكيده قبل الشحن.',
    orderNo: 'رقم الطلب', payMethod: 'طريقة الدفع', status: 'الحالة', items: 'المنتجات',
    trackTitle: 'تتبع طلبك', trackSub: 'اكتب رقم الموبايل اللي طلبت بيه', track: 'اعرض طلباتي',
    noOrders: 'مفيش طلبات بالرقم ده', myOrders: 'طلباتي',
    stNew: 'جديد', stConfirmed: 'مؤكد', stPreparing: 'قيد التجهيز', stShipped: 'تم الشحن', stDelivered: 'تم التسليم', stCancelled: 'ملغي', stReturned: 'مرتجع',
    waConfirm: 'أكد الطلب على واتساب', print: 'طباعة الفاتورة', back: 'رجوع'
  },
  en: {
    shop: 'Shop', collections: 'Collections', best: 'Bestsellers', about: 'About', faq: 'FAQ', contact: 'Contact',
    search: 'Search', account: 'Account', cart: 'Cart', home: 'Home',
    discover: 'Discover the collection', bestBtn: 'Bestsellers',
    heroNote: 'High concentration • carefully aged',
    trust1: 'Cash on delivery', trust1s: 'Pay when it arrives', trust2: '2-4 day delivery', trust2s: 'All over Egypt',
    trust3: 'Authenticity', trust3s: 'Guaranteed concentration', trust4: '14-day returns', trust4s: 'With a free 3 ml tester',
    collection: 'The collection', collectionSub: 'Our picks from every section', allProducts: 'All perfumes',
    whyTitle: 'Why MOSULI', whySub: 'More than a bottle',
    why1: 'Aging', why1p: 'Every perfume is aged from 3 up to 6 months depending on its type, so the scent settles and lasts.',
    why2: 'High concentration', why2p: 'Highly concentrated raw perfume oils, lasting for as many hours as possible',
    why3: 'Bottle sizes', why3p: '50 or 100 ml, with a free 3 ml tester in every bottle.',
    shopTitle: 'All perfumes', shopSub: 'Carefully aged, high concentration',
    filterAll: 'All', men: 'Men', women: 'Women', unisex: 'Unisex', sort: 'Sort',
    sortNew: 'Newest', sortLow: 'Price up', sortHigh: 'Price down',
    from: 'from', available: 'In stock', out: 'Sold out',
    size: 'Size', qty: 'Quantity', addCart: 'Add to cart', added: 'Added to cart',
    codNote: 'Cash on delivery available · 2-4 working days · shipping is 20 EGP, free on orders of {n} EGP or more',
    top: 'Top', heart: 'Heart', base: 'Base',
    acc1: 'Concentration', acc1v: 'High', acc2: 'Ingredients', acc2v: 'Perfume oils, perfumer alcohol',
    acc3: 'Shipping & returns', acc3v: '2-4 days · 14-day returns', related: 'You may also like',
    cartTitle: 'Cart', emptyCart: 'Your cart is empty', continue: 'Continue shopping', coupon: 'Coupon code', apply: 'Apply',
    subtotal: 'Subtotal', discount: 'Discount', ship: 'Shipping', total: 'Total', checkout: 'Checkout',
    freeShip: 'Free shipping', addMore: 'Add {n} EGP for free shipping', couponBad: 'Invalid code or below minimum',
    couponOk: 'Coupon applied', checkoutTitle: 'Checkout', contactInfo: 'Delivery details',
    name: 'Full name', phone: 'Mobile number', gov: 'Governorate', city: 'City / district', address: 'Full address', notes: 'Notes (optional)',
    payTitle: 'Payment method', payCod: 'Cash on delivery', payCodS: 'Pay the courier cash or by card',
    payWallet: 'Vodafone Cash / InstaPay', payWalletS: 'Transfer and confirm on WhatsApp',
    payBank: 'Bank transfer', payBankS: 'Upload the receipt after ordering',
    placeOrder: 'Place order', confirmNote: 'We will confirm on WhatsApp before shipping',
    required: 'Required', badPhone: 'Enter a valid Egyptian mobile (11 digits starting 01)',
    doneTitle: 'Order received', doneSub: 'Order {no}. We will confirm on WhatsApp before shipping.',
    orderNo: 'Order no.', payMethod: 'Payment', status: 'Status', items: 'Items',
    trackTitle: 'Track your order', trackSub: 'Enter the mobile number you ordered with', track: 'Show my orders',
    noOrders: 'No orders for this number', myOrders: 'My orders',
    stNew: 'New', stConfirmed: 'Confirmed', stPreparing: 'Preparing', stShipped: 'Shipped', stDelivered: 'Delivered', stCancelled: 'Cancelled', stReturned: 'Returned',
    waConfirm: 'Confirm on WhatsApp', print: 'Print invoice', back: 'Back'
  }
};
const t = (k, vars) => {
  let s = (I18N[UI.lang] || I18N.ar)[k] ?? I18N.ar[k] ?? k;
  if (vars) Object.keys(vars).forEach(v => s = s.replace('{' + v + '}', vars[v]));
  return s;
};
const isAr = () => UI.lang === 'ar';
const pname = p => isAr() ? p.ar : p.en;
const cur = () => isAr() ? DB.settings.currency : 'EGP';
const noteEn = n => (!isAr() && window.NOTES_EN && window.NOTES_EN[String(n).trim()]) ? window.NOTES_EN[String(n).trim()] : String(n);
const famEnOf = p => String(p.famAr || '').split('•').map(x => x.trim()).filter(Boolean).map(noteEn).join(' • ');
const pfam = p => isAr() ? p.famAr : famEnOf(p);

/* ===== UI state + router ===== */
const UI = { lang: 'ar', route: '', filters: { gender: '', sort: 'new' }, size: {}, modal: null };
/* keep the visitor's language choice across reloads */
try { if (DB && DB.lang === 'en') UI.lang = 'en'; } catch (e) { }

function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

function parseRoute() {
  const h = location.hash.replace(/^#/, '') || '/';
  return h.split('?')[0].split('/').filter(Boolean);
}

function render() {
  const parts = parseRoute();
  UI.route = parts.join('/');
  document.documentElement.lang = UI.lang;
  document.body.dir = isAr() ? 'rtl' : 'ltr';
  const app = $('#app');
  try {
    if (parts[0] === 'admin') {
      /* the storefront has no real admin: the owner's manager is a separate app */
      const MGR = 'https://7elhawary-art.github.io/mosuli-cloud/';
      app.innerHTML = '<div class="empty" style="padding:40px 20px;text-align:center">' +
        '<p style="margin-bottom:16px">لوحة تحكم المتجر في تطبيق الإدارة المنفصل. جاري التحويل…</p>' +
        '<p><a class="btn" href="' + MGR + '">افتح تطبيق الإدارة</a></p></div>';
      try { location.replace(MGR); } catch (e) { }
    }
    else app.innerHTML = storeShell(parts);
  } catch (e) {
    console.error(e);
    app.innerHTML = '<div class="empty">حصل خطأ في العرض: ' + esc(e.message) + '</div>';
  }
  window.scrollTo(0, 0);
  const c = $('#cartCount'); if (c) { c.textContent = cartCount(); if (c.parentElement) c.parentElement.classList.toggle('z', !cartCount()); }
}

function storeShell(parts) {
  const view = parts[0] || '';
  let body = '';
  if (!view) body = viewHome();
  else if (view === 'shop') body = viewShop();
  else if (view === 'p') body = viewProduct(parts[1]);
  else if (view === 'cart') body = viewCart();
  else if (view === 'checkout') body = viewCheckout();
  else if (view === 'done') body = viewDone(parts[1]);
  else if (view === 'track') body = viewTrack();
  else if (view === 'login') body = viewLogin();
  else if (view === 'register') body = viewRegister();
  else if (view === 'forgot') body = viewForgot();
  else if (view === 'account') body = viewAccount();
  else if (view === 'orders') body = viewOrders();
  else if (view === 'wishlist') body = viewWishlist();
  else if (view === 'return') body = viewReturnForm(parts[1]);
  else if (view === 'returns') body = viewReturns();
  else if (view === 'contact') body = viewContact();
  else if (view === 'shipping') body = viewShipping();
  else if (view === 'admin') body = adminShell([]);
  else body = '<div class="empty">الصفحة غير موجودة · <a href="#/">الرئيسية</a></div>';
  return headerHTML() + body + footerHTML();
}

function headerHTML() {
  const nav = [['#/', 'home'], ['#/shop', 'shop'], ['#/shop?g=unisex', 'collections'], ['#/shop?sort=best', 'best']];
  return `
  <div class="bar">${t('trust1')} <span>•</span> ${t('trust2')} <span>•</span> <i class="nw">${isAr() ? `شحن مجاني للطلبات بقيمة ${DB.settings.freeShip} جنيه أو أكثر` : `Free shipping on orders of ${DB.settings.freeShip} EGP or more`}</i></div>
  <header>
    <a class="brand" href="#/"><b>موصلي</b><span>MOSULI</span></a>
    <nav>${nav.map(([h, k], i) => `<a href="${h}" class="${i === 0 && !UI.route ? 'on' : ''}">${t(k)}</a>`).join('')}</nav>
    <div class="hicons">
      <a href="#/wishlist" class="wishlink" aria-label="${isAr() ? 'المفضلة' : 'Wishlist'}">♡<b id="wcnt">${wishCount() ? ' ' + wishCount() : ''}</b></a>
      <button onclick="goOrders()" class="ordbtn">${isAr() ? 'الطلبات' : 'Orders'}</button>
      <button onclick="srchOpen()" title="${isAr() ? 'بحث' : 'Search'}" aria-label="${isAr() ? 'بحث' : 'Search'}" class="srchbtn">🔍 ${isAr() ? 'بحث' : 'Search'}</button>
      <button onclick="toggleLang()" title="language">${isAr() ? 'EN' : 'ع'}</button>
      <a href="${DB.live ? (typeof authUser === 'function' && authUser() ? '#/account' : '#/login') : '#/track'}" style="color:inherit">${t('account')}</a>
      <button class="cartbtn${cartCount() ? '' : ' z'}" onclick="go('#/cart')" aria-label="${t('cart')}" title="${t('cart')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2 11h10.4l2-8H6.2"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/></svg><b id="cartCount">${cartCount()}</b></button>
    </div>
  </header>`;
}

function footerHTML() {
  return `
  <footer>
    <div><div class="brand"><b>موصلي</b><span>MOSULI</span></div>
      <p style="margin-top:10px">${isAr() ? 'زيوت عطرية فاخرة مستوحاة من عبق الحضارة العباسية. تعتيق بعناية، تركيز عالٍ، وتوصيل لكل مصر.' : 'Luxury perfume oils inspired by Abbasid-era Arabian perfumery. Carefully aged, shipped across Egypt.'}</p>
      <div class="pay"><span>${t('payCod')}</span><span>${isAr() ? 'فودافون كاش' : 'Vodafone Cash'}</span><span>InstaPay</span><span>${t('payBank')}</span></div></div>
    <div><h4>${t('shop')}</h4><a href="#/shop">${t('allProducts')}</a><a href="#/shop?g=men">${t('men')}</a><a href="#/shop?g=women">${t('women')}</a><a href="#/shop?g=unisex">${t('unisex')}</a></div>
    <div><h4>${isAr() ? 'المساعدة' : 'Help'}</h4><a href="/bundle.html">${isAr() ? 'حزم موصلي' : 'Bundles'}</a><a href="#/track">${t('trackTitle')}</a><a href="#/returns">${isAr() ? 'سياسة الاسترجاع' : 'Returns & tester policy'}</a><a href="#/shipping">${isAr() ? 'الشحن والدفع' : 'Shipping & payment'}</a></div>
    <div><h4>${t('contact')}</h4><a href="#/contact">${isAr() ? 'تواصل معنا' : 'Contact us'}</a><a href="mailto:msuli.st0re@gmail.com" dir="ltr" style="unicode-bidi:plaintext">msuli.st0re@gmail.com</a><a>WhatsApp</a><a>Instagram</a><a>TikTok</a><a id="pwaBtn" href="javascript:void(0)" onclick="pwaInstall()" style="display:none">${isAr() ? 'ثبّت المتجر على شاشتك' : 'Install the store app'}</a></div>
  </footer>
  ${DB.live ? '' : `<div class="demo">${isAr() ? 'نسخة معاينة — الأسعار والبيانات تجريبية' : 'Preview build — prices and data are placeholders'}</div>`}`;
}

function toggleLang() { UI.lang = isAr() ? 'en' : 'ar'; try { DB.lang = UI.lang; save(); } catch (e) { } render(); }
function toast(msg) {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200);
}
function modal(title, bodyHTML, footHTML) {
  const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'modalbg';
  bg.innerHTML = `<div class="modal"><div class="mh"><b>${title}</b><button class="btn ghost sm" onclick="closeModal()">✕</button></div><div class="mb">${bodyHTML}</div><div class="mf">${footHTML || ''}</div></div>`;
  document.body.appendChild(bg);
}
function closeModal() { const m = $('#modalbg'); if (m) m.remove(); }

/* ===== cart helpers ===== */
const cartCount = () => (DB.cart.items || []).reduce((s, i) => s + i.qty, 0);
const cartSubtotal = () => DB.cart.items.reduce((s, i) => {
  const p = DB.products.find(x => x.id === i.pid); if (!p) return s;
  const v = p.variants.find(x => x.ml === i.ml); return s + (v ? v.price * i.qty : 0);
}, 0);
/* Bundle discount: the number always comes from the server (store_bundle_discount), never computed here. */
let _bdBusy = false;
function bundleFetch() {
  const items = DB.cart.items || [];
  if (!items.length) { DB.cart.bdisc = 0; DB.cart.bdsig = ''; return; }
  const sig = cartSig();
  if (DB.cart.bdsig === sig || _bdBusy) return;
  _bdBusy = true;
  const payload = items.map(i => ({ product_id: (DB.products.find(p => p.id === i.pid) || {}).cid || i.pid, size_ml: i.ml, qty: i.qty }));
  cloudRpc('store_bundle_discount', { items: payload }).then(r => {
    _bdBusy = false;
    const v = Number(r);
    if (isFinite(v)) { DB.cart.bdisc = v; DB.cart.bdsig = cartSig(); save(); render(); }
  }).catch(() => { _bdBusy = false; });
}
/* Best bundle tier for one size, straight from the server rules table (used for the product-page hint). */
function bundleRuleFor(ml, stock) {
  const rs = (DB.bundleRules || []).filter(r => Number(r.size_ml) === Number(ml) && Number(r.qty) <= Number(stock || 0));
  rs.sort((a, b) => Number(a.qty) - Number(b.qty));
  return rs[0] || null;
}
function cartBundleDiscount() {
  if (!DB.cart.items || !DB.cart.items.length) return 0;
  if (DB.cart.bdsig !== cartSig()) { bundleFetch(); return 0; }
  return Number(DB.cart.bdisc) || 0;
}
function cartDiscount(sub) {
  const c = DB.cart.coupon; if (!c) return 0;
  if (DB.live) return (DB.cart.cdisc && DB.cart.csig === cartSig()) ? Number(DB.cart.cdisc) : 0;
  const cp = DB.coupons.find(x => x.code === c && x.active); if (!cp) return 0;
  if (sub < cp.min) return 0;
  return cp.type === 'percent' ? Math.round(sub * cp.value / 100) : cp.value;
}
function shipFeeFor(gov, subAfterDiscount) {
  if (subAfterDiscount >= DB.settings.freeShip) return 0;
  if (DB.live && DB.cart.coupon && DB.cart.cdisc && DB.cart.csig === cartSig()) return 0; /* coupon gives free shipping */
  const row = DB.shipping.find(s => s.gov === gov && s.active !== false);
  return row ? row.fee : 20;
}
function addToCart(pid, ml, qty) {
  const p = DB.products.find(x => x.id === pid); if (!p) return;
  const v = p.variants.find(x => x.ml === ml); if (!v || v.stock <= 0) return toast(t('out'));
  const line = DB.cart.items.find(i => i.pid === pid && i.ml === ml);
  const have = line ? line.qty : 0;
  if (have + qty > v.stock) { toast(isAr() ? 'الكمية المتاحة ' + v.stock : 'Only ' + v.stock + ' left'); return; }
  if (line) line.qty += qty; else DB.cart.items.push({ pid, ml, qty });
  save(); render();
  /* the bottle flying to the cart is the confirmation; the text toast is only for reduced-motion */
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) toast(t('added'));
}
function setQty(idx, qty) {
  const it = DB.cart.items[idx]; if (!it) return;
  const p = DB.products.find(x => x.id === it.pid); const v = p && p.variants.find(x => x.ml === it.ml);
  if (qty <= 0) { DB.cart.items.splice(idx, 1); }
  else if (v && qty > v.stock) { it.qty = v.stock; toast(isAr() ? 'الكمية المتاحة ' + v.stock : 'Only ' + v.stock + ' left'); }
  else it.qty = qty;
  save(); render();
}

/* ===== shared bits ===== */
function bottle(c, w = 150, h = 250) {
  return `<svg width="${w}" height="${h}" viewBox="0 0 150 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="g1${c.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".45" stop-color="#100c14"/><stop offset="1" stop-color="${c}"/></linearGradient>
  <linearGradient id="g2${c.slice(1)}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a1c"/><stop offset=".4" stop-color="#c9a227"/><stop offset="1" stop-color="#7a5c16"/></linearGradient>
  <linearGradient id="gl${c.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.16)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient></defs>
  <ellipse cx="75" cy="238" rx="52" ry="7" fill="rgba(0,0,0,.55)"/>
  <rect x="63" y="26" width="24" height="16" rx="2" fill="url(#g2${c.slice(1)})"/>
  <rect x="58" y="40" width="34" height="12" rx="1" fill="#20160a"/>
  <rect x="34" y="52" width="82" height="182" rx="8" fill="url(#g1${c.slice(1)})" stroke="rgba(201,162,39,.45)"/>
  <rect x="34" y="52" width="82" height="182" rx="8" fill="url(#gl${c.slice(1)})"/>
  <rect x="42" y="112" width="66" height="60" fill="none" stroke="rgba(201,162,39,.35)"/>
  <text x="75" y="132" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="11" letter-spacing="3.4" fill="#e8cf8f">MOSULI</text>
  <text x="75" y="152" text-anchor="middle" font-family="Amiri, serif" font-size="12" fill="#e8cf8f">موصلي</text>
  <line x1="52" y1="160" x2="98" y2="160" stroke="rgba(201,162,39,.35)"/>
  <text x="75" y="230" text-anchor="middle" font-family="Cairo, sans-serif" font-size="7.5" letter-spacing="1.5" fill="rgba(232,207,143,.55)">EAU DE PARFUM</text></svg>`;
}

const minPrice = p => Math.min(...p.variants.map(v => v.price));
const totalStock = p => p.variants.reduce((s, v) => s + v.stock, 0);

const IMG = {};
const POLICY_AR = 'مع كل زجاجة (٥٠ أو ١٠٠ مل) تستر مجاني حجمه حوالي ٣ مل. جرّب التستر أولًا، ولو لم يعجبك العطر لا تستخدم الزجاجة الكبيرة وأرجعها خلال ١٤ يومًا.';
const POLICY_EN = 'Every bottle (50 or 100 ml) comes with a free tester of about 3 ml. Try the tester first. If you do not like the scent, do not use the big bottle and return it within 14 days.';
const policyShort = () => isAr() ? POLICY_AR : POLICY_EN;
function policyBox(extra) {
  return `<div class="policy ${extra || ''}"><b>${isAr() ? 'تستر مجاني ٣ مل مع كل زجاجة' : 'Free 3 ml tester with every bottle'}</b><span>${esc(policyShort())}</span> <a href="#/returns">${isAr() ? 'سياسة الاسترجاع' : 'Returns & tester policy'}</a></div>`;
}
function viewReturns() {
  return isAr() ? `<div class="wrap rp" style="padding:30px 18px;max-width:820px">
  <h1>سياسة الاسترجاع</h1>
  <h2>١. تستر مجاني مع كل زجاجة</h2><p>مع كل زجاجة حجم ٥٠ أو ١٠٠ مل تصلك عبوة تستر مجانية حجمها حوالي ٣ مل.</p>
  <h2>٢. جرّب التستر أولًا</h2><p>استخدم التستر لتجربة العطر. إذا أعجبك العطر، ابدأ باستخدام الزجاجة الكبيرة.</p>
  <h2>٣. لو لم يعجبك العطر</h2><p>إذا لم يعجبك العطر، أو لأي سبب آخر، لا تستخدم الزجاجة الكبيرة، ويمكنك إرجاعها.</p>
  <h2>٤. شروط الاسترجاع</h2><p>يُقبل الاسترجاع بهذه الشروط: يكون المنتج مغلقًا ولم يُستخدم، وفي عبوته الأصلية، وخلال ١٤ يومًا من تاريخ الاستلام. بعد مرور ١٤ يومًا لا يكون المتجر مسؤولًا.</p>
  <h2>٥. المنتج المفتوح أو المستخدم</h2><p>المنتج المفتوح أو المستخدم لا يُسترجع.</p>
  <h2>٦. كيف تطلب الاسترجاع</h2><p>من صفحة «الطلبات» اختر الطلب المسلّم واضغط «طلب مرتجع». اختر المنتجات وعدد الزجاجات التي تريد إرجاعها، ويمكنك إرجاع جزء من الطلب فقط أو الطلب كله. اكتب السبب وارفع صورًا للمنتج وهو مغلق، واختر طريقة الاسترداد. تتابع حالة كل طلب إرجاع من نفس الصفحة: بانتظار المراجعة، تم الاسترجاع، أو تم رفض المرتجع.</p>
  <h2>٧. الإرجاع الجزئي</h2><p>يمكنك تقديم أكثر من طلب إرجاع لنفس الطلب على مراحل، في حدود الكمية المتبقية وخلال ١٤ يومًا من الاستلام، بشرط ألا يكون لديك طلب إرجاع آخر بانتظار المراجعة لنفس الطلب.</p>
  <h2>٨. الاسترداد</h2><p>نرسل المبلغ فور التأكد من حالة المنتج، عن طريق فودافون كاش أو إنستاباي حسب اختيارك. المبلغ المسترد هو قيمة المنتجات المرتجعة فقط، ورسوم الشحن لا تُسترد.</p>
  <h2>٩. الطلبات بشحن مجاني</h2><p>إذا كان الطلب بشحن مجاني (بقيمة ١٠٠٠ جنيه أو أكثر)، تُخصم ٢٠ جنيهًا من المبلغ المسترد، وهي رسوم الشحن المعتادة. يُطبَّق الخصم مرة واحدة فقط لكل طلب، عند أول طلب إرجاع له، ولا يُخصم شيء في طلبات الإرجاع اللاحقة لنفس الطلب. طلب الإرجاع المرفوض لا يُحسب أولَ طلب.</p>
  <h2>١٠. أي تفاصيل أخرى</h2><p>لأي سؤال عن مصاريف شحن الإرجاع أو أي تفاصيل أخرى، تواصل معنا عبر واتساب أو على الإيميل: <a href="mailto:msuli.st0re@gmail.com" dir="ltr">msuli.st0re@gmail.com</a>.</p>
  <p><a class="btn" href="https://wa.me/${DB.settings.wa}" target="_blank" rel="noopener">تواصل معنا عبر واتساب</a> <a class="btn ghost" href="#/shop">تصفح العطور</a></p></div>`
  : `<div class="wrap rp" style="padding:30px 18px;max-width:820px">
  <h1>Returns & tester policy</h1>
  <h2>1. Free tester with every bottle</h2><p>Every 50 ml or 100 ml bottle comes with a free tester of about 3 ml.</p>
  <h2>2. Try the tester first</h2><p>Use the tester to try the scent. If you like it, start using the big bottle.</p>
  <h2>3. If you do not like it</h2><p>If you do not like the scent, or for any other reason, do not use the big bottle and you can return it.</p>
  <h2>4. Return conditions</h2><p>A return is accepted when the product is closed and unused, in its original packaging, within 14 days of delivery. After 14 days the store is not responsible.</p>
  <h2>5. Opened or used products</h2><p>Opened or used products cannot be returned.</p>
  <h2>6. How to request a return</h2><p>Open the "Orders" page, choose the delivered order and press "Request a return". Choose the products and the number of bottles you want to return. You can return part of the order or all of it. Write the reason, upload photos of the closed product, and choose the refund method. You can follow each return on the same page: Under review, Returned, or Return rejected.</p>
  <h2>7. Partial returns</h2><p>You can send more than one return request for the same order, in steps, within the remaining quantity and within 14 days of delivery, as long as no other return for that order is still under review.</p>
  <h2>8. Refund</h2><p>We send the refund as soon as we verify the product's condition, by Vodafone Cash or InstaPay as you choose. The refund is the value of the returned products only. Shipping is never refunded.</p>
  <h2>9. Orders with free shipping</h2><p>If the order had free shipping (1000 EGP or more), 20 EGP, the standard shipping fee, is deducted from the refund. The deduction applies once per order, on its first return only. Later returns for the same order have no deduction. A rejected return does not count as the first return.</p>
  <h2>10. Anything else</h2><p>For questions about return shipping cost or any other detail, contact us on WhatsApp or by email: <a href="mailto:msuli.st0re@gmail.com" dir="ltr">msuli.st0re@gmail.com</a>.</p>
  <p><a class="btn" href="https://wa.me/${DB.settings.wa}" target="_blank" rel="noopener">Contact us on WhatsApp</a></p></div>`;
}
function agingText(m) {
  m = Number(m || 0); if (!m) return '';
  if (!isAr()) return 'Aged ' + m + (m === 1 ? ' month' : ' months');
  if (m === 1) return 'معتّق شهر';
  if (m === 2) return 'معتّق شهرين';
  if (m <= 10) return 'معتّق ' + m + ' أشهر';
  return 'معتّق ' + m + ' شهرًا';
}
/* product picture: real photo (lazy loaded) when live, else the bottle drawing */
function pimg(p, w, h) {
  if (!DB.live || !p.cid) return bottle(p.c, w, h);
  const u = IMG[p.cid];
  if (u) return `<img src="${esc(u)}" alt="${esc(p.ar)}" loading="lazy" decoding="async">`;
  if (u === '') return bottle(p.c, w, h);
  return `<span class="pimg" data-cid="${esc(p.cid)}">${bottle(p.c, w, h)}</span>`;
}
let _imgObs, _imgQ = [], _imgBusy = 0;
function imgPump() {
  while (_imgBusy < 6 && _imgQ.length) {
    const el = _imgQ.shift(); const cid = el.dataset.cid; _imgBusy++;
    (IMG[cid] !== undefined ? Promise.resolve(IMG[cid]) : cloudGet(CLOUD.view + '?select=image_url&id=eq.' + encodeURIComponent(cid) + '&limit=1').then(r => (r[0] && r[0].image_url) || '').catch(() => ''))
      .then(u => { IMG[cid] = u; if (u && el.isConnected) { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.onload = () => { if (el.isConnected) el.replaceChildren(im); }; im.src = u; } })
      .finally(() => { _imgBusy--; imgPump(); });
  }
}
function lazyImages() {
  const els = $$('.pimg[data-cid]');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => { _imgQ.push(e); }); imgPump(); return; }
  _imgObs = _imgObs || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { _imgObs.unobserve(en.target); _imgQ.push(en.target); imgPump(); } }), { rootMargin: '300px' });
  els.forEach(e => { if (e.closest('.mq')) { _imgQ.push(e); } else _imgObs.observe(e); }); imgPump();
}
const _render0 = render;
render = function () { if (!DB.settings.wa || DB.settings.wa === '201000000000') DB.settings.wa = '201021282460'; _render0(); lazyImages(); if (typeof heroInit === 'function') heroInit(); if (typeof verLine === 'function') verLine(); if (typeof pageSounds === 'function') pageSounds(); if (typeof notifCards === 'function') notifCards(); if (typeof vipStripLoad === 'function') vipStripLoad(); };

function productCard(p) {
  const badge = isAr() ? p.badgeAr : p.badgeEn;
  const ag = agingText(p.aging);
  return `<div class="pcard">
    ${badge ? `<div class="badge">${esc(badge)}</div>` : ''}
    <div class="art" onclick="go('#/p/${p.id}')">${saleRibbon(p)}${pimg(p)}${wishBtn(p.id)}</div>
    <div class="body">
      <h3 onclick="go('#/p/${p.id}')">${esc(pname(p))}</h3>
      <div class="en">${esc(isAr() ? p.en : p.ar)}</div>
      <div class="fam">${esc(pfam(p))}</div>
      ${p.ref ? `<div class="refl">${isAr() ? 'المرجع' : 'Reference'}: ${esc(p.ref)}</div>` : ''}
      ${ag ? `<div class="refl">${esc(ag)}</div>` : ''}
      <div class="sizes">${p.variants.map(v => `<span class="${v.stock ? '' : 'out'}">${v.ml}ml</span>`).join('')}</div>
      ${offerBadge(minVar(p))}
      <div class="price"><b>${t('from')} ${nf(minPrice(p))} ${cur()}${offerOn(minVar(p)) ? ` <s>${nf(regOf(minVar(p)))} ${cur()}</s>` : ''}</b><i>${totalStock(p) ? t('available') : t('out')}</i></div>
    </div>
  </div>`;
}

function descHtml(d) {
  d = String(d || ''); let i = d.indexOf('ملاحظة:'); if (i < 0) i = d.indexOf('Note:');
  const main = i >= 0 ? d.slice(0, i).trim() : d, note = i >= 0 ? d.slice(i).trim() : '';
  return `<div class="pdesc"><p>${esc(main)}</p>${note ? `<p class="rep">${esc(note)}</p>` : ''}</div>`;
}

/* Grand-opening offer: regular prices are the user's rule (350 / 550). Offer price comes from the store. */
const regOf = v => v.reg || 0;
const offerOn = v => regOf(v) > v.price;
const arDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const saleRibbon = p => p && p.variants && p.variants.some(offerOn) ? `<span class="rib" aria-hidden="true"><b>${isAr() ? 'تخفيض' : 'SALE'}</b></span>` : '';
const offerBadge = v => offerOn(v) ? `<div class="obadge"><b>${isAr() ? 'عرض الافتتاح' : 'Opening offer'}</b><span>${isAr() ? 'خصم ' + arDigits(regOf(v) - v.price) + ' ج.م' : (regOf(v) - v.price) + ' EGP off'}</span></div>` : '';
const offerBox = extra => `<div class="offerbox ${extra || ''}"><b>${isAr() ? 'عرض الافتتاح' : 'Grand opening offer'}</b><span>${isAr() ? 'سعر افتتاح المتجر لفترة محدودة' : 'Store opening price for a limited time'}</span></div>`;
const minVar = p => p.variants.reduce((a, b) => (b.price < a.price ? b : a));

function viewContact() {
  const ar = isAr();
  return `<div class="wrap" style="padding-top:26px;max-width:720px"><div class="sechead"><div><h2>${ar ? 'تواصل معنا' : 'Contact us'}</h2><div class="sub">${ar ? 'يسعدنا نرد على أي سؤال عن العطور أو الطلبات.' : 'We are glad to answer any question about perfumes or orders.'}</div></div></div>
  <div class="panel"><div class="pb" style="display:grid;gap:16px">
    <div><b>${ar ? 'واتساب' : 'WhatsApp'}</b><div style="margin-top:8px"><a class="btn" href="https://wa.me/${DB.settings.wa}" target="_blank" rel="noopener">${ar ? 'تواصل معنا عبر واتساب' : 'Contact us on WhatsApp'}</a></div></div>
    <div><b>${ar ? 'الإيميل' : 'Email'}</b><div style="margin-top:8px"><a href="mailto:msuli.st0re@gmail.com" dir="ltr" style="color:var(--gold2);font-size:16px;display:inline-block;padding:8px 0">msuli.st0re@gmail.com</a></div></div>
  </div></div></div>`;
}

function viewShipping() {
  const ar = isAr(), F = nf(DB.settings.freeShip), W = DB.settings.wa;
  const rows = ar ? [
    ['الدفع', 'الدفع عند الاستلام متاح لكل الطلبات.'],
    ['مدة التوصيل', 'من ٢ إلى ٤ أيام عمل لكل محافظات مصر.'],
    ['رسوم الشحن', 'الشحن ٢٠ جنيه، ومجاني للطلبات بقيمة ' + F + ' جنيه أو أكثر.'],
    ['تتبع الطلب', 'تقدر تتابع طلبك من صفحة «الطلبات» بعد تسجيل الدخول، أو من «تتبع طلبك» برقم الطلب.'],
    ['التستر المجاني', 'مع كل زجاجة حجم ٥٠ أو ١٠٠ مل تصلك عبوة تستر مجانية حجمها حوالي ٣ مل.'],
    ['الاسترجاع', 'التفاصيل كاملة في صفحة سياسة الاسترجاع.'],
    ['أي استفسار آخر', 'تواصل معنا عبر واتساب.']
  ] : [
    ['Payment', 'Cash on delivery is available for all orders.'],
    ['Delivery time', '2 to 4 working days across all Egyptian governorates.'],
    ['Shipping fee', 'Shipping is 20 EGP, free on orders of ' + F + ' EGP or more.'],
    ['Order tracking', 'Track your order from the Orders page after you log in, or with "Track an order" using the order number.'],
    ['Free tester', 'Every 50 or 100 ml bottle comes with a free tester of about 3 ml.'],
    ['Returns', 'Full details are on the return policy page.'],
    ['Any other question', 'Contact us on WhatsApp.']
  ];
  return `<div class="wrap rp" style="padding:30px 18px;max-width:820px"><h1>${ar ? 'الشحن والدفع' : 'Shipping & payment'}</h1>
  ${rows.map(r => '<h2>' + r[0] + '</h2><p>' + r[1] + '</p>').join('')}
  <p><a class="btn" href="https://wa.me/${W}" target="_blank" rel="noopener">${ar ? 'تواصل معنا عبر واتساب' : 'Contact us on WhatsApp'}</a> <a class="btn ghost" href="#/returns">${ar ? 'سياسة الاسترجاع' : 'Return policy'}</a></p></div>`;
}
