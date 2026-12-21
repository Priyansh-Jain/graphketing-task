import clsx from 'clsx';
import { Skeleton } from './Skeleton';

/**
 * Styled table parts for the admin pages. On a narrow screen the table
 * scrolls sideways inside its frame instead of breaking the page layout.
 *
 * <Table label="Orders">
 *   <thead><tr><Th>Order</Th></tr></thead>
 *   <tbody><tr><Td>#1234</Td></tr></tbody>
 * </Table>
 */
export function Table({ label, children }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table aria-label={label} className="w-full min-w-max text-left text-sm">
        {children}
      </table>
    </div>
  );
}

export function Th({ className, children }) {
  return (
    <th
      scope="col"
      className={clsx(
        'border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600',
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ className, children }) {
  return (
    <td className={clsx('border-b border-slate-100 px-4 py-3 align-middle', className)}>
      {children}
    </td>
  );
}

/** Placeholder rows shown while a table's data loads. */
export function TableSkeleton({ rows = 6 }) {
  return (
    <div
      className="space-y-2 rounded-xl border border-slate-200 bg-white p-4"
      aria-busy="true"
      aria-label="Loading"
    >
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}
