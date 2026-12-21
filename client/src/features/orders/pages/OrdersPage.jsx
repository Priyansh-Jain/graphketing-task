import { ChevronRight, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePageParam } from '@/hooks/usePageParam';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate, formatMoney, formatOrderNumber } from '@/lib/format';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { useMyOrders } from '../hooks';

export default function OrdersPage() {
  usePageTitle('Your orders');

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Your orders" />
      <OrderHistory />
    </div>
  );
}

function OrderHistory() {
  const [page, setPage] = usePageParam();
  const { data, isPending, isError, error, refetch } = useMyOrders(page);

  if (isPending) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading orders">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    );
  }

  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const { items: orders, pagination } = data;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="When you place an order, it will show up here."
        action={<ButtonLink to="/products">Start shopping</ButtonLink>}
      />
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {orders.map((order) => (
          <li key={order._id}>
            <Link
              to={`/orders/${order._id}`}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-600"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{formatOrderNumber(order._id)}</p>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {formatDate(order.createdAt)} · {countUnits(order)}
                </p>
              </div>
              <p className="font-semibold tabular-nums">{formatMoney(order.total)}</p>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />
    </>
  );
}

/** @returns {string} for example "3 items" */
function countUnits(order) {
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return `${units} ${units === 1 ? 'item' : 'items'}`;
}
