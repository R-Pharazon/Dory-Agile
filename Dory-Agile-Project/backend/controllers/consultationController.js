import { Consultation, Patient, Doctor, Specialization, Prescription } from '../models/index.js';

export const getUserConsultations = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const patient = await Patient.findOne({ where: { user_id: userId } });
        if (!patient) return res.status(404).json({ message: "Pasien tidak ditemukan" });

        const consultations = await Consultation.findAll({
            where: { patient_id: patient.id, status: 'completed' },
            include: [
                {
                    model: Doctor,
                    attributes: ['full_name', 'profile_picture'],
                    include: [{ model: Specialization, attributes: ['name'] }]
                },
                {
                    model: Prescription,
                    attributes: ['id', 'medicine_details']
                }
            ],
            order: [['created_at', 'DESC']]
        });

        res.json(consultations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};