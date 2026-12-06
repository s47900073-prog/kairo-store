(function () {
  'use strict';
  const { esc, money } = K; const $ = s => document.querySelector(s); const app = $('#app');
  let tt; const toast = m => { const t = $('#toast'); t.dir = 'auto'; t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); };
  const S = () => K.db.settings;
  const WAI = '<svg class="waic" viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M16 3.500a12.500 12.500 0 0 0-10.800 18.800L3.500 28.500l6.400-1.700A12.500 12.500 0 1 0 16 3.500z"/><path fill="currentColor" d="M11.500 9.500c-.8.700-1.200 1.800-.8 3.200 1 3.400 4.200 6.600 7.700 7.800 1.400.500 2.500 0 3.200-.9l.4-1.200-2.800-1.700-1.400 1.100c-1.700-.7-3.100-2.100-3.800-3.800l1.100-1.300-1.500-2.900z"/></svg>';
  const CARTI = '<svg class="mcart-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M3.6 7.4h16.8l-1.4 12.1a2.1 2.1 0 0 1-2.1 1.9H7.1a2.1 2.1 0 0 1-2.1-1.9z"/><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M8.9 7.4a3.1 3.1 0 0 1 6.2 0"/></svg>';
  const waBtn = (act, id, label, cls) => '<button type="button" class="wab' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + WAI + '<span>' + label + '</span></button>';
  const err = m => m ? '<div class="err" role="alert">' + esc(m) + '</div>' : '';
  const vt = x => { const a = [x.color, x.size].filter(Boolean); return a.length ? ' (' + a.map(esc).join(', ') + ')' : ''; };
  const vline = x => [x.color ? esc(x.color) : '', x.size ? 'Size ' + esc(x.size) : ''].filter(Boolean).join(' · ');
  const secName = id => (K.SECTIONS.find(s => s[0] === id) || [id, id])[1];
  const SECS = K.SECTIONS.map(s => s[0]);
  const shopHref = (sec, cat) => '#/shop' + (sec || cat ? '?' + new URLSearchParams(Object.entries({ sec: sec || '', cat: cat || '' }).filter(x => x[1])).toString() : '');
  const stockTxt = p => p.stock <= 0 ? 'Sold out' : p.stock <= S().lowStock ? 'Only ' + p.stock + ' left' : '';

  function chrome() {
    $('#ann').textContent = S().announcement; $('#ann').classList.toggle('hide', !S().announcement);
    const u = K.currentUser(), n = K.cart().reduce((a, l) => a + l.qty, 0), w = K.wish().length, r = location.hash || '#/';
    const on = h => { if (h === '#/shop') return /^#\/(shop|product)/.test(r) && !/sec=/.test(r); const m = h.match(/sec=(\w+)/); return m ? new RegExp('sec=' + m[1]).test(r) : r === h || r.startsWith(h); };
    const a = (h, t, b) => '<a href="' + h + '"' + (on(h) ? ' class="on"' : '') + '>' + t + (b ? '<span class="badge">' + b + '</span>' : '') + '</a>';
    const ar = I18N.isAr();
    const LB = '<button type="button" class="langbtn" data-act="lang" data-noi18n lang="' + (ar ? 'en' : 'ar') + '" aria-label="' + (ar ? 'Switch to English' : 'تبديل إلى العربية') + '">' + (ar ? 'English' : 'العربية') + '</button>';
    const ct = u ? K.chatPeek(u.id) : null;
    /* v13: on a phone the header is one row (brand, cart, language, menu); the links open under it. */
    $('#nav').innerHTML = '<a class="brand" href="#/">' + esc(S().storeName) + '</a>' +
      '<div class="links" id="mnavp">' + a(shopHref('women'), 'Women') + a(shopHref('men'), 'Men') + a('#/offers', 'Offers') + a('#/track', 'Track order') + a('#/wishlist', 'Wishlist', w) + (u ? a('#/chat', 'Chat', ct ? ct.unreadC : 0) : '') + a(u ? '#/account' : '#/login', u ? 'Account' : 'Login') + a('#/cart', 'Cart', n) + '</div>' +
      '<div class="nright"><a class="mcart" href="#/cart" aria-label="Cart" title="Cart">' + CARTI + (n ? '<span class="badge">' + n + '</span>' : '') + '</a>' + LB +
      '<button type="button" class="mnav-btn" data-act="mnav" aria-expanded="false" aria-controls="mnavp" aria-label="Menu"><i></i><i></i><i></i></button></div>';
    const sk = $('.skip'); if (sk) sk.textContent = 'Skip to content';
    $('#foot').innerHTML = '© 2026 ' + esc(S().storeName) + ' · EST. 2026<br><a href="' + shopHref('women') + '">Women</a><a href="' + shopHref('men') + '">Men</a><a href="#/track">Track order</a><a href="#/policies">Shipping &amp; returns</a>' + (WA.on('floating') && WA.normalize(WA.cfg().number) ? '<a href="#" data-act="wa-float">WhatsApp</a>' : '');
    const fl = $('#wafloat'); if (fl) fl.innerHTML = WA.on('floating') ? '<button type="button" class="wafloat" data-act="wa-float" aria-label="Contact us on WhatsApp" title="Contact us">' + WAI + '<span>Contact us</span></button>' : '';
    document.title = I18N.T(S().storeName + ' | Egyptian Streetwear');
  }

  function card(p, i) {
    const on = K.wish().includes(p.id), st = stockTxt(p), off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0, rt = K.ratingOf(p.id);
    return '<article class="card" style="animation-delay:' + (i * 70) + 'ms"><a class="pic" href="#/product/' + esc(p.id) + '"><img loading="lazy" src="' + esc(p.image) + '" alt="' + esc(p.name) + '"></a>' +
      (off ? '<span class="tag off">-' + off + '%</span>' : '') + (st ? '<span class="tag st">' + esc(st) + '</span>' : '') + '<button class="heart' + (on ? ' on' : '') + '" data-act="wish" data-id="' + esc(p.id) + '" aria-label="Toggle wishlist for ' + esc(p.name) + '" aria-pressed="' + on + '">♥</button>' +
      '<div class="info"><a href="#/product/' + esc(p.id) + '" style="text-decoration:none">' + esc(p.name) + '</a><span>' + money(p.price) + (p.oldPrice > p.price ? '<small class="old">' + money(p.oldPrice) + '</small>' : '') + '</span></div><div class="cm">' + esc(secName(p.section)) + ' · ' + esc(p.category) + '</div>' + (rt.n ? '<div class="rts">' + starsHtml(rt.avg) + ' <small class="muted">(' + rt.n + ')</small></div>' : '') + (WA.on('product') && p.stock > 0 ? '<div class="wawrap">' + waBtn('wa-card', p.id, 'Order via WhatsApp') + '</div>' : '') + '</article>';
  }

  const V = {};
  const tile = (sec, tagline) => '<a class="stile ' + sec + '" href="' + shopHref(sec) + '"><img loading="lazy" src="' + ((window.__KA && window.__KA['assets/' + sec + '-watches.svg']) || 'assets/' + sec + '-watches.svg') + '" alt=""><div><h3>' + secName(sec) + '</h3><p>' + tagline + '</p><span class="btn sm">Browse</span></div></a>';
  const chips = (sec, cat) => '<div class="chips" role="navigation" aria-label="Category"><a href="' + shopHref(sec, '') + '" class="' + (!cat ? 'on' : '') + '">All</a>' + K.CATS.map(c => '<a href="' + shopHref(sec, c) + '" class="' + (cat === c ? 'on' : '') + '">' + c + '</a>').join('') + '</div>';
  V.home = () => {
    const act = K.db.products.filter(p => p.active), b = K.db.banners.filter(x => x.active);
    const feat = sec => { const a = act.filter(p => p.section === sec); return a.filter(p => p.featured).concat(a.filter(p => !p.featured)).slice(0, 4); };
    const emptySec = '<div class="empty"><p class="muted center">Coming soon</p></div>';
    const show = act.length ? '<h2 class="t">Latest pieces</h2><div class="showcase" id="showcase">' + act.map((p, i) => '<a class="slide' + (i ? '' : ' on') + '" href="#/product/' + esc(p.id) + '"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '"><span class="cap"><b>' + esc(p.name) + '</b> &middot; ' + money(p.price) + '</span></a>').join('') + '<div class="dots">' + act.map((p, i) => '<i class="' + (i ? '' : 'on') + '"></i>').join('') + '</div></div>' : '';
    return '<div class="hero" style="margin:-50px -5vw 50px"><div><img id="lg" src="assets/kairo-logo.jpg" alt="KAIRO gold falcon logo"><h1>' + esc(S().heroTitle) + '</h1><p>' + esc(S().heroSub) + '</p><a class="btn" href="' + shopHref('women') + '">Shop Women</a> <a class="btn" href="' + shopHref('men') + '">Shop Men</a></div></div>' +
      marquee() + show + offersRow() +
      b.map(x => '<div class="promo"><h3>' + esc(x.title) + '</h3><p class="muted">' + esc(x.text) + '</p>' + (/^#\//.test(x.link) ? '<a class="btn sm" style="margin-top:12px" href="' + esc(x.link) + '">View</a>' : '') + '</div>').join('') +
      '<h2 class="t">Shop by section</h2><div class="stiles">' + tile('women', "Women's collection") + tile('men', "Men's collection") + '</div>' + catGrid() +
      SECS.map(sec => '<h2 class="t" style="margin-top:60px">' + secName(sec) + '</h2>' + chips(sec, '') + (feat(sec).length ? '<div class="grid">' + feat(sec).map(card).join('') + '</div>' : emptySec)).join('') +
      (act.some(p => p.sold > 0) ? '<h2 class="t" style="margin-top:60px">Best sellers</h2><div class="grid">' + act.filter(p => p.sold > 0).sort((a, b) => b.sold - a.sold).slice(0, 4).map(card).join('') + '</div>' : '') +
      reviewsStrip() + trustRow() + '<div class="story rv"><h2 class="t">The Story</h2><p>Born in Cairo, carried by the falcon. KAIRO takes the symbols of ancient Egypt and cuts them into quiet, premium streetwear built for the city today.</p><div class="stats"><div><b>' + act.length + '</b><small>Pieces</small></div><div><b>2026</b><small>Established</small></div><div><b>100%</b><small>Made in Egypt</small></div></div></div>' +
      '<div class="center mt rv" style="margin-top:70px"><h2 class="t">Next Drop</h2><h3 style="font-weight:300;letter-spacing:.2em">Drop 002 · Coming Soon</h3><form data-form="notify" class="form" style="margin:20px auto 0"><label for="nf">Get notified (email)</label><input id="nf" type="email" required autocomplete="email"><button class="btn">Notify me</button></form></div>';
  };
  V.shop = q => {
    const s = q.get('q') || '', sec = SECS.includes(q.get('sec')) ? q.get('sec') : '', cat = K.CATS.includes(q.get('cat')) ? q.get('cat') : '', so = q.get('sort') || '';
    let l = K.db.products.filter(p => p.active && (!sec || p.section === sec) && (!cat || p.category === cat) && (!s || (p.name + ' ' + p.category + ' ' + p.section + ' ' + p.description + ' ' + (p.nameAr || '')).toLowerCase().includes(s.toLowerCase())));
    if (so === 'lo') l.sort((a, b) => a.price - b.price); if (so === 'hi') l.sort((a, b) => b.price - a.price);
    const crumb = (sec || cat) ? '<nav class="crumb" aria-label="Breadcrumb"><a href="#/shop">Shop</a>' + (sec ? ' › <a href="' + shopHref(sec) + '">' + secName(sec) + '</a>' : '') + (cat ? ' › <a href="' + shopHref(sec, cat) + '">' + cat + '</a>' : '') + '</nav>' : '';
    return crumb + '<h1 class="pg">' + (cat ? (sec ? secName(sec) + ' · ' : '') + cat : sec ? secName(sec) : 'Shop') + '</h1>' +
      toolsRow() + '<div class="chips secs" role="navigation" aria-label="Section"><a href="' + shopHref('', cat) + '" class="' + (!sec ? 'on' : '') + '">All</a>' + K.SECTIONS.map(x => '<a href="' + shopHref(x[0], cat) + '" class="' + (sec === x[0] ? 'on' : '') + '">' + x[1] + '</a>').join('') + '</div>' + chips(sec, cat) +
      '<form class="bar" data-form="filter" role="search"><input type="hidden" name="sec" value="' + esc(sec) + '"><input type="hidden" name="cat" value="' + esc(cat) + '"><input name="q" type="search" placeholder="Search products" aria-label="Search" value="' + esc(s) + '"><select name="sort" aria-label="Sort"><option value="">Featured</option><option value="lo"' + (so === 'lo' ? ' selected' : '') + '>Price: low to high</option><option value="hi"' + (so === 'hi' ? ' selected' : '') + '>Price: high to low</option></select><button class="btn sm">Apply</button></form>' +
      (l.length ? '<div class="grid">' + l.map(card).join('') + '</div>' : !K.db.products.some(p => p.active) ? '<div class="empty"><h2 class="t">Our collection is arriving soon.</h2><p class="muted center">New pieces are being added. Check back shortly, or message us on WhatsApp.</p></div>' : s ? '<p class="muted center">No products match. <a href="#/shop">Clear filters</a></p>' : '<div class="empty"><p class="muted center">No products in this category yet.</p><p class="center"><a class="btn sm" href="#/shop">Browse all products</a></p></div>');
  };
  /* ---------- v11: offers, reviews, advisor, compare ---------- */
  const AR_CAT = { Watches: 'ساعات', Glasses: 'نظارات', Wallets: 'محافظ', Accessories: 'إكسسوارات', Sneakers: 'كوتشات', Pants: 'بناطيل' };
  const L2 = (en, ar) => I18N.L(en, ar);
  const catName = c => L2(c, AR_CAT[c] || c);
  const pname = p => (I18N.isAr() && p.nameAr) ? p.nameAr : p.name;
  const num2 = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const starsHtml = n => { const r = Math.round(Number(n) || 0); let s = ''; for (let i = 1; i <= 5; i++) s += '<i class="' + (i <= r ? 'on' : '') + '">★</i>'; return '<span class="stars" role="img" aria-label="' + r + ' / 5">' + s + '</span>'; };
  const cdHtml = o => o.ends ? '<span class="cd" data-ends="' + esc(o.ends) + '">' + L2('Ends soon', 'ينتهي قريبا') + '</span>' : '';
  const marquee = () => { const w = K.CATS.map(c => '<span>' + catName(c) + '</span><i>✦</i>').join(''); return '<div class="marq" aria-hidden="true"><div class="marq-in">' + w + w + w + '</div></div>'; };
  const toolsRow = () => '<div class="tools"><a class="tool" href="#/advisor"><b>🎯</b>' + L2('Style advisor', 'مستشار الستايل') + '</a><a class="tool" href="#/compare"><b>⇄</b>' + L2('Compare', 'قارن') + '</a><a class="tool" href="#/offers"><b>%</b>' + L2('Offers', 'العروض') + '</a><a class="tool" href="#/wishlist"><b>♥</b>' + L2('Wishlist', 'المفضلة') + '</a></div>';
  const catGrid = () => {
    const act = K.db.products.filter(p => p.active);
    return '<h2 class="t" style="margin-top:60px">' + L2('Shop by category', 'تسوق حسب الفئة') + '</h2><div class="catgrid">' + K.CATS.map(c => {
      const n = act.filter(p => p.category === c).length;
      return '<a class="cat" href="#/shop?cat=' + encodeURIComponent(c) + '"><b>' + catName(c) + '</b><small>' + (n ? n + ' ' + (n === 1 ? L2('piece', 'قطعة') : L2('pieces', 'قطعة')) : L2('Coming soon', 'قريبا')) + '</small></a>';
    }).join('') + '</div>';
  };
  const offersRow = () => { const l = K.offersActive().slice(0, 3); if (!l.length) return ''; return '<h2 class="t" style="margin-top:60px">' + L2('Offers', 'العروض') + '</h2><div class="offrow">' + l.map(offerMini).join('') + '</div><p class="center"><a class="btn sm" href="#/offers">' + L2('See all offers', 'كل العروض') + '</a></p>'; };
  function offerMini(o) {
    const ls = K.offerLines(o), list = K.offerList(o), price = K.offerPrice(o), img = ls.length ? ls[0].p.image : '';
    return '<a class="omin" href="#/offers"><img src="' + esc(img) + '" alt=""><div><b>' + esc(I18N.isAr() && o.titleAr ? o.titleAr : o.title) + '</b><small class="muted">' + ls.length + ' ' + L2('pieces', 'قطعة') + (o.freeShip ? ' · ' + L2('Free shipping', 'شحن مجاني') : '') + '</small><div><span class="price">' + money(price) + '</span>' + (list > price ? ' <small class="old">' + money(list) + '</small>' : '') + '</div>' + cdHtml(o) + '</div></a>';
  }
  const reviewsStrip = () => {
    const all = K.reviewsAll(); if (!all.length) return '';
    const avg = Math.round(all.reduce((a, r) => a + (Number(r.stars) || 0), 0) / all.length * 10) / 10;
    return '<h2 class="t" style="margin-top:60px">' + L2('What customers say', 'آراء العملاء') + '</h2><p class="center" style="margin-top:-16px">' + starsHtml(avg) + ' <b>' + avg + ' / 5</b> <small class="muted">· ' + all.length + ' ' + L2('reviews', 'تقييم') + '</small></p><div class="rvgrid">' + all.slice(0, 3).map(r => '<div class="rv-card"><div class="rts">' + starsHtml(r.stars) + '</div><p>' + esc(r.text) + '</p><small class="muted">' + esc(r.name) + ' · ' + new Date(r.ts).toLocaleDateString('en-GB') + '</small></div>').join('') + '</div>';
  };
  const trustRow = () => {
    const it = [
      ['✦', L2('Original pieces', 'قطع أصلية'), L2('Chosen and checked by the store.', 'مختارة ومفحوصة من المتجر.')],
      ['⟡', L2('Fast delivery', 'توصيل سريع'), L2('We ship to every governorate.', 'بنشحن لكل المحافظات.')],
      ['☏', L2('Order on WhatsApp', 'اطلب على واتساب'), L2('One message and the store replies.', 'رسالة واحدة والمتجر يرد عليك.')],
      ['↺', L2('Easy returns', 'إرجاع سهل'), L2('Contact us within 7 days of delivery.', 'كلمنا خلال 7 أيام من الاستلام.')]
    ];
    return '<div class="trust">' + it.map(x => '<div><b>' + x[0] + '</b><strong>' + x[1] + '</strong><small>' + x[2] + '</small></div>').join('') + '</div>';
  };
  function shipBar(sub) {
    const free = Number(S().freeShipping) || 0; if (!free) return '';
    const left = Math.max(0, free - sub), pct = Math.min(100, Math.round(sub / free * 100));
    return '<div class="shipbar"><div class="sbt">' + (left ? L2(num2(left) + ' EGP away from free shipping', 'فاضل ' + num2(left) + ' جنيه ويوصلك الشحن مجانا') : L2('Free shipping unlocked', 'مبروك، الشحن مجاني')) + '</div><div class="sbp"><i style="width:' + pct + '%"></i></div></div>';
  }
  function reviewBlock(p) {
    const rs = K.reviewsFor(p.id), rt = K.ratingOf(p.id);
    const form = '<form data-form="review" data-pid="' + esc(p.id) + '" class="rform"><div id="rverr"></div><h3>' + L2('Write a review', 'اكتب تقييمك') + '</h3><label for="rvn">' + L2('Your name', 'اسمك') + '</label><input id="rvn" name="name" required autocomplete="name" maxlength="40"><label>' + L2('Your rating', 'تقييمك') + '</label><div class="starpick" role="group" aria-label="' + L2('Your rating', 'تقييمك') + '"><input type="hidden" name="stars" value="0"><button type="button" data-act="rv-star" data-v="1" aria-pressed="false">★</button><button type="button" data-act="rv-star" data-v="2" aria-pressed="false">★</button><button type="button" data-act="rv-star" data-v="3" aria-pressed="false">★</button><button type="button" data-act="rv-star" data-v="4" aria-pressed="false">★</button><button type="button" data-act="rv-star" data-v="5" aria-pressed="false">★</button></div><label for="rvt">' + L2('Your review', 'رأيك') + '</label><textarea id="rvt" name="text" rows="3" maxlength="500" required></textarea><button class="btn solid">' + L2('Send review', 'إرسال التقييم') + '</button></form>';
    return '<div class="rvsec"><h2 class="t" style="margin-top:70px">' + L2('Reviews', 'التقييمات') + '</h2>' + (rt.n ? '<p class="center">' + starsHtml(rt.avg) + ' <b>' + rt.avg + ' / 5</b> <small class="muted">· ' + rt.n + ' ' + L2('reviews', 'تقييم') + '</small></p>' : '<p class="muted center">' + L2('No reviews yet. Be the first.', 'لسه مفيش تقييمات. كن أول واحد.') + '</p>') + (rs.length ? '<div class="rvgrid">' + rs.map(r => '<div class="rv-card"><div class="rts">' + starsHtml(r.stars) + '</div><p>' + esc(r.text) + '</p><small class="muted">' + esc(r.name) + ' · ' + new Date(r.ts).toLocaleDateString('en-GB') + '</small></div>').join('') + '</div>' : '') + form + '</div>';
  }
  function offerCard(o) {
    const ls = K.offerLines(o), list = K.offerList(o), price = K.offerPrice(o), save = Math.max(0, list - price);
    const pick = l => {
      const p = l.p, q = 'data-o="' + esc(o.id) + '" data-p="' + esc(p.id) + '"';
      const sizes = (p.sizes || []).length ? '<select ' + q + ' data-k="size" aria-label="' + L2('Size', 'المقاس') + '"><option value="">' + L2('Size', 'المقاس') + '</option>' + p.sizes.map(z => '<option value="' + esc(z) + '">' + esc(z) + '</option>').join('') + '</select>' : '';
      const colors = (p.colors || []).length ? '<select ' + q + ' data-k="color" aria-label="' + L2('Color', 'اللون') + '"><option value="">' + L2('Color', 'اللون') + '</option>' + p.colors.map(z => '<option value="' + esc(z) + '">' + esc(z) + '</option>').join('') + '</select>' : '';
      return '<div class="oitem"><img src="' + esc(p.image) + '" alt=""><div><a href="#/product/' + esc(p.id) + '">' + esc(pname(p)) + '</a><small class="muted">' + money(p.price) + (l.qty > 1 ? ' × ' + l.qty : '') + '</small>' + (sizes || colors ? '<div class="opick">' + colors + sizes + '</div>' : '') + '</div></div>';
    };
    return '<article class="offer"><div class="ohead"><div><h2>' + esc(I18N.isAr() && o.titleAr ? o.titleAr : o.title) + '</h2><p class="muted">' + ls.length + ' ' + L2('pieces', 'قطعة') + (o.freeShip ? ' · ' + L2('Free shipping', 'شحن مجاني') : '') + '</p></div>' + cdHtml(o) + '</div><div class="oitems">' + ls.map(pick).join('') + '</div><div class="ofoot"><div><b class="price">' + money(price) + '</b>' + (save > 0 ? ' <small class="old">' + money(list) + '</small> <span class="save">' + L2('Save', 'وفر') + ' ' + money(save) + '</span>' : '') + '</div><button class="btn solid" data-act="offer-add" data-id="' + esc(o.id) + '">' + L2('Add bundle to cart', 'ضيف الباقة للسلة') + '</button></div></article>';
  }
  V.offers = () => {
    const l = K.offersActive();
    return '<h1 class="pg">' + L2('Offers', 'العروض') + '</h1><p class="muted">' + L2('Bundle offers, only while they last.', 'باقات بسعر واحد، لحد ما الكمية تخلص.') + '</p>' + (l.length ? l.map(offerCard).join('') : '<p class="muted center mt">' + L2('No offers right now.', 'مفيش عروض دلوقتي.') + ' <a href="#/shop">' + L2('Browse the collection', 'اتفرج على التشكيلة') + '</a></p>');
  };
  let adv = { sec: '', occ: 'everyday', budget: 3000 };
  function advise(sec, occ, budget) {
    const pref = { everyday: ['Accessories', 'Wallets', 'Glasses', 'Pants', 'Sneakers', 'Watches'], evening: ['Watches', 'Glasses', 'Accessories', 'Wallets', 'Pants', 'Sneakers'], gift: ['Watches', 'Accessories', 'Glasses', 'Wallets', 'Sneakers', 'Pants'], sport: ['Sneakers', 'Pants', 'Accessories', 'Wallets', 'Glasses', 'Watches'] }[occ] || [];
    const pool = K.db.products.filter(p => p.active && p.stock > 0 && (!sec || p.section === sec) && p.price <= budget);
    const picks = []; let left = budget;
    for (const c of pref) { if (picks.length >= 3) break; const cand = pool.filter(p => p.category === c && p.price <= left).sort((a, b) => b.price - a.price)[0]; if (cand) { picks.push(cand); left -= cand.price; } }
    if (!picks.length) { const ch = pool.slice().sort((a, b) => a.price - b.price)[0]; if (ch) { picks.push(ch); left -= ch.price; } }
    return { picks, left: Math.max(0, left), budget };
  }
  V.advisor = () => {
    const r = adv.budget ? advise(adv.sec, adv.occ, adv.budget) : null;
    const secOpt = '<option value="">' + L2('Everyone', 'الكل') + '</option>' + K.SECTIONS.map(x => '<option value="' + x[0] + '"' + (adv.sec === x[0] ? ' selected' : '') + '>' + I18N.T(x[1]) + '</option>').join('');
    const occOpt = [['everyday', L2('Everyday', 'كل يوم')], ['evening', L2('Evening out', 'خروجة بالليل')], ['gift', L2('A gift', 'هدية')], ['sport', L2('Sport', 'رياضة')]].map(x => '<option value="' + x[0] + '"' + (adv.occ === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('');
    return '<h1 class="pg">' + L2('Style advisor', 'مستشار الستايل') + '</h1><p class="muted">' + L2('Three answers and we put a look together inside your budget.', 'ثلاث إجابات ونجهزلك لوك في حدود ميزانيتك.') + '</p>' +
      '<form class="form panel" data-form="advisor"><label for="as">' + L2('For', 'لمين') + '</label><select id="as" name="sec">' + secOpt + '</select><label for="ao">' + L2('Occasion', 'المناسبة') + '</label><select id="ao" name="occ">' + occOpt + '</select><label for="ab">' + L2('Budget (EGP)', 'الميزانية (جنيه)') + '</label><input id="ab" name="budget" type="number" min="100" step="50" value="' + esc(adv.budget) + '"><button class="btn solid">' + L2('Build my look', 'جهزلي اللوك') + '</button></form>' +
      (r ? (r.picks.length ? '<h2 class="t" style="margin-top:60px">' + L2('Your look', 'اللوك بتاعك') + '</h2><div class="grid">' + r.picks.map(card).join('') + '</div><div class="panel sum"><div><span>' + L2('Look total', 'إجمالي اللوك') + '</span><span>' + money(r.budget - r.left) + '</span></div><div class="tot"><span>' + L2('Left in budget', 'الفاضل من الميزانية') + '</span><span>' + money(r.left) + '</span></div></div>' : '<p class="muted center mt">' + L2('Nothing in the store fits that budget yet. Try a higher budget.', 'مفيش حاجة في المتجر في حدود الميزانية دي. جرب ميزانية أعلى.') + '</p>') : '');
  };
  let cmp = { a: '', b: '' };
  const cmpRow = (lab, av, bv) => '<tr><th>' + lab + '</th><td>' + av + '</td><td>' + bv + '</td></tr>';
  V.compare = q => {
    if (!cmp.a && q && q.get('a')) cmp.a = q.get('a');
    const opt = sel => '<option value="">' + L2('Choose a piece', 'اختار قطعة') + '</option>' + K.db.products.filter(p => p.active).map(p => '<option value="' + esc(p.id) + '"' + (sel === p.id ? ' selected' : '') + '>' + esc(pname(p)) + '</option>').join('');
    const a = K.product(cmp.a), b = K.product(cmp.b);
    const side = p => p ? '<div class="cmpcard"><img src="' + esc(p.image) + '" alt=""><a href="#/product/' + esc(p.id) + '"><b>' + esc(pname(p)) + '</b></a><div class="price">' + money(p.price) + '</div></div>' : '<div class="cmpcard empty"><span class="muted">' + L2('Not chosen', 'لم يتم الاختيار') + '</span></div>';
    const yn = p => p.stock > 0 ? L2('In stock', 'متوفر') : L2('Sold out', 'نفد');
    return '<h1 class="pg">' + L2('Compare', 'قارن') + '</h1><div class="cmpick"><select data-act="cmp-a" aria-label="' + L2('First piece', 'القطعة الأولى') + '">' + opt(cmp.a) + '</select><select data-act="cmp-b" aria-label="' + L2('Second piece', 'القطعة الثانية') + '">' + opt(cmp.b) + '</select></div>' +
      (a || b ? '<div class="cmpgrid">' + side(a) + side(b) + '</div>' + (a && b ? '<div class="tw cmpt"><table><tr><th></th><td>' + esc(pname(a)) + '</td><td>' + esc(pname(b)) + '</td></tr>' + cmpRow(L2('Section', 'القسم'), esc(I18N.T(secName(a.section))), esc(I18N.T(secName(b.section)))) + cmpRow(L2('Category', 'الفئة'), catName(a.category), catName(b.category)) + cmpRow(L2('Price', 'السعر'), money(a.price), money(b.price)) + cmpRow(L2('Before', 'قبل الخصم'), a.oldPrice > a.price ? money(a.oldPrice) : '—', b.oldPrice > b.price ? money(b.oldPrice) : '—') + cmpRow(L2('Stock', 'المخزون'), yn(a), yn(b)) + cmpRow(L2('Rating', 'التقييم'), K.ratingOf(a.id).n ? starsHtml(K.ratingOf(a.id).avg) : '—', K.ratingOf(b.id).n ? starsHtml(K.ratingOf(b.id).avg) : '—') + '</table></div>' : '') : '<p class="muted center mt">' + L2('Pick two pieces to see them side by side.', 'اختار قطعتين تشوفهم جنب بعض.') + '</p>');
  };
  let sel = {};
  V.product = id => {
    const p = K.product(id); if (!p || !p.active) return V.nf();
    if (sel.pid !== id) { sel = { pid: id, size: null, color: null }; } sel.pid = id; const on = K.wish().includes(id);
    const rel = K.db.products.filter(x => x.active && x.id !== id && x.category === p.category && x.section === p.section).slice(0, 3);
    return '<div class="split"><div><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" style="width:100%;border:1px solid var(--line)"></div><div><p class="muted" style="letter-spacing:.2em;text-transform:uppercase;font-size:12px"><a href="' + shopHref(p.section) + '" style="text-decoration:none">' + esc(secName(p.section)) + '</a> › <a href="' + shopHref(p.section, p.category) + '" style="text-decoration:none">' + esc(p.category) + '</a></p><h1 class="pg" style="margin:6px 0 10px">' + esc(p.name) + '</h1><p class="price" style="font-size:22px">' + money(p.price) + (p.oldPrice > p.price ? '<small class="old">' + money(p.oldPrice) + '</small>' : '') + '</p><p style="margin:18px 0;color:#c9c2b3">' + esc(p.description) + '</p>' +
      (p.stock > 0 ? (p.colors && p.colors.length ? '<label>Color</label><div class="sz" role="group" aria-label="Color">' + p.colors.map(z => '<button data-act="color" data-v="' + esc(z) + '" class="' + (sel.color === z ? 'on' : '') + '" aria-pressed="' + (sel.color === z) + '">' + esc(z) + '</button>').join('') + '</div>' : '') + (p.sizes.length ? '<label>Size</label><div class="sz" role="group" aria-label="Size">' + p.sizes.map(z => '<button data-act="size" data-v="' + esc(z) + '" class="' + (sel.size === z ? 'on' : '') + '" aria-pressed="' + (sel.size === z) + '">' + esc(z) + '</button>').join('') + '</div>' : '') + '<label for="pq">Quantity</label><input id="pq" type="number" min="1" max="' + p.stock + '" value="1" style="width:100px"><p class="muted" style="margin-top:6px;font-size:13px">' + esc(stockTxt(p) || 'In stock') + '</p><div id="perr"></div><button class="btn solid" data-act="add" data-id="' + esc(id) + '">Add to cart</button> ' + (WA.on('product') ? waBtn('wa-detail', id, 'Order this product now', 'big') : '') + '<br>' : '<div class="err">Sold out</div>') +
      '<button class="btn" data-act="wish" data-id="' + esc(id) + '" aria-pressed="' + on + '">' + (on ? '♥ In wishlist' : '♡ Add to wishlist') + '</button> <a class="btn" href="#/compare?a=' + esc(id) + '">' + L2('Compare', 'قارن') + '</a></div></div>' + reviewBlock(p) + (rel.length ? '<h2 class="t" style="margin-top:70px">You may also like</h2><div class="grid">' + rel.map(card).join('') + '</div>' : '');
  };
  V.wishlist = () => { const l = K.wish().map(K.product).filter(p => p && p.active); return '<h1 class="pg">Wishlist</h1>' + (l.length ? '<div class="grid">' + l.map(card).join('') + '</div>' : '<p class="muted">Nothing saved yet. <a href="#/shop">Browse the collection</a>.</p>'); };
  V.cart = () => {
    const l = K.cartLines(); if (!l.length) return '<h1 class="pg">Cart</h1><p class="muted">Your cart is empty. <a href="#/shop">Shop now</a></p>';
    const sub = l.reduce((a, x) => a + x.total, 0);
    return '<h1 class="pg">Cart</h1><div class="split" style="grid-template-columns:2fr 1fr"><div>' + l.map(x => '<div class="line"><img src="' + esc(x.p.image) + '" alt=""><div class="gr"><a href="#/product/' + esc(x.pid) + '" style="text-decoration:none">' + esc(x.p.name) + '</a><div class="muted" style="font-size:13px">' + (vline(x) ? vline(x) + ' · ' : '') + money(x.p.price) + '</div></div><div class="qty"><button data-act="q" data-id="' + esc(x.pid) + '" data-s="' + esc(x.size) + '" data-c="' + esc(x.color || '') + '" data-d="-1" aria-label="Decrease">−</button><span>' + x.qty + '</span><button data-act="q" data-id="' + esc(x.pid) + '" data-s="' + esc(x.size) + '" data-c="' + esc(x.color || '') + '" data-d="1" aria-label="Increase">+</button></div><b class="price" style="min-width:90px;text-align:right">' + money(x.total) + '</b><button class="btn sm bad" data-act="rm" data-id="' + esc(x.pid) + '" data-s="' + esc(x.size) + '" data-c="' + esc(x.color || '') + '">Remove</button></div>').join('') + '</div>' +
      '<div class="panel sum">' + shipBar(sub) + '<div><span>Subtotal</span><span>' + money(sub) + '</span></div><p class="muted" style="font-size:13px"><span>Shipping is estimated below. The store confirms the final total with you on WhatsApp.</span>' + (S().freeShipping ? ' <span>Free shipping over ' + money(S().freeShipping) + '.</span>' : '') + '</p>' + (WA.on('cart') ? '<div class="wacart"><p class="muted" style="font-size:12px;margin:18px 0 6px">Send your whole cart to the store on WhatsApp. This is a request, not a confirmed order: the store confirms it with you in the chat.</p>' + cartCalc() + waBtn('wa-cart', '', 'Order the whole cart via WhatsApp', 'big full') + '</div>' : '<p class="muted mt">Ordering on WhatsApp is not available right now.</p>') + '</div></div>';
  };
  let coupon = '', cartGov = '';
  function cartCalc() {
    let e = '', t; const l = K.cartLines();
    try { t = K.totals(l, cartGov, coupon); } catch (x) { e = x.message; coupon = ''; t = K.totals(l, cartGov, ''); }
    return '<label for="cgov">Governorate (estimate shipping)</label><select id="cgov" data-act="cgov"><option value="">Choose...</option>' + Object.keys(S().gov).map(x => '<option value="' + esc(x) + '"' + (x === cartGov ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select><label for="ccpn">Coupon code (mentioned in your message, the store applies it when confirming)</label><div class="row"><input id="ccpn" value="' + esc(coupon) + '" style="flex:1" autocomplete="off"><button type="button" class="btn sm" data-act="ccoupon">Apply</button></div>' + err(e) + '<div class="sum" style="margin-top:10px">' + (t.bundle ? '<div><span>' + L2('Bundle saving', 'خصم الباقة') + '</span><span>−' + money(t.bundle) + '</span></div>' : '') + (t.discount ? '<div><span>Discount</span><span>−' + money(t.discount) + '</span></div>' : '') + '<div><span>Shipping</span><span>' + (cartGov ? (t.shipping ? money(t.shipping) : 'Free') : '-') + '</span></div><div class="tot"><span>Est. total</span><span>' + money(t.total) + '</span></div></div>';
  }
  V.order = no => {
    const o = K.db.orders.find(x => x.no === no); if (!o) return V.nf();
    const mine = K.currentUser(); if (!(mine && (o.customerId === mine.id || o.phone === mine.phone)) && sessionStorage.getItem('kairo_last') !== no) return V.nf();
    return '<div class="center"><h1 class="pg">Your order</h1><p><span>Order number</span> <b class="price">' + esc(o.no) + '</b></p><p class="muted">Use your order number and phone number to track it.</p></div>' + orderBody(o) + '<p class="center"><a class="btn" href="#/track">Track order</a> <a class="btn" href="#/shop">Keep shopping</a></p>';
  };
  function orderBody(o) {
    const flow = ['confirmed', 'shipped', 'delivered'], i = flow.indexOf(o.status);
    const when = s => { const h = (o.history || []).filter(x => x.status === s).pop(); return h ? new Date(h.ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; };
    return '<p class="center" style="margin:20px 0 6px"><span class="pill ' + esc(o.status) + '">' + esc(o.status) + '</span></p>' +
      (flow.includes(o.status) ? '<div class="steps">' + flow.map((s, k) => '<div class="' + (k <= i ? 'on' : '') + '">' + s + '<small>' + (k <= i ? when(s) : '') + '</small></div>').join('') + '</div>' : '') +
      '<div class="panel sum">' + o.items.map(x => '<div><span>' + esc(x.name) + vt(x) + ' × ' + x.qty + '</span><span>' + money(x.price * x.qty) + '</span></div>').join('') + (o.bundle ? '<div><span>' + L2('Bundle saving', 'خصم الباقة') + '</span><span>−' + money(o.bundle) + '</span></div>' : '') + '<div><span>Shipping to ' + esc(o.governorate) + '</span><span>' + (o.shipping ? money(o.shipping) : 'Free') + '</span></div>' + (o.discount ? '<div><span>Discount ' + esc(o.coupon) + '</span><span>−' + money(o.discount) + '</span></div>' : '') + '<div class="tot"><span>Total</span><span>' + money(o.total) + '</span></div><p class="muted" style="font-size:13px"><span>Deliver to:</span> ' + esc([o.name, o.address, o.city, o.governorate].filter(Boolean).join(', ')) + '</p></div>';
  }
  let tracked = null, terr = '';
  V.track = () => '<h1 class="pg">Track your order</h1><form data-form="track" class="form"><label for="tn">Order number (KR-1001)</label><input id="tn" name="no" required value="' + esc(new URLSearchParams(location.hash.split('?')[1] || '').get('no') || '') + '"><label for="tp">Phone number you ordered with</label><input id="tp" name="phone" required inputmode="tel"><button class="btn solid">Track</button></form><p class="muted" style="font-size:13px">Orders appear here after the store confirms them on WhatsApp.</p>' + err(terr) + (tracked ? '<h2 class="t mt">' + esc(tracked.no) + '</h2>' + orderBody(tracked) + '<p class="muted center mt" style="font-size:13px">Updated ' + esc(new Date(tracked.history[tracked.history.length - 1].ts).toLocaleString('en-GB')) + '</p>' : '');
  const authForm = (k, fields, btn, extra) => '<div class="form" style="margin:auto"><h1 class="pg">' + k + '</h1><div id="aerr"></div><form data-form="' + k.toLowerCase().replace(/ /g, '') + '" novalidate>' + fields + '<button class="btn solid" style="width:100%">' + btn + '</button></form>' + extra + '</div>';
  const fld = (id, l, t, ac) => '<label for="' + id + '">' + l + '</label><input id="' + id + '" name="' + id + '" type="' + (t || 'text') + '" autocomplete="' + (ac || 'off') + '" required>';
  V.login = () => authForm('Login', fld('email', 'Email', 'email', 'email') + fld('password', 'Password', 'password', 'current-password'), 'Login', '<p class="muted mt"><a href="#/register">Create account</a> · <a href="#/recover">Forgot password?</a></p>');
  V.register = () => authForm('Register', fld('name', 'Full name', 'text', 'name') + fld('email', 'Email', 'email', 'email') + fld('phone', 'Mobile (01xxxxxxxxx)', 'tel', 'tel') + fld('password', 'Password (8+, letters and numbers)', 'password', 'new-password'), 'Create account', '<p class="muted mt">Already registered? <a href="#/login">Login</a></p>');
  V.recover = () => authForm('Recover', fld('email', 'Email', 'email', 'email') + fld('code', 'Recovery code (shown when you registered)', 'text') + fld('password', 'New password', 'password', 'new-password'), 'Reset password', '<p class="muted mt" style="font-size:13px">There is no email service in this version, so recovery uses the code shown at registration. If you lost it, contact the store.</p>');
  V.account = () => {
    const u = K.currentUser(); if (!u) { location.hash = '#/login'; return ''; }
    const os = K.db.orders.filter(o => o.customerId === u.id || o.phone === u.phone), ns = K.db.notifications.filter(n => n.customerId === u.id || n.phone === u.phone).slice(0, 8);
    return '<div class="row sp"><h1 class="pg">Hello, ' + esc(u.name.split(' ')[0]) + '</h1><button class="btn sm" data-act="logout">Logout</button></div><p><span>Customer ID</span> <b class="price">' + esc(u.cno || u.id) + '</b></p><p><a class="btn" href="#/chat">Chat with us</a></p><div class="split"><div><h2 class="t" style="text-align:left">Profile</h2><div id="perr"></div><form data-form="profile" novalidate>' + fld('name', 'Name', 'text', 'name').replace('required', 'required value="' + esc(u.name) + '"') + fld('phone', 'Mobile', 'tel', 'tel').replace('required', 'required value="' + esc(u.phone) + '"') + '<label for="governorate">Governorate</label><select id="governorate" name="governorate"><option value="">Choose...</option>' + Object.keys(S().gov).map(x => '<option value="' + esc(x) + '"' + (x === u.governorate ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select>' + fld('city', 'City', 'text').replace('required', 'value="' + esc(u.city) + '"') + '<label for="address">Address</label><textarea id="address" name="address" rows="2">' + esc(u.address) + '</textarea><button class="btn solid">Save profile</button></form></div><div><h2 class="t" style="text-align:left">Orders</h2>' + (os.length ? '<div class="tw"><table><tr><th>No.</th><th>Date</th><th>Total</th><th>Status</th></tr>' + os.map(o => '<tr><td><a href="#/track?no=' + esc(o.no) + '">' + esc(o.no) + '</a></td><td>' + new Date(o.created).toLocaleDateString('en-GB') + '</td><td>' + money(o.total) + '</td><td><span class="pill ' + esc(o.status) + '">' + esc(o.status) + '</span></td></tr>').join('') + '</table></div>' : '<p class="muted">No orders yet.</p>') + '<h2 class="t mt" style="text-align:left">Notifications</h2>' + (ns.length ? ns.map(n => '<p style="font-size:14px;border-bottom:1px solid var(--line);padding:6px 0">' + esc(n.text) + '<br><small class="muted">' + new Date(n.ts).toLocaleString('en-GB') + '</small></p>').join('') : '<p class="muted">Nothing yet.</p>') + '</div></div>';
  };
  /* in-store chat with the admin (v9). Registered customers only; guests are sent to login and returned. */
  V.chat = () => {
    const u = K.currentUser(); if (!u) { needLogin(I18N.L('Log in or create an account to chat with the store.', 'سجل دخولك أو أنشئ حسابا عشان تكلم المتجر.')); return ''; }
    const t = K.chatWith(u.id); K.chatRead(u.id, 'customer'); chatSeen = t.msgs.length;
    return '<h1 class="pg">Chat with us</h1><p class="muted" style="font-size:13px">Message the store here and the team replies from the admin.</p><div class="chat"><div class="chat-msgs" id="cmsgs">' + (t.msgs.length ? t.msgs.map(m => K.chatBubble(m, 'customer')).join('') : '<p class="muted center" style="margin:auto">No messages yet. Say hello!</p>') + '</div><form data-form="chat" class="chat-bar"><input name="text" autocomplete="off" placeholder="Type a message" aria-label="Type a message"><input type="file" id="cimg" accept="image/png,image/jpeg,image/webp" class="hide" aria-label="Send a photo"><button type="button" class="btn sm" data-act="chat-img" title="Send a photo">Photo</button><button type="button" class="btn sm" data-act="chat-mic" title="Record a voice note">Mic</button><button class="btn sm solid">Send</button></form></div>';
  };
  V.policies = () => '<h1 class="pg">Shipping &amp; returns</h1><div class="panel"><p><span>Delivery across all Egyptian governorates. Fees depend on the governorate and are confirmed with you on WhatsApp.</span> <span>Orders over ' + money(S().freeShipping) + ' ship free.</span></p><p class="mt">Orders are placed on WhatsApp only. The store confirms your order, the total and the delivery details with you in the chat before anything ships. Please check the parcel on delivery.</p><p class="mt">Returns: contact the store within 7 days of delivery for unworn items. (Edit this text in the project before launch to match your real policy.)</p></div>';
  V.nf = () => '<div class="center"><h1 class="pg">Page not found</h1><a class="btn" href="#/">Back to home</a></div>';

  /* WhatsApp ordering helpers. Builds the message, validates, shows loading, opens wa.me. Never creates an order. */
  function doWA(btn, build, errBox, done) {
    if (btn.dataset.busy) return; const lab = btn.querySelector('span'), old = lab ? lab.textContent : '';
    const show = m => { if (errBox) errBox.innerHTML = err(m); else { const t = $('#perr'); if (t && btn.dataset.act === 'wa-detail') t.innerHTML = err(m); else toast(m); } };
    try {
      if (!WA.cfg().enabled) throw new Error(I18N.L('WhatsApp ordering is currently turned off.', 'الطلب عبر واتساب غير مفعل حاليا.'));
      btn.dataset.busy = '1'; btn.disabled = true; if (lab) lab.textContent = I18N.T('Preparing your message...');
      const text = build(); WA.open(text); if (errBox) errBox.innerHTML = ''; const t = $('#perr'); if (t && btn.dataset.act === 'wa-detail') t.innerHTML = '';
      toast(I18N.T('Your message is ready. Press Send in WhatsApp to finish. The order is not confirmed until the store replies.')); if (done) done();
    } catch (x) { show(x.message); }
    setTimeout(() => { delete btn.dataset.busy; btn.disabled = false; if (lab) lab.textContent = old; }, 900);
  }
  /* product card button: ask for required options in a small dialog first */
  function waProduct(b) {
    const p = K.product(b.dataset.id);
    try { WA.check(b.dataset.id, { qty: 1, size: (p && p.sizes && p.sizes.length) ? p.sizes[0] : null, color: (p && p.colors && p.colors.length) ? p.colors[0] : null }); } catch (x) { return toast(x.message); }
    const opt = (k, arr, lab) => arr && arr.length ? '<label>' + lab + '</label><div class="sz" role="group" aria-label="' + lab + '">' + arr.map(z => '<button type="button" data-w="' + k + '" data-v="' + esc(z) + '" data-act="wa-opt" aria-pressed="false">' + esc(z) + '</button>').join('') + '</div>' : '';
    const m = document.createElement('div'); m.className = 'modal wam'; m.dataset.pid = p.id; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="box"><div class="row sp"><h2 class="t" style="margin:0">' + esc(p.name) + '</h2><button type="button" class="btn sm" data-act="wa-close">Close</button></div><p class="price">' + money(p.price) + '</p>' + (p.description ? '<p class="muted" style="font-size:13px;margin:2px 0 0">' + esc(p.description) + '</p>' : '') + '<div id="waerr"></div>' + opt('color', p.colors, 'Color') + opt('size', p.sizes, 'Size') + '<label for="waq">Quantity</label><input id="waq" type="number" min="1" max="' + p.stock + '" value="1" style="width:100px"><div style="margin-top:18px">' + waBtn('wa-go', '', 'Order this product now', 'big full') + '</div></div>';
    m.addEventListener('click', e => { if (e.target === m) m.remove(); }); document.body.appendChild(m); const f = m.querySelector('button[data-w]') || m.querySelector('input'); f && f.focus();
  }

  function route() {
    const h = (location.hash || '#/').slice(1), [path, qs] = h.split('?'), q = new URLSearchParams(qs || ''), p = path.split('/').filter(Boolean);
    let html; const k = p[0] || 'home';
    if (k === 'product') html = V.product(decodeURIComponent(p[1] || '')); else if (k === 'order') html = V.order(decodeURIComponent(p[1] || '')); else if (k === 'shop') html = V.shop(q);
    else if (V[k] && k !== 'nf') html = V[k](q); else html = V.nf();
    chrome(); app.innerHTML = html; if (!['home'].includes(k)) window.scrollTo(0, 0);
    const cm = document.getElementById('cmsgs'); if (cm) cm.scrollTop = cm.scrollHeight;
    document.querySelectorAll('.rv').forEach(e => io.observe(e));
    if (window.KAIRO_GUIDE) window.KAIRO_GUIDE.sync();
  }
  const io = new IntersectionObserver(e => e.forEach(x => x.isIntersecting && x.target.classList.add('in')), { threshold: .1 });
  addEventListener('hashchange', route); addEventListener('kairo-data-ext', () => { route(); maybePopup(); });
  addEventListener('kairo-lang', () => { $('#toast').textContent = ''; document.querySelectorAll('.modal.wam').forEach(m => m.remove()); route(); });
  addEventListener('storage', () => { K.load(); route(); });

  /* Ordering needs an account. Browsing stays open to everyone; guests are sent to login and returned after. */
  function needLogin(msg) {
    if (K.currentUser()) return false;
    try { sessionStorage.setItem('kairo_back', location.hash || '#/'); } catch (e) { }
    toast(msg || I18N.L('Log in or create an account to place an order.', 'سجل دخولك أو أنشئ حسابا لتتمكن من الطلب.'));
    location.hash = '#/login'; return true;
  }

  /* chat: voice-note recorder (MediaRecorder) and light polling for admin replies while the chat page is open */
  let rec = null, recChunks = [], chatSeen = 0;
  function chatMic() {
    const u = K.currentUser(); if (!u) return;
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast(I18N.L('Voice notes are not supported in this browser.', 'الرسائل الصوتية غير مدعومة في هذا المتصفح.')); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(st => {
      recChunks = []; rec = new MediaRecorder(st);
      rec.ondataavailable = e => recChunks.push(e.data);
      rec.onstop = () => { st.getTracks().forEach(tr => tr.stop()); const blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' }); const r = new FileReader(); r.onload = () => { K.chatSend(u.id, 'customer', { type: 'voice', data: r.result }); route(); }; r.readAsDataURL(blob); };
      rec.start(); toast(I18N.L('Recording... tap Mic again to stop and send.', 'جاري التسجيل... اضغط مايك تاني للإيقاف والإرسال.'));
    }).catch(() => toast(I18N.L('Microphone permission is needed for voice notes.', 'محتاجين إذن المايكروفون للرسائل الصوتية.')));
  }
  setInterval(() => { document.querySelectorAll('[data-ends]').forEach(el => { const t = new Date(el.dataset.ends + 'T23:59:59').getTime() - Date.now(); if (!(t > 0)) { el.textContent = L2('Ended', 'انتهى'); return; } const d = Math.floor(t / 864e5), h = Math.floor(t % 864e5 / 36e5), m = Math.floor(t % 36e5 / 6e4), s = Math.floor(t % 6e4 / 1e3); el.textContent = (d ? d + L2('d ', 'ي ') : '') + h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }); }, 1000);
  setInterval(() => { if ((location.hash || '').indexOf('#/chat') === 0) { const u = K.currentUser(); if (u) { const t = K.chatPeek(u.id); if (t && t.msgs.length !== chatSeen) route(); } } }, 4000);

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'lang') { I18N.setLang(I18N.isAr() ? 'en' : 'ar'); return; }
    try {
      if (a === 'mnav') { const nv = $('#nav'); const open = nv.classList.toggle('open'); b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.setAttribute('aria-label', I18N.T(open ? 'Close menu' : 'Menu')); return; }
      if (a === 'wish') { const on = K.toggleWish(b.dataset.id); toast(on ? 'Saved to wishlist' : 'Removed from wishlist'); route(); }
      else if (a === 'size') { sel.size = b.dataset.v; document.querySelectorAll('[data-act=size]').forEach(x => { const o = x === b; x.classList.toggle('on', o); x.setAttribute('aria-pressed', o); }); }
      else if (a === 'color') { sel.color = b.dataset.v; document.querySelectorAll('[data-act=color]').forEach(x => { const o = x === b; x.classList.toggle('on', o); x.setAttribute('aria-pressed', o); }); }
      else if (a === 'add') { const pp = K.product(b.dataset.id); if (pp && pp.sizes.length && !sel.size) throw new Error('Choose a size first.'); if (pp && pp.colors && pp.colors.length && !sel.color) throw new Error('Choose a color first.'); K.addToCart(b.dataset.id, sel.size || '', $('#pq').value, sel.color); toast('Added to cart'); chrome(); }
      else if (a === 'q') { const l = K.cart().find(x => x.pid === b.dataset.id && x.size === b.dataset.s && (x.color || '') === (b.dataset.c || '')); K.setQty(b.dataset.id, b.dataset.s, l.qty + Number(b.dataset.d), b.dataset.c); route(); }
      else if (a === 'rm') { K.setQty(b.dataset.id, b.dataset.s, 0, b.dataset.c); route(); }
      else if (a === 'ccoupon') { coupon = $('#ccpn').value; route(); }
      else if (a === 'wa-card') { if (needLogin()) return; waProduct(b); }
      else if (a === 'wa-detail') { if (needLogin()) return; const pp = K.product(b.dataset.id); const q = $('#pq'); doWA(b, () => WA.productMessage(b.dataset.id, { qty: q ? q.value : 1, size: sel.size, color: sel.color })); }
      else if (a === 'wa-cart') { if (needLogin()) return; doWA(b, () => WA.cartMessage({ gov: cartGov, coupon })); }
      else if (a === 'wa-float') { e.preventDefault(); doWA(b, () => WA.contactMessage()); }
      else if (a === 'wa-close') { const m = b.closest('.modal'); m && m.remove(); }
      else if (a === 'wa-go') { const m = b.closest('.modal'); const pid = m.dataset.pid; const o = { qty: m.querySelector('#waq').value, size: (m.querySelector('[data-w=size].on') || { dataset: {} }).dataset.v || null, color: (m.querySelector('[data-w=color].on') || { dataset: {} }).dataset.v || null }; doWA(b, () => WA.productMessage(pid, o), m.querySelector('#waerr'), () => m.remove()); }
      else if (a === 'wa-opt') { b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }
      else if (a === 'offer-add') { const o = K.offerById(b.dataset.id); const picks = {}; document.querySelectorAll('[data-o="' + b.dataset.id + '"]').forEach(s => { const pp = picks[s.dataset.p] || (picks[s.dataset.p] = {}); pp[s.dataset.k] = s.value; }); K.offerAdd(o, picks); toast(L2('Bundle added to cart', 'الباقة اتضافت للسلة')); chrome(); }
      else if (a === 'rv-star') { const f = b.closest('form'); const v = Number(b.dataset.v); f.querySelector('[name=stars]').value = v; f.querySelectorAll('[data-act=rv-star]').forEach(x => { x.classList.toggle('on', Number(x.dataset.v) <= v); x.setAttribute('aria-pressed', String(Number(x.dataset.v) === v)); }); }
      else if (a === 'pop-close') { const m = b.closest('.modal'); m && m.remove(); }
      else if (a === 'chat-img') { const i = $('#cimg'); i && i.click(); }
      else if (a === 'chat-mic') { chatMic(); }
      else if (a === 'logout') { K.logout(); toast('Logged out'); location.hash = '#/'; route(); }
    } catch (x) { const t = $('#perr'); if (t) t.innerHTML = err(x.message); else toast(x.message); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = document.querySelector('.modal.wam'); if (m) m.remove(); const nv = $('#nav'); if (nv && nv.classList.contains('open')) { nv.classList.remove('open'); const mb = nv.querySelector('.mnav-btn'); if (mb) { mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', I18N.T('Menu')); } } } });
  document.addEventListener('change', e => {
    if (e.target.dataset && e.target.dataset.act === 'cgov') { cartGov = e.target.value; route(); return; }
    if (e.target.dataset && (e.target.dataset.act === 'cmp-a' || e.target.dataset.act === 'cmp-b')) { cmp[e.target.dataset.act === 'cmp-a' ? 'a' : 'b'] = e.target.value; route(); return; }
    if (e.target.id === 'cimg' && e.target.files && e.target.files[0]) { const u = K.currentUser(); const f = e.target.files[0]; if (u) K.chatImageData(f).then(d => { K.chatSend(u.id, 'customer', { type: 'image', data: d }); route(); }).catch(x => toast(x.message)); }
  });
  document.addEventListener('submit', async e => {
    const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const d = Object.fromEntries(new FormData(f)), n = f.dataset.form, box = $('#aerr') || $('#cerr') || $('#perr');
    const show = m => { const bx = box || $('#rverr'); if (bx) { bx.innerHTML = err(m); bx.scrollIntoView({ block: 'center' }); } else toast(m); };
    try {
      if (n === 'filter') location.hash = '#/shop?' + new URLSearchParams(Object.entries(d).filter(x => x[1])).toString();
      else if (n === 'notify') { if (!K.validEmail(d.undefined || f.querySelector('input').value)) throw new Error('Enter a valid email.'); const l = JSON.parse(localStorage.getItem('kairo_notify') || '[]'); l.push({ email: f.querySelector('input').value.trim(), ts: K.now() }); localStorage.setItem('kairo_notify', JSON.stringify(l)); toast('You are on the list'); f.reset(); }
      else if (n === 'login') { await K.login(d.email, d.password); toast('Welcome back'); const back = sessionStorage.getItem('kairo_back'); sessionStorage.removeItem('kairo_back'); location.hash = back && back !== '#/login' && back !== '#/register' ? back : '#/account'; }
      else if (n === 'register') { const r = await K.register(d); sessionStorage.setItem('kairo_user', r.customer.id); const back = sessionStorage.getItem('kairo_back'); sessionStorage.removeItem('kairo_back'); chrome(); app.innerHTML = '<div class="form" style="margin:auto"><h1 class="pg">Account created</h1><p><span>Customer ID</span> <b class="price">' + esc(r.customer.cno) + '</b></p><div class="okm">Save this recovery code. It is the only way to reset your password and it is shown once:<h2 style="letter-spacing:.2em;margin:10px 0;color:var(--g)">' + esc(r.recovery) + '</h2></div><a class="btn solid" href="' + esc(back && back !== '#/login' && back !== '#/register' ? back : '#/account') + '">Continue</a></div>'; }
      else if (n === 'recover') { const c = await K.recover(d.email, d.code, d.password); app.innerHTML = '<div class="form" style="margin:auto"><h1 class="pg">Password changed</h1><div class="okm">Your new recovery code (old one no longer works):<h2 style="letter-spacing:.2em;margin:10px 0;color:var(--g)">' + esc(c) + '</h2></div><a class="btn solid" href="#/login">Login</a></div>'; }
      else if (n === 'profile') { const u = K.currentUser(); if (d.name.trim().length < 2) throw new Error('Enter your name.'); if (!K.validPhone(d.phone)) throw new Error('Enter a valid mobile number.'); Object.assign(u, { name: d.name.trim(), phone: K.normPhone(d.phone), governorate: d.governorate, city: d.city.trim(), address: d.address.trim() }); K.save(); toast('Profile saved'); route(); }
      else if (n === 'track') { const o = K.track(d.no, d.phone); tracked = o; terr = o ? '' : 'No order found for that number and phone.'; route(); }
      else if (n === 'review') { K.addReview(f.dataset.pid, d.name, d.stars, d.text); toast(L2('Thank you, your review is live.', 'شكرا، تقييمك اتنشر.')); route(); }
      else if (n === 'advisor') { adv = { sec: d.sec || '', occ: d.occ || 'everyday', budget: Math.max(100, Number(d.budget) || 0) }; route(); }
      else if (n === 'chat') { const u = K.currentUser(); if (u && (d.text || '').trim()) { K.chatSend(u.id, 'customer', { type: 'text', text: d.text.trim() }); } route(); }
    } catch (x) { show(x.message); }
  });
  /* splash screen: gold logo reveal every time the site opens, then fades into the store (v9) */
  (function splash() {
    if (document.getElementById('kairo-splash')) return;
    const s = document.createElement('div'); s.id = 'kairo-splash'; s.setAttribute('aria-hidden', 'true');
    const v = document.createElement('div'); v.className = 'sp-view'; v.innerHTML = '<div class="sp-in"><img src="assets/kairo-logo.jpg" alt=""><div class="sp-word"><span>K</span><span>A</span><span>I</span><span>R</span><span>O</span></div><div class="sp-line"></div></div>';
    s.appendChild(v);
    document.body.appendChild(s);
    /* Center in the part of the page the visitor can actually see: in the hosted preview the frame is as tall
       as the page, so the screen band comes from js/pin.js (v13). Without a band the CSS inset:0 fills the
       browser window, which is what a normal phone browser wants. */
    const place = r => { if (r && r.height > 40) { v.style.top = r.top + 'px'; v.style.height = r.height + 'px'; v.style.bottom = 'auto'; } };
    if (window.KAIRO_PIN) window.KAIRO_PIN.watch(place);
    setTimeout(() => { s.classList.add('done'); setTimeout(() => s.remove(), 900); }, 3300);
  })();

  /* announcement popup written in Admin > Banners & homepage (v9). Shown once per session while the text is set;
     clearing the text in admin turns it off. */
  function maybePopup() {
    const t = (S().popup || '').trim(); if (!t) return;
    try { if (sessionStorage.getItem('kairo_popup') === t) return; } catch (e) { }
    try { sessionStorage.setItem('kairo_popup', t); } catch (e) { }
    const m = document.createElement('div'); m.className = 'modal wam'; m.setAttribute('role', 'dialog');
    m.innerHTML = '<div class="box pop"><img src="assets/kairo-logo.jpg" alt="" class="pop-logo"><p class="pop-txt">' + esc(t) + '</p><button type="button" class="btn solid" data-act="pop-close">Close</button></div>';
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    document.body.appendChild(m);
  }

  /* homepage showcase: auto-rotating product carousel, crossfade (v9) */
  let scI = 0;
  setInterval(() => {
    const sc = document.getElementById('showcase'); if (!sc) return;
    const slides = sc.querySelectorAll('.slide'), dots = sc.querySelectorAll('.dots i'); if (slides.length < 2) return;
    scI = (scI + 1) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('on', i === scI));
    dots.forEach((d, i) => d.classList.toggle('on', i === scI));
  }, 3500);

  K.load(); K.countVisit(); route(); maybePopup();
})();
