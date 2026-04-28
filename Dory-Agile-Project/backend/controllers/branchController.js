import { Branch, Medicine, BranchStock, sequelize } from '../models/index.js';

export const getAllBranches = async (req, res) => {
    try {
        const branches = await Branch.findAll({ order: [['id', 'ASC']] });
        res.json(branches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createBranch = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { name, province, address } = req.body;
        
        const existingBranch = await Branch.findOne({ where: { province } });
        if (existingBranch) {
            return res.status(400).json({ message: `Sudah ada cabang di provinsi ${province}. Hanya diperbolehkan 1 cabang per provinsi.` });
        }
        
        const newBranch = await Branch.create({ name, province, address }, { transaction: t });

        const allMedicines = await Medicine.findAll();
        
        if (allMedicines.length > 0) {
            const initialStocks = allMedicines.map(med => ({
                branch_id: newBranch.id,
                medicine_id: med.id,
                stock: 0
            }));
            await BranchStock.bulkCreate(initialStocks, { transaction: t });
        }

        await t.commit();
        res.status(201).json(newBranch);
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};

export const updateBranch = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, province, address } = req.body;

        const existingBranch = await Branch.findOne({ where: { province } });
        if (existingBranch && existingBranch.id !== parseInt(id)) {
             return res.status(400).json({ message: `Sudah ada cabang lain di provinsi ${province}. Hanya diperbolehkan 1 cabang per provinsi.` });
        }

        await Branch.update({ name, province, address }, { where: { id } });
        res.json({ message: "Data cabang berhasil diperbarui" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteBranch = async (req, res) => {
    try {
        const { id } = req.params;
        await Branch.destroy({ where: { id } });
        res.json({ message: "Cabang berhasil dihapus." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};