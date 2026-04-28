import { DataTypes, ENUM } from 'sequelize';
import sequelize from '../config/database.js';

const Prescription = sequelize.define('Prescription', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  consultation_id: { type: DataTypes.INTEGER, allowNull: false },
  medicine_details: { type: DataTypes.TEXT },
  status: { type: ENUM('active', 'redeemed'), defaultValue: 'active' },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'prescriptions', timestamps: false });

export default Prescription;