import mongoose from 'mongoose';
import Stripe from 'stripe';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';

const DUPLICATE_KEY_CODE = 11000;

/** Translates any thrown error into an ApiError with the right HTTP status. */
function toApiError(error) {
  if (error instanceof ApiError) return error;

  if (error instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(error.errors).map(({ path, message }) => ({
      field: path,
      message,
    }));
    return ApiError.badRequest('Validation failed', errors);
  }

  if (error instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`Invalid value for "${error.path}"`);
  }

  if (error.code === DUPLICATE_KEY_CODE) {
    const field = Object.keys(error.keyPattern ?? {})[0] ?? 'value';
    return ApiError.conflict(`A record with this ${field} already exists`);
  }

  if (error instanceof Stripe.errors.StripeError) {
    return new ApiError(502, 'The payment provider could not be reached. Please try again.');
  }

  // Raised by express.json() for an unparsable or oversized request body.
  if (error.type === 'entity.parse.failed')
    return ApiError.badRequest('Request body is not valid JSON');
  if (error.type === 'entity.too.large') return new ApiError(413, 'Request body is too large');

  return new ApiError(500, 'Something went wrong. Please try again later.');
}

/**
 * Central error handler: the single place where errors become HTTP responses.
 * Every error response has the shape `{ success: false, message, errors? }`.
 */
// Express recognises an error handler by its four arguments, so `_next` must stay.
export function errorHandler(error, req, res, _next) {
  const { statusCode, message, errors } = toApiError(error);

  // Unexpected failures are logged in full; the client only sees a generic message.
  if (statusCode >= 500) {
    (req.log ?? logger).error({ err: error }, 'Unhandled error');
  }

  res.status(statusCode).json({ success: false, message, errors });
}
