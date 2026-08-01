import express from 'express';
import { addProduct, getProductsByStore, updateProduct, deleteProduct } from '../controllers/productController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('merchant', 'admin'), addProduct);

router.route('/:id')
  .put(protect, authorize('merchant', 'admin'), updateProduct)
  .delete(protect, authorize('merchant', 'admin'), deleteProduct);

router.get('/store/:storeId', getProductsByStore);

export default router;
