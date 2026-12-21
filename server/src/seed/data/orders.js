import { ORDER_STATUS } from '../../config/constants.js';

const { DELIVERED, SHIPPED, PAID, CANCELLED } = ORDER_STATUS;

/**
 * Sample order history, so the admin dashboard and the product ratings have
 * something to show right after seeding.
 *
 * `customer` is an index into the demo customers, `daysAgo` is when the order
 * was placed, and each item is `[product slug, quantity]`.
 */
// prettier-ignore
export const sampleOrders = [
  { customer: 1, daysAgo: 13, status: DELIVERED, items: [['apple-macbook-pro-14-inch-space-grey', 1]] },
  { customer: 2, daysAgo: 12, status: DELIVERED, items: [['blue-and-black-check-shirt', 2], ['classic-sun-glasses', 1]] },
  { customer: 0, daysAgo: 11, status: DELIVERED, items: [['apple-airpods', 1], ['plant-pot', 2]] },
  { customer: 1, daysAgo: 10, status: DELIVERED, items: [['puma-future-rider-trainers', 1], ['man-plaid-shirt', 1]] },
  { customer: 2, daysAgo: 9,  status: DELIVERED, items: [['microwave-oven', 1], ['boxed-blender', 1]] },
  { customer: 0, daysAgo: 8,  status: DELIVERED, items: [['iphone-13-pro', 1]] },
  { customer: 1, daysAgo: 7,  status: DELIVERED, items: [['table-lamp', 2], ['decoration-swing', 1]] },
  { customer: 2, daysAgo: 6,  status: DELIVERED, items: [['apple-airpods', 2], ['samsung-galaxy-tab-s8-plus-grey', 1]] },
  { customer: 0, daysAgo: 5,  status: DELIVERED, items: [['nike-air-jordan-1-red-and-black', 1], ['white-faux-leather-backpack', 1]] },
  { customer: 1, daysAgo: 4,  status: CANCELLED, items: [['annibale-colombo-sofa', 1]] },
  { customer: 2, daysAgo: 3,  status: SHIPPED,   items: [['electric-stove', 1], ['spice-rack', 2]] },
  { customer: 0, daysAgo: 2,  status: SHIPPED,   items: [['apple-watch-series-4-gold', 1]] },
  { customer: 1, daysAgo: 1,  status: PAID,      items: [['plant-pot', 3], ['carbon-steel-wok', 1]] },
  { customer: 2, daysAgo: 1,  status: PAID,      items: [['apple-airpods', 1], ['heshe-womens-leather-bag', 1]] },
  { customer: 0, daysAgo: 0,  status: PAID,      items: [['dress-pea', 1], ['classic-sun-glasses', 2]] },
];

/** Every item of a delivered sample order gets a review; ratings cycle through this list. */
export const sampleRatings = [5, 4, 5, 3, 4, 5, 4, 5, 2, 5, 4];

export const commentByRating = {
  5: 'Exactly as described and it arrived quickly. Would buy again.',
  4: 'Good quality for the price. Happy with it.',
  3: 'Does the job, but nothing special.',
  2: 'Not quite what I expected from the photos.',
};
