import { SHIPPING } from '../config/constants.js';

/**
 * The single source of truth for money maths, used by both the cart and orders.
 * Everything is integer cents, so there are no floating-point rounding errors.
 */

export function calculateShipping(subtotal) {
  if (subtotal === 0 || subtotal >= SHIPPING.FREE_FROM_SUBTOTAL) return 0;
  return SHIPPING.FLAT_RATE;
}

/**
 * @param {{ price: number, quantity: number }[]} lines
 * @returns {{ subtotal: number, shipping: number, total: number }}
 */
export function calculateTotals(lines) {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shipping = calculateShipping(subtotal);

  return { subtotal, shipping, total: subtotal + shipping };
}
