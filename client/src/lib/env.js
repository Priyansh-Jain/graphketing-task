/** Build-time settings, read once from the Vite environment (see `.env.example`). */
export const env = Object.freeze({
  apiUrl: import.meta.env.VITE_API_URL || '/api',
  stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '',
});
