KAIRO - Egyptian Streetwear (English) - Store v11
==================================================
OPEN
  Unzip, keep every folder as is, double-click index.html (store) or admin.html (admin).
  Works offline. Tested in Chrome (file:// and headless).

FIRST RUN
  admin.html asks you to CHOOSE the admin password (10+ chars, letters+numbers). There is no default password.

FOLDERS
  index.html / admin.html   store and admin dashboard
  css/style.css             dark & gold design (unchanged identity)
  js/store.js               data layer, cart, orders, coupons, shipping, auth, analytics
  js/shop.js, js/admin.js   storefront and admin screens
  js/wa.js                  WhatsApp ordering (central number, message builder, wa.me links)
  js/motion.js              scroll reveals, tilt/drag parallax, shake pulse, tap feedback
  assets/                   logo and product images
  backup/                   the ORIGINAL landing page, untouched
  sitemap.xml / robots.txt  search-engine files for a real https host (harmless offline)

STORE FEATURES
  Search, category filter, sort, product pages with size/qty, stock limits, wishlist, cart with quantity updates,
  coupon codes, shipping fee per Egyptian governorate with free-shipping threshold, WhatsApp-only ordering with manual order registration
  (Egyptian mobile format), order confirmation, order tracking (order number + phone), customer accounts
  (register, login, profile, order history, notifications), password recovery by recovery code.

ADMIN FEATURES
  Dashboard (revenue, orders by status, customers, 14-day sales chart, best sellers, low-stock list), product add/edit/delete/hide
  with image upload, per-product optional sizes and colors (a toggle each: on = you type the available
  sizes/colors yourself, off = the product has none) and a bilingual (EN/AR) description, orders (search, filter, status changes, cancel restores stock, printable invoice, WhatsApp message link),
  customers (disable/enable), coupons, banners/homepage text, settings (shipping fees, free shipping, low-stock level, WhatsApp),
  CSV export (orders, products, customers), JSON backup/restore, admin password change.

HONEST LIMITATIONS (read before going live)
  1. NO SERVER. All data (products, orders, customers) is stored in the browser's localStorage on ONE device.
     Orders placed by customers on their own phones are NOT visible in your admin. This is a demo-grade/offline version.
     A real store needs a backend + database. js/store.js is the only data layer: replace it with API calls (search "BACKEND:").
  2. Security is client-side only. The admin password and customer passwords are hashed (PBKDF2) but anyone with access to the
     browser profile or the files can bypass it. Do not use real sensitive data or treat this as production security.
     Included hygiene: output escaping against XSS, Content-Security-Policy, input validation, login lockout (5 tries / 5 min),
     CSV formula protection, no card data stored anywhere.
  3. Ordering: WhatsApp only. There is no online payment, no checkout and no Paymob. Opening WhatsApp never creates an order.
     When a customer sends you a message and you agree on it, open Admin > Orders > Register WhatsApp order. Only registered orders
     get an order number, reduce stock, count coupon use and show in customer tracking (order number + phone).
     Coupons: the customer can type a code in the cart, it appears in the WhatsApp message as an estimate, and it only counts when you
     enter the code on the registered order. WhatsApp message language: Admin > WhatsApp (default always Arabic, or follow the site toggle).
  4. Notifications: no email/SMS service. Customers see in-app notifications; admin gets a WhatsApp click-to-chat link per order.
  5. Password recovery uses a one-time recovery code shown at registration (no email service).
  6. Shipping fees are placeholder zone rates. Set your real courier rates in Admin > Settings. Edit return policy text in js/shop.js.
  7. Product images are simple illustrations. Upload real photos in Admin > Products.
  8. Hosting: to publish, upload the folder to any static host (Netlify, Vercel, GitHub Pages). For a public multi-user store, see (1).


WHATSAPP ORDERING (new)
  Admin > WhatsApp: set ONE Egyptian number (01x..., +20..., 0020... all accepted, stored as 201x...), master switch, switches for
  product buttons / cart button / floating button, include SKU / product link / old price, editable first and last lines of the
  messages, Test button. The number lives only in settings (K.db.settings.wa.number); no file hardcodes it.
  Storefront: "اطلب عبر واتساب" on every product card (home, shop, category, search, wishlist, best sellers, related), "اطلب المنتج الآن"
  on the product page, "اطلب السلة عبر واتساب" in the cart (one message with all items, subtotal, discount, shipping estimate, total),
  floating "تواصل معنا" button. Card buttons open a small dialog to pick size/color/quantity first.
  Checks before WhatsApp opens: product exists, active, in stock, valid quantity, required size/color chosen, number valid. Arabic errors.
  Opening WhatsApp never creates an order and never changes stock. The customer presses Send; you confirm the order yourself.
  Products now have optional SKU and Colors fields (Admin > Products). Missing fields are left out of messages (SKU falls back to product id).
  Product link in messages needs the store on a real https address; from a local file:// copy it is omitted.

MOTION
  Scroll-triggered reveals, hero logo parallax (device tilt on Android Chrome; finger-drag fallback; scroll depth), shake = gold pulse,
  pressed-state + soft gold ripple + tiny vibration on taps. Respects the phone's "reduce motion" setting.


V4 CHANGES: SECTIONS + LANGUAGE
  Catalog: Women and Men sections, each with Watches, Glasses, Wallets, Accessories, Sneakers, Pants.
    Nav (Women / Men), breadcrumbs, section + category chips and search all follow section > category > product.
    24 demo products (2 per section/category) with English + Arabic names, SKUs, EGP prices, simple gold line-art images in assets/.
    Admin > Products: section and category dropdowns, Arabic name/description fields, filter by section/category, add/edit/delete.
    Sizes are optional (watches, glasses, wallets, accessories have none; sneakers and pants do).
    Data from an older v1 browser database is migrated automatically: orders, customers, coupons and settings are kept,
    the old 3 demo products are replaced by the new catalog.
  Language: English by default. The button at the top (العربية / English) switches the WHOLE storefront and back. RTL in Arabic.
    The choice is saved (localStorage "kairo_lang"). All translations live in js/i18n.js (dictionary D and patterns P).
    Product names/descriptions use the Arabic fields set in Admin (nameAr / descriptionAr); if empty the English text is shown.
  WhatsApp messages follow the site language: Arabic message when the site is Arabic, English message when it is English.
    Admin > WhatsApp has Arabic and English first/last lines. Colors and governorates are translated in the Arabic message.
  Admin stays in English (it is for the store owner). Custom banner/announcement text you type is shown as typed in both languages.

V7 CHANGES: PER-PRODUCT OPTIONS + BILINGUAL ADMIN
  Admin > Products, add/edit: a "This product has sizes" toggle. On = you type the available sizes for this
    product yourself (comma separated, e.g. S,M,L,XL or 42,43,44). Off = the product has no size at all.
    Same idea for colors with a "This product has colors" toggle. Description fields (English + Arabic) as before.
  Storefront: size and color pickers appear only for products that have them, with exactly the options you typed.
    Products without them order with no size/color step (product page, card order dialog, cart and WhatsApp checks).
    The description shows on the product page and in the card order dialog. The WhatsApp message includes
    size/color only when set. Existing products keep their current sizes/colors as their lists (the toggles
    simply follow the saved list).
  Admin is bilingual now: a العربية/English link in the admin sidebar switches the admin interface language,
    same dictionary pattern as the storefront (choice shared with the storefront toggle, saved on the device).

PRIVATE ADMIN (v6)
  The storefront has NO admin button, link or Store/Admin switch. Open admin.html directly (bookmark it) to reach the password gate.
  In the hosted web version, bookmark <page link>#/owner-k7q4x9 instead.

V8 CHANGES: EMPTY CATALOG + LIVE ADD/DELETE
  The store ships with NO products. Sections (Women, Men) and categories stay; empty ones show a clean
    "Coming soon" / "Our collection is arriving soon" state. Old demo products in an existing browser are removed on first load.
  Add product: appears on the storefront at once (home section, shop, category), no reload. Delete: really removes it.
  In the hosted viewer the admin and storefront switch with the Storefront / Admin buttons at the top, without reloading.
    The viewer keeps data in the page only, so a browser reload clears it (expected there). In the downloaded files data is kept in localStorage.
  Delete and restore now use an in-page confirm dialog (the viewer blocks the browser confirm box).

V9 CHANGES: VISITS + ORDER LIFECYCLE + PRODUCT CODES + ACCOUNTS
  Visitor counter: each storefront session counts one visit (one per browser tab session). Admin > Dashboard
    shows Total visits and Visits today, in English and Arabic.
  Order lifecycle: Admin > Orders. Register the order after you confirm it on WhatsApp, then move it with the
    one-tap button: confirmed -> shipped -> delivered (the same button is in the order page and the orders table).
    Cancel stays in the status dropdown and restores stock and coupon use. The customer tracking page
    (order number + phone) shows the current status pill and the step bar with the time each step happened,
    updating when you change the status (an open storefront tab refreshes itself). Both languages.
  Automatic product codes: every product you add gets a unique code automatically (K-101, K-102, ...).
    No typing. Admin > Products has a Find by code box: paste the code a customer sends you on WhatsApp and
    see the product name, price and stock at once. The code is included in the WhatsApp order message.
  Accounts required for ordering: anyone can browse, but the WhatsApp order buttons send guests to log in or
    create an account first (then return them to where they were). Each registered customer gets a unique
    customer ID (CU-101, CU-102, ...) shown on the account page and on the Account created screen.
    Admin > Customers shows the ID, searches by ID, name or phone, and View opens a customer's details with
    all their registered orders. Orders you register link to the customer automatically when the phone matches.
  In-store chat: a Chat link in the storefront menu (registered customers only; guests are sent to log in first)
    opens a thread with the store. Text, photos and voice notes are supported. Admin > Chats lists every
    customer thread with their name and customer ID, and you reply inline (text, photo, voice note too).
    Unread messages get a gold badge in the admin menu and the customer's menu. Chats live in localStorage
    like the rest of the store; all chat reads/writes go through the K.chat* functions in js/store.js, which
    are the marked seam (BACKEND:) where a real server can replace them later.
  Announcement popup: Admin > Banners & homepage has an Announcement popup field. Whatever you write there
    (a discount, news) pops up over the store when a visitor opens the site, once per visit. Clear the text
    and it stops showing.
  Splash screen: every time the site opens, a short dark & gold loading screen shows the KAIRO logo and
    name with an animated reveal, then fades into the store.
  Homepage showcase: under the hero, an auto-rotating photo carousel cycles through every product in the
    store (name + price, tap to open). While the catalog is empty it stays hidden and the empty states show.

V11 CHANGES: OFFERS, REVIEWS, ADVISOR, COMPARE
  Offers (bundles): Admin > Offers. An offer is a set of pieces you already sell, at one price.
    Pick the pieces with the tick boxes and set how many of each, name it in English and Arabic,
    set the bundle price and an optional end date/time. The storefront shows the saving
    (old total minus bundle price) and the discount percentage.
    Storefront: an Offers link in the menu, an offers row on the home page, an offers page with a
    countdown to the end time and an "add the whole bundle to the cart" button, and a gold
    discount badge on the product cards that are inside an offer.
    Cart: when every piece of a bundle is in the cart, the cart subtracts the saving and shows
    "Bundle saving -EGP n" in the summary and in the WhatsApp message. Remove a piece and the
    saving disappears. Nothing is charged online; the saving is an estimate you confirm on WhatsApp.
  Reviews: customers rate a product 1-5 stars and write a short review on the product page.
    The product page shows the average, the count and every review; the home page has a
    "What customers say" strip. Admin > Reviews lists all reviews with hide and delete.
    Reviews are stored in the browser like the rest of the data (see limitation 1).
  Style advisor: a "Find your look" page. Three questions (style, occasion, budget) and the
    advisor shows the pieces from YOUR catalog that fit, with a link to each. Nothing is invented:
    it only picks from the products you added, so keep the catalog filled for it to be useful.
  Compare: a compare link on the product cards. Up to three pieces side by side (price, category,
    sizes, colors, stock) to help a customer choose.
  Free-shipping bar: the cart shows how much is left to reach your free-shipping threshold,
    with a progress bar (the threshold is the one in Admin > Settings).
  Home page extras: a category grid with the number of pieces in each, a gold scrolling text band,
    a trust row (original pieces, delivery, WhatsApp replies) and a short story block.
  Admin: two new sections, Offers and Reviews (English and Arabic like the rest of the admin).

V11 SEO + SHARING
  index.html now carries a real page title, description, keywords, canonical link, Open Graph and
  Twitter tags, a Store structured-data block, a favicon and a theme colour, so a shared link shows
  the store name and a summary instead of a bare URL. sitemap.xml and robots.txt are included for a
  real https host. Update the domain in those files (and in the canonical/Open Graph tags) when you
  publish on your own domain.

V11 LIMITS (same as before, stated again so nothing is a surprise)
  WhatsApp only: there is still no online payment, no checkout, no card entry and no receipt upload.
    Offers, reviews and the advisor only help the customer decide; the order is still confirmed on
    WhatsApp and registered by you in Admin > Orders.
  No server: offers, reviews and everything else live in the browser's localStorage on one device,
    exactly like products and orders. Customers' reviews on their own phones are not visible in your
    admin until a backend is connected (js/store.js is the only data layer, search "BACKEND:").
