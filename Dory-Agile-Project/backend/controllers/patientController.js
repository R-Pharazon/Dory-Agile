import { Patient, User } from '../models/index.js';

export const getPatientById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const patient = await Patient.findOne({
            where: { user_id: id },
            include: [{ model: User, attributes: ['email'] }]
        });

        if (!patient) {
            return res.status(404).json({ message: "Data pasien tidak ditemukan" });
        }

        res.json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updatePatientProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, phone, blood_type, address } = req.body;

        const patient = await Patient.findOne({ where: { user_id: id } });
        
        if (!patient) {
            return res.status(404).json({ message: "Data pasien tidak ditemukan" });
        }

        let updateData = { 
            full_name, 
            phone, 
            blood_type, 
            address 
        };

        if (req.file) {
            updateData.profile_picture = `/uploads/${req.file.filename}`;
        }

        await Patient.update(updateData, { where: { user_id: id } });

        res.json({ message: "Profil berhasil diperbarui", profile_picture: updateData.profile_picture });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};