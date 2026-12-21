import { model, Schema } from 'mongoose';
import { ROLES } from '../config/constants.js';
import { addressSchema } from './address.schema.js';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.CUSTOMER },
    address: addressSchema,
    isActive: { type: Boolean, default: true },

    // `select: false` keeps the hashes out of every query unless explicitly requested.
    passwordHash: { type: String, required: true, select: false },
    /** SHA-256 of the one refresh token that is currently valid for this user. */
    refreshTokenHash: { type: String, select: false },
  },
  { timestamps: true },
);

// Second line of defence: even if a hash was selected, it is never serialised into a response.
userSchema.set('toJSON', {
  transform(_doc, json) {
    delete json.passwordHash;
    delete json.refreshTokenHash;
    delete json.__v;
    return json;
  },
});

export const User = model('User', userSchema);
