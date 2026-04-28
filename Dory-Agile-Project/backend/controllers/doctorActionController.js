import { Consultation, Prescription, Medicine } from '../models/index.js';

export const submitSoapAndPrescription = async (req, res) => {
  try {
    const { consultationId, soapNotes, prescribedMedicines } = req.body;

    const consultation = await Consultation.findByPk(consultationId);
    if (!consultation) {
      return res.status(404).json({ message: "Data konsultasi tidak ditemukan" });
    }

    await Consultation.update(
      { 
        soap_notes: soapNotes, 
        status: 'completed' 
      },
      { where: { id: consultationId } }
    );

    if (prescribedMedicines && prescribedMedicines.length > 0) {
      await Prescription.create({
        consultation_id: consultationId,
        medicine_details: JSON.stringify(prescribedMedicines),
        status: 'active'
      });
    }

    res.status(200).json({ message: "Rekam medis dan resep berhasil disimpan!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMedicinesForPrescription = async (req, res) => {
  try {
    const medicines = await Medicine.findAll({
      attributes: ['id', 'name', 'price', 'medical_class'],
      order: [['name', 'ASC']]
    });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};