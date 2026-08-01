import express from 'express';
import { uploadPrescription, verifyPrescription, getStorePrescriptions } from '../controllers/prescriptionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('customer'), uploadPrescription);

router.put('/:id/verify', protect, authorize('merchant', 'admin'), verifyPrescription);
router.get('/store/:storeId', protect, authorize('merchant', 'admin'), getStorePrescriptions);

export default router;
