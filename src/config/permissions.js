const PERMISSION_CATALOG = [
  // Sales & POS
  { key: 'pos:sell', groupAr: 'المبيعات ونقطة البيع', groupEn: 'Sales & POS', labelAr: 'البيع عبر نقطة البيع (POS)', labelEn: 'POS Checkout' },
  { key: 'pos:discount', groupAr: 'المبيعات ونقطة البيع', groupEn: 'Sales & POS', labelAr: 'منح خصومات على الفاتورة', labelEn: 'Apply Discounts' },
  { key: 'pos:print', groupAr: 'المبيعات ونقطة البيع', groupEn: 'Sales & POS', labelAr: 'طباعة الإيصالات والفواتير', labelEn: 'Print Receipts & Invoices' },
  { key: 'sales:view', groupAr: 'المبيعات ونقطة البيع', groupEn: 'Sales & POS', labelAr: 'عرض الفواتير والمبيعات', labelEn: 'View Sales Orders' },
  { key: 'sales:create', groupAr: 'المبيعات ونقطة البيع', groupEn: 'Sales & POS', labelAr: 'إنشاء وتعديل فواتير بيع', labelEn: 'Create & Edit Sales' },
  // Inventory & Purchases
  { key: 'inventory:view', groupAr: 'المخزون والمشتريات', groupEn: 'Inventory & Purchases', labelAr: 'عرض المخزون والأصناف', labelEn: 'View Inventory' },
  { key: 'inventory:manage', groupAr: 'المخزون والمشتريات', groupEn: 'Inventory & Purchases', labelAr: 'إضافة وتعديل الأصناف والأسعار', labelEn: 'Manage Products & Stock' },
  { key: 'purchases:manage', groupAr: 'المخزون والمشتريات', groupEn: 'Inventory & Purchases', labelAr: 'إدارة أوامر الشراء والموردين', labelEn: 'Manage Purchase Orders' },
  // Customers & Finance
  { key: 'customers:manage', groupAr: 'العملاء والمالية', groupEn: 'Customers & Finance', labelAr: 'إدارة العملاء (CRM)', labelEn: 'Manage Customers' },
  { key: 'accounting:view', groupAr: 'العملاء والمالية', groupEn: 'Customers & Finance', labelAr: 'الوصول للمحاسبة وقيود اليومية', labelEn: 'Access Accounting & Journal' },
  { key: 'expenses:manage', groupAr: 'العملاء والمالية', groupEn: 'Customers & Finance', labelAr: 'تسجيل واعتماد المصروفات', labelEn: 'Manage Expenses' },
  { key: 'reports:view', groupAr: 'العملاء والمالية', groupEn: 'Customers & Finance', labelAr: 'عرض التقارير وذكاء الأعمال (BI)', labelEn: 'View Reports & BI' },
  // Branches, HR & System
  { key: 'branches:view', groupAr: 'الفروع والموظفين والإعدادات', groupEn: 'Branches, HR & System', labelAr: 'عرض الفروع والتبديل بينها', labelEn: 'View Branches' },
  { key: 'branches:manage', groupAr: 'الفروع والموظفين والإعدادات', groupEn: 'Branches, HR & System', labelAr: 'إضافة وتعديل وحذف الفروع', labelEn: 'Manage Branches' },
  { key: 'employees:manage', groupAr: 'الفروع والموظفين والإعدادات', groupEn: 'Branches, HR & System', labelAr: 'إدارة الموظفين والحضور والرواتب', labelEn: 'Manage HR & Payroll' },
  { key: 'users:manage', groupAr: 'الفروع والموظفين والإعدادات', groupEn: 'Branches, HR & System', labelAr: 'إدارة المستخدمين وصلاحيات الأدوار', labelEn: 'Manage Users & Roles' },
  { key: 'settings:manage', groupAr: 'الفروع والموظفين والإعدادات', groupEn: 'Branches, HR & System', labelAr: 'تعديل الإعدادات والعملة وAPI', labelEn: 'Manage Settings & API' },
  { key: 'billing:manage', groupAr: 'الفروع والموظفين والإعدادات', groupEn: 'Branches, HR & System', labelAr: 'إدارة الاشتراك والباقات', labelEn: 'Manage Subscription' },
];

const ALL_KEYS = PERMISSION_CATALOG.map((p) => p.key);

const DEFAULT_ROLE_PERMISSIONS = {
  owner: ALL_KEYS,
  admin: ALL_KEYS.filter((k) => k !== 'billing:manage'),
  manager: [
    'pos:sell', 'pos:discount', 'pos:print', 'sales:view', 'sales:create',
    'inventory:view', 'inventory:manage', 'purchases:manage',
    'customers:manage', 'expenses:manage', 'reports:view',
    'branches:view', 'employees:manage',
  ],
  cashier: [
    'pos:sell', 'pos:print', 'sales:view', 'inventory:view', 'customers:manage', 'branches:view',
  ],
  accountant: [
    'sales:view', 'purchases:manage', 'accounting:view', 'expenses:manage', 'reports:view', 'branches:view',
  ],
  storekeeper: [
    'inventory:view', 'inventory:manage', 'purchases:manage', 'branches:view',
  ],
};

const ROLE_LABELS = {
  owner: { ar: 'مالك المنشأة (Owner)', en: 'Owner' },
  admin: { ar: 'مدير النظام (Admin)', en: 'Admin' },
  manager: { ar: 'مدير فرع (Manager)', en: 'Branch Manager' },
  cashier: { ar: 'كاشير (Cashier)', en: 'Cashier' },
  accountant: { ar: 'محاسب (Accountant)', en: 'Accountant' },
  storekeeper: { ar: 'أمين مخزن (Storekeeper)', en: 'Storekeeper' },
};

module.exports = {
  PERMISSION_CATALOG,
  DEFAULT_ROLE_PERMISSIONS,
  ROLE_LABELS,
  ALL_KEYS,
};
