import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const DoctorWithdrawal = sequelize.define('DoctorWithdrawal', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  doctor_id: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  bank_name: { type: DataTypes.STRING(50), allowNull: false },
  account_number: { type: DataTypes.STRING(50), allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), defaultValue: 'pending' },
  requested_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  processed_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'doctor_withdrawals', timestamps: false });

export default DoctorWithdrawal;