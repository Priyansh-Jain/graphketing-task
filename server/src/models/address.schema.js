import { Schema } from 'mongoose';

/** Postal address fields, shared by the user profile and the order shipping address. */
export const addressFields = {
  line1: { type: String, required: true, trim: true },
  line2: { type: String, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  postalCode: { type: String, required: true, trim: true },
  country: { type: String, required: true, trim: true }, // two-letter ISO code, for example "US"
};

export const addressSchema = new Schema(addressFields, { _id: false });
