const express = require('express');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const {
  sequelize,
  User,
  Branch,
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
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Every ERP operation is strictly authenticated & tenant-scoped
router.use(requireAuth);

function generateCode(prefix) {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}${num}`;
}

function createTenantCrudRouter(Model, { prefix, searchFields = [] }) {
  const sub = express.Router();

  // GET list
  sub.get('/', async (req, res, next) => {
    try {
      const where = { tenantId: req.tenant.id };
      if (req.query.status && req.query.status !== 'all') {
        where.status = req.query.status;
      }
      if (req.query.search && searchFields.length) {
        const q = `%${req.query.search.trim()}%`;
        where[Op.or] = searchFields.map((field) => ({ [field]: { [Op.like]: q } }));
      }

      const items = await Model.findAll({
        where,
        order: [['createdAt', 'DESC']],
      });
      res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  // GET single
  sub.get('/:id', async (req, res, next) => {
    try {
      const item = await Model.findOne({
        where: { id: req.params.id, tenantId: req.tenant.id },
      });
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  // POST create
  sub.post('/', async (req, res, next) => {
    try {
      const payload = { ...req.body };
      delete payload.id;
      delete payload.tenantId;
      if (!payload.code) {
        payload.code = generateCode(prefix);
      }
      const item = await Model.create({
        ...payload,
        tenantId: req.tenant.id,
      });
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  });

  // PUT update
  sub.put('/:id', async (req, res, next) => {
    try {
      const item = await Model.findOne({
        where: { id: req.params.id, tenantId: req.tenant.id },
      });
      if (!item) return res.status(404).json({ message: 'Record not found' });
      const payload = { ...req.body };
      delete payload.id;
      delete payload.tenantId;
      await item.update(payload);
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  // DELETE remove
  sub.delete('/:id', async (req, res, next) => {
    try {
      const deleted = await Model.destroy({
        where: { id: req.params.id, tenantId: req.tenant.id },
      });
      if (!deleted) return res.status(404).json({ message: 'Record not found' });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  return sub;
}

// Mount CRUD routers for all ERP modules
router.use('/customers', createTenantCrudRouter(Customer, { prefix: 'CUST', searchFields: ['name', 'code', 'email', 'phone'] }));
router.use('/products', createTenantCrudRouter(Product, { prefix: 'SKU', searchFields: ['name', 'sku', 'barcode', 'code', 'category'] }));
router.use('/sales', createTenantCrudRouter(SalesOrder, { prefix: 'SO', searchFields: ['code', 'customerName'] }));
router.use('/purchases', createTenantCrudRouter(PurchaseOrder, { prefix: 'PO', searchFields: ['code', 'supplierName'] }));
router.use('/expenses', createTenantCrudRouter(Expense, { prefix: 'EXP', searchFields: ['code', 'title', 'vendor', 'category'] }));
router.use('/manufacturing', createTenantCrudRouter(WorkOrder, { prefix: 'WO', searchFields: ['code', 'productName'] }));
router.use('/projects', createTenantCrudRouter(Project, { prefix: 'PRJ', searchFields: ['code', 'name', 'client'] }));
router.use('/accounts', createTenantCrudRouter(Account, { prefix: 'ACC', searchFields: ['code', 'name', 'type'] }));
router.use('/journal-entries', createTenantCrudRouter(JournalEntry, { prefix: 'JE', searchFields: ['code', 'description'] }));
router.use('/employees', createTenantCrudRouter(Employee, { prefix: 'EMP', searchFields: ['code', 'name', 'department', 'email'] }));
router.use('/payroll', createTenantCrudRouter(PayrollRecord, { prefix: 'PAY', searchFields: ['code', 'name', 'period'] }));
router.use('/attendance', createTenantCrudRouter(AttendanceLog, { prefix: 'ATT', searchFields: ['code', 'name', 'empId', 'dept'] }));
router.use('/leaves', createTenantCrudRouter(LeaveRequest, { prefix: 'LV', searchFields: ['code', 'name', 'type'] }));
router.use('/maintenance', createTenantCrudRouter(MaintenanceOrder, { prefix: 'MNT', searchFields: ['code', 'asset', 'technician'] }));
router.use('/fleet', createTenantCrudRouter(Vehicle, { prefix: 'VEH', searchFields: ['code', 'plate', 'model', 'driver'] }));

// Atomic POS Checkout: creates SalesOrder + decrements Product stock
router.post('/pos/checkout', async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { items = [], paymentMethod = 'Cash', customerName = 'Walk-in Customer' } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    const vatRate = Number(req.tenant.vatRate || 0);
    const vatInclusive = Boolean(req.tenant.vatInclusive);
    let subtotal = 0;

    for (const line of items) {
      const qty = Number(line.qty || 1);
      const price = Number(line.price || 0);
      subtotal += qty * price;

      if (line.productId) {
        const product = await Product.findOne({
          where: { id: line.productId, tenantId: req.tenant.id },
          transaction,
        });
        if (product) {
          const nextStock = Math.max(0, Number(product.stock) - qty);
          const nextStatus =
            nextStock <= 0
              ? 'Out of Stock'
              : nextStock <= Number(product.minStock)
              ? 'Low Stock'
              : 'In Stock';
          await product.update({ stock: nextStock, status: nextStatus }, { transaction });
        }
      }
    }

    const taxAmount = vatInclusive
      ? Number((subtotal - subtotal / (1 + vatRate / 100)).toFixed(2))
      : Number(((subtotal * vatRate) / 100).toFixed(2));
    const totalAmount = vatInclusive
      ? Number(subtotal.toFixed(2))
      : Number((subtotal + taxAmount).toFixed(2));

    const order = await SalesOrder.create(
      {
        tenantId: req.tenant.id,
        code: generateCode('POS'),
        customerName,
        orderDate: new Date().toISOString().slice(0, 10),
        itemsCount: items.reduce((s, i) => s + Number(i.qty || 1), 0),
        itemsJson: items,
        subtotal: Number(subtotal.toFixed(2)),
        taxAmount,
        totalAmount,
        paymentMethod,
        source: 'pos',
        status: 'Paid',
      },
      { transaction }
    );

    await transaction.commit();
    res.status(201).json({ order });
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
});

// Live Dashboard KPIs, Revenue Series & Recent Activity
router.get('/dashboard', async (req, res, next) => {
  try {
    const tenantId = req.tenant.id;
    const monthsCount = req.query.range === '12m' ? 12 : 6;
    const [salesOrders, purchaseOrders, expenses, customers, products] = await Promise.all([
      SalesOrder.findAll({ where: { tenantId }, order: [['createdAt', 'DESC']] }),
      PurchaseOrder.findAll({ where: { tenantId }, order: [['createdAt', 'DESC']] }),
      Expense.findAll({ where: { tenantId }, order: [['createdAt', 'DESC']] }),
      Customer.findAll({ where: { tenantId }, order: [['createdAt', 'DESC']] }),
      Product.findAll({ where: { tenantId } }),
    ]);

    const totalRevenue = salesOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const totalPurchases = purchaseOrders.reduce((s, p) => s + Number(p.totalAmount || 0), 0);
    const netProfit = totalRevenue - totalExpenses;
    const lowStockCount = products.filter((p) => Number(p.stock) <= Number(p.minStock)).length;

    // Build real monthly revenue series from sales_orders
    const now = new Date();
    const bucketKeys = [];
    const bucketMap = {};
    for (let i = monthsCount - 1; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      bucketKeys.push(key);
      bucketMap[key] = 0;
    }

    salesOrders.forEach((o) => {
      const key = String(o.orderDate || o.createdAt?.toISOString?.() || '').slice(0, 7);
      if (bucketMap[key] !== undefined) {
        bucketMap[key] += Number(o.totalAmount || 0);
      }
    });

    const revenueSeries = bucketKeys.map((key) => ({
      month: key,
      revenue: Number(bucketMap[key].toFixed(2)),
    }));

    const recentActivities = [
      ...salesOrders.slice(0, 4).map((o) => ({
        id: `so-${o.id}`,
        type: 'order',
        code: o.code,
        title: o.customerName,
        amount: Number(o.totalAmount),
        date: o.orderDate,
        createdAt: o.createdAt,
      })),
      ...purchaseOrders.slice(0, 3).map((p) => ({
        id: `po-${p.id}`,
        type: 'purchase',
        code: p.code,
        title: p.supplierName,
        amount: Number(p.totalAmount),
        date: p.orderDate,
        createdAt: p.createdAt,
      })),
      ...expenses.slice(0, 3).map((e) => ({
        id: `exp-${e.id}`,
        type: 'expense',
        code: e.code,
        title: e.title,
        amount: Number(e.amount),
        date: e.expenseDate,
        createdAt: e.createdAt,
      })),
      ...customers.slice(0, 2).map((c) => ({
        id: `cust-${c.id}`,
        type: 'customer',
        code: c.code,
        title: c.name,
        amount: Number(c.balance || 0),
        date: c.lastActivity || '',
        createdAt: c.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);

    res.json({
      kpis: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders: salesOrders.length,
        totalExpenses: Number(totalExpenses.toFixed(2)),
        totalPurchases: Number(totalPurchases.toFixed(2)),
        netProfit: Number(netProfit.toFixed(2)),
        customersCount: customers.length,
        productsCount: products.length,
        lowStockCount,
      },
      revenueSeries,
      recentActivities,
    });
  } catch (err) {
    next(err);
  }
});

// Reports & BI Summary
router.get('/reports/summary', async (req, res, next) => {
  try {
    const tenantId = req.tenant.id;
    const [sales, purchases, expenses, employees, projects, products] = await Promise.all([
      SalesOrder.findAll({ where: { tenantId } }),
      PurchaseOrder.findAll({ where: { tenantId } }),
      Expense.findAll({ where: { tenantId } }),
      Employee.findAll({ where: { tenantId } }),
      Project.findAll({ where: { tenantId } }),
      Product.findAll({ where: { tenantId } }),
    ]);

    const revenue = sales.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
    const purchaseTotal = purchases.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
    const expenseTotal = expenses.reduce((s, x) => s + Number(x.amount || 0), 0);
    const inventoryValue = products.reduce((s, x) => s + Number(x.stock || 0) * Number(x.unitCost || 0), 0);

    res.json({
      revenue: Number(revenue.toFixed(2)),
      purchases: Number(purchaseTotal.toFixed(2)),
      expenses: Number(expenseTotal.toFixed(2)),
      netProfit: Number((revenue - expenseTotal).toFixed(2)),
      inventoryValue: Number(inventoryValue.toFixed(2)),
      counts: {
        sales: sales.length,
        purchases: purchases.length,
        expenses: expenses.length,
        employees: employees.length,
        projects: projects.length,
        products: products.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/bi/analytics', async (req, res, next) => {
  try {
    const tenantId = req.tenant.id;
    const [sales, expenses, products] = await Promise.all([
      SalesOrder.findAll({ where: { tenantId } }),
      Expense.findAll({ where: { tenantId } }),
      Product.findAll({ where: { tenantId } }),
    ]);

    const totalRevenue = sales.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
    const totalExpenses = expenses.reduce((s, x) => s + Number(x.amount || 0), 0);
    const lowStockCount = products.filter((p) => Number(p.stock) <= Number(p.minStock)).length;

    const categoryMap = {};
    expenses.forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + Number(e.amount || 0);
    });

    res.json({
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalExpenses: Number(totalExpenses.toFixed(2)),
      marginPercent: totalRevenue > 0 ? Number((((totalRevenue - totalExpenses) / totalRevenue) * 100).toFixed(1)) : 0,
      lowStockCount,
      expenseBreakdown: Object.entries(categoryMap).map(([name, value]) => ({ name, value })),
    });
  } catch (err) {
    next(err);
  }
});

// Tenant Users CRUD (with Branch assignment)
router.get('/users', async (req, res, next) => {
  try {
    const items = await User.findAll({
      where: { tenantId: req.tenant.id },
      attributes: { exclude: ['passwordHash'] },
      include: [{ model: Branch, as: 'branch', attributes: ['id', 'name', 'city'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/users', async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      password = 'Password@123',
      role = 'cashier',
      countryCode = '+20',
      branchId = null,
    } = req.body || {};
    if (!fullName || !email) {
      return res.status(400).json({ message: 'Full name and email are required.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      tenantId: req.tenant.id,
      branchId: branchId || null,
      fullName,
      email: email.trim().toLowerCase(),
      phone: phone || '',
      countryCode,
      passwordHash,
      role,
      acceptedTerms: true,
      isActive: true,
    });
    const safe = user.toJSON();
    delete safe.passwordHash;
    res.status(201).json({ item: safe });
  } catch (err) {
    next(err);
  }
});

router.put('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findOne({
      where: { id: req.params.id, tenantId: req.tenant.id },
    });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const { fullName, phone, role, branchId, isActive } = req.body || {};
    await user.update({
      ...(fullName !== undefined ? { fullName: fullName.trim() } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(role !== undefined ? { role } : {}),
      ...(branchId !== undefined ? { branchId: branchId || null } : {}),
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
    });
    const safe = user.toJSON();
    delete safe.passwordHash;
    res.json({ item: safe });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete the currently signed-in user.' });
    }
    await User.destroy({ where: { id: req.params.id, tenantId: req.tenant.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
