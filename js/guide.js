/* KAIRO guide (v12) - the floating assistant.
   A gold bubble on every page. It knows which page the visitor is on, answers short
   questions in English or Arabic, and every answer carries buttons that take the
   visitor straight to the right page (offers, a category, a product, the cart, order
   tracking, the chat, WhatsApp). No server, no AI call: a small intent list plus a
   search over the owner's own products. Turn it off or rename it in Admin > Settings. */
(function (w) {
  'use strict';
  if (!w.K || !w.I18N) return;
  var K = w.K, I18N = w.I18N, WA = w.WA;
  var esc = K.esc, money = K.money;
  var S = function () { return K.db.settings; };
  var isAr = function () { return I18N.isAr(); };
  var L = function (en, ar) { return I18N.L(en, ar); };
  var on = function () { return S().guide !== false; };
  var gname = function () { return String(S().guideName || 'HORUS').trim() || 'HORUS'; };

  var root = null, btn = null, btnTxt = null, panel = null, logEl = null, input = null, peekEl = null;
  var opened = false, greeted = '', lastLang = '', peekTimer = null, busy = false;

  /* ---------- routes ---------- */
  function ctx() {
    var h = (location.hash || '#/').slice(1), parts = h.split('?'), path = parts[0] || '';
    var p = path.split('/').filter(Boolean);
    return { k: p[0] || 'home', id: p[1] ? decodeURIComponent(p[1]) : '', q: new URLSearchParams(parts[1] || '') };
  }
  function pageKey() { var c = ctx(); return c.k + (c.id ? '/' + c.id : ''); }
  function product() { var c = ctx(); return c.k === 'product' ? K.product(c.id) : null; }
  function pname(p) { return p ? (isAr() && p.nameAr ? p.nameAr : p.name) : ''; }
  function cartQty() { return K.cart().reduce(function (a, l) { return a + l.qty; }, 0); }
  function hasProducts() { return K.db.products.some(function (p) { return p.active; }); }

  /* ---------- buttons that appear under an answer ---------- */
  var CH = {
    offers: { href: '#/offers', en: 'Offers', ar: 'العروض' },
    shop: { href: '#/shop', en: 'Shop all', ar: 'كل القطع' },
    women: { href: '#/shop?sec=women', en: 'Women', ar: 'حريمي' },
    men: { href: '#/shop?sec=men', en: 'Men', ar: 'رجالي' },
    advisor: { href: '#/advisor', en: 'Style advisor', ar: 'مستشار الستايل' },
    compare: { href: '#/compare', en: 'Compare pieces', ar: 'قارن القطع' },
    track: { href: '#/track', en: 'Track my order', ar: 'تتبع طلبي' },
    cart: { href: '#/cart', en: 'My cart', ar: 'سلتي' },
    wishlist: { href: '#/wishlist', en: 'Wishlist', ar: 'المفضلة' },
    chat: { href: '#/chat', en: 'Chat with us', ar: 'كلمنا' },
    account: { href: '#/account', en: 'My account', ar: 'حسابي' },
    login: { href: '#/login', en: 'Login / Register', ar: 'دخول / حساب جديد' },
    policies: { href: '#/policies', en: 'Shipping & returns', ar: 'الشحن والإرجاع' },
    wa: { act: 'wa-float', en: 'WhatsApp', ar: 'واتساب' },
    cartorder: { act: 'wa-cart', en: 'Send cart on WhatsApp', ar: 'ابعت السلة على واتساب' }
  };
  function waReady(kind) { try { return !!(WA && WA.on(kind) && WA.normalize(WA.cfg().number)); } catch (e) { return false; } }
  function chip(key, id) {
    if (key === 'wa' && !waReady('floating')) return chip('chat');
    if (key === 'cartorder' && !waReady('cart')) return chip('chat');
    var c = CH[key]; if (!c) return null;
    return { href: c.href, act: c.act, id: id, label: L(c.en, c.ar) };
  }
  function chips(keys) { return keys.map(function (k) { return chip(k); }).filter(Boolean); }
  var CATAR = { Watches: 'ساعات', Glasses: 'نظارات', Wallets: 'محافظ', Accessories: 'إكسسوارات', Sneakers: 'كوتشات', Pants: 'بناطيل' };

  /* ---------- what the bubble says on each page ---------- */
  function pageInfo() {
    var c = ctx(), n = gname(), free = money(S().freeShipping || 0), q = cartQty();
    if (c.k === 'product') {
      var p = product();
      return {
        en: 'You are looking at ' + (pname(p) || 'this piece') + '. I can show similar pieces, compare it, or take you to the cart.',
        ar: 'بتتفرج على ' + (pname(p) || 'القطعة دي') + '. أقدر أوريك حاجات شبهها، أقارنها، أو أوديك للسلة.',
        chips: [p && waReady('product') ? { act: 'wa-card', id: p.id, label: L('Order on WhatsApp', 'اطلب على واتساب') } : null, chip('compare'), chip('cart'), chip('shop')]
      };
    }
    switch (c.k) {
      case 'home': return {
        en: 'Welcome to KAIRO. I am ' + n + ', your guide. Tell me what you are after, or pick one of these.',
        ar: 'أهلا بيك في KAIRO. أنا ' + n + '، دليلك في المتجر. قوللي بتدور على إيه أو اختار من دول.',
        chips: [chip('offers'), chip('shop'), chip('advisor'), chip('track')]
      };
      case 'shop': return {
        en: hasProducts() ? 'This is the whole collection. I can narrow it down by section, category, or taste.' : ('The new collection is still being added. I can take you to the offers' + (waReady('floating') ? ', or message the store on WhatsApp.' : ', or open the chat with the store.')),
        ar: hasProducts() ? 'دي كل القطع. أقدر أضيّقلك الاختيار: قسم، فئة، أو حسب ذوقك.' : ('التشكيلة الجديدة لسه بتتضاف. أقدر أوديك للعروض' + (waReady('floating') ? '، أو تكلمنا على واتساب.' : '، أو تفتح الشات مع المتجر.')),
        chips: [chip('women'), chip('men'), chip('advisor'), chip('offers')]
      };
      case 'cart': return {
        en: q ? 'Your cart has ' + q + ' piece' + (q === 1 ? '' : 's') + '. Free shipping over ' + free + '.' : 'Your cart is empty. Let us find something.',
        ar: q ? 'سلتك فيها ' + q + ' قطعة. الشحن مجاني فوق ' + free + '.' : 'سلتك فاضية. يلا ندور على حاجة.',
        chips: [chip('cartorder'), chip('shop'), chip('offers')]
      };
      case 'offers': return {
        en: 'These are the bundle offers, each with its own countdown. Open one to see its pieces and the saving.',
        ar: 'دي باقات العروض، كل واحدة ليها عدّاد. افتح أي واحدة تشوف قطعها والخصم.',
        chips: [chip('shop'), chip('cart')]
      };
      case 'track': return {
        en: 'To track an order, type the order number (like KR-1001) and the phone you ordered with.',
        ar: 'عشان تتبع طلبك، اكتب رقم الطلب (زي KR-1001) ورقم الموبايل اللي طلبت بيه.',
        chips: [chip('track'), chip('chat')]
      };
      case 'advisor': return {
        en: 'Three quick questions and I pick pieces from the store for you.',
        ar: 'تلات أسئلة سريعة وأنا أرشحلك قطع من المتجر.',
        chips: [chip('advisor'), chip('shop')]
      };
      case 'compare': return {
        en: 'Pick two or three pieces and see price, sizes, colors and stock side by side.',
        ar: 'اختار قطتين أو تلاتة وشوف السعر والمقاسات والألوان والمخزون جنب بعض.',
        chips: [chip('compare'), chip('shop')]
      };
      case 'wishlist': return {
        en: 'Everything you saved is here.',
        ar: 'كل اللي حفظته هنا.',
        chips: [chip('shop'), chip('cart')]
      };
      case 'chat': return {
        en: 'Write to us here and the store replies from the admin. For an order, WhatsApp is faster.',
        ar: 'اكتبلنا هنا والمتجر هيرد عليك من الأدمن. لو طلب، واتساب أسرع.',
        chips: [chip('chat'), chip('wa')]
      };
      case 'account': return {
        en: 'Your account: profile, orders and notifications.',
        ar: 'حسابك: بياناتك وطلباتك والتنبيهات.',
        chips: [chip('track'), chip('chat')]
      };
      case 'login': case 'register': case 'recover': return {
        en: 'An account keeps your orders and lets you track them. Browsing stays open to everyone.',
        ar: 'الحساب بيحفظ طلباتك ويخليك تتابعها. التصفح مفتوح للكل.',
        chips: [chip('login'), chip('track')]
      };
      case 'policies': return {
        en: 'Shipping depends on the governorate, free over ' + free + ', and returns within 7 days for unworn pieces.',
        ar: 'الشحن حسب المحافظة، ومجاني فوق ' + free + '، والإرجاع خلال 7 أيام للقطع اللي متلبستش.',
        chips: [chip('cart'), chip('wa')]
      };
      case 'order': return {
        en: 'Your order is registered. Keep the order number to track it later.',
        ar: 'طلبك اتسجل. احفظ رقم الطلب عشان تتابعه بعدين.',
        chips: [chip('track'), chip('shop')]
      };
      default: return {
        en: 'I am ' + n + ', your guide in KAIRO. I can take you to any page.',
        ar: 'أنا ' + n + '، دليلك في KAIRO. أقدر أوديك لأي صفحة.',
        chips: [chip('shop'), chip('offers'), chip('track')]
      };
    }
  }

  /* ---------- typed questions ---------- */
  var NAV = [
    { w: ['عرض', 'عروض', 'اوفر', 'أوفر', 'خصم', 'خصومات', 'تخفيض', 'باقة', 'باقات', 'باكدج', 'offer', 'offers', 'deal', 'deals', 'bundle', 'bundles', 'discount', 'sale', 'promo'],
      key: 'offers', en: 'Here are the live offers. Open one to see its pieces, its price and its countdown.', ar: 'دي العروض الشغالة. افتح أي عرض تشوف قطعه وسعره والعداد.' },
    { w: ['تتبع', 'أتبع', 'اتبع', 'طلبي', 'طلبى', 'طلباتي', 'فين طلبي', 'وصل فين', 'track', 'tracking', 'order status', 'where is my order'],
      key: 'track', en: 'Track it with the order number and the phone you ordered with.', ar: 'تابعه برقم الطلب ورقم الموبايل اللي طلبت بيه.' },
    { w: ['سلة', 'السلة', 'عربة', 'العربة', 'cart', 'basket'],
      key: 'cart', en: 'Here is your cart. When you are ready, send it on WhatsApp and we confirm it with you.', ar: 'دي سلتك. لما تخلص، ابعتها على واتساب وإحنا نأكدها معاك.' },
    { w: ['مفضلة', 'المفضلة', 'wishlist', 'favorites', 'favourites', 'saved'],
      key: 'wishlist', en: 'Your saved pieces are here.', ar: 'القطع اللي حفظتها هنا.' },
    { w: ['مستشار', 'مساعد ستايل', 'ستايل', 'ذوق', 'هدية', 'هديه', 'هدايا', 'اقترح', 'ترشيح', 'advisor', 'stylist', 'style', 'gift', 'recommend', 'suggestion'],
      key: 'advisor', en: 'Answer three short questions and I pick pieces from the store for you.', ar: 'جاوب على تلات أسئلة قصيرة وأنا أرشحلك قطع من المتجر.' },
    { w: ['قارن', 'مقارنة', 'compare', 'comparison'],
      key: 'compare', en: 'Pick two or three pieces and compare them side by side.', ar: 'اختار قطعتين أو تلاتة وقارنهم جنب بعض.' },
    { w: ['شات', 'محادثة', 'كلمنا', 'اكلمكم', 'أكلمكم', 'رسالة', 'chat', 'message', 'support'],
      key: 'chat', en: 'Message the store here and the team replies from the admin.', ar: 'ابعت للمتجر هنا والفريق هيرد عليك من الأدمن.' },
    { w: ['حساب', 'حسابي', 'تسجيل', 'دخول', 'login', 'account', 'register', 'sign up', 'profile'],
      key: 'login', en: 'Log in or create an account to keep your orders together.', ar: 'سجل دخولك أو اعمل حساب عشان طلباتك تفضل معاك.' },
    { w: ['شحن', 'توصيل', 'مصاريف', 'الشحن', 'delivery', 'shipping', 'return', 'returns', 'استرجاع', 'استبدال', 'refund'],
      key: 'policies', en: 'Shipping fees, free-shipping threshold and returns are all on this page.', ar: 'مصاريف الشحن وحد الشحن المجاني والإرجاع كلهم في الصفحة دي.' },
    { w: ['واتساب', 'واتس', 'whatsapp', 'رقم', 'number', 'كلمني'],
      key: 'wa', en: 'The fastest way to reach the store is WhatsApp.', ar: 'أسرع طريقة تكلم بيها المتجر هي واتساب.' },
    { w: ['ساعات', 'ساعة', 'watch', 'watches'], key: 'cat', val: 'Watches', en: 'Watches, all pieces:', ar: 'الساعات، كل القطع:' },
    { w: ['نظارات', 'نظارة', 'glasses', 'sunglasses', 'eyewear'], key: 'cat', val: 'Glasses', en: 'Glasses and sunglasses:', ar: 'النظارات:' },
    { w: ['محافظ', 'محفظة', 'wallet', 'wallets'], key: 'cat', val: 'Wallets', en: 'Wallets:', ar: 'المحافظ:' },
    { w: ['اكسسوارات', 'إكسسوارات', 'اكسسوار', 'accessories', 'accessory'], key: 'cat', val: 'Accessories', en: 'Accessories:', ar: 'الإكسسوارات:' },
    { w: ['كوتشات', 'كوتشي', 'سنيكرز', 'جزمة', 'sneakers', 'shoes'], key: 'cat', val: 'Sneakers', en: 'Sneakers:', ar: 'الكوتشات:' },
    { w: ['بناطيل', 'بنطلون', 'pants', 'trousers'], key: 'cat', val: 'Pants', en: 'Pants:', ar: 'البناطيل:' },
    { w: ['حريمي', 'نساء', 'ستات', 'women', 'woman', 'women\u2019s', 'her'], key: 'sec', val: 'women', en: 'The women section:', ar: 'قسم الحريمي:' },
    { w: ['رجالي', 'رجال', 'men', 'man', 'men\u2019s', 'him'], key: 'sec', val: 'men', en: 'The men section:', ar: 'قسم الرجالي:' }
  ];

  var INFO = [
    { w: ['دفع', 'الدفع', 'فيزا', 'كاش', 'فودافون', 'انستاباي', 'instapay', 'pay', 'payment', 'visa', 'card', 'cod', 'cash'],
      en: 'Ordering is on WhatsApp only. There is no online payment: you pick your pieces, send the ready message, and the store confirms the total and delivery with you. Payment is cash on delivery.',
      ar: 'الطلب واتساب بس، مفيش دفع أونلاين. بتختار قطعك، تبعت الرسالة الجاهزة، والمتجر يأكد معاك الإجمالي والتوصيل. الدفع كاش عند الاستلام.',
      chips: ['cart', 'wa'] },
    { w: ['مقاس', 'مقاسات', 'size', 'sizes', 'fit'],
      en: 'Each piece shows its sizes on its own page, only the sizes the store actually has. If a piece has no sizes, it comes in one size.',
      ar: 'كل قطعة بتعرض مقاساتها في صفحتها، المقاسات اللي المتجر عنده فعلا بس. لو القطعة ملهاش مقاسات، بتيجي مقاس واحد.',
      chips: ['shop'] },
    { w: ['كوبون', 'كود', 'coupon', 'code', 'voucher'],
      en: 'Type the coupon code in the cart before you order. It shows in the WhatsApp message, and the store applies it when the order is confirmed.',
      ar: 'اكتب كود الخصم في السلة قبل ما تطلب. بيظهر في رسالة واتساب، والمتجر بيطبقه وقت تأكيد الطلب.',
      chips: ['cart'] },
    { w: ['امتى', 'يوصل', 'مدة', 'التوصيل', 'delivery time', 'how long'],
      en: 'Delivery time and the exact fee are confirmed with you on WhatsApp after the order, by governorate.',
      ar: 'مدة التوصيل والمصاريف بالظبط بتتأكد معاك على واتساب بعد الطلب، حسب المحافظة.',
      chips: ['policies', 'wa'] },
    { w: ['مساعدة', 'ساعدني', 'ايه عندك', 'help', 'what can you do', 'options', 'ابدا', 'ابدأ', 'start'],
      en: 'I can take you to the offers, any section or category, the style advisor, compare, your cart, order tracking, your account, or the chat. Ask me in your own words.',
      ar: 'أقدر أوديك للعروض، أي قسم أو فئة، مستشار الستايل، المقارنة، سلتك، تتبع الطلب، حسابك، أو الشات. اسألني بأي طريقة.',
      chips: ['offers', 'shop', 'advisor', 'track'] },
    { w: ['اهلا', 'أهلا', 'السلام', 'سلام', 'هاي', 'هلو', 'ازيك', 'إزيك', 'صباح', 'مساء', 'hi', 'hello', 'hey', 'good morning', 'good evening'],
      en: 'Hello. What are you looking for today?',
      ar: 'أهلا بيك. بتدور على إيه النهارده؟',
      chips: ['offers', 'shop', 'advisor', 'track'] }
  ];

  function norm(s) { return String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/[ىي]/g, 'ي').replace(/ة/g, 'ه').replace(/[\u064B-\u0652]/g, ''); }
  function hit(text, list) { var t = norm(text); return list.some(function (k) { return t.indexOf(norm(k)) > -1; }); }

  function searchProducts(text) {
    var t = norm(text).replace(/[^\w\u0600-\u06FF\s]/g, ' ').trim();
    if (!t) return [];
    var words = t.split(/\s+/).filter(function (x) { return x.length > 2; });
    if (!words.length) return [];
    return K.db.products.filter(function (p) { return p.active; }).map(function (p) {
      var hay = norm([p.name, p.nameAr, p.category, p.section, p.description, p.descriptionAr].join(' '));
      var score = words.reduce(function (a, x) { return a + (hay.indexOf(x) > -1 ? 1 : 0); }, 0);
      return { p: p, score: score };
    }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 3).map(function (x) { return x.p; });
  }

  function answer(text) {
    for (var i = 0; i < INFO.length; i++) if (hit(text, INFO[i].w)) return { text: L(INFO[i].en, INFO[i].ar), chips: chips(INFO[i].chips) };
    for (var j = 0; j < NAV.length; j++) {
      var it = NAV[j]; if (!hit(text, it.w)) continue;
      if (it.key === 'cat') return { text: L(it.en, it.ar), chips: [chip('shop'), { href: '#/shop?cat=' + encodeURIComponent(it.val), label: isAr() ? (CATAR[it.val] || it.val) : it.val }] };
      if (it.key === 'sec') return { text: L(it.en, it.ar), chips: [chip('shop'), { href: '#/shop?sec=' + it.val, label: it.val === 'women' ? L('Women', 'حريمي') : L('Men', 'رجالي') }] };
      if (it.key === 'wa') return { text: L(it.en, it.ar), chips: [{ act: 'wa-float', label: L('Open WhatsApp', 'افتح واتساب') }, chip('chat')] };
      return { text: L(it.en, it.ar), chips: [chip(it.key), chip('chat')] };
    }
    var found = searchProducts(text);
    if (found.length) {
      return {
        text: L('I found ' + found.length + ' piece' + (found.length === 1 ? '' : 's') + ' close to that:', 'لقيت ' + found.length + ' قطعة قريبة من كده:'),
        chips: found.map(function (p) { return { href: '#/product/' + p.id, label: pname(p) }; })
      };
    }
    if (!hasProducts()) {
      return {
        text: L('The new collection is still being added. The offers, order tracking and the chat work already.', 'التشكيلة الجديدة لسه بتتضاف. العروض وتتبع الطلب والشات شغالين.'),
        chips: [chip('offers'), chip('track'), chip('wa')]
      };
    }
    return {
      text: L('I did not catch that. I can help with offers, sizes, shipping, tracking an order, or take you to any section.', 'مش متأكد إني فهمت. أقدر أساعدك في العروض، المقاسات، الشحن، تتبع الطلب، أو أوديك لأي قسم.'),
      chips: [chip('offers'), chip('shop'), chip('track'), chip('wa')]
    };
  }

  /* ---------- rendering ---------- */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var MARK = '<svg class="kg-mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 22c5-7 12-11 19-11s14 4 19 11c-5 7-12 11-19 11S10 29 5 22Z"/><circle cx="24" cy="22" r="6.2"/><circle class="f" cx="24" cy="22" r="2.3"/><path d="M24 33v9M18 42h13"/></svg>';
  function mark() { var s = el('span', 'kg-ico'); s.innerHTML = MARK; return s; }
  function scroll() { if (logEl) logEl.scrollTop = logEl.scrollHeight; }

  function bubble(who, text, list) {
    var row = el('div', 'kg-msg ' + who);
    row.appendChild(el('div', 'kg-bub', text));
    list = (list || []).filter(Boolean);
    if (list.length) {
      var box = el('div', 'kg-cchips');
      list.forEach(function (c) {
        var b;
        if (c.href) { b = el('a', 'kg-chip', c.label); b.href = c.href; }
        else { b = el('button', 'kg-chip', c.label); b.type = 'button'; b.setAttribute('data-act', c.act); if (c.id) b.setAttribute('data-id', c.id); }
        b.addEventListener('click', function () { setTimeout(close, 60); });
        box.appendChild(b);
      });
      row.appendChild(box);
    }
    logEl.appendChild(row); scroll();
  }

  function typing() {
    var row = el('div', 'kg-msg bot kg-typing');
    var b = el('div', 'kg-bub'); b.innerHTML = '<i></i><i></i><i></i>';
    row.appendChild(b); logEl.appendChild(row); scroll(); return row;
  }

  function greet() {
    if (!logEl) return;
    logEl.innerHTML = '';
    var info = pageInfo();
    bubble('bot', L(info.en, info.ar), info.chips);
    greeted = pageKey();
  }

  function say(text, list) {
    if (busy) return; busy = true;
    var slow = !w.matchMedia || !w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var t = slow ? typing() : null;
    setTimeout(function () {
      if (t && t.parentNode) t.parentNode.removeChild(t);
      bubble('bot', text, list); busy = false;
    }, slow ? 420 : 0);
  }

  function close() {
    if (!root) return;
    opened = false;
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('kg-open');
    hidePeek();
  }
  function open() {
    if (!root) return;
    opened = true;
    hidePeek();
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('kg-open');
    if (greeted !== pageKey()) greet();
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  }

  function hidePeek() { if (peekEl) { peekEl.remove(); peekEl = null; } }
  function showPeek() {
    if (!root || opened || peekEl) return;
    if (document.querySelector('.modal')) return;
    try { if (sessionStorage.getItem('kairo_guide_peek') === '1') return; sessionStorage.setItem('kairo_guide_peek', '1'); } catch (e) { }
    peekEl = el('div', 'kg-peek');
    var txt = el('span', '', L('Need a hand? I can take you anywhere in the store.', 'محتاج مساعدة؟ أقدر أوديك لأي حاجة في المتجر.'));
    var x = el('button', 'kg-peek-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', L('Close', 'إغلاق'));
    x.addEventListener('click', function (e) { e.stopPropagation(); hidePeek(); });
    peekEl.appendChild(txt); peekEl.appendChild(x);
    peekEl.addEventListener('click', open);
    root.appendChild(peekEl);
  }

  function build() {
    if (root) return;
    root = el('div', 'kg'); root.id = 'kairo-guide';

    panel = el('section', 'kg-panel'); panel.id = 'kg-panel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', L('KAIRO guide', 'دليل KAIRO'));
    var head = el('header', 'kg-head');
    var logo = mark();
    var who = el('div', 'kg-who');
    who.appendChild(el('b', '', gname()));
    who.appendChild(el('small', '', L('KAIRO guide', 'دليل KAIRO')));
    var x = el('button', 'kg-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', L('Close', 'إغلاق'));
    x.addEventListener('click', close);
    head.appendChild(logo); head.appendChild(who); head.appendChild(x);

    logEl = el('div', 'kg-log'); logEl.setAttribute('aria-live', 'polite');

    var form = el('form', 'kg-form');
    input = el('input', 'kg-input'); input.type = 'text'; input.autocomplete = 'off';
    input.placeholder = L('Ask me anything...', 'اسألني عن أي حاجة...');
    input.setAttribute('aria-label', L('Your question', 'سؤالك'));
    var send = el('button', 'kg-send', isAr() ? '\u2190' : '\u2192'); send.type = 'submit'; send.setAttribute('aria-label', L('Send', 'إرسال'));
    form.appendChild(input); form.appendChild(send);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = (input.value || '').trim(); if (!t) return;
      input.value = '';
      bubble('me', t, null);
      var r = answer(t);
      say(r.text, r.chips);
    });
    panel.appendChild(head); panel.appendChild(logEl); panel.appendChild(form);

    btn = el('button', 'kg-btn'); btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'kg-panel');
    btn.setAttribute('aria-label', L('Open the KAIRO guide', 'افتح دليل KAIRO'));
    btnTxt = el('span', 'kg-lbl', L('Guide', 'الدليل'));
    btn.appendChild(mark()); btn.appendChild(btnTxt);
    btn.addEventListener('click', function () { opened ? close() : open(); });

    root.appendChild(panel); root.appendChild(btn);
    document.body.appendChild(root);

    peekTimer = setTimeout(showPeek, 14000);
  }

  function destroy() { if (root) { root.remove(); root = null; } if (peekTimer) clearTimeout(peekTimer); opened = false; greeted = ''; }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && opened) { close(); if (btn) btn.focus(); }
  });

  /* called by the router after every page change, and on language change */
  function sync() {
    if (!on()) { destroy(); return; }
    if (root && lastLang !== (isAr() ? 'ar' : 'en')) { destroy(); }
    build();
    lastLang = isAr() ? 'ar' : 'en';
    btnTxt.textContent = L('Guide', 'الدليل');
    if (opened) { if (greeted !== pageKey()) greet(); }
    else if (greeted !== pageKey()) { greeted = ''; }
  }

  w.KAIRO_GUIDE = { sync: sync, open: open, close: close };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (on()) sync(); });
  else if (on()) sync();
  w.addEventListener('hashchange', sync);
})(window);
