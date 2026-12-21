import { Elements } from '@stripe/react-stripe-js';
import { useQuery } from '@tanstack/react-query';
import { Navigate, useParams } from 'react-router-dom';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { PriceSummary } from '@/components/ui/PriceSummary';
import { Skeleton } from '@/components/ui/Skeleton';
import { createPaymentIntent } from '@/features/orders/api';
import { OrderItems } from '@/features/orders/components/OrderItems';
import { useOrder } from '@/features/orders/hooks';
import { fromOrder } from '@/features/orders/orderLines';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ORDER_STATUS } from '@/lib/constants';
import { formatOrderNumber } from '@/lib/format';
import { CheckoutSteps } from '../components/CheckoutSteps';
import { PaymentForm } from '../components/PaymentForm';
import { stripePromise } from '../stripe';

/** Checkout step 3: pay for an order that has already been placed. Also used to retry a payment. */
export default function PaymentPage() {
  usePageTitle('Payment');
  const { orderId } = useParams();
  const { data: order, isPending, isError, error, refetch } = useOrder(orderId);

  if (isPending) return <Skeleton className="h-96 w-full" />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  // Already paid or cancelled: there is nothing to pay here.
  if (order.status !== ORDER_STATUS.PENDING) {
    return <Navigate to={`/orders/${orderId}/result`} replace />;
  }

  return (
    <>
      <PageHeader title="Checkout" description={`Order ${formatOrderNumber(order._id)}`} />
      <CheckoutSteps current="payment" />

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Payment</h2>
          <PaymentSection order={order} />
        </section>

        <section
          aria-label="Order summary"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <h2 className="mb-1 text-lg font-semibold">Order summary</h2>
          <OrderItems items={fromOrder(order)} />
          <div className="mt-3">
            <PriceSummary subtotal={order.subtotal} shipping={order.shipping} total={order.total} />
          </div>
        </section>
      </div>
    </>
  );
}

function PaymentSection({ order }) {
  const {
    data: paymentIntent,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['payment-intent', order._id],
    queryFn: () => createPaymentIntent(order._id),
    enabled: stripePromise !== null,
    staleTime: Infinity, // one order has one payment intent; never ask for it twice
    retry: false,
  });

  if (stripePromise === null) {
    return (
      <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Payments are not configured. Set <code>VITE_STRIPE_PUBLISHABLE_KEY</code> in{' '}
        <code>client/.env</code> and restart the dev server.
      </p>
    );
  }

  if (isPending) return <Skeleton className="h-56 w-full" />;
  if (isError) {
    return <ErrorState error={error} onRetry={refetch} title="We could not start the payment" />;
  }

  return (
    <>
      <p className="mb-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-900">
        Test mode: pay with card <strong>4242 4242 4242 4242</strong>, any future expiry date and
        any CVC. No real money is charged.
      </p>
      <Elements stripe={stripePromise} options={{ clientSecret: paymentIntent.clientSecret }}>
        <PaymentForm order={order} />
      </Elements>
    </>
  );
}
