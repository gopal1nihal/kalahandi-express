import express from 'express';
import { checkoutPayment, verifyPayment } from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/checkout', protect, checkoutPayment);
router.post('/verify', protect, verifyPayment);

export default router;
