import { CANCELLABLE_STATUSES, FULFILMENT_FLOW, ORDER_STATUS, ROLES } from '../config/constants.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { paginate } from '../utils/pagination.js';
import { withTransaction } from '../utils/withTransaction.js';
import { calculateTotals } from './pricing.service.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const CUSTOMER_SUMMARY = { path: 'user', select: 'name email' };

/**
 * Turns the user's cart into a pending order.
 *
 * Everything happens in one transaction: reserve stock for every item, create
 * the order, empty the cart. If any step fails (for example one item is sold
 * out), nothing is changed at all.
 */
export async function placeOrder(userId, shippingAddress) {
  return withTransaction(async (session) => {
    const cart = await Cart.findOne({ user: userId }).session(session);
    if (!cart || cart.items.length === 0) throw ApiError.badRequest('Your cart is empty');

    const items = [];
    for (const { product, quantity } of cart.items) {
      items.push(await reserveStock(product, quantity, session));
    }

    const [order] = await Order.create(
      [{ user: userId, items, shippingAddress, ...calculateTotals(items) }],
      { session },
    );

    cart.items = [];
    await cart.save({ session });

    return order;
  });
}

export async function listOrdersOfUser(userId, { page, limit }) {
  return paginate(Order, { filter: { user: userId }, page, limit });
}

/** Admin: all orders, optionally filtered by status and by an inclusive date range. */
export async function listAllOrders({ status, from, to, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  if (from) filter.createdAt = { ...filter.createdAt, $gte: from };
  // `to` is a calendar day and is inclusive, so match everything before the next day starts.
  if (to) filter.createdAt = { ...filter.createdAt, $lt: new Date(to.getTime() + DAY_IN_MS) };

  return paginate(Order, { filter, page, limit, populate: CUSTOMER_SUMMARY });
}

/** Customers can read their own orders; admins can read any order. */
export async function getOrder(orderId, requester) {
  const order = await Order.findById(orderId).populate(CUSTOMER_SUMMARY).lean();

  const isOwner = order?.user._id.equals(requester._id);
  const isAdmin = requester.role === ROLES.ADMIN;
  // Someone else's order answers with the same 404 as a missing one, so ids cannot be probed.
  if (!order || (!isOwner && !isAdmin)) throw ApiError.notFound('Order not found');

  return order;
}

/** A customer cancels their own order. Allowed only while it is pending or paid. */
export async function cancelOrder(orderId, userId) {
  const order = await cancelAndRestock({
    _id: orderId,
    user: userId,
    status: { $in: CANCELLABLE_STATUSES },
  });
  if (order) return order;

  const existingOrder = await Order.findOne({ _id: orderId, user: userId }).select('status').lean();
  if (!existingOrder) throw ApiError.notFound('Order not found');
  throw ApiError.conflict(`An order that is ${existingOrder.status} can no longer be cancelled`);
}

/** Admin: move an order forward to "shipped" or "delivered". */
export async function advanceOrderStatus(orderId, nextStatus) {
  const requiredStatus = FULFILMENT_FLOW[nextStatus];

  const order = await Order.findOneAndUpdate(
    { _id: orderId, status: requiredStatus },
    { status: nextStatus },
    { new: true },
  ).populate(CUSTOMER_SUMMARY);
  if (order) return order;

  const existingOrder = await Order.findById(orderId).select('status').lean();
  if (!existingOrder) throw ApiError.notFound('Order not found');
  throw ApiError.conflict(
    `Only a ${requiredStatus} order can be marked as ${nextStatus}. This order is ${existingOrder.status}.`,
  );
}

/**
 * Takes `quantity` units of a product out of stock and returns the order line,
 * including the price snapshot.
 *
 * The stock check and the decrement are a single atomic update: it only
 * matches while enough stock is left. When two customers race for the last
 * unit, exactly one update matches. The other finds no match and gets a 409.
 */
async function reserveStock(productId, quantity, session) {
  const product = await Product.findOneAndUpdate(
    { _id: productId, isDeleted: false, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { new: true, session },
  );
  if (!product) throw await insufficientStockError(productId, session);

  return {
    product: product._id,
    name: product.name,
    price: product.price,
    image: product.images[0],
    quantity,
  };
}

async function insufficientStockError(productId, session) {
  const product = await Product.findById(productId).select('name stock isDeleted').session(session);

  if (!product || product.isDeleted) {
    return ApiError.conflict('A product in your cart is no longer available');
  }
  return ApiError.conflict(
    product.stock === 0
      ? `Sorry, "${product.name}" just sold out`
      : `Only ${product.stock} of "${product.name}" left in stock`,
  );
}

/**
 * Cancels the single order matching `filter` and puts its items back in stock,
 * in one transaction. Returns the cancelled order, or `null` if nothing matched.
 *
 * The filter carries the allowed statuses, so the status check and the update
 * are one atomic step and an order can never be cancelled (and restocked) twice.
 */
async function cancelAndRestock(filter) {
  return withTransaction(async (session) => {
    const order = await Order.findOneAndUpdate(
      filter,
      { status: ORDER_STATUS.CANCELLED, cancelledAt: new Date() },
      { new: true, session },
    );
    if (!order) return null;

    await Product.bulkWrite(
      order.items.map(({ product, quantity }) => ({
        updateOne: { filter: { _id: product }, update: { $inc: { stock: quantity } } },
      })),
      { session },
    );

    return order;
  });
}
