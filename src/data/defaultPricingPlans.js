const COUNTRY_MATRIX = [
  {
    countryCode: 'SA',
    currency: 'SAR',
    currencySymbol: 'ر.س',
    authority: 'ZATCA',
    basic: { monthly: 149, semiAnnual: 805, annual: 1430 },
    professional: { monthly: 299, semiAnnual: 1615, annual: 2870 },
  },
  {
    countryCode: 'AE',
    currency: 'AED',
    currencySymbol: 'د.إ',
    authority: 'FTA',
    basic: { monthly: 149, semiAnnual: 805, annual: 1430 },
    professional: { monthly: 299, semiAnnual: 1615, annual: 2870 },
  },
  {
    countryCode: 'QA',
    currency: 'QAR',
    currencySymbol: 'ر.ق',
    authority: 'GTA',
    basic: { monthly: 149, semiAnnual: 805, annual: 1430 },
    professional: { monthly: 299, semiAnnual: 1615, annual: 2870 },
  },
  {
    countryCode: 'KW',
    currency: 'KWD',
    currencySymbol: 'د.ك',
    authority: 'وزارة المالية',
    basic: { monthly: 12, semiAnnual: 65, annual: 115 },
    professional: { monthly: 24, semiAnnual: 130, annual: 230 },
  },
  {
    countryCode: 'OM',
    currency: 'OMR',
    currencySymbol: 'ر.ع',
    authority: 'Oman Tax Authority',
    basic: { monthly: 15, semiAnnual: 81, annual: 144 },
    professional: { monthly: 30, semiAnnual: 162, annual: 288 },
  },
  {
    countryCode: 'BH',
    currency: 'BHD',
    currencySymbol: 'د.ب',
    authority: 'NBR',
    basic: { monthly: 15, semiAnnual: 81, annual: 144 },
    professional: { monthly: 30, semiAnnual: 162, annual: 288 },
  },
  {
    countryCode: 'JO',
    currency: 'JOD',
    currencySymbol: 'د.أ',
    authority: 'JoFotara (ISTD)',
    basic: { monthly: 29, semiAnnual: 157, annual: 278 },
    professional: { monthly: 59, semiAnnual: 319, annual: 566 },
  },
  {
    countryCode: 'EG',
    currency: 'EGP',
    currencySymbol: 'ج.م',
    authority: 'ETA',
    basic: { monthly: 1000, semiAnnual: 5399, annual: 9599 },
    professional: { monthly: 1700, semiAnnual: 9179, annual: 16320 },
  },
];

