// Dedicated Platform Admin Permissions & Internal Platform Staff Roles
// Completely separate from Store/Tenant ERP staff permissions (cashier, storekeeper, etc.)

const ADMIN_PERMISSION_CATALOG = [
  // 1. Platform Overview
  {
    key: 'admin.overview.view',
    groupAr: 'لوحة القيادة والإحصائيات',
    groupEn: 'Platform Overview',
    labelAr: 'عرض نظرة عامة وإحصائيات المنصة',
    labelEn: 'View Platform KPIs & Overview',
  },
  {
    key: 'admin.goals.view',
    groupAr: 'لوحة القيادة والإحصائيات',
    groupEn: 'Platform Overview',
    labelAr: 'عرض الأهداف السنوية ومعدل الإنجاز الشهري',
    labelEn: 'View Annual Goals & Monthly Achievement',
  },
  {
    key: 'admin.goals.manage',
    groupAr: 'لوحة القيادة والإحصائيات',
    groupEn: 'Platform Overview',
    labelAr: 'تعديل الأهداف السنوية وتوزيعها على الأشهر',
    labelEn: 'Edit Annual Goals & Monthly Distribution',
  },
  {
    key: 'admin.analytics.view',
    groupAr: 'لوحة القيادة والإحصائيات',
    groupEn: 'Platform Overview',
    labelAr: 'عرض الجلسات النشطة وإحصائيات الزيارات والصفحات',
    labelEn: 'View Active Sessions, Visits & Top Pages',
  },
  {
    key: 'admin.goals.view',
    groupAr: 'لوحة القيادة والإحصائيات',
    groupEn: 'Platform Overview',
    labelAr: 'عرض الأهداف السنوية ومعدل الإنجاز الشهري',
    labelEn: 'View Annual Goals & Monthly Achievement',
  },
  {
    key: 'admin.goals.manage',
    groupAr: 'لوحة القيادة والإحصائيات',
    groupEn: 'Platform Overview',
    labelAr: 'تعديل الأهداف السنوية وتوزيعها على الأشهر',
    labelEn: 'Edit Annual Goals & Monthly Distribution',
  },
  {
    key: 'admin.analytics.view',
    groupAr: 'لوحة القيادة والإحصائيات',
    groupEn: 'Platform Overview',
    labelAr: 'عرض الجلسات النشطة وإحصائيات الزيارات والصفحات',
    labelEn: 'View Active Sessions, Visits & Top Pages',
  },

  // 2. Tenants & Subscriptions
  {
    key: 'admin.tenants.view',
    groupAr: 'المتاجر والاشتراكات',
    groupEn: 'Tenants & Subscriptions',
    labelAr: 'عرض قائمة المتاجر والمنشآت',
    labelEn: 'View Registered Tenants & Stores',
  },
  {
    key: 'admin.tenants.extend',
    groupAr: 'المتاجر والاشتراكات',
    groupEn: 'Tenants & Subscriptions',
    labelAr: 'تمديد وتفعيل اشتراكات المتاجر (+30d / +6m / +1y)',
    labelEn: 'Extend & Activate Store Subscriptions',
  },
  {
    key: 'admin.tenants.status',
    groupAr: 'المتاجر والاشتراكات',
    groupEn: 'Tenants & Subscriptions',
    labelAr: 'إيقاف مؤقت أو إعادة تفعيل المتاجر',
    labelEn: 'Suspend or Reactivate Stores',
  },
  {
    key: 'admin.tenants.delete',
    groupAr: 'المتاجر والاشتراكات',
    groupEn: 'Tenants & Subscriptions',
    labelAr: 'حذف المتاجر نهائياً من النظام',
    labelEn: 'Permanently Delete Tenants',
  },

  // 3. Pricing & Plans (8 Countries)
  {
    key: 'admin.pricing.view',
    groupAr: 'الباقات وأسعار الدول',
    groupEn: 'Pricing & Plans',
    labelAr: 'عرض باقات وأسعار الدول الـ 8',
    labelEn: 'View 8-Country Pricing Plans',
  },
  {
    key: 'admin.pricing.edit',
    groupAr: 'الباقات وأسعار الدول',
    groupEn: 'Pricing & Plans',
    labelAr: 'تعديل الأسعار والمميزات واستعادة الافتراضي',
    labelEn: 'Edit Prices, Features & Reset Defaults',
  },

  // 4. Platform Team & Users
  {
    key: 'admin.users.view',
    groupAr: 'فريق المنصة والمستخدمون',
    groupEn: 'Platform Team & Users',
    labelAr: 'عرض موظفي المنصة ومستخدمي النظام',
    labelEn: 'View Platform Staff & System Users',
  },
  {
    key: 'admin.users.manage',
    groupAr: 'فريق المنصة والمستخدمون',
    groupEn: 'Platform Team & Users',
    labelAr: 'إضافة وتعديل وحذف موظفي المنصة وتعيين أدوارهم',
    labelEn: 'Add, Edit & Delete Staff & Assign Roles',
  },

  // 5. Security & Catalog
  {
    key: 'admin.roles.manage',
    groupAr: 'الأمان والكتالوج',
    groupEn: 'Security & Catalog',
    labelAr: 'إدارة صلاحيات أدوار فريق عمل المنصة',
    labelEn: 'Manage Platform Staff Role Permissions',
  },
  {
    key: 'admin.catalog.view',
    groupAr: 'الأمان والكتالوج',
    groupEn: 'Security & Catalog',
    labelAr: 'عرض الأنماط البرمجية الـ 7 والـ 20 نشاطاً',
    labelEn: 'View 7 Modules & 20 Systems Catalog',
  },
];

