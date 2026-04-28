import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const DoctorHospital = sequelize.define('DoctorHospital', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  doctor_id: { type: DataTypes.INTEGER, allowNull: false },
  hospital_id: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'doctor_hospitals', timestamps: false });

export default DoctorHospital;