import { DOLLAR_AMOUNT_PATTERN, dollarsToCents } from '@/lib/money';

/**
 * The product list filters live in the URL query string, for example:
 *
 *   /products?search=lamp&category=home-kitchen&minPrice=10&maxPrice=50&sort=price_asc&page=2
 *
 * That makes every filtered view a link that can be shared, bookmarked and
 * reached with the browser's back button. This file converts between the
 * three shapes involved: URL text, the `filters` object the UI works with,
 * and the query the API expects.
 */

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

export const RATING_OPTIONS = [4, 3, 2, 1];

export const DEFAULT_SORT = 'newest';
export const PAGE_SIZE = 12;

const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

/**
 * Reads the filters from the URL. A URL can be edited by hand, so anything
 * invalid falls back to "no filter" instead of reaching the API.
 */
export function readFilters(searchParams) {
  const text = (key) => searchParams.get(key)?.trim() ?? '';
  const price = (key) => (DOLLAR_AMOUNT_PATTERN.test(text(key)) ? text(key) : '');

  const sort = text('sort');
  const minRating = Number(text('minRating'));
  const page = Number(text('page'));

  return {
    search: text('search'),
    category: text('category'),
    minPrice: price('minPrice'), // dollars, as typed: "10" or "10.50"
    maxPrice: price('maxPrice'),
    minRating: RATING_OPTIONS.includes(minRating) ? minRating : 0,
    inStock: text('inStock') === 'true',
    sort: SORT_VALUES.includes(sort) ? sort : DEFAULT_SORT,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** A filter with one of these values is "off" and is left out of the URL to keep it short. */
const isOff = (key, value) =>
  value === '' ||
  value === false ||
  value === 0 ||
  (key === 'sort' && value === DEFAULT_SORT) ||
  (key === 'page' && value === 1);

/** Returns the URL query string for `filters` with `changes` applied. */
export function writeFilters(searchParams, changes) {
  const next = new URLSearchParams(searchParams);

  // Changing any filter starts again from the first page.
  const allChanges = 'page' in changes ? changes : { ...changes, page: 1 };

  Object.entries(allChanges).forEach(([key, value]) => {
    if (isOff(key, value)) next.delete(key);
    else next.set(key, String(value));
  });

  return next;
}

/** The query the API expects: active filters only, and prices in integer cents. */
export function toApiParams(filters) {
  const params = { page: filters.page, limit: PAGE_SIZE, sort: filters.sort };

  if (filters.search) params.search = filters.search;
  if (filters.category) params.category = filters.category;
  if (filters.minPrice) params.minPrice = dollarsToCents(filters.minPrice);
  if (filters.maxPrice) params.maxPrice = dollarsToCents(filters.maxPrice);
  if (filters.minRating) params.minRating = filters.minRating;
  if (filters.inStock) params.inStock = true;

  return params;
}

/** How many filters are narrowing the list right now (sorting and paging are not filters). */
export function countActiveFilters(filters) {
  const { search, category, minPrice, maxPrice, minRating, inStock } = filters;
  return [search, category, minPrice || maxPrice, minRating, inStock].filter(Boolean).length;
}
