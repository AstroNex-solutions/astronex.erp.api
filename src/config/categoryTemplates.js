// Curated default product/service categories tailored to each of the 7 Industry Modules
// and specific business activities so every merchant sees only relevant categories.

const MODULE_CATEGORY_TEMPLATES = {
  retail_barcode: [
    { name: 'بقالة جافة', nameEn: 'Dry Grocery', color: '#0066FF' },
    { name: 'ألبان وأجبان', nameEn: 'Dairy & Cheese', color: '#06B6D4' },
    { name: 'زيوت وسمن', nameEn: 'Oils & Ghee', color: '#F59E0B' },
    { name: 'مشروبات وعصائر', nameEn: 'Beverages & Juices', color: '#10B981' },
    { name: 'سناكس وحلويات', nameEn: 'Snacks & Candy', color: '#EC4899' },
    { name: 'منظفات وعناية منزلية', nameEn: 'Cleaning & Home', color: '#6366F1' },
    { name: 'مستلزمات ورقية', nameEn: 'Paper Goods', color: '#64748B' },
  ],
  weights_scales: [
    { name: 'لحوم طازجة', nameEn: 'Fresh Meat', color: '#DC2626' },
    { name: 'دواجن', nameEn: 'Poultry', color: '#F97316' },
    { name: 'خضار طازج', nameEn: 'Fresh Vegetables', color: '#16A34A' },
    { name: 'فاكهة موسمية', nameEn: 'Seasonal Fruits', color: '#EAB308' },
    { name: 'مخبوزات يومية', nameEn: 'Daily Bakery', color: '#D97706' },
    { name: 'حلويات شرقية وغربية', nameEn: 'Confectionery & Cakes', color: '#EC4899' },
  ],
  variants_serial: [
    { name: 'هواتف ذكية', nameEn: 'Smartphones', color: '#0066FF' },
    { name: 'كمبيوتر ولابتوب', nameEn: 'Computers & Laptops', color: '#4F46E5' },
    { name: 'إكسسوارات وشواحن', nameEn: 'Accessories & Chargers', color: '#0891B2' },
    { name: 'ملابس رجالي', nameEn: 'Men Apparel', color: '#0F172A' },
    { name: 'ملابس نسائي', nameEn: 'Women Apparel', color: '#EC4899' },
    { name: 'ملابس أطفال', nameEn: 'Kids Apparel', color: '#10B981' },
    { name: 'قطع غيار وصيانة', nameEn: 'Spare Parts', color: '#F59E0B' },
  ],
  restaurants_hospitality: [
    { name: 'وجبات رئيسية', nameEn: 'Main Dishes', color: '#EA580C' },
    { name: 'مشويات', nameEn: 'Grills', color: '#DC2626' },
    { name: 'برجر وساندوتشات', nameEn: 'Burgers & Sandwiches', color: '#D97706' },
    { name: 'بيتزا ومعجنات', nameEn: 'Pizza & Bakery', color: '#F59E0B' },
    { name: 'مقبلات وسلطات', nameEn: 'Appetizers & Salads', color: '#16A34A' },
    { name: 'مشروبات ساخنة', nameEn: 'Hot Drinks', color: '#78350F' },
    { name: 'مشروبات باردة وعصائر', nameEn: 'Cold Drinks', color: '#0284C7' },
    { name: 'حلويات', nameEn: 'Desserts', color: '#DB2777' },
  ],
  healthcare: [
    { name: 'أدوية بوصفة طبية', nameEn: 'Prescription Drugs', color: '#E11D48' },
    { name: 'مسكنات وخافض حرارة', nameEn: 'Pain Relievers', color: '#2563EB' },
    { name: 'مضادات حيوية', nameEn: 'Antibiotics', color: '#7C3AED' },
    { name: 'فيتامينات ومكملات', nameEn: 'Vitamins & Supplements', color: '#16A34A' },
    { name: 'مستلزمات أطفال وحليب', nameEn: 'Baby Care & Formula', color: '#06B6D4' },
    { name: 'عناية بالبشرة والشعر', nameEn: 'Skin & Hair Care', color: '#EC4899' },
    { name: 'أجهزة ومستلزمات طبية', nameEn: 'Medical Devices', color: '#0F172A' },
  ],
  services_subscriptions: [
    { name: 'اشتراكات شهرية', nameEn: 'Monthly Memberships', color: '#0066FF' },
    { name: 'باقات ربع وسنوية', nameEn: 'Quarterly & Annual Plans', color: '#4F46E5' },
    { name: 'تدريب شخصي (PT)', nameEn: 'Personal Training', color: '#EA580C' },
    { name: 'خدمات حلاقة وعناية', nameEn: 'Haircut & Grooming', color: '#0891B2' },
    { name: 'خدمات تجميل وسبا', nameEn: 'Beauty & Spa', color: '#EC4899' },
    { name: 'مكملات ومشروبات', nameEn: 'Supplements & Drinks', color: '#10B981' },
  ],
  gold_jewelry: [
    { name: 'ذهب عيار 24', nameEn: '24K Gold', color: '#CA8A04' },
    { name: 'ذهب عيار 21', nameEn: '21K Gold', color: '#D97706' },
    { name: 'ذهب عيار 18', nameEn: '18K Gold', color: '#F59E0B' },
    { name: 'خواتم ودبل', nameEn: 'Rings & Bands', color: '#B45309' },
    { name: 'أساور وغوايش', nameEn: 'Bracelets & Bangles', color: '#92400E' },
    { name: 'سلاسل وسبائك', nameEn: 'Chains & Bullion', color: '#EAB308' },
    { name: 'كسر وذهب مستعمل', nameEn: 'Scrap & Used Gold', color: '#475569' },
  ],
};

