import { Symptom, Specialization, sequelize } from '../models/index.js';

export const getSymptoms = async (req, res) => {
    try {
        const symptoms = await Symptom.findAll();
        res.json(symptoms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMasterSymptoms = async (req, res) => {
    try {
        const symptoms = await Symptom.findAll({
            include: [{
                model: Specialization,
                as: 'related_specializations',
                through: { attributes: ['relevance_weight'] }
            }],
            order: [['body_part', 'ASC'], ['symptom_name', 'ASC']]
        });
        res.json(symptoms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const checkRecommendation = async (req, res) => {
    try {
        const { symptomIds } = req.body; 

        const data = await Symptom.findAll({
            where: { id: symptomIds },
            include: [{
                model: Specialization,
                as: 'related_specializations',
                through: { attributes: ['relevance_weight'] }
            }]
        });

        const scores = {};
        data.forEach(sym => {
            sym.related_specializations.forEach(spec => {
                const weight = spec.SymptomSpecializationMapping ? spec.SymptomSpecializationMapping.relevance_weight : (spec.SymptomSpecialization ? spec.SymptomSpecialization.relevance_weight : 1);
                scores[spec.name] = (scores[spec.name] || 0) + weight;
            });
        });

        if (Object.keys(scores).length === 0) return res.json(null);

        const topSpecialty = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);

        res.json({
            specialty: topSpecialty,
            score: scores[topSpecialty]
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createSymptom = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { body_part, symptom_name, mappings } = req.body;
        
        const symptom = await Symptom.create({ body_part, symptom_name }, { transaction: t });

        if (mappings && mappings.length > 0) {
            for (let map of mappings) {
                await sequelize.query(
                    `INSERT INTO symptom_specialization_mapping (symptom_id, specialization_id, relevance_weight) VALUES (?, ?, ?)`,
                    { replacements: [symptom.id, map.specialization_id, map.weight], transaction: t }
                );
            }
        }
        await t.commit();
        res.status(201).json(symptom);
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};

export const updateSymptom = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { body_part, symptom_name, mappings } = req.body;

        await Symptom.update({ body_part, symptom_name }, { where: { id }, transaction: t });

        await sequelize.query(
            `DELETE FROM symptom_specialization_mapping WHERE symptom_id = ?`,
            { replacements: [id], transaction: t }
        );

        if (mappings && mappings.length > 0) {
            for (let map of mappings) {
                await sequelize.query(
                    `INSERT INTO symptom_specialization_mapping (symptom_id, specialization_id, relevance_weight) VALUES (?, ?, ?)`,
                    { replacements: [id, map.specialization_id, map.weight], transaction: t }
                );
            }
        }
        await t.commit();
        res.json({ message: "Symptom updated successfully" });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};

export const deleteSymptom = async (req, res) => {
    try {
        const { id } = req.params;
        await Symptom.destroy({ where: { id } });
        res.json({ message: "Symptom deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};