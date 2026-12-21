/**
 * Options for helmet, which sets the HTTP security headers.
 *
 * Helmet's defaults are kept. The Content-Security-Policy is widened only for
 * the outside services the store really uses, which matters when this server
 * also serves the React app (see middlewares/serveClient.js).
 */
const STRIPE_JS = ['https://js.stripe.com', 'https://*.js.stripe.com'];
const PRODUCT_IMAGE_HOSTS = ['https://res.cloudinary.com', 'https://cdn.dummyjson.com'];

export const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      // Stripe.js must be loaded from Stripe, and it renders the card form in its own iframes.
      'script-src': ["'self'", ...STRIPE_JS],
      'frame-src': [...STRIPE_JS, 'https://hooks.stripe.com'],
      'connect-src': ["'self'", 'https://api.stripe.com'],
      // `data:` and `blob:` are the local previews of images an admin is uploading.
      'img-src': ["'self'", 'data:', 'blob:', ...PRODUCT_IMAGE_HOSTS, 'https://*.stripe.com'],
    },
  },
};