// Specific overrides for individual activities when needed
const ACTIVITY_CATEGORY_OVERRIDES = {
  cosmetics: [
    { name: 'عناية بالبشرة', nameEn: 'Skincare', color: '#EC4899' },
    { name: 'عناية بالشعر', nameEn: 'Haircare', color: '#8B5CF6' },
    { name: 'مكياج وتجميل', nameEn: 'Makeup', color: '#F43F5E' },
    { name: 'عطور رجالي وحريمي', nameEn: 'Perfumes', color: '#D97706' },
    { name: 'عناية بالجسم', nameEn: 'Body Care', color: '#06B6D4' },
  ],
  bakery: [
    { name: 'خبز بلدي وفينو', nameEn: 'Bread & Buns', color: '#D97706' },
    { name: 'معجنات ومخبوزات', nameEn: 'Pastries', color: '#F59E0B' },
    { name: 'تورت وجاتوهات', nameEn: 'Cakes & Gateaux', color: '#EC4899' },
    { name: 'حلويات شرقية', nameEn: 'Oriental Sweets', color: '#B45309' },
    { name: 'بسكويت وكحك', nameEn: 'Cookies & Biscuits', color: '#78350F' },
  ],
  butchery: [
    { name: 'لحوم بلدي', nameEn: 'Fresh Beef', color: '#DC2626' },
    { name: 'لحوم ضاني', nameEn: 'Lamb & Mutton', color: '#991B1B' },
    { name: 'دواجن طازجة', nameEn: 'Fresh Poultry', color: '#F97316' },
    { name: 'مصنعات ومفروم', nameEn: 'Minced & Processed', color: '#B91C1C' },
    { name: 'كبدة وكلاوي', nameEn: 'Offal', color: '#7F1D1D' },
  ],
  produce: [
    { name: 'خضار طازج', nameEn: 'Fresh Vegetables', color: '#16A34A' },
    { name: 'ورقيات وأعشاب', nameEn: 'Leafy Greens & Herbs', color: '#15803D' },
    { name: 'فاكهة موسمية', nameEn: 'Seasonal Fruits', color: '#EAB308' },
    { name: 'تمور ومكسرات', nameEn: 'Dates & Nuts', color: '#92400E' },
  ],
  electronics: [
    { name: 'هواتف ذكية', nameEn: 'Smartphones', color: '#0066FF' },
    { name: 'أجهزة لابتوب', nameEn: 'Laptops', color: '#4F46E5' },
    { name: 'تابلت وآيباد', nameEn: 'Tablets', color: '#0284C7' },
    { name: 'شواحن وكابلات', nameEn: 'Chargers & Cables', color: '#0891B2' },
    { name: 'سماعات وصوتيات', nameEn: 'Audio & Headsets', color: '#7C3AED' },
    { name: 'شاشات وملحقات', nameEn: 'Monitors & Peripherals', color: '#0F172A' },
    { name: 'صيانة وقطع غيار', nameEn: 'Repair & Spare Parts', color: '#F59E0B' },
  ],
  apparel: [
    { name: 'ملابس رجالي', nameEn: 'Men Fashion', color: '#0F172A' },
    { name: 'ملابس نسائي', nameEn: 'Women Fashion', color: '#EC4899' },
    { name: 'ملابس أطفال', nameEn: 'Kids Fashion', color: '#10B981' },
    { name: 'ملابس رياضية', nameEn: 'Sportswear', color: '#0066FF' },
    { name: 'إكسسوارات وحقائب', nameEn: 'Accessories & Bags', color: '#D97706' },
  ],
  cafe: [
    { name: 'قهوة ساخنة', nameEn: 'Hot Coffee', color: '#78350F' },
    { name: 'قهوة مثلجة', nameEn: 'Iced Coffee', color: '#0284C7' },
    { name: 'شاي وأعشاب', nameEn: 'Tea & Herbal', color: '#15803D' },
    { name: 'عصائر وسموذي', nameEn: 'Juices & Smoothies', color: '#EA580C' },
    { name: 'مخبوزات وحلويات', nameEn: 'Bakery & Desserts', color: '#EC4899' },
  ],
  gym: [
    { name: 'اشتراكات شهرية', nameEn: 'Monthly Plans', color: '#0066FF' },
    { name: 'باقات VIP وسنوية', nameEn: 'VIP & Annual Plans', color: '#4F46E5' },
    { name: 'تدريب شخصي (PT)', nameEn: 'Personal Training', color: '#EA580C' },
    { name: 'مكملات وبروتين', nameEn: 'Supplements & Protein', color: '#10B981' },
    { name: 'مياه ومشروبات طاقة', nameEn: 'Drinks & Hydration', color: '#06B6D4' },
  ],
  salon: [
    { name: 'قص وتصفيف شعر', nameEn: 'Haircut & Styling', color: '#0891B2' },
    { name: 'حلاقة وعناية بالذقن', nameEn: 'Beard Grooming', color: '#0F172A' },
    { name: 'صبغات وعلاجات', nameEn: 'Color & Treatments', color: '#8B5CF6' },
    { name: 'تنظيف بشرة وسبا', nameEn: 'Facial & Spa', color: '#EC4899' },
    { name: 'منتجات عناية للبيع', nameEn: 'Retail Care Products', color: '#10B981' },
  ],
};

