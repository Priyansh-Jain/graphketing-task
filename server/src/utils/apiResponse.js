/**
 * Sends the success envelope used by every endpoint:
 * `{ success: true, message?, data?, pagination? }`.
 */
export function sendSuccess(res, { statusCode = 200, message, data, pagination } = {}) {
  res.status(statusCode).json({ success: true, message, data, pagination });
}
