const express = require('express');
const { Op } = require('sequelize');
const {
  sequelize,
  TenantModule,
  Product,
  SalesOrder,
  PurchaseOrder,
  Customer,
} = require('../models');
const { requireApiKey } = require('../middleware/apiKeyAuth');

const router = express.Router();

function genCode(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
}

// GET /api/v1/store/info
// Returns store metadata, active currency, VAT rules, and enabled industry modules
router.get('/info', requireApiKey(), async (req, res, next) => {
  try {
    const mods = await TenantModule.findAll({
      where: { tenantId: req.tenant.id, enabled: true },
    });
    res.json({
      store: {
        id: req.tenant.code,
        brandName: req.tenant.brandName,
        currency: req.tenant.currency,
        timezone: req.tenant.timezone,
        vatRate: Number(req.tenant.vatRate),
        vatInclusive: Boolean(req.tenant.vatInclusive),
        activeModules: mods.map((m) => m.moduleId),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/store/products
// Pull live products & stock for external storefront
router.get('/products', requireApiKey('products:read'), async (req, res, next) => {
  try {
    const where = { tenantId: req.tenant.id };
    if (req.query.category) where.category = req.query.category;
    if (req.query.search) {
      const q = `%${req.query.search.trim()}%`;
      where[Op.or] = [
        { name: { [Op.like]: q } },
        { sku: { [Op.like]: q } },
        { barcode: { [Op.like]: q } },
      ];
    }

    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    const offset = Math.max(0, Number(req.query.offset) || 0);

    const { rows, count } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      currency: req.tenant.currency,
      total: count,
      limit,
      offset,
      products: rows.map((p) => ({
        id: p.id,
        code: p.code,
        sku: p.sku,
        barcode: p.barcode,
        name: p.name,
        category: p.category,
        price: Number(p.salePrice),
        stock: Number(p.stock),
        unit: p.unit,
        status: p.status,
        expiryDate: p.expiryDate,
        updatedAt: p.updatedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/store/products/:id
router.get('/products/:id', requireApiKey('products:read'), async (req, res, next) => {
  try {
    const product = await Product.findOne({
      where: {
        tenantId: req.tenant.id,
        [Op.or]: [{ id: req.params.id }, { sku: req.params.id }, { barcode: req.params.id }],
      },
    });
    if (!product) return res.status(404).json({ error: 'PRODUCT_NOT_FOUND', message: 'Product not found.' });
    res.json({
      currency: req.tenant.currency,
      product: {
        id: product.id,
        code: product.code,
        sku: product.sku,
        barcode: product.barcode,
        name: product.name,
        category: product.category,
        price: Number(product.salePrice),
        stock: Number(product.stock),
        unit: product.unit,
        status: product.status,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/store/orders
// Create online storefront order + invoice & decrement inventory atomically
router.post('/orders', requireApiKey('orders:write'), async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { customer = {}, items = [], paymentMethod = 'Online Card' } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'EMPTY_ITEMS', message: 'Order items array is required.' });
    }

    // Link or create customer
    let customerRecord = null;
    if (customer.email || customer.phone || customer.name) {
      if (customer.email) {
        customerRecord = await Customer.findOne({
          where: { tenantId: req.tenant.id, email: customer.email.trim().toLowerCase() },
          transaction,
        });
      }
      if (!customerRecord && customer.name) {
        customerRecord = await Customer.create(
          {
            tenantId: req.tenant.id,
            code: genCode('CUST'),
            name: customer.name.trim(),
            contactPerson: customer.name.trim(),
            email: customer.email ? customer.email.trim().toLowerCase() : null,
            phone: customer.phone || null,
            category: 'Online',
            balance: 0,
            totalOrders: 1,
            status: 'Active',
            lastActivity: new Date().toISOString().slice(0, 10),
          },
          { transaction }
        );
      } else if (customerRecord) {
        await customerRecord.update(
          {
            totalOrders: Number(customerRecord.totalOrders || 0) + 1,
            lastActivity: new Date().toISOString().slice(0, 10),
          },
          { transaction }
        );
      }
    }

    const vatRate = Number(req.tenant.vatRate || 0);
    const vatInclusive = Boolean(req.tenant.vatInclusive);
    let subtotal = 0;
    const normalizedItems = [];

    for (const line of items) {
      const qty = Math.max(1, Number(line.qty || 1));
      let product = null;

      if (line.productId || line.sku) {
        product = await Product.findOne({
          where: {
            tenantId: req.tenant.id,
            ...(line.productId ? { id: line.productId } : { sku: line.sku }),
          },
          transaction,
        });
      }

      const unitPrice = product ? Number(product.salePrice) : Number(line.price || 0);
      subtotal += unitPrice * qty;

      if (product) {
        const nextStock = Math.max(0, Number(product.stock) - qty);
        const nextStatus =
          nextStock <= 0 ? 'Out of Stock' : nextStock <= Number(product.minStock) ? 'Low Stock' : 'In Stock';
        await product.update({ stock: nextStock, status: nextStatus }, { transaction });
      }

      normalizedItems.push({
        productId: product ? product.id : line.productId || null,
        sku: product ? product.sku : line.sku || null,
        name: product ? product.name : line.name || 'Item',
        qty,
        unitPrice,
        lineTotal: Number((unitPrice * qty).toFixed(2)),
      });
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
        code: genCode('WEB'),
        customerId: customerRecord ? customerRecord.id : null,
        customerName: customerRecord ? customerRecord.name : customer.name || 'Online Customer',
        orderDate: new Date().toISOString().slice(0, 10),
        itemsCount: normalizedItems.reduce((s, i) => s + i.qty, 0),
        itemsJson: normalizedItems,
        subtotal: Number(subtotal.toFixed(2)),
        taxAmount,
        totalAmount,
        paymentMethod,
        source: 'website',
        status: 'Paid',
      },
      { transaction }
    );

    await transaction.commit();
    res.status(201).json({
      currency: req.tenant.currency,
      invoice: {
        id: order.id,
        invoiceNumber: order.code,
        customerName: order.customerName,
        orderDate: order.orderDate,
        subtotal: Number(order.subtotal),
        taxAmount: Number(order.taxAmount),
        totalAmount: Number(order.totalAmount),
        paymentMethod: order.paymentMethod,
        status: order.status,
        items: normalizedItems,
      },
    });
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
});

// GET /api/v1/store/orders
router.get('/orders', requireApiKey('orders:read'), async (req, res, next) => {
  try {
    const where = { tenantId: req.tenant.id };
    if (req.query.source) where.source = req.query.source;
    const orders = await SalesOrder.findAll({ where, order: [['createdAt', 'DESC']], limit: 100 });
    res.json({ currency: req.tenant.currency, orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/store/invoices
router.get('/invoices', requireApiKey('invoices:read'), async (req, res, next) => {
  try {
    const invoices = await SalesOrder.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
      limit: 100,
    });
    res.json({ currency: req.tenant.currency, invoices });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/store/invoices/:idOrCode
router.get('/invoices/:idOrCode', requireApiKey('invoices:read'), async (req, res, next) => {
  try {
    const invoice = await SalesOrder.findOne({
      where: {
        tenantId: req.tenant.id,
        [Op.or]: [{ id: req.params.idOrCode }, { code: req.params.idOrCode }],
      },
    });
    if (!invoice) return res.status(404).json({ error: 'INVOICE_NOT_FOUND', message: 'Invoice not found.' });
    res.json({ currency: req.tenant.currency, invoice });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/store/purchases
router.get('/purchases', requireApiKey('purchases:read'), async (req, res, next) => {
  try {
    const purchases = await PurchaseOrder.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
      limit: 100,
    });
    res.json({ currency: req.tenant.currency, purchases });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/store/customers
router.get('/customers', requireApiKey('customers:read'), async (req, res, next) => {
  try {
    const customers = await Customer.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
      limit: 100,
    });
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/store/customers
router.post('/customers', requireApiKey('customers:write'), async (req, res, next) => {
  try {
    const { name, email, phone, contactPerson } = req.body || {};
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'INVALID_NAME', message: 'Customer name is required.' });
    }
    const customer = await Customer.create({
      tenantId: req.tenant.id,
      code: genCode('CUST'),
      name: name.trim(),
      contactPerson: contactPerson || name.trim(),
      email: email ? email.trim().toLowerCase() : null,
      phone: phone || null,
      category: 'Online',
      balance: 0,
      totalOrders: 0,
      status: 'Active',
      lastActivity: new Date().toISOString().slice(0, 10),
    });
    res.status(201).json({ customer });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
