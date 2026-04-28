import express from 'express';
import { submitSoapAndPrescription, getMedicinesForPrescription } from '../controllers/doctorActionController.js';

const router = express.Router();

router.get('/medicines', getMedicinesForPrescription);
router.post('/submit-record', submitSoapAndPrescription);

export default router;