import { env } from './env.js';
import { ApiError } from '../utils/ApiError.js';

/** Only browser origins listed in CLIENT_ORIGINS may call the API with credentials. */
export const corsOptions = {
  origin(origin, callback) {
    // Requests without an Origin header (curl, Stripe webhooks, same-origin proxies) are not cross-origin.
    if (!origin || env.clientOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(ApiError.forbidden(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
};
