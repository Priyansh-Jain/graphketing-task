import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { PriceSummary } from '@/components/ui/PriceSummary';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePageTitle } from '@/hooks/usePageTitle';
import { CANCELLABLE_STATUSES, ORDER_STATUS } from '@/lib/constants';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime, formatOrderNumber } from '@/lib/format';
import { selectUser, useAuthStore } from '@/stores/authStore';
import { OrderItems } from '../components/OrderItems';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { ShippingAddress } from '../components/ShippingAddress';
import { useCancelOrder, useOrder } from '../hooks';
import { fromOrder } from '../orderLines';

export default function OrderDetailPage() {
  const { orderId } = useParams();
  usePageTitle(`Order ${formatOrderNumber(orderId)}`);
  const { data: order, isPending, isError, error, refetch } = useOrder(orderId);

  if (isPending) return <Skeleton className="mx-auto h-96 max-w-3xl" />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/orders" className="text-sm text-slate-600 hover:underline">
        ← All orders
      </Link>

      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              Order {formatOrderNumber(order._id)}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-slate-600">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <OrderActions order={order} />
      </div>

      {order.status === ORDER_STATUS.DELIVERED && (
        <p className="mb-6 rounded-xl bg-green-50 p-4 text-sm text-green-900">
          Your order has been delivered. Open a product below to leave a review.
        </p>
      )}

      <div className="space-y-6">
        <Card title="Items">
          <OrderItems items={fromOrder(order)} />
        </Card>

        <div className="grid gap-6 sm:grid-cols-2">
          <Card title="Shipping address">
            <ShippingAddress address={order.shippingAddress} />
          </Card>
          <Card title="Summary">
            <PriceSummary subtotal={order.subtotal} shipping={order.shipping} total={order.total} />
          </Card>
        </div>
      </div>
    </div>
  );
}

/** "Pay now" while the order is unpaid, and "Cancel order" until it ships. */
function OrderActions({ order }) {
  const user = useAuthStore(selectUser);
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);
  const cancelOrder = useCancelOrder();

  // An admin can open any order here, but only the customer who placed it can pay or cancel.
  const isMine = order.user._id === user._id;
  if (!isMine) return null;

  const canPay = order.status === ORDER_STATUS.PENDING;
  const canCancel = CANCELLABLE_STATUSES.includes(order.status);

  const handleCancel = () =>
    cancelOrder.mutate(order._id, {
      onSuccess: () => toast.success('Order cancelled'),
      onError: (error) => toast.error(getErrorMessage(error)),
      onSettled: () => setIsConfirmingCancel(false),
    });

  return (
    <div className="flex gap-3">
      {canPay && <ButtonLink to={`/checkout/${order._id}/payment`}>Pay now</ButtonLink>}
      {canCancel && (
        <Button variant="secondary" onClick={() => setIsConfirmingCancel(true)}>
          Cancel order
        </Button>
      )}

      <ConfirmDialog
        isOpen={isConfirmingCancel}
        title="Cancel this order?"
        description={
          order.status === ORDER_STATUS.PAID
            ? 'Your payment will be refunded and the items returned to stock.'
            : 'The reserved items will be returned to stock.'
        }
        confirmLabel="Cancel order"
        isConfirming={cancelOrder.isPending}
        onConfirm={handleCancel}
        onCancel={() => setIsConfirmingCancel(false)}
      />
    </div>
  );
}

function Card({ title, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
