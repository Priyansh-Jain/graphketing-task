import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateTotals } from './pricing.service.js';

const PRODUCT_FIELDS = 'name slug price images stock isDeleted';

/**
 * Every function returns the same "cart view":
 * `{ items: [{ product, quantity, lineTotal }], itemCount, subtotal, shipping, total }`,
 * always priced from the current product data in the database.
 */

export async function getCart(userId) {
  const cart = await Cart.findOne({ user: userId })
    .populate('items.product', PRODUCT_FIELDS)
    .lean();
  const lines = cart?.items ?? [];
  const availableLines = lines.filter(isAvailable);

  // A product that was removed from the store also leaves the stored cart. Otherwise the
  // customer would have an invisible line that makes every attempt to check out fail.
  if (availableLines.length < lines.length) {
    const availableIds = availableLines.map(({ product }) => product._id);
    await Cart.updateOne(
      { user: userId },
      { $pull: { items: { product: { $nin: availableIds } } } },
    );
  }

  return toCartView(availableLines);
}

/** Prices a guest's local cart. Nothing is stored: the items come from the browser. */
export async function quoteCart(guestItems) {
  const productIds = guestItems.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } })
    .select(PRODUCT_FIELDS)
    .lean();
  const productById = new Map(products.map((product) => [String(product._id), product]));

  return toCartView(
    guestItems.map(({ productId, quantity }) => ({
      product: productById.get(productId),
      quantity,
    })),
  );
}

export async function addItem(userId, { productId, quantity }) {
  const product = await findAvailableProduct(productId);
  const cart = await findOrCreateCart(userId);

  const line = findLine(cart, productId);
  const newQuantity = (line?.quantity ?? 0) + quantity;
  assertStockCovers(product, newQuantity);

  if (line) line.quantity = newQuantity;
  else cart.items.push({ product: productId, quantity });

  await cart.save();
  return getCart(userId);
}

export async function setItemQuantity(userId, productId, quantity) {
  const product = await findAvailableProduct(productId);
  assertStockCovers(product, quantity);

  const result = await Cart.updateOne(
    { user: userId, 'items.product': productId },
    { $set: { 'items.$.quantity': quantity } },
  );
  if (result.matchedCount === 0) throw ApiError.notFound('This product is not in your cart');

  return getCart(userId);
}

export async function removeItem(userId, productId) {
  await Cart.updateOne({ user: userId }, { $pull: { items: { product: productId } } });
  return getCart(userId);
}

/**
 * Called right after login: adds the guest's local cart to the server cart.
 * Quantities are added together and capped at the available stock;
 * products that no longer exist or are sold out are skipped.
 */
export async function mergeGuestCart(userId, guestItems) {
  const productIds = guestItems.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, isDeleted: false })
    .select('stock')
    .lean();
  const stockById = new Map(products.map((product) => [String(product._id), product.stock]));

  const cart = await findOrCreateCart(userId);

  for (const { productId, quantity } of guestItems) {
    const stock = stockById.get(productId);
    if (!stock) continue;

    const line = findLine(cart, productId);
    const mergedQuantity = Math.min((line?.quantity ?? 0) + quantity, stock);

    if (line) line.quantity = mergedQuantity;
    else cart.items.push({ product: productId, quantity: mergedQuantity });
  }

  await cart.save();
  return getCart(userId);
}

/** False for a line whose product no longer exists or was removed from the store. */
const isAvailable = ({ product }) => Boolean(product) && !product.isDeleted;

function toCartView(lines) {
  const items = lines.filter(isAvailable).map(({ product, quantity }) => ({
    product: {
      _id: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.images[0] ?? null,
      stock: product.stock,
    },
    quantity,
    lineTotal: product.price * quantity,
  }));

  const totals = calculateTotals(
    items.map(({ product, quantity }) => ({ price: product.price, quantity })),
  );
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return { items, itemCount, ...totals };
}

function findOrCreateCart(userId) {
  return Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId } },
    { returnDocument: 'after', upsert: true },
  );
}

function findLine(cart, productId) {
  return cart.items.find((item) => item.product.equals(productId));
}

async function findAvailableProduct(productId) {
  const product = await Product.findOne({ _id: productId, isDeleted: false }).select('name stock');
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

function assertStockCovers(product, quantity) {
  if (quantity <= product.stock) return;

  throw ApiError.conflict(
    product.stock === 0
      ? `"${product.name}" is out of stock`
      : `Only ${product.stock} of "${product.name}" left in stock`,
  );
}
