const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  sequelize,
  Tenant,
  User,
  Branch,
  TenantModule,
  BusinessActivity,
} = require('../models');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');
const { serializeTenantResponse } = require('../utils/serializeTenant');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      tenantId: user.tenantId,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// POST /api/auth/register-trial
router.post('/register-trial', async (req, res, next) => {
  let transaction;
  try {
    transaction = await sequelize.transaction();
    const { account, company, billing } = req.body || {};

    if (!account?.fullName?.trim() || !account?.email?.trim() || !account?.phone?.trim() || !account?.password) {
      await transaction.rollback();
      return res.status(400).json({ message: 'يرجى إكمال جميع بيانات إنشاء الحساب المطلوبة.' });
    }
    if (account.password.length < 6) {
      await transaction.rollback();
      return res.status(400).json({ message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' });
    }
    if (!account.acceptedTerms) {
      await transaction.rollback();
      return res.status(400).json({ message: 'يجب الموافقة على الشروط والأحكام.' });
    }
    if (!company?.brandName?.trim() || !company?.primaryActivityId || !company?.firstBranch?.city?.trim()) {
      await transaction.rollback();
      return res.status(400).json({ message: 'يرجى إكمال بيانات الشركة والنشاط والفرع الأول.' });
    }

    const email = account.email.trim().toLowerCase();
    const existing = await User.findOne({ where: { email }, transaction });
    if (existing) {
      await transaction.rollback();
      return res.status(409).json({ message: 'البريد الإلكتروني مسجل بالفعل.' });
    }

    // Resolve primary & secondary activities -> active Industry Modules
    const primaryAct = await BusinessActivity.findByPk(company.primaryActivityId, { transaction });
    if (!primaryAct) {
      await transaction.rollback();
      return res.status(400).json({ message: 'النشاط التجاري الأساسي غير صحيح.' });
    }

    const secondaryIds = Array.isArray(company.secondaryActivityIds) ? company.secondaryActivityIds : [];
    const secondaryActs = secondaryIds.length
      ? await BusinessActivity.findAll({ where: { id: secondaryIds }, transaction })
      : [];

    const moduleIdSet = new Set([primaryAct.moduleId, ...secondaryActs.map((a) => a.moduleId)]);

    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const tenantCode = `TNT-${Date.now().toString(36).toUpperCase()}`;

    const tenant = await Tenant.create(
      {
        code: tenantCode,
        status: 'trial',
        trialStartedAt: now,
        trialEndsAt,
        brandName: company.brandName.trim(),
        primaryActivityId: primaryAct.id,
        secondaryActivityIds: secondaryActs.map((a) => a.id),
        expectedBranches: company.branchCount || '1',
        countryCode: company.countryCode || 'EG',
        currency: company.currency || 'EGP',
        timezone: company.timezone || 'Africa/Cairo',
        logoDataUrl: company.logoDataUrl || null,
        customerType: billing?.customerType === 'individual' ? 'individual' : 'company',
        legalName: billing?.legalName || null,
        taxNumber: billing?.taxNumber || null,
        commercialReg: billing?.commercialReg || null,
        billingAddress: billing?.billingAddress || null,
        paymentMethod: billing?.paymentMethod || 'trial_no_card',
        receiptFooter: 'شكراً لتعاملكم معنا! البضاعة المباعة ترد وتستبدل خلال 14 يوماً وفق الشروط.',
      },
      { transaction }
    );

    const passwordHash = await bcrypt.hash(account.password, 10);
    const user = await User.create(
      {
        tenantId: tenant.id,
        fullName: account.fullName.trim(),
        countryCode: account.countryCode || '+20',
        phone: account.phone.trim(),
        email,
        passwordHash,
        role: 'owner',
        acceptedTerms: true,
      },
      { transaction }
    );

    await Branch.create(
      {
        tenantId: tenant.id,
        name: 'الفرع الرئيسي',
        city: company.firstBranch.city.trim(),
        address: company.firstBranch.address || null,
        phone: company.firstBranch.phone || null,
        isPrimary: true,
      },
      { transaction }
    );

    const moduleRows = Array.from(moduleIdSet).map((moduleId) => ({
      tenantId: tenant.id,
      moduleId,
      isPrimary: moduleId === primaryAct.moduleId,
      enabled: true,
    }));
    await TenantModule.bulkCreate(moduleRows, { transaction });

    await transaction.commit();

    const token = signToken(user);
    const serialized = await serializeTenantResponse(tenant, user);

    res.status(201).json({
      token,
      tenant: serialized,
    });
  } catch (err) {
    if (transaction) {
      await transaction.rollback().catch(() => {});
    }
    if (err?.name === 'SequelizeConnectionRefusedError' || err?.parent?.code === 'ECONNREFUSED') {
      return res.status(503).json({
        message: 'تعذر الاتصال بقاعدة بيانات MySQL على المنفذ 3306. يرجى تشغيل خدمة MySQL (مثل XAMPP أو Laragon أو MySQL Service) ثم المحاولة مرة أخرى.',
      });
    }
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const email = (req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password || '';

    if (!email || !password) {
      return res.status(400).json({ message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
    }

    const tenant = await Tenant.findByPk(user.tenantId);
    if (!tenant) {
      return res.status(404).json({ message: 'لم يتم العثور على المنشأة.' });
    }

    const safeUser = { ...user.toJSON() };
    delete safeUser.passwordHash;

    const token = signToken(user);
    const serialized = await serializeTenantResponse(tenant, safeUser);

    res.json({
      token,
      tenant: serialized,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const serialized = await serializeTenantResponse(req.tenant, req.user);
    res.json({ tenant: serialized });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
