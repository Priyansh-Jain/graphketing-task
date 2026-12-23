import request from 'supertest';
import { app } from '../src/app.js';
import { Order } from '../src/models/Order.js';
import { Product } from '../src/models/Product.js';
import {
  addToCart,
  createAdmin,
  createProduct,
  createUser,
  getStock,
  orderProduct,
  placeOrder,
  SHIPPING_ADDRESS,
} from './helpers/factories.js';
import { mockStripe, sendPaymentSucceeded } from './helpers/stripe.js';
import { useTestDatabase } from './helpers/testDatabase.js';

useTestDatabase();

let stripeMock;
beforeEach(() => {
  stripeMock = mockStripe();
});

describe('Placing an order', () => {
  it('reserves stock, snapshots the price and empties the cart', async () => {
    const customer = await createUser();
    const product = await createProduct({ price: 2500, stock: 10 });
    await addToCart(customer, product, 3);

    const response = await placeOrder(customer);

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      status: 'pending',
      subtotal: 7500,
      shipping: 0,
      total: 7500,
      items: [{ name: product.name, price: 2500, quantity: 3 }],
    });
    expect(await getStock(product)).toBe(7);

    const cart = await request(app).get('/api/cart').set(customer.auth);
    expect(cart.body.data.items).toHaveLength(0);
  });

  it('keeps the original price on the order when the product price changes later', async () => {
    const customer = await createUser();
    const product = await createProduct({ price: 2500 });
    const order = await orderProduct(customer, product, 2);

    await Product.updateOne({ _id: product.id }, { price: 9900 });

    const savedOrder = await request(app).get(`/api/orders/${order._id}`).set(customer.auth);
    expect(savedOrder.body.data.items[0].price).toBe(2500);
    expect(savedOrder.body.data.total).toBe(5000);
  });

  it('changes nothing at all when one item of the cart is out of stock', async () => {
    const customer = await createUser();
    const available = await createProduct({ stock: 5 });
    const scarce = await createProduct({ stock: 2 });
    await addToCart(customer, available, 1);
    await addToCart(customer, scarce, 2);
    await Product.updateOne({ _id: scarce.id }, { stock: 1 }); // someone else bought one meanwhile

    const response = await placeOrder(customer);

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      success: false,
      message: expect.stringMatching(/Only 1/),
    });
    // The transaction rolled back: the first item was not taken, no order exists, the cart is intact.
    expect(await getStock(available)).toBe(5);
    expect(await Order.countDocuments()).toBe(0);
    const cart = await request(app).get('/api/cart').set(customer.auth);
    expect(cart.body.data.items).toHaveLength(2);
  });

  it('rejects an order when the cart is empty', async () => {
    const customer = await createUser();

    const response = await placeOrder(customer);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Your cart is empty');
  });

  it('rejects a shipping country that is not a two-letter country code', async () => {
    const customer = await createUser();
    await addToCart(customer, await createProduct());

    const response = await placeOrder(customer, { ...SHIPPING_ADDRESS, country: 'United States' });

    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual([
      { field: 'shippingAddress.country', message: 'Choose a country from the list' },
    ]);
  });
});

describe('Concurrent orders', () => {
  it('lets exactly one of two simultaneous buyers have the last unit', async () => {
    const product = await createProduct({ stock: 1 });
    const [alice, bob] = await Promise.all([createUser(), createUser()]);
    await Promise.all([addToCart(alice, product), addToCart(bob, product)]);

    const responses = await Promise.all([placeOrder(alice), placeOrder(bob)]);

    const statuses = responses.map((response) => response.status).sort();
    expect(statuses).toEqual([201, 409]);

    const rejected = responses.find((response) => response.status === 409);
    expect(rejected.body.message).toMatch(/sold out/);

    expect(await getStock(product)).toBe(0);
    expect(await Order.countDocuments()).toBe(1);
  });

  it('never oversells when many customers buy at the same moment', async () => {
    const product = await createProduct({ stock: 3 });
    const buyers = await Promise.all(Array.from({ length: 8 }, () => createUser()));
    await Promise.all(buyers.map((buyer) => addToCart(buyer, product)));

    const responses = await Promise.all(buyers.map((buyer) => placeOrder(buyer)));

    const succeeded = responses.filter((response) => response.status === 201);
    const rejected = responses.filter((response) => response.status === 409);
    expect(succeeded).toHaveLength(3);
    expect(rejected).toHaveLength(5);
    expect(await getStock(product)).toBe(0);
  });
});

