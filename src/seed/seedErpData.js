const {
  Tenant,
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

async function seedErpDataForTenant(tenant) {
  const existingProducts = await Product.count({ where: { tenantId: tenant.id } });
  if (existingProducts > 0) return false;

  const tenantId = tenant.id;
  const today = new Date().toISOString().slice(0, 10);

  await Customer.bulkCreate([
    { tenantId, code: 'CUST-1001', name: 'شركة الأفق الدولية للتقنية', contactPerson: 'م. طارق العتيبي', email: 'tariq@alofuq.com', phone: '+966 50 123 4567', category: 'VIP', balance: 45200, totalOrders: 14, status: 'Active', lastActivity: today },
    { tenantId, code: 'CUST-1002', name: 'مجموعة الرؤية للاستثمار', contactPerson: 'سارة المنصوري', email: 'sarah@visioninvest.ae', phone: '+971 52 987 6543', category: 'VIP', balance: 128500, totalOrders: 28, status: 'Active', lastActivity: today },
    { tenantId, code: 'CUST-1003', name: 'مؤسسة الدلتا الهندسية', contactPerson: 'خالد عبد الرحمن', email: 'k.abdul@deltacorp.com', phone: '+20 10 332 1199', category: 'Corporate', balance: 18400, totalOrders: 7, status: 'Active', lastActivity: today },
    { tenantId, code: 'CUST-1004', name: 'عميل نقدي سريع', contactPerson: 'مبيعات الفرع', email: '', phone: '', category: 'Retail', balance: 0, totalOrders: 42, status: 'Active', lastActivity: today },
  ]);

  await Product.bulkCreate([
    { tenantId, code: 'SKU-5001', sku: 'ITM-001', barcode: '6221000452108', name: 'جهاز نقطة بيع متكامل', category: 'Hardware', warehouse: 'المستودع الرئيسي', stock: 48, minStock: 10, unit: 'قطعة', unitCost: 850, salePrice: 1250, status: 'In Stock' },
    { tenantId, code: 'SKU-5002', sku: 'ITM-002', barcode: '6221000452115', name: 'طابعة إيصالات حرارية 80mm', category: 'Hardware', warehouse: 'المستودع الرئيسي', stock: 6, minStock: 15, unit: 'قطعة', unitCost: 320, salePrice: 540, status: 'Low Stock' },
    { tenantId, code: 'SKU-5003', sku: 'ITM-003', barcode: '6221000452122', name: 'قارئ باركود لاسلكي 2D', category: 'Accessories', warehouse: 'المستودع الرئيسي', stock: 32, minStock: 8, unit: 'وحدة', unitCost: 180, salePrice: 310, status: 'In Stock' },
    { tenantId, code: 'SKU-5004', sku: 'ITM-004', barcode: '6221000452139', name: 'درج نقود معدني 5 خانات', category: 'Hardware', warehouse: 'فرع المدينة', stock: 19, minStock: 5, unit: 'جهاز', unitCost: 210, salePrice: 360, status: 'In Stock' },
    { tenantId, code: 'SKU-5005', sku: 'ITM-005', barcode: '6221000452146', name: 'رول ورق حراري (كرتونة 50 رول)', category: 'Supplies', warehouse: 'المستودع الرئيسي', stock: 0, minStock: 20, unit: 'كرتونة', unitCost: 90, salePrice: 165, status: 'Out of Stock' },
  ]);

  await SalesOrder.bulkCreate([
    { tenantId, code: 'SO-2025-101', customerName: 'شركة الأفق الدولية للتقنية', orderDate: today, itemsCount: 5, subtotal: 4200, taxAmount: 588, totalAmount: 4788, paymentMethod: 'Card', source: 'sales', status: 'Paid' },
    { tenantId, code: 'SO-2025-102', customerName: 'مجموعة الرؤية للاستثمار', orderDate: today, itemsCount: 12, subtotal: 9800, taxAmount: 1372, totalAmount: 11172, paymentMethod: 'Bank Transfer', source: 'sales', status: 'Paid' },
    { tenantId, code: 'POS-2025-001', customerName: 'عميل نقدي سريع', orderDate: today, itemsCount: 2, subtotal: 850, taxAmount: 119, totalAmount: 969, paymentMethod: 'Cash', source: 'pos', status: 'Paid' },
  ]);

  await PurchaseOrder.bulkCreate([
    { tenantId, code: 'PO-2025-201', supplierName: 'شركة التوريدات الحديثة', orderDate: today, expectedDate: today, itemsCount: 20, totalAmount: 6400, status: 'Received' },
    { tenantId, code: 'PO-2025-202', supplierName: 'مؤسسة التقنية المتقدمة', orderDate: today, expectedDate: today, itemsCount: 10, totalAmount: 3250, status: 'Pending' },
  ]);

  await Expense.bulkCreate([
    { tenantId, code: 'EXP-301', title: 'إيجار الفرع الرئيسي', category: 'Rent', vendor: 'مجموعة العقار', expenseDate: today, paymentMethod: 'Bank Transfer', amount: 4500, status: 'Approved' },
    { tenantId, code: 'EXP-302', title: 'فاتورة كهرباء وإنترنت', category: 'Utilities', vendor: 'شركة الكهرباء', expenseDate: today, paymentMethod: 'Cash', amount: 850, status: 'Approved' },
    { tenantId, code: 'EXP-303', title: 'مصروفات صيانة وتشغيل', category: 'Maintenance', vendor: 'مركز الصيانة', expenseDate: today, paymentMethod: 'Cash', amount: 620, status: 'Pending' },
  ]);

  await WorkOrder.bulkCreate([
    { tenantId, code: 'WO-401', productName: 'مجموعة تجهيز نقطة بيع كاملة', productionLine: 'Line A', targetQty: 25, completedQty: 18, startDate: today, dueDate: today, progress: 72, status: 'In Progress' },
    { tenantId, code: 'WO-402', productName: 'تعبئة وتغليف رولات الورق', productionLine: 'Line B', targetQty: 100, completedQty: 100, startDate: today, dueDate: today, progress: 100, status: 'Completed' },
  ]);

  await Project.bulkCreate([
    { tenantId, code: 'PRJ-501', name: 'تجهيز فروع الربع الأول', client: 'مجموعة الرؤية', manager: 'م. طارق', budget: 45000, spent: 28000, progress: 62, deadline: '2027-03-30', status: 'Active' },
    { tenantId, code: 'PRJ-502', name: 'ترقية نظام المخازن المركزي', client: 'شركة الأفق', manager: 'أحمد سيد', budget: 22000, spent: 19500, progress: 88, deadline: '2027-02-15', status: 'Active' },
  ]);

  await Account.bulkCreate([
    { tenantId, code: '1010', name: 'الخزينة الرئيسية', type: 'Asset', balance: 48500, status: 'Active' },
    { tenantId, code: '1020', name: 'حساب البنك التجاري', type: 'Asset', balance: 162000, status: 'Active' },
    { tenantId, code: '4010', name: 'إيرادات المبيعات', type: 'Revenue', balance: 16929, status: 'Active' },
    { tenantId, code: '5010', name: 'مصروفات التشغيل', type: 'Expense', balance: 5970, status: 'Active' },
  ]);

  await JournalEntry.bulkCreate([
    { tenantId, code: 'JE-601', entryDate: today, description: 'إثبات مبيعات اليوم النقدية', debitAccount: 'الخزينة الرئيسية', creditAccount: 'إيرادات المبيعات', amount: 969, status: 'Posted' },
    { tenantId, code: 'JE-602', entryDate: today, description: 'سداد إيجار الفرع الرئيسي', debitAccount: 'مصروفات التشغيل', creditAccount: 'حساب البنك التجاري', amount: 4500, status: 'Posted' },
  ]);

  await Employee.bulkCreate([
    { tenantId, code: 'EMP-1001', name: 'أحمد سيد محمود', department: 'الإدارة', role: 'مدير عام', email: 'ahmed@astronex.app', phone: '01012345001', salary: 12000, joinDate: '2024-01-15', status: 'Active' },
    { tenantId, code: 'EMP-1002', name: 'منى السبيعي', department: 'الموارد البشرية', role: 'مسؤول HR', email: 'mona@astronex.app', phone: '01012345002', salary: 8500, joinDate: '2024-03-01', status: 'Active' },
    { tenantId, code: 'EMP-1003', name: 'كريم حسن علي', department: 'المبيعات', role: 'كاشير أول', email: 'karim@astronex.app', phone: '01012345003', salary: 5200, joinDate: '2024-06-10', status: 'Active' },
  ]);

  await PayrollRecord.bulkCreate([
    { tenantId, code: 'PAY-701', empId: 'EMP-1001', name: 'أحمد سيد محمود', department: 'الإدارة', period: today.slice(0, 7), basicSalary: 12000, allowances: 1500, deductions: 300, netPay: 13200, status: 'Paid' },
    { tenantId, code: 'PAY-702', empId: 'EMP-1002', name: 'منى السبيعي', department: 'الموارد البشرية', period: today.slice(0, 7), basicSalary: 8500, allowances: 800, deductions: 150, netPay: 9150, status: 'Paid' },
  ]);

  await AttendanceLog.bulkCreate([
    { tenantId, code: 'ATT-801', empId: 'EMP-1001', name: 'أحمد سيد محمود', dept: 'الإدارة', shift: 'الوردية الصباحية (08:00 - 17:00)', logDate: today, checkIn: '07:55 AM', checkOut: '05:05 PM', workHours: '8h 10m', location: 'الفرع الرئيسي', status: 'On Time' },
    { tenantId, code: 'ATT-802', empId: 'EMP-1002', name: 'منى السبيعي', dept: 'الموارد البشرية', shift: 'الوردية الصباحية (08:00 - 17:00)', logDate: today, checkIn: '08:02 AM', checkOut: '05:00 PM', workHours: '7h 58m', location: 'الفرع الرئيسي', status: 'On Time' },
    { tenantId, code: 'ATT-803', empId: 'EMP-1003', name: 'كريم حسن علي', dept: 'المبيعات', shift: 'الوردية الصباحية (08:00 - 17:00)', logDate: today, checkIn: '08:28 AM', checkOut: '--:--', workHours: '6h 30m', location: 'الفرع الرئيسي', status: 'Late' },
  ]);

  await LeaveRequest.bulkCreate([
    { tenantId, code: 'LV-901', empId: 'EMP-1002', name: 'منى السبيعي', department: 'الموارد البشرية', type: 'Annual', startDate: today, endDate: today, days: 2, reason: 'إجازة عائلية', status: 'Approved' },
    { tenantId, code: 'LV-902', empId: 'EMP-1003', name: 'كريم حسن علي', department: 'المبيعات', type: 'Sick', startDate: today, endDate: today, days: 1, reason: 'مراجعة طبية', status: 'Pending' },
  ]);

  await MaintenanceOrder.bulkCreate([
    { tenantId, code: 'MNT-101', asset: 'طابعة الباركود الرئيسية', type: 'Preventive', technician: 'مصطفى علي', scheduledDate: today, priority: 'Medium', cost: 250, status: 'Scheduled' },
    { tenantId, code: 'MNT-102', asset: 'تكييف صالة البيع', type: 'Corrective', technician: 'فني الصيانة', scheduledDate: today, priority: 'High', cost: 900, status: 'In Progress' },
  ]);

  await Vehicle.bulkCreate([
    { tenantId, code: 'VEH-201', plate: 'أ ب ج 1234', model: 'Toyota Hiace 2024', driver: 'سعيد محمد', fuelType: 'Diesel', mileage: 24500, status: 'Active' },
    { tenantId, code: 'VEH-202', plate: 'د هـ و 5678', model: 'Isuzu NPR Delivery', driver: 'وليد حسن', fuelType: 'Diesel', mileage: 41200, status: 'In Maintenance' },
  ]);

  return true;
}

async function seedErpData() {
  const tenants = await Tenant.findAll();
  let seededTenants = 0;
  for (const t of tenants) {
    const didSeed = await seedErpDataForTenant(t);
    if (didSeed) seededTenants += 1;
  }
  return seededTenants;
}

module.exports = { seedErpData, seedErpDataForTenant };
