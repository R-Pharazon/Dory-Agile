import express from 'express';
import { getCart, addToCart, updateCartItemQty, removeFromCart, clearCart } from '../controllers/cartController.js';

const router = express.Router();

router.get('/:userId', getCart);
router.post('/:userId', addToCart);
router.put('/item/:cartItemId', updateCartItemQty);
router.delete('/item/:cartItemId', removeFromCart);
router.delete('/clear/:userId', clearCart);

export default router;