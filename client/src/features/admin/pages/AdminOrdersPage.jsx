import { ReceiptText } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Table, TableSkeleton, Td, Th } from '@/components/ui/Table';
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge';
import { usePageParam } from '@/hooks/usePageParam';
import { usePageTitle } from '@/hooks/usePageTitle';
import { activeFilters, useUrlFilters } from '@/hooks/useUrlFilters';
import { ORDER_STATUS } from '@/lib/constants';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime, formatMoney, formatOrderNumber } from '@/lib/format';
import { useAdminOrders, useAdvanceOrderStatus } from '../hooks';

const ORDERS_PER_PAGE = 10;

/** The one step an admin can take from each status. Other statuses have no next step. */
const NEXT_STEP = {
  [ORDER_STATUS.PAID]: { status: ORDER_STATUS.SHIPPED, label: 'Mark as shipped' },
  [ORDER_STATUS.SHIPPED]: { status: ORDER_STATUS.DELIVERED, label: 'Mark as delivered' },
};

const controlClasses = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm';

export default function AdminOrdersPage() {
  usePageTitle('Admin · Orders');
  const [filters, setFilters] = useUrlFilters(['status', 'from', 'to']);
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHeader title="Orders" />

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-medium text-slate-700">
          Status
          <select
            value={filters.status}
            onChange={(event) => setFilters({ status: event.target.value })}
            className={`mt-1 block ${controlClasses}`}
          >
            <option value="">All statuses</option>
            {Object.values(ORDER_STATUS).map((status) => (
              <option key={status} value={status} className="capitalize">
                {status[0].toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </label>

        {/* `min` and `max` keep the range valid: "from" can never be after "to". */}
        <label className="text-sm font-medium text-slate-700">
          From
          <input
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(event) => setFilters({ from: event.target.value })}
            className={`mt-1 block ${controlClasses}`}
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          To
          <input
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(event) => setFilters({ to: event.target.value })}
            className={`mt-1 block ${controlClasses}`}
          />
        </label>

        {hasFilters && (
          <Button variant="ghost" onClick={() => setFilters({ status: '', from: '', to: '' })}>
            Clear filters
          </Button>
        )}
      </div>

      <OrderTable filters={filters} />
    </>
  );
}

function OrderTable({ filters }) {
  const [page, setPage] = usePageParam();
  const advanceStatus = useAdvanceOrderStatus();
  const { data, isPending, isError, error, refetch } = useAdminOrders({
    ...activeFilters(filters),
    page,
    limit: ORDERS_PER_PAGE,
  });

  if (isPending) return <TableSkeleton rows={ORDERS_PER_PAGE} />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const { items: orders, pagination } = data;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No orders found"
        description="No orders match the selected status and dates."
      />
    );
  }

  const handleAdvance = (order, nextStep) =>
    advanceStatus.mutate(
      { orderId: order._id, status: nextStep.status },
      {
        onSuccess: () =>
          toast.success(`Order ${formatOrderNumber(order._id)} is now ${nextStep.status}`),
        onError: (advanceError) => toast.error(getErrorMessage(advanceError)),
      },
    );

  return (
    <>
      <Table label="Orders">
        <thead>
          <tr>
            <Th>Order</Th>
            <Th>Customer</Th>
            <Th>Placed</Th>
            <Th className="text-right">Total</Th>
            <Th>Status</Th>
            <Th className="text-right">Next step</Th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const nextStep = NEXT_STEP[order.status];
            const isAdvancing =
              advanceStatus.isPending && advanceStatus.variables.orderId === order._id;

            return (
              <tr key={order._id}>
                <Td>
                  <Link to={`/orders/${order._id}`} className="font-medium hover:underline">
                    {formatOrderNumber(order._id)}
                  </Link>
                </Td>
                <Td>
                  {/* The customer's account may have been removed since the order. */}
                  <p className="font-medium">{order.user?.name ?? 'Deleted user'}</p>
                  <p className="text-xs text-slate-600">{order.user?.email}</p>
                </Td>
                <Td>{formatDateTime(order.createdAt)}</Td>
                <Td className="text-right tabular-nums">{formatMoney(order.total)}</Td>
                <Td>
                  <OrderStatusBadge status={order.status} />
                </Td>
                <Td className="text-right">
                  {nextStep ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      isLoading={isAdvancing}
                      onClick={() => handleAdvance(order, nextStep)}
                    >
                      {nextStep.label}
                    </Button>
                  ) : (
                    <span className="text-slate-500" aria-label="No action available">
                      —
                    </span>
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />
    </>
  );
}