function buildDefaultPricingPlans() {
  const rows = [];
  COUNTRY_MATRIX.forEach((c) => {
    rows.push(
      {
        countryCode: c.countryCode,
        currency: c.currency,
        currencySymbol: c.currencySymbol,
        planKey: 'basic',
        nameAr: 'الأساسية (Basic)',
        nameEn: 'Basic',
        taglineAr: 'مناسب للشركات الصغيرة وبداية التشغيل السحابي.',
        taglineEn: 'Ideal for small businesses starting cloud operations.',
        usersRangeAr: '1 - 10 مستخدمين',
        usersRangeEn: '1 - 10 Users',
        monthlyPrice: c.basic.monthly,
        semiAnnualPrice: c.basic.semiAnnual,
        annualPrice: c.basic.annual,
        semiAnnualDiscount: 10,
        annualDiscount: 20,
        isCustomContact: false,
        isPopular: false,
        isActive: true,
        sortOrder: 1,
        featuresArJson: [
          'مناسب للشركات الصغيرة (1 - 10 مستخدمين)',
          'نقطة بيع سريعة (POS) ودعم الطابعات الحرارية والباركود',
          'تفعيل النمط التخصصي لنشاطك التجاري تلقائياً',
          'إدارة المخزون، المبيعات، المشتريات والمصروفات',
          'استخراج التقارير والفواتير بصيغة PDF و Excel',
          'فترة تجريبية مجانية لمدة 7 أيام بدون بطاقة',
        ],
        featuresEnJson: [
          'Ideal for small teams (1 - 10 users)',
          'Fast POS terminal, thermal printer & barcode support',
          'Auto-activated industry module for your activity',
          'Inventory, sales, purchases & expense management',
          'PDF & Excel export across all screens',
          '7-day free trial with no credit card required',
        ],
      },
      {
        countryCode: c.countryCode,
        currency: c.currency,
        currencySymbol: c.currencySymbol,
        planKey: 'professional',
        nameAr: 'الاحترافية (Professional)',
        nameEn: 'Professional',
        taglineAr: 'مناسب للشركات المتوسطة مع الفوترة الإلكترونية وتعدد الفروع.',
        taglineEn: 'Built for mid-size companies with e-invoicing & multi-branch control.',
        usersRangeAr: '10 - 20 مستخدماً',
        usersRangeEn: '10 - 20 Users',
        monthlyPrice: c.professional.monthly,
        semiAnnualPrice: c.professional.semiAnnual,
        annualPrice: c.professional.annual,
        semiAnnualDiscount: 10,
        annualDiscount: 20,
        isCustomContact: false,
        isPopular: true,
        isActive: true,
        sortOrder: 2,
        featuresArJson: [
          'مناسب للشركات المتوسطة (10 - 20 مستخدماً)',
          `الربط المباشر مع ${c.authority} للفوترة الإلكترونية`,
          'إدارة الفروع المتعددة ومصفوفة صلاحيات الموظفين (RBAC)',
          'ربط متجرك الإلكتروني عبر API v1 (منتجات وفواتير)',
          'لوحة ذكاء أعمال (BI) وتقارير أرباح لحظية',
          'دعم فني مباشر عبر الهاتف والواتساب',
        ],
        featuresEnJson: [
          'Built for mid-size teams (10 - 20 users)',
          `Direct e-invoicing integration with ${c.authority}`,
          'Multi-branch control & granular RBAC permissions',
          'Storefront API v1 sync (products & invoices)',
          'Live BI dashboard & real-time profit analytics',
          'Priority phone & WhatsApp technical support',
        ],
      },
      {
        countryCode: c.countryCode,
        currency: c.currency,
        currencySymbol: c.currencySymbol,
        planKey: 'enterprise',
        nameAr: 'المؤسسات (Enterprise)',
        nameEn: 'Enterprise',
        taglineAr: 'حلول مخصصة بالكامل للسلاسل التجارية والشركات الكبرى.',
        taglineEn: 'Fully customized solutions for chains and large enterprises.',
        usersRangeAr: 'حسب الاتفاق',
        usersRangeEn: 'Custom Agreement',
        monthlyPrice: null,
        semiAnnualPrice: null,
        annualPrice: null,
        semiAnnualDiscount: 0,
        annualDiscount: 0,
        isCustomContact: true,
        isPopular: false,
        isActive: true,
        sortOrder: 3,
        featuresArJson: [
          'عدد غير محدود من الفروع والمستخدمين والمخازن',
          `ربط متقدم مع ${c.authority} وتعدد السجلات الضريبية`,
          'تخصيص وتطوير أي ميزة أو قائمة مالية حسب طلبك',
          'تصميم وربط متجر إلكتروني خاص متكامل مع النظام',
          'ربط سحابي متقدم (S3 / Cloudinary) ونسخ احتياطي يومي',
          'مدير حساب مخصص واتفاقية مستوى خدمة SLA 99.9%',
        ],
        featuresEnJson: [
          'Unlimited branches, users & warehouses',
          `Advanced ${c.authority} & multi-entity compliance`,
          'Custom module & financial statement development',
          'Custom online storefront built & synced by our team',
          'Cloud storage integration (S3/Cloudinary) & backups',
          'Dedicated account manager & 99.9% SLA',
        ],
      }
    );
  });
  return rows;
}

const DEFAULT_PRICING_PLANS = buildDefaultPricingPlans();

async function ensurePricingSeeded(PricingPlan) {
  const count = await PricingPlan.count();
  if (count === 0) {
    await PricingPlan.bulkCreate(DEFAULT_PRICING_PLANS, { ignoreDuplicates: true });
  }
}

async function resetPricingToDefaults(PricingPlan) {
  await PricingPlan.destroy({ where: {} });
  await PricingPlan.bulkCreate(DEFAULT_PRICING_PLANS);
  return PricingPlan.findAll({ order: [['countryCode', 'ASC'], ['sortOrder', 'ASC']] });
}

module.exports = {
  COUNTRY_MATRIX,
  DEFAULT_PRICING_PLANS,
  ensurePricingSeeded,
  resetPricingToDefaults,
};
