/**
 * The cart as it will look once `productId` has the new `quantity`.
 * Used to update the screen immediately, before the server has answered.
 *
 * Amounts are integer cents, so this is exact arithmetic. Shipping is left as
 * it was: only the server knows the shipping rules, and its answer replaces
 * this guess a moment later.
 */
export function withQuantity(cart, productId, quantity) {
  const items = cart.items.map((item) =>
    item.product._id === productId
      ? { ...item, quantity, lineTotal: item.product.price * quantity }
      : item,
  );

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return { ...cart, items, itemCount, subtotal, total: subtotal + cart.shipping };
}
