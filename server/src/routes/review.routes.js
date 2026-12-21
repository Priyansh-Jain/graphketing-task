import { Router } from 'express';
import * as reviewController from '../controllers/review.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import {
  createReviewSchema,
  listReviewsSchema,
  productReviewsSchema,
  reviewIdSchema,
  updateReviewSchema,
} from '../validators/review.validator.js';

/** Reviews of one product: mounted at `/products/:productId/reviews`. */
export const productReviewRouter = Router({ mergeParams: true });

productReviewRouter.get('/', validate(listReviewsSchema), reviewController.listProductReviews);
productReviewRouter.get(
  '/summary',
  validate(productReviewsSchema),
  reviewController.getRatingSummary,
);
productReviewRouter.get(
  '/mine',
  authenticate,
  validate(productReviewsSchema),
  reviewController.getMyReviewStatus,
);
productReviewRouter.post(
  '/',
  authenticate,
  validate(createReviewSchema),
  reviewController.createReview,
);

/** A single review, addressed by its own id: mounted at `/reviews`. */
export const reviewRouter = Router();

reviewRouter.use(authenticate);
reviewRouter.patch('/:id', validate(updateReviewSchema), reviewController.updateReview);
reviewRouter.delete('/:id', validate(reviewIdSchema), reviewController.deleteReview);
