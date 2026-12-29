const { Branch, TenantModule, StaffMember, User, RolePermission } = require('../models');
const { DEFAULT_ROLE_PERMISSIONS, ALL_KEYS } = require('../config/permissions');

async function serializeTenantResponse(tenant, user = null) {
  const [branches, tenantModules, staffMembers] = await Promise.all([
    Branch.findAll({ where: { tenantId: tenant.id }, order: [['isPrimary', 'DESC'], ['createdAt', 'ASC']] }),
    TenantModule.findAll({ where: { tenantId: tenant.id, enabled: true } }),
    StaffMember.findAll({ where: { tenantId: tenant.id }, order: [['createdAt', 'ASC']] }),
  ]);

  let owner = user;
  if (!owner) {
    owner = await User.findOne({
      where: { tenantId: tenant.id, role: 'owner' },
      attributes: { exclude: ['passwordHash'] },
    });
  }

  let myPermissions = ALL_KEYS;
  if (owner && owner.role !== 'owner') {
    const customRole = await RolePermission.findOne({
      where: { tenantId: tenant.id, role: owner.role },
    });
    myPermissions = customRole
      ? customRole.permissionsJson || []
      : DEFAULT_ROLE_PERMISSIONS[owner.role] || [];
  }

  const firstBranch = branches[0];
  const firstStaff = staffMembers[0];

  return {
    id: tenant.code,
    dbId: tenant.id,
    status: tenant.status,
    trialStartedAt: tenant.trialStartedAt,
    trialEndsAt: tenant.trialEndsAt,
    subscription: {
      plan: tenant.subscriptionPlan || 'trial',
      startedAt: tenant.subscriptionStartedAt || tenant.trialStartedAt,
      endsAt: tenant.subscriptionEndsAt || tenant.trialEndsAt,
      amount: Number(tenant.subscriptionAmount || 0),
    },
    account: owner
      ? {
          id: owner.id,
          fullName: owner.fullName,
          countryCode: owner.countryCode,
          phone: owner.phone,
          email: owner.email,
          role: owner.role,
          acceptedTerms: owner.acceptedTerms,
        }
      : null,
    company: {
      brandName: tenant.brandName,
      primaryActivityId: tenant.primaryActivityId,
      secondaryActivityIds: tenant.secondaryActivityIds || [],
      branchCount: tenant.expectedBranches,
      countryCode: tenant.countryCode || 'EG',
      eInvoicing: tenant.eInvoicingJson || {
        enabled: false,
        environment: 'sandbox',
        authority: '',
        clientId: '',
        clientSecret: '',
      },
      currency: tenant.currency,
      timezone: tenant.timezone,
      firstBranch: firstBranch
        ? {
            id: firstBranch.id,
            name: firstBranch.name,
            city: firstBranch.city,
            address: firstBranch.address || '',
            phone: firstBranch.phone || '',
          }
        : { city: '', address: '', phone: '' },
      branches: branches.map((b) => ({
        id: b.id,
        name: b.name,
        city: b.city,
        address: b.address || '',
        phone: b.phone || '',
        managerName: b.managerName || '',
        isPrimary: Boolean(b.isPrimary),
        isActive: Boolean(b.isActive),
      })),
      logoDataUrl: tenant.logoDataUrl || null,
      cloudStorage: tenant.cloudStorageJson || { provider: 'none', cloudName: '', uploadPreset: '', bucket: '', endpoint: '' },
    },
    myPermissions,
    billing: {
      customerType: tenant.customerType,
      legalName: tenant.legalName || '',
      taxNumber: tenant.taxNumber || '',
      commercialReg: tenant.commercialReg || '',
      billingAddress: tenant.billingAddress || '',
      paymentMethod: tenant.paymentMethod || 'trial_no_card',
    },
    activeModuleIds: tenantModules.map((tm) => tm.moduleId),
    wizard: {
      completed: Boolean(tenant.wizardCompleted),
      dismissed: Boolean(tenant.wizardDismissed),
      vatRate: Number(tenant.vatRate),
      vatInclusive: Boolean(tenant.vatInclusive),
      printerWidth: tenant.printerWidth,
      receiptFooter: tenant.receiptFooter || '',
      firstStaff: firstStaff
        ? {
            id: firstStaff.id,
            name: firstStaff.name,
            phone: firstStaff.phone || '',
            role: firstStaff.role,
            permissions: firstStaff.permissionsJson || [],
          }
        : {
            name: '',
            phone: '',
            role: 'cashier',
            permissions: ['pos_sell', 'view_stock'],
          },
      openingCashBalance: Number(tenant.openingCashBalance),
      importedProductsCount: tenant.importedProductsCount || 0,
      importedFileName: tenant.importedFileName || '',
    },
  };
}

module.exports = { serializeTenantResponse };
