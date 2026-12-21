import { centsToDollars, DOLLAR_AMOUNT_PATTERN, dollarsToCents } from './money';

describe('dollarsToCents', () => {
  it.each([
    ['19.99', 1999], // the classic float trap: 19.99 * 100 is 1998.9999999999998
    ['0.07', 7],
    ['5', 500],
    ['5.5', 550],
    ['1234.50', 123450],
  ])('converts "%s" to %i cents', (typed, cents) => {
    expect(dollarsToCents(typed)).toBe(cents);
  });
});

describe('centsToDollars', () => {
  it.each([
    [1999, '19.99'],
    [7, '0.07'],
    [500, '5.00'],
  ])('converts %i cents to "%s"', (cents, text) => {
    expect(centsToDollars(cents)).toBe(text);
  });
});

describe('DOLLAR_AMOUNT_PATTERN', () => {
  it.each(['5', '5.5', '19.99'])('accepts "%s"', (text) => {
    expect(DOLLAR_AMOUNT_PATTERN.test(text)).toBe(true);
  });

  it.each(['', 'abc', '-5', '5.999', '1,000', '.5'])('rejects "%s"', (text) => {
    expect(DOLLAR_AMOUNT_PATTERN.test(text)).toBe(false);
  });
});
