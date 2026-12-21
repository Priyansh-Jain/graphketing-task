import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';

export function Spinner({ className, label = 'Loading' }) {
  return (
    <LoaderCircle role="status" aria-label={label} className={clsx('animate-spin', className)} />
  );
}

/** Centred spinner shown while a lazy-loaded page or the session is loading. */
export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner className="h-8 w-8 text-brand-600" />
    </div>
  );
}
