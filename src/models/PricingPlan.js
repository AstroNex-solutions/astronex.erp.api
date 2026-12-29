const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PricingPlan = sequelize.define(
  'PricingPlan',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    countryCode: {
      type: DataTypes.STRING(4),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(8),
      allowNull: false,
    },
    currencySymbol: {
      type: DataTypes.STRING(16),
      allowNull: false,
    },
    planKey: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    nameAr: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    nameEn: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    taglineAr: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    taglineEn: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    usersRangeAr: {
      type: DataTypes.STRING(80),
      allowNull: true,
    },
    usersRangeEn: {
      type: DataTypes.STRING(80),
      allowNull: true,
    },
    monthlyPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    semiAnnualPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    annualPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    semiAnnualDiscount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
    },
    annualDiscount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 20,
    },
    isCustomContact: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isPopular: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    featuresArJson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    featuresEnJson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
  },
  {
    tableName: 'pricing_plans',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['country_code', 'plan_key'],
      },
    ],
  }
);

module.exports = PricingPlan;
