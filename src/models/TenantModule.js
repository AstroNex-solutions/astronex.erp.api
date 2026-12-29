const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TenantModule = sequelize.define(
  'TenantModule',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
    },
    moduleId: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'module_id',
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_primary',
    },
    enabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: 'tenant_modules',
    indexes: [
      {
        unique: true,
        fields: ['tenant_id', 'module_id'],
      },
    ],
  }
);

module.exports = TenantModule;
