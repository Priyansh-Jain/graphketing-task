import request from 'supertest';
import { app } from '../src/app.js';
import { Order } from '../src/models/Order.js';
import { Product } from '../src/models/Product.js';
import { createProduct, createUser, orderProduct } from './helpers/factories.js';
import { mockStripe } from './helpers/stripe.js';
import { useTestDatabase } from './helpers/testDatabase.js';

useTestDatabase();

beforeEach(() => {
  mockStripe();
});

const postReview = (customer, product, body) =>
  request(app).post(`/api/products/${product.id}/reviews`).set(customer.auth).send(body);

/** A customer who has received the product, so they are allowed to review it. */
async function createCustomerWithDeliveredOrder(product) {
  const customer = await createUser();
  const order = await orderProduct(customer, product);
  await Order.updateOne({ _id: order._id }, { status: 'delivered' });
  return customer;
}

const ratingOf = (product) => Product.findById(product.id).select('avgRating reviewCount').lean();

describe('Reviews', () => {
  it('can only be written once the product has been delivered', async () => {
    const product = await createProduct();
    const customer = await createUser();
    await orderProduct(customer, product); // ordered, but not delivered yet

    const response = await postReview(customer, product, { rating: 5, comment: 'Great!' });

    expect(response.status).toBe(403);
  });

  it('are limited to one per customer per product', async () => {
    const product = await createProduct();
    const customer = await createCustomerWithDeliveredOrder(product);

    const first = await postReview(customer, product, { rating: 5, comment: 'Great!' });
    const second = await postReview(customer, product, { rating: 1, comment: 'Changed my mind' });

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
  });

  it('only accept a rating from 1 to 5', async () => {
    const product = await createProduct();
    const customer = await createCustomerWithDeliveredOrder(product);

    const response = await postReview(customer, product, { rating: 6, comment: 'Too good' });

    expect(response.status).toBe(400);
  });

  it('keep the product rating in sync on create, edit and delete', async () => {
    const product = await createProduct({ stock: 10 });
    const alice = await createCustomerWithDeliveredOrder(product);
    const bob = await createCustomerWithDeliveredOrder(product);

    const aliceReview = await postReview(alice, product, { rating: 5, comment: 'Love it' });
    await postReview(bob, product, { rating: 2, comment: 'Not for me' });
    expect(await ratingOf(product)).toMatchObject({ avgRating: 3.5, reviewCount: 2 });

    await request(app)
      .patch(`/api/reviews/${aliceReview.body.data._id}`)
      .set(alice.auth)
      .send({ rating: 4 });
    expect(await ratingOf(product)).toMatchObject({ avgRating: 3, reviewCount: 2 });

    await request(app).delete(`/api/reviews/${aliceReview.body.data._id}`).set(alice.auth);
    expect(await ratingOf(product)).toMatchObject({ avgRating: 2, reviewCount: 1 });
  });

  it('cannot be edited by anyone but their author', async () => {
    const product = await createProduct();
    const author = await createCustomerWithDeliveredOrder(product);
    const stranger = await createUser();
    const review = await postReview(author, product, { rating: 5, comment: 'Love it' });

    const response = await request(app)
      .patch(`/api/reviews/${review.body.data._id}`)
      .set(stranger.auth)
      .send({ rating: 1 });

    expect(response.status).toBe(404);
  });
});
