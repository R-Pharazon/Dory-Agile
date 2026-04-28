import {DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Order = sequelize.define("Order",{
  id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true},
  patient_id: {type: DataTypes.INTEGER, allowNull: false},
  branch_id: {type: DataTypes.INTEGER},
  province: {type: DataTypes.STRING(100)},
  shipping_fee: {type: DataTypes.DECIMAL(10, 2), defaultValue: 0},
  total_price: {type: DataTypes.DECIMAL(10, 2)},
  status: {type: DataTypes.ENUM("pending", "paid", "processing", "shipped", "completed"), defaultValue: "pending"},
  payment_method: {type: DataTypes.STRING(50), allowNull: true},
  address_delivery: {type: DataTypes.TEXT},
  prescription_id: {type: DataTypes.STRING(50), allowNull: true},
  ordered_at: {type: DataTypes.DATE, defaultValue: DataTypes.NOW},
}, {tableName: "orders",timestamps: false});

export default Order;
