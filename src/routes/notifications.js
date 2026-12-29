const express = require('express');
const {
  Product,
  LeaveRequest,
  PurchaseOrder,
  Expense,
  MaintenanceOrder,
} = require('../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/notifications
// Generates live, actionable alerts directly from the tenant's MySQL data
router.get('/', async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const tenantId = tenant.id;
    const now = new Date();

    const [products, pendingLeaves, pendingPurchases, pendingExpenses, highMaint] =
      await Promise.all([
        Product.findAll({ where: { tenantId } }),
        LeaveRequest.findAll({ where: { tenantId, status: 'Pending' } }),
        PurchaseOrder.findAll({ where: { tenantId, status: 'Pending' } }),
        Expense.findAll({ where: { tenantId, status: 'Pending' } }),
        MaintenanceOrder.findAll({ where: { tenantId, priority: 'High' } }),
      ]);

    const items = [];

    // 1. Out of stock & Low stock alerts
    products.forEach((p) => {
      const stock = Number(p.stock || 0);
      const minStock = Number(p.minStock || 0);
      if (stock <= 0) {
        items.push({
          id: `oos-${p.id}`,
          severity: 'critical',
          category: 'inventory',
          titleAr: `نفد المخزون: ${p.name}`,
          titleEn: `Out of Stock: ${p.name}`,
          messageAr: `الرصيد الحالي 0 ${p.unit || ''}. يرجى إعادة التوريد فوراً.`,
          messageEn: `Current stock is 0 ${p.unit || ''}. Please restock.`,
          link: '/inventory',
        });
      } else if (stock <= minStock) {
        items.push({
          id: `low-${p.id}`,
          severity: 'warning',
          category: 'inventory',
          titleAr: `مخزون منخفض: ${p.name}`,
          titleEn: `Low Stock: ${p.name}`,
          messageAr: `المتبقي ${stock} ${p.unit || ''} (الحد الأدنى ${minStock}).`,
          messageEn: `${stock} ${p.unit || ''} remaining (min ${minStock}).`,
          link: '/inventory',
        });
      }

      // 2. Expiry alerts (within 30 days)
      if (p.expiryDate) {
        const expTime = new Date(p.expiryDate).getTime();
        const daysLeft = Math.ceil((expTime - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 30) {
          items.push({
            id: `exp-${p.id}`,
            severity: daysLeft <= 7 ? 'critical' : 'warning',
            category: 'expiry',
            titleAr:
              daysLeft <= 0
                ? `منتهي الصلاحية: ${p.name}`
                : `قريب انتهاء الصلاحية: ${p.name}`,
            titleEn:
              daysLeft <= 0 ? `Expired: ${p.name}` : `Expiring Soon: ${p.name}`,
            messageAr:
              daysLeft <= 0
                ? `انتهت الصلاحية بتاريخ ${p.expiryDate}.`
                : `يتبقى ${daysLeft} يوم (تاريخ الانتهاء: ${p.expiryDate}).`,
            messageEn:
              daysLeft <= 0
                ? `Expired on ${p.expiryDate}.`
                : `Expires in ${daysLeft} days (${p.expiryDate}).`,
            link: '/inventory',
          });
        }
      }
    });

    // 3. Pending leave requests
    if (pendingLeaves.length > 0) {
      items.push({
        id: `leaves-pending-${pendingLeaves.length}`,
        severity: 'info',
        category: 'hr',
        titleAr: `${pendingLeaves.length} طلب إجازة بانتظار المراجعة`,
        titleEn: `${pendingLeaves.length} pending leave request(s)`,
        messageAr: 'راجع طلبات الإجازات للموافقة أو الرفض.',
        messageEn: 'Review employee leave requests.',
        link: '/leave',
      });
    }

    // 4. Pending purchase orders
    if (pendingPurchases.length > 0) {
      items.push({
        id: `po-pending-${pendingPurchases.length}`,
        severity: 'info',
        category: 'purchases',
        titleAr: `${pendingPurchases.length} أمر شراء قيد الانتظار`,
        titleEn: `${pendingPurchases.length} pending purchase order(s)`,
        messageAr: 'تابع استلام البضائع من الموردين.',
        messageEn: 'Follow up on incoming supplier deliveries.',
        link: '/purchases',
      });
    }

    // 5. Pending expenses
    if (pendingExpenses.length > 0) {
      items.push({
        id: `exp-pending-${pendingExpenses.length}`,
        severity: 'warning',
        category: 'finance',
        titleAr: `${pendingExpenses.length} مصروف بانتظار الاعتماد`,
        titleEn: `${pendingExpenses.length} expense(s) awaiting approval`,
        messageAr: 'يرجى مراجعة واعتماد المصروفات المعلقة.',
        messageEn: 'Approve or reject pending expenses.',
        link: '/expenses',
      });
    }

    // 6. High-priority maintenance orders not yet completed
    const openHighMaint = highMaint.filter((m) => m.status !== 'Completed');
    if (openHighMaint.length > 0) {
      items.push({
        id: `mnt-high-${openHighMaint.length}`,
        severity: 'critical',
        category: 'maintenance',
        titleAr: `${openHighMaint.length} أمر صيانة بأولوية عالية`,
        titleEn: `${openHighMaint.length} high-priority maintenance order(s)`,
        messageAr: openHighMaint[0].asset,
        messageEn: openHighMaint[0].asset,
        link: '/maintenance',
      });
    }

    // 7. Trial / subscription expiry reminder
    const targetEnd =
      tenant.status === 'active' && tenant.subscriptionEndsAt
        ? tenant.subscriptionEndsAt
        : tenant.trialEndsAt;
    if (targetEnd) {
      const daysToEnd = Math.ceil(
        (new Date(targetEnd).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysToEnd <= 5) {
        items.push({
          id: `sub-expiry-${tenant.status}`,
          severity: daysToEnd <= 2 ? 'critical' : 'warning',
          category: 'billing',
          titleAr:
            tenant.status === 'active'
              ? `اشتراكك ينتهي خلال ${Math.max(0, daysToEnd)} أيام`
              : `الفترة التجريبية تنتهي خلال ${Math.max(0, daysToEnd)} أيام`,
          titleEn:
            tenant.status === 'active'
              ? `Subscription ends in ${Math.max(0, daysToEnd)} day(s)`
              : `Free trial ends in ${Math.max(0, daysToEnd)} day(s)`,
          messageAr: 'اضغط هنا لتجديد الباقة والاستمرار بدون توقف.',
          messageEn: 'Click to renew or upgrade your plan.',
          link: '/billing',
        });
      }
    }

    // 8. Setup Wizard reminder
    if (!tenant.wizardCompleted) {
      items.push({
        id: 'wizard-incomplete',
        severity: 'info',
        category: 'setup',
        titleAr: 'أكمل معالج التجهيز السريع',
        titleEn: 'Complete Setup Wizard',
        messageAr: 'اضبط الضريبة، مقاس الطابعة الحرارية، وأول كاشير.',
        messageEn: 'Configure VAT, thermal printer width, and first cashier.',
        link: '/setup-wizard',
      });
    }

    const rank = { critical: 0, warning: 1, info: 2 };
    items.sort((a, b) => (rank[a.severity] ?? 3) - (rank[b.severity] ?? 3));

    res.json({
      items,
      total: items.length,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
