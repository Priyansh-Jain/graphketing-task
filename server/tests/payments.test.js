import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../src/app.js';
import { PENDING_ORDER_TTL_MINUTES } from '../src/config/constants.js';
import { Order } from '../src/models/Order.js';
import { expirePendingOrders } from '../src/services/order.service.js';
import { createProduct, createUser, getStock, orderProduct } from './helpers/factories.js';
import { mockStripe, sendPaymentSucceeded } from './helpers/stripe.js';
import { useTestDatabase } from './helpers/testDatabase.js';

useTestDatabase();

let stripeMock;
beforeEach(() => {
  stripeMock = mockStripe();
});

const MINUTE_IN_MS = 60 * 1000;

/**
 * Makes an order look as if it had been placed `minutes` ago.
 * Mongoose treats `createdAt` as immutable, so the raw collection is updated.
 */
const backdateOrder = (order, minutes) =>
  Order.collection.updateOne(
    { _id: new mongoose.Types.ObjectId(order._id) },
    { $set: { createdAt: new Date(Date.now() - minutes * MINUTE_IN_MS) } },
  );

describe('Payment intent', () => {
  const createIntent = (customer, order) =>
    request(app).post(`/api/orders/${order._id}/payment-intent`).set(customer.auth);

  it('charges the order total in cents and returns the client secret', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct({ price: 1999 }), 2);

    const response = await createIntent(customer, order);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ clientSecret: 'pi_test_123_secret_abc' });
    expect(stripeMock.createIntent).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 3998 + 499,
        currency: 'usd',
        metadata: { orderId: order._id },
      }),
      { idempotencyKey: `order-${order._id}` },
    );
  });

  it('tells Stripe what was bought and where it ships', async () => {
    const customer = await createUser();
    const product = await createProduct();
    const order = await orderProduct(customer, product, 2);

    await createIntent(customer, order);

    expect(stripeMock.createIntent).toHaveBeenCalledWith(
      expect.objectContaining({
        description: `Mini Store order #${order._id.slice(-8).toUpperCase()}: 2 x ${product.name}`,
        shipping: {
          name: 'Test Customer',
          address: {
            line1: '1 Test Street',
            city: 'Testville',
            state: 'CA',
            postal_code: '94107',
            country: 'US',
          },
        },
      }),
      expect.anything(),
    );
  });

  it('reuses the same intent when the customer retries the payment', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());

    await createIntent(customer, order);
    await createIntent(customer, order);

    expect(stripeMock.createIntent).toHaveBeenCalledTimes(1);
    expect(stripeMock.retrieveIntent).toHaveBeenCalledWith('pi_test_123');
  });

  it('is refused when Stripe already has the money but the webhook has not arrived yet', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());
    await createIntent(customer, order);
    stripeMock.retrieveIntent.mockResolvedValue({ id: 'pi_test_123', status: 'succeeded' });

    const response = await createIntent(customer, order);

    expect(response.status).toBe(409);
  });

  it('is refused for an order that is no longer pending', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());
    await sendPaymentSucceeded({ eventId: 'evt_1', orderId: order._id });

    const response = await createIntent(customer, order);

    expect(response.status).toBe(409);
  });
});

describe('Stripe webhook', () => {
  it('rejects a request whose signature is not valid', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());

    const response = await sendPaymentSucceeded({
      eventId: 'evt_forged',
      orderId: order._id,
      signature: 't=1700000000,v1=forged',
    });

    expect(response.status).toBe(400);
    expect((await Order.findById(order._id)).status).toBe('pending');
  });

  it('marks the order as paid', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());

    const response = await sendPaymentSucceeded({ eventId: 'evt_1', orderId: order._id });

    expect(response.status).toBe(200);
    const paidOrder = await Order.findById(order._id);
    expect(paidOrder.status).toBe('paid');
    expect(paidOrder.paidAt).toBeInstanceOf(Date);
    expect(paidOrder.paymentIntentId).toBe('pi_test_123');
  });

  it('is idempotent: a repeated event does not change the order twice', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());

    await sendPaymentSucceeded({ eventId: 'evt_1', orderId: order._id });
    const afterFirstDelivery = await Order.findById(order._id).lean();

    const replay = await sendPaymentSucceeded({ eventId: 'evt_1', orderId: order._id });
    const afterReplay = await Order.findById(order._id).lean();

    expect(replay.status).toBe(200); // acknowledged, so Stripe stops retrying
    expect(afterReplay).toEqual(afterFirstDelivery);
  });

  it('stays consistent when the same event arrives twice at the same moment', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());

    const responses = await Promise.all([
      sendPaymentSucceeded({ eventId: 'evt_1', orderId: order._id }),
      sendPaymentSucceeded({ eventId: 'evt_1', orderId: order._id }),
    ]);

    expect(responses.map((response) => response.status)).toEqual([200, 200]);
    expect((await Order.findById(order._id)).status).toBe('paid');
  });

  it('refunds a payment that arrives after the order was cancelled', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 5 });
    const order = await orderProduct(customer, product);
    await request(app).post(`/api/orders/${order._id}/cancel`).set(customer.auth);

    await sendPaymentSucceeded({ eventId: 'evt_late', orderId: order._id });

    expect((await Order.findById(order._id)).status).toBe('cancelled');
    expect(stripeMock.refund).toHaveBeenCalledWith({ payment_intent: 'pi_test_123' });
    expect(await getStock(product)).toBe(5);
  });
});

describe('Expiring unpaid orders', () => {
  it('cancels an order left pending for more than 30 minutes and releases its stock', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 10 });
    const order = await orderProduct(customer, product, 3);
    await backdateOrder(order, PENDING_ORDER_TTL_MINUTES + 1);

    const expiredCount = await expirePendingOrders();

    expect(expiredCount).toBe(1);
    expect((await Order.findById(order._id)).status).toBe('cancelled');
    expect(await getStock(product)).toBe(10);
  });

  it('leaves recent pending orders and paid orders alone', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 10 });
    const recentOrder = await orderProduct(customer, product, 1);
    const paidOrder = await orderProduct(customer, product, 1);
    await sendPaymentSucceeded({ eventId: 'evt_1', orderId: paidOrder._id });
    await backdateOrder(paidOrder, PENDING_ORDER_TTL_MINUTES + 1);

    const expiredCount = await expirePendingOrders();

    expect(expiredCount).toBe(0);
    expect((await Order.findById(recentOrder._id)).status).toBe('pending');
    expect((await Order.findById(paidOrder._id)).status).toBe('paid');
    expect(await getStock(product)).toBe(8);
  });
});
