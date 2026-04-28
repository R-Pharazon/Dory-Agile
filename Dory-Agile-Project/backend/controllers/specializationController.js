import { Specialization } from '../models/index.js';

export const getAllSpecializations = async (req, res) => {
    try {
        const specializations = await Specialization.findAll({ order: [['id', 'ASC']] });
        res.json(specializations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createSpecialization = async (req, res) => {
    try {
        const { name, description } = req.body;
        const icon_url = req.file ? `/uploads/${req.file.filename}` : '';
        
        const newSpec = await Specialization.create({ name, description, icon_url });
        res.status(201).json(newSpec);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateSpecialization = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        
        let updateData = { name, description };
        if (req.file) {
            updateData.icon_url = `/uploads/${req.file.filename}`;
        }

        await Specialization.update(updateData, { where: { id } });
        res.json({ message: "Spesialisasi berhasil diperbarui" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteSpecialization = async (req, res) => {
    try {
        const { id } = req.params;
        await Specialization.destroy({ where: { id } });
        res.json({ message: "Spesialisasi berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};