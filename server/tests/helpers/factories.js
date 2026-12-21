import request from 'supertest';
import { app } from '../../src/app.js';
import { ROLES } from '../../src/config/constants.js';
import { Category } from '../../src/models/Category.js';
import { Product } from '../../src/models/Product.js';
import { User } from '../../src/models/User.js';
import { signAccessToken } from '../../src/utils/tokens.js';

/** Small builders that keep the tests focused on behaviour instead of setup. */

let sequence = 0;
const nextNumber = () => (sequence += 1);

export const SHIPPING_ADDRESS = {
  fullName: 'Test Customer',
  line1: '1 Test Street',
  city: 'Testville',
  state: 'CA',
  postalCode: '94107',
  country: 'United States',
};

/**
 * Creates a user directly in the database and returns it together with a
 * ready-to-use Authorization header: `request(app).get(url).set(customer.auth)`.
 */
export async function createUser({ role = ROLES.CUSTOMER } = {}) {
  const number = nextNumber();
  const user = await User.create({
    name: `User ${number}`,
    email: `user${number}@example.com`,
    passwordHash: 'not-used-these-users-authenticate-by-token',
    role,
  });

  return { user, auth: { Authorization: `Bearer ${signAccessToken(user)}` } };
}

export const createAdmin = () => createUser({ role: ROLES.ADMIN });

export async function createProduct(overrides = {}) {
  const number = nextNumber();
  const category = await Category.findOneAndUpdate(
    { slug: 'test-category' },
    { name: 'Test Category' },
    { upsert: true, returnDocument: 'after' },
  );

  return Product.create({
    name: `Product ${number}`,
    slug: `product-${number}`,
    description: 'A product used in automated tests.',
    price: 2500,
    stock: 10,
    sku: `SKU-${number}`,
    category: category._id,
    ...overrides,
  });
}

export function addToCart(customer, product, quantity = 1) {
  return request(app)
    .post('/api/cart/items')
    .set(customer.auth)
    .send({ productId: product.id, quantity });
}

export function placeOrder(customer) {
  return request(app)
    .post('/api/orders')
    .set(customer.auth)
    .send({ shippingAddress: SHIPPING_ADDRESS });
}

/** Adds one product to the customer's cart and places the order. Returns the created order. */
export async function orderProduct(customer, product, quantity = 1) {
  await addToCart(customer, product, quantity);
  const response = await placeOrder(customer);
  return response.body.data;
}

export async function getStock(product) {
  const { stock } = await Product.findById(product.id).select('stock').lean();
  return stock;
}
