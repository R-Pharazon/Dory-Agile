import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatMessage = sequelize.define('ChatMessage', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  consultation_id: { type: DataTypes.INTEGER, allowNull: false },
  sender_role: { type: DataTypes.ENUM('patient', 'doctor'), allowNull: false },
  message: { type: DataTypes.TEXT },
  image_url: { type: DataTypes.STRING(255) },
  sent_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'chat_messages', timestamps: false });

export default ChatMessage;