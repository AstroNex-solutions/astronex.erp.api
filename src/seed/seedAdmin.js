require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Tenant, User, Branch, TenantModule } = require('../models');
const { seedCatalog } = require('./seedCatalog');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@astronex-erp.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';
const ADMIN_NAME = 'مدير المنصة — Astronex ERP';

async function seedAdmin() {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  await seedCatalog();

  const now = new Date();
  const endsAt = new Date(now.getTime() + 365 * 10 * 24 * 60 * 60 * 1000);

  let [tenant] = await Tenant.findOrCreate({
    where: { code: 'TNT-ASTRONEX-ADMIN' },
    defaults: {
      code: 'TNT-ASTRONEX-ADMIN',
      status: 'active',
      trialStartedAt: now,
      trialEndsAt: endsAt,
      subscriptionPlan: 'annual',
      subscriptionStartedAt: now,
      subscriptionEndsAt: endsAt,
      subscriptionAmount: 0,
      brandName: 'Astronex ERP Admin',
      primaryActivityId: 'supermarket',
      secondaryActivityIds: [],
      expectedBranches: '20+',
      currency: 'EGP',
      timezone: 'Africa/Cairo',
      customerType: 'company',
      legalName: 'Astronex ERP Platform Administration',
      paymentMethod: 'internal',
      wizardCompleted: true,
      wizardDismissed: false,
      vatRate: 14,
      vatInclusive: false,
      printerWidth: '80mm',
      receiptFooter: 'Astronex ERP',
      openingCashBalance: 0,
    },
  });

  await Branch.findOrCreate({
    where: { tenantId: tenant.id, isPrimary: true },
    defaults: {
      tenantId: tenant.id,
      name: 'المقر الرئيسي — Astronex ERP',
      city: 'القاهرة',
      address: 'الإدارة المركزية',
      phone: '01000000000',
      managerName: ADMIN_NAME,
      isPrimary: true,
      isActive: true,
    },
  });

  await TenantModule.findOrCreate({
    where: { tenantId: tenant.id, moduleId: 'retail_barcode' },
    defaults: {
      tenantId: tenant.id,
      moduleId: 'retail_barcode',
      isPrimary: true,
      enabled: true,
    },
  });

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const existingUser = await User.findOne({ where: { email: ADMIN_EMAIL.toLowerCase() } });

  if (existingUser) {
    await existingUser.update({
      fullName: ADMIN_NAME,
      passwordHash,
      role: 'admin',
      isActive: true,
    });
    console.log('ℹ️ Admin account already existed — password & role refreshed.');
  } else {
    await User.create({
      tenantId: tenant.id,
      fullName: ADMIN_NAME,
      countryCode: '+20',
      phone: '01000000000',
      email: ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role: 'admin',
      acceptedTerms: true,
      isActive: true,
    });
    console.log('✅ Admin account created successfully!');
  }

  console.log(`📧 Email:    ${ADMIN_EMAIL}`);
  console.log(`🔑 Password: ${ADMIN_PASSWORD}`);
  console.log(`🛡️ Role:     admin`);
  console.log(`🔗 Route:    /admin`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('❌ Failed to create admin account:', err.message);
  process.exit(1);
});
