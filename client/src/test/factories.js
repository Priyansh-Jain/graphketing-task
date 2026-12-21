/** Builders for the API objects the tests need. Override only what a test cares about. */

let nextId = 1;

export function buildProduct(overrides = {}) {
  const id = nextId++;
  return {
    _id: `product-${id}`,
    name: `Product ${id}`,
    slug: `product-${id}`,
    price: 1000,
    image: null,
    stock: 10,
    ...overrides,
  };
}

/**
 * A server-priced cart view, as every cart endpoint returns it.
 * @param {{ product: object, quantity: number }[]} lines
 */
export function buildCart(lines = [], { shipping = 499 } = {}) {
  const items = lines.map(({ product, quantity }) => ({
    product,
    quantity,
    lineTotal: product.price * quantity,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return { items, itemCount, subtotal, shipping, total: subtotal + shipping };
}

/** An error shaped like the ones Axios throws for an API error response. */
export function buildApiError(status, message) {
  return Object.assign(new Error(message), {
    isAxiosError: true,
    response: { status, data: { success: false, message } },
  });
}
