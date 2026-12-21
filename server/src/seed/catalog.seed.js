import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { slugify } from '../utils/slugify.js';
import { categories as categoryData, products as productData } from './data/catalog.js';

const MINUTE_IN_MS = 60 * 1000;

/** Creates the 3 categories and 36 products defined in `data/catalog.js`. */
export async function seedCatalog() {
  const categories = await Category.create(categoryData);
  const categoryIdBySlug = new Map(categories.map((category) => [category.slug, category._id]));

  const now = Date.now();
  const products = await Product.create(
    productData.map(({ categorySlug, ...product }, index) => ({
      ...product,
      slug: slugify(product.name),
      category: categoryIdBySlug.get(categorySlug),
      // Spread the creation times out, so the "newest" sort has a meaningful order.
      createdAt: new Date(now - index * MINUTE_IN_MS),
    })),
  );

  return { categories, products };
}
