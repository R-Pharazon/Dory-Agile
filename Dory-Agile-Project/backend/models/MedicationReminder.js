import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const MedicationReminder = sequelize.define('MedicationReminder', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    patient_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    medicine_name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    dosage: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    rules: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    reminder_times: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'medication_reminders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

export default MedicationReminder;