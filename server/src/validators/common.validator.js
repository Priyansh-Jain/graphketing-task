import { z } from 'zod';
import { COUNTRY_CODES } from '../config/countries.js';

/** Building blocks reused by the feature validators. */

/**
 * A MongoDB id. Upper-case input is accepted and converted to lower case, the spelling
 * MongoDB itself uses, so two ids for the same document always compare as equal.
 */
export const objectId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Invalid id')
  .toLowerCase();

export const idParams = z.object({ id: objectId });

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export const addressSchema = z.object({
  line1: z.string().trim().min(1, 'Address line 1 is required').max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(1, 'City is required').max(80),
  state: z.string().trim().min(1, 'State is required').max(80),
  postalCode: z.string().trim().min(3, 'Postal code is required').max(12),
  // A two-letter code such as "US". The client offers the countries in a dropdown.
  country: z.enum(COUNTRY_CODES, { error: 'Choose a country from the list' }),
});
