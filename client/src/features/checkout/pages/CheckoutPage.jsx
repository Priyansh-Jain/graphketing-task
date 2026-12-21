import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCart } from '@/features/cart/hooks';
import { usePageTitle } from '@/hooks/usePageTitle';
import { AddressStep } from '../components/AddressStep';
import { CheckoutSteps } from '../components/CheckoutSteps';
import { ReviewStep } from '../components/ReviewStep';

/**
 * Checkout, steps 1 and 2 (address, review). Placing the order leads to
 * step 3, the payment, which has its own page: /checkout/:orderId/payment.
 */
export default function CheckoutPage() {
  usePageTitle('Checkout');
  const [step, setStep] = useState('address');
  const [shippingAddress, setShippingAddress] = useState(null);
  const { data: cart, isPending, isError, error, refetch } = useCart();

  if (isPending) return <Skeleton className="h-96 w-full" />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  if (cart.items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description="Add a product to your cart before checking out."
        action={<ButtonLink to="/products">Browse products</ButtonLink>}
      />
    );
  }

  return (
    <>
      <PageHeader title="Checkout" />
      <CheckoutSteps current={step} />

      {step === 'address' ? (
        <div className="mx-auto max-w-2xl">
          <AddressStep
            initialAddress={shippingAddress}
            onContinue={(address) => {
              setShippingAddress(address);
              setStep('review');
            }}
          />
        </div>
      ) : (
        <ReviewStep
          cart={cart}
          shippingAddress={shippingAddress}
          onEditAddress={() => setStep('address')}
        />
      )}
    </>
  );
}
