import { model, Schema } from 'mongoose';

const reviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: { validator: Number.isInteger, message: 'Rating must be a whole number' },
    },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

// One review per customer per product, enforced by the database.
reviewSchema.index({ user: 1, product: 1 }, { unique: true });
// A product's reviews, newest first.
reviewSchema.index({ product: 1, createdAt: -1 });

export const Review = model('Review', reviewSchema);
