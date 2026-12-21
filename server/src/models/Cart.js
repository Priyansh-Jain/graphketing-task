import { model, Schema } from 'mongoose';

const cartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

/**
 * The cart stores only product references and quantities.
 * Prices are never saved here: they are read from the products every time
 * the cart is priced, so the client cannot influence what it pays.
 */
const cartSchema = new Schema(
  {
    // `unique` guarantees one cart per user.
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
  },
  { timestamps: true },
);

export const Cart = model('Cart', cartSchema);
