import dotenv from 'dotenv';
import { z } from 'zod';
import './validationMessages.js';

dotenv.config({ quiet: true });

/**
 * Every setting the API needs, validated once at startup.
 * If anything is missing or malformed the process exits immediately (fail fast),
 * so a misconfigured server never starts serving requests.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

  MONGODB_URI: z.string().min(1),
  CLIENT_ORIGINS: z.string().min(1),
  /** Optional. When set, the API also serves the built React app from this folder. */
  CLIENT_DIST_DIR: z.string().optional(),

  JWT_ACCESS_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'must be at least 32 characters'),

  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),

  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues.map(
    (issue) => `  - ${issue.path.join('.')}: ${issue.message}`,
  );
  // The logger depends on this module, so plain console output is used here.
  console.error(`Invalid environment configuration:\n${problems.join('\n')}`);
  process.exit(1);
}

export const env = Object.freeze({
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  isDevelopment: parsed.data.NODE_ENV === 'development',
  isTest: parsed.data.NODE_ENV === 'test',
  /** CORS allow-list, parsed from the comma-separated CLIENT_ORIGINS value. */
  clientOrigins: parsed.data.CLIENT_ORIGINS.split(',').map((origin) => origin.trim()),
});
