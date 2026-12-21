import {
  CANCELLABLE_STATUSES,
  FULFILMENT_FLOW,
  ORDER_STATUS,
  PENDING_ORDER_TTL_MINUTES,
  ROLES,
} from '../config/constants.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { paginate } from '../utils/pagination.js';
import { withTransaction } from '../utils/withTransaction.js';
import { releasePayment } from './payment.service.js';
import { calculateTotals } from './pricing.service.js';

const MINUTE_IN_MS = 60 * 1000;
const DAY_IN_MS = 24 * 60 * MINUTE_IN_MS;
const CUSTOMER_SUMMARY = { path: 'user', select: 'name email' };
/** Lets the order page link each line to its product page. Everything else on a line is a snapshot. */
const PRODUCT_LINK = { path: 'items.product', select: 'slug' };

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
  const order = await Order.findById(orderId)
    .populate(CUSTOMER_SUMMARY)
    .populate(PRODUCT_LINK)
    .lean();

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

/**
 * Run by a scheduled job: cancels orders that were never paid for and puts
 * their items back in stock. Returns how many orders were expired.
 */
export async function expirePendingOrders() {
  const cutoff = new Date(Date.now() - PENDING_ORDER_TTL_MINUTES * MINUTE_IN_MS);
  const staleOrders = await Order.find({
    status: ORDER_STATUS.PENDING,
    createdAt: { $lt: cutoff },
  })
    .select('_id')
    .lean();

  let expiredCount = 0;
  for (const { _id } of staleOrders) {
    // "Still pending" is checked again inside the atomic update, so a payment
    // that lands at this very moment wins and the order is left alone.
    const order = await cancelAndRestock({ _id, status: ORDER_STATUS.PENDING });
    if (order) expiredCount += 1;
  }

  return expiredCount;
}

/** Admin: move an order forward to "shipped" or "delivered". */
export async function advanceOrderStatus(orderId, nextStatus) {
  const requiredStatus = FULFILMENT_FLOW[nextStatus];

  const order = await Order.findOneAndUpdate(
    { _id: orderId, status: requiredStatus },
    { status: nextStatus },
    { returnDocument: 'after' },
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
    { returnDocument: 'after', session },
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
 * Cancels the single order matching `filter`, puts its items back in stock and
 * releases its payment. Returns the cancelled order, or `null` if nothing matched.
 *
 * The filter carries the allowed statuses, so the status check and the update
 * are one atomic step and an order can never be cancelled (and restocked) twice.
 */
async function cancelAndRestock(filter) {
  const orderBeforeCancel = await withTransaction(async (session) => {
    // By default (no `returnDocument: 'after'`) this returns the order as it was BEFORE the update,
    // which is how we know below whether it had already been paid.
    const order = await Order.findOneAndUpdate(
      filter,
      { status: ORDER_STATUS.CANCELLED, cancelledAt: new Date() },
      { session },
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

  if (!orderBeforeCancel) return null;

  // Stripe is called only after the transaction has committed.
  await releasePayment({
    paymentIntentId: orderBeforeCancel.paymentIntentId,
    wasPaid: orderBeforeCancel.status === ORDER_STATUS.PAID,
  });

  return Order.findById(orderBeforeCancel._id).lean();
}
