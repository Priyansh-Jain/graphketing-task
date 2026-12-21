import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { readFilters, writeFilters } from './filters';

/**
 * The product list filters, stored in the URL query string (see ./filters.js).
 *
 * @example
 * const { filters, setFilters, clearFilters } = useProductFilters();
 * setFilters({ category: 'fashion' }); // -> /products?category=fashion
 */
export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const setFilters = useCallback(
    (changes) => setSearchParams((current) => writeFilters(current, changes)),
    [setSearchParams],
  );

  const clearFilters = useCallback(() => setSearchParams({}), [setSearchParams]);

  return { filters: readFilters(searchParams), setFilters, clearFilters };
}
