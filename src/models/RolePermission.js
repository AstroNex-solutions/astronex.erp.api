const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RolePermission = sequelize.define(
  'RolePermission',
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
    role: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    permissionsJson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'permissions_json',
    },
  },
  {
    tableName: 'role_permissions',
    indexes: [
      {
        unique: true,
        fields: ['tenant_id', 'role'],
      },
    ],
  }
);

module.exports = RolePermission;
