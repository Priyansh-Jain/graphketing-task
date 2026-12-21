import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WINDOW_SIZE = 5;

/** The page numbers to show: a window of up to 5 pages centred on the current one. */
function getVisiblePages(page, totalPages) {
  const lastStart = Math.max(1, totalPages - WINDOW_SIZE + 1);
  const start = Math.min(Math.max(1, page - Math.floor(WINDOW_SIZE / 2)), lastStart);
  const length = Math.min(WINDOW_SIZE, totalPages);

  return Array.from({ length }, (_, index) => start + index);
}

const BUTTON =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50';
const OTHER_PAGE = 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100';
const CURRENT_PAGE = 'border-brand-600 bg-brand-600 text-white';

/** Renders nothing when there is only one page. */
export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1.5">
      <button
        type="button"
        className={clsx(BUTTON, OTHER_PAGE)}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {getVisiblePages(page, totalPages).map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          onClick={() => onPageChange(pageNumber)}
          aria-label={`Page ${pageNumber}`}
          aria-current={pageNumber === page ? 'page' : undefined}
          className={clsx(BUTTON, pageNumber === page ? CURRENT_PAGE : OTHER_PAGE)}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        className={clsx(BUTTON, OTHER_PAGE)}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
