import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Branch = sequelize.define('Branch', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  province: { type: DataTypes.STRING(50) },
  address: { type: DataTypes.TEXT }
}, { tableName: 'branches', timestamps: false });

export default Branch;