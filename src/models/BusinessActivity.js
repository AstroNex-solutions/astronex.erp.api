const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BusinessActivity = sequelize.define(
  'BusinessActivity',
  {
    id: {
      type: DataTypes.STRING(64),
      primaryKey: true,
    },
    moduleId: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'module_id',
    },
    nameAr: {
      type: DataTypes.STRING(120),
      allowNull: false,
      field: 'name_ar',
    },
    nameEn: {
      type: DataTypes.STRING(120),
      allowNull: false,
      field: 'name_en',
    },
    descAr: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'desc_ar',
    },
    descEn: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'desc_en',
    },
    icon: {
      type: DataTypes.STRING(64),
      allowNull: false,
      defaultValue: 'LuStore',
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
  },
  {
    tableName: 'business_activities',
  }
);

module.exports = BusinessActivity;
