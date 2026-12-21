/**
 * Wraps an async route handler so a rejected promise is forwarded to the
 * central error handler instead of becoming an unhandled rejection.
 */
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