function getRecommendedCategories(primaryActivityId, activeModuleIds = []) {
  const result = [];
  const seen = new Set();

  const pushUnique = (item, sourceModuleId, sourceActivityId) => {
    if (seen.has(item.name)) return;
    seen.add(item.name);
    result.push({
      name: item.name,
      nameEn: item.nameEn,
      color: item.color || '#0066FF',
      moduleId: sourceModuleId || null,
      activityId: sourceActivityId || null,
    });
  };

  if (primaryActivityId && ACTIVITY_CATEGORY_OVERRIDES[primaryActivityId]) {
    ACTIVITY_CATEGORY_OVERRIDES[primaryActivityId].forEach((c) =>
      pushUnique(c, activeModuleIds[0] || null, primaryActivityId)
    );
  }

  activeModuleIds.forEach((modId) => {
    const list = MODULE_CATEGORY_TEMPLATES[modId] || [];
    list.forEach((c) => pushUnique(c, modId, primaryActivityId || null));
  });

  if (result.length === 0) {
    MODULE_CATEGORY_TEMPLATES.retail_barcode.forEach((c) =>
      pushUnique(c, 'retail_barcode', null)
    );
  }

  return result;
}

module.exports = {
  MODULE_CATEGORY_TEMPLATES,
  ACTIVITY_CATEGORY_OVERRIDES,
  getRecommendedCategories,
};
