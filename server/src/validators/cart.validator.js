import { z } from 'zod';
import { objectId } from './common.validator.js';

const MAX_QUANTITY_PER_ITEM = 99;
const MAX_CART_LINES = 50;

const quantity = z
  .number()
  .int('Quantity must be a whole number')
  .min(1, 'Quantity must be at least 1')
  .max(MAX_QUANTITY_PER_ITEM, `Quantity cannot exceed ${MAX_QUANTITY_PER_ITEM}`);

// Note: there is deliberately no price field anywhere. Prices always come from the database.
const cartItem = z.object({ productId: objectId, quantity });

const productIdParams = z.object({ productId: objectId });

export const addItemSchema = {
  body: cartItem,
};

export const setItemQuantitySchema = {
  params: productIdParams,
  body: z.object({ quantity }),
};

export const removeItemSchema = {
  params: productIdParams,
};

/** Used by both the guest cart quote and the merge after login. */
export const guestCartSchema = {
  body: z.object({
    items: z.array(cartItem).max(MAX_CART_LINES),
  }),
};
