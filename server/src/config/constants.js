/**
 * Business constants shared across the API.
 * All money values in this codebase are integer cents (499 = $4.99).
 */

export const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  ADMIN: 'admin',
});

export const ORDER_STATUS = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

/** A customer may cancel only before the order ships. */
export const CANCELLABLE_STATUSES = [ORDER_STATUS.PENDING, ORDER_STATUS.PAID];

/**
 * Fulfilment moves strictly forward.
 * Key: the status an admin moves an order to. Value: the status it must currently be in.
 */
export const FULFILMENT_FLOW = Object.freeze({
  [ORDER_STATUS.SHIPPED]: ORDER_STATUS.PAID,
  [ORDER_STATUS.DELIVERED]: ORDER_STATUS.SHIPPED,
});

/** Orders in these statuses have been paid for, so they count towards revenue and sales. */
export const REVENUE_STATUSES = [ORDER_STATUS.PAID, ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED];

export const CURRENCY = 'usd';

export const SHIPPING = Object.freeze({
  FLAT_RATE: 499,
  FREE_FROM_SUBTOTAL: 5000,
});

export const AUTH = Object.freeze({
  BCRYPT_COST: 12,
  ACCESS_TOKEN_TTL: '15m',
  REFRESH_TOKEN_TTL_DAYS: 7,
  REFRESH_COOKIE_NAME: 'refreshToken',
});

export const PENDING_ORDER_TTL_MINUTES = 30;
export const LOW_STOCK_THRESHOLD = 5;
export const MAX_PRODUCT_IMAGES = 4;
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;
export const REVENUE_CHART_DAYS = 14;
