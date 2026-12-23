import mongoose from 'mongoose';
import { CURRENCY, ORDER_STATUS } from '../config/constants.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { stripe } from '../config/stripe.js';
import { Order } from '../models/Order.js';
import { WebhookEvent } from '../models/WebhookEvent.js';
import { ApiError } from '../utils/ApiError.js';
import { withTransaction } from '../utils/withTransaction.js';

const PAYMENT_SUCCEEDED_EVENT = 'payment_intent.succeeded';
const PAYMENT_SUCCEEDED_STATUS = 'succeeded';
const DUPLICATE_KEY_CODE = 11000;
const MAX_DESCRIPTION_LENGTH = 500; // keeps the description of a very large order short

/**
 * Everything that involves money moving. This is the only file that talks to Stripe.
 *
 * The payment flow:
 *   1. The customer places an order, which starts as "pending".
 *   2. `createPaymentIntent` gives the browser a client secret for that order.
 *   3. The browser sends the card details straight to Stripe (they never touch this server).
 *   4. Stripe calls our webhook, and `handleStripeEvent` marks the order as "paid".
 */

/** Returns the Stripe client secret the browser needs to pay for a pending order. */
export async function createPaymentIntent(orderId, userId) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status !== ORDER_STATUS.PENDING) {
    throw ApiError.conflict(`This order is ${order.status} and cannot be paid for`);
  }

  // Retrying after a failed payment reuses the intent the order already has.
  if (order.paymentIntentId) {
    const paymentIntent = await stripe.paymentIntents.retrieve(order.paymentIntentId);

    // Stripe has the money but its webhook has not reached us yet: do not let the customer pay twice.
    if (paymentIntent.status === PAYMENT_SUCCEEDED_STATUS) {
      throw ApiError.conflict(
        'Your payment was received and is being confirmed. Please wait a moment.',
      );
    }
    return { clientSecret: paymentIntent.client_secret };
  }

  const paymentIntent = await stripe.paymentIntents.create(
    {
      amount: order.total, // integer cents, which is exactly what Stripe expects
      currency: CURRENCY,
      automatic_payment_methods: { enabled: true },
      // Read back by the webhook to find the order this payment belongs to.
      metadata: { orderId: order.id },
      // What was bought and where it goes. Stripe shows both in its dashboard, and it refuses
      // some international payments without them (for example for accounts based in India).
      description: describeOrder(order),
      shipping: toStripeShipping(order.shippingAddress),
    },
    // If this request is repeated, Stripe returns the same intent instead of creating a second one.
    { idempotencyKey: `order-${order.id}` },
  );

  order.paymentIntentId = paymentIntent.id;
  await order.save();

  return { clientSecret: paymentIntent.client_secret };
}

/**
 * Verifies that a webhook request really comes from Stripe.
 * @param {Buffer} rawBody The exact bytes Stripe sent (the signature is computed over them)
 * @param {string} signature Value of the `Stripe-Signature` header
 */
export function verifyWebhookEvent(rawBody, signature) {
  try {
    return stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw ApiError.badRequest('Invalid Stripe webhook signature');
  }
}

/**
 * Reacts to a verified Stripe event. Only a successful payment matters to us;
 * every other event type is acknowledged and ignored.
 */
export async function handleStripeEvent(event) {
  if (event.type !== PAYMENT_SUCCEEDED_EVENT) return;

  const paymentIntent = event.data.object;
  const { orderId } = paymentIntent.metadata;

  // A payment that was not created by this app carries no valid order id.
  if (!mongoose.isValidObjectId(orderId)) {
    logger.warn({ eventId: event.id }, 'Ignored a payment event without a valid order id');
    return;
  }

  await markOrderPaid({ orderId, paymentIntentId: paymentIntent.id, eventId: event.id });
}

/**
 * Called after an order was cancelled: refunds the payment if the order had
 * been paid, otherwise cancels the payment intent so it can no longer be paid.
 *
 * It never throws. By now the order is already cancelled in our database (the
 * source of truth), so a Stripe failure is logged for follow-up instead of
 * failing the customer's request.
 */
export async function releasePayment({ paymentIntentId, wasPaid }) {
  if (!paymentIntentId) return;

  try {
    if (wasPaid) await stripe.refunds.create({ payment_intent: paymentIntentId });
    else await stripe.paymentIntents.cancel(paymentIntentId);
  } catch (error) {
    logger.error({ err: error, paymentIntentId, wasPaid }, 'Could not release the Stripe payment');
  }
}

/** @example "Mini Store order #23A4B446: 1 x iPhone 13 Pro, 2 x Plant Pot" */
function describeOrder(order) {
  const orderNumber = order.id.slice(-8).toUpperCase();
  const items = order.items.map((item) => `${item.quantity} x ${item.name}`).join(', ');

  return `Mini Store order #${orderNumber}: ${items}`.slice(0, MAX_DESCRIPTION_LENGTH);
}

/** The order's shipping address, with the field names Stripe uses. */
function toStripeShipping({ fullName, line1, line2, city, state, postalCode, country }) {
  const address = { line1, city, state, postal_code: postalCode, country };
  if (line2) address.line2 = line2; // Stripe rejects an empty value, so it is left out instead

  return { name: fullName, address };
}

/**
 * Moves an order from "pending" to "paid". Stripe may deliver the same event
 * more than once, so this is idempotent in two independent ways:
 *
 *   1. The event id is inserted into a collection with a unique index, in the
 *      same transaction as the order update. A repeated event fails that insert,
 *      the transaction rolls back and nothing changes.
 *   2. The update only matches an order that is still "pending".
 */
async function markOrderPaid({ orderId, paymentIntentId, eventId }) {
  let paidOrder;

  try {
    paidOrder = await withTransaction(async (session) => {
      await WebhookEvent.create([{ eventId }], { session });

      return Order.findOneAndUpdate(
        { _id: orderId, status: ORDER_STATUS.PENDING },
        { status: ORDER_STATUS.PAID, paidAt: new Date(), paymentIntentId },
        { returnDocument: 'after', session },
      );
    });
  } catch (error) {
    if (error.code === DUPLICATE_KEY_CODE) return; // this event was already processed
    throw error;
  }

  if (paidOrder) return;

  // The money arrived, but the order is no longer pending: it expired or was
  // cancelled a moment earlier and its stock is already released. Give the money back.
  const order = await Order.findById(orderId).select('status').lean();
  if (order?.status === ORDER_STATUS.CANCELLED) {
    logger.warn({ orderId }, 'Payment received for a cancelled order, refunding');
    await releasePayment({ paymentIntentId, wasPaid: true });
  }
}
