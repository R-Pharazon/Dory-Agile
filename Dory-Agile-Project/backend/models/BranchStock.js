import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const BranchStock = sequelize.define('BranchStock', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  branch_id: { type: DataTypes.INTEGER, allowNull: false },
  medicine_id: { type: DataTypes.INTEGER, allowNull: false },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'branch_stock', timestamps: false });

export default BranchStock;