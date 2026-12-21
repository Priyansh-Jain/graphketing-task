import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

/**
 * Brute-force protection for the auth endpoints: at most 20 failed attempts
 * per IP every 15 minutes. Successful requests are not counted, so normal use
 * (logging in, silent token refreshes) is never throttled.
 */
export const authRateLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: (_req, _res, next) =>
    next(new ApiError(429, 'Too many attempts. Please try again in a few minutes.')),
});
