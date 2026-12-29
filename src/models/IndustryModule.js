const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const IndustryModule = sequelize.define(
  'IndustryModule',
  {
    id: {
      type: DataTypes.STRING(64),
      primaryKey: true,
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
    shortDescAr: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'short_desc_ar',
    },
    shortDescEn: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'short_desc_en',
    },
    icon: {
      type: DataTypes.STRING(64),
      allowNull: false,
      defaultValue: 'LuBox',
    },
    addonsJson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'addons_json',
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
  },
  {
    tableName: 'industry_modules',
  }
);

module.exports = IndustryModule;
