const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define(
  'Category',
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
    nameEn: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: 'name_en',
    },
    moduleId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: 'module_id',
    },
    activityId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: 'activity_id',
    },
    color: {
      type: DataTypes.STRING(24),
      allowNull: false,
      defaultValue: '#0066FF',
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_default',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    tableName: 'categories',
  }
);

module.exports = Category;
