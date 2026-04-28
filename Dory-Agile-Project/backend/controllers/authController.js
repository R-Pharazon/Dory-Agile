import bcrypt from 'bcrypt';
import { User, Patient, Doctor } from '../models/index.js';

export const register = async (req, res) => {
    try {
        const { email, password, role, full_name, specialization_id, str_number, requested_hospital } = req.body;
        
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah terdaftar. Silakan gunakan email lain." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = await User.create({
            email,
            password: hashedPassword,
            role
        });

        if (role === 'patient') {
            await Patient.create({ 
                user_id: newUser.id, 
                full_name 
            });
        } else if (role === 'doctor') {
            await Doctor.create({ 
                user_id: newUser.id, 
                full_name,
                specialization_id: specialization_id ? parseInt(specialization_id) : null,
                str_number: str_number || null,
                requested_hospital: requested_hospital || null,
                str_file_url: req.file ? `/source/image/${req.file.filename}` : null,
                status: 'pending'
            });
        }

        res.status(201).json({ message: "Registrasi Berhasil! Data Anda akan diverifikasi oleh Admin." });
    } catch (error) {
        console.error("\n=== ERROR REGISTRASI ===");
        console.error(error);
        console.error("========================\n");
        res.status(500).json({ message: "Gagal memproses data. Cek terminal backend Anda!" });
    }
};

export const loginSimple = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ 
            where: { email },
            include: [
                { model: Patient },
                { model: Doctor }
            ]
        });

        if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

        if (user.role === 'doctor' && user.Doctor?.status === 'pending') {
            return res.status(403).json({ message: "Akun Anda masih dalam proses verifikasi oleh Admin. (sekitar 1-2 hari kerja)" });
        }
        
        if (user.role === 'doctor' && user.Doctor?.status === 'rejected') {
            return res.status(403).json({ message: "Maaf, pendaftaran akun dokter Anda ditolak." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Password salah" });

        res.json({
            userData: {
                id: user.id,
                email: user.email,
                role: user.role,
                branch_id: user.branch_id,
                profile: user.role === 'patient' ? user.Patient : user.Doctor
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};