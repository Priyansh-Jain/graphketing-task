import crypto from 'node:crypto';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { paginate } from '../utils/pagination.js';
import { slugify } from '../utils/slugify.js';

const RELATED_PRODUCTS_LIMIT = 4;
const CATEGORY_SUMMARY = { path: 'category', select: 'name slug' };

// `_id` is the tie-breaker, so products with equal values keep a stable order across pages.
const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  rating: { avgRating: -1, reviewCount: -1, _id: 1 },
};

/** Public catalogue: search, filters, sorting and pagination in a single query. */
export async function listProducts(query) {
  const { search, category, minPrice, maxPrice, minRating, inStock, sort, page, limit } = query;
  const filter = { isDeleted: false };

  if (search) filter.$text = { $search: search };
  if (category) filter.category = await findCategoryId(category);
  if (minPrice !== undefined) filter.price = { ...filter.price, $gte: minPrice };
  if (maxPrice !== undefined) filter.price = { ...filter.price, $lte: maxPrice };
  if (minRating) filter.avgRating = { $gte: minRating };
  if (inStock) filter.stock = { $gt: 0 };

  return paginate(Product, {
    filter,
    sort: SORT_OPTIONS[sort],
    page,
    limit,
    populate: CATEGORY_SUMMARY,
  });
}

export async function getProductBySlug(slug) {
  const product = await Product.findOne({ slug, isDeleted: false })
    .populate(CATEGORY_SUMMARY)
    .lean();
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

/** Other products from the same category, best rated first. */
export async function listRelatedProducts(slug) {
  const product = await getProductBySlug(slug);

  return Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
    isDeleted: false,
  })
    .sort(SORT_OPTIONS.rating)
    .limit(RELATED_PRODUCTS_LIMIT)
    .populate(CATEGORY_SUMMARY)
    .lean();
}

export async function createProduct(data) {
  await assertCategoryExists(data.category);

  const slug = data.slug ?? (await generateUniqueSlug(data.name));
  const product = await Product.create({ ...data, slug });
  return product.populate(CATEGORY_SUMMARY);
}

/** Also used for restocking: `updateProduct(id, { stock })`. */
export async function updateProduct(productId, updates) {
  if (updates.category) await assertCategoryExists(updates.category);

  const product = await Product.findOneAndUpdate({ _id: productId, isDeleted: false }, updates, {
    returnDocument: 'after',
    runValidators: true,
  }).populate(CATEGORY_SUMMARY);

  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

export async function softDeleteProduct(productId) {
  const product = await Product.findOneAndUpdate(
    { _id: productId, isDeleted: false },
    { isDeleted: true },
  );
  if (!product) throw ApiError.notFound('Product not found');
}

/** Resolves a category slug to its id. An unknown slug resolves to `null`, which matches no product. */
async function findCategoryId(slug) {
  const category = await Category.findOne({ slug }).select('_id').lean();
  return category?._id ?? null;
}

async function assertCategoryExists(categoryId) {
  if (!(await Category.exists({ _id: categoryId }))) {
    throw ApiError.badRequest('Category does not exist', [
      { field: 'category', message: 'Category does not exist' },
    ]);
  }
}

async function generateUniqueSlug(name) {
  const baseSlug = slugify(name);
  const isTaken = await Product.exists({ slug: baseSlug });
  return isTaken ? `${baseSlug}-${crypto.randomBytes(3).toString('hex')}` : baseSlug;
}
