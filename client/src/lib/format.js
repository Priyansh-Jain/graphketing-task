const moneyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/**
 * The API sends every amount as integer cents; this is the only place they become text.
 * @example formatMoney(1999) // "$19.99"
 */
export function formatMoney(cents) {
  return moneyFormatter.format(cents / 100);
}

/** @example formatDate('2026-12-21T10:00:00Z') // "Dec 21, 2026" */
export function formatDate(isoDate) {
  return dateFormatter.format(new Date(isoDate));
}

/** @example formatDateTime('2026-12-21T10:00:00Z') // "Dec 21, 2026, 10:00 AM" */
export function formatDateTime(isoDate) {
  return dateTimeFormatter.format(new Date(isoDate));
}

/**
 * A short, readable order number derived from the order id.
 * @example formatOrderNumber('6b290b154c37f81523a4b446') // "#23A4B446"
 */
export function formatOrderNumber(orderId) {
  return `#${orderId.slice(-8).toUpperCase()}`;
}
