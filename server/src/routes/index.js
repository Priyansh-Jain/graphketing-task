import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import cartRoutes from './cart.routes.js';
import categoryRoutes from './category.routes.js';
import docsRoutes from './docs.routes.js';
import orderRoutes from './order.routes.js';
import productRoutes from './product.routes.js';
import { productReviewRouter, reviewRouter } from './review.routes.js';
import uploadRoutes from './upload.routes.js';
import userRoutes from './user.routes.js';

/**
 * Mounts every feature router under `/api`.
 * (The Stripe webhook is the one exception: see payment.routes.js and app.js.)
 */
const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'API is healthy' });
});

router.use('/docs', docsRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/products/:productId/reviews', productReviewRouter);
router.use('/products', productRoutes);
router.use('/reviews', reviewRouter);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/uploads', uploadRoutes);
router.use('/admin', adminRoutes);

export default router;
