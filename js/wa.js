/* KAIRO WhatsApp ordering (official wa.me click-to-chat only).
   One central number lives in K.db.settings.wa.number (set from Admin > WhatsApp).
   Nothing here sends a message. The customer always presses Send in WhatsApp.
   Opening WhatsApp is NOT an order: no order is created and no stock is changed. */
(function (w) {
  'use strict';
  const DEF = {
    enabled: true, product: true, cart: true, floating: true, number: '',
    sku: true, url: true, oldPrice: true,
    intro: 'السلام عليكم، أنا محتاج أطلب المنتج ده:',
    outro: 'من فضلك أكدلي توفر المنتج وتفاصيل التوصيل.',
    msgLang: 'ar', // 'ar' = WhatsApp messages are always Arabic (default). 'site' = follow the site language toggle.
    cartIntro: 'السلام عليكم، أنا محتاج أطلب المنتجات دي:',
    cartOutro: 'من فضلك أكدلي توفر المنتجات وتفاصيل التوصيل.',
    contact: 'السلام عليكم، عندي استفسار.',
    /* English versions, used when the storefront language is English (the site's language toggle decides) */
    introEn: 'Hello, I would like to order this product:',
    outroEn: 'Please confirm availability and delivery details.',
    cartIntroEn: 'Hello, I would like to order these products:',
    cartOutroEn: 'Please confirm availability and delivery details.',
    contactEn: 'Hello, I have a question.'
  };
  const L = (en, ar) => (w.I18N ? I18N.L(en, ar) : en);
  const SITE_AR = () => !!(w.I18N && I18N.isAr());
  const AR_ON = () => cfg().msgLang === 'site' ? SITE_AR() : true; // language of the WhatsApp MESSAGE
  const pick = k => { const c = cfg(); return AR_ON() ? c[k] : (c[k + 'En'] || DEF[k + 'En']); };
  const tx = s => (AR_ON() && w.I18N ? I18N.TA(s) : s);                 // colors, governorates
  const pn = p => (AR_ON() && p.nameAr) ? p.nameAr : p.name; // product name in the message language
  const MAXLEN = 3500;
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const fail = (en, ar) => { const e = new Error(L(en, ar)); e.wa = true; return e; };
  const fmt = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });

  const cfg = () => Object.assign({}, DEF, (K.db.settings || {}).wa || {});

  /* Egyptian mobile -> 201xxxxxxxxx (digits only). Returns '' when invalid. */
  function normalize(raw) {
    let d = String(raw == null ? '' : raw).replace(/[٠-٩]/g, c => AR.indexOf(c)).replace(/\D/g, '');
    if (d.startsWith('0020')) d = d.slice(2);        // 0020...
    else if (d.startsWith('20')) { /* already country code */ }
    else if (d.startsWith('0')) d = '2' + d;        // 01xxxxxxxxx -> 201xxxxxxxxx
    else if (d.length === 10 && d.startsWith('1')) d = '20' + d; // 1xxxxxxxxx
    return /^201[0125]\d{8}$/.test(d) ? d : '';
  }
  const pretty = n => n ? '+' + n.slice(0, 2) + ' ' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8) : '';

  function number() {
    const c = cfg();
    if (!c.number) throw fail('The store WhatsApp number is not set up yet. Please contact the store.', 'رقم واتساب الخاص بالمتجر غير مُعد. تواصل مع إدارة المتجر.');
    const n = normalize(c.number);
    if (!n) throw fail('The store WhatsApp number is not valid. Please contact the store.', 'رقم واتساب الخاص بالمتجر غير صحيح. تواصل مع إدارة المتجر.');
    return n;
  }
  function link(text, num) {
    const n = num || number();
    if (typeof text !== 'string' || !text.trim()) throw fail('Could not build the message.', 'تعذر إنشاء الرسالة.');
    if (text.length > MAXLEN) throw fail('The message is too long. Reduce the number of items or order in two parts.', 'الرسالة طويلة جدا. قلل عدد المنتجات أو اطلب على دفعتين.');
    const u = 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
    if (!/^https:\/\/wa\.me\/201[0125]\d{8}\?text=[^\s]+$/.test(u)) throw fail('Could not build a valid WhatsApp link.', 'تعذر إنشاء رابط واتساب صحيح.');
    return u;
  }

  /* Direct product page URL. Not possible from a local file:// copy, so it is omitted there. */
  function productUrl(id) {
    if (!/^https?:$/.test(location.protocol)) return '';
    const base = location.href.split('#')[0].split('?')[0].replace(/[^\/]*$/, '');
    return base + 'index.html#/product/' + encodeURIComponent(id);
  }

  /* All checks happen before WhatsApp opens. Throws an Arabic message. */
  function check(pid, o) {
    o = o || {};
    const p = K.product(pid);
    if (!p) throw fail('This product no longer exists.', 'هذا المنتج لم يعد موجودا.');
    if (!p.active) throw fail('This product is not available right now.', 'هذا المنتج غير متاح حاليا.');
    if (!(p.stock > 0)) throw fail('"' + p.name + '" is out of stock.', 'نفدت الكمية من "' + pn(p) + '".');
    const q = Number(o.qty);
    if (!Number.isInteger(q) || q < 1) throw fail('Invalid quantity. Enter a whole number, 1 or more.', 'الكمية غير صحيحة. اكتب رقما من 1 فما فوق.');
    if (q > p.stock) throw fail('Only ' + p.stock + ' of "' + p.name + '" available.', 'المتاح من "' + pn(p) + '" هو ' + p.stock + ' فقط.');
    const sizes = p.sizes || [], colors = p.colors || [];
    if (sizes.length && !o.size) throw fail('Please choose a size first.', 'من فضلك اختر المقاس أولا.');
    if (sizes.length && !sizes.includes(o.size)) throw fail('The selected size is not available.', 'المقاس المختار غير متاح.');
    if (colors.length && !o.color) throw fail('Please choose a color first.', 'من فضلك اختر اللون أولا.');
    if (colors.length && !colors.includes(o.color)) throw fail('The selected color is not available.', 'اللون المختار غير متاح.');
    return p;
  }

  function itemLines(p, o, c, withTotal) {
    const L2 = [], ar = AR_ON(), cur = ar ? ' جنيه' : ' EGP';
    L2.push(ar ? '🛍️ اسم المنتج: ' + pn(p) : '🛍️ Product: ' + p.name);
    if (c.sku) L2.push((ar ? '🔢 كود المنتج: ' : '🔢 SKU: ') + (p.sku || p.id));
    if (p.section) L2.push((ar ? '🗂️ القسم: ' : '🗂️ Section: ') + tx(p.section === 'women' ? 'Women' : p.section === 'men' ? 'Men' : p.section) + ' / ' + tx(p.category));
    L2.push((ar ? '💰 السعر: ' : '💰 Price: ') + fmt(p.price) + cur);
    if (c.oldPrice && p.oldPrice > p.price) L2.push((ar ? '🏷️ السعر قبل الخصم: ' : '🏷️ Price before discount: ') + fmt(p.oldPrice) + cur);
    L2.push((ar ? '📦 الكمية: ' : '📦 Quantity: ') + o.qty);
    if (o.color) L2.push((ar ? '🎨 اللون: ' : '🎨 Color: ') + tx(o.color));
    if (o.size) L2.push((ar ? '📏 المقاس: ' : '📏 Size: ') + o.size);
    if (withTotal) L2.push((ar ? '🧮 إجمالي المنتج: ' : '🧮 Item total: ') + fmt(p.price * o.qty) + cur);
    if (c.url) { const u = productUrl(p.id); if (u) L2.push((ar ? '🔗 رابط المنتج: ' : '🔗 Product link: ') + u); }
    return L2;
  }

  /* Message for ONE product only. */
  function productMessage(pid, o) {
    const p = check(pid, o), c = cfg();
    return pick('intro') + '\n\n' + itemLines(p, o, c, false).join('\n\n') + '\n\n' + pick('outro');
  }

  /* Message for the WHOLE cart. opts: {gov, coupon} (both optional). */
  function cartMessage(opts) {
    opts = opts || {};
    const c = cfg(), raw = K.cart();
    if (!raw.length) throw fail('Your cart is empty. Add a product first.', 'سلتك فارغة. أضف منتجا أولا.');
    const bad = raw.filter(l => { const p = K.product(l.pid); return !p || !p.active; });
    if (bad.length) throw fail('A product in your cart was removed or is unavailable. Remove it from the cart and try again.', 'في السلة منتج محذوف أو غير متاح. احذفه من السلة ثم حاول مرة أخرى.');
    // total demand per product against stock
    const per = {}; raw.forEach(l => per[l.pid] = (per[l.pid] || 0) + l.qty);
    const parts = [], lines = [];
    raw.forEach((l, i) => {
      const p = check(l.pid, { qty: l.qty, size: l.size, color: l.color || '' });
      if (per[l.pid] > p.stock) throw fail('Only ' + p.stock + ' of "' + p.name + '" available. Adjust the quantity in the cart.', 'المتاح من "' + pn(p) + '" هو ' + p.stock + ' قطعة فقط. عدل الكمية في السلة.');
      lines.push({ p, l });
      parts.push((i + 1) + ') ' + itemLines(p, { qty: l.qty, size: l.size, color: l.color || '' }, c, true).join('\n'));
    });
    const cl = K.cartLines();
    let t, coupon = opts.coupon || '';
    try { t = K.totals(cl, opts.gov || '', coupon); } catch (e) { coupon = ''; t = K.totals(cl, opts.gov || '', ''); }
    const pieces = raw.reduce((a, l) => a + l.qty, 0);
    const ar = AR_ON(), cur = ar ? ' جنيه' : ' EGP';
    const F = ar ? ['📦 عدد المنتجات: ' + raw.length + ' (إجمالي القطع: ' + pieces + ')', '🧾 المجموع الفرعي: ' + fmt(t.subtotal) + cur] : ['📦 Products: ' + raw.length + ' (total pieces: ' + pieces + ')', '🧾 Subtotal: ' + fmt(t.subtotal) + cur];
    if (t.discount) F.push((ar ? '🎟️ كوبون ' : '🎟️ Coupon ') + coupon.toUpperCase() + (ar ? ' (يطبقه المتجر عند التأكيد): -' : ' (applied by the store on confirmation): -') + fmt(t.discount) + cur);
    if (t.bundle) F.push((ar ? '🎁 خصم الباقة: -' : '🎁 Bundle saving: -') + fmt(t.bundle) + cur);
    if (opts.gov) F.push(ar ? '🚚 الشحن إلى ' + tx(opts.gov) + ': ' + (t.shipping ? fmt(t.shipping) + cur : 'مجاني') : '🚚 Shipping to ' + opts.gov + ': ' + (t.shipping ? fmt(t.shipping) + cur : 'Free'));
    else F.push(ar ? '🚚 الشحن: يتحدد حسب المحافظة' : '🚚 Shipping: depends on the governorate');
    F.push((ar ? '💳 الإجمالي التقديري: ' : '💳 Estimated total: ') + fmt(t.total) + cur);
    return pick('cartIntro') + '\n\n' + parts.join('\n\n') + '\n\n' + F.join('\n') + '\n\n' + pick('cartOutro');
  }

  const contactMessage = () => pick('contact');

  /* Open WhatsApp. Returns the URL. */
  function open(text, num) {
    const u = link(text, num);
    const win = w.open(u, '_blank'); if (win) { try { win.opener = null; } catch (e) {} }
    if (!win) w.location.href = u; // popup blocked or in-app browser: same-tab fallback (mobile app link)
    return u;
  }

  w.WA = { DEF, cfg, normalize, pretty, number, link, productUrl, check, productMessage, cartMessage, contactMessage, open, fmt,
    on: k => { const c = cfg(); return !!(c.enabled && c[k]); } };
})(window);
