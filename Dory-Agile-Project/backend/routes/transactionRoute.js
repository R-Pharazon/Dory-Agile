import express from 'express';
import { createTransaction, getUserOrders, cancelTransaction, simulatePayment } from '../controllers/transactionController.js';

const router = express.Router();

router.get('/user/:userId', getUserOrders);
router.post('/', createTransaction);
router.delete('/:id', cancelTransaction);
router.put('/:id/pay', simulatePayment);

export default router;