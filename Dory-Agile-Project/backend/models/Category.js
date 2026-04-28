import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Category = sequelize.define('Category', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  parent_id: { type: DataTypes.INTEGER, defaultValue: null },
  name: { type: DataTypes.STRING(100), allowNull: false },
  icon_class: { type: DataTypes.STRING(255) },
  description: { type: DataTypes.TEXT }
}, { tableName: 'categories', timestamps: false });

export default Category;