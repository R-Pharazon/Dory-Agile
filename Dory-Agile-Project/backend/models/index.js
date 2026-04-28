import sequelize from '../config/database.js';
import User from './User.js';
import Patient from './Patient.js';
import Doctor from './Doctor.js';
import Specialization from './Specialization.js';
import Hospital from './Hospital.js';
import DoctorHospital from './DoctorHospital.js';
import DoctorEducation from './DoctorEducation.js';
import Consultation from './Consultation.js';
import ChatMessage from './ChatMessage.js';
import Schedule from './Schedule.js';
import Category from './Category.js';
import Medicine from './Medicine.js';
import Branch from './Branch.js';
import BranchStock from './BranchStock.js';
import Prescription from './Prescription.js';
import UploadedPrescription from './UploadedPrescription.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';
import Symptom from './Symptom.js';
import SymptomSpecialization from './SymptomSpecialization.js';
import MedicationReminder from './MedicationReminder.js';
import StockMutation from './StockMutation.js';
import CartItem from './CartItem.js';
import DoctorWithdrawal from './DoctorWithdrawal.js';

User.hasOne(Patient, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Patient.belongsTo(User, { foreignKey: 'user_id' });

User.hasOne(Doctor, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Doctor.belongsTo(User, { foreignKey: 'user_id' });

Branch.hasMany(User, { foreignKey: 'branch_id', onDelete: 'SET NULL' });
User.belongsTo(Branch, { foreignKey: 'branch_id' });

Specialization.hasMany(Doctor, { foreignKey: 'specialization_id', onDelete: 'SET NULL' });
Doctor.belongsTo(Specialization, { foreignKey: 'specialization_id' });

Doctor.belongsToMany(Hospital, { through: DoctorHospital, foreignKey: 'doctor_id' });
Hospital.belongsToMany(Doctor, { through: DoctorHospital, foreignKey: 'hospital_id' });

Doctor.hasMany(DoctorEducation, { foreignKey: 'doctor_id' });
DoctorEducation.belongsTo(Doctor, { foreignKey: 'doctor_id' });

Patient.hasMany(Consultation, { foreignKey: 'patient_id' });
Consultation.belongsTo(Patient, { foreignKey: 'patient_id' });

Doctor.hasMany(Consultation, { foreignKey: 'doctor_id' });
Consultation.belongsTo(Doctor, { foreignKey: 'doctor_id' });

Consultation.hasMany(ChatMessage, { foreignKey: 'consultation_id', onDelete: 'CASCADE' });
ChatMessage.belongsTo(Consultation, { foreignKey: 'consultation_id' });

Doctor.hasMany(Schedule, { foreignKey: 'doctor_id', onDelete: 'CASCADE' });
Schedule.belongsTo(Doctor, { foreignKey: 'doctor_id' });

Consultation.hasOne(Prescription, { foreignKey: 'consultation_id', onDelete: 'CASCADE' });
Prescription.belongsTo(Consultation, { foreignKey: 'consultation_id' });

Patient.hasMany(UploadedPrescription, { foreignKey: 'patient_id', onDelete: 'CASCADE' });
UploadedPrescription.belongsTo(Patient, { foreignKey: 'patient_id' });

Patient.hasMany(MedicationReminder, { foreignKey: 'patient_id', onDelete: 'CASCADE' });
MedicationReminder.belongsTo(Patient, { foreignKey: 'patient_id' });

Category.hasMany(Category, { as: 'subCategories', foreignKey: 'parent_id', onDelete: 'CASCADE' });
Category.belongsTo(Category, { as: 'parentCategory', foreignKey: 'parent_id' });

Category.hasMany(Medicine, { foreignKey: 'category_id', onDelete: 'SET NULL' });
Medicine.belongsTo(Category, { foreignKey: 'category_id' });

Branch.belongsToMany(Medicine, { through: BranchStock, foreignKey: 'branch_id' });
Medicine.belongsToMany(Branch, { through: BranchStock, foreignKey: 'medicine_id' });

BranchStock.belongsTo(Medicine, { foreignKey: 'medicine_id' });
Medicine.hasMany(BranchStock, { foreignKey: 'medicine_id', onDelete: 'CASCADE' });

BranchStock.belongsTo(Branch, { foreignKey: 'branch_id' });
Branch.hasMany(BranchStock, { foreignKey: 'branch_id', onDelete: 'CASCADE' });

Patient.hasMany(Order, { foreignKey: 'patient_id' });
Order.belongsTo(Patient, { foreignKey: 'patient_id' });

Branch.hasMany(Order, { foreignKey: 'branch_id', onDelete: 'SET NULL' });
Order.belongsTo(Branch, { foreignKey: 'branch_id' });

Order.hasMany(OrderItem, { foreignKey: 'order_id', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

Medicine.hasMany(OrderItem, { foreignKey: 'medicine_id', onDelete: 'SET NULL' });
OrderItem.belongsTo(Medicine, { foreignKey: 'medicine_id' });

Symptom.belongsToMany(Specialization, { through: SymptomSpecialization, foreignKey: 'symptom_id', as: 'related_specializations' });
Specialization.belongsToMany(Symptom, { through: SymptomSpecialization, foreignKey: 'specialization_id' });

StockMutation.belongsTo(Branch, { foreignKey: 'branch_id' }); 
StockMutation.belongsTo(Medicine, { foreignKey: 'medicine_id' });

Patient.hasMany(CartItem, { foreignKey: 'patient_id' });
CartItem.belongsTo(Patient, { foreignKey: 'patient_id' });

Medicine.hasMany(CartItem, { foreignKey: 'medicine_id' });
CartItem.belongsTo(Medicine, { foreignKey: 'medicine_id' });

Doctor.hasMany(DoctorWithdrawal, { foreignKey: 'doctor_id', onDelete: 'CASCADE' });
DoctorWithdrawal.belongsTo(Doctor, { foreignKey: 'doctor_id' });

export {
  sequelize,
  User, Patient, Doctor, Specialization, Hospital, DoctorHospital, DoctorEducation,
  Consultation, ChatMessage, Schedule,
  Category, Medicine, Branch, BranchStock,
  Prescription, UploadedPrescription, Order, OrderItem,
  Symptom, SymptomSpecialization, MedicationReminder,
  StockMutation, CartItem, DoctorWithdrawal
};