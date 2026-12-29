const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PlatformVisit = sequelize.define(
  'PlatformVisit',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sessionId: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: 'session_id',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'tenant_id',
    },
    path: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    pageTitle: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: 'page_title',
    },
    source: {
      type: DataTypes.STRING(80),
      allowNull: false,
      defaultValue: 'direct',
    },
    referrer: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    countryCode: {
      type: DataTypes.STRING(8),
      allowNull: false,
      defaultValue: 'SA',
      field: 'country_code',
    },
    deviceType: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'desktop',
      field: 'device_type',
    },
    browser: {
      type: DataTypes.STRING(60),
      allowNull: false,
      defaultValue: 'Chrome',
    },
    ipAddress: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: 'ip_address',
    },
  },
  {
    tableName: 'platform_visits',
    timestamps: true,
    updatedAt: false,
  }
);

module.exports = PlatformVisit;
