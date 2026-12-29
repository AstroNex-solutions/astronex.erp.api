const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ActiveSession = sequelize.define(
  'ActiveSession',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sessionId: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
      field: 'session_id',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
    },
    userName: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: 'user_name',
    },
    userEmail: {
      type: DataTypes.STRING(160),
      allowNull: true,
      field: 'user_email',
    },
    userRole: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: 'user_role',
    },
    tenantName: {
      type: DataTypes.STRING(160),
      allowNull: true,
      field: 'tenant_name',
    },
    currentPath: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '/',
      field: 'current_path',
    },
    source: {
      type: DataTypes.STRING(80),
      allowNull: false,
      defaultValue: 'direct',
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
    lastSeenAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'last_seen_at',
    },
  },
  {
    tableName: 'active_sessions',
    timestamps: true,
  }
);

module.exports = ActiveSession;
