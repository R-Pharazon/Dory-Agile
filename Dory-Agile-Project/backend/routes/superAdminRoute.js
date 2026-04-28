import express from 'express';
import { getPendingDoctors, verifyDoctor, getAllHospitals, getDashboardStats, getAllWithdrawals, updateWithdrawalStatus } from '../controllers/superAdminController.js';

const router = express.Router();

router.get('/doctors/pending', getPendingDoctors);
router.put('/doctors/verify/:id', verifyDoctor);
router.get('/hospitals', getAllHospitals);
router.get('/dashboard-stats', getDashboardStats);

// Rute Withdrawal
router.get('/withdrawals', getAllWithdrawals);
router.put('/withdrawals/:id', updateWithdrawalStatus);

export default router;