import { z } from 'zod';
import { addressSchema, idParams, paginationQuery } from './common.validator.js';

export const updateProfileSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
      address: addressSchema,
    })
    .partial()
    .refine((body) => Object.keys(body).length > 0, 'Provide a name or an address to update'),
};

export const listUsersSchema = {
  query: paginationQuery.extend({
    search: z.string().trim().max(60).optional(),
  }),
};

export const setUserStatusSchema = {
  params: idParams,
  body: z.object({ isActive: z.boolean() }),
};
