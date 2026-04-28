import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const StockMutation = sequelize.define('StockMutation', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    branch_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    medicine_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    mutation_type: {
        type: DataTypes.ENUM('in', 'out'),
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    description: {
        type: DataTypes.STRING(255)
    }
}, {
    tableName: 'stock_mutations',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

export default StockMutation;