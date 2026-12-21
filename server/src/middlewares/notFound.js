import { ApiError } from '../utils/ApiError.js';

/** Catches requests that matched no route and answers with a JSON 404. */
export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} does not exist`));
}
