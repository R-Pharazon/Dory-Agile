import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const UploadedPrescription = sequelize.define('UploadedPrescription', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  patient_id: { type: DataTypes.INTEGER, allowNull: false },
  image_url: { type: DataTypes.STRING(255), allowNull: false },
  provinsi: { type: DataTypes.STRING(100) },
  alamat: { type: DataTypes.TEXT },
  catatan: { type: DataTypes.TEXT },
  medicine_details: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM('pending', 'approved', 'rejected', 'redeemed'), defaultValue: 'pending' },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'uploaded_prescriptions', timestamps: false });

export default UploadedPrescription;