import { CircleCheck, CircleX, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge';
import { useOrder } from '@/features/orders/hooks';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ORDER_STATUS } from '@/lib/constants';
import { formatMoney, formatOrderNumber } from '@/lib/format';

const POLL_EVERY_MS = 2000;
const STOP_WAITING_AFTER_MS = 30 * 1000;

/**
 * Where the customer lands after paying: success or failure.
 *
 * An order becomes "paid" only when Stripe tells our server so through the
 * webhook, which usually takes a second or two. Until then this page asks
 * the API for the order every 2 seconds.
 */
export default function OrderResultPage() {
  usePageTitle('Order status');
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  // Set by Stripe when it sends the customer back after a redirect-based payment.
  const paymentFailed = searchParams.get('redirect_status') === 'failed';

  const hasStoppedWaiting = useHasElapsed(STOP_WAITING_AFTER_MS);
  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useOrder(orderId, {
    refetchInterval: (query) => {
      const isAwaitingPayment = query.state.data?.status === ORDER_STATUS.PENDING;
      return isAwaitingPayment && !paymentFailed && !hasStoppedWaiting ? POLL_EVERY_MS : false;
    },
  });

  if (isPending) return <Skeleton className="mx-auto h-80 max-w-lg" />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const retryPayment = <ButtonLink to={`/checkout/${order._id}/payment`}>Retry payment</ButtonLink>;
  const viewOrder = (
    <ButtonLink to={`/orders/${order._id}`} variant="secondary">
      View order
    </ButtonLink>
  );

  if (order.status === ORDER_STATUS.CANCELLED) {
    return (
      <Result
        order={order}
        icon={<CircleX className="h-14 w-14 text-red-500" aria-hidden="true" />}
        title="This order was cancelled"
        message="Orders that are not paid within 30 minutes are cancelled and their items released. You have not been charged."
        actions={
          <>
            <ButtonLink to="/products">Continue shopping</ButtonLink>
            {viewOrder}
          </>
        }
      />
    );
  }

  if (order.status !== ORDER_STATUS.PENDING) {
    return (
      <Result
        order={order}
        icon={<CircleCheck className="h-14 w-14 text-green-600" aria-hidden="true" />}
        title="Thank you! Your order is confirmed"
        message="We have received your payment and will let you know when your order ships."
        actions={
          <>
            {viewOrder}
            <ButtonLink to="/products" variant="ghost">
              Continue shopping
            </ButtonLink>
          </>
        }
      />
    );
  }

  if (paymentFailed) {
    return (
      <Result
        order={order}
        icon={<CircleX className="h-14 w-14 text-red-500" aria-hidden="true" />}
        title="Payment failed"
        message="Your payment did not go through and you have not been charged. Your items are still reserved, so you can try again."
        actions={
          <>
            {retryPayment}
            {viewOrder}
          </>
        }
      />
    );
  }

  if (hasStoppedWaiting) {
    return (
      <Result
        order={order}
        icon={<Clock className="h-14 w-14 text-amber-500" aria-hidden="true" />}
        title="We are still waiting for your payment"
        message="The payment has not been confirmed yet. If you completed it, check again in a moment. Otherwise you can pay now."
        actions={
          <>
            <Button variant="secondary" isLoading={isFetching} onClick={() => refetch()}>
              Check again
            </Button>
            {retryPayment}
          </>
        }
      />
    );
  }

  return (
    <Result
      order={order}
      icon={<Spinner className="h-14 w-14 text-brand-600" label="Confirming payment" />}
      title="Confirming your payment…"
      message="This usually takes a few seconds. Please keep this page open."
    />
  );
}

function Result({ order, icon, title, message, actions }) {
  return (
    <div
      role="status"
      className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10"
    >
      <div className="flex justify-center">{icon}</div>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{message}</p>

      <dl className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-4 text-sm">
        <div>
          <dt className="text-slate-600">Order</dt>
          <dd className="mt-1 font-semibold">{formatOrderNumber(order._id)}</dd>
        </div>
        <div>
          <dt className="text-slate-600">Status</dt>
          <dd className="mt-1">
            <OrderStatusBadge status={order.status} />
          </dd>
        </div>
        <div>
          <dt className="text-slate-600">Total</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatMoney(order.total)}</dd>
        </div>
      </dl>

      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}

/** Becomes `true` once `delayMs` has passed since the component appeared. */
function useHasElapsed(delayMs) {
  const [hasElapsed, setHasElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHasElapsed(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  return hasElapsed;
}
