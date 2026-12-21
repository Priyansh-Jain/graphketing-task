import { loadStripe } from '@stripe/stripe-js';
import { env } from '@/lib/env';

/**
 * Stripe.js, loaded once. This file is imported only by the payment page,
 * which is a lazy route, so visitors who are just browsing never download it.
 *
 * `null` when no publishable key is configured (see client/.env.example).
 */
export const stripePromise = env.stripePublishableKey ? loadStripe(env.stripePublishableKey) : null;
