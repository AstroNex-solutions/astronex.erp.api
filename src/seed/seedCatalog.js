const { IndustryModule, BusinessActivity } = require('../models');

const MODULES_SEED = [
  {
    id: 'retail_barcode',
    nameAr: 'التجزئة السريعة والباركود',
    nameEn: 'Fast Retail & Barcode',
    shortDescAr: 'حلول متكاملة لنقاط البيع السريعة، الجرد اللحظي، وتعدد وحدات القياس.',
    shortDescEn: 'Fast POS checkout, real-time inventory, and multi-unit barcode workflows.',
    icon: 'LuBarcode',
    sortOrder: 1,
    addonsJson: [
      { id: 'multi_unit', ar: 'تعدد الوحدات (قطعة / علبة / كرتونة)', en: 'Multi-unit (Piece / Box / Carton)' },
      { id: 'barcode_print', ar: 'تصميم وطباعة ملصقات الباركود', en: 'Barcode label design & printing' },
      { id: 'bogo_offers', ar: 'عروض وترويج (اشترِ 2 واحصل على 1)', en: 'Promotions (Buy 2 Get 1)' },
      { id: 'expiry_dates', ar: 'تنبيهات وتواريخ الصلاحية', en: 'Expiry date tracking & alerts' },
    ],
  },
  {
    id: 'weights_scales',
    nameAr: 'الأوزان والميزان الإلكتروني',
    nameEn: 'Weights & Electronic Scales',
    shortDescAr: 'إدارة المنتجات المباعة بالوزن مع قراءة باركود الميزان وحساب الهالك.',
    shortDescEn: 'Manage weight-based items with scale barcode parsing and waste tracking.',
    icon: 'LuScale',
    sortOrder: 2,
    addonsJson: [
      { id: 'weight_barcode', ar: 'قراءة باركود الميزان (Weight-embedded barcode)', en: 'Weight-embedded barcode reader' },
      { id: 'waste_tracking', ar: 'حساب الهالك والتالف اليومي', en: 'Daily waste & spoilage tracking' },
      { id: 'daily_production', ar: 'تصنيع يومي (للمخابز والحلويات)', en: 'Daily production (Bakeries & Sweets)' },
    ],
  },
  {
    id: 'variants_serial',
    nameAr: 'المتغيرات والسيريال',
    nameEn: 'Variants & Serial Tracking',
    shortDescAr: 'مصفوفة المقاسات والألوان للملابس، وتتبع IMEI والضمان والصيانة للأجهزة.',
    shortDescEn: 'Size/color matrix for fashion and IMEI, warranty & repair tickets for tech.',
    icon: 'LuLayers',
    sortOrder: 3,
    addonsJson: [
      { id: 'size_color_matrix', ar: 'مصفوفة (مقاس × لون × موديل)', en: 'Size × Color × Model matrix' },
      { id: 'imei_tracking', ar: 'تتبع الرقم التسلسلي (IMEI / Serial)', en: 'IMEI / Serial number tracking' },
      { id: 'warranty_periods', ar: 'فترات الضمان والاستبدال', en: 'Warranty & replacement tracking' },
      { id: 'repair_tickets', ar: 'تذاكر الصيانة ومتابعة الحالة', en: 'Repair & maintenance tickets' },
    ],
  },
  {
    id: 'restaurants_hospitality',
    nameAr: 'المطاعم والضيافة',
    nameEn: 'Restaurants & Hospitality',
    shortDescAr: 'تشغيل كامل للصالات، المطبخ (KDS)، التوصيل، وخصم الخامات بالوصفة.',
    shortDescEn: 'Complete floor tables, kitchen display (KDS), delivery, and recipe BOM.',
    icon: 'LuUtensilsCrossed',
    sortOrder: 4,
    addonsJson: [
      { id: 'table_map', ar: 'خريطة الطاولات وحالة الصالة', en: 'Interactive floor & table map' },
      { id: 'kds_printers', ar: 'طابعات المطبخ وشاشات (KDS)', en: 'Kitchen printers & KDS screens' },
      { id: 'modifiers', ar: 'الإضافات والاختيارات (Modifiers)', en: 'Item modifiers & combos' },
      { id: 'delivery_mgmt', ar: 'إدارة التوصيل (Delivery)', en: 'Delivery dispatch & riders' },
      { id: 'recipe_bom', ar: 'خصم الخامات بالوصفة (Recipes / BOM)', en: 'Recipe / BOM stock deduction' },
    ],
  },
  {
    id: 'healthcare',
    nameAr: 'الرعاية الصحية',
    nameEn: 'Healthcare & Pharmacies',
    shortDescAr: 'تتبع التشغيلات والمادة الفعالة للصيدليات، والمواعيد والروشتة للعيادات.',
    shortDescEn: 'Batch & active ingredient tracking for pharmacies, appointments & EMR for clinics.',
    icon: 'LuStethoscope',
    sortOrder: 5,
    addonsJson: [
      { id: 'batch_expiry', ar: 'تتبع التشغيلة (Batch) والصلاحية', en: 'Batch & expiry tracking' },
      { id: 'alternatives', ar: 'البدائل والمادة الفعالة', en: 'Drug alternatives & active ingredients' },
      { id: 'appointments', ar: 'حجز المواعيد وجدول الأطباء', en: 'Appointments & doctor schedules' },
      { id: 'patient_rx', ar: 'ملف المريض والروشتة الطبية', en: 'Patient records & prescriptions' },
    ],
  },
  {
    id: 'services_subscriptions',
    nameAr: 'الخدمات والاشتراكات',
    nameEn: 'Services & Subscriptions',
    shortDescAr: 'إدارة العضويات والاشتراكات الشهرية للجيم، وحجوزات وعمولات الصالونات.',
    shortDescEn: 'Memberships & QR access for gyms, bookings & staff commissions for salons.',
    icon: 'LuCalendarCheck',
    sortOrder: 6,
    addonsJson: [
      { id: 'monthly_subs', ar: 'اشتراكات شهرية وتنبيهات التجديد', en: 'Monthly subscriptions & renewals' },
      { id: 'freeze_sub', ar: 'تجميد الاشتراك وتعويض الأيام', en: 'Subscription freeze & extension' },
      { id: 'qr_access', ar: 'بوابات دخول ذكية (QR / Card)', en: 'Smart gate access (QR / Card)' },
      { id: 'staff_commissions', ar: 'حجز مواعيد وعمولات الموظفين (Commission)', en: 'Bookings & staff commissions' },
    ],
  },
  {
    id: 'gold_jewelry',
    nameAr: 'الذهب والمجوهرات',
    nameEn: 'Gold & Jewelry',
    shortDescAr: 'تسعير لحظي بالعيار والمصنعية وإدارة دقيقة للكسر والذهب المستعمل.',
    shortDescEn: 'Live gold price calculation with craftsmanship fees and scrap gold handling.',
    icon: 'LuGem',
    sortOrder: 7,
    addonsJson: [
      { id: 'live_gold_rate', ar: 'ربط بسعر الذهب اللحظي (عيار 24/21/18)', en: 'Live gold rate sync (24K/21K/18K)' },
      { id: 'gold_formula', ar: 'معادلة السعر: (الوزن × سعر العيار) + المصنعية', en: 'Pricing: (Weight × Karat Rate) + Making Fee' },
      { id: 'scrap_gold', ar: 'إدارة الكسر والذهب المستعمل والاستبدال', en: 'Scrap & used gold trade-in ledger' },
    ],
  },
];

