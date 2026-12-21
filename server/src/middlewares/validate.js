import '../config/validationMessages.js';
import { ApiError } from '../utils/ApiError.js';

const REQUEST_PARTS = ['params', 'query', 'body'];

/**
 * Validates the request against Zod schemas, one per request part.
 * On success each part is replaced by the parsed value, so controllers only
 * ever see data that is validated, type-coerced and stripped of unknown keys.
 *
 * @example router.post('/', validate({ body: createProductSchema }), controller.create)
 * @param {{ params?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, body?: import('zod').ZodTypeAny }} schemas
 */
export const validate = (schemas) => (req, _res, next) => {
  for (const part of REQUEST_PARTS) {
    const schema = schemas[part];
    if (!schema) continue;

    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(ApiError.badRequest('Validation failed', errors));
    }

    req[part] = result.data;
  }

  next();
};
