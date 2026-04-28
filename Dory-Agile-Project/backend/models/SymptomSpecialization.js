import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SymptomSpecialization = sequelize.define('SymptomSpecialization', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  symptom_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'symptoms',
      key: 'id'
    }
  },
  specialization_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'specializations',
      key: 'id'
    }
  },
  relevance_weight: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 10
    }
  }
}, {
  tableName: 'symptom_specialization_mapping',
  timestamps: false
});

export default SymptomSpecialization;