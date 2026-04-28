import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Schedule = sequelize.define('Schedule', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  doctor_id: { type: DataTypes.INTEGER, allowNull: false },
  hari: { type: DataTypes.ENUM('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'), allowNull: false },
  jam_mulai: { type: DataTypes.TIME, allowNull: false },
  jam_selesai: { type: DataTypes.TIME, allowNull: false },
  kuota_pasien: { type: DataTypes.INTEGER, defaultValue: 10 },
  status: { type: DataTypes.ENUM('Aktif', 'Libur'), defaultValue: 'Aktif' },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'schedules', timestamps: false });

export default Schedule;