const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AdminGoal = sequelize.define(
  'AdminGoal',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    annualMerchantsTarget: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 300,
      field: 'annual_merchants_target',
    },
    annualRevenueTarget: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'annual_revenue_target',
    },
    distributionMode: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'equal',
      field: 'distribution_mode',
    },
    monthlyTargetsJson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'monthly_targets_json',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'admin_goals',
    timestamps: true,
  }
);

module.exports = AdminGoal;
