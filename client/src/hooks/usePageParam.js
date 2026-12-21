import { useSearchParams } from 'react-router-dom';

/**
 * The current page number, kept in the URL as `?page=2` so that the back
 * button and shared links work. Returns `[page, setPage]`.
 */
export function usePageParam() {
  const [searchParams, setSearchParams] = useSearchParams();

  const pageInUrl = Number(searchParams.get('page'));
  const page = Number.isInteger(pageInUrl) && pageInUrl > 0 ? pageInUrl : 1;

  const setPage = (nextPage) =>
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (nextPage === 1) next.delete('page');
      else next.set('page', String(nextPage));
      return next;
    });

  return [page, setPage];
}
