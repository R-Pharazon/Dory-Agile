import { MedicationReminder, Patient } from '../models/index.js';

export const getRemindersByPatient = async (req, res) => {
    try {
        const { patientId } = req.params; 
        
        const patient = await Patient.findOne({ where: { user_id: patientId } });
        if (!patient) return res.json([]);

        const reminders = await MedicationReminder.findAll({
            where: { patient_id: patient.id },
            order: [['created_at', 'DESC']]
        });
        res.json(reminders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createReminder = async (req, res) => {
    try {
        const { patient_id, medicine_name, dosage, rules, reminder_times } = req.body;
        
        const patient = await Patient.findOne({ where: { user_id: patient_id } });
        if (!patient) return res.status(404).json({ message: "Pasien tidak ditemukan" });

        const newReminder = await MedicationReminder.create({
            patient_id: patient.id,
            medicine_name,
            dosage,
            rules,
            reminder_times
        });
        res.status(201).json(newReminder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateReminder = async (req, res) => {
    try {
        const { id } = req.params;
        const { medicine_name, dosage, rules, reminder_times, is_active } = req.body;
        await MedicationReminder.update({
            medicine_name,
            dosage,
            rules,
            reminder_times,
            is_active
        }, { where: { id } });
        res.json({ message: "Success" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const toggleReminderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const reminder = await MedicationReminder.findByPk(id);
        if (!reminder) return res.status(404).json({ message: "Not found" });
        
        reminder.is_active = !reminder.is_active;
        await reminder.save();
        
        res.json({ is_active: reminder.is_active });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteReminder = async (req, res) => {
    try {
        const { id } = req.params;
        await MedicationReminder.destroy({ where: { id } });
        res.json({ message: "Deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};