import bcrypt from 'bcrypt';
import { User, Branch } from '../models/index.js';

export const getBranchAdmins = async (req, res) => {
    try {
        const admins = await User.findAll({
            where: { role: 'branch admin' },
            attributes: ['id', 'email', 'branch_id', 'created_at'],
            order: [['id', 'ASC']]
        });
        res.json(admins);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBranchesList = async (req, res) => {
    try {
        const branches = await Branch.findAll({ order: [['name', 'ASC']] });
        res.json(branches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createBranchAdmin = async (req, res) => {
    try {
        const { email, password, branch_id } = req.body;
        
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: "Email sudah terdaftar. Gunakan email lain." });

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({
            email,
            password: hashedPassword,
            role: 'branch admin',
            branch_id: branch_id || null
        });

        res.status(201).json({ message: "Akun Admin Cabang berhasil dibuat!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateBranchAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, password, branch_id } = req.body;
        
        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: "Akun tidak ditemukan" });

        user.email = email;
        user.branch_id = branch_id || null;
        
        if (password && password.trim() !== "") {
            user.password = await bcrypt.hash(password, 10);
        }
        
        await user.save();
        res.json({ message: "Data Admin Cabang berhasil diperbarui!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteBranchAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        await User.destroy({ where: { id } });
        res.json({ message: "Akun berhasil dihapus." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};