const express = require('express');
const bcrypt = require('bcryptjs');
const {
  Tenant,
  User,
  Branch,
  SalesOrder,
  ApiKey,
  RolePermission,
  IndustryModule,
  BusinessActivity,
  PricingPlan,
  AdminGoal,
  PlatformVisit,
  ActiveSession,
} = require('../models');
const { Op } = require('sequelize');
const {
  ensurePricingSeeded,
  resetPricingToDefaults,
} = require('../data/defaultPricingPlans');
const { requireAuth } = require('../middleware/auth');
const {
  ADMIN_PERMISSION_CATALOG,
  ALL_ADMIN_KEYS,
  ADMIN_ROLE_LABELS,
  PLATFORM_ADMIN_ROLES,
  DEFAULT_ADMIN_ROLE_PERMISSIONS,
} = require('../config/adminPermissions');

const router = express.Router();

const ALLOWED_PANEL_ROLES = new Set(['owner', ...PLATFORM_ADMIN_ROLES]);

// Enforce authentication + Platform Admin/Staff role + resolve granular admin permissions
router.use(requireAuth);
router.use(async (req, res, next) => {
  try {
    const role = req.user.role;
    if (!ALLOWED_PANEL_ROLES.has(role)) {
      return res.status(403).json({
        message: 'غير مصرح: هذه المسارات مخصصة لصاحب النظام وفريق عمل المنصة فقط.',
      });
    }

    if (role === 'admin' || role === 'owner') {
      req.adminPermissions = ALL_ADMIN_KEYS;
    } else {
      const custom = await RolePermission.findOne({
        where: { tenantId: req.tenant.id, role },
      });
      req.adminPermissions = Array.isArray(custom?.permissionsJson)
        ? custom.permissionsJson
        : DEFAULT_ADMIN_ROLE_PERMISSIONS[role] || [];
    }
    next();
  } catch (err) {
    next(err);
  }
});

function requireAdminPerm(permKey) {
  return (req, res, next) => {
    if (req.user.role === 'admin' || req.user.role === 'owner') return next();
    if (Array.isArray(req.adminPermissions) && req.adminPermissions.includes(permKey)) {
      return next();
    }
    return res.status(403).json({
      message: 'ليس لديك صلاحية لتنفيذ هذا الإجراء داخل لوحة مدير المنصة.',
    });
  };
}

// GET /api/admin/me-permissions
router.get('/me-permissions', (req, res) => {
  res.json({
    role: req.user.role,
    roleLabel: ADMIN_ROLE_LABELS[req.user.role] || {
      ar: req.user.role === 'owner' ? 'صاحب النظام' : req.user.role,
      en: req.user.role === 'owner' ? 'System Owner' : req.user.role,
    },
    permissions: req.adminPermissions,
  });
});

