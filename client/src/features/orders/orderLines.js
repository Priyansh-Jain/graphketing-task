/**
 * <OrderItems> shows lines of the shape `{ id, name, image, price, quantity, href }`.
 * These two functions build that shape from an order and from a cart.
 */

const productPath = (slug) => (slug ? `/products/${slug}` : undefined);

/**
 * Order lines are snapshots: name, price and image as they were when the order
 * was placed. Only the link uses the live product (`item.product` is `{ _id, slug }`).
 */
export const fromOrder = (order) =>
  order.items.map((item, index) => ({
    id: item.product?._id ?? index,
    name: item.name,
    image: item.image,
    price: item.price,
    quantity: item.quantity,
    href: productPath(item.product?.slug),
  }));

/** Cart lines point at the live product. */
export const fromCart = (cart) =>
  cart.items.map(({ product, quantity }) => ({
    id: product._id,
    name: product.name,
    image: product.image,
    price: product.price,
    quantity,
    href: productPath(product.slug),
  }));
