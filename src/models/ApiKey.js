const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ApiKey = sequelize.define(
  'ApiKey',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    keyPrefix: {
      type: DataTypes.STRING(24),
      allowNull: false,
      field: 'key_prefix',
    },
    keyHash: {
      type: DataTypes.STRING(128),
      allowNull: false,
      unique: true,
      field: 'key_hash',
    },
    scopesJson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: ['products:read', 'orders:write', 'orders:read', 'invoices:read', 'purchases:read', 'customers:read', 'customers:write'],
      field: 'scopes_json',
    },
    webhookUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'webhook_url',
    },
    webhookSecret: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: 'webhook_secret',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
    lastUsedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_used_at',
    },
  },
  {
    tableName: 'api_keys',
  }
);

module.exports = ApiKey;