const ALL_ADMIN_KEYS = ADMIN_PERMISSION_CATALOG.map((p) => p.key);

const ADMIN_ROLE_LABELS = {
  admin: { ar: 'صاحب النظام (المدير العام)', en: 'Platform Owner (Super Admin)' },
  platform_ops: { ar: 'مشرف عمليات المنصة', en: 'Platform Operations Manager' },
  platform_sales: { ar: 'موظف مبيعات واشتراكات', en: 'Sales & Subscriptions Rep' },
  platform_support: { ar: 'دعم فني وتشغيل العملاء', en: 'Customer Technical Support' },
  platform_finance: { ar: 'محاسب وتسعير المنصة', en: 'Platform Finance & Pricing' },
};

const PLATFORM_ADMIN_ROLES = Object.keys(ADMIN_ROLE_LABELS);

const DEFAULT_ADMIN_ROLE_PERMISSIONS = {
  admin: ALL_ADMIN_KEYS,
  platform_ops: [
    'admin.overview.view',
    'admin.goals.view',
    'admin.goals.manage',
    'admin.analytics.view',
    'admin.goals.view',
    'admin.goals.manage',
    'admin.analytics.view',
    'admin.tenants.view',
    'admin.tenants.extend',
    'admin.tenants.status',
    'admin.pricing.view',
    'admin.pricing.edit',
    'admin.users.view',
    'admin.users.manage',
    'admin.catalog.view',
  ],
  platform_sales: [
    'admin.overview.view',
    'admin.goals.view',
    'admin.analytics.view',
    'admin.goals.view',
    'admin.analytics.view',
    'admin.tenants.view',
    'admin.tenants.extend',
    'admin.pricing.view',
    'admin.catalog.view',
  ],
  platform_support: [
    'admin.overview.view',
    'admin.analytics.view',
    'admin.tenants.view',
    'admin.tenants.status',
    'admin.users.view',
    'admin.catalog.view',
  ],
  platform_finance: [
    'admin.overview.view',
    'admin.goals.view',
    'admin.tenants.view',
    'admin.tenants.extend',
    'admin.pricing.view',
    'admin.pricing.edit',
  ],
};

module.exports = {
  ADMIN_PERMISSION_CATALOG,
  ALL_ADMIN_KEYS,
  ADMIN_ROLE_LABELS,
  PLATFORM_ADMIN_ROLES,
  DEFAULT_ADMIN_ROLE_PERMISSIONS,
};
