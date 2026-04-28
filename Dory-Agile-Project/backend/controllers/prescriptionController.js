import { Prescription, Consultation, Doctor, Specialization, Patient, UploadedPrescription } from '../models/index.js';

export const getDigitalPrescriptions = async (req, res) => {
    try {
        const { userId } = req.params;
        const patient = await Patient.findOne({ where: { user_id: userId } });
        if (!patient) return res.status(404).json({ message: "Pasien tidak ditemukan" });

        const consultationPrescriptions = await Prescription.findAll({
            include: [{
                model: Consultation,
                where: { patient_id: patient.id },
                include: [{ model: Doctor, include: [{ model: Specialization }] }]
            }]
        });

        const uploadedPrescriptions = await UploadedPrescription.findAll({
            where: { patient_id: patient.id } 
        });

        let formatted = [];

        consultationPrescriptions.forEach(p => {
            let obatStr = '';
            try {
                const parsed = JSON.parse(p.medicine_details);
                obatStr = parsed.map(o => o.name).join(', ');
            } catch(e){}
            
            formatted.push({
                id: `RSP-00${p.id}`,
                raw_obat: p.medicine_details,
                doctor: p.Consultation.Doctor.full_name,
                spesialis: p.Consultation.Doctor.Specialization.name,
                tanggal: new Date(p.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
                status: p.status === 'redeemed' ? 'Sudah Ditebus' : 'Berlaku',
                obat: obatStr
            });
        });

        uploadedPrescriptions.forEach(u => {
            let obatStr = '';
            let statusResep = 'Sedang ditinjau';
            if (u.status === 'approved') statusResep = 'Berlaku';
            if (u.status === 'rejected') statusResep = 'Ditolak';
            if (u.status === 'redeemed') statusResep = 'Sudah Ditebus';

            if ((u.status === 'approved' || u.status === 'redeemed') && u.medicine_details) {
                try {
                    const parsed = JSON.parse(u.medicine_details);
                    obatStr = parsed.map(o => o.name).join(', ');
                } catch(e){}
            }

            formatted.push({
                id: `UPL-00${u.id}`,
                raw_obat: u.medicine_details,
                doctor: 'Apoteker HiDoc',
                spesialis: 'Verifikasi Resep Fisik',
                tanggal: new Date(u.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
                status: statusResep,
                obat: obatStr || '-',
                image_url: u.image_url 
            });
        });

        formatted.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const uploadPhysicalPrescription = async (req, res) => {
    try {
        const { userId, provinsi, alamat, catatan } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';
        if (!imageUrl) return res.status(400).json({ message: "Gambar tidak ditemukan" });
        const patient = await Patient.findOne({ where: { user_id: userId } });
        if (!patient) return res.status(404).json({ message: "Pasien tidak ditemukan" });

        await UploadedPrescription.create({
            patient_id: patient.id,
            image_url: imageUrl,
            provinsi,
            alamat,
            catatan,
            status: 'pending'
        });
        res.status(201).json({ message: "Resep fisik berhasil diunggah" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};