const ACTIVITIES_SEED = [
  // Retail Barcode (5)
  { id: 'supermarket', moduleId: 'retail_barcode', nameAr: 'سوبر ماركت وبقالة', nameEn: 'Supermarket & Grocery', descAr: 'بيع سريع، تعدد وحدات، صلاحيات وعروض يومية', descEn: 'Fast checkout, multi-unit, expiry & promos', icon: 'LuShoppingBasket', sortOrder: 1 },
  { id: 'cosmetics', moduleId: 'retail_barcode', nameAr: 'مستحضرات تجميل وعطور', nameEn: 'Cosmetics & Perfumes', descAr: 'إدارة درجات الألوان، الصلاحية، وطباعة الباركود', descEn: 'Shades, expiry dates & barcode labels', icon: 'LuSparkles', sortOrder: 2 },
  { id: 'homeware', moduleId: 'retail_barcode', nameAr: 'أدوات منزلية', nameEn: 'Homeware & Kitchen', descAr: 'جرد الأصناف المتعددة والمجموعات والعروض', descEn: 'Multi-item inventory, sets & bundles', icon: 'LuLamp', sortOrder: 3 },
  { id: 'electrical', moduleId: 'retail_barcode', nameAr: 'أدوات كهربائية وإنارة', nameEn: 'Electrical & Lighting', descAr: 'بيع بالقطعة والكرتونة وتتبع الموردين والأسعار', descEn: 'Piece/carton sales & supplier pricing', icon: 'LuZap', sortOrder: 4 },
  { id: 'general_retail', moduleId: 'retail_barcode', nameAr: 'متاجر تجزئة متنوعة', nameEn: 'General Retail Stores', descAr: 'نقطة بيع سريعة ومخزون مترابط لعدة فروع', descEn: 'Fast POS & multi-branch stock sync', icon: 'LuStore', sortOrder: 5 },
  // Weights Scales (4)
  { id: 'butchery', moduleId: 'weights_scales', nameAr: 'جزارة ودواجن', nameEn: 'Butchery & Poultry', descAr: 'باركود الميزان وحساب صافي الوزن والهالك', descEn: 'Scale barcodes, net weight & waste', icon: 'LuBeef', sortOrder: 6 },
  { id: 'produce', moduleId: 'weights_scales', nameAr: 'خضار وفاكهة', nameEn: 'Fruits & Vegetables', descAr: 'تسعير يومي سريع، أوزان، وتتبع التالف', descEn: 'Daily price updates, weights & spoilage', icon: 'LuApple', sortOrder: 7 },
  { id: 'bakery', moduleId: 'weights_scales', nameAr: 'مخابز وحلويات', nameEn: 'Bakeries & Confectionery', descAr: 'تصنيع يومي للخامات ومبيعات بالقطعة والوزن', descEn: 'Daily production, piece & weight sales', icon: 'LuCroissant', sortOrder: 8 },
  { id: 'feed', moduleId: 'weights_scales', nameAr: 'أعلاف ومستلزمات زراعية', nameEn: 'Animal Feed & Supplies', descAr: 'بيع بالكيلو والشكارة والطن مع حساب الهالك', descEn: 'Sales by kg, bag & ton with loss logs', icon: 'LuWheat', sortOrder: 9 },
  // Variants Serial (3)
  { id: 'apparel', moduleId: 'variants_serial', nameAr: 'محلات ملابس وأزياء', nameEn: 'Apparel & Fashion', descAr: 'مصفوفة مقاس × لون × موديل وإدارة المواسم', descEn: 'Size × Color × Model matrix & seasons', icon: 'LuShirt', sortOrder: 10 },
  { id: 'electronics', moduleId: 'variants_serial', nameAr: 'كمبيوتر وموبايلات', nameEn: 'Computers & Mobiles', descAr: 'تتبع IMEI/Serial والضمان وتذاكر الصيانة', descEn: 'IMEI/Serial, warranty & repair tickets', icon: 'LuSmartphone', sortOrder: 11 },
  { id: 'shoes_bags', moduleId: 'variants_serial', nameAr: 'أحذية وشنط وجلود', nameEn: 'Shoes & Leather Goods', descAr: 'تتبع المقاسات والألوان والموديلات بسهولة', descEn: 'Effortless size, color & model tracking', icon: 'LuFootprints', sortOrder: 12 },
  // Restaurants Hospitality (2)
  { id: 'restaurant', moduleId: 'restaurants_hospitality', nameAr: 'مطاعم ومأكولات', nameEn: 'Restaurants & Dining', descAr: 'خريطة طاولات، شاشة مطبخ KDS، وتوصيل', descEn: 'Floor plan, KDS, delivery & recipe BOM', icon: 'LuUtensilsCrossed', sortOrder: 13 },
  { id: 'cafe', moduleId: 'restaurants_hospitality', nameAr: 'كافيهات ومقاهي', nameEn: 'Cafes & Coffee Shops', descAr: 'إضافات سريعة، وصفات المشروبات، وصالة', descEn: 'Quick modifiers, drink recipes & tables', icon: 'LuCoffee', sortOrder: 14 },
  // Healthcare (3)
  { id: 'pharmacy', moduleId: 'healthcare', nameAr: 'صيدليات ومخازن أدوية', nameEn: 'Pharmacies & Drug Stores', descAr: 'تتبع التشغيلة والصلاحية والبدائل الفعالة', descEn: 'Batch, expiry & active ingredient lookup', icon: 'LuPill', sortOrder: 15 },
  { id: 'medical_clinic', moduleId: 'healthcare', nameAr: 'عيادات ومراكز طبية', nameEn: 'Medical Clinics & Centers', descAr: 'حجز مواعيد، ملف المريض، والروشتة الطبية', descEn: 'Appointments, patient records & Rx', icon: 'LuStethoscope', sortOrder: 16 },
  { id: 'vet_clinic', moduleId: 'healthcare', nameAr: 'عيادات وصيدليات بيطرية', nameEn: 'Veterinary Clinics', descAr: 'سجلات الحالات، التطعيمات، والمخزون الدوائي', descEn: 'Case files, vaccines & vet inventory', icon: 'LuPawPrint', sortOrder: 17 },
  // Services Subscriptions (2)
  { id: 'gym', moduleId: 'services_subscriptions', nameAr: 'صالات رياضية (Gym)', nameEn: 'Gyms & Fitness Clubs', descAr: 'اشتراكات شهرية، تجميد، وبوابات QR/Card', descEn: 'Memberships, freeze & QR/Card gates', icon: 'LuDumbbell', sortOrder: 18 },
  { id: 'salon', moduleId: 'services_subscriptions', nameAr: 'صالونات حلاقة وتجميل', nameEn: 'Barbershops & Salons', descAr: 'حجز مواعيد، خدمات، وعمولات الموظفين', descEn: 'Bookings, services & staff commissions', icon: 'LuScissors', sortOrder: 19 },
  // Gold Jewelry (1)
  { id: 'gold_shop', moduleId: 'gold_jewelry', nameAr: 'محلات الذهب والمجوهرات', nameEn: 'Gold & Jewelry Stores', descAr: 'سعر لحظي بالعيار والمصنعية وإدارة الكسر', descEn: 'Live karat pricing, making fee & scrap', icon: 'LuGem', sortOrder: 20 },
];

async function seedCatalog() {
  for (const mod of MODULES_SEED) {
    await IndustryModule.upsert(mod);
  }
  for (const act of ACTIVITIES_SEED) {
    await BusinessActivity.upsert(act);
  }
}

module.exports = {
  seedCatalog,
  MODULES_SEED,
  ACTIVITIES_SEED,
};
