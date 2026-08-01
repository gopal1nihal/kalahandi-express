import express from 'express';
import { createOrder, getOrderById, getMyOrders, getStoreOrders, updateOrderStatus } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('customer'), createOrder);

router.get('/my-orders', protect, getMyOrders);
router.get('/store/:storeId', protect, authorize('merchant', 'admin'), getStoreOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.put('/:id/status', protect, authorize('merchant', 'rider', 'admin'), updateOrderStatus);

export default router;
