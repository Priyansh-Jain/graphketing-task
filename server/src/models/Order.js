import { model, Schema } from 'mongoose';
import { ORDER_STATUS } from '../config/constants.js';
import { addressFields } from './address.schema.js';

/**
 * A snapshot of the product taken when the order was placed.
 * Name, price and image are copied, so later product edits never change past orders.
 */
const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true }, // integer cents, per unit
    quantity: { type: Number, required: true, min: 1 },
    image: String,
  },
  { _id: false },
);

const shippingAddressSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    ...addressFields,
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: { type: shippingAddressSchema, required: true },

    // Totals in integer cents, calculated on the server when the order is placed.
    subtotal: { type: Number, required: true },
    shipping: { type: Number, required: true },
    total: { type: Number, required: true },

    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },
    paymentIntentId: String,
    paidAt: Date,
    cancelledAt: Date,
  },
  { timestamps: true },
);

// A customer's orders, and "has this customer a delivered order with product X" (reviews).
orderSchema.index({ user: 1, status: 1 });
// Admin filters by status and date, and the job that expires old pending orders.
orderSchema.index({ status: 1, createdAt: 1 });

export const Order = model('Order', orderSchema);
