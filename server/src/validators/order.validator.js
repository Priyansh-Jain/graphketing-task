import { z } from 'zod';
import { ORDER_STATUS } from '../config/constants.js';
import { addressSchema, idParams, paginationQuery } from './common.validator.js';

// A calendar day such as "2026-12-21", parsed as midnight UTC.
const calendarDay = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD')
  .pipe(z.coerce.date());

export const placeOrderSchema = {
  body: z.object({
    shippingAddress: addressSchema.extend({
      fullName: z.string().trim().min(2, 'Full name is required').max(80),
    }),
  }),
};

export const listMyOrdersSchema = {
  query: paginationQuery,
};

export const orderIdSchema = {
  params: idParams,
};

export const listAllOrdersSchema = {
  query: paginationQuery
    .extend({
      status: z.nativeEnum(ORDER_STATUS).optional(),
      from: calendarDay.optional(),
      to: calendarDay.optional(),
    })
    .refine(({ from, to }) => !from || !to || from <= to, {
      message: '"from" must be on or before "to"',
      path: ['from'],
    }),
};

export const advanceOrderStatusSchema = {
  params: idParams,
  body: z.object({
    status: z.enum([ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED]),
  }),
};
