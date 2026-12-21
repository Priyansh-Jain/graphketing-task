import { useSearchParams } from 'react-router-dom';

/**
 * Text filters kept in the URL query string, so a filtered table can be
 * bookmarked, shared and reached again with the back button.
 *
 * @param {string[]} keys The filter names, for example ['status', 'from', 'to']
 * @returns {[Record<string, string>, (changes: Record<string, string>) => void]}
 *
 * @example
 * const [filters, setFilters] = useUrlFilters(['status']);
 * filters.status;                  // "" when the filter is off
 * setFilters({ status: 'paid' });  // -> ?status=paid
 */
export function useUrlFilters(keys) {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = Object.fromEntries(keys.map((key) => [key, searchParams.get(key) ?? '']));

  const setFilters = (changes) =>
    setSearchParams((current) => {
      const next = new URLSearchParams(current);

      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      next.delete('page'); // a different filter starts again from the first page

      return next;
    });

  return [filters, setFilters];
}

/** Only the filters that are switched on, ready to be sent as API query parameters. */
export function activeFilters(filters) {
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
}
