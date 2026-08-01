import express from 'express';
import { createStore, getStores, getStoreById, toggleStoreOpen } from '../controllers/storeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('merchant', 'admin'), createStore)
  .get(getStores);

router.route('/:id')
  .get(getStoreById);

router.put('/:id/toggle-open', protect, authorize('merchant', 'admin'), toggleStoreOpen);

export default router;
