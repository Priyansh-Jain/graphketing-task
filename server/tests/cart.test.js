import request from 'supertest';
import { app } from '../src/app.js';
import { Product } from '../src/models/Product.js';
import { addToCart, createProduct, createUser, placeOrder } from './helpers/factories.js';
import { useTestDatabase } from './helpers/testDatabase.js';

useTestDatabase();

describe('Cart', () => {
  it('prices the cart on the server and ignores a price sent by the client', async () => {
    const customer = await createUser();
    const product = await createProduct({ price: 2000 });

    const response = await request(app)
      .post('/api/cart/items')
      .set(customer.auth)
      .send({ productId: product.id, quantity: 2, price: 1 });

    expect(response.body.data).toMatchObject({
      items: [{ quantity: 2, lineTotal: 4000 }],
      subtotal: 4000,
      shipping: 499, // below the free-shipping threshold
      total: 4499,
    });
  });

  it('always reflects the current product price', async () => {
    const customer = await createUser();
    const product = await createProduct({ price: 2000 });
    await addToCart(customer, product, 1);

    await Product.updateOne({ _id: product.id }, { price: 6000 });
    const cart = await request(app).get('/api/cart').set(customer.auth);

    expect(cart.body.data).toMatchObject({ subtotal: 6000, shipping: 0, total: 6000 });
  });

  it('does not let the quantity exceed the available stock', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 3 });
    await addToCart(customer, product, 2);

    const addTooMany = await addToCart(customer, product, 2); // 2 + 2 > 3
    const setTooMany = await request(app)
      .patch(`/api/cart/items/${product.id}`)
      .set(customer.auth)
      .send({ quantity: 4 });

    expect(addTooMany.status).toBe(409);
    expect(setTooMany.status).toBe(409);
    expect(setTooMany.body.message).toMatch(/Only 3/);
  });

  it('prices a guest cart without storing anything', async () => {
    const product = await createProduct({ price: 3000 });

    const response = await request(app)
      .post('/api/cart/quote')
      .send({ items: [{ productId: product.id, quantity: 2 }] });

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ itemCount: 2, subtotal: 6000, total: 6000 });
  });

  it('merges a guest cart after login, capped at the available stock', async () => {
    const customer = await createUser();
    const product = await createProduct({ stock: 5 });
    const soldOut = await createProduct({ stock: 0 });
    await addToCart(customer, product, 2);

    const response = await request(app)
      .post('/api/cart/merge')
      .set(customer.auth)
      .send({
        items: [
          { productId: product.id, quantity: 10 },
          { productId: soldOut.id, quantity: 1 },
        ],
      });

    expect(response.body.data.items).toHaveLength(1);
    expect(response.body.data.items[0].quantity).toBe(5);
  });

  it('drops a product that was removed from the store, so it cannot block checkout', async () => {
    const customer = await createUser();
    const [kept, removed] = await Promise.all([createProduct(), createProduct()]);
    await addToCart(customer, kept);
    await addToCart(customer, removed);
    await Product.updateOne({ _id: removed.id }, { isDeleted: true }); // an admin deletes it

    const cart = await request(app).get('/api/cart').set(customer.auth);
    const order = await placeOrder(customer);

    expect(cart.body.data.items).toHaveLength(1);
    expect(order.status).toBe(201);
    expect(order.body.data.items).toHaveLength(1);
  });

  it('recognises a product id written in upper case', async () => {
    const product = await createProduct({ price: 3000 });

    const response = await request(app)
      .post('/api/cart/quote')
      .send({ items: [{ productId: product.id.toUpperCase(), quantity: 1 }] });

    expect(response.body.data).toMatchObject({ itemCount: 1, subtotal: 3000 });
  });
});
