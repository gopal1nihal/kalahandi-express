import express from 'express';
import { approveStore, verifyRiderDocs, getAllRiders, createCoupon, getCoupons, getAdminDashboard } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.put('/stores/:storeId/approve', approveStore);
router.get('/riders', getAllRiders);
router.put('/riders/:riderId/verify', verifyRiderDocs);

router.route('/coupons')
  .post(createCoupon)
  .get(getCoupons);

export default router;
