const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StaffMember = sequelize.define(
  'StaffMember',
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
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(32),
      allowNull: true,
    },
    role: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'cashier',
    },
    permissionsJson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'permissions_json',
    },
  },
  {
    tableName: 'staff_members',
  }
);

module.exports = StaffMember;
