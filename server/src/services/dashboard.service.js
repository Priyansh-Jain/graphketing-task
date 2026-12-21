import { LOW_STOCK_THRESHOLD, REVENUE_CHART_DAYS, REVENUE_STATUSES } from '../config/constants.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const TOP_PRODUCTS_LIMIT = 5;

/** Only orders that were actually paid for count as sales. */
const PAID_ORDERS = { status: { $in: REVENUE_STATUSES } };

/** Everything the admin dashboard shows, gathered in parallel. Days are in UTC. */
export async function getDashboardStats() {
  const [totalRevenue, ordersToday, topProducts, lowStockProducts, revenueByDay] =
    await Promise.all([
      sumRevenue(),
      countOrdersToday(),
      findTopSellingProducts(),
      findLowStockProducts(),
      getRevenueByDay(),
    ]);

  return { totalRevenue, ordersToday, topProducts, lowStockProducts, revenueByDay };
}

async function sumRevenue() {
  const [result] = await Order.aggregate([
    { $match: PAID_ORDERS },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);
  return result?.total ?? 0;
}

function countOrdersToday() {
  return Order.countDocuments({ createdAt: { $gte: startOfUtcDay(new Date()) } });
}

/** The five products with the most units sold, taken from the order line snapshots. */
function findTopSellingProducts() {
  return Order.aggregate([
    { $match: PAID_ORDERS },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        image: { $first: '$items.image' },
        unitsSold: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { unitsSold: -1, revenue: -1 } },
    { $limit: TOP_PRODUCTS_LIMIT },
    { $project: { _id: 0, productId: '$_id', name: 1, image: 1, unitsSold: 1, revenue: 1 } },
  ]);
}

function findLowStockProducts() {
  return Product.find({ isDeleted: false, stock: { $lt: LOW_STOCK_THRESHOLD } })
    .select('name slug sku stock images')
    .sort({ stock: 1, name: 1 })
    .lean();
}

/** Revenue per day for the chart: one entry per day, oldest first, ending today. */
async function getRevenueByDay() {
  const firstDay = new Date(
    startOfUtcDay(new Date()).getTime() - (REVENUE_CHART_DAYS - 1) * DAY_IN_MS,
  );

  const days = await Order.aggregate([
    { $match: { ...PAID_ORDERS, paidAt: { $gte: firstDay } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
  ]);
  const salesByDate = new Map(days.map((day) => [day._id, day]));

  // Days without any sales are filled in with zeros, so the chart has no gaps.
  return Array.from({ length: REVENUE_CHART_DAYS }, (_, index) => {
    const date = toDateKey(new Date(firstDay.getTime() + index * DAY_IN_MS));
    const sales = salesByDate.get(date);
    return { date, revenue: sales?.revenue ?? 0, orders: sales?.orders ?? 0 };
  });
}

function startOfUtcDay(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** @returns {string} for example "2026-12-21" */
function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}