// GET /api/admin/overview
router.get('/overview', requireAdminPerm('admin.overview.view'), async (req, res, next) => {
  try {
    const [
      totalTenants,
      activeTenants,
      trialTenants,
      suspendedTenants,
      totalUsers,
      totalBranches,
      totalOrders,
      activeApiKeys,
      allOrders,
    ] = await Promise.all([
      Tenant.count(),
      Tenant.count({ where: { status: 'active' } }),
      Tenant.count({ where: { status: 'trial' } }),
      Tenant.count({ where: { status: 'suspended' } }),
      User.count(),
      Branch.count(),
      SalesOrder.count(),
      ApiKey.count({ where: { isActive: true } }),
      SalesOrder.findAll({ attributes: ['totalAmount'] }),
    ]);

    const totalRevenue = allOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    res.json({
      stats: {
        totalTenants,
        activeTenants,
        trialTenants,
        suspendedTenants,
        totalUsers,
        totalBranches,
        totalOrders,
        activeApiKeys,
        totalRevenue: Number(totalRevenue.toFixed(2)),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/tenants
router.get('/tenants', requireAdminPerm('admin.tenants.view'), async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status && req.query.status !== 'all') {
      where.status = req.query.status;
    }

    const tenants = await Tenant.findAll({
      where,
      include: [
        { model: Branch, as: 'branches', attributes: ['id', 'name', 'city'] },
        { model: User, as: 'users', attributes: ['id', 'fullName', 'email', 'role', 'isActive'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ items: tenants });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/tenants/:id/status
router.put('/tenants/:id/status', requireAdminPerm('admin.tenants.status'), async (req, res, next) => {
  try {
    const tenant = await Tenant.findByPk(req.params.id);
    if (!tenant) return res.status(404).json({ message: 'المنشأة غير موجودة.' });

    const { status } = req.body || {};
    if (!['trial', 'active', 'suspended', 'expired'].includes(status)) {
      return res.status(400).json({ message: 'حالة غير صالحة.' });
    }

    await tenant.update({ status });
    res.json({ item: tenant });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/tenants/:id/extend
router.put('/tenants/:id/extend', requireAdminPerm('admin.tenants.extend'), async (req, res, next) => {
  try {
    const tenant = await Tenant.findByPk(req.params.id);
    if (!tenant) return res.status(404).json({ message: 'المنشأة غير موجودة.' });

    const days = Math.max(1, Number(req.body?.days) || 30);
    const plan = req.body?.plan || tenant.subscriptionPlan || 'monthly';
    const baseTime = Math.max(
      Date.now(),
      new Date(tenant.subscriptionEndsAt || tenant.trialEndsAt || Date.now()).getTime()
    );
    const newEnd = new Date(baseTime + days * 24 * 60 * 60 * 1000);

    await tenant.update({
      status: days >= 30 ? 'active' : tenant.status,
      subscriptionPlan: days >= 30 ? plan : tenant.subscriptionPlan,
      subscriptionEndsAt: newEnd,
      trialEndsAt: newEnd,
    });

    res.json({ item: tenant });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/tenants/:id
router.delete('/tenants/:id', requireAdminPerm('admin.tenants.delete'), async (req, res, next) => {
  try {
    if (req.params.id === req.tenant.id) {
      return res.status(400).json({ message: 'لا يمكنك حذف المنشأة التي تسجّل بها حالياً.' });
    }
    const deleted = await Tenant.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: 'المنشأة غير موجودة.' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users
router.get('/users', requireAdminPerm('admin.users.view'), async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['passwordHash'] },
      include: [
        { model: Tenant, as: 'tenant', attributes: ['id', 'brandName', 'code'] },
        { model: Branch, as: 'branch', attributes: ['id', 'name', 'city'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ items: users });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/users
router.post('/users', requireAdminPerm('admin.users.manage'), async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone = '',
      password = 'Password@123',
      role = 'platform_support',
      tenantId,
      branchId = null,
    } = req.body || {};

    if (!fullName?.trim() || !email?.trim()) {
      return res.status(400).json({ message: 'الاسم والبريد الإلكتروني مطلوبان.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      tenantId: tenantId || req.tenant.id,
      branchId: branchId || null,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone,
      countryCode: '+20',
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

// PUT /api/admin/users/:id
router.put('/users/:id', requireAdminPerm('admin.users.manage'), async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'المستخدم غير موجود.' });

    const { role, isActive, branchId, fullName } = req.body || {};
    await user.update({
      ...(fullName !== undefined ? { fullName: fullName.trim() } : {}),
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

// DELETE /api/admin/users/:id
router.delete('/users/:id', requireAdminPerm('admin.users.manage'), async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'لا يمكنك حذف حسابك الحالي.' });
    }
    await User.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/roles (Platform Staff Roles & Admin-Scope Permissions)
router.get('/roles', async (req, res, next) => {
  try {
    const customRows = await RolePermission.findAll({
      where: { tenantId: req.tenant.id },
    });
    const map = {};
    customRows.forEach((r) => {
      map[r.role] = Array.isArray(r.permissionsJson) ? r.permissionsJson : [];
    });

    const roles = PLATFORM_ADMIN_ROLES.map((role) => ({
      role,
      label: ADMIN_ROLE_LABELS[role],
      permissions:
        role === 'admin' ? ALL_ADMIN_KEYS : map[role] || DEFAULT_ADMIN_ROLE_PERMISSIONS[role],
      locked: role === 'admin',
    }));

    res.json({ catalog: ADMIN_PERMISSION_CATALOG, roles });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/roles/:role
router.put('/roles/:role', requireAdminPerm('admin.roles.manage'), async (req, res, next) => {
  try {
    const role = req.params.role;
    if (!DEFAULT_ADMIN_ROLE_PERMISSIONS[role] || role === 'admin') {
      return res.status(400).json({ message: 'لا يمكن تعديل هذا الدور.' });
    }
    const valid = (Array.isArray(req.body?.permissions) ? req.body.permissions : []).filter((k) =>
      ALL_ADMIN_KEYS.includes(k)
    );

    const existing = await RolePermission.findOne({
      where: { tenantId: req.tenant.id, role },
    });
    if (existing) {
      await existing.update({ permissionsJson: valid });
    } else {
      await RolePermission.create({
        tenantId: req.tenant.id,
        role,
        permissionsJson: valid,
      });
    }

    res.json({ role, permissions: valid });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/catalog
router.get('/catalog', requireAdminPerm('admin.catalog.view'), async (req, res, next) => {
  try {
    const modules = await IndustryModule.findAll({
      include: [{ model: BusinessActivity, as: 'activities' }],
      order: [['sortOrder', 'ASC']],
    });
    res.json({ modules });
  } catch (err) {
    next(err);
  }
});

// ==================== PRICING PLANS MANAGEMENT ====================

// GET /api/admin/pricing?country=SA
router.get('/pricing', requireAdminPerm('admin.pricing.view'), async (req, res, next) => {
  try {
    await ensurePricingSeeded(PricingPlan);
    const where = {};
    if (req.query.country) {
      where.countryCode = String(req.query.country).toUpperCase();
    }
    const items = await PricingPlan.findAll({
      where,
      order: [
        ['countryCode', 'ASC'],
        ['sortOrder', 'ASC'],
      ],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/pricing
router.post('/pricing', requireAdminPerm('admin.pricing.edit'), async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!body.countryCode || !body.planKey || !body.nameAr || !body.nameEn) {
      return res.status(400).json({ message: 'الدولة ومفتاح الباقة والاسم (عربي وإنجليزي) مطلوبة.' });
    }
    const item = await PricingPlan.create({
      countryCode: String(body.countryCode).toUpperCase(),
      currency: body.currency || 'SAR',
      currencySymbol: body.currencySymbol || body.currency || 'ر.س',
      planKey: String(body.planKey).toLowerCase().trim(),
      nameAr: body.nameAr,
      nameEn: body.nameEn,
      taglineAr: body.taglineAr || '',
      taglineEn: body.taglineEn || '',
      usersRangeAr: body.usersRangeAr || '',
      usersRangeEn: body.usersRangeEn || '',
      monthlyPrice: body.isCustomContact ? null : body.monthlyPrice ?? null,
      semiAnnualPrice: body.isCustomContact ? null : body.semiAnnualPrice ?? null,
      annualPrice: body.isCustomContact ? null : body.annualPrice ?? null,
      semiAnnualDiscount: Number(body.semiAnnualDiscount ?? 10),
      annualDiscount: Number(body.annualDiscount ?? 20),
      isCustomContact: Boolean(body.isCustomContact),
      isPopular: Boolean(body.isPopular),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      sortOrder: Number(body.sortOrder ?? 10),
      featuresArJson: Array.isArray(body.featuresArJson) ? body.featuresArJson : [],
      featuresEnJson: Array.isArray(body.featuresEnJson) ? body.featuresEnJson : [],
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/pricing/:id
router.put('/pricing/:id', requireAdminPerm('admin.pricing.edit'), async (req, res, next) => {
  try {
    const plan = await PricingPlan.findByPk(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: 'الباقة غير موجودة.' });
    }
    const b = req.body || {};
    const isCustom = b.isCustomContact !== undefined ? Boolean(b.isCustomContact) : plan.isCustomContact;

    await plan.update({
      nameAr: b.nameAr !== undefined ? b.nameAr : plan.nameAr,
      nameEn: b.nameEn !== undefined ? b.nameEn : plan.nameEn,
      taglineAr: b.taglineAr !== undefined ? b.taglineAr : plan.taglineAr,
      taglineEn: b.taglineEn !== undefined ? b.taglineEn : plan.taglineEn,
      usersRangeAr: b.usersRangeAr !== undefined ? b.usersRangeAr : plan.usersRangeAr,
      usersRangeEn: b.usersRangeEn !== undefined ? b.usersRangeEn : plan.usersRangeEn,
      currency: b.currency !== undefined ? b.currency : plan.currency,
      currencySymbol: b.currencySymbol !== undefined ? b.currencySymbol : plan.currencySymbol,
      monthlyPrice: isCustom ? null : b.monthlyPrice !== undefined ? Number(b.monthlyPrice) : plan.monthlyPrice,
      semiAnnualPrice: isCustom ? null : b.semiAnnualPrice !== undefined ? Number(b.semiAnnualPrice) : plan.semiAnnualPrice,
      annualPrice: isCustom ? null : b.annualPrice !== undefined ? Number(b.annualPrice) : plan.annualPrice,
      semiAnnualDiscount: b.semiAnnualDiscount !== undefined ? Number(b.semiAnnualDiscount) : plan.semiAnnualDiscount,
      annualDiscount: b.annualDiscount !== undefined ? Number(b.annualDiscount) : plan.annualDiscount,
      isCustomContact: isCustom,
      isPopular: b.isPopular !== undefined ? Boolean(b.isPopular) : plan.isPopular,
      isActive: b.isActive !== undefined ? Boolean(b.isActive) : plan.isActive,
      sortOrder: b.sortOrder !== undefined ? Number(b.sortOrder) : plan.sortOrder,
      featuresArJson: Array.isArray(b.featuresArJson) ? b.featuresArJson : plan.featuresArJson,
      featuresEnJson: Array.isArray(b.featuresEnJson) ? b.featuresEnJson : plan.featuresEnJson,
    });
    res.json({ item: plan });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/pricing/:id
router.delete('/pricing/:id', requireAdminPerm('admin.pricing.edit'), async (req, res, next) => {
  try {
    await PricingPlan.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/pricing/reset
router.post('/pricing/reset', requireAdminPerm('admin.pricing.edit'), async (req, res, next) => {
  try {
    const items = await resetPricingToDefaults(PricingPlan);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// ==================== GOALS & ACHIEVEMENTS ====================

function buildMonthlyDistribution(annualMerchants, annualRevenue, mode = 'equal') {
  const totalM = Math.max(0, Math.round(Number(annualMerchants) || 0));
  const totalR = Math.max(0, Number(annualRevenue) || 0);

  if (mode === 'growth') {
    // Progressive ramp-up weights across 12 months (sum = 78)
    const weights = [3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10];
    const wSum = weights.reduce((a, b) => a + b, 0);
    let assignedM = 0;
    let assignedR = 0;
    return weights.map((w, idx) => {
      const isLast = idx === 11;
      const m = isLast ? Math.max(0, totalM - assignedM) : Math.round((totalM * w) / wSum);
      const r = isLast ? Math.max(0, Math.round(totalR - assignedR)) : Math.round((totalR * w) / wSum);
      assignedM += m;
      assignedR += r;
      return { month: idx + 1, merchantsTarget: m, revenueTarget: r };
    });
  }

  // Equal distribution (with remainder distributed cleanly on first months)
  const baseM = Math.floor(totalM / 12);
  const remM = totalM % 12;
  const baseR = Math.floor(totalR / 12);
  const remR = Math.round(totalR - baseR * 12);
  return Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    merchantsTarget: baseM + (idx < remM ? 1 : 0),
    revenueTarget: baseR + (idx === 11 ? remR : 0),
  }));
}

async function computeGoalAnalytics(goalRow) {
  const year = goalRow.year;
  const startDate = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
  const endDate = new Date(Date.UTC(year, 11, 31, 23, 59, 59));

  const [tenantsInYear, ordersInYear] = await Promise.all([
    Tenant.findAll({
      where: { createdAt: { [Op.between]: [startDate, endDate] } },
      attributes: ['id', 'status', 'createdAt'],
    }),
    SalesOrder.findAll({
      where: { createdAt: { [Op.between]: [startDate, endDate] } },
      attributes: ['totalAmount', 'createdAt'],
    }),
  ]);

  const actualMerchantsByMonth = Array(12).fill(0);
  const activeMerchantsByMonth = Array(12).fill(0);
  tenantsInYear.forEach((t) => {
    const m = new Date(t.createdAt).getUTCMonth();
    actualMerchantsByMonth[m] += 1;
    if (t.status === 'active') activeMerchantsByMonth[m] += 1;
  });

  const actualRevenueByMonth = Array(12).fill(0);
  ordersInYear.forEach((o) => {
    const m = new Date(o.createdAt).getUTCMonth();
    actualRevenueByMonth[m] += Number(o.totalAmount || 0);
  });

  const storedMonthly =
    Array.isArray(goalRow.monthlyTargetsJson) && goalRow.monthlyTargetsJson.length === 12
      ? goalRow.monthlyTargetsJson
      : buildMonthlyDistribution(
          goalRow.annualMerchantsTarget,
          goalRow.annualRevenueTarget,
          goalRow.distributionMode
        );

  let cumTarget = 0;
  let cumActual = 0;
  const months = storedMonthly.map((item, idx) => {
    const mTarget = Math.max(0, Number(item.merchantsTarget || 0));
    const rTarget = Math.max(0, Number(item.revenueTarget || 0));
    const mActual = actualMerchantsByMonth[idx];
    const rActual = Number(actualRevenueByMonth[idx].toFixed(2));
    cumTarget += mTarget;
    cumActual += mActual;
    const merchantsPct = mTarget > 0 ? Math.round((mActual / mTarget) * 100) : mActual > 0 ? 100 : 0;
    const revenuePct = rTarget > 0 ? Math.round((rActual / rTarget) * 100) : 0;
    return {
      month: idx + 1,
      merchantsTarget: mTarget,
      merchantsActual: mActual,
      activeMerchants: activeMerchantsByMonth[idx],
      merchantsPct,
      cumulativeTarget: cumTarget,
      cumulativeActual: cumActual,
      revenueTarget: rTarget,
      revenueActual: rActual,
      revenuePct,
    };
  });

  const totalMerchantsTarget = months.reduce((s, m) => s + m.merchantsTarget, 0);
  const totalMerchantsActual = months.reduce((s, m) => s + m.merchantsActual, 0);
  const totalRevenueTarget = months.reduce((s, m) => s + m.revenueTarget, 0);
  const totalRevenueActual = Number(months.reduce((s, m) => s + m.revenueActual, 0).toFixed(2));
  const overallMerchantsPct =
    totalMerchantsTarget > 0 ? Number(((totalMerchantsActual / totalMerchantsTarget) * 100).toFixed(1)) : 0;
  const remainingMerchants = Math.max(0, totalMerchantsTarget - totalMerchantsActual);

  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonthIdx = year < currentYear ? 12 : year > currentYear ? 0 : now.getUTCMonth() + 1;
  const remainingMonths = Math.max(1, 12 - currentMonthIdx);
  const requiredMonthlyPace = Math.ceil(remainingMerchants / remainingMonths);

  return {
    goal: goalRow,
    summary: {
      year,
      totalMerchantsTarget,
      totalMerchantsActual,
      overallMerchantsPct,
      remainingMerchants,
      avgMonthlyTarget: Number((totalMerchantsTarget / 12).toFixed(1)),
      requiredMonthlyPace,
      totalRevenueTarget,
      totalRevenueActual,
      overallRevenuePct:
        totalRevenueTarget > 0 ? Number(((totalRevenueActual / totalRevenueTarget) * 100).toFixed(1)) : 0,
    },
    months,
  };
}

// GET /api/admin/goals?year=2027
router.get('/goals', requireAdminPerm('admin.goals.view'), async (req, res, next) => {
  try {
    const year = Math.max(2020, Math.min(2100, Number(req.query.year) || 2027));
    let goalRow = await AdminGoal.findOne({ where: { year } });
    if (!goalRow) {
      const defaultMerchants = 300;
      const defaultRevenue = 0;
      goalRow = await AdminGoal.create({
        year,
        annualMerchantsTarget: defaultMerchants,
        annualRevenueTarget: defaultRevenue,
        distributionMode: 'equal',
        monthlyTargetsJson: buildMonthlyDistribution(defaultMerchants, defaultRevenue, 'equal'),
        notes: `خطة استقطاب ${defaultMerchants} تاجر خلال عام ${year}`,
      });
    }
    const data = await computeGoalAnalytics(goalRow);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/goals/:year
router.put('/goals/:year', requireAdminPerm('admin.goals.manage'), async (req, res, next) => {
  try {
    const year = Math.max(2020, Math.min(2100, Number(req.params.year) || 2027));
    const body = req.body || {};
    const mode = ['equal', 'growth', 'custom'].includes(body.distributionMode)
      ? body.distributionMode
      : 'equal';

    let annualMerchantsTarget = Math.max(0, Math.round(Number(body.annualMerchantsTarget) || 0));
    let annualRevenueTarget = Math.max(0, Number(body.annualRevenueTarget) || 0);
    let monthlyTargetsJson;

    if (mode === 'custom' && Array.isArray(body.monthlyTargets) && body.monthlyTargets.length === 12) {
      monthlyTargetsJson = body.monthlyTargets.map((m, idx) => ({
        month: idx + 1,
        merchantsTarget: Math.max(0, Math.round(Number(m.merchantsTarget) || 0)),
        revenueTarget: Math.max(0, Number(m.revenueTarget) || 0),
      }));
      annualMerchantsTarget = monthlyTargetsJson.reduce((s, m) => s + m.merchantsTarget, 0);
      annualRevenueTarget = monthlyTargetsJson.reduce((s, m) => s + m.revenueTarget, 0);
    } else {
      monthlyTargetsJson = buildMonthlyDistribution(annualMerchantsTarget, annualRevenueTarget, mode);
    }

    let goalRow = await AdminGoal.findOne({ where: { year } });
    if (goalRow) {
      await goalRow.update({
        annualMerchantsTarget,
        annualRevenueTarget,
        distributionMode: mode,
        monthlyTargetsJson,
        notes: body.notes !== undefined ? body.notes : goalRow.notes,
      });
    } else {
      goalRow = await AdminGoal.create({
        year,
        annualMerchantsTarget,
        annualRevenueTarget,
        distributionMode: mode,
        monthlyTargetsJson,
        notes: body.notes || '',
      });
    }

    const data = await computeGoalAnalytics(goalRow);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// ==================== LIVE ANALYTICS & ACTIVE SESSIONS ====================

// GET /api/admin/analytics?range=today|7d|30d|all
router.get('/analytics', requireAdminPerm('admin.analytics.view'), async (req, res, next) => {
  try {
    const range = String(req.query.range || '30d');
    const now = new Date();
    let sinceDate = null;
    if (range === 'today') {
      sinceDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    } else if (range === '7d') {
      sinceDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === '30d') {
      sinceDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const activeCutoff = new Date(now.getTime() - 10 * 60 * 1000); // Active within last 10 mins
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

    const visitWhere = sinceDate ? { createdAt: { [Op.gte]: sinceDate } } : {};

    const [activeSessionsRows, visitsRows, todayVisits] = await Promise.all([
      ActiveSession.findAll({
        where: { lastSeenAt: { [Op.gte]: activeCutoff } },
        order: [['lastSeenAt', 'DESC']],
        limit: 100,
      }),
      PlatformVisit.findAll({
        where: visitWhere,
        attributes: ['sessionId', 'path', 'source', 'countryCode', 'deviceType', 'browser', 'createdAt'],
        order: [['createdAt', 'DESC']],
        limit: 15000,
      }),
      PlatformVisit.count({ where: { createdAt: { [Op.gte]: todayStart } } }),
    ]);

    const totalVisits = visitsRows.length;
    const uniqueSet = new Set();
    const pageCounts = {};
    const sourceCounts = {};
    const countryCounts = {};
    const deviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
    const dailyMap = {};

    visitsRows.forEach((v) => {
      uniqueSet.add(v.sessionId);
      const p = v.path || '/';
      pageCounts[p] = (pageCounts[p] || 0) + 1;

      const s = v.source || 'direct';
      sourceCounts[s] = (sourceCounts[s] || 0) + 1;

      const c = v.countryCode || 'SA';
      countryCounts[c] = (countryCounts[c] || 0) + 1;

      const d = v.deviceType || 'desktop';
      deviceCounts[d] = (deviceCounts[d] || 0) + 1;

      const dayKey = new Date(v.createdAt).toISOString().slice(0, 10);
      dailyMap[dayKey] = (dailyMap[dayKey] || 0) + 1;
    });

    const toSortedList = (obj, keyName, limit = 12) =>
      Object.entries(obj)
        .map(([k, count]) => ({
          [keyName]: k,
          visits: count,
          sharePct: totalVisits > 0 ? Number(((count / totalVisits) * 100).toFixed(1)) : 0,
        }))
        .sort((a, b) => b.visits - a.visits)
        .slice(0, limit);

    const dailyTrend = Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, visits]) => ({ date, visits }));

    const activeSessions = activeSessionsRows.map((s) => ({
      id: s.id,
      sessionId: s.sessionId,
      userId: s.userId,
      userName: s.userName,
      userEmail: s.userEmail,
      userRole: s.userRole,
      tenantName: s.tenantName,
      currentPath: s.currentPath,
      source: s.source,
      countryCode: s.countryCode,
      deviceType: s.deviceType,
      browser: s.browser,
      ipAddress: s.ipAddress,
      lastSeenAt: s.lastSeenAt,
      secondsAgo: Math.max(0, Math.round((now.getTime() - new Date(s.lastSeenAt).getTime()) / 1000)),
    }));

    const loggedInActiveCount = activeSessions.filter((s) => Boolean(s.userId)).length;

    res.json({
      range,
      summary: {
        activeNowCount: activeSessions.length,
        loggedInActiveCount,
        guestActiveCount: activeSessions.length - loggedInActiveCount,
        totalVisits,
        todayVisits,
        uniqueVisitors: uniqueSet.size,
      },
      activeSessions,
      topPages: toSortedList(pageCounts, 'path', 12),
      trafficSources: toSortedList(sourceCounts, 'source', 10),
      byCountry: toSortedList(countryCounts, 'countryCode', 10),
      byDevice: Object.entries(deviceCounts).map(([device, visits]) => ({
        device,
        visits,
        sharePct: totalVisits > 0 ? Number(((visits / totalVisits) * 100).toFixed(1)) : 0,
      })),
      dailyTrend,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/analytics/sessions/:id
router.delete('/analytics/sessions/:id', requireAdminPerm('admin.analytics.view'), async (req, res, next) => {
  try {
    await ActiveSession.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
