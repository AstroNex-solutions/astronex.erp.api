const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const tenantIdField = {
  type: DataTypes.UUID,
  allowNull: false,
  field: 'tenant_id',
};

const codeField = (len = 40) => ({
  type: DataTypes.STRING(len),
  allowNull: false,
});

// 1. CRM Customers
const Customer = sequelize.define(
  'Customer',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    name: { type: DataTypes.STRING(180), allowNull: false },
    contactPerson: { type: DataTypes.STRING(140), allowNull: true, field: 'contact_person' },
    email: { type: DataTypes.STRING(160), allowNull: true },
    phone: { type: DataTypes.STRING(40), allowNull: true },
    category: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'Corporate' },
    balance: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    totalOrders: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'total_orders' },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
    lastActivity: { type: DataTypes.STRING(30), allowNull: true, field: 'last_activity' },
  },
  { tableName: 'customers' }
);

// 2. Inventory Products
const Product = sequelize.define(
  'Product',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    sku: { type: DataTypes.STRING(60), allowNull: true },
    barcode: { type: DataTypes.STRING(64), allowNull: true },
    name: { type: DataTypes.STRING(180), allowNull: false },
    category: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'General' },
    warehouse: { type: DataTypes.STRING(120), allowNull: true },
    stock: { type: DataTypes.DECIMAL(14, 3), allowNull: false, defaultValue: 0 },
    minStock: { type: DataTypes.DECIMAL(14, 3), allowNull: false, defaultValue: 5, field: 'min_stock' },
    unit: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'pcs' },
    unitCost: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: 'unit_cost' },
    salePrice: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: 'sale_price' },
    expiryDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'expiry_date' },
    imageUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'image_url' },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'In Stock' },
  },
  { tableName: 'products' }
);

// 3. Sales Orders / Invoices (also created by POS checkout)
const SalesOrder = sequelize.define(
  'SalesOrder',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    customerId: { type: DataTypes.UUID, allowNull: true, field: 'customer_id' },
    customerName: { type: DataTypes.STRING(180), allowNull: false, field: 'customer_name' },
    orderDate: { type: DataTypes.STRING(30), allowNull: false, field: 'order_date' },
    itemsCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'items_count' },
    itemsJson: { type: DataTypes.JSON, allowNull: false, defaultValue: [], field: 'items_json' },
    subtotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    taxAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: 'tax_amount' },
    totalAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: 'total_amount' },
    paymentMethod: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'Cash', field: 'payment_method' },
    source: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'sales' },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Paid' },
  },
  { tableName: 'sales_orders' }
);

// 4. Purchase Orders
const PurchaseOrder = sequelize.define(
  'PurchaseOrder',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    supplierName: { type: DataTypes.STRING(180), allowNull: false, field: 'supplier_name' },
    orderDate: { type: DataTypes.STRING(30), allowNull: false, field: 'order_date' },
    expectedDate: { type: DataTypes.STRING(30), allowNull: true, field: 'expected_date' },
    itemsCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'items_count' },
    totalAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: 'total_amount' },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Pending' },
  },
  { tableName: 'purchase_orders' }
);

// 5. Expenses
const Expense = sequelize.define(
  'Expense',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    title: { type: DataTypes.STRING(180), allowNull: false },
    category: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Operations' },
    vendor: { type: DataTypes.STRING(140), allowNull: true },
    expenseDate: { type: DataTypes.STRING(30), allowNull: false, field: 'expense_date' },
    paymentMethod: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'Cash', field: 'payment_method' },
    amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Approved' },
  },
  { tableName: 'expenses' }
);

// 6. Manufacturing Work Orders
const WorkOrder = sequelize.define(
  'WorkOrder',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    productName: { type: DataTypes.STRING(180), allowNull: false, field: 'product_name' },
    productionLine: { type: DataTypes.STRING(100), allowNull: true, field: 'production_line' },
    targetQty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'target_qty' },
    completedQty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'completed_qty' },
    startDate: { type: DataTypes.STRING(30), allowNull: true, field: 'start_date' },
    dueDate: { type: DataTypes.STRING(30), allowNull: true, field: 'due_date' },
    progress: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'In Progress' },
  },
  { tableName: 'work_orders' }
);

// 7. Projects
const Project = sequelize.define(
  'Project',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    name: { type: DataTypes.STRING(180), allowNull: false },
    client: { type: DataTypes.STRING(160), allowNull: true },
    manager: { type: DataTypes.STRING(120), allowNull: true },
    budget: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    spent: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    progress: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    deadline: { type: DataTypes.STRING(30), allowNull: true },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
  },
  { tableName: 'projects' }
);

