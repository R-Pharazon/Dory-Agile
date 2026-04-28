import express from 'express';
import { getAllHospitals, createHospital, updateHospital, deleteHospital } from '../controllers/hospitalController.js';

const router = express.Router();

router.get('/', getAllHospitals);
router.post('/', createHospital);
router.put('/:id', updateHospital);
router.delete('/:id', deleteHospital);

export default router;