describe('Cancelling an order', () => {
  it('restores the stock of a pending order', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 10 });
    const order = await orderProduct(customer, product, 4);
    expect(await getStock(product)).toBe(6);

    const response = await request(app).post(`/api/orders/${order._id}/cancel`).set(customer.auth);

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('cancelled');
    expect(await getStock(product)).toBe(10);
  });

  it('refunds a paid order and restores its stock', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 10 });
    const order = await orderProduct(customer, product, 2);
    await sendPaymentSucceeded({ eventId: 'evt_paid', orderId: order._id });

    const response = await request(app).post(`/api/orders/${order._id}/cancel`).set(customer.auth);

    expect(response.status).toBe(200);
    expect(stripeMock.refund).toHaveBeenCalledWith({ payment_intent: 'pi_test_123' });
    expect(await getStock(product)).toBe(10);
  });

  it('cannot be done twice, so stock is only restored once', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 10 });
    const order = await orderProduct(customer, product, 4);

    await request(app).post(`/api/orders/${order._id}/cancel`).set(customer.auth);
    const secondAttempt = await request(app)
      .post(`/api/orders/${order._id}/cancel`)
      .set(customer.auth);

    expect(secondAttempt.status).toBe(409);
    expect(await getStock(product)).toBe(10);
  });

  it('is refused once the order has shipped', async () => {
    const customer = await createUser();
    const product = await createProduct();
    const order = await orderProduct(customer, product);
    await Order.updateOne({ _id: order._id }, { status: 'shipped' });

    const response = await request(app).post(`/api/orders/${order._id}/cancel`).set(customer.auth);

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/shipped/);
  });

  it("does not let a customer touch someone else's order", async () => {
    const [owner, stranger] = await Promise.all([createUser(), createUser()]);
    const order = await orderProduct(owner, await createProduct());

    const read = await request(app).get(`/api/orders/${order._id}`).set(stranger.auth);
    const cancel = await request(app).post(`/api/orders/${order._id}/cancel`).set(stranger.auth);

    expect(read.status).toBe(404);
    expect(cancel.status).toBe(404);
  });
});

describe('Order fulfilment', () => {
  const setStatus = (user, order, status) =>
    request(app).patch(`/api/admin/orders/${order._id}/status`).set(user.auth).send({ status });

  it('lets an admin move a paid order to shipped and then delivered', async () => {
    const [customer, admin] = await Promise.all([createUser(), createAdmin()]);
    const order = await orderProduct(customer, await createProduct());
    await sendPaymentSucceeded({ eventId: 'evt_paid', orderId: order._id });

    const shipped = await setStatus(admin, order, 'shipped');
    const delivered = await setStatus(admin, order, 'delivered');

    expect(shipped.body.data.status).toBe('shipped');
    expect(delivered.body.data.status).toBe('delivered');
  });

  it('does not allow skipping a step', async () => {
    const [customer, admin] = await Promise.all([createUser(), createAdmin()]);
    const order = await orderProduct(customer, await createProduct()); // still pending (unpaid)

    const response = await setStatus(admin, order, 'shipped');

    expect(response.status).toBe(409);
  });

  it('is forbidden for customers', async () => {
    const customer = await createUser();
    const order = await orderProduct(customer, await createProduct());

    const response = await setStatus(customer, order, 'shipped');

    expect(response.status).toBe(403);
  });
});
