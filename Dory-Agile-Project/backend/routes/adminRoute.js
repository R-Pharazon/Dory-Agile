import express from 'express';
import { 
    getBranchStock, updateBranchStock, 
    getBranchOrders, updateOrderStatus, 
    getPendingPrescriptions, verifyPrescription,
    rejectPrescription,
    getStockHistory
} from '../controllers/adminController.js';

const router = express.Router();

router.get('/stock/:branchId', getBranchStock);
router.put('/stock/:branchId/:medicineId', updateBranchStock);
router.get('/stock/:branchId/history/:medicineId', getStockHistory);

router.get('/orders/:branchId', getBranchOrders);
router.put('/orders/:orderId/status', updateOrderStatus);

router.get('/prescriptions/:branchId', getPendingPrescriptions);
router.put('/prescriptions/:id/verify', verifyPrescription);
router.put('/prescriptions/:id/reject', rejectPrescription);

export default router;