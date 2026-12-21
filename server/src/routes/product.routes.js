import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import * as productController from '../controllers/product.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  createProductSchema,
  listProductsSchema,
  productIdSchema,
  productSlugSchema,
  updateProductSchema,
  updateStockSchema,
} from '../validators/product.validator.js';

const router = Router();
const adminOnly = [authenticate, authorize(ROLES.ADMIN)];

// Public catalogue (read by slug, so product URLs are readable and shareable)
router.get('/', validate(listProductsSchema), productController.listProducts);
router.get('/:slug', validate(productSlugSchema), productController.getProduct);
router.get('/:slug/related', validate(productSlugSchema), productController.listRelatedProducts);

// Admin product management (written by id)
router.post('/', adminOnly, validate(createProductSchema), productController.createProduct);
router.patch('/:id', adminOnly, validate(updateProductSchema), productController.updateProduct);
router.patch('/:id/stock', adminOnly, validate(updateStockSchema), productController.updateStock);
router.delete('/:id', adminOnly, validate(productIdSchema), productController.deleteProduct);

export default router;
