import { ShoppingCart } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { PriceSummary } from '@/components/ui/PriceSummary';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePageTitle } from '@/hooks/usePageTitle';
import { CartLineItem } from '../components/CartLineItem';
import { useCart } from '../hooks';

export default function CartPage() {
  usePageTitle('Your cart');

  return (
    <>
      <PageHeader title="Your cart" />
      <CartContent />
    </>
  );
}

function CartContent() {
  const { data: cart, isPending, isError, error, refetch } = useCart();

  if (isPending) return <CartSkeleton />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  if (cart.items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description="Add something you like and it will show up here."
        action={<ButtonLink to="/products">Browse products</ButtonLink>}
      />
    );
  }

  const hasUnavailableItem = cart.items.some((item) => item.quantity > item.product.stock);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4 sm:px-6">
        {cart.items.map((item) => (
          <CartLineItem key={item.product._id} item={item} />
        ))}
      </ul>

      <section
        aria-label="Order summary"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
        <PriceSummary subtotal={cart.subtotal} shipping={cart.shipping} total={cart.total} />

        {hasUnavailableItem ? (
          <p role="alert" className="mt-5 text-sm font-medium text-red-700">
            Lower the quantity of the highlighted items to continue.
          </p>
        ) : (
          <ButtonLink to="/checkout" size="lg" className="mt-5 w-full">
            Proceed to checkout
          </ButtonLink>
        )}
        <ButtonLink to="/products" variant="ghost" className="mt-2 w-full">
          Continue shopping
        </ButtonLink>
      </section>
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-56" />
    </div>
  );
}
