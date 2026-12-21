import { ApiError } from '../utils/ApiError.js';

/**
 * Role guard. Must run after `authenticate`.
 *
 * @example router.use(authenticate, authorize(ROLES.ADMIN))
 * @param {...string} allowedRoles
 */
export const authorize =
  (...allowedRoles) =>
  (req, _res, next) => {
    if (!allowedRoles.includes(req.user.role)) return next(ApiError.forbidden());
    next();
  };
