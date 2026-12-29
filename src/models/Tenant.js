const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Tenant = sequelize.define(
  'Tenant',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
    },
    status: {
      type: DataTypes.ENUM('trial', 'active', 'suspended', 'expired'),
      allowNull: false,
      defaultValue: 'trial',
    },
    trialStartedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'trial_started_at',
    },
    trialEndsAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'trial_ends_at',
    },
    subscriptionPlan: {
      type: DataTypes.ENUM('trial', 'monthly', 'semi_annual', 'annual'),
      allowNull: false,
      defaultValue: 'trial',
      field: 'subscription_plan',
    },
    subscriptionStartedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'subscription_started_at',
    },
    subscriptionEndsAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'subscription_ends_at',
    },
    subscriptionAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0.0,
      field: 'subscription_amount',
    },
    // Company & Activity
    brandName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: 'brand_name',
    },
    primaryActivityId: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'primary_activity_id',
    },
    secondaryActivityIds: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'secondary_activity_ids',
    },
    expectedBranches: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: '1',
      field: 'expected_branches',
    },
    countryCode: {
      type: DataTypes.STRING(4),
      allowNull: false,
      defaultValue: 'EG',
      field: 'country_code',
    },
    eInvoicingJson: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'e_invoicing_json',
    },
    currency: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'EGP',
    },
    timezone: {
      type: DataTypes.STRING(64),
      allowNull: false,
      defaultValue: 'Africa/Cairo',
    },
    logoDataUrl: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
      field: 'logo_data_url',
    },
    cloudStorageJson: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'cloud_storage_json',
    },
    // Billing & Tax
    customerType: {
      type: DataTypes.ENUM('individual', 'company'),
      allowNull: false,
      defaultValue: 'company',
      field: 'customer_type',
    },
    legalName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'legal_name',
    },
    taxNumber: {
      type: DataTypes.STRING(80),
      allowNull: true,
      field: 'tax_number',
    },
    commercialReg: {
      type: DataTypes.STRING(80),
      allowNull: true,
      field: 'commercial_reg',
    },
    billingAddress: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'billing_address',
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'trial_no_card',
      field: 'payment_method',
    },
    // Deferred Setup Wizard Settings
    wizardCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'wizard_completed',
    },
    wizardDismissed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'wizard_dismissed',
    },
    vatRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 14.0,
      field: 'vat_rate',
    },
    vatInclusive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'vat_inclusive',
    },
    printerWidth: {
      type: DataTypes.ENUM('80mm', '72mm'),
      allowNull: false,
      defaultValue: '80mm',
      field: 'printer_width',
    },
    receiptFooter: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'receipt_footer',
    },
    openingCashBalance: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0.0,
      field: 'opening_cash_balance',
    },
    importedProductsCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'imported_products_count',
    },
    importedFileName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'imported_file_name',
    },
  },
  {
    tableName: 'tenants',
  }
);

module.exports = Tenant;
