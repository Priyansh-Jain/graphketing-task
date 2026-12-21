import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/tokens.js';

/**
 * Requires a valid `Authorization: Bearer <access token>` header and attaches
 * the signed-in user to `req.user`.
 *
 * The user is loaded from the database on every request, so deactivating an
 * account or changing a role takes effect immediately instead of when the
 * 15-minute access token expires.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized();

  const { sub: userId } = verifyAccessToken(token);

  const user = await User.findById(userId);
  if (!user || !user.isActive) throw ApiError.unauthorized('This account is not available');

  req.user = user;
  next();
});
