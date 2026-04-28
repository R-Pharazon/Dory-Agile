import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Specialization = sequelize.define('Specialization', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
  icon_url: { type: DataTypes.STRING(255) }
}, { tableName: 'specializations', timestamps: false });

export default Specialization;