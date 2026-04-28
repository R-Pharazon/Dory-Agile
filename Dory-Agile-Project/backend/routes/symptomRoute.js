import express from 'express';
import { getSymptoms, getMasterSymptoms, checkRecommendation, createSymptom, updateSymptom, deleteSymptom } from '../controllers/symptomController.js';

const router = express.Router();

router.get('/', getSymptoms);
router.get('/master', getMasterSymptoms);
router.post('/check', checkRecommendation);
router.post('/', createSymptom);
router.put('/:id', updateSymptom);
router.delete('/:id', deleteSymptom);

export default router;