import * as reviewService from '../services/review.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listProductReviews = asyncHandler(async (req, res) => {
  const { items, pagination } = await reviewService.listProductReviews(
    req.params.productId,
    req.query,
  );
  sendSuccess(res, { data: items, pagination });
});

export const getRatingSummary = asyncHandler(async (req, res) => {
  const summary = await reviewService.getRatingSummary(req.params.productId);
  sendSuccess(res, { data: summary });
});

export const getMyReviewStatus = asyncHandler(async (req, res) => {
  const status = await reviewService.getMyReviewStatus(req.user.id, req.params.productId);
  sendSuccess(res, { data: status });
});

export const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user.id, req.params.productId, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Review posted', data: review });
});

export const updateReview = asyncHandler(async (req, res) => {
  const review = await reviewService.updateReview(req.params.id, req.user.id, req.body);
  sendSuccess(res, { message: 'Review updated', data: review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.params.id, req.user);
  sendSuccess(res, { message: 'Review deleted' });
});
