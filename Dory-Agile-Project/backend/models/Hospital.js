import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Hospital = sequelize.define('Hospital', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  address: { type: DataTypes.TEXT },
  city: { type: DataTypes.STRING(100) }
}, { tableName: 'hospitals', timestamps: false });

export default Hospital;