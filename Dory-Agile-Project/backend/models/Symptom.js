import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Symptom = sequelize.define('Symptom', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  body_part: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  symptom_name: {
    type: DataTypes.STRING(150),
    allowNull: false
  }
}, {
  tableName: 'symptoms',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

export default Symptom;