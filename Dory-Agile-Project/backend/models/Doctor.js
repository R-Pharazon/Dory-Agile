import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Doctor = sequelize.define('Doctor', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  full_name: { type: DataTypes.STRING(100) },
  profile_picture: { type: DataTypes.STRING(255), defaultValue: 'default-doctor.png' },
  specialization_id: { type: DataTypes.INTEGER },
  str_number: { type: DataTypes.STRING(50) },
  str_file_url: { type: DataTypes.STRING(255) },
  requested_hospital: { type: DataTypes.STRING(150) },
  experience_years: { type: DataTypes.INTEGER },
  bio: { type: DataTypes.TEXT, defaultValue: null},
  price_per_session: { type: DataTypes.DECIMAL(10, 2) },
  status: { type: DataTypes.ENUM('pending', 'active', 'rejected', 'inactive'), defaultValue: 'pending' }
}, { tableName: 'doctors', timestamps: false });

export default Doctor;