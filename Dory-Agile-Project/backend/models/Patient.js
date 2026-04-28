import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Patient = sequelize.define('Patient', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  full_name: { type: DataTypes.STRING(100) },
  profile_picture: { type: DataTypes.STRING(255), defaultValue: 'default-patient.png' },
  phone: { type: DataTypes.STRING(20) },
  address: { type: DataTypes.TEXT },
  blood_type: { type: DataTypes.STRING(5) },
  hi_coins: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'patients', timestamps: false });

export default Patient;