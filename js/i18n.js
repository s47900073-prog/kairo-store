/* KAIRO language layer: English by default, one button switches the whole storefront to Arabic (RTL) and back.
   - The storefront is written in English. In Arabic mode every text node / placeholder / aria-label is translated
     from the dictionary below (exact match first, then patterns for sentences that contain numbers or names).
   - Product names and descriptions come from the product's own Arabic fields (nameAr / descriptionAr), set in Admin.
   - The choice is saved in localStorage ("kairo_lang"). WhatsApp messages follow the same choice (see wa.js).
   To add or fix a translation, edit D (exact text) or P (patterns) here. Nothing else needs to change. */
(function (w) {
  'use strict';
  const KEY = 'kairo_lang';
  let lang = 'en'; try { lang = localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'; } catch (e) { }

  const D = {
    /* navigation, chrome */
    'Skip to content': 'انتقل إلى المحتوى', 'Shop': 'تسوق', 'Track order': 'تتبع الطلب', 'Wishlist': 'المفضلة', 'Account': 'حسابي', 'Login': 'تسجيل الدخول', 'Cart': 'السلة',
    'Women': 'حريمي', 'Men': 'رجالي', 'All': 'الكل', 'Home': 'الرئيسية', 'Shipping & returns': 'الشحن والإرجاع', 'WhatsApp': 'واتساب',
    'Contact us': 'تواصل معنا', 'Contact us on WhatsApp': 'تواصل معنا على واتساب',
    'Menu': 'القائمة', 'Close menu': 'إغلاق القائمة', 'Open the menu': 'افتح القائمة',
    /* in-store chat (v9) */
    'Chat': 'المحادثة', 'Chat with us': 'كلمنا', 'Chats': 'المحادثات',
    'Message the store here and the team replies from the admin.': 'ابعت رسالتك للمتجر من هنا والفريق هيرد عليك من الأدمن.',
    'No messages yet. Say hello!': 'لسه مفيش رسائل. قول أهلا!', 'No messages yet.': 'لسه مفيش رسائل.', 'No messages': 'لا توجد رسائل',
    'Type a message': 'اكتب رسالة', 'Send': 'إرسال', 'Photo': 'صورة', 'Mic': 'مايك', 'Voice note': 'رسالة صوتية',
    'Send a photo': 'ابعت صورة', 'Record a voice note': 'سجل رسالة صوتية',
    'Recording... tap Mic again to stop and send.': 'جاري التسجيل... اضغط مايك تاني للإيقاف والإرسال.',
    'Microphone permission is needed for voice notes.': 'محتاجين إذن المايكروفون للرسائل الصوتية.',
    'Voice notes are not supported in this browser.': 'الرسائل الصوتية غير مدعومة في هذا المتصفح.',
    'Log in or create an account to chat with the store.': 'سجل دخولك أو أنشئ حسابا عشان تكلم المتجر.',
    'Choose a customer to open the chat.': 'اختار عميل عشان تفتح المحادثة.',
    'No chats yet. When a registered customer messages you from the store, the thread appears here with their name and ID.': 'لسه مفيش محادثات. لما عميل مسجل يبعتلك من المتجر، هتظهر المحادثة هنا باسمه والـ ID بتاعه.',
    'Deleted customer': 'عميل محذوف',
    /* splash, announcement popup, homepage showcase (v9) */
    'Latest pieces': 'أحدث القطع',
    'Announcement popup (shown to visitors when they open the site, once per visit; empty = off)': 'رسالة منبثقة (تظهر للزوار عند فتح الموقع، مرة كل زيارة؛ اتركها فاضية لإخفائها)',
    'Switch to Arabic': 'التبديل إلى العربية', 'Switch to English': 'Switch to English', 'Language': 'اللغة',
    'KAIRO needs JavaScript to run the shop.': 'يحتاج متجر كايرو إلى تفعيل الجافا سكريبت.',
    'Egyptian Streetwear · Est. 2026': 'ملابس شارع مصرية · تأسست 2026', 'Egyptian Streetwear': 'ملابس شارع مصرية',
    'New season is live. Free shipping over EGP 3,000.': 'الموسم الجديد وصل. شحن مجاني للطلبات فوق 3,000 جنيه.',
    'EST. 2026': 'تأسست 2026',
    /* v11: offers, reviews, advisor, compare */
    'Offers': 'العروض', 'Bundle saving': 'خصم الباقة', 'Reviews': 'التقييمات', 'Add offer': 'إضافة عرض', 'Edit offer': 'تعديل العرض',
    'Title (English)': 'العنوان (إنجليزي)', 'Title (Arabic, optional)': 'العنوان (عربي، اختياري)',
    'Pieces in this offer (one of each; hold Ctrl or Cmd to pick more than one)': 'القطع في العرض (واحدة من كل نوع؛ اضغط Ctrl أو Cmd لاختيار أكثر من واحدة)',
    'Offer price, EGP (0 = normal total)': 'سعر العرض بالجنيه (0 = السعر العادي)',
    'Ends (YYYY-MM-DD, optional)': 'ينتهي (سنة-شهر-يوم، اختياري)',
    'Free shipping on this offer': 'شحن مجاني على العرض', 'Live in the store': 'معروض في المتجر',
    'Offer price': 'سعر العرض', 'Normal': 'السعر العادي', 'Live': 'معروض', 'Off': 'مغلق', 'Shown': 'ظاهر', 'Hidden': 'مخفي',
    'Show': 'إظهار', 'Hide': 'إخفاء', 'Date': 'التاريخ', 'Stars': 'النجوم', 'Review': 'التقييم', 'No offers yet.': 'لا توجد عروض بعد.', 'No reviews yet.': 'لا توجد تقييمات بعد.',
    /* sections and categories */
    'Watches': 'ساعات', 'Glasses': 'نظارات', 'Wallets': 'محافظ', 'Accessories': 'إكسسوارات', 'Sneakers': 'كوتشات', 'Pants': 'بناطيل',
    'Women\'s collection': 'تشكيلة الحريمي', 'Men\'s collection': 'تشكيلة الرجالي', 'Browse': 'تصفح', 'Shop Women': 'تسوق حريمي', 'Shop Men': 'تسوق رجالي',
    'Shop by section': 'تسوق حسب القسم', 'Shop by category': 'تسوق حسب الفئة', 'Featured': 'مختارات', 'New Season': 'الموسم الجديد',
    'Section': 'القسم', 'Category': 'الفئة', 'All categories': 'كل الفئات', 'All sections': 'كل الأقسام', 'Back': 'رجوع',
    'Watches, glasses, wallets, accessories, sneakers and pants for her and for him.': 'ساعات ونظارات ومحافظ وإكسسوارات وكوتشات وبناطيل لها ولـه.',
    /* home */
    'Shop the collection': 'تسوق التشكيلة', 'View': 'عرض', 'Best sellers': 'الأكثر مبيعا', 'The Story': 'قصتنا', 'Pieces': 'قطعة', 'Established': 'تأسست', 'Made in Egypt': 'صنع في مصر',
    'Born in Cairo, carried by the falcon. KAIRO takes the symbols of ancient Egypt and cuts them into quiet, premium streetwear built for the city today.': 'وُلدت في القاهرة وحملها الصقر. كايرو تأخذ رموز مصر القديمة وتحولها إلى ملابس شارع هادئة وفاخرة للمدينة اليوم.',
    'Next Drop': 'الإصدار القادم', 'Drop 002 · Coming Soon': 'الإصدار 002 · قريبا', 'Get notified (email)': 'نبهني (بريد إلكتروني)', 'Notify me': 'نبهني', 'You are on the list': 'تم تسجيلك في القائمة', 'Enter a valid email.': 'اكتب بريدا إلكترونيا صحيحا.',
    /* shop */
    'Search products': 'ابحث عن منتج', 'Search': 'بحث', 'Sort': 'ترتيب', 'Price: low to high': 'السعر: من الأقل للأعلى', 'Price: high to low': 'السعر: من الأعلى للأقل', 'Apply': 'تطبيق',
    'Our collection is arriving soon.': 'تشكيلتنا قادمة قريبا.', 'New pieces are being added. Check back shortly, or message us on WhatsApp.': 'بنضيف قطع جديدة. ارجع بعد قليل، أو كلمنا على واتساب.', 'Coming soon': 'قريبا', 'Browse all products': 'تصفح كل المنتجات',
    'No products match.': 'لا توجد منتجات مطابقة.', 'Clear filters': 'مسح الفلاتر', 'No products in this category yet.': 'لا توجد منتجات في هذه الفئة بعد.',
    'Sold out': 'نفدت الكمية', 'Toggle wishlist': 'إضافة للمفضلة', 'In stock': 'متوفر', 'Out of stock.': 'نفدت الكمية.', 'Product unavailable.': 'المنتج غير متاح.',
    /* product */
    'Color': 'اللون', 'Size': 'المقاس', 'Quantity': 'الكمية', 'Add to cart': 'أضف إلى السلة', '♥ In wishlist': '♥ في المفضلة', '♡ Add to wishlist': '♡ أضف إلى المفضلة', 'You may also like': 'قد يعجبك أيضا',
    'Choose a size first.': 'اختر المقاس أولا.', 'Choose a color first.': 'اختر اللون أولا.', 'Added to cart': 'تمت الإضافة إلى السلة', 'Saved to wishlist': 'تمت الإضافة للمفضلة', 'Removed from wishlist': 'تمت الإزالة من المفضلة',
    'Page not found': 'الصفحة غير موجودة', 'Back to home': 'العودة للرئيسية',
    'Nothing saved yet.': 'لا يوجد شيء محفوظ بعد.', 'Browse the collection': 'تصفح التشكيلة', 'Browse the drop': 'تصفح التشكيلة',
    /* cart */
    'Your cart is empty.': 'سلتك فارغة.', 'Shop now': 'تسوق الآن', 'Subtotal': 'المجموع الفرعي', 'Remove': 'حذف', 'Decrease': 'تقليل', 'Increase': 'زيادة',
    'Or send the whole cart to the store on WhatsApp (estimate only, the order is not confirmed until the store replies):': 'أو أرسل السلة كلها للمتجر على واتساب (تقدير فقط، الطلب لا يتأكد إلا بعد رد المتجر):',
    'Governorate (estimate shipping)': 'المحافظة (لتقدير الشحن)', 'Choose...': 'اختر...', 'Coupon': 'كوبون', 'Discount': 'الخصم', 'Shipping': 'الشحن', 'Free': 'مجاني', 'Est. total': 'الإجمالي التقديري', 'Total': 'الإجمالي', 'Choose governorate': 'اختر المحافظة',
    'Coupon applied': 'تم تطبيق الكوبون',
    'Full name': 'الاسم بالكامل', 'Mobile (01xxxxxxxxx)': 'الموبايل (01xxxxxxxxx)', 'Email (optional)': 'البريد الإلكتروني (اختياري)', 'Governorate': 'المحافظة', 'City / area': 'المدينة / المنطقة', 'Address': 'العنوان', 'Notes (optional)': 'ملاحظات (اختياري)',
    'Keep shopping': 'واصل التسوق',
    'Shipping is estimated below. The store confirms the final total with you on WhatsApp.': 'الشحن تقديري بالأسفل. المتجر يؤكد معك الإجمالي النهائي على واتساب.',
    'Send your whole cart to the store on WhatsApp. This is a request, not a confirmed order: the store confirms it with you in the chat.': 'أرسل سلتك كلها للمتجر على واتساب. هذا طلب وليس طلبا مؤكدا: المتجر يؤكده معك في المحادثة.',
    'Order the whole cart via WhatsApp': 'اطلب السلة كلها عبر واتساب',
    'Ordering on WhatsApp is not available right now.': 'الطلب عبر واتساب غير متاح حاليا.',
    'Coupon code (mentioned in your message, the store applies it when confirming)': 'كود الكوبون (يظهر في رسالتك والمتجر يطبقه عند التأكيد)',
    'Phone number you ordered with': 'رقم الموبايل المستخدم في الطلب',
    'Orders appear here after the store confirms them on WhatsApp.': 'تظهر الطلبات هنا بعد أن يؤكدها المتجر على واتساب.',
    'Your order': 'طلبك', 'Order number': 'رقم الطلب', 'Deliver to:': 'التوصيل إلى:',
    'Use your order number and phone number to track it.': 'استخدم رقم الطلب ورقم الموبايل لتتبعه.',
    'Delivery across all Egyptian governorates. Fees depend on the governorate and are confirmed with you on WhatsApp.': 'التوصيل لكل محافظات مصر. الرسوم حسب المحافظة ويؤكدها المتجر معك على واتساب.',
    'Orders are placed on WhatsApp only. The store confirms your order, the total and the delivery details with you in the chat before anything ships. Please check the parcel on delivery.': 'الطلب يتم عبر واتساب فقط. المتجر يؤكد معك الطلب والإجمالي وتفاصيل التوصيل في المحادثة قبل الشحن. من فضلك افحص الطرد عند الاستلام.',
    /* order tracking */
    'Track your order': 'تتبع طلبك', 'Order number (KR-1001)': 'رقم الطلب (KR-1001)', 'Track': 'تتبع',
    'No order found for that number and phone.': 'لا يوجد طلب بهذا الرقم والموبايل.',
    'pending': 'قيد الانتظار', 'confirmed': 'تم التأكيد', 'shipped': 'تم الشحن', 'delivered': 'تم التسليم', 'cancelled': 'ملغي', 'Cancelled': 'ملغي', 'unpaid': 'غير مدفوع', 'paid': 'مدفوع',
    /* auth / account */
    'Email': 'البريد الإلكتروني', 'Password': 'كلمة المرور', 'Create account': 'إنشاء حساب', 'Forgot password?': 'نسيت كلمة المرور؟', 'Register': 'تسجيل', 'Recover': 'استعادة', 'Already registered?': 'مسجل بالفعل؟',
    'Password (8+, letters and numbers)': 'كلمة المرور (8+ حروف وأرقام)', 'Recovery code (shown when you registered)': 'كود الاستعادة (ظهر لك عند التسجيل)', 'New password': 'كلمة مرور جديدة', 'Reset password': 'إعادة تعيين كلمة المرور',
    'There is no email service in this version, so recovery uses the code shown at registration. If you lost it, contact the store.': 'لا توجد خدمة بريد في هذه النسخة، لذلك تتم الاستعادة بالكود الذي ظهر عند التسجيل. إذا فقدته تواصل مع المتجر.',
    'Account created': 'تم إنشاء الحساب', 'Save this recovery code. It is the only way to reset your password and it is shown once:': 'احفظ كود الاستعادة هذا. هو الطريقة الوحيدة لإعادة تعيين كلمة المرور ويظهر مرة واحدة فقط:',
    'Continue': 'متابعة', 'Password changed': 'تم تغيير كلمة المرور', 'Your new recovery code (old one no longer works):': 'كود الاستعادة الجديد (القديم لم يعد يعمل):',
    'Welcome back': 'مرحبا بعودتك', 'Logged out': 'تم تسجيل الخروج', 'Logout': 'تسجيل الخروج', 'Profile': 'الملف الشخصي', 'Orders': 'الطلبات', 'Notifications': 'الإشعارات', 'Name': 'الاسم', 'Mobile': 'الموبايل', 'City': 'المدينة', 'Save profile': 'حفظ البيانات', 'Profile saved': 'تم حفظ البيانات',
    'No.': 'الرقم', 'Date': 'التاريخ', 'Status': 'الحالة', 'No orders yet.': 'لا توجد طلبات بعد.', 'Nothing yet.': 'لا شيء بعد.',
    /* policies */
    'Returns: contact the store within 7 days of delivery for unworn items. (Edit this text in the project before launch to match your real policy.)': 'الإرجاع: تواصل مع المتجر خلال 7 أيام من الاستلام للقطع غير المستخدمة. (عدّل هذا النص قبل الإطلاق ليناسب سياستك.)',
    /* errors from the data layer */
    'Enter your full name.': 'اكتب اسمك بالكامل.', 'Enter your name.': 'اكتب اسمك.', 'Enter a valid Egyptian mobile number (01xxxxxxxxx).': 'اكتب رقم موبايل مصري صحيح (01xxxxxxxxx).', 'Enter a valid Egyptian mobile number.': 'اكتب رقم موبايل مصري صحيح.', 'Enter a valid mobile number.': 'اكتب رقم موبايل صحيح.',
    'Enter a valid email or leave it empty.': 'اكتب بريدا صحيحا أو اتركه فارغا.', 'Choose a governorate.': 'اختر المحافظة.', 'Enter your full address.': 'اكتب عنوانك بالكامل.',
    'Password needs 8+ characters with letters and numbers.': 'كلمة المرور لازم 8 حروف أو أكثر بحروف وأرقام.', 'This email is already registered.': 'هذا البريد مسجل بالفعل.', 'Wrong email or password.': 'البريد أو كلمة المرور غير صحيحة.',
    'This account is disabled. Contact the store.': 'هذا الحساب موقوف. تواصل مع المتجر.', 'Email or recovery code is wrong.': 'البريد أو كود الاستعادة غير صحيح.', 'Invalid coupon code.': 'كود الكوبون غير صحيح.', 'This coupon has expired.': 'انتهت صلاحية هذا الكوبون.', 'This coupon has reached its usage limit.': 'وصل هذا الكوبون للحد الأقصى للاستخدام.',
    /* WhatsApp UI */
    'Order via WhatsApp': 'اطلب عبر واتساب', 'Order this product now': 'اطلب المنتج الآن', 'Send cart via WhatsApp': 'اطلب السلة عبر واتساب', 'Close': 'إغلاق', 'Preparing your message...': 'جاري تجهيز الرسالة...',
    'Your message is ready. Press Send in WhatsApp to finish. The order is not confirmed until the store replies.': 'تم تجهيز رسالتك. اضغط إرسال في واتساب لإكمال الطلب. الطلب لا يتأكد إلا بعد رد المتجر.',
    'Your message is ready': 'رسالتك جاهزة', 'Open WhatsApp': 'افتح واتساب',
    /* admin panel (v7: bilingual admin, same toggle as the storefront) */
    'Dashboard': 'لوحة التحكم', 'Products': 'المنتجات', 'Customers': 'العملاء', 'Coupons': 'الكوبونات', 'Banners': 'البانرات', 'Settings': 'الإعدادات', 'Data & backup': 'البيانات والنسخ الاحتياطي', 'View store': 'عرض المتجر',
    'Revenue': 'الإيرادات', 'Items sold': 'القطع المباعة', 'Total orders': 'إجمالي الطلبات', 'Confirmed': 'مؤكدة', 'Completed': 'مكتملة', 'Recent orders': 'أحدث الطلبات',
    'REVENUE, LAST 14 DAYS (excl. cancelled)': 'الإيرادات، آخر 14 يوما (بدون الملغي)', 'No sales yet.': 'لا مبيعات بعد.', 'All products are stocked.': 'كل المنتجات متوفرة في المخزون.',
    'Customer': 'العميل', 'Open': 'فتح', 'Export CSV': 'تصدير CSV', 'Register WhatsApp order': 'تسجيل طلب واتساب', 'Search number, name, phone': 'ابحث بالرقم أو الاسم أو الموبايل', 'All statuses': 'كل الحالات',
    'Add product': 'إضافة منتج', 'SKU': 'كود المنتج', 'Price': 'السعر', 'Stock': 'المخزون', 'Sold': 'المبيعات', 'Visible': 'ظاهر', 'Hidden': 'مخفي', 'Edit': 'تعديل', 'Delete': 'حذف',
    'No products in this section/category yet. Use Add product.': 'لا توجد منتجات في هذا القسم أو الفئة بعد. استخدم إضافة منتج.',
    'Phone': 'الموبايل', 'Spent': 'إجمالي الإنفاق', 'Joined': 'تاريخ الانضمام', 'Enable': 'تفعيل', 'Disable': 'إيقاف',
    'Add coupon': 'إضافة كوبون', 'Code': 'الكود', 'Min order': 'أقل طلب', 'Used': 'مرات الاستخدام', 'Expires': 'تاريخ الانتهاء', 'Active': 'مفعل', 'Off': 'متوقف', 'Never': 'بلا انتهاء',
    'Banners & homepage': 'البانرات والصفحة الرئيسية', 'Announcement bar (empty to hide)': 'شريط الإعلان (اتركه فارغا لإخفائه)', 'Hero title': 'عنوان الواجهة', 'Hero subtitle': 'سطر الواجهة الثاني', 'Save': 'حفظ', 'Promo banners': 'البانرات الترويجية', 'Add banner': 'إضافة بانر', 'Title': 'العنوان', 'Text': 'النص', 'Link': 'الرابط', 'Shown': 'ظاهر',
    'Store name': 'اسم المتجر', 'Free shipping threshold, EGP (0 = never)': 'حد الشحن المجاني بالجنيه (0 = بلا حد)', 'Low-stock alert at or below': 'تنبيه نقص المخزون عند أو أقل من',
    'Shipping fee per governorate (EGP). Defaults are placeholders: set your real courier rates.': 'رسوم الشحن لكل محافظة (بالجنيه). القيم الحالية قيم مبدئية: ضع أسعار شركة الشحن الحقيقية.',
    'Save settings': 'حفظ الإعدادات', 'Change admin password': 'تغيير باسورد الأدمن', 'Current password': 'الباسورد الحالي', 'New password (10+, letters and numbers)': 'الباسورد الجديد (10 أحرف أو أكثر، حروف وأرقام)', 'Change password': 'تغيير الباسورد', 'Password changed.': 'تم تغيير الباسورد.',
    'WhatsApp ordering': 'الطلب عبر واتساب', 'Language of the WhatsApp message': 'لغة رسالة الواتساب', 'Always Arabic': 'عربي دائما', 'Follow the site language (Arabic or English)': 'تتبع لغة الموقع (عربي أو إنجليزي)', 'Switches': 'المفاتيح',
    'WhatsApp ordering enabled (master switch)': 'تفعيل الطلب عبر واتساب (المفتاح الرئيسي)', 'Per-product order buttons': 'أزرار طلب لكل منتج', 'Cart order button': 'زر طلب السلة', 'Floating contact button': 'زر التواصل العائم',
    'Include in product messages': 'تضمين في رسائل المنتجات', 'Product SKU / code': 'كود المنتج / SKU', 'Product page link (needs the store on a real web address)': 'رابط صفحة المنتج (يحتاج المتجر على عنوان ويب حقيقي)', 'Original price when discounted': 'السعر الأصلي عند وجود خصم',
    'Arabic product message: first line': 'رسالة المنتج بالعربي: السطر الأول', 'Product message: last line': 'رسالة المنتج: السطر الأخير', 'Cart message: first line': 'رسالة السلة: السطر الأول', 'Cart message: last line': 'رسالة السلة: السطر الأخير',
    'English messages (used when the site is in English)': 'الرسائل بالإنجليزية (تستخدم عندما يكون الموقع بالإنجليزية)', 'Floating button: default message': 'الزر العائم: الرسالة الافتراضية', 'Floating button: default message (Arabic)': 'الزر العائم: الرسالة الافتراضية (عربي)',
    'Save WhatsApp settings': 'حفظ إعدادات واتساب', 'Test connection': 'اختبار الاتصال',
    'Customers tap a button, WhatsApp opens with a ready message (Arabic by default) and they press Send themselves. WhatsApp is the only way to order: there is no online payment and no checkout. Opening WhatsApp does not create an order: when the message arrives and you confirm it, register it in Orders.': 'العميل يضغط زر فيفتح واتساب برسالة جاهزة (عربي افتراضيا) وهو يضغط إرسال بنفسه. واتساب هو الطريقة الوحيدة للطلب: لا يوجد دفع أونلاين ولا صفحة دفع. فتح واتساب لا ينشئ طلبا: عندما تصلك الرسالة وتؤكدها سجلها في الطلبات.',
    'Test opens WhatsApp with a sample message to the number typed above. Product name, price, quantity, size, color and link are always filled from the real product data. Fields a product does not have are left out.': 'الاختبار يفتح واتساب برسالة تجريبية للرقم المكتوب بالأعلى. اسم المنتج وسعره وكميته ومقاسه ولونه ورابطه تُملأ دائما من بيانات المنتج الحقيقية. الحقول غير الموجودة في المنتج تُترك خارج الرسالة.',
    'Download backup (JSON)': 'تحميل نسخة احتياطية (JSON)', 'Restore backup': 'استعادة نسخة احتياطية', 'Customer notification log': 'سجل إشعارات العملاء', 'Empty.': 'فارغ.', 'Reset': 'إعادة ضبط', 'Reset all data': 'مسح كل البيانات',
    'Deletes orders, customers and products and restores the empty store. Download a backup first.': 'يمسح الطلبات والعملاء والمنتجات ويعيد المتجر فاضيا. حمل نسخة احتياطية أولا.',
    'All store data lives in this browser only. Clearing site data erases it. Export a backup regularly.': 'كل بيانات المتجر محفوظة في هذا المتصفح فقط. مسح بيانات الموقع يحذفها. صدر نسخة احتياطية بانتظام.',
    'First run: choose the admin password. There is no default password.': 'أول مرة: اختر باسورد الأدمن. لا يوجد باسورد افتراضي.', 'New password (10+ characters, letters and numbers)': 'باسورد جديد (10 أحرف أو أكثر، حروف وأرقام)', 'Repeat password': 'أعد كتابة الباسورد', 'Create admin': 'إنشاء الأدمن',
    'Client-side protection only. Anyone with access to this browser profile or the files can bypass it. See README before going public.': 'حماية من جهة المتصفح فقط. أي شخص لديه وصول لهذا المتصفح أو الملفات يمكنه تجاوزها. اقرأ README قبل النشر.',
    'Edit product': 'تعديل منتج', 'Name (English)': 'الاسم (إنجليزي)', 'Name (Arabic, shown when the site is in Arabic)': 'الاسم (عربي، يظهر عندما يكون الموقع بالعربية)',
    'This product has sizes': 'هذا المنتج له مقاسات', 'Available sizes, comma separated (e.g. S,M,L,XL or 42,43,44)': 'المقاسات المتاحة مفصولة بفواصل (مثال: S,M,L,XL أو 42,43,44)',
    'This product has colors': 'هذا المنتج له ألوان', 'Available colors, comma separated (e.g. Black,White,Gold)': 'الألوان المتاحة مفصولة بفواصل (مثال: Black,White,Gold)',
    'SKU / product code (optional)': 'كود المنتج / SKU (اختياري)', 'Price (EGP)': 'السعر (جنيه)', 'Old price (optional)': 'السعر قبل الخصم (اختياري)', 'Description (English)': 'الوصف (إنجليزي)', 'Description (Arabic)': 'الوصف (عربي)',
    'Image (optional, replaces current)': 'الصورة (اختياري، تستبدل الحالية)', 'Visible in store': 'ظاهر في المتجر', 'Featured on home': 'مميز في الصفحة الرئيسية',
    'Edit coupon': 'تعديل كوبون', 'Type': 'النوع', 'Percent off': 'خصم نسبة مئوية', 'Fixed EGP off': 'خصم مبلغ ثابت بالجنيه', 'Value': 'القيمة', 'Minimum order (EGP)': 'أقل طلب (جنيه)', 'Max uses (0 = unlimited)': 'أقصى عدد استخدامات (0 = بلا حد)', 'Expires (YYYY-MM-DD, optional)': 'تاريخ الانتهاء (YYYY-MM-DD، اختياري)',
    'Edit banner': 'تعديل بانر', 'Link (#/shop, #/product/p-tee ... or empty)': 'الرابط (#/shop أو #/product/... أو اتركه فارغا)',
    'Register confirmed WhatsApp order': 'تسجيل طلب واتساب مؤكد', 'Customer name': 'اسم العميل', 'Customer phone (the one used on WhatsApp)': 'موبايل العميل (المستخدم في واتساب)', 'Notes': 'ملاحظات', 'Qty': 'الكمية', 'Size (if any)': 'المقاس (إن وجد)', 'Color (if any)': 'اللون (إن وجد)',
    'Coupon code (optional)': 'كود الكوبون (اختياري)', 'Shipping, EGP (empty = governorate rate)': 'الشحن بالجنيه (فارغ = سعر المحافظة)', 'Register order': 'تسجيل الطلب',
    'Change status': 'تغيير الحالة', 'Update status': 'تحديث الحالة', 'Print invoice': 'طباعة الفاتورة', 'Message on WhatsApp': 'مراسلة على واتساب',
    /* v9: visits, order lifecycle, product codes, customer IDs */
    'Mark as confirmed': 'تسجيل التأكيد', 'Mark as shipped': 'تسجيل الشحن', 'Mark as delivered': 'تسجيل التسليم', 'Status updated': 'تم تحديث الحالة',
    'Total visits': 'إجمالي الزيارات', 'Visits today': 'زيارات اليوم',
    'Find by code (paste the code a customer sends you on WhatsApp)': 'بحث بالكود (الصق الكود الذي يرسله لك العميل على واتساب)', 'Find': 'بحث', 'No product with this code.': 'لا يوجد منتج بهذا الكود.',
    'Product code (automatic)': 'كود المنتج (تلقائي)', 'Product code': 'كود المنتج', 'Assigned automatically when you save.': 'يُسند تلقائيا عند الحفظ.',
    'Customer ID': 'كود العميل', 'ID': 'الكود', 'Search by ID, name or phone': 'ابحث بالكود أو الاسم أو الموبايل', 'No customers match.': 'لا يوجد عملاء مطابقون.', 'This customer has no orders yet.': 'لا توجد طلبات لهذا العميل بعد.',
    'Log in or create an account to place an order.': 'سجل دخولك أو أنشئ حسابا لتتمكن من الطلب.',
    'Opening WhatsApp never creates an order. When a customer sends you a message and you confirm it, register it here. Only then does it get an order number, count stock and coupons, and show in customer tracking.': 'فتح واتساب لا ينشئ طلبا أبدا. عندما يرسل العميل رسالة وتؤكدها سجلها هنا. عندها فقط يحصل الطلب على رقم ويُخصم المخزون وتُحسب الكوبونات ويظهر في تتبع العميل.',
    'Use this after you and the customer agreed on the order in WhatsApp. Stock goes down and the coupon is counted now.': 'استخدمه بعد الاتفاق مع العميل على الطلب في واتساب. المخزون ينقص والكوبون يُحسب الآن.',
    'Name is required.': 'الاسم مطلوب.', 'Choose a category.': 'اختر الفئة.', 'Choose a section (Women or Men).': 'اختر القسم (حريمي أو رجالي).', 'Price must be above 0.': 'السعر لازم يكون أكبر من صفر.',
    'Sizes are on for this product: type the available sizes (e.g. S,M,L,XL) or turn the sizes toggle off.': 'المقاسات مفعلة لهذا المنتج: اكتب المقاسات المتاحة (مثال: S,M,L,XL) أو أوقف مفتاح المقاسات.',
    'Colors are on for this product: type the available colors or turn the colors toggle off.': 'الألوان مفعلة لهذا المنتج: اكتب الألوان المتاحة أو أوقف مفتاح الألوان.',
    'Could not save (storage full?). Try a smaller image.': 'تعذر الحفظ (المساحة ممتلئة؟). جرب صورة أصغر.',
    /* motion */
    'Enable tilt': 'تفعيل الإمالة', 'Enable motion on tilt': 'تفعيل الحركة بالإمالة'
  };
  const GOVS = { 'Cairo': 'القاهرة', 'Giza': 'الجيزة', 'Qalyubia': 'القليوبية', 'Alexandria': 'الإسكندرية', 'Gharbia': 'الغربية', 'Dakahlia': 'الدقهلية', 'Sharqia': 'الشرقية', 'Monufia': 'المنوفية', 'Beheira': 'البحيرة', 'Kafr El Sheikh': 'كفر الشيخ', 'Damietta': 'دمياط', 'Port Said': 'بورسعيد', 'Ismailia': 'الإسماعيلية', 'Suez': 'السويس', 'Fayoum': 'الفيوم', 'Beni Suef': 'بني سويف', 'Minya': 'المنيا', 'Assiut': 'أسيوط', 'Sohag': 'سوهاج', 'Qena': 'قنا', 'Luxor': 'الأقصر', 'Aswan': 'أسوان', 'Red Sea': 'البحر الأحمر', 'South Sinai': 'جنوب سيناء', 'North Sinai': 'شمال سيناء', 'Matrouh': 'مطروح', 'New Valley': 'الوادي الجديد' };
  const COLORS = { 'Gold': 'ذهبي', 'Rose Gold': 'روز جولد', 'Black': 'أسود', 'Silver': 'فضي', 'Steel': 'ستانلس', 'Tortoise': 'سلحفاة', 'Brown': 'بني', 'Sand': 'رملي', 'Burgundy': 'عنابي', 'Ivory': 'عاجي', 'White': 'أبيض', 'Beige': 'بيج', 'Stone': 'حجري' };
  Object.assign(D, GOVS, COLORS);

  const toAr = n => n; /* digits stay Western (0-9) so prices and SKUs read the same everywhere */
  const prodMap = () => {
    const m = {}; try { (K.db.products || []).forEach(p => { if (p.nameAr) m[p.name] = p.nameAr; if (p.descriptionAr && p.description) m[p.description] = p.descriptionAr; }); } catch (e) { } return m;
  };
  /* patterns for sentences with numbers or names. First match wins. */
  const P = [
    [/^Only (\d+) left in stock\.$/, (m) => 'المتاح ' + m[1] + ' فقط في المخزون.'],
    [/^Only (\d+) left$/, (m) => 'متبقي ' + m[1] + ' فقط'],
    [/^(.+): only (\d+) left\.$/, (m, t) => t(m[1]) + ': المتاح ' + m[2] + ' فقط.'],
    [/^Minimum order for this coupon is (.+)\.$/, (m, t) => 'الحد الأدنى للطلب لهذا الكوبون هو ' + t(m[1]) + '.'],
    [/^Too many attempts\. Try again in (\d+)s\.$/, (m) => 'محاولات كثيرة. حاول مرة أخرى بعد ' + m[1] + ' ثانية.'],
    [/^Hello, (.+)$/, (m) => 'أهلا، ' + m[1]],
    [/^Free shipping over (.+)\.$/, (m, t) => 'شحن مجاني للطلبات فوق ' + t(m[1]) + '.'],
    [/^Orders over (.+) ship free\.$/, (m, t) => 'الطلبات فوق ' + t(m[1]) + ' شحنها مجاني.'],
    [/^Discount \((.+)\)$/, (m) => 'الخصم (' + m[1] + ')'],
    [/^Discount (.+)$/, (m) => 'الخصم ' + m[1]],
    [/^Shipping to (.+)$/, (m, t) => 'الشحن إلى ' + t(m[1])],
    [/^Order number (.+)$/, (m) => 'رقم الطلب ' + m[1]],
    [/^Updated (.+)$/, (m) => 'آخر تحديث ' + m[1]],
    [/^Size (.+)$/, (m) => 'المقاس ' + m[1]],
    [/^(.*)Size (\S+) · (.+)$/, (m, t) => (m[1] ? t(m[1].replace(/ · $/, '')) + ' · ' : '') + 'المقاس ' + m[2] + ' · ' + t(m[3])],
    [/^(.+) · (EGP .+)$/, (m, t) => t(m[1]) + ' · ' + t(m[2])],
    [/^Toggle wishlist for (.+)$/, (m, t) => 'إضافة ' + t(m[1]) + ' للمفضلة'],
    [/^Order (KR-\d+) was confirmed by the store\. Total (.+)\.$/, (m, t) => 'تم تأكيد الطلب ' + m[1] + ' من المتجر. الإجمالي ' + t(m[2]) + '.'],
    [/^Order (KR-\d+) is now (\w+)\.$/, (m, t) => 'الطلب ' + m[1] + ' أصبح الآن ' + t(m[2]) + '.'],
    [/^(.+) \((.+)\) × (\d+)$/, (m, t) => t(m[1]) + ' (' + m[2].split(', ').map(t).join('، ') + ') × ' + m[3]],
    [/^(\d+) sold$/, (m) => m[1] + ' مباع'],
    [/^Low stock \(≤ (\d+)\)$/, (m) => 'مخزون منخفض (≤ ' + m[1] + ')'],
    [/^Product (\d+) \(optional\)$/, (m) => 'المنتج ' + m[1] + ' (اختياري)'],
    [/^Product (\d+)$/, (m) => 'المنتج ' + m[1]],
    [/^Structure: Section \(Women \/ Men\) > Category \(Watches, Glasses, Wallets, Accessories, Sneakers, Pants\) > Products\. (\d+) products in total\.$/, (m) => 'الهيكل: القسم (حريمي / رجالي) > الفئة (ساعات، نظارات، محافظ، إكسسوارات، كوتشات، بناطيل) > المنتجات. الإجمالي ' + m[1] + ' منتج.'],
    [/^(.+) × (\d+)$/, (m, t) => t(m[1]) + ' × ' + m[2]]
  ];

  function T(s) {
    if (lang !== 'ar' || typeof s !== 'string' || !s) return s;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], core = s.trim(); if (!core) return s;
    const out = tr(core); return out === core ? s : lead + out + trail;
  }
  function tr(core) {
    if (D[core] != null) return D[core];
    const pm = prodMap(); if (pm[core]) return pm[core];
    for (const [re, f] of P) { const m = core.match(re); if (m) return f(m, tr); }
    if (/EGP\s/.test(core)) return core.replace(/EGP\s*([\d,.]+)/g, (a, n) => n + ' جنيه');
    if (core.includes(' · ')) { const parts = core.split(' · '), o = parts.map(tr); if (o.some((x, i) => x !== parts[i])) return o.join(' · '); }
    return core;
  }
  const L = (en, ar) => lang === 'ar' ? ar : en;
  function TA(x) { const k = lang; lang = 'ar'; try { return T(x); } finally { lang = k; } } // always Arabic (WhatsApp messages)

  /* ---- DOM translator (Arabic mode only) ---- */
  const ATTR = ['placeholder', 'aria-label', 'title', 'alt'];
  const skipTag = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
  function trNode(n) {
    if (lang !== 'ar') return;
    if (n.nodeType === 3) { if (n.parentNode && skipTag[n.parentNode.nodeName] || (n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-noi18n]'))) return; const v = T(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return; }
    if (n.nodeType !== 1 || skipTag[n.nodeName] || (n.closest && n.closest('[data-noi18n]'))) return;
    const els = [n].concat(Array.prototype.slice.call(n.querySelectorAll('[placeholder],[aria-label],[title],[alt]')));
    els.forEach(e => ATTR.forEach(a => { if (e.hasAttribute && e.hasAttribute(a)) { const v = e.getAttribute(a), t = T(v); if (t !== v) e.setAttribute(a, t); } }));
    const tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, null); let x; const list = []; while ((x = tw.nextNode())) list.push(x); list.forEach(trNode);
  }
  let mo = null;
  function applyDoc() {
    const h = document.documentElement; h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (document.body) document.body.classList.toggle('ar', lang === 'ar');
    if (lang === 'ar') { trNode(document.body); document.title = T(document.title); }
  }
  function setLang(l) {
    lang = l === 'ar' ? 'ar' : 'en'; try { localStorage.setItem(KEY, lang); } catch (e) { }
    applyDoc(); w.dispatchEvent(new CustomEvent('kairo-lang', { detail: lang }));
  }
  function init() {
    applyDoc();
    if ((!document.getElementById('app') && !document.getElementById('root')) || mo) return; /* storefront (#app) and admin (#root) both follow the chosen language */
    mo = new MutationObserver(rs => { if (lang !== 'ar') return; rs.forEach(r => { if (r.type === 'characterData') trNode(r.target); else r.addedNodes.forEach(trNode); }); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  w.I18N = { T, TA, L, D, get lang() { return lang; }, setLang, init, apply: applyDoc, isAr: () => lang === 'ar' };
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})(window);
