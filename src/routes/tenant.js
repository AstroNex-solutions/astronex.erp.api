const express = require('express');
const {
  sequelize,
  TenantModule,
  BusinessActivity,
  StaffMember,
} = require('../models');
const { requireAuth } = require('../middleware/auth');
const { serializeTenantResponse } = require('../utils/serializeTenant');

const router = express.Router();

// All tenant routes require JWT
router.use(requireAuth);

// GET /api/tenant/profile
router.get('/profile', async (req, res, next) => {
  try {
    const serialized = await serializeTenantResponse(req.tenant, req.user);
    res.json({ tenant: serialized });
  } catch (err) {
    next(err);
  }
});

// PUT /api/tenant/wizard
router.put('/wizard', async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const {
      completed,
      dismissed,
      vatRate,
      vatInclusive,
      printerWidth,
      receiptFooter,
      firstStaff,
      openingCashBalance,
      importedProductsCount,
      importedFileName,
    } = req.body || {};

    const updates = {};
    if (typeof completed === 'boolean') updates.wizardCompleted = completed;
    if (typeof dismissed === 'boolean') updates.wizardDismissed = dismissed;
    if (vatRate !== undefined) updates.vatRate = Number(vatRate) || 0;
    if (typeof vatInclusive === 'boolean') updates.vatInclusive = vatInclusive;
    if (printerWidth === '80mm' || printerWidth === '72mm') updates.printerWidth = printerWidth;
    if (typeof receiptFooter === 'string') updates.receiptFooter = receiptFooter;
    if (openingCashBalance !== undefined) updates.openingCashBalance = Number(openingCashBalance) || 0;
    if (importedProductsCount !== undefined) updates.importedProductsCount = Number(importedProductsCount) || 0;
    if (typeof importedFileName === 'string') updates.importedFileName = importedFileName;

    await req.tenant.update(updates, { transaction });

    if (firstStaff && firstStaff.name && firstStaff.name.trim()) {
      const existingStaff = await StaffMember.findOne({
        where: { tenantId: req.tenant.id },
        order: [['createdAt', 'ASC']],
        transaction,
      });

      const staffPayload = {
        tenantId: req.tenant.id,
        name: firstStaff.name.trim(),
        phone: firstStaff.phone || null,
        role: firstStaff.role || 'cashier',
        permissionsJson: Array.isArray(firstStaff.permissions) ? firstStaff.permissions : [],
      };

      if (existingStaff) {
        await existingStaff.update(staffPayload, { transaction });
      } else {
        await StaffMember.create(staffPayload, { transaction });
      }
    }

    await transaction.commit();
    const serialized = await serializeTenantResponse(req.tenant, req.user);
    res.json({ tenant: serialized });
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
});

// PUT /api/tenant/activity
router.put('/activity', async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { primaryActivityId, secondaryActivityIds = [] } = req.body || {};
    const primaryAct = await BusinessActivity.findByPk(primaryActivityId, { transaction });
    if (!primaryAct) {
      await transaction.rollback();
      return res.status(400).json({ message: 'النشاط التجاري غير صحيح.' });
    }

    const secondaryActs = Array.isArray(secondaryActivityIds) && secondaryActivityIds.length
      ? await BusinessActivity.findAll({ where: { id: secondaryActivityIds }, transaction })
      : [];

    const moduleIdSet = new Set([primaryAct.moduleId, ...secondaryActs.map((a) => a.moduleId)]);

    await req.tenant.update(
      {
        primaryActivityId: primaryAct.id,
        secondaryActivityIds: secondaryActs.map((a) => a.id),
      },
      { transaction }
    );

    await TenantModule.destroy({ where: { tenantId: req.tenant.id }, transaction });
    await TenantModule.bulkCreate(
      Array.from(moduleIdSet).map((moduleId) => ({
        tenantId: req.tenant.id,
        moduleId,
        isPrimary: moduleId === primaryAct.moduleId,
        enabled: true,
      })),
      { transaction }
    );

    await transaction.commit();
    const serialized = await serializeTenantResponse(req.tenant, req.user);
    res.json({ tenant: serialized });
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
});

