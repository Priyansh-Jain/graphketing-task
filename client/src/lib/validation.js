import { z } from 'zod';

/** Zod building blocks shared by several forms. They mirror the rules the API enforces. */

export const emailField = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address');

export const nameField = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(60, 'Name must be at most 60 characters');

export const newPasswordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters');

export const addressSchema = z.object({
  line1: z.string().trim().min(1, 'Address line 1 is required').max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(1, 'City is required').max(80),
  state: z.string().trim().min(1, 'State is required').max(80),
  postalCode: z.string().trim().min(3, 'Postal code is required').max(12),
  country: z.string().length(2, 'Country is required'), // a two-letter code, chosen from a dropdown
});

export const EMPTY_ADDRESS = {
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
};
