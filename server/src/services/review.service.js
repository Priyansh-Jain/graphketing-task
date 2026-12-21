import { Types } from 'mongoose';
import { ORDER_STATUS, ROLES } from '../config/constants.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { paginate } from '../utils/pagination.js';
import { withTransaction } from '../utils/withTransaction.js';

const REVIEWER_NAME = { path: 'user', select: 'name' };

export async function listProductReviews(productId, { page, limit }) {
  return paginate(Review, { filter: { product: productId }, page, limit, populate: REVIEWER_NAME });
}

/**
 * Rating summary of a product: `{ avgRating, reviewCount, distribution }`,
 * where `distribution` maps each star value to its number of reviews.
 */
export async function getRatingSummary(productId, session = null) {
  const countsPerRating = await Review.aggregate([
    { $match: { product: new Types.ObjectId(productId) } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
  ]).session(session);

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let reviewCount = 0;
  let ratingTotal = 0;

  for (const { _id: rating, count } of countsPerRating) {
    distribution[rating] = count;
    reviewCount += count;
    ratingTotal += rating * count;
  }

  // One decimal place is all a star display needs (for example 4.3).
  const avgRating = reviewCount === 0 ? 0 : Math.round((ratingTotal / reviewCount) * 10) / 10;

  return { avgRating, reviewCount, distribution };
}

/** Tells the product page whether to show the review form, and with what. */
export async function getMyReviewStatus(userId, productId) {
  const [review, hasDeliveredOrder] = await Promise.all([
    Review.findOne({ user: userId, product: productId }).lean(),
    hasDeliveredOrderWith(userId, productId),
  ]);

  return { review, canReview: hasDeliveredOrder && !review };
}

export async function createReview(userId, productId, { rating, comment }) {
  if (!(await Product.exists({ _id: productId, isDeleted: false }))) {
    throw ApiError.notFound('Product not found');
  }
  if (!(await hasDeliveredOrderWith(userId, productId))) {
    throw ApiError.forbidden('You can review a product once it has been delivered to you');
  }
  // The unique index on (user, product) backs this check if two requests race.
  if (await Review.exists({ user: userId, product: productId })) {
    throw ApiError.conflict('You have already reviewed this product');
  }

  return withTransaction(async (session) => {
    const [review] = await Review.create([{ user: userId, product: productId, rating, comment }], {
      session,
    });
    await syncProductRating(productId, session);
    return review;
  });
}

export async function updateReview(reviewId, userId, updates) {
  return withTransaction(async (session) => {
    const review = await Review.findOneAndUpdate({ _id: reviewId, user: userId }, updates, {
      returnDocument: 'after',
      runValidators: true,
      session,
    });
    if (!review) throw ApiError.notFound('Review not found');

    await syncProductRating(review.product, session);
    return review;
  });
}

/** The author can delete their own review; an admin can delete any review. */
export async function deleteReview(reviewId, requester) {
  const filter = { _id: reviewId };
  if (requester.role !== ROLES.ADMIN) filter.user = requester._id;

  await withTransaction(async (session) => {
    const review = await Review.findOneAndDelete(filter, { session });
    if (!review) throw ApiError.notFound('Review not found');

    await syncProductRating(review.product, session);
  });
}

/**
 * Recalculates the product's average rating and review count from its reviews.
 * It runs in the same transaction as the review change, so the numbers on the
 * product can never drift from the reviews they summarise.
 */
async function syncProductRating(productId, session) {
  const { avgRating, reviewCount } = await getRatingSummary(productId, session);
  await Product.updateOne({ _id: productId }, { avgRating, reviewCount }, { session });
}

async function hasDeliveredOrderWith(userId, productId) {
  const order = await Order.exists({
    user: userId,
    status: ORDER_STATUS.DELIVERED,
    'items.product': productId,
  });
  return Boolean(order);
}
