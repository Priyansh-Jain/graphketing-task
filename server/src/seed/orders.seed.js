import { ORDER_STATUS } from '../config/constants.js';
import { Order } from '../models/Order.js';
import { calculateTotals } from '../services/pricing.service.js';
import { createReview } from '../services/review.service.js';
import { commentByRating, sampleOrders, sampleRatings } from './data/orders.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** Creates the sample order history defined in `data/orders.js`. */
export async function seedOrders({ customers, products }) {
  const productBySlug = new Map(products.map((product) => [product.slug, product]));

  const orders = sampleOrders.map(({ customer, daysAgo, status, items }) => {
    const buyer = customers[customer];
    const placedAt = new Date(Date.now() - daysAgo * DAY_IN_MS);
    const wasCancelled = status === ORDER_STATUS.CANCELLED;

    const lines = items.map(([slug, quantity]) => {
      const product = productBySlug.get(slug);
      if (!product) throw new Error(`Sample order refers to an unknown product: ${slug}`);

      return {
        product: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        quantity,
      };
    });

    return {
      user: buyer._id,
      items: lines,
      shippingAddress: { fullName: buyer.name, ...buyer.address.toObject() },
      ...calculateTotals(lines),
      status,
      paidAt: wasCancelled ? undefined : placedAt,
      cancelledAt: wasCancelled ? placedAt : undefined,
      createdAt: placedAt,
    };
  });

  return Order.create(orders);
}

/**
 * Reviews every item of every delivered order. It goes through the real
 * review service, so the seeded reviews obey the same rules as real ones
 * and the product ratings are calculated by the production code path.
 */
export async function seedReviews(orders) {
  const deliveredOrders = orders.filter((order) => order.status === ORDER_STATUS.DELIVERED);
  let reviewCount = 0;

  for (const order of deliveredOrders) {
    for (const item of order.items) {
      const rating = sampleRatings[reviewCount % sampleRatings.length];
      await createReview(order.user, item.product, { rating, comment: commentByRating[rating] });
      reviewCount += 1;
    }
  }

  return reviewCount;
}
