import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { AUTH } from '../config/constants.js';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

/** Short-lived token the client sends in the Authorization header. */
export function signAccessToken(user) {
  return jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
    subject: String(user._id),
    expiresIn: AUTH.ACCESS_TOKEN_TTL,
  });
}

/** Long-lived token stored in an httpOnly cookie and exchanged for new access tokens. */
export function signRefreshToken(userId) {
  return jwt.sign({}, env.JWT_REFRESH_SECRET, {
    subject: String(userId),
    expiresIn: `${AUTH.REFRESH_TOKEN_TTL_DAYS}d`,
    // A random id makes every refresh token unique, even two issued in the same second.
    jwtid: crypto.randomUUID(),
  });
}

export function verifyAccessToken(token) {
  return verify(token, env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  return verify(token, env.JWT_REFRESH_SECRET);
}

/**
 * Refresh tokens are stored hashed, so a database leak does not expose usable tokens.
 * SHA-256 is the right tool here (not bcrypt): the token is already high-entropy,
 * and bcrypt silently ignores everything past 72 bytes, which a JWT exceeds.
 */
export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function verify(token, secret) {
  try {
    return jwt.verify(token, secret);
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
}
