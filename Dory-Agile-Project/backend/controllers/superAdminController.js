import { Doctor, User, Specialization, Hospital, DoctorHospital, Patient, Branch, Order, Consultation, DoctorWithdrawal, sequelize } from '../models/index.js';

export const getPendingDoctors = async (req, res) => {
    try {
        const pendingDoctors = await Doctor.findAll({
            where: { status: 'pending' },
            include: [
                { model: User, attributes: ['email'] },
                { model: Specialization, attributes: ['name'] }
            ],
            order: [['id', 'ASC']]
        });
        res.json(pendingDoctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const verifyDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { action, hospital_id } = req.body; 

        const doctor = await Doctor.findByPk(id);
        if (!doctor) return res.status(404).json({ message: "Data dokter tidak ditemukan" });

        if (action === 'approve') {
            doctor.status = 'active';
            await doctor.save();

            if (hospital_id) {
                await DoctorHospital.create({
                    doctor_id: doctor.id,
                    hospital_id: hospital_id
                });
            }
            res.json({ message: "Dokter berhasil diverifikasi dan diaktifkan!" });
        } else if (action === 'reject') {
            doctor.status = 'rejected';
            await doctor.save();
            res.json({ message: "Pendaftaran dokter telah ditolak." });
        } else {
            res.status(400).json({ message: "Aksi tidak valid" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllHospitals = async (req, res) => {
    try {
        const hospitals = await Hospital.findAll({ order: [['name', 'ASC']] });
        res.json(hospitals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getDashboardStats = async (req, res) => {
    try {
        const [totalDoctor, totalPatient, totalBranch, pendingDocCount] = await Promise.all([
            Doctor.count({ where: { status: 'active' } }),
            Patient.count(),
            Branch.count(),
            Doctor.count({ where: { status: 'pending' } })
        ]);

        // Pendapatan Platform dari Transaksi Obat (100%)
        const orders = await Order.findAll({
            where: { status: ['paid', 'processing', 'shipped', 'completed'] },
            attributes: ['total_price'],
            raw: true
        });
        const totalOrderRevenue = orders.reduce((sum, order) => sum + Number(order.total_price), 0);

        // Pendapatan Platform dari Konsultasi (HANYA 20%)
        const consultations = await Consultation.findAll({
            where: { status: ['ongoing', 'completed'] },
            attributes: ['consultation_fee'],
            raw: true
        });
        const totalConsultationGross = consultations.reduce((sum, c) => sum + Number(c.consultation_fee), 0);
        const platformConsultationRevenue = totalConsultationGross * 0.2; // Platform ambil 20%

        const totalRevenue = totalOrderRevenue + platformConsultationRevenue;

        const recentDoctors = await Doctor.findAll({
            where: { status: 'pending' },
            limit: 5,
            order: [['id', 'ASC']],
            include: [{ model: Specialization, attributes: ['name'] }]
        });

        res.json({
            stats: {
                totalDoctor,
                totalPatient,
                totalBranch,
                pendingDoc: pendingDocCount,
                totalRevenue
            },
            recentDoctors: recentDoctors || []
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- FUNGSI MANAJEMEN PENARIKAN DANA (WITHDRAWAL) ---

export const getAllWithdrawals = async (req, res) => {
    try {
        const withdrawals = await DoctorWithdrawal.findAll({
            include: [{
                model: Doctor,
                attributes: ['full_name', 'str_number', 'profile_picture']
            }],
            order: [
                [sequelize.literal("CASE WHEN DoctorWithdrawal.status = 'pending' THEN 1 ELSE 2 END"), 'ASC'],
                ['requested_at', 'DESC']
            ]
        });
        res.json(withdrawals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateWithdrawalStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; 

        const withdrawal = await DoctorWithdrawal.findByPk(id);
        if (!withdrawal) {
            return res.status(404).json({ message: "Data penarikan tidak ditemukan" });
        }

        withdrawal.status = status;
        withdrawal.processed_at = new Date();
        await withdrawal.save();

        res.json({ message: `Status penarikan berhasil diubah menjadi ${status}` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};