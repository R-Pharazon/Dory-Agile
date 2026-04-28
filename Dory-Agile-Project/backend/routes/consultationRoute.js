import express from 'express';
import { getUserConsultations } from '../controllers/consultationController.js';

const router = express.Router();

router.get('/user/:userId', getUserConsultations);

export default router;