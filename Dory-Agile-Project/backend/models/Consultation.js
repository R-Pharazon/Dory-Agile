import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Consultation = sequelize.define('Consultation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  patient_id: { type: DataTypes.INTEGER, allowNull: false },
  doctor_id: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('waiting', 'ongoing', 'completed'), defaultValue: 'waiting' },
  consultation_fee: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  soap_notes: { type: DataTypes.TEXT },
  rating: { type: DataTypes.INTEGER },
  review: { type: DataTypes.TEXT },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  expires_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'consultations', timestamps: false });

export default Consultation;