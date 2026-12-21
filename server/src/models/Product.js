import { model, Schema } from 'mongoose';
import { MAX_PRODUCT_IMAGES } from '../config/constants.js';

const wholeNumber = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number',
};

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    /** Price in integer cents (1999 = $19.99). */
    price: { type: Number, required: true, min: 0, validate: wholeNumber },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    images: {
      type: [String],
      validate: {
        validator: (images) => images.length <= MAX_PRODUCT_IMAGES,
        message: `A product can have at most ${MAX_PRODUCT_IMAGES} images`,
      },
    },
    stock: { type: Number, required: true, min: 0, validate: wholeNumber },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },

    // Denormalised from the reviews collection, so listings can filter and sort by rating.
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },

    /** Soft delete: the product disappears from the store but past orders still reference it. */
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Full-text search over name and description. The weights set the relevance score of a match
// (name counts five times as much); the catalogue does not sort by that score yet.
productSchema.index(
  { name: 'text', description: 'text' },
  { weights: { name: 5, description: 1 } },
);
// Category pages filtered or sorted by price.
productSchema.index({ category: 1, price: 1 });
// Price filter and price sort across the whole catalogue.
productSchema.index({ price: 1 });

export const Product = model('Product', productSchema);
