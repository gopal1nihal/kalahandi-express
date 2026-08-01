import express from 'express';
import { registerRiderDocs, toggleAvailability, respondToOrderOffer, getRiderDashboard, updateRiderLocation, updateRiderBankDetails } from '../controllers/riderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('rider', 'admin'));

router.post('/register-docs', registerRiderDocs);
router.put('/toggle-availability', toggleAvailability);
router.put('/orders/:orderId/respond', respondToOrderOffer);
router.get('/dashboard', getRiderDashboard);
router.put('/location', updateRiderLocation);
router.put('/bank-details', updateRiderBankDetails);

export default router;
