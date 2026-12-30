const sequelize = require('../config/database');
const IndustryModule = require('./IndustryModule');
const BusinessActivity = require('./BusinessActivity');
const Tenant = require('./Tenant');
const User = require('./User');
const Branch = require('./Branch');
const TenantModule = require('./TenantModule');
const StaffMember = require('./StaffMember');
const ApiKey = require('./ApiKey');
const RolePermission = require('./RolePermission');
const Category = require('./Category');
const PricingPlan = require('./PricingPlan');
const AdminGoal = require('./AdminGoal');
const PlatformVisit = require('./PlatformVisit');
const ActiveSession = require('./ActiveSession');
const cosmeticsModels = require('./CosmeticsModels');
const erpModels = require('./ErpModels');

// Catalog associations
IndustryModule.hasMany(BusinessActivity, {
  foreignKey: 'moduleId',
  as: 'activities',
  onDelete: 'CASCADE',
});
BusinessActivity.belongsTo(IndustryModule, {
  foreignKey: 'moduleId',
  as: 'module',
});

// Tenant <-> User
Tenant.hasMany(User, {
  foreignKey: 'tenantId',
  as: 'users',
  onDelete: 'CASCADE',
});
User.belongsTo(Tenant, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

// Tenant <-> Branch
Tenant.hasMany(Branch, {
  foreignKey: 'tenantId',
  as: 'branches',
  onDelete: 'CASCADE',
});
Branch.belongsTo(Tenant, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

// Tenant <-> StaffMember
Tenant.hasMany(StaffMember, {
  foreignKey: 'tenantId',
  as: 'staffMembers',
  onDelete: 'CASCADE',
});
StaffMember.belongsTo(Tenant, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

// Tenant <-> IndustryModule (Many-to-Many through TenantModule)
Tenant.belongsToMany(IndustryModule, {
  through: TenantModule,
  foreignKey: 'tenantId',
  otherKey: 'moduleId',
  as: 'modules',
});
IndustryModule.belongsToMany(Tenant, {
  through: TenantModule,
  foreignKey: 'moduleId',
  otherKey: 'tenantId',
  as: 'tenants',
});
Tenant.hasMany(TenantModule, {
  foreignKey: 'tenantId',
  as: 'tenantModules',
  onDelete: 'CASCADE',
});
TenantModule.belongsTo(IndustryModule, {
  foreignKey: 'moduleId',
  as: 'module',
});

// Tenant -> Primary Activity
Tenant.belongsTo(BusinessActivity, {
  foreignKey: 'primaryActivityId',
  as: 'primaryActivity',
});

Tenant.hasMany(ApiKey, {
  foreignKey: 'tenantId',
  as: 'apiKeys',
  onDelete: 'CASCADE',
});
ApiKey.belongsTo(Tenant, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

// Tenant <-> RolePermission
Tenant.hasMany(RolePermission, {
  foreignKey: 'tenantId',
  as: 'rolePermissions',
  onDelete: 'CASCADE',
});
RolePermission.belongsTo(Tenant, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

// Branch <-> User
Branch.hasMany(User, {
  foreignKey: 'branchId',
  as: 'users',
  onDelete: 'SET NULL',
});
User.belongsTo(Branch, {
  foreignKey: 'branchId',
  as: 'branch',
});

// Tenant <-> Category
Tenant.hasMany(Category, {
  foreignKey: 'tenantId',
  as: 'categories',
  onDelete: 'CASCADE',
});
Category.belongsTo(Tenant, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

module.exports = {
  sequelize,
  IndustryModule,
  BusinessActivity,
  Tenant,
  User,
  Branch,
  TenantModule,
  StaffMember,
  ApiKey,
  RolePermission,
  Category,
  PricingPlan,
  AdminGoal,
  PlatformVisit,
  ActiveSession,
  ...cosmeticsModels,
  ...erpModels,
};