// PUT /api/tenant/settings (currency, timezone, brandName, countryCode, eInvoicing, cloudStorage)
router.put('/settings', async (req, res, next) => {
  try {
    const allowedCurrencies = ['SAR', 'EGP', 'JOD', 'AED', 'OMR', 'BHD', 'QAR', 'KWD', 'USD', 'EUR'];
    const { currency, timezone, brandName, countryCode, eInvoicing, logoDataUrl, cloudStorage } = req.body || {};
    const updates = {};

    if (currency) {
      if (!allowedCurrencies.includes(currency)) {
        return res.status(400).json({ message: 'Unsupported currency code.' });
      }
      updates.currency = currency;
    }
    if (timezone) updates.timezone = timezone;
    if (countryCode) updates.countryCode = String(countryCode).toUpperCase().slice(0, 4);
    if (eInvoicing !== undefined) updates.eInvoicingJson = eInvoicing || null;
    if (brandName && brandName.trim()) updates.brandName = brandName.trim();
    if (logoDataUrl !== undefined) updates.logoDataUrl = logoDataUrl || null;
    if (cloudStorage !== undefined) updates.cloudStorageJson = cloudStorage || null;

    await req.tenant.update(updates);
    const serialized = await serializeTenantResponse(req.tenant, req.user);
    res.json({ tenant: serialized });
  } catch (err) {
    next(err);
  }
});

const SUBSCRIPTION_PLANS = [
  {
    id: 'monthly',
    months: 1,
    discountPercent: 0,
    monthlyPriceEGP: 499,
    totalPriceEGP: 499,
    nameAr: 'الباقة الشهرية',
    nameEn: 'Monthly Plan',
    badgeAr: 'مرونة كاملة',
    badgeEn: 'Flexible',
  },
  {
    id: 'semi_annual',
    months: 6,
    discountPercent: 15,
    monthlyPriceEGP: 424,
    totalPriceEGP: 2545,
    nameAr: 'باقة 6 أشهر',
    nameEn: '6-Month Plan',
    badgeAr: 'وفر 15%',
    badgeEn: 'Save 15%',
  },
  {
    id: 'annual',
    months: 12,
    discountPercent: 25,
    monthlyPriceEGP: 374,
    totalPriceEGP: 4490,
    nameAr: 'الباقة السنوية',
    nameEn: 'Annual Plan',
    badgeAr: 'الأكثر توفيراً — وفر 25%',
    badgeEn: 'Best Value — Save 25%',
  },
];

// GET /api/tenant/plans
router.get('/plans', (req, res) => {
  res.json({ plans: SUBSCRIPTION_PLANS });
});

// POST /api/tenant/subscribe (supports both first-time subscription & renewal extension)
router.post('/subscribe', async (req, res, next) => {
  try {
    const { planId, paymentMethod = 'gateway_card', paymentReference = '' } = req.body || {};
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return res.status(400).json({ message: 'الباقة المختارة غير صحيحة.' });
    }

    const now = new Date();
    const currentEnd = req.tenant.subscriptionEndsAt ? new Date(req.tenant.subscriptionEndsAt) : null;
    const isRenewal = req.tenant.status === 'active' && currentEnd && currentEnd.getTime() > now.getTime();
    const baseDate = isRenewal ? currentEnd : now;
    const endsAt = new Date(baseDate);
    endsAt.setMonth(endsAt.getMonth() + plan.months);

    const paymentRef = paymentReference?.trim() || `PAY-${Date.now().toString(36).toUpperCase()}`;

    await req.tenant.update({
      status: 'active',
      subscriptionPlan: plan.id,
      subscriptionStartedAt: isRenewal ? req.tenant.subscriptionStartedAt || now : now,
      subscriptionEndsAt: endsAt,
      subscriptionAmount: plan.totalPriceEGP,
      paymentMethod,
    });

    const serialized = await serializeTenantResponse(req.tenant, req.user);
    res.json({
      plan,
      renewed: isRenewal,
      paymentRef,
      tenant: serialized,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/tenant/billing
router.put('/billing', async (req, res, next) => {
  try {
    const { customerType, legalName, taxNumber, commercialReg, billingAddress, paymentMethod } = req.body || {};
    await req.tenant.update({
      ...(customerType ? { customerType } : {}),
      ...(legalName !== undefined ? { legalName } : {}),
      ...(taxNumber !== undefined ? { taxNumber } : {}),
      ...(commercialReg !== undefined ? { commercialReg } : {}),
      ...(billingAddress !== undefined ? { billingAddress } : {}),
      ...(paymentMethod ? { paymentMethod } : {}),
    });
    const serialized = await serializeTenantResponse(req.tenant, req.user);
    res.json({ tenant: serialized });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