// 8. Accounting - Chart of Accounts
const Account = sequelize.define(
  'Account',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    name: { type: DataTypes.STRING(160), allowNull: false },
    type: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'Asset' },
    balance: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
  },
  { tableName: 'accounts' }
);

// 9. Accounting - Journal Entries
const JournalEntry = sequelize.define(
  'JournalEntry',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    entryDate: { type: DataTypes.STRING(30), allowNull: false, field: 'entry_date' },
    description: { type: DataTypes.STRING(255), allowNull: false },
    debitAccount: { type: DataTypes.STRING(120), allowNull: false, field: 'debit_account' },
    creditAccount: { type: DataTypes.STRING(120), allowNull: false, field: 'credit_account' },
    amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Posted' },
  },
  { tableName: 'journal_entries' }
);

// 10. HR - Employees
const Employee = sequelize.define(
  'Employee',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    name: { type: DataTypes.STRING(150), allowNull: false },
    department: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Operations' },
    role: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Staff' },
    email: { type: DataTypes.STRING(160), allowNull: true },
    phone: { type: DataTypes.STRING(40), allowNull: true },
    salary: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    joinDate: { type: DataTypes.STRING(30), allowNull: true, field: 'join_date' },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
  },
  { tableName: 'employees' }
);

// 11. HR - Payroll Records
const PayrollRecord = sequelize.define(
  'PayrollRecord',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    empId: { type: DataTypes.STRING(40), allowNull: true, field: 'emp_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    department: { type: DataTypes.STRING(100), allowNull: true },
    period: { type: DataTypes.STRING(40), allowNull: false },
    basicSalary: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: 'basic_salary' },
    allowances: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    deductions: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    netPay: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: 'net_pay' },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Paid' },
  },
  { tableName: 'payroll_records' }
);

// 12. HR - Attendance Logs
const AttendanceLog = sequelize.define(
  'AttendanceLog',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    empId: { type: DataTypes.STRING(40), allowNull: true, field: 'emp_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    dept: { type: DataTypes.STRING(100), allowNull: true },
    shift: { type: DataTypes.STRING(120), allowNull: true },
    logDate: { type: DataTypes.STRING(30), allowNull: false, field: 'log_date' },
    checkIn: { type: DataTypes.STRING(30), allowNull: true, field: 'check_in' },
    checkOut: { type: DataTypes.STRING(30), allowNull: true, field: 'check_out' },
    workHours: { type: DataTypes.STRING(40), allowNull: true, field: 'work_hours' },
    location: { type: DataTypes.STRING(120), allowNull: true },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'On Time' },
  },
  { tableName: 'attendance_logs' }
);

// 13. HR - Leave Requests
const LeaveRequest = sequelize.define(
  'LeaveRequest',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    empId: { type: DataTypes.STRING(40), allowNull: true, field: 'emp_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    department: { type: DataTypes.STRING(100), allowNull: true },
    type: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Annual' },
    startDate: { type: DataTypes.STRING(30), allowNull: false, field: 'start_date' },
    endDate: { type: DataTypes.STRING(30), allowNull: false, field: 'end_date' },
    days: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    reason: { type: DataTypes.STRING(255), allowNull: true },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Pending' },
  },
  { tableName: 'leave_requests' }
);

// 14. Logistics - Maintenance Orders
const MaintenanceOrder = sequelize.define(
  'MaintenanceOrder',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    asset: { type: DataTypes.STRING(180), allowNull: false },
    type: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Preventive' },
    technician: { type: DataTypes.STRING(120), allowNull: true },
    scheduledDate: { type: DataTypes.STRING(30), allowNull: true, field: 'scheduled_date' },
    priority: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Medium' },
    cost: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Scheduled' },
  },
  { tableName: 'maintenance_orders' }
);

// 15. Logistics - Fleet Vehicles
const Vehicle = sequelize.define(
  'Vehicle',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: tenantIdField,
    code: codeField(),
    plate: { type: DataTypes.STRING(40), allowNull: false },
    model: { type: DataTypes.STRING(140), allowNull: false },
    driver: { type: DataTypes.STRING(120), allowNull: true },
    fuelType: { type: DataTypes.STRING(40), allowNull: true, field: 'fuel_type' },
    mileage: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
  },
  { tableName: 'vehicles' }
);

module.exports = {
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
};
