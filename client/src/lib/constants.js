/** Values shared with the API. Keep them in sync with server/src/config/constants.js. */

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

/** A customer may cancel an order only before it ships. */
export const CANCELLABLE_STATUSES = [ORDER_STATUS.PENDING, ORDER_STATUS.PAID];

export const MAX_PRODUCT_IMAGES = 4;
export const LOW_STOCK_THRESHOLD = 5;
