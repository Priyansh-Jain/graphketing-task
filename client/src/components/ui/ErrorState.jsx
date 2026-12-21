import { TriangleAlert } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';
import { Button } from './Button';

/**
 * Shown when loading data failed. Pass the query's `error` and `refetch`:
 * `<ErrorState error={error} onRetry={refetch} />`
 */
export function ErrorState({ error, onRetry, title = 'We could not load this' }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center"
    >
      <TriangleAlert className="h-10 w-10 text-red-500" aria-hidden="true" />
      <h2 className="mt-3 text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-slate-700">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={() => onRetry()}>
          Try again
        </Button>
      )}
    </div>
  );
}
