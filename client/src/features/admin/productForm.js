import { z } from 'zod';
import { MAX_PRODUCT_IMAGES } from '@/lib/constants';
import { centsToDollars, DOLLAR_AMOUNT_PATTERN, dollarsToCents } from '@/lib/money';

/**
 * Everything about the product form that is not markup: its validation rules
 * and the conversion between a product from the API and the form's values.
 * (The form shows the price in dollars; the API stores integer cents.)
 */

export const productFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens only'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must be at most 2000 characters'),
  price: z
    .string()
    .trim()
    .regex(DOLLAR_AMOUNT_PATTERN, 'Enter a price like 19.99')
    .refine((price) => dollarsToCents(price) > 0, 'Price must be greater than 0'),
  category: z.string().min(1, 'Choose a category'),
  stock: z
    .number({ invalid_type_error: 'Enter the stock' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative'),
  sku: z.string().trim().min(3, 'SKU must be at least 3 characters').max(40),
  images: z.array(z.string().url()).max(MAX_PRODUCT_IMAGES),
});

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  price: '',
  category: '',
  stock: 0,
  sku: '',
  images: [],
};

/** The form's starting values: empty for a new product, filled in when editing. */
export function toFormValues(product) {
  if (!product) return EMPTY_FORM;

  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: centsToDollars(product.price),
    category: product.category._id,
    stock: product.stock,
    sku: product.sku,
    images: product.images,
  };
}

/** The request body for the API, built from validated form values. */
export function toApiProduct({ slug, price, ...rest }) {
  return {
    ...rest,
    price: dollarsToCents(price),
    // An empty slug is left out, and the API then generates one from the name.
    ...(slug && { slug }),
  };
}
