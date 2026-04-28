import { Hospital } from '../models/index.js';

export const getAllHospitals = async (req, res) => {
    try {
        const hospitals = await Hospital.findAll({ order: [['id', 'ASC']] });
        res.json(hospitals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createHospital = async (req, res) => {
    try {
        const { name, address, city } = req.body;
        const newHospital = await Hospital.create({ name, address, city });
        res.status(201).json(newHospital);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateHospital = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, city } = req.body;
        await Hospital.update({ name, address, city }, { where: { id } });
        res.json({ message: "Data rumah sakit berhasil diperbarui" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteHospital = async (req, res) => {
    try {
        const { id } = req.params;
        await Hospital.destroy({ where: { id } });
        res.json({ message: "Rumah sakit berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};