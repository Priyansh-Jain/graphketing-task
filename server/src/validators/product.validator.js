import { z } from 'zod';
import { MAX_PRODUCT_IMAGES } from '../config/constants.js';
import { idParams, objectId, paginationQuery } from './common.validator.js';

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens only');

const stock = z.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative');

const productBody = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  slug: slug.optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  price: z.number().int('Price must be in whole cents').positive('Price must be greater than 0'),
  category: objectId,
  images: z.array(z.string().url()).max(MAX_PRODUCT_IMAGES).optional(),
  stock,
  sku: z.string().trim().toUpperCase().min(3, 'SKU must be at least 3 characters').max(40),
});

export const listProductsSchema = {
  query: paginationQuery.extend({
    search: z.string().trim().max(80).optional(),
    category: slug.optional(),
    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    inStock: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
    sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating']).default('newest'),
  }),
};

export const productSlugSchema = {
  params: z.object({ slug }),
};

export const createProductSchema = {
  body: productBody,
};

export const updateProductSchema = {
  params: idParams,
  body: productBody
    .partial()
    .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update'),
};

export const updateStockSchema = {
  params: idParams,
  body: z.object({ stock }),
};

export const productIdSchema = {
  params: idParams,
};
