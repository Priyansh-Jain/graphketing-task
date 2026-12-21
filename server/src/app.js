import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import { corsOptions } from './config/cors.js';
import { env } from './config/env.js';
import { helmetOptions } from './config/security.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { serveClient } from './middlewares/serveClient.js';
import apiRoutes from './routes/index.js';
import paymentRoutes from './routes/payment.routes.js';

/**
 * The Express application: security middleware, body parsing, routes, error handling.
 * It is exported without listening so tests can drive it directly with Supertest.
 */
export const app = express();

// Behind a hosting proxy the real client IP is in X-Forwarded-For (needed for rate limiting).
if (env.isProduction) app.set('trust proxy', 1);

app.use(helmet(helmetOptions));
app.use(cors(corsOptions));
app.use(requestLogger);

// The Stripe webhook needs the raw request body, so it is mounted before the JSON parser.
app.use('/api/payments', paymentRoutes);

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(mongoSanitize());

app.use('/api', apiRoutes);

// Optional: one server for both the API and the React app (see .env.example).
if (env.CLIENT_DIST_DIR) app.use(serveClient(env.CLIENT_DIST_DIR));

app.use(notFound);
app.use(errorHandler);
