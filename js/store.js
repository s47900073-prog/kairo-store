/* KAIRO data layer. Everything lives in this browser's localStorage (no server).
   Clearly marked integration points for a real backend: search for "BACKEND:" */
(function (w) {
  'use strict';
  const KEY = 'kairo_db_v1';
  const GOV = {
    'Cairo': 60, 'Giza': 60, 'Qalyubia': 60,
    'Alexandria': 75, 'Gharbia': 75, 'Dakahlia': 75, 'Sharqia': 75, 'Monufia': 75, 'Beheira': 75, 'Kafr El Sheikh': 75, 'Damietta': 75, 'Port Said': 75, 'Ismailia': 75, 'Suez': 75, 'Fayoum': 75, 'Beni Suef': 75,
    'Minya': 95, 'Assiut': 95, 'Sohag': 95, 'Qena': 95, 'Luxor': 95, 'Aswan': 95,
    'Red Sea': 120, 'South Sinai': 120, 'North Sinai': 120, 'Matrouh': 120, 'New Valley': 120
  };
  const STATUSES = ['confirmed', 'shipped', 'delivered', 'cancelled']; // 'pending' only exists on old data and is shown as before
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => 'EGP ' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const uid = p => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  const now = () => new Date().toISOString();

  const SECTIONS = [['women', 'Women'], ['men', 'Men']];
  const CATS = ['Watches', 'Glasses', 'Wallets', 'Accessories', 'Sneakers', 'Pants'];
  const catSlug = c => String(c).toLowerCase();
  const CAT_SIZES = {};
  function seed() {
    return {
      v: 2, seq: 1000, pseq: 100, cseq: 100, /* pseq: automatic product codes K-101+, cseq: customer IDs CU-101+ */
      products: [], /* the store ships EMPTY: the owner adds his own products in Admin */
      orders: [], customers: [], coupons: [
        { id: 'c-welcome', code: 'WELCOME10', type: 'percent', value: 10, min: 0, max: 0, used: 0, expires: '', active: true }
      ],
      notifications: [],
      chats: [], /* in-store customer <-> admin chat threads (v9) */
      offers: [], /* bundle offers (v11): {id,title,titleAr,items:[{pid,qty}],price,oldPrice,ends,freeShip,active} */
      reviews: [], /* customer reviews (v11): {id,pid,name,stars,text,ts,shown} */
      visits: { total: 0, days: {} }, /* visitor counter: total + per-day tallies (v9) */
      settings: {
        storeName: 'KAIRO', tagline: 'Egyptian Streetwear · Est. 2026', announcement: 'New season is live. Free shipping over EGP 3,000.',
        heroTitle: 'KAIRO', heroSub: 'Egyptian Streetwear · Est. 2026', popup: '', /* announcement popup on site open; empty = off (v9) */
        whatsapp: '', wa: {}, email: '', freeShipping: 3000, lowStock: 5, gov: Object.assign({}, GOV),
        guide: true, guideName: 'HORUS', /* v12: floating guide assistant (Admin > Settings) */
        adminHash: '', adminSalt: ''
      },
      banners: [{ id: 'b1', title: 'New Season', text: 'Watches, glasses, wallets, accessories, sneakers and pants for her and for him.', link: '#/shop', active: true }]
    };
  }

  let db;
  function load() {
    try { const r = localStorage.getItem(KEY); if (r) { db = JSON.parse(r); } } catch (e) { db = null; }
    if (!db || !db.products) { db = seed(); save(); }
    if (!db.v || db.v < 2) { /* v1 -> v2: catalog moves to Women/Men sections. Orders, customers, coupons and settings are kept. */
      const demo = seed(); db.products = demo.products; db.banners = (db.banners || []).filter(b => b.id !== 'b1').concat(demo.banners.slice(0, 1)); db.v = 2;
      if (db.settings && /Drop 001 is live/.test(db.settings.announcement || '')) db.settings.announcement = demo.settings.announcement; save(); }
    db.products.forEach(p => { if (!p.section) p.section = 'men'; if (!Array.isArray(p.colors)) p.colors = []; if (!Array.isArray(p.sizes)) p.sizes = []; });
    const d = seed().settings; db.settings = Object.assign({}, d, db.settings); db.settings.gov = Object.assign({}, GOV, db.settings.gov || {});
    delete db.settings.codEnabled; delete db.settings.paymob; /* v4 -> v5: no online payment, WhatsApp-only ordering */
    if (!db.v || db.v < 5) { db.v = 5; save(); }
    if (db.v < 8) { /* v8: the store ships empty. Remove the old built-in demo products, keep anything the owner added. */
      db.products = db.products.filter(p => !/^p-(women|men)-(watches|glasses|wallets|accessories|sneakers|pants)-\d+$/.test(String(p.id)) && !/^p-(tee|hoodie|cargo)/.test(String(p.id)));
      db.v = 8; save(); }
    /* v9: visitor counter, automatic product codes, sequential customer IDs */
    if (!db.visits || typeof db.visits.total !== 'number' || !db.visits.days) { db.visits = { total: 0, days: {} }; save(); }
    if (typeof db.pseq !== 'number') { db.pseq = 100; save(); }
    if (typeof db.cseq !== 'number') { db.cseq = 100; save(); }
    let coded = false;
    db.products.forEach(p => { const m = /^K-(\d+)$/.exec(String(p.sku || '')); if (m && Number(m[1]) > db.pseq) db.pseq = Number(m[1]); });
    db.products.forEach(p => { if (!p.sku) { db.pseq++; p.sku = 'K-' + db.pseq; coded = true; } });
    db.customers.forEach(c => { const m = /^CU-(\d+)$/.exec(String(c.cno || '')); if (m && Number(m[1]) > db.cseq) db.cseq = Number(m[1]); });
    db.customers.forEach(c => { if (!c.cno) { db.cseq++; c.cno = 'CU-' + db.cseq; coded = true; } });
    if (coded) save();
    if (db.v < 9) { db.v = 9; save(); }
    /* v11: bundle offers + customer reviews. New arrays only, nothing to convert. */
    if (!Array.isArray(db.offers)) { db.offers = []; save(); }
    if (!Array.isArray(db.reviews)) { db.reviews = []; save(); }
    db.offers.forEach(o => { if (!Array.isArray(o.items)) o.items = []; });
    if (db.v < 11) { db.v = 11; save(); }
    db.settings.wa = Object.assign({}, w.WA ? w.WA.DEF : {}, db.settings.wa || {});
    if (!Array.isArray(db.chats)) { db.chats = []; save(); } /* v9 chat migration */
    db.chats.forEach(t => { if (!Array.isArray(t.msgs)) t.msgs = []; if (typeof t.unreadA !== 'number') t.unreadA = 0; if (typeof t.unreadC !== 'number') t.unreadC = 0; });
    if (w.WA && !db.settings.wa.number && db.settings.whatsapp) db.settings.wa.number = w.WA.normalize(db.settings.whatsapp); // migrate old single field
    return db;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); w.dispatchEvent(new Event('kairo-data')); return true; } catch (e) { alert('Storage is full or blocked. Export a backup and free some space.'); return false; } }

  /* ---------- hashing (PBKDF2 via WebCrypto). Client-side only: NOT real security, see README ---------- */
  async function hashPw(pw, salt) {
    const enc = new TextEncoder();
    if (w.crypto && crypto.subtle) {
      const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
      const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120000, hash: 'SHA-256' }, k, 256);
      return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381; const s = salt + pw; for (let i = 0; i < 20000; i++) h = ((h << 5) + h + s.charCodeAt(i % s.length)) | 0; return 'weak' + (h >>> 0).toString(16);
  }
  const rnd = n => { const a = new Uint8Array(n); (w.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256); return Array.from(a).map(x => x.toString(16).padStart(2, '0')).join(''); };
  function recoveryCode() { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const a = new Uint8Array(12); crypto.getRandomValues(a); return Array.from(a).map((x, i) => c[x % c.length] + (i % 4 === 3 && i < 11 ? '-' : '')).join(''); }

  /* login throttling: 5 failures => 5 minute lock */
  function throttle(name) {
    const k = 'kairo_lock_' + name; let s; try { s = JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { s = {}; }
    return { locked: () => s.until && Date.now() < s.until ? Math.ceil((s.until - Date.now()) / 1000) : 0, fail: () => { s.n = (s.n || 0) + 1; if (s.n >= 5) { s.until = Date.now() + 300000; s.n = 0; } localStorage.setItem(k, JSON.stringify(s)); }, ok: () => localStorage.removeItem(k) };
  }

  /* ---------- validation ---------- */
  const validPhone = p => /^(\+20|0020|0)?1[0125]\d{8}$/.test(String(p).replace(/[\s-]/g, ''));
  const normPhone = p => { p = String(p).replace(/[\s-]/g, ''); return p.replace(/^(\+20|0020)/, '0').replace(/^1/, '01'); };
  const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  /* ---------- customers ---------- */
  async function register(o) {
    const email = String(o.email || '').trim().toLowerCase();
    if (!o.name || o.name.trim().length < 2) throw new Error('Enter your full name.');
    if (!validEmail(email)) throw new Error('Enter a valid email.');
    if (!validPhone(o.phone)) throw new Error('Enter a valid Egyptian mobile number (01xxxxxxxxx).');
    if (!o.password || o.password.length < 8 || !/\d/.test(o.password) || !/[A-Za-z]/.test(o.password)) throw new Error('Password needs 8+ characters with letters and numbers.');
    if (db.customers.some(c => c.email === email)) throw new Error('This email is already registered.');
    const salt = rnd(16), code = recoveryCode(), rsalt = rnd(16);
    db.cseq++; const c = { id: uid('u-'), cno: 'CU-' + db.cseq, name: o.name.trim(), email, phone: normPhone(o.phone), salt, hash: await hashPw(o.password, salt), rsalt, rhash: await hashPw(code, rsalt), address: '', city: '', governorate: '', created: now(), blocked: false };
    db.customers.push(c); save(); return { customer: c, recovery: code };
  }
  async function login(email, pw) {
    const t = throttle('cust'); if (t.locked()) throw new Error('Too many attempts. Try again in ' + t.locked() + 's.');
    const c = db.customers.find(x => x.email === String(email).trim().toLowerCase());
    if (!c || (await hashPw(pw, c.salt)) !== c.hash) { t.fail(); throw new Error('Wrong email or password.'); }
    if (c.blocked) throw new Error('This account is disabled. Contact the store.');
    t.ok(); sessionStorage.setItem('kairo_user', c.id); return c;
  }
  async function recover(email, code, newPw) {
    const t = throttle('rec'); if (t.locked()) throw new Error('Too many attempts. Try again in ' + t.locked() + 's.');
    const c = db.customers.find(x => x.email === String(email).trim().toLowerCase());
    if (!c || (await hashPw(String(code).trim().toUpperCase(), c.rsalt)) !== c.rhash) { t.fail(); throw new Error('Email or recovery code is wrong.'); }
    if (!newPw || newPw.length < 8 || !/\d/.test(newPw) || !/[A-Za-z]/.test(newPw)) throw new Error('Password needs 8+ characters with letters and numbers.');
    c.salt = rnd(16); c.hash = await hashPw(newPw, c.salt);
    const nc = recoveryCode(); c.rsalt = rnd(16); c.rhash = await hashPw(nc, c.rsalt); save(); t.ok(); return nc;
  }
  const currentUser = () => db.customers.find(c => c.id === sessionStorage.getItem('kairo_user')) || null;
  const logout = () => sessionStorage.removeItem('kairo_user');

  /* ---------- cart / wishlist (per device) ---------- */
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const cart = () => jget('kairo_cart', []);
  const setCart = c => localStorage.setItem('kairo_cart', JSON.stringify(c));
  const wish = () => jget('kairo_wish', []);
  const setWish = c => localStorage.setItem('kairo_wish', JSON.stringify(c));
  const product = id => db.products.find(p => p.id === id);
  function addToCart(pid, size, qty, color) {
    color = color || '';
    const p = product(pid); if (!p || !p.active) throw new Error('Product unavailable.');
    qty = Math.max(1, parseInt(qty) || 1); const c = cart(); const l = c.find(x => x.pid === pid && x.size === size && (x.color || '') === color);
    const have = c.filter(x => x.pid === pid).reduce((a, x) => a + x.qty, 0); if (have + qty > p.stock) throw new Error(p.stock ? 'Only ' + p.stock + ' left in stock.' : 'Out of stock.');
    if (l) l.qty += qty; else c.push(color ? { pid, size, qty, color } : { pid, size, qty }); setCart(c);
  }
  function setQty(pid, size, qty, color) {
    color = color || ''; let c = cart(); const l = c.find(x => x.pid === pid && x.size === size && (x.color || '') === color); if (!l) return; const p = product(pid);
    qty = parseInt(qty) || 0; if (qty <= 0) c = c.filter(x => x !== l); else { const others = c.filter(x => x !== l && x.pid === pid).reduce((a, x) => a + x.qty, 0); l.qty = Math.max(1, Math.min(qty, p ? p.stock - others : qty)); } setCart(c);
  }
  function cartLines() { return cart().map(l => { const p = product(l.pid); return p && p.active ? Object.assign({}, l, { p, total: p.price * l.qty }) : null; }).filter(Boolean); }
  function toggleWish(id) { let w2 = wish(); w2 = w2.includes(id) ? w2.filter(x => x !== id) : w2.concat(id); setWish(w2); return w2.includes(id); }

  /* ---------- coupons / shipping ---------- */
  function checkCoupon(code, subtotal) {
    code = String(code || '').trim().toUpperCase(); if (!code) return { discount: 0 };
    const c = db.coupons.find(x => x.code === code);
    if (!c || !c.active) throw new Error('Invalid coupon code.');
    if (c.expires && new Date(c.expires + 'T23:59:59') < new Date()) throw new Error('This coupon has expired.');
    if (c.max && c.used >= c.max) throw new Error('This coupon has reached its usage limit.');
    if (subtotal < c.min) throw new Error('Minimum order for this coupon is ' + money(c.min) + '.');
    const d = c.type === 'percent' ? Math.round(subtotal * c.value) / 100 : Math.min(c.value, subtotal);
    return { discount: Math.min(d, subtotal), coupon: c };
  }
  function shippingFee(gov, subtotal) {
    const s = db.settings; if (!gov) return 0; if (s.freeShipping > 0 && subtotal >= s.freeShipping) return 0; return Number(s.gov[gov]) || 0;
  }
  function totals(lines, gov, code) {
    const subtotal = lines.reduce((a, l) => a + l.total, 0); const r = checkCoupon(code, subtotal);
    const b = bundleSaving(lines);
    const shipping = shippingFee(gov, Math.max(0, subtotal - r.discount - b.saving));
    return { subtotal, discount: r.discount, bundle: b.saving, bundleOffers: b.offers, coupon: r.coupon, shipping, total: Math.max(0, subtotal - r.discount - b.saving + shipping) };
  }

  /* ---------- orders ---------- */
  function notify(order, text) {
    db.notifications.unshift({ id: uid('n-'), orderNo: order.no, phone: order.phone, customerId: order.customerId || '', text, ts: now() }); db.notifications = db.notifications.slice(0, 500);
  }
  /* Register an order that the store owner has CONFIRMED manually on WhatsApp (admin only).
     Opening WhatsApp never calls this. f: {name, phone, governorate?, city?, address?, notes?, coupon?, shipping?, status?, items:[{pid, qty, size, color}]} */
  function registerOrder(f) {
    if (!f.name || f.name.trim().length < 2) throw new Error('Enter the customer name.');
    if (!validPhone(f.phone)) throw new Error('Enter a valid Egyptian mobile number for the customer.');
    const items = (f.items || []).filter(i => i && i.pid); if (!items.length) throw new Error('Add at least one product.');
    const lines = items.map(i => {
      const p = product(i.pid); if (!p) throw new Error('A selected product no longer exists.');
      const qty = parseInt(i.qty); if (!(qty >= 1)) throw new Error(p.name + ': quantity must be 1 or more.');
      if ((p.sizes || []).length && !i.size) throw new Error(p.name + ': choose a size.');
      if ((p.colors || []).length && !i.color) throw new Error(p.name + ': choose a color.');
      return { pid: p.id, p, qty, size: i.size || '', color: i.color || '', total: p.price * qty };
    });
    const dem = {}; for (const l of lines) { dem[l.pid] = (dem[l.pid] || 0) + l.qty; if (dem[l.pid] > l.p.stock) throw new Error(l.p.name + ': only ' + l.p.stock + ' in stock.'); }
    const subtotal = lines.reduce((a, l) => a + l.total, 0), r = checkCoupon(f.coupon, subtotal);
    const bs = bundleSaving(lines.map(l => ({ pid: l.pid, qty: l.qty }))); /* bundle offers in this order */
    const ship = f.shipping === '' || f.shipping == null ? shippingFee(f.governorate, Math.max(0, subtotal - r.discount - bs.saving)) : Number(f.shipping);
    if (!isFinite(ship) || ship < 0) throw new Error('Shipping must be a number, 0 or more.');
    const status = STATUSES.includes(f.status) ? f.status : 'confirmed';
    db.seq++; const o = {
      id: uid('o-'), no: 'KR-' + db.seq, customerId: '', name: f.name.trim(), phone: normPhone(f.phone), email: '',
      governorate: f.governorate || '', city: (f.city || '').trim(), address: (f.address || '').trim(), notes: (f.notes || '').trim().slice(0, 300),
      items: lines.map(l => Object.assign({ pid: l.pid, name: l.p.name, size: l.size, qty: l.qty, price: l.p.price }, l.color ? { color: l.color } : {})),
      subtotal, discount: r.discount, bundle: bs.saving, coupon: r.coupon ? r.coupon.code : '', shipping: ship, total: Math.max(0, subtotal - r.discount - bs.saving + ship),
      source: 'whatsapp', status, history: [{ status, ts: now() }], created: now()
    };
    const c = db.customers.find(x => x.phone === o.phone); if (c) o.customerId = c.id;
    lines.forEach(l => { l.p.stock -= l.qty; l.p.sold = (l.p.sold || 0) + l.qty; });
    if (r.coupon) r.coupon.used++;
    db.orders.unshift(o); notify(o, 'Order ' + o.no + ' was confirmed by the store. Total ' + money(o.total) + '.'); save(); return o;
  }
  function setStatus(id, status) {
    const o = db.orders.find(x => x.id === id); if (!o || !STATUSES.includes(status) || o.status === status) return o;
    if (o.status === 'cancelled') throw new Error('A cancelled order cannot be reopened.');
    if (status === 'cancelled') { o.items.forEach(i => { const p = product(i.pid); if (p) { p.stock += i.qty; p.sold = Math.max(0, (p.sold || 0) - i.qty); } }); if (o.coupon) { const c = db.coupons.find(x => x.code === o.coupon); if (c && c.used > 0) c.used--; } }
    o.status = status; o.history.push({ status, ts: now() });
    notify(o, 'Order ' + o.no + ' is now ' + status + '.'); save(); return o;
  }
  function track(no, phone) {
    const o = db.orders.find(x => x.no.toLowerCase() === String(no).trim().toLowerCase());
    if (!o || !validPhone(phone) || o.phone !== normPhone(phone)) return null; return o;
  }
  /* one-tap next step in the order lifecycle: confirmed -> shipped -> delivered ('pending' only exists on old data) */
  const NEXT = { pending: 'confirmed', confirmed: 'shipped', shipped: 'delivered' };

  /* ---------- visitor counter: one count per storefront session load, local like all store data ---------- */
  const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function countVisit() {
    try { if (sessionStorage.getItem('kairo_visit') === '1') return db.visits; } catch (e) { }
    db.visits.total++; const k = dayKey(); db.visits.days[k] = (db.visits.days[k] || 0) + 1;
    const ks = Object.keys(db.visits.days).sort(); if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(x => delete db.visits.days[x]);
    try { sessionStorage.setItem('kairo_visit', '1'); } catch (e) { }
    save(); return db.visits;
  }
  function visitStats() { return { total: db.visits.total, today: db.visits.days[dayKey()] || 0 }; }

  /* ---------- automatic product codes (K-101, K-102, ...) and code/customer lookup for admin ---------- */
  function nextProductCode() { db.pseq++; return 'K-' + db.pseq; }
  function findByCode(code) {
    let c = String(code || '').trim().toUpperCase().replace(/\s+/g, ''); if (!c) return null;
    if (/^\d+$/.test(c)) c = 'K-' + c;
    return db.products.find(p => String(p.sku || '').toUpperCase() === c || String(p.id).toUpperCase() === c) || null;
  }
  function customerByNo(no) {
    const c = String(no || '').trim().toUpperCase(); if (!c) return null;
    return db.customers.find(x => String(x.cno || '').toUpperCase() === c || x.id === no) || null;
  }

  /* ---------- in-store chat: customer <-> admin (v9) ----------
     BACKEND: when a real server exists, replace these functions with API calls (fetch/WebSocket).
     The storefront and admin UIs only ever call K.chat*, so the swap is contained here.
     Messages: { id, side: 'customer'|'admin', type: 'text'|'image'|'voice', text, data (data URL for image/voice), ts } */
  function chatThreads() { return db.chats.slice().sort((a, b) => String(b.updated).localeCompare(String(a.updated))); }
  function chatPeek(customerId) { return db.chats.find(x => x.customerId === customerId) || null; }
  function chatWith(customerId) {
    let t = chatPeek(customerId);
    if (!t) { t = { id: uid('ch-'), customerId, msgs: [], unreadA: 0, unreadC: 0, created: now(), updated: now() }; db.chats.push(t); save(); }
    return t;
  }
  function chatSend(customerId, side, msg) {
    const t = chatWith(customerId);
    const m = { id: uid('m-'), side, type: msg.type || 'text', text: String(msg.text || '').slice(0, 2000), data: String(msg.data || ''), ts: now() };
    if (m.type === 'text' && !m.text.trim()) return null;
    t.msgs.push(m); if (side === 'admin') t.unreadC++; else t.unreadA++; t.updated = m.ts; save(); return m;
  }
  function chatRead(customerId, side) { const t = chatPeek(customerId); if (t) { if (side === 'admin') t.unreadA = 0; else t.unreadC = 0; save(); } }
  function chatUnread(side) { return db.chats.reduce((a, t) => a + (side === 'admin' ? (t.unreadA || 0) : (t.unreadC || 0)), 0); }
  function chatBubble(m, me) {
    const body = m.type === 'image' ? '<img src="' + esc(m.data) + '" alt="Photo">' : m.type === 'voice' ? '<audio controls preload="metadata" src="' + esc(m.data) + '"></audio>' : esc(m.text);
    return '<div class="cmsg' + (m.side === me ? ' me' : '') + '">' + body + '<small>' + (m.side === 'admin' ? 'KAIRO &middot; ' : '') + new Date(m.ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</small></div>';
  }
  /* image files are downscaled to a data URL so localStorage stays small */
  function chatImageData(file) {
    return new Promise((res, rej) => {
      if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return rej(new Error('Use a PNG, JPG or WebP image.'));
      const r = new FileReader();
      r.onload = () => { const i = new Image(); i.onload = () => { const s = Math.min(1, 800 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.width * s)); c.height = Math.max(1, Math.round(i.height * s)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .82)); }; i.onerror = () => rej(new Error('Could not read the image.')); i.src = r.result; };
      r.onerror = () => rej(new Error('Could not read the image.')); r.readAsDataURL(file);
    });
  }


  /* ---------- v11: bundle offers ----------
     An offer is a fixed set of pieces sold together at one price. The saving is applied in the cart
     (and in the WhatsApp message) only while every piece of the offer is in the cart. */
  function offerLines(o) {
    return (o && o.items || []).map(it => { const p = product(it.pid); const q = Math.max(1, parseInt(it.qty) || 1); return p && p.active ? { p, qty: q, total: p.price * q } : null; }).filter(Boolean);
  }
  function offerList(o) { return offerLines(o).reduce((a, l) => a + l.total, 0); }
  function offerPrice(o) { const l = offerList(o), pr = Number(o && o.price); return pr > 0 ? pr : l; }
  function offersActive() {
    const t = Date.now();
    return db.offers.filter(o => o && o.active && (!o.ends || new Date(o.ends + 'T23:59:59').getTime() > t) && offerLines(o).length);
  }
  function offerById(id) { return db.offers.find(o => o.id === id) || null; }
  /* picks: { <productId>: {size, color} } - only needed for pieces that have sizes/colors */
  function offerAdd(o, picks) {
    const ls = offerLines(o);
    if (!ls.length) throw new Error('This offer has no available pieces right now.');
    ls.forEach(l => {
      const k = (picks && picks[l.p.id]) || {};
      if ((l.p.sizes || []).length && !k.size) throw new Error('Choose a size for ' + l.p.name + '.');
      if ((l.p.colors || []).length && !k.color) throw new Error('Choose a color for ' + l.p.name + '.');
      if (l.p.stock < l.qty) throw new Error(l.p.name + ': only ' + l.p.stock + ' in stock.');
    });
    ls.forEach(l => { const k = (picks && picks[l.p.id]) || {}; addToCart(l.p.id, k.size || '', l.qty, k.color || ''); });
  }
  /* how much the bundles in the cart save: an offer counts only when all of its pieces are there */
  function bundleSaving(lines) {
    let saving = 0; const names = [];
    offersActive().forEach(o => {
      const ls = offerLines(o); if (!ls.length) return;
      const ok = ls.every(l => (lines || []).filter(x => x.pid === l.p.id).reduce((a, x) => a + (Number(x.qty) || 0), 0) >= l.qty);
      if (!ok) return;
      const list = ls.reduce((a, l) => a + l.p.price * l.qty, 0), price = offerPrice(o);
      if (list > price) { saving += list - price; names.push(o.title || 'Offer'); }
    });
    return { saving, offers: names };
  }

  /* ---------- v11: customer reviews ---------- */
  const reviewsAll = () => db.reviews.filter(r => r && r.shown !== false).sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  const reviewsFor = pid => reviewsAll().filter(r => r.pid === pid);
  function ratingOf(pid) { const l = reviewsFor(pid); return { n: l.length, avg: l.length ? Math.round(l.reduce((a, r) => a + (Number(r.stars) || 0), 0) / l.length * 10) / 10 : 0 }; }
  function addReview(pid, name, stars, text) {
    const p = product(pid); if (!p) throw new Error('That piece is not in the store.');
    name = String(name || '').trim(); text = String(text || '').trim(); stars = Math.round(Number(stars) || 0);
    if (name.length < 2) throw new Error('Enter your name.');
    if (!(stars >= 1 && stars <= 5)) throw new Error('Choose a rating from 1 to 5 stars.');
    if (text.length < 3) throw new Error('Write a few words about the piece.');
    let seen = []; try { seen = JSON.parse(localStorage.getItem('kairo_rv_' + p.id) || '[]') || []; } catch (e) { }
    if (seen.indexOf(p.id) >= 0) throw new Error('You already reviewed this piece.');
    const r = { id: uid('r-'), pid: p.id, name: name.slice(0, 40), stars, text: text.slice(0, 500), ts: now(), shown: true };
    db.reviews.unshift(r); seen.push(p.id);
    try { localStorage.setItem('kairo_rv_' + p.id, JSON.stringify(seen)); } catch (e) { }
    save(); return r;
  }

  /* ---------- analytics ---------- */
  function stats() {
    const valid = db.orders.filter(o => o.status !== 'cancelled'), by = s => db.orders.filter(o => o.status === s).length;
    const best = {}; valid.forEach(o => o.items.forEach(i => best[i.name] = (best[i.name] || 0) + i.qty));
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); days.push({ d, label: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), v: 0 }); }
    valid.forEach(o => { const t = new Date(o.created); t.setHours(0, 0, 0, 0); const x = days.find(y => y.d.getTime() === t.getTime()); if (x) x.v += o.total; });
    return {
      orders: db.orders.length, pending: by('confirmed'), completed: by('delivered'), cancelled: by('cancelled'), customers: db.customers.length,
      revenue: valid.reduce((a, o) => a + o.total, 0), units: valid.reduce((a, o) => a + o.items.reduce((b, i) => b + i.qty, 0), 0),
      low: db.products.filter(p => p.stock <= db.settings.lowStock), best: Object.entries(best).sort((a, b) => b[1] - a[1]).slice(0, 5), days
    };
  }
  const csvCell = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const toCSV = (head, rows) => '\ufeff' + [head].concat(rows).map(r => r.map(csvCell).join(',')).join('\r\n');
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

  w.K = { SECTIONS, CATS, load, save, get db() { return db; }, esc, money, uid, now, GOV, STATUSES, hashPw, rnd, throttle, validPhone, validEmail, normPhone, register, login, recover, currentUser, logout, cart, cartLines, addToCart, setQty, setCart, wish, toggleWish, product, checkCoupon, shippingFee, totals, registerOrder, setStatus, track, NEXT, countVisit, visitStats, nextProductCode, findByCode, customerByNo, chatThreads, chatPeek, chatWith, chatSend, chatRead, chatUnread, chatBubble, chatImageData, offerLines, offerList, offerPrice, offersActive, offerById, offerAdd, bundleSaving, reviewsAll, reviewsFor, ratingOf, addReview, stats, toCSV, download, notify, reset() { localStorage.removeItem(KEY); db = null; load(); } };
  /* another tab (for example admin.html) changed the catalog: reload it and let the storefront redraw, no page reload needed */
  w.addEventListener('storage', e => { if (e.key === KEY) { try { db = JSON.parse(e.newValue); } catch (x) { return; } if (db && db.products) w.dispatchEvent(new Event('kairo-data-ext')); } });
  load();
})(window);
