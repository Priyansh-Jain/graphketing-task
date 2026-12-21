import { z } from 'zod';
import { idParams, objectId, paginationQuery } from './common.validator.js';

const productParams = z.object({ productId: objectId });

const reviewBody = z.object({
  rating: z
    .number()
    .int('Rating must be a whole number')
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5'),
  comment: z.string().trim().min(3, 'Comment must be at least 3 characters').max(1000),
});

export const productReviewsSchema = {
  params: productParams,
};

export const listReviewsSchema = {
  params: productParams,
  query: paginationQuery,
};

export const createReviewSchema = {
  params: productParams,
  body: reviewBody,
};

export const updateReviewSchema = {
  params: idParams,
  body: reviewBody
    .partial()
    .refine((body) => Object.keys(body).length > 0, 'Provide a rating or a comment to update'),
};

export const reviewIdSchema = {
  params: idParams,
};
