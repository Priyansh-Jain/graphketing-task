import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/FormError';
import { PriceSummary } from '@/components/ui/PriceSummary';
import { OrderItems } from '@/features/orders/components/OrderItems';
import { ShippingAddress } from '@/features/orders/components/ShippingAddress';
import { usePlaceOrder } from '@/features/orders/hooks';
import { fromCart } from '@/features/orders/orderLines';
import { getErrorMessage } from '@/lib/errors';

/**
 * Checkout step 2: one last look at the items, address and total.
 * "Place order" reserves the stock on the server and moves on to the payment.
 */
export function ReviewStep({ cart, shippingAddress, onEditAddress }) {
  const navigate = useNavigate();
  const placeOrder = usePlaceOrder();

  const handlePlaceOrder = () =>
    placeOrder.mutate(shippingAddress, {
      onSuccess: (order) => navigate(`/checkout/${order._id}/payment`, { replace: true }),
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Shipping to</h2>
            <Button variant="ghost" size="sm" onClick={onEditAddress}>
              Edit
            </Button>
          </div>
          <ShippingAddress address={shippingAddress} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-1 text-lg font-semibold">Items</h2>
          <OrderItems items={fromCart(cart)} />
        </section>
      </div>

      <section
        aria-label="Order summary"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
        <PriceSummary subtotal={cart.subtotal} shipping={cart.shipping} total={cart.total} />

        {/* For example: another customer bought the last unit a moment ago. */}
        {placeOrder.isError && (
          <div className="mt-4">
            <FormError message={getErrorMessage(placeOrder.error)} />
          </div>
        )}

        <Button
          size="lg"
          className="mt-5 w-full"
          isLoading={placeOrder.isPending}
          onClick={handlePlaceOrder}
        >
          Place order and pay
        </Button>
        <p className="mt-3 text-xs text-slate-600">
          Your items are reserved for 30 minutes while you complete the payment.
        </p>
      </section>
    </div>
  );
}
