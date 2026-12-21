import clsx from 'clsx';

/** A grey placeholder block shown while content is loading. Size it with `className`. */
export function Skeleton({ className }) {
  return (
    <div aria-hidden="true" className={clsx('animate-pulse rounded-md bg-slate-200', className)} />
  );
}
