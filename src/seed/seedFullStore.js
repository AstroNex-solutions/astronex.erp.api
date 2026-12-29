const bcrypt = require('bcryptjs');
const {
  Tenant,
  User,
  Branch,
  TenantModule,
  StaffMember,
  ApiKey,
  Customer,
  Product,
  SalesOrder,
  PurchaseOrder,
  Expense,
  WorkOrder,
  Project,
  Account,
  JournalEntry,
  Employee,
  PayrollRecord,
  AttendanceLog,
  LeaveRequest,
  MaintenanceOrder,
  Vehicle,
} = require('../models');
const { hashApiKey } = require('../middleware/apiKeyAuth');

const STORE_CODE = 'TNT-FULL-TEST';
const DEMO_EMAIL = 'fullstore@astronex.app';
const DEMO_PASSWORD = 'Password@123';
const DEMO_API_KEY = 'ak_live_fullstore_demo_key_2026';

function monthsAgoDate(monthsAgo, day = 12) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(day, 26));
  return d.toISOString().slice(0, 10);
}

async function seedFullStore() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const now = new Date();
  const trialEndsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  let tenant = await Tenant.findOne({ where: { code: STORE_CODE } });
  if (tenant) {
    return {
      alreadySeeded: true,
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      apiKey: DEMO_API_KEY,
      brandName: tenant.brandName,
    };
  }

  tenant = await Tenant.create({
    code: STORE_CODE,
    status: 'active',
    trialStartedAt: now,
    trialEndsAt,
    brandName: 'سوبر ماركت النور الفاخر',
    primaryActivityId: 'supermarket',
    secondaryActivityIds: ['cosmetics', 'bakery'],
    expectedBranches: '2-5',
    currency: 'EGP',
    timezone: 'Africa/Cairo',
    customerType: 'company',
    legalName: 'شركة النور للتجزئة والتجارة الحديثة ش.ذ.م.م',
    taxNumber: '592-441-880',
    commercialReg: 'CR-778290',
    billingAddress: 'التجمع الخامس، القاهرة الجديدة، مصر',
    paymentMethod: 'gateway_card',
    wizardCompleted: true,
    wizardDismissed: false,
    vatRate: 14,
    vatInclusive: false,
    printerWidth: '80mm',
    receiptFooter: 'شكراً لتسوقكم من سوبر ماركت النور الفاخر! خدمة التوصيل: 19988',
    openingCashBalance: 35000,
    importedProductsCount: 12,
    importedFileName: 'full-store-catalog.xlsx',
  });

  const tenantId = tenant.id;

  // Branches (2)
  await Branch.bulkCreate([
    { tenantId, name: 'الفرع الرئيسي - مدينة نصر', city: 'القاهرة', address: 'شارع عباس العقاد', phone: '0224567890', isPrimary: true },
    { tenantId, name: 'فرع التجمع الخامس', city: 'القاهرة الجديدة', address: 'شارع التسعين الشمالي', phone: '0226112233', isPrimary: false },
  ]);

  // Users (3)
  await User.bulkCreate([
    { tenantId, fullName: 'أحمد سيد محمود', countryCode: '+20', phone: '01010001001', email: DEMO_EMAIL, passwordHash, role: 'owner', acceptedTerms: true, isActive: true },
    { tenantId, fullName: 'منى عادل حسن', countryCode: '+20', phone: '01010001002', email: 'manager.fullstore@astronex.app', passwordHash, role: 'manager', acceptedTerms: true, isActive: true },
    { tenantId, fullName: 'كريم محمد علي', countryCode: '+20', phone: '01010001003', email: 'cashier.fullstore@astronex.app', passwordHash, role: 'cashier', acceptedTerms: true, isActive: true },
  ]);

  // Enabled Modules (retail + weights/scales for bakery)
  await TenantModule.bulkCreate([
    { tenantId, moduleId: 'retail_barcode', isPrimary: true, enabled: true },
    { tenantId, moduleId: 'weights_scales', isPrimary: false, enabled: true },
  ]);

  // Staff Member
  await StaffMember.create({
    tenantId,
    name: 'كريم محمد علي',
    phone: '01010001003',
    role: 'cashier',
    permissionsJson: ['pos_sell', 'view_stock', 'apply_discount', 'open_close_shift'],
  });

  // Ready-to-use Storefront API Key
  await ApiKey.create({
    tenantId,
    name: 'المتجر الإلكتروني التجريبي',
    keyPrefix: DEMO_API_KEY.slice(0, 14),
    keyHash: hashApiKey(DEMO_API_KEY),
    scopesJson: ['products:read', 'orders:write', 'orders:read', 'invoices:read', 'purchases:read', 'customers:read', 'customers:write'],
    webhookUrl: 'https://example-store.com/webhooks/astronex',
    webhookSecret: 'whsec_fullstore_demo_2026',
    isActive: true,
  });

  // 12 Realistic Products
  const products = await Product.bulkCreate([
    { tenantId, code: 'PRD-001', sku: 'SM-MILK-1L', barcode: '6221000000011', name: 'حليب طازج كامل الدسم 1 لتر', category: 'ألبان', warehouse: 'مدينة نصر', stock: 120, minStock: 25, unit: 'عبوة', unitCost: 32, salePrice: 42, expiryDate: '2027-01-15', status: 'In Stock' },
    { tenantId, code: 'PRD-002', sku: 'SM-OIL-1L', barcode: '6221000000028', name: 'زيت عباد شمس نقي 1 لتر', category: 'زيوت', warehouse: 'مدينة نصر', stock: 85, minStock: 20, unit: 'زجاجة', unitCost: 68, salePrice: 88, expiryDate: '2027-08-20', status: 'In Stock' },
    { tenantId, code: 'PRD-003', sku: 'SM-RICE-1K', barcode: '6221000000035', name: 'أرز مصري فاخر 1 كجم', category: 'بقالة جافة', warehouse: 'مدينة نصر', stock: 200, minStock: 40, unit: 'كيس', unitCost: 26, salePrice: 35, status: 'In Stock' },
    { tenantId, code: 'PRD-004', sku: 'SM-SUGAR-1K', barcode: '6221000000042', name: 'سكر أبيض ناعم 1 كجم', category: 'بقالة جافة', warehouse: 'التجمع الخامس', stock: 14, minStock: 30, unit: 'كيس', unitCost: 28, salePrice: 38, status: 'Low Stock' },
    { tenantId, code: 'PRD-005', sku: 'SM-TEA-250', barcode: '6221000000059', name: 'شاي أسود فاخر 250 جم', category: 'مشروبات', warehouse: 'مدينة نصر', stock: 64, minStock: 15, unit: 'علبة', unitCost: 48, salePrice: 65, status: 'In Stock' },
    { tenantId, code: 'PRD-006', sku: 'SM-COFFEE-200', barcode: '6221000000066', name: 'قهوة سريعة التحضير 200 جم', category: 'مشروبات', warehouse: 'التجمع الخامس', stock: 8, minStock: 12, unit: 'برطمان', unitCost: 145, salePrice: 195, status: 'Low Stock' },
    { tenantId, code: 'PRD-007', sku: 'SM-CHEESE-500', barcode: '6221000000073', name: 'جبن أبيض طبيعي 500 جم', category: 'ألبان', warehouse: 'مدينة نصر', stock: 45, minStock: 10, unit: 'علبة', unitCost: 55, salePrice: 74, expiryDate: '2027-02-05', status: 'In Stock' },
    { tenantId, code: 'PRD-008', sku: 'SM-JUICE-1L', barcode: '6221000000080', name: 'عصير برتقال طبيعي 1 لتر', category: 'مشروبات', warehouse: 'مدينة نصر', stock: 0, minStock: 20, unit: 'عبوة', unitCost: 24, salePrice: 34, status: 'Out of Stock' },
    { tenantId, code: 'PRD-009', sku: 'SM-SHAMPOO-400', barcode: '6221000000097', name: 'شامبو عناية متكاملة 400 مل', category: 'مستحضرات تجميل', warehouse: 'التجمع الخامس', stock: 38, minStock: 10, unit: 'عبوة', unitCost: 92, salePrice: 130, status: 'In Stock' },
    { tenantId, code: 'PRD-010', sku: 'SM-DETERG-3K', barcode: '6221000000103', name: 'مسحوق غسيل أوتوماتيك 3 كجم', category: 'منظفات', warehouse: 'مدينة نصر', stock: 52, minStock: 12, unit: 'كيس', unitCost: 135, salePrice: 185, status: 'In Stock' },
    { tenantId, code: 'PRD-011', sku: 'BK-BREAD-BAG', barcode: '2100101005001', name: 'خبز فرنسي طازج (كيس 5 قطع)', category: 'مخبوزات', warehouse: 'مدينة نصر', stock: 75, minStock: 15, unit: 'كيس', unitCost: 12, salePrice: 20, status: 'In Stock' },
    { tenantId, code: 'PRD-012', sku: 'BK-CAKE-1K', barcode: '2100102010008', name: 'تورتة شوكولاتة فاخرة 1 كجم', category: 'مخبوزات', warehouse: 'التجمع الخامس', stock: 9, minStock: 5, unit: 'قطعة', unitCost: 190, salePrice: 310, status: 'In Stock' },
  ]);

  // 8 CRM Customers
  const customers = await Customer.bulkCreate([
    { tenantId, code: 'CUST-001', name: 'فندق الماسة القاهرة', contactPerson: 'أ. هاني رشيد', email: 'purchasing@almasa.com', phone: '01022001101', category: 'VIP', balance: 28500, totalOrders: 18, status: 'Active', lastActivity: monthsAgoDate(0, 20) },
    { tenantId, code: 'CUST-002', name: 'مجموعة مطاعم الباشا', contactPerson: 'م. عمر الشريف', email: 'orders@elbasha.com', phone: '01133002202', category: 'VIP', balance: 41200, totalOrders: 24, status: 'Active', lastActivity: monthsAgoDate(0, 18) },
    { tenantId, code: 'CUST-003', name: 'شركة النيل للضيافة', contactPerson: 'سارة محمود', email: 'sara@nilehosp.com', phone: '01244003303', category: 'Corporate', balance: 12400, totalOrders: 9, status: 'Active', lastActivity: monthsAgoDate(0, 15) },
    { tenantId, code: 'CUST-004', name: 'محمد خالد إبراهيم', contactPerson: 'محمد خالد', email: 'm.khaled@gmail.com', phone: '01055004404', category: 'Online', balance: 0, totalOrders: 6, status: 'Active', lastActivity: monthsAgoDate(0, 12) },
    { tenantId, code: 'CUST-005', name: 'ندى سامي عبدالرحمن', contactPerson: 'ندى سامي', email: 'nada.samy@gmail.com', phone: '01566005505', category: 'Online', balance: 0, totalOrders: 4, status: 'Active', lastActivity: monthsAgoDate(1, 22) },
    { tenantId, code: 'CUST-006', name: 'كافيه روما التجمع', contactPerson: 'طارق فؤاد', email: 'roma@cafe.com', phone: '01077006606', category: 'Corporate', balance: 8900, totalOrders: 11, status: 'Active', lastActivity: monthsAgoDate(1, 10) },
    { tenantId, code: 'CUST-007', name: 'عميل نقدي سريع', contactPerson: 'مبيعات الصالة', email: '', phone: '', category: 'Retail', balance: 0, totalOrders: 94, status: 'Active', lastActivity: monthsAgoDate(0, 25) },
    { tenantId, code: 'CUST-008', name: 'شركة الصفوة للتوريدات', contactPerson: 'وليد حسن', email: 'info@alsafwa.eg', phone: '01288007708', category: 'Corporate', balance: 0, totalOrders: 2, status: 'Pending', lastActivity: monthsAgoDate(2, 14) },
  ]);

  // 18 Sales Orders spread across the last 6 months (for rich Dashboard AreaChart)
  const monthlyTotals = [
    [5, [14200, 11800, 8600]],
    [4, [18900, 15400, 9200]],
    [3, [21500, 16800, 11400]],
    [2, [27400, 19200, 14900]],
    [1, [31200, 24600, 16800]],
    [0, [38500, 28900, 19400]],
  ];

  const salesRows = [];
  let soIdx = 100;
  for (const [mAgo, amounts] of monthlyTotals) {
    amounts.forEach((sub, i) => {
      soIdx += 1;
      const source = i === 0 ? 'sales' : i === 1 ? 'pos' : 'website';
      const prefix = source === 'website' ? 'WEB' : source === 'pos' ? 'POS' : 'SO';
      const customer = customers[(soIdx + i) % 7];
      const taxAmount = Number((sub * 0.14).toFixed(2));
      const totalAmount = Number((sub + taxAmount).toFixed(2));
      salesRows.push({
        tenantId,
        code: `${prefix}-2026-${soIdx}`,
        customerId: customer.id,
        customerName: customer.name,
        orderDate: monthsAgoDate(mAgo, 5 + i * 7),
        itemsCount: 3 + (i * 2),
        itemsJson: [
          { productId: products[0].id, name: products[0].name, qty: 10, price: 42 },
          { productId: products[1].id, name: products[1].name, qty: 5, price: 88 },
        ],
        subtotal: sub,
        taxAmount,
        totalAmount,
        paymentMethod: i === 1 ? 'Cash' : i === 2 ? 'Online Card' : 'Bank Transfer',
        source,
        status: 'Paid',
      });
    });
  }
  await SalesOrder.bulkCreate(salesRows);

  // 6 Purchase Orders
  await PurchaseOrder.bulkCreate([
    { tenantId, code: 'PO-2026-201', supplierName: 'شركة المراعي للألبان', orderDate: monthsAgoDate(2, 8), expectedDate: monthsAgoDate(2, 10), itemsCount: 50, totalAmount: 24500, status: 'Received' },
    { tenantId, code: 'PO-2026-202', supplierName: 'مجموعة صافولا للزيوت', orderDate: monthsAgoDate(1, 12), expectedDate: monthsAgoDate(1, 15), itemsCount: 40, totalAmount: 31200, status: 'Received' },
    { tenantId, code: 'PO-2026-203', supplierName: 'شركة الدلتا للحبوب والسكر', orderDate: monthsAgoDate(1, 20), expectedDate: monthsAgoDate(1, 22), itemsCount: 80, totalAmount: 19800, status: 'Received' },
    { tenantId, code: 'PO-2026-204', supplierName: 'العربية للمنظفات', orderDate: monthsAgoDate(0, 6), expectedDate: monthsAgoDate(0, 9), itemsCount: 35, totalAmount: 16400, status: 'Received' },
    { tenantId, code: 'PO-2026-205', supplierName: 'شركة النيل لمستحضرات التجميل', orderDate: monthsAgoDate(0, 18), expectedDate: monthsAgoDate(0, 24), itemsCount: 22, totalAmount: 11900, status: 'Pending' },
    { tenantId, code: 'PO-2026-206', supplierName: 'مطحن السلام للمخبوزات', orderDate: monthsAgoDate(0, 22), expectedDate: monthsAgoDate(0, 25), itemsCount: 60, totalAmount: 8400, status: 'Pending' },
  ]);

  // 10 Expenses across categories (for BI BarChart)
  await Expense.bulkCreate([
    { tenantId, code: 'EXP-301', title: 'إيجار فرع مدينة نصر', category: 'Rent', vendor: 'مجموعة العقار', expenseDate: monthsAgoDate(0, 1), paymentMethod: 'Bank Transfer', amount: 22000, status: 'Approved' },
    { tenantId, code: 'EXP-302', title: 'إيجار فرع التجمع الخامس', category: 'Rent', vendor: 'شركة القاهرة الجديدة', expenseDate: monthsAgoDate(0, 1), paymentMethod: 'Bank Transfer', amount: 28000, status: 'Approved' },
    { tenantId, code: 'EXP-303', title: 'رواتب العاملين - الشهر الحالي', category: 'Salaries', vendor: 'فريق العمل', expenseDate: monthsAgoDate(0, 2), paymentMethod: 'Bank Transfer', amount: 54500, status: 'Approved' },
    { tenantId, code: 'EXP-304', title: 'فاتورة كهرباء ومبردات', category: 'Utilities', vendor: 'شركة الكهرباء', expenseDate: monthsAgoDate(0, 5), paymentMethod: 'Cash', amount: 9400, status: 'Approved' },
    { tenantId, code: 'EXP-305', title: 'إنترنت وهواتف الفروع', category: 'Utilities', vendor: 'المصرية للاتصالات', expenseDate: monthsAgoDate(0, 7), paymentMethod: 'Card', amount: 2300, status: 'Approved' },
    { tenantId, code: 'EXP-306', title: 'حملة إعلانات المتجر الإلكتروني', category: 'Marketing', vendor: 'Meta Ads', expenseDate: monthsAgoDate(0, 11), paymentMethod: 'Card', amount: 12500, status: 'Approved' },
    { tenantId, code: 'EXP-307', title: 'صيانة ثلاجات العرض', category: 'Maintenance', vendor: 'المركز الفني للتبريد', expenseDate: monthsAgoDate(0, 14), paymentMethod: 'Cash', amount: 4200, status: 'Approved' },
    { tenantId, code: 'EXP-308', title: 'وقود وصيانة سيارات التوصيل', category: 'Logistics', vendor: 'محطة وطنية', expenseDate: monthsAgoDate(0, 16), paymentMethod: 'Cash', amount: 6800, status: 'Approved' },
    { tenantId, code: 'EXP-309', title: 'أكياس وتغليف مطبوعة بالبراند', category: 'Operations', vendor: 'مطابع الأهرام', expenseDate: monthsAgoDate(0, 19), paymentMethod: 'Cash', amount: 5100, status: 'Approved' },
    { tenantId, code: 'EXP-310', title: 'مراجعة ضريبية ومحاسبية', category: 'Operations', vendor: 'مكتب المحاسب القانوني', expenseDate: monthsAgoDate(0, 21), paymentMethod: 'Bank Transfer', amount: 3500, status: 'Pending' },
  ]);

  // 6 Employees
  await Employee.bulkCreate([
    { tenantId, code: 'EMP-101', name: 'أحمد سيد محمود', department: 'الإدارة', role: 'مدير عام', email: DEMO_EMAIL, phone: '01010001001', salary: 18000, joinDate: '2023-05-01', status: 'Active' },
    { tenantId, code: 'EMP-102', name: 'منى عادل حسن', department: 'الإدارة', role: 'مديرة فرع التجمع', email: 'manager.fullstore@astronex.app', phone: '01010001002', salary: 12500, joinDate: '2023-08-15', status: 'Active' },
    { tenantId, code: 'EMP-103', name: 'كريم محمد علي', department: 'المبيعات', role: 'كاشير أول', email: 'cashier.fullstore@astronex.app', phone: '01010001003', salary: 6200, joinDate: '2024-01-10', status: 'Active' },
    { tenantId, code: 'EMP-104', name: 'مصطفى سعيد', department: 'المخازن', role: 'أمين مخزن', email: 'mostafa@astronex.app', phone: '01010001004', salary: 6800, joinDate: '2024-03-01', status: 'Active' },
    { tenantId, code: 'EMP-105', name: 'سعيد فتحي', department: 'التوصيل', role: 'سائق دليفري', email: 'saeed@astronex.app', phone: '01010001005', salary: 5500, joinDate: '2024-04-12', status: 'Active' },
    { tenantId, code: 'EMP-106', name: 'ياسمين طارق', department: 'المبيعات', role: 'مسؤولة المتجر الإلكتروني', email: 'yasmin@astronex.app', phone: '01010001006', salary: 5500, joinDate: '2024-06-01', status: 'On Leave' },
  ]);

  const currentPeriod = now.toISOString().slice(0, 7);
  await PayrollRecord.bulkCreate([
    { tenantId, code: 'PAY-101', empId: 'EMP-101', name: 'أحمد سيد محمود', department: 'الإدارة', period: currentPeriod, basicSalary: 18000, allowances: 2000, deductions: 500, netPay: 19500, status: 'Paid' },
    { tenantId, code: 'PAY-102', empId: 'EMP-102', name: 'منى عادل حسن', department: 'الإدارة', period: currentPeriod, basicSalary: 12500, allowances: 1200, deductions: 200, netPay: 13500, status: 'Paid' },
    { tenantId, code: 'PAY-103', empId: 'EMP-103', name: 'كريم محمد علي', department: 'المبيعات', period: currentPeriod, basicSalary: 6200, allowances: 600, deductions: 100, netPay: 6700, status: 'Paid' },
    { tenantId, code: 'PAY-104', empId: 'EMP-104', name: 'مصطفى سعيد', department: 'المخازن', period: currentPeriod, basicSalary: 6800, allowances: 500, deductions: 0, netPay: 7300, status: 'Pending' },
  ]);

  const today = now.toISOString().slice(0, 10);
  await AttendanceLog.bulkCreate([
    { tenantId, code: 'ATT-101', empId: 'EMP-101', name: 'أحمد سيد محمود', dept: 'الإدارة', shift: 'صباحية (08:00 - 17:00)', logDate: today, checkIn: '07:52 AM', checkOut: '05:08 PM', workHours: '8h 16m', location: 'مدينة نصر', status: 'On Time' },
    { tenantId, code: 'ATT-102', empId: 'EMP-102', name: 'منى عادل حسن', dept: 'الإدارة', shift: 'صباحية (08:00 - 17:00)', logDate: today, checkIn: '08:01 AM', checkOut: '05:00 PM', workHours: '7h 59m', location: 'التجمع الخامس', status: 'On Time' },
    { tenantId, code: 'ATT-103', empId: 'EMP-103', name: 'كريم محمد علي', dept: 'المبيعات', shift: 'صباحية (08:00 - 17:00)', logDate: today, checkIn: '08:29 AM', checkOut: '--:--', workHours: '6h 10m', location: 'مدينة نصر', status: 'Late' },
    { tenantId, code: 'ATT-104', empId: 'EMP-104', name: 'مصطفى سعيد', dept: 'المخازن', shift: 'مخازن (07:00 - 16:00)', logDate: today, checkIn: '06:58 AM', checkOut: '04:05 PM', workHours: '8h 07m', location: 'مدينة نصر', status: 'On Time' },
    { tenantId, code: 'ATT-105', empId: 'EMP-106', name: 'ياسمين طارق', dept: 'المبيعات', shift: 'صباحية (08:00 - 17:00)', logDate: today, checkIn: '--:--', checkOut: '--:--', workHours: '0h', location: 'التجمع الخامس', status: 'Absent' },
  ]);

  await LeaveRequest.bulkCreate([
    { tenantId, code: 'LV-101', empId: 'EMP-106', name: 'ياسمين طارق', department: 'المبيعات', type: 'Annual', startDate: today, endDate: today, days: 3, reason: 'إجازة سنوية', status: 'Approved' },
    { tenantId, code: 'LV-102', empId: 'EMP-103', name: 'كريم محمد علي', department: 'المبيعات', type: 'Sick', startDate: today, endDate: today, days: 1, reason: 'كشف طبي', status: 'Pending' },
    { tenantId, code: 'LV-103', empId: 'EMP-105', name: 'سعيد فتحي', department: 'التوصيل', type: 'Emergency', startDate: today, endDate: today, days: 2, reason: 'ظرف عائلي', status: 'Pending' },
  ]);

  await WorkOrder.bulkCreate([
    { tenantId, code: 'WO-101', productName: 'إنتاج خبز فرنسي طازج (يومي)', productionLine: 'قسم المخبز', targetQty: 150, completedQty: 120, startDate: today, dueDate: today, progress: 80, status: 'In Progress' },
    { tenantId, code: 'WO-102', productName: 'تجهيز تورتة شوكولاتة للطلبات', productionLine: 'قسم الحلويات', targetQty: 20, completedQty: 20, startDate: today, dueDate: today, progress: 100, status: 'Completed' },
    { tenantId, code: 'WO-103', productName: 'تعبئة عروض رمضان التموينية', productionLine: 'خط التغليف', targetQty: 100, completedQty: 40, startDate: today, dueDate: monthsAgoDate(0, 28), progress: 40, status: 'In Progress' },
  ]);

  await Project.bulkCreate([
    { tenantId, code: 'PRJ-101', name: 'إطلاق المتجر الإلكتروني والتطبيق', client: 'مشروع داخلي', manager: 'منى عادل حسن', budget: 85000, spent: 62000, progress: 73, deadline: '2027-02-28', status: 'Active' },
    { tenantId, code: 'PRJ-102', name: 'توسعة قسم المخبز بفرع التجمع', client: 'مشروع داخلي', manager: 'أحمد سيد محمود', budget: 140000, spent: 95000, progress: 68, deadline: '2027-04-15', status: 'Active' },
    { tenantId, code: 'PRJ-103', name: 'ربط الفاتورة الإلكترونية المصرية', client: 'مشروع داخلي', manager: 'أحمد سيد محمود', budget: 25000, spent: 25000, progress: 100, deadline: today, status: 'Completed' },
  ]);

  await Account.bulkCreate([
    { tenantId, code: '1010', name: 'الخزينة الرئيسية - مدينة نصر', type: 'Asset', balance: 68500, status: 'Active' },
    { tenantId, code: '1020', name: 'حساب البنك الأهلي التجاري', type: 'Asset', balance: 412000, status: 'Active' },
    { tenantId, code: '2010', name: 'الموردون والذمم الدائنة', type: 'Liability', balance: 20300, status: 'Active' },
    { tenantId, code: '3010', name: 'رأس المال', type: 'Equity', balance: 350000, status: 'Active' },
    { tenantId, code: '4010', name: 'إيرادات المبيعات والمتجر الإلكتروني', type: 'Revenue', balance: 388284, status: 'Active' },
    { tenantId, code: '5010', name: 'مصروفات التشغيل والرواتب', type: 'Expense', balance: 148300, status: 'Active' },
  ]);

  await JournalEntry.bulkCreate([
    { tenantId, code: 'JE-101', entryDate: today, description: 'إثبات إيرادات مبيعات اليوم (POS + موقع)', debitAccount: 'الخزينة الرئيسية - مدينة نصر', creditAccount: 'إيرادات المبيعات والمتجر الإلكتروني', amount: 28900, status: 'Posted' },
    { tenantId, code: 'JE-102', entryDate: today, description: 'سداد إيجار الفروع', debitAccount: 'مصروفات التشغيل والرواتب', creditAccount: 'حساب البنك الأهلي التجاري', amount: 50000, status: 'Posted' },
    { tenantId, code: 'JE-103', entryDate: today, description: 'تحويل رواتب الموظفين', debitAccount: 'مصروفات التشغيل والرواتب', creditAccount: 'حساب البنك الأهلي التجاري', amount: 54500, status: 'Posted' },
  ]);

  await MaintenanceOrder.bulkCreate([
    { tenantId, code: 'MNT-101', asset: 'ثلاجة العرض الرئيسية رقم 2', type: 'Preventive', technician: 'المركز الفني للتبريد', scheduledDate: today, priority: 'High', cost: 2400, status: 'In Progress' },
    { tenantId, code: 'MNT-102', asset: 'ميزان الباركود الإلكتروني - كاشير 1', type: 'Preventive', technician: 'فني الصيانة', scheduledDate: today, priority: 'Medium', cost: 650, status: 'Scheduled' },
    { tenantId, code: 'MNT-103', asset: 'طابعة إيصالات حرارية 80mm', type: 'Corrective', technician: 'دعم IT', scheduledDate: today, priority: 'Low', cost: 400, status: 'Completed' },
  ]);

  await Vehicle.bulkCreate([
    { tenantId, code: 'VEH-101', plate: 'س ق م 4512', model: 'Toyota Hiace Refrigerated 2025', driver: 'سعيد فتحي', fuelType: 'Diesel', mileage: 18400, status: 'Active' },
    { tenantId, code: 'VEH-102', plate: 'ع ل ن 9821', model: 'Suzuki Carry Van 2024', driver: 'حسن إبراهيم', fuelType: 'Petrol', mileage: 31200, status: 'Active' },
    { tenantId, code: 'VEH-103', plate: 'د هـ ر 3310', model: 'Isuzu Delivery Truck', driver: 'وليد محمد', fuelType: 'Diesel', mileage: 54800, status: 'In Maintenance' },
  ]);

  return {
    alreadySeeded: false,
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    apiKey: DEMO_API_KEY,
    brandName: tenant.brandName,
    counts: {
      products: products.length,
      customers: customers.length,
      salesOrders: salesRows.length,
      purchaseOrders: 6,
      expenses: 10,
      employees: 6,
      payroll: 4,
      attendance: 5,
      leaves: 3,
      workOrders: 3,
      projects: 3,
      accounts: 6,
      journalEntries: 3,
      maintenance: 3,
      fleet: 3,
      branches: 2,
      users: 3,
    },
  };
}

module.exports = { seedFullStore, DEMO_EMAIL, DEMO_PASSWORD, DEMO_API_KEY };
