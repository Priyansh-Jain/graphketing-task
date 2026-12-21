/** A price as a person types it: digits with at most two decimals, for example "19.99". */
export const DOLLAR_AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

/**
 * Converts a typed price into integer cents using text handling only,
 * so no floating-point arithmetic is involved ("19.99" * 100 is 1998.9999… in JavaScript).
 * @example dollarsToCents('19.99') // 1999
 * @example dollarsToCents('5')     // 500
 */
export function dollarsToCents(dollarAmount) {
  const [dollars, cents = ''] = String(dollarAmount).trim().split('.');
  return Number(dollars) * 100 + Number(cents.padEnd(2, '0'));
}

/**
 * The reverse, for pre-filling a price input.
 * @example centsToDollars(1999) // "19.99"
 */
export function centsToDollars(cents) {
  const dollars = Math.floor(cents / 100);
  const remainder = String(cents % 100).padStart(2, '0');
  return `${dollars}.${remainder}`;
}
