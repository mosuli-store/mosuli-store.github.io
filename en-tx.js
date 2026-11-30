/* ===== English text for the Arabic-only screens (orders, returns, profile, coupon). Runs only when the store language is English. ===== */
(function () {
  const D = [
    ['كود الخصم غير صحيح أو غير متاح.', 'The coupon code is not valid or not available.'], ['كود الخصم منتهي.', 'The coupon code has expired.'],
    ['استخدمت الكود ده قبل كده على حسابك.', 'You have already used this code on your account.'], ['كود الخصم غير متاح حاليًا.', 'Coupon codes are not available right now.'],
    ['السلة فيها منتج غير صالح. حدّث الصفحة وجرّب مرة أخرى.', 'Your cart has an invalid item. Refresh the page and try again.'], ['سجّل دخول عشان تستخدم كود الخصم.', 'Log in to use a coupon code.'],
    ['اكتب كود الخصم أولًا.', 'Enter the coupon code first.'], ['اكتب كود الخصم', 'Enter coupon code'], ['الشحن مجاني بكود الخصم', 'Free shipping with your coupon'],
    ['تعذّر الاتصال. جرّب مرة أخرى.', 'Could not connect. Try again.'], ['تعذّر الاتصال. تأكد من الإنترنت وجرّب مرة أخرى.', 'Could not connect. Check your internet and try again.'],
    ['تعذّر التحقق من الكود. جرّب مرة أخرى.', 'Could not check the code. Try again.'], ['تم إلغاء كود الخصم: ', 'Coupon removed: '],
    ['قيمة الاسترداد:', 'Refund amount:'], ['تم خصم ٢٠ ج.م رسوم الشحن لأن الطلب كان بشحن مجاني.', '20 EGP shipping fee deducted because the order had free shipping.'],
    ['تم خصم 20 ج.م رسوم الشحن لأن الطلب كان بشحن مجاني.', '20 EGP shipping fee deducted because the order had free shipping.'],
    ['الشحن لا يُسترد.', 'Shipping is not refunded.'], ['هنراجع حالة المنتج وبعدها نرسل المبلغ عن طريق فودافون كاش أو إنستاباي.', 'We will check the product, then send the refund by Vodafone Cash or InstaPay.'],
    ['تتبع طلب برقمه', 'Track an order by number'], ['جاري التحميل...', 'Loading...'], ['حسابي', 'My account'], ['تسجيل خروج', 'Log out'],
    ['الإيميل (للدخول، مينفعش يتغيّر)', 'Email (used to log in, cannot be changed)'], ['الاسم', 'Name'], ['الموبايل', 'Mobile'], ['حفظ التعديلات', 'Save changes'],
    ['اكتب الإيميل أو الموبايل وكلمة السر.', 'Enter your email or mobile and password.'], ['تعذّر تحميل الطلبات.', 'Could not load your orders.'], ['مفيش طلبات لسه.', 'No orders yet.'],
    ['تم التسليم', 'Delivered'], ['تم الاسترجاع', 'Returned'], ['مرتجع: ', 'Return: '], ['إلغاء الطلب', 'Cancel order'], ['طلب مرتجع', 'Request a return'],
    ['متأكد إنك عايز تلغي الطلب؟', 'Are you sure you want to cancel the order?'], ['الطلب اتشحن ومينفعش يتلغي، تقدر ترجعه بعد الاستلام', 'The order has shipped and cannot be cancelled. You can return it after delivery.'],
    ['تعذّر الإلغاء. جرّب مرة أخرى.', 'Could not cancel. Try again.'], ['بانتظار المراجعة', 'Under review'], ['تم رفض المرتجع', 'Return rejected'],
    ['لأي استفسار، تواصل معنا عبر واتساب.', 'For any question, contact us on WhatsApp.'],
    ['اختر منتجًا واحدًا على الأقل وحدد عدد الزجاجات. أو مفيش حاجة متبقية للإرجاع في الطلب ده.', 'Choose at least one product and the number of bottles, or nothing is left to return in this order.'],
    ['العدد اللي اخترته أكبر من المتبقي للإرجاع في الطلب.', 'The number you chose is more than what is left to return in the order.'],
    ['المنتجات المختارة غير صحيحة. ارجع للطلب وجرّب مرة أخرى.', 'The chosen products are not valid. Go back to the order and try again.'],
    ['انتهت جلسة الدخول. سجّل دخول وجرّب مرة أخرى.', 'Your session ended. Log in and try again.'], ['اكتب سبب الاسترجاع.', 'Write the reason for the return.'],
    ['الطلب غير موجود في حسابك.', 'The order was not found in your account.'], ['الاسترجاع متاح للطلبات المسلّمة فقط.', 'Returns are available for delivered orders only.'],
    ['عندك طلب إرجاع لسه بانتظار المراجعة لهذا الطلب. استنى لحد ما يتراجع.', 'You already have a return for this order that is still under review. Wait until it is reviewed.'],
    ['الحد الأقصى ٣ صور.', 'Maximum 3 photos.'], ['إحدى الصور غير صالحة. جرّب صورة JPG أو PNG أخرى.', 'One of the photos is not valid. Try another JPG or PNG photo.'],
    ['انتهت مدة الاسترجاع (١٤ يومًا من الاستلام).', 'The return period has ended (14 days from delivery).'],
    ['اختر طريقة الاسترداد: فودافون كاش أو إنستاباي.', 'Choose a refund method: Vodafone Cash or InstaPay.'], ['اكتب رقم أو حساب الاسترداد.', 'Enter the refund number or account.'],
    ['ارفع صورة واحدة على الأقل للمنتج.', 'Upload at least one photo of the product.'], ['ارفع صورة واحدة على الأقل للمنتج (حتى ٣ صور).', 'Upload at least one photo of the product (up to 3).'],
    ['طلب إرجاع للطلب', 'Return request for order'], ['رجوع', 'Back'],
    ['الشروط: خلال ١٤ يومًا من الاستلام، والمنتج مغلق ولم يُستخدم وفي عبوته الأصلية. بعد التحقق نرسل المبلغ عن طريق فودافون كاش أو إنستاباي.', 'Conditions: within 14 days of delivery, and the product is closed, unused and in its original packaging. After we check it, we send the refund by Vodafone Cash or InstaPay.'],
    ['سياسة الاسترجاع', 'Returns policy'], ['جاري تحميل منتجات الطلب...', 'Loading the order items...'], ['سبب الاسترجاع', 'Reason for the return'], ['اكتب السبب', 'Write the reason'],
    ['تفاصيل إضافية (اختياري)', 'Extra details (optional)'], ['أي تفاصيل تحب تضيفها', 'Any details you want to add'], ['صور المنتج وهو مغلق', 'Photos of the closed product'],
    ['اختيار الصور', 'Choose photos'], ['إضافة / تغيير الصور', 'Add / change photos'], ['لم يتم اختيار صور', 'No photos chosen'], ['حتى ٣ صور واضحة للمنتج وهو مغلق.', 'Up to 3 clear photos of the closed product.'],
    ['طريقة الاسترداد:', 'Refund method:'], ['طريقة الاسترداد', 'Refund method'], ['فودافون كاش', 'Vodafone Cash'], ['إنستاباي', 'InstaPay'],
    ['رقم فودافون كاش', 'Vodafone Cash number'], ['رقم أو عنوان إنستاباي', 'InstaPay number or address'], ['أو رقم الموبايل', 'or mobile number'],
    ['بعد مراجعة حالة المنتج والتأكد منه، نرسل المبلغ على الرقم أو الحساب اللي كتبته.', 'After we check the product, we send the refund to the number or account you entered.'],
    ['اختر منتجًا واحدًا على الأقل وحدد عدد الزجاجات اللي عايز ترجعها.', 'Choose at least one product and the number of bottles you want to return.'],
    ['رقم فودافون كاش غير صحيح. اكتب رقمًا من 11 رقمًا يبدأ بـ 01.', 'Invalid Vodafone Cash number. Enter 11 digits starting with 01.'], ['اكتب رقم أو عنوان إنستاباي.', 'Enter an InstaPay number or address.'],
    ['تعذّر إرسال الطلب. جرّب مرة أخرى.', 'Could not send the request. Try again.'], ['إرسال طلب الإرجاع', 'Send return request'], [' آخر موعد لتسليم المرتجع:', ' Last date to hand over the return:'],
    ['آخر موعد لتسليم المرتجع:', 'Last date to hand over the return:'],
    ['تم استلام الطلب', 'Order received'], ['تم تأكيد الطلب', 'Order confirmed'], ['قيد التجهيز', 'Preparing'], ['تم الشحن', 'Shipped'], ['تم إلغاء الطلب', 'Order cancelled'],
    ['المرتجع', 'Return'], ['تم تقديم طلب المرتجع', 'Return request sent'], ['المنتجات المرتجعة:', 'Returned products:'], ['منتج', 'Product'],
    ['سبب الإرجاع:', 'Return reason:'], ['ملاحظة من الإدارة:', 'Note from the store:'], ['مبلغ الاسترداد:', 'Refund amount:'], ['المنتجات', 'Products'], ['الشحن:', 'Shipping:'], ['مجاني', 'Free'],
    ['تتبع الطلب والتفاصيل', 'Track the order and details'], ['(محفوظ على جهازك)', '(saved on your device)'], ['محفوظ على جهازك', 'saved on your device'],
    ['مفيش تعديلات للحفظ.', 'No changes to save.'], ['جاري الحفظ...', 'Saving...'], ['تم حفظ التعديلات.', 'Changes saved.'],
    ['تعذّر حفظ التعديلات. جرّب مرة أخرى أو تواصل معنا عبر واتساب.', 'Could not save the changes. Try again or contact us on WhatsApp.'],
    ['رقم الموبايل ده مستخدم في حساب تاني.', 'This mobile number is used by another account.'], ['اكتب اسمك بالكامل.', 'Enter your full name.'],
    ['رقم الموبايل غير صحيح. اكتب رقمًا من 11 رقمًا يبدأ بـ 01.', 'Invalid mobile number. Enter 11 digits starting with 01.'], ['سجّل دخول الأول.', 'Log in first.'],
    ['هيتم إرجاع الطلب كاملًا.', 'The whole order will be returned.'], ['اختر المنتجات اللي عايز ترجعها', 'Choose the products you want to return'], ['إرجاع الكل', 'Return all'],
    ['إنقاص', 'Decrease'], ['زيادة', 'Increase'], ['إزالة', 'Remove'], ['تطبيق', 'Apply'], ['لا يوجد متبقي للإرجاع', 'nothing left to return'],
    ['تم احتساب خصم الكوبون على المنتجات المرتجعة.', 'The coupon discount was applied to the returned products.'], ['المبلغ النهائي بيتأكد بعد مراجعة المنتج.', 'The final amount is confirmed after we check the product.'],
    ['لسه ما اخترتش أي منتج.', 'You have not chosen any product yet.'], ['للزجاجة', 'per bottle'], ['في الطلب:', 'in order:'], ['اتسترجع:', 'returned:'], ['اتسترجع', 'returned'],
    ['الطلبات', 'Orders'], ['الطلب', 'Order'], ['الخصم', 'Discount'], ['المفضلة', 'Wishlist'], ['اختبار', 'Test'], ['تحميل', 'Load']
  ].filter(x => x[0] !== 'اختبار' && x[0] !== 'تحميل').sort((a, b) => b[0].length - a[0].length);
  const R = [
    [/الكود ده يشتغل لو قيمة المنتجات ([\d,.٠-٩]+) ج\.م أو أكثر\. أضف منتجات بقيمة ([\d,.٠-٩]+) ج\.م عشان تستخدمه\./g, 'This code works when your products total $1 EGP or more. Add $2 EGP more to use it.'],
    [/تم تطبيق الكود (\S+)\. الخصم: ([\d,.٠-٩]+) (?:ج\.م|EGP)/g, 'Code $1 applied. Discount: $2 EGP'],
    [/تم إرسال طلب الإرجاع للطلب #(\S+?)\./g, 'Your return request for order #$1 was sent.'],
    [/هترجع ([\d٠-٩]+) من الزجاجات · تقدير الاسترداد:/g, 'You are returning $1 bottle(s) · Estimated refund:'],
    [/([\d٠-٩]+) عطر(?![\u0600-\u06FF])/g, '$1 perfumes'],
    [/(\d)\s*مل(?![\u0600-\u06FF])/g, '$1 ml'], [/([\d٠-٩])\s*ج\.م/g, '$1 EGP'], [/ج\.م/g, 'EGP'], [/ × /g, ' × ']
  ];
  const AR = /[\u0600-\u06FF]/, IND = /[٠-٩]/;
  function tx(s) {
    if (!s || !AR.test(s) && !IND.test(s)) return s;
    let o = s; R.forEach(r => { o = o.replace(r[0], r[1]); });
    D.forEach(d => { if (o.indexOf(d[0]) >= 0) o = o.split(d[0]).join(d[1]); });
    return o.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  }
  window.tx = tx;
  const on = () => typeof UI !== 'undefined' && UI.lang === 'en';
  let busy = false;
  function walk(n) {
    if (n.nodeType === 3) { const v = n.nodeValue; if (v && (AR.test(v) || IND.test(v))) { const t = tx(v); if (t !== v) n.nodeValue = t; } return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return;
    ['placeholder', 'aria-label', 'title'].forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v && AR.test(v)) n.setAttribute(a, tx(v)); });
    n.childNodes.forEach(walk);
  }
  const mo = new MutationObserver(ms => {
    if (!on() || busy) return; busy = true;
    try { ms.forEach(m => { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); }); } finally { busy = false; }
  });
  function start() { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); if (on()) walk(document.body); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  const _al = window.alert, _cf = window.confirm;
  window.alert = m => _al.call(window, on() ? tx(String(m)) : m);
  window.confirm = m => _cf.call(window, on() ? tx(String(m)) : m);
})();
