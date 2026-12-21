import { api, unwrap, unwrapPage } from '@/lib/apiClient';

const REVIEWS_PER_PAGE = 5;

/** A page of reviews, newest first: `{ items, pagination }`. */
export const listReviews = (productId, page) =>
  api
    .get(`/products/${productId}/reviews`, { params: { page, limit: REVIEWS_PER_PAGE } })
    .then(unwrapPage);

/** `{ avgRating, reviewCount, distribution: { 1: n, 2: n, 3: n, 4: n, 5: n } }` */
export const getRatingSummary = (productId) =>
  api.get(`/products/${productId}/reviews/summary`).then(unwrap);

/** `{ review, canReview }`: the signed-in user's review of this product, and whether they may write one. */
export const getMyReviewStatus = (productId) =>
  api.get(`/products/${productId}/reviews/mine`).then(unwrap);

export const createReview = (productId, review) =>
  api.post(`/products/${productId}/reviews`, review).then(unwrap);
export const updateReview = (reviewId, changes) =>
  api.patch(`/reviews/${reviewId}`, changes).then(unwrap);
export const deleteReview = (reviewId) => api.delete(`/reviews/${reviewId}`);
