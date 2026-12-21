import request from 'supertest';
import { app } from '../src/app.js';
import { createAdmin, createProduct } from './helpers/factories.js';
import { useTestDatabase } from './helpers/testDatabase.js';

useTestDatabase();

/** The category that the product factory puts every test product in. */
const CATEGORY = { name: 'Test Category', slug: 'test-category' };

describe('Product responses', () => {
  it('describe the category of a newly created product by name and slug', async () => {
    const admin = await createAdmin();
    const existing = await createProduct();

    const response = await request(app)
      .post('/api/products')
      .set(admin.auth)
      .send({
        name: 'Walnut Desk Organiser',
        description: 'A solid walnut organiser with three compartments.',
        price: 3499,
        stock: 40,
        sku: 'HOM-WAL-001',
        category: String(existing.category),
      });

    expect(response.status).toBe(201);
    expect(response.body.data.category).toMatchObject(CATEGORY);
  });

  it('describe the category of related products the same way', async () => {
    const [product] = await Promise.all([createProduct(), createProduct()]);

    const response = await request(app).get(`/api/products/${product.slug}/related`);

    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].category).toMatchObject(CATEGORY);
  });
});
