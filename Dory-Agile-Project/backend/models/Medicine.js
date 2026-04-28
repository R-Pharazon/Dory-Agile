import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Medicine = sequelize.define('Medicine', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  category_id: { type: DataTypes.INTEGER, allowNull: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  medical_class: { type: DataTypes.ENUM('bebas', 'bebas_terbatas', 'keras', 'non_obat'), defaultValue: 'non_obat' },
  description: { type: DataTypes.TEXT },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  discount: { type: DataTypes.DECIMAL(10, 2) },
  image_url: { type: DataTypes.STRING(255) }
}, { tableName: 'medicines', timestamps: false });

export default Medicine;