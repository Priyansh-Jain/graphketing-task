import pinoHttp from 'pino-http';
import { logger } from '../config/logger.js';

/**
 * Logs one structured line per request and exposes `req.log` to handlers.
 * Only the method, URL and status are recorded: headers and bodies are left
 * out so passwords, tokens and card data can never end up in the logs.
 */
export const requestLogger = pinoHttp({
  logger,
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.url }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});
