import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const DoctorEducation = sequelize.define('DoctorEducation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  doctor_id: { type: DataTypes.INTEGER, allowNull: false },
  degree: { type: DataTypes.STRING(100), allowNull: false },
  university: { type: DataTypes.STRING(255), allowNull: false },
  graduation_year: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'doctor_educations', timestamps: false });

export default DoctorEducation;